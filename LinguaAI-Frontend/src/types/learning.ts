export type Language = 'chinese' | 'japanese';

export type SkillIconKey = 'languages' | 'grammar' | 'reading' | 'listening' | 'speaking';

export interface SkillCard {
  id: string;
  title: string;
  description: string;
  progress: number;
  path: string;
  color: string;
  iconKey: SkillIconKey;
}

export interface VocabularyFlashcard {
  front: string;
  back: string;
  meaning: string;
  romanization?: string;
}

export interface MultipleChoiceQuestion {
  question: string;
  options: string[];
  correct: number;
}

export interface TranslationHint {
  vocabulary: string[];
  grammar: string[];
}

export interface TranslationQuestion {
  sentence: string;
  hint: TranslationHint;
  sampleAnswer: string;
}

export interface ReadingPassage {
  text: string;
  question: string;
  options: string[];
  correct: number;
}

export interface ListeningQuestion {
  question: string;
  options: string[];
  correct: number;
  audioDescription: string;
}

export interface DictationSentence {
  audio: string;
  correctAnswer: string;
  translation: string;
}

export interface SpeakingTemplates {
  welcomeMessage: string;
  userSample: string;
  aiFollowUp: string;
}
