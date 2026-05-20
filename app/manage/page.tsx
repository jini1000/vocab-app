'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getWords, updateWord, deleteWord } from '@/lib/storage';
import { Word } from '@/lib/types';

type Tab = 'all' | 'memorized' | 'not';

export default function ManagePage() {
  const [words, setWords] = useState<Word[]>([]);
  const [tab, setTab] = useState<Tab>('all');

  function reload() {
    setWords(getWords());
  }

  useEffect(() => {
    reload();
  }, []);

  function toggleMemorized(w: Word) {
    updateWord(w.id, { memorized: !w.memorized });
    reload();
  }

  function handleDelete(id: string) {
    deleteWord(id);
    reload();
  }

  const filtered =
    tab === 'all' ? words :
    tab === 'memorized' ? words.filter(w => w.memorized) :
    words.filter(w => !w.memorized);

  const tabClass = (t: Tab) =>
    `flex-1 py-2.5 text-sm font-semibold rounded-xl transition-colors ${
      tab === t
        ? 'bg-blue-500 text-white shadow'
        : 'text-slate-500 hover:text-blue-500'
    }`;

  return (
    <main className="flex flex-col min-h-screen px-4 pt-8 page-safe max-w-md mx-auto w-full">
      <Link href="/" className="flex items-center gap-1 text-blue-500 text-sm mb-6 hover:text-blue-700">
        ← 홈으로
      </Link>

      <h1 className="text-2xl font-bold text-slate-800 mb-1">단어 관리</h1>
      <p className="text-slate-500 text-sm mb-5">단어 상태를 관리하고 삭제하세요</p>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl mb-5">
        <button onClick={() => setTab('all')} className={tabClass('all')}>
          전체 ({words.length})
        </button>
        <button onClick={() => setTab('memorized')} className={tabClass('memorized')}>
          암기 완료 ({words.filter(w => w.memorized).length})
        </button>
        <button onClick={() => setTab('not')} className={tabClass('not')}>
          미암기 ({words.filter(w => !w.memorized).length})
        </button>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 gap-3 text-center py-16">
          <div className="text-5xl">📭</div>
          <p className="text-slate-500">
            {tab === 'all' ? '저장된 단어가 없어요' :
             tab === 'memorized' ? '암기 완료한 단어가 없어요' :
             '미암기 단어가 없어요'}
          </p>
          {tab === 'all' && (
            <Link href="/input" className="px-5 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600">
              단어 추가하기
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map(w => (
            <div
              key={w.id}
              className="bg-white rounded-2xl shadow px-4 py-3.5 flex items-center gap-3"
            >
              {/* Memorized toggle */}
              <button
                onClick={() => toggleMemorized(w)}
                className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold border-2 transition-colors ${
                  w.memorized
                    ? 'bg-green-500 border-green-500 text-white'
                    : 'border-slate-300 text-transparent hover:border-green-400'
                }`}
                title={w.memorized ? '미암기로 복구' : '암기 완료로 표시'}
              >
                ✓
              </button>

              {/* Word info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-base ${w.memorized ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                    {w.word}
                  </span>
                  {w.memorized && (
                    <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">완료</span>
                  )}
                </div>
                <p className="text-slate-500 text-xs mt-0.5 truncate">{w.meaning}</p>
              </div>

              {/* Delete */}
              <button
                onClick={() => handleDelete(w.id)}
                className="text-slate-300 hover:text-red-400 text-lg transition-colors flex-shrink-0 px-1"
                title="삭제"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {filtered.length > 0 && (
        <p className="text-center text-slate-400 text-xs mt-5">
          ✓ 버튼으로 암기 상태를 바꿀 수 있어요
        </p>
      )}
    </main>
  );
}
