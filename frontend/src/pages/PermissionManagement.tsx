import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Typography,
  message,
  Popconfirm,
  Tabs,
  Select,
  Card
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  LockOutlined,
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

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

const PermissionManagement: React.FC = () => {
  // 权限管理状态
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
  const [form] = Form.useForm();

  // 角色权限分配状态
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [rolePermissions, setRolePermissions] = useState<string[]>([]);
  const [assignVisible, setAssignVisible] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);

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

  // 获取权限列表
  const fetchPermissions = async () => {
    try {
      setLoading(true);
      // 调用API获取权限列表
      // const data = await permissionApi.getPermissions();
      // setPermissions(data);
      
      // 模拟API调用
      setTimeout(() => {
        setPermissions(mockPermissions);
        setRoles(mockRoles);
        setLoading(false);
      }, 1000);
    } catch (error) {
      message.error('获取权限列表失败');
      console.error('Fetch permissions error:', error);
      setLoading(false);
    }
  };

  // 初始化时获取权限列表
  useEffect(() => {
    fetchPermissions();
  }, []);

  // 处理添加权限
  const handleAddPermission = () => {
    setEditingPermission(null);
    form.resetFields();
    setVisible(true);
  };

  // 处理编辑权限
  const handleEditPermission = (permission: Permission) => {
    setEditingPermission(permission);
    form.setFieldsValue(permission);
    setVisible(true);
  };

  // 处理删除权限
  const handleDeletePermission = async (id: number) => {
    try {
      setLoading(true);
      // 调用API删除权限
      // await permissionApi.deletePermission(id);
      
      // 模拟API调用
      setTimeout(() => {
        setPermissions(permissions.filter(permission => permission.id !== id));
        message.success('删除权限成功');
        setLoading(false);
      }, 800);
    } catch (error) {
      message.error('删除权限失败');
      console.error('Delete permission error:', error);
      setLoading(false);
    }
  };

  // 保存权限（添加或编辑）
  const handleSavePermission = async (values: any) => {
    try {
      setLoading(true);
      
      // 模拟API调用
      setTimeout(() => {
        if (editingPermission) {
          // 编辑权限
          const updatedPermissions = permissions.map(permission => 
            permission.id === editingPermission.id ? { ...permission, ...values } : permission
          );
          setPermissions(updatedPermissions);
          message.success('更新权限成功');
        } else {
          // 添加权限
          const newPermission: Permission = {
            id: permissions.length + 1,
            ...values,
            created_at: new Date().toISOString()
          };
          setPermissions([...permissions, newPermission]);
          message.success('添加权限成功');
        }
        setVisible(false);
        setLoading(false);
      }, 1000);
    } catch (error) {
      message.error(editingPermission ? '更新权限失败' : '添加权限失败');
      console.error('Save permission error:', error);
      setLoading(false);
    }
  };

  // 打开角色权限分配弹窗
  const openAssignModal = (role: Role) => {
    setSelectedRole(role);
    setRolePermissions(role.permissions || []);
    setAssignVisible(true);
  };

  // 保存角色权限分配
  const handleSaveRolePermissions = async () => {
    try {
      setAssignLoading(true);
      
      if (!selectedRole) return;
      
      // 调用API保存角色权限
      // await roleApi.updateRolePermissions(selectedRole.id, rolePermissions);
      
      // 模拟API调用
      setTimeout(() => {
        const updatedRoles = roles.map(role => 
          role.id === selectedRole.id ? { ...role, permissions: rolePermissions } : role
        );
        setRoles(updatedRoles);
        message.success('权限分配成功');
        setAssignVisible(false);
        setAssignLoading(false);
      }, 1000);
    } catch (error) {
      message.error('权限分配失败');
      console.error('Save role permissions error:', error);
      setAssignLoading(false);
    }
  };

  // 权限列配置
  const permissionColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '权限名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <Text strong>{name}</Text>
      )
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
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
      render: (_: any, record: Permission) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEditPermission(record)}
          >
            编辑
          </Button>
          <Popconfirm
              title="确定要删除这个权限吗？"
              onConfirm={() => handleDeletePermission(record.id)}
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

  // 角色列配置
  const roleColumns = [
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
      title: '操作',
      key: 'action',
      render: (_: any, record: Role) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<LockOutlined />}
            size="small"
            onClick={() => openAssignModal(record)}
          >
            分配权限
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
              <LockOutlined style={{ fontSize: 24 }} />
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
              权限管理
            </Title>
          </div>
          <Text type="secondary" style={{ fontSize: '14px' }}>
            管理系统权限，包括添加、编辑、删除权限和为角色分配权限
          </Text>
        </div>
      </div>

      <Tabs defaultActiveKey="permissions" size="large">
        {/* 权限管理标签 */}
        <TabPane
          tab={
            <Space>
              <LockOutlined />
              权限列表
            </Space>
          }
          key="permissions"
        >
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddPermission}
              loading={loading}
              size="large"
              style={{ 
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)',
                padding: '0 24px'
              }}
            >
              添加权限
            </Button>
          </div>
          <Card 
            style={{
              borderRadius: '12px',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
              border: 'none',
              overflow: 'hidden'
            }}
          >
            <Table
              columns={permissionColumns}
              dataSource={permissions}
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
        </TabPane>

        {/* 角色权限分配标签 */}
        <TabPane
          tab={
            <Space>
              <UsergroupAddOutlined />
              角色权限分配
            </Space>
          }
          key="role-permissions"
        >
          <Card 
            style={{
              borderRadius: '12px',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.06)',
              border: 'none',
              overflow: 'hidden'
            }}
          >
            <Table
              columns={roleColumns}
              dataSource={roles}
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
        </TabPane>
      </Tabs>

      {/* 权限编辑弹窗 */}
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
              {editingPermission ? <EditOutlined /> : <PlusOutlined />}
            </div>
            <span style={{ fontWeight: 600, fontSize: '16px' }}>
              {editingPermission ? '编辑权限' : '添加权限'}
            </span>
          </Space>
        }
        open={visible}
        onCancel={() => {
          setVisible(false);
          form.resetFields();
          setEditingPermission(null);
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
          onFinish={handleSavePermission}
          style={{ padding: '0 8px' }}
        >
          <Form.Item
            name="name"
            label="权限名称"
            rules={[
              { required: true, message: '请输入权限名称!' },
              { pattern: /^[a-zA-Z]+:[a-zA-Z\*]+$/, message: '权限名称格式应为 module:action，如 user:read 或 user:*!' }
            ]}
            style={{ marginBottom: 20 }}
          >
            <Input 
              placeholder="请输入权限名称，如 user:read, question:write" 
              size="large"
              style={{ borderRadius: '8px', height: 40 }}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="权限描述"
            rules={[
              { required: true, message: '请输入权限描述!' },
              { min: 5, max: 100, message: '权限描述长度必须在5到100个字符之间!' }
            ]}
          >
            <Input.TextArea 
              placeholder="请输入权限描述" 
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
                  setEditingPermission(null);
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

      {/* 角色权限分配弹窗 */}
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
              <LockOutlined />
            </div>
            <span style={{ fontWeight: 600, fontSize: '16px' }}>
              为角色分配权限 - {selectedRole?.name === 'admin' ? '管理员' : selectedRole?.name === 'teacher' ? '教师' : selectedRole?.name === 'student' ? '学生' : selectedRole?.name}
            </span>
          </Space>
        }
        open={assignVisible}
        onCancel={() => {
          setAssignVisible(false);
          setSelectedRole(null);
        }}
        onOk={handleSaveRolePermissions}
        okText="保存"
        cancelText="取消"
        confirmLoading={assignLoading}
        width={800}
        style={{
          borderRadius: '12px',
        }}
        modalRender={(modal) => (
          <div style={{ borderRadius: '12px', overflow: 'hidden' }}>{modal}</div>
        )}
      >
        {selectedRole && (
          <div>
            <Card 
              size="small" 
              title={<span style={{ fontSize: '14px', fontWeight: 600 }}>角色信息</span>} 
              bordered={false}
              style={{ marginBottom: 20 }}
            >
              <div style={{ marginBottom: 8 }}>
                <Text strong>角色名称: </Text>
                <Text>{selectedRole.name === 'admin' ? '管理员' : selectedRole.name === 'teacher' ? '教师' : selectedRole.name === 'student' ? '学生' : selectedRole.name}</Text>
              </div>
              <div>
                <Text strong>角色描述: </Text>
                <Text>{selectedRole.description}</Text>
              </div>
            </Card>
            
            <Card 
              size="small" 
              title={<span style={{ fontSize: '14px', fontWeight: 600 }}>权限分配</span>} 
              bordered={false}
            >
              <Form.Item label="选择权限">
                <Select
                  mode="multiple"
                  placeholder="请选择权限"
                  value={rolePermissions}
                  onChange={setRolePermissions}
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
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PermissionManagement;