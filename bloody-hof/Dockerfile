FROM debian:trixie-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates clang curl git lld && rm -rf /var/lib/apt/lists/*
ARG BLOOD_VERSION=0.0.28
RUN set -eu; \
    case "$(uname -m)" in x86_64) host=linux-x86_64 ;; aarch64) host=linux-arm64 ;; *) exit 1 ;; esac; \
    base="https://github.com/anomalyco/blood/releases/download/v$BLOOD_VERSION"; file="blood-$BLOOD_VERSION-$host.tar.gz"; \
    cd /tmp; curl -fsSLO "$base/$file"; curl -fsSLO "$base/SHA256SUMS.txt"; \
    grep "  $file\$" SHA256SUMS.txt | sha256sum -c -; \
    mkdir /opt/blood; tar -xzf "$file" -C /opt/blood; rm "$file"
ENV PATH=/opt/blood:$PATH BLOOD_TOOLCHAIN=local BLOOD_CPU=generic
WORKDIR /src
COPY workspace.blood package.lock ./
COPY packages packages
COPY web web
COPY scripts scripts
RUN blood check && blood test && scripts/build.sh

FROM debian:trixie-slim
RUN useradd -r -u 10001 hof
COPY --from=build /src/dist /app/dist
WORKDIR /app
USER hof
ENV PORT=8787
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=3s CMD ["bash", "-c", "exec 3<>/dev/tcp/127.0.0.1/$PORT && printf 'GET /health HTTP/1.0\\r\\n\\r\\n' >&3 && grep -q ok <&3"]
CMD ["dist/server"]
