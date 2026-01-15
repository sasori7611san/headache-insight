'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HeadacheLog } from '@/types';
import { saveLog } from '@/lib/storage';

export default function LogPage() {
  const router = useRouter();
  const [hasHeadache, setHasHeadache] = useState<boolean | null>(null);
  const [painLevel, setPainLevel] = useState<number>(3);
  const [sleepHours, setSleepHours] = useState<string>('7');
  const [stressLevel, setStressLevel] = useState<number>(3);
  const [caffeineCups, setCaffeineCups] = useState<number>(0);
  const [memo, setMemo] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sleepOptions = [
    { value: '4', label: '4時間未満' },
    { value: '5', label: '5時間' },
    { value: '6', label: '6時間' },
    { value: '7', label: '7時間' },
    { value: '8', label: '8時間' },
    { value: '9', label: '9時間以上' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (hasHeadache === null) {
      alert('頭痛の有無を選択してください');
      return;
    }

    setIsSubmitting(true);

    const log: HeadacheLog = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      hasHeadache,
      painLevel: hasHeadache ? painLevel : undefined,
      sleepHours,
      stressLevel,
      caffeineCups,
      memo: memo.trim() || undefined,
    };

    saveLog(log);

    // 少し遅延を入れてUXを向上
    setTimeout(() => {
      router.push('/analysis');
    }, 300);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* ヘッダー */}
          <header className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              今日の体調を記録
            </h1>
            <p className="text-gray-600">
              簡単な質問に答えるだけです
            </p>
          </header>

          {/* フォーム */}
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-6 md:p-8 space-y-8">
            {/* 頭痛の有無 */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                今日、頭痛はありましたか？
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setHasHeadache(true)}
                  className={`flex-1 py-4 px-6 rounded-xl font-medium transition-all ${
                    hasHeadache === true
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  はい
                </button>
                <button
                  type="button"
                  onClick={() => setHasHeadache(false)}
                  className={`flex-1 py-4 px-6 rounded-xl font-medium transition-all ${
                    hasHeadache === false
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  いいえ
                </button>
              </div>
            </div>

            {/* 痛みの強さ（頭痛あり時のみ） */}
            {hasHeadache === true && (
              <div className="animate-fadeIn">
                <label className="block text-lg font-semibold text-gray-900 mb-4">
                  痛みの強さはどのくらいでしたか？
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPainLevel(level)}
                      className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                        painLevel === level
                          ? 'bg-purple-600 text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-2 text-center">
                  1（軽い）〜 5（強い）
                </p>
              </div>
            )}

            {/* 睡眠時間 */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                昨日の睡眠時間はどのくらいでしたか？
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {sleepOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setSleepHours(option.value)}
                    className={`py-3 px-4 rounded-lg font-medium transition-all ${
                      sleepHours === option.value
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ストレスレベル */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                今日のストレスレベルはどのくらいでしたか？
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setStressLevel(level)}
                    className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                      stressLevel === level
                        ? 'bg-orange-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-500 mt-2 text-center">
                1（低い）〜 5（高い）
              </p>
            </div>

            {/* カフェイン摂取量 */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                今日のカフェイン摂取量は何杯でしたか？
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setCaffeineCups(Math.max(0, caffeineCups - 1))}
                  className="w-12 h-12 rounded-full bg-gray-200 text-gray-700 font-bold text-xl hover:bg-gray-300 transition-all"
                >
                  −
                </button>
                <div className="flex-1 text-center">
                  <span className="text-3xl font-bold text-gray-900">{caffeineCups}</span>
                  <span className="text-gray-600 ml-2">杯</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCaffeineCups(caffeineCups + 1)}
                  className="w-12 h-12 rounded-full bg-gray-200 text-gray-700 font-bold text-xl hover:bg-gray-300 transition-all"
                >
                  ＋
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-2 text-center">
                コーヒー、紅茶、緑茶など
              </p>
            </div>

            {/* 一言メモ */}
            <div>
              <label className="block text-lg font-semibold text-gray-900 mb-4">
                一言メモ（任意）
              </label>
              <textarea
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="気になったことや、思い出したことを自由に記録してください"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={3}
              />
            </div>

            {/* 送信ボタン */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting || hasHeadache === null}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isSubmitting ? '記録中...' : '記録を保存する'}
              </button>
            </div>
          </form>

          {/* 戻るリンク */}
          <div className="text-center mt-6">
            <button
              onClick={() => router.push('/')}
              className="text-gray-600 hover:text-gray-900 underline"
            >
              トップに戻る
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
