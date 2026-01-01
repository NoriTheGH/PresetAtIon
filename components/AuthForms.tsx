import React, { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import { authService } from '../services/authService';
import { User } from '../types';

interface AuthFormProps {
  onSuccess: (user: User) => void;
  onSwitchMode: () => void;
}

export const LoginForm: React.FC<AuthFormProps> = ({ onSuccess, onSwitchMode }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isFaceLogin, setIsFaceLogin] = useState(false);

  const [securityKey, setSecurityKey] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanComplete, setScanComplete] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = authService.login(username, password);
    if (res.success && res.user) {
      onSuccess(res.user);
    } else {
      setError(res.message);
    }
  };

  const startFaceScan = () => {
    setError('');
    setIsScanning(true);
    setScanProgress(0);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setScanProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setScanComplete(true);
        setIsScanning(false);
      }
    }, 200);
  };

  const handleFaceLoginSubmit = () => {
    const res = authService.loginWithFace(securityKey);
    if (res.success && res.user) {
      onSuccess(res.user);
    } else {
      setError(res.message);
    }
  };

  if (isFaceLogin) {
    return (
      <div className="bg-white/95 backdrop-blur-xl p-8 rounded-3xl shadow-2xl w-full max-w-md border border-white/20">
        <h2 className="text-2xl font-bold text-center mb-6 text-indigo-700">Đăng Nhập Khuôn Mặt</h2>
        {!scanComplete ? (
          <div className="relative mb-4 bg-black rounded-2xl overflow-hidden h-64 border-2 border-indigo-100">
             {!isScanning && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/60 z-10">
                   <p className="text-white text-center px-4 font-medium">Nhấn nút bên dưới để nhận diện</p>
                </div>
             )}
             <Webcam audio={false} className="w-full h-full object-cover" />
             {isScanning && <div className="absolute bottom-0 left-0 h-2 bg-indigo-500 transition-all duration-200" style={{ width: `${scanProgress}%` }}></div>}
          </div>
        ) : (
           <div className="mb-4 bg-green-50 border border-green-200 text-green-700 p-3 rounded-xl flex items-center gap-2">
              <span className="text-xl">✅</span> <span>Đã quét xong!</span>
           </div>
        )}
        {error && <p className="text-red-500 text-sm mb-4 text-center font-bold">{error}</p>}
        {!scanComplete ? (
           <button onClick={startFaceScan} disabled={isScanning} className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition mb-4 disabled:opacity-50 font-bold">
            {isScanning ? 'Đang phân tích...' : 'Bắt đầu nhận diện'}
          </button>
        ) : (
          <div className="mb-4 animate-fade-in-up">
            <label className="block text-gray-700 text-sm font-bold mb-2">Mã bảo mật</label>
            <input type="password" value={securityKey} onChange={(e) => setSecurityKey(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900 mb-4" placeholder="Nhập PIN" autoFocus />
            <button onClick={handleFaceLoginSubmit} className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition shadow-lg font-bold">Xác nhận</button>
          </div>
        )}
        <button onClick={() => { setIsFaceLogin(false); setScanComplete(false); setError(''); }} className="w-full text-indigo-600 font-bold text-sm hover:underline">Quay lại</button>
      </div>
    );
  }

  return (
    <div className="bg-white/95 backdrop-blur-xl p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/20">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">🧠</div>
        <h2 className="text-3xl font-black text-gray-800 tracking-tight">Chào mừng</h2>
        <p className="text-gray-500 mt-1">Đăng nhập để bắt đầu phân tích</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-gray-700 text-sm font-bold mb-2">Tên đăng nhập</label>
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900 font-medium" required />
        </div>
        <div>
          <label className="block text-gray-700 text-sm font-bold mb-2">Mật khẩu</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900 font-medium" required />
        </div>
        {error && <p className="text-red-500 text-sm text-center font-bold">{error}</p>}
        <button type="submit" className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3.5 rounded-xl font-bold hover:shadow-xl transition transform active:scale-95 shadow-indigo-500/20">Đăng Nhập</button>
        <div className="relative flex py-2 items-center"><div className="flex-grow border-t border-gray-200"></div><span className="flex-shrink mx-4 text-gray-400 text-xs font-bold">HOẶC</span><div className="flex-grow border-t border-gray-200"></div></div>
        <button type="button" onClick={() => setIsFaceLogin(true)} className="w-full bg-white border-2 border-indigo-100 text-indigo-600 py-3.5 rounded-xl font-bold hover:bg-indigo-50 transition flex items-center justify-center gap-2 shadow-sm"><span>📸</span> Face ID</button>
      </form>
      <p className="mt-8 text-center text-sm text-gray-600 font-medium">Chưa có tài khoản? <button onClick={onSwitchMode} className="text-indigo-600 font-black hover:underline">Đăng ký ngay</button></p>
    </div>
  );
};

export const RegisterForm: React.FC<AuthFormProps> = ({ onSuccess, onSwitchMode }) => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username || !formData.email || !formData.password) { setError("Điền đủ thông tin."); return; }
    const res = authService.register({ ...formData, hasFaceId: false });
    if (res.success) { setSuccessMsg(res.message); setTimeout(() => onSwitchMode(), 2000); } else { setError(res.message); }
  };

  return (
    <div className="bg-white/95 backdrop-blur-xl p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/20">
      <h2 className="text-3xl font-black text-center mb-8 text-indigo-700 tracking-tight">Đăng Ký</h2>
      {successMsg ? (
        <div className="bg-green-50 border border-green-200 text-green-700 p-6 rounded-2xl text-center font-bold">{successMsg}</div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div><label className="block text-gray-700 text-sm font-bold mb-2">Tên đăng nhập</label><input type="text" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900 font-medium" required /></div>
          <div><label className="block text-gray-700 text-sm font-bold mb-2">Email</label><input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900 font-medium" required /></div>
          <div><label className="block text-gray-700 text-sm font-bold mb-2">Mật khẩu</label><input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900 font-medium" required /></div>
          {error && <p className="text-red-500 text-sm text-center font-bold">{error}</p>}
          <button type="submit" className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold hover:shadow-xl transition transform active:scale-95 shadow-indigo-500/20">Tạo Tài Khoản</button>
        </form>
      )}
      <p className="mt-8 text-center text-sm text-gray-600 font-medium">Đã có tài khoản? <button onClick={onSwitchMode} className="text-indigo-600 font-black hover:underline">Đăng nhập</button></p>
    </div>
  );
};