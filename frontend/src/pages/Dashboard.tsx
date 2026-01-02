import React, { useState } from 'react';
import { Card, Typography, Button, Row, Col, Statistic, Space, Avatar, List, Tag, Spin } from 'antd';
import {
  HomeOutlined,
  UserOutlined,
  BookOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ScheduleOutlined,
  TeamOutlined,
  BarChartOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

// 使用CSS变量获取主题色，与AdminLayout保持一致
const themeVars = {
  primaryColor: 'var(--primary-color, #1890ff)',
  successColor: 'var(--success-color, #52c41a)',
  warningColor: 'var(--warning-color, #faad14)',
  dangerColor: 'var(--danger-color, #f5222d)',
  infoColor: 'var(--info-color, #13c2c2)',
  textColor: 'var(--text-color, #333)',
  secondaryColor: 'var(--secondary-color, #666)',
  lightColor: 'var(--background-color, #f0f2f5)',
  borderColor: 'var(--border-color, #e8e8e8)',
  shadow: 'var(--shadow, 0 2px 8px rgba(0, 0, 0, 0.1))',
  borderRadius: 'var(--border-radius, 8px)',
  spacing: {
    xs: 'var(--spacing-xs, 4px)',
    sm: 'var(--spacing-sm, 8px)',
    md: 'var(--spacing-md, 16px)',
    lg: 'var(--spacing-lg, 24px)',
    xl: 'var(--spacing-xl, 32px)'
  }
};

// 统计数据类型
interface StatCardProps {
  id?: string;
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  link?: string;
}

// 统计数据类型定义
interface StatItem {
  id: string;
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  link?: string;
}

// 功能入口数据类型定义
interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  link: string;
  count?: number;
}

// 统计卡片组件 - 使用React.memo优化
const StatCard = React.memo<StatCardProps>(({ title, value, icon, color, trend, link }) => {
  const navigate = useNavigate();
  
  const handleClick = () => {
    if (link) {
      navigate(link);
    }
  };
  
  return (
    <Card
      hoverable
      style={{
        borderRadius: themeVars.borderRadius,
        boxShadow: themeVars.shadow,
        transition: 'all 0.3s ease',
        border: `1px solid ${themeVars.borderColor}`,
        cursor: link ? 'pointer' : 'default'
      }}
      onClick={handleClick}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <Text type="secondary" style={{ fontSize: '14px', marginBottom: themeVars.spacing.xs }}>
            {title}
          </Text>
          <div style={{ margin: `${themeVars.spacing.xs} 0 ${themeVars.spacing.sm} 0` }}>
            <Statistic
              value={value}
              valueStyle={{ color: themeVars.textColor, fontSize: '24px', fontWeight: 600 }}
              suffix={
                trend && (
                  <span style={{
                    fontSize: '12px',
                    marginLeft: themeVars.spacing.xs,
                    color: trend > 0 ? themeVars.successColor : themeVars.dangerColor
                  }}>
                    {trend > 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}{Math.abs(trend)}%
                  </span>
                )
              }
            />
          </div>
        </div>
        <Avatar 
          size={48} 
          icon={icon} 
          style={{ 
            backgroundColor: color,
            boxShadow: `0 2px 8px ${color}33`
          }} 
        />
      </div>
    </Card>
  );
});

// 功能入口卡片组件 - 使用React.memo优化
interface FeatureCardProps {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  link: string;
  count?: number;
}

const FeatureCard = React.memo<FeatureCardProps>(({ title, description, icon, color, link, count }) => {
  const navigate = useNavigate();
  
  const handleClick = () => {
    navigate(link);
  };
  
  return (
    <Card
      hoverable
      style={{
        borderRadius: themeVars.borderRadius,
        boxShadow: themeVars.shadow,
        transition: 'all 0.3s ease',
        border: `1px solid ${themeVars.borderColor}`,
        cursor: 'pointer'
      }}
      onClick={handleClick}
      cover={
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: themeVars.spacing.lg,
          backgroundColor: `${color}0a`,
          borderBottom: `1px solid ${themeVars.borderColor}`,
          borderRadius: `${themeVars.borderRadius} ${themeVars.borderRadius} 0 0`
        }}>
          <Avatar 
            size={64} 
            icon={icon} 
            style={{ backgroundColor: color }}
          />
        </div>
      }
    >
      <Card.Meta
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: 600, fontSize: '16px', color: themeVars.textColor }}>
              {title}
            </span>
            {count && (
              <Tag color={color}>{count}</Tag>
            )}
          </div>
        }
        description={
          <div>
            <Text type="secondary" style={{ fontSize: '14px', lineHeight: '1.6' }}>
              {description}
            </Text>
            <div style={{ marginTop: themeVars.spacing.sm }}>
              <Button type="link" size="small" style={{ padding: 0, color: color, fontWeight: 500 }}>
                查看详情
              </Button>
            </div>
          </div>
        }
      />
    </Card>
  );
});

// 最近活动数据类型
interface ActivityItem {
  id: string;
  title: string;
  description: string;
  user: string;
  time: string;
  type: string;
  color: string;
}

const Dashboard: React.FC = () => {
  // 状态管理
  const [refreshing, setRefreshing] = useState(false);
  
  // 模拟API数据获取
  const fetchDashboardData = async () => {
    setRefreshing(true);
    try {
      // 模拟API请求延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      // 实际项目中，这里会调用API获取最新数据
      // const response = await dashboardApi.getDashboardData();
      // setStatistics(response.statistics);
      // setFeatures(response.features);
      // setRecentActivities(response.recentActivities);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // 初始数据 - 在实际项目中，这些数据会从API获取
  const initialStatistics: StatItem[] = [
    { id: 'users', title: '总用户数', value: 1234, icon: <UserOutlined />, color: themeVars.primaryColor, trend: 15, link: '/users' },
    { id: 'questions', title: '题库数量', value: 567, icon: <BookOutlined />, color: themeVars.successColor, trend: 8, link: '/question-bank' },
    { id: 'exams', title: '考试数量', value: 89, icon: <ScheduleOutlined />, color: themeVars.warningColor, trend: -2, link: '/exam-management' },
    { id: 'answerSheets', title: '答题卡数量', value: 123, icon: <FileTextOutlined />, color: themeVars.infoColor, trend: 10, link: '/answer-sheets' },
    { id: 'scored', title: '已评分数量', value: 456, icon: <CheckCircleOutlined />, color: themeVars.dangerColor, trend: 20, link: '/scoring' },
    { id: 'classes', title: '班级数量', value: 23, icon: <TeamOutlined />, color: '#722ed1', trend: 5, link: '/class-management' }
  ];

  const initialFeatures: FeatureItem[] = [
    {
      id: 'question-bank',
      title: '题库管理',
      description: '创建、编辑和管理题库，支持多种题型和批量操作',
      icon: <BookOutlined />,
      color: themeVars.successColor,
      link: '/question-bank',
      count: 567
    },
    {
      id: 'exam-management',
      title: '考试管理',
      description: '创建考试、管理场次、设置时间和参与人员',
      icon: <ScheduleOutlined />,
      color: themeVars.warningColor,
      link: '/exam-management',
      count: 89
    },
    {
      id: 'answer-sheets',
      title: '答题卡管理',
      description: '生成、分发和收集答题卡，支持在线作答',
      icon: <FileTextOutlined />,
      color: themeVars.infoColor,
      link: '/answer-sheets',
      count: 123
    },
    {
      id: 'scoring',
      title: '评分管理',
      description: '自动评分和人工评分，生成详细的评分报告',
      icon: <CheckCircleOutlined />,
      color: themeVars.dangerColor,
      link: '/scoring',
      count: 456
    }
  ];

  const initialRecentActivities: ActivityItem[] = [
    {
      id: '1',
      title: '创建了新考试',
      description: '数学期中考试 - 高二（1）班',
      user: '张老师',
      time: '2026-01-01 10:30',
      type: 'exam',
      color: themeVars.warningColor
    },
    {
      id: '2',
      title: '添加了新题目',
      description: '新增了50道数学选择题到题库',
      user: '李老师',
      time: '2026-01-01 09:15',
      type: 'question',
      color: themeVars.successColor
    },
    {
      id: '3',
      title: '完成了评分',
      description: '高三（2）班英语考试评分完成',
      user: '王老师',
      time: '2025-12-31 16:45',
      type: 'scoring',
      color: themeVars.dangerColor
    },
    {
      id: '4',
      title: '导入了新用户',
      description: '从CSV导入了30名新学生',
      user: '管理员',
      time: '2025-12-31 14:20',
      type: 'user',
      color: themeVars.primaryColor
    }
  ];

  // 使用useMemo优化数据，避免不必要的重计算
  const statistics = React.useMemo(() => initialStatistics, []);
  const features = React.useMemo(() => initialFeatures, []);
  const recentActivities = React.useMemo(() => initialRecentActivities, []);

  return (
    <div style={{ width: '100%' }}>
      {/* 页面标题 */}
      <div style={{ 
        marginBottom: themeVars.spacing.lg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Title level={3} style={{ margin: 0, color: themeVars.textColor }}>
          <HomeOutlined style={{ marginRight: themeVars.spacing.sm, color: themeVars.primaryColor }} />
          仪表盘
        </Title>
        <Space>
          <Button type="primary" size="middle">
            <BarChartOutlined /> 查看数据报告
          </Button>
          <Button 
            size="middle" 
            icon={<ReloadOutlined spin={refreshing} />}
            onClick={fetchDashboardData}
            loading={refreshing}
          >
            刷新数据
          </Button>
        </Space>
      </div>
      
      {/* 数据加载指示器 */}
      {refreshing && (
        <div style={{ 
          marginBottom: themeVars.spacing.lg, 
          textAlign: 'center'
        }}>
          <Spin tip="正在刷新数据..." />
        </div>
      )}

      {/* 统计卡片 */}
      <Row gutter={[themeVars.spacing.md, themeVars.spacing.md]} style={{ marginBottom: themeVars.spacing.lg }}>
        {statistics.map((stat) => (
          <Col
            key={stat.id as string}
            xs={24}
            sm={12}
            md={8}
            lg={6}
            xl={4}
          >
            <StatCard
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
              trend={stat.trend}
              link={stat.link}
            />
          </Col>
        ))}
      </Row>

      {/* 功能入口和最近活动 */}
      <Row gutter={[themeVars.spacing.md, themeVars.spacing.md]} style={{ marginBottom: themeVars.spacing.lg }}>
        {/* 功能入口 */}
        <Col xs={24} lg={16}>
          <Card
            title={<div style={{ fontWeight: 600, color: themeVars.textColor }}>功能入口</div>}
            bordered={false}
            style={{ 
              borderRadius: themeVars.borderRadius,
              boxShadow: themeVars.shadow,
              border: `1px solid ${themeVars.borderColor}`,
              transition: 'all 0.3s ease'
            }}
          >
            <Row gutter={[themeVars.spacing.md, themeVars.spacing.md]}>
              {features.map((feature) => (
                <Col
                  key={feature.id}
                  xs={24}
                  sm={12}
                  lg={12}
                >
                  <FeatureCard
                    id={feature.id}
                    title={feature.title}
                    description={feature.description}
                    icon={feature.icon}
                    color={feature.color}
                    link={feature.link}
                    count={feature.count}
                  />
                </Col>
              ))}
            </Row>
          </Card>
        </Col>

        {/* 最近活动 */}
        <Col xs={24} lg={8}>
          <Card
            title={<div style={{ fontWeight: 600, color: themeVars.textColor }}>最近活动</div>}
            bordered={false}
            style={{ 
              borderRadius: themeVars.borderRadius,
              boxShadow: themeVars.shadow,
              border: `1px solid ${themeVars.borderColor}`,
              transition: 'all 0.3s ease'
            }}
          >
            <List
              dataSource={recentActivities}
              renderItem={item => (
                <List.Item
                  key={item.id}
                  style={{ 
                    padding: `${themeVars.spacing.sm} 0`,
                    borderBottom: `1px solid ${themeVars.borderColor}`,
                    transition: 'all 0.3s ease'
                  }}
                  actions={[
                    <Link to="#" key="view" style={{ color: item.color }}>
                      查看
                    </Link>
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        size={32} 
                        style={{ backgroundColor: item.color }}
                      >
                        {item.type === 'exam' ? <ScheduleOutlined /> :
                         item.type === 'question' ? <BookOutlined /> :
                         item.type === 'scoring' ? <CheckCircleOutlined /> :
                         <UserOutlined />}
                      </Avatar>
                    }
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 500, color: themeVars.textColor }}>{item.title}</span>
                        <Text type="secondary" style={{ fontSize: '12px' }}>{item.time}</Text>
                      </div>
                    }
                    description={
                      <div>
                        <Text type="secondary" style={{ fontSize: '14px', marginBottom: themeVars.spacing.xs }}>
                          {item.description}
                        </Text>
                        <div style={{ fontSize: '12px', color: item.color, fontWeight: 500 }}>
                          {item.user}
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
              style={{ padding: 0 }}
            />
          </Card>
        </Col>
      </Row>

      {/* 快捷操作 */}
      <Card
        title={<div style={{ fontWeight: 600, color: themeVars.textColor }}>快捷操作</div>}
        bordered={false}
        style={{ 
          borderRadius: themeVars.borderRadius,
          boxShadow: themeVars.shadow,
          border: `1px solid ${themeVars.borderColor}`,
          transition: 'all 0.3s ease'
        }}
      >
        <Row gutter={[themeVars.spacing.md, themeVars.spacing.md]}>
          <Col xs={12} sm={8} md={6} lg={4}>
            <Button type="primary" block size="large" icon={<BookOutlined />}>
              创建题库
            </Button>
          </Col>
          <Col xs={12} sm={8} md={6} lg={4}>
            <Button type="primary" block size="large" icon={<ScheduleOutlined />}>
              创建考试
            </Button>
          </Col>
          <Col xs={12} sm={8} md={6} lg={4}>
            <Button type="primary" block size="large" icon={<FileTextOutlined />}>
              生成答题卡
            </Button>
          </Col>
          <Col xs={12} sm={8} md={6} lg={4}>
            <Button type="primary" block size="large" icon={<UserOutlined />}>
              导入用户
            </Button>
          </Col>
          <Col xs={12} sm={8} md={6} lg={4}>
            <Button type="primary" block size="large" icon={<TeamOutlined />}>
              创建班级
            </Button>
          </Col>
          <Col xs={12} sm={8} md={6} lg={4}>
            <Button type="primary" block size="large" icon={<CheckCircleOutlined />}>
              开始评分
            </Button>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default Dashboard;