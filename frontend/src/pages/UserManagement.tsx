import React, { useState, useEffect, useCallback } from 'react';
import {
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
  Card
} from 'antd';
import type { ColumnType } from 'antd/es/table';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined
} from '@ant-design/icons';

// 本地User类型定义，因为types.ts文件不存在
type User = {
  id: number;
  username: string;
  email: string;
  full_name: string;
  password?: string;
  status: 'active' | 'inactive' | 'suspended';
  roles: string[];
  created_at: string;
};

// 用户表单数据类型
type UserFormData = Omit<User, 'id' | 'created_at'>;

const { Title, Text } = Typography;
const { Option } = Select;

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();

  // 获取用户列表
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      
      // 模拟用户数据
      const mockUsers: User[] = [
        {
          id: 1,
          username: 'admin',
          email: 'admin@example.com',
          full_name: '管理员',
          status: 'active',
          roles: ['admin'],
          created_at: new Date().toISOString()
        },
        {
          id: 2,
          username: 'teacher',
          email: 'teacher@example.com',
          full_name: '教师',
          status: 'active',
          roles: ['teacher'],
          created_at: new Date().toISOString()
        },
        {
          id: 3,
          username: 'student',
          email: 'student@example.com',
          full_name: '学生',
          status: 'active',
          roles: ['student'],
          created_at: new Date().toISOString()
        }
      ];
      
      // 模拟API调用
      setTimeout(() => {
        setUsers(mockUsers);
        setLoading(false);
      }, 1000);
    } catch (error) {
      message.error('获取用户列表失败');
      console.error('Fetch users error:', error);
      setLoading(false);
    }
  }, []);

  // 初始化时获取用户列表
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // 处理添加用户
  const handleAddUser = () => {
    setEditingUser(null);
    form.resetFields();
    setVisible(true);
  };

  // 处理编辑用户
  const handleEditUser = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue(user);
    setVisible(true);
  };

  // 处理删除用户
  const handleDeleteUser = async (id: number) => {
    try {
      setLoading(true);
      // 调用API删除用户
      // await userApi.deleteUser(id);
      
      // 模拟API调用
      setTimeout(() => {
        setUsers(users.filter(user => user.id !== id));
        message.success('删除用户成功');
        setLoading(false);
      }, 800);
    } catch (error) {
      message.error('删除用户失败');
      console.error('Delete user error:', error);
      setLoading(false);
    }
  };

  // 保存用户（添加或编辑）
  const handleSaveUser = async (values: UserFormData) => {
    try {
      setLoading(true);
      
      // 模拟API调用
      setTimeout(() => {
        if (editingUser) {
          // 编辑用户
          const updatedUsers = users.map(user => 
            user.id === editingUser.id ? { ...user, ...values } : user
          );
          setUsers(updatedUsers);
          message.success('更新用户成功');
        } else {
          // 添加用户
          const newUser: User = {
            id: users.length + 1,
            ...values,
            created_at: new Date().toISOString()
          };
          setUsers([...users, newUser]);
          message.success('添加用户成功');
        }
        setVisible(false);
        setLoading(false);
      }, 1000);
    } catch (error) {
      message.error(editingUser ? '更新用户失败' : '添加用户失败');
      console.error('Save user error:', error);
      setLoading(false);
    }
  };

  // 状态标签颜色映射
  const statusColors: Record<string, string> = {
    active: 'green',
    inactive: 'gray',
    suspended: 'red'
  };

  // 列配置
  const columns: ColumnType<User>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      ellipsis: true
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true
    },
    {
      title: '姓名',
      dataIndex: 'full_name',
      key: 'full_name',
      ellipsis: true
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={statusColors[status]}>
          {status === 'active' ? '活跃' : status === 'inactive' ? '禁用' : '暂停'}
        </Tag>
      )
    },
    {
      title: '角色',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: string[]) => (
        <Space>
          {roles.map(role => (
            <Tag key={role} color="blue">
              {role === 'admin' ? '管理员' : role === 'teacher' ? '教师' : '学生'}
            </Tag>
          ))}
        </Space>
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
      render: (_: void, record: User) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditUser(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个用户吗？"
            onConfirm={() => handleDeleteUser(record.id)}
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
              <UserOutlined style={{ fontSize: 24 }} />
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
              用户管理
            </Title>
          </div>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            管理系统用户，包括添加、编辑、删除用户
          </Text>
        </div>
        <Space size="middle">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddUser}
            loading={loading}
            size="large"
            style={{ 
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)',
              padding: '0 24px'
            }}
          >
            添加用户
          </Button>
        </Space>
      </div>

      {/* 用户列表表格 */}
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
          dataSource={users}
          rowKey="id"
          loading={loading}
          pagination={{ 
            pageSize: 10, 
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total) => `共 ${total} 条记录`
          }}
          scroll={{ x: 1200 }}
          style={{ width: '100%' }}
          size="middle"
        />
      </Card>

      {/* 用户编辑弹窗 */}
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
              {editingUser ? <EditOutlined /> : <PlusOutlined />}
            </div>
            <span style={{ fontWeight: 600, fontSize: '16px' }}>
              {editingUser ? '编辑用户' : '添加用户'}
            </span>
          </Space>
        }
        open={visible}
        onCancel={() => {
          setVisible(false);
          form.resetFields();
          setEditingUser(null);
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
          onFinish={handleSaveUser}
          style={{ padding: '0 8px' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <Form.Item
              name="username"
              label="用户名"
              rules={[
                { required: true, message: '请输入用户名!' },
                { min: 4, max: 20, message: '用户名长度必须在4到20个字符之间!' }
              ]}
            >
              <Input 
                placeholder="请输入用户名" 
                size="large"
                style={{ borderRadius: '8px', height: 40 }}
              />
            </Form.Item>

            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { required: true, message: '请输入邮箱!' },
                { type: 'email', message: '请输入有效的邮箱地址!' }
              ]}
            >
              <Input 
                placeholder="请输入邮箱" 
                size="large"
                style={{ borderRadius: '8px', height: 40 }}
              />
            </Form.Item>

            <Form.Item
              name="full_name"
              label="姓名"
              rules={[
                { required: true, message: '请输入姓名!' },
                { min: 2, max: 50, message: '姓名长度必须在2到50个字符之间!' }
              ]}
            >
              <Input 
                placeholder="请输入姓名" 
                size="large"
                style={{ borderRadius: '8px', height: 40 }}
              />
            </Form.Item>

            {!editingUser && (
              <Form.Item
                name="password"
                label="密码"
                rules={[
                  { required: true, message: '请输入密码!' },
                  { min: 6, message: '密码长度不能少于6个字符!' }
                ]}
              >
                <Input.Password 
                  placeholder="请输入密码" 
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                />
              </Form.Item>
            )}
          </div>

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态!' }]}
            style={{ marginBottom: '20px' }}
          >
            <Select 
              placeholder="请选择状态"
              size="large"
              style={{ borderRadius: '8px', height: 40 }}
            >
              <Option value="active">活跃</Option>
              <Option value="inactive">禁用</Option>
              <Option value="suspended">暂停</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="roles"
            label="角色"
            rules={[{ required: true, message: '请选择角色!' }]}
          >
            <Select 
              mode="multiple" 
              placeholder="请选择角色"
              size="large"
              style={{ borderRadius: '8px', height: 40 }}
            >
              <Option value="admin">管理员</Option>
              <Option value="teacher">教师</Option>
              <Option value="student">学生</Option>
            </Select>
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
                  setEditingUser(null);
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

export default UserManagement;