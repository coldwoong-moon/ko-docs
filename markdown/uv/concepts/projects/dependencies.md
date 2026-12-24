<!-- 원문: https://docs.astral.sh/uv/concepts/projects/dependencies/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 의존성 관리하기

## 의존성 필드

프로젝트의 의존성은 여러 필드에 정의됩니다:

- [`project.dependencies`](#project-dependencies): 게시되는 의존성.
- [`project.optional-dependencies`](#optional-dependencies): 게시되는 선택적 의존성, 즉 "extra".
- [`dependency-groups`](#dependency-groups): 개발용 로컬 의존성.
- [`tool.uv.sources`](#dependency-sources): 개발 중에 사용하는 의존성의 대체 소스.

!!! note

    프로젝트를 게시하지 않더라도 `project.dependencies`와 `project.optional-dependencies` 필드를 사용할 수 있습니다.
    `dependency-groups`는 최근에 표준화된 기능이며 아직 모든 도구에서 지원되지는 않을 수 있습니다.

uv는 `uv add`와 `uv remove`로 프로젝트의 의존성을 수정하는 것을 지원하지만, `pyproject.toml`을 직접 편집하여 의존성
메타데이터를 업데이트할 수도 있습니다.

## 의존성 추가하기

의존성을 추가하려면 다음과 같이 합니다:

```console
$ uv add httpx
```

`project.dependencies` 필드에 항목이 추가됩니다:

```toml title="pyproject.toml" hl_lines="4"
[project]
name = "example"
version = "0.1.0"
dependencies = ["httpx>=0.27.2"]
```

[`--dev`](#development-dependencies), [`--group`](#dependency-groups),
[`--optional`](#optional-dependencies) 플래그를 사용하여 다른 필드에 의존성을 추가할 수 있습니다.

의존성에는 패키지의 호환되는 가장 최근 버전에 대한 제약 조건(예: `>=0.27.2`)이 포함됩니다. 경계의 종류는
[`--bounds`](https://docs.astral.sh/uv/reference/settings/#add-bounds)로 조정할 수 있으며, 제약 조건을 직접 제공할 수도 있습니다:

```console
$ uv add "httpx>=0.20"
```

패키지 레지스트리가 아닌 다른 소스에서 의존성을 추가하면 uv가 소스 필드에 항목을 추가합니다. 예를 들어 GitHub에서
`httpx`를 추가하면:

```console
$ uv add "httpx @ git+https://github.com/encode/httpx"
```

`pyproject.toml`에 [Git 소스 항목](#git)이 포함됩니다:

```toml title="pyproject.toml" hl_lines="8-9"
[project]
name = "example"
version = "0.1.0"
dependencies = [
    "httpx",
]

[tool.uv.sources]
httpx = { git = "https://github.com/encode/httpx" }
```

의존성을 사용할 수 없으면 uv가 오류를 표시합니다:

```console
$ uv add "httpx>9999"
  × No solution found when resolving dependencies:
  ╰─▶ Because only httpx<=1.0.0b0 is available and your project depends on httpx>9999,
      we can conclude that your project's requirements are unsatisfiable.
```

### 요구 사항 파일에서 의존성 가져오기

`requirements.txt` 파일에 선언된 의존성은 `-r` 옵션으로 프로젝트에 추가할 수 있습니다:

```
uv add -r requirements.txt
```

자세한 내용은
[pip 마이그레이션 가이드](../../guides/migration/pip-to-project.md#importing-requirements-files)를 참조하세요.

## 의존성 제거하기

의존성을 제거하려면 다음과 같이 합니다:

```console
$ uv remove httpx
```

`--dev`, `--group`, `--optional` 플래그를 사용하여 특정 테이블에서 의존성을 제거할 수 있습니다.

제거된 의존성에 대해 [소스](#dependency-sources)가 정의되어 있고 그 의존성에 대한 다른 참조가 없으면 소스도
제거됩니다.

## 의존성 변경하기

`httpx`에 다른 제약 조건을 사용하는 경우처럼 기존 의존성을 변경하려면 다음과 같이 합니다:

```console
$ uv add "httpx>0.1.0"
```

!!! note

    이 예제에서는 `pyproject.toml`에 있는 의존성의 제약 조건을 변경합니다. 의존성의 고정된 버전은 새 제약 조건을 만족하는
    데 필요한 경우에만 바뀝니다. 제약 조건 안에서 패키지 버전을 최신으로 강제로 업데이트하려면
    `--upgrade-package <name>`을 사용하세요. 예:

    ```console
    $ uv add "httpx>0.1.0" --upgrade-package httpx
    ```

    패키지 업그레이드에 대한 자세한 내용은 [lockfile](sync.md#upgrading-locked-package-versions) 문서를 참조하세요.

다른 의존성 소스를 요청하면 `tool.uv.sources` 테이블이 업데이트됩니다. 예를 들어 개발 중에 로컬 경로의 `httpx`를
사용하려면 다음과 같이 합니다:

```console
$ uv add "httpx @ ../httpx"
```

## 플랫폼별 의존성

특정 플랫폼이나 특정 Python 버전에서만 의존성이 설치되게 하려면
[환경 마커](https://peps.python.org/pep-0508/#environment-markers)를 사용하세요.

예를 들어 Linux에는 `jax`를 설치하고 Windows나 macOS에는 설치하지 않으려면 다음과 같이 합니다:

```console
$ uv add "jax; sys_platform == 'linux'"
```

그 결과 `pyproject.toml`의 의존성 정의에 환경 마커가 포함됩니다:

```toml title="pyproject.toml" hl_lines="6"
[project]
name = "project"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = ["jax; sys_platform == 'linux'"]
```

마찬가지로 Python 3.11 이상에서 `numpy`를 포함하려면 다음과 같이 합니다:

```console
$ uv add "numpy; python_version >= '3.11'"
```

사용 가능한 마커와 연산자의 전체 목록은 Python의
[환경 마커](https://peps.python.org/pep-0508/#environment-markers) 문서를 참조하세요.

!!! tip

    의존성 소스도 [플랫폼별로 바꿀](#platform-specific-sources) 수 있습니다.

## 프로젝트 의존성

`project.dependencies` 테이블은 PyPI에 업로드하거나 wheel을 빌드할 때 사용되는 의존성을 나타냅니다. 개별 의존성은
[의존성 지정자](https://packaging.python.org/en/latest/specifications/dependency-specifiers/) 구문으로
지정하며, 테이블은 [PEP 621](https://packaging.python.org/en/latest/specifications/pyproject-toml/) 표준을
따릅니다.

`project.dependencies`는 프로젝트에 필요한 패키지의 목록과 설치할 때 사용할 버전 제약 조건을 정의합니다. 각 항목에는
의존성 이름이 포함되며, 버전 제약 조건, extra, 플랫폼별 패키지를 위한 환경 마커가 포함될 수 있습니다. 예:

```toml title="pyproject.toml"
[project]
name = "albatross"
version = "0.1.0"
dependencies = [
  # Any version in this range
  "tqdm >=4.66.2,<5",
  # Exactly this version of torch
  "torch ==2.2.2",
  # Install transformers with the torch extra
  "transformers[torch] >=4.39.3,<5",
  # Only install this package on older python versions
  # See "Environment Markers" for more information
  "importlib_metadata >=7.1.0,<8; python_version < '3.10'",
  "mollymawk ==0.1.0"
]
```

## 의존성 소스

`tool.uv.sources` 테이블은 개발 중에 사용하는 대체 의존성 소스로 표준 의존성 테이블을 확장합니다.

의존성 소스는 편집 가능 설치나 상대 경로처럼 `project.dependencies` 표준이 지원하지 않는 일반적인 패턴에 대한 지원을
추가합니다. 예를 들어 프로젝트 루트를 기준으로 한 상대 디렉터리에서 `foo`를 설치하려면 다음과 같이 합니다:

```toml title="pyproject.toml" hl_lines="7"
[project]
name = "example"
version = "0.1.0"
dependencies = ["foo"]

[tool.uv.sources]
foo = { path = "./packages/foo" }
```

uv는 다음과 같은 의존성 소스를 지원합니다:

- [인덱스](#index): 특정 패키지 인덱스에서 해결되는 패키지.
- [Git](#git): Git 저장소.
- [URL](#url): 원격 wheel 또는 소스 배포판.
- [경로](#path): 로컬 wheel, 소스 배포판, 프로젝트 디렉터리.
- [워크스페이스](#workspace-member): 현재 워크스페이스의 멤버.

!!! important

    소스는 uv만 따릅니다. 다른 도구를 사용하면 표준 프로젝트 테이블의 정의만 사용됩니다. 개발에 다른 도구를 사용한다면
    소스 테이블에 제공된 메타데이터를 그 도구의 형식으로 다시 지정해야 합니다.

### 인덱스

특정 인덱스에서 Python 패키지를 추가하려면 `--index` 옵션을 사용하세요:

```console
$ uv add torch --index pytorch=https://download.pytorch.org/whl/cpu
```

uv는 `[[tool.uv.index]]`에 인덱스를 저장하고 `[tool.uv.sources]` 항목을 추가합니다:

```toml title="pyproject.toml"
[project]
dependencies = ["torch"]

[tool.uv.sources]
torch = { index = "pytorch" }

[[tool.uv.index]]
name = "pytorch"
url = "https://download.pytorch.org/whl/cpu"
```

인덱스가 이미 구성되어 있다면 이름으로 선택할 수 있습니다(이 기능은 미리 보기 상태임):

```console
$ uv add --preview-features index-by-name torch --index pytorch
```

!!! tip

    위 예제는 PyTorch 인덱스의 특성상 x86-64 Linux에서만 작동합니다. PyTorch 설정에 대한 자세한 내용은
    [PyTorch 가이드](../../guides/integration/pytorch.md)를 참조하세요.

`index` 소스를 사용하면 패키지가 지정한 인덱스에 _고정됩니다_. 즉, 다른 인덱스에서 다운로드되지 않습니다.

인덱스를 정의할 때 `explicit` 플래그를 포함하여, `tool.uv.sources`에서 인덱스를 명시적으로 지정한 패키지에 _만_ 그
인덱스를 사용하도록 나타낼 수 있습니다. `explicit`을 설정하지 않으면 다른 곳에서 찾지 못한 다른 패키지도 이
인덱스에서 해결될 수 있습니다.

```toml title="pyproject.toml" hl_lines="4"
[[tool.uv.index]]
name = "pytorch"
url = "https://download.pytorch.org/whl/cpu"
explicit = true
```

### Git

Git 의존성 소스를 추가하려면 Git과 호환되는 URL 앞에 `git+`를 붙이세요.

예:

```console
$ # Install over HTTP(S).
$ uv add git+https://github.com/encode/httpx

$ # Install over SSH.
$ uv add git+ssh://git@github.com/encode/httpx
```

```toml title="pyproject.toml" hl_lines="5"
[project]
dependencies = ["httpx"]

[tool.uv.sources]
httpx = { git = "https://github.com/encode/httpx" }
```

특정 Git 참조를 요청할 수 있습니다. 예를 들어 태그는 다음과 같습니다:

```console
$ uv add git+https://github.com/encode/httpx --tag 0.27.0
```

```toml title="pyproject.toml" hl_lines="7"
[project]
dependencies = ["httpx"]

[tool.uv.sources]
httpx = { git = "https://github.com/encode/httpx", tag = "0.27.0" }
```

또는 브랜치:

```console
$ uv add git+https://github.com/encode/httpx --branch main
```

```toml title="pyproject.toml" hl_lines="7"
[project]
dependencies = ["httpx"]

[tool.uv.sources]
httpx = { git = "https://github.com/encode/httpx", branch = "main" }
```

또는 리비전(커밋):

```console
$ uv add git+https://github.com/encode/httpx --rev 326b9431c761e1ef1e00b9f760d1f654c8db48c6
```

```toml title="pyproject.toml" hl_lines="7"
[project]
dependencies = ["httpx"]

[tool.uv.sources]
httpx = { git = "https://github.com/encode/httpx", rev = "326b9431c761e1ef1e00b9f760d1f654c8db48c6" }
```

패키지가 저장소 루트에 있지 않다면 `subdirectory`를 지정할 수 있습니다:

```console
$ uv add git+https://github.com/langchain-ai/langchain#subdirectory=libs/langchain
```

```toml title="pyproject.toml"
[project]
dependencies = ["langchain"]

[tool.uv.sources]
langchain = { git = "https://github.com/langchain-ai/langchain", subdirectory = "libs/langchain" }
```

[Git LFS](https://git-lfs.com) 지원도 소스별로 구성할 수 있습니다. 기본적으로 Git LFS 객체는 가져오지 않습니다.

```console
$ uv add --lfs git+https://github.com/astral-sh/lfs-cowsay
```

```toml title="pyproject.toml"
[project]
dependencies = ["lfs-cowsay"]

[tool.uv.sources]
lfs-cowsay = { git = "https://github.com/astral-sh/lfs-cowsay", lfs = true }
```

- `lfs = true`이면 uv는 이 Git 소스의 LFS 객체를 항상 가져옵니다.
- `lfs = false`이면 uv는 이 Git 소스의 LFS 객체를 절대 가져오지 않습니다.
- 생략하면 명시적인 `lfs` 구성이 없는 모든 Git 소스에 `UV_GIT_LFS` 환경 변수가 사용됩니다.

!!! important

    Git LFS를 사용하는 소스를 설치하기 전에 시스템에 Git LFS가 설치되고 구성되어 있는지 확인하세요. 그렇지 않으면 빌드가
    실패할 수 있습니다.

### URL

URL 소스를 추가하려면 wheel(`.whl`로 끝남)이나 소스 배포판(보통 `.tar.gz`나 `.zip`으로 끝나며, 지원되는 모든 형식은
[여기](../resolution.md#source-distribution) 참조)의 `https://` URL을 제공하세요.

예:

```console
$ uv add "https://files.pythonhosted.org/packages/5c/2d/3da5bdf4408b8b2800061c339f240c1802f2e82d55e50bd39c5a881f47f0/httpx-0.27.0.tar.gz"
```

그 결과 `pyproject.toml`은 다음과 같이 됩니다:

```toml title="pyproject.toml" hl_lines="5"
[project]
dependencies = ["httpx"]

[tool.uv.sources]
httpx = { url = "https://files.pythonhosted.org/packages/5c/2d/3da5bdf4408b8b2800061c339f240c1802f2e82d55e50bd39c5a881f47f0/httpx-0.27.0.tar.gz" }
```

`{ url = <url> }` 구문을 사용하여 `pyproject.toml`에서 URL 의존성을 직접 추가하거나 편집할 수도 있습니다. 소스
배포판이 아카이브 루트에 있지 않다면 `subdirectory`를 지정할 수 있습니다.

### 경로

경로 소스를 추가하려면 wheel(`.whl`로 끝남), 소스 배포판(보통 `.tar.gz`나 `.zip`으로 끝나며, 지원되는 모든 형식은
[여기](../resolution.md#source-distribution) 참조), 또는 `pyproject.toml`이 있는 디렉터리의 경로를
제공하세요.

예:

```console
$ uv add /example/foo-0.1.0-py3-none-any.whl
```

그 결과 `pyproject.toml`은 다음과 같이 됩니다:

```toml title="pyproject.toml"
[project]
dependencies = ["foo"]

[tool.uv.sources]
foo = { path = "/example/foo-0.1.0-py3-none-any.whl" }
```

경로는 상대 경로일 수도 있습니다:

```console
$ uv add ./foo-0.1.0-py3-none-any.whl
```

또는 프로젝트 디렉터리의 경로일 수도 있습니다:

```console
$ uv add ~/projects/bar/
```

!!! important

    디렉터리를 경로 의존성으로 사용하면 uv는 기본적으로 대상을 패키지로 빌드하고 설치하려고 시도합니다. 자세한 내용은
    [가상 의존성](#virtual-dependencies) 문서를 참조하세요.

경로 의존성에는 기본적으로 [편집 가능 설치](#editable-dependencies)가 사용되지 않습니다. 프로젝트 디렉터리에는 편집
가능 설치를 요청할 수 있습니다:

```console
$ uv add --editable ../projects/bar/
```

그 결과 `pyproject.toml`은 다음과 같이 됩니다:

```toml title="pyproject.toml"
[project]
dependencies = ["bar"]

[tool.uv.sources]
bar = { path = "../projects/bar", editable = true }
```

!!! tip

    같은 저장소에 여러 패키지가 있다면 [_워크스페이스_](workspaces.md)가 더 적합할 수 있습니다.

### 워크스페이스 멤버

워크스페이스 멤버에 대한 의존성을 선언하려면 `{ workspace = true }`로 멤버 이름을 추가하세요. 모든 워크스페이스 멤버를
명시적으로 적어야 합니다. 워크스페이스 멤버는 항상 [편집 가능](#editable-dependencies)합니다. 워크스페이스에 대한
자세한 내용은 [워크스페이스](workspaces.md) 문서를 참조하세요.

다른 워크스페이스에서 의존성을 가져오려면 `workspace`를 경로 문자열로 지정할 수도 있습니다:

```toml title="pyproject.toml"
[tool.uv.sources]
foo = { workspace = "../other-workspace" }
```

```toml title="pyproject.toml"
[project]
dependencies = ["foo==0.1.0"]

[tool.uv.sources]
foo = { workspace = true }

[tool.uv.workspace]
members = [
  "packages/foo"
]
```

### 플랫폼별 소스

소스에
[의존성 지정자](https://packaging.python.org/en/latest/specifications/dependency-specifiers/)와 호환되는 환경
마커를 제공하여 소스를 특정 플랫폼이나 Python 버전으로 제한할 수 있습니다.

예를 들어 macOS에서만 GitHub에서 `httpx`를 가져오려면 다음을 사용하세요:

```toml title="pyproject.toml" hl_lines="8"
[project]
dependencies = ["httpx"]

[tool.uv.sources]
httpx = { git = "https://github.com/encode/httpx", tag = "0.27.2", marker = "sys_platform == 'darwin'" }
```

소스에 마커를 지정하면 uv는 여전히 모든 플랫폼에 `httpx`를 포함하지만, macOS에서는 GitHub에서 소스를 다운로드하고
다른 모든 플랫폼에서는 PyPI로 대체합니다.

### 여러 소스

[PEP 508](https://peps.python.org/pep-0508/#environment-markers)과 호환되는 환경 마커로 구분되는 소스 목록을
제공하여 단일 의존성에 여러 소스를 지정할 수 있습니다.

예를 들어 macOS와 Linux에서 서로 다른 `httpx` 태그를 가져오려면 다음과 같이 합니다:

```toml title="pyproject.toml" hl_lines="6-7"
[project]
dependencies = ["httpx"]

[tool.uv.sources]
httpx = [
  { git = "https://github.com/encode/httpx", tag = "0.27.2", marker = "sys_platform == 'darwin'" },
  { git = "https://github.com/encode/httpx", tag = "0.24.1", marker = "sys_platform == 'linux'" },
]
```

이 전략은 환경 마커에 따라 다른 인덱스를 사용하는 것으로 확장됩니다. 예를 들어 플랫폼에 따라 다른 PyTorch 인덱스에서
`torch`를 설치하려면 다음과 같이 합니다:

```toml title="pyproject.toml" hl_lines="6-7"
[project]
dependencies = ["torch"]

[tool.uv.sources]
torch = [
  { index = "torch-cpu", marker = "platform_system == 'Darwin'"},
  { index = "torch-gpu", marker = "platform_system == 'Linux'"},
]

[[tool.uv.index]]
name = "torch-cpu"
url = "https://download.pytorch.org/whl/cpu"
explicit = true

[[tool.uv.index]]
name = "torch-gpu"
url = "https://download.pytorch.org/whl/cu130"
explicit = true
```

### 소스 비활성화하기

(예를 들어 패키지의 게시된 메타데이터로 해결하는 것을 시뮬레이션하기 위해) `tool.uv.sources` 테이블을 무시하도록
uv에 지시하려면 `--no-sources` 플래그를 사용하세요:

```console
$ uv lock --no-sources
```

`--no-sources`를 사용하면 uv가 주어진 의존성을 만족할 수 있는
[워크스페이스 멤버](#workspace-member)를 탐색하는 것도 방지됩니다.

## 선택적 의존성

라이브러리로 게시되는 프로젝트에서는 기본 의존성 트리를 줄이기 위해 일부 기능을 선택 사항으로 만드는 경우가 흔합니다.
예를 들어 Pandas에는
[`excel` extra](https://pandas.pydata.org/docs/getting_started/install.html#excel-files)와
[`plot` extra](https://pandas.pydata.org/docs/getting_started/install.html#visualization)가 있어서, 누군가
명시적으로 요구하지 않는 한 Excel 파서와 `matplotlib`이 설치되지 않습니다. extra는 `pandas[plot, excel]`처럼
`package[<extra>]` 구문으로 요청합니다.

선택적 의존성은 [의존성 지정자](#dependency-specifiers) 구문에 따라, extra 이름을 그 의존성에 매핑하는 TOML 테이블인
`[project.optional-dependencies]`에 지정합니다.

선택적 의존성은 일반 의존성과 마찬가지로 `tool.uv.sources`에 항목을 가질 수 있습니다.

```toml title="pyproject.toml"
[project]
name = "pandas"
version = "1.0.0"

[project.optional-dependencies]
plot = [
  "matplotlib>=3.6.3"
]
excel = [
  "odfpy>=1.4.1",
  "openpyxl>=3.1.0",
  "python-calamine>=0.1.7",
  "pyxlsb>=1.0.10",
  "xlrd>=2.0.1",
  "xlsxwriter>=3.0.5"
]
```

선택적 의존성을 추가하려면 `--optional <extra>` 옵션을 사용하세요:

```console
$ uv add httpx --optional network
```

!!! note

    서로 충돌하는 선택적 의존성이 있으면, 명시적으로
    [충돌한다고 선언](config.md#conflicting-dependencies)하지 않는 한 해결이 실패합니다.

소스가 특정 선택적 의존성에만 적용되도록 선언할 수도 있습니다. 예를 들어 선택적인 `cpu` 또는 `gpu` extra에 따라 다른
PyTorch 인덱스에서 `torch`를 가져오려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[project]
dependencies = []

[project.optional-dependencies]
cpu = [
  "torch",
]
gpu = [
  "torch",
]

[tool.uv]
conflicts = [
  [
    { extra = "cpu" },
    { extra = "gpu" },
  ],
]

[tool.uv.sources]
torch = [
  { index = "torch-cpu", extra = "cpu" },
  { index = "torch-gpu", extra = "gpu" },
]

[[tool.uv.index]]
name = "torch-cpu"
url = "https://download.pytorch.org/whl/cpu"

[[tool.uv.index]]
name = "torch-gpu"
url = "https://download.pytorch.org/whl/cu130"
```

## 개발 의존성

선택적 의존성과 달리 개발 의존성은 로컬 전용이며, PyPI나 다른 인덱스에 게시할 때 프로젝트 요구 사항에 포함되지
_않습니다_. 따라서 개발 의존성은 `[project]` 테이블에 포함되지 않습니다.

개발 의존성은 일반 의존성과 마찬가지로 `tool.uv.sources`에 항목을 가질 수 있습니다.

개발 의존성을 추가하려면 `--dev` 플래그를 사용하세요:

```console
$ uv add --dev pytest
```

uv는 개발 의존성을 선언하는 데 ([PEP 735](https://peps.python.org/pep-0735/)에 정의된) `[dependency-groups]`
테이블을 사용합니다. 위 명령은 `dev` 그룹을 만듭니다:

```toml title="pyproject.toml"
[dependency-groups]
dev = [
  "pytest >=8.1.1,<9"
]
```

`dev` 그룹은 특별히 취급됩니다. 그 의존성의 포함 여부를 전환하는 `--dev`, `--only-dev`, `--no-dev` 플래그가 있습니다.
대신 모든 기본 그룹을 비활성화하려면 `--no-default-groups`를 참조하세요. 또한 `dev` 그룹은
[기본적으로 동기화](#default-groups)됩니다.

### 의존성 그룹

`--group` 플래그를 사용하여 개발 의존성을 여러 그룹으로 나눌 수 있습니다.

예를 들어 `lint` 그룹에 개발 의존성을 추가하려면 다음과 같이 합니다:

```console
$ uv add --group lint ruff
```

그 결과 다음과 같은 `[dependency-groups]` 정의가 만들어집니다:

```toml title="pyproject.toml"
[dependency-groups]
dev = [
  "pytest"
]
lint = [
  "ruff"
]
```

그룹을 정의한 뒤에는 `--all-groups`, `--no-default-groups`, `--group`, `--only-group`, `--no-group` 옵션으로 그
의존성을 포함하거나 제외할 수 있습니다.

!!! tip

    `--dev`, `--only-dev`, `--no-dev` 플래그는 각각 `--group dev`, `--only-group dev`, `--no-group dev`와
    동등합니다.

uv는 모든 의존성 그룹이 서로 호환될 것을 요구하며, lockfile을 만들 때 모든 그룹을 함께 해결합니다.

한 그룹에 선언된 의존성이 다른 그룹의 의존성과 호환되지 않으면, uv는 프로젝트의 요구 사항을 해결하지 못하고 오류를
표시합니다.

!!! note

    서로 충돌하는 의존성 그룹이 있으면, 명시적으로
    [충돌한다고 선언](config.md#conflicting-dependencies)하지 않는 한 해결이 실패합니다.

### 그룹 중첩하기

의존성 그룹은 다른 의존성 그룹을 포함할 수 있습니다. 예:

```toml title="pyproject.toml"
[dependency-groups]
dev = [
  {include-group = "lint"},
  {include-group = "test"}
]
lint = [
  "ruff"
]
test = [
  "pytest"
]
```

포함된 그룹의 의존성은 그 그룹에 선언된 다른 의존성과 충돌할 수 없습니다.

### 기본 그룹

기본적으로 uv는 (`uv run`이나 `uv sync` 등에서) 환경에 `dev` 의존성 그룹을 포함합니다. 포함할 기본 그룹은
`tool.uv.default-groups` 설정으로 바꿀 수 있습니다.

```toml title="pyproject.toml"
[tool.uv]
default-groups = ["dev", "foo"]
```

기본적으로 모든 의존성 그룹을 활성화하려면 그룹 이름을 나열하는 대신 `"all"`을 사용하세요:

```toml title="pyproject.toml"
[tool.uv]
default-groups = "all"
```

!!! tip

    `uv run`이나 `uv sync`에서 이 동작을 비활성화하려면 `--no-default-groups`를 사용하세요. 특정 기본 그룹을 제외하려면
    `--no-group <name>`을 사용하세요.

### 그룹의 `requires-python`

기본적으로 의존성 그룹은 프로젝트의 `requires-python` 범위와 호환되어야 합니다.

의존성 그룹에 프로젝트와 다른 범위의 Python 버전이 필요하다면, `[tool.uv.dependency-groups]`에서 그룹의
`requires-python`을 지정할 수 있습니다. 예:

```toml title="pyproject.toml" hl_lines="9-10"
[project]
name = "example"
version = "0.0.0"
requires-python = ">=3.10"

[dependency-groups]
dev = ["pytest"]

[tool.uv.dependency-groups]
dev = {requires-python = ">=3.12"}
```

### 레거시 `dev-dependencies`

`[dependency-groups]`가 표준화되기 전에 uv는 `tool.uv.dev-dependencies` 필드를 사용하여 개발 의존성을
지정했습니다. 예:

```toml title="pyproject.toml"
[tool.uv]
dev-dependencies = [
  "pytest"
]
```

이 섹션에 선언된 의존성은 `dependency-groups.dev`의 내용과 결합됩니다. `dev-dependencies` 필드는 결국 사용 중단되고
제거될 예정입니다.

!!! note

    `tool.uv.dev-dependencies` 필드가 있으면 `uv add --dev`는 새 `dependency-groups.dev` 섹션을 추가하는 대신 기존
    섹션을 사용합니다.

## 빌드 의존성

프로젝트가 [Python 패키지](config.md#build-systems)로 구성되어 있다면, 프로젝트를 빌드하는 데는 필요하지만
실행하는 데는 필요하지 않은 의존성을 선언할 수 있습니다. 이러한 의존성은
[PEP 518](https://peps.python.org/pep-0518/)에 따라 `[build-system]` 테이블의 `build-system.requires`에
지정합니다.

예를 들어 프로젝트가 빌드 백엔드로 `setuptools`를 사용한다면 `setuptools`를 빌드 의존성으로 선언해야 합니다:

```toml title="pyproject.toml"
[project]
name = "pandas"
version = "0.1.0"

[build-system]
requires = ["setuptools>=42"]
build-backend = "setuptools.build_meta"
```

기본적으로 uv는 빌드 의존성을 해결할 때 `tool.uv.sources`를 따릅니다. 예를 들어 빌드에 로컬 버전의 `setuptools`를
사용하려면 `tool.uv.sources`에 소스를 추가하세요:

```toml title="pyproject.toml"
[project]
name = "pandas"
version = "0.1.0"

[build-system]
requires = ["setuptools>=42"]
build-backend = "setuptools.build_meta"

[tool.uv.sources]
setuptools = { path = "./packages/setuptools" }
```

패키지를 게시할 때는 `uv build --no-sources`를 실행하여, [`pypa/build`](https://github.com/pypa/build) 같은 다른
빌드 도구를 사용할 때처럼 `tool.uv.sources`가 비활성화된 상태에서도 패키지가 올바르게 빌드되는지 확인하는 것을
권장합니다.

## 편집 가능 의존성

Python 패키지가 있는 디렉터리를 일반적으로 설치하면 먼저 wheel을 빌드한 다음 그 wheel을 가상 환경에 설치하면서 모든
소스 파일을 복사합니다. 패키지 소스 파일을 편집하면 가상 환경에는 오래된 버전이 남아 있게 됩니다.

편집 가능 설치는 가상 환경 안에 프로젝트에 대한 링크(`.pth` 파일)를 추가하여 이 문제를 해결합니다. 이 링크는 소스
파일을 직접 포함하도록 인터프리터에 지시합니다.

편집 가능 설치에는 몇 가지 제한이 있지만(주로 빌드 백엔드가 이를 지원해야 하고, 네이티브 모듈은 임포트하기 전에 다시
컴파일되지 않음), 가상 환경이 항상 패키지의 최신 변경 사항을 사용하므로 개발에 유용합니다.

uv는 기본적으로 워크스페이스 패키지에 편집 가능 설치를 사용합니다.

편집 가능 의존성을 추가하려면 `--editable` 플래그를 사용하세요:

```console
$ uv add --editable ./path/foo
```

또는 워크스페이스에서 편집 가능 의존성을 사용하지 않으려면 다음과 같이 합니다:

```console
$ uv add --no-editable ./path/foo
```

## 가상 의존성

uv에서는 의존성이 "가상(virtual)"일 수 있습니다. 이 경우 의존성 자체는
[패키지](config.md#project-packaging)로 설치되지 않지만 그 의존성은 설치됩니다.

기본적으로 의존성은 절대 가상이 아닙니다.

[`path` 소스](#path)를 사용하는 의존성은
[`tool.uv.package = false`](https://docs.astral.sh/uv/reference/settings/#package)를 명시적으로 설정하면 가상이 될 수 있습니다. 이
설정이 없으면 uv는 경로 의존성을 일반 패키지로 취급하며, 프로젝트가
[빌드 시스템](config.md#build-systems)을 선언하지 않더라도 빌드하려고 시도합니다.

의존성을 가상으로 취급하려면 소스에 `package = false`를 설정하세요:

```toml title="pyproject.toml"
[project]
dependencies = ["bar"]

[tool.uv.sources]
bar = { path = "../projects/bar", package = false }
```

의존성이 `tool.uv.package = false`를 설정했다면, 소스에 `package = true`를 선언하여 재정의할 수 있습니다:

```toml title="pyproject.toml"
[project]
dependencies = ["bar"]

[tool.uv.sources]
bar = { path = "../projects/bar", package = true }
```

마찬가지로 [`workspace` 소스](#workspace-member)를 사용하는 의존성은
[`tool.uv.package = false`](https://docs.astral.sh/uv/reference/settings/#package)를 명시적으로 설정하면 가상이 될 수 있습니다. 이
설정이 없으면 [빌드 시스템](config.md#build-systems)이 선언되지 않았더라도 워크스페이스 멤버가 빌드됩니다.

의존성이 _아닌_ 워크스페이스 멤버는 기본적으로 가상일 수 있습니다. 예를 들어 상위 `pyproject.toml`이 다음과 같고:

```toml title="pyproject.toml"
[project]
name = "parent"
version = "1.0.0"
dependencies = []

[tool.uv.workspace]
members = ["child"]
```

하위 `pyproject.toml`에 빌드 시스템이 없다면:

```toml title="pyproject.toml"
[project]
name = "child"
version = "1.0.0"
dependencies = ["anyio"]
```

`child` 워크스페이스 멤버는 설치되지 않지만 전이 의존성인 `anyio`는 설치됩니다.

반면 상위 프로젝트가 `child`에 대한 의존성을 선언했다면:

```toml title="pyproject.toml"
[project]
name = "parent"
version = "1.0.0"
dependencies = ["child"]

[tool.uv.sources]
child = { workspace = true }

[tool.uv.workspace]
members = ["child"]
```

`child`가 빌드되고 설치됩니다.

## 의존성 지정자

uv는 원래 [PEP 508](https://peps.python.org/pep-0508/)에서 정의된 표준
[의존성 지정자](https://packaging.python.org/en/latest/specifications/dependency-specifiers/)를 사용합니다. 의존성
지정자는 다음 순서로 구성됩니다:

- 의존성 이름
- 원하는 extra(선택 사항)
- 버전 지정자
- 환경 마커(선택 사항)

버전 지정자는 쉼표로 구분되며 함께 적용됩니다. 예를 들어 `foo >=1.2.3,<2,!=1.4.0`은 "1.2.3 이상이면서 2 미만이고
1.4.0이 아닌 `foo`의 버전"으로 해석됩니다.

필요하면 지정자 뒤에 0이 채워지므로 `foo ==2`는 foo 2.0.0과도 일치합니다.

등호를 사용할 때 마지막 자리에 별표를 쓸 수 있습니다. 예를 들어 `foo ==2.1.*`는 2.1 시리즈의 모든 릴리스를 받아들입니다.
마찬가지로 `~=`는 마지막 자리가 같거나 더 높은 경우와 일치합니다. 예를 들어 `foo ~=1.2`는 `foo >=1.2,<2`와 같고,
`foo ~=1.2.3`은 `foo >=1.2.3,<1.3`과 같습니다.

extra는 `pandas[excel,plot] ==2.2`처럼 이름과 버전 사이의 대괄호 안에 쉼표로 구분하여 적습니다. extra 이름 사이의
공백은 무시됩니다.

일부 의존성은 특정 Python 버전이나 운영 체제 같은 특정 환경에서만 필요합니다. 예를 들어 `importlib.metadata` 모듈의
백포트인 `importlib-metadata`를 설치하려면 `importlib-metadata >=7.1.0,<8; python_version < '3.10'`을
사용하세요. Windows에는 `colorama`를 설치하되 다른 플랫폼에서는 생략하려면
`colorama >=0.4.6,<5; platform_system == "Windows"`를 사용하세요.

마커는
`aiohttp >=3.7.4,<4; (sys_platform != 'win32' or implementation_name != 'pypy') and python_version >= '3.10'`처럼
`and`, `or`, 괄호로 결합합니다. 마커 안의 버전은 따옴표로 묶어야 하지만, 마커 _밖의_ 버전은 따옴표로 묶어서는 _안
됩니다_.
