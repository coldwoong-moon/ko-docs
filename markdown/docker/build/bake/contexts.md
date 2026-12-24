<!-- 원문: https://docs.docker.com/build/bake/contexts/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 추가 컨텍스트와 함께 Bake 사용하기

각 타깃은 빌드 컨텍스트를 정의하는 기본 `context` 키 외에도, `contexts` 키로 정의한 맵으로 이름 있는 컨텍스트를 추가로 정의할 수 있습니다. 이 값은 [빌드 명령](https://docs.docker.com/reference/cli/docker/buildx/build/#build-context)의 `--build-context` 플래그에 매핑됩니다.

Dockerfile 안에서 이 컨텍스트는 `FROM` 지시어나 `--from` 플래그와 함께 사용할 수 있습니다.

지원되는 컨텍스트 값은 다음과 같습니다.

- 로컬 파일 시스템 디렉터리
- 컨테이너 이미지
- Git URL
- HTTP URL
- Bake 파일에 있는 다른 타깃의 이름

## alpine 이미지 고정하기

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
FROM alpine
RUN echo "Hello world"
```

```hcl title="docker-bake.hcl"
target "app" {
  contexts = {
    alpine = "docker-image://alpine:3.13"
  }
}
```

## 보조 소스 디렉터리 사용하기

```dockerfile title="Dockerfile"
FROM golang
COPY --from=src . .
```

```hcl title="docker-bake.hcl"
# Running `docker buildx bake app` will result in `src` not pointing
# to some previous build stage but to the client filesystem, not part of the context.
target "app" {
  contexts = {
    src = "../path/to/source"
  }
}
```

## 타깃을 빌드 컨텍스트로 사용하기

한 타깃의 결과를 다른 타깃의 빌드 컨텍스트로 사용하려면 `target:` 접두사와 함께 타깃 이름을 지정합니다.

```dockerfile title="baseapp.Dockerfile"
FROM scratch
```

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
FROM baseapp
RUN echo "Hello world"
```

```hcl title="docker-bake.hcl"
target "base" {
  dockerfile = "baseapp.Dockerfile"
}

target "app" {
  contexts = {
    baseapp = "target:base"
  }
}
```

대부분의 경우 비슷한 동작을 얻으려면 타깃이 여러 개인 다단계 Dockerfile 하나를 사용하는 것이 좋습니다. 이 방식은 하나로 합칠 수 없는 여러 Dockerfile이 있을 때만 권장됩니다.
