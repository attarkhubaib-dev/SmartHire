import React from 'react';
import { User } from '../types';
import { Sparkles, History, LogOut, FileText, Cpu } from 'lucide-react';
import { GoogleSignInButton } from './GoogleSignInButton';

interface HeaderProps {
  user: User | null;
  activeTab: 'analyzer' | 'history';
  setActiveTab: (tab: 'analyzer' | 'history') => void;
  historyCount: number;
  onLogout: () => void;
  onGoogleLogin: (idToken: string) => void;
  onDemoLogin: () => void;
  isLoggingIn?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  activeTab,
  setActiveTab,
  historyCount,
  onLogout,
  onGoogleLogin,
  onDemoLogin,
  isLoggingIn
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#E7E5E4]/90 backdrop-blur-md border-b border-[#A3B1C6]/40 py-2.5 px-4 sm:px-8 mb-6 transition-all shadow-sm">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Logo & Brand Identity */}
        <div 
          className="flex items-center gap-3 cursor-pointer group" 
          onClick={() => setActiveTab('analyzer')}
        >
          {/* Ring Container around Logo */}
          <div className="p-1 rounded-full border-2 border-[#006666] ring-2 ring-[#006666]/30 bg-[#E7E5E4] shadow-sm flex items-center justify-center transition-transform group-hover:scale-105">
            <div className="neu-circle p-2 flex items-center justify-center">
              <img
                src="https://img.icons8.com/external-tal-revivo-shadow-tal-revivo/96/external-search-for-female-staff-in-outsourcing-company-jobs-shadow-tal-revivo.png"
                alt="SmartHire Logo"
                className="w-8 h-8 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-space font-bold text-xl sm:text-2xl tracking-tight text-[#1E2938]">
                Smart<span className="text-[#006666]">Hire</span>
              </h1>
              <span className="neu-inset-sm px-2.5 py-0.5 text-[10px] font-jetbrains font-bold text-[#006666] uppercase tracking-wider rounded-full border border-[#006666]/30 bg-[#006666]/5">
                AI Coach
              </span>
            </div>
            <p className="font-jetbrains text-[11px] text-[#1E2938]/70 hidden sm:block">
              Resume Analyzer & Interview Coach
            </p>
          </div>
        </div>

        {/* Tab Navigation Segmented Control */}
        {user && (
          <div className="neu-inset p-1.5 flex items-center gap-1.5 rounded-xl border border-[#A3B1C6]/20">
            <button
              onClick={() => setActiveTab('analyzer')}
              id="tab-analyzer-btn"
              className={`px-4 py-2 rounded-lg font-jetbrains text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'analyzer'
                  ? 'neu-button font-bold text-[#006666] shadow-sm'
                  : 'text-[#1E2938]/70 hover:text-[#1E2938] hover:bg-[#F1F2F5]/50'
              }`}
            >
              <FileText className="w-4 h-4 text-[#006666]" />
              <span>Resume Analyzer</span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              id="tab-history-btn"
              className={`px-4 py-2 rounded-lg font-jetbrains text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'history'
                  ? 'neu-button font-bold text-[#006666] shadow-sm'
                  : 'text-[#1E2938]/70 hover:text-[#1E2938] hover:bg-[#F1F2F5]/50'
              }`}
            >
              <History className="w-4 h-4 text-[#006666]" />
              <span>History</span>
              {historyCount > 0 && (
                <span className="neu-primary px-2 py-0.2 text-[10px] font-bold rounded-full">
                  {historyCount}
                </span>
              )}
            </button>
          </div>
        )}

        {/* User Account Controls or Google Sign In */}
        <div>
          {user ? (
            <div className="flex items-center gap-3 neu-flat-sm p-1.5 pl-3 border border-[#006666]/20 rounded-xl">
              <div className="relative">
                <img
                  src={user.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.id}`}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border-2 border-[#006666] ring-2 ring-[#006666]/20"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/bottts/svg?seed=${user.name}`;
                  }}
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#00A63D] border-2 border-[#E7E5E4] rounded-full"></span>
              </div>
              <div className="hidden md:block text-left pr-1">
                <p className="font-jetbrains text-xs font-bold text-[#1E2938] leading-tight truncate max-w-[130px]">
                  {user.name}
                </p>
                <p className="font-jetbrains text-[10px] text-[#1E2938]/60 truncate max-w-[130px]">
                  {user.email}
                </p>
              </div>
              <button
                onClick={onLogout}
                title="Sign Out"
                id="signout-btn"
                className="neu-button p-2 text-[#FF2157] hover:bg-[#FF2157]/10 rounded-lg cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="w-full sm:w-auto">
              <GoogleSignInButton
                onSuccess={onGoogleLogin}
                onDemoLogin={onDemoLogin}
                isLoading={isLoggingIn}
              />
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
