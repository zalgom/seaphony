'use client';

import { useEffect, useRef } from 'react';
import { useOceanMusicStore } from '@/store/oceanMusicStore';

export default function WaveVisualizer() {
  const { weather, musicParams, playbackState, theme } = useOceanMusicStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const timeRef = useRef(0);

  // 최신 값을 ref로 유지 → 애니메이션 루프가 항상 최신 값을 읽음
  const stateRef = useRef({ weather, musicParams, playbackState, theme });
  useEffect(() => {
    stateRef.current = { weather, musicParams, playbackState, theme };
  }, [weather, musicParams, playbackState, theme]);

  // 애니메이션 루프 — 마운트/언마운트 시만 실행
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 캔버스 크기 설정
    const resize = () => {
      const dpr = window.devicePixelRatio ?? 1;
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    function draw() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { weather, musicParams, playbackState, theme } = stateRef.current;
      const isPlaying = playbackState === 'playing' || playbackState === 'fading';
      const isLight = theme === 'light';
      const intensity = musicParams?.intensity ?? 0.2;
      const waveHeight = weather?.waveHeight ?? 1;
      const tempo = musicParams?.tempo ?? 60;

      const dpr = window.devicePixelRatio ?? 1;
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const speed = isPlaying ? (tempo / 60) * 0.018 : 0.004;
      timeRef.current += speed;
      const t = timeRef.current;

      ctx.clearRect(0, 0, W, H);

      // 배경 — 테마에 따라 분기
      if (isLight) {
        ctx.fillStyle = 'rgba(230,240,248,1)';
        ctx.fillRect(0, 0, W, H);
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, 'rgba(230,240,248,0)');
        bg.addColorStop(0.6, 'rgba(210,228,240,0.5)');
        bg.addColorStop(1, 'rgba(230,240,248,0.95)');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
      } else {
        ctx.fillStyle = 'rgba(5,11,20,1)';
        ctx.fillRect(0, 0, W, H);
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, 'rgba(5,11,20,0)');
        bg.addColorStop(0.6, 'rgba(6,13,28,0.5)');
        bg.addColorStop(1, 'rgba(5,11,20,0.9)');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
      }

      const baseAmp = isPlaying ? Math.max(waveHeight * 26 * intensity, 14) : 8;

      const layers = isLight
        ? [
            { amp: baseAmp,        freq: 0.014, phase: 0,   color: 'rgba(0,150,136,0.38)',  yOffset: 0.58 },
            { amp: baseAmp * 0.78, freq: 0.022, phase: 2.1, color: 'rgba(0,118,106,0.24)',  yOffset: 0.67 },
            { amp: baseAmp * 0.58, freq: 0.032, phase: 4.2, color: 'rgba(42,96,180,0.14)',  yOffset: 0.75 },
            { amp: baseAmp * 0.38, freq: 0.044, phase: 6.3, color: 'rgba(192,120,0,0.10)',  yOffset: 0.83 },
          ]
        : [
            { amp: baseAmp,        freq: 0.014, phase: 0,   color: 'rgba(0,229,200,0.42)',  yOffset: 0.58 },
            { amp: baseAmp * 0.78, freq: 0.022, phase: 2.1, color: 'rgba(0,180,160,0.28)',  yOffset: 0.67 },
            { amp: baseAmp * 0.58, freq: 0.032, phase: 4.2, color: 'rgba(80,90,200,0.18)',  yOffset: 0.75 },
            { amp: baseAmp * 0.38, freq: 0.044, phase: 6.3, color: 'rgba(240,168,48,0.12)', yOffset: 0.83 },
          ];

      layers.forEach(({ amp, freq, phase, color, yOffset }) => {
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 2) {
          const y =
            H * yOffset +
            Math.sin(x * freq + t + phase) * amp +
            Math.sin(x * freq * 0.53 + t * 0.72 + phase) * amp * 0.38;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, H * yOffset - amp, 0, H);
        grad.addColorStop(0, color);
        grad.addColorStop(1, isLight ? 'rgba(230,240,248,0)' : 'rgba(5,11,20,0)');
        ctx.fillStyle = grad;
        ctx.fill();
      });

      // 파동 라인 (가장 위 레이어만 선으로 강조)
      if (isPlaying) {
        const topLayer = layers[0];
        ctx.beginPath();
        for (let x = 0; x <= W; x += 2) {
          const y =
            H * topLayer.yOffset +
            Math.sin(x * topLayer.freq + t + topLayer.phase) * topLayer.amp +
            Math.sin(x * topLayer.freq * 0.53 + t * 0.72 + topLayer.phase) * topLayer.amp * 0.38;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isLight ? 'rgba(0,150,136,0.5)' : 'rgba(0,229,200,0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // 파티클
      if (isPlaying && intensity > 0.3) {
        const count = Math.floor(intensity * 12);
        for (let i = 0; i < count; i++) {
          const x = ((t * 26 * (i + 1)) % W);
          const y = H * 0.56 + Math.sin(t * 1.8 + i) * 20;
          const alpha = 0.2 + Math.sin(t * 1.2 + i) * 0.12;
          const size = 1 + Math.sin(t + i * 0.7) * 0.5;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fillStyle = isLight ? `rgba(0,150,136,${alpha})` : `rgba(0,229,200,${alpha})`;
          ctx.fill();
        }
      }

      // 좌측 소나 도트 (재생 중일 때)
      if (isPlaying) {
        const dotX = 20;
        const dotY = H * 0.12;
        const pulse = 0.5 + Math.sin(t * 3) * 0.5;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 2.5, 0, Math.PI * 2);
        const dotColor = isLight ? '0,150,136' : '0,229,200';
        ctx.fillStyle = `rgba(${dotColor},${0.5 + pulse * 0.4})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(dotX, dotY, 5 + pulse * 5, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${dotColor},${0.18 * pulse})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      animFrameRef.current = requestAnimationFrame(draw);
    }

    animFrameRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      observer.disconnect();
    };
  }, []); // 마운트 시 한 번만 실행

  return (
    <div className="relative w-full" style={{ borderBottom: '1px solid var(--ds-border)' }}>
      <canvas
        ref={canvasRef}
        className="w-full h-64"
        style={{ imageRendering: 'crisp-edges', display: 'block' }}
      />
      {/* Depth Station 스캔라인 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,229,200,0.018) 3px, rgba(0,229,200,0.018) 4px)',
        }}
      />
      {/* 비네트 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 100% 100% at 50% 50%, transparent 50%, rgba(5,11,20,0.7) 100%)',
        }}
      />
      {/* 좌측 상단 LIVE 뱃지 */}
      <div
        className="absolute top-3 left-4 flex items-center gap-1.5 px-2 py-1"
        style={{
          background: 'rgba(5,11,20,0.7)',
          border: '1px solid var(--ds-border)',
          borderRadius: '2px',
        }}
      >
        <span
          className="w-1 h-1 rounded-full animate-pulse"
          style={{ backgroundColor: 'var(--ds-accent)' }}
        />
        <span
          className="text-[8px] tracking-[0.3em]"
          style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
        >
          LIVE
        </span>
      </div>
      {/* 하단 페이드 — 테마 대응은 CSS 변수로 처리 */}
      <div
        className="absolute bottom-0 left-0 right-0 h-14 pointer-events-none"
        style={{ background: 'linear-gradient(to top, var(--ds-void) 0%, transparent 100%)' }}
      />
    </div>
  );
}
