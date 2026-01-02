import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Typography,
  message,
  Tag,
  Popconfirm,
  Upload
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  BookOutlined,
  UploadOutlined,
  DownloadOutlined,
  SearchOutlined
} from '@ant-design/icons';
import type { ColumnType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// 题目类型定义
interface Question {
  id: number;
  title: string;
  content: string;
  type: 'single_choice' | 'multiple_choice' | 'true_false' | 'short_answer';
  options?: { id: string; content: string; is_correct: boolean }[];
  correct_answer?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  category: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// 题目表单数据类型定义
interface QuestionBankFormData {
  title: string;
  content: string;
  type: 'single_choice' | 'multiple_choice' | 'true_false' | 'short_answer';
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  category: string;
  options?: { id: string; content: string; is_correct: boolean }[];
  correct_answer?: string;
}

// 类别类型定义
interface Category {
  id: number;
  name: string;
  description: string;
}

const QuestionBankManagement: React.FC = () => {
  // 状态管理
  const [questions, setQuestions] = useState<Question[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [form] = Form.useForm();

  // 获取题目列表
  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true);
      
      // 模拟题目数据
      const mockQuestions: Question[] = [
        {
          id: 1,
          title: '数学题示例',
          content: '如果x + 2 = 5，那么x的值是多少？',
          type: 'single_choice',
          options: [
            { id: 'A', content: '2', is_correct: false },
            { id: 'B', content: '3', is_correct: true },
            { id: 'C', content: '4', is_correct: false },
            { id: 'D', content: '5', is_correct: false }
          ],
          difficulty: 'easy',
          tags: ['数学', '基础'],
          category: '数学',
          created_by: 'admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 2,
          title: '物理题示例',
          content: '下列哪个是牛顿第一定律的正确表述？',
          type: 'multiple_choice',
          options: [
            { id: 'A', content: '物体在不受外力作用时，总保持匀速直线运动或静止状态', is_correct: true },
            { id: 'B', content: '物体的加速度与所受合外力成正比，与物体质量成反比', is_correct: false },
            { id: 'C', content: '作用力与反作用力大小相等，方向相反', is_correct: false },
            { id: 'D', content: '物体的惯性与质量成正比', is_correct: true }
          ],
          difficulty: 'medium',
          tags: ['物理', '牛顿定律'],
          category: '物理',
          created_by: 'admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 3,
          title: '判断题示例',
          content: '地球是平的。',
          type: 'true_false',
          correct_answer: 'false',
          difficulty: 'easy',
          tags: ['常识', '地理'],
          category: '常识',
          created_by: 'admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 4,
          title: '简答题示例',
          content: '请简要说明光合作用的过程。',
          type: 'short_answer',
          correct_answer: '光合作用是绿色植物利用光能将二氧化碳和水转化为有机物并释放氧气的过程。',
          difficulty: 'hard',
          tags: ['生物', '光合作用'],
          category: '生物',
          created_by: 'admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];

      // 模拟类别数据
      const mockCategories: Category[] = [
        { id: 1, name: '数学', description: '数学相关题目' },
        { id: 2, name: '物理', description: '物理相关题目' },
        { id: 3, name: '化学', description: '化学相关题目' },
        { id: 4, name: '生物', description: '生物相关题目' },
        { id: 5, name: '英语', description: '英语相关题目' },
        { id: 6, name: '常识', description: '常识相关题目' }
      ];
      
      // 模拟API调用
      setTimeout(() => {
        setQuestions(mockQuestions);
        setCategories(mockCategories);
        setLoading(false);
      }, 1000);
    } catch (error) {
      message.error('获取题目列表失败');
      console.error('Fetch questions error:', error);
      setLoading(false);
    }
  }, []);

  // 初始化时获取题目列表
  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // 处理添加题目
  const handleAddQuestion = () => {
    setEditingQuestion(null);
    form.resetFields();
    setVisible(true);
  };

  // 处理编辑题目
  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question);
    form.setFieldsValue(question);
    setVisible(true);
  };

  // 处理删除题目
  const handleDeleteQuestion = async (id: number) => {
    try {
      setLoading(true);
      // 调用API删除题目
      // await questionApi.deleteQuestion(id);
      
      // 模拟API调用
      setTimeout(() => {
        setQuestions(questions.filter(question => question.id !== id));
        message.success('删除题目成功');
        setLoading(false);
      }, 800);
    } catch (error) {
      message.error('删除题目失败');
      console.error('Delete question error:', error);
      setLoading(false);
    }
  };

  // 保存题目（添加或编辑）
  const handleSaveQuestion = async (values: QuestionBankFormData) => {
    try {
      setLoading(true);
      
      // 模拟API调用
      setTimeout(() => {
        if (editingQuestion) {
          // 编辑题目
          const updatedQuestions = questions.map(question => 
            question.id === editingQuestion.id ? { ...question, ...values, updated_at: new Date().toISOString() } : question
          );
          setQuestions(updatedQuestions);
          message.success('更新题目成功');
        } else {
          // 添加题目
          const newQuestion: Question = {
            id: questions.length + 1,
            ...values,
            created_by: 'admin',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          setQuestions([...questions, newQuestion]);
          message.success('添加题目成功');
        }
        setVisible(false);
        setLoading(false);
      }, 1000);
    } catch (error) {
      message.error(editingQuestion ? '更新题目失败' : '添加题目失败');
      console.error('Save question error:', error);
      setLoading(false);
    }
  };

  // 题目类型显示映射
  const questionTypeDisplay: Record<string, string> = {
    single_choice: '单选题',
    multiple_choice: '多选题',
    true_false: '判断题',
    short_answer: '简答题'
  };

  // 题目难度颜色映射
  const difficultyColors: Record<string, string> = {
    easy: 'green',
    medium: 'blue',
    hard: 'red'
  };

  // 题目难度显示映射
  const difficultyDisplay: Record<string, string> = {
    easy: '简单',
    medium: '中等',
    hard: '困难'
  };

  // 列配置
  const columns: ColumnType<Question>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Question) => (
        <Space direction="vertical">
          <Text strong>{text}</Text>
          <Text type="secondary" ellipsis style={{ maxWidth: 300 }}>{record.content}</Text>
        </Space>
      )
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color="blue">{questionTypeDisplay[type]}</Tag>
      ),
      width: 120
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      render: (difficulty: string) => (
        <Tag color={difficultyColors[difficulty]}>{difficultyDisplay[difficulty]}</Tag>
      ),
      width: 100
    },
    {
      title: '类别',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => (
        <Tag color="orange">{category}</Tag>
      ),
      width: 120
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        <Space wrap>
          {tags.map(tag => (
            <Tag key={tag} color="purple">{tag}</Tag>
          ))}
        </Space>
      )
    },
    {
      title: '创建者',
      dataIndex: 'created_by',
      key: 'created_by',
      width: 120
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Question) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditQuestion(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个题目吗？"
            onConfirm={() => handleDeleteQuestion(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              danger
              icon={<DeleteOutlined />}
              size="small"
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
      width: 160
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
              <BookOutlined style={{ fontSize: 24 }} />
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
              题库管理
            </Title>
          </div>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            管理系统题库，包括添加、编辑、删除和导出题目
          </Text>
        </div>
        <Space size="middle">
          <Upload
            action="#"
            accept=".csv,.xlsx,.json"
            showUploadList={false}
            beforeUpload={(file) => {
              message.info(`正在导入题目: ${file.name}`);
              return false;
            }}
          >
            <Button 
              icon={<UploadOutlined />} 
              loading={loading}
              style={{ borderRadius: '8px' }}
            >
              导入题目
            </Button>
          </Upload>
          <Button
            icon={<DownloadOutlined />}
            loading={loading}
            onClick={() => {
              message.info('正在导出题目...');
            }}
            style={{ borderRadius: '8px' }}
          >
            导出题目
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddQuestion}
            loading={loading}
            size="large"
            style={{ 
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)',
              padding: '0 24px'
            }}
          >
            添加题目
          </Button>
        </Space>
      </div>

      {/* 搜索筛选区域 */}
      <Card 
        style={{
          marginBottom: 24,
          borderRadius: '12px',
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
          border: 'none'
        }}
      >
        <div 
          style={{
            display: 'flex', 
            gap: '12px',
            flexWrap: 'wrap',
            alignItems: 'flex-start'
          }}
        >
          <Input
            placeholder="搜索题目"
            prefix={<SearchOutlined style={{ color: '#999' }} />}
            style={{ 
              width: '300px',
              borderRadius: '8px'
            }}
            size="large"
          />
          <Select
            placeholder="按类型筛选"
            style={{ width: '180px', borderRadius: '8px' }}
            size="large"
          >
            <Option value="">全部类型</Option>
            {Object.entries(questionTypeDisplay).map(([value, label]) => (
              <Option key={value} value={value}>{label}</Option>
            ))}
          </Select>
          <Select
            placeholder="按难度筛选"
            style={{ width: '180px', borderRadius: '8px' }}
            size="large"
          >
            <Option value="">全部难度</Option>
            {Object.entries(difficultyDisplay).map(([value, label]) => (
              <Option key={value} value={value}>{label}</Option>
            ))}
          </Select>
          <Select
            placeholder="按类别筛选"
            style={{ width: '180px', borderRadius: '8px' }}
            size="large"
          >
            <Option value="">全部类别</Option>
            {categories.map(category => (
              <Option key={category.id} value={category.name}>{category.name}</Option>
            ))}
          </Select>
          <Button 
            type="primary" 
            onClick={fetchQuestions}
            size="large"
            style={{ 
              borderRadius: '8px',
              padding: '0 32px',
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)'
            }}
          >
            搜索
          </Button>
        </div>
      </Card>

      {/* 题目列表表格 */}
      <Card 
        style={{
          borderRadius: '12px',
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
          border: 'none',
          overflow: 'hidden'
        }}
      >
        <Table
          columns={columns}
          dataSource={questions}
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

      {/* 题目编辑弹窗 */}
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
              {editingQuestion ? <EditOutlined /> : <PlusOutlined />}
            </div>
            <span style={{ fontWeight: 600, fontSize: '16px' }}>
              {editingQuestion ? '编辑题目' : '添加题目'}
            </span>
          </Space>
        }
        open={visible}
        onCancel={() => {
          setVisible(false);
          form.resetFields();
          setEditingQuestion(null);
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
          onFinish={handleSaveQuestion}
          style={{ padding: '0 8px' }}
        >
          {/* 基本信息卡片 */}
          <Card 
            size="small" 
            title={<span style={{ fontSize: '14px', fontWeight: 600 }}>基本信息</span>} 
            bordered={false}
            style={{ marginBottom: 20 }}
          >
            <Form.Item
              name="title"
              label="题目标题"
              rules={[{ required: true, message: '请输入题目标题!' }]}
              style={{ marginBottom: 20 }}
            >
              <Input 
                placeholder="请输入题目标题" 
                size="large"
                style={{ borderRadius: '8px' }}
              />
            </Form.Item>

            <Form.Item
              name="content"
              label="题目内容"
              rules={[{ required: true, message: '请输入题目内容!' }]}
              style={{ marginBottom: 20 }}
            >
              <TextArea 
                placeholder="请输入题目内容" 
                rows={4}
                size="large"
                style={{ borderRadius: '8px' }}
              />
            </Form.Item>

            <Form.Item
              name="type"
              label="题目类型"
              rules={[{ required: true, message: '请选择题目类型!' }]}
              style={{ marginBottom: 20 }}
            >
              <Select 
                placeholder="请选择题目类型"
                size="large"
                style={{ borderRadius: '8px' }}
              >
                {Object.entries(questionTypeDisplay).map(([value, label]) => (
                  <Option key={value} value={value}>{label}</Option>
                ))}
              </Select>
            </Form.Item>
          </Card>

          {/* 题目选项卡片（根据类型动态显示） */}
          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => prevValues.type !== currentValues.type}
          >
            {({ getFieldValue }) => {
              const type = getFieldValue('type');
              if (!type) return null;

              return (
                <Card 
                  size="small" 
                  title={<span style={{ fontSize: '14px', fontWeight: 600 }}>题目详情</span>} 
                  bordered={false}
                  style={{ marginBottom: 20 }}
                >
                  {type === 'single_choice' || type === 'multiple_choice' ? (
                    <Form.Item
                      name="options"
                      label="题目选项"
                      rules={[{ required: true, message: '请添加题目选项!' }]}
                    >
                      <Space direction="vertical" style={{ width: '100%', padding: '16px', background: '#fafafa', borderRadius: '8px' }}>
                        <Text type="secondary" style={{ textAlign: 'center', width: '100%' }}>
                          选项管理功能将在后续版本中完善
                        </Text>
                      </Space>
                    </Form.Item>
                  ) : type === 'true_false' ? (
                    <Form.Item
                      name="correct_answer"
                      label="正确答案"
                      rules={[{ required: true, message: '请选择正确答案!' }]}
                      style={{ marginBottom: 0 }}
                    >
                      <Select 
                        placeholder="请选择正确答案"
                        size="large"
                        style={{ borderRadius: '8px' }}
                      >
                        <Option value="true">正确</Option>
                        <Option value="false">错误</Option>
                      </Select>
                    </Form.Item>
                  ) : type === 'short_answer' ? (
                    <Form.Item
                      name="correct_answer"
                      label="参考答案"
                      rules={[{ required: true, message: '请输入参考答案!' }]}
                      style={{ marginBottom: 0 }}
                    >
                      <TextArea 
                        placeholder="请输入参考答案" 
                        rows={3}
                        size="large"
                        style={{ borderRadius: '8px' }}
                      />
                    </Form.Item>
                  ) : null}
                </Card>
              );
            }}
          </Form.Item>

          {/* 其他信息卡片 */}
          <Card 
            size="small" 
            title={<span style={{ fontSize: '14px', fontWeight: 600 }}>其他信息</span>} 
            bordered={false}
            style={{ marginBottom: 24 }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <Form.Item
                name="difficulty"
                label="题目难度"
                rules={[{ required: true, message: '请选择题目难度!' }]}
              >
                <Select 
                  placeholder="请选择题目难度"
                  size="large"
                  style={{ borderRadius: '8px' }}
                >
                  {Object.entries(difficultyDisplay).map(([value, label]) => (
                    <Option key={value} value={value}>{label}</Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="category"
                label="题目类别"
                rules={[{ required: true, message: '请选择题目类别!' }]}
              >
                <Select 
                  placeholder="请选择题目类别"
                  size="large"
                  style={{ borderRadius: '8px' }}
                >
                  {categories.map(category => (
                    <Option key={category.id} value={category.name}>{category.name}</Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="tags"
                label="标签"
                rules={[{ required: true, message: '请输入题目标签!' }]}
              >
                <Select 
                  mode="tags" 
                  placeholder="请输入题目标签，回车分隔"
                  size="large"
                  style={{ borderRadius: '8px' }}
                >
                  {['数学', '物理', '化学', '生物', '英语', '常识'].map(tag => (
                    <Option key={tag} value={tag}>{tag}</Option>
                  ))}
                </Select>
              </Form.Item>
            </div>
          </Card>

          <Form.Item 
            style={{ 
              textAlign: 'right', 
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
                  setEditingQuestion(null);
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

export default QuestionBankManagement;
