import React from 'react';
import { Target, Award, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ScoreGaugeProps {
  score: number;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score }) => {
  // Determine color and status label
  let strokeColor = '#00A63D'; // Success green
  let statusLabel = 'Exceptional Match';
  let StatusIcon = ShieldCheck;
  let textColor = 'text-[#00A63D]';
  let badgeBg = 'bg-[#00A63D]/10 border-[#00A63D]/30';

  if (score < 50) {
    strokeColor = '#FF2157'; // Danger red
    statusLabel = 'Critical Gaps Found';
    StatusIcon = AlertTriangle;
    textColor = 'text-[#FF2157]';
    badgeBg = 'bg-[#FF2157]/10 border-[#FF2157]/30';
  } else if (score < 75) {
    strokeColor = '#FE9900'; // Warning amber
    statusLabel = 'Moderate Fit';
    StatusIcon = Target;
    textColor = 'text-[#FE9900]';
    badgeBg = 'bg-[#FE9900]/10 border-[#FE9900]/30';
  } else {
    StatusIcon = Award;
  }

  // Circular progress calculations
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 text-center">
      {/* Neumorphic Tactile Circular Gauge Outer Shell */}
      <div className="relative w-48 h-48 sm:w-56 sm:h-56 neu-circle flex items-center justify-center p-4">
        {/* Inner Inset Recessed Circle */}
        <div className="w-full h-full neu-circle-inset flex flex-col items-center justify-center relative p-2">
          
          {/* SVG Progress Circle */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 p-2" viewBox="0 0 160 160">
            {/* Background Track */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              className="stroke-[#A3B1C6]/30 fill-none"
              strokeWidth="12"
            />
            {/* Animated Score Progress Track */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="12"
              strokeLinecap="round"
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: strokeDashoffset,
                transition: 'stroke-dashoffset 1.2s ease-in-out'
              }}
            />
          </svg>

          {/* Center Score Readout */}
          <div className="z-10 flex flex-col items-center justify-center">
            <span className="font-space font-extrabold text-4xl sm:text-5xl text-[#1E2938] tracking-tight">
              {score}<span className="text-xl sm:text-2xl font-normal text-[#1E2938]/60">%</span>
            </span>
            <span className="font-jetbrains text-[11px] font-semibold uppercase tracking-widest text-[#1E2938]/70 mt-1">
              Match Score
            </span>
          </div>

        </div>
      </div>

      {/* Match Assessment Badge */}
      <div className={`mt-5 px-4 py-1.5 rounded-full border ${badgeBg} flex items-center gap-2 transition-all`}>
        <StatusIcon className={`w-4 h-4 ${textColor}`} />
        <span className={`font-jetbrains font-bold text-xs ${textColor}`}>
          {statusLabel}
        </span>
      </div>
    </div>
  );
};
