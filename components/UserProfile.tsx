import React, { useState } from 'react';
import Webcam from 'react-webcam';
import { authService } from '../services/authService';
import { generateAvatarImage } from '../services/geminiService';
import { User } from '../types';

interface UserProfileProps {
  user: User;
  onUpdate: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, onUpdate }) => {
  const [activeTab, setActiveTab] = useState<'PASSWORD' | 'FACE_ID' | 'AVATAR' | 'SETTINGS'>('AVATAR');
  
  // Password Change State
  const [pwdData, setPwdData] = useState({ oldPwd: '', email: '', newPwd: '' });
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });

  // Face ID State
  const [isScanning, setIsScanning] = useState(false);
  const [scanCount, setScanCount] = useState(0); 
  const [securityKey, setSecurityKey] = useState('');
  const [faceMsg, setFaceMsg] = useState({ type: '', text: '' });

  // Avatar State
  const [avatarPrompt, setAvatarPrompt] = useState('');
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const [generatedAvatar, setGeneratedAvatar] = useState<string | null>(null);
  const [avatarMsg, setAvatarMsg] = useState({ type: '', text: '' });

  const handlePasswordChange = () => {
    const res = authService.updatePassword(user.username, pwdData.oldPwd, pwdData.email, pwdData.newPwd);
    setPwdMsg({ type: res.success ? 'success' : 'error', text: res.message });
    if (res.success) {
        setPwdData({ oldPwd: '', email: '', newPwd: '' });
        onUpdate();
    }
  };

  const startScanning = () => {
    setIsScanning(true);
    setScanCount(0);
    setFaceMsg({ type: '', text: '' });
    
    // Simulate multi-scan process
    let count = 0;
    const interval = setInterval(() => {
      count++;
      setScanCount(count);
      if (count >= 5) { // Scan 5 times
        clearInterval(interval);
        setIsScanning(false);
        setFaceMsg({ type: 'success', text: 'Quét khuôn mặt hoàn tất! Vui lòng tạo mã bảo mật.' });
      }
    }, 800);
  };

  const handleFaceIdSetup = () => {
    if (scanCount < 5) {
      setFaceMsg({ type: 'error', text: 'Vui lòng hoàn thành quét khuôn mặt trước.' });
      return;
    }
    if (!securityKey || securityKey.length < 4) {
      setFaceMsg({ type: 'error', text: 'Mã bảo mật phải có ít nhất 4 ký tự.' });
      return;
    }

    const res = authService.enableFaceId(user.username, securityKey);
    setFaceMsg({ type: res.success ? 'success' : 'error', text: res.message });
    if (res.success) onUpdate();
  };

  const handleGenerateAvatar = async () => {
      if (!avatarPrompt) {
          setAvatarMsg({ type: 'error', text: 'Hãy nhập mô tả cho avatar hài hước của bạn.' });
          return;
      }
      setIsGeneratingAvatar(true);
      setAvatarMsg({ type: '', text: '' });
      setGeneratedAvatar(null);

      try {
          const imgUrl = await generateAvatarImage(avatarPrompt);
          setGeneratedAvatar(imgUrl);
      } catch (error: any) {
          setAvatarMsg({ type: 'error', text: 'Lỗi tạo ảnh: ' + (error.message || 'Thử lại sau.') });
      } finally {
          setIsGeneratingAvatar(false);
      }
  };

  const handleSaveAvatar = () => {
      if (generatedAvatar) {
          const res = authService.updateAvatar(user.username, generatedAvatar);
          setAvatarMsg({ type: res.success ? 'success' : 'error', text: res.message });
          if (res.success) onUpdate();
      }
  };

  const handleDeleteAccount = () => {
      if (window.confirm("Bạn có chắc chắn muốn xóa tài khoản này vĩnh viễn? Hành động này không thể hoàn tác.")) {
          const res = authService.deleteAccount(user.username);
          if (res.success) {
              window.location.reload(); // Reload to force logout state
          } else {
              alert(res.message);
          }
      }
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-3xl mx-auto border-2 border-zinc-100">
      <div className="bg-zinc-50 border-b p-8 flex items-center gap-6">
        <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-3xl font-bold shadow-md overflow-hidden border-2 border-indigo-200">
          {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="User Avatar" className="w-full h-full object-cover" />
          ) : (
              user.username.charAt(0).toUpperCase()
          )}
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-1 flex items-center gap-2">
              {user.username}
              {user.isAdmin && <span className="bg-indigo-600 text-white text-xs px-2 py-1 rounded-full">ADMIN</span>}
          </h2>
          <p className="text-gray-500 font-medium">{user.email}</p>
        </div>
      </div>

      <div className="flex border-b bg-white overflow-x-auto">
         <button
          onClick={() => setActiveTab('AVATAR')}
          className={`flex-1 py-4 px-4 font-bold text-base transition-all whitespace-nowrap ${activeTab === 'AVATAR' ? 'border-b-4 border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
        >
          🎭 Avatar AI
        </button>
        <button
          onClick={() => setActiveTab('PASSWORD')}
          className={`flex-1 py-4 px-4 font-bold text-base transition-all whitespace-nowrap ${activeTab === 'PASSWORD' ? 'border-b-4 border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
        >
          🔐 Đổi Mật Khẩu
        </button>
        <button
          onClick={() => setActiveTab('FACE_ID')}
          className={`flex-1 py-4 px-4 font-bold text-base transition-all whitespace-nowrap ${activeTab === 'FACE_ID' ? 'border-b-4 border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
        >
          👁️ Face ID
        </button>
        <button
          onClick={() => setActiveTab('SETTINGS')}
          className={`flex-1 py-4 px-4 font-bold text-base transition-all whitespace-nowrap ${activeTab === 'SETTINGS' ? 'border-b-4 border-red-500 text-red-600 bg-red-50/50' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}
        >
          ⚙️ Cài đặt
        </button>
      </div>

      <div className="p-10 min-h-[400px]">
        {activeTab === 'AVATAR' && (
             <div className="space-y-6 animate-fade-in-up">
                <div className="text-center mb-6">
                    <h3 className="text-xl font-bold text-gray-800">Tạo Avatar "Bựa" bằng AI</h3>
                    <p className="text-gray-500">Nhập mô tả hài hước về bản thân và để AI vẽ cho bạn.</p>
                </div>

                <div className="flex flex-col gap-4 max-w-lg mx-auto">
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            className="flex-grow p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none bg-gray-50 font-medium text-gray-900"
                            placeholder="VD: Một lập trình viên zombie đang uống cà phê..."
                            value={avatarPrompt}
                            onChange={(e) => setAvatarPrompt(e.target.value)}
                        />
                        <button 
                            onClick={handleGenerateAvatar}
                            disabled={isGeneratingAvatar}
                            className="px-6 py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold rounded-xl hover:shadow-lg transition disabled:opacity-50 whitespace-nowrap"
                        >
                            {isGeneratingAvatar ? 'Đang Vẽ...' : '🎨 Vẽ Ngay'}
                        </button>
                    </div>
                    
                    {generatedAvatar ? (
                        <div className="mt-4 flex flex-col items-center gap-4 p-6 bg-gray-50 rounded-2xl border border-gray-100">
                             <img src={generatedAvatar} alt="Generated Avatar" className="w-64 h-64 rounded-full shadow-2xl border-4 border-white object-cover" />
                             <button 
                                onClick={handleSaveAvatar}
                                className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg transform active:scale-95"
                             >
                                ✅ Dùng làm Ảnh Đại Diện
                             </button>
                        </div>
                    ) : (
                        <div className="mt-4 h-64 flex items-center justify-center bg-gray-100 rounded-2xl border-2 border-dashed border-gray-300">
                            <span className="text-gray-400 text-5xl">🖼️</span>
                        </div>
                    )}
                    
                    {avatarMsg.text && (
                        <p className={`text-center font-bold p-3 rounded-lg ${avatarMsg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                            {avatarMsg.text}
                        </p>
                    )}
                </div>
             </div>
        )}

        {activeTab === 'PASSWORD' && (
          <div className="space-y-4 max-w-md mx-auto animate-fade-in-up">
            <h3 className="text-lg font-semibold mb-4 text-center text-gray-800">Thay đổi mật khẩu đăng nhập</h3>
            <input
              type="password"
              placeholder="Mật khẩu cũ"
              className="w-full px-4 py-3 border-2 border-gray-200 bg-gray-50 rounded-xl focus:border-indigo-500 focus:outline-none transition text-gray-900"
              value={pwdData.oldPwd}
              onChange={(e) => setPwdData({...pwdData, oldPwd: e.target.value})}
            />
             <input
              type="email"
              placeholder="Email đăng ký (xác nhận)"
              className="w-full px-4 py-3 border-2 border-gray-200 bg-gray-50 rounded-xl focus:border-indigo-500 focus:outline-none transition text-gray-900"
              value={pwdData.email}
              onChange={(e) => setPwdData({...pwdData, email: e.target.value})}
            />
             <input
              type="password"
              placeholder="Mật khẩu mới"
              className="w-full px-4 py-3 border-2 border-gray-200 bg-gray-50 rounded-xl focus:border-indigo-500 focus:outline-none transition text-gray-900"
              value={pwdData.newPwd}
              onChange={(e) => setPwdData({...pwdData, newPwd: e.target.value})}
            />
            {pwdMsg.text && (
              <p className={`text-sm text-center ${pwdMsg.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>{pwdMsg.text}</p>
            )}
            <button
              onClick={handlePasswordChange}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 hover:shadow-lg transition mt-2"
            >
              Cập Nhật Mật Khẩu
            </button>
          </div>
        )}

        {activeTab === 'FACE_ID' && (
          <div className="space-y-6 animate-fade-in-up">
             <div className="text-center">
                <h3 className="text-lg font-semibold mb-2 text-gray-800">Tích hợp nhận diện khuôn mặt</h3>
                <p className="text-sm text-gray-500">Quét khuôn mặt nhiều lần để tăng độ chính xác, sau đó đặt khóa bảo mật.</p>
             </div>

             <div className="relative bg-black rounded-2xl overflow-hidden h-64 w-full max-w-sm mx-auto shadow-xl border-4 border-zinc-200">
                <Webcam audio={false} className="w-full h-full object-cover" />
                
                {isScanning && (
                   <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                      <div className="text-center text-white">
                         <div className="text-4xl mb-2 animate-bounce">📸</div>
                         <p className="font-bold">Đang quét mẫu {scanCount}/5</p>
                      </div>
                   </div>
                )}
             </div>

             {!isScanning && scanCount < 5 && (
                 <button
                   onClick={startScanning}
                   className="w-full max-w-sm mx-auto block bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 hover:shadow-lg transition"
                 >
                   Bắt đầu Quét Khuôn Mặt
                 </button>
             )}

             {scanCount >= 5 && (
                <div className="max-w-sm mx-auto bg-green-50 p-6 rounded-2xl border border-green-200 shadow-sm">
                   <p className="text-green-700 text-center font-bold mb-4 flex items-center justify-center gap-2">
                       <span className="text-xl">✅</span> Quét thành công! Thiết lập bảo mật:
                   </p>
                   <label className="block text-gray-700 text-xs font-bold mb-2 uppercase tracking-wide">Mã bảo mật (PIN)</label>
                   <input
                      type="password"
                      placeholder="Nhập mã bảo mật mới"
                      className="w-full px-4 py-3 border rounded-xl mb-4 focus:ring-2 focus:ring-green-500 focus:outline-none text-gray-900"
                      value={securityKey}
                      onChange={(e) => setSecurityKey(e.target.value)}
                   />
                   <button
                      onClick={handleFaceIdSetup}
                      className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition shadow-md"
                   >
                      Hoàn Tất Tích Hợp
                   </button>
                </div>
             )}

            {faceMsg.text && (
              <p className={`text-sm text-center font-bold p-2 rounded ${faceMsg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>{faceMsg.text}</p>
            )}

            {user.hasFaceId && !isScanning && scanCount === 0 && (
               <div className="text-center bg-indigo-50 p-4 rounded-xl text-indigo-700 text-sm font-bold border border-indigo-100">
                  ✅ Tài khoản này đã được tích hợp Face ID.
               </div>
            )}
          </div>
        )}

        {activeTab === 'SETTINGS' && (
            <div className="animate-fade-in-up text-center max-w-md mx-auto pt-8">
                <div className="p-6 bg-red-50 border border-red-200 rounded-2xl mb-6">
                    <h3 className="text-red-700 font-bold text-lg mb-2">⚠️ Danger Zone</h3>
                    <p className="text-red-600/80 text-sm mb-6">
                        Xóa tài khoản sẽ loại bỏ vĩnh viễn tất cả dữ liệu cá nhân, ảnh avatar và thông tin xác thực của bạn khỏi hệ thống. Hành động này không thể hoàn tác.
                    </p>
                    <button 
                        onClick={handleDeleteAccount}
                        className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition shadow-lg"
                    >
                        🗑️ Xóa Tài Khoản Vĩnh Viễn
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;