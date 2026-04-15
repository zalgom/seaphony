import type { MarineWeatherData, MusicGenre, MusicParameters } from '@/types';

const KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const DYNAMIC_LABELS = ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'];

export function mapWeatherToMusic(
  weather: MarineWeatherData,
  genre: MusicGenre = 'orchestra',
): MusicParameters {
  const tempo       = computeTempo(weather);
  const key         = computeKey(weather);
  const mode        = computeMode(weather);
  const dynamicLevel= computeDynamic(weather);
  const intensity   = computeIntensity(weather);
  const orchestration = buildOrchestration(genre, weather);
  const mood        = buildMood(weather);
  const prompt      = buildPrompt({ tempo, key, mode, dynamicLevel, orchestration, mood, intensity, genre }, weather);

  return { tempo, key, mode, dynamicLevel, orchestration, mood, intensity, genre, prompt };
}

// ─── 템포 ────────────────────────────────────────────────────────────────────
// 파주기(주) + 너울(보조) + 풍속(보조)으로 40~168 BPM — 넓은 범위 확보
function computeTempo(w: MarineWeatherData): number {
  const period = clamp(w.wavePeriod, 3, 22);
  // 파주기: 3s → 168 BPM, 22s → 42 BPM (비선형 감쇠)
  const base = Math.round(210 - (period - 3) ** 1.3 * 9.5);
  // 너울 높을수록 더 느리게 (최대 -18)
  const swellMod = -Math.round(clamp(w.swellHeight, 0, 6) * 3);
  // 풍속 높을수록 약간 빠르게 (최대 +14)
  const windMod = Math.round(clamp(w.windSpeed, 0, 25) * 0.56);
  return clamp(base + swellMod + windMod, 40, 168);
}

// ─── 조성 ────────────────────────────────────────────────────────────────────
// 파향(주) + 풍향 이탈각(보조)으로 조성 결정 → 미세 방향 차이도 반영
function computeKey(w: MarineWeatherData): string {
  const primary = Math.round(w.waveDirection / 30) % 12;
  // 풍향-파향 차이: 60° 이상 이탈 시 반음 상승, 240° 이상 시 반음 하강
  const divergence = ((w.windDirection - w.waveDirection + 360) % 360);
  const offset = divergence > 270 ? -1 : divergence > 80 ? 1 : 0;
  return KEYS[(primary + offset + 12) % 12];
}

// ─── 음계 모드 ───────────────────────────────────────────────────────────────
// 수온(주) + 시정(보조) + 너울(보조) — 3중 조합으로 미세 날씨도 모드 변화
function computeMode(w: MarineWeatherData): MusicParameters['mode'] {
  // 짙은 안개: 시정 < 3km → 신비/냉혹 강제
  if (w.visibility < 1.5) return w.swellHeight > 1.5 ? 'phrygian' : 'minor';
  if (w.visibility < 3 && w.swellHeight > 2) return 'phrygian';

  // 수온 기반 (기존보다 세밀한 구간)
  if (w.waterTemperature < 8)  return 'phrygian';
  if (w.waterTemperature < 13) return 'minor';
  if (w.waterTemperature < 19) return 'dorian';
  return 'major';
}

// ─── 다이나믹 레벨 ──────────────────────────────────────────────────────────
// 파고 + 풍속 결합 에너지로 8단계 분류
function computeDynamic(w: MarineWeatherData): string {
  const energy = w.waveHeight * 1.4 + w.windSpeed * 0.18 + w.swellHeight * 0.7;
  const idx = Math.min(
    DYNAMIC_LABELS.length - 1,
    Math.floor(energy / 1.6),
  );
  return DYNAMIC_LABELS[idx];
}

// ─── 강도 (0~1) ──────────────────────────────────────────────────────────────
// 기존보다 더 많은 요소 반영, 민감도 향상
function computeIntensity(w: MarineWeatherData): number {
  const waveContrib  = clamp(w.waveHeight / 5, 0, 1)   * 0.38;
  const windContrib  = clamp(w.windSpeed / 25, 0, 1)   * 0.28;
  const swellContrib = clamp(w.swellHeight / 4, 0, 1)  * 0.20;
  const fogContrib   = clamp(1 - w.visibility / 20, 0, 1) * 0.14;
  return clamp(waveContrib + windContrib + swellContrib + fogContrib, 0.02, 1);
}

// ─── 악기 구성 ───────────────────────────────────────────────────────────────
// 에너지 점수로 8단계 분류 → 중간 구간 세분화
function buildOrchestration(genre: MusicGenre, w: MarineWeatherData): string[] {
  // 에너지: 파고·풍속·너울 결합 (0~100+ 범위)
  const e = w.waveHeight * 8 + w.windSpeed * 1.5 + w.swellHeight * 4;
  switch (genre) {
    case 'kpop': return orchKpop(e);
    case 'edm':  return orchEdm(e);
    default:     return orchOrchestra(e);
  }
}

function orchOrchestra(e: number): string[] {
  if (e < 4)  return ['solo violin sul tasto', 'harp harmonics', 'breath flute'];
  if (e < 10) return ['solo cello', 'harp', 'solo flute'];
  if (e < 18) return ['string trio', 'solo oboe', 'harp'];
  if (e < 28) return ['string quartet', 'woodwind duo', 'harp'];
  if (e < 42) return ['chamber strings', 'woodwind quintet', 'harp'];
  if (e < 60) return ['full strings', 'woodwinds', 'light brass', 'harp'];
  if (e < 82) return ['full strings', 'woodwinds', 'french horns', 'timpani'];
  if (e < 110)return ['full orchestra', 'brass section', 'percussion', 'strings'];
  return       ['full orchestra fortissimo', 'brass choir', 'organ', 'choir', 'timpani'];
}

function orchKpop(e: number): string[] {
  if (e < 4)  return ['acoustic guitar', 'ambient pad', 'airy whisper vocals'];
  if (e < 10) return ['acoustic guitar', 'soft synth pad', 'breathy vocals'];
  if (e < 18) return ['nylon guitar', 'synth pad', 'gentle piano', 'vocals'];
  if (e < 28) return ['electric piano', 'synth pad', 'light drum machine', 'vocals'];
  if (e < 42) return ['synth bass', 'layered pads', 'drum machine', 'harmonized vocals', 'piano'];
  if (e < 60) return ['808 bass', 'lead synth', 'punchy drums', 'vocal chops', 'piano'];
  if (e < 82) return ['808 bass', 'supersaw', 'heavy drums', 'vocal harmonics', 'brass stabs'];
  return       ['distorted 808 bass', 'power synth lead', 'heavy drum machine', 'choir', 'orchestral hits'];
}

function orchEdm(e: number): string[] {
  if (e < 4)  return ['sub bass drone', 'reverb pad', 'soft arpeggio'];
  if (e < 10) return ['ambient synth pad', 'soft arpeggiator', 'sub bass'];
  if (e < 18) return ['pad synth', 'soft kick', 'bass synth', 'arpeggio'];
  if (e < 28) return ['synth arpeggiator', 'four-on-the-floor kick', 'bass synth', 'atmospheric pad'];
  if (e < 42) return ['sidechain pad', 'punchy kick', 'bass line', 'pluck synth'];
  if (e < 60) return ['sidechain lead', 'punchy kick', 'rolling bass', 'trance arpeggio', 'reverb pad'];
  if (e < 82) return ['supersaw lead', 'sidechain kick', 'rolling bassline', 'white noise sweep'];
  return       ['massive supersaw', 'heavy sidechain kick', 'distorted bass drop', 'stab synth', 'orchestral riser'];
}

// ─── 감성 키워드 ─────────────────────────────────────────────────────────────
function buildMood(w: MarineWeatherData): string {
  const parts: string[] = [];

  // 파고
  if      (w.waveHeight < 0.3) parts.push('glassy calm, crystalline stillness');
  else if (w.waveHeight < 0.8) parts.push('gentle undulation, soft lapping');
  else if (w.waveHeight < 1.5) parts.push('rolling rhythm, fluid momentum');
  else if (w.waveHeight < 2.5) parts.push('swelling power, surging motion');
  else if (w.waveHeight < 4)   parts.push('forceful surge, driving intensity');
  else                          parts.push('tempestuous, storm-driven chaos');

  // 수온
  if      (w.waterTemperature < 8)  parts.push('icy bleakness');
  else if (w.waterTemperature < 13) parts.push('cold introspection');
  else if (w.waterTemperature < 18) parts.push('cool clarity');
  else if (w.waterTemperature < 23) parts.push('warm openness');
  else                               parts.push('lush warmth');

  // 시정
  if      (w.visibility < 1)   parts.push('dense fog, eerie silence');
  else if (w.visibility < 3)   parts.push('misty veil, dreamlike haze');
  else if (w.visibility < 7)   parts.push('atmospheric mist');
  else if (w.visibility > 15)  parts.push('crisp horizon, open expanse');

  // 너울
  if      (w.swellHeight > 4)  parts.push('deep oceanic majesty');
  else if (w.swellHeight > 2)  parts.push('broad swell, ancient depth');
  else if (w.swellHeight > 1)  parts.push('gentle underlying pulse');

  // 풍속
  if      (w.windSpeed > 20)   parts.push('howling urgency');
  else if (w.windSpeed > 12)   parts.push('brisk momentum');
  else if (w.windSpeed < 2)    parts.push('breathless stillness');

  return parts.join(', ');
}

// ─── 프롬프트 빌더 ───────────────────────────────────────────────────────────
// 세밀한 날씨 차이가 실제 음악 변화로 이어지도록 구체적 지시 포함
function buildPrompt(
  params: Omit<MusicParameters, 'prompt'>,
  w: MarineWeatherData,
): string {
  const rhythmFeel    = getRhythmicFeel(w.wavePeriod, w.swellHeight);
  const textureLine   = getTexture(w.visibility, w.swellHeight, w.windSpeed);
  const harmonicColor = getHarmonicColor(params.mode, w.waterTemperature, w.swellHeight);
  const articulation  = getArticulation(w.wavePeriod, w.windSpeed, w.waveHeight);
  const dynamicArc    = getDynamicArc(params.intensity, w.waveHeight, w.windSpeed);

  const core = [
    `Key: ${params.key} ${params.mode}.`,
    `Tempo: ${params.tempo} BPM.`,
    `Dynamic: ${params.dynamicLevel}.`,
    `Ensemble: ${params.orchestration.join(', ')}.`,
    `Mood: ${params.mood}.`,
    rhythmFeel,
    textureLine,
    harmonicColor,
    articulation,
    dynamicArc,
  ].join(' ');

  switch (params.genre) {
    case 'kpop':
      return `${core} K-pop production style: polished synth-pop with ocean-inspired atmospheric layers, no lyrics, continuous texture.`;
    case 'edm':
      return `${core} Electronic dance music: driving groove with oceanic soundscape, sidechain compression, no vocals.`;
    default:
      return `${core} Cinematic orchestral composition, continuous flowing texture, no vocals.`;
  }
}

// ─── 서술적 기술 요소들 ───────────────────────────────────────────────────────

// 리듬 느낌: 파주기 + 너울로 박자감 서술
function getRhythmicFeel(wavePeriod: number, swellHeight: number): string {
  if (wavePeriod < 4.5)
    return 'Irregular choppy rhythm with quick syncopated motifs and short phrases.';
  if (wavePeriod < 6)
    return 'Light 3/4 waltz feel, delicate eighth-note patterns, gentle forward push.';
  if (wavePeriod < 8)
    return 'Fluid 6/8 sway, broad lilting phrases, unhurried pulse.';
  if (wavePeriod < 11)
    return `Slow 4/4 with long melodic arcs${swellHeight > 1.5 ? ', deep sustained bass pedal tone' : ', spacious breath between phrases'}.`;
  if (wavePeriod < 15)
    return `Meditative slow pulse, whole-note harmonics${swellHeight > 2 ? ', organ-like long tones' : ', expansive rests'}.`;
  return `Free-tempo rubato, vast time-suspended texture, ${swellHeight > 3 ? 'monumental deep drones' : 'near-static slow evolution'}.`;
}

// 텍스처 밀도: 시정·너울·풍속 결합
function getTexture(visibility: number, swellHeight: number, windSpeed: number): string {
  // 시정으로 기본 밀도, 너울·풍속으로 조정
  const fogScore = visibility < 2 ? 0 : visibility < 5 ? 1 : visibility < 12 ? 2 : 3;
  const energyBoost = (swellHeight > 2.5 || windSpeed > 14) ? 1 : 0;
  const level = clamp(fogScore + energyBoost, 0, 3);
  return [
    'Extremely sparse single-line texture, vast empty space, long silences between events.',
    'Thin two-voice counterpoint, translucent layers, minimal harmonic filling.',
    'Moderate three-voice texture, balanced harmonic density, clear inner voices.',
    'Rich full-spectrum harmony, dense layering, every register occupied simultaneously.',
  ][level];
}

// 화성 색감: 모드 + 수온 + 너울
function getHarmonicColor(
  mode: MusicParameters['mode'],
  temp: number,
  swellHeight: number,
): string {
  const base: Record<MusicParameters['mode'], string> = {
    major:    'Bright diatonic harmony, warm tertian chords',
    dorian:   'Raised sixth modal color, bittersweet suspended chords',
    minor:    'Deep natural minor, dark descending bass lines',
    phrygian: 'Half-step upper neighbor tension, flat-II chord resolutions',
  };
  const tempColor =
    temp < 10 ? ', cold austere open fifths'
    : temp < 15 ? ', sparse open intervals with minor ninth tension'
    : temp < 20 ? ', lush added-ninth chords'
    : ', sun-warmed major seventh color';
  const swellColor = swellHeight > 2.5 ? ', deep sustained pedal tones in the low register' : '';
  return `${base[mode]}${tempColor}${swellColor}.`;
}

// 아티큘레이션: 파주기 + 풍속 + 파고
function getArticulation(wavePeriod: number, windSpeed: number, waveHeight: number): string {
  const legato = wavePeriod > 9 && windSpeed < 10;
  const staccato = windSpeed > 16 || wavePeriod < 5;
  const pizz = waveHeight < 0.5 && windSpeed < 5;

  if (pizz)     return 'Delicate pizzicato articulation, each note isolated like a water droplet.';
  if (staccato) return 'Sharp staccato articulation, detached pointed attacks, dry resonance.';
  if (legato)   return 'Long legato bowing, seamless phrase connections, smooth sustained lines.';
  return 'Mixed articulation: legato melodic lines with occasional staccato punctuation.';
}

// 다이나믹 아크: 강도 + 파고 + 풍속
function getDynamicArc(intensity: number, waveHeight: number, windSpeed: number): string {
  if (intensity < 0.15)
    return 'Flat dynamic pianissimo throughout, barely audible, hushed and distant.';
  if (intensity < 0.3)
    return 'Gentle swell from pp to p, subtle breathing dynamic shape.';
  if (intensity < 0.5)
    return waveHeight > 0.8
      ? 'Wave-like dynamic undulation, mp rising to mf then back, organic ebb and flow.'
      : 'Steady mp with occasional soft crescendo peaks.';
  if (intensity < 0.7)
    return windSpeed > 10
      ? 'Urgent forward dynamic drive, f with sudden sharp accent peaks.'
      : 'Broad mf to f arc, powerful yet controlled swell.';
  if (intensity < 0.85)
    return 'Relentless ff energy, driving dynamic pressure with crashing accent points.';
  return 'Maximum fff intensity throughout, overwhelming force, no dynamic retreat.';
}

// ─── 유틸 ──────────────────────────────────────────────────────────────────
function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
