import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Info,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useFarmer } from '@/context/FarmerContext';
import { Badge, Button, Card, PageHeader } from '@/components/ui/Primitives';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

const SUGGESTED_QUESTIONS: { intent: string; hi: string; en: string }[] = [
  { intent: 'Mandi Price', hi: 'भोपाल और सीहोर मंडी में गेहूँ का भाव क्या है?', en: 'What is the Wheat mandi price today?' },
  { intent: 'Net Profit', hi: 'गेहूँ का शुद्ध मुनाफ़ा और ब्रेक-ईवन कितना होगा?', en: 'Calculate my Wheat net profit after commission' },
  { intent: 'Sell or Store', hi: 'प्याज अभी बेचूँ या 1 महीने स्टोर करूँ?', en: 'Should I sell Onion now or store 1 month?' },
  { intent: 'Crop Planning', hi: 'रबी सीज़न फसल योजना और जोखिम स्कोर बताओ', en: 'Show Rabi crop planning and risk score' },
  { intent: 'Weather', hi: 'आज स्प्रे करने का सबसे सुरक्षित मौसम समय कब है?', en: 'Best weather spray window this week?' },
  { intent: 'Disease', hi: 'प्याज की पत्ती पर रोग व उपचार बताओ', en: 'Onion leaf disease organic & chemical care' },
  { intent: 'Expenses', hi: 'मेरी खर्चा डायरी का कुल हिसाब दिखाओ', en: 'Summarize my season diary expenses' },
  { intent: 'Warehouse', hi: 'मेरे पास कौन सा गोदाम व किराया उपलब्ध है?', en: 'Find nearby warehouse & monthly storage charge' },
];

export const AssistantChatView: React.FC = () => {
  const {
    activeFarmer,
    selectedDistrict,
    plots,
    chatMessages,
    sendChatMessage,
    clearChatHistory,
    showToast,
  } = useFarmer();

  const isHi = activeFarmer.language !== 'EN';
  const [voiceLang, setVoiceLang] = useState<'hi-IN' | 'en-IN'>(isHi ? 'hi-IN' : 'en-IN');

  useEffect(() => {
    setVoiceLang(isHi ? 'hi-IN' : 'en-IN');
  }, [isHi]);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const speechWin =
    typeof window !== 'undefined'
      ? (window as unknown as {
          SpeechRecognition?: SpeechRecognitionCtor;
          webkitSpeechRecognition?: SpeechRecognitionCtor;
        })
      : null;

  const speechRecSupported = Boolean(
    speechWin?.SpeechRecognition || speechWin?.webkitSpeechRecognition,
  );
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages.length]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (ttsSupported) window.speechSynthesis.cancel();
    };
  }, [ttsSupported]);

  const handleSend = (textToSend?: string) => {
    const message = (textToSend ?? input).trim();
    if (!message) return;
    sendChatMessage(message);
    if (!textToSend) setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing || e.key === 'Process') return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleVoiceInput = () => {
    if (!speechRecSupported || !speechWin) {
      showToast(
        isHi
          ? 'इस ब्राउज़र में वॉइस टाइपिंग उपलब्ध नहीं है — कृपया टेक्स्ट में लिखें।'
          : 'Browser speech recognition is unavailable here — please type your question.',
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const Ctor = speechWin.SpeechRecognition ?? speechWin.webkitSpeechRecognition;
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.lang = voiceLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (transcript.trim()) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
      showToast(
        isHi
          ? 'माइक से आवाज़ नहीं मिल सकी — कृपया टाइप करें।'
          : 'Could not capture microphone audio — please type your message.',
      );
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const toggleSpeak = (msgId: string, text: string) => {
    if (!ttsSupported) {
      showToast('Text-to-speech is not supported in this browser.');
      return;
    }

    if (speakingMessageId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const hasHindiChars = /[\u0900-\u097F]/.test(text);
    utterance.lang = hasHindiChars ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeakingMessageId(null);
    utterance.onerror = () => setSpeakingMessageId(null);

    setSpeakingMessageId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={isHi ? 'आवाज़ व टेक्स्ट कृषि निर्णय सहायक' : 'AI Voice & Text Decision Partner'}
        title={isHi ? 'FARMERDIARY किसान सहायक' : 'FARMERDIARY Voice & Text Assistant'}
        subtitle={
          isHi
            ? 'हिन्दी या अंग्रेज़ी में बोलकर या लिखकर मंडी भाव, मुनाफ़ा, बेचें/स्टोर करें, फसल योजना, मौसम, रोग, खर्चा और गोदाम पूछें।'
            : 'Ask in Hindi or English via text or voice across all 8 farm decision areas with direct module navigation.'
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Voice & Question Language"
              className="inline-flex rounded-full border border-[#08090B]/15 bg-white p-0.5"
            >
              <button
                type="button"
                aria-pressed={voiceLang === 'hi-IN'}
                onClick={() => setVoiceLang('hi-IN')}
                className={`min-h-[34px] cursor-pointer rounded-full px-3 text-xs font-bold ${
                  voiceLang === 'hi-IN' ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/65'
                }`}
              >
                हिन्दी Mic
              </button>
              <button
                type="button"
                aria-pressed={voiceLang === 'en-IN'}
                onClick={() => setVoiceLang('en-IN')}
                className={`min-h-[34px] cursor-pointer rounded-full px-3 text-xs font-bold ${
                  voiceLang === 'en-IN' ? 'bg-[#D9E8E7] text-[#08090B]' : 'text-[#08090B]/65'
                }`}
              >
                EN Mic
              </button>
            </div>

            <Button variant="secondary" size="sm" onClick={clearChatHistory}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'नई चैट' : 'New Chat'}</span>
            </Button>
          </div>
        }
      />

      {/* Context & Deterministic Engine Disclosure */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#A8C9C8] bg-[#D9E8E7]/55 px-4 py-2.5 text-xs text-[#08090B]">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="forest">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {activeFarmer.name} • {selectedDistrict}
          </Badge>
          <Badge tone="neutral">{plots.length} Plots ({activeFarmer.totalAcres} ac)</Badge>
          <Badge tone="neutral">8 Farm Intents Connected</Badge>
        </div>
        <span className="inline-flex items-center gap-1 font-semibold text-[#08090B]/75">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          Deterministic prototype assistant • Uses your LocalStorage diary &amp; demo feeds
        </span>
      </div>

      {/* Chat Thread + Composer */}
      <Card padding="none" className="flex flex-col overflow-hidden rounded-[26px]">
        <div className="max-h-[460px] min-h-[340px] space-y-4 overflow-y-auto bg-[#FAF8F3]/70 p-4 sm:p-6">
          {chatMessages.map((msg) => {
            const isUser = msg.role === 'user';
            const isSpeaking = speakingMessageId === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                    isUser
                      ? 'border-[#08090B] bg-[#CDF22B] text-[#08090B]'
                      : 'border-[#A8C9C8] bg-[#163828] text-white'
                  }`}
                  aria-hidden="true"
                >
                  {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs ${
                    isUser
                      ? 'bg-[#08090B] text-white'
                      : 'border border-[#08090B]/12 bg-white text-[#08090B]'
                  }`}
                >
                  {!isUser && msg.intent ? (
                    <span className="mb-1.5 inline-block rounded-full bg-[#D9E8E7] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-[#08090B] uppercase">
                      Intent: {msg.intent}
                    </span>
                  ) : null}

                  <p className="whitespace-pre-line">{msg.text}</p>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] ${
                          isUser ? 'text-white/65' : 'text-[#637166]'
                        }`}
                      >
                        {msg.timestamp}
                      </span>

                      {!isUser && ttsSupported ? (
                        <button
                          type="button"
                          onClick={() => toggleSpeak(msg.id, msg.text)}
                          aria-label={isSpeaking ? 'Stop reading aloud' : 'Read response aloud'}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors ${
                            isSpeaking
                              ? 'bg-[#CDF22B] text-[#08090B]'
                              : 'bg-[#FAF8F3] text-[#3D4A40] hover:bg-[#D9E8E7]'
                          }`}
                        >
                          {isSpeaking ? (
                            <>
                              <VolumeX className="h-3 w-3" aria-hidden="true" />
                              <span>Stop</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3 w-3" aria-hidden="true" />
                              <span>Listen</span>
                            </>
                          )}
                        </button>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {msg.actionTag ? (
                        <Link
                          to={msg.actionTag.route}
                          className="inline-flex items-center gap-1 rounded-full border border-[#08090B] bg-[#CDF22B] px-3 py-1 text-xs font-bold text-[#08090B] hover:opacity-90"
                        >
                          <span>{msg.actionTag.label}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      ) : null}
                      {msg.secondaryActionTag ? (
                        <Link
                          to={msg.secondaryActionTag.route}
                          className="inline-flex items-center gap-1 rounded-full border border-[#08090B]/20 bg-[#FAF8F3] px-3 py-1 text-xs font-bold text-[#08090B] hover:bg-[#D9E8E7]"
                        >
                          <span>{msg.secondaryActionTag.label}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={threadEndRef} />
        </div>

        {/* 8-Intent Suggested Farmer Questions */}
        <div className="border-t border-[#08090B]/10 bg-[#FAF8F3] px-4 py-3.5">
          <p className="mb-2 text-[11px] font-bold tracking-wider text-[#08090B]/65 uppercase">
            {isHi
              ? 'सुझाए गए किसान सवाल (8 विषय — क्लिक करें)'
              : 'Suggested Farmer Questions (All 8 Intents)'}
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((item) => {
              const questionText = voiceLang === 'hi-IN' ? item.hi : item.en;
              return (
                <button
                  key={item.intent}
                  type="button"
                  onClick={() => handleSend(questionText)}
                  className="min-h-[34px] cursor-pointer rounded-full border border-[#08090B]/15 bg-white px-3 py-1 text-xs font-semibold text-[#08090B] transition-colors hover:border-[#08090B] hover:bg-[#CDF22B]"
                >
                  <span className="mr-1.5 text-[10px] font-extrabold text-[#B45309] uppercase">
                    {item.intent}:
                  </span>
                  {questionText}
                </button>
              );
            })}
          </div>
        </div>

        {/* Voice + Hindi/English Text Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex flex-col gap-2.5 border-t border-[#08090B]/12 bg-white p-4 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label htmlFor="ai-chat-input" className="sr-only">
              Ask FARMERDIARY Assistant in Hindi or English
            </label>
            <textarea
              id="ai-chat-input"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                voiceLang === 'hi-IN'
                  ? 'हिन्दी या अंग्रेज़ी में पूछें: जैसे "क्या मुझे आज प्याज बेचना चाहिए या स्टोर करना चाहिए?"'
                  : 'Ask in Hindi or English: e.g. "Should I sell Onion now or store 1 month?"'
              }
              className="w-full resize-y rounded-2xl border border-[#08090B]/20 bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#08090B]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-pressed={isListening}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              title={
                speechRecSupported
                  ? 'Speak your question'
                  : 'Voice recognition unavailable in this browser'
              }
              className={`inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors ${
                isListening
                  ? 'border-[#CC5500] bg-[#FFF7ED] text-[#CC5500]'
                  : 'border-[#08090B]/20 bg-[#D9E8E7]/75 text-[#08090B] hover:bg-[#A8C9C8]'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                  <span>Listening...</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  <span>{voiceLang === 'hi-IN' ? 'बोलें' : 'Voice'}</span>
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={!input.trim()}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#08090B] bg-[#CDF22B] px-5 text-sm font-extrabold text-[#08090B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{voiceLang === 'hi-IN' ? 'भेजें' : 'Send'}</span>
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};
