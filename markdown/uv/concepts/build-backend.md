<!-- 원문: https://docs.astral.sh/uv/concepts/build-backend/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# uv 빌드 백엔드

빌드 백엔드는 소스 트리(즉, 디렉터리)를 소스 배포판이나 wheel로 변환합니다.

uv는 ([PEP 517](https://peps.python.org/pep-0517/)에 명시된) 모든 빌드 백엔드를 지원하지만, 성능과 사용자 경험을
개선하기 위해 uv와 긴밀하게 통합되는 네이티브 빌드 백엔드(`uv_build`)도 제공합니다.

## 빌드 백엔드 선택하기

uv 빌드 백엔드는 대부분의 Python 프로젝트에 매우 좋은 선택입니다. 대부분의 사용자에게 구성이 전혀 필요 없는 것을 목표로
합리적인 기본값을 갖추고 있으면서, 대부분의 Python 프로젝트 구조를 수용할 수 있는 유연한 구성을 제공합니다. uv와
긴밀하게 통합되어 메시지와 사용자 경험을 개선합니다. 프로젝트 메타데이터와 구조를 검증하여 흔한 실수를 방지합니다.
그리고 마지막으로 매우 빠릅니다.

uv 빌드 백엔드는 현재 **순수 Python 코드만 지원합니다**.
[확장 모듈이 있는 라이브러리](projects/init.md#projects-with-extension-modules)를 빌드하려면 다른
백엔드가 필요합니다.

!!! tip

    이 백엔드는 프로젝트 구조를 구성하기 위한 여러 옵션을 지원하지만, 빌드 스크립트나 더 유연한 프로젝트 레이아웃이
    필요하다면 대신 [hatchling](https://hatch.pypa.io/latest/config/build/#build-system) 빌드 백엔드를 사용하는 것을
    고려하세요.

## uv 빌드 백엔드 사용하기

기존 프로젝트에서 uv를 빌드 백엔드로 사용하려면 `pyproject.toml`의
[`[build-system]`](projects/config.md#build-systems) 섹션에 `uv_build`를 추가하세요:

```toml title="pyproject.toml"
[build-system]
requires = ["uv_build>=0.14.0,<0.15"]
build-backend = "uv_build"
```

!!! note

    uv 빌드 백엔드는 uv와 동일한 [버전 관리 정책](../reference/policies/versioning.md)을 따릅니다. `uv_build` 버전에
    상한을 포함하면 새 버전이 릴리스되어도 패키지가 계속 올바르게 빌드됩니다.

uv 빌드 백엔드를 사용하는 새 프로젝트를 만들려면 `uv init`을 사용하세요:

```console
$ uv init
```

[`uv build`](../guides/package.md) 등으로 프로젝트를 빌드하면, 소스 배포판과 wheel을 만드는 데 uv 빌드 백엔드가
사용됩니다.

## 번들된 빌드 백엔드

빌드 백엔드는 이식성과 작은 바이너리 크기에 최적화된 별도의 패키지(`uv_build`)로 게시됩니다. 하지만 `uv` 실행
파일에도 빌드 백엔드의 사본이 포함되어 있으며, `uv build` 등 uv가 수행하는 빌드에서 그 버전이 `uv_build` 요구 사항과
호환되면 이 사본이 사용됩니다. 호환되지 않으면 호환되는 버전의 `uv_build` 패키지가 사용됩니다. `python -m build` 같은
다른 빌드 프런트엔드는 항상 `uv_build` 패키지를 사용하며, 보통 호환되는 최신 버전을 선택합니다.

## 모듈

Python 패키지에는 `__init__.py`가 있는 디렉터리인 Python 모듈이 하나 이상 있어야 합니다. 기본적으로
`src/<package_name>/__init__.py`에 단일 루트 모듈이 있어야 합니다.

예를 들어 이름이 `foo`인 프로젝트의 구조는 다음과 같습니다:

```text
pyproject.toml
src
└── foo
    └── __init__.py
```

uv는 패키지 이름을 정규화하여 기본 모듈 이름을 결정합니다. 패키지 이름을 소문자로 바꾸고 점과 대시를 밑줄로 바꿉니다.
예를 들어 `Foo-Bar`는 `foo_bar`로 변환됩니다.

`src/` 디렉터리는 모듈 탐색의 기본 디렉터리입니다.

이러한 기본값은 `module-name`과 `module-root` 설정으로 바꿀 수 있습니다. 예를 들어 다음 프로젝트 구조처럼 루트
디렉터리의 `FOO` 모듈을 사용하려면:

```text
pyproject.toml
FOO
└── __init__.py
```

올바른 빌드 구성은 다음과 같습니다:

```toml title="pyproject.toml"
[tool.uv.build-backend]
module-name = "FOO"
module-root = ""
```

## 네임스페이스 패키지

네임스페이스 패키지는 여러 패키지가 공유 네임스페이스에 모듈을 작성하는 사용 사례를 위한 것입니다.

네임스페이스 패키지 모듈은 `module-name`의 `.`으로 식별됩니다. 예를 들어 공유 네임스페이스 `foo`의 모듈 `bar`를
패키징하려면 프로젝트 구조는 다음과 같습니다:

```text
pyproject.toml
src
└── foo
    └── bar
        └── __init__.py
```

그리고 `module-name` 구성은 다음과 같습니다:

```toml title="pyproject.toml"
[tool.uv.build-backend]
module-name = "foo.bar"
```

!!! important

    `foo`는 공유 네임스페이스 모듈이므로 `__init__.py` 파일이 포함되지 않습니다.

다음 프로젝트 구조처럼 루트 모듈이 둘 이상인 복잡한 네임스페이스 패키지를 가질 수도 있습니다:

```text
pyproject.toml
src
├── foo
│   └── __init__.py
└── bar
    └── __init__.py
```

이 구조는 권장하지 않지만(즉, 대신 여러 패키지가 있는 워크스페이스를 사용해야 함), `module-name`을 이름 목록으로
설정하면 지원됩니다:

```toml title="pyproject.toml"
[tool.uv.build-backend]
module-name = ["foo", "bar"]
```

모듈이 많거나 네임스페이스가 복잡한 패키지의 경우, `namespace = true` 옵션을 사용하여 각 모듈 이름을 명시적으로
선언하지 않을 수 있습니다. 예:

```toml title="pyproject.toml"
[tool.uv.build-backend]
namespace = true
```

!!! warning

    `namespace = true`를 사용하면 안전 검사가 비활성화됩니다. 레거시 프로젝트가 아니라면 명시적인 모듈 이름 목록을
    사용하는 것을 강력히 권장합니다.

`namespace` 옵션을 `module-name`과 함께 사용하여 루트를 명시적으로 선언할 수도 있습니다. 예를 들어 다음 프로젝트
구조의 경우:

```text
pyproject.toml
src
└── foo
    ├── bar
    │   └── __init__.py
    └── baz
        └── __init__.py
```

권장되는 구성은 다음과 같습니다:

```toml title="pyproject.toml"
[tool.uv.build-backend]
module-name = "foo"
namespace = true
```

## 스텁 패키지

빌드 백엔드는 패키지나 모듈 이름의 `-stubs` 접미사로 식별되는 타입 스텁 패키지(예: `foo-stubs`)의 빌드도 지원합니다.
타입 스텁 패키지의 모듈 이름은 `-stubs`로 끝나야 하므로 uv는 `-`를 밑줄로 정규화하지 않습니다. 또한 uv는
`__init__.pyi` 파일을 검색합니다. 예를 들어 프로젝트 구조는 다음과 같습니다:

```text
pyproject.toml
src
└── foo-stubs
    └── __init__.pyi
```

타입 스텁 모듈은 [네임스페이스 패키지](#namespace-packages)에서도 지원됩니다.

## 파일 포함과 제외

빌드 백엔드는 소스 트리의 어떤 파일을 배포판에 패키징할지 결정하는 역할을 합니다.

소스 배포판에 포함할 파일을 결정하기 위해 uv는 먼저 포함할 파일과 디렉터리를 추가한 다음 제외할 파일과 디렉터리를
제거합니다. 즉, 제외가 항상 포함보다 우선합니다.

기본적으로 uv는 `__pycache__`, `*.pyc`, `*.pyo`를 제외합니다.

소스 배포판을 빌드할 때는 다음 파일과 디렉터리가 포함됩니다:

- TOML 1.0과 호환되는 구문으로 다시 작성된 `pyproject.toml`. 원본 파일도 `pyproject.toml.orig`로 포함됩니다.
- [`tool.uv.build-backend.module-root`](https://docs.astral.sh/uv/reference/settings/#build-backend_module-root) 아래의
  [모듈](#modules).
- `project.license-files`와 `project.readme`에서 참조하는 파일.
- [`tool.uv.build-backend.data`](https://docs.astral.sh/uv/reference/settings/#build-backend_data) 아래의 모든 디렉터리.
- [`tool.uv.build-backend.source-include`](https://docs.astral.sh/uv/reference/settings/#build-backend_source-include)의 패턴과
  일치하는 모든 파일.

여기에서 [`tool.uv.build-backend.source-exclude`](https://docs.astral.sh/uv/reference/settings/#build-backend_source-exclude)와
[기본 제외 항목](https://docs.astral.sh/uv/reference/settings/#build-backend_default-excludes)에 일치하는 항목이 제거됩니다.

wheel을 빌드할 때는 다음 파일과 디렉터리가 포함됩니다:

- [`tool.uv.build-backend.module-root`](https://docs.astral.sh/uv/reference/settings/#build-backend_module-root) 아래의
  [모듈](#modules)
- `project.license-files`에서 참조하는 파일. `.dist-info` 디렉터리에 복사됩니다.
- `project.readme`. 프로젝트 메타데이터에 복사됩니다.
- [`tool.uv.build-backend.data`](https://docs.astral.sh/uv/reference/settings/#build-backend_data) 아래의 모든 디렉터리. `.data`
  디렉터리에 복사됩니다.

여기에서
[`tool.uv.build-backend.source-exclude`](https://docs.astral.sh/uv/reference/settings/#build-backend_source-exclude),
[`tool.uv.build-backend.wheel-exclude`](https://docs.astral.sh/uv/reference/settings/#build-backend_wheel-exclude), 기본 제외 항목이
제거됩니다. 소스 트리에서 직접 빌드한 wheel에 소스 배포판에서 빌드한 wheel보다 더 많은 파일이 포함되는 것을 막기 위해
소스 배포판 제외 항목이 적용됩니다.

wheel 전용 포함 항목은 없습니다. 최상위 모듈은 하나만 있어야 하며, 모든 데이터 파일은 모듈 루트 아래나 적절한
[데이터 디렉터리](https://docs.astral.sh/uv/reference/settings/#build-backend_data)에 있어야 합니다. 대부분의 패키지는 작은 데이터를 모듈
루트에 소스 코드와 함께 저장합니다.

!!! tip

    pip이나 `python -m build`처럼 uv가 아닌 프런트엔드를 통해 uv 빌드 백엔드를 사용할 때는 `RUST_LOG=uv=debug`나
    `RUST_LOG=uv=verbose` 환경 변수로 디버그 로깅을 활성화할 수 있습니다. uv를 통해 사용할 때 uv 빌드 백엔드는 uv의 상세
    수준을 공유합니다.

### 포함과 제외 구문

포함 항목은 고정(anchor)됩니다. 즉, `pyproject.toml`은 `<root>/pyproject.toml`만 포함하고
`<root>/bar/pyproject.toml`은 포함하지 않습니다. 디렉터리 아래의 모든 파일을 재귀적으로 포함하려면 `src/**`처럼 `/**`
접미사를 사용하세요. 재귀적 포함도 고정됩니다. 예를 들어 `assets/**/sample.csv`는 `<root>/assets`나 그 하위에 있는
모든 `sample.csv` 파일을 포함합니다.

!!! note

    성능과 재현성을 위해 `**/sample.csv`처럼 고정점이 없는 패턴은 피하세요.

제외 항목은 고정되지 않습니다. 즉, `__pycache__`는 상위 디렉터리와 관계없이 이름이 `__pycache__`인 모든 디렉터리를
제외합니다. 제외 항목의 모든 하위 항목도 제외됩니다. 디렉터리를 고정하려면 `/` 접두사를 사용하세요. 예를 들어
`/dist`는 `<root>/dist`만 제외합니다.

패턴을 받는 모든 필드는 [PEP 639](https://peps.python.org/pep-0639/#add-license-FILES-key)의 축소된 이식 가능한
glob 구문을 사용하며, 여기에 백슬래시로 문자를 이스케이프할 수 있는 기능이 추가됩니다.
