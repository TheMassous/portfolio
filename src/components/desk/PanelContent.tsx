import type { ReactNode } from "react";
import {
  assistant,
  certifications,
  education,
  languages,
  profile,
  projects,
  skills,
  text,
  ui,
  type Locale,
  type Project,
  type ProjectId,
} from "@/content/portfolio";
import { Assistant } from "./Assistant";
import type { View } from "./scene";

export function viewTitle(view: View, locale: Locale): string {
  switch (view.kind) {
    case "about":
      return ui.frameName[locale];
    case "contact":
      return ui.contact[locale];
    case "all":
      return ui.allTitle[locale];
    case "assistant":
      return assistant.name[locale];
  }
}

interface Props {
  view: View;
  locale: Locale;
  /** Opens the page of a project. */
  onProject: (id: ProjectId) => void;
}

export function PanelContent({ view, locale, onProject }: Props) {
  switch (view.kind) {
    case "about":
      return <About locale={locale} />;
    case "contact":
      return <Contact locale={locale} />;
    case "all":
      return <AllProjects locale={locale} onProject={onProject} />;
    case "assistant":
      return <Assistant locale={locale} onProject={onProject} />;
  }
}

function LinkButton({ href, download, children }: { href: string; download?: boolean; children: ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      download={download}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="inline-flex min-h-11 items-center rounded-lg bg-night px-4 py-2 font-semibold text-paper hover:bg-night-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ember"
    >
      {children}
    </a>
  );
}

function ProjectLinks({ project, locale }: { project: Project; locale: Locale }) {
  if (!project.github && !project.demo) return null;
  return (
    <p className="mt-4 flex flex-wrap gap-3">
      {project.github && <LinkButton href={project.github}>{ui.github[locale]}</LinkButton>}
      {project.demo && <LinkButton href={project.demo}>{ui.demo[locale]}</LinkButton>}
    </p>
  );
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item} className="rounded-md bg-ink/8 px-2 py-0.5 text-sm font-medium">
          {item}
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-7 first:mt-0">
      <h3 className="mb-2 text-lg font-bold text-ember">{title}</h3>
      {children}
    </section>
  );
}

function AllProjects({ locale, onProject }: Omit<Props, "view">) {
  return (
    <>
      <ul className="divide-y-2 divide-ink/10">
        {projects.map((project) => {
          const note = project.award ?? project.context;
          return (
            <li key={project.id} className="py-4 first:pt-0">
              <h3 className="text-lg font-bold">{text(project.name, locale)}</h3>
              {note && <p className="text-sm font-medium text-ember">{note[locale]}</p>}
              <p className="mt-1">{project.summary[locale]}</p>
              {project.stack.length > 0 && <p className="mt-1 text-sm text-ink/75">{project.stack.join(", ")}</p>}
              <button
                type="button"
                onClick={() => onProject(project.id)}
                className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-lg bg-night px-4 py-2 font-semibold text-paper hover:bg-night-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                {ui.details[locale]}
                <span className="sr-only">, {text(project.name, locale)}</span>
              </button>
              <ProjectLinks project={project} locale={locale} />
            </li>
          );
        })}
      </ul>
      <p className="mt-2">
        <LinkButton href={profile.cv} download>
          {ui.downloadCv[locale]}
        </LinkButton>
      </p>
    </>
  );
}

function About({ locale }: { locale: Locale }) {
  return (
    <>
      <Section title={ui.education[locale]}>
        <ul className="space-y-4">
          {education.map((item) => (
            <li key={item.title.en}>
              <h4 className="font-bold">{item.title[locale]}</h4>
              <p>{item.school}</p>
              <p className="text-sm text-ink/75">{item.period[locale]}</p>
              {item.notes.map((note) => (
                <p key={note.en} className="mt-1 text-sm">
                  {note[locale]}
                </p>
              ))}
            </li>
          ))}
        </ul>
      </Section>
      <Section title={ui.certifications[locale]}>
        <ul>
          {certifications.map(({ name, issuer, url }) => (
            <li key={name}>
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 flex-col justify-center py-1 focus-visible:outline-3 focus-visible:outline-ember"
                >
                  <span className="font-semibold underline underline-offset-3">{name}</span>
                  <span className="text-sm text-ink/75">{issuer}</span>
                </a>
              ) : (
                <p>
                  {name}, {issuer}
                </p>
              )}
            </li>
          ))}
        </ul>
      </Section>
      <Section title={ui.languages[locale]}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1">
          {languages.map(({ name, level }) => (
            <div key={name.en} className="contents">
              <dt className="font-semibold">{name[locale]}</dt>
              <dd>{level[locale]}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title={ui.skills[locale]}>
        <div className="space-y-3">
          {skills.map(({ name, items }) => (
            <div key={name.en}>
              <h4 className="mb-1 font-semibold">{name[locale]}</h4>
              <Tags items={items} />
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}

function Contact({ locale }: { locale: Locale }) {
  const rows = [
    { label: ui.email[locale], value: profile.email, href: `mailto:${profile.email}` },
    { label: "LinkedIn", value: "linkedin.com/in/ademmassous", href: profile.linkedin },
    { label: "GitHub", value: "github.com/TheMassous", href: profile.github },
  ];
  return (
    <>
      <p>{profile.pitch[locale]}</p>
      <p className="mt-2 font-semibold">{profile.availability[locale]}</p>
      <p className="text-ink/75">{profile.location}</p>
      <ul className="my-4 divide-y-2 divide-ink/10 border-y-2 border-ink/10">
        {rows.map(({ label, value, href }) => (
          <li key={label}>
            <a
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="flex min-h-12 flex-wrap items-center gap-x-4 py-2 focus-visible:outline-3 focus-visible:outline-ember"
            >
              <span className="w-20 font-semibold">{label}</span>
              <span className="break-all underline underline-offset-3">{value}</span>
            </a>
          </li>
        ))}
      </ul>
      <LinkButton href={profile.cv} download>
        {ui.downloadCv[locale]}
      </LinkButton>
    </>
  );
}
