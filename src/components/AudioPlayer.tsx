'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useOceanMusicStore } from '@/store/oceanMusicStore';

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const CROSSFADE_DURATION_S = 8;

export default function AudioPlayer() {
  const {
    location, genre, playbackState,
    setPlaybackState, setWeather, setMusicParams, setCaption, setError,
    refreshTimer, setRefreshTimer,
  } = useOceanMusicStore();

  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentGainRef = useRef<GainNode | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const isLoadingRef = useRef(false);

  function getAudioContext(): AudioContext {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioContext();
    }
    return audioCtxRef.current;
  }

  const loadAndPlay = useCallback(async (crossfade = false) => {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;
    setPlaybackState(crossfade ? 'fading' : 'loading');
    setError(null);

    try {
      const url = `/api/ocean-music?lat=${location.lat}&lon=${location.lon}&genre=${genre}`;
      const res = await fetch(url);

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }

      const weatherHeader = res.headers.get('X-Weather-Data');
      const musicHeader = res.headers.get('X-Music-Params');
      const captionHeader = res.headers.get('X-Music-Caption');
      if (weatherHeader) setWeather(JSON.parse(weatherHeader));
      if (musicHeader) setMusicParams(JSON.parse(musicHeader));
      if (captionHeader) setCaption(decodeURIComponent(captionHeader));

      const arrayBuffer = await res.arrayBuffer();
      const ctx = getAudioContext();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);

      const newGain = ctx.createGain();
      const newSource = ctx.createBufferSource();
      newSource.buffer = audioBuffer;
      newSource.loop = true;
      newSource.connect(newGain);
      newGain.connect(ctx.destination);

      const now = ctx.currentTime;

      if (crossfade && currentGainRef.current && currentSourceRef.current) {
        newGain.gain.setValueAtTime(0, now);
        newGain.gain.linearRampToValueAtTime(1, now + CROSSFADE_DURATION_S);
        const oldGain = currentGainRef.current;
        oldGain.gain.setValueAtTime(oldGain.gain.value, now);
        oldGain.gain.linearRampToValueAtTime(0, now + CROSSFADE_DURATION_S);
        const oldSource = currentSourceRef.current;
        setTimeout(() => {
          try { oldSource.stop(); } catch { /* 이미 정지됨 */ }
        }, CROSSFADE_DURATION_S * 1000 + 100);
      } else {
        newGain.gain.setValueAtTime(0, now);
        newGain.gain.linearRampToValueAtTime(1, now + 2);
      }

      newSource.start();
      currentGainRef.current = newGain;
      currentSourceRef.current = newSource;
      setPlaybackState('playing');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '알 수 없는 오류';
      setError(msg);
      setPlaybackState('error');
    } finally {
      isLoadingRef.current = false;
    }
  }, [location, genre, setPlaybackState, setWeather, setMusicParams, setError, setCaption]);

  const stop = useCallback(() => {
    if (currentSourceRef.current) {
      try { currentSourceRef.current.stop(); } catch { /* 무시 */ }
      currentSourceRef.current = null;
    }
    if (refreshTimer) {
      clearInterval(refreshTimer);
      setRefreshTimer(null);
    }
    setPlaybackState('idle');
  }, [refreshTimer, setRefreshTimer, setPlaybackState]);

  const start = useCallback(async () => {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') await ctx.resume();
    await loadAndPlay(false);
    const timer = setInterval(() => loadAndPlay(true), REFRESH_INTERVAL_MS);
    setRefreshTimer(timer);
  }, [loadAndPlay, setRefreshTimer]);

  useEffect(() => {
    if (playbackState === 'playing') {
      loadAndPlay(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, genre]);

  useEffect(() => {
    return () => {
      stop();
      audioCtxRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isPlaying = playbackState === 'playing' || playbackState === 'fading';
  const isLoading = playbackState === 'loading';

  const statusMap = {
    idle: 'STANDBY',
    loading: 'GENERATING',
    fading: 'XFADE',
    playing: 'TRANSMITTING',
    error: 'ERROR',
  };
  const statusLabel = statusMap[playbackState] ?? 'STANDBY';

  return (
    <div className="flex flex-col items-center gap-5 py-2">
      {/* ── 소나 핑 버튼 ── */}
      <div className="relative flex items-center justify-center">
        {/* 소나 확산 링 (재생 중에만) */}
        {isPlaying && !isLoading && (
          <>
            <span
              className="sonar-ring absolute w-20 h-20 rounded-full"
              style={{ border: '1px solid var(--ds-accent)', opacity: 0 }}
            />
            <span
              className="sonar-ring-delayed absolute w-20 h-20 rounded-full"
              style={{ border: '1px solid var(--ds-accent)', opacity: 0 }}
            />
            <span
              className="sonar-ring-delayed2 absolute w-20 h-20 rounded-full"
              style={{ border: '1px solid var(--ds-accent)', opacity: 0 }}
            />
          </>
        )}

        <button
          onClick={isPlaying ? stop : start}
          disabled={isLoading}
          aria-label={isPlaying ? '정지' : '재생'}
          className="relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: isPlaying
              ? 'radial-gradient(circle at 40% 35%, rgba(0,229,200,0.18) 0%, transparent 70%)'
              : 'var(--ds-surface)',
            border: isPlaying
              ? '1px solid var(--ds-accent)'
              : '1px solid var(--ds-border-acc)',
            boxShadow: isPlaying
              ? '0 0 24px rgba(0,229,200,0.25), inset 0 0 12px rgba(0,229,200,0.08)'
              : '0 0 0 transparent',
          }}
        >
          {isLoading ? (
            /* 로딩 회전 호 */
            <svg className="animate-spin w-6 h-6" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="var(--ds-border-acc)" strokeWidth="2" />
              <path
                d="M12 2 A10 10 0 0 1 22 12"
                stroke="var(--ds-accent)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : isPlaying ? (
            /* 정지 아이콘 */
            <span className="flex gap-[7px]">
              <span className="w-[3px] h-[16px] rounded-[1px]" style={{ backgroundColor: 'var(--ds-accent)' }} />
              <span className="w-[3px] h-[16px] rounded-[1px]" style={{ backgroundColor: 'var(--ds-accent)' }} />
            </span>
          ) : (
            /* 재생 트라이앵글 */
            <span
              className="ml-[4px]"
              style={{
                borderTop: '9px solid transparent',
                borderBottom: '9px solid transparent',
                borderLeft: '16px solid var(--ds-accent)',
              }}
            />
          )}
        </button>
      </div>

      {/* 상태 텍스트 */}
      <div className="flex items-center gap-2">
        <span
          className="w-1 h-1 rounded-full"
          style={{ backgroundColor: isPlaying ? 'var(--ds-accent)' : 'var(--ds-t3)' }}
        />
        <span
          className="text-[9px] tracking-[0.4em] select-none"
          style={{
            color: isPlaying ? 'var(--ds-accent)' : 'var(--ds-t3)',
            fontFamily: 'var(--font-jb-mono)',
          }}
        >
          {statusLabel}
        </span>
      </div>
    </div>
  );
}
