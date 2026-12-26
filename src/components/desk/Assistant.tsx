import * as m from "motion/react-m";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { assistant, projects, questions, text, type Locale, type ProjectId } from "@/content/portfolio";
import { ask, passages, root, type Answer } from "@/lib/ask";
import styles from "./assistant.module.css";

/** How long the search shows, in ms. It is instant: this is only the time to see it. */
const SEARCH = 850;

const button =
  "inline-flex min-h-11 cursor-pointer items-center rounded-lg px-4 py-2 font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ember";

/** Ask a question, see which passages of the site come closest, then read the answer with its sources. */
export function Assistant({ locale, onProject }: { locale: Locale; onProject: (id: ProjectId) => void }) {
  const [typed, setTyped] = useState("");
  const [asked, setAsked] = useState<{ question: string; round: number } | null>(null);
  const [searching, setSearching] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function submit(question: string) {
    const clean = question.trim();
    if (!clean) return;
    clearTimeout(timer.current);
    setTyped(clean);
    setAsked({ question: clean, round: (asked?.round ?? 0) + 1 });
    setSearching(true);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => setSearching(false), still ? 0 : SEARCH);
  }

  const answer = asked ? ask(asked.question, locale) : null;
  return (
    <>
      <p>{assistant.intro[locale]}</p>
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          submit(typed);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          type="text"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          aria-label={assistant.label[locale]}
          placeholder={questions[0][locale]}
          maxLength={160}
          enterKeyHint="search"
          autoComplete="off"
          className="min-h-11 min-w-0 grow rounded-lg border-2 border-ink bg-white px-3 text-base placeholder:text-ink/60 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ember"
        />
        <button type="submit" className={`${button} bg-ember text-paper hover:bg-ink`}>
          {assistant.ask[locale]}
        </button>
      </form>

      <ul aria-label={assistant.examples[locale]} className={`${styles.examples} mt-2 flex gap-2 sm:flex-wrap`}>
        {questions.map((question) => (
          <li key={question.en} className="shrink-0">
            <button type="button" onClick={() => submit(question[locale])} className={`${button} border-2 border-ink/25 px-3! text-sm hover:border-ink`}>
              {question[locale]}
            </button>
          </li>
        ))}
      </ul>

      <Cloud answer={answer} searching={searching} round={asked?.round ?? 0} />

      <div aria-live="polite">
        {searching && <p className="sr-only">{assistant.searching[locale]}</p>}
        {answer && !searching && <Result key={asked?.round} answer={answer} locale={locale} onProject={onProject} />}
      </div>

      <div className="mt-6 border-t-2 border-ink/15 pt-4">
        <p className="text-sm text-ink/75">{assistant.note[locale].replace("{n}", String(passages.length))}</p>
      </div>
    </>
  );
}

/** One dot per passage of the site. The closer it is to the question, the more it lights up. */
function Cloud({ answer, searching, round }: { answer: Answer | null; searching: boolean; round: number }) {
  return (
    <div aria-hidden className={styles.cloud} data-searching={searching || undefined}>
      {searching && <span key={round} className={styles.scan} />}
      {passages.map(({ id }, i) => {
        const score = answer && !searching ? answer.scores[i] : 0;
        return <span key={id} className={styles.dot} data-best={score > 0.99 || undefined} style={{ "--score": score, "--i": i } as CSSProperties} />;
      })}
    </div>
  );
}

function Result({ answer: { lead, hits, projects: ids, roots }, locale, onProject }: { answer: Answer; locale: Locale; onProject: (id: ProjectId) => void }) {
  return (
    <div className="mt-4">
      <p className="text-lg leading-snug font-bold">
        {lead.split(" ").map((word, i) => (
          <m.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, delay: Math.min(i * 0.035, 1) }}>
            {word}{" "}
          </m.span>
        ))}
      </p>
      {ids.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {ids.map((id) => (
            <li key={id}>
              <button type="button" onClick={() => onProject(id)} className={`${button} border-2 border-ink bg-glow px-3! hover:bg-white`}>
                {text(projects.find((project) => project.id === id)?.name ?? id, locale)}
              </button>
            </li>
          ))}
        </ul>
      )}
      {hits.length > 0 && (
        <>
          <h3 className="mt-5 font-bold text-ember">{assistant.sources[locale]}</h3>
          <ul className="mt-2 space-y-2">
            {hits.map(({ passage, score }, i) => (
              <m.li
                key={passage.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.25 + i * 0.08 }}
                className="rounded-lg border-2 border-ink/15 bg-white/60 px-3 py-2"
              >
                <p className="flex items-center justify-between gap-3 text-sm font-bold text-ink/75">
                  {passage.source[locale]}
                  {score < 1 && (
                    <span className={styles.bar} role="img" aria-label={`${assistant.match[locale]} ${Math.round(score * 100)}%`}>
                      <span style={{ transform: `scaleX(${score})` }} />
                    </span>
                  )}
                </p>
                <p>
                  <Marked roots={roots}>{passage.text[locale]}</Marked>
                </p>
              </m.li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** The words of the question, highlighted in a passage. */
function Marked({ roots, children }: { roots: Set<string>; children: string }) {
  return children.split(/([\p{L}\p{N}]+)/u).map((part, i) =>
    i % 2 && part.length > 1 && roots.has(root(part)) ? (
      <mark key={i} className="rounded-sm bg-glow/70 px-0.5 text-ink">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
