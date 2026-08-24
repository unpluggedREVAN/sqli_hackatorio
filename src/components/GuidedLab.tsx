import { useState, useCallback, useEffect, type ReactNode } from 'react';
import { SqlConsole } from '@/components/SqlConsole';
import { ChevronRight, ChevronDown, Lock, Unlock, CheckCircle2, Circle, Lightbulb, Target, Terminal, Eye, Code2 } from 'lucide-react';
import type { QueryResult, SchemaInfo } from '@/hooks/useSqlEngine';

export interface LabStep {
  id: number;
  title: string;
  objective: string;
  explanation: ReactNode;
  hint: string;
  hintLevel2?: string;
  expectedQueryContains?: string[];
  expectedFlag?: string;
  successMessage: string;
  initialQuery: string;
  diagram?: ReactNode;
}

interface GuidedLabProps {
  title: string;
  flagTarget: string;
  steps: LabStep[];
  executeFn: (sql: string) => Promise<QueryResult>;
  schema: SchemaInfo;
  ready: boolean;
  accent?: 'red' | 'amber' | 'cyan';
}

export function GuidedLab({ title, flagTarget, steps, executeFn, schema, ready, accent = 'red' }: GuidedLabProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [unlockedHints, setUnlockedHints] = useState<Set<number>>(new Set());
  const [unlockedHints2, setUnlockedHints2] = useState<Set<number>>(new Set());
  const [lastResult, setLastResult] = useState<QueryResult | null>(null);

  const step = steps[currentStep];

  const accentColors = {
    red: { text: 'text-red-400', bg: 'bg-red-950/20', border: 'border-red-800/40', active: 'bg-red-600' },
    amber: { text: 'text-amber-400', bg: 'bg-amber-950/20', border: 'border-amber-800/40', active: 'bg-amber-600' },
    cyan: { text: 'text-cyan-400', bg: 'bg-cyan-950/20', border: 'border-cyan-800/40', active: 'bg-cyan-600' },
  };
  const ac = accentColors[accent];

  const handleResult = useCallback((result: QueryResult, query: string) => {
    setLastResult(result);
    if (checkStepCompletion(result, query)) {
      setCompletedSteps((prev) => new Set(prev).add(currentStep));
    }
  }, [currentStep, step]);

  const checkStepCompletion = (result: QueryResult, query: string): boolean => {
    if (result.error) return false;
    if (step.expectedQueryContains) {
      const q = query.toLowerCase().trim();
      const allMatch = step.expectedQueryContains.every((s) => q.includes(s.toLowerCase()));
      if (!allMatch) return false;
    }
    if (step.expectedFlag) {
      const hasFlag = result.rows.some((r) => String(r).includes(step.expectedFlag!));
      if (!hasFlag) return false;
    }
    return result.rows.length > 0 || (step.expectedQueryContains !== undefined && step.expectedFlag === undefined);
  };

  const unlockHint = (level: 1 | 2) => {
    if (level === 1) setUnlockedHints((prev) => new Set(prev).add(currentStep));
    else setUnlockedHints2((prev) => new Set(prev).add(currentStep));
  };

  const goNext = () => {
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
  };

  const goPrev = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const isStepComplete = completedSteps.has(currentStep);
  const isLastStep = currentStep === steps.length - 1;
  const allComplete = completedSteps.size === steps.length;

  return (
    <div className="rounded-2xl border border-slate-700/40 bg-slate-900/30 overflow-hidden">
      <div className={`px-4 py-3 ${ac.bg} border-b ${ac.border} flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <Terminal className={`w-5 h-5 ${ac.text}`} />
          <span className="text-sm font-semibold text-white">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {allComplete ? (
            <span className="flex items-center gap-1.5 text-xs text-green-400">
              <CheckCircle2 className="w-4 h-4" /> Flag capturada: {flagTarget}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <Target className="w-3.5 h-3.5" /> Flag: {flagTarget}
            </span>
          )}
        </div>
      </div>

      <div className="flex">
        <div className="w-48 flex-shrink-0 border-r border-slate-700/30 p-3 space-y-1">
          {steps.map((s, i) => {
            const isComplete = completedSteps.has(i);
            const isCurrent = i === currentStep;
            return (
              <button
                key={s.id}
                onClick={() => setCurrentStep(i)}
                className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-all ${
                  isCurrent ? `${ac.bg} border ${ac.border}` : 'hover:bg-slate-800/30 border border-transparent'
                }`}
              >
                {isComplete ? (
                  <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                ) : (
                  <Circle className={`w-4 h-4 ${isCurrent ? ac.text : 'text-slate-600'} flex-shrink-0`} />
                )}
                <span className={`text-xs ${isCurrent ? 'text-slate-200' : 'text-slate-500'} truncate`}>
                  {i + 1}. {s.title}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 p-4 space-y-3 max-h-[60vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-mono ${ac.text}`}>Paso {currentStep + 1} / {steps.length}</span>
              {isStepComplete && (
                <span className="flex items-center gap-1 text-xs text-green-400">
                  <CheckCircle2 className="w-3 h-3" /> Completado
                </span>
              )}
            </div>
            <div className="flex gap-1">
              <button
                onClick={goPrev}
                disabled={currentStep === 0}
                className="px-2 py-1 rounded text-xs text-slate-400 hover:bg-slate-700/40 disabled:opacity-30 transition-colors"
              >
                ← Anterior
              </button>
              <button
                onClick={goNext}
                disabled={currentStep === steps.length - 1}
                className="px-2 py-1 rounded text-xs text-slate-400 hover:bg-slate-700/40 disabled:opacity-30 transition-colors"
              >
                Siguiente →
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-1">{step.title}</h3>
            <div className={`rounded-lg ${ac.bg} border ${ac.border} p-3 mb-3`}>
              <div className="flex items-center gap-2 mb-1">
                <Target className={`w-3.5 h-3.5 ${ac.text}`} />
                <span className={`text-xs font-medium ${ac.text}`}>Objetivo</span>
              </div>
              <p className="text-xs text-slate-300">{step.objective}</p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-700/40 bg-slate-950/30 p-3">
            <div className="flex items-center gap-2 mb-2">
              <Code2 className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-medium text-slate-300">¿Qué está pasando y por qué?</span>
            </div>
            <div className="text-xs text-slate-400 leading-relaxed space-y-2">
              {step.explanation}
            </div>
          </div>

          {step.diagram && (
            <div className="rounded-lg border border-slate-700/40 bg-slate-950/20 p-3">
              <div className="flex items-center gap-2 mb-2">
                <Eye className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-medium text-slate-300">Diagrama</span>
              </div>
              {step.diagram}
            </div>
          )}

          {ready ? (
            <SqlConsole
              executeFn={async (sql) => {
                const result = await executeFn(sql);
                handleResult(result, sql);
                return result;
              }}
              schema={schema}
              title={`Paso ${currentStep + 1}: ${step.title}`}
              initialQuery={step.initialQuery}
              expectedFlag={step.expectedFlag}
              height="h-32"
            />
          ) : (
            <div className="glass rounded-xl p-6 text-center text-slate-500 text-sm">Cargando PostgreSQL...</div>
          )}

          {isStepComplete && (
            <div className="rounded-lg border border-green-800/40 bg-green-950/15 p-3 animate-fadeIn">
              <div className="flex items-center gap-2 text-green-400 text-xs font-medium mb-1">
                <CheckCircle2 className="w-4 h-4" /> ¡Paso completado!
              </div>
              <p className="text-xs text-slate-400">{step.successMessage}</p>
              {!isLastStep && (
                <button
                  onClick={goNext}
                  className="mt-2 px-3 py-1.5 rounded-lg bg-green-600/20 hover:bg-green-600/30 border border-green-700/40 text-green-300 text-xs font-medium transition-colors"
                >
                  Continuar al siguiente paso →
                </button>
              )}
            </div>
          )}

          <div className="space-y-2">
            {!unlockedHints.has(currentStep) && !isStepComplete && (
              <button
                onClick={() => unlockHint(1)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-amber-800/30 bg-amber-950/10 text-amber-400 text-xs hover:bg-amber-950/20 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" /> Desbloquear hint 1
              </button>
            )}
            {unlockedHints.has(currentStep) && !isStepComplete && (
              <div className="rounded-lg border border-amber-800/30 bg-amber-950/10 p-3 animate-fadeIn">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-medium mb-1">
                  <Unlock className="w-3.5 h-3.5" /> Hint 1
                </div>
                <p className="text-xs text-slate-400">{step.hint}</p>
                {step.hintLevel2 && !unlockedHints2.has(currentStep) && (
                  <button
                    onClick={() => unlockHint(2)}
                    className="mt-2 flex items-center gap-1.5 px-2 py-1 rounded text-xs text-amber-500/70 hover:text-amber-400 transition-colors"
                  >
                    <Lock className="w-3 h-3" /> Desbloquear hint 2 (solución casi completa)
                  </button>
                )}
                {step.hintLevel2 && unlockedHints2.has(currentStep) && (
                  <div className="mt-2 pt-2 border-t border-amber-800/20 animate-fadeIn">
                    <div className="flex items-center gap-2 text-amber-500 text-xs font-medium mb-1">
                      <Lightbulb className="w-3.5 h-3.5" /> Hint 2 — Solución guiada
                    </div>
                    <p className="text-xs text-slate-400 font-mono">{step.hintLevel2}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
