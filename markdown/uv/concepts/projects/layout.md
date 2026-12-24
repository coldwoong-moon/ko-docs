<!-- 원문: https://docs.astral.sh/uv/concepts/projects/layout/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 프로젝트 구조와 파일

## `pyproject.toml`

Python 프로젝트 메타데이터는
[`pyproject.toml`](https://packaging.python.org/en/latest/guides/writing-pyproject-toml/) 파일에
정의합니다. uv는 프로젝트의 루트 디렉터리를 식별하는 데 이 파일이 필요합니다.

!!! tip

    `uv init`을 사용하여 새 프로젝트를 만들 수 있습니다. 자세한 내용은 [프로젝트 만들기](init.md)를 참조하세요.

최소한의 프로젝트 정의에는 이름과 버전이 포함됩니다:

```toml title="pyproject.toml"
[project]
name = "example"
version = "0.1.0"
```

추가 프로젝트 메타데이터와 구성에는 다음이 포함됩니다:

- [Python 버전 요구 사항](config.md#python-version-requirement)
- [의존성](dependencies.md)
- [빌드 시스템](config.md#build-systems)
- [진입점(명령)](config.md#entry-points)

## 프로젝트 환경

uv로 프로젝트 작업을 하면 uv가 필요에 따라 가상 환경을 만듭니다. 일부 uv 명령은 임시 환경을
만들지만(예: `uv run --isolated`), uv는 `pyproject.toml` 옆의 `.venv` 디렉터리에 프로젝트와 그 의존성이 담긴 영구
환경도 관리합니다. 에디터가 쉽게 찾을 수 있도록 이 환경은 기본적으로 프로젝트 안에 저장됩니다. 에디터가 코드 자동
완성과 타입 힌트를 제공하려면 환경이 필요하기 때문입니다. `.venv` 디렉터리를 버전 관리에 포함하는 것은 권장하지
않으며, 내부의 `.gitignore` 파일을 통해 `git`에서 자동으로 제외됩니다.

프로젝트 환경에서 명령을 실행하려면 `uv run`을 사용하세요. 또는 일반적인 가상 환경처럼 프로젝트 환경을 활성화할 수
있습니다.

`uv run`을 호출하면 프로젝트 환경이 아직 없으면 만들고, 있으면 최신 상태인지 확인합니다. `uv sync`로 프로젝트 환경을
명시적으로 만들 수도 있습니다. 자세한 내용은 [고정과 동기화](sync.md) 문서를 참조하세요.

`uv pip install` 등으로 프로젝트 환경을 직접 수정하는 것은 권장하지 _않습니다_. 프로젝트 의존성에는 `uv add`를
사용하여 환경에 패키지를 추가하세요. 일회성 요구 사항에는 [`uvx`](../../guides/tools.md)나
[`uv run --with`](run.md#requesting-additional-dependencies)를 사용하세요.

!!! tip

    uv가 프로젝트 환경을 관리하지 않게 하려면 [`managed = false`](https://docs.astral.sh/uv/reference/settings/#managed)를 설정하여
    프로젝트의 자동 고정과 동기화를 비활성화하세요. 예:

    ```toml title="pyproject.toml"
    [tool.uv]
    managed = false
    ```

### 가상 환경 리디렉션 파일

uv는 [PEP 832](https://peps.python.org/pep-0832/) 리디렉션 파일도 지원합니다. `.venv`가 기존 가상 환경의 경로를 담은
텍스트 파일이면 uv는 그 환경을 사용합니다. 경로는 절대 경로이거나 리디렉션 파일이 있는 디렉터리를 기준으로 한 상대
경로일 수 있습니다.

예를 들어 `.venv`에 `../envs/demo`가 들어 있으면 `uv sync`는 프로젝트의 의존성을 `../envs/demo`에 설치하고 리디렉션
파일은 그대로 둡니다.

### 중앙 집중식 프로젝트 환경

[`centralized-project-envs` 미리 보기 기능](../preview.md)을 사용하면 uv는 기본 프로젝트 환경을 캐시에 저장합니다.
기존의 활성화 방법과 에디터 워크플로가 평소의 경로를 계속 사용할 수 있도록, uv는 캐시된 환경에 대한 `.venv` 디렉터리
링크를 유지하려고 시도합니다. 링크를 만들지 못하면 대신 캐시된 환경 경로를 `.venv`에 쓰려고 시도합니다. 두 시도가 모두
실패하면 uv는 캐시된 환경을 직접 계속 사용하지만, `.venv`에 의존하는 도구는 이를 탐색하지 못할 수 있습니다.
인터프리터를 바꾸면 별도의 캐시된 환경이 선택되며 나중에 이를 재사용할 수 있습니다.

`UV_PROJECT_ENVIRONMENT`와 `--active`로 선택한 환경을 포함하여, 명시적인 프로젝트 환경 경로는 중앙 집중화되지
않습니다. `--no-cache`가 활성화되어 있으면 이 기능은 효과가 없습니다.

이 기능은 프로젝트나 워크스페이스 루트에서 경로 없이 `uv venv`를 호출할 때도 적용됩니다.

## lockfile

uv는 `pyproject.toml` 옆에 `uv.lock` 파일을 만듭니다.

`uv.lock`은 운영 체제, 아키텍처, Python 버전 같은 모든 가능한 Python 마커에 걸쳐 설치될 패키지를 담는 _범용_ 또는
_크로스 플랫폼_ lockfile입니다.

프로젝트의 넓은 요구 사항을 지정하는 데 사용하는 `pyproject.toml`과 달리, lockfile에는 프로젝트 환경에 설치되는
정확히 해결된 버전이 들어 있습니다. 여러 머신에서 일관되고 재현 가능하게 설치할 수 있도록 이 파일을 버전 관리에
포함해야 합니다.

lockfile은 프로젝트에서 작업하는 개발자들이 일관된 패키지 버전 집합을 사용하도록 보장합니다. 또한 프로젝트를
애플리케이션으로 배포할 때 사용된 패키지 버전의 정확한 집합을 알 수 있도록 보장합니다.

lockfile은 프로젝트 환경을 사용하는 uv 호출, 즉 `uv sync`와 `uv run` 중에
[자동으로 만들어지고 업데이트](sync.md#automatic-lock-and-sync)됩니다. `uv lock`을 사용하여 lockfile을
명시적으로 업데이트할 수도 있습니다.

`uv.lock`은 사람이 읽을 수 있는 TOML 파일이지만 uv가 관리하므로 직접 편집해서는 안 됩니다. `uv.lock` 형식은 uv
전용이며 다른 도구에서는 사용할 수 없습니다.

### `pylock.toml`과의 관계

[PEP 751](https://peps.python.org/pep-0751/)에서 Python은 새로운 해결 파일 형식인 `pylock.toml`을
표준화했습니다.

`pylock.toml`은 `requirements.txt`를 대체하기 위한 해결 출력 형식입니다(예: 입력 요구 사항 집합에서 "고정된"
`requirements.txt` 파일을 생성하는 `uv pip compile`의 경우). `pylock.toml`은 표준화되어 있고 도구에 종속되지 않으므로,
앞으로 uv가 생성한 `pylock.toml` 파일을 다른 도구로 설치하거나 그 반대로 할 수 있습니다.

uv의 일부 기능은 `pylock.toml` 형식으로 표현할 수 없습니다. 따라서 uv는 프로젝트 인터페이스에서 `uv.lock` 형식을 계속
사용합니다.

하지만 uv는 내보내기 대상으로, 그리고 `uv pip` CLI에서 `pylock.toml`을 지원합니다. 예:

- `uv.lock`을 `pylock.toml` 형식으로 내보내려면 다음을 실행하세요: `uv export -o pylock.toml`
- 요구 사항 집합에서 `pylock.toml` 파일을 생성하려면 다음을 실행하세요:
  `uv pip compile requirements.in -o pylock.toml`
- `pylock.toml` 파일에서 설치하려면 다음을 실행하세요: `uv pip sync pylock.toml` 또는
  `uv pip install -r pylock.toml`
