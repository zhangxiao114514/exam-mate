import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, Space, Typography, message, Tag, Popconfirm, Upload } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, BookOutlined, UploadOutlined, DownloadOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// 本地Question类型定义
interface Question {
  id: number;
  title: string;
  content: string;
  type: 'single_choice' | 'multiple_choice' | 'judgment' | 'fill_in_the_blank' | 'essay';
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  tags: string[];
  answer: string;
  score: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// 题目表单数据类型
interface QuestionFormData {
  title: string;
  content: string;
  type: 'single_choice' | 'multiple_choice' | 'judgment' | 'fill_in_the_blank' | 'essay';
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  tags: string[];
  answer: string;
  score: number;
}

const QuestionBank: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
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
          title: '数学题1',
          content: '1+1=?',
          type: 'single_choice',
          difficulty: 'easy',
          category: '数学',
          tags: ['基础', '加法'],
          answer: 'A',
          score: 5,
          created_by: 'admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 2,
          title: '英语题1',
          content: 'What is the meaning of "apple"?',
          type: 'single_choice',
          difficulty: 'easy',
          category: '英语',
          tags: ['基础', '词汇'],
          answer: 'A',
          score: 3,
          created_by: 'admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
      
      // 模拟API调用
      setTimeout(() => {
        setQuestions(mockQuestions);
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
  const handleSaveQuestion = async (values: QuestionFormData) => {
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

  // 题型标签映射
  const typeLabels: Record<string, string> = {
    single_choice: '单选题',
    multiple_choice: '多选题',
    judgment: '判断题',
    fill_in_the_blank: '填空题',
    essay: '简答题'
  };

  // 难度标签映射
  const difficultyLabels: Record<string, string> = {
    easy: '简单',
    medium: '中等',
    hard: '困难'
  };

  // 难度颜色映射
  const difficultyColors: Record<string, string> = {
    easy: 'green',
    medium: 'orange',
    hard: 'red'
  };

  // 列配置
  const columns = [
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
      ellipsis: true
    },
    {
      title: '题型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color="blue">{typeLabels[type]}</Tag>
      )
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      render: (difficulty: string) => (
        <Tag color={difficultyColors[difficulty]}>
          {difficultyLabels[difficulty]}
        </Tag>
      )
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      ellipsis: true
    },
    {
      title: '分值',
      dataIndex: 'score',
      key: 'score',
      render: (score: number) => <Text strong>{score}</Text>
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        <Space wrap>
          {tags.map(tag => (
            <Tag key={tag} color="default">{tag}</Tag>
          ))}
        </Space>
      )
    },
    {
      title: '创建人',
      dataIndex: 'created_by',
      key: 'created_by',
      ellipsis: true
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => new Date(date).toLocaleString()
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
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Space direction="vertical">
          <Title level={3} style={{ margin: 0 }}>
            <BookOutlined /> 题库管理
          </Title>
          <Text type="secondary">管理系统题库，包括添加、编辑、删除题目和批量导入导出</Text>
        </Space>
        <Space>
          <Upload
            name="questions"
            action="/api/questions/import"
            accept=".xlsx, .csv"
            showUploadList={false}
            beforeUpload={() => {
              message.info('开始导入题目...');
              return false; // 阻止自动上传，实际项目中移除
            }}
          >
            <Button icon={<UploadOutlined />}>批量导入</Button>
          </Upload>
          <Button icon={<DownloadOutlined />}>批量导出</Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddQuestion}
            loading={loading}
          >
            添加题目
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={questions}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 1200 }}
      />

      <Modal
        title={editingQuestion ? '编辑题目' : '添加题目'}
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveQuestion}
        >
          <Form.Item
            name="title"
            label="题目标题"
            rules={[{ required: true, message: '请输入题目标题!' }, { max: 200, message: '题目标题不能超过200个字符!' }]}
          >
            <Input placeholder="请输入题目标题" />
          </Form.Item>

          <Form.Item
            name="content"
            label="题目内容"
            rules={[{ required: true, message: '请输入题目内容!' }]}
          >
            <TextArea placeholder="请输入题目内容" rows={4} />
          </Form.Item>

          <Form.Item
            name="type"
            label="题型"
            rules={[{ required: true, message: '请选择题型!' }]}
          >
            <Select placeholder="请选择题型">
              <Option value="single_choice">单选题</Option>
              <Option value="multiple_choice">多选题</Option>
              <Option value="judgment">判断题</Option>
              <Option value="fill_in_the_blank">填空题</Option>
              <Option value="essay">简答题</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="difficulty"
            label="难度"
            rules={[{ required: true, message: '请选择难度!' }]}
          >
            <Select placeholder="请选择难度">
              <Option value="easy">简单</Option>
              <Option value="medium">中等</Option>
              <Option value="hard">困难</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="category"
            label="分类"
            rules={[{ required: true, message: '请输入分类!' }]}
          >
            <Input placeholder="请输入题目分类，如：数学、英语、物理" />
          </Form.Item>

          <Form.Item
            name="tags"
            label="标签"
            rules={[{ required: true, message: '请输入标签!' }]}
          >
            <Select mode="tags" placeholder="请输入标签，支持多个" />
          </Form.Item>

          <Form.Item
            name="score"
            label="分值"
            rules={[{ required: true, message: '请输入分值!' }, { min: 1, max: 100, message: '分值必须在1-100之间!' }]}
          >
            <InputNumber min={1} max={100} placeholder="请输入分值" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="answer"
            label="答案"
            rules={[{ required: true, message: '请输入答案!' }]}
          >
            <TextArea placeholder="请输入答案" rows={3} />
          </Form.Item>

          <Form.Item style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                确定
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QuestionBank;