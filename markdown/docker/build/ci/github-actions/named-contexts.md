<!-- 원문: https://docs.docker.com/build/ci/github-actions/named-contexts/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions에서 이름 있는 컨텍스트 사용하기

[추가 빌드 컨텍스트](https://docs.docker.com/reference/cli/docker/buildx/build/#build-context)를 정의하고 Dockerfile에서 `FROM name`이나 `--from=name`으로 접근할 수 있습니다. Dockerfile이 같은 이름의 스테이지를 정의하면 그 스테이지가 덮어써집니다.

GitHub Actions에서 다른 빌드의 결과를 재사용하거나 워크플로에서 이미지를 특정 태그로 고정할 때 유용할 수 있습니다.

## 이미지를 태그로 고정하기

`alpine:latest`를 고정된 이미지로 바꿉니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN echo "Hello World"
```

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build
        uses: docker/build-push-action@v7
        with:
          build-contexts: |
            alpine=docker-image://alpine:3.23
          tags: myimage:latest
```

## 이후 단계에서 이미지 사용하기

기본적으로 [Docker Setup Buildx](https://github.com/marketplace/actions/docker-setup-buildx) 액션은 빌드 드라이버로 `docker-container`를 사용하므로 빌드한 Docker 이미지가 자동으로 로드되지 않습니다.

이름 있는 컨텍스트를 사용하면 빌드한 이미지를 재사용할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN echo "Hello World"
```

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
        with:
          driver: docker

      - name: Build base image
        uses: docker/build-push-action@v7
        with:
          context: "{{defaultContext}}:base"
          load: true
          tags: my-base-image:latest

      - name: Build
        uses: docker/build-push-action@v7
        with:
          build-contexts: |
            alpine=docker-image://my-base-image:latest
          tags: myimage:latest
```

## 컨테이너 빌더와 함께 사용하기

앞 절에서 본 것처럼 이름 있는 컨텍스트로 빌드할 때는 기본 [`docker-container` 드라이버](../../builders/drivers/docker-container.md)를 사용하지 않습니다. 이 드라이버는 격리되어 있어 Docker 저장소에서 이미지를 로드할 수 없기 때문입니다. 이 문제를 해결하려면 워크플로에서 [로컬 레지스트리](local-registry.md)를 사용해 베이스 이미지를 푸시할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN echo "Hello World"
```

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    services:
      registry:
        image: registry:3
        ports:
          - 5000:5000
    steps:
      - name: Set up QEMU
        uses: docker/setup-qemu-action@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
        with:
          # network=host driver-opt needed to push to local registry
          driver-opts: network=host

      - name: Build base image
        uses: docker/build-push-action@v7
        with:
          context: "{{defaultContext}}:base"
          tags: localhost:5000/my-base-image:latest
          push: true

      - name: Build
        uses: docker/build-push-action@v7
        with:
          build-contexts: |
            alpine=docker-image://localhost:5000/my-base-image:latest
          tags: myimage:latest
```
