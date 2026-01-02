// API服务文件 - 优化版

import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosError, type AxiosResponse } from 'axios';
import { appStore } from '../store/appStore';

// 简单的内存缓存实现
const apiCache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存

// 从types中导入已定义的类型
import { 
  type ApiResponse,
  type LoginResponse,
  type User,
  type QuestionBank,
  type Question,
  type AnswerSheet,
  type Score,
  type Role,
  type Permission
} from '../types';
import { 
  type SubmitAnswerRequest,
  type SubmitAnswerResponse,
  type ManualScoreRequest,
  type StatisticsResponse
} from '../types/api';

// 配置API基础URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// 创建axios实例
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 获取token
    const token = appStore.getState().token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // 设置全局加载状态
    if (!config.headers?.['Skip-Loading']) {
      appStore.getState().setLoading(true);
    }
    
    return config;
  },
  (error: AxiosError) => {
    // 清除加载状态
    appStore.getState().setLoading(false);
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  <T>(response: AxiosResponse<ApiResponse<T>>) => {
    // 清除加载状态
    appStore.getState().setLoading(false);
    // 清除错误状态
    appStore.getState().setError(null);
    return response;
  },
  async <T>(error: AxiosError<ApiResponse<T>>) => {
    // 清除加载状态
    appStore.getState().setLoading(false);
    
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    // 统一处理错误
    const errorMessage = error.response?.data?.message || error.message || '网络请求失败';
    console.error('API Error:', errorMessage);
    
    // 设置全局错误状态
    appStore.getState().setError(errorMessage);
    
    // 处理401错误 - 令牌过期
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // 尝试刷新令牌
        const refreshToken = appStore.getState().refreshToken;
        if (refreshToken) {
          const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/refresh');
          const { access_token } = response.data.data;
          appStore.getState().setToken(access_token, refreshToken);
          
          // 更新请求头并重试
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${access_token}`;
          }
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // 刷新令牌失败，跳转到登录页
        appStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// 缓存辅助函数
const generateCacheKey = (url: string, params?: Record<string, string | number>): string => {
  const paramsString = params ? JSON.stringify(params) : '';
  return `${url}${paramsString}`;
};

const getCache = <T>(key: string): T | null => {
  const cachedItem = apiCache.get(key);
  if (!cachedItem) return null;
  
  const isExpired = Date.now() - cachedItem.timestamp > CACHE_DURATION;
  if (isExpired) {
    apiCache.delete(key);
    return null;
  }
  
  return cachedItem.data as T;
};

const setCache = <T>(key: string, data: T): void => {
  apiCache.set(key, {
    data,
    timestamp: Date.now()
  });
};

const clearCache = (url?: string): void => {
  if (url) {
    // 清除与特定URL相关的所有缓存
    for (const key of apiCache.keys()) {
      if (key.startsWith(url)) {
        apiCache.delete(key);
      }
    }
  } else {
    // 清除所有缓存
    apiCache.clear();
  }
};

// 封装带有缓存的GET请求
const getWithCache = async <T>(url: string, params?: Record<string, string | number>): Promise<T> => {
  const cacheKey = generateCacheKey(url, params);
  const cachedData = getCache<T>(cacheKey);
  
  if (cachedData) {
    return cachedData;
  }
  
  const response = await apiClient.get<ApiResponse<T>>(url, { params });
  setCache(cacheKey, response.data.data);
  return response.data.data;
};

// 认证相关API - 优化版
export const authApi = {
  login: async (data: { username: string; password: string }): Promise<LoginResponse> => {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', data);
    clearCache(); // 登录成功后清除所有缓存
    return response.data.data;
  },
  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
    clearCache(); // 登出后清除所有缓存
  },
  refreshToken: async (): Promise<LoginResponse> => {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/refresh');
    return response.data.data;
  },
  getCurrentUser: async (): Promise<User> => {
    return getWithCache<User>('/auth/me');
  }
};

// 用户管理API - 优化版
export const userApi = {
  getUsers: async (params?: Record<string, string | number>): Promise<User[]> => {
    return getWithCache<User[]>('/users', params);
  },
  getUser: async (id: number): Promise<User> => {
    return getWithCache<User>(`/users/${id}`);
  },
  createUser: async (data: Partial<User>): Promise<User> => {
    const response = await apiClient.post<ApiResponse<User>>('/users', data);
    clearCache('/users'); // 清除用户列表缓存
    return response.data.data;
  },
  updateUser: async (id: number, data: Partial<User>): Promise<User> => {
    const response = await apiClient.put<ApiResponse<User>>(`/users/${id}`, data);
    clearCache('/users'); // 清除用户列表缓存
    clearCache(`/users/${id}`); // 清除单个用户缓存
    return response.data.data;
  },
  deleteUser: async (id: number): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
    clearCache('/users'); // 清除用户列表缓存
    clearCache(`/users/${id}`); // 清除单个用户缓存
  }
};

// 题库管理API - 优化版
export const questionBankApi = {
  getQuestionBanks: async (params?: Record<string, string | number>): Promise<QuestionBank[]> => {
    return getWithCache<QuestionBank[]>('/questions/banks', params);
  },
  getQuestionBank: async (id: number): Promise<QuestionBank> => {
    return getWithCache<QuestionBank>(`/questions/banks/${id}`);
  },
  createQuestionBank: async (data: Partial<QuestionBank>): Promise<QuestionBank> => {
    const response = await apiClient.post<ApiResponse<QuestionBank>>('/questions/banks', data);
    clearCache('/questions/banks'); // 清除题库列表缓存
    return response.data.data;
  },
  updateQuestionBank: async (id: number, data: Partial<QuestionBank>): Promise<QuestionBank> => {
    const response = await apiClient.put<ApiResponse<QuestionBank>>(`/questions/banks/${id}`, data);
    clearCache('/questions/banks'); // 清除题库列表缓存
    clearCache(`/questions/banks/${id}`); // 清除单个题库缓存
    return response.data.data;
  },
  deleteQuestionBank: async (id: number): Promise<void> => {
    await apiClient.delete(`/questions/banks/${id}`);
    clearCache('/questions/banks'); // 清除题库列表缓存
    clearCache(`/questions/banks/${id}`); // 清除单个题库缓存
  }
};

// 题目管理API - 优化版
export const questionApi = {
  getQuestions: async (params?: Record<string, string | number>): Promise<Question[]> => {
    return getWithCache<Question[]>('/questions', params);
  },
  getQuestion: async (id: number): Promise<Question> => {
    return getWithCache<Question>(`/questions/${id}`);
  },
  createQuestion: async (data: Partial<Question>): Promise<Question> => {
    const response = await apiClient.post<ApiResponse<Question>>('/questions', data);
    clearCache('/questions'); // 清除题目列表缓存
    return response.data.data;
  },
  updateQuestion: async (id: number, data: Partial<Question>): Promise<Question> => {
    const response = await apiClient.put<ApiResponse<Question>>(`/questions/${id}`, data);
    clearCache('/questions'); // 清除题目列表缓存
    clearCache(`/questions/${id}`); // 清除单个题目缓存
    return response.data.data;
  },
  deleteQuestion: async (id: number): Promise<void> => {
    await apiClient.delete(`/questions/${id}`);
    clearCache('/questions'); // 清除题目列表缓存
    clearCache(`/questions/${id}`); // 清除单个题目缓存
  }
};

// 答题卡管理API - 优化版
export const answerSheetApi = {
  getAnswerSheets: async (params?: Record<string, string | number>): Promise<AnswerSheet[]> => {
    return getWithCache<AnswerSheet[]>('/answer-sheets', params);
  },
  getAnswerSheet: async (id: number): Promise<AnswerSheet> => {
    return getWithCache<AnswerSheet>(`/answer-sheets/${id}`);
  },
  createAnswerSheet: async (data: Partial<AnswerSheet>): Promise<AnswerSheet> => {
    const response = await apiClient.post<ApiResponse<AnswerSheet>>('/answer-sheets', data);
    clearCache('/answer-sheets'); // 清除答题卡列表缓存
    return response.data.data;
  },
  updateAnswerSheet: async (id: number, data: Partial<AnswerSheet>): Promise<AnswerSheet> => {
    const response = await apiClient.put<ApiResponse<AnswerSheet>>(`/answer-sheets/${id}`, data);
    clearCache('/answer-sheets'); // 清除答题卡列表缓存
    clearCache(`/answer-sheets/${id}`); // 清除单个答题卡缓存
    return response.data.data;
  },
  deleteAnswerSheet: async (id: number): Promise<void> => {
    await apiClient.delete(`/answer-sheets/${id}`);
    clearCache('/answer-sheets'); // 清除答题卡列表缓存
    clearCache(`/answer-sheets/${id}`); // 清除单个答题卡缓存
  },
  exportAnswerSheet: async (id: number): Promise<Blob> => {
    const response = await apiClient.get(`/answer-sheets/${id}/export`, {
      responseType: 'blob',
      headers: {
        Accept: 'application/pdf',
      },
    });
    return response as unknown as Blob;
  },
  submitAnswer: async (id: number, data: SubmitAnswerRequest): Promise<SubmitAnswerResponse> => {
    const response = await apiClient.post<ApiResponse<SubmitAnswerResponse>>(`/answer-sheets/${id}/submit`, data);
    clearCache(`/answer-sheets/${id}`); // 清除单个答题卡缓存
    return response.data.data;
  }
};

// 评分管理API - 优化版
export const scoringApi = {
  getScores: async (params?: Record<string, string | number>): Promise<Score[]> => {
    return getWithCache<Score[]>('/scoring', params);
  },
  getScore: async (id: number): Promise<Score> => {
    return getWithCache<Score>(`/scoring/${id}`);
  },
  autoScore: async (answerSheetId: number): Promise<Score> => {
    const response = await apiClient.post<ApiResponse<Score>>(`/scoring/auto/${answerSheetId}`);
    clearCache('/scoring'); // 清除评分列表缓存
    clearCache(`/scoring/${response.data.data.id}`); // 清除单个评分缓存
    clearCache(`/answer-sheets/${answerSheetId}`); // 清除相关答题卡缓存
    return response.data.data;
  },
  manualScore: async (data: ManualScoreRequest): Promise<Score> => {
    const response = await apiClient.post<ApiResponse<Score>>('/scoring/manual', data);
    clearCache('/scoring'); // 清除评分列表缓存
    clearCache(`/scoring/${response.data.data.id}`); // 清除单个评分缓存
    // 无法从ManualScoreRequest直接获取answer_sheet_id，所以不清除答题卡缓存
    return response.data.data;
  },
  getStatistics: async (params?: Record<string, string | number>): Promise<StatisticsResponse> => {
    return getWithCache<StatisticsResponse>('/scoring/statistics', params);
  }
};

// RBAC相关API - 优化版
export const rbacApi = {
  getRoles: async (): Promise<Role[]> => {
    return getWithCache<Role[]>('/rbac/roles');
  },
  getPermissions: async (): Promise<Permission[]> => {
    return getWithCache<Permission[]>('/rbac/permissions');
  }
};

// 考试管理API
// 定义考试相关类型
interface Exam {
  id: number;
  title: string;
  description: string;
  subject: string;
  total_score: number;
  duration: number;
  status: 'draft' | 'published' | 'ongoing' | 'ended' | 'archived';
  is_public: boolean;
  created_by: number;
  created_at: string;
  updated_at?: string;
}

interface ExamSession {
  id: number;
  exam_id: number;
  session_name: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

interface ExamQuestion {
  id: number;
  exam_id: number;
  question_id: number;
  question_order: number;
  assigned_score: number;
}

interface ExamParticipant {
  id: number;
  exam_id: number;
  session_id: number;
  user_id: number;
  status: 'not_started' | 'in_progress' | 'submitted' | 'absent' | 'late' | 'cheated';
  start_time?: string;
  end_time?: string;
  created_at: string;
  updated_at?: string;
}

interface ExamResult {
  id: number;
  participant_id: number;
  total_score: number;
  correct_count: number;
  wrong_count: number;
  unanswered_count: number;
  is_passed: boolean;
  score_status: 'pending' | 'completed' | 'partial';
  scored_by?: number;
  scored_at?: string;
  created_at: string;
  updated_at?: string;
}

// 考试管理API
export const examApi = {
  // 考试管理
  getExams: async (params?: Record<string, string | number>): Promise<Exam[]> => {
    return getWithCache<Exam[]>('/exams', params);
  },
  getExam: async (id: number): Promise<Exam> => {
    return getWithCache<Exam>(`/exams/${id}`);
  },
  createExam: async (data: Omit<Exam, 'id' | 'created_by' | 'created_at' | 'updated_at'>): Promise<Exam> => {
    const response = await apiClient.post<ApiResponse<Exam>>('/exams', data);
    clearCache('/exams'); // 清除考试列表缓存
    return response.data.data;
  },
  updateExam: async (id: number, data: Partial<Omit<Exam, 'id' | 'created_by' | 'created_at'>>): Promise<Exam> => {
    const response = await apiClient.put<ApiResponse<Exam>>(`/exams/${id}`, data);
    clearCache('/exams'); // 清除考试列表缓存
    clearCache(`/exams/${id}`); // 清除单个考试缓存
    return response.data.data;
  },
  deleteExam: async (id: number): Promise<void> => {
    await apiClient.delete<ApiResponse<Exam>>(`/exams/${id}`);
    clearCache('/exams'); // 清除考试列表缓存
    clearCache(`/exams/${id}`); // 清除单个考试缓存
  },
  
  // 考试场次管理
  getExamSessions: async (examId: number): Promise<ExamSession[]> => {
    return getWithCache<ExamSession[]>(`/exams/${examId}/sessions`);
  },
  getExamSession: async (sessionId: number): Promise<ExamSession> => {
    return getWithCache<ExamSession>(`/exams/sessions/${sessionId}`);
  },
  createExamSession: async (examId: number, data: Omit<ExamSession, 'id' | 'exam_id' | 'created_at' | 'updated_at'>): Promise<ExamSession> => {
    const response = await apiClient.post<ApiResponse<ExamSession>>(`/exams/${examId}/sessions`, data);
    clearCache(`/exams/${examId}/sessions`); // 清除考试场次列表缓存
    return response.data.data;
  },
  updateExamSession: async (sessionId: number, data: Partial<Omit<ExamSession, 'id' | 'exam_id' | 'created_at'>>): Promise<ExamSession> => {
    const response = await apiClient.put<ApiResponse<ExamSession>>(`/exams/sessions/${sessionId}`, data);
    clearCache(`/exams/*/sessions`); // 清除所有考试场次列表缓存
    clearCache(`/exams/sessions/${sessionId}`); // 清除单个场次缓存
    return response.data.data;
  },
  deleteExamSession: async (sessionId: number): Promise<void> => {
    await apiClient.delete<ApiResponse<ExamSession>>(`/exams/sessions/${sessionId}`);
    clearCache(`/exams/*/sessions`); // 清除所有考试场次列表缓存
    clearCache(`/exams/sessions/${sessionId}`); // 清除单个场次缓存
  },
  
  // 考试题目管理
  getExamQuestions: async (examId: number): Promise<ExamQuestion[]> => {
    return getWithCache<ExamQuestion[]>(`/exams/${examId}/questions`);
  },
  addExamQuestion: async (examId: number, data: Omit<ExamQuestion, 'id' | 'exam_id'>): Promise<ExamQuestion> => {
    const response = await apiClient.post<ApiResponse<ExamQuestion>>(`/exams/${examId}/questions`, data);
    clearCache(`/exams/${examId}/questions`); // 清除考试题目列表缓存
    clearCache(`/exams/${examId}`); // 清除考试详情缓存
    return response.data.data;
  },
  deleteExamQuestion: async (examQuestionId: number): Promise<void> => {
    await apiClient.delete<ApiResponse<ExamQuestion>>(`/exams/questions/${examQuestionId}`);
    clearCache(`/exams/*/questions`); // 清除所有考试题目列表缓存
    clearCache(`/exams/*`); // 清除所有考试详情缓存
  },
  
  // 考试参与者管理
  getExamParticipants: async (examId: number, params?: Record<string, string | number>): Promise<ExamParticipant[]> => {
    return getWithCache<ExamParticipant[]>(`/exams/${examId}/participants`, params);
  },
  addExamParticipant: async (examId: number, data: Omit<ExamParticipant, 'id' | 'exam_id' | 'created_at' | 'updated_at'>): Promise<ExamParticipant> => {
    const response = await apiClient.post<ApiResponse<ExamParticipant>>(`/exams/${examId}/participants`, data);
    clearCache(`/exams/${examId}/participants`); // 清除考试参与者列表缓存
    return response.data.data;
  },
  updateExamParticipant: async (participantId: number, data: Partial<Omit<ExamParticipant, 'id' | 'exam_id' | 'session_id' | 'user_id' | 'created_at'>>): Promise<ExamParticipant> => {
    const response = await apiClient.put<ApiResponse<ExamParticipant>>(`/exams/participants/${participantId}`, data);
    clearCache(`/exams/*/participants`); // 清除所有考试参与者列表缓存
    return response.data.data;
  },
  deleteExamParticipant: async (participantId: number): Promise<void> => {
    await apiClient.delete<ApiResponse<ExamParticipant>>(`/exams/participants/${participantId}`);
    clearCache(`/exams/*/participants`); // 清除所有考试参与者列表缓存
  },
  
  // 考试结果管理
  getExamResults: async (examId: number, params?: Record<string, string | number>): Promise<ExamResult[]> => {
    return getWithCache<ExamResult[]>(`/exams/${examId}/results`, params);
  },
  getExamResult: async (resultId: number): Promise<ExamResult> => {
    return getWithCache<ExamResult>(`/exams/results/${resultId}`);
  },
  updateExamResult: async (resultId: number, data: Partial<Omit<ExamResult, 'id' | 'participant_id' | 'created_at'>>): Promise<ExamResult> => {
    const response = await apiClient.put<ApiResponse<ExamResult>>(`/exams/results/${resultId}`, data);
    clearCache(`/exams/*/results`); // 清除所有考试结果列表缓存
    clearCache(`/exams/results/${resultId}`); // 清除单个结果缓存
    return response.data.data;
  }
};

// 导出缓存控制函数
export const cacheControl = {
  clearCache,
  clearCacheByUrl: (url: string) => clearCache(url),
  clearAllCache: () => clearCache()
};

// 导出API客户端供其他使用
export default apiClient;