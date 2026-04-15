'use client';

import type { OceanLocation } from '@/types';
import { OCEAN_LOCATIONS } from '@/lib/locations';

const LOCATION_META: Record<string, { icon: string; tag: string; freq: string }> = {
  jeju:        { icon: '🌊', tag: '따뜻한 해류', freq: '33.5°N' },
  'east-sea':  { icon: '🌀', tag: '깊고 차가운', freq: '38.0°N' },
  'west-sea':  { icon: '🌅', tag: '조석간만',   freq: '36.5°N' },
  'south-sea': { icon: '⛵', tag: '다도해',     freq: '34.8°N' },
  dokdo:       { icon: '🪨', tag: '외해',      freq: '37.2°N' },
  busan:       { icon: '🌉', tag: '해협 입구',  freq: '35.1°N' },
};

interface LocationSelectorProps {
  value: OceanLocation;
  onChange: (location: OceanLocation) => void;
  disabled?: boolean;
}

export default function LocationSelector({ value, onChange, disabled }: LocationSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {OCEAN_LOCATIONS.map((loc) => {
        const meta = LOCATION_META[loc.id] ?? { icon: '🌊', tag: '', freq: '' };
        const isActive = value.id === loc.id;

        return (
          <button
            key={loc.id}
            onClick={() => !disabled && onChange(loc)}
            disabled={disabled}
            className={`
              relative flex items-start gap-2.5 px-3 py-2.5 text-left
              transition-all duration-200
              ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
            `}
            style={{
              background: isActive ? 'rgba(0,229,200,0.06)' : 'var(--ds-panel)',
              border: `1px solid ${isActive ? 'var(--ds-border-acc)' : 'var(--ds-border)'}`,
              borderLeft: isActive ? '2px solid var(--ds-accent)' : `1px solid var(--ds-border)`,
              borderRadius: '4px',
            }}
          >
            {/* 이모지 */}
            <span className="text-xs shrink-0 leading-tight mt-[1px]">{meta.icon}</span>

            {/* 텍스트 */}
            <div className="min-w-0 flex-1">
              <p
                className="text-[11px] font-semibold truncate leading-tight"
                style={{
                  color: isActive ? 'var(--ds-accent)' : 'var(--ds-t1)',
                  fontFamily: 'var(--font-syne)',
                }}
              >
                {loc.nameKo}
              </p>
              <p
                className="text-[9px] truncate mt-[2px]"
                style={{
                  color: isActive ? 'var(--ds-accent-mid)' : 'var(--ds-t3)',
                  fontFamily: 'var(--font-jb-mono)',
                }}
              >
                {meta.tag}
              </p>
            </div>

            {/* 좌표 레이블 (활성일 때) */}
            {isActive && (
              <span
                className="text-[8px] shrink-0 self-end leading-none"
                style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
              >
                {meta.freq}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
