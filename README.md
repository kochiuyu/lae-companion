# LAE Course companion site

Companion website for a 12-week low-altitude economy course.

**Live site:** <https://kochiuyu.github.io/lae-companion/>

## What is on the site

- **Orient:** primers, course overview, how to use the site, common questions, key numbers
- **Teach:** one page per week (Weeks 1–12) with a reading view, class slides, optional material and practice questions
- **Review** includes the illustrated technology guide, formulas, tables, figures, readings and self-check quizzes
- **Official facts:** glossary, official status, companies and sectors
- **Updates:** government news, business news, use cases, timeline

The Official facts and Updates pages are a dated evidence desk, not a second textbook. Each page shows an "as of" date.

## Build

Built with [Quarto](https://quarto.org/) (`quarto preview` to preview, `quarto render` to build). A push to `main` deploys to GitHub Pages through `.github/workflows/publish.yml`.

## Illustrated technology guide

[How the technology works](https://kochiuyu.github.io/lae-companion/technology.html) is an optional route under Review. Readers can join it from the newcomer guide or from [Technology on the home page](https://kochiuyu.github.io/lae-companion/index.html?activity=technology#examples). The eight Orient steps stay in order.

- Follow two fictional trips across Hong Kong harbour. Pictures 1–10 cover the aircraft, flight, instruments, traffic, electricity and the ground stop.
- [Pictures 11–20](https://kochiuyu.github.io/lae-companion/technology.html#parcel) follow parcel delivery, packing, wind, traffic services, clocks, mapping, privacy, the electricity meter, charging speed and battery swaps. Open a question under a picture for a second diagram, explanation and sources.
- Try a [brushless motor](https://kochiuyu.github.io/lae-companion/technology.html#motor), a [wing in a wind tunnel](https://kochiuyu.github.io/lae-companion/technology.html#wing) and [two chargers on one supply](https://kochiuyu.github.io/lae-companion/technology.html#chargers). The battery, stand timetable and two-charger example use the same extra hover time.
- Explore how [roll begins](https://kochiuyu.github.io/lae-companion/technology.html#balance), [distances locate a receiver](https://kochiuyu.github.io/lae-companion/technology.html#position), [one cell limits a battery](https://kochiuyu.github.io/lae-companion/technology.html#cells) and [pad and stand numbers limit capacity](https://kochiuyu.github.io/lae-companion/technology.html#capacity). These optional experiments include a smaller printable explanation.
- Choose **A–Z** for the [picture dictionary](https://kochiuyu.github.io/lae-companion/technology.html#words). Selecting a term opens the relevant illustration. Choose **Enlarge** to magnify a picture, then **Controls** to keep experimenting. Drag to pan or press an arrow key. Use + or − to zoom, 0 to fit the picture and Escape to return.
- [20 picture questions](https://kochiuyu.github.io/lae-companion/technology.html#check) give feedback for every answer and offer a return trip to the relevant picture. Answers stay on the current page until the reader resets or reloads it.
- [Classroom view](https://kochiuyu.github.io/lae-companion/technology.html?view=class#aircraft) opens the main journey for a group. Use Page Down to reveal the explanation and advance, Page Up to go back, D for the second diagram and Q for a QR code linking to the reading. The picture menus include seven **Experiments**. Press E to try the experiment for the current picture and return when finished. Page Down changes one setting at a time, and R explains the result. A, B and C select answers in the quiz. Escape closes the active view. For a direct classroom example, open the [two-pad experiment](https://kochiuyu.github.io/lae-companion/technology.html?view=class#capacity). The visitor’s phone needs internet access for the QR links.

### Technology in the slides

[Choose a demonstration](https://kochiuyu.github.io/lae-companion/technology.html#class-tech) or look for **(H)** in the slide menu. The 21 demonstrations open over existing slides. The teaching order, addresses and print sequence stay the same.

- **H** opens the demonstration. Use the drawing and its controls, or press **Page Down** to follow a comparison, pose a question and reveal the answer. **Page Up** steps back.
- For pictures 11–20, **D** opens a worked close-up. **P** opens a separate practice question. Choose **A**, **B** or **C** for feedback. Both views are optional. **Esc** returns to the same settings, then to the same slide.
- **Q** displays a QR code. Students get a fresh copy of the activity, guide picture or practice question on the public site. They need internet access for that link. Their choices stay on their own device.
- Edit the slide pairings and teaching prompts in `_tech/lessons.json`. The diagrams and questions come from the guide, with calculations shared through `assets/flight-models.js`. Leave the existing `?tech=payload` link for the drone cutaway. The separate packing example uses `?tech=packing`.

The aircraft, rooftop, vertiport layout, equipment settings and schedules are teaching examples. They do not specify an approved service, aircraft performance or operating procedures. The engineering sources sit beside the drawings. Rebuild with the ordinary Quarto command after editing `technology.qmd`, the inline SVG generators under `_tech/` or the matching `assets/study-technology` stylesheet and script. The path-specific QR data in `_tech/codes.json` is for the published GitHub Pages address.

## Study on the website

- [Try a delivery](https://kochiuyu.github.io/lae-companion/#delivery) and change the van journey. The two routes tie when the van takes 12 minutes. Use the week chooser to open a lesson, a specific model, its slides or its self-check.
- [Find a worked example](https://kochiuyu.github.io/lae-companion/?topic=CASK#examples) by keyword, week or type. Try “CASK”, “competition” or “carbon”. A result opens the model, question or walkthrough in the lesson. **Search all pages** carries the same words into the course search.
- [Choose a weekly challenge](https://kochiuyu.github.io/lae-companion/index.html?activity=challenge#examples). Each of the 12 questions has three starting values. Work through two calculations, decide what to do and compare the outcomes. All figures are classroom examples.
- Complete the eight Orient pages in order. The last page has ten video checkboxes. Only explicit ticks are stored in this browser. A student can clear those ticks and immediately undo the change.
- Each weekly reading opens with a guided diagram. Follow **Try in the notes** for the interactive models, or open the practice questions and reveal one calculation at a time. **Open slide** keeps the lesson in memory. Close the slide to return to the same example, or choose **Read** to go to its source.
- The five Review pages share a week filter. Examples include [Week 4 formulas](https://kochiuyu.github.io/lae-companion/formulas.html?week=4), [Week 3 figures](https://kochiuyu.github.io/lae-companion/figures.html?week=3) and [main readings](https://kochiuyu.github.io/lae-companion/readings.html?list=main). Search terms typed into a filter stay on the page. Self-check answers are kept only while the page is open.

### Try an interactive diagram

Orient and each of the twelve weeks have two questions that you can explore by moving part of the picture. Go to [Interactive diagrams in Figures](https://kochiuyu.github.io/lae-companion/figures.html#interactive) to choose one, or [find a diagram by topic](https://kochiuyu.github.io/lae-companion/index.html?activity=diagram#examples).

In [Week 4](https://kochiuyu.github.io/lae-companion/week-04.html#diagram-revenue), compare the discount on the original tickets with the receipts from extra sales. Drag the corner of the rectangle, move a slider or select a plus or minus button. With a keyboard, focus a slider and use the arrow keys. Choose **Read the diagram** for help interpreting the drawing. **Show answer** sets the worked values. Choose **Compare** to change one assumption, **My settings** to recover your own values or **Reset** to start again. **Try a new question** gives you a different problem to solve. The last link takes you to the companion example. Values stay on the current page.

For a class, choose **Project**. In the slide list, look for **(V)** and use **Explore** or press **V**. The title and summary slides also have links under **Notes**. The [Week 11 timetable](https://kochiuyu.github.io/lae-companion/week-11.html?present=1&teach=1&slide=weak-vs-strong-evidence-visual-1&diagram=timetable) is a good place to start.

- **Page Down** reveals the current result, a hint, the worked answer and one change to the problem. The next press returns to the same slide. **Page Up** retraces the steps. **Esc** leaves the open view.
- **Q** shows a QR code linking to the original exercise on the public website. The class can try it independently with internet access. Press **Q** again to resume where you left off. No student answers or teacher settings are sent.
- Diagrams use classroom assumptions. In print the original illustrations and slide sequence are retained.

### Follow one route through the course

[Harbour Air Mobility](https://kochiuyu.github.io/lae-companion/overview.html#harbour-air) is a fictional shuttle from Hong Kong International Airport to Central. Each week builds on one earlier decision. **Route case** opens that week's question. Read the stated assumptions, predict the result and try another setting. Other examples are independent exercises. The five-seat aircraft in [Week 3](https://kochiuyu.github.io/lae-companion/week-03.html#seats-in-flight) illustrates a different cost question from the four-seat shuttle.

For a large display, choose **Project case** or **Project example**. Use the arrow keys or Page Up and Page Down to change the assumption. Press **A** to reveal the result and **Esc** to return. These views are also available in **Notes** on the corresponding slides. No extra slide numbers are needed.

The optional **Terms in this lesson** panel gives short, contextual definitions before the main reading. Edit the page lists and definitions in `_terms.py`. For example, the Week 2 meaning of ATC is average total cost, while the Week 5 aviation reference uses air traffic control. These panels work without a connection and stay outside the slide sections.

To edit this material, keep `_harbour.json`, the calculations in `assets/study-harbour.js` and the lesson in agreement. The JSON holds the weekly assumptions, transfer questions and additional examples. The build uses `_harbour.py` from `_study.py` to insert the material in each lesson and index it for search. The page styles live in `assets/study-harbour.css`. Keep existing section IDs when revising text and copy updated diagrams and teaching tables to `figures.qmd` and `tables.qmd`. Check the slide reference numbers after moving links in a lesson.

### Share a challenge with the class

Choose **Challenges** under **Study by topic** and select the **QR codes** button for a week. [Week 3 classroom view](https://kochiuyu.github.io/lae-companion/index.html?activity=challenge&board=3#examples) gives three groups the same flight with two, three or four tickets sold. Ask for a prediction. Students scan their own code or select the starting value below it. The opening view gives the starting values without revealing any answers. Student responses and marks stay on their own devices.

- Select a code or press **1**, **2** or **3** to enlarge it. Use **Esc** to return to all three and **Esc** again to close. Choose the week from the list or use **Page Up** and **Page Down**.
- Select **Work together** or press **W** to run all three cases on the projector. **Page Down** reveals each result or moves to the next question. Use **Page Up** to go back and **Esc** to return to the codes. The same controls work in the downloaded edition. Shared links always start at the codes, even after a reveal.
- The codes are drawn locally, with no third-party QR service. Scanning requires internet access. In the downloaded edition, selecting a value opens the local lesson.
- Each matrix in `assets/study-qr.js` represents the public URL ending in `week-NN.html#challenge`, `#challenge-b` or `#challenge-c`. Changing the host or these permanent URLs requires new matrices. The figures and labels come from the lesson data, so numerical edits do not change a code.

### Practise and discuss

**Work it out.** Orient and each of the twelve weeks have an illustrated question inside the reading. Try [the market share grid](https://kochiuyu.github.io/lae-companion/week-02.html#explore-matches) or [the charter timetable](https://kochiuyu.github.io/lae-companion/week-11.html#explore-timetable). Pause before the fourth step, ask for a prediction and open **Check your answer**. **Open slide** starts the same question in class. In Teach mode, press Page Down for each step and once more to show the answer. Page Up returns to the question.

**Read a table.** The [table collection](https://kochiuyu.github.io/lae-companion/tables.html) has 106 questions. Hide a column and recover the missing entries. Then open the question under the table to compare the reasoning. The lesson link takes you to the assumptions behind the numbers.

**Try a calculation.** The 117 worked questions accept a number or a fraction. Use the unit beside the field. For example, in a field labelled HK$ million, enter `2.5`, `HK$2.5m` or `HK$2,500,000` for the same amount. Enter a percentage as `25` or `25%`. Use **Hint** before revealing the working. **Practice** marks which questions to revisit.

**Check your reasoning.** Each self-check choice has its own explanation. Open the short follow-up to test the idea, or expand **Course explanation** for the original answer. **Retry missed** lets you revisit mistakes without clearing the other questions. Work and marks stay on the open page. No scores are submitted or saved.

**Use one example with three groups.** In Week 3, offer four seats over 10 km at a fixed cost of HK$1,200. Give each group a link for [two passengers](https://kochiuyu.github.io/lae-companion/week-03.html#challenge), [three passengers](https://kochiuyu.github.io/lae-companion/week-03.html#challenge-b) or [four passengers](https://kochiuyu.github.io/lae-companion/week-03.html#challenge-c). Ask which figure stays fixed as sales increase. Each group can open the comparison after making its decision. Changing the case preserves the work in the others while the page stays open.

### Maintaining the reading tools

After the search index is generated, `_study.py` adds the reading tools to Home, Orient, Teach and Review. It reads the existing lesson cues, generates the matching reference links and adds a content hash to each script and stylesheet it manages. Run a full render after changing a cue, formula link or review item. Keep the original HTML and slide IDs as the fallback for direct links and printing.

- `_diagrams.json` pairs each interactive example with its original reading target and slide. The `code` field encodes the full public reading URL, including `#diagram-` and the example ID. If a destination moves, regenerate its QR code (version 5, error correction M, byte mode, no border, 37 by 37 bits in row order, seven zero bits at the end, then base64). The display adds the four-module border. Decode the resulting symbol and test the URL.
- The SVG helpers are in `assets/visual-ink.js`. Edit the questions, controls, answer settings and diagrams in `assets/visual-journeys.js` for Orient through Week 6 or `assets/visual-decisions.js` for Weeks 7 to 12. Keep the control limits, labels and on-screen grips consistent. Check the initial, answer and comparison settings against the written reasoning. The reading, collection, presenter and keyboard behaviour share `assets/study-visual.js` and `assets/study-visual.css`.
- Match each entry in `_practice.json` to the original week and worked slide. Use a string for the target so trailing decimal places are retained. Use `round` only when the displayed precision is intentional. Check the unit, sign and common errors against the working before publishing.
- Each `_choices.json` entry matches a self-check ID and the original key. Include four distinct explanations and either a related worked question or a short application. Check it on both the weekly page and the combined quiz page.
- The three settings and reading link for each challenge live in `_cases.json`. Check the inputs against the calculation and decision in `assets/study-cases.js` and the drawing in `assets/study-case-art.js`. Preserve the links ending in `#challenge`, `#challenge-b` and `#challenge-c` for the first, second and third settings. Look at ties and boundary cases as well as the numbers.

The files in `assets/study-*` share the slide models in `assets/experiments.js` and `assets/scenes.js`. To add a model, give its cue a unique `lab` within the week and add a short link label to `modelNames` in `assets/study.js`. In the reading the address is `#try-<lab>`. For a worked cue the corresponding address is `#practise-<slide-id>`.

When a prompt leaves its subject implicit, add the relevant search terms to `subjects` in `assets/study-home.js` under its example ID. General abbreviations and alternate spellings belong in `assets/study.js`. After a Quarto upgrade, check that **Search all pages** opens the search panel with the student's words and that Escape returns focus.

Equations use KaTeX from `_vendor/katex-0.19.3` with its MIT licence. This is the same renderer as the offline classroom edition. The build unpacks the WOFF2 fonts from its CSS and serves them locally on demand. To update it, use the matching licensed JS, CSS with the WOFF2 data included and licence, change `MATH` in `_study.py`, then check the lessons, reference pages and projected equations together.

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

Each four-step comparison has a `scene` drawing and an `inline` link label on an existing projection in the lesson. Keep its four `path` entries, illustration stages and final `check` or `work` in sync. For a calculation that also serves as a walkthrough, `practiceTitle` distinguishes the numerical question in the topic list. The rendered lesson, search and slides use the same projection data. Keep the illustration key and slide address stable.

The expandable questions in `tables.qmd` use `details.reason-about-table`. Check the corresponding weekly table before changing a number. A good question asks which assumption changes a decision or which two quantities should be compared.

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
