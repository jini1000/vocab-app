'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getWords, clearAllWords } from '@/lib/storage';

export default function Home() {
  const [wordCount, setWordCount] = useState(0);
  const [memorizedCount, setMemorizedCount] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const words = getWords();
    setWordCount(words.length);
    setMemorizedCount(words.filter(w => w.memorized).length);
  }, []);

  function handleReset() {
    clearAllWords();
    setWordCount(0);
    setMemorizedCount(0);
    setShowConfirm(false);
  }

  const navItems = [
    {
      href: '/input',
      label: '단어 입력',
      desc: '새 단어를 추가해요',
      icon: '✏️',
      bg: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      href: '/study',
      label: '단어 암기',
      desc: '카드를 뒤집어 외워요',
      icon: '📚',
      bg: 'bg-indigo-500 hover:bg-indigo-600',
    },
    {
      href: '/test',
      label: '테스트',
      desc: '얼마나 외웠는지 확인해요',
      icon: '✅',
      bg: 'bg-violet-500 hover:bg-violet-600',
    },
    {
      href: '/manage',
      label: '단어 관리',
      desc: '단어 목록을 관리해요',
      icon: '📋',
      bg: 'bg-sky-500 hover:bg-sky-600',
    },
  ];

  return (
    <main className="flex flex-col items-center min-h-screen px-4 pt-10 page-safe">
      {/* Header */}
      <div className="mb-10 text-center">
        <div className="text-5xl mb-3">📖</div>
        <h1 className="text-3xl font-bold text-blue-700 mb-1">영단어 암기장</h1>
        <p className="text-slate-500 text-sm">직접 단어를 입력하고 카드로 학습하세요</p>
      </div>

      {/* Stats */}
      <div className="flex gap-4 mb-8">
        <div className="bg-white rounded-2xl shadow px-6 py-4 text-center min-w-[90px]">
          <div className="text-2xl font-bold text-blue-600">{wordCount}</div>
          <div className="text-xs text-slate-500 mt-0.5">전체</div>
        </div>
        <div className="bg-white rounded-2xl shadow px-6 py-4 text-center min-w-[90px]">
          <div className="text-2xl font-bold text-green-500">{memorizedCount}</div>
          <div className="text-xs text-slate-500 mt-0.5">암기 완료</div>
        </div>
        <div className="bg-white rounded-2xl shadow px-6 py-4 text-center min-w-[90px]">
          <div className="text-2xl font-bold text-orange-400">{wordCount - memorizedCount}</div>
          <div className="text-xs text-slate-500 mt-0.5">미암기</div>
        </div>
      </div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-10">
        {navItems.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={`${item.bg} text-white rounded-2xl shadow-md p-5 flex flex-col gap-1 transition-all active:scale-95`}
          >
            <span className="text-3xl">{item.icon}</span>
            <span className="font-bold text-base">{item.label}</span>
            <span className="text-xs opacity-80">{item.desc}</span>
          </Link>
        ))}
      </div>

      {/* Reset */}
      {!showConfirm ? (
        <button
          onClick={() => setShowConfirm(true)}
          className="text-sm text-slate-400 underline underline-offset-2 hover:text-red-400 transition-colors"
        >
          전체 초기화
        </button>
      ) : (
        <div className="bg-white rounded-2xl shadow p-5 text-center w-full max-w-xs">
          <p className="text-slate-700 font-medium mb-1">정말 모든 단어를 삭제할까요?</p>
          <p className="text-slate-400 text-xs mb-4">이 작업은 되돌릴 수 없어요.</p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => setShowConfirm(false)}
              className="px-5 py-2 rounded-lg bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200 transition-colors"
            >
              취소
            </button>
            <button
              onClick={handleReset}
              className="px-5 py-2 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors"
            >
              삭제
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
