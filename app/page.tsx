'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { exportData, importData, getLogs } from '@/lib/storage';

export default function Home() {
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });
  const [recordCount, setRecordCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ページ読み込み時に記録数を取得
  useEffect(() => {
    const logs = getLogs();
    setRecordCount(logs.length);
  }, []);

  const handleExport = () => {
    try {
      exportData();
      setImportStatus({ type: 'success', message: 'データをエクスポートしました' });
      setTimeout(() => setImportStatus({ type: null, message: '' }), 3000);
    } catch (error) {
      setImportStatus({ type: 'error', message: 'エクスポートに失敗しました' });
      setTimeout(() => setImportStatus({ type: null, message: '' }), 3000);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setImportStatus({ type: 'error', message: 'JSONファイルを選択してください' });
      setTimeout(() => setImportStatus({ type: null, message: '' }), 3000);
      return;
    }

    const result = await importData(file);

    if (result.success) {
      setImportStatus({ type: 'success', message: result.message });
      setRecordCount(result.count || 0);
      setTimeout(() => setImportStatus({ type: null, message: '' }), 5000);
    } else {
      setImportStatus({ type: 'error', message: result.message });
      setTimeout(() => setImportStatus({ type: null, message: '' }), 5000);
    }

    // ファイル入力をリセット
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* ヘッダー */}
          <header className="text-center mb-16">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Headache Insight
            </h1>
            <p className="text-lg text-gray-600">
              あなたの頭痛と向き合う、やさしい記録アプリ
            </p>
          </header>

          {/* メインコンテンツ */}
          <main className="bg-white rounded-2xl shadow-xl p-8 md:p-12 mb-8">
            <div className="text-center space-y-6">
              {/* キャッチコピー */}
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-relaxed">
                その頭痛、前日にサインが出ているかもしれません
              </h2>

              {/* サブコピー */}
              <p className="text-xl text-gray-700 leading-relaxed max-w-2xl mx-auto">
                記録するだけで、あなたの頭痛の傾向が少しずつ見えてきます
              </p>

              {/* 説明文 */}
              <div className="pt-8 pb-4">
                <p className="text-gray-600 leading-relaxed max-w-xl mx-auto">
                  毎日の体調や生活習慣を簡単に記録するだけで、
                  <br className="hidden md:block" />
                  頭痛が起きる前に重なりやすい状態に気づけるようになります。
                  <br />
                  <span className="text-sm text-gray-500 mt-2 block">
                    ※ このアプリは医療診断を行いません
                  </span>
                </p>
              </div>

              {/* CTAボタン */}
              <div className="pt-8">
                <Link
                  href="/log"
                  className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-semibold px-8 py-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  今日の体調を記録する
                </Link>
              </div>
            </div>
          </main>

          {/* 特徴 */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <div className="text-3xl mb-3">📝</div>
              <h3 className="font-semibold text-gray-900 mb-2">簡単記録</h3>
              <p className="text-sm text-gray-600">
                1分で終わる簡単な記録で、続けやすく設計されています
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-md">
              <div className="text-3xl mb-3">🔍</div>
              <h3 className="font-semibold text-gray-900 mb-2">傾向の可視化</h3>
              <p className="text-sm text-gray-600">
                あなたの記録から、頭痛の前によく重なっていた状態が見えてきます
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-md">
              <div className="text-3xl mb-3">💡</div>
              <h3 className="font-semibold text-gray-900 mb-2">気づきのきっかけ</h3>
              <p className="text-sm text-gray-600">
                生活を振り返るきっかけを、やさしい言葉でお届けします
              </p>
            </div>
          </div>

          {/* データ管理セクション */}
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 text-center">
              データの管理
            </h2>
            <p className="text-sm text-gray-600 mb-6 text-center">
              現在の記録数: <span className="font-semibold text-gray-900">{recordCount}件</span>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {/* エクスポートボタン */}
              <button
                onClick={handleExport}
                className="flex items-center justify-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-700 transition-colors shadow-md hover:shadow-lg"
              >
                <span>💾</span>
                <span>データをエクスポート（保存）</span>
              </button>

              {/* インポートボタン */}
              <label className="flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg cursor-pointer">
                <span>📂</span>
                <span>データをインポート（読み込み）</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
            </div>

            {/* ステータスメッセージ */}
            {importStatus.type && (
              <div className={`mt-4 p-4 rounded-lg text-center ${
                importStatus.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {importStatus.message}
              </div>
            )}

            <p className="text-xs text-gray-500 mt-4 text-center">
              ※ データはJSONファイルとしてデスクトップに保存・読み込みできます
            </p>
          </div>

          {/* フッター */}
          <footer className="text-center text-sm text-gray-500">
            <p>このアプリは医療行為・診断・治療を行いません</p>
            <p className="mt-1">気になる症状がある場合は、医師にご相談ください</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
