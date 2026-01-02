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
  Modal,
  Form,
  Popconfirm
} from 'antd';
import {
  TeamOutlined,
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UserAddOutlined,
  DownloadOutlined
} from '@ant-design/icons';
import type { ColumnType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Option } = Select;

// 本地Class类型定义
interface Class {
  id: number;
  name: string;
  grade: string;
  teacher: string;
  student_count: number;
  status: 'active' | 'inactive';
  description: string;
  created_at: string;
  updated_at: string;
}

// 班级表单数据类型
type ClassFormData = Omit<Class, 'id' | 'student_count' | 'created_at' | 'updated_at'>;

const ClassManagement: React.FC = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [form] = Form.useForm();

  // 模拟班级数据
  const mockClasses: Class[] = [
    {
      id: 1,
      name: '高一(1)班',
      grade: '高一',
      teacher: '张老师',
      student_count: 45,
      status: 'active',
      description: '普通班',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 2,
      name: '高一(2)班',
      grade: '高一',
      teacher: '李老师',
      student_count: 43,
      status: 'active',
      description: '重点班',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 3,
      name: '高二(1)班',
      grade: '高二',
      teacher: '王老师',
      student_count: 42,
      status: 'active',
      description: '普通班',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 4,
      name: '高二(2)班',
      grade: '高二',
      teacher: '赵老师',
      student_count: 44,
      status: 'active',
      description: '重点班',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  // 获取班级列表
  const fetchClasses = useCallback(async () => {
    try {
      setLoading(true);
      // 调用API获取班级列表
      // const data = await classApi.getClasses();
      // setClasses(data);
      
      // 模拟API调用
      setTimeout(() => {
        setClasses(mockClasses);
        setLoading(false);
      }, 1000);
    } catch (error) {
      message.error('获取班级列表失败');
      console.error('Fetch classes error:', error);
      setLoading(false);
    }
  }, []);

  // 初始化时获取班级列表
  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  // 处理添加班级
  const handleAddClass = () => {
    setEditingClass(null);
    form.resetFields();
    setVisible(true);
  };

  // 处理编辑班级
  const handleEditClass = (cls: Class) => {
    setEditingClass(cls);
    form.setFieldsValue(cls);
    setVisible(true);
  };

  // 处理删除班级
  const handleDeleteClass = async (id: number) => {
    try {
      setLoading(true);
      // 调用API删除班级
      // await classApi.deleteClass(id);
      
      // 模拟API调用
      setTimeout(() => {
        setClasses(classes.filter(cls => cls.id !== id));
        setLoading(false);
        message.success('删除班级成功');
      }, 800);
    } catch (error) {
      message.error('删除班级失败');
      console.error('Delete class error:', error);
      setLoading(false);
    }
  };

  // 处理保存班级（添加或编辑）
  const handleSaveClass = async (values: ClassFormData) => {
    try {
      setLoading(true);
      // 调用API保存班级
      // const data = editingClass ? await classApi.updateClass(editingClass.id, values) : await classApi.createClass(values);
      
      // 模拟API调用
      setTimeout(() => {
        if (editingClass) {
          // 编辑班级
          const updatedClasses = classes.map(cls => {
            if (cls.id === editingClass.id) {
              return {
                ...cls,
                ...values,
                updated_at: new Date().toISOString()
              };
            }
            return cls;
          });
          setClasses(updatedClasses);
        } else {
          // 添加班级
          const newClass: Class = {
            id: classes.length + 1,
            ...values,
            student_count: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          setClasses([...classes, newClass]);
        }
        setVisible(false);
        setLoading(false);
        message.success(editingClass ? '更新班级成功' : '添加班级成功');
      }, 1000);
    } catch (error) {
      message.error(editingClass ? '更新班级失败' : '添加班级失败');
      console.error('Save class error:', error);
      setLoading(false);
    }
  };

  // 查看班级详情
  const handleViewClass = (cls: Class) => {
    message.info(`查看班级详情: ${cls.name}`);
    // 实际项目中打开详情弹窗或跳转到详情页
  };

  // 状态标签映射
  const statusLabels: Record<string, string> = {
    active: '活跃',
    inactive: '停用'
  };

  // 状态颜色映射
  const statusColors: Record<string, string> = {
    active: 'green',
    inactive: 'red'
  };

  // 列配置
  const columns: ColumnType<Class>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '班级名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <Text strong>{name}</Text>
      )
    },
    {
      title: '年级',
      dataIndex: 'grade',
      key: 'grade',
      render: (grade: string) => (
        <Tag color="blue">{grade}</Tag>
      )
    },
    {
      title: '班主任',
      dataIndex: 'teacher',
      key: 'teacher'
    },
    {
      title: '学生人数',
      dataIndex: 'student_count',
      key: 'student_count',
      render: (count: number) => (
        <Text strong>{count}</Text>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={statusColors[status]}>{statusLabels[status]}</Tag>
      )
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
      render: (_: void, record: Class) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => handleViewClass(record)}
          >
            查看
          </Button>
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            size="small"
            onClick={() => {
              message.info(`添加学生到班级: ${record.name}`);
            }}
          >
            添加学生
          </Button>
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditClass(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个班级吗？"
            onConfirm={() => handleDeleteClass(record.id)}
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
              <TeamOutlined style={{ fontSize: 24 }} />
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
              班级管理
            </Title>
          </div>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            管理学校班级信息，包括添加、编辑、删除班级和查看班级详情
          </Text>
        </div>
        <Space size="middle">
          <Button
            icon={<DownloadOutlined />}
            onClick={() => {
              message.info('正在导出班级数据...');
            }}
            size="large"
            style={{ 
              borderRadius: '8px',
              padding: '0 24px'
            }}
          >
            导出班级
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddClass}
            loading={loading}
            size="large"
            style={{ 
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)',
              padding: '0 24px'
            }}
          >
            添加班级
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
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          <Input
            placeholder="搜索班级名称或班主任"
            prefix={<SearchOutlined />}
            style={{ 
              width: 300, 
              borderRadius: '8px',
              height: 40
            }}
          />
          <Select
            placeholder="按年级筛选"
            style={{ 
              width: 150, 
              borderRadius: '8px',
              height: 40
            }}
          >
            <Option value="">全部年级</Option>
            <Option value="高一">高一</Option>
            <Option value="高二">高二</Option>
            <Option value="高三">高三</Option>
            <Option value="初一">初一</Option>
            <Option value="初二">初二</Option>
            <Option value="初三">初三</Option>
          </Select>
          <Button 
            type="primary" 
            onClick={fetchClasses} 
            loading={loading}
            size="large"
            style={{ 
              borderRadius: '8px',
              padding: '0 24px',
              height: 40
            }}
          >
            搜索
          </Button>
        </div>
      </Card>

      {/* 班级列表表格 */}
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
          dataSource={classes}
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

      {/* 添加/编辑班级弹窗 */}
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
              {editingClass ? <EditOutlined /> : <PlusOutlined />}
            </div>
            <span style={{ fontWeight: 600, fontSize: '16px' }}>
              {editingClass ? '编辑班级' : '添加班级'}
            </span>
          </Space>
        }
        open={visible}
        onCancel={() => {
          setVisible(false);
          form.resetFields();
          setEditingClass(null);
        }}
        footer={null}
        width={600}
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
          onFinish={handleSaveClass}
          style={{ padding: '0 8px' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <Form.Item
              name="name"
              label="班级名称"
              rules={[{ required: true, message: '请输入班级名称!' }, { max: 50, message: '班级名称不能超过50个字符!' }]}
            >
              <Input 
                placeholder="请输入班级名称，如：高一(1)班" 
                size="large"
                style={{ borderRadius: '8px', height: 40 }}
              />
            </Form.Item>

            <Form.Item
              name="grade"
              label="年级"
              rules={[{ required: true, message: '请选择年级!' }]}
            >
              <Select 
                placeholder="请选择年级"
                size="large"
                style={{ borderRadius: '8px', height: 40 }}
              >
                <Option value="高一">高一</Option>
                <Option value="高二">高二</Option>
                <Option value="高三">高三</Option>
                <Option value="初一">初一</Option>
                <Option value="初二">初二</Option>
                <Option value="初三">初三</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="teacher"
              label="班主任"
              rules={[{ required: true, message: '请输入班主任姓名!' }, { max: 20, message: '班主任姓名不能超过20个字符!' }]}
            >
              <Input 
                placeholder="请输入班主任姓名" 
                size="large"
                style={{ borderRadius: '8px', height: 40 }}
              />
            </Form.Item>

            <Form.Item
              name="status"
              label="状态"
              rules={[{ required: true, message: '请选择班级状态!' }]}
            >
              <Select 
                placeholder="请选择班级状态"
                size="large"
                style={{ borderRadius: '8px', height: 40 }}
              >
                <Option value="active">活跃</Option>
                <Option value="inactive">停用</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item
            name="description"
            label="班级描述"
          >
            <Input.TextArea 
              placeholder="请输入班级描述" 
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
                  setVisible(false);
                  form.resetFields();
                  setEditingClass(null);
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

export default ClassManagement;