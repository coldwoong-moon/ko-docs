<!-- 원문: https://docs.docker.com/scout/how-tos/view-create-sboms/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout SBOM

[이미지 분석](../explore/analysis.md)은 이미지 SBOM을 사용하여 이미지에 어떤 패키지와 버전이 포함되어 있는지 파악합니다. Docker Scout는 이미지에 SBOM 증명이 있으면 이를 사용합니다(권장). SBOM 증명이 없으면 Docker Scout가 이미지 내용을 인덱싱하여 SBOM을 생성합니다.

## CLI에서 보기

Docker Scout가 생성하는 SBOM의 내용을 보려면 `docker scout sbom` 명령을 사용할 수 있습니다.

```console
$ docker scout sbom [IMAGE]
```

기본적으로 이 명령은 SBOM을 JSON 형식으로 표준 출력에 출력합니다. `docker scout sbom`이 생성하는 기본 JSON 형식은 SPDX-JSON이 아닙니다. SPDX를 출력하려면 `--format spdx` 플래그를 사용하세요.

```console
$ docker scout sbom --format spdx [IMAGE]
```

사람이 읽을 수 있는 목록을 생성하려면 `--format list` 플래그를 사용하세요.

```console
$ docker scout sbom --format list alpine

           Name             Version    Type
───────────────────────────────────────────────
  alpine-baselayout       3.4.3-r1     apk
  alpine-baselayout-data  3.4.3-r1     apk
  alpine-keys             2.4-r1       apk
  apk-tools               2.14.0-r2    apk
  busybox                 1.36.1-r2    apk
  busybox-binsh           1.36.1-r2    apk
  ca-certificates         20230506-r0  apk
  ca-certificates-bundle  20230506-r0  apk
  libc-dev                0.7.2-r5     apk
  libc-utils              0.7.2-r5     apk
  libcrypto3              3.1.2-r0     apk
  libssl3                 3.1.2-r0     apk
  musl                    1.2.4-r1     apk
  musl-utils              1.2.4-r1     apk
  openssl                 3.1.2-r0     apk
  pax-utils               1.3.7-r1     apk
  scanelf                 1.3.7-r1     apk
  ssl_client              1.36.1-r2    apk
  zlib                    1.2.13-r1    apk
```

`docker scout sbom` 명령에 대한 자세한 내용은 [CLI 레퍼런스](../../reference/cli/docker/scout/sbom.md)를 참고하세요.

## 빌드 증명으로 첨부하기 {#attest}

빌드 시점에 SBOM을 생성하여 이미지에 [증명](../../build/metadata/attestations/index.md)으로 첨부할 수 있습니다. BuildKit은 기본 SBOM 생성기를 제공하며, 이는 Docker Scout가 사용하는 것과 다릅니다. `docker build` 명령의 `--attest` 플래그를 사용하여 Docker Scout SBOM 생성기를 사용하도록 BuildKit을 구성할 수 있습니다. Docker Scout SBOM 인덱서는 더 풍부한 결과를 제공하고 Docker Scout 이미지 분석과의 호환성을 높여 줍니다.

```console
$ docker build --tag <org>/<image> \
  --attest type=sbom,generator=docker/scout-sbom-indexer:latest \
  --push .
```

SBOM 증명이 있는 이미지를 빌드하려면 [containerd 이미지 저장소](../../desktop/features/containerd.md) 기능을 사용하거나, `docker-container` 빌더를 `--push` 플래그와 함께 사용하여 이미지를 증명과 함께 레지스트리로 직접 푸시해야 합니다. 기존 이미지 저장소는 이미지에 증명을 추가하는 데 필요한 매니페스트 목록이나 이미지 인덱스를 지원하지 않습니다.

## 파일로 추출하기

이미지의 SBOM을 SPDX JSON 파일로 추출하는 명령은 이미지가 레지스트리에 푸시되었는지, 로컬 이미지인지에 따라 다릅니다.

### 원격 이미지

이미지의 SBOM을 추출하여 파일로 저장하려면 `docker
buildx imagetools inspect` 명령을 사용할 수 있습니다. 이 명령은 레지스트리에 있는 이미지에만 작동합니다.

```console
$ docker buildx imagetools inspect <image> --format "{{ json .SBOM }}" > sbom.spdx.json
```

### 로컬 이미지

로컬 이미지의 SPDX 파일을 추출하려면 `local` 내보내기 도구로 이미지를 빌드하고 `scout-sbom-indexer` SBOM 생성기 플러그인을 사용하세요.

다음 명령은 SBOM을 `build/sbom.spdx.json` 파일로 저장합니다.

```console
$ docker build --attest type=sbom,generator=docker/scout-sbom-indexer:latest \
  --output build .
```
