'use client';

import type { MarineWeatherData } from '@/types';

interface WeatherDisplayProps {
  weather: MarineWeatherData;
}

interface WeatherItem {
  label: string;
  value: string;
  unit: string;
  color: string;
}

function getWaveCondition(height: number): { label: string; color: string } {
  if (height < 0.3) return { label: 'CALM',    color: '#5bc8ff' };
  if (height < 1)   return { label: 'LIGHT',   color: '#00e5c8' };
  if (height < 2.5) return { label: 'MODERATE',color: '#f0a830' };
  if (height < 4)   return { label: 'ROUGH',   color: '#e07030' };
  return              { label: 'STORM',    color: '#e04040' };
}

function getWindDirection(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(degrees / 45) % 8];
}

export default function WeatherDisplay({ weather }: WeatherDisplayProps) {
  const condition = getWaveCondition(weather.waveHeight);

  const items: WeatherItem[] = [
    { label: 'WAVE HT',  value: weather.waveHeight.toFixed(1),              unit: 'm',   color: '#5bc8ff' },
    { label: 'PERIOD',   value: weather.wavePeriod.toFixed(1),              unit: 's',   color: '#00e5c8' },
    { label: 'WIND SPD', value: weather.windSpeed.toFixed(1),               unit: 'm/s', color: '#4dc8a8' },
    { label: 'WIND DIR', value: getWindDirection(weather.windDirection),    unit: '',    color: '#50c870' },
    { label: 'WATER °C', value: weather.waterTemperature.toFixed(1),       unit: '°C',  color: '#60b8d8' },
    { label: 'SWELL',    value: weather.swellHeight.toFixed(1),             unit: 'm',   color: '#8080e0' },
    { label: 'VISIBIL',  value: weather.visibility.toFixed(1),             unit: 'km',  color: '#9070d8' },
    { label: 'WAVE DIR', value: getWindDirection(weather.waveDirection),   unit: '',    color: '#b068b8' },
  ];

  return (
    <div>
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span
            className="text-[9px] tracking-[0.4em] uppercase"
            style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
          >
            MARINE DATA
          </span>
          <span
            className="w-1 h-1 rounded-full animate-pulse"
            style={{ backgroundColor: 'var(--ds-accent)' }}
          />
        </div>
        {/* 파도 상태 배지 */}
        <span
          className="text-[9px] px-2.5 py-1 font-bold tracking-[0.2em]"
          style={{
            color: condition.color,
            background: `${condition.color}12`,
            border: `1px solid ${condition.color}35`,
            fontFamily: 'var(--font-jb-mono)',
            borderRadius: '2px',
          }}
        >
          {condition.label}
        </span>
      </div>

      {/* 데이터 그리드 */}
      <div className="grid grid-cols-4 gap-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center py-3.5 px-2 relative overflow-hidden"
            style={{
              background: 'var(--ds-panel)',
              border: '1px solid var(--ds-border)',
              borderTop: `1px solid ${item.color}30`,
              borderRadius: '4px',
            }}
          >
            {/* 상단 컬러 accent 라인 */}
            <div
              className="absolute top-0 left-0 right-0 h-[1px]"
              style={{ background: `linear-gradient(90deg, ${item.color}60, transparent)` }}
            />
            <span
              className="text-[8px] tracking-[0.15em] uppercase mb-2 select-none"
              style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
            >
              {item.label}
            </span>
            <span
              className="text-[20px] font-bold tabular-nums leading-none"
              style={{ color: item.color, fontFamily: 'var(--font-jb-mono)' }}
            >
              {item.value}
            </span>
            {item.unit && (
              <span
                className="text-[8px] mt-1.5 select-none"
                style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
              >
                {item.unit}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* 타임스탬프 */}
      <p
        className="text-[9px] mt-2.5 text-right tabular-nums"
        style={{ color: 'var(--ds-t3)', fontFamily: 'var(--font-jb-mono)' }}
      >
        LAST_UPDATE: {new Date(weather.timestamp).toLocaleTimeString('ko-KR')}
      </p>
    </div>
  );
}
