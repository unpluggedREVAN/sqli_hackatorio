import { SlideShell, CodeBlock } from '@/components/SlideUI';
import { SqlConsole } from '@/components/SqlConsole';
import { Target, Lightbulb, AlertTriangle, ChevronRight } from 'lucide-react';
import type { QueryResult, SchemaInfo } from '@/hooks/useSqlEngine';

interface ExerciseSlideProps {
  number: number;
  total: number;
  executeFn: (sql: string) => Promise<QueryResult>;
  schema: SchemaInfo;
  ready: boolean;
}

export function SlideErrorBased({ number, total, executeFn, schema, ready }: ExerciseSlideProps) {
  return (
    <SlideShell
      section="Ataques In-Band"
      title="Error-Based SQL Injection"
      subtitle="Provocar errores que revelan la estructura interna del DBMS"
      number={number}
      total={total}
      accent="red"
    >
      <div className="grid lg:grid-cols-[1fr_1.1fr] gap-5">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-4">
            <h3 className="text-sm font-semibold text-white mb-2">Concepto</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              El atacante provoca intencionalmente un error en el DBMS para que el mensaje incluya
              <strong className="text-slate-200"> datos de la base de datos</strong> en su texto.
              PostgreSQL es <strong className="text-slate-200">menos verboso</strong> que MySQL, pero
              los errores de tipo y sintaxis revelan nombres de columnas y estructura del esquema.
            </p>
          </div>

          <CodeBlock
            title="MySQL — extractvalue (clásico)"
            variant="danger"
            code={`SELECT * FROM users WHERE id=1
  AND extractvalue(NULL,
    CONCAT(0x7e,
      (SELECT password_hash FROM users
       WHERE username='admin')));

-- XPATH error: '~$2a$10$N9qo8...'`}
            highlightLines={[3, 4, 5]}
          />

          <div className="rounded-xl border border-red-800/40 bg-red-950/10 p-4">
            <div className="flex items-start gap-3">
              <Target className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-red-400 mb-1">Ejercicio 1</h4>
                <p className="text-xs text-slate-400 leading-relaxed mb-2">
                  La app busca productos con: <code className="font-mono text-slate-300">SELECT name, price FROM products WHERE category = '&lt;input&gt;'</code>
                </p>
                <p className="text-xs text-slate-400">
                  <strong className="text-amber-400">Flag:</strong> extrae <code className="font-mono text-amber-300">sqli_flag_4</code> de <code className="font-mono text-slate-300">flag_secrets</code>.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-blue-800/40 bg-blue-950/10 p-4">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold text-blue-400 mb-1.5">Guía paso a paso</h4>
                <div className="space-y-1.5">
                  {[
                    'Ejecuta la query normal para ver el comportamiento',
                    "Añade ' para romper la sintaxis y ver el error del DBMS",
                    'Usa UNION SELECT para adjuntar datos de flag_secrets',
                    'La query original tiene 2 columnas (name, price)',
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
                      <ChevronRight className="w-3 h-3 text-blue-500 flex-shrink-0 mt-0.5" />
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {ready ? (
            <SqlConsole
              executeFn={executeFn}
              schema={schema}
              title="Error-Based — Laboratorio"
              initialQuery={`-- Paso 1: Query normal
SELECT name, price FROM products WHERE category = 'Peripherals';`}
              expectedFlag="SQLI{3rr0r_b4s3d_3xf1ltr4t10n_t3ch}"
              hint="Cierra el string con ' y usa UNION SELECT"
              height="h-40"
            />
          ) : (
            <div className="glass rounded-xl p-8 text-center text-slate-500 text-sm">Cargando PostgreSQL...</div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-slate-700/40 bg-slate-900/30 p-2.5 text-center">
              <div className="text-xs text-slate-500">Tipo</div>
              <div className="text-xs font-mono text-red-400 mt-0.5">In-Band</div>
            </div>
            <div className="rounded-lg border border-slate-700/40 bg-slate-900/30 p-2.5 text-center">
              <div className="text-xs text-slate-500">Columnas</div>
              <div className="text-xs font-mono text-amber-400 mt-0.5">2 (name, price)</div>
            </div>
            <div className="rounded-lg border border-slate-700/40 bg-slate-900/30 p-2.5 text-center">
              <div className="text-xs text-slate-500">Flag</div>
              <div className="text-xs font-mono text-green-400 mt-0.5">sqli_flag_4</div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-800/30 bg-amber-950/10 p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-slate-400 leading-relaxed">
                <strong className="text-amber-400">Nota técnica:</strong> En MySQL, funciones como
                <code className="font-mono text-slate-300 ml-1">extractvalue()</code> y
                <code className="font-mono text-slate-300 ml-1">updatexml()</code> generan errores XPATH
                que incluyen el resultado de subconsultas. PostgreSQL no tiene equivalente directo,
                pero los errores de cast de tipo (<code className="font-mono text-slate-300">::text</code>)
                pueden revelar información.
              </p>
            </div>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}
