// API请求和响应相关的具体类型

// 提交答案请求类型
export interface SubmitAnswerRequest {
  answers: Array<{
    question_id: number;
    answer: string | number | Array<string | number>;
    is_encrypted?: boolean;
  }>;
}

// 提交答案响应类型
export interface SubmitAnswerResponse {
  id: number;
  user_id: number;
  answer_sheet_id: number;
  submitted_at: string;
  total_score?: number;
}

// 人工评分请求类型
export interface ManualScoreRequest {
  answer_sheet_id: number;
  total_score: number;
  correct_count: number;
  wrong_count: number;
  comments?: string;
}

// 统计数据响应类型
export interface StatisticsResponse {
  total_students: number;
  average_score: number;
  highest_score: number;
  lowest_score: number;
  score_distribution: Record<string, number>;
  completion_rate: number;
  [key: string]: number | Record<string, number>;
}
