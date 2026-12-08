import { useState } from "react";
import { projects, statusColor, type Project } from "@/components/ProjectArchive";
import { GlitchItem } from "./GlitchSection";

/** Screenshot of the project, or an animated schematic when there isn't one yet. */
const Visual = ({ project }: { project: Project }) => {
  const [failed, setFailed] = useState(false);
  const hasShot = !!project.image && !failed;

  return (
    <div
      className="proj-visual relative aspect-video w-full overflow-hidden bg-background"
      style={{ ["--proj" as string]: project.accent }}
    >
      {hasShot ? (
        <img
          src={project.image}
          alt={`${project.name} main screen`}
          decoding="async"
          onError={() => setFailed(true)}
          className="proj-shot absolute inset-0 h-full w-full object-cover object-top"
        />
      ) : (
        <div className="proj-schematic absolute inset-0 flex flex-col items-center justify-center gap-3">
          <span
            className="icon-float font-terminal text-7xl leading-none"
            style={{ color: `hsl(${project.accent})`, textShadow: `0 0 22px hsl(${project.accent} / 0.8)` }}
          >
            {project.icon}
          </span>
          <span className="font-pixel text-[9px] tracking-[0.3em]" style={{ color: `hsl(${project.accent})` }}>
            {project.sysLabel}
          </span>
          <span className="flex h-6 items-end gap-1" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <span
                key={i}
                className="proj-eq w-1"
                style={{ background: `hsl(${project.accent})`, animationDelay: `${i * 0.11}s` }}
              />
            ))}
          </span>
        </div>
      )}

      {/* accent wash, scanlines and a sweeping scan beam over either visual */}
      <span
        className="pointer-events-none absolute inset-0"
        style={{ background: `linear-gradient(180deg, transparent 55%, hsl(${project.accent} / 0.22))` }}
      />
      <span className="proj-lines pointer-events-none absolute inset-0" />
      <span className="proj-beam pointer-events-none absolute inset-x-0 top-0" />

      <span
        className="absolute bottom-2 left-2 border bg-background/85 px-1.5 py-0.5 font-pixel text-[8px] tracking-wider"
        style={{ color: `hsl(${project.accent})`, borderColor: `hsl(${project.accent} / 0.6)` }}
      >
        {project.id}
      </span>
      {hasShot && project.mock && (
        <span className="absolute bottom-2 right-2 border border-border/60 bg-background/85 px-1.5 py-0.5 font-pixel text-[7px] tracking-wider text-muted-foreground">
          CONCEPT PREVIEW
        </span>
      )}
    </div>
  );
};

const LinkButton = ({ href, label, accent }: { href: string; label: string; accent: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="interactive lift-hover hud-box hud-glow"
    style={{ ["--hud-line" as string]: `${accent} / 0.6` }}
  >
    <span className="block px-3 py-1.5 font-terminal text-sm text-foreground transition-colors hover:text-primary">
      [ {label} ]
    </span>
  </a>
);

const ProjectCard = ({ project, flip }: { project: Project; flip: boolean }) => (
  <GlitchItem>
    <article
      className="proj-card hud-frame hud-glow"
      style={{ ["--hud-line" as string]: `${project.accent} / 0.75` }}
    >
      <div className="hud-frame-body grid bg-card dark:glass-panel md:grid-cols-2">
        <div className={`proj-bay flex items-center ${flip ? "md:order-2" : ""}`} style={{ ["--proj" as string]: project.accent }}>
          <Visual project={project} />
        </div>

        <div className="min-w-0 space-y-3 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-pixel text-[8px] tracking-widest" style={{ color: `hsl(${project.accent})` }}>
                {project.sysLabel}
              </div>
              <h3
                className="glitch-hover mt-1.5 inline-block font-terminal text-2xl leading-none sm:text-3xl"
                style={{ color: `hsl(${project.accent})` }}
              >
                {project.name}
              </h3>
            </div>
            <span
              className="shrink-0 font-terminal text-3xl leading-none"
              style={{ color: `hsl(${project.accent})` }}
              aria-hidden="true"
            >
              {project.icon}
            </span>
          </div>

          <div className="font-terminal text-sm">
            STATUS: <span className={statusColor[project.status] || "text-foreground"}>{project.status}</span>
          </div>

          <p className="font-terminal text-base text-foreground">{project.description}</p>

          <div>
            <div className="mb-1 font-pixel text-[8px] tracking-wider text-muted-foreground">ARCHITECTURE</div>
            <p className="font-terminal text-sm text-muted-foreground">{project.details}</p>
          </div>

          {project.highlights && (
            <div>
              <div className="mb-1 font-pixel text-[8px] tracking-wider text-muted-foreground">KEY RESULTS</div>
              <ul className="space-y-1 font-terminal text-sm text-foreground">
                {project.highlights.map((h) => (
                  <li key={h} className="flex gap-2">
                    <span style={{ color: `hsl(${project.accent})` }}>▸</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <div className="mb-1.5 font-pixel text-[8px] tracking-wider text-muted-foreground">TECH STACK</div>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="hud-box inline-block"
                  style={{
                    ["--cut" as string]: "5px",
                    ["--hud-fill" as string]: "hsl(var(--accent))",
                    ["--hud-line" as string]: `${project.accent} / 0.55`,
                  }}
                >
                  <span className="block px-2 py-0.5 font-terminal text-xs text-foreground">{tech}</span>
                </span>
              ))}
            </div>
          </div>

          {(project.githubUrl || project.websiteUrl) && (
            <div className="flex flex-wrap gap-3 border-t border-border pt-3">
              {project.githubUrl && <LinkButton href={project.githubUrl} label="GITHUB" accent={project.accent} />}
              {project.websiteUrl && <LinkButton href={project.websiteUrl} label="LIVE SITE" accent={project.accent} />}
            </div>
          )}
        </div>
      </div>
    </article>
  </GlitchItem>
);

/** Every project laid out in full, one after another, each glitching in as it scrolls up. */
const ProjectShowcase = () => (
  <div className="space-y-5 p-3 sm:p-4">
    <div className="ascii-rule text-[10px]">
      <span>{String(projects.length).padStart(2, "0")} RECORDS DECRYPTED</span>
    </div>
    {projects.map((project, i) => (
      <ProjectCard key={project.id} project={project} flip={i % 2 === 1} />
    ))}
  </div>
);

export default ProjectShowcase;
