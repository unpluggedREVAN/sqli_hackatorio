import { type ReactNode, useState, useEffect } from 'react';
import { TrendingDown, Users, DollarSign, AlertCircle, Clock, Shield, Database, Lock } from 'lucide-react';

interface StatCardProps {
  value: string;
  label: string;
  sublabel?: string;
  icon?: ReactNode;
  variant?: 'red' | 'amber' | 'blue' | 'green' | 'slate';
  size?: 'sm' | 'md' | 'lg';
}

export function StatCard({ value, label, sublabel, icon, variant = 'slate', size = 'md' }: StatCardProps) {
  const variants = {
    red: 'border-red-800/40 bg-red-950/20 text-red-400',
    amber: 'border-amber-800/40 bg-amber-950/20 text-amber-400',
    blue: 'border-blue-800/40 bg-blue-950/20 text-blue-400',
    green: 'border-green-800/40 bg-green-950/20 text-green-400',
    slate: 'border-slate-700/40 bg-slate-900/30 text-slate-300',
  };
  const sizes = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-5',
  };
  return (
    <div className={`rounded-xl border ${variants[variant]} ${sizes[size]} flex flex-col gap-1`}>
      {icon && <div className="mb-1">{icon}</div>}
      <div className={`${size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-lg' : 'text-2xl'} font-bold font-mono`}>
        {value}
      </div>
      <div className="text-xs text-slate-400">{label}</div>
      {sublabel && <div className="text-[10px] text-slate-600 font-mono">{sublabel}</div>}
    </div>
  );
}

interface TimelineEvent {
  date: string;
  title: string;
  description: string;
  variant?: 'red' | 'amber' | 'blue' | 'green';
}

export function Timeline({ events }: { events: TimelineEvent[] }) {
  const [visibleEvents, setVisibleEvents] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisibleEvents((prev) => (prev < events.length ? prev + 1 : prev));
    }, 300);
    return () => clearInterval(timer);
  }, [events.length]);

  const variantColors = {
    red: 'border-red-500 bg-red-500/20 text-red-400',
    amber: 'border-amber-500 bg-amber-500/20 text-amber-400',
    blue: 'border-blue-500 bg-blue-500/20 text-blue-400',
    green: 'border-green-500 bg-green-500/20 text-green-400',
  };

  return (
    <div className="relative pl-8">
      <div className="absolute left-3 top-0 bottom-0 w-px bg-gradient-to-b from-blue-500/50 via-slate-700/50 to-transparent" />
      {events.map((event, i) => (
        <div
          key={i}
          className={`relative mb-4 transition-all duration-500 ${
            i < visibleEvents ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
          }`}
        >
          <div
            className={`absolute -left-[22px] top-1 w-3 h-3 rounded-full border-2 ${
              variantColors[event.variant || 'blue']
            }`}
          />
          <div className="glass rounded-lg p-3 ml-2">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-slate-500">{event.date}</span>
            </div>
            <div className="text-sm font-medium text-slate-200 mb-1">{event.title}</div>
            <div className="text-xs text-slate-400 leading-relaxed">{event.description}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface FlowStep {
  label: string;
  detail: string;
  icon: ReactNode;
  variant?: 'blue' | 'amber' | 'red' | 'green';
}

export function FlowDiagram({ steps }: { steps: FlowStep[] }) {
  const variantColors = {
    blue: 'border-blue-700/40 bg-blue-950/20 text-blue-400',
    amber: 'border-amber-700/40 bg-amber-950/20 text-amber-400',
    red: 'border-red-700/40 bg-red-950/20 text-red-400',
    green: 'border-green-700/40 bg-green-950/20 text-green-400',
  };

  return (
    <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar pb-2">
      {steps.map((step, i) => (
        <div key={i} className="flex items-stretch flex-shrink-0">
          <div className={`rounded-lg border ${variantColors[step.variant || 'blue']} p-3 w-44 flex flex-col gap-2`}>
            <div className="flex items-center gap-2">
              {step.icon}
              <span className="text-xs font-medium text-slate-200">{step.label}</span>
            </div>
            <span className="text-xs text-slate-400 leading-relaxed">{step.detail}</span>
          </div>
          {i < steps.length - 1 && (
            <div className="flex items-center px-1 text-slate-600">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

interface TabTabsProps {
  tabs: { id: string; label: string; icon?: ReactNode }[];
  active: string;
  onChange: (id: string) => void;
}

export function TabBar({ tabs, active, onChange }: TabTabsProps) {
  return (
    <div className="flex gap-1 p-1 bg-slate-900/40 rounded-lg border border-slate-700/40 mb-4">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            active === tab.id
              ? 'bg-blue-600/30 text-blue-300 border border-blue-700/40'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
}

interface ComparisonColumnProps {
  title: string;
  variant: 'danger' | 'success';
  children: ReactNode;
}

export function ComparisonColumn({ title, variant, children }: ComparisonColumnProps) {
  const styles = {
    danger: { border: 'border-red-800/40', bg: 'bg-red-950/10', text: 'text-red-400', icon: <AlertCircle className="w-4 h-4" /> },
    success: { border: 'border-green-800/40', bg: 'bg-green-950/10', text: 'text-green-400', icon: <Shield className="w-4 h-4" /> },
  };
  const s = styles[variant];
  return (
    <div className={`rounded-xl border ${s.border} ${s.bg} p-4 flex-1`}>
      <div className={`flex items-center gap-2 text-sm font-semibold ${s.text} mb-3`}>
        {s.icon}
        {title}
      </div>
      {children}
    </div>
  );
}

export function DataBadge({ children, variant = 'slate' }: { children: ReactNode; variant?: 'blue' | 'red' | 'green' | 'amber' | 'slate' | 'cyan' }) {
  const variants = {
    blue: 'bg-blue-950/40 text-blue-400 border-blue-800/40',
    red: 'bg-red-950/40 text-red-400 border-red-800/40',
    green: 'bg-green-950/40 text-green-400 border-green-800/40',
    amber: 'bg-amber-950/40 text-amber-400 border-amber-800/40',
    slate: 'bg-slate-800/40 text-slate-400 border-slate-700/40',
    cyan: 'bg-cyan-950/40 text-cyan-400 border-cyan-800/40',
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-mono border ${variants[variant]}`}>
      {children}
    </span>
  );
}

interface EntityNodeProps {
  icon: ReactNode;
  label: string;
  sublabel?: string;
  variant?: 'blue' | 'amber' | 'red' | 'green';
}

export function EntityNode({ icon, label, sublabel, variant = 'blue' }: EntityNodeProps) {
  const colors = {
    blue: 'border-blue-700/40 bg-blue-950/30 text-blue-400',
    amber: 'border-amber-700/40 bg-amber-950/30 text-amber-400',
    red: 'border-red-700/40 bg-red-950/30 text-red-400',
    green: 'border-green-700/40 bg-green-950/30 text-green-400',
  };
  return (
    <div className={`rounded-xl border ${colors[variant]} p-3 flex items-center gap-3 min-w-[180px]`}>
      <div className="flex-shrink-0">{icon}</div>
      <div>
        <div className="text-sm font-medium text-slate-200">{label}</div>
        {sublabel && <div className="text-xs text-slate-500">{sublabel}</div>}
      </div>
    </div>
  );
}
