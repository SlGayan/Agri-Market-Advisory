const ApiError = require('../utils/ApiError');

// External service: OpenWeatherMap (https://openweathermap.org/api)
//   Current  : GET https://api.openweathermap.org/data/2.5/weather
//   Forecast : GET https://api.openweathermap.org/data/2.5/forecast   (5 days, every 3 hours)
//   Params   : lat, lon (or q), units=metric, appid=<API KEY>
const BASE = 'https://api.openweathermap.org/data/2.5';

// Approximate district centres (static reference data, NOT weather data)
const LOCATIONS = [
  ['Ampara', 7.2975, 81.682], ['Anuradhapura', 8.3114, 80.4037], ['Badulla', 6.9934, 81.055],
  ['Batticaloa', 7.731, 81.6747], ['Colombo', 6.9271, 79.8612], ['Dambulla', 7.8567, 80.6492],
  ['Galle', 6.0535, 80.221], ['Gampaha', 7.0873, 79.9925], ['Hambantota', 6.1241, 81.1185],
  ['Jaffna', 9.6615, 80.0255], ['Kalutara', 6.5854, 79.9607], ['Kandy', 7.2906, 80.6337],
  ['Kegalle', 7.2513, 80.3464], ['Kilinochchi', 9.3803, 80.377], ['Kurunegala', 7.4863, 80.3647],
  ['Mannar', 8.981, 79.9044], ['Matale', 7.4675, 80.6234], ['Matara', 5.9549, 80.555],
  ['Monaragala', 6.8728, 81.3507], ['Mullaitivu', 9.2671, 80.8142], ['Nuwara Eliya', 6.9497, 80.7891],
  ['Polonnaruwa', 7.9403, 81.0188], ['Puttalam', 8.0408, 79.8394], ['Ratnapura', 6.6828, 80.3992],
  ['Trincomalee', 8.5874, 81.2152], ['Vavuniya', 8.7514, 80.4971],
].map(([name, lat, lon]) => ({ name, lat, lon }));

const cache = new Map();
const TTL = 10 * 60 * 1000; // 10 minutes, protects the free API quota

async function callOwm(path, params) {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key || key.startsWith('your_')) {
    throw new ApiError(503, 'Weather service is not configured. Add OPENWEATHER_API_KEY to backend/.env');
  }
  const url = `${BASE}/${path}?${new URLSearchParams({ ...params, units: 'metric', appid: key })}`;
  const hit = cache.get(url);
  if (hit && Date.now() - hit.t < TTL) return hit.data;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  let res;
  try {
    res = await fetch(url, { signal: ctrl.signal });
  } catch (e) {
    throw new ApiError(502, e.name === 'AbortError' ? 'Weather service timed out' : 'Could not reach the weather service');
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 401) throw new ApiError(502, 'Weather API key was rejected (new keys can take ~2 hours to activate)');
  if (res.status === 404) throw new ApiError(404, 'Location not found');
  if (res.status === 429) throw new ApiError(503, 'Weather API rate limit reached. Try again later');
  if (!res.ok) throw new ApiError(502, `Weather service error (${res.status})`);
  const data = await res.json();
  cache.set(url, { t: Date.now(), data });
  return data;
}

function resolveLocation(q) {
  const lat = Number(q.lat);
  const lon = Number(q.lon);
  if (q.lat !== undefined && q.lon !== undefined && Number.isFinite(lat) && Number.isFinite(lon)) {
    return { params: { lat, lon } };
  }
  if (!q.location) throw new ApiError(400, 'Provide location (name) or lat and lon');
  const known = LOCATIONS.find((l) => l.name.toLowerCase() === String(q.location).trim().toLowerCase());
  if (known) return { params: { lat: known.lat, lon: known.lon }, name: known.name };
  return { params: { q: `${q.location},LK` }, name: q.location };
}

async function current(q) {
  const { params, name } = resolveLocation(q);
  const d = await callOwm('weather', params);
  return {
    location: { name: name || d.name, apiName: d.name, country: d.sys?.country, lat: d.coord?.lat, lon: d.coord?.lon },
    temperature: d.main.temp,
    feelsLike: d.main.feels_like,
    humidity: d.main.humidity,
    pressure: d.main.pressure,
    windSpeedMs: d.wind?.speed ?? 0,
    windSpeedKmh: +((d.wind?.speed ?? 0) * 3.6).toFixed(1),
    rainfallMm: d.rain?.['1h'] ?? d.rain?.['3h'] ?? 0, // OpenWeatherMap omits "rain" when there is none
    cloudiness: d.clouds?.all ?? 0,
    condition: d.weather?.[0]?.main,
    description: d.weather?.[0]?.description,
    icon: d.weather?.[0]?.icon,
    observedAt: new Date(d.dt * 1000).toISOString(),
    source: 'OpenWeatherMap',
  };
}

async function forecast(q) {
  const { params, name } = resolveLocation(q);
  const d = await callOwm('forecast', params);
  const byDay = new Map();
  for (const i of d.list) {
    const date = i.dt_txt.slice(0, 10);
    const arr = byDay.get(date) || [];
    arr.push(i);
    byDay.set(date, arr);
  }
  const days = [...byDay.entries()].map(([date, items]) => {
    const temps = items.map((i) => i.main.temp);
    const counts = {};
    items.forEach((i) => { counts[i.weather[0].description] = (counts[i.weather[0].description] || 0) + 1; });
    const description = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    const iconItem = items.find((i) => i.weather[0].description === description);
    return {
      date,
      minTemp: +Math.min(...temps).toFixed(1),
      maxTemp: +Math.max(...temps).toFixed(1),
      avgHumidity: Math.round(items.reduce((s, i) => s + i.main.humidity, 0) / items.length),
      rainMm: +items.reduce((s, i) => s + (i.rain?.['3h'] || 0), 0).toFixed(1),
      rainChance: Math.round(Math.max(...items.map((i) => i.pop || 0)) * 100),
      windKmh: +(Math.max(...items.map((i) => i.wind?.speed || 0)) * 3.6).toFixed(1),
      description,
      icon: iconItem.weather[0].icon,
    };
  });
  return {
    location: { name: name || d.city?.name, country: d.city?.country },
    days,
    source: 'OpenWeatherMap',
  };
}

module.exports = { LOCATIONS, current, forecast };
