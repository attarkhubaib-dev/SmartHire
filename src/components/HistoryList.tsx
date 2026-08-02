import React from 'react';
import { Analysis } from '../types';
import { FileText, Calendar, Trash2, ArrowRight, Sparkles, Clock } from 'lucide-react';

interface HistoryListProps {
  history: Analysis[];
  onSelectAnalysis: (analysis: Analysis) => void;
  onDeleteHistory: (id: string) => Promise<void>;
  onNewAnalysis: () => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({
  history,
  onSelectAnalysis,
  onDeleteHistory,
  onNewAnalysis
}) => {

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  const getScoreBadgeClass = (score: number) => {
    if (score >= 75) return 'text-[#00A63D] border-[#00A63D]/40 bg-[#00A63D]/10';
    if (score >= 50) return 'text-[#FE9900] border-[#FE9900]/40 bg-[#FE9900]/10';
    return 'text-[#FF2157] border-[#FF2157]/40 bg-[#FF2157]/10';
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 mb-12">
      
      {/* Header */}
      <div className="neu-flat p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#006666]" />
            <h2 className="font-space font-bold text-xl text-[#1E2938]">
              Your Saved Analysis History ({history.length})
            </h2>
          </div>
          <p className="font-jetbrains text-xs text-[#1E2938]/70 mt-1">
            Access past match scores, ATS keyword gaps, STAR bullet point rewrites, and interview question sets.
          </p>
        </div>

        <button
          onClick={onNewAnalysis}
          className="neu-primary px-5 py-2.5 font-jetbrains font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Sparkles className="w-4 h-4 text-[#FE9900]" />
          <span>New Analysis</span>
        </button>
      </div>

      {/* History List Items */}
      {history.length > 0 ? (
        <div className="space-y-4">
          {history.map((item) => (
            <div
              key={item._id}
              className="neu-flat p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-[#006666]/40 transition-all border border-transparent"
            >
              
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  {/* Score Pill */}
                  <span className={`px-3 py-1 font-space font-bold text-sm rounded-full border ${getScoreBadgeClass(item.matchScore)}`}>
                    {item.matchScore}% Match
                  </span>

                  {/* File Name */}
                  <span className="font-jetbrains text-xs font-bold text-[#1E2938] flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-[#006666]" />
                    <span>{item.resumeFileName}</span>
                  </span>

                  {/* Timestamp */}
                  <span className="font-jetbrains text-[11px] text-[#1E2938]/50 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(item.createdAt)}</span>
                  </span>
                </div>

                {/* Job Description Snippet */}
                <p className="font-jetbrains text-xs text-[#1E2938]/70 line-clamp-2 max-w-3xl">
                  {item.jobDescription}
                </p>

                {/* Keywords Summary Chips */}
                {item.missingKeywords && item.missingKeywords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="font-jetbrains text-[10px] text-[#1E2938]/50 uppercase font-semibold">Missing:</span>
                    {item.missingKeywords.slice(0, 4).map((kw, idx) => (
                      <span key={idx} className="neu-inset-sm px-2 py-0.5 text-[10px] font-jetbrains text-[#1E2938]">
                        {kw}
                      </span>
                    ))}
                    {item.missingKeywords.length > 4 && (
                      <span className="font-jetbrains text-[10px] text-[#006666] font-semibold">
                        +{item.missingKeywords.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-[#A3B1C6]/30">
                <button
                  onClick={() => onSelectAnalysis(item)}
                  className="neu-button px-4 py-2 font-jetbrains font-bold text-xs text-[#006666] flex items-center gap-1.5 hover:bg-[#F1F2F5] cursor-pointer"
                >
                  <span>View Report</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => onDeleteHistory(item._id)}
                  className="neu-button p-2 text-[#FF2157] hover:bg-[#FF2157]/10 cursor-pointer"
                  title="Delete analysis record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="neu-inset p-12 text-center space-y-4 rounded-xl">
          <FileText className="w-12 h-12 text-[#006666] mx-auto opacity-50" />
          <div>
            <h3 className="font-space font-bold text-lg text-[#1E2938]">No saved analyses yet</h3>
            <p className="font-jetbrains text-xs text-[#1E2938]/60 mt-1 max-w-md mx-auto">
              Run your first resume & job description analysis to track match scores and AI interview coaching tips here.
            </p>
          </div>
          <button
            onClick={onNewAnalysis}
            className="neu-primary px-6 py-2.5 font-jetbrains font-bold text-xs inline-flex items-center gap-2 cursor-pointer mt-2"
          >
            <Sparkles className="w-4 h-4 text-[#FE9900]" />
            <span>Start First Analysis</span>
          </button>
        </div>
      )}

    </div>
  );
};
