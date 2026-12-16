# 04 · Study & exams

For anyone studying next to a full-time job. The job here is not motivation, it's arithmetic:
how many pages, how many days, what gets cut.

## Exam date → reverse calendar

```
My exam is on {date}, {N} subjects, {total} pages of material, and I can realistically study
{hours} hours a week. Build a reverse calendar from the exam date back to today:
which chapter on which day, how many pages per session, when the first full review round lands,
and where the slack days are. Put it in a table with columns: date, subject, material, pages,
minutes. No prose. If the numbers don't fit, say so on the first line and tell me what to cut.
```

## The 3-day sliding plan

```
Give me today, tomorrow and the day after as a table: date, study block (time), material,
pages, review material from two days ago. Only the table — no commentary. Each morning,
regenerate it from what I actually finished, not from what I planned.
```

*The sliding window is what makes a plan survive contact with a bad week.*

## Blank-page recall

```
Quiz me on {topic} using blank-page retrieval. Ask one question at a time, wait for my answer,
then tell me what was wrong or missing in one sentence and what the textbook answer adds.
Do not give me the answer before I try. After 10 questions, list the three things I got wrong
in a form I can paste into my error log.
```

## Error log

```
Add to my error log: {what I got wrong}. For each entry keep: the question, my wrong answer,
the correct answer, the reason I got it wrong (didn't know / misread / forgot / guessed), and the
date I should retry it. Then tell me what to retry today — anything from 3, 7 or 21 days ago.
```

## Chapter sprint

```
I have {minutes} minutes and {pages} pages of {subject}. Break it into three segments with page
targets and a 2-minute checkpoint after each. At the checkpoint, ask me two questions from the
pages I just read. If I miss both, we go back rather than forward.
```

## Cumulative review scheduler

```
From my study plan, build a spaced-repetition schedule for the whole syllabus: each topic appears
at day 1, 3, 7, 21 after first study, and every 21 days after that until the exam.
Output as one table: date, topics due, minutes needed, running total of minutes that week.
Flag any day that goes over my daily limit.
```

---

**Starter stack:** [Pickle](https://pickle.com/i/TSFW8P22NVNQ) (invite link) for the daily table and the voiced recall drills. *(Disclosure: [STARTER-STACK.md](STARTER-STACK.md).)*
