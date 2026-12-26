/**
 * All the text of the site, in French and English.
 * Source: the CV, and the GitHub repositories of the projects that have one. To add a project link, fill in `github` or `demo`:
 * the button appears on its own once the link is not empty.
 */

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export type Localized = Record<Locale, string>;

export type ProjectId =
  | "vermeg"
  | "gymz"
  | "chestxpert"
  | "twitter"
  | "teachini"
  | "english";

export interface Project {
  id: ProjectId;
  /** Short name, shown above the object and in the list. */
  name: string | Localized;
  title: Localized;
  /** Where and when: company and dates, or competition. */
  context?: Localized;
  award?: Localized;
  stack: string[];
  /** One line for the "View all projects" list. */
  summary: Localized;
  points: Localized[];
  github?: string;
  demo?: string;
  /** For the project's own page. Anything left empty stays hidden. */
  details?: ProjectExtras;
}

export interface ProjectExtras {
  /** Which problem it solves, and for whom. */
  problem?: Localized;
  /** What Adem did, and the size of the team. */
  role?: Localized;
  /** How it works, one short sentence per step, in order. */
  steps?: Localized[];
  /** The hardest part, and how it was solved. */
  challenge?: Localized;
  /** Real figures only, e.g. { value: "…", label: { fr: "…", en: "…" } }. */
  results?: { value: string | Localized; label: Localized }[];
  /** A short silent clip, one file per language, with a still picture shown before it plays. `alt` is also the caption. */
  clip?: { src: Localized; poster: Localized; width: number; height: number; alt: Localized };
  /** Files in public/projects/<project>/, with their size in px. `alt` is also the caption. */
  screenshots?: { src: string; width: number; height: number; alt: Localized }[];
}

/** The address of the site, for link previews and search engines. */
export const siteUrl = "https://adem-massous.dev";

export const profile = {
  name: "Adem Massous",
  role: {
    fr: "Élève ingénieur en IA, data et informatique (EILCO)",
    en: "Engineering student in AI, data and CS (EILCO)",
  },
  pitch: {
    fr: "Élève ingénieur en informatique à l’EILCO, titulaire d’une licence en génie logiciel, je recherche une alternance de deux ans en data et intelligence artificielle.",
    en: "I’m a computer science engineering student at EILCO with a bachelor’s degree in software engineering, looking for a two-year apprenticeship in data and artificial intelligence.",
  },
  availability: {
    fr: "Disponible en septembre 2027, au rythme de 2 semaines / 2 semaines",
    en: "Available in September 2027, alternating between work and school every two weeks",
  },
  location: "Calais, France",
  email: "ademmassous789@gmail.com",
  linkedin: "https://www.linkedin.com/in/ademmassous/",
  github: "https://github.com/TheMassous",
  /** Public copy of the CV, without the phone number. */
  cv: "/CV-MassousAdem-alternance.pdf",
} satisfies Record<string, string | Localized>;

export const projects: Project[] = [
  {
    id: "vermeg",
    name: { fr: "Stage Vermeg", en: "Vermeg internship" },
    title: {
      fr: "Stagiaire développeur full stack et intelligence artificielle",
      en: "Full-Stack and AI Developer Intern",
    },
    context: {
      fr: "Vermeg, Tunis, Tunisie · février 2026 – mai 2026",
      en: "Vermeg, Tunis, Tunisia · February 2026 – May 2026",
    },
    stack: ["Java 21", "Spring Boot", "React.js", "FastAPI", "PostgreSQL", "LLM (Qwen2.5)", "RAG", "Hugging Face Transformers", "scikit-learn", "Jira API", "Docker"],
    summary: {
      fr: "SmartPack : une plateforme qui prépare les livraisons, les simule et propose des corrections par IA.",
      en: "SmartPack: a platform that builds deliveries, simulates them and suggests AI fixes.",
    },
    points: [
      {
        fr: "Développement de SmartPack, une plateforme de gestion des releases reliée à Jira, avec un backend Spring Boot, une interface React et quatre services Python",
        en: "Built SmartPack, a release management platform connected to Jira, with a Spring Boot backend, a React interface and four Python services",
      },
      {
        fr: "Assistant IA fondé sur le RAG, qui analyse les configurations XML, explique les erreurs de simulation et propose un fichier corrigé",
        en: "RAG-based AI assistant that analyzes XML configurations, explains simulation errors and suggests a corrected file",
      },
      {
        fr: "Génération automatique des packages de livraison et des notes de version en PDF, avec vérification d’intégrité SHA-256",
        en: "Automated delivery packages and PDF release notes, with SHA-256 integrity checks",
      },
    ],
    github: "https://github.com/TheMassous/Projet-PFE-SmartPack",
    demo: "",
    details: {
      problem: {
        fr: "Une livraison rassemble des scripts SQL et des fichiers de configuration issus de plusieurs tickets Jira. Un fichier invalide, manquant ou chargé avant celui dont il dépend suffit à faire échouer la simulation. À la main, préparer une release de 50 à 100 fichiers prenait 2 à 3 jours.",
        en: "A delivery brings together SQL scripts and configuration files from several Jira tickets. One file that is invalid, missing or loaded before the file it depends on is enough to make the simulation fail. By hand, preparing a release of 50 to 100 files took 2 to 3 days.",
      },
      role: {
        fr: "J’ai conçu et développé la plateforme seul, pour mon projet de fin d’études de licence. Chez Vermeg, la personne qui m’encadrait me fournissait les données et les informations nécessaires.",
        en: "I designed and built the platform on my own, as the final project of my bachelor’s degree. My supervisor at Vermeg gave me the data and information I needed.",
      },
      steps: [
        {
          fr: "Les tickets et les releases sont synchronisés avec Jira toutes les dix minutes.",
          en: "Tickets and releases sync with Jira every ten minutes.",
        },
        {
          fr: "Les fichiers ajoutés à chaque ticket sont versionnés. Des règles, des modèles de machine learning et un LLM peuvent les contrôler.",
          en: "Files added to each ticket are versioned. Rules, machine learning models and an LLM can check them.",
        },
        {
          fr: "La plateforme trie les fichiers selon leurs dépendances et détecte les cycles.",
          en: "The platform sorts the files by their dependencies and detects cycles.",
        },
        {
          fr: "Elle crée le package ZIP, son manifeste et les notes de version, puis un moteur de simulation signale les erreurs.",
          en: "It creates the ZIP package, its manifest and the release notes, and a simulation engine reports any errors.",
        },
        {
          fr: "Pour chaque erreur, l’assistant cherche des fichiers proches, explique la cause et propose une correction. Un développeur la relit, la modifie si besoin et l’applique dans une nouvelle version.",
          en: "For each error, the assistant looks up similar files, explains the cause and suggests a fix. A developer reviews it, edits it if needed and applies it as a new version.",
        },
      ],
      challenge: {
        fr: "Obtenir des réponses fiables d’un petit modèle de langage, avec peu de ressources. J’ai choisi Qwen2.5-3B, compressé en 4 bits. Des règles vérifient d’abord les fichiers, puis le modèle répond dans un format imposé, contrôlé avant d’être utilisé. Il tourne dans son propre conteneur : s’il tombe en panne, le reste de la plateforme continue.",
        en: "Getting reliable answers from a small language model with limited resources. I chose Qwen2.5-3B, compressed to 4 bits. Rules check the files first, then the model answers in a set format, which is validated before use. It runs in its own container: if it goes down, the rest of the platform keeps working.",
      },
      results: [
        {
          value: { fr: "30 min max", en: "30 min max" },
          label: { fr: "pour préparer une release, contre 2 à 3 jours à la main", en: "to prepare a release, down from 2 to 3 days by hand" },
        },
        {
          value: { fr: "Testée", en: "Tested" },
          label: {
            fr: "par plusieurs ingénieurs de Vermeg, qui y voient une bonne solution pour un futur proche",
            en: "by several Vermeg engineers, who see it as a good solution for the near future",
          },
        },
      ],
      screenshots: [
        {
          src: "/projects/vermeg/diagnostic.webp",
          width: 938,
          height: 706,
          alt: { fr: "Le diagnostic de l’IA : la cause de l’erreur, son explication et les fichiers sur lesquels elle s’appuie", en: "The AI diagnosis: the cause of the error, its explanation and the files it relies on" },
        },
        {
          src: "/projects/vermeg/release.webp",
          width: 1352,
          height: 839,
          alt: { fr: "Une release, avec ses tâches et son score de préparation", en: "A release, with its tasks and readiness score" },
        },
        {
          src: "/projects/vermeg/livraison.webp",
          width: 1157,
          height: 868,
          alt: { fr: "Une livraison générée : le manifeste, les notes de version et le package, avec leurs empreintes SHA-256", en: "A generated delivery: the manifest, release notes and package, with their SHA-256 checksums" },
        },
      ],
    },
  },
  {
    id: "gymz",
    name: "GymZ",
    title: {
      fr: "GymZ, application mobile de gestion de salle de sport",
      en: "GymZ, a mobile app for managing gyms",
    },
    context: {
      fr: "Stage full stack et IA, 9antra.tn – The Bridge, Sousse, Tunisie · juillet 2025 – août 2025",
      en: "Full-stack and AI internship, 9antra.tn – The Bridge, Sousse, Tunisia · July 2025 – August 2025",
    },
    stack: ["Deep Learning", "Java", "Spring Boot", "Spring Data JPA", "Flutter", "REST API", "MySQL"],
    summary: {
      fr: "Application mobile de gestion de salle de sport : cours, coachs et programmes d’entraînement.",
      en: "A mobile app for managing gyms: classes, trainers and workout plans.",
    },
    points: [
      {
        fr: "Conception d’une application mobile de gestion de salle de sport, avec des fonctionnalités intelligentes et des outils de gestion avancée",
        en: "Designed a mobile app for managing gyms, with smart features and advanced management tools",
      },
      {
        fr: "API REST Spring Boot reliée à une base MySQL : comptes, cours, réservations de coachs, programmes et notifications (c’est la partie publiée sur GitHub)",
        en: "Spring Boot REST API backed by MySQL: accounts, classes, trainer bookings, workout plans and notifications (this is the part published on GitHub)",
      },
    ],
    github: "https://github.com/TheMassous/GymZ",
    demo: "",
    details: {
      problem: {
        fr: "Dans une salle de sport, le contrôle des entrées, les cours, les coachs et les programmes sont souvent gérés avec plusieurs outils. GymZ réunit tout dans une seule application, avec trois rôles : membre, coach et administrateur.",
        en: "Gyms often use several tools for entry checks, classes, trainers and workout plans. GymZ brings them into one app, with three roles: member, trainer and admin.",
      },
      role: {
        fr: "J’ai conçu et réalisé l’application seul pendant mon stage : l’interface Flutter, l’API Spring Boot et la base MySQL. Le générateur de programmes utilise un modèle d’IA pré-entraîné.",
        en: "I designed and built the app on my own during my internship: the Flutter interface, the Spring Boot API and the MySQL database. The workout generator uses a pretrained AI model.",
      },
      steps: [
        {
          fr: "Le membre crée son compte avec une photo. Son mot de passe est haché avec BCrypt.",
          en: "Members create an account with a photo. Their password is hashed with BCrypt.",
        },
        {
          fr: "À l’entrée, il présente son QR code. L’accès est accordé si son abonnement est actif.",
          en: "At the entrance, they show their QR code. Access is granted if their membership is active.",
        },
        {
          fr: "Il s’inscrit à un cours et reçoit une notification avec l’horaire.",
          en: "They sign up for a class and get a notification with the time.",
        },
        {
          fr: "Il demande une séance avec un coach, qui accepte la réservation.",
          en: "They request a session with a trainer, who accepts the booking.",
        },
        {
          fr: "Il compose son programme jour par jour, avec des exercices classés par groupe musculaire et accompagnés d’un tutoriel vidéo.",
          en: "They build their plan day by day, with exercises sorted by muscle group, each with a video tutorial.",
        },
        {
          fr: "Il peut aussi laisser l’IA remplir sa semaine : il choisit son objectif, son niveau, sa fréquence et ses jours d’entraînement.",
          en: "They can also let the AI fill in their week: they choose their goal, level, frequency and training days.",
        },
        {
          fr: "L’administrateur suit les utilisateurs, les abonnements et les réservations sur un tableau de bord.",
          en: "The admin follows users, memberships and bookings on a dashboard.",
        },
      ],
      challenge: {
        fr: "Trouver la meilleure source d’exercices : une source assez complète pour couvrir tous les groupes musculaires et tous les types d’exercices.",
        en: "Finding the best source of exercises: one complete enough to cover every muscle group and every kind of exercise.",
      },
      results: [],
      clip: {
        src: { fr: "/projects/gymz/gymz-fr.mp4", en: "/projects/gymz/gymz-en.mp4" },
        poster: { fr: "/projects/gymz/poster-fr.webp", en: "/projects/gymz/poster-en.webp" },
        width: 1080,
        height: 1080,
        alt: {
          fr: "L’application en 24 secondes, sans le son",
          en: "The app in 24 seconds, without sound",
        },
      },
      screenshots: [
        {
          src: "/projects/gymz/plan.webp",
          width: 1600,
          height: 737,
          alt: {
            fr: "Les exercices par muscle, le générateur de programmes et la semaine remplie",
            en: "Exercises by muscle, the workout generator and the week it filled in",
          },
        },
        {
          src: "/projects/gymz/gym.webp",
          width: 1600,
          height: 737,
          alt: {
            fr: "Le QR code d’entrée, l’inscription à un cours et le tableau de bord de l’administrateur",
            en: "The entry QR code, signing up for a class and the admin dashboard",
          },
        },
      ],
    },
  },
  {
    id: "chestxpert",
    name: "ChestXpert",
    title: {
      fr: "ChestXpert, système d’IA pour le triage radiologique",
      en: "ChestXpert, an AI system for radiology triage",
    },
    context: {
      fr: "Projet IA et imagerie médicale · décembre 2025",
      en: "AI and medical imaging project · December 2025",
    },
    stack: ["PyTorch", "Vision Transformer", "Hugging Face", "BioGPT", "FastAPI", "React.js", "SQLite", "Tailwind CSS"],
    summary: {
      fr: "Triage de radiographies thoraciques : détection de la pneumonie, carte d’attention et rapport PDF.",
      en: "Chest X-ray triage: pneumonia detection, an attention map and a PDF report.",
    },
    points: [
      {
        fr: "Application web de triage de radiographies thoraciques, avec détection de la pneumonie par un Vision Transformer préentraîné",
        en: "Web app that triages chest X-rays and detects pneumonia with a pretrained Vision Transformer",
      },
      {
        fr: "Carte d’attention superposée à la radio, pour voir les zones que le modèle a regardées",
        en: "Attention map laid over the X-ray, to show which areas the model looked at",
      },
      {
        fr: "Rapport PDF généré en local, en partie rédigé par le modèle de langage médical BioGPT",
        en: "PDF report generated locally, partly written by the medical language model BioGPT",
      },
    ],
    github: "https://github.com/TheMassous/ChestXpert",
    demo: "",
    details: {
      problem: {
        fr: "Quand les radios s’accumulent, les cas urgents doivent passer en premier. ChestXpert propose un ordre de priorité, et le radiologue garde la décision finale. C’est un projet éducatif, pas un dispositif médical.",
        en: "When X-rays pile up, urgent cases should come first. ChestXpert suggests a priority order, and the radiologist makes the final call. It is an educational project, not a medical device.",
      },
      role: {
        fr: "J’ai développé l’application web et son API autour de deux modèles préentraînés : un Vision Transformer, qui détecte la pneumonie, et BioGPT, pour le rapport.",
        en: "I built the web app and its API around two pretrained models: a Vision Transformer that detects pneumonia, and BioGPT for the report.",
      },
      steps: [
        {
          fr: "L’utilisateur se connecte, choisit un patient et envoie une radio.",
          en: "The user logs in, picks a patient and uploads an X-ray.",
        },
        {
          fr: "Le modèle classe l’image, « normale » ou « pneumonie », avec un score de confiance.",
          en: "The model labels the image “normal” or “pneumonia,” with a confidence score.",
        },
        {
          fr: "Une carte d’attention est superposée à la radio.",
          en: "An attention map is laid over the X-ray.",
        },
        {
          fr: "Le cas est classé critique (pneumonie, confiance de plus de 70 %), urgent ou normal, et le tableau de bord affiche les plus graves en premier.",
          en: "The case is marked critical (pneumonia, confidence above 70%), urgent or normal, and the dashboard shows the most serious ones first.",
        },
        {
          fr: "Le radiologue valide ou rejette le résultat, puis peut générer le rapport PDF.",
          en: "The radiologist approves or rejects the result, and can then generate the PDF report.",
        },
      ],
      challenge: {
        fr: "Montrer pourquoi le modèle décide. La carte d’attention aide, mais elle s’allume parfois sur les bords de l’image. C’est donc toujours le radiologue qui a le dernier mot.",
        en: "Showing why the model decides. The attention map helps, but it sometimes lights up the edges of the image, so the radiologist always has the final say.",
      },
      // The app's model on the 624 test images of hf-vision/chest-xray-pneumonia: 595 correct, 377 of 390 pneumonia cases found.
      results: [
        {
          value: { fr: "95,4 %", en: "95.4%" },
          label: { fr: "de bonnes réponses sur 624 radios de test publiques", en: "correct on 624 public test X-rays" },
        },
        {
          value: { fr: "377 sur 390", en: "377 of 390" },
          label: { fr: "cas de pneumonie détectés sur ces radios", en: "pneumonia cases found in those X-rays" },
        },
      ],
      // X-rays: Kermany et al., CC BY 4.0. The license asks for the credit to stay visible.
      screenshots: [
        {
          src: "/projects/chestxpert/analyse.webp",
          width: 1254,
          height: 1081,
          alt: {
            fr: "Une radio, sa carte d’attention et la validation du radiologue. Radio : Kermany et al., CC BY 4.0, colorée par l’application",
            en: "An X-ray, its attention map and the radiologist’s validation. X-ray: Kermany et al., CC BY 4.0, colored by the app",
          },
        },
        {
          src: "/projects/chestxpert/tableau-de-bord.webp",
          width: 1360,
          height: 1085,
          alt: {
            fr: "Le tableau de bord : les cas critiques en premier, avec des patients fictifs",
            en: "The dashboard: critical cases first, with made-up patients",
          },
        },
        {
          src: "/projects/chestxpert/rapport.webp",
          width: 1200,
          height: 897,
          alt: {
            fr: "Le début du rapport PDF, avec la radio et sa carte d’attention. Radio : Kermany et al., CC BY 4.0",
            en: "The top of the PDF report, with the X-ray and its attention map. X-ray: Kermany et al., CC BY 4.0",
          },
        },
      ],
    },
  },
  {
    id: "twitter",
    name: { fr: "Analyse de sentiments Twitter", en: "Twitter sentiment analysis" },
    title: { fr: "Analyse de sentiments Twitter", en: "Twitter sentiment analysis" },
    context: {
      fr: "Projet big data et IA · décembre 2025",
      en: "Big data and AI project · December 2025",
    },
    stack: ["Apache Spark", "Spark MLlib", "TF-IDF", "Word2Vec", "scikit-learn", "Flask", "Docker"],
    summary: {
      fr: "Plus de 27 000 tweets classés en positif, neutre ou négatif avec Spark, et une API Flask.",
      en: "Over 27,000 tweets sorted into positive, neutral or negative with Spark, plus a Flask API.",
    },
    points: [
      {
        fr: "Pipeline Spark pour le prétraitement, la tokenisation et la vectorisation TF-IDF, puis comparaison d’une régression logistique et d’un modèle Naive Bayes",
        en: "Spark pipeline for preprocessing, tokenization and TF-IDF vectorization, then a comparison of logistic regression and Naive Bayes",
      },
      {
        fr: "API REST Flask pour la prédiction en temps réel, avec un second modèle (Word2Vec et Random Forest), une interface web et un déploiement avec Docker",
        en: "Flask REST API for real-time predictions, with a second model (Word2Vec and Random Forest), a web interface and a Docker deployment",
      },
    ],
    github: "https://github.com/TheMassous/Tweet-Sentiment-Analyzer",
    demo: "",
    details: {
      problem: {
        fr: "Les réseaux sociaux produisent chaque jour des millions de messages, impossibles à lire un par un. Le but est de reconnaître automatiquement si un tweet en anglais est positif, neutre ou négatif.",
        en: "Social networks produce millions of messages a day, far too many to read one by one. The goal is to tell automatically whether an English tweet is positive, neutral or negative.",
      },
      role: {
        fr: "J’ai préparé les données et comparé les modèles avec Spark, puis développé l’API, la page web et l’installation avec Docker.",
        en: "I prepared the data and compared the models with Spark, then built the API, the web page and the Docker setup.",
      },
      steps: [
        {
          fr: "Spark nettoie les tweets : liens, mentions, hashtags, chiffres et ponctuation sont retirés.",
          en: "Spark cleans the tweets by removing links, mentions, hashtags, numbers and punctuation.",
        },
        {
          fr: "Le texte est découpé en mots, sans les mots vides, puis transformé en vecteurs TF-IDF.",
          en: "The text is split into words, without stop words, then turned into TF-IDF vectors.",
        },
        {
          fr: "Deux modèles sont entraînés sur 80 % des tweets et testés sur les 20 % restants.",
          en: "Two models are trained on 80% of the tweets and tested on the other 20%.",
        },
        {
          fr: "Une validation croisée règle le meilleur des deux, la régression logistique.",
          en: "Cross-validation tunes the better one, logistic regression.",
        },
        {
          fr: "Dans l’interface web, on écrit un tweet et l’API renvoie le sentiment avec la probabilité de chaque classe.",
          en: "In the web interface, you type a tweet and the API returns its sentiment, with a probability for each class.",
        },
      ],
      challenge: {
        fr: "Distinguer les tweets neutres des autres. Le nettoyage retire aussi le mot « not » : pour les modèles, « happy » et « not happy » deviennent identiques.",
        en: "Telling neutral tweets apart from the others. Cleaning also removes the word “not,” so “happy” and “not happy” look the same to the models.",
      },
      // From spark-notebooks/02_classification.ipynb. Always answering "neutral" would give 2,282 / 5,465 = 42%.
      results: [
        { value: { fr: "27 472", en: "27,472" }, label: { fr: "tweets analysés", en: "tweets analyzed" } },
        {
          value: { fr: "60 %", en: "60%" },
          label: {
            fr: "de bonnes réponses avec Spark, sur trois classes (42 % en répondant toujours « neutre »)",
            en: "correct with Spark, across three classes (42% by always answering “neutral”)",
          },
        },
        // train_model.py: 61.7% to 62.2%, it changes a little with each training.
        {
          value: { fr: "≈ 62 %", en: "≈ 62%" },
          label: {
            fr: "de bonnes réponses avec le modèle de l’application web (Word2Vec et Random Forest)",
            en: "correct with the web app’s model (Word2Vec and Random Forest)",
          },
        },
      ],
      screenshots: [
        {
          src: "/projects/twitter/application.webp",
          width: 1160,
          height: 1114,
          alt: {
            fr: "L’application web : un tweet classé positif, avec la probabilité de chaque classe",
            en: "The web app: a tweet labeled positive, with the probability of each class",
          },
        },
        {
          src: "/projects/twitter/mots-positifs.webp",
          width: 1181,
          height: 610,
          alt: { fr: "Les mots les plus fréquents des tweets positifs", en: "The most frequent words in positive tweets" },
        },
        {
          src: "/projects/twitter/mots-negatifs.webp",
          width: 1181,
          height: 610,
          alt: { fr: "Les mots les plus fréquents des tweets négatifs", en: "The most frequent words in negative tweets" },
        },
      ],
    },
  },
  {
    id: "teachini",
    name: "Teachini",
    title: {
      fr: "Teachini, assistant d’apprentissage par IA",
      en: "Teachini, an AI study assistant",
    },
    award: { fr: "2e place au Hackwarts 2.0", en: "2nd place at Hackwarts 2.0" },
    stack: ["OpenAI API"],
    summary: {
      fr: "Des explications et des quiz personnalisés pour les étudiants.",
      en: "Personalized explanations and quizzes for students.",
    },
    points: [
      {
        fr: "Application web qui génère des explications et des quiz personnalisés pour les étudiants grâce à l’API OpenAI",
        en: "Web app that uses the OpenAI API to generate personalized explanations and quizzes for students",
      },
    ],
    github: "",
    demo: "",
    details: {
      problem: { fr: "", en: "" },
      role: { fr: "", en: "" },
      steps: [],
      challenge: { fr: "", en: "" },
      results: [],
      screenshots: [],
    },
  },
  {
    id: "english",
    name: { fr: "Apprentissage de l’anglais", en: "English-learning site" },
    title: {
      fr: "Site d’apprentissage de l’anglais avec l’IA",
      en: "AI-powered website for learning English",
    },
    award: { fr: "4e place au Coding Moon Challenge", en: "4th place at the Coding Moon Challenge" },
    stack: ["React.js", "FastAPI", "Figma"],
    summary: {
      fr: "Un site pour apprendre l’anglais aux enfants, avec trois modèles d’IA.",
      en: "A website that teaches children English, with three AI models.",
    },
    points: [
      {
        fr: "Site web qui apprend l’anglais aux enfants et intègre trois modèles d’IA pour personnaliser l’apprentissage",
        en: "Website that teaches children English, using three AI models to personalize learning",
      },
    ],
    github: "",
    demo: "",
    details: {
      problem: { fr: "", en: "" },
      role: { fr: "", en: "" },
      steps: [],
      challenge: { fr: "", en: "" },
      results: [],
      screenshots: [],
    },
  },
];

/** The internships, in the section after the desk. Their bullet points are those of the project. */
export const experiences: { project: ProjectId; company: string; role: Localized; place: Localized; period: Localized }[] = [
  {
    project: "vermeg",
    company: "Vermeg",
    role: { fr: "Stagiaire développeur full stack et IA", en: "Full-Stack and AI Developer Intern" },
    place: { fr: "Tunis, Tunisie", en: "Tunis, Tunisia" },
    period: { fr: "Février à mai 2026", en: "February to May 2026" },
  },
  {
    project: "gymz",
    company: "9antra.tn – The Bridge",
    role: { fr: "Stagiaire full stack et IA", en: "Full-Stack and AI Intern" },
    place: { fr: "Sousse, Tunisie", en: "Sousse, Tunisia" },
    period: { fr: "Juillet à août 2025", en: "July to August 2025" },
  },
];

export interface Education {
  /** The city, in big letters on its boarding pass. */
  city: string;
  title: Localized;
  school: string;
  period: Localized;
  notes: Localized[];
}

export const education: Education[] = [
  {
    title: {
      fr: "Cycle ingénieur, spécialité informatique",
      en: "Engineering degree in computer science",
    },
    city: "Calais",
    school: "École d’Ingénieurs du Littoral Côte d’Opale (EILCO), Calais",
    period: { fr: "septembre 2026 – aujourd’hui", en: "September 2026 – present" },
    notes: [
      {
        fr: "Génie logiciel, data science, big data et intelligence artificielle",
        en: "Software engineering, data science, big data and artificial intelligence",
      },
    ],
  },
  {
    title: {
      fr: "Licence en sciences de l’informatique, génie logiciel",
      en: "Bachelor’s degree in computer science (software engineering)",
    },
    city: "Sousse",
    school: "Institut Supérieur des Sciences Appliquées et de Technologie de Sousse (ISSAT Sousse)",
    period: { fr: "septembre 2023 – juin 2026", en: "September 2023 – June 2026" },
    notes: [
      {
        fr: "Algorithmique, structures de données, développement web et mobile, ingénierie logicielle, IA et apprentissage automatique, bases de données, méthodes agiles",
        en: "Algorithms, data structures, web and mobile development, software engineering, AI and machine learning, databases, agile methods",
      },
    ],
  },
  {
    title: {
      fr: "Baccalauréat en sciences de l’informatique",
      en: "High school diploma (baccalauréat) in computer science",
    },
    city: "Monastir",
    school: "Lycée Secondaire Bekalta, Monastir",
    period: { fr: "septembre 2022 – juin 2023", en: "September 2022 – June 2023" },
    notes: [
      { fr: "Moyenne de 16,71, mention très bien", en: "Graduated with highest honors (16.71/20)" },
    ],
  },
];

export interface Certification {
  name: string;
  issuer: string;
  url?: string;
}

export const certifications: Certification[] = [
  {
    name: "Hackwarts 2.0: The Chamber Code",
    issuer: "Google Developer Groups",
    url: "https://drive.google.com/file/d/1ZAHrS4icXZyVsg4cBcyBPpFdBrd2nKTW/view?usp=sharing",
  },
  {
    name: "Choufli Hal Bootcamp 2.0",
    issuer: "Google Developer Groups",
    url: "https://drive.google.com/file/d/1QlyI66JRnC-Xt2-FCmcNr8go4h_oOFp_/view?usp=sharing",
  },
  {
    name: "Building LLM Applications With Prompt Engineering",
    issuer: "Nvidia DL",
    url: "https://learn.nvidia.com/certificates?id=SEHnW4EgQCqW42xfSxopcg",
  },
  {
    name: "Back End Web Development with Spring Boot",
    issuer: "9antra.tn – The Bridge",
    url: "https://drive.google.com/file/d/1p3YDtAhYOcTGy7zelqfPt6xtaon4IIxC/view?usp=sharing",
  },
];

export const languages: { name: Localized; level: Localized; hello: string; code: string }[] = [
  { name: { fr: "Français", en: "French" }, level: { fr: "B2 avancé (TCF)", en: "Advanced B2 (TCF)" }, hello: "Bonjour !", code: "fr" },
  { name: { fr: "Anglais", en: "English" }, level: { fr: "IELTS 7.5", en: "IELTS 7.5" }, hello: "Hello!", code: "en" },
  { name: { fr: "Arabe", en: "Arabic" }, level: { fr: "Langue maternelle", en: "Native" }, hello: "مرحبا!", code: "ar" },
];

export const skills: { name: Localized; items: string[] }[] = [
  {
    name: { fr: "IA / ML", en: "AI / ML" },
    items: ["RAG", "LangChain", "Pandas", "NumPy", "Scikit-learn", "LLMs", "Hugging Face", "Transformers"],
  },
  { name: { fr: "Langages", en: "Languages" }, items: ["Dart", "Java", "JS", "C", "SQL", "Python"] },
  { name: { fr: "Bases de données", en: "Databases" }, items: ["MySQL", "PostgreSQL", "MongoDB"] },
  {
    name: { fr: "Outils et méthodes", en: "Tools and methods" },
    items: ["Git", "Postman", "Docker", "Agile", "Scrum"],
  },
];

/**
 * The scroll story above the desk. `today` is what Adem says at his desk.
 * French and English are written separately on purpose: do not translate one from the other.
 */
export const story = {
  computer: {
    fr: "À six ans, je découvrais l’ordinateur. Depuis, impossible de m’en décrocher.",
    en: "I got my hands on a computer at six, and I’ve been hooked ever since.",
  },
  ball: {
    fr: "Et quand je lâchais l’écran, c’était pour aller taper dans le ballon.",
    en: "And when I wasn’t glued to the screen, I was out kicking a ball around.",
  },
  website: {
    fr: "À dix ans, j’ai réuni mes deux passions en créant mon propre site de matchs en direct.",
    en: "At ten, I brought the two together and built my own website for live football.",
  },
  road: {
    fr: "De Monastir, cap sur Sousse, puis direction la France, Calais, de l’autre côté de la Méditerranée.",
    en: "From Monastir, life took me to Sousse, then all the way to France, Calais.",
  },
  today: {
    fr: "Aujourd’hui, je suis élève ingénieur, spécialisé en IA et data. Allez-y, faites comme chez vous !",
    en: "These days, I’m an engineering student specializing in AI and data. Go on, have a look around!",
  },
} satisfies Record<string, Localized>;

/** The match on the website in the story. The teams are fictional. */
export const match = {
  title: { fr: "Match en direct", en: "Live match" },
  live: { fr: "Direct", en: "Live" },
  home: "AS Comète",
  away: "FC Lune",
  goal: { fr: "BUT !", en: "GOAL!" },
  events: [
    { fr: "23’ But de l’AS Comète", en: "23’ Goal for AS Comète" },
    { fr: "61’ But du FC Lune", en: "61’ Goal for FC Lune" },
  ],
  winner: { fr: "88’ But de l’AS Comète", en: "88’ Goal for AS Comète" },
} satisfies Record<string, string | Localized | Localized[]>;

/** The first page, where the visitor picks the story or the desk. */
export const gate = {
  question: { fr: "Par où commencer ?", en: "Where to first?" },
  story: { fr: "Mon histoire", en: "My story" },
  storyText: { fr: "De mes six ans devant l’ordinateur jusqu’à Calais, en faisant défiler.", en: "From a six-year-old at a computer to Calais, France. Just scroll." },
  storyAction: { fr: "Lancer l’histoire", en: "Play the story" },
  desk: { fr: "Mon bureau", en: "My desk" },
  deskText: { fr: "Mes projets, mon parcours et de quoi me contacter.", en: "My projects, my background and how to reach me." },
  deskAction: { fr: "Aller au bureau", en: "Go to the desk" },
  home: { fr: "Accueil", en: "Home" },
} satisfies Record<string, Localized>;

/** The certificates on the wall, to the right of the desk. Their pictures are in artwork/room-right/certifications: see scripts/build-right.mjs. */
export type CertificateId = "datacamp" | "nvidia" | "coding-moon";
export const wall: { id: CertificateId; name: string; issuer: string; date?: Localized; note?: Localized; url?: string }[] = [
  {
    id: "datacamp",
    name: "Explainable AI in Python",
    issuer: "DataCamp",
    date: { fr: "27 septembre 2025", en: "September 27, 2025" },
  },
  {
    id: "nvidia",
    name: "Building LLM Applications With Prompt Engineering",
    issuer: "NVIDIA",
    url: "https://learn.nvidia.com/certificates?id=SEHnW4EgQCqW42xfSxopcg",
  },
  {
    id: "coding-moon",
    name: "Coding Moon Challenge 3",
    issuer: "EPI Educational Group",
    date: { fr: "22 et 23 février 2025", en: "February 22–23, 2025" },
    note: { fr: "4e place avec l’équipe The Golden Square.", en: "4th place with The Golden Square team." },
  },
];

/** The right side of the room. */
export const room = {
  label: { fr: "Le côté droit de la pièce", en: "The right side of the room" },
  look: { fr: "Regarder à droite", en: "Look right" },
  swipe: { fr: "Glissez pour tout voir", en: "Swipe to look around" },
  clock: { fr: "Horloge", en: "Clock" },
  certificate: { fr: "Certificat", en: "Certificate" },
  check: { fr: "Vérifier le certificat", en: "Verify the certificate" },
  print: { fr: "Imprimer mon CV", en: "Print my résumé" },
  printing: { fr: "Impression…", en: "Printing…" },
  cv: { fr: "Mon CV", en: "My résumé" },
  cvPreview: { fr: "Aperçu de mon CV", en: "Preview of my résumé, in French" },
  close: { fr: "Fermer les rideaux", en: "Close the curtains" },
  open: { fr: "Ouvrir les rideaux", en: "Open the curtains" },
  lightOn: { fr: "Allumer la lumière", en: "Turn on the light" },
  lightOff: { fr: "Éteindre la lumière", en: "Turn off the light" },
  play: { fr: "Lancer la musique", en: "Play some music" },
  stop: { fr: "Couper la musique", en: "Stop the music" },
  /** From the tags of beat.mp3. */
  credit: "Summertime Feelings, prod.laphea",
} satisfies Record<string, string | Localized>;

/** Interface text. */
export const ui = {
  deskLabel: { fr: "Bureau interactif", en: "Interactive desk" },
  storyLabel: { fr: "Mon histoire", en: "My story" },
  skipStory: { fr: "Passer l’histoire", en: "Skip story" },
  scroll: { fr: "Faites défiler", en: "Scroll down" },
  language: { fr: "Langue", en: "Language" },
  viewAll: { fr: "Voir tous les projets", en: "View all projects" },
  allTitle: { fr: "Tous les projets", en: "All projects" },
  close: { fr: "Fermer", en: "Close" },
  stack: { fr: "Technologies", en: "Technologies" },
  github: { fr: "Voir le code sur GitHub", en: "View code on GitHub" },
  demo: { fr: "Voir la démo", en: "View demo" },
  backToDesk: { fr: "Retour au bureau", en: "Back to the desk" },
  details: { fr: "Voir les détails", en: "View details" },
  otherProjects: { fr: "Autres projets", en: "Other projects" },
  previous: { fr: "Projet précédent", en: "Previous project" },
  next: { fr: "Projet suivant", en: "Next project" },
  problem: { fr: "Le problème", en: "The problem" },
  role: { fr: "Mon rôle", en: "My role" },
  steps: { fr: "Comment ça marche", en: "How it works" },
  challenge: { fr: "Le plus difficile", en: "The hardest part" },
  results: { fr: "Résultats", en: "Results" },
  screenshots: { fr: "En images", en: "Screenshots" },
  frameName: { fr: "Formation et compétences", en: "Education and skills" },
  education: { fr: "Formation", en: "Education" },
  certifications: { fr: "Certifications", en: "Certifications" },
  languages: { fr: "Langues", en: "Languages" },
  skills: { fr: "Compétences techniques", en: "Technical skills" },
  contact: { fr: "Contact", en: "Contact" },
  email: { fr: "E-mail", en: "Email" },
  downloadCv: { fr: "Télécharger mon CV (PDF)", en: "Download my résumé (PDF, in French)" },
  lampOff: { fr: "Éteindre la lampe", en: "Turn off the lamp" },
  lampOn: { fr: "Allumer la lampe", en: "Turn on the lamp" },
  linkedin: { fr: "LinkedIn d’Adem (nouvel onglet)", en: "Adem’s LinkedIn (new tab)" },
  replay: { fr: "Revoir mon histoire", en: "Replay my story" },
} satisfies Record<string, Localized>;

/** The assistant in the laptop: src/lib/ask.ts finds the answers in this file. {tech} and {projects} are filled in. */
export const assistant = {
  name: { fr: "Posez une question à mon CV", en: "Ask my résumé a question" },
  screen: { fr: "Une question ?", en: "Ask me!" },
  intro: { fr: "Projets, compétences, études, disponibilité : posez votre question, je cherche la réponse dans mon CV et mes projets.", en: "Projects, skills, studies, availability: ask away, and I’ll look for the answer in my résumé and projects." },
  label: { fr: "Votre question", en: "Your question" },
  ask: { fr: "Demander", en: "Ask" },
  examples: { fr: "Exemples de questions", en: "Example questions" },
  searching: { fr: "Recherche en cours", en: "Searching" },
  sources: { fr: "Ce qui le dit", en: "Where it says so" },
  match: { fr: "Correspondance", en: "Match" },
  note: { fr: "{n} extraits comparés à votre question, directement dans votre navigateur (TF-IDF). Ce n’est pas un modèle de langage : rien n’est inventé, rien n’est envoyé.", en: "{n} passages compared with your question, right in your browser (TF-IDF). This isn’t a language model: nothing is made up, nothing is sent." },
  found: { fr: "Voici ce que j’ai trouvé de plus proche.", en: "Here’s the closest I could find." },
  nothing: { fr: "Je n’ai rien trouvé là-dessus dans mon CV ni dans mes projets. Le plus simple est de me l’écrire : {email}", en: "I couldn’t find anything about that in my résumé or projects. Your best bet is to email me: {email}" },
  phone: { fr: "Je ne publie pas mon numéro ici. Écrivez-moi à {email}, je vous le donnerai volontiers.", en: "I don’t share my number here. Email me at {email} and I’ll gladly give it to you." },
  contact: { fr: "Le plus simple est de m’écrire à {email}, ou de passer par LinkedIn.", en: "The easiest way is to email me at {email}, or find me on LinkedIn." },
  tech: { fr: "Vous trouverez {tech} dans : {projects}.", en: "You’ll find {tech} in: {projects}." },
  skill: { fr: "{tech} fait partie de mes compétences.", en: "{tech} is one of my skills." },
  ai: { fr: "l’IA", en: "AI" },
  skills: { fr: "Voici mes compétences techniques.", en: "Here are my technical skills." },
  awards: { fr: "J’ai été classé dans deux concours.", en: "I placed in two competitions." },
  experience: { fr: "J’ai fait deux stages, tous les deux en développement full stack et en IA.", en: "I’ve done two internships, both in full-stack development and AI." },
  education: { fr: "Voici mon parcours, du plus récent au plus ancien.", en: "Here’s my education, most recent first." },
  certifications: { fr: "Voici mes certifications.", en: "Here are my certifications." },
  languages: { fr: "Je parle trois langues.", en: "I speak three languages." },
  location: { fr: "J’habite à {place}.", en: "I live in {place}." },
} satisfies Record<string, Localized>;
export const questions: Localized[] = [
  { fr: "Quels projets utilisent l’IA ?", en: "Which projects use AI?" },
  { fr: "Où avez-vous utilisé le RAG ?", en: "Where have you used RAG?" },
  { fr: "Quand êtes-vous disponible ?", en: "When are you available?" },
  { fr: "Comment marche ChestXpert ?", en: "How does ChestXpert work?" },
  { fr: "Quels stages avez-vous faits ?", en: "What internships have you done?" },
];

/** The sections under the desk. French and English are written separately here too. */
export const after = {
  more: { fr: "La suite", en: "Keep going" },
  nav: { fr: "Sections de la page", en: "Page sections" },
  desk: { fr: "Bureau", en: "Desk" },
  experience: { fr: "Expérience", en: "Experience" },
  skills: { fr: "Compétences", en: "Skills" },
  background: { fr: "Formation", en: "Education" },
  contact: { fr: "Contact", en: "Contact" },
  experienceTitle: { fr: "Mes premiers matchs en entreprise", en: "My first matches in the real world" },
  experienceIntro: { fr: "Deux stages, du terrain, et le ballon toujours au pied.", en: "Two internships, real projects, and a ball never too far away." },
  seeProject: { fr: "Voir le projet", en: "See the project" },
  skillsTitle: { fr: "Ma boîte à outils", en: "Inside my toolbox" },
  skillsIntro: { fr: "Ce que j’en sors le plus souvent. Un petit coup dessus, et tout ressaute.", en: "What I reach for most often. Give it a tap to shake it." },
  toolHint: { fr: "Choisissez un outil marqué d’un point pour voir les projets où je l’ai utilisé.", en: "Pick a tool with a dot to see the projects I used it in." },
  usedIn: { fr: "Projets", en: "Projects" },
  shake: { fr: "Secouer la boîte à outils", en: "Shake the toolbox" },
  backgroundTitle: { fr: "Prochaine escale : ingénieur", en: "Next stop: engineer" },
  backgroundIntro: { fr: "De Monastir à Calais, un diplôme par étape.", en: "Monastir to Calais, one school at a time." },
  boarding: { fr: "Carte d’embarquement", en: "Boarding pass" },
  certificate: { fr: "Voir le certificat", en: "View certificate" },
  contactTitle: { fr: "On fait équipe ?", en: "Shall we team up?" },
  copy: { fr: "Copier l’adresse", en: "Copy address" },
  copied: { fr: "Adresse copiée", en: "Address copied" },
  yourName: { fr: "Votre nom", en: "Your name" },
  yourMessage: { fr: "Votre message", en: "Your message" },
  messageHint: { fr: "Une alternance, un projet, une question…", en: "An apprenticeship, a project, a question…" },
  send: { fr: "Préparer l’e-mail", en: "Write the email" },
  sendNote: { fr: "Votre messagerie s’ouvre avec le message prêt à partir. Rien n’est enregistré ici.", en: "This opens your email app with the message ready to send. Nothing is stored here." },
  sentTitle: { fr: "À vous d’appuyer sur Envoyer !", en: "Now just hit send!" },
  sentNote: { fr: "Votre message vous attend dans votre messagerie. Rien ne s’est ouvert ? Écrivez-moi directement à", en: "Your message is waiting in your email app. Nothing opened? Write to me directly at" },
  edit: { fr: "Modifier le message", en: "Edit the message" },
  subject: { fr: "Message depuis votre portfolio", en: "Message from your portfolio" },
  restart: { fr: "Revenir au début", en: "Back to the start" },
} satisfies Record<string, Localized>;

/** Title of the browser tab. */
export const pageTitle: Localized = {
  fr: `${profile.name} | ${profile.role.fr}`,
  en: `${profile.name} | Engineering student in AI, data and computer science (EILCO)`,
};

export function text(value: string | Localized, locale: Locale): string {
  return typeof value === "string" ? value : value[locale];
}
