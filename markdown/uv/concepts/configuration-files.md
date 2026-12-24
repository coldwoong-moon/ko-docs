<!-- 원문: https://docs.astral.sh/uv/concepts/configuration-files/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 구성 파일

uv는 프로젝트 수준과 사용자 수준 모두에서 영구 구성 파일을 지원합니다.

구체적으로 uv는 현재 디렉터리 또는 가장 가까운 상위 디렉터리에서 `pyproject.toml`이나 `uv.toml` 파일을
검색합니다.

!!! note

    사용자 수준에서 동작하는 `tool` 명령에서는 로컬 구성 파일을 무시합니다. 대신 uv는 사용자 수준 구성(예:
    `~/.config/uv/uv.toml`)과 시스템 수준 구성(예: `/etc/uv/uv.toml`)만 읽습니다.

워크스페이스에서 uv는 워크스페이스 루트에서 검색을 시작하며, 워크스페이스 멤버에 정의된 구성은 모두 무시합니다.
워크스페이스는 하나의 단위로 고정되므로 구성이 모든 멤버에 공유됩니다.

`pyproject.toml` 파일을 찾으면 uv는 `[tool.uv]` 테이블에서 구성을 읽습니다. 예를 들어 영구 인덱스 URL을 설정하려면
`pyproject.toml`에 다음을 추가하세요:

```toml title="pyproject.toml"
[[tool.uv.index]]
url = "https://test.pypi.org/simple"
default = true
```

(그러한 테이블이 없으면 `pyproject.toml` 파일은 무시되고, uv는 디렉터리 계층 구조에서 검색을 계속합니다.)

uv는 `uv.toml` 파일도 검색합니다. 이 파일은 동일한 구조를 따르지만 `[tool.uv]` 접두사를 생략합니다. 예:

```toml title="uv.toml"
[[index]]
url = "https://test.pypi.org/simple"
default = true
```

!!! note

    `uv.toml` 파일은 `pyproject.toml` 파일보다 우선합니다. 따라서 한 디렉터리에 `uv.toml`과 `pyproject.toml` 파일이
    모두 있으면 `uv.toml`에서 구성을 읽고, 함께 있는 `pyproject.toml`의 `[tool.uv]` 섹션은 무시합니다.

uv는 사용자 수준과 시스템 수준 [구성 디렉터리](../reference/storage.md#configuration-directories)에서도 `uv.toml`
구성 파일을 탐색합니다. 예를 들어 사용자 수준 구성은 macOS와 Linux에서는 `~/.config/uv/uv.toml`, Windows에서는
`%APPDATA%\uv\uv.toml`이고, 시스템 수준 구성은 macOS와 Linux에서는 `/etc/uv/uv.toml`, Windows에서는
`%PROGRAMDATA%\uv\uv.toml`입니다.

!!! important

    사용자 수준과 시스템 수준 구성 파일에는 `pyproject.toml` 형식을 사용할 수 없습니다.

프로젝트 수준, 사용자 수준, 시스템 수준 구성 파일을 찾으면 설정이 병합됩니다. 이때 프로젝트 수준 구성이 사용자 수준
구성보다 우선하고, 사용자 수준 구성이 시스템 수준 구성보다 우선합니다. (예를 들어 `/etc/uv/uv.toml`과
`$XDG_CONFIG_DIRS/uv/uv.toml` 두 곳에서 모두 시스템 수준 구성 파일을 찾으면, 먼저 발견된 파일만 사용하며 XDG가
우선합니다.)

예를 들어 문자열, 숫자, 불리언이 프로젝트 수준과 사용자 수준 구성 테이블에 모두 있으면 프로젝트 수준 값을 사용하고
사용자 수준 값은 무시합니다. 배열이 두 테이블에 모두 있으면 일반적으로 배열을 이어 붙이며, 병합된 배열에서 프로젝트
수준 설정이 앞에 옵니다. [`tls-ca-store`](https://docs.astral.sh/uv/reference/settings/#tls-ca-store)의 경우, uv가 요청된 저장소만
신뢰하도록 프로젝트의 선택이 사용자의 선택 전체를 대체합니다.

환경 변수로 제공한 설정은 영구 구성보다 우선하고, 명령줄로 제공한 설정은 둘 모두보다 우선합니다.

uv는 `--no-config` 명령줄 인자를 받습니다. 이 인자를 제공하면 모든 영구 구성의 탐색이 비활성화됩니다.

uv는 구성 파일로 사용할 `uv.toml`의 경로를 받는 `--config-file` 명령줄 인자도 받습니다. 이 인자를 제공하면 탐색된
_모든_ 구성 파일 대신 이 파일을 사용합니다(예: 사용자 수준 구성은 무시됨).

## 설정

사용 가능한 설정의 목록은 [설정 레퍼런스](https://docs.astral.sh/uv/reference/settings/)를 참조하세요.

uv는 `uv.toml`의 최상위 수준이나 `[tool.uv]`에서 알 수 없는 키를 발견하면 경고를 표시하고, 인식한 설정은 계속
사용합니다. `pip`과 `audit` 테이블의 키도 마찬가지입니다. uv는 의존성 메타데이터와 소스 항목의 필드를 포함하여 알려진
설정의 값은 여전히 검증합니다.

프로젝트가 더 새로운 릴리스에서 도입된 설정에 의존한다면,
[`required-version`](https://docs.astral.sh/uv/reference/settings/#required-version)을 사용하여 이전 버전의 uv가 그 설정 없이 실행되는
것을 막으세요.

## 환경 변수 파일

`uv run`은 [`dotenvy`](https://github.com/allan2/dotenvy) 크레이트를 사용하여 dotenv 파일(예: `.env`,
`.env.local`, `.env.development`)에서 환경 변수를 불러올 수 있습니다.

전용 위치에서 `.env` 파일을 불러오려면 `UV_ENV_FILE` 환경 변수를 설정하거나 `uv run`에 `--env-file` 플래그를
전달하세요.

예를 들어 현재 작업 디렉터리의 `.env` 파일에서 환경 변수를 불러오려면 다음과 같이 합니다:

```console
$ echo "MY_VAR='Hello, world!'" > .env
$ uv run --env-file .env -- python -c 'import os; print(os.getenv("MY_VAR"))'
Hello, world!
```

`--env-file` 플래그는 여러 번 제공할 수 있으며, 뒤에 오는 파일이 앞의 파일에 정의된 값을 재정의합니다. `UV_ENV_FILE`
환경 변수로 여러 파일을 제공하려면 경로를 공백으로 구분하세요(예:
`UV_ENV_FILE="/path/to/file1 /path/to/file2"`).

(예를 들어 `UV_ENV_FILE`이나 `--env-file` 명령줄 인자를 재정의하기 위해) dotenv 불러오기를 비활성화하려면
`UV_NO_ENV_FILE` 환경 변수를 `1`로 설정하거나 `uv run`에 `--no-env-file` 플래그를 전달하세요.

같은 변수가 환경과 `.env` 파일에 모두 정의되어 있으면 환경의 값이 우선합니다.

## pip 인터페이스 구성하기

`uv pip` 명령줄 인터페이스 _만_ 구성하기 위한 전용 [`[tool.uv.pip]`](https://docs.astral.sh/uv/reference/settings/#pip) 섹션이
제공됩니다. 이 섹션의 설정은 `uv pip` 네임스페이스 밖의 `uv` 명령에는 적용되지 않습니다. 하지만 이 섹션의 많은 설정에는
최상위 네임스페이스에 대응하는 설정이 있으며, 이는 `uv.pip` 섹션의 값으로 재정의되지 않는 한 `uv pip` 인터페이스에도
_적용됩니다_.

`uv.pip` 설정은 pip의 인터페이스를 충실히 따르도록 설계되었으며, 호환성을 유지하면서 전역 설정이 다른 설계(예:
`--no-build`)를 사용할 수 있도록 별도로 선언됩니다.

예를 들어 다음 `pyproject.toml`처럼 `[tool.uv.pip]` 아래에 `index-url`을 설정하면 `uv pip` 하위 명령에만 영향을
줍니다(예: `uv pip install`에는 영향을 주지만 `uv sync`, `uv lock`, `uv run`에는 영향을 주지 않음):

```toml title="pyproject.toml"
[tool.uv.pip]
index-url = "https://test.pypi.org/simple"
```
