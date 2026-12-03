import type { ParsedProduct } from '../types';
import { normalizeUrl } from '../utils/formatters';

const STORE_MAP: Record<string, string> = {
  'amazon.in': 'Amazon India',
  'amzn.in': 'Amazon India',
  'amzn.to': 'Amazon India',
  'flipkart.com': 'Flipkart',
  'dl.flipkart.com': 'Flipkart',
  'myntra.com': 'Myntra',
  'ajio.com': 'AJIO',
  'nykaa.com': 'Nykaa',
  'croma.com': 'Croma',
  'reliancedigital.in': 'Reliance Digital',
  'tatacliq.com': 'Tata CLiQ',
  'meesho.com': 'Meesho',
  'apple.com': 'Apple India',
  'boat-lifestyle.com': 'boAt',
  'blinkit.com': 'Blinkit',
  'zeptonow.com': 'Zepto',
  'jiomart.com': 'JioMart',
  'vijaysales.com': 'Vijay Sales',
  'decathlon.in': 'Decathlon',
  'zara.com': 'Zara',
  'hm.com': 'H&M',
  'nike.com': 'Nike',
};

function getStoreName(url: URL): string {
  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  for (const [domain, label] of Object.entries(STORE_MAP)) {
    if (host === domain || host.endsWith(`.${domain}`)) {
      return label;
    }
  }
  const root = host.split('.')[0] || 'Online Store';
  return root.charAt(0).toUpperCase() + root.slice(1);
}

function extractSlugTitle(url: URL): string {
  const segments = url.pathname
    .split('/')
    .map((s) => decodeURIComponent(s))
    .filter((s) => s.length > 3 && !/^(dp|gp|product|p|itm|buy|shop|in|en|s|ref|b)$/i.test(s));

  // Pick the most descriptive human-readable slug segment
  const candidate = segments.find((s) => /[a-zA-Z]{3,}/.test(s) && s.includes('-')) || segments[0] || '';
  if (!candidate) return '';

  const cleaned = candidate
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b(p|dp|itm|buy|online|india)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length < 3 || /^B0[A-Z0-9]{8}$/i.test(cleaned)) return '';

  return cleaned
    .split(' ')
    .slice(0, 8)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function sanitizePrice(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const rounded = Math.round(raw);
    return rounded >= 50 && rounded <= 500000000 ? rounded : null;
  }
  if (typeof raw === 'string') {
    const match = raw.replace(/,/g, '').match(/(\d+(?:\.\d{1,2})?)/);
    if (match) {
      const val = Math.round(Number(match[1]));
      return val >= 50 && val <= 500000000 ? val : null;
    }
  }
  return null;
}

function extractPriceFromJsonLd(html: string): { price: number | null; title?: string } {
  const scriptRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;

  while ((match = scriptRegex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      const items = Array.isArray(parsed) ? parsed : [parsed];

      for (const item of items) {
        const graph = Array.isArray(item?.['@graph']) ? item['@graph'] : [item];
        for (const node of graph) {
          if (!node || typeof node !== 'object') continue;
          const offers = node.offers;
          const offerList = Array.isArray(offers) ? offers : offers ? [offers] : [];
          for (const offer of offerList) {
            const p =
              sanitizePrice(offer?.price) ??
              sanitizePrice(offer?.lowPrice) ??
              sanitizePrice(offer?.priceSpecification?.price);
            if (p) {
              return {
                price: p,
                title: typeof node.name === 'string' ? node.name : undefined,
              };
            }
          }
        }
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }
  return { price: null };
}

function extractPriceFromMetaTags(html: string): number | null {
  const metaPatterns = [
    /<meta[^>]+(?:property|name)=["'](?:product:price:amount|og:price:amount|twitter:data1)["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:product:price:amount|og:price:amount)["']/i,
    /"priceAmount"\s*:\s*"?([\d.,]+)"?/i,
    /"sellingPrice"\s*:\s*"?([\d.,]+)"?/i,
    /"finalPrice"\s*:\s*"?([\d.,]+)"?/i,
  ];

  for (const regex of metaPatterns) {
    const m = html.match(regex);
    if (m?.[1]) {
      const p = sanitizePrice(m[1]);
      if (p) return p;
    }
  }
  return null;
}

function extractPriceFromINRRegex(text: string): number | null {
  // Look for explicit Rupee markers like ₹79,999 or Rs. 4,999 or INR 12,499
  const matches = [...text.matchAll(/(?:₹|Rs\.?|INR)\s*([1-9][\d,]{1,9})(?:\.\d{1,2})?/gi)];
  const candidates: number[] = [];
  for (const m of matches) {
    const p = sanitizePrice(m[1]);
    if (p && p >= 99) candidates.push(p);
  }
  return candidates.length > 0 ? candidates[0] : null;
}

async function fetchWithTimeout(url: string, timeoutMs = 6000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Best-effort 100% client-side product price parser.
 * Tries Microlink metadata API + public CORS proxy HTML extraction (JSON-LD, OpenGraph, INR regex),
 * and always falls back gracefully if blocked by anti-bot protections.
 */
export async function parseProductLink(rawUrl: string): Promise<ParsedProduct> {
  const normalized = normalizeUrl(rawUrl);
  if (!normalized) {
    return {
      success: false,
      price: null,
      productName: '',
      storeName: '',
      sourceUrl: rawUrl,
      message: 'That does not look like a valid product URL. Please check the link or enter the price manually.',
    };
  }

  const parsedUrl = new URL(normalized);
  const storeName = getStoreName(parsedUrl);
  let productName = extractSlugTitle(parsedUrl);

  // Strategy 1: Microlink public metadata API (fast, CORS-friendly)
  try {
    const mlRes = await fetchWithTimeout(
      `https://api.microlink.io/?url=${encodeURIComponent(normalized)}`,
      5500
    );
    if (mlRes.ok) {
      const mlJson = await mlRes.json();
      const data = mlJson?.data;
      if (data) {
        if (typeof data.title === 'string' && data.title.trim().length > 2) {
          productName = data.title
            .replace(/\s*[-|:]\s*(Amazon\.in|Flipkart\.com|Myntra|AJIO|Croma|Nykaa|Buy Online).*$/i, '')
            .trim()
            .slice(0, 80);
        }
        const combinedText = `${data.title || ''} ${data.description || ''}`;
        const mlPrice = extractPriceFromINRRegex(combinedText);
        if (mlPrice) {
          return {
            success: true,
            price: mlPrice,
            productName: productName || `${storeName} Item`,
            storeName,
            sourceUrl: normalized,
            method: 'microlink',
            message: `Auto-detected price from ${storeName}. You can edit it below if needed.`,
          };
        }
      }
    }
  } catch {
    // Continue to Strategy 2
  }

  // Strategy 2: Public CORS proxy HTML fetch -> JSON-LD / OpenGraph / INR Regex
  try {
    const proxyRes = await fetchWithTimeout(
      `https://api.allorigins.win/raw?url=${encodeURIComponent(normalized)}`,
      6000
    );
    if (proxyRes.ok) {
      const html = await proxyRes.text();
      if (html && html.length > 500 && !/captcha|robot check|access denied/i.test(html.slice(0, 4000))) {
        const jsonLd = extractPriceFromJsonLd(html);
        if (jsonLd.title && !productName) {
          productName = jsonLd.title.slice(0, 80);
        }
        if (jsonLd.price) {
          return {
            success: true,
            price: jsonLd.price,
            productName: productName || `${storeName} Item`,
            storeName,
            sourceUrl: normalized,
            method: 'html-jsonld',
            message: `Parsed price from ${storeName} product schema. Feel free to edit if it differs.`,
          };
        }

        const metaPrice = extractPriceFromMetaTags(html);
        if (metaPrice) {
          return {
            success: true,
            price: metaPrice,
            productName: productName || `${storeName} Item`,
            storeName,
            sourceUrl: normalized,
            method: 'html-meta',
            message: `Parsed price from ${storeName} metadata. Edit below if needed.`,
          };
        }

        const regexPrice = extractPriceFromINRRegex(html.slice(0, 120000));
        if (regexPrice) {
          return {
            success: true,
            price: regexPrice,
            productName: productName || `${storeName} Item`,
            storeName,
            sourceUrl: normalized,
            method: 'html-regex',
            message: `Found a price on ${storeName} — please double-check and edit if wrong.`,
          };
        }
      }
    }
  } catch {
    // Fall through to clean manual prompt
  }

  return {
    success: false,
    price: null,
    productName: productName || '',
    storeName,
    sourceUrl: normalized,
    method: 'url-only',
    message: `${storeName} blocked automatic price reading in the browser. Enter the INR price manually below.`,
  };
}
