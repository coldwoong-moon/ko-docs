<!-- 원문: https://docs.docker.com/scout/explore/analysis/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout 이미지 분석

저장소에 이미지 분석을 활성화하면 해당 저장소에 푸시하는 새 이미지를 Docker Scout가 자동으로 분석합니다.

이미지 분석은 소프트웨어 자재 명세서(SBOM)와 기타 이미지 메타데이터를 추출하고, 이를 [보안 권고](../deep-dive/advisory-db-sources.md)의 취약점 데이터와 대조하여 평가합니다.

CLI나 Docker Desktop을 사용하여 이미지 분석을 일회성 작업으로 실행하면 Docker Scout는 이미지에 대한 데이터를 저장하지 않습니다. 하지만 컨테이너 이미지 저장소에 Docker Scout를 활성화하면 Docker Scout는 분석 후 이미지의 메타데이터 스냅샷을 저장합니다. 새로운 취약점 데이터가 나오면 Docker Scout가 메타데이터 스냅샷을 사용하여 분석을 다시 조정하므로, 이미지의 보안 상태가 실시간으로 업데이트됩니다. 이러한 동적 평가 덕분에 새로운 CVE 정보가 공개되어도 이미지를 다시 분석할 필요가 없습니다.

Docker Scout 이미지 분석은 Docker Hub 저장소에서 기본적으로 사용할 수 있습니다. 타사 레지스트리와 기타 서비스도 통합할 수 있습니다. 자세한 내용은 [Docker Scout를 다른 시스템과 통합하기](../integrations/index.md)를 참고하세요.

## 저장소에 Docker Scout 활성화하기

각 구독 등급에 Scout를 활성화할 수 있는 저장소가 몇 개 포함되는지 알아보려면 [구독과 기능](https://www.docker.com/pricing?ref=Docs&refAction=DocsScoutAnalysis)을 참고하세요.

타사 레지스트리의 저장소에 이미지 분석을 활성화하려면 먼저 해당 레지스트리가 Docker 조직의 Docker Scout와 통합되어 있어야 합니다. Docker Hub는 기본적으로 통합되어 있습니다. 자세한 내용은 [컨테이너 레지스트리 통합](../integrations/index.md#container-registries)을 참고하세요.

!!! note "Note"

    저장소에 이미지 분석을 활성화하려면 Docker 조직에서 **Editor** 또는 **Owner** 역할이 있어야 합니다.

이미지 분석을 활성화하려면 다음과 같이 합니다.

1. Docker Scout Dashboard에서 [Repository settings](https://scout.docker.com/settings/repos)로 이동합니다.
2. 활성화할 저장소를 선택합니다.
3. **Enable image analysis**를 선택합니다.

저장소에 이미 이미지가 있으면 Docker Scout가 최신 이미지를 자동으로 풀하여 분석합니다.

## 레지스트리 이미지 분석하기

레지스트리에 있는 이미지의 분석을 트리거하려면 Docker Scout와 통합된 레지스트리에서 이미지 분석이 활성화된 저장소로 이미지를 푸시하세요.

!!! note "Note"

    Docker Scout 플랫폼의 이미지 분석에는 이미지에 SBOM 증명이 없는 한 최대 이미지 파일 크기 제한 10GB가 적용됩니다. [최대 이미지 크기](#maximum-image-size)를 참고하세요.

1. `docker login` 명령이나 Docker Desktop의 **Sign in** 버튼을 사용하여 Docker ID로 로그인합니다.
2. 분석할 이미지를 빌드하고 푸시합니다.

    ```console
    $ docker build --push --tag <org>/<image:tag> --provenance=true --sbom=true .
    ```

    `--provenance=true`와 `--sbom=true` 플래그로 빌드하면 이미지에 [빌드 증명](../../build/metadata/attestations/index.md)이 첨부됩니다. Docker Scout는 증명을 사용하여 더 세분화된 분석 결과를 제공합니다.

    !!! note "Note"

        기본 `docker` 드라이버는 [containerd 이미지 저장소](../../desktop/features/containerd.md)를 사용하는 경우에만 빌드 증명을 지원합니다.

3. Docker Scout Dashboard에서 [Images 페이지](https://scout.docker.com/reports/images)로 이동합니다.

    이미지를 레지스트리에 푸시하면 잠시 후 목록에 나타납니다. 분석 결과가 나타나기까지는 몇 분이 걸릴 수 있습니다.

## 로컬에서 이미지 분석하기

Docker Desktop이나 Docker CLI의 `docker scout` 명령을 사용하여 Docker Scout로 로컬 이미지를 분석할 수 있습니다.

### Docker Desktop

!!! note "Note"

    Docker Desktop 백그라운드 인덱싱은 최대 10GB 크기의 이미지를 지원합니다. [최대 이미지 크기](#maximum-image-size)를 참고하세요.

Docker Desktop GUI를 사용하여 로컬에서 이미지를 분석하려면 다음과 같이 합니다.

1. 분석할 이미지를 풀하거나 빌드합니다.
2. Docker Dashboard에서 **Images** 보기로 이동합니다.
3. 목록에서 로컬 이미지 중 하나를 선택합니다.

    그러면 [이미지 세부 정보 보기](image-details-view.md)가 열리고, 선택한 이미지에 대해 Docker Scout 분석이 발견한 패키지와 취약점이 세분화되어 표시됩니다.

### CLI

`docker scout` CLI 명령은 터미널에서 Docker Scout를 사용할 수 있는 명령줄 인터페이스를 제공합니다.

- `docker scout quickview`: 지정한 이미지의 요약입니다. [Quickview](#quickview)를 참고하세요.
- `docker scout cves`: 지정한 이미지의 로컬 분석입니다. [CVE](#cves)를 참고하세요.
- `docker scout compare`: 두 이미지를 분석하고 비교합니다.

기본적으로 결과는 표준 출력으로 출력됩니다. SARIF(Static Analysis Results Interchange Format)와 같은 구조화된 형식으로 결과를 파일로 내보낼 수도 있습니다.

#### Quickview

`docker scout quickview` 명령은 지정한 이미지와 그 기본 이미지에서 발견된 취약점의 개요를 제공합니다.

```console
$ docker scout quickview traefik:latest
    ✓ SBOM of image already cached, 311 packages indexed

  Your image  traefik:latest  │    0C     2H     8M     1L
  Base image  alpine:3        │    0C     0H     0M     0L
```

기본 이미지가 오래된 경우 `quickview` 명령은 기본 이미지를 업데이트하면 이미지의 취약점 노출이 어떻게 달라지는지도 보여 줍니다.

```console
$ docker scout quickview postgres:13.1
    ✓ Pulled
    ✓ Image stored for indexing
    ✓ Indexed 187 packages

  Your image  postgres:13.1                 │   17C    32H    35M    33L
  Base image  debian:buster-slim            │    9C    14H     9M    23L
  Refreshed base image  debian:buster-slim  │    0C     1H     6M    29L
                                            │    -9    -13     -3     +6
  Updated base image  debian:stable-slim    │    0C     0H     0M    17L
                                            │    -9    -14     -9     -6
```

#### CVE

`docker scout cves` 명령은 이미지에 있는 모든 취약점을 전체적으로 보여 줍니다. 이 명령은 심각도나 패키지 유형 등 관심 있는 취약점을 더 정확하게 지정할 수 있는 여러 플래그를 지원합니다.

```console
$ docker scout cves --format only-packages --only-vuln-packages \
  --only-severity critical postgres:13.1
    ✓ SBOM of image already cached, 187 packages indexed
    ✗ Detected 10 vulnerable packages with a total of 17 vulnerabilities

     Name            Version         Type        Vulnerabilities
───────────────────────────────────────────────────────────────────────────
  dpkg        1.19.7                 deb      1C     0H     0M     0L
  glibc       2.28-10                deb      4C     0H     0M     0L
  gnutls28    3.6.7-4+deb10u6        deb      2C     0H     0M     0L
  libbsd      0.9.1-2                deb      1C     0H     0M     0L
  libksba     1.3.5-2                deb      2C     0H     0M     0L
  libtasn1-6  4.13-3                 deb      1C     0H     0M     0L
  lz4         1.8.3-1                deb      1C     0H     0M     0L
  openldap    2.4.47+dfsg-3+deb10u5  deb      1C     0H     0M     0L
  openssl     1.1.1d-0+deb10u4       deb      3C     0H     0M     0L
  zlib        1:1.2.11.dfsg-1        deb      1C     0H     0M     0L
```

이 명령과 사용 방법에 대한 자세한 내용은 CLI 레퍼런스 문서를 참고하세요.

- [`docker scout quickview`](../../reference/cli/docker/scout/quickview.md)
- [`docker scout cves`](../../reference/cli/docker/scout/cves.md)

## 취약점 심각도 평가

Docker Scout는 [권고 출처](../deep-dive/advisory-db-sources.md)의 취약점 데이터를 기반으로 취약점에 심각도 등급을 부여합니다. 권고는 취약점의 영향을 받는 패키지의 유형에 따라 순위와 우선순위가 정해집니다. 예를 들어 취약점이 OS 패키지에 영향을 주는 경우 배포판 유지 관리자가 부여한 심각도 수준이 우선합니다.

우선하는 권고 출처가 CVE에 심각도 등급은 부여했지만 CVSS 점수는 부여하지 않았다면, Docker Scout는 대신 다른 출처의 CVSS 점수를 표시합니다. 이때 우선하는 권고의 심각도 등급과 대체 권고의 CVSS 점수가 함께 표시됩니다. 따라서 우선하는 권고가 CVSS 점수 없이 `LOW` 등급을 부여하고 대체 권고가 CVSS 점수 9.8을 부여한 경우, 취약점의 심각도 등급은 `LOW`이면서 CVSS 점수는 9.8일 수 있습니다.

어떤 출처에서도 CVSS 점수가 부여되지 않은 취약점은 **Unspecified** (U)로 분류됩니다.

Docker Scout는 자체 취약점 지표 시스템을 구현하지 않습니다. 모든 지표는 Docker Scout가 통합하는 보안 권고에서 가져옵니다. 권고마다 취약점을 분류하는 기준값이 다를 수 있습니다. 선택된 권고 출처가 CVSS v4와 v3 데이터를 모두 제공하면 Docker Scout는 CVSS v4를 우선합니다. CVSS v3.x와 v4.0에서 정의한 정성적 심각도 등급은 동일한 점수 범위를 사용합니다.

| CVSS 점수 | 심각도 등급  |
| ---------- | ---------------- |
| 0.1 – 3.9  | **Low** (L)      |
| 4.0 – 6.9  | **Medium** (M)   |
| 7.0 – 8.9  | **High** (H)     |
| 9.0 – 10.0 | **Critical** (C) |

자세한 내용은 [취약점 지표(NIST)](https://nvd.nist.gov/vuln-metrics/cvss)를 참고하세요.

앞에서 설명한 권고 우선순위 지정과 대체 메커니즘 때문에 Docker Scout에 표시되는 심각도 등급은 이 등급 체계와 다를 수 있습니다.

## 최대 이미지 크기

Docker Scout 플랫폼의 이미지 분석과 Docker Desktop의 백그라운드 인덱싱으로 트리거되는 분석에는 이미지 파일 크기 제한 10GB(비압축)가 적용됩니다. 이보다 큰 이미지를 분석하려면 다음과 같이 합니다.

- 빌드 시점에 [SBOM 증명](../../build/metadata/attestations/sbom.md)을 첨부합니다. 이미지에 SBOM 증명이 포함되어 있으면 Docker Scout가 SBOM을 생성하는 대신 이를 사용하므로 10GB 제한이 적용되지 않습니다.
- 또는 [CLI](#cli)를 사용하여 로컬에서 이미지를 분석할 수 있습니다. CLI를 사용할 때는 10GB 제한이 적용되지 않습니다. 이미지에 SBOM 증명이 포함되어 있으면 CLI가 이를 사용하여 분석을 더 빠르게 완료합니다.
