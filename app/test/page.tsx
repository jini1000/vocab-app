'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getWords, updateWord } from '@/lib/storage';
import { Word } from '@/lib/types';

type Phase = 'setup' | 'testing' | 'done';

export default function TestPage() {
  const [available, setAvailable] = useState<Word[]>([]);
  const [count, setCount] = useState('10');
  const [phase, setPhase] = useState<Phase>('setup');
  const [testWords, setTestWords] = useState<Word[]>([]);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [memorizedInSession, setMemorizedInSession] = useState(0);

  useEffect(() => {
    const words = getWords().filter(w => !w.memorized);
    setAvailable(words);
    setCount(String(Math.min(10, words.length)));
  }, []);

  function startTest() {
    const n = Math.min(parseInt(count) || 10, available.length);
    const shuffled = [...available].sort(() => Math.random() - 0.5).slice(0, n);
    setTestWords(shuffled);
    setRevealed(new Set());
    setMemorizedInSession(0);
    setPhase('testing');
  }

  function toggleReveal(id: string) {
    setRevealed(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function markMemorized(word: Word) {
    updateWord(word.id, { memorized: true });
    setTestWords(prev => prev.filter(w => w.id !== word.id));
    setMemorizedInSession(n => n + 1);
    if (testWords.length === 1) setPhase('done');
  }

  if (phase === 'setup') {
    return (
      <main className="flex flex-col min-h-screen px-4 pt-8 page-safe max-w-md mx-auto w-full">
        <Link href="/" className="flex items-center gap-1 text-blue-500 text-sm mb-6 hover:text-blue-700">
          ← 홈으로
        </Link>
        <h1 className="text-2xl font-bold text-slate-800 mb-1">테스트</h1>
        <p className="text-slate-500 text-sm mb-6">무작위로 단어를 뽑아 테스트해요</p>

        {available.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 gap-4 text-center">
            <div className="text-6xl">🎉</div>
            <h2 className="text-xl font-bold text-slate-700">테스트할 단어가 없어요!</h2>
            <p className="text-slate-500 text-sm">모든 단어를 외웠거나 아직 단어가 없어요</p>
            <Link href="/input" className="mt-2 px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600">
              단어 입력하러 가기
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow p-6 flex flex-col gap-5">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <div className="text-3xl font-bold text-blue-600">{available.length}</div>
              <div className="text-slate-500 text-sm mt-1">테스트 가능한 단어</div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">
                출제할 단어 수
              </label>
              <input
                type="number"
                min={1}
                max={available.length}
                value={count}
                onChange={e => setCount(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-xl font-bold text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <p className="text-slate-400 text-xs mt-1.5 text-center">최대 {available.length}개</p>
            </div>

            <button
              onClick={startTest}
              disabled={!count || parseInt(count) < 1}
              className="w-full py-3 bg-violet-500 hover:bg-violet-600 disabled:bg-slate-200 text-white font-bold rounded-xl transition-colors"
            >
              테스트 시작
            </button>
          </div>
        )}
      </main>
    );
  }

  if (phase === 'done') {
    return (
      <main className="flex flex-col min-h-screen px-4 pt-8 page-safe max-w-md mx-auto w-full items-center justify-center text-center gap-5">
        <div className="text-6xl">🏆</div>
        <h2 className="text-2xl font-bold text-slate-800">테스트 완료!</h2>
        <p className="text-slate-500">이번 세션에서 <span className="text-green-500 font-bold">{memorizedInSession}개</span>를 암기 완료했어요</p>
        <div className="flex gap-3 mt-2">
          <button
            onClick={() => setPhase('setup')}
            className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50"
          >
            다시 설정
          </button>
          <Link href="/" className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600">
            홈으로
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-col min-h-screen px-4 py-8 max-w-md mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setPhase('setup')}
          className="flex items-center gap-1 text-blue-500 text-sm hover:text-blue-700"
        >
          ← 설정으로
        </button>
        <span className="text-sm text-slate-500 font-medium">남은 단어: {testWords.length}개</span>
      </div>

      <h1 className="text-xl font-bold text-slate-800 mb-1">테스트 중</h1>
      <p className="text-slate-500 text-sm mb-4">단어를 확인하고, 외웠으면 완료 버튼을 누르세요</p>

      <div className="flex flex-col gap-3">
        {testWords.map(w => (
          <div key={w.id} className="bg-white rounded-2xl shadow overflow-hidden">
            <button
              onClick={() => toggleReveal(w.id)}
              className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
            >
              <span className="text-lg font-bold text-slate-800">{w.word}</span>
              <span className="text-slate-400 text-sm">{revealed.has(w.id) ? '▲' : '▼ 뜻 보기'}</span>
            </button>

            {revealed.has(w.id) && (
              <div className="px-5 pb-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <p className="text-slate-600 text-sm flex-1">{w.meaning}</p>
                <button
                  onClick={() => markMemorized(w)}
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-lg whitespace-nowrap transition-colors"
                >
                  ✓ 암기 완료
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {testWords.length > 0 && (
        <button
          onClick={() => setPhase('done')}
          className="mt-6 w-full py-3 bg-slate-100 text-slate-500 rounded-xl font-medium hover:bg-slate-200 transition-colors"
        >
          테스트 종료
        </button>
      )}
    </main>
  );
}
