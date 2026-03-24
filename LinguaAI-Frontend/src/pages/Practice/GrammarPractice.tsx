import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Textarea } from '../../components/ui/textarea';
import { ChevronLeft, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../components/ui/tooltip';
import {
  getGrammarPracticeContent,
} from '../../services/learningContentService';
import type { MultipleChoiceQuestion, TranslationQuestion } from '../../types/learning';

export default function GrammarPractice() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [translation, setTranslation] = useState('');
  const [showTranslationResult, setShowTranslationResult] = useState(false);
  const [fillInQuestion, setFillInQuestion] = useState<MultipleChoiceQuestion | null>(null);
  const [translationQuestion, setTranslationQuestion] = useState<TranslationQuestion | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadContent = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const content = await getGrammarPracticeContent(language);
      setFillInQuestion(content.fillInQuestion);
      setTranslationQuestion(content.translationQuestion);
      setSelectedAnswer(null);
      setShowResult(false);
      setTranslation('');
      setShowTranslationResult(false);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load grammar content.');
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const handleAnswerSelect = (index: number) => {
    setSelectedAnswer(index);
    setShowResult(true);
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const handleCheckTranslation = () => {
    setShowTranslationResult(true);
  };

  const handleNextTranslation = () => {
    setTranslation('');
    setShowTranslationResult(false);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <p className="text-gray-600">Loading grammar practice...</p>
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

  if (!fillInQuestion || !translationQuestion) {
    return (
      <div className="max-w-4xl mx-auto p-8 space-y-4">
        <p className="text-gray-600">No grammar content available.</p>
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
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">Grammar Practice</h1>
        <p className="text-gray-600">Master grammar patterns and structures</p>
      </div>

      <Tabs defaultValue="fill-in" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="fill-in">Fill in the Blanks</TabsTrigger>
          <TabsTrigger value="translation">Sentence Translation</TabsTrigger>
        </TabsList>

        <TabsContent value="fill-in">
          <Card className="p-8">
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">
                {fillInQuestion.question}
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {fillInQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;
                  const isCorrect = index === fillInQuestion.correct;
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
                {selectedAnswer === fillInQuestion.correct ? (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-4">
                    <p className="text-green-800 font-medium">✓ Correct! Well done.</p>
                  </div>
                ) : (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-4">
                    <p className="text-red-800 font-medium">
                      ✗ Incorrect. The correct answer is{' '}
                      {String.fromCharCode(65 + fillInQuestion.correct)}.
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

        <TabsContent value="translation">
          <Card className="p-8">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  Translate the following sentence:
                </h3>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button className="text-blue-500 hover:text-blue-700">
                        <HelpCircle className="w-5 h-5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-md p-4">
                      <div className="space-y-3">
                        <div>
                          <p className="font-semibold text-sm mb-2">Vocabulary Hints:</p>
                          <ul className="text-sm space-y-1">
                            {translationQuestion.hint.vocabulary.map((vocab, idx) => (
                              <li key={idx} className="text-gray-700">• {vocab}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="font-semibold text-sm mb-2">Grammar Hints:</p>
                          <ul className="text-sm space-y-1">
                            {translationQuestion.hint.grammar.map((grammar, idx) => (
                              <li key={idx} className="text-gray-700">• {grammar}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>

              <div className="p-4 bg-gray-100 rounded-lg mb-6">
                <p className="text-lg text-gray-900">
                  "{translationQuestion.sentence}"
                </p>
              </div>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Translation:
              </label>
              <Textarea
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                placeholder="Type your translation here..."
                className="min-h-32 text-lg"
                disabled={showTranslationResult}
              />
            </div>

            {!showTranslationResult ? (
              <Button
                onClick={handleCheckTranslation}
                className="w-full"
                disabled={translation.trim().length === 0}
              >
                Check Translation
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm font-medium text-blue-900 mb-2">Sample Answer:</p>
                  <p className="text-lg text-blue-800">{translationQuestion.sampleAnswer}</p>
                </div>
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <p className="text-sm font-medium text-gray-900 mb-2">Your Answer:</p>
                  <p className="text-lg text-gray-800">{translation}</p>
                </div>
                <Button onClick={handleNextTranslation} className="w-full">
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
