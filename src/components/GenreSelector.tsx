'use client';

import type { MusicGenre } from '@/types';

interface GenreOption {
  id: MusicGenre;
  label: string;
  sublabel: string;
  icon: string;
  color: string;
  glow: string;
}

const GENRES: GenreOption[] = [
  {
    id: 'orchestra',
    label: 'ORCH',
    sublabel: '오케스트라',
    icon: '🎻',
    color: '#00e5c8',
    glow: 'rgba(0,229,200,0.3)',
  },
  {
    id: 'kpop',
    label: 'KPOP',
    sublabel: 'K-팝',
    icon: '🎤',
    color: '#e879a0',
    glow: 'rgba(232,121,160,0.3)',
  },
  {
    id: 'edm',
    label: 'EDM',
    sublabel: '일렉트로닉',
    icon: '🎧',
    color: '#a78bfa',
    glow: 'rgba(167,139,250,0.3)',
  },
];

interface GenreSelectorProps {
  value: MusicGenre;
  onChange: (genre: MusicGenre) => void;
}

export default function GenreSelector({ value, onChange }: GenreSelectorProps) {
  return (
    <div className="flex gap-1.5">
      {GENRES.map((genre) => {
        const isActive = value === genre.id;
        return (
          <button
            key={genre.id}
            onClick={() => onChange(genre.id)}
            className="flex-1 flex flex-col items-center gap-1.5 py-3 px-2 rounded transition-all duration-200 select-none"
            style={{
              background: isActive ? `rgba(${hexToRgb(genre.color)}, 0.1)` : 'var(--ds-panel)',
              border: `1px solid ${isActive ? genre.color + '50' : 'var(--ds-border)'}`,
              boxShadow: isActive ? `0 0 16px ${genre.glow}` : 'none',
            }}
          >
            {/* 상단 도트 인디케이터 */}
            <span
              className="w-1 h-1 rounded-full"
              style={{
                backgroundColor: isActive ? genre.color : 'var(--ds-t3)',
                boxShadow: isActive ? `0 0 6px ${genre.color}` : 'none',
              }}
            />
            <span className="text-sm leading-none">{genre.icon}</span>
            <span
              className="text-[10px] font-bold leading-none tracking-[0.1em]"
              style={{
                color: isActive ? genre.color : 'var(--ds-t2)',
                fontFamily: 'var(--font-jb-mono)',
              }}
            >
              {genre.label}
            </span>
            <span
              className="text-[8px] leading-none"
              style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
            >
              {genre.sublabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* hex → "r,g,b" 변환 (inline rgba 사용용) */
function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}
