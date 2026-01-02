// 用户相关类型
export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  status: 'active' | 'inactive' | 'suspended';
  roles: string[];
  created_at: string;
  updated_at?: string;
}

// 角色相关类型
export interface Role {
  id: number;
  name: string;
  description?: string;
  permissions: string[];
  created_at: string;
  updated_at?: string;
}

// 权限相关类型
export interface Permission {
  id: number;
  name: string;
  description?: string;
  created_at: string;
  updated_at?: string;
}

// 题库相关类型
export interface QuestionBank {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  created_by: number;
  created_at: string;
  updated_at?: string;
}

// 题目类型枚举
export type QuestionType = 'single_choice' | 'multiple_choice' | 'true_false' | 'fill_blank' | 'short_answer' | 'essay';

// 题目相关类型
export interface Question {
  id: number;
  question_bank_id: number;
  type: QuestionType;
  content: string;
  options?: Record<string, string>;
  correct_answer: string | number | Array<string | number>;
  score: number;
  difficulty: number;
  tags?: string;
  is_active: boolean;
  created_by: number;
  created_at: string;
  updated_at?: string;
}

// 答题卡模板相关类型
export interface AnswerSheetTemplate {
  id: number;
  name: string;
  description?: string;
  config: Record<string, string | number | boolean | Record<string, string | number | boolean>>;
  is_active: boolean;
  created_by: number;
  created_at: string;
  updated_at?: string;
}

// 答题卡相关类型
export interface AnswerSheet {
  id: number;
  template_id?: number;
  name: string;
  description?: string;
  total_score: number;
  is_published: boolean;
  created_by: number;
  created_at: string;
  updated_at?: string;
}

// 答题卡题目项相关类型
export interface AnswerSheetItem {
  id: number;
  answer_sheet_id: number;
  question_id: number;
  question_order: number;
  score: number;
  created_at: string;
}

// 用户答题相关类型
export interface UserAnswer {
  id: number;
  user_id: number;
  answer_sheet_id: number;
  answer_sheet_item_id: number;
  answer: string | number | Array<string | number>;
  is_encrypted: boolean;
  created_at: string;
  updated_at?: string;
}

// 成绩状态枚举
export type ScoreStatus = 'pending' | 'completed' | 'partial';

// 成绩相关类型
export interface Score {
  id: number;
  user_id: number;
  answer_sheet_id: number;
  total_score: number;
  status: ScoreStatus;
  scored_by?: number;
  scored_at?: string;
  created_at: string;
  updated_at?: string;
}

// 成绩详情相关类型
export interface ScoreDetail {
  id: number;
  score_id: number;
  user_answer_id: number;
  score: number;
  comments?: string;
  scoring_criteria?: string;
  created_at: string;
  updated_at?: string;
}

// 登录请求类型
export interface LoginRequest {
  username: string;
  password: string;
}

// 登录响应类型
export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

// API响应通用类型
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 分页请求类型
export interface PaginationParams {
  skip?: number;
  limit?: number;
}

// 分页响应类型
export interface PaginationResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}