import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { authService } from '../services/authService';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);

  const loadUsers = () => {
    setUsers(authService.getAllUsers());
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleLock = (username: string) => {
      const res = authService.toggleLockUser(username);
      if (res.success) {
          loadUsers(); // Reload list to reflect changes
      } else {
          alert(res.message);
      }
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-6xl mx-auto border-2 border-zinc-100 min-h-[600px]">
      <div className="bg-zinc-900 text-white p-8">
        <h2 className="text-3xl font-bold flex items-center gap-3">
            <span>🛡️</span> Admin Dashboard
        </h2>
        <p className="text-gray-400 mt-2">Quản lý người dùng và trạng thái tài khoản.</p>
      </div>

      <div className="p-8">
          <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                  <thead>
                      <tr className="bg-gray-100 border-b border-gray-200 text-gray-600 uppercase text-sm leading-normal">
                          <th className="py-4 px-6">Người dùng</th>
                          <th className="py-4 px-6">Email</th>
                          <th className="py-4 px-6">Bảo mật</th>
                          <th className="py-4 px-6">Trạng thái</th>
                          <th className="py-4 px-6 text-center">Hành động</th>
                      </tr>
                  </thead>
                  <tbody className="text-gray-600 text-base font-light">
                      {users.map((user) => (
                          <tr key={user.username} className="border-b border-gray-200 hover:bg-gray-50 transition">
                              <td className="py-4 px-6 flex items-center gap-3 font-medium text-gray-800">
                                  <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-300">
                                      {user.avatarUrl ? (
                                          <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                                      ) : (
                                          <div className="w-full h-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                                              {user.username.charAt(0).toUpperCase()}
                                          </div>
                                      )}
                                  </div>
                                  <span>{user.username} {user.isAdmin && <span className="text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full ml-2">ADMIN</span>}</span>
                              </td>
                              <td className="py-4 px-6">{user.email}</td>
                              <td className="py-4 px-6">
                                  {user.hasFaceId ? (
                                      <span className="bg-green-100 text-green-700 py-1 px-3 rounded-full text-xs font-bold">Face ID</span>
                                  ) : (
                                      <span className="bg-gray-100 text-gray-500 py-1 px-3 rounded-full text-xs">Password</span>
                                  )}
                              </td>
                              <td className="py-4 px-6">
                                  {user.isLocked ? (
                                      <span className="bg-red-100 text-red-600 py-1 px-3 rounded-full text-xs font-bold">Bị Khóa</span>
                                  ) : (
                                      <span className="bg-green-100 text-green-600 py-1 px-3 rounded-full text-xs font-bold">Hoạt động</span>
                                  )}
                              </td>
                              <td className="py-4 px-6 text-center">
                                  {!user.isAdmin && (
                                      <button 
                                          onClick={() => handleToggleLock(user.username)}
                                          className={`py-2 px-4 rounded-lg font-bold text-sm transition shadow-sm ${
                                              user.isLocked 
                                              ? 'bg-green-500 hover:bg-green-600 text-white' 
                                              : 'bg-red-500 hover:bg-red-600 text-white'
                                          }`}
                                      >
                                          {user.isLocked ? '🔓 Mở Khóa' : '🔒 Khóa TK'}
                                      </button>
                                  )}
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      </div>
    </div>
  );
};

export default AdminDashboard;