import type { OceanLocation } from '@/types';

// 한국 주요 해역 좌표 목록
export const OCEAN_LOCATIONS: OceanLocation[] = [
  {
    id: 'jeju',
    name: 'Jeju Strait',
    nameKo: '제주 해협',
    lat: 33.5,
    lon: 126.5,
    description: '제주도 북쪽 해협, 따뜻한 쿠로시오 해류 영향',
  },
  {
    id: 'east-sea',
    name: 'East Sea (Ulleungdo)',
    nameKo: '동해 (울릉도)',
    lat: 37.5,
    lon: 130.8,
    description: '깊고 차가운 동해, 울릉도 인근 해역',
  },
  {
    id: 'west-sea',
    name: 'West Sea (Incheon)',
    nameKo: '서해 (인천)',
    lat: 37.5,
    lon: 125.5,
    description: '조석간만의 차가 큰 황해, 인천 앞바다',
  },
  {
    id: 'south-sea',
    name: 'South Sea (Yeosu)',
    nameKo: '남해 (여수)',
    lat: 34.7,
    lon: 127.7,
    description: '다도해의 잔잔한 남해, 여수 앞바다',
  },
  {
    id: 'dokdo',
    name: 'Dokdo',
    nameKo: '독도',
    lat: 37.24,
    lon: 131.87,
    description: '동해 먼 바다, 독도 인근 해역',
  },
  {
    id: 'busan',
    name: 'Korea Strait (Busan)',
    nameKo: '대한해협 (부산)',
    lat: 35.1,
    lon: 129.1,
    description: '부산 앞바다, 대한해협 입구',
  },
];
