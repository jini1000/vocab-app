import { Word } from './types';

const KEY = 'vocab_words';

export function getWords(): Word[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveWords(words: Word[]): void {
  localStorage.setItem(KEY, JSON.stringify(words));
}

export function addWord(word: Word): void {
  const words = getWords();
  words.unshift(word);
  saveWords(words);
}

export function updateWord(id: string, updates: Partial<Word>): void {
  const words = getWords().map(w => w.id === id ? { ...w, ...updates } : w);
  saveWords(words);
}

export function deleteWord(id: string): void {
  saveWords(getWords().filter(w => w.id !== id));
}

export function clearAllWords(): void {
  localStorage.removeItem(KEY);
}
