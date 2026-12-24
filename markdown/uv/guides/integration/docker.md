<!-- 원문: https://docs.astral.sh/uv/guides/integration/docker/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# Docker에서 uv 사용하기

## 시작하기

!!! tip

    Docker에서 uv로 애플리케이션을 빌드하는 모범 사례의 예는
    [`uv-docker-example`](https://github.com/astral-sh/uv-docker-example) 프로젝트에서 확인하세요.

uv는 이미지 빌드에 [uv 바이너리를 복사](#installing-uv)할 때 유용한 _distroless_ Docker 이미지와, 컨테이너에서
uv를 사용할 때 유용한, 널리 쓰이는 베이스 이미지에서 파생된 이미지를 모두 제공합니다. distroless 이미지에는 uv
바이너리만 들어 있습니다. 반면 파생 이미지에는 uv가 미리 설치된 운영 체제가 포함됩니다.

예를 들어 Debian 기반 이미지를 사용하여 컨테이너에서 uv를 실행하려면 다음과 같이 합니다:

```console
$ docker run --rm -it ghcr.io/astral-sh/uv:debian uv --help
```

### 사용 가능한 이미지

다음 distroless 이미지를 사용할 수 있습니다:

- `ghcr.io/astral-sh/uv:latest`
- `ghcr.io/astral-sh/uv:{major}.{minor}.{patch}`, 예: `ghcr.io/astral-sh/uv:0.14.0`
- `ghcr.io/astral-sh/uv:{major}.{minor}`, 예: `ghcr.io/astral-sh/uv:0.14`(최신 패치 버전)

그리고 다음 파생 이미지를 사용할 수 있습니다:

- `alpine:3.23` 기반:
    - `ghcr.io/astral-sh/uv:alpine`
    - `ghcr.io/astral-sh/uv:alpine3.23`
- `alpine:3.22` 기반:
    - `ghcr.io/astral-sh/uv:alpine3.22`
- `debian:trixie-slim` 기반:
    - `ghcr.io/astral-sh/uv:debian-slim`
    - `ghcr.io/astral-sh/uv:trixie-slim`
- `buildpack-deps:trixie` 기반:
    - `ghcr.io/astral-sh/uv:debian`
    - `ghcr.io/astral-sh/uv:trixie`
- `dhi.io/alpine-base:3.23` 기반:
    - `ghcr.io/astral-sh/uv:alpine-dhi`
    - `ghcr.io/astral-sh/uv:alpine3.23-dhi`
- `dhi.io/debian-base:trixie-debian13` 기반:
    - `ghcr.io/astral-sh/uv:debian-dhi`
    - `ghcr.io/astral-sh/uv:trixie-dhi`
- `dhi/python:3.x` 기반:
    - `ghcr.io/astral-sh/uv:python3.15-dhi`
    - `ghcr.io/astral-sh/uv:python3.14-dhi`
    - `ghcr.io/astral-sh/uv:python3.13-dhi`
    - `ghcr.io/astral-sh/uv:python3.12-dhi`
    - `ghcr.io/astral-sh/uv:python3.11-dhi`
    - `ghcr.io/astral-sh/uv:python3.10-dhi`
- `python3.x-alpine` 기반:
    - `ghcr.io/astral-sh/uv:python3.15-alpine`
    - `ghcr.io/astral-sh/uv:python3.15-alpine3.23`
    - `ghcr.io/astral-sh/uv:python3.14-alpine`
    - `ghcr.io/astral-sh/uv:python3.14-alpine3.23`
    - `ghcr.io/astral-sh/uv:python3.13-alpine`
    - `ghcr.io/astral-sh/uv:python3.13-alpine3.23`
    - `ghcr.io/astral-sh/uv:python3.12-alpine`
    - `ghcr.io/astral-sh/uv:python3.12-alpine3.23`
    - `ghcr.io/astral-sh/uv:python3.11-alpine`
    - `ghcr.io/astral-sh/uv:python3.11-alpine3.23`
- `python3.x-trixie` 기반:
    - `ghcr.io/astral-sh/uv:python3.15-trixie`
    - `ghcr.io/astral-sh/uv:python3.14-trixie`
    - `ghcr.io/astral-sh/uv:python3.13-trixie`
    - `ghcr.io/astral-sh/uv:python3.12-trixie`
    - `ghcr.io/astral-sh/uv:python3.11-trixie`
- `python3.x-slim-trixie` 기반:
    - `ghcr.io/astral-sh/uv:python3.15-trixie-slim`
    - `ghcr.io/astral-sh/uv:python3.14-trixie-slim`
    - `ghcr.io/astral-sh/uv:python3.13-trixie-slim`
    - `ghcr.io/astral-sh/uv:python3.12-trixie-slim`
    - `ghcr.io/astral-sh/uv:python3.11-trixie-slim`

distroless 이미지와 마찬가지로 각 파생 이미지는 `ghcr.io/astral-sh/uv:{major}.{minor}.{patch}-{base}`와
`ghcr.io/astral-sh/uv:{major}.{minor}-{base}` 형태의 uv 버전 태그로 게시됩니다. 예:
`ghcr.io/astral-sh/uv:0.14.0-alpine`.

또한 `0.8`부터 각 파생 이미지는 기본 사용자로 `uv tool install`이 예상대로 작동하도록 `UV_TOOL_BIN_DIR`을
`/usr/local/bin`으로 설정합니다.

자세한 내용은 [GitHub Container](https://github.com/astral-sh/uv/pkgs/container/uv) 페이지를
참조하세요.

### uv 설치하기

uv가 미리 설치된 위 이미지 중 하나를 사용하거나, 공식 distroless Docker 이미지에서 바이너리를 복사하여 uv를
설치하세요:

```dockerfile title="Dockerfile"
FROM python:3.12-slim-trixie
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/
```

또는 설치 프로그램을 사용합니다:

```dockerfile title="Dockerfile"
FROM python:3.12-slim-trixie

# The installer requires curl (and certificates) to download the release archive
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates

# Download the latest installer
ADD https://astral.sh/uv/install.sh /uv-installer.sh

# Run the installer then remove it
RUN sh /uv-installer.sh && rm /uv-installer.sh

# Ensure the installed binary is on the `PATH`
ENV PATH="/root/.local/bin/:$PATH"
```

이 방법을 사용하려면 `curl`이 있어야 합니다.

어느 경우든 특정 uv 버전으로 고정하는 것이 모범 사례입니다. 예:

```dockerfile
COPY --from=ghcr.io/astral-sh/uv:0.14.0 /uv /uvx /bin/
```

!!! tip

    위의 Dockerfile 예제는 특정 태그로 고정하지만, 특정 SHA256으로 고정할 수도 있습니다. 태그는 다른 커밋 SHA로
    옮겨질 수 있으므로, 재현 가능한 빌드가 필요한 환경에서는 특정 SHA256으로 고정하는 것이 모범 사례로 여겨집니다.

    ```Dockerfile
    COPY --from=ghcr.io/astral-sh/uv@sha256:32a7bb39b496babbd997b0a39a4d66c126bdaf5661b302bf6f06abda8deca6ff /uv /uvx /bin/
    ```

또는 설치 프로그램을 사용합니다:

```dockerfile
ADD https://astral.sh/uv/0.14.0/install.sh /uv-installer.sh
```

### TLS 인증서

Linux에서 uv는 기본적으로
[번들된 Mozilla 루트 인증서](../../concepts/authentication/certificates.md#certificate-authority-stores)를
사용합니다. 하지만 향후 릴리스에서는 macOS와 Windows에서의 uv 동작과 일치하도록 Linux에서도 시스템 인증 기관(CA)
저장소를 우선할 수 있습니다. 어떤 CA를 사용할지 명시적으로 지정하는 것을 권장합니다.

`ubuntu:24.04`와 `debian:trixie-slim` 같은 일반적인 베이스 이미지에는 시스템 CA 저장소가 없을 수 있습니다.
`debian:trixie-slim`을 기반으로 하는 `ghcr.io/astral-sh/uv:debian-slim`도 이에 해당합니다. uv가
`No CA certificates were loaded from the system`을 보고하면 uv를 실행하는 단계에서 신뢰할 루트 인증서를
선택하세요.

이 릴리스에서 uv는 Linux에서 기본적으로 번들된 루트 인증서를 사용합니다. 미리 보기를 활성화한 상태에서나 기본값이
바뀐 뒤에도 이를 계속 사용하려면 `UV_TLS_CA_STORE=bundled`를 설정하세요.

```dockerfile title="Dockerfile"
FROM ghcr.io/astral-sh/uv:debian-slim
ENV UV_TLS_CA_STORE=bundled
```

Ubuntu나 Debian에서 시스템 저장소를 사용하려면 `ca-certificates`를 설치하세요:

```dockerfile title="Dockerfile"
FROM ubuntu:24.04
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*
ENV UV_TLS_CA_STORE=system
```

마찬가지로 Alpine에서 시스템 저장소를 사용하려면 `apk`로 `ca-certificates`를 설치하세요:

```dockerfile title="Dockerfile"
FROM ghcr.io/astral-sh/uv:alpine
RUN apk add --no-cache ca-certificates
ENV UV_TLS_CA_STORE=system
```

`scratch` 이미지에서는 `UV_TLS_CA_STORE=bundled`를 설정하여 uv에 번들된 루트 인증서를 사용하세요.

### 프로젝트 설치하기

uv로 프로젝트를 관리한다면 프로젝트를 이미지에 복사하여 설치할 수 있습니다:

```dockerfile title="Dockerfile"
# Copy the project into the image
COPY . /app

# Disable development dependencies
ENV UV_NO_DEV=1

# Sync the project into a new environment, asserting the lockfile is up to date
WORKDIR /app
RUN uv sync --locked
```

!!! important

    이미지 빌드에 포함되지 않도록 저장소의
    [`.dockerignore` 파일](https://docs.docker.com/build/concepts/context/#dockerignore-files)에
    `.venv`를 추가하는 것이 모범 사례입니다. 프로젝트 가상 환경은 로컬 플랫폼에 종속되므로 이미지에서 처음부터 새로
    만들어야 합니다.

그런 다음 기본으로 애플리케이션을 시작하려면 다음과 같이 합니다:

```dockerfile title="Dockerfile"
# Presuming there is a `my_app` command provided by the project
CMD ["uv", "run", "my_app"]
```

!!! tip

    Docker 이미지 빌드 시간을 줄이려면 의존성 설치와 프로젝트 자체의 설치를 분리하는
    [중간 레이어](#intermediate-layers)를 사용하는 것이 모범 사례입니다.

전체 예제는
[`uv-docker-example` 프로젝트](https://github.com/astral-sh/uv-docker-example/blob/main/Dockerfile)를
참조하세요.

### 환경 사용하기

프로젝트를 설치한 뒤에는 바이너리 디렉터리를 경로의 맨 앞에 두어 프로젝트 가상 환경을 _활성화_ 할 수 있습니다:

```dockerfile title="Dockerfile"
ENV PATH="/app/.venv/bin:$PATH"
```

또는 환경이 필요한 모든 명령에 `uv run`을 사용할 수 있습니다:

```dockerfile title="Dockerfile"
RUN uv run some_script.py
```

!!! tip

    또는 동기화하기 전에
    [`UV_PROJECT_ENVIRONMENT` 설정](../../concepts/projects/config.md#project-environment-path)을
    지정하여 시스템 Python 환경에 설치하고 환경 활성화를 완전히 건너뛸 수 있습니다.

### 설치된 도구 사용하기

설치된 도구를 사용하려면 [도구 bin 디렉터리](../../concepts/tools.md#tool-executables)가 경로에 있는지
확인하세요:

```dockerfile title="Dockerfile"
ENV PATH=/root/.local/bin:$PATH
RUN uv tool install cowsay
```

```console
$ docker run -it $(docker build -q .) /bin/bash -c "cowsay -t hello"
  _____
| hello |
  =====
     \
      \
        ^__^
        (oo)\_______
        (__)\       )\/\
            ||----w |
            ||     ||
```

!!! note

    도구 bin 디렉터리의 위치는 컨테이너에서 `uv tool dir --bin` 명령을 실행하여 확인할 수 있습니다.

    또는 고정된 위치로 설정할 수 있습니다:

    ```dockerfile title="Dockerfile"
    ENV UV_TOOL_BIN_DIR=/opt/uv-bin/
    ```

## 컨테이너에서 개발하기

개발할 때는 프로젝트 디렉터리를 컨테이너에 마운트하는 것이 유용합니다. 이렇게 설정하면 이미지를 다시 빌드하지
않아도 프로젝트의 변경 사항이 컨테이너화된 서비스에 바로 반영됩니다. 하지만 프로젝트 가상 환경(`.venv`)은 마운트에
포함하지 _않는_ 것이 중요합니다. 가상 환경은 플랫폼별로 다르므로 이미지용으로 빌드한 환경을 유지해야 합니다.

### `docker run`으로 프로젝트 마운트하기

[익명 볼륨](https://docs.docker.com/engine/storage/#volumes)으로 `.venv` 디렉터리를 유지하면서 작업
디렉터리에 있는 프로젝트를 `/app`에 바인드 마운트합니다:

```console
$ docker run --rm --volume .:/app --volume /app/.venv [...]
```

!!! tip

    컨테이너가 종료될 때 컨테이너와 익명 볼륨이 정리되도록 `--rm` 플래그를 포함합니다.

전체 예제는
[`uv-docker-example` 프로젝트](https://github.com/astral-sh/uv-docker-example/blob/main/run.sh)를
참조하세요.

### `docker compose`로 `watch` 구성하기

Docker compose를 사용하면 컨테이너 개발에 더 정교한 도구를 쓸 수 있습니다.
[`watch`](https://docs.docker.com/compose/file-watch/#compose-watch-versus-bind-mounts) 옵션은 바인드
마운트로 실현 가능한 것보다 더 세밀하게 제어할 수 있으며, 파일이 바뀔 때 컨테이너화된 서비스의 업데이트를 트리거하는
기능을 지원합니다.

!!! note

    이 기능에는 Docker Desktop 4.24에 포함된 Compose 2.22.0이 필요합니다.

프로젝트 가상 환경을 동기화하지 않으면서 프로젝트 디렉터리를 마운트하고, 구성이 바뀌면 이미지를 다시 빌드하도록
[Docker compose 파일](https://docs.docker.com/compose/compose-application-model/#the-compose-file)에서
`watch`를 구성합니다:

```yaml title="compose.yaml"
services:
  example:
    build: .

    # ...

    develop:
      # Create a `watch` configuration to update the app
      #
      watch:
        # Sync the working directory with the `/app` directory in the container
        - action: sync
          path: .
          target: /app
          # Exclude the project virtual environment
          ignore:
            - .venv/

        # Rebuild the image on changes to the `pyproject.toml`
        - action: rebuild
          path: ./pyproject.toml
```

그런 다음 `docker compose watch`를 실행하여 개발 설정으로 컨테이너를 실행합니다.

전체 예제는
[`uv-docker-example` 프로젝트](https://github.com/astral-sh/uv-docker-example/blob/main/compose.yml)를
참조하세요.

## 최적화

### 바이트코드 컴파일

Python 소스 파일을 바이트코드로 컴파일하면 시작 시간이 개선되는 경향이 있으므로 프로덕션 이미지에서는 일반적으로
바람직합니다. 대신 설치 시간과 이미지 크기가 늘어납니다.

바이트코드 컴파일을 활성화하려면 `--compile-bytecode` 플래그를 사용하세요:

```dockerfile title="Dockerfile"
RUN uv python install --compile-bytecode
RUN uv sync --compile-bytecode
```

또는 `UV_COMPILE_BYTECODE` 환경 변수를 설정하여 Dockerfile의 모든 명령이 바이트코드를 컴파일하게 할 수
있습니다:

```dockerfile title="Dockerfile"
ENV UV_COMPILE_BYTECODE=1
```

!!! note

    uv는 `uv python install` 중에 _관리되는_ Python 버전의 표준 라이브러리만 컴파일합니다. 관리되지 않는 Python 버전의
    표준 라이브러리를 미리 컴파일할지는 해당 버전의 배포자가 결정합니다. 예를 들어 공식 `python` 이미지에는 컴파일된
    표준 라이브러리가 없습니다.

### 캐싱

[캐시 마운트](https://docs.docker.com/build/guide/mounts/#add-a-cache-mount)를 사용하여 빌드 성능을 높일 수
있습니다:

```dockerfile title="Dockerfile"
ENV UV_LINK_MODE=copy

RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync
```

[`UV_LINK_MODE`](https://docs.astral.sh/uv/reference/settings/#link-mode)를 변경하면, 캐시와 동기화 대상이 서로 다른 파일
시스템에 있어서 파일을 링크할 수 없다는 경고가 표시되지 않습니다.

캐시를 마운트하지 않는다면 `--no-cache` 플래그를 사용하거나 `UV_NO_CACHE`를 설정하여 이미지 크기를 줄일 수
있습니다.

기본적으로 관리되는 Python 설치본은 설치되기 전에 캐시되지 않습니다. `UV_PYTHON_CACHE_DIR`을 설정하여 캐시
마운트와 함께 사용할 수 있습니다:

```dockerfile title="Dockerfile"
ENV UV_PYTHON_CACHE_DIR=/root/.cache/uv/python

RUN --mount=type=cache,target=/root/.cache/uv \
    uv python install
```

!!! note

    캐시 디렉터리의 위치는 컨테이너에서 `uv cache dir` 명령을 실행하여 확인할 수 있습니다.

    또는 캐시를 고정된 위치로 설정할 수 있습니다:

    ```dockerfile title="Dockerfile"
    ENV UV_CACHE_DIR=/opt/uv-cache/
    ```

### 중간 레이어

uv로 프로젝트를 관리한다면 `--no-install` 옵션으로 전이 의존성의 설치를 별도의 레이어로 옮겨 빌드 시간을 줄일 수
있습니다.

`uv sync --no-install-project`는 프로젝트의 의존성을 설치하지만 프로젝트 자체는 설치하지 않습니다. 프로젝트는
자주 바뀌지만 의존성은 일반적으로 바뀌지 않으므로 시간을 크게 절약할 수 있습니다.

```dockerfile title="Dockerfile"
# Install uv
FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Change the working directory to the `app` directory
WORKDIR /app

# Install dependencies
RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    uv sync --frozen --no-install-project

# Copy the project into the image
COPY . /app

# Sync the project
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked
```

첫 번째 동기화에서는 `uv.lock` 파일만 마운트됩니다. `pyproject.toml`과 프로젝트의 _내용_ 은 마지막 `uv sync`
명령 전에 이미지에 복사됩니다.

!!! tip

    동기화에서 특정 패키지를 추가로 제외하려면 `--no-install-package <name>`을 사용하세요.

#### 워크스페이스의 중간 레이어

[워크스페이스](../../concepts/projects/workspaces.md)를 사용한다면 `--no-install-workspace` 플래그로 초기
동기화에서 프로젝트 _와_ 모든 워크스페이스 멤버를 제외하세요:

```dockerfile title="Dockerfile"
# Install uv
FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

WORKDIR /app

RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    uv sync --frozen --no-install-workspace

COPY . /app

RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked
```

uv는 프로젝트와 워크스페이스 멤버의 `pyproject.toml` 파일 없이는 `uv.lock` 파일이 최신 상태인지 확인할 수
없으므로, 초기 동기화에서는 `--locked` 대신 `--frozen`을 사용하여 확인을 건너뜁니다. 모든 워크스페이스 멤버를
복사한 뒤의 다음 동기화에서는 여전히 `--locked`를 사용할 수 있으며, lockfile이 모든 워크스페이스 멤버에 대해
올바른지 검증합니다.

### 편집 불가능 설치

기본적으로 uv는 프로젝트와 워크스페이스 멤버를 편집 가능 모드로 설치하므로 소스 코드의 변경 사항이 환경에 바로
반영됩니다.

`uv sync`와 `uv run`은 모두 `--no-editable` 플래그를 받습니다. 이 플래그는 프로젝트를 편집 불가능 모드로
설치하도록 uv에 지시하여 소스 코드에 대한 의존을 없앱니다.

멀티 스테이지 Docker 이미지에서 `--no-editable`을 사용하면 한 스테이지에서 동기화된 가상 환경에 프로젝트를
포함한 다음, 소스 코드 없이 가상 환경만 최종 이미지에 복사할 수 있습니다.

예:

```dockerfile title="Dockerfile"
# Install uv
FROM python:3.12-slim AS builder
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Use the system Python across both stages
ENV UV_PYTHON_DOWNLOADS=0

# Change the working directory to the `app` directory
WORKDIR /app

# Install dependencies
RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    uv sync --frozen --no-install-project --no-editable

# Copy the project into the intermediate image
COPY . /app

# Sync the project
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked --no-editable

FROM python:3.12-slim

# Copy the environment, but not the source code
COPY --from=builder /app/.venv /app/.venv

# Run the application
CMD ["/app/.venv/bin/hello"]
```

### uv를 임시로 사용하기

최종 이미지에 uv가 필요하지 않다면 호출할 때마다 바이너리를 마운트할 수 있습니다:

```dockerfile title="Dockerfile"
RUN --mount=from=ghcr.io/astral-sh/uv,source=/uv,target=/bin/uv \
    uv sync
```

## pip 인터페이스 사용하기

### 패키지 설치하기

컨테이너는 이미 격리되어 있으므로 이 상황에서는 시스템 Python 환경을 사용해도 안전합니다. `--system` 플래그를
사용하여 시스템 환경에 설치할 수 있습니다:

```dockerfile title="Dockerfile"
RUN uv pip install --system ruff
```

기본적으로 시스템 Python 환경을 사용하려면 `UV_PIP_SYSTEM_PYTHON` 변수를 설정하세요:

```dockerfile title="Dockerfile"
ENV UV_PIP_SYSTEM_PYTHON=1
```

또는 가상 환경을 만들어 활성화할 수 있습니다:

```dockerfile title="Dockerfile"
RUN uv venv /opt/venv
# Use the virtual environment automatically
ENV VIRTUAL_ENV=/opt/venv
# Place entry points in the environment at the front of the path
ENV PATH="/opt/venv/bin:$PATH"
```

가상 환경을 사용할 때는 uv를 호출할 때 `--system` 플래그를 생략해야 합니다:

```dockerfile title="Dockerfile"
RUN uv pip install ruff
```

### 요구 사항 설치하기

요구 사항 파일을 설치하려면 컨테이너에 복사하세요:

```dockerfile title="Dockerfile"
COPY requirements.txt .
RUN uv pip install -r requirements.txt
```

### 프로젝트 설치하기

요구 사항과 함께 프로젝트를 설치할 때는 요구 사항을 복사하는 단계와 나머지 소스 코드를 복사하는 단계를 분리하는
것이 모범 사례입니다. 이렇게 하면 자주 바뀌지 않는 프로젝트의 의존성을 매우 자주 바뀌는 프로젝트 자체와 별도로 캐시할
수 있습니다.

```dockerfile title="Dockerfile"
COPY pyproject.toml .
RUN uv pip install -r pyproject.toml
COPY . .
RUN uv pip install -e .
```

## 이미지 출처 검증하기

Docker 이미지는 출처를 증명하기 위해 빌드 과정에서 서명됩니다. 이 증명을 사용하여 이미지가 공식 채널에서
만들어졌는지 검증할 수 있습니다.

예를 들어 [GitHub CLI 도구 `gh`](https://cli.github.com/)로 증명을 검증할 수 있습니다:

```console
$ gh attestation verify --owner astral-sh oci://ghcr.io/astral-sh/uv:latest
Loaded digest sha256:xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx for oci://ghcr.io/astral-sh/uv:latest
Loaded 1 attestation from GitHub API

The following policy criteria will be enforced:
- OIDC Issuer must match:................... https://token.actions.githubusercontent.com
- Source Repository Owner URI must match:... https://github.com/astral-sh
- Predicate type must match:................ https://slsa.dev/provenance/v1
- Subject Alternative Name must match regex: (?i)^https://github.com/astral-sh/

✓ Verification succeeded!

sha256:xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx was attested by:
REPO          PREDICATE_TYPE                  WORKFLOW
astral-sh/uv  https://slsa.dev/provenance/v1  .github/workflows/build-docker.yml@refs/heads/main
```

이는 해당 Docker 이미지가 공식 uv GitHub 릴리스 워크플로로 빌드되었으며 그 뒤로 변조되지 않았음을 알려 줍니다.

GitHub 증명은 [sigstore.dev 인프라](https://www.sigstore.dev/)를 기반으로 합니다. 따라서
[`cosign` 명령](https://github.com/sigstore/cosign)을 사용하여 `uv`의 (멀티 플랫폼) 매니페스트에 대해 증명
blob을 검증할 수도 있습니다:

```console
$ REPO=astral-sh/uv
$ gh attestation download --repo $REPO oci://ghcr.io/${REPO}:latest
Wrote attestations to file sha256:xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.jsonl.
Any previous content has been overwritten

The trusted metadata is now available at sha256:xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.jsonl
$ docker buildx imagetools inspect ghcr.io/${REPO}:latest --format "{{json .Manifest}}" > manifest.json
$ cosign verify-blob-attestation \
    --new-bundle-format \
    --bundle "$(jq -r .digest manifest.json).jsonl"  \
    --certificate-oidc-issuer="https://token.actions.githubusercontent.com" \
    --certificate-identity-regexp="^https://github\.com/${REPO}/.*" \
    <(jq -j '.|del(.digest,.size)' manifest.json)
Verified OK
```

!!! tip

    이 예제들은 `latest`를 사용하지만, `ghcr.io/astral-sh/uv:0.14.0` 같은 특정 버전 태그나, 더 좋게는
    `ghcr.io/astral-sh/uv@sha256:32a7bb39b496babbd997b0a39a4d66c126bdaf5661b302bf6f06abda8deca6ff` 같은
    특정 이미지 다이제스트의 증명을 검증하는 것이 모범 사례입니다.
