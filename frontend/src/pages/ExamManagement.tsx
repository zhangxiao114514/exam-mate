import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Typography,
  message,
  Tag,
  DatePicker,
  TimePicker,
  Row,
  Col,
  Switch
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  ScheduleOutlined,
  UserOutlined,
  BarChartOutlined,
  CheckCircleOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import type { ColumnType } from 'antd/es/table';
import dayjs, { Dayjs } from 'dayjs';
import { examApi } from '../services/api';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// 考试状态枚举
const ExamStatus = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ONGOING: 'ongoing',
  ENDED: 'ended',
  ARCHIVED: 'archived'
} as const;

// 类型定义
interface Exam {
  id: number;
  title: string;
  description: string;
  subject: string;
  total_score: number;
  duration: number;
  status: typeof ExamStatus[keyof typeof ExamStatus];
  is_public: boolean;
  created_by: number;
  created_at: string;
  updated_at?: string;
}

interface ExamFormData {
  title: string;
  description: string;
  subject: string;
  total_score: number;
  duration: number;
  status: typeof ExamStatus[keyof typeof ExamStatus];
  is_public: boolean;
}

interface ExamSessionFormData {
  session_name: string;
  start_date: Dayjs;
  start_time: Dayjs;
  end_date: Dayjs;
  end_time: Dayjs;
  is_active: boolean;
}

// 考试状态显示映射
const statusDisplay: Record<string, string> = {
  [ExamStatus.DRAFT]: '草稿',
  [ExamStatus.PUBLISHED]: '已发布',
  [ExamStatus.ONGOING]: '进行中',
  [ExamStatus.ENDED]: '已结束',
  [ExamStatus.ARCHIVED]: '已归档'
};

// 考试状态颜色映射
const statusColors: Record<string, string> = {
  [ExamStatus.DRAFT]: 'gray',
  [ExamStatus.PUBLISHED]: 'blue',
  [ExamStatus.ONGOING]: 'green',
  [ExamStatus.ENDED]: 'purple',
  [ExamStatus.ARCHIVED]: 'default'
};

// 科目选项列表
const subjectOptions = [
  { label: '数学', value: '数学' },
  { label: '英语', value: '英语' },
  { label: '物理', value: '物理' },
  { label: '化学', value: '化学' },
  { label: '生物', value: '生物' },
  { label: '历史', value: '历史' },
  { label: '地理', value: '地理' },
  { label: '政治', value: '政治' },
  { label: '计算机', value: '计算机' }
];

const ExamManagement: React.FC = () => {
  // 状态管理
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [sessionVisible, setSessionVisible] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [form] = Form.useForm<ExamFormData>();
  const [sessionForm] = Form.useForm<ExamSessionFormData>();

  // 获取考试列表
  const fetchExams = useCallback(async () => {
    try {
      setLoading(true);
      // 调用API获取考试列表
      const data = await examApi.getExams();
      setExams(data);
      setLoading(false);
    } catch (error) {
      message.error('获取考试列表失败');
      console.error('Fetch exams error:', error);
      setLoading(false);
    }
  }, []);

  // 初始化时获取考试列表
  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  // 处理创建/编辑考试
  const handleSaveExam = async (values: ExamFormData) => {
    try {
      setLoading(true);
      // 调用API保存考试
      if (editingExam) {
        await examApi.updateExam(editingExam.id, values);
        message.success('更新考试成功');
      } else {
        await examApi.createExam(values);
        message.success('创建考试成功');
      }
      
      // 刷新考试列表
      await fetchExams();
      setVisible(false);
      form.resetFields();
      setEditingExam(null);
      setLoading(false);
    } catch (error) {
      message.error(editingExam ? '更新考试失败' : '创建考试失败');
      console.error('Save exam error:', error);
      setLoading(false);
    }
  };

  // 处理删除考试
  const handleDeleteExam = async (id: number) => {
    try {
      setLoading(true);
      // 调用API删除考试
      await examApi.deleteExam(id);
      message.success('删除考试成功');
      
      // 刷新考试列表
      await fetchExams();
      setLoading(false);
    } catch (error) {
      message.error('删除考试失败');
      console.error('Delete exam error:', error);
      setLoading(false);
    }
  };

  // 处理查看考试详情
  const handleViewExam = (exam: Exam) => {
    setSelectedExam(exam);
    // 可以跳转到详情页或显示详情弹窗
    message.info(`查看考试: ${exam.title}`);
  };

  // 处理打开创建考试弹窗
  const handleAddExam = () => {
    setEditingExam(null);
    form.resetFields();
    setVisible(true);
  };

  // 处理打开编辑考试弹窗
  const handleEditExam = (exam: Exam) => {
    setEditingExam(exam);
    form.setFieldsValue(exam);
    setVisible(true);
  };

  // 处理打开添加场次弹窗
  const handleAddSession = (exam: Exam) => {
    setSelectedExam(exam);
    sessionForm.resetFields();
    setSessionVisible(true);
  };

  // 处理保存场次
  const handleSaveSession = async (values: ExamSessionFormData) => {
    try {
      setLoading(true);
      if (!selectedExam) return;
      
      // 合并日期和时间
      const start_time = dayjs(values.start_date).hour(values.start_time.hour()).minute(values.start_time.minute()).toISOString();
      const end_time = dayjs(values.end_date).hour(values.end_time.hour()).minute(values.end_time.minute()).toISOString();
      
      // 调用API保存场次
      await examApi.createExamSession(selectedExam.id, {
        session_name: values.session_name,
        start_time,
        end_time,
        is_active: values.is_active
      });
      
      message.success('添加场次成功');
      setSessionVisible(false);
      sessionForm.resetFields();
      setSelectedExam(null);
      setLoading(false);
    } catch (error) {
      message.error('添加场次失败');
      console.error('Save session error:', error);
      setLoading(false);
    }
  };

  // 处理管理参与者
  const handleManageParticipants = (exam: Exam) => {
    message.info(`管理考试参与者: ${exam.title}`);
  };

  // 处理查看考试结果
  const handleViewResults = (exam: Exam) => {
    message.info(`查看考试结果: ${exam.title}`);
  };

  // 列配置
  const columns: ColumnType<Exam>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '考试名称',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: Exam) => (
        <Space direction="vertical">
          <Text strong>{title}</Text>
          <Text type="secondary" ellipsis style={{ maxWidth: 300 }}>{record.description}</Text>
        </Space>
      )
    },
    {
      title: '科目',
      dataIndex: 'subject',
      key: 'subject',
      width: 100
    },
    {
      title: '总分',
      dataIndex: 'total_score',
      key: 'total_score',
      width: 80
    },
    {
      title: '时长',
      dataIndex: 'duration',
      key: 'duration',
      width: 80,
      render: (duration: number) => `${duration}分钟`
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={statusColors[status]}>{statusDisplay[status]}</Tag>
      )
    },
    {
      title: '公开状态',
      dataIndex: 'is_public',
      key: 'is_public',
      width: 100,
      render: (is_public: boolean) => (
        <Tag color={is_public ? 'green' : 'gray'}>{is_public ? '公开' : '私有'}</Tag>
      )
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss')
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_: void, record: Exam) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => handleViewExam(record)}
          >
            详情
          </Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditExam(record)}
          >
            编辑
          </Button>
          <Button
            type="default"
            icon={<ScheduleOutlined />}
            size="small"
            onClick={() => handleAddSession(record)}
          >
            场次
          </Button>
          <Button
            type="default"
            icon={<UserOutlined />}
            size="small"
            onClick={() => handleManageParticipants(record)}
          >
            参与者
          </Button>
          <Button
            type="default"
            icon={<BarChartOutlined />}
            size="small"
            onClick={() => handleViewResults(record)}
          >
            结果
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            size="small"
            onClick={() => handleDeleteExam(record.id)}
          >
            删除
          </Button>
        </Space>
      )
    }
  ];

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
              <ScheduleOutlined style={{ fontSize: 24 }} />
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
              考试管理
            </Title>
          </div>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            创建、管理和发布考试，查看考试结果
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAddExam}
          size="large"
          style={{
            height: 40,
            fontSize: '15px',
            fontWeight: 500,
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)'
          }}
        >
          创建考试
        </Button>
      </div>

      {/* 数据卡片 */}
      <Card 
        style={{
          borderRadius: '12px',
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
          border: 'none',
          overflow: 'hidden'
        }}
      >
        <div style={{ padding: '16px' }}>
          {/* 快捷操作区 */}
          <div 
            style={{
              display: 'flex',
              gap: '12px',
              marginBottom: '20px',
              flexWrap: 'wrap'
            }}
          >
            <Button
              type="default"
              icon={<ScheduleOutlined />}
              size="middle"
              style={{
                borderRadius: '8px',
                borderColor: '#e8e8e8'
              }}
            >
              查看全部考试
            </Button>
            <Button
              type="default"
              icon={<CheckCircleOutlined />}
              size="middle"
              style={{
                borderRadius: '8px',
                borderColor: '#e8e8e8'
              }}
            >
              进行中考试
            </Button>
            <Button
              type="default"
              icon={<FileTextOutlined />}
              size="middle"
              style={{
                borderRadius: '8px',
                borderColor: '#e8e8e8'
              }}
            >
              已结束考试
            </Button>
          </div>
        </div>

        {/* 考试列表表格 */}
        <Table
          columns={columns}
          dataSource={exams}
          rowKey="id"
          loading={loading}
          pagination={{ 
            pageSize: 10, 
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total) => `共 ${total} 条记录`
          }}
          scroll={{ x: 1300 }}
          style={{ width: '100%' }}
          size="middle"
        />
      </Card>

      {/* 考试表单弹窗 */}
      <Modal
        title={
          <Space style={{ alignItems: 'center' }}>
            <div 
              style={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                backgroundColor: 'rgba(24, 144, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
                color: '#1890ff'
              }}
            >
              {editingExam ? <EditOutlined /> : <PlusOutlined />}
            </div>
            <span style={{ fontWeight: 600, fontSize: '16px' }}>
              {editingExam ? '编辑考试' : '创建考试'}
            </span>
          </Space>
        }
        open={visible}
        onCancel={() => {
          setVisible(false);
          form.resetFields();
          setEditingExam(null);
        }}
        footer={null}
        width={800}
        style={{
          borderRadius: '12px',
        }}
        modalRender={(modal) => (
          <div style={{ borderRadius: '12px', overflow: 'hidden' }}>{modal}</div>
        )}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveExam}
          initialValues={{
            description: '',
            total_score: 100,
            status: ExamStatus.DRAFT,
            is_public: false,
            duration: 90
          }}
          style={{ padding: '0 8px' }}
        >
          <Form.Item
            name="title"
            label="考试名称"
            rules={[{ required: true, message: '请输入考试名称!' }]}
            style={{ marginBottom: 20 }}
          >
            <Input 
              placeholder="请输入考试名称" 
              size="large"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="考试描述"
            style={{ marginBottom: 20 }}
          >
            <TextArea 
              placeholder="请输入考试描述" 
              rows={4}
              size="large"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>
          
          <Row gutter={24} style={{ marginBottom: 20 }}>
            <Col span={12}>
              <Form.Item
                name="subject"
                label="科目"
                rules={[{ required: true, message: '请选择科目!' }]}
              >
                <Select 
                  placeholder="请选择科目"
                  size="large"
                  style={{ borderRadius: '8px', width: '100%' }}
                  options={subjectOptions}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="状态"
                rules={[{ required: true, message: '请选择状态!' }]}
              >
                <Select 
                  placeholder="请选择状态"
                  size="large"
                  style={{ borderRadius: '8px', width: '100%' }}
                >
                  {Object.entries(ExamStatus).map(([key, value]) => (
                    <Option key={key} value={value}>{statusDisplay[value]}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={24} style={{ marginBottom: 20 }}>
            <Col span={8}>
              <Form.Item
                name="total_score"
                label="总分"
                rules={[{ required: true, message: '请输入总分!' }, { min: 1, message: '总分必须大于0!' }]}
              >
                <InputNumber<number>
                  size="large"
                  style={{ width: '100%', borderRadius: '8px' }}
                  placeholder="请输入总分"
                  min={1}
                  max={1000}
                  formatter={(value) => `${value} 分`}
                  parser={(value) => value ? parseInt(value.replace(/\s分$/, ''), 10) || 1 : 1}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="duration"
                label="考试时长"
                rules={[{ required: true, message: '请输入考试时长!' }, { min: 1, message: '考试时长必须大于0!' }]}
              >
                <InputNumber<number>
                  size="large"
                  style={{ width: '100%', borderRadius: '8px' }}
                  placeholder="请输入考试时长"
                  min={1}
                  max={300}
                  formatter={(value) => `${value} 分钟`}
                  parser={(value) => value ? parseInt(value.replace(/\s分钟$/, ''), 10) || 1 : 1}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="is_public"
                label="公开状态"
                valuePropName="checked"
              >
                <Switch
                  checkedChildren="公开"
                  unCheckedChildren="私有"
                  size="default"
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item 
            style={{ 
              textAlign: 'right', 
              marginTop: 32,
              paddingTop: 16,
              borderTop: '1px solid #f0f0f0'
            }}
          >
            <Space size="middle">
              <Button 
                size="large"
                onClick={() => {
                  setVisible(false);
                  form.resetFields();
                  setEditingExam(null);
                }}
                style={{ borderRadius: '8px', padding: '0 24px' }}
              >
                取消
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                size="large"
                style={{ 
                  borderRadius: '8px', 
                  padding: '0 32px',
                  boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)'
                }}
              >
                保存
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 场次表单弹窗 */}
      <Modal
        title={
          <Space style={{ alignItems: 'center' }}>
            <div 
              style={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                backgroundColor: 'rgba(24, 144, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
                color: '#1890ff'
              }}
            >
              <ScheduleOutlined />
            </div>
            <span style={{ fontWeight: 600, fontSize: '16px' }}>
              添加考试场次 - {selectedExam?.title}
            </span>
          </Space>
        }
        open={sessionVisible}
        onCancel={() => {
          setSessionVisible(false);
          sessionForm.resetFields();
          setSelectedExam(null);
        }}
        footer={null}
        width={800}
        style={{
          borderRadius: '12px',
        }}
        modalRender={(modal) => (
          <div style={{ borderRadius: '12px', overflow: 'hidden' }}>{modal}</div>
        )}
      >
        <Form
          form={sessionForm}
          layout="vertical"
          onFinish={handleSaveSession}
          initialValues={{
            is_active: true
          }}
          style={{ padding: '0 8px' }}
        >
          <Form.Item
            name="session_name"
            label="场次名称"
            rules={[{ required: true, message: '请输入场次名称!' }]}
            style={{ marginBottom: 20 }}
          >
            <Input 
              placeholder="请输入场次名称" 
              size="large"
              style={{ borderRadius: '8px' }}
            />
          </Form.Item>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* 开始时间设置 */}
            <div style={{ background: '#fafafa', padding: '16px', borderRadius: '8px' }}>
              <Text strong style={{ marginBottom: '12px', display: 'block' }}>开始时间</Text>
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item
                    name="start_date"
                    label="开始日期"
                    rules={[{ required: true, message: '请选择开始日期!' }]}
                  >
                    <DatePicker 
                      size="large"
                      placeholder="选择开始日期"
                      style={{ borderRadius: '8px', width: '100%' }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="start_time"
                    label="开始时间"
                    rules={[{ required: true, message: '请选择开始时间!' }]}
                  >
                    <TimePicker 
                      size="large"
                      placeholder="选择开始时间"
                      style={{ borderRadius: '8px', width: '100%' }}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>
            
            {/* 结束时间设置 */}
            <div style={{ background: '#fafafa', padding: '16px', borderRadius: '8px' }}>
              <Text strong style={{ marginBottom: '12px', display: 'block' }}>结束时间</Text>
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item
                    name="end_date"
                    label="结束日期"
                    rules={[{ required: true, message: '请选择结束日期!' }]}
                  >
                    <DatePicker 
                      size="large"
                      placeholder="选择结束日期"
                      style={{ borderRadius: '8px', width: '100%' }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="end_time"
                    label="结束时间"
                    rules={[{ required: true, message: '请选择结束时间!' }]}
                  >
                    <TimePicker 
                      size="large"
                      placeholder="选择结束时间"
                      style={{ borderRadius: '8px', width: '100%' }}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </div>
          
          <Form.Item
            name="is_active"
            label="是否激活"
            valuePropName="checked"
            style={{ marginBottom: 20 }}
          >
            <Switch
              checkedChildren="激活"
              unCheckedChildren="未激活"
              size="default"
            />
          </Form.Item>
          
          <Form.Item 
            style={{ 
              textAlign: 'right', 
              marginTop: 32,
              paddingTop: 16,
              borderTop: '1px solid #f0f0f0'
            }}
          >
            <Space size="middle">
              <Button 
                size="large"
                onClick={() => {
                  setSessionVisible(false);
                  sessionForm.resetFields();
                  setSelectedExam(null);
                }}
                style={{ borderRadius: '8px', padding: '0 24px' }}
              >
                取消
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                size="large"
                style={{ 
                  borderRadius: '8px', 
                  padding: '0 32px',
                  boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)'
                }}
              >
                保存
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ExamManagement;