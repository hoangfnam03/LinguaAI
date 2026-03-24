import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  getVocabularyPracticeContent,
} from '../../services/learningContentService';
import type { MultipleChoiceQuestion, VocabularyFlashcard } from '../../types/learning';

export default function VocabularyPractice() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [flashcards, setFlashcards] = useState<VocabularyFlashcard[]>([]);
  const [multipleChoiceQuestion, setMultipleChoiceQuestion] = useState<MultipleChoiceQuestion | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadContent = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const content = await getVocabularyPracticeContent(language);
      setFlashcards(content.flashcards);
      setMultipleChoiceQuestion(content.question);
      setFlashcardIndex(0);
      setIsFlipped(false);
      setSelectedAnswer(null);
      setShowResult(false);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load vocabulary content.');
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const handleForgot = () => {
    if (flashcards.length === 0) return;
    setIsFlipped(false);
    setFlashcardIndex((prev) => (prev + 1) % flashcards.length);
  };

  const handleRemembered = () => {
    if (flashcards.length === 0) return;
    setIsFlipped(false);
    setFlashcardIndex((prev) => (prev + 1) % flashcards.length);
  };

  const handleAnswerSelect = (index: number) => {
    setSelectedAnswer(index);
    setShowResult(true);
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setShowResult(false);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <p className="text-gray-600">Loading vocabulary practice...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto p-8 space-y-4">
        <p className="text-red-600">{loadError}</p>
        <Button onClick={() => void loadContent()}>Try Again</Button>
      </div>
    );
  }

  if (!multipleChoiceQuestion || flashcards.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-8 space-y-4">
        <p className="text-gray-600">No vocabulary content available.</p>
        <Button onClick={() => void loadContent()}>Reload</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ChevronLeft className="w-5 h-5" />
        Back to Dashboard
      </button>

      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">
          Vocabulary & Kanji Practice
        </h1>
        <p className="text-gray-600">Master essential words and characters</p>
      </div>

      <Tabs defaultValue="flashcards" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="flashcards">Flashcards</TabsTrigger>
          <TabsTrigger value="multiple-choice">Multiple Choice</TabsTrigger>
        </TabsList>

        <TabsContent value="flashcards">
          <div className="flex flex-col items-center">
            <Card
              className="w-full max-w-2xl h-96 flex items-center justify-center cursor-pointer shadow-lg mb-8"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <div className="text-center p-8">
                {!isFlipped ? (
                  <div className="text-8xl font-semibold text-gray-900">
                    {flashcards[flashcardIndex].front}
                  </div>
                ) : (
                  <div>
                    <div className="text-5xl font-semibold text-gray-900 mb-4">
                      {flashcards[flashcardIndex].front}
                    </div>
                    <div className="text-2xl text-gray-700 mb-2">
                      {flashcards[flashcardIndex].back}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            <p className="text-sm text-gray-500 mb-6">Click card to flip</p>

            <div className="flex gap-4">
              <Button
                onClick={handleForgot}
                variant="destructive"
                size="lg"
                className="w-40"
              >
                Forgot
              </Button>
              <Button
                onClick={handleRemembered}
                className="w-40 bg-green-600 hover:bg-green-700"
                size="lg"
              >
                Remembered
              </Button>
            </div>

            <div className="mt-6 text-sm text-gray-600">
              Card {flashcardIndex + 1} of {flashcards.length}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="multiple-choice">
          <Card className="p-8">
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">
                {multipleChoiceQuestion.question}
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {multipleChoiceQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;
                  const isCorrect = index === multipleChoiceQuestion.correct;
                  const showCorrect = showResult && isCorrect;
                  const showIncorrect = showResult && isSelected && !isCorrect;

                  return (
                    <button
                      key={index}
                      onClick={() => !showResult && handleAnswerSelect(index)}
                      disabled={showResult}
                      className={`p-4 rounded-lg border-2 text-left text-lg transition-colors ${
                        showCorrect
                          ? 'border-green-500 bg-green-50 text-green-900'
                          : showIncorrect
                          ? 'border-red-500 bg-red-50 text-red-900'
                          : isSelected
                          ? 'border-blue-500 bg-blue-50 text-blue-900'
                          : 'border-gray-300 bg-white hover:border-gray-400'
                      }`}
                    >
                      <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {showResult && (
              <div className="mt-6">
                {selectedAnswer === multipleChoiceQuestion.correct ? (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-4">
                    <p className="text-green-800 font-medium">✓ Correct! Well done.</p>
                  </div>
                ) : (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-4">
                    <p className="text-red-800 font-medium">
                      ✗ Incorrect. The correct answer is{' '}
                      {String.fromCharCode(65 + multipleChoiceQuestion.correct)}.
                    </p>
                  </div>
                )}
                <Button onClick={handleNextQuestion} className="w-full">
                  Next Question
                </Button>
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
