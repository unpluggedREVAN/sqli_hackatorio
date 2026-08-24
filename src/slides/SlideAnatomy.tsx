import { SlideShell, CodeBlock } from '@/components/SlideUI';
import { DataBadge } from '@/components/VisualElements';
import { CodeBlockWithLegend } from '@/components/ExpandableSection';
import { ExpandableSection } from '@/components/ExpandableSection';
import { LoginBypassDemo } from '@/components/LoginBypassDemo';
import { Columns, GitBranch, ArrowDown, ChevronRight } from 'lucide-react';

const injectionPoints = [
  { point: 'WHERE', why: 'El más común. El input del usuario se concatena en la cláusula WHERE para filtrar. Un OR 1=1 neutraliza el filtro.', example: "WHERE id = 'INPUT' → WHERE id = '' OR 1=1 --" },
  { point: 'ORDER BY', why: 'Algunas apps permiten al usuario elegir el orden. Si se concatena el nombre de columna, se puede inyectar un CASE WHEN para exfiltrar.', example: "ORDER BY 'INPUT' → ORDER BY (CASE WHEN ... THEN 1 ELSE 1/0 END)" },
  { point: 'LIMIT / OFFSET', why: 'Paginación. Si el número se concatena sin castear a INT, permite inyección numérica.', example: "LIMIT 'INPUT' → LIMIT 1; DROP TABLE users --" },
  { point: 'INSERT values', why: 'Al registrar un usuario, el username o email puede contener SQLi. Permite crear usuarios admin o exfiltrar via subconsultas.', example: "INSERT INTO users VALUES('INPUT','...') → INSERT INTO users VALUES('admin' || (SELECT ...), '...')" },
  { point: 'UPDATE SET', why: "Al actualizar un perfil, el campo puede contener inyección. Permite modificar columnas arbitrarias (ej. role='admin').", example: "UPDATE users SET email='INPUT' WHERE id=1 → ... SET email='x', role='admin'--" },
  { point: 'LIKE patterns', why: 'Los buscadores concatenan el input en un LIKE. Las wildcards % y _ no se escapan, permitiendo manipular el patrón.', example: "WHERE name LIKE '%INPUT%' → WHERE name LIKE '%' UNION SELECT ..." },
];

export function SlideAnatomy({ number, total }: { number: number; total: number }) {
  return (
    <SlideShell
      section="Teoría"
      title="Anatomía de un Ataque"
      subtitle="Del input del usuario al motor: cómo se rompe la consulta SQL"
      number={number}
      total={total}
      accent="red"
    >
      <div className="grid lg:grid-cols-[1fr_1fr] gap-5">
        <div className="space-y-3">
          <ExpandableSection
            title="Flujo de una consulta vulnerable"
            icon={<GitBranch className="w-4 h-4 text-red-400" />}
            variant="red"
            defaultOpen={true}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-3 p-2 rounded-lg bg-blue-950/20 border border-blue-800/30">
                <span className="text-xs font-mono text-blue-400 font-bold">1</span>
                <span className="text-xs text-slate-300 flex-1">Usuario envía input → <code className="text-slate-500 font-mono">GET /products?category=Peripherals</code></span>
              </div>
              <div className="flex justify-center"><ArrowDown className="w-3 h-3 text-slate-600" /></div>
              <div className="flex items-center gap-3 p-2 rounded-lg bg-amber-950/20 border border-amber-800/30">
                <span className="text-xs font-mono text-amber-400 font-bold">2</span>
                <span className="text-xs text-slate-300 flex-1">App construye: <code className="text-slate-500 font-mono">"...WHERE category = '" + input + "'"</code> ← aquí está el error</span>
              </div>
              <div className="flex justify-center"><ArrowDown className="w-3 h-3 text-slate-600" /></div>
              <div className="flex items-center gap-3 p-2 rounded-lg bg-red-950/20 border border-red-800/30">
                <span className="text-xs font-mono text-red-400 font-bold">3</span>
                <span className="text-xs text-slate-300 flex-1">DBMS ejecuta TODO como SQL — no puede separar código de datos</span>
              </div>
              <div className="flex justify-center"><ArrowDown className="w-3 h-3 text-slate-600" /></div>
              <div className="flex items-center gap-3 p-2 rounded-lg bg-green-950/20 border border-green-800/30">
                <span className="text-xs font-mono text-green-400 font-bold">4</span>
                <span className="text-xs text-slate-300 flex-1">Resultado regresa al atacante — datos exfiltrados</span>
              </div>
            </div>
          </ExpandableSection>

          <div>
            <h4 className="text-xs font-semibold text-slate-400 mb-2">Descomposición del payload con leyenda de colores</h4>
            <CodeBlockWithLegend
              title="Payload: ' UNION SELECT username, password_hash FROM users --"
              legend={[
                { color: 'bg-slate-600', label: 'Código original', description: 'SQL que la app construye' },
                { color: 'bg-red-500', label: 'Inyección', description: 'Input del atacante que altera la query' },
                { color: 'bg-amber-500', label: 'Comentario', description: 'Neutraliza el resto de la query original' },
              ]}
              highlights={[
                { lines: [3], color: 'bg-red-500/20' },
                { lines: [4, 5, 6], color: 'bg-red-500/20' },
                { lines: [7], color: 'bg-amber-500/20' },
              ]}
              code={`SELECT name, price           -- código original
FROM products                 -- código original
WHERE category = ''           -- INYECCIÓN: cierra el string
  UNION                       -- INYECCIÓN: operador de conjunto
  SELECT username, password   -- INYECCIÓN: query del atacante
  FROM users                  -- INYECCIÓN: tabla objetivo
-- ' AND stock > 0            -- COMENTARIO: neutraliza el resto`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-3">
              <h4 className="text-xs font-semibold text-slate-300 mb-1.5">Requisitos para UNION</h4>
              <div className="space-y-1 text-xs text-slate-400">
                <div>① Mismo número de columnas</div>
                <div>② Tipos de datos compatibles</div>
                <div>③ Conocer el # de columnas</div>
                <div>④ Query original retorna filas</div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-3">
              <h4 className="text-xs font-semibold text-slate-300 mb-1.5">Cómo adivinar columnas</h4>
              <div className="space-y-1 text-xs text-slate-400">
                <div><code className="font-mono text-slate-300">ORDER BY 1--</code> ✓</div>
                <div><code className="font-mono text-slate-300">ORDER BY 2--</code> ✓</div>
                <div><code className="font-mono text-slate-300">ORDER BY 3--</code> ✗ → 2 cols</div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <h4 className="text-xs font-semibold text-slate-400 mb-2">Demo interactivo: bypass de login</h4>
            <LoginBypassDemo />
          </div>

          <ExpandableSection
            title="Puntos de inyección comunes — haz clic para ver por qué"
            icon={<Columns className="w-4 h-4 text-blue-400" />}
            variant="blue"
            defaultOpen={true}
          >
            <div className="space-y-2">
              {injectionPoints.map((ip) => (
                <div key={ip.point} className="rounded-lg bg-slate-800/30 p-2.5">
                  <div className="flex items-center gap-2 mb-1">
                    <DataBadge variant="red">{ip.point}</DataBadge>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-1">{ip.why}</p>
                  <code className="text-xs font-mono text-slate-500 block bg-slate-950/40 rounded px-2 py-1">{ip.example}</code>
                </div>
              ))}
            </div>
          </ExpandableSection>
        </div>
      </div>
    </SlideShell>
  );
}
