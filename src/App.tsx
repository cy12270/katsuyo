import { useState, useEffect, useRef, ChangeEvent } from 'react';
import * as wanakana from 'wanakana';
import { generateDailyQuiz, loadProgress, saveProgress, updateSRSProgress } from './srs';
import { VERBS, CONJUGATION_INFOS } from './verbsData';
import { SENTENCE_QUESTIONS } from './sentencesData';
import { conjugate } from './conjugationEngine';
import { QuizQuestion, UserProgress } from './types';
import { Brain, Flame, Trophy, MoveRight, ArrowRight, Activity, BookOpen, CheckCircle, XCircle, Keyboard as KeyboardIcon, MessageSquare } from 'lucide-react';

const HIRAGANA_GRID = [
  ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'],
  ['い', 'き', 'し', 'ち', 'に', 'ひ', 'み', 'ゆ', 'り', 'を'],
  ['う', 'く', 'す', 'つ', 'ぬ', 'ふ', 'む', 'よ', 'る', 'ん'],
  ['え', 'け', 'せ', 'て', 'ね', 'へ', 'め', '', 'れ', 'ー'],
  ['お', 'こ', 'そ', 'と', 'の', 'ほ', 'も', 'ゃ', 'ろ', 'ゅ'],
  ['が', 'ざ', 'だ', 'ば', 'ぱ', 'ぎ', 'じ', 'ぢ', 'び', 'ぴ'],
  ['ぐ', 'ず', 'づ', 'ぶ', 'ぷ', 'げ', 'ぜ', 'で', 'べ', 'ぺ'],
  ['ご', 'ぞ', 'ど', 'ぼ', 'ぽ', 'ょ', 'っ', '', '', '']
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'quiz' | 'summary'>('dashboard');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [inputText, setInputText] = useState<string>('');
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [quizResults, setQuizResults] = useState<{ isCorrect: boolean }[]>([]);
  const [progress, setProgress] = useState<UserProgress>({
    streak: 0,
    lastActiveDate: null,
    totalAnswered: 0,
    totalCorrect: 0
  });
  const [expandedVerbId, setExpandedVerbId] = useState<string | null>(null);
  const [verbFilter, setVerbFilter] = useState<'All' | 'Godan' | 'Ichidan' | 'Irregular'>('All');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  useEffect(() => {
    if (activeTab === 'quiz' && !isAnswered && inputRef.current) {
      inputRef.current.focus();
    }
  }, [currentQuestionIdx, isAnswered, activeTab]);

  const startQuiz = (mode: 'standard' | 'sentence' = 'standard') => {
    let questions: QuizQuestion[] = [];

    if (mode === 'standard') {
      const dailyItems = generateDailyQuiz(10);
      questions = dailyItems.map(({ verbId, type }, idx) => {
        const verb = VERBS.find(v => v.id === verbId)!;
        const conjInfo = CONJUGATION_INFOS.find(c => c.type === type)!;
        const correctAnswer = conjugate(verb, type);
        
        return {
          id: `q_${idx}`,
          verb,
          conjugationType: type,
          prompt: `Conjugate ${verb.kanji} (${verb.meaning}) to ${conjInfo.name} (${conjInfo.romajiLabel})`,
          correctKanji: correctAnswer.kanji,
          correctHiragana: correctAnswer.hiragana,
          correctRomaji: correctAnswer.romaji,
          explanation: correctAnswer.explanation,
          options: [],
          isSentenceMode: false
        };
      });
    } else {
      // Sentence Mode: shuffle SENTENCE_QUESTIONS and pick up to 10
      const shuffled = [...SENTENCE_QUESTIONS].sort(() => Math.random() - 0.5);
      const chosen = shuffled.slice(0, 10);
      questions = chosen.map((sq, idx) => {
        const verb = VERBS.find(v => v.id === sq.verbId)!;
        const conjInfo = CONJUGATION_INFOS.find(c => c.type === sq.conjugationType)!;
        const correctAnswer = conjugate(verb, sq.conjugationType);

        return {
          id: `sq_${idx}`,
          verb,
          conjugationType: sq.conjugationType,
          prompt: `Fill in the blank with the correct form of ${verb.kanji} (${sq.contextHint})`,
          correctKanji: correctAnswer.kanji,
          correctHiragana: correctAnswer.hiragana,
          correctRomaji: correctAnswer.romaji,
          explanation: `In this sentence, the verb "${verb.kanji}" (${verb.meaning}) is conjugated to the ${conjInfo.name} form ("${correctAnswer.kanji}").\nFull Sentence: ${sq.preText}${correctAnswer.kanji}${sq.postText}\nTranslation: ${sq.translation}`,
          options: [],
          isSentenceMode: true,
          sentencePreText: sq.preText,
          sentencePostText: sq.postText,
          sentenceTranslation: sq.translation
        };
      });
    }

    setQuizQuestions(questions);
    setCurrentQuestionIdx(0);
    setQuizResults([]);
    setInputText('');
    setIsAnswered(false);
    setActiveTab('quiz');
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (isAnswered) return;
    // Auto convert to kana as the user types
    const boundText = wanakana.toKana(e.target.value, { IMEMode: true });
    setInputText(boundText);
  };

  const handleKeyPress = (char: string) => {
    if (isAnswered) return;
    setInputText(prev => prev + char);
    inputRef.current?.focus();
  };

  const submitAnswer = () => {
    if (isAnswered || !inputText.trim()) return;

    const currentQuestion = quizQuestions[currentQuestionIdx];
    const cleanInput = inputText.trim().toLowerCase();
    
    const isCorrect = 
      cleanInput === currentQuestion.correctKanji ||
      cleanInput === currentQuestion.correctHiragana ||
      wanakana.toRomaji(cleanInput) === currentQuestion.correctRomaji;

    setQuizResults(prev => [...prev, { isCorrect }]);
    updateSRSProgress(currentQuestion.verb.id, currentQuestion.conjugationType, isCorrect);
    
    setIsAnswered(true);
  };

  const nextQuestion = () => {
    if (currentQuestionIdx < quizQuestions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setInputText('');
      setIsAnswered(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    const updatedProgress = { ...progress };
    updatedProgress.totalAnswered += quizQuestions.length;
    updatedProgress.totalCorrect += quizResults.filter(r => r.isCorrect).length;
    
    const now = new Date();
    if (!updatedProgress.lastActiveDate) {
      updatedProgress.streak = 1;
    } else {
      const lastActive = new Date(updatedProgress.lastActiveDate);
      if (lastActive.toDateString() !== now.toDateString()) {
        updatedProgress.streak += 1;
      }
    }
    updatedProgress.lastActiveDate = now.toISOString();

    saveProgress(updatedProgress);
    setProgress(updatedProgress);
    setActiveTab('summary');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
          <div className="bg-red-600 text-white p-2 rounded-xl">
            <Brain size={24} strokeWidth={2.5} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Katsuyō<span className="text-slate-400 font-normal"> / Dojo</span></h1>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <div className="flex items-center gap-1.5 text-orange-500 bg-orange-50 px-3 py-1.5 rounded-full">
            <Flame size={16} />
            <span>{progress.streak} Day Streak</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-10 w-full">
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            <section className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-slate-100">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Ready for Japanese practice?</h2>
                <p className="text-slate-500 text-lg">Master Japanese verb conjugations. Select a study mode below to start. Romaji inputs automatically convert to Hiragana as you type!</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-slate-50 p-6 rounded-2xl flex flex-col justify-between transition-all group">
                  <div>
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4 font-bold group-hover:scale-110 transition-transform">
                      <Activity size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Conjugation Master</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">Daily spaced-repetition quiz focusing strictly on converting standalone dictionary verbs to target forms.</p>
                  </div>
                  <button 
                    onClick={() => startQuiz('standard')}
                    className="mt-6 bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-sm"
                  >
                    Start Standalone Quiz
                    <MoveRight size={16} />
                  </button>
                </div>

                <div className="border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-slate-50 p-6 rounded-2xl flex flex-col justify-between transition-all group">
                  <div>
                    <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center mb-4 font-bold group-hover:scale-110 transition-transform">
                      <MessageSquare size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Sentence Context (New!)</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">Complete authentic Japanese sentences by typing the correct form of the verb. Ideal for building practical context.</p>
                  </div>
                  <button 
                    onClick={() => startQuiz('sentence')}
                    className="mt-6 bg-rose-600 hover:bg-rose-500 text-white px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-sm"
                  >
                    Start Sentence Quiz
                    <MoveRight size={16} />
                  </button>
                </div>
              </div>
            </section>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                    <Trophy size={24} />
                  </div>
                  <h3 className="text-xl font-bold mb-1">Your Progress</h3>
                  <p className="text-slate-500">Keep up the momentum.</p>
                </div>
                <div className="mt-8 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-slate-900">{progress.totalCorrect}</span>
                  <span className="text-slate-400">/ {progress.totalAnswered} correct</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-500 opacity-5 group-hover:opacity-10 transition-opacity"></div>
                <div className="text-center z-10 w-full px-6">
                   <BookOpen size={48} className="mx-auto text-blue-500 mb-4" />
                   <h3 className="text-lg font-semibold mb-2">Verb Classifications</h3>
                   <p className="text-sm text-slate-500">Study Godan, Ichidan, and Irregular rules and look up conjugation tables below.</p>
                </div>
              </div>
            </div>

            <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen size={20} className="text-red-600" />
                    Verb Reference Library
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">Select a verb classification or search to study conjugations instantly.</p>
                </div>
                
                {/* Pill Filters */}
                <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-center border border-slate-200/50">
                  {(['All', 'Godan', 'Ichidan', 'Irregular'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setVerbFilter(f)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        verbFilter === f
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {VERBS.filter(v => verbFilter === 'All' || v.group === verbFilter).map(verb => {
                  const isExpanded = expandedVerbId === verb.id;
                  return (
                    <div 
                      key={verb.id}
                      className={`border rounded-2xl transition-all duration-300 ${
                        isExpanded 
                          ? 'border-slate-300 bg-slate-50/60 shadow-sm col-span-1 sm:col-span-2' 
                          : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/30'
                      }`}
                    >
                      <button
                        onClick={() => setExpandedVerbId(isExpanded ? null : verb.id)}
                        className="w-full p-4 flex items-center justify-between text-left focus:outline-none"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-2xl font-bold text-slate-900">{verb.kanji}</span>
                          <div className="flex flex-col">
                            <span className="text-xs text-slate-400 font-mono">{verb.hiragana}</span>
                            <span className="text-sm text-slate-600 font-medium">{verb.meaning}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                            verb.group === 'Godan'
                              ? 'bg-blue-50 text-blue-700 border border-blue-100'
                              : verb.group === 'Ichidan'
                                ? 'bg-purple-50 text-purple-700 border border-purple-100'
                                : 'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {verb.group}
                          </span>
                          <span className={`text-slate-400 transition-transform duration-300 ${isExpanded ? 'rotate-90 text-slate-900' : ''}`}>
                            <ArrowRight size={16} />
                          </span>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-slate-200/60 p-4 bg-white rounded-b-2xl animate-in fade-in duration-200">
                          {verb.notes && (
                            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-100 p-2.5 rounded-xl mb-4 italic">
                              <strong>Note:</strong> {verb.notes}
                            </p>
                          )}
                          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                            {CONJUGATION_INFOS.map(info => {
                              const conj = conjugate(verb, info.type);
                              return (
                                <div key={info.type} className="bg-slate-50/60 hover:bg-slate-50 p-3 rounded-xl border border-slate-100 transition-colors">
                                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{info.name}</div>
                                  <div className="text-lg font-bold text-slate-900 mt-1">{conj.kanji}</div>
                                  <div className="text-xs text-slate-500 font-medium mt-0.5">{conj.hiragana}</div>
                                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">{conj.romaji}</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'quiz' && quizQuestions.length > 0 && (
          <div className="max-w-2xl mx-auto w-full animate-in fade-in duration-300">
            <div className="mb-8 flex items-center gap-3">
              <div className="h-2 flex-grow bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-slate-900 transition-all duration-300 ease-out" 
                  style={{ width: `${(currentQuestionIdx / quizQuestions.length) * 100}%` }}
                ></div>
              </div>
              <span className="text-sm font-medium text-slate-500 whitespace-nowrap">
                {currentQuestionIdx + 1} / {quizQuestions.length}
              </span>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 md:p-12 text-center mb-6">
              {quizQuestions[currentQuestionIdx].isSentenceMode ? (
                <>
                  <h3 className="text-sm font-bold tracking-widest uppercase text-slate-400 mb-6 flex items-center justify-center gap-2">
                    Fill in the Blank
                  </h3>
                  
                  <div className="text-3xl md:text-4xl font-semibold mb-8 text-slate-800 leading-relaxed flex flex-wrap justify-center items-center gap-x-2 gap-y-4">
                    <span>{quizQuestions[currentQuestionIdx].sentencePreText}</span>
                    <span className="border-b-4 border-slate-300 px-4 py-1 text-slate-900 bg-slate-50 min-w-[120px] inline-block text-center rounded-t-lg font-bold">
                      {isAnswered ? quizQuestions[currentQuestionIdx].correctKanji : (inputText || '？')}
                    </span>
                    <span>{quizQuestions[currentQuestionIdx].sentencePostText}</span>
                  </div>

                  <div className="max-w-md mx-auto mb-10 bg-slate-50/80 p-4 rounded-2xl border border-slate-100 text-left">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Translation</div>
                    <div className="text-slate-700 font-medium mb-3 text-sm">{quizQuestions[currentQuestionIdx].sentenceTranslation}</div>
                    
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Verb Prompt</div>
                    <div className="text-slate-600 text-xs">
                      Conjugate <strong className="text-slate-800 font-bold">{quizQuestions[currentQuestionIdx].verb.kanji}</strong> ({quizQuestions[currentQuestionIdx].verb.meaning}) to <strong className="text-slate-800 font-bold">{CONJUGATION_INFOS.find(c => c.type === quizQuestions[currentQuestionIdx].conjugationType)?.name}</strong>.
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-sm font-bold tracking-widest uppercase text-slate-400 mb-6 flex items-center justify-center gap-2">
                    Conjugate
                  </h3>
                  
                  <div className="text-5xl font-black mb-4">
                    {quizQuestions[currentQuestionIdx].verb.kanji}
                  </div>
                  <div className="text-xl text-slate-500 mb-8 flex items-center justify-center gap-2">
                    <ArrowRight className="text-slate-300" />
                    <span className="font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-md">
                      {CONJUGATION_INFOS.find(c => c.type === quizQuestions[currentQuestionIdx].conjugationType)?.name}
                    </span>
                  </div>
                </>
              )}

              <div className="relative max-w-sm mx-auto">
                <input 
                  type="text"
                  ref={inputRef}
                  value={inputText}
                  onChange={handleInputChange}
                  disabled={isAnswered}
                  onKeyDown={e => e.key === 'Enter' && submitAnswer()}
                  placeholder="Type in romaji or hiragana..."
                  className={`w-full text-center text-3xl font-medium p-4 border-b-4 focus:outline-none transition-colors ${
                    isAnswered 
                      ? (
                        inputText.trim().toLowerCase() === quizQuestions[currentQuestionIdx].correctKanji ||
                        inputText.trim().toLowerCase() === quizQuestions[currentQuestionIdx].correctHiragana ||
                        wanakana.toRomaji(inputText.trim().toLowerCase()) === quizQuestions[currentQuestionIdx].correctRomaji
                      )
                        ? "border-green-500 text-green-700 bg-green-50"
                        : "border-red-500 text-red-700 bg-red-50"
                      : "border-slate-300 focus:border-slate-900 bg-slate-50"
                  }`}
                />
                
                <button 
                  onClick={() => setShowKeyboard(!showKeyboard)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors"
                  title="Toggle Virtual Keyboard"
                >
                  <KeyboardIcon size={24} />
                </button>
              </div>

              {!isAnswered && showKeyboard && (
                <div className="mt-8 bg-slate-100 p-4 rounded-2xl shadow-inner mx-auto inline-block text-left animate-in fade-in duration-200">
                  <div className="flex flex-col gap-2">
                    {HIRAGANA_GRID.map((row, rowIdx) => (
                      <div key={rowIdx} className="flex gap-2 justify-center">
                        {row.map((char, colIdx) => (
                          char ? (
                            <button
                              key={colIdx}
                              onClick={() => handleKeyPress(char)}
                              className="w-10 h-10 md:w-12 md:h-12 bg-white border border-slate-200 shadow-sm rounded-lg text-lg md:text-xl font-medium hover:bg-slate-900 hover:text-white transition-colors hover:-translate-y-0.5 active:translate-y-0"
                            >
                              {char}
                            </button>
                          ) : (
                            <div key={colIdx} className="w-10 h-10 md:w-12 md:h-12 border border-transparent rounded-lg"></div>
                          )
                        ))}
                      </div>
                    ))}
                    <div className="flex justify-end gap-2 mt-2">
                      <button 
                        onClick={() => setInputText(prev => prev.slice(0, -1))}
                        className="px-4 py-2 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-lg font-medium shadow-sm"
                      >
                        Backspace
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {isAnswered && (
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm animate-in slide-in-from-bottom-4 duration-300 mb-6">
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    {(() => {
                      const cleanInput = inputText.trim().toLowerCase();
                      return cleanInput === quizQuestions[currentQuestionIdx].correctKanji ||
                             cleanInput === quizQuestions[currentQuestionIdx].correctHiragana ||
                             wanakana.toRomaji(cleanInput) === quizQuestions[currentQuestionIdx].correctRomaji
                    })() 
                      ? <CheckCircle className="text-green-500" size={28} />
                      : <XCircle className="text-red-500" size={28} />
                    }
                  </div>
                  <div className="w-full">
                    <h4 className="font-bold text-lg mb-2">
                      {(() => {
                        const cleanInput = inputText.trim().toLowerCase();
                        return cleanInput === quizQuestions[currentQuestionIdx].correctKanji ||
                               cleanInput === quizQuestions[currentQuestionIdx].correctHiragana ||
                               wanakana.toRomaji(cleanInput) === quizQuestions[currentQuestionIdx].correctRomaji
                      })() ? 'Correct!' : 'Incorrect'}
                    </h4>
                    
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-3">
                      <div className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-1">Answer</div>
                      <div className="text-2xl font-bold text-slate-900">
                        {quizQuestions[currentQuestionIdx].correctKanji}
                      </div>
                      <div className="text-slate-500 mt-1">
                        {quizQuestions[currentQuestionIdx].correctHiragana} · {quizQuestions[currentQuestionIdx].correctRomaji}
                      </div>
                    </div>

                    <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                      {quizQuestions[currentQuestionIdx].explanation}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-center mt-8">
              {!isAnswered ? (
                <button 
                  onClick={submitAnswer}
                  disabled={!inputText.trim()}
                  className={`px-12 py-4 rounded-full font-bold text-lg transition-all ${
                    inputText.trim() 
                      ? 'bg-slate-900 text-white shadow-md hover:bg-slate-800' 
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Check Answer
                </button>
              ) : (
                <button 
                  onClick={nextQuestion}
                  className="px-12 py-4 rounded-full w-full max-w-sm font-bold text-lg bg-blue-600 text-white shadow-md hover:bg-blue-700 flex items-center justify-center gap-2 transform hover:scale-105 transition-all"
                >
                  {currentQuestionIdx < quizQuestions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                  <MoveRight size={20} />
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="max-w-2xl mx-auto w-full text-center space-y-8 animate-in zoom-in-95 duration-500">
            <div className="bg-white p-12 rounded-3xl shadow-sm border border-slate-100">
              <div className="w-24 h-24 mx-auto bg-green-50 text-green-500 rounded-full flex items-center justify-center mb-6">
                <Trophy size={48} />
              </div>
              <h2 className="text-3xl font-black mb-2">Quiz Complete!</h2>
              <p className="text-slate-500 text-lg mb-8">You finished your daily review.</p>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-50 p-6 rounded-2xl">
                  <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Score</div>
                  <div className="text-4xl font-extrabold text-slate-900">
                    {quizResults.filter(r => r.isCorrect).length} <span className="text-2xl text-slate-400">/ {quizQuestions.length}</span>
                  </div>
                </div>
                <div className="bg-orange-50 p-6 rounded-2xl text-orange-600">
                  <div className="text-sm font-bold uppercase tracking-wider mb-2">Streak</div>
                  <div className="text-4xl font-extrabold flex items-center justify-center gap-2">
                    {progress.streak} <Flame size={32} />
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setActiveTab('dashboard')}
                className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-xl font-semibold text-lg inline-flex items-center w-full justify-center"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

