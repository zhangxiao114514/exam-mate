import React from 'react';
import { Spin, Alert, Result } from 'antd';
import { Navigate } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import usePermission from '../hooks/usePermission';

// 加载中组件
export const Loading = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
    <Spin size="large" />
  </div>
);

// 无权限提示组件
const AccessDenied: React.FC = () => {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '24px' }}>
      <Result
        status="403"
        title="403"
        subTitle="抱歉，您没有权限访问该页面"
        extra={
          <Alert
            message="权限提示"
            description="您需要联系管理员获取相应权限才能访问此页面。"
            type="error"
            showIcon
            style={{ maxWidth: 400 }}
          />
        }
      />
    </div>
  );
};

// 私有路由组件，支持权限验证
export const PrivateRoute: React.FC<{
  children: React.ReactNode;
  requiredPermissions?: string[];
  requiredRoles?: string[];
}> = ({ 
  children, 
  requiredPermissions = [],
  requiredRoles = [] 
}) => {
  const { isAuthenticated } = useAppStore();
  const { hasAllPermissions, hasAnyPermission } = usePermission();
  
  // 未登录，跳转到登录页
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // 检查角色要求
  if (requiredRoles.length > 0 && !hasAnyPermission(requiredRoles)) {
    return <AccessDenied />;
  }
  
  // 检查权限要求
  if (requiredPermissions.length > 0 && !hasAllPermissions(requiredPermissions)) {
    return <AccessDenied />;
  }
  
  return <>{children}</>;
};
