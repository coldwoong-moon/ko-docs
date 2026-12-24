<!-- 원문: https://docs.astral.sh/uv/guides/projects/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# 프로젝트에서 작업하기

uv는 `pyproject.toml` 파일에 의존성을 정의하는 Python 프로젝트의 관리를 지원합니다.

## 새 프로젝트 만들기

`uv init` 명령으로 새 Python 프로젝트를 만들 수 있습니다:

```console
$ uv init hello-world
$ cd hello-world
```

또는 작업 디렉터리에서 프로젝트를 초기화할 수 있습니다:

```console
$ mkdir hello-world
$ cd hello-world
$ uv init
```

uv는 다음 파일과 디렉터리를 만듭니다:

```text
├── .git/
├── .gitignore
├── .python-version
├── pyproject.toml
├── README.md
└── src
    └── hello_world
        └── __init__.py
```

`pyproject.toml`은 `__init__.py`에 있는 간단한 "Hello world" 프로그램을 가리키는 `hello-world` 진입점을
정의합니다. `uv run`으로 실행해 보세요:

```console
$ uv run hello-world
Hello from hello-world!
```

## 프로젝트 구조

프로젝트는 함께 작동하며 uv가 프로젝트를 관리할 수 있게 하는 몇 가지 중요한 부분으로 구성됩니다. `uv init`이
만드는 파일 외에도, 프로젝트 명령(`uv run`, `uv sync`, `uv lock`)을 처음 실행하면 uv가 프로젝트 루트에 가상
환경과 `uv.lock` 파일을 만듭니다.

전체 목록은 다음과 같습니다:

```text
.
├── .git/
├── .venv/
│   ├── bin
│   ├── lib
│   └── pyvenv.cfg
├── .gitignore
├── .python-version
├── README.md
├── src
│   └── hello_world
│       └── __init__.py
├── pyproject.toml
└── uv.lock
```

### `pyproject.toml`

`pyproject.toml`에는 프로젝트의 메타데이터가 들어 있습니다:

```toml title="pyproject.toml"
[project]
name = "hello-world"
version = "0.1.0"
description = "Add your description here"
readme = "README.md"
authors = [
  { name = "ferris", email = "ferris@example.org" }
]
requires-python = ">=3.14"
dependencies = []

[project.scripts]
hello-world = "hello_world:main"

[build-system]
requires = ["uv_build>=0.14.0,<0.15"]
build-backend = "uv_build"
```

이 파일에서 의존성과 함께 설명이나 라이선스 같은 프로젝트의 세부 정보를 지정합니다. 이 파일을 직접 편집하거나,
`uv add`와 `uv remove` 같은 명령을 사용하여 터미널에서 프로젝트를 관리할 수 있습니다.

!!! tip

    `pyproject.toml` 형식을 시작하는 방법은 공식
    [`pyproject.toml` 가이드](https://packaging.python.org/en/latest/guides/writing-pyproject-toml/)를
    참조하세요.

이 파일의 [`[tool.uv]`](https://docs.astral.sh/uv/reference/settings/) 섹션에서 uv의
[구성 옵션](../concepts/configuration-files.md)도 지정합니다.

### `.python-version`

`.python-version` 파일에는 프로젝트의 기본 Python 버전이 들어 있습니다. 이 파일은 프로젝트의 가상 환경을 만들
때 사용할 Python 버전을 uv에 알려 줍니다.

### `.venv`

`.venv` 폴더에는 프로젝트의 가상 환경, 즉 시스템의 나머지 부분과 격리된 Python 환경이 들어 있습니다. uv는 이곳에
프로젝트의 의존성을 설치합니다.

자세한 내용은 [프로젝트 환경](../concepts/projects/layout.md#the-project-environment) 문서를
참조하세요.

### `uv.lock`

`uv.lock`은 프로젝트 의존성에 대한 정확한 정보를 담은 크로스 플랫폼 lockfile입니다. 프로젝트의 넓은 요구
사항을 지정하는 `pyproject.toml`과 달리, lockfile에는 프로젝트 환경에 설치되는 정확히 해결된 버전이 들어
있습니다. 이 파일은 버전 관리에 포함해야 하며, 그러면 여러 컴퓨터에서 일관되고 재현 가능하게 설치할 수 있습니다.

`uv.lock`은 사람이 읽을 수 있는 TOML 파일이지만 uv가 관리하므로 직접 편집해서는 안 됩니다.

자세한 내용은 [lockfile](../concepts/projects/layout.md#the-lockfile) 문서를 참조하세요.

## 의존성 관리하기

`uv add` 명령으로 `pyproject.toml`에 의존성을 추가할 수 있습니다. 이때 lockfile과 프로젝트 환경도
업데이트됩니다:

```console
$ uv add requests
```

버전 제약 조건이나 대체 소스를 지정할 수도 있습니다:

```console
$ # Specify a version constraint
$ uv add 'requests==2.31.0'

$ # Add a git dependency
$ uv add git+https://github.com/psf/requests
```

`requirements.txt` 파일에서 마이그레이션한다면 `uv add`에 `-r` 플래그를 사용하여 파일의 모든 의존성을 추가할
수 있습니다:

```console
$ # Add all dependencies from `requirements.txt`.
$ uv add -r requirements.txt -c constraints.txt
```

패키지를 제거하려면 `uv remove`를 사용할 수 있습니다:

```console
$ uv remove requests
```

패키지를 업그레이드하려면 `--upgrade-package` 플래그와 함께 `uv lock`을 실행하세요:

```console
$ uv lock --upgrade-package requests
```

`--upgrade-package` 플래그는 lockfile의 나머지 부분을 그대로 유지하면서 지정한 패키지를 호환되는 최신 버전으로
업데이트하려고 시도합니다.

자세한 내용은 [의존성 관리](../concepts/projects/dependencies.md) 문서를 참조하세요.

## 버전 보기

`uv version` 명령으로 패키지의 버전을 읽을 수 있습니다.

패키지의 버전을 가져오려면 `uv version`을 실행하세요:

```console
$ uv version
hello-world 0.7.0
```

패키지 이름 없이 버전만 가져오려면 `--short` 옵션을 사용하세요:

```console
$ uv version --short
0.7.0
```

버전 정보를 JSON 형식으로 가져오려면 `--output-format json` 옵션을 사용하세요:

```console
$ uv version --output-format json
{
    "package_name": "hello-world",
    "version": "0.7.0",
    "commit_info": null
}
```

패키지 버전을 업데이트하는 방법은 [게시 가이드](package.md#updating-your-version)를 참조하세요.

## 명령 실행하기

`uv run`을 사용하면 프로젝트 환경에서 임의의 스크립트나 명령을 실행할 수 있습니다.

`uv run`을 호출할 때마다 uv는 먼저 lockfile이 `pyproject.toml`과 일치하는 최신 상태인지, 환경이 lockfile과
일치하는 최신 상태인지 확인하여 수동으로 개입하지 않아도 프로젝트를 동기화된 상태로 유지합니다. `uv run`은 필요한
모든 의존성이 고정된 버전으로 갖춰진 환경에서 명령이 실행되도록 보장합니다.

!!! note

    `uv run`은 기본적으로 불필요한 패키지(lockfile에 없는 패키지)를 환경에서 제거하지 않습니다. 자세한 내용은
    [불필요한 패키지 처리](../concepts/projects/sync.md#handling-of-extraneous-packages)를 참조하세요.

예를 들어 `flask`를 사용하려면 다음과 같이 합니다:

```console
$ uv add flask
$ uv run -- flask run -p 3000
```

또는 스크립트를 실행하려면 다음과 같이 합니다:

```python title="example.py"
# Require a project dependency
import flask

print("hello world")
```

```console
$ uv run example.py
```

또는 `uv sync`로 환경을 수동으로 업데이트한 다음, 명령을 실행하기 전에 환경을 활성화할 수 있습니다:

=== "macOS 및 Linux"

    ```console
    $ uv sync
    $ source .venv/bin/activate
    $ flask run -p 3000
    $ python example.py
    ```

=== "Windows"

    ```pwsh-session
    PS> uv sync
    PS> .venv\Scripts\activate
    PS> flask run -p 3000
    PS> python example.py
    ```

!!! note

    `uv run` 없이 프로젝트에서 스크립트와 명령을 실행하려면 가상 환경이 활성화되어 있어야 합니다. 가상 환경을
    활성화하는 방법은 셸과 플랫폼에 따라 다릅니다.

자세한 내용은 프로젝트에서 [명령과 스크립트 실행](../concepts/projects/run.md) 문서를 참조하세요.

## 배포판 빌드하기

`uv build`로 프로젝트의 소스 배포판과 바이너리 배포판(wheel)을 빌드할 수 있습니다.

기본적으로 `uv build`는 현재 디렉터리의 프로젝트를 빌드하고, 빌드한 아티팩트를 `dist/` 하위 디렉터리에
놓습니다:

```console
$ uv build
$ ls dist/
hello_world-0.1.0-py3-none-any.whl
hello_world-0.1.0.tar.gz
```

자세한 내용은 [프로젝트 빌드](../concepts/projects/build.md) 문서를 참조하세요.

## 다음 단계

uv로 프로젝트에서 작업하는 방법을 더 알아보려면 [프로젝트 개념](../concepts/projects/index.md) 페이지와
[명령 레퍼런스](https://docs.astral.sh/uv/reference/cli/#uv)를 참조하세요.

또는 계속 읽어 [uv lockfile을 다른 형식으로 내보내는](../concepts/projects/export.md) 방법을 알아보세요.
