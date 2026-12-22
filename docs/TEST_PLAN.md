# Performance Test Plan: Swag Labs

| | |
|---|---|
| Application under test | [Swag Labs](https://www.saucedemo.com/) |
| Tool | Apache JMeter 5.6.3 (non-GUI mode) |
| Test plan file | [`jmeter/swag-labs.jmx`](../jmeter/swag-labs.jmx) |
| CI | GitHub Actions ([`performance.yml`](../.github/workflows/performance.yml)) |

---

## 1. Purpose

In this project I measure how Swag Labs behaves as the number of users grows: how fast
it responds, how many requests it serves per second, and how often requests fail. I then
push it past normal traffic to find the load at which it stops meeting its goals.

## 2. How Swag Labs works (and why it matters for my test)

Before writing any requests, I examined what the site actually sends over the network
by fetching its pages and JavaScript bundle. This is what I found:

- Swag Labs is a **single-page React app** hosted on **GitHub Pages**, behind the
  **Fastly CDN**. There is no application server and no database behind it.
- **Login, add to cart and checkout run entirely in the browser.** The accepted user
  names are inside the JavaScript bundle and the cart is kept in browser storage. None of
  these actions sends a request to a server.
- What the browser *does* download is: the HTML page, the JavaScript bundle (~550 KB,
  ~175 KB compressed), the stylesheet, the favicon, the web manifest and the product images.
- Pages such as `/inventory.html` do not exist as files. A browser that opens or refreshes
  them is sent to `/?/inventory.html`, which returns the app page.
- Asset file names contain a content hash (for example `index-BTmmsA38.js`) that changes
  every time the site is redeployed.

So I designed the test to request exactly what a browser downloads at each step of the
journey, instead of sending fake form submissions to endpoints that do not exist. All
the load lands on the CDN, and my results describe how the CDN copes.

## 3. Test scenarios

Each virtual user runs this journey on a loop. I wrapped each step in a JMeter
**Transaction Controller**, so the dashboard shows the time for the whole step as well
as for each request inside it.

| # | Scenario (from the brief) | What JMeter requests | Checks |
|---|---|---|---|
| 01 | User login | `/` (login page), app bundle (JS), stylesheet, favicon, web manifest | status 200; page title `Swag Labs`; bundle is JavaScript and contains `standard_user`; CSS content type |
| 02 | Searching for a product | `/?/inventory.html` and all 6 product images | status 200; app root element; `image/jpeg` |
| 03 | Viewing product details | `/?/inventory-item.html&id=4` (Sauce Labs Backpack) and its image | status 200; app root element; `image/jpeg` |
| 04 | Adding a product to the cart | `/?/cart.html` | status 200; app root element |
| 05 | Checkout | `/?/checkout-step-one.html`, `/?/checkout-step-two.html`, `/?/checkout-complete.html` and the order-complete image | status 200; app root element; `image/png` |

That is **19 HTTP requests per journey**.

How I mapped the brief to the site:

- **Search:** Swag Labs has no search box. Users find products on the products page by
  browsing and sorting (sorting happens in the browser), so my "search" step loads that page.
- **Add to cart:** clicking *Add to cart* only updates browser storage. The network cost
  of this step is opening the cart page, so that is what I measure.
- **Left out on purpose:** the Google Fonts stylesheet (a third-party service, not part
  of the application under test) and the PDF receipt bundle (~480 KB, loaded only if a
  user chooses to download a receipt).

## 4. Performance goals and metrics

| Metric | Goal | Applies to | How I measure it |
|---|---|---|---|
| Response time | under 2 s at the 95th percentile | every transaction (01–05) | JMeter transaction samples; p90/p95/p99 in the dashboard |
| Throughput | 500 requests per second | the site as a whole | HTTP requests ÷ run length (transaction samples excluded) |
| Error rate | at most 1% | all HTTP requests, under every load | failed requests ÷ all requests; a request fails on a non-200 status, a failed check, or a timeout |
| Scalability | response time and errors stay within goals as users increase | comparison across runs | dashboard "Response time vs threads" and "Active threads over time" graphs |

I also configured the HTML dashboard to score each request with **APDEX**: satisfied
under 500 ms, tolerated under 2 s (the response-time goal).

I read these goals from the dashboard's Statistics table. In CI, the workflow reads
the same numbers from the dashboard's `statistics.json` and fails the run if a goal is
missed (except in the stress run, which is meant to break them).

## 5. Workload model

### Thread groups

My test plan has one thread group per load level. Each one runs the same journey through
a **Module Controller**, so I define the journey only once (in a **Test Fragment**).

Every thread group starts with **0 users**. A profile file in
[`jmeter/profiles/`](../jmeter/profiles) turns on exactly one of them, so each run covers
one load level.

| Run | Thread group | Users | Ramp-up | Total length | Profile |
|---|---|---:|---:|---:|---|
| Baseline | TG1 Light Load | 50 | 1 min | 5 min | `baseline` |
| Load (medium) | TG2 Medium Load | 150 | 1.5 min | 7 min | `load` |
| Load (peak) | TG3 Peak Load | 300 | 2 min | 10 min | `peak` |
| Stress | TG4 Stress | 500 | 5 min | 10 min | `stress` |
| Endurance | TG5 Endurance | 150 | 2 min | 30 min | `endurance` |

I ramp the stress run up slowly (one new user every 0.6 s) so the dashboard shows the
point where response times or errors start to climb.

I can change any value for a single run without editing files, for example
`-Jpeak.users=250 -Jpeak.duration=900`.

### Think time

I put a **Flow Control Action** with a **Uniform Random Timer** between steps and
between the checkout screens. It pauses each user for **1 to 3 seconds** (average 2 s),
like a person reading a page or filling in a form. I excluded these pauses from the
transaction times. They can be changed with `-Jthink.min.ms` and `-Jthink.range.ms`.

### Expected throughput

One journey has 7 pauses (about 14 s in total) plus 19 requests. With a single user, I
expect a journey to take roughly 16–20 s, which works out to about **1 request per second
per user**:

| Users | Expected requests/s |
|---:|---:|
| 50 | ~50 |
| 150 | ~150 |
| 300 | ~300 |
| 500 | ~500 |

This means my **stress** run is the one that tests the 500 requests/second goal.

### How realistic the load is

- I treat each iteration as a new visitor: cookies are cleared, and every asset is
  downloaded again (no browser cache). This is the worst case: a first visit.
- Requests in a step are sent one after another. A real browser downloads up to six at
  once, so my transaction times are slower than a user would see.
- I send browser-like headers, including `Accept-Encoding: gzip`, so the CDN returns
  compressed files as it would to a real browser.

## 6. JMeter test plan design

| Element | Why I used it |
|---|---|
| Test Configuration (User Defined Variables) | host, protocol and think time, each overridable with `-J` |
| HTTP Request Defaults | `https://www.saucedemo.com`, HttpClient4, 10 s connect / 30 s response timeouts |
| Browser Headers (Header Manager) | User-Agent, Accept, Accept-Language, Accept-Encoding |
| HTTP Cookie Manager | cleared every iteration |
| Thread groups TG1–TG5 | the five load levels above |
| Test Fragment + Module Controller | one shared user journey |
| Transaction Controllers 01–05 | one per scenario |
| HTTP Request samplers | the 19 requests |
| Regular Expression Extractors | read the current JS/CSS and image paths from the page and bundle, so my test keeps working after Swag Labs redeploys |
| Response Assertions | status 200 on every request, plus text or content-type checks per request |
| Flow Control Action + Uniform Random Timer | think time |
| Summary Report, Aggregate Report | live statistics in the JMeter GUI |
| View Results Tree (disabled) | for debugging only; too heavy for load runs |

## 7. Test environment

### Load generators

| | My machine | CI runs |
|---|---|---|
| Load generator | Ubuntu 22.04 on WSL2, 8 vCPUs, 8 GB RAM | GitHub-hosted `ubuntu-latest` runner |
| Java | OpenJDK 21 | Temurin 17 |
| JMeter | 5.6.3, heap `-Xms1g -Xmx2g` | 5.6.3, heap `-Xms1g -Xmx2g` |
| Network | home broadband | GitHub's data-center network |

All load comes from **one machine** at a time.

### Targets: the live site and a local copy

My first load run showed that the live site's CDN **rate-limits each client IP**. After
about 90 seconds at ~165 requests per second (150 users), it answered every request with
`429 Too Many Requests`, and kept blocking my IP for a while after the test stopped. The
peak (300 users), stress (500 users) and endurance (30 minutes at 150 users) runs all
need more than that, so from one machine they could only measure the block.

I did not try to get around the limit (for example by spreading the load over several
IP addresses): it is a protection the site owner chose to put in place. Instead, I test
two targets:

| Target | What it is | What I use it for |
|---|---|---|
| **live** | https://www.saucedemo.com (GitHub Pages + Fastly CDN) | baseline, and showing where the rate limit starts |
| **local** | an nginx container on my machine ([`local-aut/`](../local-aut), [`compose.yml`](../compose.yml)) at `http://localhost:8090` | all five load levels at full scale |

The local copy downloads **the build that is live on www.saucedemo.com** when its image is
built (the same HTML, JavaScript bundle, CSS and images), and serves it the way GitHub
Pages does: gzip compression, 10-minute cache headers, and `404.html` for unknown paths.
The JMeter test plan runs against it unchanged; only the address changes
(`-q jmeter/local.properties`).

On the local target, JMeter and nginx share the same machine. I record both programs'
CPU and memory every few seconds during these runs (see section 9), so I can tell whether
the server or the load generator ran out of capacity first.

## 8. Test execution

| Test | What I want to learn | Pass when |
|---|---|---|
| Baseline | reference numbers at light load | all goals met |
| Load (150, 300) | behavior at expected and peak traffic | all goals met |
| Stress (500) | the breaking point | reported, not pass/fail; I record where goals stop being met |
| Endurance | slow degradation, such as response times creeping up over time | all goals met, with no upward trend in response time over the run |

I run every load level against the local copy, and the baseline and load levels against
the live site, so the two can be compared where both are possible.

**Entry criteria:** the target is reachable, and a 1–2-user smoke run passes with 0 errors.

**Exit criteria:** every run is complete, with an HTML dashboard and a goals summary.

## 9. Risks and limitations

- **No server-side logic to stress.** My results describe CDN delivery of static files.
  They say nothing about databases or application servers, because Swag Labs has none.
- **CDN caching.** Fastly serves repeated requests from its edge cache, so on the live
  site my test mostly measures the cache and the network between my load generator and
  the nearest edge location.
- **CDN rate limit.** The live site blocks a single IP above ~165 requests per second
  (section 7), so high-load results come from the local copy.
- **The local copy is not the real infrastructure.** It shows how the application's files
  are served under load by one nginx server, not how Fastly's global network would cope.
- **Single load generator.** One machine and one network connection. For the local
  target, JMeter and nginx also compete for the same CPU.
- **Shared public site.** Other people use saucedemo.com at the same time, which can add
  noise to my results.
- **Server monitoring only for the local copy.** I cannot see GitHub's or Fastly's
  servers, so for the live site I rely on client-side data (connect time, latency, bytes
  received). For the local copy I sample nginx's CPU and memory (`docker stats`) and
  JMeter's CPU and memory every few seconds, instead of a full Grafana/Prometheus setup.

## 10. Deliverables

| Deliverable | Location |
|---|---|
| Performance test plan | this document |
| JMeter test plan | [`jmeter/swag-labs.jmx`](../jmeter/swag-labs.jmx) |
| HTML dashboards, local copy (baseline, load, peak, stress, endurance) | [`reports/local/`](../reports/local) |
| HTML dashboards, live site (baseline, load) | [`reports/live/`](../reports/live) |
| Final performance report | [`docs/PERFORMANCE_REPORT.md`](PERFORMANCE_REPORT.md) |
| CI pipeline | [`.github/workflows/performance.yml`](../.github/workflows/performance.yml) |
| Local copy of Swag Labs | [`local-aut/`](../local-aut), [`compose.yml`](../compose.yml) |
