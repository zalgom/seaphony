import { GoogleGenAI } from '@google/genai';

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) throw new Error('GOOGLE_AI_API_KEY 환경 변수가 설정되지 않았습니다.');
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

export interface LyriaGenerateOptions {
  prompt: string;
}

export interface LyriaResult {
  audio: Buffer;
  caption: string; // Lyria가 생성한 음악 설명
}

// Lyria 3 음악 생성
export async function generateMusic(options: LyriaGenerateOptions): Promise<LyriaResult> {
  const ai = getClient();

  const response = await ai.models.generateContent({
    model: 'lyria-3-clip-preview',
    contents: [
      {
        role: 'user',
        parts: [{ text: options.prompt }],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
    },
  });

  const parts = response.candidates?.[0]?.content?.parts ?? [];

  // 캡션 텍스트 추출 (빈 문자열 제외)
  const caption = parts
    .filter(p => p.text && p.text.trim().length > 0)
    .map(p => p.text ?? '')
    .join(' ');

  // 오디오 데이터 추출
  const audioPart = parts.find(p => p.inlineData?.data);
  if (!audioPart?.inlineData?.data) {
    throw new Error('Lyria API에서 오디오 데이터를 받지 못했습니다.');
  }

  return {
    audio: Buffer.from(audioPart.inlineData.data, 'base64'),
    caption,
  };
}
