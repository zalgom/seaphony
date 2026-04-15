import { create } from 'zustand';
import type { MarineWeatherData, MusicGenre, MusicParameters, OceanLocation, PlaybackState } from '@/types';
import { OCEAN_LOCATIONS } from '@/lib/locations';
import { fetchMarineWeather } from '@/lib/marineApi';
import { mapWeatherToMusic } from '@/lib/weatherToMusic';

interface OceanMusicState {
  // 테마
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  // 위치
  location: OceanLocation;

  // 장르
  genre: MusicGenre;

  // 데이터
  weather: MarineWeatherData | null;
  musicParams: MusicParameters | null;
  caption: string; // Lyria가 생성한 음악 설명

  // 재생 상태
  playbackState: PlaybackState;
  isLoadingWeather: boolean; // 날씨 데이터 로딩 중 여부
  error: string | null;

  // 갱신 타이머 ID
  refreshTimer: ReturnType<typeof setInterval> | null;

  // 액션
  setLocation: (location: OceanLocation) => void;
  setGenre: (genre: MusicGenre) => void;
  setWeather: (weather: MarineWeatherData) => void;
  setMusicParams: (params: MusicParameters) => void;
  setCaption: (caption: string) => void;
  setPlaybackState: (state: PlaybackState) => void;
  setError: (error: string | null) => void;
  setRefreshTimer: (id: ReturnType<typeof setInterval> | null) => void;
  fetchWeatherForLocation: (location: OceanLocation) => Promise<void>;
}

export const useOceanMusicStore = create<OceanMusicState>((set, get) => ({
  theme: 'dark',
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

  location: OCEAN_LOCATIONS[0], // 기본값: 제주 해협
  genre: 'orchestra',
  weather: null,
  musicParams: null,
  caption: '',
  playbackState: 'idle',
  isLoadingWeather: false,
  error: null,
  refreshTimer: null,

  setLocation: (location) => {
    set({ location });
    // 재생 중이 아닐 때 선택 즉시 날씨 데이터 조회
    const { playbackState } = get();
    if (playbackState === 'idle' || playbackState === 'error') {
      get().fetchWeatherForLocation(location);
    }
  },
  setGenre: (genre) => set({ genre }),
  setWeather: (weather) => set({ weather }),
  setMusicParams: (musicParams) => set({ musicParams }),
  setCaption: (caption) => set({ caption }),
  setPlaybackState: (playbackState) => set({ playbackState }),
  setError: (error) => set({ error }),
  setRefreshTimer: (refreshTimer) => set({ refreshTimer }),

  fetchWeatherForLocation: async (location) => {
    set({ isLoadingWeather: true, error: null });
    try {
      const weather = await fetchMarineWeather(location.lat, location.lon);
      const { genre } = get();
      const musicParams = mapWeatherToMusic(weather, genre);
      set({ weather, musicParams });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '날씨 데이터 조회 실패';
      set({ error: msg });
    } finally {
      set({ isLoadingWeather: false });
    }
  },
}));
