<!-- 원문: https://docs.docker.com/build-cloud/ci/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CI에서 Docker Build Cloud 사용하기

CI에서 Docker Build Cloud를 사용하면 빌드 파이프라인의 속도를 높여 대기와 컨텍스트 전환에 쓰는 시간을 줄일 수 있습니다. CI 워크플로는 평소처럼 직접 제어하고, 빌드 실행은 Docker Build Cloud에 위임합니다.

CI에서 Docker Build Cloud로 빌드하는 과정은 다음 단계로 이루어집니다.

1. Docker 계정에 로그인합니다.
2. Buildx를 설정하고 빌더에 연결합니다.
3. 빌드를 실행합니다.

CI에서 Docker Build Cloud를 사용할 때는 이미지를 로드한 다음 푸시하기보다 결과를 레지스트리로 직접 푸시하는 것이 좋습니다. 직접 푸시하면 빌드 속도가 빨라지고 불필요한 파일 전송을 피할 수 있습니다.

빌드만 하고 출력을 버리려면 결과를 빌드 캐시로 내보내거나 이미지에 태그를 지정하지 않고 빌드하세요. 명시적인 출력이 없으면 Buildx는 태그가 없는 결과를 클라우드 빌드 캐시에 남겨 두고, 조건에 맞는 태그된 이미지를 자동으로 로드합니다. 자세한 내용은 [빌드 결과 로드하기](usage.md#loading-build-results)를 참고하세요.

!!! note "Note"

    Docker Build Cloud의 빌드에는 구독 요금제에 따라 달라지는 타임아웃 제한이 있습니다. 제한보다 오래 실행되는 빌드는 자동으로 취소됩니다.

## CI/CD용 자격 증명 설정하기

CI/CD 시스템이 Docker Build Cloud를 사용하여 이미지를 빌드하고 푸시할 수 있게 하려면 액세스 토큰과 사용자 이름을 모두 제공하세요. 사용할 토큰의 종류와 사용자 이름은 계정 유형과 권한에 따라 다릅니다.

- 조직 관리자이거나 [조직 액세스 토큰(OAT)](../security/access-tokens/organization-access-tokens.md)을 생성할 권한이 있으면 OAT를 사용하고 `DOCKER_ACCOUNT`를 Docker Hub 조직 이름으로 설정하세요.
- OAT를 생성할 권한이 없거나 개인 계정을 사용한다면 [개인 액세스 토큰(PAT)](../security/access-tokens/personal-access-tokens.md)을 사용하고 `DOCKER_ACCOUNT`를 Docker Hub 사용자 이름으로 설정하세요.

### 액세스 토큰 생성하기

#### 조직 계정의 경우

조직 관리자인 경우:

- [조직 액세스 토큰(OAT)](../security/access-tokens/organization-access-tokens.md)을 생성합니다. 토큰에는 다음 권한이 있어야 합니다.

    1. **cloud-connect** 범위
    2. **Read public repositories** 권한
    3. 대상 저장소에 대한 **Image push** 권한이 있는 **Repository access**:

        - **Repository** 드롭다운을 펼칩니다.
        - **Add repository**를 선택하고 대상 저장소를 선택합니다.
        - 저장소에 **Image push** 권한을 설정합니다.

조직 관리자가 아닌 경우:

- 조직 관리자에게 위에 나열된 권한이 있는 액세스 토큰을 요청하거나 개인 액세스 토큰을 사용합니다.

#### 개인 계정의 경우

- 다음 권한이 있는 [개인 액세스 토큰(PAT)](../security/access-tokens/personal-access-tokens.md)을 생성합니다.

    1. **Read & write** 접근 권한.

        - 참고: Docker Build Cloud로 빌드하는 데는 읽기 권한만 필요하지만, Docker Hub 저장소로 이미지를 푸시하려면 쓰기 권한이 필요합니다.

## CI 플랫폼 예제

!!! important "Important"

    이 예제에는 `cloud` 드라이버가 포함된 Buildx 버전 0.37.0 이상이 필요합니다. 설치된 Buildx 플러그인 버전은 Docker CLI 버전으로 결정되지 않으며, CI 러너 이미지에는 이전 Buildx 릴리스가 포함되어 있을 수 있습니다.

    설치된 버전을 확인합니다.

    ```console
    $ docker buildx version
    ```

    버전이 0.37.0보다 낮으면 Buildx를 [Docker CLI 플러그인](https://github.com/docker/buildx#manual-download)으로 설치하세요.

!!! note "Note"

    CI/CD 구성에서 다음 변수/시크릿을 설정하세요.

    - `DOCKER_ACCESS_TOKEN`: 액세스 토큰(PAT 또는 OAT). 토큰은 시크릿을 사용하여 저장하세요.
    - `DOCKER_ACCOUNT`: Docker Hub 조직 이름(OAT의 경우) 또는 사용자 이름(PAT의 경우)
    - `CLOUD_BUILDER_NAME`: [Docker Build Cloud Dashboard](https://app.docker.com/build/)에서 생성한 클라우드 빌더의 이름

    이렇게 하면 빌드가 Docker Build Cloud에 올바르게 인증됩니다.

### GitHub Actions

```yaml
name: ci

on:
  push:
    branches:
      - "main"

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKER_ACCOUNT }}
          password: ${{ secrets.DOCKER_ACCESS_TOKEN }}
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
        with:
          driver: cloud
          endpoint: "${{ vars.DOCKER_ACCOUNT }}/${{ vars.CLOUD_BUILDER_NAME }}" # for example, "acme/default"
      
      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          tags: "<IMAGE>" # for example, "acme/my-image:latest"
          # For pull requests, export results to the build cache.
          # Otherwise, push to a registry.
          outputs: ${{ github.event_name == 'pull_request' && 'type=cacheonly' || 'type=registry' }}
```

위 예제는 `setup-buildx-action`이 설정한 빌더를 자동으로 사용하는 `docker/build-push-action`을 사용합니다. 대신 `docker build` 명령을 직접 사용해야 한다면 두 가지 방법이 있습니다.

- `docker build` 대신 `docker buildx build`를 사용합니다.
- 클라우드 빌더를 사용하도록 `BUILDX_BUILDER` 환경 변수를 설정합니다.

    ```yaml
    - name: Set up Docker Buildx
      id: builder
      uses: docker/setup-buildx-action@v4
      with:
        driver: cloud
        endpoint: "${{ vars.DOCKER_ACCOUNT }}/${{ vars.CLOUD_BUILDER_NAME }}"

    - name: Build
      run: |
        docker build .
      env:
        BUILDX_BUILDER: ${{ steps.builder.outputs.name }}
    ```

`BUILDX_BUILDER` 환경 변수에 대한 자세한 내용은 [빌드 변수](../build/building/variables.md#buildx_builder)를 참고하세요.

### GitLab

```yaml
default:
  image: docker:cli
  services:
    - docker:dind
  before_script:
    - docker info
    - echo "$DOCKER_ACCESS_TOKEN" | docker login --username "$DOCKER_ACCOUNT" --password-stdin
    - docker buildx create --use --driver cloud ${DOCKER_ACCOUNT}/${CLOUD_BUILDER_NAME}

variables:
  IMAGE_NAME: <IMAGE>
  DOCKER_ACCOUNT: <DOCKER_ACCOUNT> # your Docker Hub organization name (or username when using a personal account)
  CLOUD_BUILDER_NAME: <CLOUD_BUILDER_NAME> # the name of the cloud builder you created in the [Docker Build Cloud Dashboard](https://app.docker.com/build/)

# Build multi-platform image and push to a registry
build_push:
  stage: build
  script:
    - |
      docker buildx build \
        --platform linux/amd64,linux/arm64 \
        --tag "${IMAGE_NAME}:${CI_COMMIT_SHORT_SHA}" \
        --push .

# Build an image and discard the result
build_cache:
  stage: build
  script:
    - |
      docker buildx build \
        --platform linux/amd64,linux/arm64 \
        --tag "${IMAGE_NAME}:${CI_COMMIT_SHORT_SHA}" \
        --output type=cacheonly \
        .
```

### Circle CI

```yaml
version: 2.1

jobs:
  # Build multi-platform image and push to a registry
  build_push:
    machine:
      image: ubuntu-2204:current
    steps:
      - checkout

      - run: echo "$DOCKER_ACCESS_TOKEN" | docker login --username $DOCKER_ACCOUNT --password-stdin
      - run: docker buildx create --use --driver cloud "${DOCKER_ACCOUNT}/${CLOUD_BUILDER_NAME}"

      - run: |
          docker buildx build \
          --platform linux/amd64,linux/arm64 \
          --push \
          --tag "<IMAGE>" .

  # Build an image and discard the result
  build_cache:
    machine:
      image: ubuntu-2204:current
    steps:
      - checkout

      - run: echo "$DOCKER_ACCESS_TOKEN" | docker login --username $DOCKER_ACCOUNT --password-stdin
      - run: docker buildx create --use --driver cloud "${DOCKER_ACCOUNT}/${CLOUD_BUILDER_NAME}"

      - run: |
          docker buildx build \
          --tag temp \
          --output type=cacheonly \
          .

workflows:
  pull_request:
    jobs:
      - build_cache
  release:
    jobs:
      - build_push
```

### Buildkite

다음 예제는 Docker Build Cloud를 사용하는 Buildkite 파이프라인을 설정합니다. 이 예제는 파이프라인 이름이 `build-push-docker`이고 환경 훅을 사용하여 Docker 액세스 토큰을 관리한다고 가정하지만, 필요에 맞게 자유롭게 조정하세요.

에이전트의 훅 디렉터리에 다음 `environment` 훅을 추가합니다.

```bash
#!/bin/bash
set -euo pipefail

if [[ "$BUILDKITE_PIPELINE_NAME" == "build-push-docker" ]]; then
 export DOCKER_ACCESS_TOKEN="<DOCKER_ACCESS_TOKEN>"
fi
```

`docker-login` 플러그인을 사용하는 `pipeline.yml`을 생성합니다.

```yaml
env:
  DOCKER_ACCOUNT: <DOCKER_ACCOUNT> # your Docker Hub organization name (or username when using a personal account)
  CLOUD_BUILDER_NAME: <CLOUD_BUILDER_NAME> # the name of the cloud builder you created in the [Docker Build Cloud Dashboard](https://app.docker.com/build/)
  IMAGE_NAME: <IMAGE>

steps:
  - command: ./build.sh
    key: build-push
    plugins:
      - docker-login#v2.1.0:
          username: DOCKER_ACCOUNT
          password-env: DOCKER_ACCESS_TOKEN # the variable name in the environment hook
```

`build.sh` 스크립트를 생성합니다.

```bash
# Connect to your builder and set it as the default builder
docker buildx create --use --driver cloud "${DOCKER_ACCOUNT}/${CLOUD_BUILDER_NAME}"

# Cache-only image build
docker buildx build \
    --platform linux/amd64,linux/arm64 \
    --tag "$IMAGE_NAME:$BUILDKITE_COMMIT" \
    --output type=cacheonly \
    .

# Build, tag, and push a multi-arch docker image
docker buildx build \
    --platform linux/amd64,linux/arm64 \
    --push \
    --tag "$IMAGE_NAME:$BUILDKITE_COMMIT" \
    .
```

### Jenkins

```groovy
pipeline {
  agent any

  environment {
    DOCKER_ACCESS_TOKEN = credentials('docker-access-token')
    DOCKER_ACCOUNT = credentials('docker-account')
    CLOUD_BUILDER_NAME = '<CLOUD_BUILDER_NAME>'
    IMAGE_NAME = '<IMAGE>'
  }

  stages {
    stage('Build') {
      steps {
        sh 'echo "$DOCKER_ACCESS_TOKEN" | docker login --username $DOCKER_ACCOUNT --password-stdin'
        sh 'docker buildx create --use --driver cloud "${DOCKER_ACCOUNT}/${CLOUD_BUILDER_NAME}"'
        // Cache-only build
        sh 'docker buildx build --platform linux/amd64,linux/arm64 --tag "$IMAGE_NAME" --output type=cacheonly .'
        // Build and push a multi-platform image
        sh 'docker buildx build --platform linux/amd64,linux/arm64 --push --tag "$IMAGE_NAME" .'
      }
    }
  }
}
```

### Travis CI

```yaml
language: minimal 
dist: jammy 

services:
  - docker

env:
  global:
    - IMAGE_NAME=<IMAGE> # for example, "acme/my-image:latest"

before_install: |
  echo "$DOCKER_ACCESS_TOKEN" | docker login --username "$DOCKER_ACCOUNT" --password-stdin

before_script: |
  docker buildx create --use --driver cloud "${DOCKER_ACCOUNT}/${CLOUD_BUILDER_NAME}"

script: |
  docker buildx build \
  --platform linux/amd64,linux/arm64 \
  --push \
  --tag "$IMAGE_NAME" .
```

### BitBucket Pipelines

```yaml
# Prerequisites: $DOCKER_ACCOUNT, $CLOUD_BUILDER_NAME, $DOCKER_ACCESS_TOKEN setup as deployment variables
# This pipeline assumes $BITBUCKET_REPO_SLUG as the image name

image: docker:cli

pipelines:
  default:
    - step:
        name: Build multi-platform image
        script:
          - echo "$DOCKER_ACCESS_TOKEN" | docker login --username $DOCKER_ACCOUNT --password-stdin
          - docker buildx create --use --driver cloud "${DOCKER_ACCOUNT}/${CLOUD_BUILDER_NAME}"
          - IMAGE_NAME=$BITBUCKET_REPO_SLUG
          - docker buildx build
            --platform linux/amd64,linux/arm64
            --push
            --tag "$IMAGE_NAME" .
        services:
          - docker
```

### 셸 스크립트

```bash
#!/bin/bash

# Login to Docker Hub with an access token. See https://docs.docker.com/build-cloud/ci/#creating-access-tokens
echo "$DOCKER_ACCESS_TOKEN" | docker login --username $DOCKER_ACCOUNT --password-stdin

# Connect to your builder and set it as the default builder
docker buildx create --use --driver cloud "${DOCKER_ACCOUNT}/${CLOUD_BUILDER_NAME}"

# Cache-only image build
docker buildx build \
    --tag temp \
    --output type=cacheonly \
    .

# Build, tag, and push a multi-arch docker image
docker buildx build \
    --platform linux/amd64,linux/arm64 \
    --push \
    --tag "<IMAGE>" \
    .
```

### Docker Compose

이 예제에는 Buildx 버전 0.37.0 이상이 필요합니다. CI에서 `docker compose build`를 실행하기 전에 클라우드 빌더를 기본 빌더로 설정하세요.

```bash
#!/bin/bash

# Login to Docker Hub with an access token. See https://docs.docker.com/build-cloud/ci/#creating-access-tokens
echo "$DOCKER_ACCESS_TOKEN" | docker login --username $DOCKER_ACCOUNT --password-stdin

# Connect to your builder and set it as the default builder
docker buildx create --use --driver cloud "${DOCKER_ACCOUNT}/${CLOUD_BUILDER_NAME}"

# Build the images
docker compose build
```
