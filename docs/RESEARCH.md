# Leading indicators — verified research notes

Candidate sources that might predict skill hiring demand *before* it appears in job
postings. Every endpoint below was called live; counts are real observed responses,
independently re-verified rather than taken on trust.

**Status:** research only. Nothing here is wired into the index.

---

## The binding constraint (read this first)

**Our limit is hiring history, not indicator history.** EDGAR offers 25 years, EU TED
10, GitHub effectively unlimited. Our hiring ledger is **22 months**.

To test whether something leads by 2–4 quarters you need hiring history substantially
longer than the lead itself, or there are only a handful of overlapping observations per
skill and no indicator can be told apart from noise however good it is.

So the highest-value next move is **extending the Hacker News backfill backwards** — the
threads run to 2011, so 60+ months is free — not adding a fifth indicator. Doing it the
other way round means building on an untestable signal.

---

## Tier 1 — worth building

### SEC EDGAR full-text search
`https://efts.sec.gov/LATEST/search-index?q="TERM"&startdt=YYYY-MM-DD&enddt=YYYY-MM-DD`
Keyless. Requires a descriptive `User-Agent`. Count at `hits.total.value`. History to 2001.

Verified quarterly counts:

| | 2024 Q1 | 2025 Q1 | 2025 Q3 | 2026 Q1 |
|---|---|---|---|---|
| Model Context Protocol | 0 | 1 | 26 | 40 |
| AI agents | 4 | 110 | 225 | 436 |

Companies describing commitments to investors before they staff them. Denominator for
share-normalisation: `https://www.sec.gov/Archives/edgar/full-index/{year}/QTR{n}/form.idx`.
Coverage ~13/25 skills. Expected lead 2–4 quarters.

### GitHub repos by topic × creation month
`https://api.github.com/search/repositories?q=topic:mcp+created:2026-05-01..2026-05-31&per_page=1`
Keyless, `total_count`. 10 req/min unauthenticated, 30/min with a free PAT.

Verified `topic:mcp` (MCP launched Nov 2024):

| 2024-06 | 2024-12 | 2025-05 | 2026-05 |
|---|---|---|---|
| 29 | 169 | 724 | 7573 |

The inflection lands in the right month — a clean natural experiment for calibrating
lead time. Repo *creation* is a human act, unlike downloads. Coverage ~22/25 skills.

**Tested 2026-09-15 and rejected.** See the results table below.

### Conference programmes
The sched.com JSON API is key-gated and robots-disallowed; the **`.ics` feed is public
and permitted**. `https://kccncna2025.sched.com/all.ics` — verified 542 sessions, each
with a track category, giving a per-skill series directly (AI+ML 39, Platform
Engineering 35, Security 21).

- KubeCon 2021→2026 · FOSDEM `https://fosdem.org/{year}/schedule/xml` 2013→2026 (13 years)
- pretalx `https://pretalx.com/api/events/` — 732 events, 2018→2027
- Exclude `SOLUTIONS SHOWCASE` — that's paid sponsor placement, not signal.

Schedules are retrievable ~3 months ahead (measured via Wayback first-snapshots, *not*
the 6–12 months assumed). The mechanism is longer — a talk published in month M was
proposed around M−2 by someone already deep in the topic at M−4 — but that is a
hypothesis to test, not an assertion.

**Built 2026-09-16, differently from the plan above.** Per-event `.ics`/sched.com feeds
give session-level counts but only for the handful of franchises worth hand-listing —
too narrow a base for 64 skills. `tech-conferences/conference-data`
(github.com/tech-conferences/conference-data, the dataset behind confs.tech) trades that
session-level detail for breadth: one JSON file per topic per calendar year, hundreds of
recurring conferences, no key, no per-request rate limit. The signal collected is
**conferences held that month in a topic's category, as a share of every conference the
source recorded that month** — coarser than a talk count (a 3-day, 80-session event
counts once) but real, dated, and collectible for 17 of 64 skills across all 84 months
(Sep 2019 → Aug 2026) in under two minutes of collector runtime. `server/collectors/
conference-programmes.ts`, `scripts/conference-programmes.ts`
(`npm run conference-programmes`), `data/conference-programmes.json`.

**Tested 2026-09-16 and rejected — the closest miss so far.** See the results table
below: hold-out +0.091, 82% of splits positive, only **8.8%** of shuffled nulls beating
it — better (lower) than any other candidate tested, EDGAR included. It still misses the
pre-specified bar (real median needs to clear +0.1), so the pre-registered rule says
reject, and the rule is followed even though the miss is narrow.

**Re-run 2026-11-05 on 74 months: weaker.** +0.054, 17.0% of nulls beating it. Three
runs separate the causes. The old 72-month ledger reproduces +0.091 and 8.8% exactly, so
the method did not change. The re-read 72 months alone (with the archive drift) give
+0.096 and 7.2%, so drift is not it. The drop comes from the two new hiring months. At
the chosen 9-month lag they pair with December 2025 and January 2026 conferences, and 16
of those 17 pairs show the conference count falling to zero. The source records 5
conferences in January 2026, against 16–19 in every earlier January, and 19 in December
2025, the lowest December it has. A refetch on 2026-11-05 returned identical counts, so
the thin patch is in confs.tech's data, not in our collection. Whether January 2026 was
a real lull or the dataset is still catching up cannot be told from here. Either way the
verdict does not move, and the pattern now matches Wikipedia's: a near-miss that fades
as months are added.

Unlike GitHub topic-creation below, this candidate's own collector already stores share
per 1,000 rather than per 10,000 specifically so the growth step's under-1 floor would
not quietly drop its quiet months (see `shareOf()` in `server/collectors/
conference-programmes.ts`). There is no rescale thread pending for conference programmes
— the pre-registered retest in [`docs/PREREGISTERED.md`](PREREGISTERED.md) is for GitHub
topic-creation, where that check actually was run.

---

## Tier 2 — usable with caveats

| Source | Endpoint | Caveat |
|---|---|---|
| **GitHub Innovation Graph** | `raw.githubusercontent.com/github/innovationgraph/main/data/topics.csv` | Official GitHub data, `num_pushers` per topic per quarter, 2020Q1→2026Q1. Best coverage of anything. But 3–5 month publication lag plus quarterly granularity eats most of the lead. Zeros are **censored, not zero**. |
| **EU TED procurement** | `POST api.ted.europa.eu/v3/notices/search` | Keyless, 10+ years. Kubernetes 2016=0 → 2025=317. Genuinely independent of US/English sources. Rate-limited. |
| **Coursera catalogue** | `api.coursera.org/api/courses.v1?fields=name,slug,startDate` | 23,773 courses; `startDate` is a stored field, so one crawl reconstructs a retroactive launch series. Survivorship bias undercounts older months. |
| **Wikipedia edits / article creation** | `wikimedia.org/api/rest_v1/metrics/edits/per-page/...` | Editing is a stronger commitment than reading, and a different population from the pageviews we already use. Article creation dates MCP to 2025-04-14. Tiny N. |
| **USAspending** | `POST api.usaspending.gov/api/v2/search/spending_by_award_count/` | Back to 2008, but **policy-driven not market-driven** — the zero-trust ramp tracks a federal mandate. ~8/25 skills. |
| **arXiv** | `export.arxiv.org/api/query?...` (https, not http) | Rich for ~10 research-native skills, **zero** for Apache Iceberg. Normalise against total submissions. |
| **crates.io dump** | `static.crates.io/db-dump.tar.gz` | The only source with both package creation *and* dependent-count growth with full history. Rust only. See the contamination warning below. |
| **ClickHouse playground** | `play.clickhouse.com/?user=play` | 11.1bn GitHub events, 2011→present, sub-second. Backtesting only — inherits the firehose collapse below. |

---

## Traps found — each would have manufactured a fake signal

**Substring collisions.** Naive matching for `RAG` in the FOSDEM 2026 programme gives
**464** hits; word-boundary matching gives **6**. The rest are *sto**rag**e*,
*f**rag**ment*, *d**rag***. A 77× inflation. Word boundaries and a per-skill stoplist are
mandatory before any regression.

**APIs answering a different question than the one asked.** EDGAR does not error on
malformed dates — it silently returns the **all-time** count. Kubernetes all-time =
1307; Kubernetes 2025 Q1 = 47. A first run returned an identical number every quarter
and looked like plausible flat data. Always assert the series actually moves. This is
the same class as Algolia ranking by relevance when we wanted recency.

**Name collisions.** `Terraform` in EDGAR returns 3,642 — TFC Thornton Oil LLC, bond
funds, real-estate entities. `"HashiCorp Terraform"` returns **4**. `dbt` hits the
10,000 cap on unrelated text. `DuckDB` returns 0 all-time.

**Secular platform inflation.** GitHub repo creation rises for everything. Control topic
`php` grew +71% from 2024-03 to 2026-03; `kubernetes` grew +257% over the same window.
Kubernetes does show real excess growth — but most of any raw series is platform drift,
and it has to be removed against both total repos created and a basket of control topics.

**Package creation is no longer purely human.** Testing the "creation beats downloads"
hypothesis on crates.io: new crates per month went 3,111 (2025-01) → 16,082 (2026-05),
and *every* keyword inflated in lockstep — including inert ones like `async` and
`embedded`. Agents publish packages now. It survives only as share-of-total: `llm` went
0.11% → 4.4% while `async` stayed flat at 1.2%. **Never use raw counts from any package
registry after 2025.**

**Non-stationary history.** Re-running the same historical GitHub search returns a
*different* number later — deleted repos leave, topics get applied retroactively.
Snapshot on collection; never assume a backfill reproduces.

**A thread that is still filling.** *(added 2026-11-04)* The November 2026 hiring thread
had 228 posts two days after it went up; October finished with 386. The archive returns
it without complaint, and a share per 1,000 posts hides the small count, so a half-full
month reads like a full one. It would also have triggered the pre-registered retest on a
month nobody had finished posting to. The backfill now skips any thread under 28 days
old and names it (`settledThreads` in `server/backfill-guard.ts`).

---

## Rejected — do not re-research

| Source | Why |
|---|---|
| **Stack Overflow** | Platform collapse. `python` questions in June: 20,703 (2021) → 246 (2026). A 99% denominator collapse swamps any per-skill signal, and the new skills have no tags at all (`mcp` = 0). Tempting and completely dead. |
| **GH Archive (recent)** | The public event firehose is dying — global WatchEvent 6,206,143 (2025-01) → 79,895 (2026-07). Unusable for the recent ~12 months; fine for backtesting to 2025-05. |
| **Patents** | Structurally disqualified: publication is 18 months after filing, grant 2–4 years. The filing date is in the data but unobservable until years later — a lagging indicator wearing a leading indicator's clothes. |
| **Companies House (UK)** | No full-text search across filed accounts, and most UK companies file abridged accounts with no narrative. Not an EDGAR equivalent. |
| **Docker Hub** | Single cumulative counter, no time series. Mostly CI traffic — the npm failure mode. |
| **pypistats** | Only 180 days of history. |
| **Homebrew analytics** | Fixed trailing windows only, no retrievable history. |
| **VS Code Marketplace** | Undocumented internal API (ToS-risky) and cumulative snapshots. |
| **Libraries.io / ecosyste.ms** | Dependent counts are current snapshots; no bulk export, no keyword aggregate. |
| **Reddit / Meetup / Discord** | No retrievable historical counts. |
| **Google Books Ngram** | Corpus stops at 2019 — before the skills we track existed. |
| **SEC Form D** | Zero results; it's a checkbox form with no free-text technology description. |
| **Earnings transcripts, Crunchbase, Dealroom** | Paywalled or no free historical access. |
| **Certification launches** | No machine-readable source. The Wayback workaround is unreliable — slug renames reset the apparent date (dated CKA to 2019; it launched 2016). Qualitative only. |
| **Stock indices (FTSE 100)** | No per-skill resolution — one number describing the whole economy. The per-technology signal in public-company data lives in the **text of filings, not the share price**. |

---

## Labour-market signals — and a hypothesis partly refuted

**The salary-premium idea is weaker than it sounds.** Computed directly from the Stack
Overflow Survey (US respondents, n=5,079, median $150k): Terraform +23.3%, Kubernetes
+20.0%, Go +17.6%, Rust +7.0%, Python +0.0%.

The premiums are real. They are also **strikingly stable** — Terraform ran
+26/+21/+20/+21/+23 across 2021–2025. A slow-moving level is not a leading indicator.
The theory was that pay moves before headcount; the data says pay for a given skill
barely moves at all.

Measured confound, not assumed: high-premium respondents report 26–32 technologies
against a median of 18, and 15 years' experience against 14 — they are senior
polyglots. Matching on a 5–15 year experience band shrinks the premium without killing
it (Terraform +23.3 → +18.2).

**A correction worth recording: Adzuna's `/history` caps at 12 months.** The commonly
repeated claim that it offers 24+ is wrong. Verified against Adzuna's own spec at
`https://api.adzuna.com/v1/api-docs/adzuna` (33 KB, public): the `months` parameter
maxes at 12 and there is **no date, from, to or offset parameter of any kind**. It fails
our 24-month bar today and only clears it after a year of self-collection.

### The gap in our own method

`https://raw.githubusercontent.com/hiring-lab/job_postings_tracker/master/US/job_postings_by_sector_US.csv`
— CC BY 4.0, keyless, verified: 210,674 rows, with a **Software Development** index
daily from 2020-02-01 to 2026-08-21 (Feb 2020 = 100).

It went 233.8 at the 2022 peak → 65.2 in Aug 2025 → 74.6 now. **Our share-per-1,000
measure cannot see any of that.** Counting share was the right fix for thread-size
noise, but it made us blind to whether the whole market is expanding or contracting — a
skill holding share in a market that halved is not holding demand. This is the control
series the ledger currently lacks, and it is one CSV.

| Source | Verdict |
|---|---|
| **Stack Overflow Survey** | `github.com/StackExchange/Survey/raw/refs/heads/main/packages/archive/2025/results.csv` — keyless, 2011→2025, 140 MB. Annual only. Vocabulary churn is severe: Kafka dropped in 2025; WebAssembly, Flink, dbt, Iceberg and eBPF never appear. |
| **Indeed Hiring Lab** | Recommended as **control/denominator**, rejected as per-skill — its 44 categories are occupational sectors, none resolve to a technology. |
| **HN salary disclosures** | Free upside in data we already hold, but only 11–19% of posts disclose pay: 4–21 figures per skill per month. Quarterly and only for the ~8 highest-frequency skills. Tokenisation warning: bare "Go" matched 254 posts vs "Golang" 9. |
| **ITJobsWatch** | The best data — per-skill contract day rates, permanent salaries and volumes on one taxonomy, with MCP as a clean natural experiment (0→18→131 postings, £475→£600 day rate). **Blocked on two counts:** no API or bulk download (HTML parsing only), and CC BY-NC-SA — NonCommercial plus a ShareAlike term that is viral onto derived data, which conflicts with this MIT repo. |

**Rejected:** CEDEFOP Skills-OVATE (rolling 4 quarters only; granular data needs research
accreditation), USAJOBS (current openings only, federal-only), O*NET (years-lagging —
Kubernetes was added only recently despite being mainstream since 2018; ~6/25 coverage),
BLS/JOLTS, Eurostat and ONS/NOMIS (deep and free but SOC/NAICS only — no per-skill
resolution, ever), Upwork/Fiverr/Toptal and freelance marketplaces (approval-gated or
crawling explicitly forbidden), time-to-fill (no free per-skill source; the one credible
US series, FRED `DHIDFHDMII`, stopped in 2018). Lightcast Open Skills is a taxonomy
rather than demand data — keep it only as a name-normalisation dictionary so
`k8s`/`Kubernetes` and `Go`/`Golang` collapse correctly.

### Cheap wins on the Adzuna key we already have a slot for

`server/collectors/adzuna.ts` currently calls `/search` for a current count only — a
snapshot with no history. Three additions, ~125 calls/month against a 2,500 free limit:

1. `/jobs/{country}/history?what={skill}&months=12` — a monthly offered-salary series,
   12 months deep immediately.
2. `contract=1` / `permanent=1` on `/search` — contract share per skill. Contract demand
   moves before permanent hiring.
3. Two `max_days_old` calls (7 vs 60) — a vacancy-staleness ratio, a usable time-to-fill
   proxy given the real series is dead.

Attribution ("The Adzuna API") is required, and their free tier covers personal
research — worth a look at the terms before any commercial use.

---

## Tested since — results

| Candidate | Outcome |
|---|---|
| **GitHub topic-creation** | **Rejected.** 64 skills × 84 months, share per 10,000 repos created that month. Hold-out +0.076, with 95% of splits positive, so the link is consistent. (On 74 months: +0.078, 11.0% of nulls beat it, lag still 0.) But 13.8% of shuffled nulls beat it, and the chosen lag is 0 months: it moves with hiring, not ahead of it. A check run after seeing that: rescaling so months under 1 per 10,000 are not skipped gives lag 3, +0.081, and 1.0% of nulls beating it. That beats the null, but it explains under 1% of hiring movement and was not named in advance. Re-tested on fresh data with the method fixed in advance in [`docs/PREREGISTERED.md`](PREREGISTERED.md) (2026-09-16). **Ran 2026-11-04 on Sep and Oct 2026: r +0.023 across 115 skill-months, 26.3% of 2,000 shuffled nulls beat it → DOES NOT SURVIVE.** Rejected on fresh data too. |
| **SEC EDGAR** | **Tested, weak.** 14 skills × 84 months, share per 10,000 filings. Hold-out +0.117, 91% of splits positive — the best of anything tested — but 19% of shuffled nulls beat it, and the peak lag is 1–2 months rather than the 2–4 quarters the mechanism predicted. A two-month lead is not actionable for learning advice. Re-run on the rebuilt ledger (2026-09-15): +0.066, 32.8% of nulls beat it — rejected. On 74 months (2026-11-05): +0.040, 42.3%. |
| **Wikipedia pageviews** | Rejected on 72 months (+0.043, 18.3%; +0.002, 38.3% on the rebuilt ledger; +0.003, 38.0% on 74 months). Decayed monotonically as the sample grew from 16 months. |
| **npm downloads** | Rejected (+0.012, 28.0%; +0.003, 31.0% on the rebuilt ledger; −0.001, 33.5% on 74 months). |
| **Indeed market adjustment** | Rejected — costs 17 points of backtest accuracy. |
| **Conference programmes** | **Rejected, closest miss.** 17 skills × 84 months, share per 1,000 conferences confs.tech recorded that month. Hold-out +0.091, 82% of splits positive, and only 8.8% of shuffled nulls beat it — the lowest null-beat rate of any candidate. Still below the pre-specified +0.1 floor, so it stays rejected. **Re-run 2026-11-05 on 74 months: +0.054, 73% of splits positive, 17.0% of nulls beat it** — weaker, see the note below. |

Untested: EU TED, Coursera launch dates.
Given six refutations the prior should be that they fail too.

**The EDGAR guard is worth reusing.** `assertVaries()` throws if a fetched series never
changes, because EDGAR returns the all-time count rather than erroring on a bad date
range. Any collector whose API can silently answer a different question should have one.

**The growth step hides quiet series.** `growth()` skips any month whose starting value
is below 1, so it never divides by a near-zero number. A series stored per 10,000 sits
below 1 for most niche topics, so the test silently drops their months. `npm run holdout
-- --only=<source> --scale=N` rescales before testing. Pick the scale before looking at
the result, or it becomes a threshold hunt.

### Pre-registered retest: notes

**2026-09-19 — the backfill command changed; the trigger did not.**
[`docs/PREREGISTERED.md`](PREREGISTERED.md) says the new month must be "collected by
the normal `npm run backfill` process". Since 2026-09-19, plain `npm run backfill`
fetches only 8 months and refuses to shorten a real ledger, so on today's 72-month
ledger the command that collects the next month is `BACKFILL_MONTHS=73 npm run
backfill` (one more than the ledger holds). `npm run rescaled-retest` now prints
that exact command when it is not triggered. The trigger condition is exactly what it
was: a real (non-seeded) ledger with a real calendar month after August 2026 in it,
collected by the normal backfill process. Nothing about the method, lag, seed or
thresholds moved. `docs/PREREGISTERED.md` is content-hashed and was not edited; its
SHA-256 (`b64092a0…6f2bdfe`) was re-checked on 2026-09-19 and still matches.

**2026-11-04 — triggered and run. It does not survive.** The backfill added September
and October 2026 (November was skipped: its thread was two days old). `npm run
rescaled-retest`, with no changes to the method, lag, seed or thresholds, gave:

| | |
|---|---|
| New months | 2026-09, 2026-10 |
| Skill-months paired | 115 |
| Correlation | +0.023 |
| Shuffled-null median | −0.037 |
| Nulls beating it | 26.3% (survive needs under 5%, weak under 20%) |
| Verdict | **DOES NOT SURVIVE** |

The post-hoc 1.0% null-beat rate from 2026-09-15 did not hold on data it had not seen.
GitHub topic-creation is rejected for good. One caveat, stated before anyone asks: two
months is a small test, and a later month could move the number. The pre-registration
fixed the trigger, not a stopping point, so re-running it on more months is allowed, but
it should be read as this same test, not as a new hypothesis. `docs/PREREGISTERED.md`
was not edited; its SHA-256 still matches on 2026-11-04.

**The archive drifts.** Re-reading all 72 old months moved 36 of them slightly (mean
0.17 per 1,000 posts; the largest, Postgres in July 2026, 164 → 171). The recent
months moved most, which fits posts being deleted once a role is filled. It is the
"non-stationary history" trap above, measured on Hacker News for the first time. The
backtest moved from 93 graded calls at 34% to 84 at 36%, partly from the two new months
and partly from this drift.

**2026-12-21 — looked at again with November added. It passes the rule on paper; we do
not count it.** The monthly refresh added November 2026 (231 posts; December was skipped,
its thread is under 28 days old) and re-ran `npm run rescaled-retest` with no changes to
the method, lag, seed or thresholds:

| | |
|---|---|
| New months | 2026-09, 2026-10, 2026-11 |
| Skill-months paired | 167 |
| Correlation | +0.159 |
| Shuffled-null median | −0.017 |
| Nulls beating it | 1.4% (survive needs under 5% and a correlation over 0.15) |
| Verdict | **SURVIVES** |

The verdict is reported as the script gave it. Then we checked where the change came
from, by re-running the same test on parts of the data. These runs were chosen after
seeing the result, so they explain it; they are not new tests.

| Run | Pairs | Correlation | Nulls beating it |
|---|---|---|---|
| Sep + Oct, counts as read on 2026-11-04 | 115 | +0.023 | 26.3% |
| Sep + Oct, counts as read on 2026-12-21 | 115 | +0.146 | 2.6% |
| November alone | 52 | +0.183 | 10.5% |
| Sep + Oct as read on 2026-11-04, plus November | 168 | +0.029 | 22.1% |
| All three, as read on 2026-12-21 (the result above) | 167 | +0.159 | 1.4% |
| September alone | 59 | +0.301 | 2.5% |
| October alone | 56 | +0.048 | 34.8% |

**The pass comes from the archive, not from November.** The same two months that failed
on 2026-11-04 nearly pass when re-read today. With the old counts for those months,
adding November still fails. cresco's counting code did not change between the two
reads (the commits since 2026-11-05 only tighten command-line option checks), so the
counts moved because Hacker News did.

The drift is much larger than the one measured on 2026-11-04. Comparing the two reads,
per 1,000 posts:

| Month | Skills that moved (of 64) | Mean move | Largest |
|---|---|---|---|
| 2026-05 | 53 | 0.68 | C# −3.0 |
| 2026-06 | 57 | 0.66 | Postgres −5.4 |
| 2026-07 | 56 | 0.88 | Python −12.3 |
| 2026-08 | 53 | 2.16 | observability −15.5 |
| 2026-09 | 57 | 1.43 | observability −7.3 |
| 2026-10 | 54 | 1.31 | Python −6.8 |

1,504 of 4,736 skill-months moved, across 41 of 74 months, mostly downwards, which fits
posts being deleted once roles are filled. August moved most, and August is the base
September's growth is measured from. That is why September swings the result.

Why it is not counted as a real pass:

- The pass depends on drift of the same size as the effect being tested.
- It is the second look at the same test. Looking again until a test passes is a known
  way to get a false yes, and the 2026-11-04 note said a re-run "should be read as this
  same test".
- A correlation of +0.159 explains about 2.5% of the variation in hiring growth.

GitHub topic-creation stays rejected. The backtest moved from 84 graded calls at 36% to
87 at 39%, partly from November and partly from this drift. `docs/PREREGISTERED.md` was
not edited; its SHA-256 still matches on 2026-12-21.

---

## Next actions, in order

1. *Done: 72 months by 2026-09-08 (Sep 2020 on), 74 by 2026-11-04, 75 by 2026-12-21.* **Extend the hiring
   backfill backwards** to 60+ months. Unblocks everything else.
2. *Done: built, tested and rejected.* Build **SEC EDGAR** and **GitHub topic-creation** collectors, with word-boundary
   matching, hand-checked disambiguation per skill, and share-normalisation.
3. *Done 2026-11-05 on 74 months and 2026-12-21 on 75: nothing survives.* Re-run `holdout` with the longer
   hiring history before trusting any new lead.
4. *Done: `data/market.json` holds it, and using it to adjust the backtest was rejected (−17 points).* Add the **Indeed Hiring Lab** Software Development index as a control series — one
   CSV, and it closes a real blind spot in the share-based measure.
5. Only then consider wiring a leading indicator into a verdict. *Nothing has earned it.*
6. *Done 2026-09-16: built, tested and rejected — the closest miss yet.* Build the
   **conference programmes** collector.
7. **Each month, once the new hiring thread is 28 days old, run `npm run refresh`.** It adds
   the month, re-grades every call, re-tests every indicator and re-runs the pre-registered
   retest. Then update the README; `npm test` fails until its numbers match.
8. **Freeze each hiring month once it has settled.** Hacker News counts keep moving for
   months as posts are deleted, so a re-run on the same months can change its answer
   (2026-12-21 above). Read each month once, after it settles, and keep that reading,
   so later looks are judged on numbers that cannot shift.
