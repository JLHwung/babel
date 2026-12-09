# syntax=docker/dockerfile:1

# The `jsc` shell of an old Safari release, built from the WebKit source.
#
#   docker build test/engines/images/jsc -t jsc:safari-10.1 \
#     --build-arg WEBKIT_TAG=Safari-603.1.30 --build-arg BASE_IMAGE=ubuntu:16.04
#   docker run --rm -v "${PWD}:/w:ro" jsc:safari-10.1 /w/file.js
#
# BASE_IMAGE must be old enough to compile the release: newer compilers reject
# the old WebKit sources. See build.sh for the per-release source fixes.

ARG BASE_IMAGE=ubuntu:16.04

# Fetch the sources with a recent git (sparse checkout, partial clone), since
# the git of old base images can't do either.
FROM alpine:3.22 AS source
ARG WEBKIT_TAG
RUN apk add --no-cache git
RUN git clone --quiet --depth 1 --branch "${WEBKIT_TAG}" --filter=blob:none \
      --sparse https://github.com/WebKit/WebKit.git /webkit \
 && git -C /webkit sparse-checkout set \
      Source/JavaScriptCore Source/WTF Source/bmalloc Source/cmake \
      Source/ThirdParty/gtest Tools/Scripts \
 && rm -rf /webkit/.git

FROM ${BASE_IMAGE} AS build
ARG WEBKIT_TAG
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      bison cmake flex g++ gperf libicu-dev ninja-build perl python ruby \
 && rm -rf /var/lib/apt/lists/*
COPY --from=source /webkit /webkit
COPY build.sh /build.sh
RUN WEBKIT_TAG="${WEBKIT_TAG}" sh /build.sh

FROM ${BASE_IMAGE}
ARG WEBKIT_TAG
LABEL org.opencontainers.image.source="https://github.com/babel/babel" \
      org.opencontainers.image.description="JavaScriptCore shell (jsc) built from WebKit ${WEBKIT_TAG}, used to test Babel's bugfix plugins" \
      org.opencontainers.image.licenses="LGPL-2.1-only AND BSD-2-Clause" \
      org.opencontainers.image.version="${WEBKIT_TAG}"
COPY --from=build /out/ /usr/local/
RUN ldconfig && jsc -e 'print("ok")'
ENTRYPOINT ["jsc"]
