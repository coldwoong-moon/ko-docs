<!-- 원문: https://docs.astral.sh/uv/getting-started/features/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 기능

uv는 Python 설치와 간단한 스크립트 작성부터 여러 Python 버전과 플랫폼을 지원하는 대규모 프로젝트 작업까지,
Python 개발에 필수적인 기능을 제공합니다.

uv의 인터페이스는 여러 부분으로 나눌 수 있으며, 각각 따로 또는 함께 사용할 수 있습니다.

## Python 버전

Python 자체를 설치하고 관리합니다.

- `uv python install`: Python 버전을 설치합니다.
- `uv python list`: 사용 가능한 Python 버전을 봅니다.
- `uv python find`: 설치된 Python 버전을 찾습니다.
- `uv python pin`: 현재 프로젝트가 특정 Python 버전을 사용하도록 고정합니다.
- `uv python uninstall`: Python 버전을 제거합니다.

시작하려면 [Python 설치 가이드](../guides/install-python.md)를 참조하세요.

## 스크립트

`example.py`와 같은 독립 실행형 Python 스크립트를 실행합니다.

- `uv run`: 스크립트를 실행합니다.
- `uv add --script`: 스크립트에 의존성을 추가합니다.
- `uv remove --script`: 스크립트에서 의존성을 제거합니다.

시작하려면 [스크립트 실행 가이드](../guides/scripts.md)를 참조하세요.

## 프로젝트

`pyproject.toml`이 있는 Python 프로젝트를 만들고 작업합니다.

- `uv init`: 새 Python 프로젝트를 만듭니다.
- `uv add`: 프로젝트에 의존성을 추가합니다.
- `uv remove`: 프로젝트에서 의존성을 제거합니다.
- `uv sync`: 프로젝트의 의존성을 환경과 동기화합니다.
- `uv lock`: 프로젝트의 의존성에 대한 lockfile을 만듭니다.
- `uv run`: 프로젝트 환경에서 명령을 실행합니다.
- `uv tree`: 프로젝트의 의존성 트리를 봅니다.
- `uv build`: 프로젝트를 배포 아카이브로 빌드합니다.
- `uv publish`: 프로젝트를 패키지 인덱스에 게시합니다.

시작하려면 [프로젝트 가이드](../guides/projects.md)를 참조하세요.

## 도구

`ruff`나 `black`처럼 Python 패키지 인덱스에 게시된 도구를 실행하고 설치합니다.

- `uvx` / `uv tool run`: 임시 환경에서 도구를 실행합니다.
- `uv tool install`: 도구를 사용자 전체에 설치합니다.
- `uv tool uninstall`: 도구를 제거합니다.
- `uv tool list`: 설치된 도구를 나열합니다.
- `uv tool update-shell`: 도구 실행 파일을 포함하도록 셸을 업데이트합니다.

시작하려면 [도구 가이드](../guides/tools.md)를 참조하세요.

## pip 인터페이스

환경과 패키지를 수동으로 관리합니다. 레거시 워크플로나 고수준 명령이 충분한 제어 기능을 제공하지 않는 경우에
사용하기 위한 것입니다.

가상 환경 만들기(`venv`와 `virtualenv`를 대체):

- `uv venv`: 새 가상 환경을 만듭니다.

자세한 내용은 [환경 사용](../pip/environments.md) 문서를 참조하세요.

환경의 패키지 관리하기([`pip`](https://github.com/pypa/pip)과
[`pipdeptree`](https://github.com/tox-dev/pipdeptree)를 대체):

- `uv pip install`: 현재 환경에 패키지를 설치합니다.
- `uv pip show`: 설치된 패키지의 세부 정보를 표시합니다.
- `uv pip freeze`: 설치된 패키지와 버전을 나열합니다.
- `uv pip check`: 현재 환경의 패키지가 서로 호환되는지 확인합니다.
- `uv pip list`: 설치된 패키지를 나열합니다.
- `uv pip uninstall`: 패키지를 제거합니다.
- `uv pip tree`: 환경의 의존성 트리를 봅니다.

자세한 내용은 [패키지 관리](../pip/packages.md) 문서를 참조하세요.

환경의 패키지 고정하기([`pip-tools`](https://github.com/jazzband/pip-tools)를 대체):

- `uv pip compile`: 요구 사항을 lockfile로 컴파일합니다.
- `uv pip sync`: 환경을 lockfile과 동기화합니다.

자세한 내용은 [환경 고정](../pip/compile.md) 문서를 참조하세요.

!!! important

    이 명령들은 기반이 되는 도구의 인터페이스와 동작을 완전히 똑같이 구현하지는 않습니다. 일반적인
    워크플로에서 벗어날수록 차이를 만날 가능성이 커집니다. 자세한 내용은
    [pip 호환성 가이드](../pip/compatibility.md)를 참조하세요.

## 유틸리티

캐시와 저장 디렉터리 같은 uv의 상태를 관리하고 살펴보거나, 자체 업데이트를 수행합니다:

- `uv cache clean`: 캐시 항목을 제거합니다.
- `uv cache prune`: 오래된 캐시 항목과 중앙에서 관리되는 모든 프로젝트 환경을 제거합니다.
- `uv cache dir`: uv 캐시 디렉터리 경로를 표시합니다.
- `uv tool dir`: uv 도구 디렉터리 경로를 표시합니다.
- `uv python dir`: uv가 설치한 Python 버전의 경로를 표시합니다.
- `uv self update`: uv를 최신 버전으로 업데이트합니다.

## 다음 단계

각 기능의 소개는 [가이드](../guides/index.md)를 읽고, uv 기능의 자세한 내용은
[개념](../concepts/index.md) 페이지를 확인하고, 문제가 생기면 [도움을 받는](help.md) 방법을
알아보세요.
