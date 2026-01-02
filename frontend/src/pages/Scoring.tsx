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
  InputNumber,
  Form,
  Modal
} from 'antd';
import {
  CheckCircleOutlined,
  SearchOutlined,
  EditOutlined,
  SaveOutlined,
  EyeOutlined,
  DownloadOutlined,
  CalculatorOutlined
} from '@ant-design/icons';
import type { ColumnType } from 'antd/es/table';
import { scoringApi } from '../services/api';
import type { ManualScoreRequest } from '../types/api';
import type { Score } from '../types';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// 评分表单数据类型
interface ScoringFormData {
  score: number;
  correct_count: number;
  wrong_count: number;
  comments: string;
}

const Scoring: React.FC = () => {
  const [answerSheets, setAnswerSheets] = useState<Score[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [scoringVisible, setScoringVisible] = useState(false);
  const [selectedSheet, setSelectedSheet] = useState<Score | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [form] = Form.useForm();

  // 获取待评分答题卡列表
  const fetchAnswerSheets = useCallback(async () => {
    try {
      setLoading(true);
      // 调用API获取待评分答题卡列表
      const params: Record<string, string | number> = {};
      if (statusFilter) {
        params.status = statusFilter;
      }
      const data = await scoringApi.getScores(params);
      setAnswerSheets(data);
      setLoading(false);
    } catch (error) {
      message.error('获取答题卡列表失败');
      console.error('Fetch answer sheets error:', error);
      setLoading(false);
    }
  }, [statusFilter]);

  // 初始化时获取答题卡列表
  useEffect(() => {
    fetchAnswerSheets();
  }, [fetchAnswerSheets]);

  // 处理查看答题卡详情
  const handleViewAnswerSheet = (sheet: Score) => {
    setSelectedSheet(sheet);
    setVisible(true);
  };

  // 处理开始评分
  const handleStartScoring = (sheet: Score) => {
    setSelectedSheet(sheet);
    form.setFieldsValue({
      score: sheet.total_score || 0,
      correct_count: 0,
      wrong_count: 0,
      comments: ''
    });
    setScoringVisible(true);
  };

  // 处理保存评分
  const handleSaveScoring = async (values: ScoringFormData) => {
    try {
      if (!selectedSheet) return;
      
      setLoading(true);
      // 调用API保存评分
      const scoreData: ManualScoreRequest = {
        answer_sheet_id: selectedSheet.id,
        total_score: values.score,
        correct_count: values.correct_count,
        wrong_count: values.wrong_count,
        comments: values.comments
      };
      await scoringApi.manualScore(scoreData);
      
      // 更新本地数据
      fetchAnswerSheets();
      setScoringVisible(false);
      setLoading(false);
      message.success('评分成功');
    } catch (error) {
      message.error('评分失败');
      console.error('Save scoring error:', error);
      setLoading(false);
    }
  };

  // 状态标签颜色映射
  const statusColors: Record<string, string> = {
    submitted: 'blue',
    graded: 'green',
    partial: 'orange',
    pending: 'gray'
  };

  // 状态显示映射
  const statusDisplay: Record<string, string> = {
    submitted: '待评分',
    graded: '已评分',
    partial: '部分评分',
    pending: '待提交'
  };

  // 列配置
  const columns: ColumnType<Score>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '用户ID',
      dataIndex: 'user_id',
      key: 'user_id',
      width: 100
    },
    {
      title: '答题卡ID',
      dataIndex: 'answer_sheet_id',
      key: 'answer_sheet_id',
      width: 120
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
      dataIndex: 'total_score',
      key: 'total_score',
      render: (score: number) => (
        <Text strong style={{ fontSize: 16, color: '#1890ff' }}>{score}</Text>
      )
    },
    {
      title: '评分人',
      dataIndex: 'scored_by',
      key: 'scored_by',
      width: 100
    },
    {
      title: '评分时间',
      dataIndex: 'scored_at',
      key: 'scored_at',
      render: (time: string | undefined) => time ? new Date(time).toLocaleString() : '未评分'
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (time: string) => new Date(time).toLocaleString()
    },
    {
      title: '操作',
      key: 'action',
      render: (_: void, record: Score) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => handleViewAnswerSheet(record)}
          >
            查看
          </Button>
          {record.status !== 'completed' && (
            <Button
              type="primary"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleStartScoring(record)}
            >
              评分
            </Button>
          )}
          <Button
            icon={<DownloadOutlined />}
            size="small"
            onClick={() => {
              message.info(`下载答题卡: ${record.id}`);
            }}
          >
            下载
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
              <CheckCircleOutlined style={{ fontSize: 24 }} />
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
              评分管理
            </Title>
          </div>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            管理学生答题卡评分，包括查看、评分和导出功能
          </Text>
        </div>
        <Space size="middle">
          <Button
            type="primary"
            icon={<CalculatorOutlined />}
            onClick={() => {
              message.info('批量评分功能开发中...');
            }}
            style={{ 
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)',
              padding: '0 24px'
            }}
          >
            批量评分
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
            placeholder="搜索学生姓名、学号或考试名称"
            prefix={<SearchOutlined style={{ color: '#999' }} />}
            style={{ 
              width: '300px',
              borderRadius: '8px'
            }}
            size="large"
          />
          <Select
            placeholder="按状态筛选"
            style={{ width: '180px', borderRadius: '8px' }}
            value={statusFilter}
            onChange={setStatusFilter}
            size="large"
          >
            <Option value="">全部状态</Option>
            {Object.entries(statusDisplay).map(([value, label]) => (
              <Option key={value} value={value}>{label}</Option>
            ))}
          </Select>
          <Button 
            type="primary" 
            onClick={fetchAnswerSheets} 
            loading={loading}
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

      {/* 成绩列表表格 */}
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
          dataSource={answerSheets}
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

      {/* 答题卡详情弹窗 */}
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
              <EyeOutlined />
            </div>
            <span style={{ fontWeight: 600, fontSize: '16px' }}>
              成绩详情 - 用户ID: {selectedSheet?.user_id} - 答题卡ID: {selectedSheet?.answer_sheet_id}
            </span>
          </Space>
        }
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        width={800}
        style={{
          borderRadius: '12px',
        }}
        modalRender={(modal) => (
          <div style={{ borderRadius: '12px', overflow: 'hidden' }}>{modal}</div>
        )}
      >
        {selectedSheet && (
          <div style={{ padding: '0 8px' }}>
            {/* 基本信息卡片 */}
            <Card 
              size="small" 
              title={<span style={{ fontSize: '14px', fontWeight: 600 }}>基本信息</span>} 
              bordered={false}
              style={{ marginBottom: 20 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%' }}>
                <div>
                  <div style={{ marginBottom: '12px' }}>
                    <Text strong style={{ fontSize: '13px', color: '#666', marginBottom: '4px', display: 'block' }}>成绩ID</Text>
                    <Text style={{ fontSize: '15px', fontWeight: 500 }}>{selectedSheet.id}</Text>
                  </div>
                  <div>
                    <Text strong style={{ fontSize: '13px', color: '#666', marginBottom: '4px', display: 'block' }}>用户ID</Text>
                    <Text style={{ fontSize: '15px', fontWeight: 500 }}>{selectedSheet.user_id}</Text>
                  </div>
                </div>
                <div>
                  <div style={{ marginBottom: '12px' }}>
                    <Text strong style={{ fontSize: '13px', color: '#666', marginBottom: '4px', display: 'block' }}>答题卡ID</Text>
                    <Text style={{ fontSize: '15px', fontWeight: 500 }}>{selectedSheet.answer_sheet_id}</Text>
                  </div>
                  <div>
                    <Text strong style={{ fontSize: '13px', color: '#666', marginBottom: '4px', display: 'block' }}>状态</Text>
                    <Tag color={statusColors[selectedSheet.status]}>{statusDisplay[selectedSheet.status]}</Tag>
                  </div>
                </div>
              </div>
              
              {/* 得分信息 */}
              <div 
                style={{
                  marginTop: '20px',
                  padding: '20px',
                  background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e9f2 100%)',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <Text style={{ fontSize: '14px', color: '#666' }}>总得分</Text>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                    <Text strong style={{ fontSize: '32px', color: '#1890ff', fontWeight: 600 }}>
                      {selectedSheet.total_score}
                    </Text>
                    <Text style={{ fontSize: '16px', color: '#666' }}>/ 100</Text>
                  </div>
                </div>
                
                <div style={{ textAlign: 'right' }}>
                  {selectedSheet.scored_at && selectedSheet.scored_by && (
                    <>
                      <div style={{ marginBottom: '8px' }}>
                        <Text strong style={{ fontSize: '13px', color: '#666' }}>评分人</Text>
                        <div style={{ fontSize: '15px', fontWeight: 500 }}>{selectedSheet.scored_by}</div>
                      </div>
                      <div>
                        <Text strong style={{ fontSize: '13px', color: '#666' }}>评分时间</Text>
                        <div style={{ fontSize: '14px' }}>{new Date(selectedSheet.scored_at).toLocaleString()}</div>
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              {/* 创建时间 */}
              <div style={{ marginTop: '16px' }}>
                <Text strong style={{ fontSize: '13px', color: '#666', marginBottom: '4px', display: 'block' }}>创建时间</Text>
                <Text style={{ fontSize: '14px' }}>{new Date(selectedSheet.created_at).toLocaleString()}</Text>
              </div>
            </Card>
            
            {/* 成绩详情卡片 */}
            <Card 
              size="small" 
              title={<span style={{ fontSize: '14px', fontWeight: 600 }}>成绩详情</span>} 
              bordered={false}
            >
              <div 
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: '40px 0',
                  color: '#999',
                  textAlign: 'center'
                }}
              >
                <div>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
                  <Text type="secondary" style={{ fontSize: '14px' }}>
                    成绩详情内容将在后续版本中完善，包含学生的具体作答情况和评分细节。
                  </Text>
                </div>
              </div>
            </Card>
          </div>
        )}
      </Modal>

      {/* 评分弹窗 */}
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
              <EditOutlined />
            </div>
            <span style={{ fontWeight: 600, fontSize: '16px' }}>
              评分 - 用户ID: {selectedSheet?.user_id} - 答题卡ID: {selectedSheet?.answer_sheet_id}
            </span>
          </Space>
        }
        open={scoringVisible}
        onCancel={() => {
          setScoringVisible(false);
          form.resetFields();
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
        {selectedSheet && (
          <div style={{ padding: '0 8px' }}>
            {/* 基本信息卡片 */}
            <Card 
              size="small" 
              title={<span style={{ fontSize: '14px', fontWeight: 600 }}>基本信息</span>} 
              bordered={false}
              style={{ marginBottom: 20 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%' }}>
                <div>
                  <div style={{ marginBottom: '12px' }}>
                    <Text strong style={{ fontSize: '13px', color: '#666', marginBottom: '4px', display: 'block' }}>成绩ID</Text>
                    <Text style={{ fontSize: '15px', fontWeight: 500 }}>{selectedSheet.id}</Text>
                  </div>
                  <div>
                    <Text strong style={{ fontSize: '13px', color: '#666', marginBottom: '4px', display: 'block' }}>用户ID</Text>
                    <Text style={{ fontSize: '15px', fontWeight: 500 }}>{selectedSheet.user_id}</Text>
                  </div>
                </div>
                <div>
                  <div style={{ marginBottom: '12px' }}>
                    <Text strong style={{ fontSize: '13px', color: '#666', marginBottom: '4px', display: 'block' }}>答题卡ID</Text>
                    <Text style={{ fontSize: '15px', fontWeight: 500 }}>{selectedSheet.answer_sheet_id}</Text>
                  </div>
                  <div>
                    <Text strong style={{ fontSize: '13px', color: '#666', marginBottom: '4px', display: 'block' }}>当前得分</Text>
                    <Text style={{ fontSize: '15px', fontWeight: 500, color: '#1890ff' }}>{selectedSheet.total_score}</Text>
                  </div>
                </div>
              </div>
              
              {/* 创建时间 */}
              <div style={{ marginTop: '16px' }}>
                <Text strong style={{ fontSize: '13px', color: '#666', marginBottom: '4px', display: 'block' }}>创建时间</Text>
                <Text style={{ fontSize: '14px' }}>{new Date(selectedSheet.created_at).toLocaleString()}</Text>
              </div>
            </Card>
            
            {/* 评分表单 */}
            <Card 
              size="small" 
              title={<span style={{ fontSize: '14px', fontWeight: 600 }}>评分信息</span>} 
              bordered={false}
            >
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSaveScoring}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                  <Form.Item
                    name="score"
                    label="总得分"
                    rules={[{ required: true, message: '请输入总得分!' }, { min: 0, message: '得分不能为负数!' }]}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <InputNumber
                        style={{ flex: 1, borderRadius: '8px', height: 40 }}
                        min={0}
                        max={100}
                        placeholder="请输入得分"
                        size="large"
                      />
                      <Text style={{ fontSize: '14px', color: '#666' }}>/ 100</Text>
                    </div>
                  </Form.Item>
                  
                  <Form.Item
                    name="correct_count"
                    label="正确题数"
                    rules={[{ required: true, message: '请输入正确题数!' }, { min: 0, message: '正确题数不能为负数!' }]}
                  >
                    <InputNumber
                      style={{ width: '100%', borderRadius: '8px', height: 40 }}
                      min={0}
                      placeholder="请输入正确题数"
                      size="large"
                    />
                  </Form.Item>
                </div>
                
                <Form.Item
                  name="wrong_count"
                  label="错误题数"
                  rules={[{ required: true, message: '请输入错误题数!' }, { min: 0, message: '错误题数不能为负数!' }]}
                  style={{ marginBottom: '20px' }}
                >
                  <InputNumber
                    style={{ width: '100%', borderRadius: '8px', height: 40 }}
                    min={0}
                    placeholder="请输入错误题数"
                    size="large"
                  />
                </Form.Item>
                
                <Form.Item
                  name="comments"
                  label="评分评语"
                >
                  <TextArea 
                    placeholder="请输入评分评语"
                    rows={4}
                    size="large"
                    style={{ borderRadius: '8px' }}
                  />
                </Form.Item>
                
                <Form.Item 
                  style={{ 
                    textAlign: 'right', 
                    marginTop: 24,
                    paddingTop: 16,
                    borderTop: '1px solid #f0f0f0'
                  }}
                >
                  <Space size="middle">
                    <Button 
                      size="large"
                      onClick={() => {
                        setScoringVisible(false);
                        form.resetFields();
                      }}
                      style={{ borderRadius: '8px', padding: '0 24px' }}
                    >
                      取消
                    </Button>
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      loading={loading}
                      icon={<SaveOutlined />}
                      size="large"
                      style={{ 
                        borderRadius: '8px', 
                        padding: '0 32px',
                        boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)'
                      }}
                    >
                      保存评分
                    </Button>
                  </Space>
                </Form.Item>
              </Form>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Scoring;