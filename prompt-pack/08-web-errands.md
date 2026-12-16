# 08 · Web errands

These are for an assistant that can actually open a browser and work a site, not just tell you
how to. The pattern is the same every time: state the goal, the constraints, what it may decide
alone, and what must come back to you first.

## The pattern (reuse this shape everywhere)

```
Goal: {what done looks like}.
Constraints: {budget, dates, account, must-not-do}.
You may decide alone: {ordering of options, which page to start from, retries}.
Bring back to me before: {spending money, submitting personal details, anything irreversible}.
Report at the end: the exact terms you got, the confirmation number, and anything you couldn't verify.
```

## Compare three plans with real terms

```
Compare {A}, {B}, {C} on their actual current terms, not the marketing page: price after the
intro period, what's included, what's capped, cancellation window, and the catch in the small print.
Put it in one table with a "source + date checked" column for each number. If one of them won't
show a price without signing up, say that rather than guessing.
```

## Fill a long form from my profile

```
Open {site} and fill {form name} from my saved details. Leave anything that asks for a company name,
a work address or a national ID blank and tell me — don't fill those from inference.
Show me the completed form for review before you submit, then give me the confirmation.
```

## Book or cancel with constraints

```
Book {thing} for {date/time window}. Constraints: {price ceiling}, {location}, {flexibility}.
If nothing meets all of them, don't book — come back with the two closest options and what each
one costs me in trade-off. If you have to pay, stop and show me the total including fees first.
```

## Download the document I'm owed

```
Log in to {site}, find the {month} statement / receipt / certificate, and download it.
If it's behind a verification code, tell me what's on screen and wait. Give me the file when
you have it, and tell me which page it came from in case I need it again.
```

## Price watch

```
Watch {product} at {URL} and tell me if the price drops below {price} or if it goes out of stock.
Check once a day, not more. When it changes, message me with the new price, the date, and the
link — don't buy it. I'll decide.
```

## Renew-or-cancel sweep

```
Go through my subscriptions and list every one that renews in the next 30 days with the amount,
the date, and how to cancel. Sort by amount. For each one I've told you I don't use, cancel it
and give me the confirmation. For the rest, give me the decision date — the last day I can act.
```

---

**Starter stack:** [Pickle](https://pickle.com/i/TSFW8P22NVNQ) (invite link) — the whole collection depends on an assistant that can actually work a site, not describe how you would. *(Disclosure: [STARTER-STACK.md](STARTER-STACK.md).)*
