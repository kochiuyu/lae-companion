# LAE Course companion site

Companion website for a 12-week low-altitude economy course.

**Live site:** <https://kochiuyu.github.io/lae-companion/>

## What is on the site

- **Orient:** primers, course overview, how to use the site, common questions, key numbers
- **Teach:** one page per week (Weeks 1–12) with a reading view, class slides, optional material and practice questions
- **Review:** formulas, tables, figures, readings and self-check quizzes
- **Official facts:** glossary, official status, companies and sectors
- **Updates:** government news, business news, use cases, timeline

The Official facts and Updates pages are a dated evidence desk, not a second textbook. Each page shows an "as of" date.

## Build

Built with [Quarto](https://quarto.org/) (`quarto preview` to preview, `quarto render` to build). A push to `main` deploys to GitHub Pages through `.github/workflows/publish.yml`.

## Present a weekly lesson

Choose **Present lesson** on a weekly page or **Present Orient** on the guide. **Full screen** gives the class the largest available canvas. Text is fitted to the actual space after equations and fonts load. Changing the window size fits it again.

- Switch on **Teach** or press **T** for a clicker. The right arrow or Page Down advances one step, reveals an answer, or changes slide. Left or Page Up goes back. The forward button tells you what comes next. A shared link with `present=1&teach=1` starts in this mode. Leave it off for direct slide navigation.
- On a live example, Teach starts with the assumptions and a question. Try an input and ask for a prediction. **Show result** or **A** reveals the outcome, and **Ask again** hides it. **Compare** or **C** keeps that case on the left and opens another on the right. The controls now change only the right side. **Done** or **C** keeps the new case.
- Move with the slide menu, the arrow buttons, Left/Right, Page Up/Down or Home/End. On a small screen, **Part** steps through complete rows within the same slide.
- Select a stage in a diagram or try a preset using the number keys from 1. Where a graph lets you change an input, drag a point on the curve or use the slider below. A slider also accepts the arrow keys when focused. Moving away from a slide and back keeps the chosen case. Exit the presentation to reset it.
- Press **A** for **Show answer** or **Show working**. A worked example keeps the rule on screen as the values go in. Ask the class to explain the result, then use the same key to return to the question.
- Links to earlier examples include their current slide number and give you a way back. A **Readings** link on the same lesson opens a list over the slide. Closing the list returns to the question.
- **Notes** opens the reading material alongside the slide, or in its place on a phone. **Diagram** enlarges the source illustration when available. **Read** returns to the section. **Print** produces a detailed static handout.
- Direct links still work. Try [the Week 1 fare split](https://kochiuyu.github.io/lae-companion/week-01.html?present=1&slide=illustrative-unit-economics-not-market-data-visual-1).

The [Formulas page](https://kochiuyu.github.io/lae-companion/formulas.html) pairs each formula with an example in Teach mode and the relevant section of the notes. Use the browser’s Back command to return to the index. If an example moves, update its `slide=` link in `formulas.qmd` along with any links in the lesson.

The earlier Beamer PDFs are archive copies. The website remains readable without JavaScript.

### Updating a class

Edit the lesson in `week-NN.qmd`. The prompt, debrief and any follow-up belong together in `.lesson-exercise`. Keep its `data-slide-id` stable so a saved presentation link still works. Link an input table with a reading anchor and `data-slide-ref` for its slide. The deck adds the current number and provides a way back to the task.

Each lesson, including `howto.qmd`, includes one `lae-projection` JSON block after the front matter. Edit the short projection wording there alongside the reading. Keys are the existing slide IDs. An omitted key falls back to the original material. Keep terms, examples, units and assumptions in sync when changing the reading.

- `title`, `sub`, `lead` and `close` set the headline, cover question, short setup and takeaway. `rows` pairs each short label with its explanation. For emphasis, wrap text in asterisks. A marker such as `[1]` copies the first link in the source slide, including its current slide number.
- `table` accepts a header row and data rows, or `true` to reuse the lesson table. `equation` takes the lesson’s displayed math with `true` or a short, JSON-escaped TeX string. `numbers` pairs amounts with labels. `bars` takes a label, numerical magnitude and formatted value per row.
- For `work`, give three strings in order. State the assumption or step, show one numerical substitution in TeX and explain the decision it changes. Include the inputs on the question side. Keep a long derivation in the lesson. Keep each expression to one line and surround short in-text sums with backticks. Use `check` for an answer without a worked calculation.
- Use `breakdown` for a two-part comparison on the question, or `account` with `work` to reveal it with the answer. Start with four labels for the unit, the two parts and the total. Each data row contains a name and two nonnegative numbers in that unit. The slide calculates the totals and draws every bar on the same scale.
- Use `refs` for a row of related examples. Each item pairs a one-based link index with its short caption. Check the links again when editing their source paragraph.
- `path` uses a list of labels and explanations for the selectable stages. `check` gives the answer rows. An optional `solution` table accompanies a worked answer. `lab` names a model in `assets/experiments.js`. Keep the classroom default and presets consistent with any linked exercises.
- Put the prediction in `ask` beside `lab`. Include any assumption a student would otherwise see only with the result. `scene` selects a lesson illustration from `assets/scenes.js`. Its stages use `path` in order. The Week 9 comparison takes each numerator and denominator from its stage. Week 11 takes its minutes from `table` and its headings from `segments`.
- `assets/projector.js` lays out the screen, measures fit, and handles interactions. Leave the full lesson, diagram and print content available. Keep motion optional for people who prefer reduced motion.
- `_presentation.html` loads `assets/presentation.js`, `assets/presentation.css` and the teaching order in `assets/class-routes.js`. Weeks 1–3 retain their original custom orders. For Weeks 4–12, edit the lists of slide IDs in the route file. Breaks are unnumbered. Material outside the class list follows the appendix divider.
- The Week 11 route leaves presentations and discussion time flexible. Allow 12 minutes to present and 3 minutes for questions per team, plus changeovers. Adapt the briefing to the team count.
- A website render uses Python 3 with the standard library for `_search-index.py`. This formats formula snippets in `search.json` without changing the equations in the lessons.
- After changing a lesson, check normal reading, search, slides and the corresponding Review pages. Confirm old links, both phone and desktop views, and the worked examples used by group exercises.
