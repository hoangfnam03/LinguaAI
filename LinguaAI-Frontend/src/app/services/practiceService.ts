import { apiRequest } from '../../services/apiClient';

export interface PracticeFlashcard {
  character: string;
  reading: string;
  meaning: string;
  pinyin: string | null;
  example_jp: string;
  example_en: string;
  strokeHint: string;
  type: 'kanji' | 'hanzi';
}

const FALLBACK_FLASHCARDS: PracticeFlashcard[] = [
  {
    character: '食',
    reading: 'しょく / shoku',
    meaning: 'Food / Eat',
    pinyin: null,
    example_jp: '日本食はとても美味しいです。',
    example_en: 'Japanese food is very delicious.',
    strokeHint: '9 strokes',
    type: 'kanji',
  },
  {
    character: '学',
    reading: 'がく / gaku',
    meaning: 'Study / Learning',
    pinyin: null,
    example_jp: '毎日日本語を学びます。',
    example_en: 'I study Japanese every day.',
    strokeHint: '8 strokes',
    type: 'kanji',
  },
  {
    character: '語',
    reading: 'ご / go',
    meaning: 'Language / Word',
    pinyin: null,
    example_jp: '日本語は面白いです。',
    example_en: 'Japanese is an interesting language.',
    strokeHint: '14 strokes',
    type: 'kanji',
  },
  {
    character: '爱',
    reading: 'ài',
    meaning: 'Love',
    pinyin: 'ài',
    example_jp: '我爱你。',
    example_en: 'I love you.',
    strokeHint: '10 strokes',
    type: 'hanzi',
  },
];

export async function getPracticeFlashcards(): Promise<PracticeFlashcard[]> {
  try {
    const response = await apiRequest<{ flashcards: PracticeFlashcard[] }>('/app/practice/flashcards');
    return response.flashcards;
  } catch (error) {
    console.warn('Using fallback practice flashcards:', error);
    return FALLBACK_FLASHCARDS;
  }
}
