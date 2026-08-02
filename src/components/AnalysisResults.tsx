import React, { useState } from 'react';
import { Analysis } from '../types';
import { ScoreGauge } from './ScoreGauge';
import { Sparkles, Copy, Check, Tag, ArrowRight, HelpCircle, ChevronDown, ChevronUp, FileText, ArrowLeft, Trash2 } from 'lucide-react';

interface AnalysisResultsProps {
  analysis: Analysis;
  onGenerateQuestions: (analysisId: string) => Promise<void>;
  isGeneratingQuestions: boolean;
  onBackToAnalyzer: () => void;
  onDeleteHistory?: (id: string) => Promise<void>;
}

export const AnalysisResults: React.FC<AnalysisResultsProps> = ({
  analysis,
  onGenerateQuestions,
  isGeneratingQuestions,
  onBackToAnalyzer,
  onDeleteHistory
}) => {
  const [copiedKeywordIndex, setCopiedKeywordIndex] = useState<number | null>(null);
  const [copiedBulletIndex, setCopiedBulletIndex] = useState<number | null>(null);
  const [copiedQuestionIndex, setCopiedQuestionIndex] = useState<number | null>(null);
  const [allKeywordsCopied, setAllKeywordsCopied] = useState(false);
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(0);

  const handleCopyKeywords = () => {
    if (analysis.missingKeywords.length > 0) {
      navigator.clipboard.writeText(analysis.missingKeywords.join(', '));
      setAllKeywordsCopied(true);
      setTimeout(() => setAllKeywordsCopied(false), 2000);
    }
  };

  const handleCopySingleKeyword = (keyword: string, idx: number) => {
    navigator.clipboard.writeText(keyword);
    setCopiedKeywordIndex(idx);
    setTimeout(() => setCopiedKeywordIndex(null), 2000);
  };

  const handleCopyBullet = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedBulletIndex(idx);
    setTimeout(() => setCopiedBulletIndex(null), 2000);
  };

  const handleCopyQuestion = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedQuestionIndex(idx);
    setTimeout(() => setCopiedQuestionIndex(null), 2000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 mb-12">
      
      {/* Top Action Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToAnalyzer}
          className="neu-button px-4 py-2 font-jetbrains text-xs font-semibold text-[#1E2938] flex items-center gap-2 hover:text-[#006666] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>New Analysis</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="font-jetbrains text-xs text-[#1E2938]/60 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" />
            <span>{analysis.resumeFileName}</span>
          </span>
          {onDeleteHistory && (
            <button
              onClick={() => onDeleteHistory(analysis._id)}
              className="neu-button p-2 text-[#FF2157] hover:bg-[#FF2157]/10 cursor-pointer ml-2"
              title="Delete this analysis record"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Score & Summary Card */}
      <div className="neu-flat p-6 sm:p-8 flex flex-col md:flex-row items-center justify-around gap-8">
        {/* Score Dial */}
        <div className="w-full md:w-1/2 flex justify-center">
          <ScoreGauge score={analysis.matchScore} />
        </div>

        {/* Overview Details */}
        <div className="w-full md:w-1/2 space-y-4 text-left">
          <div className="inline-block neu-inset-sm px-3 py-1 font-jetbrains text-xs font-bold text-[#006666] uppercase tracking-wider">
            Analysis Report
          </div>
          <h2 className="font-space font-bold text-2xl text-[#1E2938] tracking-tight">
            Match Assessment Summary
          </h2>
          <p className="font-jetbrains text-xs text-[#1E2938]/80 leading-relaxed">
            {analysis.matchScore >= 75 ? (
              <>
                Strong alignment detected! The candidate profile demonstrates primary requirements. Integrating the <strong>{analysis.missingKeywords.length} missing keywords</strong> and STAR-metric bullet points below will further maximize ATS parsing accuracy.
              </>
            ) : analysis.matchScore >= 50 ? (
              <>
                Moderate fit. The resume covers core fundamentals but lacks key specialized terms (e.g., <strong>{analysis.missingKeywords.slice(0, 3).join(', ')}</strong>). Use the AI-rewritten bullet points below to optimize achievements.
              </>
            ) : (
              <>
                Significant ATS keyword gaps identified. We recommend embedding the <strong>{analysis.missingKeywords.length} identified keywords</strong> directly into experience bullet points before submitting.
              </>
            )}
          </p>

          <div className="pt-2 flex flex-wrap gap-4 text-xs font-jetbrains text-[#1E2938]/70 border-t border-[#A3B1C6]/30">
            <div>
              <span className="text-[#1E2938]/50 block">Keywords Missing:</span>
              <span className="font-bold text-[#FF2157]">{analysis.missingKeywords.length} Terms</span>
            </div>
            <div className="border-l border-[#A3B1C6]/30 pl-4">
              <span className="text-[#1E2938]/50 block">Rewritten Bullets:</span>
              <span className="font-bold text-[#00A63D]">3 STAR Examples</span>
            </div>
            <div className="border-l border-[#A3B1C6]/30 pl-4">
              <span className="text-[#1E2938]/50 block">Interview Coach:</span>
              <span className="font-bold text-[#006666]">
                {analysis.interviewQuestions.length > 0 ? '5 Generated' : 'Ready On-Demand'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Missing Keywords Chips Section */}
      <div className="neu-flat p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#A3B1C6]/30">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#FE9900]" />
            <h3 className="font-space font-bold text-lg text-[#1E2938]">
              Missing ATS Keywords & Skills ({analysis.missingKeywords.length})
            </h3>
          </div>
          <button
            onClick={handleCopyKeywords}
            id="copy-all-keywords-btn"
            className="neu-button px-4 py-2 font-jetbrains text-xs font-bold text-[#006666] flex items-center justify-center gap-2 hover:bg-[#F1F2F5] cursor-pointer"
          >
            {allKeywordsCopied ? (
              <>
                <Check className="w-4 h-4 text-[#00A63D]" />
                <span className="text-[#00A63D]">Copied All!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy All Keywords</span>
              </>
            )}
          </button>
        </div>

        <p className="font-jetbrains text-xs text-[#1E2938]/70">
          These technical skills and domain terms appear in the target job description but were missing or weak in the resume:
        </p>

        {/* Chips Container */}
        <div className="flex flex-wrap gap-2.5 pt-2">
          {analysis.missingKeywords.map((keyword, idx) => (
            <button
              key={idx}
              onClick={() => handleCopySingleKeyword(keyword, idx)}
              title="Click to copy term"
              className="neu-button px-3.5 py-2 font-jetbrains text-xs font-semibold text-[#1E2938] flex items-center gap-2 hover:text-[#006666] cursor-pointer border border-[#FE9900]/30 hover:border-[#006666]/50 transition-all"
            >
              <span>{keyword}</span>
              {copiedKeywordIndex === idx ? (
                <Check className="w-3.5 h-3.5 text-[#00A63D]" />
              ) : (
                <Copy className="w-3.5 h-3.5 opacity-40 hover:opacity-100" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Rewritten Bullet Points (Before / After Comparison) */}
      <div className="neu-flat p-6 sm:p-8 space-y-6">
        <div className="pb-3 border-b border-[#A3B1C6]/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#006666]" />
            <h3 className="font-space font-bold text-lg text-[#1E2938]">
              3 AI Rewritten Bullet Points (STAR Method)
            </h3>
          </div>
          <span className="neu-inset-sm px-2.5 py-1 text-[11px] font-jetbrains text-[#006666] font-bold">
            ATS Impact Optimized
          </span>
        </div>

        <p className="font-jetbrains text-xs text-[#1E2938]/70">
          We extracted weak/vague bullet points from the resume and transformed them into quantified, action-driven STAR statements tailored to the JD:
        </p>

        {/* 3 Comparison Cards */}
        <div className="space-y-6">
          {analysis.rewrittenBullets.map((bullet, idx) => (
            <div key={idx} className="neu-flat-sm p-5 border border-[#A3B1C6]/30 space-y-4">
              
              <div className="flex items-center justify-between font-jetbrains text-xs font-bold text-[#1E2938]/80">
                <span className="neu-circle-inset px-3 py-1 text-[#006666]">
                  Bullet Optimization #{idx + 1}
                </span>
                <button
                  onClick={() => handleCopyBullet(bullet.rewritten, idx)}
                  id={`copy-bullet-${idx}`}
                  className="neu-primary px-3 py-1.5 text-[11px] font-jetbrains flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedBulletIndex === idx ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#00A63D]" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Rewritten Bullet</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Original Weak Bullet */}
                <div className="neu-inset p-4 space-y-2 border-l-4 border-[#FF2157]">
                  <div className="flex items-center justify-between text-[11px] font-jetbrains font-bold text-[#FF2157]">
                    <span>BEFORE: ORIGINAL WEAK BULLET</span>
                  </div>
                  <p className="font-jetbrains text-xs text-[#1E2938]/80 italic leading-relaxed">
                    "{bullet.original}"
                  </p>
                </div>

                {/* AI Rewritten Bullet */}
                <div className="neu-flat-sm p-4 space-y-2 border-l-4 border-[#00A63D] bg-[#00A63D]/5">
                  <div className="flex items-center justify-between text-[11px] font-jetbrains font-bold text-[#00A63D]">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> AFTER: HIGH-IMPACT REWRITE
                    </span>
                  </div>
                  <p className="font-jetbrains text-xs font-semibold text-[#1E2938] leading-relaxed">
                    "{bullet.rewritten}"
                  </p>
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Stretch Feature: Interview Coach & Likely Questions */}
      <div className="neu-flat p-6 sm:p-8 space-y-6 border-2 border-[#006666]/30">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#A3B1C6]/30">
          <div>
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#006666]" />
              <h3 className="font-space font-bold text-xl text-[#1E2938]">
                Interview Coach (5 Likely Questions)
              </h3>
            </div>
            <p className="font-jetbrains text-xs text-[#1E2938]/70 mt-1">
              Generate 5 targeted technical & behavioral questions designed specifically around the identified gap areas.
            </p>
          </div>

          {analysis.interviewQuestions.length === 0 && (
            <button
              onClick={() => onGenerateQuestions(analysis._id)}
              disabled={isGeneratingQuestions}
              id="generate-interview-questions-btn"
              className="neu-primary px-6 py-3 font-jetbrains font-bold text-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              {isGeneratingQuestions ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Generating 5 Questions...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#FE9900]" />
                  <span>Generate Interview Questions</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Display Generated Questions */}
        {analysis.interviewQuestions.length > 0 ? (
          <div className="space-y-4">
            <p className="font-jetbrains text-xs font-bold text-[#006666] flex items-center gap-2">
              <Check className="w-4 h-4 text-[#00A63D]" />
              5 Custom Interview Questions Ready for Practice:
            </p>

            <div className="space-y-3">
              {analysis.interviewQuestions.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className="neu-flat-sm p-4 border border-[#A3B1C6]/30 space-y-2 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="neu-circle p-2 font-space font-bold text-xs text-[#006666] shrink-0 w-8 h-8 flex items-center justify-center">
                        Q{qIdx + 1}
                      </span>
                      <p className="font-jetbrains text-xs font-bold text-[#1E2938] pt-1 leading-relaxed">
                        {q}
                      </p>
                    </div>

                    <button
                      onClick={() => handleCopyQuestion(q, qIdx)}
                      className="neu-button p-2 text-[#006666] shrink-0 cursor-pointer"
                      title="Copy Question"
                    >
                      {copiedQuestionIndex === qIdx ? (
                        <Check className="w-3.5 h-3.5 text-[#00A63D]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 opacity-60" />
                      )}
                    </button>
                  </div>

                  {/* Accordion Tip for how to answer */}
                  <div className="pt-2 border-t border-[#A3B1C6]/20">
                    <button
                      onClick={() => setExpandedQuestion(expandedQuestion === qIdx ? null : qIdx)}
                      className="font-jetbrains text-[11px] text-[#006666] font-semibold flex items-center gap-1 cursor-pointer hover:underline"
                    >
                      <span>{expandedQuestion === qIdx ? 'Hide Strategy Tip' : 'Show Answer Strategy'}</span>
                      {expandedQuestion === qIdx ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>

                    {expandedQuestion === qIdx && (
                      <div className="neu-inset p-3 mt-2 text-[11px] font-jetbrains text-[#1E2938]/80 space-y-1">
                        <p className="font-bold text-[#006666]">💡 Recommended Strategy:</p>
                        <p>
                          Structure your response using the <strong>STAR method (Situation, Task, Action, Result)</strong>.
                          Emphasize key keywords like <span className="font-semibold text-[#1E2938]">{analysis.missingKeywords[qIdx % analysis.missingKeywords.length] || 'core technical competencies'}</span> to demonstrate mastery during the interview.
                        </p>
                      </div>
                    )}
                  </div>

                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="neu-inset p-8 text-center space-y-3 rounded-xl">
            <HelpCircle className="w-8 h-8 text-[#006666] mx-auto opacity-60" />
            <p className="font-jetbrains text-xs font-semibold text-[#1E2938]">
              Click "Generate Interview Questions" above to trigger AI generation of 5 likely interview questions tailored specifically to this job description & your missing resume skills!
            </p>
          </div>
        )}

      </div>

    </div>
  );
};
