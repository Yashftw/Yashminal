import { useEffect, useRef, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { InWindowContext } from "@/components/PanelWrapper";
import { guideBus } from "@/os/guideBus";
import { sfx } from "@/os/sound";

/** True once the element has scrolled into view. One-shot. */
export function useReveal<T extends HTMLElement>(threshold = 0.12) {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, shown };
}

/** Smaller pieces (cards, rows) that glitch in on their own as they scroll up. */
export const GlitchItem = ({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) => {
  const { ref, shown } = useReveal<HTMLDivElement>(0.15);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!shown) return;
    const t = window.setTimeout(() => setSettled(true), delay + 600);
    return () => window.clearTimeout(t);
  }, [shown, delay]);
  return (
    <div
      ref={ref}
      className={`${shown ? (settled ? "" : "item-glitch-in") : "opacity-0"} ${className}`}
      style={shown && !settled && delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
};

interface Props {
  /** Anchor id, also the key the guide uses to introduce the section. */
  id: string;
  /** Window-style title, e.g. "Projects.exe". */
  title: string;
  icon: LucideIcon;
  /** "03" style counter shown in the title bar. */
  index?: string;
  children: ReactNode;
  className?: string;
  /** Leave the content unpadded (terminal, iframes). */
  bare?: boolean;
  /** Tell the guide when this section first appears. */
  announce?: boolean;
}

/** One section of the page, framed like an OS window. It stays invisible until
 *  it scrolls into view, then glitches in exactly like a window being opened. */
const GlitchSection = ({ id, title, icon: Icon, index, children, className = "", bare, announce = true }: Props) => {
  // threshold 0: tall sections (projects) can exceed the viewport several times over
  const { ref, shown } = useReveal<HTMLElement>(0);
  const [fresh, setFresh] = useState(false);

  useEffect(() => {
    if (!shown) return;
    setFresh(true);
    sfx.zap();
    if (announce) guideBus.opened(id);
    const t = window.setTimeout(() => setFresh(false), 700);
    return () => window.clearTimeout(t);
  }, [shown, id, announce]);

  return (
    <section ref={ref} id={id} data-section={id} className={`scroll-mt-16 ${className}`}>
      <div
        className={`os-window os-window-focus relative flex flex-col border-2 border-primary bg-card ${
          shown ? (fresh ? "win-open" : "") : "opacity-0"
        }`}
      >
        <div className="flex shrink-0 select-none items-center gap-2 border-b-2 border-border bg-gradient-to-r from-primary/30 to-accent px-2.5 py-1.5">
          <Icon className="h-4 w-4 shrink-0 text-primary" />
          <h2 className="flex-1 truncate font-pixel text-[10px] tracking-wider text-primary">{title}</h2>
          {index && <span className="font-terminal text-base leading-none text-muted-foreground">[ {index} ]</span>}
          <span className="inline-block h-2 w-2 rounded-full bg-primary status-dot" />
        </div>

        <div className="relative min-w-0">
          <InWindowContext.Provider value={true}>
            {bare ? children : <div className="p-1 sm:p-2">{children}</div>}
          </InWindowContext.Provider>
        </div>

        {fresh && <div aria-hidden="true" className="win-tear pointer-events-none absolute inset-0 z-20" />}
      </div>
    </section>
  );
};

export default GlitchSection;
