import { useState } from 'react';
import { Database, Table, Key, Link2, ArrowRight, Layers, GitBranch, FileCode, Terminal, ArrowDown } from 'lucide-react';
import { SlideShell, CodeBlock } from '@/components/SlideUI';
import { TabBar, EntityNode } from '@/components/VisualElements';
import { ExpandableSection } from '@/components/ExpandableSection';
import { Globe } from 'lucide-react';

const sqlCategories = [
  {
    id: 'ddl',
    label: 'DDL',
    icon: <Layers className="w-3.5 h-3.5" />,
    title: 'Data Definition Language',
    desc: 'Define y modifica la estructura: tablas, índices, constraints. No manipula datos.',
    commands: ['CREATE TABLE', 'ALTER TABLE', 'DROP TABLE', 'CREATE INDEX'],
    example: "CREATE TABLE users (\n  id SERIAL PRIMARY KEY,\n  username VARCHAR(100) UNIQUE,\n  password_hash VARCHAR(255)\n);",
    detail: 'DDL modifica el esquema (metadata), no los datos. Cuando haces DROP TABLE, no eliminas filas — eliminas la definición de la tabla entera. ALTER TABLE ADD COLUMN agrega una columna a todas las filas existentes (con NULL o un DEFAULT). En PostgreSQL, DDL es transaccional: puedes hacer ROLLBACK de un CREATE TABLE.',
  },
  {
    id: 'dml',
    label: 'DML',
    icon: <FileCode className="w-3.5 h-3.5" />,
    title: 'Data Manipulation Language',
    desc: 'Manipula los datos dentro de las estructuras. Aquí viven los ataques SQLi.',
    commands: ['INSERT', 'UPDATE', 'DELETE', 'SELECT'],
    example: "INSERT INTO users (username, password_hash)\nVALUES ('admin', '$2a$10$N9qo8...');\n\nSELECT * FROM users\nWHERE username = 'admin';",
    detail: 'DML es el corazón de SQLi. SELECT es el más explotado porque permite leer datos arbitrarios. Pero INSERT y UPDATE también son vulnerables: un atacante puede inyectar en un INSERT para crear un usuario admin, o en un UPDATE para modificar el saldo de una cuenta. DELETE es menos común como vector pero puede causar daño masivo.',
  },
  {
    id: 'dcl',
    label: 'DCL',
    icon: <Key className="w-3.5 h-3.5" />,
    title: 'Data Control Language',
    desc: 'Controla permisos y accesos. Clave para el principio de menor privilegio.',
    commands: ['GRANT', 'REVOKE'],
    example: "GRANT SELECT, INSERT ON users\nTO app_user;\n\nREVOKE DELETE ON users\nFROM app_user;",
    detail: 'DCL es la primera línea de defensa post-explotación. Si el usuario de la aplicación solo tiene SELECT e INSERT, un atacante que logre SQLi no podrá DROP TABLE ni acceder a pg_catalog. GRANT y REVOKE operan sobre objetos específicos (tablas, columnas, funciones) y roles. En PostgreSQL, los roles son jerárquicos: puedes heredar permisos de un rol padre.',
  },
  {
    id: 'tcl',
    label: 'TCL',
    icon: <GitBranch className="w-3.5 h-3.5" />,
    title: 'Transaction Control Language',
    desc: 'Gestiona transacciones. Las stacked queries explotan el control transaccional.',
    commands: ['BEGIN', 'COMMIT', 'ROLLBACK', 'SAVEPOINT'],
    example: "BEGIN;\n  INSERT INTO orders ...;\n  UPDATE products SET stock = stock - 1;\nCOMMIT;",
    detail: 'Las transacciones garantizan atomicidad (todo o nada). Si una operación falla, ROLLBACK deshace todo. En el contexto de SQLi, las stacked queries (;) permiten ejecutar múltiples sentencias en una sola transacción. Si la app usa BEGIN/COMMIT implícito (autocommit), cada statement es su propia transacción — el atacante puede INSERT, UPDATE y SELECT en una sola inyección.',
  },
];

export function SlideFoundations({ number, total }: { number: number; total: number }) {
  const [activeCat, setActiveCat] = useState('dml');
  const cat = sqlCategories.find((c) => c.id === activeCat)!;

  return (
    <SlideShell
      section="Fundamentos"
      title="Fundamentos: SQL y el Modelo Relacional"
      subtitle="El lenguaje que mueve las aplicaciones web — y dónde nace la vulnerabilidad"
      number={number}
      total={total}
      accent="blue"
    >
      <div className="grid lg:grid-cols-[1fr_1fr] gap-5">
        <div className="space-y-3">
          <ExpandableSection
            title="El modelo relacional"
            icon={<Database className="w-4 h-4 text-blue-400" />}
            variant="blue"
            defaultOpen={true}
          >
            <p className="mb-2">
              Las bases de datos relacionales organizan la información en <strong className="text-slate-200">tuplas</strong> (filas)
              dentro de <strong className="text-slate-200">relaciones</strong> (tablas). Cada columna tiene un dominio
              (tipo de dato) y restricciones de integridad. SQL es el lenguaje declarativo para interactuar con ellas.
            </p>
            <p className="mb-2">
              El modelo fue propuesto por <strong className="text-slate-200">Edgar F. Codd en 1970</strong> (IBM).
              SQL es <em>relacionalmente completo</em> según el criterio de Codd: puede expresar cualquier consulta
              que el álgebra relacional permita.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-3">
              <div className="rounded-lg bg-slate-800/30 p-2 text-center">
                <Table className="w-4 h-4 text-blue-400 mx-auto mb-1" />
                <div className="text-xs text-slate-300">Tabla</div>
                <div className="text-xs text-slate-600">= Relación</div>
              </div>
              <div className="rounded-lg bg-slate-800/30 p-2 text-center">
                <div className="text-blue-400 font-mono text-lg mb-0.5">≡</div>
                <div className="text-xs text-slate-300">Fila</div>
                <div className="text-xs text-slate-600">= Tupla</div>
              </div>
              <div className="rounded-lg bg-slate-800/30 p-2 text-center">
                <div className="text-blue-400 font-mono text-sm mb-0.5">A:B</div>
                <div className="text-xs text-slate-300">Columna</div>
                <div className="text-xs text-slate-600">= Atributo</div>
              </div>
            </div>
          </ExpandableSection>

          <div>
            <h3 className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-2">
              <Table className="w-4 h-4 text-blue-400" /> Esquema del laboratorio
            </h3>
            <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-3">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <EntityNode icon={<Table className="w-4 h-4" />} label="users" sublabel="id · username · role" variant="blue" />
                <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0" />
                <EntityNode icon={<Link2 className="w-4 h-4" />} label="orders" sublabel="user_id FK · product_id FK" variant="amber" />
                <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0" />
                <EntityNode icon={<Table className="w-4 h-4" />} label="products" sublabel="name · price · stock" variant="green" />
              </div>
              <div className="flex items-center gap-2">
                <EntityNode icon={<Key className="w-4 h-4" />} label="sessions" sublabel="user_id FK · token" variant="amber" />
                <div className="flex-1" />
                <div className="rounded-xl border border-red-800/40 bg-red-950/20 p-2 flex items-center gap-2">
                  <span className="text-lg">🚩</span>
                  <div>
                    <div className="text-xs font-medium text-red-400">flag_secrets</div>
                    <div className="text-xs text-slate-500">flag_key · flag_value</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <ExpandableSection
            title="¿Dónde ocurre la inyección? La separación código/dato"
            icon={<ArrowRight className="w-4 h-4 text-amber-400" />}
            variant="amber"
            defaultOpen={true}
          >
            <p className="mb-2">
              La aplicación construye una <strong className="text-slate-200">cadena SQL</strong> concatenando
              entrada del usuario con código SQL estático. El motor <strong className="text-slate-200">no puede distinguir</strong>
              qué parte es código y qué parte es dato — ambos se interpretan como SQL.
            </p>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <CodeBlock title="Input: 1" code={`WHERE id = 1`} variant="success" />
              <CodeBlock title="Input: 1 OR 1=1" code={`WHERE id = 1 OR 1=1
--     ^^^^^^^^ inyección`} variant="danger" highlightLines={[2]} />
            </div>
          </ExpandableSection>
        </div>

        <div className="space-y-3">
          <div>
            <h3 className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-400" /> Categorías de SQL — haz clic para explorar
            </h3>
            <TabBar
              tabs={sqlCategories.map((c) => ({ id: c.id, label: c.label, icon: c.icon }))}
              active={activeCat}
              onChange={setActiveCat}
            />
            <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-3">
              <div className="text-sm font-semibold text-slate-200 mb-1">{cat.title}</div>
              <p className="text-xs text-slate-400 leading-relaxed mb-2">{cat.desc}</p>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {cat.commands.map((cmd) => (
                  <span key={cmd} className="text-xs font-mono px-2 py-0.5 rounded bg-blue-950/40 text-blue-400 border border-blue-800/30">{cmd}</span>
                ))}
              </div>
              <CodeBlock code={cat.example} title="Ejemplo" />
              <ExpandableSection title="¿Por qué importa para SQLi?" variant="blue" defaultOpen={false}>
                {cat.detail}
              </ExpandableSection>
            </div>
          </div>

          <ExpandableSection
            title="Arquitectura: del navegador al DBMS"
            icon={<Globe className="w-4 h-4 text-cyan-400" />}
            variant="cyan"
            defaultOpen={true}
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3 p-2 rounded-lg bg-blue-950/20 border border-blue-800/30">
                <Globe className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-xs text-slate-200 font-medium">Navegador del usuario</div>
                  <div className="text-xs text-slate-500">Envía input via HTTP: forms, URL params, cookies, headers</div>
                </div>
              </div>
              <div className="flex justify-center"><ArrowDown className="w-4 h-4 text-slate-600" /></div>
              <div className="flex items-center gap-3 p-2 rounded-lg bg-amber-950/20 border border-amber-800/30">
                <Terminal className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-xs text-slate-200 font-medium">Servidor web (Apache, Nginx, Node.js)</div>
                  <div className="text-xs text-slate-500">Construye la consulta SQL concatenando el input ← aquí está el error</div>
                </div>
              </div>
              <div className="flex justify-center"><ArrowDown className="w-4 h-4 text-slate-600" /></div>
              <div className="flex items-center gap-3 p-2 rounded-lg bg-red-950/20 border border-red-800/30">
                <Database className="w-4 h-4 text-red-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-xs text-slate-200 font-medium">DBMS (PostgreSQL, MySQL, SQL Server)</div>
                  <div className="text-xs text-slate-500">Ejecuta TODO como SQL — no sabe qué es código y qué es dato</div>
                </div>
              </div>
            </div>
          </ExpandableSection>
        </div>
      </div>
    </SlideShell>
  );
}
