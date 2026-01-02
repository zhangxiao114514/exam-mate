import { useAppStore } from '../store/appStore';

/**
 * 权限验证Hook
 * 用于检查用户是否有特定权限或角色
 */
const usePermission = () => {
  const { user } = useAppStore();

  // 获取用户角色，默认学生角色
  const roles = user?.roles || ['student'];
  
  // 基于角色分配默认权限
  let permissions: string[] = [];
  
  // 管理员拥有所有权限
  if (roles.includes('admin')) {
    permissions = ['*:*']; // 管理员拥有所有权限
  } 
  // 教师权限
  else if (roles.includes('teacher')) {
    permissions = [
      'question:read',
      'question:write',
      'answer_sheet:read',
      'answer_sheet:write',
      'scoring:read',
      'scoring:write'
    ];
  } 
  // 学生权限
  else {
    permissions = [
      'question:read',
      'answer_sheet:read',
      'answer_sheet:write'
    ];
  }

  /**
   * 检查用户是否有特定角色
   * @param role 要检查的角色名称
   * @returns boolean
   */
  const hasRole = (role: string): boolean => {
    return roles.includes(role);
  };

  /**
   * 检查用户是否有特定权限
   * @param permission 要检查的权限名称，支持通配符，如 'user:*' 表示所有用户相关权限
   * @returns boolean
   */
  const hasPermission = (permission: string): boolean => {
    // 管理员拥有所有权限
    if (roles.includes('admin')) {
      return true;
    }

    // 检查精确匹配
    if (permissions.includes(permission)) {
      return true;
    }

    // 检查通配符匹配，如 'user:*' 匹配 'user:read', 'user:write' 等
    const permissionParts = permission.split(':');
    if (permissionParts.length === 2 && permissionParts[1] === '*') {
      const prefix = permissionParts[0];
      return permissions.some((p: string) => p.startsWith(`${prefix}:`));
    }

    return false;
  };

  /**
   * 检查用户是否有多个权限中的任意一个
   * @param requiredPermissions 权限列表
   * @returns boolean
   */
  const hasAnyPermission = (requiredPermissions: string[]): boolean => {
    return requiredPermissions.some(permission => hasPermission(permission));
  };

  /**
   * 检查用户是否有所有需要的权限
   * @param requiredPermissions 权限列表
   * @returns boolean
   */
  const hasAllPermissions = (requiredPermissions: string[]): boolean => {
    return requiredPermissions.every(permission => hasPermission(permission));
  };

  return {
    roles,
    permissions,
    hasRole,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin: hasRole('admin'),
    isTeacher: hasRole('teacher'),
    isStudent: hasRole('student')
  };
};

export default usePermission;