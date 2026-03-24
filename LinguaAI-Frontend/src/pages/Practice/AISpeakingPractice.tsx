import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Card } from '../../components/ui/card';
import { ChevronLeft, Mic } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getSpeakingPracticeContent } from '../../services/learningContentService';
import type { SpeakingTemplates } from '../../types/learning';
import { Button } from '../../components/ui/button';

interface Message {
  id: number;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export default function AISpeakingPractice() {
  const navigate = useNavigate();
  const { language, getLanguageLabel } = useLanguage();
  const [speakingTemplates, setSpeakingTemplates] = useState<SpeakingTemplates | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const loadContent = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const content = await getSpeakingPracticeContent(language);
      setSpeakingTemplates(content.templates);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load speaking practice content.');
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const initialMessage = useMemo<Message[]>(() => {
    if (!speakingTemplates) {
      return [];
    }

    return [
      {
        id: 1,
        sender: 'ai',
        text: speakingTemplates.welcomeMessage,
        timestamp: new Date(),
      },
    ];
  }, [speakingTemplates]);

  const [messages, setMessages] = useState<Message[]>([
    ...initialMessage,
  ]);

  useEffect(() => {
    setMessages(initialMessage);
  }, [initialMessage]);

  const handleMouseDown = () => {
    setIsRecording(true);
  };

  const handleMouseUp = () => {
    if (!speakingTemplates) return;

    setIsRecording(false);
    const userMessage: Message = {
      id: messages.length + 1,
      sender: 'user',
      text: speakingTemplates.userSample,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);

    setTimeout(() => {
      const aiMessage: Message = {
        id: messages.length + 2,
        sender: 'ai',
        text: speakingTemplates.aiFollowUp,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <p className="text-gray-600">Loading AI speaking practice...</p>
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

  if (!speakingTemplates) {
    return (
      <div className="max-w-4xl mx-auto p-8 space-y-4">
        <p className="text-gray-600">No speaking template available.</p>
        <Button onClick={() => void loadContent()}>Reload</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8 flex flex-col" style={{ height: 'calc(100vh - 4rem)' }}>
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ChevronLeft className="w-5 h-5" />
        Back to Dashboard
      </button>

      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">AI Speaking Practice</h1>
        <p className="text-gray-600">
          Practice conversation with your AI tutor for {getLanguageLabel()}
        </p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden min-h-0">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                  message.sender === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-900'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium opacity-70">
                    {message.sender === 'user' ? 'You' : 'AI Tutor'}
                  </span>
                  <span className="text-xs opacity-50">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-base leading-relaxed">{message.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex flex-col items-center gap-4">
            <p className="text-sm text-gray-600">
              {isRecording ? 'Recording... Release to send' : 'Hold to speak'}
            </p>
            <button
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseLeave={() => isRecording && setIsRecording(false)}
              onTouchStart={handleMouseDown}
              onTouchEnd={handleMouseUp}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-lg ${
                isRecording
                  ? 'bg-red-600 scale-110 animate-pulse'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              <Mic className="w-10 h-10 text-white" />
            </button>
            <div className="text-center">
              <p className="text-xs text-gray-500 max-w-md">
                Press and hold the microphone button to record your voice. Release to send your
                message to the AI tutor.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
