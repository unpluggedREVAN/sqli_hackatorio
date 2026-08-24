import { useState, useCallback, useRef, useEffect } from 'react';
import { Play, Database, AlertTriangle, CheckCircle2, Clock, Table2, Loader2, Terminal } from 'lucide-react';
import type { QueryResult, SchemaInfo } from '@/hooks/useSqlEngine';

interface SqlConsoleProps {
  executeFn: (sql: string) => Promise<QueryResult>;
  schema?: SchemaInfo;
  initialQuery?: string;
  expectedFlag?: string;
  hint?: string;
  title?: string;
  height?: string;
}

export function SqlConsole({
  executeFn,
  schema,
  initialQuery = '',
  expectedFlag,
  hint,
  title = 'Consola SQL Interactiva',
  height = 'h-64',
}: SqlConsoleProps) {
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showSchema, setShowSchema] = useState(false);
  const [flagFound, setFlagFound] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
    setResult(null);
    setFlagFound(false);
  }, [initialQuery]);

  const runQuery = useCallback(async () => {
    setLoading(true);
    const res = await executeFn(query);
    setResult(res);
    setLoading(false);
    if (expectedFlag && res.rows.some((r) => String(r).includes(expectedFlag))) {
      setFlagFound(true);
    }
  }, [query, executeFn, expectedFlag]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runQuery();
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.currentTarget as HTMLTextAreaElement;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      setQuery(query.substring(0, start) + '  ' + query.substring(end));
      requestAnimationFrame(() => {
        if (textareaRef.current) textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div className="glass rounded-xl overflow-hidden border border-slate-700/50">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/60 border-b border-slate-700/40">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-green-500/70" />
          </div>
          <Terminal className="w-4 h-4 text-slate-400 ml-2" />
          <span className="text-xs font-mono text-slate-400">{title}</span>
        </div>
        <div className="flex items-center gap-3">
          {schema && (
            <button
              onClick={() => setShowSchema(!showSchema)}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-400 transition-colors"
            >
              <Table2 className="w-3.5 h-3.5" />
              Esquema
            </button>
          )}
          <button
            onClick={runQuery}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            Ejecutar
          </button>
        </div>
      </div>

      <div className="relative">
        <textarea
          ref={textareaRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          className={`w-full ${height} p-4 bg-slate-950/40 text-sm font-mono text-green-400/90 resize-none focus:outline-none border-b border-slate-700/30 placeholder:text-slate-600`}
          placeholder="-- Escribe tu consulta SQL aquí... (Ctrl+Enter para ejecutar)"
        />
        {hint && (
          <div className="absolute top-2 right-3 max-w-xs">
            <div className="text-xs text-amber-400/70 bg-amber-950/20 px-2 py-1 rounded border border-amber-800/30">
              {hint}
            </div>
          </div>
        )}
      </div>

      {showSchema && schema && (
        <div className="px-4 py-3 bg-slate-900/40 border-b border-slate-700/30 max-h-48 overflow-y-auto">
          <div className="text-xs text-slate-500 mb-2 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" /> Esquema de la Base de Datos
          </div>
          <div className="grid grid-cols-2 gap-3">
            {schema.tables.map((t) => (
              <div key={t.name} className="text-xs">
                <div className="text-blue-400 font-mono font-medium mb-1">{t.name}</div>
                {t.columns.map((c) => (
                  <div key={c.name} className="text-slate-400 font-mono pl-2">
                    {c.name} <span className="text-slate-600">: {c.dataType}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {result && (
        <div className="bg-slate-950/50">
          <div className="flex items-center justify-between px-4 py-2 border-t border-slate-700/30">
            <div className="flex items-center gap-3 text-xs font-mono">
              {result.error ? (
                <span className="flex items-center gap-1.5 text-red-400">
                  <AlertTriangle className="w-3.5 h-3.5" /> Error
                </span>
              ) : flagFound ? (
                <span className="flex items-center gap-1.5 text-green-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Flag encontrado
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-slate-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" /> {result.rowCount} fila(s)
                </span>
              )}
              <span className="flex items-center gap-1 text-slate-600">
                <Clock className="w-3 h-3" /> {result.executionTime.toFixed(2)}ms
              </span>
            </div>
          </div>

          {result.error ? (
            <div className="px-4 py-3">
              <pre className="text-xs font-mono text-red-400/90 whitespace-pre-wrap break-all">{result.error}</pre>
            </div>
          ) : result.columns.length > 0 ? (
            <div className="overflow-x-auto max-h-56 overflow-y-auto">
              <table className="w-full text-xs font-mono">
                <thead className="sticky top-0 bg-slate-900/80 backdrop-blur">
                  <tr>
                    {result.columns.map((col) => (
                      <th key={col} className="text-left px-4 py-2 text-blue-400 font-medium border-b border-slate-700/40 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                      {row.map((cell, j) => {
                        const cellStr = cell === null ? 'NULL' : String(cell);
                        const isFlag = expectedFlag && cellStr.includes(expectedFlag);
                        return (
                          <td
                            key={j}
                            className={`px-4 py-1.5 border-b border-slate-800/40 whitespace-nowrap ${
                              isFlag ? 'text-green-400 font-bold bg-green-950/20' : 'text-slate-300'
                            }`}
                          >
                            {cellStr}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-4 py-3 text-xs font-mono text-slate-500">
              Consulta ejecutada. Sin resultados para mostrar.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
