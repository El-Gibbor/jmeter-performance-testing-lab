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

**Tools:** Apache JMeter 5.6.3, Java 17+, GitHub Actions, GitHub Pages.

---

## What is in this repository

| Path | What it is |
|---|---|
| [`jmeter/swag-labs.jmx`](jmeter/swag-labs.jmx) | The JMeter test plan |
| [`jmeter/profiles/`](jmeter/profiles) | One settings file per load level (users, ramp-up, length) |
| [`jmeter/report.properties`](jmeter/report.properties) | HTML dashboard settings (title, percentiles, APDEX) |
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
The [test plan](docs/TEST_PLAN.md#2-how-swag-labs-works-and-why-it-matters-for-my-test)
explains this in detail.

---

## Run the tests on your machine

### 1. Install JMeter

You need Java 17 or newer.

```bash
curl -fsSLO https://archive.apache.org/dist/jmeter/binaries/apache-jmeter-5.6.3.tgz
tar -xzf apache-jmeter-5.6.3.tgz -C ~/tools
```

To type just `jmeter`, add it to your `PATH` (for example in `~/.bashrc` or `~/.zshrc`):

```bash
export PATH="$HOME/tools/apache-jmeter-5.6.3/bin:$PATH"
```

### 2. Run a load level

Run from the repository root. Set `PROFILE` to `baseline`, `load`, `peak`, `stress` or `endurance`:

```bash
PROFILE=baseline

# JMeter only writes a dashboard into a new folder, and needs its parent to exist
rm -rf "results/$PROFILE" "reports/$PROFILE"
mkdir -p reports

HEAP="-Xms1g -Xmx2g" jmeter -n \
  -t jmeter/swag-labs.jmx \
  -q jmeter/report.properties \
  -q "jmeter/profiles/$PROFILE.properties" \
  -l "results/$PROFILE/results.jtl" \
  -e -o "reports/$PROFILE"
```

What each option does:

| Option | Meaning |
|---|---|
| `-n` | non-GUI mode (the right way to run a load test) |
| `-t` | the test plan |
| `-q` | extra settings files: the dashboard settings, then the load level |
| `-l` | where to save the raw results (not committed) |
| `-e -o` | build the HTML dashboard into this folder when the test ends |

When it finishes, open `reports/<profile>/index.html` in a browser.

### Change a setting for one run

Add `-J` options to the end of the command:

```bash
# a quick 2-minute check with 10 users
... -e -o "reports/$PROFILE" -Jbaseline.users=10 -Jbaseline.duration=120

# shorter think time
... -e -o "reports/$PROFILE" -Jthink.min.ms=500 -Jthink.range.ms=1000
```

### 3. Check the results against the goals

Everything is in the dashboard's **Statistics** table (*Dashboard* page). The rows
named `01 Login` to `05 Checkout` are the journey steps; the rest are single requests.

| Goal | Where to look | Met when |
|---|---|---|
| Response time | the **95th pct** column of rows `01`–`05` | every value is under 2000 ms |
| Error rate | the **Error %** column of the **Total** row | at most 1.00% |
| Throughput | the **Transactions/s** column of the **Total** row (it counts HTTP requests only) | 500 or more |

The graphs under *Charts* show how these change over the run: *Over Time → Response
Time Percentiles Over Time*, *Throughput → Hits Per Second*, and *Response Times →
Response Time vs Threads* for scalability. The *Errors* table on the *Dashboard* page
lists what went wrong if anything failed.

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
| Push to `main` that changes `jmeter/` or the workflow | the `baseline` profile |
| Manual run (*Actions → Performance Tests → Run workflow*) | the profile you pick, with an optional run length in seconds |

Each run:

1. installs JMeter (cached after the first run, checksum verified)
2. runs the profile with the same `jmeter` command as above
3. writes a results table to the run's summary page, read from the dashboard's `statistics.json`
4. checks the goals with `jq` and fails the job if a step's 95th percentile is 2 s or more,
   or more than 1% of requests failed
5. uploads the dashboard and raw results as an artifact named `jmeter-<profile>-<run number>`
6. publishes the dashboard to GitHub Pages at `/<profile>/` (on `main` only)

The `stress` run skips step 4, because it is meant to push past the limits.
Only one performance run happens at a time, so two runs never compete for the runner.

### One-time setup for GitHub Pages

After the first run on `main` creates the `gh-pages` branch, go to
*Settings → Pages* and set **Source** to *Deploy from a branch*, branch `gh-pages`, folder `/ (root)`.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot write to ... reports/<profile>` or `... is not empty` | Delete the old folders and create `reports/`: `rm -rf "results/$PROFILE" "reports/$PROFILE"; mkdir -p reports`. |
| Requests to `.../APP_JS_NOT_FOUND` or `IMG_..._NOT_FOUND` fail | Swag Labs changed its HTML or bundle so the extractors no longer match. Check the regular expressions under *01 Login* in the test plan. |
| `OutOfMemoryError` at high load | Give JMeter more memory: start the command with `HEAP="-Xms2g -Xmx4g"`. |
| Most requests fail with **429** | The CDN is rate-limiting your IP address for sending too many requests. Stop the test and wait for the block to clear before running again. |
| Response times climb but the site seems fine | Your own network connection may be the limit. Compare the *Bytes throughput over time* graph with your connection speed. |
