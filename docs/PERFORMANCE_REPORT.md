# Performance Test Report: Swag Labs

| | |
|---|---|
| Application under test | [Swag Labs](https://www.saucedemo.com/) |
| Test dates | 22 December 2026 |
| Tool | Apache JMeter 5.6.3 |
| Test plan | [`docs/TEST_PLAN.md`](TEST_PLAN.md), [`jmeter/swag-labs.jmx`](../jmeter/swag-labs.jmx) |
| Dashboards | [online (GitHub Pages)](#7-dashboards) and in [`reports/`](../reports) |

---

## 1. Summary

I tested Swag Labs at five load levels, from 50 to 500 concurrent users, plus a
30-minute endurance run. Each virtual user repeated a full shopping journey: login,
search products, view a product, add to cart, checkout.

The most important finding came from the live site. **Its CDN rate-limits each client IP.**
At 150 users (about 140–165 requests per second), the live site started answering
**every** request with `429 Too Many Requests` after about 100 seconds, and kept blocking
my IP after the test ended. From a single machine, the live site cannot be tested above
roughly 140 requests per second.

To measure how the application itself scales, I ran every load level against a local
copy of the same build (nginx in Docker). There it met every goal up to 500 users.

| Goal | Target | Result | Verdict |
|---|---|---|---|
| Response time | every step's p95 under 2 s | live site, 50 users: slowest step 1.14 s. Local copy, 500 users: slowest step 15 ms | **Met** |
| Throughput | 500 requests/s | local copy: 677 req/s at full load (513 req/s averaged over the whole run, ramp-up included). Live site: blocked above ~140 req/s from one IP | **Met** by the application; **not reachable** on the live site from one client |
| Error rate | at most 1% | 0.00% in every run, except the live load run: 80.46%, all of them `429` rate-limit responses | **Met**, except where the CDN rate limit applied |
| Scalability | goals hold as users increase | throughput grew in step with users (62 → 182 → 364 → 677 req/s) with no errors and p95 under 20 ms per request | **Met** |
| Endurance | no slowdown over 30 minutes | p95 stayed at 7–10 ms in every 5-minute window, with no errors | **Met** |

## 2. What I tested

Full details are in the [test plan](TEST_PLAN.md). In short:

- **Journey:** 19 HTTP requests in five steps (Transaction Controllers `01`–`05`), with
  1–3 s of think time between steps. Each iteration is a new visitor with no browser cache.
- **Why these requests:** Swag Labs is a single-page app. Login, cart and checkout run
  in the browser and send nothing to a server, so I measured what a browser actually
  downloads at each step (pages, JavaScript, CSS, images).
- **Targets:**
  - **live:** https://www.saucedemo.com (GitHub Pages behind the Fastly CDN)
  - **local:** an nginx container serving the same build at `http://localhost:8090`
    ([`local-aut/`](../local-aut))
- **Load generators:** my laptop (WSL2, 8 vCPUs, 8 GB RAM, home broadband) and GitHub
  Actions runners (data-center network).

## 3. Results

### All runs

Response times here are per HTTP request. Transaction (step) times are in the next table.

| Run | Target | Load generator | Users | Requests | Throughput (req/s) | Avg (ms) | p90 (ms) | p95 (ms) | p99 (ms) | Errors |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline | live | my laptop | 50 | 16,312 | 54.4 | 104.8 | 155 | 216 | 382 | 0.00% |
| Baseline | live | GitHub Actions | 50 | 18,199 | 60.7 | 14.0 | — | 18 | — | 0.00% |
| Load | live | my laptop | 150 | 52,636 | 125.2 | 347.0 | 530 | 674 | 1,504 | **80.46%** (429) |
| Baseline | local | my laptop | 50 | 18,592 | 62.0 | 1.9 | 3 | 9 | 19 | 0.00% |
| Load | local | my laptop | 150 | 76,594 | 182.2 | 2.1 | 3 | 10 | 26 | 0.00% |
| Peak load | local | my laptop | 300 | 219,308 | 364.4 | 7.5 | 2 | 11 | 18 | 0.00% |
| Stress | local | my laptop | 500 | 203,586 | 338.8 | 42.3 | 18 | 32 | 88 | 0.00% |
| Stress | local | GitHub Actions | 500 | 307,861 | **512.7** | 0.8 | 1 | 6 | 8 | 0.00% |
| Endurance (30 min) | local | my laptop | 150 | 354,341 | 196.8 | 1.6 | 1 | 7 | 9 | 0.00% |

### Journey steps: 90th / 95th percentile (ms)

| Run | 01 Login | 02 Search | 03 Details | 04 Cart | 05 Checkout | Under 2 s? |
|---|---:|---:|---:|---:|---:|:---:|
| live baseline (laptop) | 854 / 1,109 | 914 / 1,137 | 250 / 316 | 130 / 216 | 587 / 703 | yes |
| live baseline (CI) | 95 / 124 | 108 / 113 | 30 / 31 | 15 / 16 | 74 / 93 | yes |
| live load (laptop) | 2,528 / 3,193 | 3,551 / 4,153 | 990 / 1,347 | 520 / 726 | 2,128 / 2,579 | **no** |
| local baseline | 34 / 46 | 11 / 16 | 4 / 5 | 2 / 4 | 8 / 12 | yes |
| local load | 37 / 50 | 9 / 14 | 3 / 5 | 2 / 4 | 8 / 13 | yes |
| local peak | 128 / 216 | 51 / 111 | 19 / 41 | 12 / 25 | 52 / 100 | yes |
| local stress (laptop) | 848 / 1,590 | 315 / 682 | 65 / 182 | 27 / 70 | 278 / 636 | yes (but see 4.3) |
| local stress (CI) | 13 / 15 | 3 / 5 | 1 / 2 | 1 / 2 | 4 / 6 | yes |
| local endurance | 22 / 32 | 6 / 8 | 2 / 3 | 1 / 2 | 5 / 8 | yes |

In the live load run, the step times after the block started are times to *receive a 429
error*, not to load the page.

### Endurance trend (local, 150 users, 30 minutes)

| Minutes | 0–5 | 5–10 | 10–15 | 15–20 | 20–25 | 25–30 |
|---|---:|---:|---:|---:|---:|---:|
| Average (ms) | 1.9 | 1.8 | 1.1 | 1.1 | 2.5 | 1.1 |
| p95 (ms) | 10 | 8 | 7 | 7 | 8 | 7 |

Response times did not creep up, errors stayed at zero, and nginx's memory stayed at
about 10 MB for the whole run. The first window is slightly slower while JMeter warms up.

### Resource use during the local runs (my laptop)

I sampled nginx's CPU and memory (`docker stats`) and JMeter's CPU and memory every few
seconds ([`reports/local/resource-usage.csv`](../reports/local/resource-usage.csv)).
CPU is per core, so 100% means one full core; the machine has 8.

| Run | nginx CPU avg / max | JMeter CPU avg / max | JMeter memory max | Machine load (1 min) max |
|---|---:|---:|---:|---:|
| Load (150) | 19% / 59% | 44% / 400% | 747 MB | 1.9 |
| Peak (300) | 69% / 376% | 104% / 315% | 1,420 MB | 8.1 |
| Stress (500) | 61% / 284% | 126% / 475% | **2,321 MB** | **52.4** |
| Endurance (150) | 15% / 122% | 30% / 350% | 1,417 MB | 8.0 |

## 4. Bottlenecks and root cause analysis

Swag Labs has no application server and no database, so there are no slow queries or
server-side code to find. The bottlenecks I found are in how the files are delivered,
and in the test setup itself.

### 4.1 CDN rate limit per client IP (live site): the main bottleneck

**What I saw.** In the live load run (150 users), the first `429 Too Many Requests` came
**99 seconds** after the start, after **10,281 requests**, at about **140 requests per
second** over the preceding minute. Within 5 seconds, 100% of requests were refused, and
they stayed refused until the end of the run. The response carried `retry-after: 0`. The
peak run started right after and got only 429s. Even a single `curl` request from my
machine was refused for several minutes after I stopped the tests.

**Root cause.** GitHub Pages, which hosts Swag Labs behind Fastly, limits how many
requests one client can make in a short time. My test came from one IP address, so all
150 virtual users counted as one client. This is a deliberate protection against abuse,
not a failure of the site.

**Impact.** Real visitors each have their own IP address and would not hit this limit.
But it means:
- the live site cannot be load-tested above roughly 140 requests/second from one machine
- the 500 requests/second goal cannot be shown on the live site this way
- users behind one shared IP address (a large office or a mobile carrier's NAT) could be
  blocked together

**What I did.** I did not try to get around the limit. I ran the high loads against a
local copy of the same build instead (sections 4.3 and 4.4).

### 4.2 Network round trips dominate response time (live site)

**What I saw.** On the live site from my laptop, even tiny files took a long time: the
226-byte web manifest averaged **84 ms**, the same as images 50–200 times larger. The
same test from a GitHub runner, in a data center, averaged **13 ms** for the manifest
and was **7.5× faster** overall (14 ms vs 105 ms average per request). The response
headers show my requests were served from a Fastly cache in Nairobi (`x-served-by:
cache-nbo-…`).

**Root cause.** Most of each request's time is the round trip between the user and the
nearest CDN edge, not work on the server. The two slowest steps are slow because they
send the most requests one after another: **Login** loads 5 files (including the
~175 KB compressed JavaScript bundle, the largest single download at 223 ms average)
and **Search** loads 7 (the page and six product images).

**Impact and recommendation.** All steps were still well under 2 s at light load. Real
browsers download up to six files in parallel, so users would see faster steps than
these sequential measurements. To make first visits faster, the app could cut round
trips: use smaller or lazy-loaded product images, and split the JavaScript bundle so
the login page loads less up front.

### 4.3 My laptop, not the server, limited the local stress run

**What I saw.** On my laptop, going from 300 to 500 users made throughput **drop**
(364 → 339 req/s), and Login's p95 jumped from 216 ms to 1,590 ms, with single requests
taking up to 17 s. Yet nginx used *less* CPU than in the peak run (61% vs 69% of one core
on average), and there were no errors.

**Root cause.** The machine's load average reached **52 on 8 cores**: far more work was
waiting for the CPU than the CPU could run. JMeter's 500 threads used 2.3 GB of memory
(above its 2 GB heap), while Jenkins and two VS Code Java servers also ran on the same
8 GB machine. JMeter could not send requests on time or measure them accurately, so the
slow response times were JMeter waiting for the CPU, not nginx.

**How I confirmed it.** I re-ran the same stress test against the same local copy on a
fresh GitHub Actions runner, where nothing else was running. With all 500 users active,
it sustained **677 requests/second** with a p95 of **6 ms** and no errors.

**Lesson.** At high loads, check the load generator's CPU and memory as well as the
server's. If the load generator is saturated, the results describe the load generator.

### 4.4 The application itself: no bottleneck found up to 500 users

Served by a single nginx container, Swag Labs' files handled every load level with no
errors. Throughput rose in step with the number of users (62 → 182 → 364 → 677 req/s),
and the 95th percentile per request stayed at about 10 ms or less whenever the load
generator had spare capacity. Static files need almost no work to serve, so I did not reach the
application's breaking point at 500 users.

## 5. Recommendations

1. **For anyone load-testing the live site:** stay below ~140 requests/second per IP,
   or use several load generators on different networks with the site owner's agreement.
   Use a local copy (as here) for capacity tests.
2. **For the site:** consider whether the per-IP rate limit is too strict for users who
   share one IP address.
3. **For faster first visits:** reduce the number and size of downloads on the login and
   products pages (smaller or lazy-loaded images, a split JavaScript bundle).
4. **For future tests:** run high loads from a dedicated machine with nothing else on it,
   and give JMeter more memory (`HEAP="-Xms2g -Xmx4g"`) above 300 users.

## 6. Limitations

- Swag Labs is static: these results cover file delivery only, not databases or
  server-side code, because it has none.
- The local copy runs one nginx server. It shows how the application's files behave
  under load, not how Fastly's global network would.
- On my laptop, JMeter and nginx shared the CPU, and other programs were running.
- Each request was sent one after another, so step times are slower than a real browser
  that downloads files in parallel.
- Resource sampling started a few minutes into the local baseline run, so that run is
  only partly covered. The GitHub Actions runs have no resource data.

## 7. Dashboards

| Run | Online | In the repository |
|---|---|---|
| Live, baseline (my laptop) | [open](https://el-gibbor.github.io/jmeter-performance-testing-lab/live/baseline/) | [`reports/live/baseline`](../reports/live/baseline) |
| Live, baseline (GitHub Actions) | [open](https://el-gibbor.github.io/jmeter-performance-testing-lab/live/baseline-ci/) | [`reports/live/baseline-ci`](../reports/live/baseline-ci) |
| Live, load (shows the rate limit) | [open](https://el-gibbor.github.io/jmeter-performance-testing-lab/live/load/) | [`reports/live/load`](../reports/live/load) |
| Local, baseline | [open](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/baseline/) | [`reports/local/baseline`](../reports/local/baseline) |
| Local, load | [open](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/load/) | [`reports/local/load`](../reports/local/load) |
| Local, peak load | [open](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/peak/) | [`reports/local/peak`](../reports/local/peak) |
| Local, stress (my laptop, load generator saturated) | [open](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/stress/) | [`reports/local/stress`](../reports/local/stress) |
| Local, stress (GitHub Actions) | [open](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/stress-ci/) | [`reports/local/stress-ci`](../reports/local/stress-ci) |
| Local, endurance | [open](https://el-gibbor.github.io/jmeter-performance-testing-lab/local/endurance/) | [`reports/local/endurance`](../reports/local/endurance) |

Each dashboard's *Charts* section shows response-time percentiles over time, hits and
throughput over time, errors over time, and response time against active users.
