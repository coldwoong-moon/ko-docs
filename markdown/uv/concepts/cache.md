<!-- 원문: https://docs.astral.sh/uv/concepts/cache/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 캐싱

## 의존성 캐싱

uv는 이전 실행에서 이미 접근한 의존성을 다시 다운로드하거나 다시 빌드하지 않도록 적극적인 캐싱을 사용합니다.

uv의 구체적인 캐싱 의미 체계는 의존성의 성격에 따라 다릅니다:

- **레지스트리 의존성의 경우**(PyPI에서 다운로드한 것 등) uv는 HTTP 캐싱 헤더를 따릅니다.
- **직접 URL 의존성의 경우** uv는 HTTP 캐싱 헤더를 따르며, URL 자체를 기준으로도 캐시합니다.
- **Git 의존성의 경우** uv는 완전히 해결된 Git 커밋 해시를 기준으로 캐시합니다. 따라서 `uv pip compile`은 해결된 의존성
  집합을 쓸 때 Git 의존성을 특정 커밋 해시로 고정합니다.
- **로컬 의존성의 경우** uv는 소스 아카이브(즉, 로컬 `.whl`이나 `.tar.gz` 파일)의 마지막 수정 시각을 기준으로
  캐시합니다. 디렉터리의 경우 `pyproject.toml`, `setup.py`, `setup.cfg` 파일의 마지막 수정 시각을 기준으로
  캐시합니다.
- **플랫 인덱스의 경우**(즉, `--find-links` 위치) uv는 인덱스 내용이 불변이라고 가정하고 각 파일을 이름별로
  캐시합니다. 따라서 파일을 같은 이름의 새 내용으로 교체하더라도(예: `--find-links` 디렉터리에 wheel을 다시 빌드)
  캐시를 새로 고칠 때까지 반영되지 않습니다.

uv는 압축을 푼 wheel을 내용의 해시로 식별합니다. 예를 들어 서로 다른 두 인덱스에서 같은 wheel을 다운로드하면, uv는
HTTP 응답은 별도로 캐시하지만 압축을 푼 wheel은 단일 사본만 저장합니다. 하드링크를 지원하는 파일 시스템에서는 서로 다른
wheel 간에 동일한 파일을 공유할 수도 있습니다.

캐싱 문제가 발생하면 uv에는 몇 가지 해결책이 있습니다:

- 캐시를 완전히 지우려면 `uv cache clean`을 실행하세요. 특정 패키지의 캐시를 지우려면
  `uv cache clean <package-name>`을 실행하세요. 예를 들어 `uv cache clean ruff`는 `ruff` 패키지의 캐시를 지웁니다.
- uv가 모든 의존성의 캐시된 데이터를 강제로 다시 검증하게 하려면 어떤 명령에든 `--refresh`를 전달하세요(예:
  `uv sync --refresh` 또는 `uv pip install --refresh ...`).
- uv가 특정 의존성의 캐시된 데이터를 강제로 다시 검증하게 하려면 어떤 명령에든 `--refresh-package`를 전달하세요(예:
  `uv sync --refresh-package ruff` 또는 `uv pip install --refresh-package ruff ...`).
- uv가 이미 설치된 버전을 강제로 무시하게 하려면 어떤 설치 명령에든 `--reinstall`을 전달하세요(예:
  `uv sync --reinstall` 또는 `uv pip install --reinstall ...`). (다시 설치하기 전에 캐시가 지워지도록 먼저
  `uv cache clean <package-name>`을 실행하는 것을 고려하세요.)

특별한 경우로, uv는 명령줄에 명시적으로 전달된 로컬 디렉터리 의존성(예: `uv pip install .`)을 항상 다시 빌드하고 다시
설치합니다.

## 동적 메타데이터

기본적으로 uv는 디렉터리 루트의 `pyproject.toml`, `setup.py`, `setup.cfg` 파일이 변경되었거나 `src` 디렉터리가
추가 또는 제거된 경우에 _만_ 로컬 디렉터리 의존성(예: 편집 가능 설치)을 다시 빌드하고 다시 설치합니다. 이는
휴리스틱이며, 어떤 경우에는 원하는 것보다 다시 설치하는 횟수가 적을 수 있습니다.

주어진 패키지의 캐시 키에 추가 정보를 포함하려면, 파일 경로와 Git 커밋 해시를 모두 다룰 수 있는
[`tool.uv.cache-keys`](https://docs.astral.sh/uv/reference/settings/#cache-keys) 아래에 캐시 키 항목을 추가할 수 있습니다.
[`tool.uv.cache-keys`](https://docs.astral.sh/uv/reference/settings/#cache-keys)를 설정하면 기본값이 대체되므로, (`pyproject.toml` 같은)
필요한 파일은 사용자 정의 캐시 키에도 포함해야 합니다.

예를 들어 프로젝트가 `pyproject.toml`에 의존성을 지정하지만 버전 관리에
[`setuptools-scm`](https://pypi.org/project/setuptools-scm/)을 사용하여 커밋 해시나 의존성이 바뀔 때마다 다시
빌드해야 한다면, 프로젝트의 `pyproject.toml`에 다음을 추가할 수 있습니다:

```toml title="pyproject.toml"
[tool.uv]
cache-keys = [{ file = "pyproject.toml" }, { git = { commit = true } }]
```

동적 메타데이터가 Git 태그 집합의 정보를 포함한다면, 태그를 포함하도록 캐시 키를 확장할 수 있습니다:

```toml title="pyproject.toml"
[tool.uv]
cache-keys = [{ file = "pyproject.toml" }, { git = { commit = true, tags = true } }]
```

마찬가지로 프로젝트가 `requirements.txt`를 읽어 의존성을 채운다면, 프로젝트의 `pyproject.toml`에 다음을 추가할 수
있습니다:

```toml title="pyproject.toml"
[tool.uv]
cache-keys = [{ file = "pyproject.toml" }, { file = "requirements.txt" }]
```

`file` 키에는 [`glob`](https://docs.rs/glob/0.3.1/glob/struct.Pattern.html) 크레이트의 구문을 따르는 glob이
지원됩니다. 예를 들어 프로젝트 디렉터리나 그 하위 디렉터리의 `.toml` 파일이 수정될 때마다 캐시를 무효화하려면 다음을
사용하세요:

```toml title="pyproject.toml"
[tool.uv]
cache-keys = [{ file = "**/*.toml" }]
```

!!! note

    glob은 비용이 많이 들 수 있습니다. 파일이 변경되었는지 확인하기 위해 uv가 크거나 깊이 중첩된 디렉터리를 순회해야 할 수
    있기 때문입니다.

마찬가지로 프로젝트가 환경 변수에 의존한다면, 환경 변수가 바뀔 때마다 캐시를 무효화하도록 프로젝트의
`pyproject.toml`에 다음을 추가할 수 있습니다:

```toml title="pyproject.toml"
[tool.uv]
cache-keys = [{ file = "pyproject.toml" }, { env = "MY_ENV_VAR" }]
```

마지막으로 (`src` 같은) 특정 디렉터리가 만들어지거나 제거될 때마다 프로젝트를 무효화하려면 프로젝트의
`pyproject.toml`에 다음을 추가하세요:

```toml title="pyproject.toml"
[tool.uv]
cache-keys = [{ file = "pyproject.toml" }, { dir = "src" }]
```

`dir` 키는 디렉터리 자체의 변경만 추적하며 디렉터리 안의 임의의 변경은 추적하지 않습니다.

해결책으로, 프로젝트가 `tool.uv.cache-keys`로 다룰 수 없는 `dynamic` 메타데이터를 사용한다면
`tool.uv.reinstall-package` 목록에 프로젝트를 추가하여 _항상_ 다시 빌드하고 다시 설치하도록 uv에 지시할 수 있습니다:

```toml title="pyproject.toml"
[tool.uv]
reinstall-package = ["my-package"]
```

이렇게 하면 패키지의 `pyproject.toml`, `setup.py`, `setup.cfg` 파일이 변경되었는지와 관계없이, uv가 실행할 때마다
`my-package`를 강제로 다시 빌드하고 다시 설치합니다.

## 캐시 안전성

같은 가상 환경에 대해서라도 여러 uv 명령을 동시에 실행하는 것은 안전합니다. uv의 캐시는 여러 동시 읽기와 쓰기를
지원합니다. uv는 설치할 때 여러 프로세스가 동시에 수정하는 것을 막기 위해 대상 가상 환경에 파일 기반 잠금을
적용합니다.

!!! note

    호환성이 깨지는 변경이 있는 uv 릴리스들 간에 캐시를 공유한다면, 다른 버전이 캐시를 사용하는 동안 캐시를 지우거나
    정리하지 마세요. 자세한 내용은 [캐시 버전 관리](#cache-versioning)를 참조하세요.

HTTP 캐시 새로 고침이 중단되거나 겹치면 개별 캐시 항목이 무효화될 수 있습니다. uv는 불완전한 정책 업데이트를 감지하고,
유효하지 않은 항목을 사용하는 대신 응답을 다시 다운로드합니다. `--offline`을 사용하면 영향을 받는 항목은 온라인에서
새로 고칠 수 있을 때까지 사용할 수 없습니다.

파일이나 디렉터리를 제거하는 등 캐시를 직접 수정하는 것은 _절대_ 안전하지 않습니다.

## 캐시 지우기

uv는 캐시에서 항목을 제거하는 몇 가지 방법을 제공합니다:

- `uv cache clean`은 캐시 디렉터리에서 _모든_ 캐시 항목을 제거하여 완전히 비웁니다. 다른 uv 프로세스가 캐시를 안전하게
  공유할 수 있도록 디렉터리와 그 잠금 파일은 남아 있습니다.
- `uv cache clean ruff`는 `ruff` 패키지의 모든 캐시 항목을 제거하며, 단일 패키지나 한정된 패키지 집합의 캐시를
  무효화하는 데 유용합니다.
- `uv cache prune`은 _사용되지 않는_ 모든 캐시 항목과 모든 중앙 집중식 프로젝트 환경을 제거합니다. 예를 들어 캐시
  디렉터리에는 이전 uv 버전에서 만들어져 더 이상 필요하지 않고 안전하게 제거할 수 있는 항목이 있을 수 있습니다. 중앙
  집중식 프로젝트 환경은 필요할 때 다시 만들어집니다. `uv cache prune`은 캐시 디렉터리를 깨끗하게 유지하기 위해
  주기적으로 실행해도 안전합니다.

기본적으로 캐시 정리는 회수된 디스크 공간을 추정합니다. 하드링크와 쓰기 시 복사(copy-on-write) 복제를 고려한 더 정확한
추정치를 얻으려면 `cache-physical-space` [미리 보기 기능](preview.md)을 활성화하세요:

```console
$ uv cache clean --preview-features cache-physical-space
```

Btrfs의 압축된 익스텐트처럼 항목에 할당된 크기를 측정할 수 없으면, uv는 나머지 항목에서 회수된 공간의 하한을
보고합니다. 이 미리 보기 기능은 현재 macOS와 Linux에서 지원되며, 다른 플랫폼에서는 회수된 공간을 더 대략적으로 추정하여
보고합니다.

uv는 다른 uv 명령이 실행되는 동안 캐시를 수정하는 작업을 차단합니다. 교착 상태를 피하기 위해, 기본적으로 이러한
`uv cache` 명령에는 다른 uv 프로세스가 종료되기를 기다리는 5분의 타임아웃이 있습니다. 이 타임아웃은
[`UV_LOCK_TIMEOUT`](https://docs.astral.sh/uv/reference/environment/#uv_lock_timeout)으로 바꿀 수 있습니다. 다른 uv 프로세스가 캐시를
읽거나 쓰지 않는다는 것을 알고 있다면 `--force`를 사용하여 잠금을 무시할 수 있습니다.

## 지속적 통합에서의 캐싱

(GitHub Actions나 GitLab CI 같은) 지속적 통합 환경에서는 이후 실행의 속도를 높이기 위해 패키지 설치 아티팩트를 캐시하는
것이 일반적입니다.

기본적으로 uv는 고성능 패키지 설치를 가능하게 하기 위해, 소스에서 빌드한 wheel과 직접 다운로드한 미리 빌드된 wheel을
모두 캐시합니다.

하지만 지속적 통합 환경에서는 미리 빌드된 wheel을 유지하는 것이 바람직하지 않을 수 있습니다. uv에서는 미리 빌드된
wheel을 캐시에서 _생략하는_ (그리고 대신 실행할 때마다 레지스트리에서 다시 다운로드하는) 것이 더 빠른 경우가 많습니다. 반면
소스에서 빌드한 wheel을 캐시하는 것은 대체로 가치가 있습니다. 특히 확장 모듈의 경우 wheel 빌드 과정에 비용이 많이 들
수 있기 때문입니다.

이러한 캐싱 전략을 지원하기 위해 uv는 `uv cache prune --ci` 명령을 제공합니다. 이 명령은 캐시에서 미리 빌드된 모든
wheel과 압축을 푼 소스 배포판을 제거하지만, 소스에서 빌드한 wheel은 유지합니다. 캐시 효율을 최대화하려면 지속적 통합
작업이 끝날 때 `uv cache prune --ci`를 실행하는 것을 권장합니다. 예제는
[GitHub 통합 가이드](../guides/integration/github.md#caching)를 참조하세요.

## 캐시 디렉터리

uv는 다음 순서로 캐시 디렉터리를 결정합니다:

1. `--no-cache`를 요청했다면 임시 캐시 디렉터리.
2. `--cache-dir`, `UV_CACHE_DIR`,
   [`tool.uv.cache-dir`](https://docs.astral.sh/uv/reference/settings/#cache-dir)로 지정한 특정 캐시 디렉터리.
3. 시스템에 적합한 캐시 디렉터리. 예를 들어 Unix에서는 `$XDG_CACHE_HOME/uv`나 `$HOME/.cache/uv`, Windows에서는
   `%LOCALAPPDATA%\uv\cache`

!!! note

    uv에는 _항상_ 캐시 디렉터리가 필요합니다. `--no-cache`를 요청해도 uv는 그 단일 호출 안에서 데이터를 공유하기 위해 임시
    캐시를 사용합니다.

    대부분의 경우 `--no-cache` 대신 `--refresh`를 사용해야 합니다. 캐시에서 읽지 않으면서도 이후 작업을 위해 캐시를
    업데이트하기 때문입니다.

최상의 성능을 위해 uv가 작업하는 Python 환경과 같은 파일 시스템에 캐시 디렉터리를 두세요. 그렇지 않으면 uv가 캐시의
파일을 환경에 링크할 수 없어서 더 느린 복사 작업으로 대체해야 합니다.

## 캐시 버전 관리

uv 캐시는 여러 버킷(예: wheel용 버킷, 소스 배포판용 버킷, Git 저장소용 버킷 등)으로 구성됩니다. 각 버킷에는 버전이
있으므로, 릴리스에 캐시 형식의 호환성을 깨는 변경이 포함되어 있으면 uv는 호환되지 않는 캐시 버킷을 읽거나 쓰려고
시도하지 않습니다.

예를 들어 uv 0.4.13에는 코어 메타데이터 버킷의 호환성을 깨는 변경이 포함되어 있었습니다. 따라서 버킷 버전이 v12에서
v13으로 올라갔습니다. 같은 캐시 버전 안에서의 변경은 상위 호환성과 하위 호환성이 모두 보장됩니다.

캐시 형식의 변경에는 캐시 버전의 변경이 뒤따르므로, 여러 버전의 uv가 같은 캐시 디렉터리를 안전하게 읽고 쓸 수 있습니다.
하지만 어떤 두 uv 릴리스 사이에서 캐시 버전이 바뀌었다면, 그 릴리스들은 같은 기본 캐시 항목을 공유하지 못할 수
있습니다.

예를 들어 uv 0.4.12와 uv 0.4.13에 단일 공유 캐시를 사용해도 안전하지만, 캐시 버전의 변경으로 인해 캐시 자체의 코어
메타데이터 버킷에 중복 항목이 있을 수 있습니다.

[호환성이 깨지는 변경이 있는 uv 릴리스](../reference/policies/versioning.md) 사이에서는 `uv cache clean`과
`uv cache prune` 같은 캐시 유지 관리 작업에 경쟁 상태가 없다고 보장되지 않습니다.

예를 들어 호환성이 깨지는 릴리스에서 uv가 캐시를 잠그는 방식이 바뀌었다면, 이전 버전의 uv로 `uv cache clean`을 실행할
때 더 새로운 버전이 아직 사용하고 있는 파일이 제거될 수 있습니다.
