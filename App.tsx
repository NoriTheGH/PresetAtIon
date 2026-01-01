import React, { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import ScenarioSelector from './components/ScenarioSelector';
import AnalysisDisplay from './components/AnalysisDisplay';
import ContentReviewModule from './components/ContentReviewModule';
import SlideReviewModule from './components/SlideReviewModule';
import { LoginForm, RegisterForm } from './components/AuthForms';
import UserProfile from './components/UserProfile';
import AdminDashboard from './components/AdminDashboard';
import { analyzeMedia } from './services/geminiService';
import { authService } from './services/authService';
import { AnalysisState, Scenario, User, AppView } from './types';

const videoConstraints = {
  width: 1280,
  height: 720,
  facingMode: "user"
};

const App: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<AppView>('LOGIN');

  // App Logic State
  const webcamRef = useRef<Webcam>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [scenario, setScenario] = useState<Scenario>(Scenario.CONTENT_REVIEW);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [state, setState] = useState<AnalysisState>({
    isLoading: false,
    result: null,
    error: null,
  });

  // Check login on mount
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      if (user.isLocked) {
         authService.logout();
         setCurrentUser(null);
         setCurrentView('LOGIN');
      } else {
         setCurrentUser(user);
         setCurrentView('DASHBOARD');
      }
    }
  }, []);

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setCurrentView('LOGIN');
    resetVideo();
    setState({ isLoading: false, result: null, error: null });
  };

  const handleUserUpdate = () => {
    const updatedUser = authService.getCurrentUser();
    setCurrentUser(updatedUser);
  };

  useEffect(() => {
    setVideoBlob(null);
    setPreviewUrl(null);
    setRecordedChunks([]);
    setState(prev => ({ ...prev, result: null, error: null }));
  }, [scenario]);

  const handleStartRecording = useCallback(() => {
    if (webcamRef.current && webcamRef.current.stream) {
      setIsRecording(true);
      mediaRecorderRef.current = new MediaRecorder(webcamRef.current.stream, {
        mimeType: "video/webm"
      });
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          setRecordedChunks((prev) => [...prev, event.data]);
        }
      };
      mediaRecorderRef.current.start();
    }
  }, [webcamRef]);

  const handleStopRecording = useCallback(() => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, []);

  useEffect(() => {
    if (recordedChunks.length > 0 && !isRecording) {
      const blob = new Blob(recordedChunks, { type: "video/webm" });
      setVideoBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
    }
  }, [recordedChunks, isRecording]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setVideoBlob(file);
      setPreviewUrl(URL.createObjectURL(file));
      setRecordedChunks([]); 
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleAnalyze = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    try {
      let mediaData = '';
      let mimeType = '';
      if (scenario === Scenario.PRESENTATION && videoBlob) {
        mediaData = await blobToBase64(videoBlob);
        mimeType = videoBlob.type || 'video/webm';
      } else if (webcamRef.current) {
        const screenshot = webcamRef.current.getScreenshot();
        if (screenshot) {
          mediaData = screenshot;
          mimeType = 'image/jpeg';
        }
      }
      if (!mediaData) throw new Error("No media data found to analyze.");
      const data = await analyzeMedia(mediaData, mimeType, scenario);
      setState({ isLoading: false, result: data, error: null });
    } catch (err: any) {
      setState({ isLoading: false, result: null, error: err.message || "Failed to analyze." });
    }
  };

  const resetVideo = () => {
    setVideoBlob(null);
    setPreviewUrl(null);
    setRecordedChunks([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- Enhanced Decorative Background ---
  const DecorativeBackground = () => (
    <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none bg-indigo-950">
      {/* Animated Blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/20 rounded-full blur-[150px] animate-float"></div>
      <div className="absolute bottom-[0%] right-[-10%] w-[50%] h-[50%] bg-purple-600/25 rounded-full blur-[150px] animate-float-delayed"></div>
      <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] bg-pink-600/10 rounded-full blur-[100px] animate-float-slow"></div>
      <div className="absolute top-[60%] left-[20%] w-[40%] h-[40%] bg-indigo-500/15 rounded-full blur-[130px] animate-float"></div>

      {/* Grid Patterns */}
      <div className="absolute inset-0 bg-pattern-grid opacity-[0.15]"></div>
      <div className="absolute inset-0 bg-pattern-dots opacity-[0.4]"></div>

      {/* Decorative SVG Elements */}
      <div className="absolute top-[15%] left-[5%] opacity-[0.05]">
          <svg width="200" height="200" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="48" stroke="white" strokeWidth="0.5" strokeDasharray="4 4" />
              <circle cx="50" cy="50" r="30" stroke="white" strokeWidth="0.5" />
          </svg>
      </div>
      <div className="absolute bottom-[20%] right-[10%] opacity-[0.05] rotate-45">
          <svg width="300" height="300" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="10" y="10" width="80" height="80" stroke="white" strokeWidth="0.5" />
              <rect x="30" y="30" width="40" height="40" stroke="white" strokeWidth="0.5" strokeDasharray="2 2" />
          </svg>
      </div>

      {/* Vignette Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/80 via-transparent to-indigo-950/40"></div>
    </div>
  );

  if (currentView === 'LOGIN') {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4">
        <DecorativeBackground />
        <LoginForm 
          onSuccess={(user) => { setCurrentUser(user); setCurrentView('DASHBOARD'); }}
          onSwitchMode={() => setCurrentView('REGISTER')}
        />
      </div>
    );
  }

  if (currentView === 'REGISTER') {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4">
        <DecorativeBackground />
        <RegisterForm 
          onSuccess={() => setCurrentView('LOGIN')}
          onSwitchMode={() => setCurrentView('LOGIN')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-100 pb-20 relative">
      <DecorativeBackground />
      
      <nav className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setCurrentView('DASHBOARD')}>
            <span className="text-3xl transition-transform group-hover:scale-125">⚡</span>
            <h1 className="text-2xl font-black hidden sm:block tracking-tight">
              <span className="text-blue-500">P</span>
              <span className="text-purple-500">resent</span>
              <span className="text-blue-500">A</span>
              <span className="text-purple-500">t</span>
              <span className="text-blue-500">I</span>
              <span className="text-purple-500">on</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
               {currentUser?.avatarUrl && (
                   <img src={currentUser.avatarUrl} alt="Avatar" className="w-8 h-8 rounded-full border border-white/20 object-cover" />
               )}
               <span className="text-base font-medium text-gray-200">Hi, {currentUser?.username}</span>
            </div>
            
            <div className="flex bg-black/40 rounded-lg p-1 border border-white/10">
              <button 
                onClick={() => setCurrentView('DASHBOARD')}
                className={`px-4 py-2 text-base rounded-md transition ${currentView === 'DASHBOARD' ? 'bg-indigo-600 shadow text-white font-bold' : 'text-gray-400 hover:text-gray-200'}`}
              >
                Tool
              </button>
              <button 
                 onClick={() => setCurrentView('USER_PROFILE')}
                 className={`px-4 py-2 text-base rounded-md transition ${currentView === 'USER_PROFILE' ? 'bg-indigo-600 shadow text-white font-bold' : 'text-gray-400 hover:text-gray-200'}`}
              >
                User
              </button>
              {currentUser?.isAdmin && (
                  <button 
                    onClick={() => setCurrentView('ADMIN_DASHBOARD')}
                    className={`px-4 py-2 text-base rounded-md transition ${currentView === 'ADMIN_DASHBOARD' ? 'bg-indigo-800 text-white font-bold' : 'text-indigo-300 hover:bg-white/5'}`}
                  >
                    Admin
                  </button>
              )}
            </div>

            <button 
              onClick={handleLogout}
              className="text-base text-rose-400 hover:bg-rose-900/20 px-4 py-2 rounded-md font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-10">
        {currentView === 'USER_PROFILE' && currentUser ? (
          <UserProfile user={currentUser} onUpdate={handleUserUpdate} />
        ) : currentView === 'ADMIN_DASHBOARD' && currentUser?.isAdmin ? (
          <AdminDashboard />
        ) : (
          <>
            <ScenarioSelector 
              currentScenario={scenario} 
              onSelect={setScenario} 
              disabled={state.isLoading || isRecording}
            />

            {scenario === Scenario.CONTENT_REVIEW && <ContentReviewModule />}
            {scenario === Scenario.SLIDE_REVIEW && <SlideReviewModule />}

            {scenario === Scenario.PRESENTATION && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 items-stretch h-full">
                <div className="flex flex-col gap-6 h-full">
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-black aspect-video border-4 border-white/10 flex-grow">
                    {previewUrl ? (
                      <video src={previewUrl} controls className="w-full h-full object-contain bg-black" />
                    ) : (
                      <Webcam audio={true} muted={true} ref={webcamRef} screenshotFormat="image/jpeg" videoConstraints={videoConstraints} className="w-full h-full object-cover" />
                    )}
                    
                    {state.isLoading && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-500 border-t-transparent mb-4"></div>
                        <p className="text-white text-lg font-medium animate-pulse">AI is thinking...</p>
                      </div>
                    )}

                    {isRecording && (
                      <div className="absolute top-6 right-6 flex items-center gap-3 bg-red-600 text-white px-4 py-2 rounded-full text-sm font-bold animate-pulse">
                        <div className="w-3 h-3 bg-white rounded-full"></div> RECORDING
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-4">
                        {!previewUrl ? (
                          <div className="grid grid-cols-2 gap-4">
                            {!isRecording ? (
                              <button onClick={handleStartRecording} disabled={state.isLoading} className="py-4 rounded-2xl font-bold text-lg bg-red-900/30 text-red-400 border border-red-900/50 hover:bg-red-900/50 transition flex items-center justify-center gap-3">
                                <span className="w-4 h-4 bg-red-600 rounded-full"></span> Quay Video
                              </button>
                            ) : (
                              <button onClick={handleStopRecording} className="py-4 rounded-2xl font-bold text-lg bg-red-600 text-white hover:bg-red-700 transition flex items-center justify-center gap-3">
                                <div className="w-4 h-4 bg-white rounded-sm"></div> Dừng Quay
                              </button>
                            )}
                            <button onClick={() => fileInputRef.current?.click()} disabled={isRecording || state.isLoading} className="py-4 rounded-2xl font-bold text-lg bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 transition flex items-center justify-center gap-3">
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                              Tải Video
                            </button>
                            <input type="file" accept="video/*" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-4">
                            <button onClick={resetVideo} disabled={state.isLoading} className="py-4 rounded-2xl font-bold text-lg bg-white/5 text-gray-300 hover:bg-white/10 transition">Quay lại</button>
                            <button onClick={handleAnalyze} disabled={state.isLoading} className="py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl hover:shadow-indigo-500/20 transition transform active:scale-[0.98] flex items-center justify-center gap-3">Phân Tích Ngay</button>
                          </div>
                        )}
                  </div>
                </div>

                <div className="flex flex-col h-full">
                  {state.error && (
                    <div className="bg-red-900/20 border border-red-900/50 text-red-200 px-6 py-4 rounded-2xl mb-6 flex items-center gap-3 text-lg">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      {state.error}
                    </div>
                  )}

                  {state.result ? (
                    <div className="h-full"><AnalysisDisplay result={state.result} /></div>
                  ) : (
                    <div className="h-full min-h-[600px] flex flex-col items-center justify-center text-gray-500 border-4 border-dashed border-white/10 rounded-3xl p-10 text-center bg-white/5 backdrop-blur-sm">
                      <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 shadow-inner">
                        <span className="text-5xl grayscale opacity-50">✨</span>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-300">Khu vực phân tích</h3>
                      <p className="text-base mt-3 max-w-sm text-gray-500">Video của bạn sẽ hiển thị ở bên trái. <br/> Nhấn 'Phân Tích' để AI đưa ra nhận xét chi tiết tại đây.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default App;