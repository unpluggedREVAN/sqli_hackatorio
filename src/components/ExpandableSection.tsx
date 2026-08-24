import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface ExpandableSectionProps {
  title: string;
  children: ReactNode;
  icon?: ReactNode;
  variant?: 'blue' | 'red' | 'amber' | 'green' | 'cyan' | 'slate';
  defaultOpen?: boolean;
}

export function ExpandableSection({
  title,
  children,
  icon,
  variant = 'slate',
  defaultOpen = false,
}: ExpandableSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  const variants = {
    blue: { border: 'border-blue-800/30', bg: 'bg-blue-950/10', text: 'text-blue-400', hover: 'hover:bg-blue-950/20' },
    red: { border: 'border-red-800/30', bg: 'bg-red-950/10', text: 'text-red-400', hover: 'hover:bg-red-950/20' },
    amber: { border: 'border-amber-800/30', bg: 'bg-amber-950/10', text: 'text-amber-400', hover: 'hover:bg-amber-950/20' },
    green: { border: 'border-green-800/30', bg: 'bg-green-950/10', text: 'text-green-400', hover: 'hover:bg-green-950/20' },
    cyan: { border: 'border-cyan-800/30', bg: 'bg-cyan-950/10', text: 'text-cyan-400', hover: 'hover:bg-cyan-950/20' },
    slate: { border: 'border-slate-700/40', bg: 'bg-slate-900/30', text: 'text-slate-300', hover: 'hover:bg-slate-800/30' },
  };

  const v = variants[variant];

  return (
    <div className={`rounded-xl border ${v.border} ${v.bg} overflow-hidden`}>
      <button
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center gap-2 px-4 py-2.5 text-left transition-colors ${v.hover}`}
      >
        {open ? <ChevronDown className={`w-4 h-4 ${v.text} flex-shrink-0`} /> : <ChevronRight className={`w-4 h-4 ${v.text} flex-shrink-0`} />}
        {icon}
        <span className={`text-sm font-medium ${v.text}`}>{title}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 pt-1 text-sm text-slate-400 leading-relaxed animate-fadeIn">
          {children}
        </div>
      )}
    </div>
  );
}

interface LegendItem {
  color: string;
  label: string;
  description: string;
}

interface CodeBlockWithLegendProps {
  code: string;
  title?: string;
  legend: LegendItem[];
  highlights?: { lines: number[]; color: string }[];
}

export function CodeBlockWithLegend({
  code,
  title,
  legend,
  highlights = [],
}: CodeBlockWithLegendProps) {
  const lines = code.split('\n');
  return (
    <div className="my-3">
      {legend.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {legend.map((item, i) => (
            <div key={i} className="flex items-center gap-1.5 text-xs">
              <span className={`w-3 h-3 rounded ${item.color} flex-shrink-0`} />
              <span className="text-slate-300 font-medium">{item.label}</span>
              <span className="text-slate-600">— {item.description}</span>
            </div>
          ))}
        </div>
      )}
      <div className="rounded-lg code-highlight overflow-hidden">
        {title && (
          <div className="px-3 py-1.5 text-xs font-mono text-slate-500 border-b border-slate-700/30 bg-slate-900/30">
            {title}
          </div>
        )}
        <pre className="p-3 text-xs lg:text-sm font-mono overflow-x-auto">
          {lines.map((line, i) => {
            const highlight = highlights.find((h) => h.lines.includes(i + 1));
            return (
              <div
                key={i}
                className={`flex ${highlight ? `${highlight.color} -mx-3 px-3` : ''}`}
              >
                <span className="text-slate-600 select-none w-8 flex-shrink-0 text-right pr-2">{i + 1}</span>
                <span className="flex-1 text-slate-300">{line || ' '}</span>
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
