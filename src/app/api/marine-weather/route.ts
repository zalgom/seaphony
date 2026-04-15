import { NextRequest, NextResponse } from 'next/server';
import { fetchMarineWeather } from '@/lib/marineApi';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = parseFloat(searchParams.get('lat') ?? '33.5');
  const lon = parseFloat(searchParams.get('lon') ?? '126.5');

  if (isNaN(lat) || isNaN(lon)) {
    return NextResponse.json({ error: '유효하지 않은 좌표입니다.' }, { status: 400 });
  }

  try {
    const weather = await fetchMarineWeather(lat, lon);
    return NextResponse.json(weather);
  } catch (err) {
    const message = err instanceof Error ? err.message : '알 수 없는 오류';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
