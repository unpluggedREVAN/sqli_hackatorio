import { type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SlideShellProps {
  children: ReactNode;
  section: string;
  title: string;
  subtitle?: string;
  number: number;
  total: number;
  accent?: 'blue' | 'red' | 'green' | 'amber' | 'cyan';
}

const accentMap = {
  blue: 'from-blue-500/20 to-cyan-500/5 text-blue-400',
  red: 'from-red-500/20 to-orange-500/5 text-red-400',
  green: 'from-green-500/20 to-emerald-500/5 text-green-400',
  amber: 'from-amber-500/20 to-yellow-500/5 text-amber-400',
  cyan: 'from-cyan-500/20 to-blue-500/5 text-cyan-400',
};

const dotMap = {
  blue: 'bg-blue-400',
  red: 'bg-red-400',
  green: 'bg-green-400',
  amber: 'bg-amber-400',
  cyan: 'bg-cyan-400',
};

export function SlideShell({ children, section, title, subtitle, number, total, accent = 'blue' }: SlideShellProps) {
  return (
    <section
      className="slide-snap relative w-screen h-screen flex-shrink-0 flex flex-col overflow-hidden"
      data-slide={number}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${accentMap[accent]} pointer-events-none`} />
      <div className="absolute inset-0 terminal-grid opacity-30 pointer-events-none" />

      <header className="relative z-10 flex items-center justify-between px-8 lg:px-16 pt-6 pb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${dotMap[accent]} animate-pulse`} />
          <span className="text-xs font-mono uppercase tracking-widest text-slate-500">{section}</span>
        </div>
        <div className="text-xs font-mono text-slate-600">
          {String(number).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </div>
      </header>

      <div className="relative z-10 flex-1 overflow-y-auto px-8 lg:px-16 pb-8 no-scrollbar">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl lg:text-5xl font-bold text-white tracking-tight mb-2 animate-fadeInUp">
            {title}
          </h1>
          {subtitle && (
            <p className="text-lg lg:text-xl text-slate-400 mb-8 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
              {subtitle}
            </p>
          )}
          <div className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

interface NavControlsProps {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onJump: (index: number) => void;
  slideTitles: string[];
}

export function NavControls({ current, total, onPrev, onNext, onJump, slideTitles }: NavControlsProps) {
  return (
    <>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 glass rounded-full px-4 py-2">
        <button
          onClick={onPrev}
          disabled={current === 0}
          className="p-1.5 rounded-full hover:bg-slate-700/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Anterior"
        >
          <ChevronLeft className="w-5 h-5 text-slate-300" />
        </button>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: total }).map((_, i) => (
            <button
              key={i}
              onClick={() => onJump(i)}
              className={`transition-all rounded-full ${
                i === current
                  ? 'w-8 h-2 bg-blue-500'
                  : 'w-2 h-2 bg-slate-600 hover:bg-slate-500'
              }`}
              aria-label={`Ir a slide ${i + 1}: ${slideTitles[i]}`}
              title={slideTitles[i]}
            />
          ))}
        </div>
        <button
          onClick={onNext}
          disabled={current === total - 1}
          className="p-1.5 rounded-full hover:bg-slate-700/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Siguiente"
        >
          <ChevronRight className="w-5 h-5 text-slate-300" />
        </button>
      </div>

      <div className="fixed bottom-6 right-6 z-50 text-xs font-mono text-slate-600 hidden lg:block">
        ← → para navegar · Ctrl+Enter en consola SQL
      </div>
    </>
  );
}

interface CodeBlockProps {
  code: string;
  language?: string;
  highlightLines?: number[];
  variant?: 'default' | 'danger' | 'success';
  title?: string;
}

export function CodeBlock({ code, highlightLines = [], variant = 'default', title }: CodeBlockProps) {
  const variantClass = variant === 'danger' ? 'danger-highlight' : variant === 'success' ? 'success-highlight' : 'code-highlight';
  const lines = code.split('\n');
  return (
    <div className={`rounded-lg ${variantClass} overflow-hidden my-3`}>
      {title && (
        <div className="px-3 py-1.5 text-xs font-mono text-slate-500 border-b border-slate-700/30 bg-slate-900/30">
          {title}
        </div>
      )}
      <pre className="p-3 text-xs lg:text-sm font-mono overflow-x-auto">
        {lines.map((line, i) => (
          <div
            key={i}
            className={`flex ${highlightLines.includes(i + 1) ? 'bg-blue-500/10 -mx-3 px-3' : ''}`}
          >
            <span className="text-slate-600 select-none w-8 flex-shrink-0 text-right pr-2">{i + 1}</span>
            <span className={`flex-1 ${variant === 'danger' ? 'text-red-300/90' : variant === 'success' ? 'text-green-300/90' : 'text-slate-300'}`}>
              {line || ' '}
            </span>
          </div>
        ))}
      </pre>
    </div>
  );
}

interface ConceptCardProps {
  icon?: ReactNode;
  title: string;
  children: ReactNode;
  variant?: 'default' | 'danger' | 'success' | 'info';
}

export function ConceptCard({ icon, title, children, variant = 'default' }: ConceptCardProps) {
  const variants = {
    default: 'border-slate-700/50 bg-slate-900/30',
    danger: 'border-red-800/40 bg-red-950/10',
    success: 'border-green-800/40 bg-green-950/10',
    info: 'border-blue-800/40 bg-blue-950/10',
  };
  return (
    <div className={`rounded-xl border ${variants[variant]} p-5`}>
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>
      <div className="text-sm text-slate-400 leading-relaxed">{children}</div>
    </div>
  );
}

interface BadgeProps {
  children: ReactNode;
  variant?: 'blue' | 'red' | 'green' | 'amber' | 'slate';
}

export function Badge({ children, variant = 'slate' }: BadgeProps) {
  const variants = {
    blue: 'bg-blue-950/40 text-blue-400 border-blue-800/40',
    red: 'bg-red-950/40 text-red-400 border-red-800/40',
    green: 'bg-green-950/40 text-green-400 border-green-800/40',
    amber: 'bg-amber-950/40 text-amber-400 border-amber-800/40',
    slate: 'bg-slate-800/40 text-slate-400 border-slate-700/40',
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-mono border ${variants[variant]}`}>
      {children}
    </span>
  );
}
