<!-- 원문: https://docs.astral.sh/uv/concepts/projects/config/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 프로젝트 구성하기

## Python 버전 요구 사항

프로젝트는 `pyproject.toml`의 `project.requires-python` 필드에 프로젝트가 지원하는 Python 버전을 선언할 수
있습니다.

`requires-python` 값을 설정하는 것을 권장합니다:

```toml title="pyproject.toml" hl_lines="4"
[project]
name = "example"
version = "0.1.0"
requires-python = ">=3.12"
```

Python 버전 요구 사항은 프로젝트에서 허용되는 Python 구문을 결정하며 의존성 버전의 선택에 영향을 줍니다(의존성도 같은
Python 버전 범위를 지원해야 합니다).

## 진입점

[진입점(entry point)](https://packaging.python.org/en/latest/specifications/entry-points/#entry-points)은 설치된
패키지가 인터페이스를 알리는 방법을 가리키는 공식 용어입니다. 여기에는 다음이 포함됩니다:

- [명령줄 인터페이스](#command-line-interfaces)
- [그래픽 사용자 인터페이스](#graphical-user-interfaces)
- [플러그인 진입점](#plugin-entry-points)

!!! important

    진입점 테이블을 사용하려면 [빌드 시스템](#build-systems)을 정의해야 합니다.

### 명령줄 인터페이스

프로젝트는 `pyproject.toml`의 `[project.scripts]` 테이블에 프로젝트의 명령줄 인터페이스(CLI)를 정의할 수 있습니다.

예를 들어 `example` 모듈의 `hello` 함수를 호출하는 `hello`라는 명령을 선언하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[project.scripts]
hello = "example:hello"
```

그러면 콘솔에서 명령을 실행할 수 있습니다:

```console
$ uv run hello
```

### 그래픽 사용자 인터페이스

프로젝트는 `pyproject.toml`의 `[project.gui-scripts]` 테이블에 프로젝트의 그래픽 사용자 인터페이스(GUI)를 정의할 수
있습니다.

!!! important

    이는 Windows에서만 [명령줄 인터페이스](#command-line-interfaces)와 다릅니다. Windows에서는 콘솔 없이 시작할 수 있도록
    GUI 실행 파일로 감싸집니다. 다른 플랫폼에서는 똑같이 동작합니다.

예를 들어 `example` 모듈의 `app` 함수를 호출하는 `hello`라는 명령을 선언하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[project.gui-scripts]
hello = "example:app"
```

### 플러그인 진입점

프로젝트는 `pyproject.toml`의
[`[project.entry-points]`](https://packaging.python.org/en/latest/guides/creating-and-discovering-plugins/#using-package-metadata)
테이블에 플러그인 탐색을 위한 진입점을 정의할 수 있습니다.

예를 들어 `example-plugin-a` 패키지를 `example`의 플러그인으로 등록하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[project.entry-points.'example.plugins']
a = "example_plugin_a"
```

그러면 `example`에서 다음과 같이 플러그인을 불러옵니다:

```python title="example/__init__.py"
from importlib.metadata import entry_points

for plugin in entry_points(group="example.plugins"):
    plugin.load()
```

!!! note

    `group` 키는 임의의 값일 수 있으며, 패키지 이름이나 "plugins"를 포함할 필요가 없습니다. 하지만 다른 패키지와의 충돌을
    피하기 위해 키에 패키지 이름을 네임스페이스로 붙이는 것을 권장합니다.

## 빌드 시스템

빌드 시스템은 프로젝트를 패키징하고 설치하는 방식을 결정합니다. 프로젝트는 `pyproject.toml`의 `[build-system]`
테이블에 빌드 시스템을 선언하고 구성할 수 있습니다.

uv는 빌드 시스템의 존재 여부로 프로젝트 가상 환경에 설치해야 하는 패키지가 프로젝트에 있는지 판단합니다. 빌드
시스템이 정의되어 있지 않으면 uv는 프로젝트 자체를 빌드하거나 설치하지 않고 의존성만 설치합니다. 빌드 시스템이
정의되어 있으면 uv는 프로젝트를 빌드하여 프로젝트 환경에 설치합니다.

기본적으로 `uv init`은 [uv 빌드 백엔드](../build-backend.md)를 사용하는 패키징된 프로젝트를 만듭니다.
`--build-backend` 옵션을 제공하여 다른 빌드 백엔드를 선택할 수 있고, `--no-package`를 제공하여 대신 플랫 구조의
패키징되지 않은 프로젝트를 만들 수 있습니다.

!!! note

    uv는 빌드 시스템 정의가 없으면 현재 프로젝트를 빌드하고 설치하지 않지만, 다른 패키지에서는 `[build-system]` 테이블이
    꼭 있어야 하는 것은 아닙니다. 레거시 이유로, 빌드 시스템이 정의되어 있지 않으면 `setuptools.build_meta:__legacy__`를
    사용하여 패키지를 빌드합니다. 의존하는 패키지가 빌드 시스템을 명시적으로 선언하지 않았더라도 여전히 설치할 수
    있습니다. 마찬가지로 [로컬 프로젝트에 대한 의존성을 추가](dependencies.md#path)하거나 `uv pip`으로 설치하면, uv는
    `[build-system]` 테이블의 존재 여부와 관계없이 빌드하고 설치하려고 시도합니다.

빌드 시스템은 다음 기능에 사용됩니다:

- 배포판에 파일을 포함하거나 제외
- 편집 가능 설치의 동작
- 동적 프로젝트 메타데이터
- 네이티브 코드의 컴파일
- 공유 라이브러리의 벤더링

이러한 기능을 구성하려면 선택한 빌드 시스템의 문서를 참조하세요.

## 프로젝트 패키징

[빌드 시스템](#build-systems)에서 설명한 대로 Python 프로젝트를 설치하려면 빌드해야 합니다. 이 과정을 일반적으로
"패키징"이라고 합니다.

다음을 원한다면 아마 패키지가 필요할 것입니다:

- 프로젝트에 명령 추가
- 프로젝트를 다른 사람에게 배포
- `src`와 `test` 레이아웃 사용
- 라이브러리 작성

다음과 같은 경우에는 아마 패키지가 필요하지 _않을_ 것입니다:

- 스크립트 작성
- 간단한 애플리케이션 빌드
- 플랫 레이아웃 사용

uv는 보통 [빌드 시스템](#build-systems)의 선언으로 프로젝트를 패키징해야 하는지 판단하지만,
[`tool.uv.package`](https://docs.astral.sh/uv/reference/settings/#package) 설정으로 이 동작을 재정의할 수도 있습니다.

`tool.uv.package = true`로 설정하면 프로젝트를 강제로 빌드하여 프로젝트 환경에 설치합니다. 빌드 시스템이 정의되어 있지
않으면 uv는 setuptools 레거시 백엔드를 사용합니다.

`tool.uv.package = false`로 설정하면 프로젝트 패키지를 빌드하지도, 프로젝트 환경에 설치하지도 _않도록_ 강제합니다. uv는
프로젝트와 상호 작용할 때 선언된 빌드 시스템을 무시합니다. 하지만 `uv build`를 호출하는 것처럼 프로젝트를 명시적으로
빌드하려는 시도는 여전히 따릅니다.

## 프로젝트 환경 경로

`UV_PROJECT_ENVIRONMENT` 환경 변수를 사용하여 프로젝트 가상 환경 경로(기본값 `.venv`)를 구성할 수 있습니다.

상대 경로를 제공하면 워크스페이스 루트를 기준으로 해석됩니다. 절대 경로를 제공하면 그대로 사용됩니다. 즉, 환경을 위한
하위 디렉터리가 만들어지지 않습니다. 제공된 경로에 환경이 없으면 uv가 환경을 만듭니다.

이 옵션을 사용하여 시스템 Python 환경에 쓸 수 있지만 권장하지 않습니다. `uv sync`는 기본적으로 환경에서 불필요한
패키지를 제거하므로 시스템을 손상된 상태로 만들 수 있습니다.

시스템 환경을 대상으로 하려면 `UV_PROJECT_ENVIRONMENT`를 Python 설치본의 접두사로 설정하세요. 예를 들어 Debian 기반
시스템에서는 보통 `/usr/local`입니다:

```console
$ python -c "import sysconfig; print(sysconfig.get_config_var('prefix'))"
/usr/local
```

이 환경을 대상으로 하려면 `UV_PROJECT_ENVIRONMENT=/usr/local`을 내보내세요.

!!! important

    절대 경로를 제공하고 여러 프로젝트에서 이 설정을 사용하면, 각 프로젝트의 호출이 환경을 덮어씁니다. 이 설정은 CI나
    Docker 이미지에서 단일 프로젝트에 사용할 때만 권장합니다.

!!! note

    기본적으로 uv는 프로젝트 작업 중에 `VIRTUAL_ENV` 환경 변수를 읽지 않습니다. `VIRTUAL_ENV`가 프로젝트의 환경과 다른
    경로로 설정되어 있으면 경고가 표시됩니다. `--active` 플래그를 사용하여 `VIRTUAL_ENV`를 따르도록 할 수 있습니다.
    `--no-active` 플래그를 사용하여 경고를 표시하지 않을 수 있습니다.

## 빌드 격리

기본적으로 uv는 [PEP 517](https://peps.python.org/pep-0517/)에 따라, 선언된 빌드 의존성과 함께 격리된 가상 환경에서
모든 패키지를 빌드합니다.

일부 패키지는 의도했든 의도하지 않았든 이러한 빌드 격리 방식과 호환되지 않습니다.

예를 들어 [`flash-attn`](https://pypi.org/project/flash-attn/)과
[`deepspeed`](https://pypi.org/project/deepspeed/) 같은 패키지는 프로젝트 환경에 설치된 것과 같은 버전의 PyTorch에
대해 빌드해야 합니다. 격리된 환경에서 빌드하면 의도치 않게 다른 버전의 PyTorch에 대해 빌드되어 런타임 오류가 발생할 수
있습니다.

다른 경우에는 패키지가 선언된 빌드 의존성 목록에서 필요한 의존성을 실수로 빠뜨릴 수 있습니다. 예를 들어
[`cchardet`](https://pypi.org/project/cchardet/)는 `cchardet`를 설치하기 전에 프로젝트 환경에 `cython`이 설치되어
있어야 하지만, 이를 빌드 의존성으로 선언하지 않습니다.

이러한 문제를 해결하기 위해 uv는 빌드 격리 동작을 수정하는 두 가지 방법을 지원합니다:

1. **빌드 의존성 목록 보강하기**: 격리된 환경에 패키지를 설치하되,
   [`extra-build-dependencies`](https://docs.astral.sh/uv/reference/settings/#extra-build-dependencies) 설정을 통해 패키지 자체가
   선언하지 않은 추가 빌드 의존성을 사용할 수 있습니다. `flash-attn` 같은 패키지의 경우 (`torch` 같은) 빌드 의존성이
   프로젝트 환경에 설치되었거나 설치될 패키지의 버전과 일치하도록 강제할 수도 있습니다.

1. **특정 패키지의 빌드 격리 비활성화하기**: 격리된 환경에서 빌드하지 않고 패키지를 설치할 수 있습니다.

가능하면 빌드 격리를 완전히 비활성화하는 것보다 빌드 의존성을 보강하는 것을 권장합니다. 후자의 방법은 패키지 자체를
설치하기 _전에_ 프로젝트 환경에 빌드 의존성이 설치되어 있어야 하므로, 설치 단계가 더 복잡해지고, 프로젝트 환경에
불필요한 패키지가 포함되고, 다른 상황에서 프로젝트 환경을 재현하기 어려워질 수 있기 때문입니다.

### 빌드 의존성 보강하기

특정 패키지의 빌드 의존성 목록을 보강하려면 `pyproject.toml`의
[`extra-build-dependencies`](https://docs.astral.sh/uv/reference/settings/#extra-build-dependencies) 목록에 추가하세요.

예를 들어 `cython`을 추가 빌드 의존성으로 하여 `cchardet`를 빌드하려면 `pyproject.toml`에 다음을 포함하세요:

```toml title="pyproject.toml"
[project]
name = "project"
version = "0.1.0"
description = "..."
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["cchardet"]

[tool.uv.extra-build-dependencies]
cchardet = ["cython"]
```

빌드 의존성이 프로젝트 환경에 설치되었거나 설치될 패키지의 버전과 일치하도록 하려면 `extra-build-dependencies`
테이블에 `match-runtime = true`를 설정하세요. 예를 들어 `torch`를 추가 빌드 의존성으로 하여 `deepspeed`를 빌드하려면
`pyproject.toml`에 다음을 포함하세요:

```toml title="pyproject.toml"
[project]
name = "project"
version = "0.1.0"
description = "..."
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["deepspeed", "torch"]

[tool.uv.extra-build-dependencies]
deepspeed = [{ requirement = "torch", match-runtime = true }]
```

이렇게 하면 프로젝트 환경에 설치된 것과 같은 버전의 `torch`로 `deepspeed`가 빌드됩니다.

!!! tip

    미리 빌드된 `deepspeed` wheel은
    [Astral GPU 인덱스](../../guides/integration/pytorch.md#installing-gpu-enabled-pytorch-extensions)에서도 사용할
    수 있습니다.

마찬가지로 `torch`를 추가 빌드 의존성으로 하여 `flash-attn`을 빌드하려면 `pyproject.toml`에 다음을 포함하세요:

```toml title="pyproject.toml"
[project]
name = "project"
version = "0.1.0"
description = "..."
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["flash-attn", "torch"]

[tool.uv.extra-build-dependencies]
flash-attn = [{ requirement = "torch", match-runtime = true }]

[tool.uv.extra-build-variables]
flash-attn = { FLASH_ATTENTION_SKIP_CUDA_BUILD = "TRUE" }
```

!!! note

    `FLASH_ATTENTION_SKIP_CUDA_BUILD` 환경 변수를 사용하면, CUDA 개발 툴킷이 필요한 소스 빌드를 시도하는 대신 미리 빌드된
    wheel에서 `flash-attn`을 해결할 수 있습니다.

    해결하는 동안 CUDA 툴킷을 사용할 수 있다면 `FLASH_ATTENTION_SKIP_CUDA_BUILD` 변수를 생략하는 것을 권장합니다. 대상
    PyTorch 버전, GPU 버전, 플랫폼에 호환되는 미리 빌드된 wheel이 없을 때 `FLASH_ATTENTION_SKIP_CUDA_BUILD`를 `TRUE`로
    설정하면 호환되지 않는 설치가 될 수 있기 때문입니다.

!!! tip

    미리 빌드된 `flash-attn` wheel은
    [Astral GPU 인덱스](../../guides/integration/pytorch.md#installing-gpu-enabled-pytorch-extensions)에서도 사용할
    수 있습니다.

마찬가지로 [`deep_gemm`](https://github.com/deepseek-ai/DeepGEMM)도 같은 패턴을 따릅니다:

```toml title="pyproject.toml"
[project]
name = "project"
version = "0.1.0"
description = "..."
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["deep_gemm", "torch"]

[tool.uv.sources]
deep_gemm = { git = "https://github.com/deepseek-ai/DeepGEMM" }

[tool.uv.extra-build-dependencies]
deep_gemm = [{ requirement = "torch", match-runtime = true }]
```

!!! tip

    미리 빌드된 `deep_gemm` wheel은
    [Astral GPU 인덱스](../../guides/integration/pytorch.md#installing-gpu-enabled-pytorch-extensions)에서도 사용할
    수 있습니다.

`extra-build-dependencies`와 `extra-build-variables`의 사용은 uv 캐시에서 추적되므로, 이러한 설정을 변경하면 영향을
받는 패키지가 다시 설치되고 다시 빌드됩니다. 예를 들어 `flash-attn`의 경우 프로젝트에서 사용하는 `torch`의 버전을
업그레이드하면 이어서 새 버전의 `torch`로 `flash-attn`이 다시 빌드됩니다.

#### 동적 메타데이터

`match-runtime = true`는 `flash-attn`처럼 정적 메타데이터를 선언하는 패키지에만 사용할 수 있습니다. 정적 메타데이터를
사용할 수 없으면 uv는 의존성 해결 단계에서 패키지를 빌드해야 하므로, 프로젝트 환경에 최종적으로 설치될 빌드 의존성의
버전을 결정할 수 없습니다.

다시 말해 `flash-attn`이 정적 메타데이터를 선언하지 않았다면, uv는 `torch` 버전을 해결하기 전에 `flash-attn`을
빌드해야 하므로 프로젝트 환경에 설치될 `torch`의 버전을 결정할 수 없습니다.

구체적인 예로 [`axolotl`](https://pypi.org/project/axolotl/)은 보강된 빌드 의존성이 필요하지만 정적 메타데이터를
선언하지 않는 인기 있는 패키지입니다. 프로젝트 환경에 설치된 `torch`의 버전에 따라 패키지의 의존성이 달라지기
때문입니다. 이 경우 사용자는 대신 프로젝트에서 사용하려는 `torch`의 정확한 버전을 지정한 다음, 그 버전으로 빌드
의존성을 보강해야 합니다.

예를 들어 `torch==2.6.0`에 대해 `axolotl`을 빌드하려면 `pyproject.toml`에 다음을 포함하세요:

```toml title="pyproject.toml"
[project]
name = "project"
version = "0.1.0"
description = "..."
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["axolotl[deepspeed, flash-attn]", "torch==2.6.0"]

[tool.uv.extra-build-dependencies]
axolotl = ["torch==2.6.0"]
deepspeed = ["torch==2.6.0"]
flash-attn = ["torch==2.6.0"]
```

마찬가지로 이전 버전의 `flash-attn`은 정적 메타데이터를 선언하지 않았으므로 `match-runtime = true`를 바로 지원하지
못했습니다. 하지만 `axolotl`과 달리 `flash-attn`은 빌드 환경의 동적 속성에 따라 의존성이 달라지지 않았습니다. 따라서
사용자는 대신 [`dependency-metadata`](https://docs.astral.sh/uv/reference/settings/#dependency-metadata) 설정을 통해 `flash-attn`
메타데이터를 미리 제공하여, 의존성 해결 단계에서 패키지를 빌드할 필요를 없앨 수 있었습니다. 예를 들어 `flash-attn`
메타데이터를 미리 제공하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[[tool.uv.dependency-metadata]]
name = "flash-attn"
version = "2.6.3"
requires-dist = ["torch", "einops"]
```

!!! tip

    `flash-attn` 같은 패키지의 메타데이터를 확인하려면 해당 Git 저장소로 이동하거나,
    [PyPI](https://pypi.org/project/flash-attn)에서 찾아 패키지의 소스 배포판을 다운로드하세요. 패키지 요구 사항은 보통
    `setup.py`나 `setup.cfg` 파일에서 찾을 수 있습니다.

    (패키지에 빌드된 배포판이 포함되어 있다면 압축을 풀어 `METADATA` 파일을 찾을 수 있습니다. 하지만 빌드된 배포판이
    있다면 uv가 이미 메타데이터를 사용할 수 있으므로 미리 제공할 필요가 없습니다.)

    `tool.uv.dependency-metadata`의 `version` 필드는 레지스트리 기반 의존성에서는 선택 사항이지만(생략하면 uv는 메타데이터가
    패키지의 모든 버전에 적용된다고 가정함), (Git 의존성 같은) 직접 URL 의존성에서는 _필수_ 입니다.

### 빌드 격리 비활성화하기

빌드 격리 없이 패키지를 설치하려면 패키지 자체를 빌드하기 _전에_ 패키지의 빌드 의존성이 프로젝트 환경에 설치되어 있어야
합니다.

예를 들어 과거에는 빌드 격리 없이 `cchardet`를 설치하려면, 먼저 프로젝트 환경에 `cython`과 `setuptools` 패키지를
설치한 다음 별도의 호출로 빌드 격리 없이 `cchardet`를 설치해야 했습니다:

```console
$ uv venv
$ uv pip install cython setuptools
$ uv pip install cchardet --no-build-isolation
```

uv는 `pyproject.toml`의 `no-build-isolation-package` 설정과 명령줄의 `--no-build-isolation-package` 플래그로 격리하여
빌드하지 않아야 하는 패키지를 지정할 수 있게 하여 이 과정을 단순화합니다. 또한 빌드 격리를 비활성화하도록 표시된
패키지가 있으면 uv는 두 단계로 설치를 수행합니다. 먼저 빌드 격리를 지원하는 패키지를 모두 설치한 다음 그렇지 않은
패키지를 설치합니다. 따라서 프로젝트의 빌드 의존성이 프로젝트 의존성으로 포함되어 있으면, uv는 빌드 격리를 비활성화해야
하는 패키지를 설치하기 전에 이를 자동으로 설치합니다.

예를 들어 빌드 격리 없이 `cchardet`를 설치하려면 `pyproject.toml`에 다음을 포함하세요:

```toml title="pyproject.toml"
[project]
name = "project"
version = "0.1.0"
description = "..."
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["cchardet", "cython", "setuptools"]

[tool.uv]
no-build-isolation-package = ["cchardet"]
```

`uv sync`를 실행하면 uv는 먼저 프로젝트 환경에 `cython`과 `setuptools`를 설치한 다음 (빌드 격리 없이) `cchardet`를
설치합니다:

```console
$ uv sync --extra build
 + cchardet==2.1.7
 + cython==3.1.3
 + setuptools==80.9.0
```

마찬가지로 빌드 격리 없이 `flash-attn`을 설치하려면 `pyproject.toml`에 다음을 포함하세요:

```toml title="pyproject.toml"
[project]
name = "project"
version = "0.1.0"
description = "..."
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["flash-attn", "torch"]

[tool.uv]
no-build-isolation-package = ["flash-attn"]
```

`uv sync`를 실행하면 uv는 먼저 프로젝트 환경에 `torch`를 설치한 다음 (빌드 격리 없이) `flash-attn`을 설치합니다.
`torch`는 프로젝트 의존성이면서 빌드 의존성이므로, 빌드 환경과 런타임 환경에서 `torch`의 버전이 일치하는 것이
보장됩니다.

위 방법의 단점은 빌드 의존성이 프로젝트 환경에 설치되어 있어야 한다는 것입니다. 이는 (빌드할 때와 런타임에 모두
`torch`가 필요한) `flash-attn`에는 적절하지만, (빌드할 때만 `cython`이 필요한) `cchardet`에는 적절하지 않습니다.

프로젝트 환경에 빌드 의존성을 포함하지 않으려면, uv가 지원하는 2단계 설치 과정을 사용하여 빌드 의존성과 이를 필요로 하는
패키지를 분리할 수 있습니다.

예를 들어 다음과 같이 `cchardet`의 빌드 의존성을 선택적인 `build` 그룹으로 격리할 수 있습니다:

```toml title="pyproject.toml"
[project]
name = "project"
version = "0.1.0"
description = "..."
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["cchardet"]

[project.optional-dependencies]
build = ["setuptools", "cython"]

[tool.uv]
no-build-isolation-package = ["cchardet"]
```

위와 같은 경우 사용자는 먼저 `build` 선택적 그룹과 함께 동기화한 다음, 빌드 의존성을 제거하기 위해 그 그룹 없이
동기화합니다:

```console
$ uv sync --extra build
 + cchardet==2.1.7
 + cython==3.1.3
 + setuptools==80.9.0
$ uv sync
 - cython==3.1.3
 - setuptools==80.9.0
```

`cchardet` 같은 일부 패키지는 `uv sync`의 _설치_ 단계에서만 빌드 의존성이 필요합니다. 다른 패키지는 _해결_ 단계에서
프로젝트의 의존성을 해결하는 데만도 빌드 의존성이 있어야 합니다.

이런 경우 `uv lock`이나 `uv sync` 명령을 실행하기 전에 더 저수준인 `uv pip` API로 빌드 의존성을 설치할 수 있습니다.
예를 들어 다음과 같은 경우:

```toml title="pyproject.toml"
[project]
name = "project"
version = "0.1.0"
description = "..."
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["flash-attn"]

[tool.uv]
no-build-isolation-package = ["flash-attn"]
```

다음 순서로 명령을 실행하여 `flash-attn`을 동기화할 수 있습니다:

```console
$ uv venv
$ uv pip install torch setuptools
$ uv sync
```

또는 대신 [`dependency-metadata`](https://docs.astral.sh/uv/reference/settings/#dependency-metadata) 설정을 통해 `flash-attn`
메타데이터를 미리 제공하여, 의존성 해결 단계에서 패키지를 빌드할 필요를 없앨 수 있습니다. 예를 들어 `flash-attn`
메타데이터를 미리 제공하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[[tool.uv.dependency-metadata]]
name = "flash-attn"
version = "2.6.3"
requires-dist = ["torch", "einops"]
```

## 편집 가능 모드

기본적으로 프로젝트는 편집 가능 모드로 설치되므로 소스 코드의 변경 사항이 환경에 바로 반영됩니다. `uv sync`와
`uv run`은 모두 프로젝트를 편집 불가능 모드로 설치하도록 uv에 지시하는 `--no-editable` 플래그를 받습니다.
`--no-editable`은 Docker 컨테이너를 빌드하는 경우처럼, 원본 소스 코드에 의존하지 않고 배포된 환경에 프로젝트를
포함해야 하는 배포 사용 사례를 위한 것입니다.

## 충돌하는 의존성

uv는 선택적 의존성("extra")과 의존성 그룹을 포함하여 프로젝트의 모든 의존성을 함께 해결합니다. 한 섹션에 선언된
의존성이 다른 섹션의 의존성과 호환되지 않으면, uv는 프로젝트의 요구 사항을 해결하지 못하고 오류를 표시합니다.

uv는 충돌하는 의존성 그룹을 명시적으로 선언하는 것을 지원합니다. 예를 들어 `optional-dependency` 그룹 `extra1`과
`extra2`가 호환되지 않는다고 선언하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[tool.uv]
conflicts = [
    [
      { extra = "extra1" },
      { extra = "extra2" },
    ],
]
```

또는 개발 의존성 그룹 `group1`과 `group2`가 호환되지 않는다고 선언하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[tool.uv]
conflicts = [
    [
      { group = "group1" },
      { group = "group2" },
    ],
]
```

자세한 내용은 [해결 문서](../resolution.md#conflicting-dependencies)를 참조하세요.

## 제한된 해결 환경

프로젝트가 더 제한된 플랫폼이나 Python 버전만 지원한다면, PEP 508 환경 마커 목록을 받는 `environments` 설정으로 해결할
플랫폼의 집합을 제한할 수 있습니다. 예를 들어 lockfile을 macOS와 Linux로 제한하고 Windows를 제외하려면 다음과 같이
합니다:

```toml title="pyproject.toml"
[tool.uv]
environments = [
    "sys_platform == 'darwin'",
    "sys_platform == 'linux'",
]
```

자세한 내용은 [해결 문서](../resolution.md#limited-resolution-environments)를 참조하세요.

## 필수 환경

프로젝트가 특정 플랫폼이나 Python 버전을 _반드시_ 지원해야 한다면, `required-environments` 설정으로 그 플랫폼을 필수로
표시할 수 있습니다. 예를 들어 프로젝트가 Intel macOS를 지원하도록 요구하려면 다음과 같이 합니다:

```toml title="pyproject.toml"
[tool.uv]
required-environments = [
    "sys_platform == 'darwin' and platform_machine == 'x86_64'",
]
```

`required-environments` 설정은 (PyTorch처럼) 소스 배포판을 게시하지 않는 패키지에만 관련이 있습니다. 그러한 패키지는
패키지가 게시한 미리 빌드된 바이너리 배포판(wheel) 집합이 지원하는 환경에 _만_ 설치할 수 있기 때문입니다.

자세한 내용은 [해결 문서](../resolution.md#required-environments)를 참조하세요.

Linux에서는 `required-environments`와 함께
[`minimum-libc-version`](../resolution.md#minimum-libc-version)을 사용하여 지원할 libc 구현과 최소 버전을
선택하세요.
