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
  UsergroupAddOutlined
} from '@ant-design/icons';

// 本地类型定义，因为types.ts文件不存在
type Permission = {
  id: number;
  name: string;
  description: string;
  created_at: string;
};

type Role = {
  id: number;
  name: string;
  description: string;
  permissions: string[];
  created_at: string;
};

// 角色表单数据类型
type RoleFormData = Omit<Role, 'id' | 'created_at'>;

const { Title, Text } = Typography;
const { Option } = Select;

const RoleManagement: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [form] = Form.useForm();

  // 获取角色列表
  const fetchRoles = useCallback(async () => {
    try {
      setLoading(true);
      
      // 模拟角色数据
      const mockRoles: Role[] = [
        {
          id: 1,
          name: 'admin',
          description: '系统管理员，拥有所有权限',
          permissions: ['user:read', 'user:write', 'role:read', 'role:write', 'permission:read', 'permission:write', 'question:read', 'question:write', 'answer_sheet:read', 'answer_sheet:write', 'scoring:read', 'scoring:write'],
          created_at: new Date().toISOString()
        },
        {
          id: 2,
          name: 'teacher',
          description: '教师角色，拥有教学相关权限',
          permissions: ['question:read', 'question:write', 'answer_sheet:read', 'answer_sheet:write', 'scoring:read', 'scoring:write'],
          created_at: new Date().toISOString()
        },
        {
          id: 3,
          name: 'student',
          description: '学生角色，拥有答题相关权限',
          permissions: ['question:read', 'answer_sheet:read', 'answer_sheet:write'],
          created_at: new Date().toISOString()
        }
      ];

      // 模拟权限数据
      const mockPermissions: Permission[] = [
        { id: 1, name: 'user:read', description: '查看用户', created_at: new Date().toISOString() },
        { id: 2, name: 'user:write', description: '创建/编辑用户', created_at: new Date().toISOString() },
        { id: 3, name: 'role:read', description: '查看角色', created_at: new Date().toISOString() },
        { id: 4, name: 'role:write', description: '创建/编辑角色', created_at: new Date().toISOString() },
        { id: 5, name: 'permission:read', description: '查看权限', created_at: new Date().toISOString() },
        { id: 6, name: 'permission:write', description: '创建/编辑权限', created_at: new Date().toISOString() },
        { id: 7, name: 'question:read', description: '查看题目', created_at: new Date().toISOString() },
        { id: 8, name: 'question:write', description: '创建/编辑题目', created_at: new Date().toISOString() },
        { id: 9, name: 'answer_sheet:read', description: '查看答题卡', created_at: new Date().toISOString() },
        { id: 10, name: 'answer_sheet:write', description: '提交答案', created_at: new Date().toISOString() },
        { id: 11, name: 'scoring:read', description: '查看成绩', created_at: new Date().toISOString() },
        { id: 12, name: 'scoring:write', description: '评分', created_at: new Date().toISOString() }
      ];
      
      // 模拟API调用
      setTimeout(() => {
        setRoles(mockRoles);
        setPermissions(mockPermissions);
        setLoading(false);
      }, 1000);
    } catch (error) {
      message.error('获取角色列表失败');
      console.error('Fetch roles error:', error);
      setLoading(false);
    }
  }, []);

  // 初始化时获取角色列表
  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  // 处理添加角色
  const handleAddRole = () => {
    setEditingRole(null);
    form.resetFields();
    setVisible(true);
  };

  // 处理编辑角色
  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    form.setFieldsValue(role);
    setVisible(true);
  };

  // 处理删除角色
  const handleDeleteRole = async (id: number) => {
    try {
      setLoading(true);
      // 调用API删除角色
      // await roleApi.deleteRole(id);
      
      // 模拟API调用
      setTimeout(() => {
        setRoles(roles.filter(role => role.id !== id));
        message.success('删除角色成功');
        setLoading(false);
      }, 800);
    } catch (error) {
      message.error('删除角色失败');
      console.error('Delete role error:', error);
      setLoading(false);
    }
  };

  // 保存角色（添加或编辑）
  const handleSaveRole = async (values: RoleFormData) => {
    try {
      setLoading(true);
      
      // 模拟API调用
      setTimeout(() => {
        if (editingRole) {
          // 编辑角色
          const updatedRoles = roles.map(role => 
            role.id === editingRole.id ? { ...role, ...values } : role
          );
          setRoles(updatedRoles);
          message.success('更新角色成功');
        } else {
          // 添加角色
          const newRole: Role = {
            id: roles.length + 1,
            ...values,
            created_at: new Date().toISOString()
          };
          setRoles([...roles, newRole]);
          message.success('添加角色成功');
        }
        setVisible(false);
        setLoading(false);
      }, 1000);
    } catch (error) {
      message.error(editingRole ? '更新角色失败' : '添加角色失败');
      console.error('Save role error:', error);
      setLoading(false);
    }
  };

  // 列配置
  const columns: ColumnType<Role>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '角色名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <Text strong>{name === 'admin' ? '管理员' : name === 'teacher' ? '教师' : name === 'student' ? '学生' : name}</Text>
      )
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true
    },
    {
      title: '权限数量',
      dataIndex: 'permissions',
      key: 'permissions_count',
      render: (permissions: string[]) => permissions.length
    },
    {
      title: '权限列表',
      dataIndex: 'permissions',
      key: 'permissions',
      render: (permissions: string[]) => (
        <Space wrap>
          {permissions.slice(0, 5).map(permission => (
            <Tag key={permission} color="blue">
              {permission}
            </Tag>
          ))}
          {permissions.length > 5 && (
            <Tag color="gray">
              +{permissions.length - 5}
            </Tag>
          )}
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
      render: (_: void, record: Role) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditRole(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个角色吗？"
            onConfirm={() => handleDeleteRole(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              danger
              icon={<DeleteOutlined />}
              size="small"
              disabled={record.name === 'admin'} // 禁止删除管理员角色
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
              <UsergroupAddOutlined style={{ fontSize: 24 }} />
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
              角色管理
            </Title>
          </div>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            管理系统角色，包括添加、编辑、删除角色和分配权限
          </Text>
        </div>
        <Space size="middle">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddRole}
            loading={loading}
            size="large"
            style={{ 
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)',
              padding: '0 24px'
            }}
          >
            添加角色
          </Button>
        </Space>
      </div>

      {/* 角色列表表格 */}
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
          dataSource={roles}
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

      {/* 角色编辑弹窗 */}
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
              {editingRole ? <EditOutlined /> : <PlusOutlined />}
            </div>
            <span style={{ fontWeight: 600, fontSize: '16px' }}>
              {editingRole ? '编辑角色' : '添加角色'}
            </span>
          </Space>
        }
        open={visible}
        onCancel={() => {
          setVisible(false);
          form.resetFields();
          setEditingRole(null);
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
          onFinish={handleSaveRole}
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
              name="name"
              label="角色名称"
              rules={[
                { required: true, message: '请输入角色名称!' },
                { min: 2, max: 20, message: '角色名称长度必须在2到20个字符之间!' }
              ]}
              style={{ marginBottom: 20 }}
            >
              <Input 
                placeholder="请输入角色名称，如：admin, teacher, student" 
                size="large"
                style={{ borderRadius: '8px', height: 40 }}
              />
            </Form.Item>

            <Form.Item
              name="description"
              label="角色描述"
              rules={[
                { required: true, message: '请输入角色描述!' },
                { min: 5, max: 200, message: '角色描述长度必须在5到200个字符之间!' }
              ]}
            >
              <Input.TextArea 
                placeholder="请输入角色描述" 
                rows={3}
                size="large"
                style={{ borderRadius: '8px' }}
              />
            </Form.Item>
          </Card>

          {/* 权限分配卡片 */}
          <Card 
            size="small" 
            title={<span style={{ fontSize: '14px', fontWeight: 600 }}>权限分配</span>} 
            bordered={false}
          >
            <Form.Item
              name="permissions"
              label="权限列表"
              rules={[{ required: true, message: '请选择至少一个权限!' }]}
            >
              <Select
                mode="multiple"
                placeholder="请选择权限"
                style={{ width: '100%', borderRadius: '8px' }}
                maxTagCount={5}
                size="large"
                maxTagTextLength={20}
              >
                {permissions.map(permission => (
                  <Option key={permission.id} value={permission.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 500 }}>{permission.name}</span>
                      <span style={{ fontSize: '12px', color: '#666' }}>{permission.description}</span>
                    </div>
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Card>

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
                  setEditingRole(null);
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

export default RoleManagement;