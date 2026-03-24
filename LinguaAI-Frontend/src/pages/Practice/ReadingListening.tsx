import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Textarea } from '../../components/ui/textarea';
import { ChevronLeft, Play, Pause } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Slider } from '../../components/ui/slider';
import {
  getReadingListeningContent,
} from '../../services/learningContentService';
import type { DictationSentence, ListeningQuestion, ReadingPassage } from '../../types/learning';

export default function ReadingListening() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [selectedReadingAnswer, setSelectedReadingAnswer] = useState<number | null>(null);
  const [showReadingResult, setShowReadingResult] = useState(false);
  const [selectedListeningAnswer, setSelectedListeningAnswer] = useState<number | null>(null);
  const [showListeningResult, setShowListeningResult] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState([0]);
  const [dictationText, setDictationText] = useState('');
  const [showDictationResult, setShowDictationResult] = useState(false);
  const [readingPassage, setReadingPassage] = useState<ReadingPassage | null>(null);
  const [listeningQuestion, setListeningQuestion] = useState<ListeningQuestion | null>(null);
  const [dictationSentence, setDictationSentence] = useState<DictationSentence | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadContent = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const content = await getReadingListeningContent(language);
      setReadingPassage(content.readingPassage);
      setListeningQuestion(content.listeningQuestion);
      setDictationSentence(content.dictationSentence);
      setSelectedReadingAnswer(null);
      setShowReadingResult(false);
      setSelectedListeningAnswer(null);
      setShowListeningResult(false);
      setDictationText('');
      setShowDictationResult(false);
      setAudioProgress([0]);
      setIsPlaying(false);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load reading/listening content.');
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      const interval = setInterval(() => {
        setAudioProgress((prev) => {
          const newValue = prev[0] + 5;
          if (newValue >= 100) {
            clearInterval(interval);
            setIsPlaying(false);
            return [100];
          }
          return [newValue];
        });
      }, 100);
    }
  };

  const handleReadingAnswer = (index: number) => {
    setSelectedReadingAnswer(index);
    setShowReadingResult(true);
  };

  const handleListeningAnswer = (index: number) => {
    setSelectedListeningAnswer(index);
    setShowListeningResult(true);
  };

  const handleCheckDictation = () => {
    setShowDictationResult(true);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        <p className="text-gray-600">Loading reading and listening practice...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-7xl mx-auto p-8 space-y-4">
        <p className="text-red-600">{loadError}</p>
        <Button onClick={() => void loadContent()}>Try Again</Button>
      </div>
    );
  }

  if (!readingPassage || !listeningQuestion || !dictationSentence) {
    return (
      <div className="max-w-7xl mx-auto p-8 space-y-4">
        <p className="text-gray-600">No reading/listening content available.</p>
        <Button onClick={() => void loadContent()}>Reload</Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ChevronLeft className="w-5 h-5" />
        Back to Dashboard
      </button>

      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">
          Reading & Listening Practice
        </h1>
        <p className="text-gray-600">Improve comprehension and listening skills</p>
      </div>

      <Tabs defaultValue="reading" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="reading">Reading</TabsTrigger>
          <TabsTrigger value="listening">Listening & Dictation</TabsTrigger>
        </TabsList>

        <TabsContent value="reading">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6 h-fit">
              <h3 className="font-semibold text-gray-900 mb-4">Reading Passage</h3>
              <div className="prose prose-lg">
                <p className="text-lg leading-relaxed text-gray-800 whitespace-pre-line">
                  {readingPassage.text}
                </p>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Comprehension Question</h3>
              <p className="text-lg text-gray-900 mb-6">{readingPassage.question}</p>
              <div className="space-y-3 mb-6">
                {readingPassage.options.map((option, index) => {
                  const isSelected = selectedReadingAnswer === index;
                  const isCorrect = index === readingPassage.correct;
                  const showCorrect = showReadingResult && isCorrect;
                  const showIncorrect = showReadingResult && isSelected && !isCorrect;

                  return (
                    <button
                      key={index}
                      onClick={() => !showReadingResult && handleReadingAnswer(index)}
                      disabled={showReadingResult}
                      className={`w-full p-4 rounded-lg border-2 text-left transition-colors ${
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

              {showReadingResult && (
                <div className="mt-4">
                  {selectedReadingAnswer === readingPassage.correct ? (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-green-800 font-medium">✓ Correct! Well done.</p>
                    </div>
                  ) : (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-800 font-medium">
                        ✗ Incorrect. The correct answer is{' '}
                        {String.fromCharCode(65 + readingPassage.correct)}.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="listening">
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Audio Player</h3>
              <div className="flex flex-col items-center gap-4">
                <Button
                  onClick={handlePlayPause}
                  size="lg"
                  className="w-16 h-16 rounded-full"
                  variant={isPlaying ? 'secondary' : 'default'}
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                </Button>
                <div className="w-full">
                  <Slider
                    value={audioProgress}
                    max={100}
                    step={1}
                    className="w-full"
                    disabled
                  />
                </div>
                <p className="text-sm text-gray-500">{listeningQuestion.audioDescription}</p>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Listening Comprehension</h3>
              <p className="text-lg text-gray-900 mb-6">{listeningQuestion.question}</p>
              <div className="space-y-3 mb-6">
                {listeningQuestion.options.map((option, index) => {
                  const isSelected = selectedListeningAnswer === index;
                  const isCorrect = index === listeningQuestion.correct;
                  const showCorrect = showListeningResult && isCorrect;
                  const showIncorrect = showListeningResult && isSelected && !isCorrect;

                  return (
                    <button
                      key={index}
                      onClick={() => !showListeningResult && handleListeningAnswer(index)}
                      disabled={showListeningResult}
                      className={`w-full p-4 rounded-lg border-2 text-left transition-colors ${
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

              {showListeningResult && (
                <div className="mt-4">
                  {selectedListeningAnswer === listeningQuestion.correct ? (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-green-800 font-medium">✓ Correct! Well done.</p>
                    </div>
                  ) : (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-800 font-medium">
                        ✗ Incorrect. The correct answer is{' '}
                        {String.fromCharCode(65 + listeningQuestion.correct)}.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Dictation Mode</h3>
              <p className="text-sm text-gray-600 mb-4">
                Listen to the audio and type exactly what you hear
              </p>
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">{dictationSentence.audio}</p>
              </div>
              <Textarea
                value={dictationText}
                onChange={(e) => setDictationText(e.target.value)}
                placeholder="Type what you hear..."
                className="min-h-24 mb-4 text-lg"
                disabled={showDictationResult}
              />

              {!showDictationResult ? (
                <Button
                  onClick={handleCheckDictation}
                  className="w-full"
                  disabled={dictationText.trim().length === 0}
                >
                  Check Answer
                </Button>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm font-medium text-green-900 mb-1">Correct Answer:</p>
                    <p className="text-lg text-green-800 mb-2">{dictationSentence.correctAnswer}</p>
                    <p className="text-sm text-green-700">({dictationSentence.translation})</p>
                  </div>
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-sm font-medium text-gray-900 mb-1">Your Answer:</p>
                    <p className="text-lg text-gray-800">{dictationText}</p>
                  </div>
                  <Button
                    onClick={() => {
                      setDictationText('');
                      setShowDictationResult(false);
                      setAudioProgress([0]);
                    }}
                    className="w-full"
                  >
                    Try Another
                  </Button>
                </div>
              )}
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
