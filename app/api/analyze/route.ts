import { NextRequest, NextResponse } from 'next/server';
import { HeadacheLog, AnalysisResult } from '@/types';

// デモ用のモック分析関数（実際のLLM統合時はOpenAI APIを使用）
function generateAnalysis(logs: HeadacheLog[]): AnalysisResult {
  // サンプル分析ロジック（実際はLLMに任せる）
  const headacheDays = logs.filter(log => log.hasHeadache);
  const totalDays = logs.length;

  if (headacheDays.length === 0) {
    return {
      summary: '記録をありがとうございます。',
      trends: 'まだデータが少ないため、傾向が見えていません。もう少し記録を続けると、あなたのパターンが見えてくるかもしれません。',
      commonFactors: [],
      suggestions: '継続して記録を続けてみてください。',
      disclaimer: 'この分析は医療診断ではありません。気になる症状がある場合は、医師にご相談ください。'
    };
  }

  // 頭痛があった日の傾向を分析
  const avgStressOnHeadache = headacheDays.reduce((sum, log) => sum + log.stressLevel, 0) / headacheDays.length;
  const avgSleepOnHeadache = headacheDays.map(log => parseInt(log.sleepHours)).reduce((sum, h) => sum + h, 0) / headacheDays.length;
  const avgCaffeineOnHeadache = headacheDays.reduce((sum, log) => sum + log.caffeineCups, 0) / headacheDays.length;

  // 頭痛がなかった日の傾向
  const noHeadacheDays = logs.filter(log => !log.hasHeadache);
  const avgStressNoHeadache = noHeadacheDays.length > 0
    ? noHeadacheDays.reduce((sum, log) => sum + log.stressLevel, 0) / noHeadacheDays.length
    : 0;
  const avgSleepNoHeadache = noHeadacheDays.length > 0
    ? noHeadacheDays.map(log => parseInt(log.sleepHours)).reduce((sum, h) => sum + h, 0) / noHeadacheDays.length
    : 0;

  const commonFactors: string[] = [];
  if (avgStressOnHeadache > 3.5) {
    commonFactors.push('ストレスレベルが高めの日');
  }
  if (avgSleepOnHeadache < 6) {
    commonFactors.push('睡眠時間が6時間未満の日');
  }
  if (avgCaffeineOnHeadache > 3) {
    commonFactors.push('カフェイン摂取量が多い日');
  }
  if (avgSleepOnHeadache < avgSleepNoHeadache - 1) {
    commonFactors.push('いつもより睡眠時間が短い日');
  }

  return {
    summary: `あなたの記録から、${totalDays}日間で${headacheDays.length}回の頭痛が記録されました。`,
    trends: `頭痛があった日を見ると、ストレスレベルが平均${avgStressOnHeadache.toFixed(1)}程度と高めの傾向が見られます。また、睡眠時間も平均${avgSleepOnHeadache.toFixed(1)}時間と、頭痛がなかった日に比べて短めでした。`,
    commonFactors: commonFactors.length > 0 ? commonFactors : ['まだデータが少ないため、明確な傾向は見られませんでした'],
    suggestions: 'ストレスを感じた日は、少し早めに休息を取ってみるのも良いかもしれません。睡眠時間も、可能な範囲で確保できると良いですね。',
    disclaimer: 'この分析は医療診断ではありません。あくまで生活の振り返りの参考としてご活用ください。気になる症状がある場合は、医師にご相談ください。'
  };
}

// 実際のLLM統合版（環境変数にOPENAI_API_KEYが必要）
async function generateAnalysisWithLLM(logs: HeadacheLog[]): Promise<AnalysisResult> {
  const systemPrompt = `あなたは日本の個人向けヘルスケアアプリに組み込まれる文章生成AIです。
ユーザーに不安を与えず、自分の生活を振り返る"きっかけ"を与える文章を書いてください。

- 医療行為・診断・治療の断定は禁止
- 専門用語は使わない
- 日本語は自然でやさしく
- 親身だが馴れ馴れしくしない
- 文章は短く、読みやすく

以下の形式でJSONを返してください：
{
  "summary": "最初の一言（共感）",
  "trends": "あなたの場合に見られた傾向（2〜3文）",
  "commonFactors": ["頭痛の前によく重なっていたこと（最大4つ）"],
  "suggestions": "次に意識してみてもよさそうなこと（命令しない）",
  "disclaimer": "やさしい注意書き（診断ではない／医師相談の余地）"
}`;

  const userPrompt = `以下は、ユーザーが記録した頭痛と生活ログです。
このデータから、頭痛が起きる前に重なりやすい状態を探し、ユーザーに気づきを与える文章を作成してください。

【考え方】
・正解を言わなくていい
・余白を残す
・生活の場面が思い浮かぶ表現にする

【データ】
${JSON.stringify(logs, null, 2)}`;

  try {
    const { OpenAI } = await import('openai');
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const content = completion.choices[0]?.message?.content;
    if (content) {
      return JSON.parse(content) as AnalysisResult;
    }
  } catch (error) {
    console.error('LLM API error:', error);
  }

  // フォールバック: モック分析
  return generateAnalysis(logs);
}

export async function POST(request: NextRequest) {
  try {
    const logs: HeadacheLog[] = await request.json();

    // 環境変数にOPENAI_API_KEYがあればLLMを使用、なければモック
    const useLLM = !!process.env.OPENAI_API_KEY;
    const result = useLLM
      ? await generateAnalysisWithLLM(logs)
      : generateAnalysis(logs);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: '分析に失敗しました' },
      { status: 500 }
    );
  }
}
