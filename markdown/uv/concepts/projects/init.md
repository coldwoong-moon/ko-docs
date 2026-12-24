<!-- 원문: https://docs.astral.sh/uv/concepts/projects/init/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 프로젝트 만들기

uv는 `uv init`으로 프로젝트를 만드는 기능을 지원합니다.

프로젝트를 만들 때 uv는 [**애플리케이션**](#applications)과 [**라이브러리**](#libraries)라는 두 가지 기본 템플릿을
지원합니다. 기본적으로 uv는 애플리케이션용 프로젝트를 만듭니다. 대신 라이브러리용 프로젝트를 만들려면 `--lib`
플래그를 사용하면 됩니다.

두 경우 모두 uv는 [빌드 시스템](config.md#build-systems)을 정의하고 소스 파일을 전용 `src/<project_name>/`
디렉터리에 두는 것을 선호합니다. 빌드 시스템을 정의하면 명령줄 진입점 추가 같은 다양한 Python 패키징 기능을 사용할 수
있고, Python 임포트 시스템에서 흔히 혼란을 일으키는 문제를 피할 수 있습니다.
[`--no-package`](#creating-a-project-without-a-build-system)나 [`--bare`](#creating-a-minimal-project)
옵션을 사용하여 빌드 시스템의 사용을 비활성화할 수 있습니다.

!!! note

    v0.12 이전에는 uv가 기본적으로 애플리케이션에 빌드 시스템을 정의하지 않았습니다.

## 대상 디렉터리

uv는 작업 디렉터리에 프로젝트를 만듭니다. 대상 디렉터리에 만들려면 `uv init foo`처럼 이름을 제공하세요. `--directory`
옵션으로 작업 디렉터리를 변경할 수 있으며, 그러면 대상 디렉터리 경로가 지정한 작업 디렉터리를 기준으로 해석됩니다.
대상 디렉터리에 이미 프로젝트가 있으면, 즉 `pyproject.toml`이 있으면 uv는 오류와 함께 종료됩니다.

## 애플리케이션

애플리케이션 프로젝트는 웹 서버, 스크립트, 명령줄 인터페이스에 적합합니다.

애플리케이션은 `uv init`의 기본 대상이지만 `--app` 플래그로 지정할 수도 있습니다:

```console
$ uv init example-app
```

소스 코드는 모듈 디렉터리와 `__init__.py` 파일이 있는 `src` 디렉터리에 있습니다:

```console
$ tree example-app
example-app/
├── .python-version
├── README.md
├── pyproject.toml
└── src
    └── example_app
        └── __init__.py
```

[빌드 시스템](config.md#build-systems)이 정의되어 있으므로 프로젝트가 환경에 설치됩니다:

```toml title="pyproject.toml" hl_lines="12-14"
[project]
name = "example-app"
version = "0.1.0"
description = "Add your description here"
readme = "README.md"
requires-python = ">=3.11"
dependencies = []

[project.scripts]
example-app = "example_app:main"

[build-system]
requires = ["uv_build>=0.14.0,<0.15"]
build-backend = "uv_build"
```

!!! tip

    `--build-backend` 옵션을 사용하여 다른 빌드 시스템을 요청할 수 있습니다.

[명령](config.md#entry-points) 정의가 포함되어 있습니다:

```toml title="pyproject.toml" hl_lines="9 10"
[project]
name = "example-app"
version = "0.1.0"
description = "Add your description here"
readme = "README.md"
requires-python = ">=3.11"
dependencies = []

[project.scripts]
example-app = "example_app:main"

[build-system]
requires = ["uv_build>=0.14.0,<0.15"]
build-backend = "uv_build"
```

`uv run`으로 명령을 실행할 수 있습니다:

```console
$ cd example-app
$ uv run example-app
Hello from example-app!
```

## 라이브러리

라이브러리는 다른 프로젝트가 사용할 함수와 객체를 제공합니다. 라이브러리는 PyPI에 업로드하는 등으로 빌드하고 배포하기
위한 것입니다.

`--lib` 플래그를 사용하여 라이브러리를 만들 수 있습니다:

```console
$ uv init --lib example-lib
```

!!! note

    라이브러리에는 항상 패키징된 프로젝트가 필요합니다.

라이브러리에서 타입을 읽을 수 있음을 사용자에게 알리는 `py.typed` 마커가 포함됩니다:

```console
$ tree example-lib
example-lib/
├── .python-version
├── README.md
├── pyproject.toml
└── src
    └── example_lib
        ├── py.typed
        └── __init__.py
```

!!! note

    `src` 레이아웃은 라이브러리를 개발할 때 특히 유용합니다. 프로젝트 루트에서의 `python` 호출과 라이브러리가 격리되고,
    배포되는 라이브러리 코드가 나머지 프로젝트 소스와 잘 분리됩니다.

[빌드 시스템](config.md#build-systems)이 정의되어 있으므로 프로젝트가 환경에 설치됩니다:

```toml title="pyproject.toml" hl_lines="12-14"
[project]
name = "example-lib"
version = "0.1.0"
description = "Add your description here"
readme = "README.md"
requires-python = ">=3.11"
dependencies = []

[build-system]
requires = ["uv_build>=0.14.0,<0.15"]
build-backend = "uv_build"
```

!!! tip

    `--build-backend`에 `hatchling`, `uv_build`, `flit-core`, `pdm-backend`, `setuptools`, `maturin`,
    `scikit-build-core`를 지정하여 다른 빌드 백엔드 템플릿을 선택할 수 있습니다.
    [확장 모듈이 있는 라이브러리](#projects-with-extension-modules)를 만들려면 다른 백엔드가 필요합니다.

생성된 모듈은 간단한 API 함수를 정의합니다:

```python title="__init__.py"
def hello() -> str:
    return "Hello from example-lib!"
```

그리고 `uv run`으로 이를 임포트하고 실행할 수 있습니다:

```console
$ cd example-lib
$ uv run python -c "import example_lib; print(example_lib.hello())"
Hello from example-lib!
```

## 확장 모듈이 있는 프로젝트

대부분의 Python 프로젝트는 "순수 Python"입니다. 즉, C, C++, FORTRAN, Rust 같은 다른 언어로 모듈을 정의하지
않습니다. 하지만 확장 모듈이 있는 프로젝트는 성능에 민감한 코드에 자주 사용됩니다.

확장 모듈이 있는 프로젝트를 만들려면 다른 빌드 시스템을 선택해야 합니다. uv는 확장 모듈 빌드를 지원하는 다음 빌드
시스템으로 프로젝트를 만드는 것을 지원합니다:

- Rust를 사용하는 프로젝트용 [`maturin`](https://www.maturin.rs)
- C, C++, FORTRAN, Cython을 사용하는 프로젝트용
  [`scikit-build-core`](https://github.com/scikit-build/scikit-build-core)

`--build-backend` 플래그로 빌드 시스템을 지정하세요:

```console
$ uv init --build-backend maturin example-ext
```

!!! note

    `--build-backend`를 사용하면 `--package`가 함께 적용됩니다.

프로젝트에는 일반적인 Python 프로젝트 파일 외에 `Cargo.toml`과 `lib.rs` 파일이 있습니다:

```console
$ tree example-ext
example-ext/
├── .python-version
├── Cargo.toml
├── README.md
├── pyproject.toml
└── src
    ├── lib.rs
    └── example_ext
        ├── __init__.py
        └── _core.pyi
```

!!! note

    `scikit-build-core`를 사용하면 대신 CMake 구성과 `main.cpp` 파일이 있습니다.

Rust 라이브러리는 간단한 함수를 정의합니다:

```rust title="src/lib.rs"
use pyo3::prelude::*;

#[pymodule]
mod _core {
    use pyo3::prelude::*;

    #[pyfunction]
    fn hello_from_bin() -> String {
        "Hello from example-ext!".to_string()
    }
}
```

그리고 Python 모듈이 이를 임포트합니다:

```python title="src/example_ext/__init__.py"
from example_ext._core import hello_from_bin


def main() -> None:
    print(hello_from_bin())
```

`uv run`으로 명령을 실행할 수 있습니다:

```console
$ cd example-ext
$ uv run example-ext
Hello from example-ext!
```

!!! important

    maturin이나 scikit-build-core로 프로젝트를 만들면 uv는 일반적인 소스 파일 유형을 포함하도록
    [`tool.uv.cache-keys`](https://docs.astral.sh/uv/reference/settings/#cache-keys)를 구성합니다. `cache-keys` 밖의 파일을
    변경하거나 `cache-keys`를 사용하지 않는 경우처럼 강제로 다시 빌드하려면 `--reinstall`을 사용하세요.

## 빌드 시스템 없이 프로젝트 만들기

빌드 시스템을 정의하면 일반적으로 더 나은 경험을 얻을 수 있지만, 이를 생략하고 최상위 디렉터리에 Python 모듈을 직접
정의하는 것이 더 쉬운 경우도 있습니다.

빌드 시스템의 사용을 비활성화하려면 `--no-package` 플래그를 사용하세요:

```console
$ uv init --no-package example-app
```

프로젝트에는 `pyproject.toml`, 샘플 파일(`main.py`), readme, Python 버전 고정 파일(`.python-version`)이
포함됩니다.

```console
$ tree example-app
example-app/
├── .python-version
├── README.md
├── main.py
└── pyproject.toml
```

`pyproject.toml`에는 기본 메타데이터가 포함되지만 빌드 시스템은 정의되지 않습니다. 이 프로젝트는
[패키지](config.md#project-packaging)가 아니며 환경에 설치되지 않습니다:

```toml title="pyproject.toml"
[project]
name = "example-app"
version = "0.1.0"
description = "Add your description here"
readme = "README.md"
requires-python = ">=3.11"
dependencies = []
```

샘플 파일은 표준적인 상용구와 함께 `main` 함수를 정의합니다:

```python title="main.py"
def main():
    print("Hello from example-app!")


if __name__ == "__main__":
    main()
```

`uv run`으로 Python 파일을 실행할 수 있습니다:

```console
$ cd example-app
$ uv run main.py
Hello from example-app!
```

## 최소한의 프로젝트 만들기

`pyproject.toml`만 만들고 싶다면 `--bare` 옵션을 사용하세요:

```console
$ uv init example-bare --bare
```

uv는 Python 버전 고정 파일, README, 소스 디렉터리나 파일을 만들지 않습니다. 또한 버전 관리 시스템(즉, `git`)도
초기화하지 않습니다.

```console
$ tree example-bare
example-bare
└── pyproject.toml
```

`pyproject.toml`에 `description`이나 `authors` 같은 추가 메타데이터도 넣지 않습니다.

```toml
[project]
name = "example-bare"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = []
```

`--bare` 옵션은 `--lib`나 `--build-backend` 같은 다른 옵션과 함께 사용할 수 있습니다. 이 경우 uv는 빌드 시스템을
구성하지만 그에 맞는 파일 구조는 만들지 않습니다.

`--bare`를 사용할 때도 추가 기능을 선택적으로 사용할 수 있습니다:

```console
$ uv init example-bare --bare --description "Hello world" --author-from git --vcs git --pin-python
```
