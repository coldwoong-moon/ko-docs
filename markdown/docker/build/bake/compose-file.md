<!-- 원문: https://docs.docker.com/build/bake/compose-file/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose 파일로 Bake 빌드하기

Bake는 Compose 파일을 파싱해 각 서비스를 [타깃](reference.md#target)으로 변환할 수 있도록 [Compose 파일 형식](../../reference/compose-file/index.md)을 지원합니다.

```yaml
# compose.yaml
services:
  webapp-dev:
    build: &build-dev
      dockerfile: Dockerfile.webapp
      tags:
        - docker.io/username/webapp:latest
      cache_from:
        - docker.io/username/webapp:cache
      cache_to:
        - docker.io/username/webapp:cache

  webapp-release:
    build:
      <<: *build-dev
      x-bake:
        platforms:
          - linux/amd64
          - linux/arm64

  db:
    image: docker.io/username/db
    build:
      dockerfile: Dockerfile.db
```

```console
$ docker buildx bake --print
```

```json
{
  "group": {
    "default": {
      "targets": ["db", "webapp-dev", "webapp-release"]
    }
  },
  "target": {
    "db": {
      "context": ".",
      "dockerfile": "Dockerfile.db",
      "tags": ["docker.io/username/db"]
    },
    "webapp-dev": {
      "context": ".",
      "dockerfile": "Dockerfile.webapp",
      "tags": ["docker.io/username/webapp:latest"],
      "cache-from": [
        {
          "ref": "docker.io/username/webapp:cache",
          "type": "registry"
        }
      ],
      "cache-to": [
        {
          "ref": "docker.io/username/webapp:cache",
          "type": "registry"
        }
      ]
    },
    "webapp-release": {
      "context": ".",
      "dockerfile": "Dockerfile.webapp",
      "tags": ["docker.io/username/webapp:latest"],
      "cache-from": [
        {
          "ref": "docker.io/username/webapp:cache",
          "type": "registry"
        }
      ],
      "cache-to": [
        {
          "ref": "docker.io/username/webapp:cache",
          "type": "registry"
        }
      ],
      "platforms": ["linux/amd64", "linux/arm64"]
    }
  }
}
```

Compose 형식에는 HCL 형식에 비해 몇 가지 제한이 있습니다.

- 변수나 전역 범위 속성을 지정하는 기능은 지원되지 않습니다.
- `inherits` 서비스 필드는 지원되지 않지만, 앞의 예제에서 `&build-dev`로 보인 것처럼 [YAML 앵커](../../reference/compose-file/fragments.md)로 다른 서비스를 참조할 수 있습니다.

## HCL로 Compose 빌드 확장하기

개발 설정은 Compose에 두고 릴리스 빌드 설정은 `docker-bake.hcl`에 덧입힐 수 있습니다. 릴리스 빌드에 로컬 개발 빌드와 다른 단계나 플랫폼이 필요할 때 유용합니다. Compose로도 릴리스 이미지를 빌드할 수 있습니다. 설정을 분리하는 것은 워크플로 선택의 문제입니다.

예를 들어 다음 Compose 파일은 애플리케이션과, 개발 데이터를 채우는 유틸리티 서비스를 빌드합니다.

```yaml title="compose.yaml"
services:
  app:
    image: docker.io/username/app:latest
    build:
      context: ./app
      target: dev
  seed:
    build:
      context: ./seed
```

`compose.yaml`과 같은 위치에 `docker-bake.hcl`을 만듭니다.

```hcl title="docker-bake.hcl"
group "default" {
  targets = ["app"]
}

target "_release" {
  platforms = ["linux/amd64", "linux/arm64"]
  attest = ["type=provenance,mode=max", "type=sbom"]
  annotations = ["org.opencontainers.image.authors=username"]
}

target "app" {
  inherits = ["_release"]
  target = "release"
}
```

Bake는 두 파일을 자동으로 로드하고 병합합니다. HCL 파일이 `default` 그룹의 타깃 목록을 대체하므로 `docker buildx bake`는 `app`만 빌드합니다. `seed` 타깃은 `docker buildx bake seed`로 계속 사용할 수 있습니다. 파일 우선순위는 [기본 파일 조회](overrides.md#default-file-lookup)를 참고하세요.

`app` 타깃은 Compose의 컨텍스트와 이미지 태그를 유지하고, Dockerfile 단계를 `dev`에서 `release`로 재정의하며, 공유 플랫폼, 증명, 애너테이션을 상속합니다. 애플리케이션의 Dockerfile에는 두 단계가 모두 정의되어 있어야 합니다. 다른 릴리스 타깃도 같은 설정을 상속할 수 있습니다. [재사용 가능한 공통 타깃](inheritance.md#common-reusable-targets)을 참고하세요.

병합된 구성을 검사하거나 검사할 타깃을 선택합니다.

```console
$ docker buildx bake --print
$ docker buildx bake --print app
```

기본으로 무엇이 실행되는지 보려면 `group.default.targets` 목록을 확인하세요. 그 그룹에서 `seed`를 생략해도 병합된 구성에서 정의가 삭제되지는 않습니다. `app`을 선택하면 출력되는 타깃이 선택한 타깃과 그 의존성으로 제한됩니다.

## `.env` 파일

`.env`라는 환경 파일에 기본 환경 변수를 선언할 수 있습니다. 이 파일은 명령이 실행되는 현재 작업 디렉터리에서 로드되어 `-f`로 전달한 compose 정의에 적용됩니다.

```yaml
# compose.yaml
services:
  webapp:
    image: docker.io/username/webapp:${TAG:-v1.0.0}
    build:
      dockerfile: Dockerfile
```

```sh
# .env
TAG=v1.1.0
```

```console
$ docker buildx bake --print
```

```json
{
  "group": {
    "default": {
      "targets": ["webapp"]
    }
  },
  "target": {
    "webapp": {
      "context": ".",
      "dockerfile": "Dockerfile",
      "tags": ["docker.io/username/webapp:v1.1.0"]
    }
  }
}
```

!!! note "Note"

    시스템 환경 변수는 `.env` 파일의 환경 변수보다 우선합니다.

## `x-bake`를 사용하는 확장 필드

Compose 명세에서 일부 필드를 사용할 수 없는 경우, compose 파일에서 [특수 확장](../../reference/compose-file/extension.md) 필드 `x-bake`를 사용해 추가 필드를 평가할 수 있습니다.

```yaml
# compose.yaml
services:
  addon:
    image: ct-addon:bar
    build:
      context: .
      dockerfile: ./Dockerfile
      args:
        CT_ECR: foo
        CT_TAG: bar
      x-bake:
        tags:
          - ct-addon:foo
          - ct-addon:alp
        platforms:
          - linux/amd64
          - linux/arm64
        cache-from:
          - user/app:cache
          - type=local,src=path/to/cache
        cache-to:
          - type=local,dest=path/to/cache
        pull: true

  aws:
    image: ct-fake-aws:bar
    build:
      dockerfile: ./aws.Dockerfile
      args:
        CT_ECR: foo
        CT_TAG: bar
      x-bake:
        secret:
          - id=mysecret,src=./secret
          - id=mysecret2,src=./secret2
        platforms: linux/arm64
        output: type=docker
        no-cache: true
```

```console
$ docker buildx bake --print
```

```json
{
  "group": {
    "default": {
      "targets": ["addon", "aws"]
    }
  },
  "target": {
    "addon": {
      "context": ".",
      "dockerfile": "./Dockerfile",
      "args": {
        "CT_ECR": "foo",
        "CT_TAG": "bar"
      },
      "tags": ["ct-addon:foo", "ct-addon:alp"],
      "cache-from": [
        {
          "ref": "user/app:cache",
          "type": "registry"
        },
        {
          "src": "path/to/cache",
          "type": "local"
        }
      ],
      "cache-to": [
        {
          "dest": "path/to/cache",
          "type": "local"
        }
      ],
      "platforms": ["linux/amd64", "linux/arm64"],
      "pull": true
    },
    "aws": {
      "context": ".",
      "dockerfile": "./aws.Dockerfile",
      "args": {
        "CT_ECR": "foo",
        "CT_TAG": "bar"
      },
      "tags": ["ct-fake-aws:bar"],
      "secret": [
        {
          "id": "mysecret",
          "src": "./secret"
        },
        {
          "id": "mysecret2",
          "src": "./secret2"
        }
      ],
      "platforms": ["linux/arm64"],
      "output": [
        {
          "type": "docker"
        }
      ],
      "no-cache": true
    }
  }
}
```

`x-bake`에 유효한 필드의 전체 목록은 다음과 같습니다.

- `cache-from`
- `cache-to`
- `contexts`
- `no-cache`
- `no-cache-filter`
- `output`
- `platforms`
- `pull`
- `secret`
- `ssh`
- `tags`
