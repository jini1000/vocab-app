'use client';

import { useState } from 'react';
import Link from 'next/link';
import { addWord } from '@/lib/storage';
import { Word } from '@/lib/types';

interface DictEntry {
  meanings: { definitions: { definition: string }[] }[];
}

export default function InputPage() {
  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function fetchMeaning(w: string) {
    const trimmed = w.trim();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(trimmed)}`
      );
      if (!res.ok) {
        setError('단어를 찾을 수 없어요. 직접 뜻을 입력해 주세요.');
        setLoading(false);
        return;
      }
      const data: DictEntry[] = await res.json();
      const defs = data[0]?.meanings.flatMap(m => m.definitions.map(d => d.definition));
      setMeaning(defs?.slice(0, 2).join(' / ') ?? '');
    } catch {
      setError('인터넷 연결을 확인해 주세요. 직접 뜻을 입력해 주세요.');
    }
    setLoading(false);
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
    <main className="flex flex-col min-h-screen px-4 py-8 max-w-md mx-auto w-full">
      {/* Back */}
      <Link href="/" className="flex items-center gap-1 text-blue-500 text-sm mb-6 hover:text-blue-700 transition-colors">
        ← 홈으로
      </Link>

      <h1 className="text-2xl font-bold text-slate-800 mb-1">단어 입력</h1>
      <p className="text-slate-500 text-sm mb-6">영어 단어를 입력하면 뜻을 자동으로 검색해요</p>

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
              className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400 text-base"
            />
            <button
              onClick={() => fetchMeaning(word)}
              disabled={loading || !word.trim()}
              className="px-4 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-200 text-white rounded-xl font-medium text-sm transition-colors"
            >
              {loading ? '검색중' : '검색'}
            </button>
          </div>
          {error && <p className="text-orange-500 text-xs mt-1.5">{error}</p>}
        </div>

        {/* Meaning input */}
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">
            뜻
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
          disabled={!word.trim() || !meaning.trim()}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl font-bold text-base transition-colors"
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
          <li>영어 단어 입력 후 Tab 키를 누르거나 검색 버튼을 클릭하세요</li>
          <li>뜻이 자동으로 채워져요 (인터넷 연결 필요)</li>
          <li>뜻은 직접 수정하거나 입력할 수 있어요</li>
        </ul>
      </div>
    </main>
  );
}
