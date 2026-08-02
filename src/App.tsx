import React, { useState, useEffect } from 'react';
import { User, Analysis } from './types';
import { Header } from './components/Header';
import { AnalyzerForm } from './components/AnalyzerForm';
import { AnalysisResults } from './components/AnalysisResults';
import { HistoryList } from './components/HistoryList';
import { GoogleSignInButton } from './components/GoogleSignInButton';
import { Cpu, Sparkles, CheckCircle2, ShieldCheck, Zap, FileSearch, ArrowRight } from 'lucide-react';

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('smarthire_jwt'));
  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<Analysis[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<Analysis | null>(null);
  
  const [activeTab, setActiveTab] = useState<'analyzer' | 'history'>('analyzer');
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Initialize auth check on mount
  useEffect(() => {
    if (token) {
      fetchCurrentUser(token);
    } else {
      setIsAuthLoading(false);
    }
  }, [token]);

  // Fetch current user details
  const fetchCurrentUser = async (jwtToken: string) => {
    try {
      setIsAuthLoading(true);
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${jwtToken}` }
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        fetchHistory(jwtToken);
      } else {
        // Token invalid or expired
        handleLogout();
      }
    } catch (err) {
      console.error('Fetch user error:', err);
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Fetch history list
  const fetchHistory = async (jwtToken: string) => {
    try {
      const res = await fetch('/api/history', {
        headers: { 'Authorization': `Bearer ${jwtToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error('Fetch history error:', err);
    }
  };

  // Handle Google OAuth Sign In
  const handleGoogleLogin = async (idToken: string) => {
    try {
      setIsAuthLoading(true);
      setErrorMessage(null);
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('smarthire_jwt', data.token);
        setToken(data.token);
        setUser(data.user);
        fetchHistory(data.token);
      } else {
        setErrorMessage(data.error || 'Google login failed');
      }
    } catch (err: any) {
      setErrorMessage('Network error during Google authentication.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Handle Quick Demo Account Login
  const handleDemoLogin = async () => {
    try {
      setIsAuthLoading(true);
      setErrorMessage(null);
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('smarthire_jwt', data.token);
        setToken(data.token);
        setUser(data.user);
        fetchHistory(data.token);
      } else {
        setErrorMessage(data.error || 'Demo login failed');
      }
    } catch (err: any) {
      setErrorMessage('Network error during demo authentication.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem('smarthire_jwt');
    setToken(null);
    setUser(null);
    setHistory([]);
    setSelectedAnalysis(null);
    setActiveTab('analyzer');
    setIsAuthLoading(false);
  };

  // Handle Resume Analysis Submission
  const handleAnalyzeResume = async (file: File | null, resumeText: string, jobDescription: string) => {
    if (!token) {
      setErrorMessage('Please sign in to analyze your resume.');
      return;
    }

    try {
      setIsAnalyzing(true);
      setErrorMessage(null);

      const formData = new FormData();
      if (file) {
        formData.append('resume', file);
      }
      formData.append('resumeText', resumeText);
      formData.append('jobDescription', jobDescription);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        setSelectedAnalysis(data);
        setActiveTab('analyzer');
        // Refresh history
        fetchHistory(token);
      } else {
        setErrorMessage(data.error || 'Failed to analyze resume.');
      }
    } catch (err: any) {
      setErrorMessage('Failed to connect to analysis engine.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle Generating 5 Interview Questions
  const handleGenerateQuestions = async (analysisId: string) => {
    if (!token) return;

    try {
      setIsGeneratingQuestions(true);
      const res = await fetch(`/api/analyze/${analysisId}/interview-questions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await res.json();

      if (res.ok && data.interviewQuestions) {
        // Update current selected analysis with generated questions
        setSelectedAnalysis(prev => prev ? { ...prev, interviewQuestions: data.interviewQuestions } : null);
        // Refresh history list
        fetchHistory(token);
      } else {
        setErrorMessage(data.error || 'Failed to generate interview questions.');
      }
    } catch (err: any) {
      setErrorMessage('Network error generating interview questions.');
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  // Delete History Record
  const handleDeleteHistory = async (id: string) => {
    if (!token) return;

    try {
      const res = await fetch(`/api/history/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setHistory(prev => prev.filter(h => h._id !== id));
        if (selectedAnalysis?._id === id) {
          setSelectedAnalysis(null);
        }
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[#1E2938] flex flex-col font-space">
      
      {/* Header Navigation */}
      <Header
        user={user}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'history') {
            setSelectedAnalysis(null);
          }
        }}
        historyCount={history.length}
        onLogout={handleLogout}
        onGoogleLogin={handleGoogleLogin}
        onDemoLogin={handleDemoLogin}
        isLoggingIn={isAuthLoading}
      />

      {/* Main App Canvas */}
      <main className="flex-1 px-4 sm:px-8 py-4">
        
        {/* Error Alert Banner */}
        {errorMessage && (
          <div className="max-w-4xl mx-auto mb-6 p-4 bg-[#FF2157]/10 border border-[#FF2157]/40 rounded-xl flex items-center justify-between gap-3 text-[#FF2157] text-xs font-jetbrains">
            <span>{errorMessage}</span>
            <button
              onClick={() => setErrorMessage(null)}
              className="neu-button px-2 py-1 text-[10px] uppercase font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* LOGGED IN USER VIEW */}
        {user ? (
          <div>
            {activeTab === 'analyzer' ? (
              <div>
                {selectedAnalysis ? (
                  <AnalysisResults
                    analysis={selectedAnalysis}
                    onGenerateQuestions={handleGenerateQuestions}
                    isGeneratingQuestions={isGeneratingQuestions}
                    onBackToAnalyzer={() => setSelectedAnalysis(null)}
                    onDeleteHistory={handleDeleteHistory}
                  />
                ) : (
                  <AnalyzerForm
                    onAnalyze={handleAnalyzeResume}
                    isLoading={isAnalyzing}
                  />
                )}
              </div>
            ) : (
              <HistoryList
                history={history}
                onSelectAnalysis={(analysis) => {
                  setSelectedAnalysis(analysis);
                  setActiveTab('analyzer');
                }}
                onDeleteHistory={handleDeleteHistory}
                onNewAnalysis={() => {
                  setSelectedAnalysis(null);
                  setActiveTab('analyzer');
                }}
              />
            )}
          </div>
        ) : (
          
          /* UNAUTHENTICATED / SIGN-IN LANDING SCREEN */
          <div className="max-w-4xl mx-auto my-8 space-y-12">
            
            {/* Hero Banner */}
            <div className="neu-flat p-8 sm:p-12 text-center space-y-6">
              
              <div className="inline-flex items-center gap-2 neu-inset-sm px-4 py-1.5 rounded-full font-jetbrains text-xs font-bold text-[#006666]">
                <Sparkles className="w-4 h-4 text-[#FE9900]" />
                <span>Next-Gen AI ATS Optimizer & Interview Coach</span>
              </div>

              <h1 className="font-space font-extrabold text-3xl sm:text-5xl text-[#1E2938] leading-tight tracking-tight">
                Optimize Your Resume for ATS & Master Every Interview
              </h1>

              <p className="font-jetbrains text-sm sm:text-base text-[#1E2938]/80 max-w-2xl mx-auto leading-relaxed">
                SmartHire parses your candidate PDF resume against target job descriptions, delivering instant match scores, missing ATS keywords, 3 STAR-method bullet point rewrites, and 5 tailored interview questions.
              </p>

              {/* Login Actions Card */}
              <div className="pt-4 max-w-sm mx-auto">
                <GoogleSignInButton
                  onSuccess={handleGoogleLogin}
                  onDemoLogin={handleDemoLogin}
                  isLoading={isAuthLoading}
                />
              </div>

            </div>

            {/* Feature Highlights Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="neu-flat p-6 space-y-3">
                <div className="neu-circle w-12 h-12 flex items-center justify-center text-[#006666]">
                  <FileSearch className="w-6 h-6" />
                </div>
                <h3 className="font-space font-bold text-lg text-[#1E2938]">
                  ATS Match Score & Gaps
                </h3>
                <p className="font-jetbrains text-xs text-[#1E2938]/70 leading-relaxed">
                  Calculate precise match percentage and extract high-value missing industry skills and keywords from the job description.
                </p>
              </div>

              <div className="neu-flat p-6 space-y-3">
                <div className="neu-circle w-12 h-12 flex items-center justify-center text-[#00A63D]">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="font-space font-bold text-lg text-[#1E2938]">
                  3 STAR Bullet Rewrites
                </h3>
                <p className="font-jetbrains text-xs text-[#1E2938]/70 leading-relaxed">
                  Automatically rewrite weak, passive resume bullet points into high-impact STAR-method statements with quantifiable metrics.
                </p>
              </div>

              <div className="neu-flat p-6 space-y-3">
                <div className="neu-circle w-12 h-12 flex items-center justify-center text-[#FE9900]">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-space font-bold text-lg text-[#1E2938]">
                  5 Interview Questions
                </h3>
                <p className="font-jetbrains text-xs text-[#1E2938]/70 leading-relaxed">
                  Generate 5 realistic technical and behavioral interview questions tailored directly to your identified skill gap areas.
                </p>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-[#A3B1C6]/30 bg-[#E7E5E4]/80 text-center font-jetbrains text-xs text-[#1E2938]/60">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} SmartHire AI • Tactile Neumorphism Design System</p>
          <p className="flex items-center gap-2 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-[#00A63D] inline-block animate-pulse"></span>
            <span>Groq API & Gemini 2.5 Engine Active</span>
          </p>
        </div>
      </footer>

    </div>
  );
}
