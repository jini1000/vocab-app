'use client';

import { useState } from 'react';
import Link from 'next/link';
import { addWord } from '@/lib/storage';
import { Word } from '@/lib/types';

interface DictEntry {
  meanings: { definitions: { definition: string }[] }[];
}

async function translateToKorean(text: string): Promise<string> {
  const res = await fetch(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|ko`
  );
  const data = await res.json();
  if (data.responseStatus === 200 && data.responseData?.translatedText) {
    return data.responseData.translatedText;
  }
  return text;
}

export default function InputPage() {
  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function fetchMeaning(w: string) {
    const trimmed = w.trim();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    setMeaning('');

    try {
      // Step 1: 영어 사전에서 뜻 가져오기
      setLoadingStep('사전 검색 중...');
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(trimmed)}`
      );
      if (!res.ok) {
        setError('단어를 찾을 수 없어요. 직접 뜻을 입력해 주세요.');
        setLoading(false);
        setLoadingStep('');
        return;
      }
      const data: DictEntry[] = await res.json();
      const defs = data[0]?.meanings
        .flatMap(m => m.definitions.map(d => d.definition))
        .slice(0, 2);
      const englishDef = defs?.join('; ') ?? '';

      if (!englishDef) {
        setError('뜻을 불러올 수 없어요. 직접 입력해 주세요.');
        setLoading(false);
        setLoadingStep('');
        return;
      }

      // Step 2: 한글로 번역
      setLoadingStep('한글로 번역 중...');
      try {
        const korean = await translateToKorean(englishDef);
        setMeaning(korean);
      } catch {
        // 번역 실패 시 영어 그대로 표시
        setMeaning(englishDef);
        setError('번역에 실패했어요. 영어 뜻으로 저장하거나 직접 수정하세요.');
      }
    } catch {
      setError('인터넷 연결을 확인해 주세요. 직접 뜻을 입력해 주세요.');
    }

    setLoading(false);
    setLoadingStep('');
  }

  function handleWordBlur() {
    if (word.trim()) fetchMeaning(word);
  }

  function handleSave() {
    if (!word.trim() || !meaning.trim()) return;
    const newWord: Word = {
      id: Date.now().toString(),
      word: word.trim().toLowerCase(),
      meaning: meaning.trim(),
      memorized: false,
      createdAt: new Date().toISOString(),
    };
    addWord(newWord);
    setWord('');
    setMeaning('');
    setError('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <main className="flex flex-col min-h-screen px-4 pt-8 page-safe max-w-md mx-auto w-full">
      {/* Back */}
      <Link href="/" className="flex items-center gap-1 text-blue-500 text-sm mb-6 hover:text-blue-700 transition-colors">
        ← 홈으로
      </Link>

      <h1 className="text-2xl font-bold text-slate-800 mb-1">단어 입력</h1>
      <p className="text-slate-500 text-sm mb-6">영어 단어를 입력하면 한글 뜻을 자동으로 검색해요</p>

      <div className="bg-white rounded-2xl shadow p-5 flex flex-col gap-4">
        {/* Word input */}
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
            영어 단어
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={word}
              onChange={e => setWord(e.target.value)}
              onBlur={handleWordBlur}
              onKeyDown={e => e.key === 'Enter' && handleWordBlur()}
              placeholder="예: serendipity"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
            />
            <button
              onClick={() => fetchMeaning(word)}
              disabled={loading || !word.trim()}
              className="px-4 py-3 bg-blue-500 hover:bg-blue-600 active:bg-blue-700 disabled:bg-slate-200 text-white rounded-xl font-medium text-sm transition-colors min-w-[60px]"
            >
              {loading ? '...' : '검색'}
            </button>
          </div>
          {/* Loading step indicator */}
          {loading && loadingStep && (
            <p className="text-blue-500 text-xs mt-1.5 flex items-center gap-1">
              <span className="inline-block w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              {loadingStep}
            </p>
          )}
          {error && <p className="text-orange-500 text-xs mt-1.5">{error}</p>}
        </div>

        {/* Meaning input */}
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
            한글 뜻
          </label>
          <textarea
            value={meaning}
            onChange={e => setMeaning(e.target.value)}
            placeholder="뜻이 자동으로 채워지거나, 직접 입력하세요"
            rows={3}
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400 text-base resize-none"
          />
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={!word.trim() || !meaning.trim() || loading}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl font-bold text-base transition-colors"
        >
          저장하기
        </button>

        {saved && (
          <p className="text-center text-green-500 text-sm font-medium">✓ 저장되었어요!</p>
        )}
      </div>

      {/* Hint */}
      <div className="mt-6 bg-blue-50 rounded-2xl p-4">
        <p className="text-blue-600 text-sm font-medium mb-1">💡 사용 방법</p>
        <ul className="text-blue-500 text-xs space-y-1 list-disc list-inside">
          <li>영어 단어 입력 후 Enter를 누르거나 검색 버튼을 클릭하세요</li>
          <li>영어 사전 검색 후 자동으로 한글로 번역해요</li>
          <li>뜻은 직접 수정하거나 입력할 수 있어요</li>
        </ul>
      </div>
    </main>
  );
}
