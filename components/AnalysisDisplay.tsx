import React from 'react';
import { ActionCode, AnalysisResponse } from '../types';

interface AnalysisDisplayProps {
  result: AnalysisResponse;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result }) => {
  const getHeaderColor = (code: ActionCode) => {
    switch (code) {
      case ActionCode.TAKE_A_BREAK:
      case ActionCode.IMPROVE_CONFIDENCE:
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case ActionCode.KEEP_GOING:
      case ActionCode.GREAT_JOB:
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case ActionCode.REVIEW_CONTENT:
      case ActionCode.IMPROVE_DESIGN:
      case ActionCode.SIMPLIFY_LAYOUT:
      case ActionCode.FIX_COLORS:
        return 'bg-violet-100 text-violet-800 border-violet-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getEmoji = (code: ActionCode) => {
    switch (code) {
      case ActionCode.TAKE_A_BREAK: return '☕';
      case ActionCode.KEEP_GOING: return '🔥';
      case ActionCode.IMPROVE_CONFIDENCE: return '💪';
      case ActionCode.GREAT_JOB: return '🌟';
      case ActionCode.REVIEW_CONTENT: return '📝';
      case ActionCode.IMPROVE_DESIGN: return '🎨';
      case ActionCode.SIMPLIFY_LAYOUT: return '📐';
      case ActionCode.FIX_COLORS: return '🌈';
      default: return '🤖';
    }
  };

  return (
    <div className="w-full bg-white rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up flex flex-col h-full min-h-[600px]">
      {/* Header */}
      <div className={`px-8 py-6 border-b flex items-center gap-4 ${getHeaderColor(result.actionCode)}`}>
        <div className="text-4xl bg-white bg-opacity-50 w-16 h-16 flex items-center justify-center rounded-full shadow-sm">
            {getEmoji(result.actionCode)}
        </div>
        <div>
          <h2 className="text-xl font-bold uppercase tracking-wide opacity-80">{result.mood}</h2>
          <p className="text-base font-medium opacity-70">Detected Mood</p>
        </div>
      </div>

      {/* Body */}
      <div className="p-8 flex-grow flex flex-col gap-8 bg-white">
        <div>
          <h3 className="text-gray-900 font-bold text-xl mb-4 flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
            </div>
            Phân tích hành vi
          </h3>
          <p className="text-gray-700 leading-loose text-lg bg-gray-50 p-6 rounded-2xl border border-gray-100">
            {result.analysis}
          </p>
        </div>

        <div>
          <h3 className="text-gray-900 font-bold text-xl mb-4 flex items-center gap-3">
             <div className="p-2 bg-pink-100 rounded-lg text-pink-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
             </div>
            Gợi ý hành động
          </h3>
          <ul className="space-y-4">
            {result.suggestions.map((suggestion, index) => (
              <li key={index} className="flex items-start gap-4 text-gray-700 text-lg">
                <span className="inline-block w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold mt-0.5 shadow-sm">
                  {index + 1}
                </span>
                <span className="flex-1 leading-relaxed">{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AnalysisDisplay;