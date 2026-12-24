<!-- 원문: https://docs.astral.sh/uv/concepts/python-versions/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# Python 버전

Python 버전은 Python 인터프리터(즉, `python` 실행 파일), 표준 라이브러리, 그 밖의 지원 파일로 구성됩니다.

## 관리되는 Python 설치본과 시스템 Python 설치본

시스템에 이미 Python이 설치되어 있는 경우가 흔하므로 uv는 Python 버전을
[탐색하는](#discovery-of-python-versions) 기능을 지원합니다. 하지만 uv는 자체적으로
[Python 버전을 설치하는](#installing-a-python-version) 기능도 지원합니다. 이 두 유형의 Python 설치본을 구별하기
위해, uv는 자신이 설치하는 Python 버전을 _관리되는_ Python 설치본이라고 하고 다른 모든 Python 설치본을 _시스템_
Python 설치본이라고 합니다.

!!! note

    uv는 운영 체제가 설치한 Python 버전과 다른 도구가 설치하고 관리하는 Python 버전을 구별하지 않습니다. 예를 들어 Python
    설치본을 `pyenv`로 관리하더라도 uv에서는 여전히 _시스템_ Python 버전으로 간주됩니다.

## 버전 요청하기

대부분의 uv 명령에서 `--python` 플래그로 특정 Python 버전을 요청할 수 있습니다. 예를 들어 가상 환경을 만들 때는
다음과 같이 합니다:

```console
$ uv venv --python 3.11.6
```

uv는 Python 3.11.6을 사용할 수 있게 한 다음(필요하면 다운로드하고 설치함) 이를 사용하여 가상 환경을 만듭니다.

다음과 같은 Python 버전 요청 형식이 지원됩니다:

- `<version>`(예: `3`, `3.12`, `3.12.3`)
- `<version-specifier>`(예: `>=3.12,<3.13`)
- `<version><short-variant>`(예: `3.13t`, `3.12.0d`)
- `<version>+<variant>`(예: `3.13+freethreaded`, `3.12.0+debug`, `3.14+gil`)
- `<implementation>`(예: `cpython` 또는 `cp`)
- `<implementation>@<version>`(예: `cpython@3.12`)
- `<implementation><version>`(예: `cpython3.12` 또는 `cp312`)
- `<implementation><version-specifier>`(예: `cpython>=3.12,<3.13`)
- `<implementation>-<version>-<os>-<arch>-<libc>`(예: `cpython-3.12.3-macos-aarch64-none`)

또한 다음과 같이 특정 시스템 Python 인터프리터를 요청할 수 있습니다:

- `<executable-path>` (e.g., `/opt/homebrew/bin/python3`)
- `<executable-name>` (e.g., `mypython3`)
- `<install-dir>` (e.g., `/some/environment/`)

Python 버전과 별개로 아키텍처를 선택하려면 [`UV_PYTHON_ARCH`](https://docs.astral.sh/uv/reference/environment/#uv_python_arch)를
사용하세요. 예를 들어 `UV_PYTHON_ARCH=x86_64`를 설정하면 `uv sync`는 프로젝트의 Python 버전 요청을 따르면서 `x86_64`
인터프리터를 사용합니다. 아키텍처를 포함하거나 인터프리터 실행 파일을 지정하는 요청이 우선합니다.

기본적으로 uv는 시스템에서 Python 버전을 찾을 수 없으면 자동으로 다운로드합니다. 이 동작은
[`python-downloads` 옵션으로 비활성화](#disabling-automatic-python-downloads)할 수 있습니다.

### Python 버전 파일

`.python-version` 파일을 사용하여 기본 Python 버전 요청을 만들 수 있습니다. uv는 작업 디렉터리와 각 상위 디렉터리에서
`.python-version` 파일을 검색합니다. 찾지 못하면 사용자 수준 구성 디렉터리를 확인합니다. 위에서 설명한 요청 형식을
모두 사용할 수 있지만, 다른 도구와의 상호 운용성을 위해 버전 번호를 사용하는 것을 권장합니다.

[`uv python pin`](https://docs.astral.sh/uv/reference/cli/#uv-python-pin) 명령으로 현재 디렉터리에 `.python-version` 파일을 만들 수
있습니다.

[`uv python pin --global`](https://docs.astral.sh/uv/reference/cli/#uv-python-pin) 명령으로 사용자 구성 디렉터리에 전역
`.python-version` 파일을 만들 수 있습니다.

`--no-config`로 `.python-version` 파일의 탐색을 비활성화할 수 있습니다.

uv는 (사용자 구성 디렉터리를 제외하고) 프로젝트나 워크스페이스 경계를 넘어 `.python-version` 파일을 검색하지
않습니다.

## Python 버전 설치하기

uv에는 macOS, Linux, Windows용으로 다운로드할 수 있는 CPython과 PyPy 배포판 목록이 번들되어 있습니다.

!!! tip

    기본적으로 Python 버전은 `uv python install`을 사용하지 않아도 필요할 때 자동으로 다운로드됩니다.

특정 버전의 Python을 설치하려면 다음과 같이 합니다:

```console
$ uv python install 3.12.3
```

최신 패치 버전을 설치하려면 다음과 같이 합니다:

```console
$ uv python install 3.12
```

제약 조건을 만족하는 버전을 설치하려면 다음과 같이 합니다:

```console
$ uv python install '>=3.8,<3.10'
```

여러 버전을 설치하려면 다음과 같이 합니다:

```console
$ uv python install 3.9 3.10 3.11
```

특정 구현을 설치하려면 다음과 같이 합니다:

```console
$ uv python install pypy
```

파일 경로처럼 로컬 인터프리터를 요청하는 데 사용하는 형식을 제외하고 모든
[Python 버전 요청](#requesting-a-version) 형식이 지원됩니다.

기본적으로 `uv python install`은 관리되는 Python 버전이 설치되어 있는지 확인하거나 최신 버전을 설치합니다.
`.python-version` 파일이 있으면 uv는 파일에 나열된 Python 버전을 설치합니다. 여러 Python 버전이 필요한 프로젝트는
`.python-versions` 파일을 정의할 수 있습니다. 이 파일이 있으면 uv는 파일에 나열된 모든 Python 버전을 설치합니다.

!!! important

    사용 가능한 Python 버전은 uv 릴리스마다 고정됩니다. 새 Python 버전을 설치하려면 uv를 업그레이드해야 할 수 있습니다.

설치된 Python 버전이 저장되는 위치에 대한 자세한 내용은
[스토리지 문서](../reference/storage.md#python-versions)를 참조하세요.

### Python 실행 파일 설치하기

uv는 기본적으로 Python 실행 파일을 `PATH`에 설치합니다. 예를 들어 Unix에서 `uv python install 3.12`는
`~/.local/bin`에 `python3.12`와 같은 Python 실행 파일을 설치합니다. 대상 디렉터리에 대한 자세한 내용은
[스토리지 문서](../reference/storage.md#python-executables)를 참조하세요.

!!! tip

    `~/.local/bin`이 `PATH`에 없다면 `uv python update-shell`로 추가할 수 있습니다.

`python`과 `python3` 실행 파일을 설치하려면 실험적인 `--default` 옵션을 포함하세요:

```console
$ uv python install 3.12 --default
```

Python 실행 파일을 설치할 때 uv는 기존 실행 파일이 uv가 관리하는 것일 때만 덮어씁니다. 예를 들어
`~/.local/bin/python3.12`가 이미 있으면 uv는 `--force` 플래그 없이는 이를 덮어쓰지 않습니다.

uv는 자신이 관리하는 실행 파일을 업데이트합니다. 하지만 기본적으로 각 Python 마이너 버전의 최신 패치 버전을
우선합니다. 예:

```console
$ uv python install 3.12.7  # Adds `python3.12` to `~/.local/bin`
$ uv python install 3.12.6  # Does not update `python3.12`
$ uv python install 3.12.8  # Updates `python3.12` to point to 3.12.8
```

## Python 버전 업그레이드하기

!!! important

    업그레이드는 uv가 관리하는 Python 버전에서만 지원됩니다.

    PyPy, GraalPy, Pyodide의 업그레이드는 현재 지원되지 않습니다.

uv를 사용하면 3.13.4에서 3.13.5로와 같이 Python 버전을 최신 패치 릴리스로 투명하게 업그레이드할 수 있습니다. 마이너
버전을 바꾸면 의존성 해결에 영향을 줄 수 있으므로, uv는 3.12에서 3.13으로와 같이 Python 마이너 버전을 넘어서는 투명한
업그레이드는 허용하지 않습니다.

`python upgrade` 명령으로 uv가 관리하는 Python 버전을 지원되는 최신 패치 릴리스로 업그레이드할 수 있습니다:

Python 버전을 지원되는 최신 패치 릴리스로 업그레이드하려면 다음과 같이 합니다:

```console
$ uv python upgrade 3.12
```

설치된 모든 Python 버전을 업그레이드하려면 다음과 같이 합니다:

```console
$ uv python upgrade
```

업그레이드한 뒤 uv는 새 버전을 우선하지만, 기존 버전을 가상 환경에서 여전히 사용하고 있을 수 있으므로 그대로
유지합니다.

해당 Python 버전을 사용하는 가상 환경은 새 패치 버전으로 자동 업그레이드됩니다.

`uv venv -p 3.10.8`처럼 패치 버전을 명시적으로 요청하여 만든 가상 환경은 새 버전으로 투명하게 업그레이드되지
않습니다.

### 마이너 버전 디렉터리

가상 환경의 자동 업그레이드는 Python 마이너 버전이 포함된 디렉터리를 사용하여 구현됩니다. 예:

```
~/.local/share/uv/python/cpython-3.12-macos-aarch64-none
```

이 디렉터리는 특정 패치 버전을 가리키는 심볼릭 링크(Unix) 또는 정션(Windows)입니다:

```console
$ readlink ~/.local/share/uv/python/cpython-3.12-macos-aarch64-none
~/.local/share/uv/python/cpython-3.12.11-macos-aarch64-none
```

다른 도구가 Python 인터프리터 경로를 정규화하는 등으로 이 링크를 풀어서 가상 환경을 만드는 데 사용하면, 그 환경은
자동으로 업그레이드되지 않습니다.

## 프로젝트 Python 버전

uv는 프로젝트 명령을 호출할 때 `pyproject.toml` 파일의 `requires-python`에 정의된 Python 요구 사항을 따릅니다.
`.python-version` 파일이나 `--python` 플래그 등으로 버전을 따로 요청하지 않는 한, 요구 사항과 호환되는 첫 번째
Python 버전을 사용합니다.

## 사용 가능한 Python 버전 보기

설치된 Python 버전과 사용 가능한 Python 버전을 나열하려면 다음과 같이 합니다:

```console
$ uv python list
```

Python 버전을 필터링하려면 요청을 제공하세요. 예를 들어 모든 Python 3.13 인터프리터를 표시하려면 다음과 같이
합니다:

```console
$ uv python list 3.13
```

또는 모든 PyPy 인터프리터를 표시하려면 다음과 같이 합니다:

```console
$ uv python list pypy
```

기본적으로 다른 플랫폼용 다운로드와 이전 패치 버전은 숨겨집니다.

모든 버전을 보려면 다음과 같이 합니다:

```console
$ uv python list --all-versions
```

다른 플랫폼용 Python 버전을 보려면 다음과 같이 합니다:

```console
$ uv python list --all-platforms
```

다운로드를 제외하고 설치된 Python 버전만 표시하려면 다음과 같이 합니다:

```console
$ uv python list --only-installed
```

자세한 내용은 [`uv python list`](https://docs.astral.sh/uv/reference/cli/#uv-python-list) 레퍼런스를 참조하세요.

## Python 실행 파일 찾기

Python 실행 파일을 찾으려면 `uv python find` 명령을 사용하세요:

```console
$ uv python find
```

기본적으로 이 명령은 사용 가능한 첫 번째 Python 실행 파일의 경로를 표시합니다. 실행 파일을 탐색하는 방식에 대한 자세한
내용은 [탐색 규칙](#discovery-of-python-versions)을 참조하세요.

이 인터페이스는 다양한 [요청 형식](#requesting-a-version)도 지원합니다. 예를 들어 버전이 3.11 이상인 Python 실행
파일을 찾으려면 다음과 같이 합니다:

```console
$ uv python find '>=3.11'
```

기본적으로 `uv python find`는 가상 환경의 Python 버전을 포함합니다. 작업 디렉터리나 상위 디렉터리에서 `.venv`
디렉터리를 찾거나 `VIRTUAL_ENV` 환경 변수가 설정되어 있으면, `PATH`에 있는 어떤 Python 실행 파일보다도 우선합니다.

가상 환경을 무시하려면 `--system` 플래그를 사용하세요:

```console
$ uv python find --system
```

## Python 버전 탐색

Python 버전을 검색할 때는 다음 위치를 확인합니다:

- `UV_PYTHON_INSTALL_DIR`에 있는 관리되는 Python 설치본.
- `PATH`에 있는 Python 인터프리터. macOS와 Linux에서는 `python`, `python3`, `python3.x`이고 Windows에서는
  `python.exe`입니다.
- Windows에서는 Windows 레지스트리에 있는 Python 인터프리터와 Microsoft Store Python 인터프리터(`py --list-paths`
  참조) 중 요청한 버전과 일치하는 것.

어떤 경우에는 uv가 가상 환경의 Python 버전을 사용하는 것을 허용합니다. 이 경우 위에서 설명한 대로 설치본을 검색하기
전에 가상 환경의 인터프리터가 요청과 호환되는지 확인합니다. 자세한 내용은
[pip 호환 가상 환경 탐색](../pip/environments.md#discovery-of-python-environments) 문서를 참조하세요.

탐색을 수행할 때 실행 파일이 아닌 파일은 무시합니다. 발견한 각 실행 파일의 메타데이터를 조회하여
[요청한 Python 버전](#requesting-a-version)을 충족하는지 확인합니다. 조회에 실패하면 그 실행 파일은 건너뜁니다.
실행 파일이 요청을 만족하면 추가 실행 파일을 검사하지 않고 그것을 사용합니다.

관리되는 Python 버전을 검색할 때 uv는 더 새로운 버전을 우선합니다. 시스템 Python 버전을 검색할 때는 최신 버전이
아니라 호환되는 첫 번째 버전을 사용합니다.

시스템에서 Python 버전을 찾을 수 없으면 uv는 다운로드할 수 있는 호환되는 관리되는 Python 버전이 있는지 확인합니다.

## Python 사전 릴리스

Python 사전 릴리스는 기본적으로 선택되지 않습니다. 요청과 일치하는 다른 설치본이 없을 때만 Python 사전 릴리스를
사용합니다. 예를 들어 사전 릴리스 버전만 사용할 수 있다면 그것을 사용하고, 그렇지 않으면 안정 릴리스 버전을
사용합니다. 마찬가지로 사전 릴리스 Python 실행 파일의 경로를 제공하면, 요청과 일치하는 다른 Python 버전이 없으므로
사전 릴리스 버전을 사용합니다.

사전 릴리스 Python 버전을 사용할 수 있고 요청과 일치하면, uv는 대신 안정 Python 버전을 다운로드하지 않습니다.

## 자유 스레드 Python

uv는 CPython 3.13 이상에서 [자유 스레드(free-threaded)](https://docs.python.org/3.14/glossary.html#term-free-threading)
Python 변형의 탐색과 설치를 지원합니다.

Python 3.13에서는 자유 스레드 Python 버전이 기본적으로 선택되지 않습니다. 자유 스레드 Python 버전은 `3.13t`나
`3.13+freethreaded`처럼 명시적으로 요청할 때만 선택됩니다.

Python 3.14 이상에서는 명시적으로 선택하지 않아도 uv가 자유 스레드 Python 3.14+ 인터프리터의 사용을 허용합니다. 예를
들어 `uv python install 3.14`로 설치할 때는 여전히 GIL이 활성화된 Python 빌드를 우선합니다. 하지만 예를 들어 `PATH`에서
자유 스레드 인터프리터가 GIL이 활성화된 빌드보다 앞에 있으면 그것을 사용합니다.

시스템에서 자유 스레드 Python 버전과 GIL이 활성화된 Python 버전을 모두 사용할 수 있다면, `+gil` 변형 지정자를
사용하여 프로젝트에서 GIL이 활성화된 변형을 요구할 수 있습니다.

## 디버그 Python 변형

uv는 디버그 어서션이 활성화된 Python [디버그 빌드](https://docs.python.org/3.14/using/configure.html#debug-build)의
탐색과 설치를 지원합니다.

!!! important

    Python 디버그 빌드는 더 느리며 일반적인 용도에는 적합하지 않습니다.

디버그 빌드는 요청과 일치하는 다른 설치본이 없을 때 사용됩니다. 예를 들어 디버그 버전만 사용할 수 있다면 그것을
사용하고, 그렇지 않으면 안정 릴리스 버전을 사용합니다. 마찬가지로 디버그 Python 실행 파일의 경로를 제공하면, 요청과
일치하는 다른 Python 버전이 없으므로 디버그 버전을 사용합니다.

`3.13d`나 `3.13+debug`처럼 Python 디버그 빌드를 명시적으로 요청할 수 있습니다.

!!! note

    uv가 설치하는 CPython 버전은 배포판 크기를 줄이기 위해 보통 디버그 심볼이 제거되어 있습니다. 이러한 디버그 빌드에는
    디버그 심볼이 제거되지 않은 채 남아 있으므로, C 수준 디버거로 Python 프로세스를 디버깅할 때 유용할 수 있습니다.

## 자동 Python 다운로드 비활성화하기

기본적으로 uv는 필요할 때 자동으로 Python 버전을 다운로드합니다.

[`python-downloads`](https://docs.astral.sh/uv/reference/settings/#python-downloads) 옵션을 사용하여 이 동작을 비활성화할 수 있습니다.
기본값은 `automatic`이며, `manual`로 설정하면 `uv python install`을 실행할 때만 Python 다운로드가 허용됩니다.

!!! tip

    [영구 구성 파일](configuration-files.md)에 `python-downloads` 설정을 지정하여 기본 동작을 바꾸거나, 어떤 uv
    명령에든 `--no-python-downloads` 플래그를 전달할 수 있습니다.

## 관리되는 Python 버전을 요구하거나 비활성화하기

기본적으로 uv는 시스템에서 찾은 Python 버전을 사용하려고 시도하며, 필요할 때만 관리되는 Python 버전을 다운로드합니다.
시스템 Python 버전을 무시하고 관리되는 Python 버전만 사용하려면 `--managed-python` 플래그를 사용하세요:

```console
$ uv python list --managed-python
```

마찬가지로 관리되는 Python 버전을 무시하고 시스템 Python 버전만 사용하려면 `--no-managed-python` 플래그를
사용하세요:

```console
$ uv python list --no-managed-python
```

구성 파일에서 uv의 기본 동작을 바꾸려면
[`python-preference` 설정](#adjusting-python-version-preferences)을 사용하세요.

## Python 버전 우선순위 조정하기

[`python-preference`](https://docs.astral.sh/uv/reference/settings/#python-preference) 설정은 시스템에 이미 있는 Python 설치본을 우선할지,
uv가 다운로드하고 설치한 것을 우선할지 결정합니다.

기본적으로 `python-preference`는 `managed`로 설정되어 있으며, 시스템 Python 설치본보다 관리되는 Python 설치본을
우선합니다. 하지만 관리되는 Python 버전을 다운로드하는 것보다는 시스템 Python 설치본을 여전히 우선합니다.

다음과 같은 다른 옵션을 사용할 수 있습니다:

- `only-managed`: 관리되는 Python 설치본만 사용하고 시스템 Python 설치본은 절대 사용하지 않습니다.
  `--managed-python`과 동등합니다.
- `system`: 관리되는 Python 설치본보다 시스템 Python 설치본을 우선합니다.
- `only-system`: 시스템 Python 설치본만 사용하고 관리되는 Python 설치본은 절대 사용하지 않습니다.
  `--no-managed-python`과 동등합니다.

!!! note

    우선순위를 바꾸지 않고도 자동 Python 버전 다운로드를 [비활성화](#disabling-automatic-python-downloads)할 수
    있습니다.

## Python 구현 지원

uv는 CPython, PyPy, Pyodide, GraalPy Python 구현을 지원합니다. 지원되지 않는 Python 구현이면 uv는 그 인터프리터를
탐색하지 못합니다.

긴 이름이나 짧은 이름으로 구현을 요청할 수 있습니다:

- CPython: `cpython`, `cp`
- PyPy: `pypy`, `pp`
- GraalPy: `graalpy`, `gp`
- Pyodide: `pyodide`

구현 이름 요청은 대소문자를 구분하지 않습니다.

지원되는 형식에 대한 자세한 내용은 [Python 버전 요청](#requesting-a-version) 문서를 참조하세요.

## 관리되는 Python 배포판

uv는 CPython, PyPy, GraalPy, Pyodide 배포판의 다운로드와 설치를 지원합니다.

### CPython 배포판

Python은 공식적으로 배포 가능한 CPython 바이너리를 게시하지 않으므로, uv는 대신 Astral의
[`python-build-standalone`](https://github.com/astral-sh/python-build-standalone) 프로젝트에서 미리 빌드한
배포판을 사용합니다. `python-build-standalone`은 [Mise](https://mise.jdx.dev/lang/python.html)와
[bazelbuild/rules_python](https://github.com/bazelbuild/rules_python) 같은 다른 많은 Python 프로젝트에서도
사용됩니다.

uv Python 배포판은 자체 완결적이고, 이식성이 매우 높으며, 성능이 좋습니다. `pyenv` 같은 도구에서처럼 Python을 소스에서
빌드할 수도 있지만, 그러려면 시스템 의존성이 미리 설치되어 있어야 하며 (PGO와 LTO를 활성화하는 등) 최적화된 고성능
빌드를 만드는 데 시간이 매우 오래 걸립니다.

이러한 배포판에는 일반적으로 이식성의 결과로 몇 가지 특이한 동작이 있습니다. 자세한 내용은
[`python-build-standalone`의 특이 사항](https://gregoryszorc.com/docs/python-build-standalone/main/quirks.html)
문서를 참조하세요.

### PyPy 배포판

!!! note

    PyPy 버전은 CPython보다 뒤처져 있으며 현재 Python 3.11까지만 지원합니다.

PyPy 배포판은 [PyPy 프로젝트](https://pypy.org)에서 제공합니다.

### Pyodide 배포판

Pyodide 배포판은 [Pyodide 프로젝트](https://github.com/pyodide/pyodide)에서 제공합니다.

Pyodide는 WebAssembly / Emscripten 플랫폼용 CPython 포트입니다.

## aarch64에서의 투명한 x86_64 에뮬레이션

macOS와 Windows는 모두 투명한 에뮬레이션을 통해 aarch64에서 x86_64 바이너리를 실행하는 것을 지원합니다. 이를
[Rosetta 2](https://support.apple.com/en-gb/102527) 또는
[Windows on ARM(WoA) 에뮬레이션](https://learn.microsoft.com/en-us/windows/arm/apps-on-arm-x86-emulation)이라고
합니다. aarch64에서 x86_64 uv를 사용할 수 있고, aarch64에서 x86_64 Python 인터프리터를 사용할 수도 있습니다. 어느 uv
바이너리든 어느 Python 인터프리터든 사용할 수 있지만, Python 인터프리터에는 모두 x86_64이거나 모두 aarch64인, 자신의
아키텍처용 패키지가 필요합니다.

에뮬레이션된 `x86_64` Python을 강제로 사용하려면
[`UV_PYTHON_ARCH`](https://docs.astral.sh/uv/reference/environment/#uv_python_arch)를 `x86_64`로 설정하거나
`cpython-3.14-windows-x86_64`처럼 [명시적인 아키텍처를 요청](#requesting-a-version)하세요.

## Windows 레지스트리 등록

Windows에서 관리되는 Python 버전을 설치하면 [PEP 514](https://peps.python.org/pep-0514/)에 정의된 대로 Windows
레지스트리에 등록됩니다.

설치한 뒤에는 `py` 런처로 Python 버전을 선택할 수 있습니다. 예:

```console
$ uv python install 3.13.1
$ py -V:Astral/CPython3.13.1
```

제거할 때 uv는 대상 버전의 레지스트리 항목과 손상된 레지스트리 항목을 모두 제거합니다.
