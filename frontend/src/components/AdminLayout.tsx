import React, { useEffect } from 'react';
import { Layout, Menu, Button, Space, Avatar, Typography, Spin, message } from 'antd';
import {
  MenuOutlined,
  UserOutlined,
  DashboardOutlined,
  TeamOutlined,
  LockOutlined,
  BarChartOutlined,
  SettingOutlined,
  LogoutOutlined,
  BookOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ScheduleOutlined
} from '@ant-design/icons';
import { Link, Outlet } from 'react-router-dom';
import { useAppStore } from '../store/appStore';
import { authApi } from '../services/api';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

// 使用CSS变量定义主题，便于全局一致性和动态切换
const AdminLayout: React.FC = () => {
  // 主题变量定义移至CSS变量，通过style属性注入
  const themeVars = {
    '--primary-color': '#1890ff',
    '--success-color': '#52c41a',
    '--warning-color': '#faad14',
    '--danger-color': '#f5222d',
    '--info-color': '#13c2c2',
    '--secondary-color': '#666',
    '--background-color': '#f0f2f5',
    '--card-background-color': '#fff',
    '--text-color': '#333',
    '--border-color': '#e8e8e8',
    '--shadow': '0 2px 8px rgba(0, 0, 0, 0.1)',
    '--border-radius': '8px',
    '--spacing-xs': '4px',
    '--spacing-sm': '8px',
    '--spacing-md': '16px',
    '--spacing-lg': '24px',
    '--spacing-xl': '32px'
  };

  // 从CSS变量获取间距值的辅助函数
  const getSpacing = (size: 'xs' | 'sm' | 'md' | 'lg' | 'xl') => {
    return themeVars[`--spacing-${size}` as keyof typeof themeVars];
  };

  const {
    isSidebarCollapsed,
    toggleSidebar,
    logout,
    user,
    loading,
    error,
    setError
  } = useAppStore();

  // 处理退出登录
  const handleLogout = async () => {
    try {
      await authApi.logout();
      logout();
    } catch (error) {
      console.error('Logout failed:', error);
      logout(); // 即使API调用失败，也清除本地状态
    }
  };

  // 监听全局错误状态，显示错误消息
  useEffect(() => {
    if (error) {
      message.error(error);
      // 3秒后自动清除错误状态
      const timer = setTimeout(() => {
        setError(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error, setError]);

  // 根据用户角色生成菜单
  const generateMenuItems = () => {
    // 获取用户角色，默认学生角色
    const roles = user?.roles || ['student'];
    const isAdmin = roles.includes('admin');
    const isTeacher = roles.includes('teacher');

    // 基础菜单（所有角色可见）
    const menuItems = [
      {
        key: 'dashboard',
        icon: <DashboardOutlined />,
        label: <Link to="/">仪表盘</Link>
      },
      {
        key: 'question-bank',
        icon: <BookOutlined />,
        label: <Link to="/question-bank">题库管理</Link>
      },
      {
        key: 'answer-sheets',
        icon: <FileTextOutlined />,
        label: <Link to="/answer-sheets">答题卡管理</Link>
      },
      {
        key: 'scoring',
        icon: <CheckCircleOutlined />,
        label: <Link to="/scoring">评分管理</Link>
      }
    ];

    // 教师可见菜单
    if (isTeacher || isAdmin) {
      menuItems.push(
        {
          key: 'class-management',
          icon: <TeamOutlined />,
          label: <Link to="/class-management">班级管理</Link>
        },
        {
          key: 'exam-management',
          icon: <ScheduleOutlined />,
          label: <Link to="/exam-management">考试管理</Link>
        }
      );
    }

    // 管理员可见菜单
    if (isAdmin) {
      menuItems.push(
        {
          key: 'users',
          icon: <UserOutlined />,
          label: <Link to="/users">用户管理</Link>
        },
        {
          key: 'roles',
          icon: <LockOutlined />,
          label: <Link to="/roles">角色管理</Link>
        },
        {
          key: 'permissions',
          icon: <LockOutlined />,
          label: <Link to="/permissions">权限管理</Link>
        },
        {
          key: 'monitoring',
          icon: <BarChartOutlined />,
          label: <Link to="/monitoring">数据监控</Link>
        },
        {
          key: 'settings',
          icon: <SettingOutlined />,
          label: <Link to="/settings">系统设置</Link>
        }
      );
    }

    return menuItems;
  };

  return (
    <Layout style={{ 
      minHeight: '100vh',
      fontSize: '14px',
      lineHeight: '1.5',
      ...themeVars // 注入CSS变量
    }} className="admin-layout">
      {/* 侧边栏 */}
      <Sider
        collapsible
        collapsed={isSidebarCollapsed}
        onCollapse={toggleSidebar}
        width={256}
        collapsedWidth={80}
        breakpoint="lg"
        style={{
          background: 'var(--card-background-color)',
          boxShadow: '2px 0 8px rgba(0, 0, 0, 0.05)',
          borderRight: '1px solid var(--border-color)',
          transition: 'all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)'
        }}
        className="admin-sider"
      >
        {/* Logo */}
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: isSidebarCollapsed ? '16px' : '20px',
          fontWeight: 'bold',
          color: 'var(--primary-color)',
          padding: `0 ${getSpacing('md')}`,
          borderBottom: '1px solid var(--border-color)',
          transition: 'all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)'
        }}>
          {isSidebarCollapsed ? '答题卡' : '答题卡系统'}
        </div>
        
        {/* 菜单 */}
        <Menu
          mode="inline"
          selectedKeys={[]}
          style={{
            height: 'calc(100% - 64px)',
            borderRight: 0,
            background: 'transparent',
            fontSize: '14px',
            paddingTop: getSpacing('sm')
          }}
          items={generateMenuItems()}
          theme="light"
          triggerSubMenuAction="click"
          className="admin-menu"
        />
      </Sider>
      
      {/* 主内容区域 */}
      <Layout style={{ flex: 1, background: 'transparent' }}>
        {/* 顶部导航栏 */}
        <Header style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: `0 ${getSpacing('lg')}`,
          background: 'var(--card-background-color)',
          boxShadow: 'var(--shadow)',
          borderBottom: '1px solid var(--border-color)',
          height: 64,
          minHeight: 64,
          position: 'sticky',
          top: 0,
          zIndex: 100,
          transition: 'all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)'
        }} className="admin-header">
          {/* 移动端菜单按钮 */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={toggleSidebar}
              style={{ 
                marginRight: getSpacing('md'),
                fontSize: '18px',
                color: 'var(--text-color)',
                transition: 'all 0.3s ease'
              }}
              size="large"
            />
            <h1 style={{ 
              margin: 0, 
              fontSize: '18px', 
              color: 'var(--text-color)',
              fontWeight: 600
            }}>管理后台</h1>
          </div>
          
          {/* 用户信息和退出按钮 */}
          <Space size="middle" style={{ display: 'flex', alignItems: 'center' }}>
            {user && (
              <Space size="middle" style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar 
                  icon={<UserOutlined />} 
                  style={{ 
                    backgroundColor: 'var(--primary-color)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    width: 32,
                    height: 32,
                    fontSize: 16
                  }} 
                />
                <div style={{ textAlign: 'right' }}>
                  <Text strong style={{ color: 'var(--text-color)' }}>
                    {user.full_name || user.username}
                  </Text>
                  <div style={{ fontSize: '12px', color: 'var(--secondary-color)' }}>
                    {user.roles?.map(role => (
                      <Text key={role} type="secondary" style={{ marginLeft: getSpacing('xs') }}>
                        {role === 'admin' ? '管理员' : role === 'teacher' ? '教师' : '学生'}
                      </Text>
                    ))}
                  </div>
                </div>
              </Space>
            )}
            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              danger
              size="large"
              style={{ fontSize: '14px' }}
            >
              退出登录
            </Button>
          </Space>
        </Header>
        
        {/* 内容区域 */}
        <Content style={{
          margin: `${getSpacing('lg')} ${getSpacing('md')}`,
          padding: getSpacing('lg'),
          background: 'var(--card-background-color)',
          borderRadius: 'var(--border-radius)',
          boxShadow: 'var(--shadow)',
          position: 'relative',
          minHeight: 280,
          transition: 'all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)'
        }} className="admin-content">
          <Outlet />
          
          {/* 全局加载状态 */}
          {loading && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(255, 255, 255, 0.7)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 'var(--border-radius)',
              zIndex: 100,
              backdropFilter: 'blur(2px)',
              transition: 'all 0.3s ease'
            }} className="admin-loading-overlay">
              <Spin size="large" tip="加载中..." />
            </div>
          )}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;