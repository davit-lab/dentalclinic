import React from 'react';
import { motion } from 'motion/react';

interface ToothProps {
  id: number;
  status?: 'healthy' | 'decay' | 'missing' | 'filled' | 'crown';
  onClick?: (id: number) => void;
}

const Tooth: React.FC<ToothProps> = ({ id, status = 'healthy', onClick }) => {
  const getColor = () => {
    switch (status) {
      case 'decay': return '#ef4444';
      case 'missing': return '#d1d5db';
      case 'filled': return '#3b82f6';
      case 'crown': return '#f59e0b';
      default: return '#ffffff';
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.1 }}
      onClick={() => onClick?.(id)}
      className="cursor-pointer flex flex-col items-center"
    >
      <svg width="40" height="50" viewBox="0 0 40 50" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M5 15C5 8 10 5 20 5C30 5 35 8 35 15V35C35 42 30 45 20 45C10 45 5 42 5 35V15Z"
          fill={getColor()}
          stroke="#374151"
          strokeWidth="2"
        />
        <path
          d="M10 15C10 10 15 8 20 8C25 8 30 10 30 15"
          stroke="#374151"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
      </svg>
      <span className="text-[10px] font-bold text-gray-500 mt-1">{id}</span>
    </motion.div>
  );
};

const DentalChart: React.FC<{ onToothClick?: (id: number) => void; toothStatuses?: Record<number, any> }> = ({ onToothClick, toothStatuses = {} }) => {
  const upperTeeth = Array.from({ length: 16 }, (_, i) => i + 1);
  const lowerTeeth = Array.from({ length: 16 }, (_, i) => 32 - i);

  return (
    <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm overflow-x-auto">
      <div className="min-w-[700px]">
        <div className="flex justify-between mb-8">
          {upperTeeth.map(id => (
            <Tooth key={id} id={id} status={toothStatuses[id]} onClick={onToothClick} />
          ))}
        </div>
        <div className="h-px bg-gray-100 w-full mb-8" />
        <div className="flex justify-between">
          {lowerTeeth.map(id => (
            <Tooth key={id} id={id} status={toothStatuses[id]} onClick={onToothClick} />
          ))}
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-4 justify-center">
        {[
          { label: 'Healthy', color: 'bg-white border-gray-300' },
          { label: 'Decay', color: 'bg-red-500' },
          { label: 'Filled', color: 'bg-blue-500' },
          { label: 'Crown', color: 'bg-amber-500' },
          { label: 'Missing', color: 'bg-gray-300' },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded ${item.color} border`} />
            <span className="text-xs font-medium text-gray-600">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DentalChart;
