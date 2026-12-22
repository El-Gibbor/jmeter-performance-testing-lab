# Performance Testing with JMeter

Load, stress and endurance tests for [Swag Labs](https://www.saucedemo.com/), written in
Apache JMeter and run automatically by GitHub Actions.

Each virtual user goes through the same shopping journey a real customer would:

```
Login ──► Search products ──► Product details ──► Add to cart ──► Checkout
  │            │                    │                  │              │
 page,       products page,       details page,      cart page      3 checkout pages,
 JS, CSS,    6 product images     product image                     order-complete image
 icons
```

The test runs that journey at five load levels and produces a JMeter HTML dashboard for each.

**Tools:** Apache JMeter 5.6.3, Java 17+, Python 3 (results check), GitHub Actions, GitHub Pages.

---

## What is in this repository

| Path | What it is |
|---|---|
| [`jmeter/swag-labs.jmx`](jmeter/swag-labs.jmx) | The JMeter test plan |
| [`jmeter/profiles/`](jmeter/profiles) | One settings file per load level (users, ramp-up, length) |
| [`jmeter/report.properties`](jmeter/report.properties) | HTML dashboard settings (title, percentiles, APDEX) |
| [`scripts/run-test.sh`](scripts/run-test.sh) | Runs one load level, builds the dashboard, checks the goals |
| [`scripts/check_sla.py`](scripts/check_sla.py) | Checks a run's results against the performance goals |
| [`reports/`](reports) | HTML dashboards from the runs |
| [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md) | Performance test plan |
| [`docs/PERFORMANCE_REPORT.md`](docs/PERFORMANCE_REPORT.md) | Final results and analysis |
| [`.github/workflows/performance.yml`](.github/workflows/performance.yml) | CI pipeline |

## Load levels

| Profile | Test | Users | Ramp-up | Length |
|---|---|---:|---:|---:|
| `baseline` | Baseline (light load) | 50 | 1 min | 5 min |
| `load` | Load (medium) | 150 | 1.5 min | 7 min |
| `peak` | Load (peak) | 300 | 2 min | 10 min |
| `stress` | Stress | 500 | 5 min | 10 min |
| `endurance` | Endurance | 150 | 2 min | 30 min |

Users pause 1–3 seconds between steps, like a person reading the page.

## Performance goals

| Goal | Target |
|---|---|
| Response time | each journey step under 2 seconds (95th percentile) |
| Throughput | 500 requests per second |
| Error rate | at most 1% of requests fail |

## How Swag Labs behaves (read this before the results)

Swag Labs is a single-page app served as static files from GitHub Pages through the
Fastly CDN. Login, cart and checkout all happen **inside the browser**. They send no
requests to a server, and there is no database. So the test measures what a browser
really downloads at each step (pages, JavaScript, CSS, images), and the load lands on the CDN.
The [test plan](docs/TEST_PLAN.md#2-how-swag-labs-works-and-why-it-matters-for-this-test)
explains this in detail.

---

## Run the tests on your machine

### 1. Install JMeter

You need Java 17 or newer.

```bash
curl -fsSLO https://archive.apache.org/dist/jmeter/binaries/apache-jmeter-5.6.3.tgz
tar -xzf apache-jmeter-5.6.3.tgz -C ~/tools
```

### 2. Run a load level

```bash
JMETER=~/tools/apache-jmeter-5.6.3/bin/jmeter scripts/run-test.sh baseline
```

Swap `baseline` for `load`, `peak`, `stress` or `endurance`. If `jmeter` is already on
your `PATH`, you can leave out `JMETER=...`.

When it finishes you get:

- the HTML dashboard in `reports/<profile>/index.html`
- the raw results in `results/<profile>/results.jtl` (not committed)
- a goals summary printed to the terminal and saved in `results/<profile>/sla-summary.md`

The script exits with an error if a goal is missed. Set `REPORT_ONLY=1` to only report.

### Change a setting for one run

Add JMeter `-J` options after the profile name:

```bash
# a quick 2-minute check with 10 users
scripts/run-test.sh baseline -Jbaseline.users=10 -Jbaseline.duration=120

# shorter think time
scripts/run-test.sh peak -Jthink.min.ms=500 -Jthink.range.ms=1000
```

### Open the test plan in the JMeter GUI

```bash
~/tools/apache-jmeter-5.6.3/bin/jmeter -t jmeter/swag-labs.jmx
```

Every thread group has 0 users by default. To try one from the GUI, change its
*Number of Threads* (do not save that change), or start the GUI with a profile:
`jmeter -q jmeter/profiles/baseline.properties -t jmeter/swag-labs.jmx`.
Use the GUI to build and debug only. Run real load tests from the command line.

---

## CI with GitHub Actions

The workflow [`performance.yml`](.github/workflows/performance.yml):

| Trigger | What runs |
|---|---|
| Push to `main` that changes `jmeter/`, `scripts/` or the workflow | the `baseline` profile |
| Manual run (*Actions → Performance Tests → Run workflow*) | the profile you pick, with an optional run length in seconds |

Each run:

1. installs JMeter (cached after the first run, checksum verified)
2. runs the profile with `scripts/run-test.sh`
3. writes the goals summary to the run's summary page
4. uploads the dashboard and raw results as an artifact named `jmeter-<profile>-<run number>`
5. publishes the dashboard to GitHub Pages under `/<profile>/` (on `main` only)

A missed goal fails the job, except in the `stress` run, which is meant to push past the limits.
Only one performance run happens at a time, so two runs never compete for the runner.

### One-time setup for GitHub Pages

After the first run on `main` creates the `gh-pages` branch, go to
*Settings → Pages* and set **Source** to *Deploy from a branch*, branch `gh-pages`, folder `/ (root)`.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot write to ... reports/<profile>` | Run the script from any folder. It creates and empties the folder itself. If you call JMeter directly, the `-o` folder must be empty or not exist yet. |
| Requests to `.../APP_JS_NOT_FOUND` or `IMG_..._NOT_FOUND` fail | Swag Labs changed its HTML or bundle so the extractors no longer match. Check the regular expressions under *01 Login* in the test plan. |
| `OutOfMemoryError` at high load | Give JMeter more memory: `HEAP="-Xms2g -Xmx4g" scripts/run-test.sh stress` |
| Response times climb but the site seems fine | Your own network connection may be the limit. Compare the *Bytes throughput over time* graph with your connection speed. |
