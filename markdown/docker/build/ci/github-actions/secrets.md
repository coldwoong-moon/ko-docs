<!-- 원문: https://docs.docker.com/build/ci/github-actions/secrets/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions에서 시크릿 사용하기

빌드 시크릿은 비밀번호나 API 토큰처럼 빌드 과정의 일부로 사용되는 민감한 정보입니다. Docker Build는 두 가지 형태의 시크릿을 지원합니다.

- [시크릿 마운트](#secret-mounts)는 시크릿을 빌드 컨테이너에 파일로 추가합니다(기본적으로 `/run/secrets` 아래).
- [SSH 마운트](#ssh-mounts)는 SSH 에이전트 소켓이나 키를 빌드 컨테이너에 추가합니다.

이 페이지에서는 GitHub Actions에서 시크릿을 사용하는 방법을 보여 줍니다. 시크릿에 대한 일반적인 소개는 [빌드 시크릿](../../building/secrets.md)을 참고하세요.

## 시크릿 마운트

다음 예는 GitHub가 워크플로에 제공하는 [`GITHUB_TOKEN` 시크릿](https://docs.github.com/en/actions/security-guides/automatic-token-authentication#about-the-github_token-secret)을 사용하고 노출합니다.

먼저 시크릿을 사용하는 `Dockerfile`을 만듭니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN --mount=type=secret,id=github_token,env=GITHUB_TOKEN ...
```

### GitHub Builder로 시크릿 값 전달하기 {#pass-secret-values-with-builder}

`build-secrets` 워크플로 시크릿을 사용해 [Docker GitHub Builder](build-workflow.md)에 시크릿 값을 전달합니다. 값은 액션의 `id=value` 목록이 아니라 시크릿 ID를 값에 대응시키는 YAML 매핑입니다.

```yaml
name: ci

on:
  push:

jobs:
  build:
    uses: docker/github-builder/.github/workflows/build.yml@v1
    permissions:
      contents: read
      id-token: write
    with:
      output: image
      platforms: linux/amd64,linux/arm64
      meta-images: user/app
    secrets:
      build-secrets: |
        github_token: ${{ toJSON(secrets.GITHUB_TOKEN) }}
```

어느 워크플로를 사용하든 Dockerfile은 `github_token` 시크릿을 같은 방식으로 사용합니다. `toJSON`은 YAML 매핑에 맞게 값을 따옴표로 묶습니다. 앞 단계에서 준비한 파일, 환경 변수, SSH 에이전트에는 아래의 개별 액션 예를 사용하세요. 재사용 가능한 빌드는 별도의 작업에서 실행되며 호출자의 파일 시스템이나 SSH 에이전트를 공유하지 않습니다.

### 개별 액션으로 시크릿 값 전달하기

이 예에서 시크릿 이름은 `github_token`입니다. 다음 워크플로는 `secrets` 입력을 사용해 이 시크릿을 노출합니다.

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Set up QEMU
        uses: docker/setup-qemu-action@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build
        uses: docker/build-push-action@v7
        with:
          platforms: linux/amd64,linux/arm64
          tags: user/app:latest
          secrets: |
            "github_token=${{ secrets.GITHUB_TOKEN }}"
```

!!! note "Note"

    시크릿은 빌드 컨테이너에 파일로 마운트됩니다. 기본적으로 `/run/secrets/<id>`에서 사용할 수 있습니다. `env` 옵션을 사용해 시크릿을 환경 변수로 로드하거나 `target` 옵션을 사용해 마운트 경로를 사용자 지정할 수도 있습니다. 시크릿 마운트에 대한 자세한 내용은 [빌드 시크릿](../../building/secrets.md)을 참고하세요.

### 시크릿 소스

시크릿 마운트를 위한 `docker/build-push-action` 입력은 시크릿 값을 어디에서 가져올지 정의합니다. Dockerfile의 `RUN --mount=type=secret` 옵션은 빌드 단계가 시크릿을 어떻게 사용할지 정의합니다.

| 액션 입력                              | 소스                    | 같은 역할의 Buildx 옵션                  |
| -------------------------------------- | ----------------------- | ---------------------------------------- |
| `secrets: MY_SECRET=value`             | 워크플로의 인라인 값    | `--secret id=MY_SECRET,src=<temp-file>`  |
| `secret-envs: MY_SECRET=MY_ENV_VAR`    | 러너의 환경 변수        | `--secret id=MY_SECRET,env=MY_ENV_VAR`   |
| `secret-files: MY_SECRET=./secret.txt` | 러너의 파일             | `--secret id=MY_SECRET,src=./secret.txt` |

예를 들어 `RUN --mount=type=secret,id=MY_SECRET`은 시크릿을 `/run/secrets/MY_SECRET`에 파일로 마운트합니다. 같은 시크릿을 `RUN` 명령어의 환경 변수로 노출하려면 Dockerfile에서 `env` 옵션을 사용합니다: `RUN --mount=type=secret,id=MY_SECRET,env=MY_SECRET`.

### 환경 변수를 시크릿 소스로 사용하기

`secret-envs` 입력은 GitHub Actions 러너의 환경 변수에서 시크릿을 읽습니다. 앞의 워크플로 단계가 환경 변수를 설정하거나, 러너의 환경 변수를 빌드의 다른 시크릿 ID에 매핑하고 싶을 때 사용하세요.

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build
        uses: docker/build-push-action@v7
        env:
          SENTRY_AUTH_TOKEN: ${{ secrets.SENTRY_AUTH_TOKEN }}
        with:
          context: .
          secret-envs: |
            sentry_token=SENTRY_AUTH_TOKEN
          tags: user/app:latest
```

Dockerfile에서 시크릿을 마운트하고, 필요한 명령에 환경 변수로 노출합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN --mount=type=secret,id=sentry_token,env=SENTRY_AUTH_TOKEN \
    npm run build
```

### 시크릿 파일 사용하기

`secret-files` 입력을 사용하면 기존 파일을 빌드에 시크릿으로 마운트할 수 있습니다. 워크플로 중에 생성되는 자격 증명 파일을 사용해야 하거나, 이미 필요한 형식으로 되어 있는 `.npmrc`나 `.pypirc` 같은 구성 파일을 마운트해야 할 때 유용합니다.

`secrets`, `secret-envs`, `secret-files`의 주요 차이점은 다음과 같습니다.

- `secrets`: 워크플로에서 시크릿 값을 문자열로 전달합니다.
- `secret-envs`: 러너의 환경 변수에서 시크릿 값을 읽습니다.
- `secret-files`: 러너의 파일 시스템에 있는 기존 파일을 마운트합니다.

#### 예: 비공개 npm 패키지에 .npmrc 사용하기

빌드가 비공개 npm 레지스트리에서 패키지를 설치해야 한다면 `.npmrc` 파일을 만들어 시크릿으로 마운트할 수 있습니다.

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Create .npmrc file
        run: |
          echo "//registry.npmjs.org/:_authToken=${{ secrets.NPM_TOKEN }}" > .npmrc

      - name: Build
        uses: docker/build-push-action@v7
        with:
          context: .
          secret-files: |
            npmrc=./.npmrc
          tags: user/app:latest
```

Dockerfile에서 시크릿 파일을 예상 위치에 마운트합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \
    npm ci

COPY . .

RUN npm run build
```

`RUN` 명령어가 root가 아닌 사용자를 사용한다면, 사용자가 마운트된 파일을 읽을 수 있도록 시크릿 마운트에 `uid`, `gid` 또는 `mode`를 설정합니다.

```dockerfile
RUN --mount=type=secret,id=npmrc,target=/home/node/.npmrc,uid=1000,gid=1000 \
    npm ci
```

#### 예: 동적으로 생성한 자격 증명 사용하기

여러 시크릿으로 자격 증명 파일을 생성하고 마운트할 수 있습니다.

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Create credentials file
        run: |
          cat <<EOF > aws-credentials
          [default]
          aws_access_key_id = ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws_secret_access_key = ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          EOF

      - name: Build
        uses: docker/build-push-action@v7
        with:
          context: .
          secret-files: |
            aws=./aws-credentials
          tags: user/app:latest
```

Dockerfile에서는 다음과 같이 합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine

RUN apk add --no-cache aws-cli

RUN --mount=type=secret,id=aws,target=/root/.aws/credentials \
    aws s3 cp s3://my-private-bucket/data.tar.gz /tmp/
```

### 여러 줄 시크릿

개별 액션에서 [GitHub 시크릿](https://docs.github.com/en/actions/security-guides/encrypted-secrets)을 사용한다면 여러 줄로 된 키-값 쌍을 따옴표로 묶습니다.

```yaml
secrets: |
  "MYSECRET=${{ secrets.GPG_KEY }}"
  GIT_AUTH_TOKEN=abcdefghi,jklmno=0123456789
  "MYSECRET=aaaaaaaa
  bbbbbbb
  ccccccccc"
  FOO=bar
  "EMPTYLINE=aaaa

  bbbb
  ccc"
  "JSON_SECRET={""key1"":""value1"",""key2"":""value2""}"
```

| 키               | 값                                  |
| ---------------- | ----------------------------------- |
| `MYSECRET`       | `***********************`           |
| `GIT_AUTH_TOKEN` | `abcdefghi,jklmno=0123456789`       |
| `MYSECRET`       | `aaaaaaaa\nbbbbbbb\nccccccccc`      |
| `FOO`            | `bar`                               |
| `EMPTYLINE`      | `aaaa\n\nbbbb\nccc`                 |
| `JSON_SECRET`    | `{"key1":"value1","key2":"value2"}` |

!!! note "Note"

    따옴표 기호에는 이중 이스케이프가 필요합니다.

## SSH 마운트

SSH 마운트를 사용하면 SSH 서버에 인증할 수 있습니다. 예를 들어 `git clone`을 수행하거나 비공개 저장소에서 애플리케이션 패키지를 가져올 수 있습니다.

다음 Dockerfile 예는 SSH 마운트를 사용해 비공개 GitHub 저장소에서 Go 모듈을 가져옵니다.

```dockerfile
# syntax=docker/dockerfile:1

ARG GO_VERSION="1.26"

FROM golang:${GO_VERSION}-alpine AS base
ENV CGO_ENABLED=0
ENV GOPRIVATE="github.com/foo/*"
RUN apk add --no-cache file git rsync openssh-client
RUN mkdir -p -m 0700 ~/.ssh && ssh-keyscan github.com >> ~/.ssh/known_hosts
WORKDIR /src

FROM base AS vendor
# this step configure git and checks the ssh key is loaded
RUN --mount=type=ssh <<EOT
  set -e
  echo "Setting Git SSH protocol"
  git config --global url."git@github.com:".insteadOf "https://github.com/"
  (
    set +e
    ssh -T git@github.com
    if [ ! "$?" = "1" ]; then
      echo "No GitHub SSH key loaded exiting..."
      exit 1
    fi
  )
EOT
# this one download go modules
RUN --mount=type=bind,target=. \
    --mount=type=cache,target=/go/pkg/mod \
    --mount=type=ssh \
    go mod download -x

FROM vendor AS build
RUN --mount=type=bind,target=. \
    --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache \
    go build ...
```

이 Dockerfile을 빌드하려면 빌더가 `--mount=type=ssh`가 있는 단계에서 사용할 수 있는 SSH 마운트를 지정해야 합니다.

다음 GitHub Action 워크플로는 서드파티 액션인 `MrSquaare/ssh-setup-action`을 사용해 GitHub 러너에서 SSH 설정을 부트스트랩합니다. 이 액션은 GitHub Action 시크릿 `SSH_GITHUB_PPK`로 정의된 개인 키를 만들어 `SSH_AUTH_SOCK`에 있는 SSH 에이전트 소켓 파일에 추가합니다. 빌드 단계의 SSH 마운트는 기본적으로 `SSH_AUTH_SOCK`을 가정하므로 SSH 에이전트 소켓의 ID나 경로를 명시적으로 지정할 필요가 없습니다.

=== "`docker/build-push-action`"

    ```yaml
    name: ci

    on:
      push:

    jobs:
      docker:
        runs-on: ubuntu-latest
        steps:
          - name: Set up SSH
            uses: MrSquaare/ssh-setup-action@2d028b70b5e397cf8314c6eaea229a6c3e34977a # v3.1.0
            with:
              host: github.com
              private-key: ${{ secrets.SSH_GITHUB_PPK }}
              private-key-name: github-ppk

          - name: Build and push
            uses: docker/build-push-action@v7
            with:
              ssh: default
              push: true
              tags: user/app:latest
    ```

=== "`docker/bake-action`"

    ```yaml
    name: ci

    on:
      push:

    jobs:
      docker:
        runs-on: ubuntu-latest
        steps:
          - name: Set up SSH
            uses: MrSquaare/ssh-setup-action@2d028b70b5e397cf8314c6eaea229a6c3e34977a # v3.1.0
            with:
              host: github.com
              private-key: ${{ secrets.SSH_GITHUB_PPK }}
              private-key-name: github-ppk

          - name: Build
            uses: docker/bake-action@v7
            with:
              set: |
                *.ssh=default
    ```
