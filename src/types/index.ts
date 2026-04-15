// 해양 기상 데이터 타입
export interface MarineWeatherData {
  waveHeight: number;       // 파고 (m)
  wavePeriod: number;       // 파주기 (s)
  waveDirection: number;    // 파향 (°)
  windSpeed: number;        // 풍속 (m/s)
  windDirection: number;    // 풍향 (°)
  waterTemperature: number; // 수온 (°C)
  swellHeight: number;      // 너울 높이 (m)
  visibility: number;       // 시정 (km)
  timestamp: number;        // Unix timestamp
}

// 음악 장르 타입
export type MusicGenre = 'orchestra' | 'kpop' | 'edm';

// 음악 파라미터 타입
export interface MusicParameters {
  tempo: number;
  key: string;
  mode: 'major' | 'minor' | 'dorian' | 'phrygian';
  dynamicLevel: string;
  orchestration: string[];
  mood: string;
  intensity: number; // 0~1
  genre: MusicGenre;
  prompt: string;    // Lyria에 전달할 최종 프롬프트
}

// 해역 위치 타입
export interface OceanLocation {
  id: string;
  name: string;
  nameKo: string;
  lat: number;
  lon: number;
  description: string;
}

// 재생 상태 타입
export type PlaybackState = 'idle' | 'loading' | 'playing' | 'fading' | 'error';
