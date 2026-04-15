'use client';

import type { MusicParameters } from '@/types';

interface MusicParamsProps {
  params: MusicParameters;
}

const MODE_MAP: Record<MusicParameters['mode'], { label: string; color: string }> = {
  major:    { label: 'MAJOR',    color: '#00e5c8' },
  minor:    { label: 'MINOR',    color: '#8080e0' },
  dorian:   { label: 'DORIAN',   color: '#a78bfa' },
  phrygian: { label: 'PHRYGIAN', color: '#e879a0' },
};

export default function MusicParams({ params }: MusicParamsProps) {
  const mode = MODE_MAP[params.mode];

  return (
    <div>
      {/* 섹션 헤더 */}
      <div className="flex items-center gap-2 mb-4">
        <span
          className="text-[9px] tracking-[0.4em] uppercase"
          style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
        >
          MUSIC PARAMS
        </span>
        <div className="flex-1 h-px" style={{ background: 'var(--ds-border)' }} />
      </div>

      {/* 핵심 3개 수치 */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        <BigStat label="KEY" color="#00e5c8">
          {params.key}
        </BigStat>
        <BigStat label="BPM" color="#f0a830">
          {params.tempo}
        </BigStat>
        <BigStat label="DYN" color="#a78bfa">
          {params.dynamicLevel}
        </BigStat>
      </div>

      {/* 나머지 데이터 행들 */}
      <div className="space-y-1.5">
        {/* 음계 모드 */}
        <DataRow label="MODE">
          <span
            className="text-[11px] font-bold tracking-[0.15em]"
            style={{ color: mode.color, fontFamily: 'var(--font-jb-mono)' }}
          >
            {mode.label}
          </span>
          <span
            className="text-[9px] ml-2"
            style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
          >
            {params.mode === 'major' && '밝음'}{params.mode === 'minor' && '어두움'}
            {params.mode === 'dorian' && '신비'}{params.mode === 'phrygian' && '냉혹'}
          </span>
        </DataRow>

        {/* 악기 구성 */}
        <DataRow label="INSTRU">
          <div className="flex flex-wrap gap-1">
            {params.orchestration.map((inst) => (
              <span
                key={inst}
                className="text-[8px] px-1.5 py-[2px] tracking-[0.05em]"
                style={{
                  color: 'var(--ds-t2)',
                  background: 'var(--ds-surface)',
                  border: '1px solid var(--ds-border)',
                  borderRadius: '2px',
                  fontFamily: 'var(--font-jb-mono)',
                }}
              >
                {inst}
              </span>
            ))}
          </div>
        </DataRow>

        {/* 강도 */}
        <DataRow label="INTENSITY">
          <div className="flex items-center gap-3 flex-1">
            <IntensityBars value={params.intensity} />
            <span
              className="text-[11px] font-bold tabular-nums shrink-0"
              style={{ color: '#00e5c8', fontFamily: 'var(--font-jb-mono)' }}
            >
              {Math.round(params.intensity * 100)}%
            </span>
          </div>
        </DataRow>

        {/* 분위기 */}
        <DataRow label="MOOD">
          <span
            className="text-[10px] leading-relaxed"
            style={{ color: 'var(--ds-t2)', fontFamily: 'var(--font-jb-mono)' }}
          >
            {params.mood}
          </span>
        </DataRow>
      </div>
    </div>
  );
}

function BigStat({
  label,
  color,
  children,
}: {
  label: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="relative flex flex-col items-center py-4 overflow-hidden"
      style={{
        background: 'var(--ds-panel)',
        border: '1px solid var(--ds-border)',
        borderRadius: '4px',
      }}
    >
      {/* 상단 accent 라인 */}
      <div
        className="absolute top-0 left-0 right-0 h-[1px]"
        style={{ background: `linear-gradient(90deg, ${color}70, transparent)` }}
      />
      <span
        className="text-[8px] tracking-[0.3em] uppercase mb-2"
        style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
      >
        {label}
      </span>
      <span
        className="text-[26px] font-bold leading-none tabular-nums"
        style={{ color, fontFamily: 'var(--font-jb-mono)' }}
      >
        {children}
      </span>
    </div>
  );
}

function DataRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      className="flex items-start gap-3 px-3 py-2.5"
      style={{
        background: 'var(--ds-panel)',
        border: '1px solid var(--ds-border)',
        borderRadius: '4px',
      }}
    >
      <span
        className="text-[8px] tracking-[0.15em] w-16 shrink-0 pt-[2px] select-none"
        style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
      >
        {label}
      </span>
      <div className="flex-1 min-w-0 flex items-center">{children}</div>
    </div>
  );
}

function IntensityBars({ value }: { value: number }) {
  const bars = 20;
  const filled = Math.round(value * bars);

  return (
    <div className="flex items-end gap-[2px] h-4 flex-1">
      {Array.from({ length: bars }).map((_, i) => {
        const isFilled = i < filled;
        const intensity = (i + 1) / bars;
        const barColor = isFilled
          ? `hsl(${170 - intensity * 40}, 80%, ${45 + intensity * 20}%)`
          : undefined;
        return (
          <div
            key={i}
            className="flex-1 rounded-[1px] transition-all duration-500"
            style={{
              height: `${35 + Math.sin((i / bars) * Math.PI) * 65}%`,
              backgroundColor: isFilled ? barColor : '#0d1e2e',
              boxShadow: isFilled ? `0 0 3px ${barColor}80` : 'none',
            }}
          />
        );
      })}
    </div>
  );
}
