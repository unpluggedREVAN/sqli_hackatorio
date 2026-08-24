import { useState, useEffect, useRef, useCallback } from 'react';
import { useSqlEngine } from '@/hooks/useSqlEngine';
import { NavControls } from '@/components/SlideUI';
import { slidesMeta } from '@/data/slides';
import { SlideTitle } from '@/slides/SlideTitle';
import { SlideTalkTalk } from '@/slides/SlideTalkTalk';
import { SlideFoundations } from '@/slides/SlideFoundations';
import { SlideWhatIsSqli } from '@/slides/SlideWhatIsSqli';
import { SlideAnatomy } from '@/slides/SlideAnatomy';
import { SlideErrorBased } from '@/slides/SlideErrorBased';
import { SlideLabErrorBased } from '@/slides/SlideLabErrorBased';
import { SlideUnionBased } from '@/slides/SlideUnionBased';
import { SlideLabUnionBased } from '@/slides/SlideLabUnionBased';
import { SlideBlindBoolean } from '@/slides/SlideBlindBoolean';
import { SlideLabBlindBoolean } from '@/slides/SlideLabBlindBoolean';
import { SlideTimeBased } from '@/slides/SlideTimeBased';
import { SlideLabTimeBased } from '@/slides/SlideLabTimeBased';
import { SlideOutOfBand } from '@/slides/SlideOutOfBand';
import { SlideLabOutOfBand } from '@/slides/SlideLabOutOfBand';
import { SlideDefenses } from '@/slides/SlideDefenses';
import { SlideCheatsheet } from '@/slides/SlideCheatsheet';
import { SlideSummary } from '@/slides/SlideSummary';

const TOTAL = slidesMeta.length;

export default function App() {
  const [current, setCurrent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { ready, error, schema, executeVulnerable, executeSafe } = useSqlEngine();

  const scrollToSlide = useCallback((index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(TOTAL - 1, index));
    container.scrollTo({ left: clamped * window.innerWidth, behavior: 'smooth' });
    setCurrent(clamped);
  }, []);

  const goNext = useCallback(() => scrollToSlide(current + 1), [current, scrollToSlide]);
  const goPrev = useCallback(() => scrollToSlide(current - 1), [current, scrollToSlide]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        scrollToSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        scrollToSlide(TOTAL - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev, scrollToSlide]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let scrollTimeout: ReturnType<typeof setTimeout>;
    const handleScroll = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const idx = Math.round(container.scrollLeft / window.innerWidth);
        setCurrent(idx);
      }, 100);
    };
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, []);

  const exerciseProps = { executeFn: executeVulnerable, schema, ready };
  const defenseProps = { executeFn: executeSafe, schema, ready };

  return (
    <div className="relative w-full h-full bg-[#050816]">
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-lg bg-red-950/80 border border-red-700/50 text-red-300 text-xs font-mono">
          Error inicializando PostgreSQL: {error}
        </div>
      )}

      <div
        ref={containerRef}
        className="presentation-scroll flex h-full overflow-x-auto overflow-y-hidden no-scrollbar"
      >
        <SlideTitle number={1} total={TOTAL} />
        <SlideTalkTalk number={2} total={TOTAL} />
        <SlideFoundations number={3} total={TOTAL} />
        <SlideWhatIsSqli number={4} total={TOTAL} />
        <SlideAnatomy number={5} total={TOTAL} />
        <SlideErrorBased {...exerciseProps} number={6} total={TOTAL} />
        <SlideLabErrorBased {...exerciseProps} number={7} total={TOTAL} />
        <SlideUnionBased {...exerciseProps} number={8} total={TOTAL} />
        <SlideLabUnionBased {...exerciseProps} number={9} total={TOTAL} />
        <SlideBlindBoolean {...exerciseProps} number={10} total={TOTAL} />
        <SlideLabBlindBoolean {...exerciseProps} number={11} total={TOTAL} />
        <SlideTimeBased {...exerciseProps} number={12} total={TOTAL} />
        <SlideLabTimeBased {...exerciseProps} number={13} total={TOTAL} />
        <SlideOutOfBand {...exerciseProps} number={14} total={TOTAL} />
        <SlideLabOutOfBand {...exerciseProps} number={15} total={TOTAL} />
        <SlideDefenses {...defenseProps} number={16} total={TOTAL} />
        <SlideCheatsheet number={17} total={TOTAL} />
        <SlideSummary number={18} total={TOTAL} />
      </div>

      <NavControls
        current={current}
        total={TOTAL}
        onPrev={goPrev}
        onNext={goNext}
        onJump={scrollToSlide}
        slideTitles={slidesMeta.map((s) => s.title)}
      />
    </div>
  );
}
