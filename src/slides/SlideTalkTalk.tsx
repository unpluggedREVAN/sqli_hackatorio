import { Users, TrendingDown, AlertTriangle, DollarSign, Clock, Globe } from 'lucide-react';
import { SlideShell } from '@/components/SlideUI';
import { StatCard, Timeline } from '@/components/VisualElements';

const talktalkTimeline = [
  { date: '17 Jul 2015', title: 'Primer ataque SQLi', description: 'Un ataque previo que pasó sin respuesta urgente.', variant: 'amber' as const },
  { date: '2-3 Sep 2015', title: 'Segundo ataque SQLi', description: 'Otra advertencia ignorada. Dos ataques previos sin acción.', variant: 'amber' as const },
  { date: '21 Oct 2015', title: 'El ataque principal', description: 'La red funciona lento. TalkTalk identifica: SQL injection en 3 páginas legacy.', variant: 'red' as const },
  { date: '22 Oct 2015', title: 'Reporte al ICO', description: 'Se notifica al regulador. Comienza la investigación.', variant: 'blue' as const },
  { date: '24 Oct 2015', title: 'Demanda de rescate', description: '£80,000 en Bitcoin. Amenaza de publicar datos en AlphaBay.', variant: 'red' as const },
  { date: '26 Oct 2015', title: 'Arresto', description: 'Un menor de 15 años arrestado. Más arrestos después.', variant: 'amber' as const },
  { date: 'Oct 2016', title: 'Multa: £400,000', description: 'La mayor multa del ICO hasta entonces. Costo total: ~£77M.', variant: 'red' as const },
];

export function SlideTalkTalk({ number, total }: { number: number; total: number }) {
  return (
    <SlideShell
      section="Caso real"
      title="TalkTalk: octubre 2015"
      subtitle="Una consulta mal construida que costó £77 millones"
      number={number}
      total={total}
      accent="red"
    >
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden h-40 group">
            <img src="/talktalk-breach.webp" alt="Data breach" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050816] to-transparent" />
          </div>

          <p className="text-sm text-slate-400 leading-relaxed">
            TalkTalk era una de las mayores proveedoras de telecomunicaciones del Reino Unido.
            Millones de clientes. Infraestructura heredada de la adquisición de
            <strong className="text-slate-200"> Tiscali en 2009</strong>. Tres páginas legacy seguían
            operativas con un <strong className="text-slate-200">software desactualizado</strong> que tenía
            parche disponible hacía más de <strong className="text-slate-200">3 años</strong>.
          </p>

          <div className="rounded-xl border border-amber-800/40 bg-amber-950/10 p-4">
            <h4 className="text-sm font-semibold text-amber-400 mb-2">Causas raíz (según el ICO)</h4>
            <div className="space-y-1.5 text-xs text-slate-400">
              <div className="flex items-start gap-2">
                <span className="text-red-400 flex-shrink-0">●</span>
                <span>3 páginas legacy con vulnerabilidades SQLi sin parchear</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-red-400 flex-shrink-0">●</span>
                <span>Software de base de datos desactualizado (bug con patch de hace 3+ años)</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-red-400 flex-shrink-0">●</span>
                <span>Falta de monitoreo proactivo</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-amber-400 flex-shrink-0">●</span>
                <span>Dos ataques SQLi previos (Jul y Sep 2015) sin respuesta urgente</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <StatCard value="157K" label="clientes afectados" sublabel="156,959 registros" icon={<Users className="w-5 h-5" />} variant="red" />
            <StatCard value="£77M" label="costo total" sublabel="multas + pérdida + legal" icon={<TrendingDown className="w-5 h-5" />} variant="red" />
            <StatCard value="15" label="años del arrestado" sublabel="26 oct 2015" icon={<AlertTriangle className="w-5 h-5" />} variant="amber" />
            <StatCard value="£80K" label="rescate Bitcoin" sublabel="amenaza AlphaBay" icon={<DollarSign className="w-5 h-5" />} variant="amber" />
          </div>

          <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-4">
            <h4 className="text-sm font-semibold text-slate-300 mb-3">Datos comprometidos</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded bg-slate-800/30">
                <span className="text-slate-400">Datos personales</span>
                <span className="font-mono text-red-400">156,959</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-800/30">
                <span className="text-slate-400">Números de cuenta bancarios</span>
                <span className="font-mono text-red-400">15,656</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-800/30">
                <span className="text-slate-400">Tarjetas (datos parciales)</span>
                <span className="font-mono text-amber-400">~28,000</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-800/30">
                <span className="text-slate-400">Multa ICO</span>
                <span className="font-mono text-red-400">£400,000</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-cyan-800/40 bg-cyan-950/10 p-4">
            <h4 className="text-sm font-semibold text-cyan-400 mb-2">Cadena del ataque</h4>
            <div className="flex items-center gap-1.5 text-xs flex-wrap">
              {['Descubrir', 'Explotar', 'Extraer', 'Extorsionar', 'Fraude'].map((step, i, arr) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-slate-800/40 text-slate-300 font-mono">{step}</span>
                  {i < arr.length - 1 && <span className="text-slate-600">→</span>}
                </div>
              ))}
            </div>
            <div className="mt-2 text-xs text-slate-500">
              Los atacantes enviaron copias de tablas como prueba de acceso. Alias como "Kurve" en AlphaBay.
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-mono uppercase tracking-wider text-slate-500">Cronología</span>
            </div>
            <Timeline events={talktalkTimeline} />
          </div>

          <div className="rounded-xl border border-slate-700/50 bg-slate-900/30 p-4">
            <h4 className="text-sm font-semibold text-slate-300 mb-2">No fue un caso aislado</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-2">
              <strong className="text-slate-200">Heartland Payment Systems (2008):</strong> 130M+ tarjetas
              robadas vía SQLi. $139M en costos. Malware en el entorno de pagos.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong className="text-slate-200">Sony Pictures, Yahoo Voices, Epic Games</strong> —
              todos sufrieron SQLi. En 2025: CVEs en Fortinet, LayerSlider, Advantech.
              OWASP A03 (2021) → A05 (2025).
            </p>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}
