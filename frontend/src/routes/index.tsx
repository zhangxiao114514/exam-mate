import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Loading, PrivateRoute } from '../components/RouteComponents';

// 懒加载组件
const AdminLayout = lazy(() => import('../components/AdminLayout'));
const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const UserManagement = lazy(() => import('../pages/UserManagement'));
const RoleManagement = lazy(() => import('../pages/RoleManagement'));
const PermissionManagement = lazy(() => import('../pages/PermissionManagement'));
const DataMonitoring = lazy(() => import('../pages/DataMonitoring'));
const SystemSettings = lazy(() => import('../pages/SystemSettings'));
const QuestionBankManagement = lazy(() => import('../pages/QuestionBankManagement'));
const AnswerSheets = lazy(() => import('../pages/AnswerSheets'));
const Scoring = lazy(() => import('../pages/Scoring'));
const ClassManagement = lazy(() => import('../pages/ClassManagement'));
const ExamManagement = lazy(() => import('../pages/ExamManagement'));

// 创建路由
const router = createBrowserRouter([
  // 登录页
  {
    path: '/login',
    element: (
      <Suspense fallback={<Loading />}>
        <Login />
      </Suspense>
    )
  },
  
  // 注册页
  {
    path: '/register',
    element: (
      <Suspense fallback={<Loading />}>
        <Register />
      </Suspense>
    )
  },
  
  // 管理后台主路由
  {
    path: '/',
    element: (
      <PrivateRoute>
        <Suspense fallback={<Loading />}>
          <AdminLayout />
        </Suspense>
      </PrivateRoute>
    ),
    children: [
      // 仪表盘
      {
        index: true,
        element: (
          <Suspense fallback={<Loading />}>
            <Dashboard />
          </Suspense>
        )
      },
      
      // 用户管理 - 需要admin角色或user:write权限
      {
        path: '/users',
        element: (
          <PrivateRoute requiredRoles={['admin']} requiredPermissions={['user:write']}>
            <Suspense fallback={<Loading />}>
              <UserManagement />
            </Suspense>
          </PrivateRoute>
        )
      },
      
      // 角色管理 - 需要admin角色或role:write权限
      {
        path: '/roles',
        element: (
          <PrivateRoute requiredRoles={['admin']} requiredPermissions={['role:write']}>
            <Suspense fallback={<Loading />}>
              <RoleManagement />
            </Suspense>
          </PrivateRoute>
        )
      },
      
      // 权限管理 - 需要admin角色或permission:write权限
      {
        path: '/permissions',
        element: (
          <PrivateRoute requiredRoles={['admin']} requiredPermissions={['permission:write']}>
            <Suspense fallback={<Loading />}>
              <PermissionManagement />
            </Suspense>
          </PrivateRoute>
        )
      },
      
      // 数据监控 - 需要admin或teacher角色
      {
        path: '/monitoring',
        element: (
          <PrivateRoute requiredRoles={['admin', 'teacher']}>
            <Suspense fallback={<Loading />}>
              <DataMonitoring />
            </Suspense>
          </PrivateRoute>
        )
      },
      
      // 系统设置 - 需要admin角色
      {
        path: '/settings',
        element: (
          <PrivateRoute requiredRoles={['admin']}>
            <Suspense fallback={<Loading />}>
              <SystemSettings />
            </Suspense>
          </PrivateRoute>
        )
      },
      
      // 题库管理 - 需要admin或teacher角色
      {
        path: '/question-bank',
        element: (
          <PrivateRoute requiredRoles={['admin', 'teacher']}>
            <Suspense fallback={<Loading />}>
              <QuestionBankManagement />
            </Suspense>
          </PrivateRoute>
        )
      },
      
      // 答题卡管理 - 需要admin或teacher角色
      {
        path: '/answer-sheets',
        element: (
          <PrivateRoute requiredRoles={['admin', 'teacher']}>
            <Suspense fallback={<Loading />}>
              <AnswerSheets />
            </Suspense>
          </PrivateRoute>
        )
      },
      
      // 评分管理 - 需要admin或teacher角色
      {
        path: '/scoring',
        element: (
          <PrivateRoute requiredRoles={['admin', 'teacher']}>
            <Suspense fallback={<Loading />}>
              <Scoring />
            </Suspense>
          </PrivateRoute>
        )
      },
      
      // 班级管理 - 需要admin或teacher角色
      {
        path: '/class-management',
        element: (
          <PrivateRoute requiredRoles={['admin', 'teacher']}>
            <Suspense fallback={<Loading />}>
              <ClassManagement />
            </Suspense>
          </PrivateRoute>
        )
      },
      
      // 考试管理 - 需要admin或teacher角色
      {
        path: '/exam-management',
        element: (
          <PrivateRoute requiredRoles={['admin', 'teacher']}>
            <Suspense fallback={<Loading />}>
              <ExamManagement />
            </Suspense>
          </PrivateRoute>
        )
      }
    ]
  },
  
  // 404页面
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
]);

export default router;