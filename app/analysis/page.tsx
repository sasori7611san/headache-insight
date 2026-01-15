'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnalysisResult } from '@/types';
import { getLogs } from '@/lib/storage';

export default function AnalysisPage() {
  const router = useRouter();
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const logs = getLogs();

        if (logs.length === 0) {
          setError('記録データがありません。まず記録を入力してください。');
          setIsLoading(false);
          return;
        }

        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(logs),
        });

        if (!response.ok) {
          throw new Error('分析に失敗しました');
        }

        const result: AnalysisResult = await response.json();
        setAnalysis(result);
      } catch (err) {
        setError('分析の取得に失敗しました。もう一度お試しください。');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalysis();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">分析中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8 text-center">
            <p className="text-red-600 mb-6">{error}</p>
            <button
              onClick={() => router.push('/log')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              記録を入力する
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          {/* ヘッダー */}
          <header className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              あなたの記録から見えてきたこと
            </h1>
            <p className="text-gray-600">
              あなたの生活パターンを分析しました
            </p>
          </header>

          {/* 分析結果 */}
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10 space-y-8">
            {/* 最初の一言 */}
            <div className="text-center pb-6 border-b border-gray-200">
              <p className="text-xl text-gray-800 leading-relaxed">
                {analysis.summary}
              </p>
            </div>

            {/* 傾向 */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                あなたの場合に見られた傾向
              </h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {analysis.trends}
              </p>
            </div>

            {/* 頭痛の前によく重なっていたこと */}
            {analysis.commonFactors.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  頭痛の前によく重なっていたこと
                </h2>
                <ul className="space-y-2">
                  {analysis.commonFactors.map((factor, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-blue-600 mr-3 mt-1">•</span>
                      <span className="text-gray-700 flex-1">{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 次に意識してみてもよさそうなこと */}
            <div className="bg-blue-50 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                次に意識してみてもよさそうなこと
              </h2>
              <p className="text-gray-700 leading-relaxed">
                {analysis.suggestions}
              </p>
            </div>

            {/* 注意書き */}
            <div className="bg-gray-50 rounded-xl p-6 border-l-4 border-gray-400">
              <p className="text-sm text-gray-600 leading-relaxed">
                {analysis.disclaimer}
              </p>
            </div>
          </div>

          {/* アクションボタン */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => router.push('/log')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-semibold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              今日の記録を追加する
            </button>
            <button
              onClick={() => router.push('/')}
              className="bg-white text-gray-700 text-lg font-semibold px-8 py-4 rounded-xl border-2 border-gray-300 hover:border-gray-400 transition-all duration-200"
            >
              トップに戻る
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
