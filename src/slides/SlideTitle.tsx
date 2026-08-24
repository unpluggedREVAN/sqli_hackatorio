import { Database, AlertTriangle, Terminal, Play } from 'lucide-react';
import { SlideShell } from '@/components/SlideUI';

export function SlideTitle({ number, total }: { number: number; total: number }) {
  return (
    <SlideShell section="Inicio" title="" number={number} total={total} accent="cyan">
      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-6 items-center" style={{ minHeight: '65vh' }}>
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="relative">
              <Database className="w-12 h-12 text-cyan-400" />
              <AlertTriangle className="w-6 h-6 text-red-400 absolute -bottom-1 -right-1" />
            </div>
            <span className="text-sm font-mono uppercase tracking-[0.3em] text-slate-500">Taller Práctico</span>
          </div>

          <h1 className="text-5xl lg:text-7xl font-extrabold text-white tracking-tight mb-4 leading-none">
            SQL <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-orange-400 to-amber-400 gradient-animate">Injection</span>
          </h1>

          <p className="text-lg lg:text-xl text-slate-400 max-w-xl mb-6 font-light leading-relaxed">
            De la teoría a la explotación: ataques, exfiltración y defensas
            con un motor PostgreSQL real ejecutándose en tu navegador.
          </p>

          <div className="rounded-xl border border-slate-700/40 bg-slate-900/30 p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Play className="w-4 h-4 text-red-400" />
              <span className="text-sm font-medium text-slate-300">Clase completa en video</span>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              SQL Injection Overview
            </p>
            <div className="relative rounded-lg overflow-hidden" style={{ paddingBottom: '56.25%' }}>
              <iframe
                className="absolute inset-0 w-full h-full"
                src="https://www.youtube.com/embed/wC1Fv_Pz4dQ"
                title="SQL Injection Overview — Hackatorio"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden h-56 lg:h-72 group">
            <img
              src="/talktalk-breach.webp"
              alt="Data breach"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050816] via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4">
              <div className="text-xs font-mono text-red-400/80 mb-1">CASO REAL · 21 OCT 2015</div>
              <div className="text-sm text-slate-300">TalkTalk: 157K clientes · £77M en costos</div>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden h-44 lg:h-48 group">
            <img
              src="https://images.pexels.com/photos/5380603/pexels-photo-5380603.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
              alt="Cybersecurity code"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050816] via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-slate-300">Laboratorio con PostgreSQL real (WASM)</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-blue-800/40 bg-blue-950/20 p-3 text-center">
              <Terminal className="w-5 h-5 text-blue-400 mx-auto mb-1" />
              <div className="text-xs text-slate-300">5 ejercicios</div>
              <div className="text-xs text-slate-600">consola SQL real</div>
            </div>
            <div className="rounded-lg border border-green-800/40 bg-green-950/20 p-3 text-center">
              <Database className="w-5 h-5 text-green-400 mx-auto mb-1" />
              <div className="text-xs text-slate-300">6 flags</div>
              <div className="text-xs text-slate-600">para capturar</div>
            </div>
            <div className="rounded-lg border border-amber-800/40 bg-amber-950/20 p-3 text-center">
              <AlertTriangle className="w-5 h-5 text-amber-400 mx-auto mb-1" />
              <div className="text-xs text-slate-300">13 secciones</div>
              <div className="text-xs text-slate-600">teoría + práctica</div>
            </div>
          </div>
        </div>
      </div>
    </SlideShell>
  );
}
