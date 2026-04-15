import { NextRequest, NextResponse } from 'next/server';
import { fetchMarineWeather } from '@/lib/marineApi';
import { mapWeatherToMusic } from '@/lib/weatherToMusic';
import { generateMusic } from '@/lib/lyriaClient';
import type { MusicGenre } from '@/types';

export const maxDuration = 60; // Vercel 함수 최대 실행 시간 (초)

const VALID_GENRES: MusicGenre[] = ['orchestra', 'kpop', 'edm'];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = parseFloat(searchParams.get('lat') ?? '33.5');
  const lon = parseFloat(searchParams.get('lon') ?? '126.5');
  const genreParam = searchParams.get('genre') ?? 'orchestra';
  const genre: MusicGenre = VALID_GENRES.includes(genreParam as MusicGenre)
    ? (genreParam as MusicGenre)
    : 'orchestra';

  if (isNaN(lat) || isNaN(lon)) {
    return NextResponse.json({ error: '유효하지 않은 좌표입니다.' }, { status: 400 });
  }

  try {
    // 1. 해양 기상 데이터 수집
    const weather = await fetchMarineWeather(lat, lon);

    // 2. 음악 파라미터로 변환 (장르 반영)
    const musicParams = mapWeatherToMusic(weather, genre);

    // 3. Lyria 3 음악 생성
    const { audio, caption } = await generateMusic({ prompt: musicParams.prompt });

    // 4. 응답 헤더에 기상/음악/캡션 정보 포함
    return new NextResponse(audio.buffer as ArrayBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'X-Weather-Data': JSON.stringify(weather),
        'X-Music-Params': JSON.stringify(musicParams),
        'X-Music-Caption': encodeURIComponent(caption),
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('[ocean-music] 오류:', err);

    // Google API 에러 파싱 (JSON 문자열로 오는 경우)
    let message = err instanceof Error ? err.message : '알 수 없는 오류';
    try {
      const parsed: { error?: { code?: number; message?: string; status?: string } } = JSON.parse(message);
      if (parsed.error) {
        const code = parsed.error.code;
        const status = parsed.error.status;
        if (code === 429 || status === 'RESOURCE_EXHAUSTED') {
          message = 'Lyria 3 API 할당량 초과 — Google AI Studio에서 결제 플랜 확인이 필요합니다.';
        } else {
          message = parsed.error.message ?? message;
        }
      }
    } catch {
      // JSON 파싱 실패 시 원본 메시지 그대로 사용
    }

    const httpStatus = message.includes('할당량') || message.includes('quota') ? 429 : 500;
    return NextResponse.json({ error: message }, { status: httpStatus });
  }
}
