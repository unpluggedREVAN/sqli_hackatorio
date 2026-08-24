import { useState } from 'react';
import { ArrowRight, User, Lock, AlertTriangle, CheckCircle2, Database, Eye } from 'lucide-react';

const SCENARIOS = [
  {
    id: 'normal',
    label: 'Login normal',
    input_user: 'jdoe',
    input_pass: 'mypassword123',
    query: "SELECT * FROM users WHERE username = 'jdoe' AND password_hash = 'mypassword123'",
    queryParts: [
      { text: "SELECT * FROM users WHERE username = '", type: 'code' as const },
      { text: 'jdoe', type: 'data' as const },
      { text: "' AND password_hash = '", type: 'code' as const },
      { text: 'mypassword123', type: 'data' as const },
      { text: "'", type: 'code' as const },
    ],
    result: 'denied',
    explanation: 'No hay ninguna fila con username="jdoe" y password_hash="mypassword123". La base de datos devuelve 0 filas. Login rechazado.',
  },
  {
    id: 'inject',
    label: "Inyección: ' OR 1=1 --",
    input_user: "' OR 1=1 --",
    input_pass: 'anything',
    query: "SELECT * FROM users WHERE username = '' OR 1=1 --' AND password_hash = 'anything'",
    queryParts: [
      { text: "SELECT * FROM users WHERE username = '", type: 'code' as const },
      { text: "'", type: 'inject' as const },
      { text: ' OR 1=1 ', type: 'inject' as const },
      { text: '--', type: 'comment' as const },
      { text: "' AND password_hash = 'anything'", type: 'commented' as const },
    ],
    result: 'bypassed',
    explanation: "1=1 es siempre verdadero. La condición OR hace que TODAS las filas cumplan. El -- convierte el resto en comentario. El atacante entra como el primer usuario (admin).",
  },
];

export function LoginBypassDemo() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const scenario = SCENARIOS[scenarioIdx];

  const partStyles: Record<string, string> = {
    code: 'text-slate-400',
    data: 'text-green-400 bg-green-950/30 rounded px-1',
    inject: 'text-red-400 bg-red-950/30 rounded px-1 font-bold',
    comment: 'text-amber-400 bg-amber-950/30 rounded px-1 font-bold',
    commented: 'text-slate-600 line-through opacity-50',
  };

  return (
    <div className="glass rounded-xl overflow-hidden">
      <div className="flex items-center gap-1 p-2 bg-slate-900/50 border-b border-slate-700/30">
        {SCENARIOS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => { setScenarioIdx(i); setShowResult(false); }}
            className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all ${
              scenarioIdx === i
                ? 'bg-blue-600/30 text-blue-300 border border-blue-700/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-slate-800/30 border border-slate-700/40 p-3">
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <User className="w-3.5 h-3.5" /> Campo usuario
            </div>
            <div className="font-mono text-sm text-slate-200 bg-slate-950/40 rounded px-2 py-1.5">
              {scenario.input_user}
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/30 border border-slate-700/40 p-3">
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <Lock className="w-3.5 h-3.5" /> Campo contraseña
            </div>
            <div className="font-mono text-sm text-slate-200 bg-slate-950/40 rounded px-2 py-1.5">
              {scenario.input_pass}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-slate-600">
          <div className="h-px bg-slate-700/40 flex-1" />
          <span className="text-xs font-mono">App concatena el input</span>
          <ArrowRight className="w-4 h-4" />
          <span className="text-xs font-mono">Consulta SQL</span>
          <div className="h-px bg-slate-700/40 flex-1" />
        </div>

        <div className="rounded-lg bg-slate-950/60 border border-slate-700/40 p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <Database className="w-3.5 h-3.5" /> Query enviada al DBMS
          </div>
          <div className="font-mono text-sm leading-relaxed break-all">
            {scenario.queryParts.map((part, i) => (
              <span key={i} className={partStyles[part.type]}>
                {part.text}
              </span>
            ))}
          </div>
        </div>

        {!showResult ? (
          <button
            onClick={() => setShowResult(true)}
            className="w-full py-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-700/40 text-blue-300 text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <Eye className="w-4 h-4" /> Ejecutar consulta
          </button>
        ) : (
          <div className={`rounded-lg p-4 border ${
            scenario.result === 'bypassed'
              ? 'border-red-800/40 bg-red-950/20'
              : 'border-green-800/40 bg-green-950/20'
          }`}>
            <div className={`flex items-center gap-2 text-sm font-semibold mb-2 ${
              scenario.result === 'bypassed' ? 'text-red-400' : 'text-green-400'
            }`}>
              {scenario.result === 'bypassed' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              {scenario.result === 'bypassed' ? 'AUTH BYPASSED — Acceso concedido' : 'ACCESO DENEGADO'}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{scenario.explanation}</p>
            {scenario.result === 'bypassed' && (
              <div className="mt-2 text-xs font-mono text-red-300/80 bg-red-950/30 rounded px-2 py-1.5">
                DBMS devuelve: admin, admin@secureapp.dev, $2a$10$N9qo8..., admin
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
