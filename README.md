# Performance Testing Swag Labs with JMeter

[![Performance Tests](https://github.com/El-Gibbor/jmeter-performance-testing-lab/actions/workflows/performance.yml/badge.svg)](https://github.com/El-Gibbor/jmeter-performance-testing-lab/actions/workflows/performance.yml)
[![Dashboards](https://img.shields.io/badge/dashboards-GitHub%20Pages-blue)](#dashboards)

Load, stress and endurance testing of the [Swag Labs](https://www.saucedemo.com/) demo shop
with Apache JMeter, from 50 to 500 concurrent users, automated in GitHub Actions with a
performance quality gate and dashboards published to GitHub Pages.

```
Login ──► Search products ──► Product details ──► Add to cart ──► Checkout
 5 requests   7 requests         2 requests          1 request      4 requests
```

**Stack:** Apache JMeter 5.6.3 · Docker / nginx · GitHub Actions · GitHub Pages · jq

---

## Results at a glance

| Goal | Target | Result | |
|---|---|---|:---:|
| Response time | each step under 2 s (p95) | slowest step **15 ms** at 500 users (local copy); **1.14 s** on the live site at 50 users | ✅ |
| Throughput | 500 requests/s | **677 req/s** sustained at 500 users | ✅ |
| Error rate | at most 1% | **0.00%** in every run except where the CDN rate limit applied | ✅ |
| Endurance | no slowdown over 30 min | p95 steady at **7–10 ms** for 30 minutes, 354,000+ requests, 0 errors | ✅ |

**Main finding:** the live site's CDN **rate-limits each client IP**. After about 100
seconds at ~140 requests/s, every request got `429 Too Many Requests`. Real visitors
each have their own IP and would not notice, but it caps what one machine can test
against the live site. The full analysis is in the
**[performance report](docs/PERFORMANCE_REPORT.md)**.

---

## Engineering highlights

- **Tested what the app really does.** Before writing any requests, I examined the site's
  network traffic. Swag Labs is a single-page React app: login, cart and checkout run in
  the browser and send nothing to a server. So the test reproduces exactly what a browser
  downloads at each step, instead of posting fake forms to endpoints that don't exist.
- **Survives redeploys.** The site's JavaScript, CSS and image file names change with
  every deploy (content hashes). Regular Expression Extractors read the current paths
  from the page and the bundle while the test runs.
- **Found and respected a production safeguard.** When the CDN started rejecting my
  traffic, I measured where the limit begins instead of working around it, then built
  a **Docker copy of the exact live build** to measure the app's capacity safely.
- **Diagnosed a misleading result.** At 500 users my laptop showed falling throughput
  and 1.6 s logins. Monitoring both sides (nginx and JMeter) showed the machine was
  overloaded (load average 52 on 8 cores) while nginx sat at 61% of one core. A re-run on
  a clean CI runner confirmed it: 677 req/s at a 6 ms p95.
- **One test plan, five load levels.** One reusable journey (Test Fragment + Module
  Controller), five thread groups and small profile files. Each run is a single command
  that can be overridden with `-J` options.
- **CI with a quality gate.** GitHub Actions runs the test, writes a results table to
  the run summary, **fails the build** if a step's p95 reaches 2 s or more than 1% of
  requests fail, and publishes the HTML dashboard to GitHub Pages.

---

## Dashboards

Interactive JMeter HTML dashboards (response-time percentiles, throughput, errors over
time, response time against users). A copy of each is also in [`reports/`](reports).

| Run | Users | Target | Dashboard |
|---|---:|---|---|
| Baseline | 50 | live site, from my laptop | [live/baseline](https://el-gibbor.github.io/jmeter-performance-testing-lab/live/baseline/) |
| Baseline | 50 | live site, from GitHub Actions | [live/baseline-ci](https://el-gibbor.github.io/jmeter-performance-testing-lab/live/baseline-ci/) |
| Load (rate limit kicks in) | 150 | live site | [live/load](https://el-gibbor.github.io/jmeter-performance-testing-lab/live/load/) |
| Baseline | 50 | local copy | [local/baseline](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/baseline/) |
| Load | 150 | local copy | [local/load](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/load/) |
| Peak load | 300 | local copy | [local/peak](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/peak/) |
| Stress (laptop overloaded) | 500 | local copy | [local/stress](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/stress/) |
| Stress | 500 | local copy, from GitHub Actions | [local/stress-ci](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/stress-ci/) |
| Endurance (30 min) | 150 | local copy | [local/endurance](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/endurance/) |

New CI runs publish to the same addresses, so the Pages copy shows the latest run of
each target and profile.

---

## Documentation

| Document | What's in it |
|---|---|
| [Test plan](docs/TEST_PLAN.md) | scenarios, goals, workload model, JMeter design, environment, risks |
| [Performance report](docs/PERFORMANCE_REPORT.md) | results of every run, bottleneck and root-cause analysis, recommendations |

## Repository layout

```
jmeter/
  swag-labs.jmx           the JMeter test plan
  profiles/*.properties   load levels: baseline, load, peak, stress, endurance
  report.properties       dashboard settings (percentiles, APDEX)
  local.properties        points the test at the local copy
local-aut/                Docker copy of Swag Labs (nginx)
compose.yml
reports/                  HTML dashboards: live/ and local/
docs/                     test plan and performance report
.github/workflows/        CI pipeline
```

---

## Running the tests

**Requirements:** Java 17+, [JMeter 5.6.3](https://jmeter.apache.org/download_jmeter.cgi)
on your `PATH`, and Docker for the local copy.

| Profile | Users | Ramp-up | Duration |
|---|---:|---:|---:|
| `baseline` | 50 | 1 min | 5 min |
| `load` | 150 | 1.5 min | 7 min |
| `peak` | 300 | 2 min | 10 min |
| `stress` | 500 | 5 min | 10 min |
| `endurance` | 150 | 2 min | 30 min |

Users pause 1–3 s between steps, like a person reading the page.

**1. Start the local copy** (skip this to test the live site):

```bash
docker compose up -d --build --wait     # http://localhost:8090
```

**2. Run a profile** from the repository root:

```bash
PROFILE=peak TARGET=local                 # TARGET=live for www.saucedemo.com

rm -rf "results/$TARGET/$PROFILE" "reports/$TARGET/$PROFILE"
mkdir -p "reports/$TARGET"

HEAP="-Xms1g -Xmx2g" jmeter -n \
  -t jmeter/swag-labs.jmx \
  -q jmeter/report.properties \
  -q "jmeter/profiles/$PROFILE.properties" \
  -q jmeter/local.properties \
  -l "results/$TARGET/$PROFILE/results.jtl" \
  -e -o "reports/$TARGET/$PROFILE"
```

For the live site, leave out `-q jmeter/local.properties`. Any setting can be changed
for one run with `-J`, for example `-Jpeak.users=250 -Jthink.min.ms=500`.

**3. Open** `reports/<target>/<profile>/index.html`. In the *Statistics* table, check:

| Goal | Column | Met when |
|---|---|---|
| Response time | **95th pct** of rows `01`–`05` (the journey steps) | under 2000 ms |
| Error rate | **Error %** of the *Total* row | 1.00% or less |
| Throughput | **Transactions/s** of the *Total* row (HTTP requests) | 500 or more |

**4. Stop the local copy:** `docker compose down`.

> Keep live-site runs at or below the `baseline` profile. Above ~140 requests/s the CDN
> blocks your IP for a while.

## CI pipeline

[`performance.yml`](.github/workflows/performance.yml) runs on every push to `main`
that changes the test (the `baseline` profile against the live site), or manually from
*Actions → Performance Tests → Run workflow* with a choice of target, profile and duration.

```
checkout ─► install JMeter (cached, checksum-verified) ─► [start local copy] ─► run JMeter
        ─► results table in job summary ─► quality gate (jq) ─► upload artifact ─► publish to Pages
```

The quality gate is skipped for `stress`, which is meant to push past the limits.
