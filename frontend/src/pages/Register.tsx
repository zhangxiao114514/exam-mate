import React, { useState } from 'react';
import { Card, Form, Input, Button, Space, Typography, Alert, Divider } from 'antd';
import { LockOutlined, UserOutlined, MailOutlined, UserAddOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';

const { Title, Text } = Typography;

const Register: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // 主题变量，与Login保持一致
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

  // 处理注册
  const handleRegister = async (values: {
    username: string;
    password: string;
    confirmPassword: string;
    email: string;
    full_name: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      
      // 验证密码是否一致
      if (values.password !== values.confirmPassword) {
        setError('两次输入的密码不一致');
        setLoading(false);
        return;
      }
      
      // 模拟注册成功
      setTimeout(() => {
        setLoading(false);
        // 注册成功后跳转到登录页
        navigate('/login', {
          state: { message: '注册成功，请登录' }
        });
      }, 1500);
    } catch (err: unknown) {
      setError('注册失败，请检查输入信息');
      console.error('Register error:', err);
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
      className="register-container"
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
        className="register-card"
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
            用户注册
          </Text>
        </div>

        {error && (
          <Alert
            message="注册失败"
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
          name="register"
          initialValues={{ remember: true }}
          onFinish={handleRegister}
          layout="vertical"
          style={{ width: '100%' }}
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={[
              { required: true, message: '请输入用户名!' },
              { min: 4, max: 20, message: '用户名长度必须在4到20个字符之间!' },
              { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线!' }
            ]}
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
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱!' },
              { type: 'email', message: '请输入有效的邮箱地址!' }
            ]}
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <Input
              prefix={<MailOutlined style={{ color: 'var(--primary-color)' }} />}
              placeholder="请输入邮箱"
              size="large"
              style={{
                borderRadius: '8px',
                height: 48,
                fontSize: '15px'
              }}
            />
          </Form.Item>

          <Form.Item
            name="full_name"
            label="姓名"
            rules={[
              { required: true, message: '请输入姓名!' },
              { min: 2, max: 50, message: '姓名长度必须在2到50个字符之间!' }
            ]}
            style={{ marginBottom: 'var(--spacing-md)' }}
          >
            <Input
              prefix={<UserAddOutlined style={{ color: 'var(--primary-color)' }} />}
              placeholder="请输入姓名"
              size="large"
              style={{
                borderRadius: '8px',
                height: 48,
                fontSize: '15px'
              }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="密码"
            rules={[
              { required: true, message: '请输入密码!' },
              { min: 6, message: '密码长度不能少于6个字符!' },
              { pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,}$/, 
                message: '密码必须包含大小写字母和数字!' }
            ]}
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

          <Form.Item
            name="confirmPassword"
            label="确认密码"
            rules={[
              { required: true, message: '请确认密码!' },
              { min: 6, message: '密码长度不能少于6个字符!' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致!'));
                },
              }),
            ]}
            style={{ marginBottom: 'var(--spacing-lg)' }}
          >
            <Input
              prefix={<LockOutlined style={{ color: 'var(--primary-color)' }} />}
              type="password"
              placeholder="请确认密码"
              size="large"
              style={{
                borderRadius: '8px',
                height: 48,
                fontSize: '15px'
              }}
            />
          </Form.Item>

          <Form.Item>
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
              注册
            </Button>
          </Form.Item>

          <Divider style={{ margin: 'var(--spacing-lg) 0' }} />

          <Space direction="vertical" style={{ width: '100%' }}>
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">已有账号？</Text>
              <Link to="/login" style={{ 
                marginLeft: 8, 
                color: 'var(--primary-color)',
                fontWeight: 500
              }}>
                立即登录
              </Link>
            </div>
          </Space>
        </Form>
      </Card>
    </div>
  );
};

export default Register;