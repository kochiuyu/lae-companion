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

Each weekly page has a **Present lesson** button. The browser builds its slide view from that page's sections, figures, tables and calculations, so the Quarto page is the teaching source. **Notes** shows the corresponding full reading content on the same screen. Use Previous/Next, the slide menu, arrow keys, Page Up/Down or Home/End to move. **Read this section** returns to the source section. Full screen and a landscape Print slides view are available. A URL such as `week-01.html?present=1&slide=one-completed-mission` opens a specific slide.

The same controls work for the Orient briefing. The earlier Beamer PDFs are archive copies. The website works as a reading companion without JavaScript.

### Updating a class

Edit the lesson in `week-NN.qmd`. The prompt, debrief and any follow-up belong together in `.lesson-exercise`. Keep its `data-slide-id` stable so a saved presentation link still works. Link an input table with a reading anchor and `data-slide-ref` for its slide. The deck adds the current number and provides a way back to the task.

- `_presentation.html` loads `assets/presentation.js`, `assets/presentation.css` and the teaching order in `assets/class-routes.js`. Weeks 1–3 retain their original custom orders. For Weeks 4–12, edit the lists of slide IDs in the route file. Breaks are unnumbered. Material outside the class list follows the appendix divider.
- The Week 11 route leaves presentations and discussion time flexible. Allow 12 minutes to present and 3 minutes for questions per team, plus changeovers. Adapt the briefing to the team count.
- A website render uses Python 3 with the standard library for `_search-index.py`. This formats formula snippets in `search.json` without changing the equations in the lessons.
- After changing a lesson, check normal reading, search, slides and the corresponding Review pages. Confirm old links, both phone and desktop views, and the worked examples used by group exercises.
