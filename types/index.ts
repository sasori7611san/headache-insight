// 頭痛ログの型定義
export interface HeadacheLog {
  id: string;
  date: string;
  hasHeadache: boolean;
  painLevel?: number; // 1-5 (頭痛あり時のみ)
  sleepHours: string;
  stressLevel: number; // 1-5
  caffeineCups: number;
  memo?: string;
}

// 分析結果の型定義
export interface AnalysisResult {
  summary: string;
  trends: string;
  commonFactors: string[];
  suggestions: string;
  disclaimer: string;
}
