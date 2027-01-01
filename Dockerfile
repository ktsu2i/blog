# The web server is cross-compiled on the build machine, so arm64 needs no emulation
FROM --platform=$BUILDPLATFORM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979 AS server
ARG BUILDARCH TARGETARCH
RUN dpkg --add-architecture amd64 && dpkg --add-architecture arm64 && apt-get update \
  && apt-get install --yes --no-install-recommends ca-certificates clang curl git lld musl-dev:amd64 musl-dev:arm64
COPY mise.lock /tmp/
RUN case $BUILDARCH in amd64) name=x86_64 ;; *) name=arm64 ;; esac \
  && url=$(grep -o "https://github.com/anomalyco/blood/releases/download/[^\"]*-linux-$name.tar.gz" /tmp/mise.lock) \
  && sum=$(grep -B1 -F "$url" /tmp/mise.lock | grep -o '[0-9a-f]\{64\}') \
  && curl --fail --silent --show-error --location --output /tmp/blood.tar.gz "$url" \
  && echo "$sum  /tmp/blood.tar.gz" | sha256sum --check \
  && mkdir /opt/blood && tar xzf /tmp/blood.tar.gz -C /opt/blood \
  && ln -s "$(find /opt/blood -name blood -type f | head -1)" /usr/local/bin/blood
WORKDIR /src
COPY package.blood package.lock workspace.blood ./
COPY pkg ./pkg
COPY src ./src
RUN case $TARGETARCH in amd64) arch=x86_64 ;; *) arch=aarch64 ;; esac \
  && blood build container.main --release --target "$arch-unknown-linux-musl" -o /server

FROM scratch
LABEL org.opencontainers.image.source="https://github.com/ktsu2i/blog"
COPY --from=server /server /server
COPY dist/ /site/
USER 101:101
EXPOSE 8080
ENTRYPOINT ["/server"]
