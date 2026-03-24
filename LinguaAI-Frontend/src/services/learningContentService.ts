import type {
  DictationSentence,
  Language,
  ListeningQuestion,
  MultipleChoiceQuestion,
  ReadingPassage,
  SkillCard,
  SpeakingTemplates,
  TranslationQuestion,
  VocabularyFlashcard,
} from '../types/learning';
import { apiRequest } from './apiClient';

interface DashboardContent {
  skills: SkillCard[];
  overallProgress: number;
}

interface VocabularyPracticeContent {
  flashcards: VocabularyFlashcard[];
  question: MultipleChoiceQuestion;
}

interface GrammarPracticeContent {
  fillInQuestion: MultipleChoiceQuestion;
  translationQuestion: TranslationQuestion;
}

interface ReadingListeningContent {
  readingPassage: ReadingPassage;
  listeningQuestion: ListeningQuestion;
  dictationSentence: DictationSentence;
}

interface SpeakingPracticeContent {
  templates: SpeakingTemplates;
}

const DASHBOARD_SKILLS: SkillCard[] = [
  {
    id: 'vocabulary',
    title: 'Vocabulary & Kanji',
    description: 'Master essential characters and words',
    progress: 65,
    path: '/vocabulary',
    color: 'bg-purple-500',
    iconKey: 'languages',
  },
  {
    id: 'grammar',
    title: 'Grammar',
    description: 'Practice grammar patterns and structures',
    progress: 42,
    path: '/grammar',
    color: 'bg-blue-500',
    iconKey: 'grammar',
  },
  {
    id: 'reading',
    title: 'Reading',
    description: 'Improve comprehension with passages',
    progress: 58,
    path: '/reading-listening',
    color: 'bg-green-500',
    iconKey: 'reading',
  },
  {
    id: 'listening',
    title: 'Listening',
    description: 'Train your ear with audio exercises',
    progress: 33,
    path: '/reading-listening',
    color: 'bg-orange-500',
    iconKey: 'listening',
  },
  {
    id: 'speaking',
    title: 'AI Speaking Practice',
    description: 'Practice conversation with AI tutor',
    progress: 25,
    path: '/ai-tutor',
    color: 'bg-red-500',
    iconKey: 'speaking',
  },
];

const VOCAB_FLASHCARDS: Record<Language, VocabularyFlashcard[]> = {
  chinese: [
    { front: '你好', back: 'nǐ hǎo - Hello', romanization: 'nǐ hǎo', meaning: 'Hello' },
    { front: '谢谢', back: 'xiè xie - Thank you', romanization: 'xiè xie', meaning: 'Thank you' },
    { front: '学生', back: 'xué shēng - Student', romanization: 'xué shēng', meaning: 'Student' },
  ],
  japanese: [
    { front: '食べる', back: 'たべる (taberu) - To eat', romanization: 'たべる', meaning: 'To eat' },
    { front: '飲む', back: 'のむ (nomu) - To drink', romanization: 'のむ', meaning: 'To drink' },
    { front: '勉強', back: 'べんきょう (benkyou) - Study', romanization: 'べんきょう', meaning: 'Study' },
  ],
};

const VOCAB_QUESTIONS: Record<Language, MultipleChoiceQuestion> = {
  chinese: {
    question: '选择正确的拼音 for "你好":',
    options: ['nǐ hǎo', 'nǐ měi', 'nǐ xiǎo', 'nǐ dà'],
    correct: 0,
  },
  japanese: {
    question: 'Choose the correct reading for "食べる":',
    options: ['たべる', 'のべる', 'かべる', 'はべる'],
    correct: 0,
  },
};

const GRAMMAR_FILL_IN: Record<Language, MultipleChoiceQuestion> = {
  chinese: {
    question: '我___学生。(I am a student)',
    options: ['是', '有', '在', '会'],
    correct: 0,
  },
  japanese: {
    question: '私は学生___。(I am a student)',
    options: ['です', 'だ', 'である', 'でした'],
    correct: 0,
  },
};

const TRANSLATION_QUESTIONS: Record<Language, TranslationQuestion> = {
  chinese: {
    sentence: 'I go to school every day.',
    hint: {
      vocabulary: ['我 (wǒ) - I', '每天 (měi tiān) - every day', '去 (qù) - go', '学校 (xué xiào) - school'],
      grammar: ['Subject + 每天 + Verb + Object', 'Use 去 for "go to"'],
    },
    sampleAnswer: '我每天去学校。',
  },
  japanese: {
    sentence: 'I ate sushi yesterday.',
    hint: {
      vocabulary: ['私 (わたし) - I', '昨日 (きのう) - yesterday', '寿司 (すし) - sushi', '食べる (たべる) - to eat'],
      grammar: ['Past tense: 食べる → 食べた', 'Particle を for direct object'],
    },
    sampleAnswer: '私は昨日寿司を食べた。',
  },
};

const READING_PASSAGES: Record<Language, ReadingPassage> = {
  chinese: {
    text: '我叫李明。我是学生。我每天去学校。我在学校学习汉语。我有很多朋友。我们一起学习。我喜欢学习汉语。',
    question: 'What does Li Ming do every day?',
    options: ['Goes to school', 'Goes to work', 'Stays at home', 'Visits friends'],
    correct: 0,
  },
  japanese: {
    text: '私は田中です。毎日大学に通っています。専攻は日本文学です。図書館でよく勉強します。友達と一緒に勉強することが好きです。',
    question: "What is Tanaka's major?",
    options: ['Japanese Literature', 'Economics', 'Engineering', 'Medicine'],
    correct: 0,
  },
};

const LISTENING_QUESTIONS: Record<Language, ListeningQuestion> = {
  chinese: {
    question: 'What time does the speaker usually wake up?',
    options: ['6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM'],
    correct: 1,
    audioDescription: '[Audio: 我每天早上七点起床]',
  },
  japanese: {
    question: 'Where does the speaker want to go?',
    options: ['To the library', 'To the station', 'To the park', 'To the school'],
    correct: 1,
    audioDescription: '[Audio: 駅に行きたいです]',
  },
};

const DICTATION_SENTENCES: Record<Language, DictationSentence> = {
  chinese: {
    audio: '[Audio playing: 我喜欢喝茶]',
    correctAnswer: '我喜欢喝茶',
    translation: 'I like to drink tea',
  },
  japanese: {
    audio: '[Audio playing: 今日はいい天気ですね]',
    correctAnswer: '今日はいい天気ですね',
    translation: "It's nice weather today, isn't it?",
  },
};

const SPEAKING_TEMPLATES: Record<Language, SpeakingTemplates> = {
  chinese: {
    welcomeMessage: '你好！我是你的AI中文老师。我们可以练习对话。请按住麦克风按钮开始说话。',
    userSample: '你好，我想练习说中文。',
    aiFollowUp: '很好！你的发音不错。让我们来练习一些日常对话。你今天做了什么？',
  },
  japanese: {
    welcomeMessage: 'こんにちは！私はあなたのAI日本語の先生です。会話の練習をしましょう。マイクボタンを押したまま話してください。',
    userSample: 'こんにちは、日本語を練習したいです。',
    aiFollowUp: '素晴らしい！発音がいいですね。日常会話を練習しましょう。今日は何をしましたか？',
  },
};

async function withMockFallback<T>(label: string, request: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await request();
  } catch (error) {
    console.warn(`Falling back to mock data for ${label}:`, error);
    return fallback;
  }
}

export async function getDashboardContent(language: Language): Promise<DashboardContent> {
  return withMockFallback(
    'dashboard',
    () => apiRequest<DashboardContent>(`/learning/dashboard?language=${language}`),
    {
      skills: DASHBOARD_SKILLS,
      overallProgress: 44,
    },
  );
}

export async function getVocabularyPracticeContent(
  language: Language,
): Promise<VocabularyPracticeContent> {
  return withMockFallback(
    'vocabulary practice',
    () => apiRequest<VocabularyPracticeContent>(`/learning/vocabulary/${language}`),
    {
      flashcards: VOCAB_FLASHCARDS[language],
      question: VOCAB_QUESTIONS[language],
    },
  );
}

export async function getGrammarPracticeContent(
  language: Language,
): Promise<GrammarPracticeContent> {
  return withMockFallback(
    'grammar practice',
    () => apiRequest<GrammarPracticeContent>(`/learning/grammar/${language}`),
    {
      fillInQuestion: GRAMMAR_FILL_IN[language],
      translationQuestion: TRANSLATION_QUESTIONS[language],
    },
  );
}

export async function getReadingListeningContent(
  language: Language,
): Promise<ReadingListeningContent> {
  return withMockFallback(
    'reading and listening practice',
    () => apiRequest<ReadingListeningContent>(`/learning/reading-listening/${language}`),
    {
      readingPassage: READING_PASSAGES[language],
      listeningQuestion: LISTENING_QUESTIONS[language],
      dictationSentence: DICTATION_SENTENCES[language],
    },
  );
}

export async function getSpeakingPracticeContent(
  language: Language,
): Promise<SpeakingPracticeContent> {
  return withMockFallback(
    'speaking practice',
    () => apiRequest<SpeakingPracticeContent>(`/learning/speaking/${language}`),
    {
      templates: SPEAKING_TEMPLATES[language],
    },
  );
}

export function getDashboardSkills(): SkillCard[] {
  return DASHBOARD_SKILLS;
}

export function getOverallProgress(): number {
  return 44;
}

export function getVocabularyFlashcards(language: Language): VocabularyFlashcard[] {
  return VOCAB_FLASHCARDS[language];
}

export function getVocabularyQuestion(language: Language): MultipleChoiceQuestion {
  return VOCAB_QUESTIONS[language];
}

export function getGrammarFillInQuestion(language: Language): MultipleChoiceQuestion {
  return GRAMMAR_FILL_IN[language];
}

export function getGrammarTranslationQuestion(language: Language): TranslationQuestion {
  return TRANSLATION_QUESTIONS[language];
}

export function getReadingPassage(language: Language): ReadingPassage {
  return READING_PASSAGES[language];
}

export function getListeningQuestion(language: Language): ListeningQuestion {
  return LISTENING_QUESTIONS[language];
}

export function getDictationSentence(language: Language): DictationSentence {
  return DICTATION_SENTENCES[language];
}

export function getSpeakingTemplates(language: Language): SpeakingTemplates {
  return SPEAKING_TEMPLATES[language];
}
