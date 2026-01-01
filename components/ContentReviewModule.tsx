import React, { useState } from 'react';
import { analyzeTextContent, generatePresentationVideo } from '../services/geminiService';
import { AnalysisResponse, VideoState } from '../types';
import AnalysisDisplay from './AnalysisDisplay';

const ContentReviewModule: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [mode, setMode] = useState<'REVIEW' | 'GENERATE'>('REVIEW');
  const [analysisState, setAnalysisState] = useState<{ isLoading: boolean; result: AnalysisResponse | null; error: string | null }>({
    isLoading: false,
    result: null,
    error: null,
  });
  const [videoState, setVideoState] = useState<VideoState>({
    isGenerating: false,
    videoUri: null,
    error: null,
  });

  const handleAction = async () => {
    if (!inputText.trim()) return;
    setAnalysisState({ isLoading: true, result: null, error: null });
    
    try {
      const data = await analyzeTextContent(inputText, mode === 'GENERATE');
      setAnalysisState({ isLoading: false, result: data, error: null });
    } catch (err: any) {
      setAnalysisState({ isLoading: false, result: null, error: err.message });
    }
  };

  const handleGenerateVideo = async () => {
    if (window.aistudio && !await window.aistudio.hasSelectedApiKey()) {
        try {
            await window.aistudio.openSelectKey();
        } catch (e) {
            setVideoState(prev => ({ ...prev, error: "Cần chọn API Key để tạo video." }));
            return;
        }
    }

    const prompt = analysisState.result?.analysis || inputText;
    if (!prompt) return;

    setVideoState({ isGenerating: true, videoUri: null, error: null });
    try {
      const uri = await generatePresentationVideo(prompt.slice(0, 200));
      setVideoState({ isGenerating: false, videoUri: uri, error: null });
    } catch (err: any) {
      setVideoState({ isGenerating: false, videoUri: null, error: err.message || "Không thể tạo video." });
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 items-stretch">
      {/* Left Column: Input */}
      <div className="flex flex-col gap-6 h-full">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 flex flex-col h-full min-h-[600px]">
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setMode('REVIEW')}
              className={`flex-1 py-4 rounded-xl font-bold text-base transition ${mode === 'REVIEW' ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500 ring-offset-2' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
            >
              📝 Đánh Giá Nội Dung
            </button>
            <button
              onClick={() => setMode('GENERATE')}
              className={`flex-1 py-4 rounded-xl font-bold text-base transition ${mode === 'GENERATE' ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500 ring-offset-2' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
            >
              ✨ Nhờ AI Viết
            </button>
          </div>

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={mode === 'REVIEW' ? "Nhập nội dung bài thuyết trình của bạn vào đây (tối đa 2000 từ)..." : "Nhập chủ đề hoặc ý tưởng bạn muốn AI viết..."}
            className="w-full flex-grow p-6 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 focus:outline-none resize-none bg-gray-50 mb-6 text-lg leading-relaxed text-gray-800"
          />

          <button
            onClick={handleAction}
            disabled={analysisState.isLoading || !inputText.trim()}
            className="w-full py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xl hover:shadow-indigo-500/40 transition-all disabled:opacity-50 transform active:scale-[0.98]"
          >
            {analysisState.isLoading ? 'AI Đang Xử Lý...' : (mode === 'REVIEW' ? 'Gửi Giám Khảo AI' : 'Tạo Nội Dung')}
          </button>
        </div>

        {/* Video Generation Section */}
        {(analysisState.result || inputText) && (
            <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 p-8 rounded-3xl shadow-xl text-white border border-zinc-700">
                <h3 className="text-xl font-bold mb-3 flex items-center gap-3">
                    🎬 AI Minh Họa (Veo)
                </h3>
                <p className="text-gray-300 text-base mb-6">
                    Tạo một video minh họa ngắn chất lượng cao dựa trên nội dung văn bản này.
                </p>
                
                {videoState.videoUri ? (
                    <div className="rounded-2xl overflow-hidden border border-zinc-600 bg-black aspect-video mb-6 shadow-lg">
                        <video src={videoState.videoUri} controls className="w-full h-full" />
                    </div>
                ) : null}

                {videoState.error && (
                    <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-4 rounded-xl text-sm mb-4">
                        {videoState.error}
                    </div>
                )}

                <button
                    onClick={handleGenerateVideo}
                    disabled={videoState.isGenerating}
                    className="w-full py-4 bg-white/10 hover:bg-white/20 border border-white/30 rounded-2xl transition font-bold text-lg flex items-center justify-center gap-3"
                >
                    {videoState.isGenerating ? (
                        <>
                           <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                           Đang tạo video...
                        </>
                    ) : (
                        '🎥 Tạo Video Minh Họa'
                    )}
                </button>
                 <p className="text-sm text-gray-500 mt-3 text-center italic">*Yêu cầu API Key có trả phí (GCP)</p>
            </div>
        )}
      </div>

      {/* Right Column: Output */}
      <div className="flex flex-col h-full">
        {analysisState.result ? (
          <AnalysisDisplay result={analysisState.result} />
        ) : (
          <div className="h-full min-h-[600px] flex flex-col items-center justify-center text-gray-400 border-4 border-dashed border-zinc-800 rounded-3xl p-10 text-center bg-zinc-900/30">
            <div className="w-24 h-24 bg-zinc-800 rounded-full flex items-center justify-center mb-6 shadow-inner">
              <span className="text-5xl grayscale opacity-50">🤖</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-400">Sẵn sàng hỗ trợ</h3>
            <p className="text-base mt-3 max-w-sm text-gray-600">
              Kết quả phân tích nội dung hoặc bài viết do AI tạo sẽ xuất hiện tại đây.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContentReviewModule;