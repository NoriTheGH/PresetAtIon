import { User } from "../types";

const USERS_KEY = 'mindmirror_users';
const CURRENT_USER_KEY = 'mindmirror_current_user';

// Helper to get users from local storage
const getUsers = (): User[] => {
  const usersJson = localStorage.getItem(USERS_KEY);
  return usersJson ? JSON.parse(usersJson) : [];
};

// Helper to save users
const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// Initialize Admin Account if not exists
const ensureAdminExists = () => {
    const users = getUsers();
    if (!users.some(u => u.username === 'admin')) {
        const adminUser: User = {
            username: 'admin',
            password: 'nori', // Default password
            email: 'admin@mindmirror.ai',
            hasFaceId: false,
            isAdmin: true,
            isLocked: false
        };
        users.push(adminUser);
        saveUsers(users);
    }
};

// Run initialization immediately when service is loaded
ensureAdminExists();

export const authService = {
  register: (user: User): { success: boolean; message: string } => {
    const users = getUsers();
    if (users.find(u => u.username === user.username)) {
      return { success: false, message: "Tên đăng nhập đã tồn tại." };
    }
    if (users.find(u => u.email === user.email)) {
      return { success: false, message: "Email đã được sử dụng." };
    }
    
    // Auto-assign admin role if username is 'admin' (Simplified logic for demo)
    // Note: ensureAdminExists usually handles creation, but if user explicitly registers admin after deletion (and before reload), let them but enforce admin role.
    const newUser = {
        ...user,
        isAdmin: user.username.toLowerCase() === 'admin',
        isLocked: false
    };

    users.push(newUser);
    saveUsers(users);
    return { success: true, message: "Đăng ký thành công! Vui lòng đăng nhập." };
  },

  login: (username: string, password: string): { success: boolean; user?: User; message: string } => {
    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
      if (user.isLocked) {
          return { success: false, message: "Tài khoản của bạn đã bị khóa do vi phạm chính sách." };
      }
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return { success: true, user, message: "Đăng nhập thành công." };
    }
    return { success: false, message: "Sai tên đăng nhập hoặc mật khẩu." };
  },

  loginWithFace: (securityKey: string): { success: boolean; user?: User; message: string } => {
    const users = getUsers();
    
    const user = users.find(u => u.hasFaceId && u.securityKey === securityKey);

    if (user) {
      if (user.isLocked) {
          return { success: false, message: "Tài khoản của bạn đã bị khóa do vi phạm chính sách." };
      }
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return { success: true, user, message: "Nhận diện danh tính thành công." };
    }
    
    return { success: false, message: "Không tìm thấy dữ liệu khuôn mặt hoặc sai mã bảo mật." };
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const userJson = localStorage.getItem(CURRENT_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  },

  updatePassword: (username: string, oldPassword: string, email: string, newPassword: string): { success: boolean; message: string } => {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.username === username);

    if (userIndex === -1) return { success: false, message: "Lỗi người dùng." };

    const user = users[userIndex];
    if (user.password !== oldPassword) {
      return { success: false, message: "Mật khẩu cũ không đúng." };
    }
    if (user.email !== email) {
      return { success: false, message: "Email xác nhận không khớp." };
    }

    users[userIndex] = { ...user, password: newPassword };
    saveUsers(users);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(users[userIndex]));
    
    return { success: true, message: "Đổi mật khẩu thành công." };
  },

  enableFaceId: (username: string, securityKey: string): { success: boolean; message: string } => {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.username === username);
    
    if (userIndex === -1) return { success: false, message: "Lỗi người dùng." };

    users[userIndex] = { ...users[userIndex], hasFaceId: true, securityKey };
    saveUsers(users);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(users[userIndex]));

    return { success: true, message: "Đã tích hợp Face ID và mã bảo mật thành công." };
  },

  updateAvatar: (username: string, avatarUrl: string): { success: boolean; message: string } => {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.username === username);
    
    if (userIndex === -1) return { success: false, message: "Lỗi người dùng." };

    users[userIndex] = { ...users[userIndex], avatarUrl };
    saveUsers(users);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(users[userIndex]));

    return { success: true, message: "Đã cập nhật ảnh đại diện thành công." };
  },

  // --- NEW FEATURES ---

  deleteAccount: (username: string): { success: boolean; message: string } => {
      const users = getUsers();
      const updatedUsers = users.filter(u => u.username !== username);
      
      if (users.length === updatedUsers.length) {
          return { success: false, message: "Không tìm thấy tài khoản." };
      }

      saveUsers(updatedUsers);
      localStorage.removeItem(CURRENT_USER_KEY);
      return { success: true, message: "Tài khoản đã được xóa vĩnh viễn." };
  },

  getAllUsers: (): User[] => {
      return getUsers();
  },

  toggleLockUser: (targetUsername: string): { success: boolean; message: string; newState?: boolean } => {
      const users = getUsers();
      const userIndex = users.findIndex(u => u.username === targetUsername);

      if (userIndex === -1) return { success: false, message: "User not found" };
      if (users[userIndex].isAdmin) return { success: false, message: "Không thể khóa tài khoản Admin." };

      const newState = !users[userIndex].isLocked;
      users[userIndex].isLocked = newState;
      saveUsers(users);

      return { success: true, message: `Đã ${newState ? 'khóa' : 'mở khóa'} tài khoản ${targetUsername}.`, newState };
  }
};