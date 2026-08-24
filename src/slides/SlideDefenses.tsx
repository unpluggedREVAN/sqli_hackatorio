import { SlideShell, CodeBlock } from '@/components/SlideUI';
import { SqlConsole } from '@/components/SqlConsole';
import { ExpandableSection } from '@/components/ExpandableSection';
import { ShieldCheck, Lock, Code2, AlertTriangle, CheckCircle2, XCircle, Eye, Server, Ban, FileWarning } from 'lucide-react';
import type { QueryResult, SchemaInfo } from '@/hooks/useSqlEngine';

interface DefenseSlideProps {
  number: number;
  total: number;
  executeFn: (sql: string, params?: unknown[]) => Promise<QueryResult>;
  schema: SchemaInfo;
  ready: boolean;
}

export function SlideDefenses({ number, total, executeFn, schema, ready }: DefenseSlideProps) {
  return (
    <SlideShell
      section="Defensas"
      title="Defensa y Mitigación"
      subtitle="5 capas de defensa — cada una necesaria, ninguna suficiente por sí sola"
      number={number}
      total={total}
      accent="green"
    >
      <div className="grid lg:grid-cols-[1fr_1fr] gap-5">
        <div className="space-y-3">
          <ExpandableSection
            title="Capa 1: Consultas parameterizadas (obligatorio)"
            icon={<Lock className="w-4 h-4 text-green-400" />}
            variant="green"
            defaultOpen={true}
          >
            <p className="mb-2">
              Una consulta parameterizada <strong className="text-slate-200">separa estructuralmente</strong>
              el código SQL de los datos. El DBMS <strong className="text-slate-200">precompila</strong> la
              plantilla SQL (parse → optimize → plan) antes de insertar los parámetros. Los parámetros son
              <strong className="text-slate-200"> siempre literales</strong>, nunca SQL ejecutable.
            </p>
            <p className="mb-2">
              El DBMS usa protocolos como el <strong className="text-slate-200">extended query protocol</strong>
              de PostgreSQL, donde la plantilla y los parámetros viajan en mensajes separados. Es imposible
              que un parámetro altere la estructura de la consulta.
            </p>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <div className="text-xs text-red-400 font-mono mb-1 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5" /> Vulnerable
                </div>
                <CodeBlock code={`const q = "SELECT * FROM users
  WHERE username = '"
  + input + "'";
db.query(q);`} variant="danger" highlightLines={[1, 2, 3]} />
              </div>
              <div>
                <div className="text-xs text-green-400 font-mono mb-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Seguro
                </div>
                <CodeBlock code={`const q = "SELECT * FROM users
  WHERE username = $1";
db.query(q, [input]);`} variant="success" highlightLines={[1, 2]} />
              </div>
            </div>
          </ExpandableSection>

          <ExpandableSection
            title="Capa 2: Validación de entrada (allowlist)"
            icon={<CheckCircle2 className="w-4 h-4 text-blue-400" />}
            variant="blue"
            defaultOpen={false}
          >
            <p className="mb-2">
              Cada campo debe aceptar <strong className="text-slate-200">únicamente los caracteres, formatos
              y longitudes que necesita</strong>. Usa <strong className="text-slate-200">allowlist</strong>
              (lista de permitidos), no denylist (lista de prohibidos) — siempre hay caracteres que olvidas prohibir.
            </p>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-start gap-2">
                <XCircle className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
                <span className="text-slate-400"><strong className="text-red-400">Mal (denylist):</strong> Filtrar <code className="font-mono">' OR -- ; UNION</code> — el atacante usa encoding, hex, mayúsculas, comentarios inline.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0 mt-0.5" />
                <span className="text-slate-400"><strong className="text-green-400">Bien (allowlist):</strong> Si es un ID, acepta solo <code className="font-mono">^[0-9]+$</code>. Si es email, valida con regex RFC.</span>
              </div>
            </div>
            <div className="mt-2 rounded-lg bg-slate-800/30 p-2">
              <pre className="text-xs font-mono text-slate-400">{'// ID de producto: solo enteros positivos\nif (!/^\\d{1,10}$/.test(input)) reject();'}</pre>
            </div>
            <p className="mt-2 text-xs text-amber-400">
              <AlertTriangle className="w-3 h-3 inline mr-1" />
              La validación <strong>complementa</strong> a las parameterized queries, no las reemplaza.
            </p>
          </ExpandableSection>

          <ExpandableSection
            title="Capa 3: Principio de menor privilegio"
            icon={<Server className="w-4 h-4 text-amber-400" />}
            variant="amber"
            defaultOpen={false}
          >
            <p className="mb-2">
              El usuario de la aplicación <strong className="text-slate-200">nunca debe ser superuser</strong>.
              Debe tener los permisos mínimos para funcionar. Si un atacante logra SQLi, el daño está
              limitado por lo que el DB user puede hacer.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-red-800/30 bg-red-950/15 p-2">
                <div className="text-xs text-red-400 font-medium mb-1">Nunca</div>
                <div className="text-xs text-slate-400 space-y-0.5">
                  <div>✗ <code className="font-mono text-slate-500">postgres</code> superuser</div>
                  <div>✗ Permisos <code className="font-mono text-slate-500">CREATE</code>, <code className="font-mono text-slate-500">DROP</code></div>
                  <div>✗ <code className="font-mono text-slate-500">COPY TO PROGRAM</code></div>
                  <div>✗ Acceso a <code className="font-mono text-slate-500">pg_catalog</code></div>
                  <div>✗ Extensiones <code className="font-mono text-slate-500">dblink</code>, <code className="font-mono text-slate-500">plpython</code></div>
                </div>
              </div>
              <div className="rounded-lg border border-green-800/30 bg-green-950/15 p-2">
                <div className="text-xs text-green-400 font-medium mb-1">Correcto</div>
                <div className="text-xs text-slate-400 space-y-0.5">
                  <div>✓ <code className="font-mono text-slate-500">app_user</code> con rol limitado</div>
                  <div>✓ Solo <code className="font-mono text-slate-500">SELECT, INSERT, UPDATE</code></div>
                  <div>✓ Sin <code className="font-mono text-slate-500">DELETE</code> ni <code className="font-mono text-slate-500">TRUNCATE</code></div>
                  <div>✓ Permisos por tabla, no globales</div>
                  <div>✓ <code className="font-mono text-slate-500">REVOKE ALL</code> por defecto</div>
                </div>
              </div>
            </div>
            <CodeBlock code={`-- PostgreSQL: crear usuario con permisos mínimos
CREATE ROLE app_user LOGIN PASSWORD '...';
GRANT CONNECT ON DATABASE shop TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE ON
  users, products, orders TO app_user;
REVOKE ALL ON flag_secrets FROM app_user;`} title="Configuración segura" variant="success" />
          </ExpandableSection>
        </div>

        <div className="space-y-3">
          <ExpandableSection
            title="Capa 4: WAF y rate limiting"
            icon={<Ban className="w-4 h-4 text-cyan-400" />}
            variant="cyan"
            defaultOpen={false}
          >
            <p className="mb-2">
              Un <strong className="text-slate-200">Web Application Firewall</strong> detecta patrones SQLi
              en el tráfico HTTP y bloquea peticiones maliciosas. No sustituye el código seguro, pero
              añade una barrera adicional.
            </p>
            <div className="space-y-1.5 text-xs">
              <div>• <strong className="text-cyan-400">ModSecurity</strong>: WAF open-source con reglas OWASP CRS</div>
              <div>• <strong className="text-cyan-400">Cloudflare/AWS WAF</strong>: reglas managed para SQLi</div>
              <div>• <strong className="text-cyan-400">Rate limiting</strong>: bloquea scanners automatizados como sqlmap</div>
            </div>
            <div className="mt-2 rounded-lg border border-amber-800/30 bg-amber-950/15 p-2">
              <AlertTriangle className="w-3 h-3 text-amber-400 inline mr-1" />
              <span className="text-xs text-slate-400">Un WAF puede <strong>bypasseado</strong> con encoding, mayúsculas, comentarios inline, hex. <strong>Nunca</strong> es tu única defensa.</span>
            </div>
          </ExpandableSection>

          <ExpandableSection
            title="Capa 5: Manejo de errores y monitoreo"
            icon={<FileWarning className="w-4 h-4 text-slate-400" />}
            variant="slate"
            defaultOpen={false}
          >
            <p className="mb-2">
              <strong className="text-slate-200">Mostrar errores genéricos hacia fuera</strong> y registrar
              el detalle técnico internamente. Los mensajes de error del DBMS son información para el atacante.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-red-800/30 bg-red-950/15 p-2">
                <div className="text-xs text-red-400 mb-1">Mal</div>
                <code className="text-xs font-mono text-slate-500">Error: syntax error at or<br />near "UNION" at position 42</code>
              </div>
              <div className="rounded-lg border border-green-800/30 bg-green-950/15 p-2">
                <div className="text-xs text-green-400 mb-1">Bien</div>
                <code className="text-xs font-mono text-slate-500">Oops! Something went<br />wrong. Try again later.</code>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              <strong className="text-slate-200">Monitorear:</strong> detectar patrones anómalos como
              consultas con UNION, pg_sleep, information_schema. Alertar en tiempo real.
            </p>
          </ExpandableSection>

          <ExpandableSection
            title="ORMs: seguro por defecto, peligroso con SQL crudo"
            icon={<Code2 className="w-4 h-4 text-blue-400" />}
            variant="blue"
            defaultOpen={false}
          >
            <p className="mb-2">
              Los ORMs usan parameterización automáticamente. <strong className="text-slate-200">Pero</strong>
              cualquier método que acepte SQL crudo reabre la puerta a SQLi:
            </p>
            <div className="space-y-1.5 text-xs">
              <div>• <strong className="text-red-400">Prisma:</strong> <code className="font-mono text-slate-500">$queryRaw</code>, <code className="font-mono text-slate-500">$executeRaw</code></div>
              <div>• <strong className="text-red-400">TypeORM:</strong> <code className="font-mono text-slate-500">createQueryBuilder().raw()</code></div>
              <div>• <strong className="text-red-400">Sequelize:</strong> <code className="font-mono text-slate-500">sequelize.literal()</code>, <code className="font-mono text-slate-500">sequelize.query()</code></div>
              <div>• <strong className="text-red-400">Knex:</strong> <code className="font-mono text-slate-500">knex.raw()</code> sin bindings</div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <CodeBlock code={`// PELIGROSO
prisma.$queryRaw\`
  SELECT * FROM users
  WHERE name = '\${input}'\``} variant="danger" />
              <CodeBlock code={`// SEGURO
prisma.$queryRaw\`
  SELECT * FROM users
  WHERE name = $1\`, input`} variant="success" />
            </div>
          </ExpandableSection>

          <div className="relative rounded-2xl overflow-hidden h-28">
            <img src="/defense-concept.webp" alt="Defense concept" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050816] to-transparent" />
            <div className="absolute bottom-2 left-4 text-xs font-mono text-green-400/80">
              Parameterized queries = separación estructural código/dato
            </div>
          </div>

          {ready ? (
            <SqlConsole
              executeFn={(sql) => executeFn(sql)}
              title="Defensa — Consulta parameterizada (safe_users)"
              initialQuery={`-- La app usa: WHERE username = $1 con parámetro
-- Intenta inyectar: ' OR '1'='1 (será un literal)

SELECT username, email, role FROM safe_users WHERE username = 'admin';

-- Intenta la inyección:
SELECT username, email, role FROM safe_users WHERE username = '' OR '1'='1';`}
              height="h-32"
            />
          ) : (
            <div className="glass rounded-xl p-6 text-center text-slate-500 text-sm">Cargando PostgreSQL...</div>
          )}
        </div>
      </div>
    </SlideShell>
  );
}
