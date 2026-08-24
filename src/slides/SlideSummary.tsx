import { SlideShell } from '@/components/SlideUI';
import { StatCard, Timeline, DataBadge } from '@/components/VisualElements';
import { Shield, Award, Terminal, BookOpen, TrendingDown, Users, DollarSign, AlertTriangle, Database } from 'lucide-react';

const recentCVEs = [
  { id: 'CVE-2024-2879', product: 'LayerSlider WordPress', detail: 'SQLi no autenticada en versiones ≤ 7.9.11 / 7.10.0', variant: 'red' as const },
  { id: 'CVE-2025-25257', product: 'Fortinet FortiWeb', detail: 'Ejecución no autorizada vía HTTP/HTTPS. Explotada en el mundo real.', variant: 'red' as const },
  { id: 'CVE-2025-25181', product: 'Advantech VueOne/Veracity', detail: 'Explotable vía parámetro PM_CES_1', variant: 'amber' as const },
  { id: 'CVE-2025-5987', product: 'QAP Mars', detail: 'SQLi con ejecución de comandos no autorizados', variant: 'red' as const },
];

const caseTimeline = [
  { date: 'Oct 2015', title: 'TalkTalk', description: '157K clientes · £77M costo · 3 páginas legacy · atacante de 15 años', variant: 'red' as const },
  { date: '2008-2009', title: 'Heartland Payment Systems', description: '130M+ tarjetas robadas vía SQLi · Malware en entorno de pagos · $139M en costos', variant: 'red' as const },
  { date: '2011', title: 'Sony Pictures', description: 'LulzSec extrajo datos de 1M+ usuarios mediante SQLi', variant: 'amber' as const },
  { date: '2024-2026', title: 'CVEs activos', description: 'LayerSlider, Fortinet, Advantech, QAP Mars — SQLi sigue viva', variant: 'blue' as const },
];

export function SlideSummary({ number, total }: { number: number; total: number }) {
  return (
    <SlideShell
      section="Cierre"
      title="Conclusiones y Referencias"
      subtitle="Una consulta mal construida puede convertirse en pérdida financiera sistémica"
      number={number}
      total={total}
      accent="green"
    >
      <div className="grid lg:grid-cols-[1fr_1fr] gap-5">
        <div className="space-y-4">
          <div className="rounded-xl border border-green-800/40 bg-green-950/10 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-5 h-5 text-green-400" />
              <h3 className="text-sm font-semibold text-white">Lecciones clave</h3>
            </div>
            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex items-start gap-2">
                <span className="text-green-400 flex-shrink-0">①</span>
                <span><strong className="text-slate-200">SQLi es un problema de separación código/datos.</strong> La raíz: concatenar input con SQL estático.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-400 flex-shrink-0">②</span>
                <span><strong className="text-slate-200">Parameterized queries son la única defensa real.</strong> Sanitización y escape son frágiles.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-400 flex-shrink-0">③</span>
                <span><strong className="text-slate-200">La clasificación depende del canal de exfiltración</strong> — In-Band, Inferential, OOB.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-400 flex-shrink-0">④</span>
                <span><strong className="text-slate-200">Menor privilegio limita el impacto.</strong> Sin COPY/CREATE/dblink, muchas técnicas OOB no funcionan.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-400 flex-shrink-0">⑤</span>
                <span><strong className="text-slate-200">Defense in depth es obligatorio.</strong> Una sola capa siempre falla.</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-4">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" /> SQLi sigue viva — CVEs recientes
            </h3>
            <div className="space-y-2">
              {recentCVEs.map((cve) => (
                <div key={cve.id} className={`rounded-lg border p-2.5 ${
                  cve.variant === 'red' ? 'border-red-800/30 bg-red-950/15' : 'border-amber-800/30 bg-amber-950/15'
                }`}>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-xs font-mono font-bold ${cve.variant === 'red' ? 'text-red-400' : 'text-amber-400'}`}>{cve.id}</span>
                    <span className="text-xs text-slate-300">{cve.product}</span>
                  </div>
                  <div className="text-xs text-slate-500">{cve.detail}</div>
                </div>
              ))}
            </div>
            <div className="mt-2 text-xs text-slate-500 italic">
              En 2025, ISCE publicó "Prompt to SQL Injections in LLM-integrated Web Applications" — la inyección se reconfigura en apps con LLMs.
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <StatCard value="157K" label="TalkTalk clientes" icon={<Users className="w-4 h-4" />} variant="red" size="sm" />
            <StatCard value="130M+" label="Heartland tarjetas" icon={<Database className="w-4 h-4" />} variant="red" size="sm" />
            <StatCard value="$139M" label="Heartland costos" icon={<TrendingDown className="w-4 h-4" />} variant="red" size="sm" />
          </div>

          <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-4">
            <h3 className="text-sm font-semibold text-white mb-3">Casos históricos</h3>
            <Timeline events={caseTimeline} />
          </div>

          <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Herramientas</h3>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-slate-800/30 p-2.5">
                <div className="text-slate-200 font-medium">sqlmap</div>
                <div className="text-slate-500">Detección y explotación automatizada</div>
              </div>
              <div className="rounded-lg bg-slate-800/30 p-2.5">
                <div className="text-slate-200 font-medium">Burp Suite</div>
                <div className="text-slate-500">Scanner + Intruder para fuzzing</div>
              </div>
              <div className="rounded-lg bg-slate-800/30 p-2.5">
                <div className="text-slate-200 font-medium">OWASP ZAP</div>
                <div className="text-slate-500">Proxy open-source para testing</div>
              </div>
              <div className="rounded-lg bg-slate-800/30 p-2.5">
                <div className="text-slate-200 font-medium">PortSwigger Academy</div>
                <div className="text-slate-500">Laboratorios prácticos gratuitos</div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-4">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-semibold text-white">Referencias</h3>
            </div>
            <div className="space-y-1 text-xs text-slate-400">
              <div>OWASP Top 10 2021 — <strong className="text-slate-200">A03: Injection</strong> (94% de apps, 274K ocurrencias)</div>
              <div>CWE-89: SQL Injection (MITRE)</div>
              <div>Halfond, Viegas & Orso (2006). <em>"Classification of SQL-Injection Attacks and Countermeasures."</em> IEEE ISSSE.</div>
              <div>Boyd & Keromytis (2004). <em>"SQLrand: Preventing SQL Injection Attacks."</em> ACNS.</div>
              <div>Hackatorio — "SQL Injection Overview" (YouTube, fuente del caso TalkTalk)</div>
            </div>
          </div>

          <div className="text-center py-2">
            <p className="text-sm text-slate-500 font-mono italic">
              "Treat all user input as hostile until proven otherwise."
            </p>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}
