<div align="center">

# Adem Massous, portfolio

**A résumé you can walk into: an illustrated room where every object opens something.**

### [Visit adem-massous.dev →](https://adem-massous.dev)

![Next.js](https://img.shields.io/badge/Next.js_16-0b1730?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-0b1730?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-0b1730?logo=typescript&logoColor=3178c6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-0b1730?logo=tailwindcss&logoColor=38bdf8)
![Motion](https://img.shields.io/badge/Motion-0b1730?logo=framer&logoColor=ffc46b)
![Vercel](https://img.shields.io/badge/Vercel-0b1730?logo=vercel&logoColor=white)

<a href="https://adem-massous.dev"><img src="docs/images/preview.webp" alt="The first page, the scroll story and the desk" width="840"></a>

</div>

I'm Adem, an engineering student in AI, data and computer science at EILCO in Calais, France. I'm looking for a two-year apprenticeship in data and AI, starting in September 2027.

## The tour

<table>
<tr>
<td width="50%"><img src="docs/images/ball.webp" alt="A boy kicks a ball in front of a white house"><br><b>The story.</b> Scroll from a six-year-old at a computer, to a goal, to a new life in France. Scroll back and it plays in reverse.</td>
<td width="50%"><img src="docs/images/desk.webp" alt="The desk, with Adem waving"><br><b>The desk.</b> Each object opens a project. The lamp switches off, and Adem waves back.</td>
</tr>
<tr>
<td><img src="docs/images/project.webp" alt="The ChestXpert project page"><br><b>The projects.</b> Each one has its own animation and its own link, such as <a href="https://adem-massous.dev/#chestxpert">/#chestxpert</a>.</td>
<td><img src="docs/images/ask.webp" alt="The laptop answers a question about RAG"><br><b>The laptop.</b> Ask about my background: it finds the answer in my résumé and shows its sources.</td>
</tr>
<tr>
<td><img src="docs/images/room.webp" alt="The right side of the room"><br><b>The rest of the room.</b> A printer for the résumé, music, curtains, a ceiling light, and a clock that tells the real time.</td>
<td><img src="docs/images/calais.webp" alt="The road to Calais, with its lighthouse"><br><b>The road.</b> From Monastir to Sousse, then across the sea to Calais.</td>
</tr>
</table>

<div align="center">
<img src="docs/images/phone.webp" alt="The first page and the desk on a phone" width="520">
<br>
On phones, the scenes have their own artwork, drawn for a tall screen.
</div>

## How it works

- **The story depends only on the scroll position.** One number decides where everything is, which is why it can play backwards.
- **The laptop runs without a language model.** It compares the question with passages of the site using TF-IDF, right in the browser. Nothing is made up and nothing is sent.
- **The light is part of the pictures.** Scripts build the night and lit versions of each scene, so switching a lamp is only a fade.
- **Smooth by design.** The animations are built on movement and opacity, which browsers handle best.
- **Made for everyone.** It works with a keyboard, respects the "reduce motion" setting, and exists in French and English.

## Run it

You need Node.js 26 (see `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # lint and production build
```

| Folder | What's inside |
|---|---|
| `src/content/portfolio.ts` | All the text, in both languages |
| `src/components/gate` | The first page |
| `src/components/story` | The scroll story |
| `src/components/desk` | The desk and the rest of the room |
| `src/components/projects` | The project pages and their animations |
| `src/components/after` | Experience, skills, education and contact |
| `scripts` | Tools that build the lit, dark and blurred pictures |

More: [guide to the code](docs/guide.md) · [versions](CHANGELOG.md) · [saving work and going back](docs/going-back.md)

## Contact

[LinkedIn](https://www.linkedin.com/in/ademmassous/) · [adem-massous.dev](https://adem-massous.dev) · [GitHub](https://github.com/TheMassous)

<sub>Music: prod.laphea. The illustrations, texts and résumé are personal: please don't reuse them.</sub>
