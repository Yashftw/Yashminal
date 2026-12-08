import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BadgeCheck,
  Briefcase,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Link2,
  Mail,
  Moon,
  Music,
  Power,
  RotateCcw,
  Skull,
  SquareTerminal,
  Sun,
  Target,
  User,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from "lucide-react";
import { GridScan } from "@/components/GridScan";
import CRTOverlay from "@/components/CRTOverlay";
import BioPanel from "@/components/BioPanel";
import SkillMatrix from "@/components/SkillMatrix";
import CapabilityMatrix from "@/components/CapabilityMatrix";
import ContactPanel from "@/components/ContactPanel";
import { useIsMobile } from "@/hooks/use-mobile";
import { DoomApp, LinksApp, MusicApp, StatusApp } from "@/os/apps";
import Guide from "@/os/Guide";
import Terminal from "@/os/Terminal";
import { sfx } from "@/os/sound";
import { useTheme } from "@/os/theme";
import type { OSApi } from "@/os/types";
import GlitchSection, { GlitchItem } from "./GlitchSection";
import ProjectShowcase from "./ProjectShowcase";
import { RESUME_PDF, RESUME_PREVIEW } from "./preload";
import { achievements, certifications, education, experience, role, skillGroups, summary, tagline } from "./resume";

interface Props {
  onRestart: () => void;
  onShutdown: () => void;
}

const NAV_H = 40;

const NAV = [
  { id: "about", label: "About" },
  { id: "certs", label: "Certs" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "objectives", label: "Objectives" },
  { id: "terminal", label: "Terminal" },
  { id: "contact", label: "Contact" },
];

/* Terminal commands were written for the desktop's apps; point them at sections. */
const SECTION_FOR: Record<string, string> = {
  links: "links",
  status: "about",
  music: "music",
  doom: "doom",
};

const goTo = (id: string) => {
  if (id === "home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const Clock = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className="hidden font-terminal text-lg tabular-nums text-primary sm:inline">
      {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
    </span>
  );
};

/** "// 03 ── SKILLS" style label that sits above each window. */
const Marker = ({ n, label }: { n: string; label: string }) => (
  <div className="ascii-rule mb-3 text-[10px]">
    <span className="font-pixel text-[9px] tracking-[0.25em] text-primary/80">
      {n} // {label}
    </span>
  </div>
);

const HeroButton = ({ label, onClick, href }: { label: string; onClick?: () => void; href?: string }) => {
  const inner = (
    <span className="block px-4 py-2.5 font-pixel text-[9px] tracking-wider text-primary">[ {label} ]</span>
  );
  const cls = "interactive lift-hover hud-box hud-glow";
  const style = {
    ["--bw" as string]: "2px",
    ["--hud-fill" as string]: "hsl(var(--accent))",
    ["--hud-line" as string]: "var(--primary)",
  };
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls} style={style}>
      {inner}
    </a>
  ) : (
    <button onClick={onClick} className={cls} style={style}>
      {inner}
    </button>
  );
};

const Portfolio = ({ onRestart, onShutdown }: Props) => {
  const mobile = useIsMobile();
  const { dark, toggle: toggleTheme } = useTheme();
  const [muted, setMuted] = useState(sfx.isMuted());
  const [active, setActive] = useState("home");
  const [doomOn, setDoomOn] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  // The entrance animation must come off once it has played: while it is
  // applied, pop-ups inside the page are positioned against the whole page
  // instead of the screen and end up out of view.
  const [entering, setEntering] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setEntering(false), 900);
    return () => window.clearTimeout(t);
  }, []);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => sfx.subscribe(() => setMuted(sfx.isMuted())), []);

  /* scroll progress along the bottom edge of the nav */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* highlight whichever section sits across the middle of the screen */
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.spy ?? "home");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-spy]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const toggleMute = useCallback(() => sfx.setMuted(!sfx.isMuted()), []);

  const openResume = useCallback(() => {
    sfx.zap();
    setResumeOpen(true);
  }, []);
  const closeResume = useCallback(() => {
    sfx.close();
    setResumeOpen(false);
  }, []);

  /* resume viewer: Escape closes it, and the page behind stops scrolling */
  useEffect(() => {
    if (!resumeOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeResume();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [resumeOpen, closeResume]);

  const openApp = useCallback(
    (appId: string) => {
      if (appId === "resume") {
        openResume();
        return;
      }
      goTo(SECTION_FOR[appId] ?? appId);
    },
    [openResume],
  );

  const os: OSApi = useMemo(
    () => ({ openApp, restart: onRestart, shutdown: onShutdown, toggleTheme, toggleMute, dark, muted }),
    [openApp, onRestart, onShutdown, toggleTheme, toggleMute, dark, muted],
  );

  const jump = (id: string) => {
    sfx.click();
    goTo(id);
  };

  const iconBtn = "interactive text-muted-foreground hover:text-primary";

  return (
    <>
      {/* fixed backdrop: same wallpaper, grid shader and scanlines as before */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-background">
        <div className="wallpaper absolute inset-0" />
        <GridScan
          mouseReactive={false}
          linesColor="#0B2A3C"
          scanColor="#0BB7FF"
          scanOpacity={0.3}
          noiseIntensity={0.012}
          chromaticAberration={0.0015}
          gridScale={0.11}
          scanDirection="pingpong"
        />
        <div className="absolute inset-0 bg-black/45" />
      </div>
      <CRTOverlay />

      {/* top bar */}
      <nav
        className="fixed inset-x-0 top-0 z-[9001] flex items-center gap-2 border-b-2 border-primary/80 bg-card/95 px-1.5 backdrop-blur"
        style={{ height: NAV_H, boxShadow: "0 4px 18px hsl(var(--primary) / 0.25)" }}
      >
        <button
          onClick={() => jump("home")}
          className="interactive flex h-8 shrink-0 items-center gap-2 border-2 border-primary/70 bg-primary/10 px-3 font-pixel text-[10px] tracking-widest text-primary hover:bg-primary/20"
          style={{ boxShadow: "0 0 10px hsl(var(--primary) / 0.5)" }}
        >
          <span className="inline-block h-3 w-3 bg-primary" style={{ boxShadow: "0 0 8px hsl(var(--primary))" }} />
          <span className="hidden sm:inline">YASHMINAL</span>
        </button>

        <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

        <div className="nav-strip flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
          {NAV.map((s) => {
            const on = active === s.id;
            return (
              <button
                key={s.id}
                onClick={() => jump(s.id)}
                aria-current={on ? "true" : undefined}
                className={`interactive flex h-8 shrink-0 items-center border-2 px-2.5 font-terminal text-base ${
                  on
                    ? "border-primary bg-primary/20 text-primary"
                    : "border-border/70 text-muted-foreground hover:border-primary/60 hover:text-primary"
                }`}
              >
                {s.label}
              </button>
            );
          })}
          <button
            onClick={openResume}
            className="interactive flex h-8 shrink-0 items-center gap-1.5 border-2 border-primary/70 bg-primary/10 px-2.5 font-terminal text-base text-primary hover:bg-primary/25"
          >
            <FileText className="h-3.5 w-3.5" />
            Resume
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 border-l-2 border-border pl-2.5 pr-1.5">
          <button onClick={toggleTheme} aria-label={dark ? "Light mode" : "Dark mode"} className={iconBtn}>
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"} className={iconBtn}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button onClick={onRestart} aria-label="Restart" className={iconBtn}>
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            onClick={onShutdown}
            aria-label="Shut down"
            className="interactive text-muted-foreground hover:text-destructive"
          >
            <Power className="h-4 w-4" />
          </button>
          <Clock />
        </div>

        <div
          ref={bar}
          aria-hidden="true"
          className="scroll-bar absolute inset-x-0 -bottom-[2px] h-[2px] origin-left bg-primary"
        />
      </nav>

      <main className={`relative z-10 ${entering ? "desktop-in" : ""}`} style={{ paddingTop: NAV_H }}>
        {/* ---------- hero ---------- */}
        <header
          id="home"
          data-spy="home"
          className="flex flex-col items-center justify-center px-4 text-center"
          style={{ minHeight: `calc(100vh - ${NAV_H}px)` }}
        >
          <p className="font-pixel text-[9px] tracking-[0.4em] text-primary/80">[ SYSTEM ONLINE ]</p>
          <div className="boot-jitter mt-6">
            <h1 className="boot-logo font-pixel text-3xl leading-tight tracking-[0.08em] sm:text-5xl lg:text-6xl">
              YASHRAJ YADAV
            </h1>
          </div>
          <p className="mt-5 font-terminal text-2xl text-foreground sm:text-3xl">
            {role}<span className="blink-cursor" />
          </p>
          <p className="mt-2 font-pixel text-[9px] tracking-[0.3em] text-muted-foreground">
            ALIAS: YASHFTW · {tagline}
          </p>
          <p className="mt-6 max-w-2xl font-terminal text-lg text-muted-foreground">{summary}</p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <HeroButton label="VIEW PROJECTS" onClick={() => jump("projects")} />
            <HeroButton label="RESUME" onClick={openResume} />
            <HeroButton label="CONTACT" onClick={() => jump("contact")} />
          </div>

          <button
            onClick={() => jump("about")}
            className="interactive boot-blink mt-14 font-pixel text-[9px] tracking-[0.3em] text-primary/80"
          >
            SCROLL TO DECRYPT <span className="font-terminal text-lg leading-none">▼</span>
          </button>
        </header>

        <div className="mx-auto max-w-5xl space-y-20 px-3 pb-24 sm:px-6">
          {/* ---------- about ---------- */}
          <div data-spy="about">
            <Marker n="01" label="PROFILE" />
            <GlitchSection id="about" title="About.exe" icon={User} index="01">
              <BioPanel />
              <div className="px-4 pb-2 sm:px-5">
                <div className="ascii-rule mb-3 text-[10px]">
                  <span>PROFESSIONAL SUMMARY</span>
                </div>
                <p className="font-terminal text-lg text-foreground">{summary}</p>
              </div>
              <StatusApp />
            </GlitchSection>
          </div>

          {/* ---------- certifications ---------- */}
          <div data-spy="certs">
            <Marker n="02" label="CERTIFICATIONS" />
            <GlitchSection id="certs" title="Certs.log" icon={BadgeCheck} index="02">
              <div className="grid gap-3 p-3 sm:grid-cols-2 sm:p-4">
                {certifications.map((c, i) => (
                  <GlitchItem key={c.name} delay={i * 70}>
                    <div
                      className="lift-hover hud-box hud-glow hover-shimmer h-full"
                      style={{
                        ["--hud-fill" as string]: "hsl(var(--background))",
                        ["--hud-line" as string]: `${c.accent} / 0.6`,
                      }}
                    >
                      <div className="relative p-3">
                        <span
                          className="absolute right-2 top-1.5 font-terminal text-lg leading-none"
                          style={{ color: `hsl(${c.accent})` }}
                        >
                          {c.icon}
                        </span>
                        <div className="font-pixel text-[8px] tracking-wider" style={{ color: `hsl(${c.accent})` }}>
                          CERTIFIED · {c.date}
                        </div>
                        <div className="mt-2 pr-5 font-terminal text-lg leading-tight text-foreground">{c.name}</div>
                        <div className="mt-1 font-terminal text-sm text-muted-foreground">
                          {c.issuer}
                          {c.note ? ` · ${c.note}` : ""}
                        </div>
                      </div>
                    </div>
                  </GlitchItem>
                ))}
              </div>
            </GlitchSection>
          </div>

          {/* ---------- skills ---------- */}
          <div data-spy="skills">
            <Marker n="03" label="TECHNICAL SKILLS" />
            <GlitchSection id="skills" title="Skills.exe" icon={Wrench} index="03">
              <SkillMatrix />
              <div className="grid gap-3 px-4 pb-4 sm:grid-cols-2 sm:px-5">
                {skillGroups.map((g, i) => (
                  <GlitchItem key={g.label} delay={i * 60}>
                    <div
                      className="hud-box h-full"
                      style={{ ["--hud-fill" as string]: "hsl(var(--background))" }}
                    >
                      <div className="p-3">
                        <div className="mb-2 font-pixel text-[8px] tracking-wider text-primary">{g.label}</div>
                        <div className="flex flex-wrap gap-1.5">
                          {g.items.map((item) => (
                            <span
                              key={item}
                              className="border border-border/60 bg-accent px-2 py-0.5 font-terminal text-sm text-foreground"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </GlitchItem>
                ))}
              </div>
            </GlitchSection>
          </div>

          {/* ---------- projects ---------- */}
          <div data-spy="projects">
            <Marker n="04" label="PROJECTS" />
            <GlitchSection id="projects" title="Projects.exe" icon={FolderGit2} index="04">
              <ProjectShowcase />
            </GlitchSection>
          </div>

          {/* ---------- experience ---------- */}
          <div data-spy="experience">
            <Marker n="05" label="PROFESSIONAL EXPERIENCE" />
            <GlitchSection id="experience" title="Experience.log" icon={Briefcase} index="05">
              <div className="p-4 sm:p-5">
                <div className="space-y-6 border-l-2 border-primary/50 pl-5">
                  {experience.map((role) => (
                    <GlitchItem key={role.title}>
                      <div className="relative">
                        <span
                          className="absolute -left-[27px] top-1.5 h-3 w-3 bg-primary"
                          style={{ boxShadow: "0 0 10px hsl(var(--primary))" }}
                        />
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                          <h3 className="font-terminal text-2xl leading-tight text-primary text-glow">{role.title}</h3>
                          <span className="font-pixel text-[8px] tracking-wider text-muted-foreground">
                            {role.period}
                          </span>
                        </div>
                        <div className="font-terminal text-base text-muted-foreground">{role.org}</div>
                        <ul className="mt-2 space-y-1 font-terminal text-base text-foreground">
                          {role.points.map((p) => (
                            <li key={p} className="flex gap-2">
                              <span className="text-primary">▸</span>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </GlitchItem>
                  ))}
                </div>
              </div>
            </GlitchSection>
          </div>

          {/* ---------- education + achievements ---------- */}
          <div data-spy="education">
            <Marker n="06" label="EDUCATION, ACHIEVEMENTS & LEADERSHIP" />
            <div className="grid gap-6 lg:grid-cols-2">
              <GlitchSection id="education" title="Education.dat" icon={GraduationCap} index="06">
                <div className="space-y-3 p-3 sm:p-4">
                  {education.map((s) => (
                    <div
                      key={s.name}
                      className="hud-box"
                      style={{ ["--hud-fill" as string]: "hsl(var(--background))" }}
                    >
                      <div className="p-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <div className="font-terminal text-xl leading-tight text-primary">{s.name}</div>
                          <span className="font-pixel text-[8px] tracking-wider text-muted-foreground">{s.period}</span>
                        </div>
                        <div className="mt-1 font-terminal text-base text-foreground">{s.detail}</div>
                        <div className="font-terminal text-sm text-muted-foreground">{s.place}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlitchSection>

              <GlitchSection id="achievements" title="Achievements.log" icon={Award} announce={false}>
                <div className="space-y-3 p-3 sm:p-4">
                  {achievements.map((a) => (
                    <div
                      key={a.text}
                      className="hud-box"
                      style={{
                        ["--hud-fill" as string]: "hsl(var(--background))",
                        ["--hud-line" as string]: "38 95% 58% / 0.6",
                      }}
                    >
                      <div className="p-3">
                        <div className="font-pixel text-[9px] tracking-wider" style={{ color: "hsl(38 95% 58%)" }}>
                          ★ {a.rank}
                        </div>
                        <div className="mt-1.5 font-terminal text-base text-foreground">{a.text}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </GlitchSection>
            </div>
          </div>

          {/* ---------- objectives ---------- */}
          <div data-spy="objectives">
            <Marker n="07" label="OBJECTIVES" />
            <GlitchSection id="objectives" title="Objectives.exe" icon={Target} index="07">
              <CapabilityMatrix />
            </GlitchSection>
          </div>

          {/* ---------- terminal, music, doom ---------- */}
          <div data-spy="terminal">
            <Marker n="08" label="SYSTEM TOOLS" />
            <div className="grid gap-6 lg:grid-cols-3">
              <GlitchSection id="terminal" title="Terminal" icon={SquareTerminal} index="08" bare className="lg:col-span-2">
                <div className="h-[380px]">
                  <Terminal os={os} autoFocus={false} />
                </div>
              </GlitchSection>
              <GlitchSection id="music" title="Ambient.mp3" icon={Music}>
                <MusicApp />
              </GlitchSection>
            </div>

            <GlitchSection id="doom" title="DOOM.exe" icon={Skull} bare className="mt-6">
              {doomOn ? (
                <div className="h-[70vh] min-h-[360px]">
                  <DoomApp os={os} />
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 bg-black/70 px-4 py-12 text-center">
                  <Skull
                    className="h-12 w-12 text-primary"
                    style={{ filter: "drop-shadow(0 0 10px hsl(var(--primary)))" }}
                  />
                  <p className="max-w-md font-terminal text-lg text-muted-foreground">
                    The original 1993 DOOM source, compiled to WebAssembly and running in your browser.
                  </p>
                  <HeroButton
                    label="LAUNCH DOOM"
                    onClick={() => {
                      sfx.click();
                      setDoomOn(true);
                    }}
                  />
                </div>
              )}
            </GlitchSection>
          </div>

          {/* ---------- contact + links ---------- */}
          <div data-spy="contact">
            <Marker n="09" label="CONTACT" />
            <div className="grid gap-6 lg:grid-cols-2">
              <GlitchSection id="contact" title="Contact.exe" icon={Mail} index="09">
                <ContactPanel />
              </GlitchSection>
              <GlitchSection id="links" title="Links.exe" icon={Link2}>
                <LinksApp onResume={openResume} />
              </GlitchSection>
            </div>
          </div>

          <footer className="space-y-3 pt-4 text-center">
            <div className="ascii-rule text-[10px]">
              <span>END OF FILE</span>
            </div>
            <p className="font-terminal text-lg text-muted-foreground">
              YASHMINAL OS · (C) 2026 YASHRAJ YADAV · IT IS NOW SAFE TO CLOSE THIS TAB.
            </p>
            <button
              onClick={() => jump("home")}
              className="interactive font-pixel text-[9px] tracking-[0.3em] text-primary hover:text-foreground"
            >
              <span className="font-terminal text-lg leading-none">▲</span> BACK TO TOP
            </button>
          </footer>
        </div>
      </main>

      {/* ---------- resume viewer: only opens from a button ---------- */}
      {resumeOpen && (
        <div
          className="fixed inset-0 z-[9500] flex items-start justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          style={{ paddingTop: NAV_H + 12 }}
          onClick={closeResume}
          role="dialog"
          aria-modal="true"
          aria-label="Resume"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="os-window os-window-focus win-open relative flex w-full max-w-3xl flex-col border-2 border-primary bg-card"
          >
            <div className="flex shrink-0 select-none items-center gap-2 border-b-2 border-border bg-gradient-to-r from-primary/30 to-accent px-2.5 py-1.5">
              <FileText className="h-4 w-4 shrink-0 text-primary" />
              <h2 className="flex-1 truncate font-pixel text-[10px] tracking-wider text-primary">Resume.pdf</h2>
              <button
                onClick={closeResume}
                aria-label="Close resume"
                className="interactive flex h-6 w-6 items-center justify-center border border-border text-muted-foreground hover:bg-destructive/80 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-b-2 border-border bg-background/60 px-3 py-2.5">
              <a
                href={RESUME_PDF}
                download="Yashraj-Yadav-Resume.pdf"
                className="interactive flex items-center gap-2 border-2 border-primary bg-primary/15 px-3 py-1.5 font-pixel text-[9px] tracking-wider text-primary hover:bg-primary/30"
              >
                <Download className="h-3.5 w-3.5" />
                DOWNLOAD PDF
              </a>
              <a
                href={RESUME_PDF}
                target="_blank"
                rel="noopener noreferrer"
                className="interactive flex items-center gap-2 border-2 border-border/70 px-3 py-1.5 font-pixel text-[9px] tracking-wider text-muted-foreground hover:border-primary hover:text-primary"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                OPEN IN NEW TAB
              </a>
            </div>

            <div className="bg-black/50 p-2 sm:p-4">
              <img
                src={RESUME_PREVIEW}
                alt="Resume of Yashraj Yadav"
                width={1191}
                height={1684}
                decoding="async"
                className="mx-auto block h-auto w-full border border-border/60 bg-white"
              />
            </div>

            <div aria-hidden="true" className="win-tear pointer-events-none absolute inset-0 z-20" />
          </div>
        </div>
      )}

      <Guide mobile={mobile} anchored />
    </>
  );
};

export default Portfolio;
