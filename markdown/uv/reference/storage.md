<!-- 원문: https://docs.astral.sh/uv/reference/storage/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 스토리지

## 스토리지 디렉터리

uv는 다음과 같은 상위 수준 디렉터리를 스토리지에 사용합니다.

각 위치에 대해 uv는 주어진 순서대로 환경 변수가 존재하는지 확인하고 처음 찾은 경로를 사용합니다.

스토리지 디렉터리의 경로는 플랫폼에 따라 다릅니다. uv는 Linux와 macOS에서는
[XDG](https://specifications.freedesktop.org/basedir-spec/latest/) 규칙을, Windows에서는
[Known Folder](https://learn.microsoft.com/en-us/windows/win32/shell/known-folders) 체계를 따릅니다.

### 임시 디렉터리

임시 디렉터리는 일시적인 데이터에 사용됩니다.

=== "Unix"

    1. `$TMPDIR`
    1. `/tmp`

=== "Windows"

    1. `%TMP%`
    1. `%TEMP%`
    1. `%USERPROFILE%`

### 캐시 디렉터리

캐시 디렉터리는 삭제해도 되지만 호출 사이에 유지하면 유용한 데이터에 사용됩니다.

=== "Unix"

    1. `$XDG_CACHE_HOME/uv`
    1. `$HOME/.cache/uv`

=== "Windows"

    1. `%LOCALAPPDATA%\uv\cache`
    1. [`FOLDERID_LocalAppData`](https://learn.microsoft.com/en-us/windows/win32/shell/knownfolderid#FOLDERID_LocalAppData) 안의 `uv\cache`

### 영구 데이터 디렉터리

영구 데이터 디렉터리는 삭제하면 안 되는 데이터에 사용됩니다.

=== "Unix"

    1. `$XDG_DATA_HOME/uv`
    1. `$HOME/.local/share/uv`
    1. `$CWD/.uv`

=== "Windows"

    1. `%APPDATA%\uv\data`
    1. `.\.uv`

### 구성 디렉터리

구성 디렉터리는 uv 설정의 변경 사항을 저장하는 데 사용됩니다.

사용자 수준 구성

=== "Unix"

    1. `$XDG_CONFIG_HOME/uv`
    1. `$HOME/.config/uv`

=== "Windows"

    1. `%APPDATA%\uv`
    1. [`FOLDERID_RoamingAppData`](https://learn.microsoft.com/en-us/windows/win32/shell/knownfolderid#FOLDERID_RoamingAppData) 안의 `uv`

시스템 수준 구성

=== "Unix"

    1. `$XDG_CONFIG_DIRS/uv`
    1. `/etc/uv`

=== "Windows"

    1. `%PROGRAMDATA%\uv`
    1. [`FOLDERID_AppDataProgramData`](https://learn.microsoft.com/en-us/windows/win32/shell/knownfolderid#FOLDERID_AppDataProgramData) 안의 `uv`

### 실행 파일 디렉터리

실행 파일 디렉터리는 사용자가 실행할 수 있는 파일을 저장하는 데 사용됩니다. 즉, `PATH`에 있어야 하는 디렉터리입니다.

=== "Unix"

    1. `$XDG_BIN_HOME`
    1. `$XDG_DATA_HOME/../bin`
    1. `$HOME/.local/bin`

=== "Windows"

    1. `%XDG_BIN_HOME%`
    1. `%XDG_DATA_HOME%\..\bin`
    1. `%USERPROFILE%\.local\bin`

## 데이터의 유형

### 의존성 캐시

uv는 의존성을 다시 다운로드하고 다시 빌드하는 것을 피하기 위해 로컬 캐시를 사용합니다.

기본적으로 캐시는 [캐시 디렉터리](#cache-directory)에 저장되지만,
[캐시 문서](../concepts/cache.md#cache-directory)에 자세히 설명된 대로 명령줄 인자, 환경 변수, 설정으로 재정의할 수
있습니다. 캐시가 비활성화되면 캐시는 [임시 디렉터리](#temporary-directory)에 저장됩니다.

현재 캐시 디렉터리 경로를 표시하려면 `uv cache dir`을 사용하세요.

!!! important

    최적의 성능을 위해서는 캐시 디렉터리가 가상 환경과 같은 파일 시스템에 있어야 합니다.

### Python 버전

uv는 `uv python install` 등으로 관리되는 [Python 버전](../concepts/python-versions.md)을 설치할 수 있습니다.

기본적으로 uv가 관리하는 Python 버전은 [영구 데이터 디렉터리](#persistent-data-directory)의 `python/` 하위
디렉터리(예: `~/.local/share/uv/python`)에 저장됩니다.

Python 설치 디렉터리를 표시하려면 `uv python dir`을 사용하세요.

설치 디렉터리를 재정의하려면 `UV_PYTHON_INSTALL_DIR` 환경 변수를 사용하세요.

!!! note

    Python이 설치되는 위치를 변경해도 기존 가상 환경에는 자동으로 반영되지 않습니다. 기존 가상 환경은 계속 이전 위치를
    참조하므로 수동으로(예: 다시 만들어서) 업데이트해야 합니다.

### Python 실행 파일

uv는 [Python 버전](#python-versions)의 실행 파일(예: `python3.13`)을 설치합니다.

기본적으로 Python 실행 파일은 [실행 파일 디렉터리](#executable-directory)에 저장됩니다.

Python 실행 파일 디렉터리를 표시하려면 `uv python dir --bin`을 사용하세요.

Python 실행 파일 디렉터리를 재정의하려면 `UV_PYTHON_BIN_DIR` 환경 변수를 사용하세요.

### 도구

uv는 `uv tool install`을 사용하여 Python 패키지를 [명령줄 도구](../concepts/tools.md)로 설치할 수 있습니다.

기본적으로 도구는 [영구 데이터 디렉터리](#persistent-data-directory)의 `tools/` 하위 디렉터리(예:
`~/.local/share/uv/tools`)에 설치됩니다.

도구 설치 디렉터리를 표시하려면 `uv tool dir`을 사용하세요.

설치 디렉터리를 구성하려면 `UV_TOOL_DIR` 환경 변수를 사용하세요.

### 도구 실행 파일

uv는 설치된 [도구](#tools)의 실행 파일(예: `ruff`)을 설치합니다.

기본적으로 도구 실행 파일은 [실행 파일 디렉터리](#executable-directory)에 저장됩니다.

도구 실행 파일 디렉터리를 표시하려면 `uv tool dir --bin`을 사용하세요.

도구 실행 파일 디렉터리를 구성하려면 `UV_TOOL_BIN_DIR` 환경 변수를 사용하세요.

### uv 실행 파일

uv의 [독립 실행형 설치 프로그램](installer.md)으로 uv를 설치하면 `uv`와 `uvx` 실행 파일이
[실행 파일 디렉터리](#executable-directory)에 설치됩니다.

uv의 설치 디렉터리를 구성하려면 `UV_INSTALL_DIR` 환경 변수를 사용하세요.

### 구성 파일

uv의 동작은 TOML 파일로 구성할 수 있습니다.

구성 파일은 [구성 디렉터리](#configuration-directories)에서 탐색됩니다.

자세한 내용은 [구성 파일 문서](../concepts/configuration-files.md)를 참조하세요.

### 프로젝트 가상 환경

[프로젝트](../concepts/projects/index.md)에서 작업할 때 uv는 프로젝트마다 전용 가상 환경을 만듭니다.

기본적으로 프로젝트 가상 환경은 프로젝트 또는 워크스페이스 루트의 `.venv`, 즉 `pyproject.toml` 옆에 만들어집니다.

이 위치를 재정의하려면 `UV_PROJECT_ENVIRONMENT` 환경 변수를 사용하세요. 자세한 내용은
[프로젝트 환경 문서](../concepts/projects/config.md#project-environment-path)를 참조하세요.

[`centralized-project-envs` 미리 보기 기능](../concepts/preview.md)을 사용하면 uv는 기본 프로젝트 환경을
[캐시 디렉터리](#cache-directory)에 저장합니다. 이 환경은 `uv cache clean`이나 `uv cache prune`으로 제거할 수 있으며,
다음에 필요할 때 다시 만들어집니다. 자세한 내용은
[중앙 집중식 프로젝트 환경](../concepts/projects/layout.md#centralized-project-environments) 문서를 참조하세요.

### 스크립트 가상 환경

[인라인 메타데이터가 있는 스크립트](../guides/scripts.md)를 실행할 때 uv는 스크립트마다 전용 가상 환경을
[캐시 디렉터리](#cache-directory)에 만듭니다.
