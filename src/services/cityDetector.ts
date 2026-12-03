import type { CityProfile, CityTier } from '../types';

const TIER_1_CITIES = new Set([
  'mumbai',
  'bombay',
  'bengaluru',
  'bangalore',
  'delhi',
  'new delhi',
  'gurgaon',
  'gurugram',
  'noida',
  'faridabad',
  'ghaziabad',
  'hyderabad',
  'secunderabad',
  'pune',
  'chennai',
  'madras',
  'kolkata',
  'calcutta',
  'ahmedabad',
  'thane',
  'navi mumbai',
]);

const TIER_2_CITIES = new Set([
  'jaipur',
  'lucknow',
  'indore',
  'kochi',
  'cochin',
  'chandigarh',
  'mohali',
  'panchkula',
  'surat',
  'nagpur',
  'bhopal',
  'coimbatore',
  'vadodara',
  'baroda',
  'visakhapatnam',
  'vizag',
  'patna',
  'bhubaneswar',
  'dehradun',
  'mysuru',
  'mysore',
  'thiruvananthapuram',
  'trivandrum',
  'nashik',
  'rajkot',
  'kanpur',
  'agra',
  'varanasi',
  'amritsar',
  'ludhiana',
  'ranchi',
  'guwahati',
  'mangalore',
  'mangaluru',
  'vijayawada',
  'madurai',
  'raipur',
  'jodhpur',
  'udaipur',
  'goa',
  'panaji',
]);

export const DEFAULT_CITY_PROFILE: CityProfile = {
  city: 'India',
  region: 'National Average',
  tier: 2,
  livingCostRatio: 0.44,
  monthlyFloorINR: 13500,
  detected: false,
};

function classifyCity(cityRaw: string, regionRaw: string, countryCode?: string): CityProfile {
  const city = cityRaw.trim();
  const normalized = city.toLowerCase();

  // If user is outside India (or using a VPN), still keep INR & use Tier 1/2 India metro baseline
  if (countryCode && countryCode.toUpperCase() !== 'IN') {
    return {
      city: city || 'Metro India',
      region: regionRaw || countryCode.toUpperCase(),
      tier: 1,
      livingCostRatio: 0.55,
      monthlyFloorINR: 18000,
      detected: Boolean(city),
    };
  }

  let tier: CityTier = 3;
  let livingCostRatio = 0.34;
  let monthlyFloorINR = 8500;

  if (TIER_1_CITIES.has(normalized)) {
    tier = 1;
    livingCostRatio = 0.55;
    monthlyFloorINR = 18000;
  } else if (TIER_2_CITIES.has(normalized)) {
    tier = 2;
    livingCostRatio = 0.42;
    monthlyFloorINR = 12000;
  }

  return {
    city: city || 'India',
    region: regionRaw || 'India',
    tier,
    livingCostRatio,
    monthlyFloorINR,
    detected: Boolean(city),
  };
}

async function fetchWithTimeout(url: string, timeoutMs = 3500): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Silently detects user's approximate city via free IP geolocation APIs
 * without showing any browser location permission popup.
 */
export async function detectCitySilently(): Promise<CityProfile> {
  // Provider 1: ipwho.is (HTTPS, CORS-enabled, free)
  try {
    const res = await fetchWithTimeout('https://ipwho.is/', 3200);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success !== false && data.city) {
        return classifyCity(String(data.city), String(data.region || ''), data.country_code);
      }
    }
  } catch {
    // Fall through silently
  }

  // Provider 2: ipapi.co (HTTPS, CORS-enabled, free tier)
  try {
    const res = await fetchWithTimeout('https://ipapi.co/json/', 3200);
    if (res.ok) {
      const data = await res.json();
      if (data && data.city) {
        return classifyCity(String(data.city), String(data.region || ''), data.country_code);
      }
    }
  } catch {
    // Fall through silently
  }

  return DEFAULT_CITY_PROFILE;
}
