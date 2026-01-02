import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Select,
  Switch,
  InputNumber,
  Typography,
  Space,
  Row,
  Col,
  message
} from 'antd';
import {
  SaveOutlined,
  ReloadOutlined,
  SettingOutlined,
  SecurityScanOutlined,
  FileTextOutlined,
  DatabaseOutlined,
  MailOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// 模拟系统设置数据类型定义
interface SystemSettings {
  // 系统基本信息
  systemName: string;
  systemDescription: string;
  systemVersion: string;
  copyright: string;
  // 邮件配置
  emailHost: string;
  emailPort: number;
  emailUsername: string;
  emailPassword: string;
  emailFrom: string;
  emailSSL: boolean;
  // 安全设置
  loginAttempts: number;
  sessionTimeout: number;
  enableCaptcha: boolean;
  enable2FA: boolean;
  // 日志设置
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  logRetention: number;
  enableAccessLog: boolean;
  // 数据备份
  backupSchedule: 'daily' | 'weekly' | 'monthly';
  backupTime: string;
  backupRetention: number;
}

const SystemSettings: React.FC = () => {
  // 状态管理
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<SystemSettings>({
    // 默认模拟数据
    systemName: '在线考试系统',
    systemDescription: '一个功能强大的在线考试和评分系统',
    systemVersion: '1.0.0',
    copyright: '© 2026 在线考试系统. 保留所有权利.',
    emailHost: 'smtp.example.com',
    emailPort: 587,
    emailUsername: 'admin@example.com',
    emailPassword: 'password123',
    emailFrom: 'admin@example.com',
    emailSSL: false,
    loginAttempts: 5,
    sessionTimeout: 30,
    enableCaptcha: true,
    enable2FA: false,
    logLevel: 'info',
    logRetention: 30,
    enableAccessLog: true,
    backupSchedule: 'daily',
    backupTime: '02:00',
    backupRetention: 7
  });

  // 获取系统设置
  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      // 调用API获取系统设置
      // const data = await settingsApi.getSettings();
      // setSettings(data);
      // form.setFieldsValue(data);
      
      // 模拟API调用
      setTimeout(() => {
        form.setFieldsValue(settings);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Fetch settings error:', error);
      setLoading(false);
    }
  }, [settings, form]);

  // 初始化时获取设置
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // 保存系统设置
  const handleSaveSettings = async (values: SystemSettings) => {
    try {
      setLoading(true);
      // 调用API保存系统设置
      // await settingsApi.saveSettings(values);
      
      // 模拟API调用
      setTimeout(() => {
        setSettings(values);
        setLoading(false);
        message.success('系统设置保存成功');
      }, 1000);
    } catch (error) {
      console.error('Save settings error:', error);
      setLoading(false);
      // message.error('系统设置保存失败');
    }
  };

  // 重置设置
  const handleResetSettings = () => {
    form.setFieldsValue(settings);
  };

  return (
    <div style={{ width: '100%' }}>
      {/* 页面标题区域 */}
      <div 
        style={{
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-start', 
          marginBottom: 24,
          padding: '20px 0',
          borderBottom: '1px solid #e8e8e8'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
            <div 
              style={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                backgroundColor: 'rgba(24, 144, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 16,
                color: '#1890ff'
              }}
            >
              <SettingOutlined style={{ fontSize: 24 }} />
            </div>
            <Title 
              level={3} 
              style={{ 
                margin: 0, 
                fontSize: '22px',
                fontWeight: 600,
                color: '#333'
              }}
            >
              系统设置
            </Title>
          </div>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            管理系统配置，包括基本信息、邮件设置、安全设置、日志设置和数据备份
          </Text>
        </div>
        <Space size="middle">
          <Button 
            icon={<ReloadOutlined />} 
            onClick={handleResetSettings}
            loading={loading}
            size="large"
            style={{ 
              borderRadius: '8px',
              padding: '0 24px',
              height: 40
            }}
          >
            重置
          </Button>
          <Button 
            type="primary" 
            icon={<SaveOutlined />} 
            onClick={() => form.submit()}
            loading={loading}
            size="large"
            style={{ 
              borderRadius: '8px',
              padding: '0 24px',
              height: 40,
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)'
            }}
          >
            保存设置
          </Button>
        </Space>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSaveSettings}
        initialValues={settings}
      >
        {/* 系统基本信息 */}
        <Card 
          title={
            <Space>
              <SettingOutlined />
              <span style={{ fontWeight: 600 }}>系统基本信息</span>
            </Space>
          }
          bordered={false}
          style={{
            marginBottom: 24,
            borderRadius: '12px',
            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
            border: 'none'
          }}
        >
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="systemName"
                label="系统名称"
                rules={[{ required: true, message: '请输入系统名称!' }, { max: 50, message: '系统名称不能超过50个字符!' }]}
              >
                <Input 
                  placeholder="请输入系统名称" 
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="systemVersion"
                label="系统版本"
                rules={[{ required: true, message: '请输入系统版本!' }, { max: 20, message: '系统版本不能超过20个字符!' }]}
              >
                <Input 
                  placeholder="请输入系统版本" 
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="systemDescription"
            label="系统描述"
            rules={[{ max: 200, message: '系统描述不能超过200个字符!' }]}
          >
            <TextArea 
              placeholder="请输入系统描述" 
              rows={4}
              size="large"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>
          <Form.Item
            name="copyright"
            label="版权信息"
            rules={[{ max: 100, message: '版权信息不能超过100个字符!' }]}
          >
            <Input 
              placeholder="请输入版权信息" 
              size="large"
              style={{ borderRadius: '8px', height: 40 }}
            />
          </Form.Item>
        </Card>

        {/* 邮件配置 */}
        <Card 
          title={
            <Space>
              <MailOutlined />
              <span style={{ fontWeight: 600 }}>邮件服务器配置</span>
            </Space>
          }
          bordered={false}
          style={{
            marginBottom: 24,
            borderRadius: '12px',
            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
            border: 'none'
          }}
        >
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="emailHost"
                label="SMTP服务器"
                rules={[{ required: true, message: '请输入SMTP服务器地址!' }]}
              >
                <Input 
                  placeholder="请输入SMTP服务器地址" 
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="emailPort"
                label="SMTP端口"
                rules={[{ required: true, message: '请输入SMTP端口!' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  placeholder="请输入SMTP端口" 
                  size="large"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="emailUsername"
                label="用户名"
                rules={[{ required: true, message: '请输入邮件用户名!' }]}
              >
                <Input 
                  placeholder="请输入邮件用户名" 
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="emailPassword"
                label="密码"
                rules={[{ required: true, message: '请输入邮件密码!' }]}
              >
                <Input.Password 
                  placeholder="请输入邮件密码" 
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="emailFrom"
                label="发件人地址"
                rules={[{ required: true, message: '请输入发件人地址!' }, { type: 'email', message: '请输入有效的邮箱地址!' }]}
              >
                <Input 
                  placeholder="请输入发件人地址" 
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="emailSSL"
                label="启用SSL"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* 安全设置 */}
        <Card 
          title={
            <Space>
              <SecurityScanOutlined />
              <span style={{ fontWeight: 600 }}>安全设置</span>
            </Space>
          }
          bordered={false}
          style={{
            marginBottom: 24,
            borderRadius: '12px',
            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
            border: 'none'
          }}
        >
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="loginAttempts"
                label="登录失败尝试次数"
                rules={[{ required: true, message: '请输入登录失败尝试次数!' }, { min: 1, max: 20, message: '登录失败尝试次数必须在1-20之间!' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  placeholder="请输入登录失败尝试次数" 
                  min={1} 
                  max={20} 
                  size="large"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="sessionTimeout"
                label="会话超时时间（分钟）"
                rules={[{ required: true, message: '请输入会话超时时间!' }, { min: 5, max: 120, message: '会话超时时间必须在5-120分钟之间!' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  placeholder="请输入会话超时时间" 
                  min={5} 
                  max={120} 
                  size="large"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="enableCaptcha"
                label="启用验证码"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="enable2FA"
                label="启用双因素认证"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* 日志设置 */}
        <Card 
          title={
            <Space>
              <FileTextOutlined />
              <span style={{ fontWeight: 600 }}>日志设置</span>
            </Space>
          }
          bordered={false}
          style={{
            marginBottom: 24,
            borderRadius: '12px',
            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
            border: 'none'
          }}
        >
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="logLevel"
                label="日志级别"
                rules={[{ required: true, message: '请选择日志级别!' }]}
              >
                <Select 
                  placeholder="请选择日志级别"
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                >
                  <Option value="debug">调试 (Debug)</Option>
                  <Option value="info">信息 (Info)</Option>
                  <Option value="warn">警告 (Warn)</Option>
                  <Option value="error">错误 (Error)</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="logRetention"
                label="日志保留天数"
                rules={[{ required: true, message: '请输入日志保留天数!' }, { min: 1, max: 365, message: '日志保留天数必须在1-365天之间!' }]}
              >
                <InputNumber 
                  style={{ width: '100%' }} 
                  placeholder="请输入日志保留天数" 
                  min={1} 
                  max={365} 
                  size="large"
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="enableAccessLog"
            label="启用访问日志"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Card>

        {/* 数据备份设置 */}
        <Card 
          title={
            <Space>
              <DatabaseOutlined />
              <span style={{ fontWeight: 600 }}>数据备份设置</span>
            </Space>
          }
          bordered={false}
          style={{
            borderRadius: '12px',
            boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
            border: 'none'
          }}
        >
          <Row gutter={[20, 20]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="backupSchedule"
                label="备份频率"
                rules={[{ required: true, message: '请选择备份频率!' }]}
              >
                <Select 
                  placeholder="请选择备份频率"
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                >
                  <Option value="daily">每日</Option>
                  <Option value="weekly">每周</Option>
                  <Option value="monthly">每月</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="backupTime"
                label="备份时间"
                rules={[{ required: true, message: '请输入备份时间!' }]}
              >
                <Input 
                  placeholder="请输入备份时间，格式：HH:MM" 
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="backupRetention"
            label="备份保留天数"
            rules={[{ required: true, message: '请输入备份保留天数!' }, { min: 1, max: 30, message: '备份保留天数必须在1-30天之间!' }]}
          >
            <InputNumber 
              style={{ width: '100%' }} 
              placeholder="请输入备份保留天数" 
              min={1} 
              max={30} 
              size="large"
            />
          </Form.Item>
        </Card>
      </Form>
    </div>
  );
};

export default SystemSettings;