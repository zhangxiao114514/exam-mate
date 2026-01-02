import { create } from 'zustand';

// 简化的User类型定义
interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  status: 'active' | 'inactive' | 'suspended';
  roles: string[];
  created_at: string;
  updated_at?: string;
}

interface AppState {
  // 用户认证状态
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  
  // UI状态
  isSidebarCollapsed: boolean;
  loading: boolean;
  error: string | null;
  
  // 认证操作
  login: (user: User, token: string, refreshToken?: string) => void;
  logout: () => void;
  updateUser: (user: User) => void;
  setToken: (token: string, refreshToken?: string) => void;
  
  // UI操作
  toggleSidebar: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // 初始状态
  isAuthenticated: !!localStorage.getItem('token'),
  user: null,
  token: localStorage.getItem('token'),
  refreshToken: localStorage.getItem('refreshToken'),
  isSidebarCollapsed: false,
  loading: false,
  error: null,
  
  // 认证操作
  login: (user, token, refreshToken) => {
    localStorage.setItem('token', token);
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    set({ isAuthenticated: true, user, token, refreshToken });
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    set({ isAuthenticated: false, user: null, token: null, refreshToken: null });
  },
  
  updateUser: (user) => {
    set({ user });
  },
  
  setToken: (token, refreshToken) => {
    localStorage.setItem('token', token);
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    set({ token, refreshToken });
  },
  
  // UI操作
  toggleSidebar: () => {
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed }));
  },
  
  setLoading: (loading) => {
    set({ loading });
  },
  
  setError: (error) => {
    set({ error });
  }
}));

// 导出appStore以便在非组件中使用
export const appStore = useAppStore;