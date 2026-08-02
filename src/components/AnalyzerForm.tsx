import React, { useState, useRef } from 'react';
import { Upload, FileText, X, Sparkles, CheckCircle, AlertCircle, FileCheck } from 'lucide-react';

interface AnalyzerFormProps {
  onAnalyze: (file: File | null, resumeText: string, jobDescription: string) => Promise<void>;
  isLoading: boolean;
}

export const AnalyzerForm: React.FC<AnalyzerFormProps> = ({ onAnalyze, isLoading }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const validateAndSetFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setUploadError('Only PDF files are supported as per ATS standard specifications.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size exceeds 10MB limit.');
      return;
    }
    setUploadError(null);
    setSelectedFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile && !resumeText.trim()) {
      setUploadError('Please upload a PDF resume or paste resume text.');
      return;
    }
    if (!jobDescription.trim()) {
      setUploadError('Please paste the target job description.');
      return;
    }
    setUploadError(null);
    onAnalyze(selectedFile, resumeText, jobDescription);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="neu-flat p-6 sm:p-8 w-full max-w-4xl mx-auto mb-8">
      
      {/* Form Header */}
      <div className="mb-6 pb-4 border-b border-[#A3B1C6]/30 flex items-center justify-between">
        <div>
          <h2 className="font-space font-bold text-xl text-[#1E2938]">
            Resume & Job Analysis
          </h2>
          <p className="font-jetbrains text-xs text-[#1E2938]/70 mt-1">
            Upload candidate resume (PDF) and target job description for instant AI gap analysis & STAR rewrites.
          </p>
        </div>
        <div className="neu-circle p-2.5 hidden sm:flex text-[#006666]">
          <Sparkles className="w-5 h-5 text-[#FE9900]" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Step 1: PDF Resume Upload */}
        <div className="space-y-2">
          <label className="block font-jetbrains text-xs font-bold uppercase tracking-wider text-[#1E2938]">
            1. Candidate Resume <span className="text-[#006666] font-normal">(PDF File)</span>
          </label>

          {!selectedFile ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`neu-inset p-8 text-center border-2 border-dashed transition-all cursor-pointer rounded-xl flex flex-col items-center justify-center gap-3 ${
                isDragging
                  ? 'border-[#006666] bg-[#006666]/5'
                  : 'border-[#A3B1C6]/50 hover:border-[#006666]/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="hidden"
                id="resume-pdf-input"
              />
              <div className="neu-button p-4 text-[#006666] rounded-full">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="font-jetbrains text-sm font-semibold text-[#1E2938]">
                  Drop your PDF resume here, or <span className="text-[#006666] underline">browse files</span>
                </p>
                <p className="font-jetbrains text-xs text-[#1E2938]/60 mt-1">
                  Supports standard PDF resumes up to 10MB
                </p>
              </div>
            </div>
          ) : (
            <div className="neu-flat-sm p-4 flex items-center justify-between border border-[#00A63D]/40">
              <div className="flex items-center gap-3">
                <div className="neu-circle p-2.5 text-[#00A63D]">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-jetbrains text-sm font-bold text-[#1E2938] truncate max-w-xs sm:max-w-md">
                    {selectedFile.name}
                  </p>
                  <p className="font-jetbrains text-xs text-[#1E2938]/60 flex items-center gap-2">
                    <span>{formatFileSize(selectedFile.size)}</span>
                    <span>•</span>
                    <span className="text-[#00A63D] font-medium flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Ready for AI parsing
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearFile}
                className="neu-button p-2 text-[#FF2157] hover:bg-[#FF2157]/10 cursor-pointer"
                title="Remove File"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Optional Direct Resume Text Input Fallback if no PDF */}
          {!selectedFile && (
            <details className="mt-2 text-xs font-jetbrains text-[#1E2938]/70">
              <summary className="cursor-pointer hover:text-[#006666] font-medium py-1">
                + Or paste raw resume text manually
              </summary>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste Candidate Resume text here if PDF file is not available..."
                rows={4}
                className="neu-inset w-full p-3 font-jetbrains text-xs text-[#1E2938] focus:outline-none focus:ring-1 focus:ring-[#006666] mt-2 rounded-lg"
              />
            </details>
          )}
        </div>

        {/* Step 2: Job Description Textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block font-jetbrains text-xs font-bold uppercase tracking-wider text-[#1E2938]">
              2. Target Job Description <span className="text-[#FF2157]">*</span>
            </label>
            <span className="font-jetbrains text-[11px] text-[#1E2938]/60">
              {jobDescription.length} characters
            </span>
          </div>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description or key responsibilities & skill requirements here..."
            rows={6}
            required
            className="neu-inset w-full p-4 font-jetbrains text-xs text-[#1E2938] placeholder-[#1E2938]/50 focus:outline-none focus:ring-1 focus:ring-[#006666] transition-all rounded-xl resize-y"
          />
        </div>

        {/* Validation Alert */}
        {uploadError && (
          <div className="p-3 bg-[#FF2157]/10 border border-[#FF2157]/40 rounded-lg flex items-center gap-2 text-[#FF2157] text-xs font-jetbrains">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            id="run-analysis-btn"
            className="neu-primary px-8 py-3.5 flex items-center justify-center gap-3 font-jetbrains font-bold text-sm tracking-wide w-full sm:w-auto cursor-pointer"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Parsing PDF & Extracting AI Gaps...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#FE9900]" />
                <span>Analyze Match & Rewrite Bullets</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};
