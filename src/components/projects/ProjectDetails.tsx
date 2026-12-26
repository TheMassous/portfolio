import Image from "next/image";
import type { ReactNode } from "react";
import { text, ui, type Locale, type Localized, type Project } from "@/content/portfolio";
import { ProjectClip } from "./ProjectClip";
import styles from "./project.module.css";

/** With `npm run dev`, empty parts show where they will go. Visitors never see them. */
const SHOW_EMPTY = process.env.NODE_ENV === "development";

interface Props {
  project: Project;
  locale: Locale;
}

export function ProjectDetails({ project, locale }: Props) {
  const { details = {}, github, demo } = project;
  const say = (value?: Localized) => value?.[locale].trim() ?? "";
  const list = (values: Localized[] = []) => values.map(say).filter(Boolean);
  const steps = list(details.steps);
  const results = (details.results ?? []).filter(({ value, label }) => value && say(label));
  const shots = details.screenshots ?? [];
  const { clip } = details;

  return (
    <>
      <h2 id="project-title" className="text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.1] font-extrabold text-balance">
        {project.title[locale]}
      </h2>
      {project.award && <p className="mt-3 text-lg font-bold text-glow">{project.award[locale]}</p>}
      {project.context && <p className="mt-3 text-paper/75">{project.context[locale]}</p>}
      {project.points.length > 1 ? (
        <ul className="mt-5 list-disc space-y-3 pl-5 text-lg leading-relaxed marker:text-glow">
          {project.points.map((point) => (
            <li key={point.en}>{point[locale]}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-lg leading-relaxed sm:text-xl">{project.points[0]?.[locale]}</p>
      )}
      {(github || demo) && (
        <p className="mt-6 flex flex-wrap gap-3">
          {demo && <LinkButton href={demo}>{ui.demo[locale]}</LinkButton>}
          {github && <LinkButton href={github}>{ui.github[locale]}</LinkButton>}
        </p>
      )}

      {clip && (
        <figure className="mt-8 max-w-[34rem]">
          <ProjectClip src={clip.src[locale]} poster={clip.poster[locale]} width={clip.width} height={clip.height} label={say(clip.alt)} />
          <figcaption aria-hidden className="mt-2 text-paper/75">
            {say(clip.alt)}
          </figcaption>
        </figure>
      )}

      <Part title={ui.problem[locale]} filled={!!say(details.problem)}>
        <p>{say(details.problem)}</p>
      </Part>
      <Part title={ui.role[locale]} filled={!!say(details.role)}>
        <p>{say(details.role)}</p>
      </Part>
      <Part title={ui.steps[locale]} filled={steps.length > 0}>
        <ol className={styles.steps}>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Part>
      <Part title={ui.challenge[locale]} filled={!!say(details.challenge)}>
        <p>{say(details.challenge)}</p>
      </Part>
      <Part title={ui.results[locale]} filled={results.length > 0}>
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {results.map(({ value, label }) => (
            <div key={label.en} className="flex flex-col-reverse">
              <dt className="text-paper/75">{say(label)}</dt>
              <dd className="text-4xl font-extrabold tabular-nums">{text(value, locale)}</dd>
            </div>
          ))}
        </dl>
      </Part>
      <Part title={ui.screenshots[locale]} filled={shots.length > 0}>
        <div className="space-y-5">
          {shots.map(({ src, width, height, alt }) => (
            <figure key={src}>
              <Image src={src} width={width} height={height} alt={say(alt)} sizes="(orientation: portrait) 92vw, 46vw" className="h-auto w-full rounded-lg" />
              <figcaption aria-hidden className="mt-2 text-paper/75">
                {say(alt)}
              </figcaption>
            </figure>
          ))}
        </div>
      </Part>
      <Part title={ui.stack[locale]} filled={project.stack.length > 0}>
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((item) => (
            <li key={item} className="rounded-md bg-paper/12 px-2.5 py-1 font-medium">
              {item}
            </li>
          ))}
        </ul>
      </Part>
    </>
  );
}

function Part({ title, filled, children }: { title: string; filled: boolean; children: ReactNode }) {
  if (!filled && !SHOW_EMPTY) return null;
  return (
    <section className="mt-9">
      <h3 className="mb-2 text-xl font-bold text-glow">{title}</h3>
      {filled ? (
        <div className="text-lg leading-relaxed">{children}</div>
      ) : (
        <p className="rounded-lg border-2 border-dashed border-paper/35 px-4 py-3 text-paper/75">
          À compléter dans src/content/portfolio.ts (visible seulement en développement)
        </p>
      )}
    </section>
  );
}

function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center rounded-lg bg-paper px-4 py-2 font-bold text-ink hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow"
    >
      {children}
    </a>
  );
}
