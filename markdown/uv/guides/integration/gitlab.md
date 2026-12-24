<!-- 원문: https://docs.astral.sh/uv/guides/integration/gitlab/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# GitLab CI/CD에서 uv 사용하기

## uv 이미지 사용하기

Astral은 uv가 미리 설치된 [Docker 이미지](docker.md#available-images)를 제공합니다. GitLab Runner가 작업의
`script`를 실행할 수 있도록 아래의 Debian 기반 이미지처럼 셸이 있는 변형을 사용하세요.

```yaml title=".gitlab-ci.yml"
variables:
  UV_VERSION: "0.14.0"
  PYTHON_VERSION: "3.12"
  BASE_LAYER: trixie-slim
  # GitLab CI creates a separate mountpoint for the build directory,
  # so we need to copy instead of using hard links.
  UV_LINK_MODE: copy

uv:
  image: ghcr.io/astral-sh/uv:$UV_VERSION-python$PYTHON_VERSION-$BASE_LAYER
  script:
    # your `uv` commands
```

## 캐싱

워크플로 실행 사이에 uv 캐시를 유지하면 성능이 개선될 수 있습니다.

```yaml
uv-install:
  variables:
    UV_CACHE_DIR: .uv-cache
  cache:
    - key:
        files:
          - uv.lock
      paths:
        - $UV_CACHE_DIR
  script:
    # Your `uv` commands
  after_script:
    - uv cache prune --ci
```

캐싱을 구성하는 방법은 [GitLab 캐싱 문서](https://docs.gitlab.com/ee/ci/caching/)를 참조하세요.

캐시 크기를 줄이려면 작업이 끝날 때 `uv cache prune --ci`를 사용하는 것을 권장합니다. 자세한 내용은
[uv 캐시 문서](../../concepts/cache.md#caching-in-continuous-integration)를 참조하세요.

## `uv pip` 사용하기

uv 프로젝트 인터페이스 대신 `uv pip` 인터페이스를 사용한다면 uv는 기본적으로 가상 환경을 요구합니다. 시스템 환경에
패키지를 설치할 수 있게 하려면 `uv pip`을 호출할 때 `--system` 플래그를 사용하거나 `UV_PIP_SYSTEM_PYTHON` 변수를
설정하세요.

`UV_PIP_SYSTEM_PYTHON` 변수는 여러 범위에서 정의할 수 있습니다.
[GitLab에서 변수와 그 우선순위가 작동하는 방식은 여기에서](https://docs.gitlab.com/ee/ci/variables/) 자세히
읽을 수 있습니다.

최상위 수준에 정의하여 전체 워크플로에 적용합니다:

```yaml title=".gitlab-ci.yml"
variables:
  UV_PIP_SYSTEM_PYTHON: 1

# [...]
```

한 번의 호출에서만 적용하지 않으려면 `--no-system`을 전달하세요.

캐시를 유지할 때는 캐시 키 파일로 `uv.lock` 대신 `requirements.txt`나 `pyproject.toml`을 사용하는 것이 좋을 수
있습니다.
