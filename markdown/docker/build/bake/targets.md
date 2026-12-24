<!-- 원문: https://docs.docker.com/build/bake/targets/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Bake 타깃

Bake 파일의 타깃은 하나의 빌드 호출을 나타냅니다. 보통 `docker build` 명령에 플래그로 전달하는 모든 정보를 담고 있습니다.

```hcl title="docker-bake.hcl"
target "webapp" {
  dockerfile = "webapp.Dockerfile"
  tags = ["docker.io/username/webapp:latest"]
  context = "https://github.com/username/webapp"
}
```

Bake로 타깃을 빌드하려면 타깃의 이름을 `bake` 명령에 전달합니다.

```console
$ docker buildx bake webapp
```

`bake` 명령에 여러 타깃 이름을 전달하면 여러 타깃을 한 번에 빌드할 수 있습니다.

```console
$ docker buildx bake webapp api tests
```

## 기본 타깃

`docker buildx bake`를 실행할 때 타깃을 지정하지 않으면 Bake는 `default`라는 타깃을 빌드합니다.

```hcl title="docker-bake.hcl"
target "default" {
  dockerfile = "webapp.Dockerfile"
  tags = ["docker.io/username/webapp:latest"]
  context = "https://github.com/username/webapp"
}
```

이 타깃을 빌드하려면 인수 없이 `docker buildx bake`를 실행합니다.

```console
$ docker buildx bake
```

## 타깃 속성

타깃에 설정할 수 있는 속성은 `docker build`의 CLI 플래그와 매우 비슷하며, Bake에만 있는 몇 가지 속성이 추가되어 있습니다.

`dockerfile` 속성은 타깃의 Dockerfile 경로를 지정합니다. `context`도 설정하면 `dockerfile` 경로는 그 컨텍스트를 기준으로 해석됩니다.

```hcl title="docker-bake.hcl"
target "default" {
  context = "app"
  # resolves to app/src/www/Dockerfile
  dockerfile = "src/www/Dockerfile"
}
```

타깃에 설정할 수 있는 모든 속성은 [Bake 레퍼런스](reference.md#target)를 참고하세요.

## 타깃 그룹화하기

`group` 블록을 사용하면 타깃을 하나로 묶을 수 있습니다. 여러 타깃을 한 번에 빌드하려 할 때 유용합니다.

```hcl title="docker-bake.hcl"
group "all" {
  targets = ["webapp", "api", "tests"]
}

target "webapp" {
  dockerfile = "webapp.Dockerfile"
  tags = ["docker.io/username/webapp:latest"]
  context = "https://github.com/username/webapp"
}

target "api" {
  dockerfile = "api.Dockerfile"
  tags = ["docker.io/username/api:latest"]
  context = "https://github.com/username/api"
}

target "tests" {
  dockerfile = "tests.Dockerfile"
  contexts = {
    webapp = "target:webapp"
    api = "target:api"
  }
  output = ["type=local,dest=build/tests"]
  context = "."
}
```

그룹의 모든 타깃을 빌드하려면 그룹의 이름을 `bake` 명령에 전달합니다.

```console
$ docker buildx bake all
```

### 테스트와 린트 검사 실행하기

Bake 타깃은 이미지를 만들지 않고 검사를 실행할 수 있습니다. `go.mod` 파일, 소스 코드, 테스트가 있는 Go 프로젝트라면 그에 맞는 Dockerfile 단계를 정의합니다.

```dockerfile title="Dockerfile"
FROM --platform=$BUILDPLATFORM golang:1.26 AS base
WORKDIR /src
COPY . .

FROM base AS test
RUN go test ./...

FROM base AS lint
RUN go vet ./...
```

각 Bake 타깃을 해당 Dockerfile 단계에 매핑하고 검사를 그룹으로 묶습니다.

```hcl title="docker-bake.hcl"
group "validate" {
  targets = ["test", "lint"]
}

target "test" {
  target = "test"
  output = ["type=cacheonly"]
}

target "lint" {
  target = "lint"
  output = ["type=cacheonly"]
}
```

```console
$ docker buildx bake validate
```

두 검사는 동시에 실행됩니다. 검사가 하나라도 실패하면 명령이 실패합니다. `cacheonly` 출력은 이미지를 내보내지 않고 빌드 캐시를 유지합니다.

## 빌드 아티팩트 내보내기

타깃은 컴파일된 바이너리 같은 파일을 로컬 파일 시스템으로 내보낼 수 있습니다. 앞의 예제의 Go 프로젝트라면 Dockerfile에 다음 단계를 덧붙입니다.

```dockerfile title="Dockerfile"
FROM base AS build
ARG TARGETOS
ARG TARGETARCH
ARG BUILD_MODE=release
RUN if [ "$BUILD_MODE" = "debug" ]; then \
      CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -gcflags="all=-N -l" -o /out/app .; \
    else \
      CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -o /out/app .; \
    fi

FROM scratch AS export
COPY --from=build /out/ /
```

`scratch` 단계에는 내보낼 파일만 들어 있습니다. 바이너리를 로컬에 저장하거나 여러 플랫폼용으로 빌드하려면 다음 Bake 타깃을 추가합니다.

```hcl title="docker-bake.hcl"
target "bin" {
  target = "export"
  platforms = ["local"]
  output = ["type=local,dest=build/bin"]
}

target "bin-cross" {
  inherits = ["bin"]
  platforms = ["linux/amd64", "linux/arm64"]
}
```

```console
$ docker buildx bake bin
$ docker buildx bake bin-cross
```

`bin` 타깃은 클라이언트의 플랫폼용으로 빌드하고 `build/bin/app`에 씁니다. `bin-cross` 타깃은 별도의 `build/bin/linux_amd64/app` 파일과 `build/bin/linux_arm64/app` 파일을 씁니다. 재사용과 출력 옵션은 [상속](inheritance.md)과 [local 익스포터와 tar 익스포터](../exporters/local-tar.md)를 참고하세요.

베이스 단계는 `BUILDPLATFORM`을 사용해 빌더의 네이티브 플랫폼에서 Go 컴파일러를 실행합니다. `TARGETOS`와 `TARGETARCH`가 출력 플랫폼을 선택하므로, 이 예제는 에뮬레이션 없이 크로스 컴파일합니다. 다른 툴체인은 [다중 플랫폼 빌드 전략](../building/multi-platform.md#strategies)을 참고하세요.

## 타깃과 그룹의 패턴 일치

Bake는 타깃이나 그룹화된 타깃을 지정할 때 셸 스타일의 와일드카드 패턴을 지원합니다. 이렇게 하면 각각을 명시적으로 나열하지 않고도 여러 타깃을 더 쉽게 빌드할 수 있습니다.

지원되는 패턴은 다음과 같습니다.

- `*`는 임의의 문자열과 일치합니다.
- `?`는 임의의 문자 하나와 일치합니다.
- `[abc]`는 대괄호 안의 임의의 문자와 일치합니다.

!!! note "Note"

    와일드카드 패턴은 항상 따옴표로 감싸세요. 따옴표가 없으면 셸이 와일드카드를 현재 디렉터리의 파일과 일치하도록 확장해 오류가 발생합니다.

예는 다음과 같습니다.

```console
# Match all targets starting with 'foo-'
$ docker buildx bake "foo-*"

# Match all targets
$ docker buildx bake "*"

# Matches: foo-baz, foo-caz, foo-daz, etc.
$ docker buildx bake "foo-?az"

# Matches: foo-bar, boo-bar
$ docker buildx bake "[fb]oo-bar"

# Matches: mtx-a-b-d, mtx-a-b-e, mtx-a-b-f
$ docker buildx bake "mtx-a-b-*"
```

여러 패턴을 결합할 수도 있습니다.

```console
$ docker buildx bake "foo*" "tests"
```

## 추가 자료

Bake의 기능에 대해 더 알아보려면 다음 페이지를 참고하세요.

- Bake에서 [변수](variables.md)를 사용해 빌드 구성을 더 유연하게 만드는 방법을 알아봅니다.
- 매트릭스를 사용해 서로 다른 구성으로 여러 이미지를 빌드하는 방법은 [매트릭스](matrices.md)에서 알아봅니다.
- Bake 파일에 설정할 수 있는 모든 속성과 문법은 [Bake 파일 레퍼런스](reference.md)에서 알아봅니다.
