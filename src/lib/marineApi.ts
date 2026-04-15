import type { MarineWeatherData } from '@/types';

// Open-Meteo Marine API (무료, API 키 불필요)
const OPEN_METEO_MARINE_URL = 'https://marine-api.open-meteo.com/v1/marine';

interface OpenMeteoMarineResponse {
  current: {
    wave_height: number;
    wave_period: number;
    wave_direction: number;
    wind_wave_height: number;
    swell_wave_height: number;
  };
  hourly?: {
    water_temperature_80m?: number[];
  };
}

interface OpenMeteoWeatherResponse {
  current: {
    wind_speed_10m: number;
    wind_direction_10m: number;
    visibility: number;
  };
}

export async function fetchMarineWeather(lat: number, lon: number): Promise<MarineWeatherData> {
  const marineParams = [
    'wave_height',
    'wave_period',
    'wave_direction',
    'wind_wave_height',
    'swell_wave_height',
  ].join(',');

  const marineUrl = new URL(OPEN_METEO_MARINE_URL);
  marineUrl.searchParams.set('latitude', lat.toString());
  marineUrl.searchParams.set('longitude', lon.toString());
  marineUrl.searchParams.set('current', marineParams);
  marineUrl.searchParams.set('hourly', 'sea_surface_temperature');
  marineUrl.searchParams.set('forecast_days', '1');

  // 대기 날씨 (풍속, 시정)
  const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
  weatherUrl.searchParams.set('latitude', lat.toString());
  weatherUrl.searchParams.set('longitude', lon.toString());
  weatherUrl.searchParams.set('current', 'wind_speed_10m,wind_direction_10m,visibility');

  const [marineRes, weatherRes] = await Promise.all([
    fetch(marineUrl.toString()),
    fetch(weatherUrl.toString()),
  ]);

  if (!marineRes.ok || !weatherRes.ok) {
    throw new Error(`해양 기상 데이터 요청 실패: marine=${marineRes.status}, weather=${weatherRes.status}`);
  }

  const marine: OpenMeteoMarineResponse = await marineRes.json();
  const weather: OpenMeteoWeatherResponse = await weatherRes.json();

  // 수온 - hourly 첫 번째 값 사용 (현재 시각 근사)
  const waterTemp = marine.hourly?.water_temperature_80m?.[0] ?? 18;

  return {
    waveHeight: marine.current.wave_height ?? 0,
    wavePeriod: marine.current.wave_period ?? 8,
    waveDirection: marine.current.wave_direction ?? 0,
    windSpeed: weather.current.wind_speed_10m ?? 0,
    windDirection: weather.current.wind_direction_10m ?? 0,
    waterTemperature: waterTemp,
    swellHeight: marine.current.swell_wave_height ?? 0,
    visibility: (weather.current.visibility ?? 10000) / 1000, // m → km
    timestamp: Date.now(),
  };
}
