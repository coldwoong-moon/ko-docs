<!-- 원문: https://docs.docker.com/build/bake/inheritance/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Bake의 상속

타깃은 `inherits` 속성을 사용해 다른 타깃의 속성을 상속할 수 있습니다. 예를 들어 개발 환경용 Docker 이미지를 빌드하는 타깃이 있다고 합시다.

```hcl title="docker-bake.hcl"
target "app-dev" {
  args = {
    GO_VERSION = "1.26"
  }
  tags = ["docker.io/username/myapp:dev"]
  labels = {
    "org.opencontainers.image.source" = "https://github.com/username/myapp"
    "org.opencontainers.image.author" = "moby.whale@example.com"
  }
}
```

같은 빌드 구성을 사용하되 프로덕션 빌드에 맞게 속성이 조금 다른 새 타깃을 만들 수 있습니다. 이 예에서 `app-release` 타깃은 `app-dev` 타깃을 상속하지만, `tags` 속성을 재정의하고 새 `platforms` 속성을 추가합니다.

```hcl title="docker-bake.hcl"
target "app-release" {
  inherits = ["app-dev"]
  tags = ["docker.io/username/myapp:latest"]
  platforms = ["linux/amd64", "linux/arm64"]
}
```

## 재사용 가능한 공통 타깃

흔한 상속 패턴 하나는 프로젝트의 모든 빌드 타깃이나 많은 빌드 타깃이 공유하는 속성을 담은 공통 타깃을 정의하는 것입니다. 예를 들어 다음 `_common` 타깃은 공통 빌드 인수 집합을 정의합니다.

```hcl title="docker-bake.hcl"
target "_common" {
  args = {
    GO_VERSION = "1.26"
    BUILDKIT_CONTEXT_KEEP_GIT_DIR = 1
  }
}
```

그런 다음 다른 타깃에서 `_common` 타깃을 상속해 공유 속성을 적용할 수 있습니다.

```hcl title="docker-bake.hcl"
target "lint" {
  inherits = ["_common"]
  dockerfile = "./dockerfiles/lint.Dockerfile"
  output = [{ type = "cacheonly" }]
}

target "docs" {
  inherits = ["_common"]
  dockerfile = "./dockerfiles/docs.Dockerfile"
  output = ["./docs/reference"]
}

target "test" {
  inherits = ["_common"]
  target = "test-output"
  output = ["./test"]
}

target "binaries" {
  inherits = ["_common"]
  target = "binaries"
  output = ["./build"]
  platforms = ["local"]
}
```

## 상속된 속성 재정의하기

타깃이 다른 타깃을 상속할 때 상속된 속성은 무엇이든 재정의할 수 있습니다. 예를 들어 다음 타깃은 상속된 타깃의 `args` 속성을 재정의합니다.

```hcl title="docker-bake.hcl"
target "app-dev" {
  inherits = ["_common"]
  args = {
    GO_VERSION = "1.17"
  }
  tags = ["docker.io/username/myapp:dev"]
}
```

`app-release`의 `GO_VERSION` 인수는 `1.17`로 설정되어 `app-dev` 타깃의 `GO_VERSION` 인수를 재정의합니다.

속성 재정의에 대한 자세한 내용은 [구성 재정의하기](overrides.md) 페이지를 참고하세요.

## 여러 타깃 상속하기

`inherits` 속성은 목록이므로 여러 타깃의 속성을 재사용할 수 있습니다. 다음 예에서 app-release 타깃은 `app-dev` 타깃과 `_common` 타깃 둘 다의 속성을 재사용합니다.

```hcl title="docker-bake.hcl"
target "_common" {
  args = {
    GO_VERSION = "1.26"
    BUILDKIT_CONTEXT_KEEP_GIT_DIR = 1
  }
}

target "app-dev" {
  inherits = ["_common"]
  args = {
    BUILDKIT_CONTEXT_KEEP_GIT_DIR = 0
  }
  tags = ["docker.io/username/myapp:dev"]
  labels = {
    "org.opencontainers.image.source" = "https://github.com/username/myapp"
    "org.opencontainers.image.author" = "moby.whale@example.com"
  }
}

target "app-release" {
  inherits = ["app-dev", "_common"]
  tags = ["docker.io/username/myapp:latest"]
  platforms = ["linux/amd64", "linux/arm64"]
}
```

여러 타깃의 속성을 상속할 때 충돌이 생기면 inherits 목록에서 마지막에 나오는 타깃이 우선합니다. 앞의 예에서는 `_common` 타깃에서 `BUILDKIT_CONTEXT_KEEP_GIT_DIR`을 정의하고 `app-dev` 타깃에서 재정의합니다.

`app-release` 타깃은 `app-dev` 타깃과 `_common` 타깃을 둘 다 상속합니다. `BUILDKIT_CONTEXT_KEEP_GIT_DIR` 인수는 `app-dev` 타깃에서 0으로, `_common` 타깃에서 1로 설정되어 있습니다. `_common` 타깃이 inherits 목록에서 마지막에 나오므로 `app-release` 타깃의 `BUILDKIT_CONTEXT_KEEP_GIT_DIR` 인수는 0이 아니라 1로 설정됩니다.

## 타깃의 단일 속성 재사용하기

타깃에서 속성 하나만 상속하려면 점 표기법으로 다른 타깃의 속성을 참조할 수 있습니다. 예를 들어 다음 Bake 파일에서 `bar` 타깃은 `foo` 타깃의 `tags` 속성을 재사용합니다.

```hcl title="docker-bake.hcl"
target "foo" {
  dockerfile = "foo.Dockerfile"
  tags       = ["myapp:latest"]
}
target "bar" {
  dockerfile = "bar.Dockerfile"
  tags       = target.foo.tags
}
```
