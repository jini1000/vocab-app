'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { getWords } from '@/lib/storage';
import { Word } from '@/lib/types';

export default function StudyPage() {
  const [words, setWords] = useState<Word[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);

  useEffect(() => {
    const all = getWords().filter(w => !w.memorized);
    setWords(all);
  }, []);

  const speak = useCallback((text: string) => {
    if (!voiceOn || typeof window === 'undefined') return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  }, [voiceOn]);

  function handleFlip() {
    setFlipped(prev => {
      if (!prev && words[index]) speak(words[index].word);
      return !prev;
    });
  }

  function handlePrev() {
    setFlipped(false);
    setIndex(i => Math.max(0, i - 1));
  }

  function handleNext() {
    setFlipped(false);
    setIndex(i => Math.min(words.length - 1, i + 1));
  }

  if (words.length === 0) {
    return (
      <main className="flex flex-col min-h-screen px-4 py-8 max-w-md mx-auto w-full">
        <Link href="/" className="flex items-center gap-1 text-blue-500 text-sm mb-6 hover:text-blue-700">
          ← 홈으로
        </Link>
        <div className="flex flex-col items-center justify-center flex-1 gap-4 text-center">
          <div className="text-6xl">📭</div>
          <h2 className="text-xl font-bold text-slate-700">학습할 단어가 없어요</h2>
          <p className="text-slate-500 text-sm">단어를 먼저 입력하거나,<br />암기 완료 단어를 복구해 주세요</p>
          <Link href="/input" className="mt-2 px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600">
            단어 입력하러 가기
          </Link>
        </div>
      </main>
    );
  }

  const current = words[index];

  return (
    <main className="flex flex-col min-h-screen px-4 py-8 max-w-md mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link href="/" className="flex items-center gap-1 text-blue-500 text-sm hover:text-blue-700">
          ← 홈으로
        </Link>
        <button
          onClick={() => setVoiceOn(v => !v)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            voiceOn ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'
          }`}
        >
          {voiceOn ? '🔊 음성 켜짐' : '🔇 음성 꺼짐'}
        </button>
      </div>

      <h1 className="text-2xl font-bold text-slate-800 mb-1">카드 학습</h1>
      <p className="text-slate-500 text-sm mb-6">카드를 클릭하면 뒤집혀요</p>

      {/* Progress */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 bg-slate-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all"
            style={{ width: `${((index + 1) / words.length) * 100}%` }}
          />
        </div>
        <span className="text-sm text-slate-500 font-medium whitespace-nowrap">
          {index + 1} / {words.length}
        </span>
      </div>

      {/* Card */}
      <div
        className="card-scene flex-1 min-h-[280px] cursor-pointer mb-8"
        onClick={handleFlip}
      >
        <div className={`card-inner h-full min-h-[280px] ${flipped ? 'flipped' : ''}`}>
          {/* Front */}
          <div className="card-face bg-blue-600 shadow-xl">
            <div className="text-center px-8">
              <p className="text-white/60 text-xs mb-3 uppercase tracking-widest">단어</p>
              <p className="text-white text-4xl font-bold break-all">{current.word}</p>
              {!flipped && (
                <p className="text-white/50 text-xs mt-6 pulse-hint">탭하여 뜻 확인</p>
              )}
            </div>
          </div>
          {/* Back */}
          <div className="card-face card-back bg-indigo-50 shadow-xl border border-indigo-100">
            <div className="text-center px-8">
              <p className="text-indigo-400 text-xs mb-3 uppercase tracking-widest">뜻</p>
              <p className="text-slate-700 text-2xl font-bold leading-relaxed">{current.meaning}</p>
              <button
                onClick={e => { e.stopPropagation(); speak(current.word); }}
                className="mt-5 px-4 py-2 bg-blue-100 text-blue-600 rounded-full text-sm font-medium hover:bg-blue-200 transition-colors"
              >
                🔊 발음 듣기
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3">
        <button
          onClick={handlePrev}
          disabled={index === 0}
          className="flex-1 py-3 bg-white shadow rounded-xl text-slate-600 font-medium disabled:opacity-40 hover:bg-slate-50 transition-colors"
        >
          ← 이전
        </button>
        <button
          onClick={handleNext}
          disabled={index === words.length - 1}
          className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 shadow rounded-xl text-white font-medium disabled:opacity-40 transition-colors"
        >
          다음 →
        </button>
      </div>
    </main>
  );
}
