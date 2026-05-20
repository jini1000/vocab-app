import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '영단어 암기장',
    short_name: '영단어',
    description: '영어 단어를 쉽게 입력하고 카드로 학습하는 암기 앱',
    start_url: '/',
    display: 'standalone',
    background_color: '#f0f4ff',
    theme_color: '#3b82f6',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
