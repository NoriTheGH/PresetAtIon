import React from 'react';
import { Scenario } from '../types';
import { SCENARIO_DESCRIPTIONS } from '../constants';

interface ScenarioSelectorProps {
  currentScenario: Scenario;
  onSelect: (scenario: Scenario) => void;
  disabled: boolean;
}

const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({ currentScenario, onSelect, disabled }) => {
  const scenarios = [
    { id: Scenario.CONTENT_REVIEW, icon: '📝', label: 'Nội Dung' },
    { id: Scenario.PRESENTATION, icon: '🎤', label: 'Trình Bày' },
    { id: Scenario.SLIDE_REVIEW, icon: '🎨', label: 'Đánh Giá Slide' },
  ];

  return (
    <div className="w-full mb-8">
      <div className="flex flex-wrap gap-4 justify-center">
        {scenarios.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            disabled={disabled}
            className={`
              flex items-center gap-3 px-8 py-5 rounded-2xl font-bold text-lg transition-all shadow-lg
              ${
                currentScenario === s.id
                  ? 'bg-indigo-600 text-white shadow-indigo-500/50 transform scale-105 border-2 border-indigo-400'
                  : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700 border-2 border-zinc-700 hover:border-gray-500'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <span className="text-2xl">{s.icon}</span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      <p className="text-center text-gray-500 mt-4 text-base italic">
        {SCENARIO_DESCRIPTIONS[currentScenario]}
      </p>
    </div>
  );
};

export default ScenarioSelector;