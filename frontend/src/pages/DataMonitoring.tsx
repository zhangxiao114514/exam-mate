import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Progress,
  Table,
  Tag,
  Button,
  Select,
  DatePicker,
  Space,
  Statistic
} from 'antd';
import {
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined,
  UserOutlined,
  BookOutlined,
  SolutionOutlined,
  EyeOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined
} from '@ant-design/icons';
import type { ColumnType } from 'antd/es/table';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

// 模拟数据类型定义
interface StatData {
  key: string;
  name: string;
  value: number;
  change: number;
  icon: React.ReactNode;
  color: string;
  unit: string;
}

interface ActivityLog {
  id: number;
  user: string;
  action: string;
  module: string;
  time: string;
  ip: string;
  status: 'success' | 'failed';
}

const DataMonitoring: React.FC = () => {
  // 状态管理
  const [statData, setStatData] = useState<StatData[]>([]);
  const [loading, setLoading] = useState(false);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [chartType, setChartType] = useState('bar');

  // 获取统计数据
  const fetchStatData = useCallback(async () => {
    try {
      setLoading(true);
      
      // 模拟统计数据
      const mockStatData: StatData[] = [
        {
          key: 'users',
          name: '总用户数',
          value: 1280,
          change: 12.5,
          icon: <UserOutlined />,
          color: '#1890ff',
          unit: '人'
        },
        {
          key: 'questions',
          name: '题目总数',
          value: 5600,
          change: 8.3,
          icon: <BookOutlined />,
          color: '#52c41a',
          unit: '道'
        },
        {
          key: 'answerSheets',
          name: '答题卡总数',
          value: 32400,
          change: 15.2,
          icon: <SolutionOutlined />,
          color: '#faad14',
          unit: '份'
        },
        {
          key: 'visits',
          name: '今日访问量',
          value: 5680,
          change: -3.2,
          icon: <EyeOutlined />,
          color: '#f5222d',
          unit: '次'
        }
      ];

      // 模拟活跃日志数据
      const mockActivityLogs: ActivityLog[] = [
        { id: 1, user: 'admin', action: '登录', module: '系统', time: '2023-10-01 10:30:45', ip: '192.168.1.1', status: 'success' },
        { id: 2, user: 'teacher1', action: '创建题目', module: '题库', time: '2023-10-01 10:28:30', ip: '192.168.1.2', status: 'success' },
        { id: 3, user: 'student100', action: '提交答题卡', module: '考试', time: '2023-10-01 10:25:15', ip: '192.168.1.3', status: 'success' },
        { id: 4, user: 'admin', action: '编辑角色', module: '权限管理', time: '2023-10-01 10:20:00', ip: '192.168.1.1', status: 'success' },
        { id: 5, user: 'teacher2', action: '查看成绩', module: '成绩管理', time: '2023-10-01 10:18:45', ip: '192.168.1.4', status: 'success' },
        { id: 6, user: 'student50', action: '登录', module: '系统', time: '2023-10-01 10:15:30', ip: '192.168.1.5', status: 'failed' },
        { id: 7, user: 'teacher3', action: '删除题目', module: '题库', time: '2023-10-01 10:12:15', ip: '192.168.1.6', status: 'success' },
        { id: 8, user: 'student200', action: '开始考试', module: '考试', time: '2023-10-01 10:10:00', ip: '192.168.1.7', status: 'success' }
      ];
      
      // 模拟API调用
      setTimeout(() => {
        setStatData(mockStatData);
        setActivityLogs(mockActivityLogs);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Fetch statistics error:', error);
      setLoading(false);
    }
  }, []);

  // 初始化时获取数据
  useEffect(() => {
    fetchStatData();
  }, [fetchStatData]);

  // 处理图表类型变化
  const handleChartTypeChange = (value: string) => {
    setChartType(value);
  };

  // 活动日志列配置
  const activityColumns: ColumnType<ActivityLog>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '用户',
      dataIndex: 'user',
      key: 'user',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action'
    },
    {
      title: '模块',
      dataIndex: 'module',
      key: 'module',
      render: (text: string) => (
        <Tag color="blue">{text}</Tag>
      )
    },
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time'
    },
    {
      title: 'IP地址',
      dataIndex: 'ip',
      key: 'ip'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'success' ? 'green' : 'red'}>
          {status === 'success' ? '成功' : '失败'}
        </Tag>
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
              <BarChartOutlined style={{ fontSize: 24 }} />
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
              数据监控
            </Title>
          </div>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            实时监控系统数据，包括用户、题目、答题卡和访问量等关键指标
          </Text>
        </div>
        <Space size="middle">
          <RangePicker 
            placeholder={['开始日期', '结束日期']}
            style={{ 
              width: 320, 
              borderRadius: '8px',
              height: 40
            }}
          />
          <Button 
            type="primary" 
            icon={<LineChartOutlined />} 
            onClick={fetchStatData}
            loading={loading}
            size="large"
            style={{ 
              borderRadius: '8px',
              padding: '0 24px',
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)'
            }}
          >
            刷新数据
          </Button>
        </Space>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statData.map(item => (
          <Col xs={24} sm={12} md={6} key={item.key}>
            <Card 
              bordered={false} 
              hoverable
              style={{
                borderRadius: '12px',
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
                transition: 'all 0.3s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Text type="secondary" style={{ fontSize: 14 }}>{item.name}</Text>
                  <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline' }}>
                    <Statistic
                      value={item.value}
                      valueStyle={{ color: item.color, fontSize: 28, fontWeight: 'bold' }}
                      suffix={item.unit}
                    />
                    <Text
                      style={{
                        marginLeft: 8,
                        fontSize: 14,
                        color: item.change > 0 ? '#52c41a' : '#f5222d'
                      }}
                    >
                      {item.change > 0 ? (
                        <><ArrowUpOutlined /> {item.change}%</>
                      ) : (
                        <><ArrowDownOutlined /> {Math.abs(item.change)}%</>
                      )}
                    </Text>
                  </div>
                </div>
                <div style={{ 
                  width: 64, 
                  height: 64, 
                  borderRadius: '12px', 
                  backgroundColor: `${item.color}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: item.color,
                  fontSize: 28
                }}>
                  {item.icon}
                </div>
              </div>
              <div style={{ marginTop: 16 }}>
                <Progress 
                  percent={Math.min(100, (item.value / 10000) * 100)} 
                  strokeColor={item.color} 
                  size="small" 
                  showInfo={false}
                  style={{ backgroundColor: '#f0f0f0' }}
                />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 图表区域 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {/* 柱状图/折线图 */}
        <Col xs={24} lg={16}>
          <Card 
            title={
              <Space>
                {chartType === 'bar' ? <BarChartOutlined /> : <LineChartOutlined />}
                <span style={{ fontWeight: 600 }}>系统增长趋势</span>
                <Select
                  value={chartType}
                  onChange={handleChartTypeChange}
                  style={{ width: 120, marginLeft: 16 }}
                  size="large"
                >
                  <Option value="bar">柱状图</Option>
                  <Option value="line">折线图</Option>
                </Select>
              </Space>
            }
            bordered={false}
            style={{
              borderRadius: '12px',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)'
            }}
          >
            <div style={{ 
              height: 300, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              backgroundColor: '#fafafa', 
              borderRadius: '8px',
              border: '1px dashed #d9d9d9'
            }}>
              <div style={{ textAlign: 'center', color: '#999' }}>
                <BarChartOutlined style={{ fontSize: 48, marginBottom: 16, color: '#1890ff' }} />
                <div style={{ fontSize: 16, marginBottom: 8 }}>图表组件 - {chartType === 'bar' ? '柱状图' : '折线图'}</div>
                <div style={{ fontSize: 14 }}>系统增长趋势数据展示</div>
              </div>
              {/* 实际项目中可以使用 ECharts 或 Ant Design Charts 实现图表 */}
              {/* <BarChart data={mockChartData} /> 或 <LineChart data={mockChartData} /> */}
            </div>
          </Card>
        </Col>

        {/* 饼图 */}
        <Col xs={24} lg={8}>
          <Card 
            title={
              <Space>
                <PieChartOutlined />
                <span style={{ fontWeight: 600 }}>用户角色分布</span>
              </Space>
            }
            bordered={false}
            style={{
              borderRadius: '12px',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)'
            }}
          >
            <div style={{ 
              height: 300, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              backgroundColor: '#fafafa', 
              borderRadius: '8px',
              border: '1px dashed #d9d9d9'
            }}>
              <div style={{ textAlign: 'center', color: '#999' }}>
                <PieChartOutlined style={{ fontSize: 48, marginBottom: 16, color: '#52c41a' }} />
                <div style={{ fontSize: 16, marginBottom: 8 }}>图表组件 - 饼图</div>
                <div style={{ fontSize: 14 }}>用户角色分布数据展示</div>
              </div>
              {/* 实际项目中可以使用 ECharts 或 Ant Design Charts 实现图表 */}
              {/* <PieChart data={mockPieData} /> */}
            </div>
          </Card>
        </Col>
      </Row>

      {/* 最近活动日志 */}
      <Card 
        title={
          <Space>
            <EyeOutlined />
            <span style={{ fontWeight: 600 }}>最近活动日志</span>
          </Space>
        }
        bordered={false}
        style={{
          borderRadius: '12px',
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
          border: 'none'
        }}
      >
        <Table
          columns={activityColumns}
          dataSource={activityLogs}
          rowKey="id"
          pagination={{ 
            pageSize: 8,
            showSizeChanger: true,
            pageSizeOptions: ['8', '16', '32'],
            showTotal: (total) => `共 ${total} 条记录`
          }}
          scroll={{ x: 1200 }}
          loading={loading}
          size="middle"
        />
      </Card>
    </div>
  );
};

export default DataMonitoring;