import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Typography,
  message,
  Tag,
  Select,
  Input,
  DatePicker,
  Modal
} from 'antd';
import {
  FileTextOutlined,
  SearchOutlined,
  EyeOutlined,
  DownloadOutlined,
  FilterOutlined,
  PrinterOutlined
} from '@ant-design/icons';
import type { ColumnType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

// 本地AnswerSheet类型定义
interface AnswerSheet {
  id: number;
  student_name: string;
  student_id: string;
  exam_name: string;
  subject: string;
  score: number | null;
  status: 'submitted' | 'graded' | 'pending' | 'late';
  submitted_at: string | null;
  graded_at: string | null;
  graded_by: string | null;
  duration: number;
  questions_count: number;
  correct_count: number | null;
  wrong_count: number | null;
}

const AnswerSheets: React.FC = () => {
  const [answerSheets, setAnswerSheets] = useState<AnswerSheet[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [selectedSheet, setSelectedSheet] = useState<AnswerSheet | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([null, null]);

  // 模拟答题卡数据
  const mockAnswerSheets: AnswerSheet[] = [
    {
      id: 1,
      student_name: '张三',
      student_id: '20230001',
      exam_name: '数学期中考试',
      subject: '数学',
      score: 85,
      status: 'graded',
      submitted_at: new Date().toISOString(),
      graded_at: new Date().toISOString(),
      graded_by: 'admin',
      duration: 120,
      questions_count: 50,
      correct_count: 42,
      wrong_count: 8
    },
    {
      id: 2,
      student_name: '李四',
      student_id: '20230002',
      exam_name: '数学期中考试',
      subject: '数学',
      score: null,
      status: 'submitted',
      submitted_at: new Date().toISOString(),
      graded_at: null,
      graded_by: null,
      duration: 105,
      questions_count: 50,
      correct_count: null,
      wrong_count: null
    },
    {
      id: 3,
      student_name: '王五',
      student_id: '20230003',
      exam_name: '英语期末考试',
      subject: '英语',
      score: 92,
      status: 'graded',
      submitted_at: new Date().toISOString(),
      graded_at: new Date().toISOString(),
      graded_by: 'admin',
      duration: 90,
      questions_count: 40,
      correct_count: 37,
      wrong_count: 3
    },
    {
      id: 4,
      student_name: '赵六',
      student_id: '20230004',
      exam_name: '物理期中考试',
      subject: '物理',
      score: null,
      status: 'pending',
      submitted_at: new Date().toISOString(),
      graded_at: null,
      graded_by: null,
      duration: 0,
      questions_count: 30,
      correct_count: null,
      wrong_count: null
    }
  ];

  // 获取答题卡列表
  const fetchAnswerSheets = useCallback(async () => {
    try {
      setLoading(true);
      // 调用API获取答题卡列表
      // const data = await answerSheetApi.getAnswerSheets();
      // setAnswerSheets(data);
      
      // 模拟API调用
      setTimeout(() => {
        setAnswerSheets(mockAnswerSheets);
        setLoading(false);
      }, 1000);
    } catch (error) {
      message.error('获取答题卡列表失败');
      console.error('Fetch answer sheets error:', error);
      setLoading(false);
    }
  }, []);

  // 初始化时获取答题卡列表
  useEffect(() => {
    fetchAnswerSheets();
  }, [fetchAnswerSheets]);

  // 处理查看答题卡详情
  const handleViewAnswerSheet = (sheet: AnswerSheet) => {
    setSelectedSheet(sheet);
    setVisible(true);
  };

  // 处理下载答题卡
  const handleDownloadAnswerSheet = () => {
    message.info('正在下载答题卡...');
    // 实际项目中调用API下载
  };

  // 处理打印答题卡
  const handlePrintAnswerSheet = () => {
    message.info('正在准备打印...');
    // 实际项目中调用打印功能
  };

  // 状态标签颜色映射
  const statusColors: Record<string, string> = {
    submitted: 'blue',
    graded: 'green',
    pending: 'orange',
    late: 'red'
  };

  // 状态显示映射
  const statusDisplay: Record<string, string> = {
    submitted: '已提交',
    graded: '已评分',
    pending: '待提交',
    late: '迟交'
  };

  // 列配置
  const columns: ColumnType<AnswerSheet>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '学生信息',
      key: 'student',
      render: (_: void, record: AnswerSheet) => (
        <Space direction="vertical">
          <Text strong>{record.student_name}</Text>
          <Text type="secondary">{record.student_id}</Text>
        </Space>
      )
    },
    {
      title: '考试信息',
      key: 'exam',
      render: (_: void, record: AnswerSheet) => (
        <Space direction="vertical">
          <Text strong>{record.exam_name}</Text>
          <Text type="secondary">{record.subject}</Text>
        </Space>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={statusColors[status]}>{statusDisplay[status]}</Tag>
      )
    },
    {
      title: '得分',
      dataIndex: 'score',
      key: 'score',
      render: (score: number | null) => (
        score !== null ? (
          <Text strong style={{ fontSize: 16, color: '#1890ff' }}>{score}</Text>
        ) : (
          <Text type="secondary">未评分</Text>
        )
      )
    },
    {
      title: '题目数量',
      key: 'questions',
      render: (_: void, record: AnswerSheet) => {
        if (record.correct_count !== null && record.wrong_count !== null) {
          return (
            <Space direction="vertical">
              <Text>总题数: {record.questions_count}</Text>
              <Space>
                <Text type="secondary">正确: </Text>
                <Text strong style={{ color: '#52c41a' }}>{record.correct_count}</Text>
                <Text type="secondary">错误: </Text>
                <Text strong style={{ color: '#f5222d' }}>{record.wrong_count}</Text>
              </Space>
            </Space>
          );
        }
        return <Text>{record.questions_count}</Text>;
      }
    },
    {
      title: '提交时间',
      dataIndex: 'submitted_at',
      key: 'submitted_at',
      render: (time: string | null) => {
        if (!time) return <Text type="secondary">未提交</Text>;
        return new Date(time).toLocaleString();
      }
    },
    {
      title: '考试时长',
      dataIndex: 'duration',
      key: 'duration',
      render: (duration: number) => `${duration}分钟`
    },
    {
      title: '操作',
      key: 'action',
      render: (_: void, record: AnswerSheet) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => handleViewAnswerSheet(record)}
          >
            查看
          </Button>
          <Button
            icon={<DownloadOutlined />}
            size="small"
            onClick={handleDownloadAnswerSheet}
          >
            下载
          </Button>
          <Button
            icon={<PrinterOutlined />}
            size="small"
            onClick={handlePrintAnswerSheet}
          >
            打印
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Space direction="vertical">
          <Title level={3} style={{ margin: 0 }}>
            <FileTextOutlined style={{ marginRight: 8 }} />
            答题卡管理
          </Title>
          <Text type="secondary">管理学生提交的答题卡，包括查看、下载和打印功能</Text>
        </Space>
        <Button
          type="primary"
          icon={<FilterOutlined />}
          onClick={() => message.info('筛选功能开发中...')}
        >
          高级筛选
        </Button>
      </div>

      <Card style={{ marginBottom: 24 }}>
        <Space.Compact style={{ width: '100%' }}>
          <Input
            placeholder="搜索学生姓名、学号或考试名称"
            prefix={<SearchOutlined />}
            style={{ width: 300 }}
          />
          <Select
            placeholder="按状态筛选"
            style={{ width: 150 }}
            value={statusFilter}
            onChange={setStatusFilter}
          >
            <Option value="">全部状态</Option>
            {Object.entries(statusDisplay).map(([value, label]) => (
              <Option key={value} value={value}>{label}</Option>
            ))}
          </Select>
          <RangePicker
            placeholder={['开始日期', '结束日期']}
            value={dateRange}
            onChange={(date) => {
              setDateRange(date as [dayjs.Dayjs | null, dayjs.Dayjs | null]);
            }}
            style={{ width: 300 }}
          />
          <Button type="primary" onClick={fetchAnswerSheets} loading={loading}>
            搜索
          </Button>
        </Space.Compact>
      </Card>

      <Table
        columns={columns}
        dataSource={answerSheets}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 1200 }}
      />

      {/* 答题卡详情弹窗 */}
      <Modal
        title={
          <Space>
            <EyeOutlined />
            答题卡详情 - {selectedSheet?.student_name} - {selectedSheet?.exam_name}
          </Space>
        }
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        width={800}
      >
        {selectedSheet && (
          <div>
            <Card style={{ marginBottom: 16 }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Space direction="vertical">
                    <Text strong>学生: {selectedSheet.student_name}</Text>
                    <Text type="secondary">学号: {selectedSheet.student_id}</Text>
                  </Space>
                  <Space direction="vertical">
                    <Text strong>考试: {selectedSheet.exam_name}</Text>
                    <Text type="secondary">科目: {selectedSheet.subject}</Text>
                  </Space>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Space>
                    <Text strong>状态: </Text>
                    <Tag color={statusColors[selectedSheet.status]}>
                      {statusDisplay[selectedSheet.status]}
                    </Tag>
                  </Space>
                  <Space>
                    <Text strong>得分: </Text>
                    {selectedSheet.score !== null ? (
                      <Text strong style={{ fontSize: 18, color: '#1890ff' }}>
                        {selectedSheet.score}
                      </Text>
                    ) : (
                      <Text type="secondary">未评分</Text>
                    )}
                  </Space>
                </div>
                {selectedSheet.submitted_at && (
                  <Space>
                    <Text strong>提交时间: </Text>
                    <Text>{new Date(selectedSheet.submitted_at).toLocaleString()}</Text>
                  </Space>
                )}
                {selectedSheet.graded_at && selectedSheet.graded_by && (
                  <Space>
                    <Text strong>评分时间: </Text>
                    <Text>{new Date(selectedSheet.graded_at).toLocaleString()}</Text>
                    <Text strong>评分人: </Text>
                    <Text>{selectedSheet.graded_by}</Text>
                  </Space>
                )}
              </Space>
            </Card>
            
            <Card>
              <Title level={4}>题目详情</Title>
              <Text type="secondary">
                答题卡详情内容将在后续版本中完善，包含学生的具体作答情况和评分细节。
              </Text>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AnswerSheets;