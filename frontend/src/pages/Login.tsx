import React, { useState } from 'react';
import { Card, Form, Input, Button, Space, Typography, Alert, Divider } from 'antd';
import { LockOutlined, UserOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAppStore } from '../store/appStore';

const { Title, Text } = Typography;

const Login: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const login = useAppStore((state) => state.login);

  // 主题变量
  const themeVars = {
    '--primary-color': '#1890ff',
    '--background-color': '#f0f2f5',
    '--card-background-color': '#fff',
    '--text-color': '#333',
    '--border-color': '#e8e8e8',
    '--shadow': '0 8px 24px rgba(0, 0, 0, 0.12)',
    '--border-radius': '12px',
    '--spacing-md': '16px',
    '--spacing-lg': '24px'
  };

  // 处理登录
  const handleLogin = async (values: { username: string; password: string }) => {
    try {
      setLoading(true);
      setError(null);
      
      // 模拟登录成功
      setTimeout(() => {
        // 模拟获取用户信息
        const mockUser = {
          id: 1,
          username: values.username,
          email: `${values.username}@example.com`,
          full_name: values.username,
          status: 'active' as const,
          roles: ['admin'],
          created_at: new Date().toISOString()
        };
        
        // 保存用户信息和令牌
        login(mockUser, 'mock-token-123456');
        
        // 跳转到仪表盘
        navigate('/');
        setLoading(false);
      }, 1000);
    } catch (err: unknown) {
      setError('登录失败，请检查用户名和密码');
      console.error('Login error:', err);
      setLoading(false);
    }
  };

  return (
    <div 
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '20px',
        ...themeVars
      }}
      className="login-container"
    >
      <Card
        style={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 'var(--border-radius)',
          boxShadow: 'var(--shadow)',
          padding: 'var(--spacing-lg)',
          transition: 'all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)'
        }}
        className="login-card"
      >
        {/* 品牌标识和标题 */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-lg)' }}>
          <div 
            style={{
              fontSize: '48px',
              marginBottom: 'var(--spacing-md)',
              color: 'var(--primary-color)',
              display: 'flex',
              justifyContent: 'center'
            }}
          >
            📝
          </div>
          <Title 
            level={2} 
            style={{ 
              margin: 0, 
              color: 'var(--text-color)',
              fontWeight: 600
            }}
          >
            答题卡系统
          </Title>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            管理后台登录
          </Text>
        </div>

        {error && (
          <Alert
            message="登录失败"
            description={error}
            type="error"
            showIcon
            style={{ marginBottom: 'var(--spacing-lg)' }}
            closable
            onClose={() => setError(null)}
          />
        )}

        <Form
          form={form}
          name="login"
          initialValues={{ remember: true }}
          onFinish={handleLogin}
          layout="vertical"
          style={{ width: '100%' }}
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名!' }]}
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <Input
              prefix={<UserOutlined style={{ color: 'var(--primary-color)' }} />}
              placeholder="请输入用户名"
              size="large"
              style={{
                borderRadius: '8px',
                height: 48,
                fontSize: '15px'
              }}
              autoFocus
            />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码!' }]}
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <Input
              prefix={<LockOutlined style={{ color: 'var(--primary-color)' }} />}
              type="password"
              placeholder="请输入密码"
              size="large"
              style={{
                borderRadius: '8px',
                height: 48,
                fontSize: '15px'
              }}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 'var(--spacing-lg)' }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
              block
              icon={<ArrowRightOutlined />}
              style={{
                height: 48,
                fontSize: '16px',
                fontWeight: 600,
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(24, 144, 255, 0.3)',
                transition: 'all 0.3s ease'
              }}
            >
              登录
            </Button>
          </Form.Item>

          <Divider style={{ margin: 'var(--spacing-lg) 0' }} />

          <Space direction="vertical" style={{ width: '100%' }}>
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">还没有账号？</Text>
              <Link to="/register" style={{ 
                marginLeft: 8, 
                color: 'var(--primary-color)',
                fontWeight: 500
              }}>
                立即注册
              </Link>
            </div>
            <div style={{ textAlign: 'center' }}>
              <Link to="#" style={{ 
                color: 'var(--primary-color)',
                fontWeight: 500
              }}>
                忘记密码？
              </Link>
            </div>
          </Space>
        </Form>
      </Card>
    </div>
  );
};

export default Login;