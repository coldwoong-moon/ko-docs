<!-- 원문: https://docs.docker.com/build/ci/github-actions/checks/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions로 빌드 구성 검증하기

[빌드 검사](../../checks.md)를 사용하면 실제로 빌드를 실행하지 않고도 `docker build` 구성을 검증할 수 있습니다.

## `docker/build-push-action`으로 검사 실행하기

`build-push-action`을 사용하는 GitHub Actions 워크플로에서 빌드 검사를 실행하려면 `call` 입력 매개변수를 `check`로 설정합니다. 이렇게 설정하면 빌드 구성에서 검사 경고가 하나라도 발견될 때 워크플로가 실패합니다.

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ secrets.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Validate build configuration
        uses: docker/build-push-action@v7
        with:
          call: check

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          push: true
          tags: user/app:latest
```

## `docker/bake-action`으로 검사 실행하기

Bake와 `docker/bake-action`으로 빌드를 실행한다면 GitHub Actions 워크플로 구성에 특별한 입력을 지정할 필요가 없습니다. 대신 `check` 메서드를 호출하는 Bake 타깃을 정의하고 CI에서 그 타깃을 호출하세요.

```hcl
target "build" {
  dockerfile = "Dockerfile"
  args = {
    FOO = "bar"
  }
}
target "validate-build" {
  inherits = ["build"]
  call = "check"
}
```

```yaml
name: ci

on:
  push:

env:
  IMAGE_NAME: user/app

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Validate build configuration
        uses: docker/bake-action@v7
        with:
          targets: validate-build

      - name: Build
        uses: docker/bake-action@v7
        with:
          targets: build
          push: true
```

### `call` 입력 직접 사용하기

`call` 입력으로 빌드 메서드를 설정할 수도 있습니다. 이는 `docker buildx bake`에 `--call` 플래그를 사용하는 것과 같습니다.

예를 들어 Bake 파일에 `call`을 정의하지 않고 검사를 실행하려면 다음과 같이 합니다.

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

      - name: Validate build configuration
        uses: docker/bake-action@v7
        with:
          targets: build
          call: check
```
