import React from 'react';
import { GraduationCap } from 'lucide-react';
import type { AppView } from '../types/quiz';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-slate-200 bg-white mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <GraduationCap className="w-4 h-4 text-indigo-600" />
          <span>AI Quiz Assistant</span>
        </div>

        <div className="flex items-center gap-6 text-sm text-slate-600">
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="hover:text-slate-900 font-medium transition-colors whitespace-nowrap shrink-0"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('help')}
            className="hover:text-slate-900 font-medium transition-colors whitespace-nowrap shrink-0"
          >
            Help
          </button>
        </div>
      </div>
    </footer>
  );
};
