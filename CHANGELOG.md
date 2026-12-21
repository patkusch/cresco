# Changelog

What changed and when, newest first. This project does not have numbered releases, so the entries are grouped by month.

## 2026-12

- The README's verdict key and the 25-versus-64-skills table showed hit rates from August. They now show today's, and a test fails if they drift again.
- The dashboard's retest card now warns when the test has been run again, and says a pass driven by archive changes is not counted.
- docs/RESEARCH.md explains the GitHub retest's pass: Hacker News changed its older months between reads. It also adds a plan to freeze each month once it settles, and marks the Indeed control as done.
- November 2026 added: 75 months of hiring data. The backtest is now 39% right on 87 graded calls. All five early-warning signals still fail. The GitHub retest passes its rule on this second look, but the README explains why it is not counted.
- `BACKFILL_MONTHS=eight` said the Hacker News archive could not be reached, which was not the problem. It, `LEADING_MONTHS` and `PATH_LIMIT` now say they need a number.
- A mistyped name after `--only` tested or collected nothing, and the script still finished as if all was well. It now stops and lists the names it knows.
- `--scale=abc` turned every result into nonsense, and `--months=abc` quietly ran every month (a three-hour job). Both scripts now stop and say what they need.
- The scripts no longer ignore options they do not know. A typo such as `--forse`, or `--only mcp` with a space instead of `=`, used to be skipped and the full default run went ahead; now the script stops and lists the options it takes.
- esbuild updated to 0.28, and other packages within their current ranges.

## 2026-10 and 2026-11

- Dashboard remembers the retest result and shows every leading indicator's latest test.
- A monthly refresh command (`npm run refresh`).
- A test suite covering sources, the market data, the HTTP helper and more (265 tests).

## 2026-09

- The GitHub collector rotates across several tokens and says why a request retries.
- Conference programme history for 17 skills, to test whether talks lead hiring. They come closest, and still do not: the sixth candidate indicator is refuted.
- The README says SEC EDGAR was tested.

## 2026-08

- First version: a skill-demand radar where every prediction is written down with a date and later graded.
- Real hiring history replaced the synthetic data, growing to six years. It killed the earlier leading-indicator finding, and the README says so.
- A walk-forward backtest, with the hit rates it produced published.
- Expanded to 64 skills; fixed nine silent failures found by an audit, including a wrong published number.
- A wider skill set broke half the headline claim, so the "Receding" verdict was demoted.
- A test suite, which found and fixed a shared-array bug. The dashboard is published as a static site on GitHub Pages.
