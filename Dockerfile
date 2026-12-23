FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03

LABEL org.opencontainers.image.source="https://github.com/ktsu2i/blog"

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
# Copy only: dist/ is built beforehand, so arm64 needs no emulation
COPY dist/ /usr/share/nginx/html/
