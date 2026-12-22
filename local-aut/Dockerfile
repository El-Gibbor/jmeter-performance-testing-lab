# Local copy of Swag Labs, for load levels that the live site's rate limit blocks.
# It downloads the build that is live on www.saucedemo.com when the image is built,
# so it serves exactly the files the test plan requests from the real site.
FROM nginx:1.27-alpine

ARG SITE=https://www.saucedemo.com

WORKDIR /usr/share/nginx/html

RUN apk add --no-cache curl \
 && rm -rf ./* && mkdir assets \
 && curl -fsS -o index.html "$SITE/" \
 && for f in favicon.ico manifest.json icon-192x192.png 404.html; do curl -fsS -o "$f" "$SITE/$f"; done \
 && for a in $(grep -oE 'assets/index-[A-Za-z0-9_-]+\.(js|css)' index.html); do curl -fsS -o "$a" "$SITE/$a"; done \
 && for a in $(grep -ohE 'assets/[A-Za-z0-9._-]+\.(js|jpg|png)' assets/*.js | sort -u); do curl -fsS -o "$a" "$SITE/$a"; done \
 && apk del curl \
 && ls -l . assets

COPY nginx.conf /etc/nginx/conf.d/default.conf

HEALTHCHECK --interval=5s --timeout=3s --retries=5 CMD wget -q -O /dev/null http://localhost/ || exit 1
