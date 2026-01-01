import React, { useState, useRef, useCallback } from 'react';
import { analyzeMedia } from '../services/geminiService';
import { AnalysisResponse, Scenario } from '../types';
import AnalysisDisplay from './AnalysisDisplay';

const SlideReviewModule: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const [analysisState, setAnalysisState] = useState<{ isLoading: boolean; result: AnalysisResponse | null; error: string | null }>({
    isLoading: false,
    result: null,
    error: null,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setAnalysisState({ isLoading: false, result: null, error: null });
    } else {
      setAnalysisState(prev => ({ ...prev, error: "Vui lòng chỉ tải lên file hình ảnh (JPG, PNG)." }));
    }
  };

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, []);

  const handleAnalyze = async () => {
    if (!imageFile) return;

    setAnalysisState({ isLoading: true, result: null, error: null });

    try {
      const reader = new FileReader();
      reader.readAsDataURL(imageFile);
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        try {
          const data = await analyzeMedia(base64Data, imageFile.type, Scenario.SLIDE_REVIEW);
          setAnalysisState({ isLoading: false, result: data, error: null });
        } catch (err: any) {
           setAnalysisState({ isLoading: false, result: null, error: err.message });
        }
      };
    } catch (err: any) {
      setAnalysisState({ isLoading: false, result: null, error: "Lỗi xử lý ảnh." });
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 items-stretch">
      {/* Left Column: Upload Area */}
      <div className="flex flex-col gap-6 h-full">
        <div 
          className={`
            border-4 border-dashed rounded-3xl h-[600px] flex flex-col items-center justify-center transition-all cursor-pointer relative overflow-hidden bg-zinc-900/30
            ${isDragging ? 'border-indigo-500 bg-indigo-900/20 scale-[1.01] shadow-2xl' : 'border-zinc-700 hover:border-indigo-500 hover:bg-zinc-900/50'}
          `}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          {previewUrl ? (
            <div className="w-full h-full p-4 flex items-center justify-center bg-black/50">
                <img src={previewUrl} alt="Slide Preview" className="max-w-full max-h-full object-contain shadow-2xl rounded-lg" />
            </div>
          ) : (
            <div className="text-center p-8 pointer-events-none">
              <div className="w-24 h-24 bg-zinc-800 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-6 text-5xl shadow-lg border border-zinc-700">
                🖼️
              </div>
              <p className="text-gray-300 font-bold text-2xl">Kéo & Thả Slide vào đây</p>
              <p className="text-gray-500 text-lg mt-3">hoặc nhấn để chọn ảnh</p>
            </div>
          )}
          
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} 
          />
        </div>

        <div className="flex gap-4">
            {previewUrl && (
                <button
                    onClick={(e) => { e.stopPropagation(); setImageFile(null); setPreviewUrl(null); setAnalysisState({isLoading: false, result: null, error: null}); }}
                    className="flex-1 py-4 rounded-2xl font-bold text-lg bg-zinc-800 text-gray-300 hover:bg-zinc-700 transition-colors"
                >
                    Xóa Ảnh
                </button>
            )}
            <button
                onClick={handleAnalyze}
                disabled={!imageFile || analysisState.isLoading}
                className={`
                    flex-1 py-4 rounded-2xl font-bold text-lg text-white shadow-xl transition-all flex items-center justify-center gap-3
                    ${!imageFile || analysisState.isLoading ? 'bg-zinc-800 text-gray-500 cursor-not-allowed border border-zinc-700' : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:shadow-indigo-500/40 transform active:scale-[0.98]'}
                `}
            >
                {analysisState.isLoading ? (
                    <>
                        <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                        Đang Soi...
                    </>
                ) : '🔍 Phân Tích Thiết Kế'}
            </button>
        </div>
      </div>

      {/* Right Column: Result */}
      <div className="flex flex-col h-full">
        {analysisState.result ? (
          <AnalysisDisplay result={analysisState.result} />
        ) : (
          <div className="h-full min-h-[600px] flex flex-col items-center justify-center text-gray-500 border-4 border-dashed border-zinc-800 rounded-3xl p-10 text-center bg-zinc-900/30">
            <div className="w-24 h-24 bg-zinc-800 rounded-full flex items-center justify-center mb-6 shadow-inner">
              <span className="text-5xl grayscale opacity-50">🎨</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-400">Trợ lý Design</h3>
            <p className="text-base mt-3 max-w-sm text-gray-600">
              Tải ảnh slide lên để AI "bắt bệnh" về màu sắc, bố cục và font chữ. Nhận xét chi tiết sẽ hiện ở đây.
            </p>
          </div>
        )}
         {analysisState.error && (
            <div className="mt-6 bg-red-900/20 border border-red-900/50 text-red-200 px-6 py-4 rounded-2xl flex items-center gap-3 text-lg">
                <span>⚠️</span> {analysisState.error}
            </div>
        )}
      </div>
    </div>
  );
};

export default SlideReviewModule;