'use client';

import { useEffect } from 'react';
import { useOceanMusicStore } from '@/store/oceanMusicStore';
import LocationSelector from '@/components/LocationSelector';
import GenreSelector from '@/components/GenreSelector';
import WeatherDisplay from '@/components/WeatherDisplay';
import MusicParams from '@/components/MusicParams';
import AudioPlayer from '@/components/AudioPlayer';
import WaveVisualizer from '@/components/WaveVisualizer';

export default function OceanMusicApp() {
  const {
    location, setLocation, genre, setGenre,
    weather, musicParams, caption,
    playbackState, isLoadingWeather, error,
    fetchWeatherForLocation,
    theme, toggleTheme,
  } = useOceanMusicStore();

  useEffect(() => {
    fetchWeatherForLocation(location);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isPlaying = playbackState === 'playing' || playbackState === 'fading';

  return (
    <div
      data-theme={theme}
      className="min-h-screen relative overflow-hidden"
      style={{ backgroundColor: 'var(--ds-void)', color: 'var(--ds-t1)' }}
    >
      {/* 앰비언트 심해 빛 */}
      <div className="fixed inset-0 pointer-events-none">
        {/* 우측 상단 희미한 glow */}
        <div
          className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full opacity-[0.06]"
          style={{ background: 'radial-gradient(circle, var(--ds-accent) 0%, transparent 70%)' }}
        />
        {/* 하단 중앙 앰버 glow (재생 시 강화) */}
        <div
          className="absolute -bottom-40 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full transition-opacity duration-[3000ms]"
          style={{
            background: 'radial-gradient(ellipse, rgba(240,168,48,0.06) 0%, transparent 70%)',
            opacity: isPlaying ? 1 : 0.3,
          }}
        />
        {/* 미세 격자 */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(0,229,200,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,200,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* 레이아웃 */}
      <div className="relative z-10 flex flex-col lg:flex-row min-h-screen">

        {/* ━━━ 좌측 컨트롤 패널 ━━━ */}
        <aside
          className="relative w-full lg:w-[360px] lg:min-h-screen lg:shrink-0 flex flex-col"
          style={{
            background: 'var(--ds-panel)',
            borderRight: '1px solid var(--ds-border)',
          }}
        >
          {/* 상단 accent 라인 */}
          <div
            className="absolute top-0 left-0 right-0 h-[2px]"
            style={{ background: 'linear-gradient(90deg, var(--ds-accent), transparent 70%)' }}
          />

          <div className="flex flex-col gap-6 px-6 pt-8 pb-6 flex-1">
            {/* ── 로고 헤더 ── */}
            <header>
              {/* 상태 칩 + 테마 토글 */}
              <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <span
                  className="w-[5px] h-[5px] rounded-full shrink-0"
                  style={{
                    backgroundColor: isPlaying ? 'var(--ds-accent)' : 'var(--ds-t3)',
                    boxShadow: isPlaying ? '0 0 6px var(--ds-accent)' : 'none',
                    transition: 'all 0.7s',
                  }}
                />
                <span
                  className="text-[10px] tracking-[0.3em] uppercase"
                  style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
                >
                  {isPlaying ? 'LIVE' : 'STANDBY'}
                </span>
              </div>

                {/* 테마 토글 버튼 */}
                <button
                  onClick={toggleTheme}
                  aria-label="테마 전환"
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200"
                  style={{
                    background: 'var(--ds-surface)',
                    border: '1px solid var(--ds-border)',
                    color: 'var(--ds-t2)',
                  }}
                >
                  {theme === 'dark' ? (
                    /* 태양 아이콘 */
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <circle cx="12" cy="12" r="4" />
                      <line x1="12" y1="2" x2="12" y2="5" />
                      <line x1="12" y1="19" x2="12" y2="22" />
                      <line x1="2" y1="12" x2="5" y2="12" />
                      <line x1="19" y1="12" x2="22" y2="12" />
                      <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" />
                      <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" />
                      <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" />
                      <line x1="17.66" y1="6.34" x2="19.78" y2="4.22" />
                    </svg>
                  ) : (
                    /* 달 아이콘 */
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                    </svg>
                  )}
                </button>
              </div>

              {/* 워드마크 */}
              <div className="space-y-1">
                <h1
                  className="text-[38px] font-semibold leading-none tracking-[-0.02em]"
                  style={{ fontFamily: 'var(--font-syne)' }}
                >
                  <span style={{ color: 'var(--ds-t1)' }}>Sea</span>
                  <span style={{ color: 'var(--ds-accent)' }}>Phony</span>
                </h1>
                <p
                  className="text-[11px] leading-snug"
                  style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
                >
                  해양 기상 × AI 음악 생성
                </p>
              </div>
            </header>

            {/* 구분선 */}
            <div style={{ borderTop: '1px solid var(--ds-border)' }} />

            {/* ── 해역 선택 ── */}
            <section>
              <SectionLabel icon="◈">ZONE</SectionLabel>
              <LocationSelector
                value={location}
                onChange={setLocation}
                disabled={playbackState === 'loading'}
              />
            </section>

            {/* ── 장르 ── */}
            <section>
              <SectionLabel icon="◈">SIGNAL TYPE</SectionLabel>
              <GenreSelector value={genre} onChange={setGenre} />
            </section>

            {/* ── 오디오 플레이어 ── */}
            <section>
              <SectionLabel icon="◈">ENGINE</SectionLabel>
              <AudioPlayer />
            </section>

            {/* ── 에러 ── */}
            {error && (
              <div
                className="px-3 py-2.5 rounded text-xs leading-relaxed"
                style={{
                  color: 'var(--ds-danger)',
                  background: 'rgba(224,80,80,0.08)',
                  border: '1px solid rgba(224,80,80,0.2)',
                  fontFamily: 'var(--font-jb-mono)',
                }}
              >
                ⚠ {error}
              </div>
            )}

            {/* ── AI 캡션 ── */}
            {caption && isPlaying && (
              <div
                className="px-4 py-3 rounded"
                style={{
                  background: 'rgba(0,229,200,0.04)',
                  borderLeft: '2px solid var(--ds-accent-mid)',
                }}
              >
                <p
                  className="text-[9px] tracking-[0.35em] uppercase mb-1.5"
                  style={{ color: 'var(--ds-accent)', fontFamily: 'var(--font-jb-mono)' }}
                >
                  AI_DESCRIPTION
                </p>
                <p
                  className="text-[11px] leading-relaxed"
                  style={{ color: 'var(--ds-t2)', fontFamily: 'var(--font-jb-mono)' }}
                >
                  {caption}
                </p>
              </div>
            )}

            {/* ── 푸터 ── */}
            <footer
              className="mt-auto text-[9px] space-y-0.5 leading-relaxed"
              style={{
                color: 'var(--ds-t3)',
                fontFamily: 'var(--font-jb-mono)',
                borderTop: '1px solid var(--ds-border)',
                paddingTop: '12px',
              }}
            >
              <p>SRC: Open-Meteo Marine API</p>
              <p>ENGINE: Google Lyria 3</p>
              <p>REFRESH: 5min · XFADE: 8s</p>
            </footer>
          </div>
        </aside>

        {/* ━━━ 우측 메인 영역 ━━━ */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* 파형 시각화 */}
          <WaveVisualizer />

          {/* 데이터 섹션 */}
          <div
            className="flex-1 px-6 py-6 space-y-8 overflow-y-auto"
            style={{ background: 'var(--ds-void)' }}
          >
            {isLoadingWeather && <WeatherSkeleton />}
            {!isLoadingWeather && weather && <WeatherDisplay weather={weather} />}
            {!isLoadingWeather && musicParams && <MusicParams params={musicParams} />}
          </div>
        </main>
      </div>
    </div>
  );
}

function SectionLabel({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-2.5">
      <span style={{ color: 'var(--ds-accent)', fontSize: '8px' }}>{icon}</span>
      <p
        className="text-[9px] tracking-[0.38em] uppercase select-none"
        style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
      >
        {children}
      </p>
      <div className="flex-1 h-px" style={{ background: 'var(--ds-border)' }} />
    </div>
  );
}

function WeatherSkeleton() {
  return (
    <div className="animate-pulse space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-2 w-24 rounded" style={{ background: 'var(--ds-surface)' }} />
        <div className="h-5 w-16 rounded" style={{ background: 'var(--ds-surface)' }} />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-20 rounded"
            style={{ background: 'var(--ds-panel)', border: '1px solid var(--ds-border)' }}
          />
        ))}
      </div>
    </div>
  );
}
