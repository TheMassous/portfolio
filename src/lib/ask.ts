import {
  assistant,
  certifications,
  education,
  experiences,
  languages,
  locales,
  profile,
  projects,
  skills,
  text,
  ui,
  type Locale,
  type Localized,
  type Project,
  type ProjectId,
} from "@/content/portfolio";

/**
 * Answers questions about Adem from the text of the site, in the browser.
 * Everything is cut into passages. A question it recognizes (a technology, the
 * internships...) picks its passages directly, the others go through a TF-IDF
 * search. It only ever quotes: when nothing matches, it says so.
 */
export interface Passage {
  id: string;
  /** Where it comes from. */
  source: Localized;
  text: Localized;
  project?: ProjectId;
}

export interface Answer {
  lead: string;
  /** The passages it relies on, best first, with how well they match, from 0 to 1. */
  hits: { passage: Passage; score: number }[];
  projects: ProjectId[];
  /** Roots of the words to highlight. */
  roots: Set<string>;
  /** One per passage of the site, from 0 to 1. */
  scores: number[];
}

const both = (value: string | Localized): Localized => (typeof value === "string" ? { fr: value, en: value } : value);
const join = (a: Localized, b: string | Localized, by = ", "): Localized => ({ fr: a.fr + by + both(b).fr, en: a.en + by + both(b).en });

function passagesOf(project: Project): Passage[] {
  const source = both(project.name);
  const { problem, role, challenge, steps = [], results = [] } = project.details ?? {};
  const parts: [string, Localized][] = [
    ["summary", join(project.title, project.summary, ". ")],
    ...project.points.map((point, i): [string, Localized] => [`point${i}`, point]),
    ["stack", { fr: `Technologies : ${project.stack.join(", ")}`, en: `Technologies: ${project.stack.join(", ")}` }],
    ...steps.map((step, i): [string, Localized] => [`step${i}`, step]),
    ...results.map(({ value, label }, i): [string, Localized] => [`result${i}`, join(both(value), label, " ")]),
  ];
  if (problem) parts.push(["problem", problem]);
  if (role) parts.push(["role", role]);
  if (challenge) parts.push(["challenge", challenge]);
  // The internships have a passage of their own.
  if (project.context && !experiences.some((job) => job.project === project.id)) parts.push(["context", project.context]);
  if (project.award) parts.push(["award", project.award]);
  return parts.filter(([, t]) => t.fr).map(([part, t]) => ({ id: `${project.id}.${part}`, source, text: t, project: project.id }));
}

export const passages: Passage[] = [
  { id: "pitch", source: { fr: "Profil", en: "Profile" }, text: profile.pitch },
  { id: "availability", source: { fr: "Disponibilité", en: "Availability" }, text: profile.availability },
  { id: "email", source: ui.contact, text: both(profile.email) },
  { id: "location", source: ui.contact, text: both(profile.location) },
  ...experiences.map(({ project, company, role, place, period }) => ({
    id: `job.${project}`,
    source: { fr: "Stage", en: "Internship" },
    text: join(join(join(both(company), role), place), period),
    project,
  })),
  ...projects.flatMap(passagesOf),
  ...education.map(({ title, school, period, notes }, i) => ({
    id: `school.${i}`,
    source: ui.education,
    text: notes.reduce((all, note) => join(all, note, ". "), join(join(title, school), period)),
  })),
  ...certifications.map(({ name, issuer }, i) => ({ id: `certificate.${i}`, source: ui.certifications, text: both(`${name}, ${issuer}`) })),
  { id: "languages", source: ui.languages, text: languages.map(({ name, level }) => join(name, level, " : ")).reduce((a, b) => join(a, b)) },
  ...skills.map(({ name, items }, i) => ({ id: `skills.${i}`, source: ui.skills, text: join(name, items.join(", "), " : ") })),
];

/* Words */

const plain = (value: string) => value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[’']/g, " ");

/** Close forms of a word share their root: "disponible", "disponibilité". Good enough for a text this small. */
export const root = (word: string) => plain(word).replace(/[sx]$/, "").slice(0, 7);

const EMPTY = new Set(
  plain(
    `le la les un une des du de au aux et ou mais donc que qui quoi quel quelle quels quelles est es etes sont suis ai as avez avons ont a etait
     dans sur avec sans pour par en ce cet cette ces se son sa ses mon ma mes ton ta tes votre vos notre nos leur il elle on nous vous tu je j l d c s n m t qu y
     ne pas plus tres comment pourquoi quand combien fait faire faits peut peux peut-on marche fonctionne parle parlez moi toi lui utilise utilisent utilises utilisez avoir etre deja aussi
     the an of to in on at for with without and or but is are was were be been do does did done have has had you your he his him she her they their them it its this that these those what which who whom
     how why when where can could will would should me my i we us our about from by as not any some more most tell know use used uses using work works give show
     adem massous projet projets project projects site`,
  ).split(/\s+/).map(root),
);

const rootsOf = (value: string) =>
  (plain(value).match(/[a-z0-9]+/g) ?? []).filter((word) => word.length > 1).map(root).filter((r) => !EMPTY.has(r));

const index = passages.map((passage) => {
  const counts = new Map<string, number>();
  // Both languages, so that a question in English works on the French site.
  for (const locale of locales) for (const r of rootsOf(`${passage.source[locale]} ${passage.text[locale]}`)) counts.set(r, (counts.get(r) ?? 0) + 1);
  return counts;
});
const spread = new Map<string, number>();
for (const counts of index) for (const r of counts.keys()) spread.set(r, (spread.get(r) ?? 0) + 1);
const rarity = (r: string) => Math.log(1 + passages.length / ((spread.get(r) ?? 0) + 0.5));
const lengths = index.map((counts) => Math.hypot(...[...counts].map(([r, n]) => (1 + Math.log(n)) * rarity(r))));

/** How close each passage is to these words, and how much of the question the best one covers. */
function search(roots: string[]) {
  const total = roots.reduce((sum, r) => sum + rarity(r), 0) || 1;
  const covered = index.map((counts) => roots.reduce((sum, r) => sum + (counts.has(r) ? rarity(r) : 0), 0) / total);
  const scores = index.map((counts, i) => {
    const product = roots.reduce((sum, r) => sum + (counts.has(r) ? (1 + Math.log(counts.get(r) ?? 1)) * rarity(r) ** 2 : 0), 0);
    return (product / lengths[i]) * (0.4 + covered[i]);
  });
  const best = Math.max(...scores, 1e-9);
  return { scores: scores.map((s) => s / best), covered };
}

/* Technologies */

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The whole term, in the singular or plural. "C" alone means nothing: people have to say it is a language. */
const mentions = (term: string) => {
  const word = plain(term).replace(/s$/, "");
  return word === "c" ? /\b(langage|language|du|en|in) c\b(?! est)/ : new RegExp(`(^|[^a-z0-9])${escape(word)}s?($|[^a-z0-9])`);
};

const allText = new Map(
  projects.map((project) => [project.id, plain(passagesOf(project).flatMap(({ text: t }) => [t.fr, t.en]).concat(project.context?.fr ?? "", project.context?.en ?? "").join(" | "))]),
);

/** The projects whose text mentions a technology. */
export const projectsUsing = (tech: string): ProjectId[] => projects.filter(({ id }) => mentions(tech).test(allText.get(id) ?? "")).map(({ id }) => id);

/** What people type, and the name used on the site. */
const ALIASES: [string, string][] = [
  ["javascript", "JS"],
  ["react", "React.js"],
  ["spark", "Apache Spark"],
  ["postgres", "PostgreSQL"],
  ["openai", "OpenAI API"],
  ["jira", "Jira API"],
  ["sklearn", "Scikit-learn"],
  ["qwen", "Qwen2.5"],
  ["machine learning", "machine learning"],
  ["deep learning", "Deep Learning"],
];
const TECHS: [string, string][] = [
  ...ALIASES,
  ...[...skills.flatMap(({ items }) => items), ...projects.flatMap(({ stack }) => stack.flatMap((item) => item.replace(/ 21$/, "").split(/ \(|\)/)))]
    .filter(Boolean)
    .map((name): [string, string] => [name, name]),
];

function techsIn(question: string): string[] {
  const found = TECHS.filter(([typed]) => mentions(typed).test(question)).map(([, name]) => name);
  const unique = found.filter((name, i) => found.findIndex((other) => plain(other) === plain(name)) === i);
  // "Vision Transformer" also contains "Transformers".
  return unique.filter((name) => !unique.some((other) => other !== name && mentions(name).test(plain(other)))).slice(0, 2);
}

const skillGroup = (tech: string) => skills.flatMap(({ items }, i) => (items.some((item) => plain(item) === plain(tech)) ? exactly(`skills.${i}`) : []));

/* Questions it recognizes, the most specific first */

const AI = /\b(ia|ai|ml|intelligence artificielle|artificial intelligence)\b/;
const starting = (prefix: string) => passages.filter(({ id }) => id.startsWith(prefix));
const exactly = (...ids: string[]) => ids.flatMap((id) => passages.filter((p) => p.id === id));

interface Known {
  lead: string;
  from: Passage[];
  projects?: ProjectId[];
  words?: string[];
}

export function ask(question: string, locale: Locale): Answer {
  const q = plain(question);
  const list = (items: string[]) => new Intl.ListFormat(locale, { type: "conjunction" }).format(items);
  const nameOf = (id: ProjectId) => text(projects.find((p) => p.id === id)?.name ?? id, locale);
  const say = (key: "nothing" | "phone" | "contact" | "location" | "tech" | "skill", values: Record<string, string> = {}) =>
    Object.entries({ email: profile.email, place: profile.location, ...values }).reduce((line, [name, value]) => line.replace(`{${name}}`, value), assistant[key][locale] as string);

  /** The passage of a project that says the most about a technology. */
  const proof = (id: ProjectId, tech: RegExp) => {
    const own = starting(`${id}.`).filter(({ text: t }) => tech.test(plain(`${t.fr} | ${t.en}`)));
    return own.find((p) => p.id.includes("point")) ?? own.find((p) => p.id.includes("step")) ?? own[0] ?? exactly(`job.${id}`)[0];
  };

  const known = (): Known | undefined => {
    if (/telephon|\bphone\b|numero|phone number|whatsapp/.test(q) && !/\bapp|mobile/.test(q)) return { lead: say("phone"), from: exactly("email") };
    if (/certif/.test(q)) return { lead: assistant.certifications[locale], from: starting("certificate") };
    if (/hackathon|\bprix\b|\baward|concours|competition|\bgagne|\bwon\b|\bwin\b/.test(q)) {
      const won = projects.filter(({ award }) => award).map(({ id }) => id);
      return { lead: assistant.awards[locale], from: won.flatMap((id) => exactly(`${id}.award`)), projects: won };
    }
    const techs = techsIn(q);
    if (techs.length) {
      const uses = techs.map((tech) => ({ tech, ids: projectsUsing(tech) }));
      const lead = uses.map(({ tech, ids }) => (ids.length ? say("tech", { tech, projects: list(ids.map(nameOf)) }) : say("skill", { tech }))).join(" ");
      const from = uses.flatMap(({ tech, ids }) => (ids.length ? ids.map((id) => proof(id, mentions(tech))) : skillGroup(tech)));
      return { lead, from: [...new Set(from)], projects: [...new Set(uses.flatMap(({ ids }) => ids))], words: techs };
    }
    if (/precision|accuracy|resultat|\bresults?\b|performan/.test(q)) {
      const measured = projects.filter(({ details }) => details?.results?.length).map(({ id }) => id);
      return { lead: assistant.found[locale], from: measured.flatMap((id) => starting(`${id}.result`)), projects: measured };
    }
    const job = experiences.find(({ project }) => (project === "vermeg" ? /vermeg|smartpack/ : /9antra|\bbridge\b/).test(q));
    if (job && !/comment|\bhow\b/.test(q)) return { lead: projects.find(({ id }) => id === job.project)?.summary[locale] ?? "", from: exactly(`job.${job.project}`, `${job.project}.point0`, `${job.project}.point1`), projects: [job.project] };
    const code = /programm|\blangages?\b|coding/.test(q);
    if (code) return { lead: assistant.skills[locale], from: starting("skills.").filter(({ text: t }) => t.en.startsWith("Languages")) };
    if (/\blangues?\b|\blanguages?\b|francais|french|anglais|\benglish\b|arabe|arabic|ielts|\btcf\b/.test(q) && !/site|projet|project|enfant|child|kid|learn|appren/.test(q)) return { lead: assistant.languages[locale], from: exactly("languages") };
    if (/competenc|skill|\boutils?\b|\btools?\b|technolog|\bstack\b|maitris/.test(q)) {
      const groups = starting("skills.");
      return { lead: assistant.skills[locale], from: AI.test(q) ? groups.filter(({ text: t }) => AI.test(plain(t.en))) : groups };
    }
    if (/etudi|\betudes?\b|study|studi|school|ecole|diplom|degree|formation|licence|bachelor|\bbac\b|baccal|universit|eilco|issat|cursus|education/.test(q) && !/pour les etudiant|for student/.test(q)) return { lead: assistant.education[locale], from: starting("school") };
    if (/dispon|\bdispo\b|availab|alternance|apprentic|rythme|\bstart\b|commencer/.test(q)) return { lead: `${profile.availability[locale]}.`, from: exactly("availability", "pitch") };
    if (/experience|\bstages?\b|intern(ship)?s?\b|entreprise|compan|travaille|\bworked\b|\bjobs?\b/.test(q)) return { lead: assistant.experience[locale], from: starting("job."), projects: experiences.map(({ project }) => project) };
    if (/contact|\be?-?mails?\b|joindre|reach|linkedin|recrut|embauch|\bhire\b/.test(q)) return { lead: say("contact"), from: exactly("email") };
    if (/\bou (es|est|etes|habit|vis|viv)|habit|\blive\b|\bbased\b|where are|where is (he|adem)|\bville\b|\bcity\b/.test(q)) return { lead: say("location"), from: exactly("location") };
    if (AI.test(q)) {
      const ids = projects.filter(({ id }) => AI.test(allText.get(id) ?? "")).map(({ id }) => id);
      return { lead: say("tech", { tech: assistant.ai[locale], projects: list(ids.map(nameOf)) }), from: ids.map((id) => proof(id, AI)), projects: ids };
    }
    if (/\bqui (es|est|etes)|who (are|is)|present|yourself|\bprofil|parcours/.test(q)) return { lead: profile.pitch[locale], from: exactly("pitch", "availability") };
  };

  const answer = known();
  const roots = rootsOf([question, ...(answer?.words ?? [])].join(" "));
  const { scores, covered } = search(roots);
  if (answer) {
    const picked = new Set(answer.from);
    return {
      lead: answer.lead,
      hits: answer.from.map((passage) => ({ passage, score: 1 })),
      projects: answer.projects ?? [],
      roots: new Set(roots),
      scores: passages.map((p, i) => (picked.has(p) ? 1 : scores[i] * 0.5)),
    };
  }

  // Not a word of it, or too little of it: better to say so.
  const hits = passages
    .map((passage, i) => ({ passage, score: scores[i], covered: covered[i] }))
    .filter((hit) => hit.covered >= 0.34 && hit.score >= 0.35)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ passage, score }) => ({ passage, score }));
  if (!hits.length) return { lead: say("nothing"), hits: [], projects: [], roots: new Set(), scores: passages.map(() => 0) };

  // "How does ChestXpert work?": a project by its name, so its steps in order.
  const named = projects.find(({ name }) => locales.some((l) => rootsOf(text(name, l)).every((r) => roots.includes(r)) && rootsOf(text(name, l)).length > 0));
  const steps = named && /comment|\bhow\b/.test(q) ? starting(`${named.id}.step`) : [];
  return {
    lead: named ? named.summary[locale] : assistant.found[locale],
    hits: steps.length ? steps.map((passage) => ({ passage, score: 1 })) : hits,
    projects: [...new Set(steps.length && named ? [named.id] : hits.flatMap(({ passage }) => passage.project ?? []))],
    roots: new Set(roots),
    scores: steps.length ? passages.map((p, i) => (steps.includes(p) ? 1 : scores[i] * 0.5)) : scores,
  };
}
