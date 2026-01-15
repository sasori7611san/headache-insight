// ローカルストレージを使用したデータ管理（デモ用）
import { HeadacheLog } from '@/types';

const STORAGE_KEY = 'headache-logs';

export function saveLog(log: HeadacheLog): void {
  const logs = getLogs();
  logs.push(log);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

export function getLogs(): HeadacheLog[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function setLogs(logs: HeadacheLog[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

export function clearLogs(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

// データをJSONファイルとしてエクスポート（デスクトップに保存）
export function exportData(): void {
  if (typeof window === 'undefined') return;

  const logs = getLogs();
  const data = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    logs: logs,
  };

  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `headache-insight-data-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

// JSONファイルからデータをインポート
export function importData(file: File): Promise<{ success: boolean; message: string; count?: number }> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve({ success: false, message: 'ブラウザ環境で実行してください' });
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const data = JSON.parse(text);

        // データ形式の検証
        if (!data.logs || !Array.isArray(data.logs)) {
          resolve({ success: false, message: 'データ形式が正しくありません' });
          return;
        }

        // 型チェック（簡易版）
        const validLogs = data.logs.filter((log: any) =>
          log.hasHeadache !== undefined &&
          log.date &&
          log.sleepHours &&
          typeof log.stressLevel === 'number' &&
          typeof log.caffeineCups === 'number'
        );

        if (validLogs.length === 0) {
          resolve({ success: false, message: '有効なデータが見つかりませんでした' });
          return;
        }

        // データを保存
        setLogs(validLogs);

        resolve({
          success: true,
          message: `${validLogs.length}件の記録を読み込みました`,
          count: validLogs.length
        });
      } catch (error) {
        resolve({ success: false, message: 'ファイルの読み込みに失敗しました' });
      }
    };

    reader.onerror = () => {
      resolve({ success: false, message: 'ファイルの読み込みに失敗しました' });
    };

    reader.readAsText(file);
  });
}
