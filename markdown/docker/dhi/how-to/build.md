<!-- 원문: https://docs.docker.com/dhi/how-to/build/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Image 만들기 및 빌드하기

Docker Hardened Images(DHI)는 기존 Dockerfile 대신 선언적 YAML 정의 파일로 빌드됩니다. 하나의 YAML 파일이 패키지, 사용자, 환경 변수, 진입점, 메타데이터 등 이미지에 들어가는 내용을 정확히 기술합니다. DHI 빌드 시스템은 필요한 패키지만 포함하고 소프트웨어 자재 명세서(Software Bill of Materials, SBOM)와 SLSA Build Level 3 출처 증명이 있는 서명된 이미지를 생성합니다.

이 페이지에서는 DHI 정의 파일을 작성하고, 로컬에서 이미지를 빌드하고, 빌드 스테이지, 서드파티 저장소, 파일 경로, dev 변형 같은 고급 패턴을 사용하는 방법을 설명합니다.

!!! important "Important"

    DHI 빌드 시스템은 `dhi.io`에서 기본 이미지와 빌드 도구를 풀하므로, 정의 파일을 빌드하기 전에 해당 레지스트리에 인증해야 합니다. 로그인할 때 Docker ID 자격 증명(Docker Hub에서 사용하는 것과 같은 사용자 이름과 비밀번호)을 사용하세요.

    `docker login dhi.io`를 실행하여 인증합니다.

## DHI 빌드와 Dockerfile의 차이점

Dockerfile은 `RUN`, `COPY`, `FROM` 같은 명령형 지시문의 나열입니다. DHI 정의 파일은 선언적 명세입니다. 이미지의 원하는 상태를 기술하면 빌드 시스템이 그것을 만들어 내는 방법을 알아냅니다.

모든 DHI 정의는 어떤 DHI 빌드 프런트엔드를 사용할지 BuildKit에 알리는 syntax 지시문으로 시작합니다. 프런트엔드는 기본 Dockerfile 파서 대신 YAML 정의를 파싱하고 처리하는 구성 요소입니다.

```yaml
# syntax=dhi.io/build:2-alpine3.23
```

프런트엔드 버전은 기반 배포판에 대응합니다.

| 배포판 | syntax 지시문 |
|---------------------|----------------------------------------|
| Alpine 3.22         | `# syntax=dhi.io/build:2-alpine3.22`  |
| Alpine 3.23         | `# syntax=dhi.io/build:2-alpine3.23`  |
| Alpine 3.24         | `# syntax=dhi.io/build:2-alpine3.24`  |
| Debian 12 (Bookworm)| `# syntax=dhi.io/build:2-debian12`    |
| Debian 13 (Trixie)  | `# syntax=dhi.io/build:2-debian13`    |

DHI 빌드 시스템은 YAML을 읽고, 지정된 저장소에서 패키지를 확인하고, 파일 시스템을 조립하고, 사용자 계정을 만들고, 메타데이터를 설정하고, 서명된 OCI 이미지를 생성합니다.

## 카탈로그를 참고 자료로 살펴보기

[DHI 카탈로그 저장소](https://github.com/docker-hardened-images/catalog)는 Apache 2.0 라이선스의 오픈 소스이며 모든 공식 이미지 정의를 포함합니다. 기존 정의를 살펴보는 것이 다양한 이미지 유형의 YAML 패턴을 배우는 가장 좋은 방법입니다.

카탈로그는 다음 디렉터리 구조를 따릅니다.

```text
catalog/
├── image/
│   ├── alpine-base/
│   │   ├── alpine-3.23/
│   │   │   ├── 3.23.yaml            # runtime variant
│   │   │   └── 3.23-dev.yaml        # dev variant
│   │   ├── guides.md
│   │   ├── info.yaml
│   │   ├── logo.svg
│   │   └── overview.md
│   ├── nginx/
│   │   ├── alpine-3.22/
│   │   ├── alpine-3.23/
│   │   │   ├── mainline.yaml
│   │   │   ├── mainline-dev.yaml
│   │   │   ├── stable.yaml
│   │   │   └── stable-dev.yaml
│   │   ├── debian-12/
│   │   ├── debian-13/
│   │   ├── bin/
│   │   ├── guides.md
│   │   ├── info.yaml
│   │   ├── logo.svg
│   │   └── overview.md
│   └── redis/
│       ├── debian-13/
│       │   ├── 8.0.yaml              # runtime
│       │   ├── 8.0-dev.yaml          # dev
│       │   ├── 8.0-compat.yaml       # compat runtime
│       │   └── 8.0-compat-dev.yaml   # compat dev
│       ├── guides.md
│       ├── info.yaml
│       ├── logo.svg
│       └── overview.md
├── chart/
└── package/
```

각 이미지는 배포판별로 변형을 구성합니다. 이미지는 여러 변형 유형을 지원합니다.

- `runtime` 변형은 최소한으로 구성되며 보통 루트가 아닌 사용자로 실행됩니다.
- `dev` 변형은 셸, 패키지 관리자, 개발 도구를 추가합니다.
- 호환성 변형은 기존 워크플로에서 사용할 수 있도록 `bash`, `coreutils`, `grep`, `sed` 같은 일반적인 셸 유틸리티를 추가합니다. 호환성 이미지는 `runtime` 또는 `dev` 변형과 함께 `flavor: compat` 필드를 사용합니다.
- 호환성-dev 변형은 호환성 패키지와 dev 도구를 결합합니다.

일부 이미지는 `sfw`(소프트웨어 프레임워크) 변형 같은 추가 플레이버도 지원합니다. 각 이미지에서 사용할 수 있는 변형의 전체 목록은 카탈로그를 참고하세요.

## 직접 해 보기: 카탈로그 이미지 빌드하기

직접 정의를 작성하기 전에 GitHub에서 기존 카탈로그 이미지를 바로 빌드해 보세요.

```console
$ docker buildx build \
    https://raw.githubusercontent.com/docker-hardened-images/catalog/refs/heads/main/image/alpine-base/alpine-3.23/3.23.yaml \
    --sbom=generator=dhi.io/scout-sbom-indexer:1 \
    --provenance=1 \
    --tag my-alpine-base:3.23 \
    --load
```

이 명령은 GitHub에서 정의 파일을 직접 다운로드하여 로컬에서 빌드합니다. 빌드가 끝나면 이미지를 확인합니다.

```console
$ docker images my-alpine-base
```

이미지를 수정하려면 카탈로그를 클론하고 로컬에서 YAML 파일을 편집합니다.

```console
$ git clone https://github.com/docker-hardened-images/catalog.git
$ cd catalog
```

## YAML 스키마 레퍼런스

다음 섹션에서는 DHI 정의 파일에서 사용할 수 있는 필드를 설명합니다.

### 필수 필드

모든 정의에는 다음 최상위 필드가 포함되어야 합니다.

| 필드 | 설명 |
|-------------|---------------------------------------------------------------------|
| `name`      | 사람이 읽을 수 있는 이미지 이름. |
| `image`     | `dhi.io/my-image` 같은 전체 레지스트리 경로. |
| `variant`   | 이미지 변형 유형: `runtime` 또는 `dev`. |
| `tags`      | 이미지 태그 목록. |
| `platforms`  | `linux/amd64`와 `linux/arm64` 같은 대상 아키텍처. |
| `contents`  | 패키지 저장소와 설치할 패키지. |

### 이미지 메타데이터

다음 필드는 이미지에 메타데이터를 추가합니다.

| 필드 | 설명 |
|---------------|-------------------------------------------------------------------|
| `os-release`  | 이미지 안의 `/etc/os-release` 내용을 정의합니다. |
| `annotations` | 설명과 라이선스 같은 OCI 이미지 어노테이션. |
| `dates`       | 릴리스 날짜와 지원 종료 날짜. |
| `vars`        | 템플릿에 사용하는 빌드 시점 변수. |
| `flavor`      | 호환성 이미지를 나타내는 `compat` 같은 이미지 플레이버 한정자. |

### 컨테이너 구성

다음 필드는 컨테이너가 실행되는 방식을 제어합니다.

| 필드 | 설명 |
|---------------|-------------------------------------------------------------------|
| `accounts`    | 사용자, 그룹, `run-as` 사용자. |
| `environment` | 환경 변수. |
| `entrypoint`  | 컨테이너 진입점 명령. |
| `cmd`         | 기본 명령 인수. |
| `work-dir`    | 컨테이너 안의 작업 디렉터리. |
| `volumes`     | 볼륨 마운트 지점. |
| `ports`       | 노출되는 네트워크 포트. |
| `paths`       | 만들 디렉터리, 파일, 심볼릭 링크. |

### 고급 필드

다음 필드는 더 복잡한 빌드 패턴을 지원합니다.

| 필드 | 설명 |
|----------------------|--------------------------------------------------------------|
| `contents.builds`    | 셸 파이프라인이 있는 빌드 스테이지. |
| `contents.keyring`   | 서드파티 패키지 저장소의 서명 키. |
| `contents.artifacts` | 포함할 미리 빌드된 OCI 아티팩트. |
| `contents.mappings`  | SBOM 정확도를 위한 패키지 URL(purl) 매핑. |
| `contents.files`     | 체크섬과 함께 Git URL에서 가져오는 소스 파일. |

## 최소 이미지 만들기

가장 단순한 정의인, 루트가 아닌 사용자가 있는 Alpine 기본 이미지부터 시작합니다.

프로젝트용 디렉터리를 만들고 `base.yaml`이라는 파일을 추가합니다.

```yaml
# syntax=dhi.io/build:2-alpine3.23

name: My Base Image
image: my-registry/my-base
variant: runtime
tags:
  - "1.0.0"
  - "1.0"
platforms:
  - linux/amd64
  - linux/arm64

contents:
  repositories:
    - https://dl-cdn.alpinelinux.org/alpine/v3.23/main
    - https://dl-cdn.alpinelinux.org/alpine/v3.23/community
  packages:
    - alpine-baselayout-data
    - busybox
    - ca-certificates-bundle

accounts:
  run-as: nonroot
  users:
    - name: nonroot
      uid: 65532
      gid: 65532
  groups:
    - name: nonroot
      gid: 65532
      members:
        - nonroot

os-release:
  name: Docker Hardened Images (Alpine)
  id: alpine
  version-id: "3.23"
  pretty-name: My Hardened Image
  home-url: https://docker.com/products/hardened-images/
  bug-report-url: https://docker.com/support/

environment:
  SSL_CERT_FILE: /etc/ssl/certs/ca-certificates.crt

annotations:
  org.opencontainers.image.description: A minimal Alpine base image

cmd:
  - /bin/sh
```

이 정의의 내용은 다음과 같습니다.

- `contents.repositories`는 Alpine 패키지 미러의 전체 URL을 사용합니다.
- `contents.packages`는 정확한 Alpine 패키지 이름을 나열합니다.
- `accounts` 블록은 `nonroot` 사용자(UID 65532)를 만들고 컨테이너의 기본 사용자로 설정합니다.
- `os-release` 블록은 `/etc/os-release`에 나타나는 내용을 정의합니다. 항상 `home-url`과 함께 `bug-report-url`을 포함하세요.
- `annotations` 블록은 레지스트리와 Docker Scout 보고서에 표시되는 OCI 메타데이터를 추가합니다.

이미지를 빌드합니다.

```console
$ docker buildx build . -f base.yaml \
    --sbom=generator=dhi.io/scout-sbom-indexer:1 \
    --provenance=1 \
    --tag my-base:latest \
    --load
```

!!! note "Note"

    스펙 파일의 `tags` 필드는 이미지 메타데이터(이미지 매니페스트에 포함되는 변형 및 버전 레이블)를 정의합니다. CLI의 `--tag` 플래그는 이미지를 푸시하거나 불러올 때 사용하는 OCI 이미지 참조를 설정합니다. 둘은 용도가 서로 다릅니다. 스펙 파일의 태그는 *이미지가 무엇인지*를 설명하고, CLI 태그는 *이미지가 저장되는 위치*를 결정합니다.

## 서드파티 저장소와 함께 Debian 기반 사용하기

Debian 패키지나 서드파티 APT 저장소가 필요한 애플리케이션에는 Debian syntax 지시문을 사용합니다. 다음 예시는 공식 Redis APT 저장소에서 Redis 이미지를 빌드합니다.

`redis.yaml`이라는 파일을 만듭니다.

```yaml
# syntax=dhi.io/build:2-debian13

name: Redis 8.0.x
image: my-registry/my-redis
variant: runtime
tags:
  - "8.0"
  - "8.0.5"
platforms:
  - linux/amd64
  - linux/arm64

contents:
  repositories:
    - deb [signed-by=/usr/share/keyrings/redis-archive-keyring.gpg] https://packages.redis.io/deb trixie main
  keyring:
    - https://packages.redis.io/gpg
  packages:
    - '!libelogind0'
    - '!mawk'
    - '!original-awk'
    - base-files
    - libpcre2-8-0
    - libssl3t64
    - libstdc++6
    - libsystemd0
    - redis=6:8.0.5-1rl1~trixie1
    - redis-server=6:8.0.5-1rl1~trixie1
    - redis-tools=6:8.0.5-1rl1~trixie1
    - tini
  mappings:
    redis: pkg:deb/redis/redis@6:8.0.5-1rl1~trixie1?os_name=debian&os_version=13
    redis-server: pkg:deb/redis/redis-server@6:8.0.5-1rl1~trixie1?os_name=debian&os_version=13
    redis-tools: pkg:deb/redis/redis-tools@6:8.0.5-1rl1~trixie1?os_name=debian&os_version=13

accounts:
  run-as: nonroot
  users:
    - name: nonroot
      uid: 65532
      gid: 65532
  groups:
    - name: nonroot
      gid: 65532
      members:
        - nonroot

os-release:
  name: Docker Hardened Images (Debian)
  id: debian
  version-id: "13"
  version-codename: trixie
  pretty-name: Docker Hardened Images/Debian GNU/Linux 13 (trixie)
  home-url: https://docker.com/products/hardened-images/
  bug-report-url: https://docker.com/support/

work-dir: /data

environment:
  REDIS_VERSION: 8.0.5

annotations:
  org.opencontainers.image.description: A minimal Redis image
  org.opencontainers.image.licenses: AGPL-3.0-only

entrypoint:
  - /usr/bin/tini
  - --

cmd:
  - redis-server
  - /etc/redis/redis.conf
  - --include
  - /etc/redis/conf.d/*.conf
```

이 예시에서는 여러 패턴을 소개합니다.

- **서드파티 저장소**: `repositories` 필드는 APT 소스에 Debian의 `deb [signed-by=...] URL suite component` 형식을 사용합니다.
- **키링**: `keyring` 필드는 서드파티 저장소의 패키지를 검증하는 데 사용하는 GPG 키를 다운로드합니다.
- **패키지 제외**: 패키지 이름 앞에 `!`를 붙이면 명시적으로 제외됩니다. 이렇게 하면 원하지 않는 의존성이 설치되는 것을 막을 수 있습니다. 여기서는 `!libelogind0`, `!mawk`, `!original-awk`가 제외됩니다.
- **Debian 버전 고정**: 정확한 패키지 버전을 고정하려면 전체 에포크 형식인 `redis-server=6:8.0.5-1rl1~trixie1`을 사용합니다.
- **SBOM 매핑**: `mappings` 필드는 Docker Scout가 SBOM에서 소프트웨어를 정확하게 식별할 수 있도록 패키지 URL(purl) 메타데이터를 제공합니다.
- **init 프로세스**: `entrypoint`는 시그널 전달과 좀비 프로세스 회수를 처리하는 경량 init 프로세스(PID 1)로 `tini`를 사용합니다.
- **구성 포함**: `cmd`는 `paths` 섹션에서 만든 구성 파일을 시작할 때 불러오도록 `--include /etc/redis/conf.d/*.conf`를 사용합니다.

## 경로 만들기

`paths` 필드를 사용하면 이미지 안에 디렉터리, 인라인 내용이 있는 파일, 심볼릭 링크를 만들 수 있습니다. 다음 예시는 동작에 필요한 경로를 추가하여 Redis 정의를 확장합니다.

```yaml
paths:
  - type: directory
    path: /var/lib/redis
    uid: 65532
    gid: 65532
    mode: "0755"
  - type: directory
    path: /var/log/redis
    uid: 65532
    gid: 65532
    mode: "0755"
  - type: directory
    path: /run/redis/
    uid: 65532
    gid: 65532
    mode: "0755"
  - type: directory
    path: /data
    uid: 65532
    gid: 65532
    mode: "0755"
  - type: file
    path: /etc/redis/conf.d/docker.conf
    content: |
      daemonize no
      bind 0.0.0.0 -::1
      logfile ""
    uid: 0
    gid: 0
    mode: "0555"
  - type: symlink
    path: /usr/bin/redis-sentinel
    uid: 0
    gid: 0
    source: /usr/bin/redis-check-rdb
```

세 가지 경로 유형을 사용할 수 있습니다.

| 유형 | 필수 필드 | 설명 |
|-------------|----------------------------------|--------------------------------------|
| `directory` | `path`, `uid`, `gid`, `mode`     | 빈 디렉터리를 만듭니다. |
| `file`      | `path`, `content`, `uid`, `gid`, `mode` | 인라인 내용이 있는 파일을 만듭니다. |
| `symlink`   | `path`, `source`, `uid`, `gid`   | 심볼릭 링크를 만듭니다. |

`mode` 필드는 8진수 권한 비트를 문자열로 표현합니다. 예를 들어 `"0755"`는 소유자의 읽기-쓰기-실행 권한을, `"0555"`는 모든 사용자의 읽기-실행 권한을 나타냅니다. `file` 유형은 YAML 여러 줄 문자열을 사용한 인라인 `content`를 지원합니다.

## 빌드 스테이지 추가하기

파일 구성, 심볼릭 링크 생성, 권한 조정처럼 빌드 중에 셸 명령을 실행해야 하는 이미지에는 `contents.builds` 필드를 사용합니다. 각 빌드 스테이지에는 자체 패키지, 이름이 지정된 단계로 이루어진 파이프라인, 출력 매핑이 있습니다.

다음 예시는 빌드 중에 Nginx가 비특권 포트에서 실행되고 서버 토큰을 비활성화하도록 구성합니다.

```yaml
# syntax=dhi.io/build:2-alpine3.23

name: Nginx mainline
image: my-registry/my-nginx
variant: runtime
tags:
  - "1.29"
platforms:
  - linux/amd64
  - linux/arm64

contents:
  repositories:
    - https://dl-cdn.alpinelinux.org/alpine/v3.23/main
    - https://dl-cdn.alpinelinux.org/alpine/v3.23/community
    - http://nginx.org/packages/mainline/alpine/v3.23/main
  keyring:
    - https://nginx.org/keys/nginx_signing.rsa.pub
  packages:
    - alpine-baselayout-data
    - busybox
    - musl-utils
    - nginx=1.29.5-r1
  builds:
    - name: nginx
      contents:
        repositories:
          - https://dl-cdn.alpinelinux.org/alpine/v3.23/main
          - https://dl-cdn.alpinelinux.org/alpine/v3.23/community
          - http://nginx.org/packages/mainline/alpine/v3.23/main
        keyring:
          - https://nginx.org/keys/nginx_signing.rsa.pub
        packages:
          - alpine-baselayout-data
          - bash
          - musl-utils
          - nginx=1.29.5-r1
      pipeline:
        - name: install
          runs: |
            set -eux -o pipefail

            ln -sf /dev/stdout /var/log/nginx/access.log
            ln -sf /dev/stderr /var/log/nginx/error.log

            sed -i "s,listen       80;,listen       8080;," /etc/nginx/conf.d/default.conf
            sed -i "/user  nginx;/d" /etc/nginx/nginx.conf
            sed -i "s,pid        /run/nginx.pid;,pid        /var/run/nginx.pid;," /etc/nginx/nginx.conf
            sed -i '/^http {$/a\    server_tokens off;' /etc/nginx/nginx.conf

            chown -R 65532:65532 /var/cache/nginx
            chmod -R g+w /var/cache/nginx
            chown -R 65532:65532 /etc/nginx
            chmod -R g+w /etc/nginx
            chown -R 65532:65532 /run
            chown -R 65532:65532 /run/lock
            chown -R 65532:65532 /var/run
            chown -R 65532:65532 /var/log/nginx
      outputs:
        - source: /
          target: /
          uid: 0
          gid: 0
          diff: true

accounts:
  run-as: nginx
  users:
    - name: nginx
      uid: 65532
      gid: 65532
  groups:
    - name: nginx
      gid: 65532
      members:
        - nginx
    - name: www-data
      gid: 82

os-release:
  name: Docker Hardened Images (Alpine)
  id: alpine
  version-id: "3.23"
  pretty-name: Docker Hardened Images/Alpine Linux v3.23
  home-url: https://docker.com/products/hardened-images/
  bug-report-url: https://docker.com/support/

environment:
  NGINX_VERSION: 1.29.5-r1

annotations:
  org.opencontainers.image.description: A minimal Nginx image
  org.opencontainers.image.licenses: BSD-2-Clause

entrypoint:
  - nginx

cmd:
  - -g
  - daemon off;

ports:
  - 8080/tcp
```

이 정의의 주요 패턴은 다음과 같습니다.

| 요소 | 설명 |
|-------------|----------------------------------------------------------------------------|
| `contents`  | 각 빌드 스테이지에는 자체 `contents` 섹션이 있습니다. `bash`처럼 빌드 중에만 필요한 패키지를 포함하세요. |
| `pipeline`  | 셸 명령을 실행하는 이름이 지정된 단계를 포함합니다. 스크립트는 항상 `set -eux -o pipefail`로 시작하세요. |
| `outputs`   | 빌드 스테이지의 결과를 최종 이미지로 복사합니다. `diff: true`를 설정하면 변경된 파일만 복사하여 이미지를 최소한으로 유지합니다. |
| `accounts`  | Nginx는 `nonroot` 대신 전용 `nginx` 사용자(UID 65532)를 사용합니다. 웹 서버 호환성을 위해 `www-data` 그룹(GID 82)도 만듭니다. |
| `musl-utils` | Alpine 기반 Nginx 이미지의 주 패키지와 빌드 패키지 모두에 필요합니다. |

## OCI 아티팩트를 패키지 소스로 사용하기

Alpine이나 Debian 저장소에서 패키지를 설치하는 대신, DHI 패키지 아티팩트에서 미리 빌드된 바이너리를 풀할 수 있습니다. 카탈로그는 Python과 Node.js 같은 이미지를 이 방식으로 빌드합니다. 런타임을 별도로 컴파일하여 OCI 아티팩트로 게시한 다음, 이미지 정의에서 다이제스트로 참조합니다.

`contents` 아래에 `artifacts` 필드를 추가합니다.

```yaml
contents:
  repositories:
    - https://dl-cdn.alpinelinux.org/alpine/v3.23/main
    - https://dl-cdn.alpinelinux.org/alpine/v3.23/community
  packages:
    - alpine-baselayout-data
    - bzip2
    - ca-certificates-bundle
    - expat
    - gdbm
    - libffi
    - mpdecimal
    - musl
    - ncurses
    - openssl
    - readline
    - sqlite-libs
    - tzdata
    - zlib
  artifacts:
    - name: dhi.io/pkg-python:3.13.12-alpine3.23@sha256:052b3b915055006a27c42470eed5c65d7ee92d2c3de47ecaedcc6bbd36077b95
      includes:
        - opt/**
      uid: 0
      gid: 0
```

| 필드 | 설명 |
|------------|------------------------------------------------------------------------------|
| `name`     | 다이제스트로 고정한 전체 OCI 참조. 재현성을 위해 항상 `@sha256:`을 사용하세요. |
| `includes` | 아티팩트에서 추출할 파일의 glob 패턴. 경로는 파일 시스템 루트를 기준으로 해석됩니다. `opt/**`는 `/opt` 경로 아래의 모든 것을 포함합니다. |
| `excludes` | 건너뛸 파일의 glob 패턴. 헤더, 문서, 사용하지 않는 바이너리를 제거할 때 유용합니다. |
| `uid`, `gid` | 추출된 파일의 소유권. |

사용 가능한 DHI 패키지는 카탈로그 저장소의 [`package/`](https://github.com/docker-hardened-images/catalog/tree/main/package) 디렉터리에 있습니다.

## dev 변형 만들기

이미지의 dev 변형은 셸, 패키지 관리자, 개발 도구를 추가합니다. 이는 디버깅할 때와 멀티 스테이지 워크플로에서 빌드 스테이지로 사용할 때 유용합니다.

dev 변형을 만들려면 `variant` 필드를 변경하고 root 접근을 활성화합니다.

```yaml
# syntax=dhi.io/build:2-alpine3.23

name: Alpine 3.23 Base (dev)
image: my-registry/my-base
variant: dev
tags:
  - "1.0-dev"
platforms:
  - linux/amd64
  - linux/arm64

contents:
  repositories:
    - https://dl-cdn.alpinelinux.org/alpine/v3.23/main
    - https://dl-cdn.alpinelinux.org/alpine/v3.23/community
  packages:
    - alpine-baselayout-data
    - apk-tools
    - busybox
    - ca-certificates-bundle

accounts:
  root: true
  run-as: root
  users:
    - name: nonroot
      uid: 65532
      gid: 65532
  groups:
    - name: nonroot
      gid: 65532
      members:
        - nonroot

os-release:
  name: Docker Hardened Images (Alpine)
  id: alpine
  version-id: "3.23"
  pretty-name: Docker Hardened Images/Alpine Linux v3.23
  home-url: https://docker.com/products/hardened-images/
  bug-report-url: https://docker.com/support/

environment:
  SSL_CERT_FILE: /etc/ssl/certs/ca-certificates.crt

annotations:
  org.opencontainers.image.description: A minimal Alpine base image

cmd:
  - /bin/sh
```

runtime 변형과의 주요 차이점은 다음과 같습니다.

- `variant: runtime` 대신 `variant: dev`를 사용합니다.
- `accounts.root: true`는 root 계정을 활성화합니다.
- `run-as: root`는 root를 기본 사용자로 설정합니다.
- 패키지에 `apk-tools`를 추가하여 이미지에 패키지 관리자를 제공합니다.
- 애플리케이션이 런타임에 비특권 사용자로 전환할 수 있도록 `nonroot` 사용자는 여전히 정의되어 있습니다.

Debian 기반 dev 변형에는 `apk-tools` 대신 `apt`를 추가하고 `DEBIAN_FRONTEND: noninteractive` 환경 변수를 포함하세요.

## 호환성 변형 만들기

호환성 변형은 표준 Linux 사용자 영역을 기대하는 스크립트와 자동화 도구에서 사용할 수 있도록 일반적인 셸 유틸리티를 포함합니다. 호환성 이미지는 `flavor` 필드를 사용합니다.

```yaml
variant: runtime
flavor: compat
```

호환성 변형은 애플리케이션 패키지와 함께 `bash`, `coreutils`, `findutils`, `grep`, `hostname`, `openssl`, `procps`, `sed` 같은 패키지를 추가합니다. 호환성-dev 변형은 호환성 패키지와 dev 도구를 모두 결합합니다.

```yaml
variant: dev
flavor: compat
```

호환성 패턴의 전체 예시는 카탈로그의 Redis 호환성 이미지를 참고하세요.

## 포트와 볼륨 설정하기

`ports` 필드를 사용하여 컨테이너가 노출하는 포트를 선언합니다. 컨테이너를 루트가 아닌 사용자로 실행할 때는 항상 비특권 포트(1024보다 큰 포트)를 사용하세요.

```yaml
ports:
  - 8080/tcp
```

`volumes` 필드를 사용하여 볼륨 마운트 지점을 선언합니다.

```yaml
volumes:
  - /data
```

## 어노테이션 설정하기

OCI 어노테이션은 기계가 읽을 수 있는 메타데이터를 이미지에 추가합니다. `annotations` 필드를 사용합니다.

```yaml
annotations:
  org.opencontainers.image.description: A minimal hardened application image
  org.opencontainers.image.licenses: Apache-2.0
```

이러한 어노테이션은 Docker Scout 보고서와 컨테이너 레지스트리 인터페이스에 나타납니다.

## 빌드 및 확인하기

### 이미지 빌드하기

로컬 테스트용으로 단일 플랫폼 이미지를 빌드합니다.

```console
$ docker buildx build . -f my-image.yaml \
    --sbom=generator=dhi.io/scout-sbom-indexer:1 \
    --provenance=1 \
    --tag my-image:latest \
    --load
```

### SBOM 살펴보기

생성된 소프트웨어 자재 명세서를 봅니다.

```console
$ docker scout sbom my-image:latest
```

### 취약점 스캔하기

알려진 CVE 데이터베이스와 대조하여 이미지를 검사합니다.

```console
$ docker scout cves my-image:latest
```

### 강화되지 않은 이미지와 비교하기

동등한 강화되지 않은 이미지와 비교하여 보안 개선 정도를 측정합니다.

```console
$ docker scout compare my-image:latest \
    --to <non-hardened-equivalent>:<tag> \
    --platform linux/amd64
```

`<non-hardened-equivalent>`를 비교하려는 Docker Official Image나 커뮤니티 이미지로 바꾸세요.

### Docker Debug로 살펴보기

os-release와 진입점 구성을 확인합니다.

```console
$ docker debug my-image:latest
```

출력에는 `os-release` 구성에서 감지된 배포판 이름이 표시되고 진입점 린트 검사가 실행됩니다.

## 레지스트리에 푸시하기

이미지에 태그를 지정하고 컨테이너 레지스트리에 푸시합니다.

```console
$ docker tag my-image:latest <your-namespace>/my-image:latest
```

```console
$ docker push <your-namespace>/my-image:latest
```

`<your-namespace>`를 Docker Hub 사용자 이름이나 조직 네임스페이스로 바꾸세요.

## 카탈로그에 기여하기

Docker Hardened Images는 오픈 소스 프로젝트입니다. [카탈로그 저장소](https://github.com/docker-hardened-images/catalog)에 풀 리퀘스트를 제출하여 새 이미지 정의를 기여하거나 기존 정의를 개선할 수 있습니다.

새 이미지를 기여하려면 다음과 같이 합니다.

1. 카탈로그 저장소를 포크합니다.
2. 명명 규칙 `image/<image-name>/<distribution>/`에 따라 `image/` 아래에 디렉터리를 만듭니다.
3. YAML 정의 파일을 추가합니다(변형마다 하나씩).
4. 표시 이름, 설명, 범주가 담긴 `info.yaml`을 추가합니다.
5. 이미지를 설명하는 `overview.md`를 추가합니다.
6. 이미지 아이콘용 `logo.svg`를 추가합니다.
7. 사용 문서가 담긴 `guides.md`를 추가합니다.
8. `main` 브랜치에 대해 풀 리퀘스트를 엽니다.

자세한 내용은 카탈로그 저장소의 [기여 가이드](https://github.com/docker-hardened-images/catalog/blob/main/CONTRIBUTING.md)를 읽어 보세요.
