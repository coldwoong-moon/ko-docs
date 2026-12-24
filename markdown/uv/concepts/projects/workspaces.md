<!-- 원문: https://docs.astral.sh/uv/concepts/projects/workspaces/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 워크스페이스 사용하기

같은 이름의 [Cargo](https://doc.rust-lang.org/cargo/reference/workspaces.html) 개념에서 영감을 받은
워크스페이스는 "함께 관리되는, _워크스페이스 멤버_ 라고 하는 하나 이상의 패키지 모음"입니다.

워크스페이스는 대규모 코드베이스를 공통 의존성을 가진 여러 패키지로 나누어 구성합니다. FastAPI 기반 웹 애플리케이션과,
별도의 Python 패키지로 버전을 관리하고 유지 보수하는 일련의 라이브러리가 모두 같은 Git 저장소에 있는 경우를 생각해
보세요.

워크스페이스에서 각 패키지는 자체 `pyproject.toml`을 정의하지만, 워크스페이스는 단일 lockfile을 공유하여 일관된
의존성 집합으로 동작합니다.

따라서 `uv lock`은 워크스페이스 전체에 대해 한 번에 동작하고, `uv run`과 `uv sync`는 기본적으로 워크스페이스 루트에서
동작합니다. 다만 둘 다 `--package` 인자를 받으므로, 어떤 워크스페이스 디렉터리에서든 특정 워크스페이스 멤버에서
명령을 실행할 수 있습니다.

## 시작하기

워크스페이스를 만들려면 `pyproject.toml`에 `tool.uv.workspace` 테이블을 추가하세요. 그러면 그 패키지를 루트로 하는
워크스페이스가 암시적으로 만들어집니다.

!!! tip

    기본적으로 기존 패키지 안에서 `uv init`을 실행하면 새로 만들어진 멤버가 워크스페이스에 추가되며, 워크스페이스 루트에
    `tool.uv.workspace` 테이블이 없으면 새로 만듭니다.

워크스페이스를 정의할 때는 `members`(필수)와 `exclude`(선택 사항) 키를 지정해야 합니다. 이 키는 각각 특정 디렉터리를
멤버로 포함하거나 제외하도록 워크스페이스에 지시하며, glob 목록을 받습니다:

```toml title="pyproject.toml"
[project]
name = "albatross"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["bird-feeder", "tqdm>=4,<5"]

[tool.uv.sources]
bird-feeder = { workspace = true }

[tool.uv.workspace]
members = ["packages/*"]
exclude = ["packages/seeds"]
```

`members` glob에 포함되고 `exclude` glob으로 제외되지 않은 모든 디렉터리에는 `pyproject.toml` 파일이 있어야 합니다.
하지만 워크스페이스 멤버는 [애플리케이션](init.md#applications)과 [라이브러리](init.md#libraries) 중
_어느 쪽이든_ 될 수 있습니다. 워크스페이스에서는 둘 다 지원됩니다.

모든 워크스페이스에는 루트가 필요하며, 루트 _역시_ 워크스페이스 멤버입니다. 위 예제에서 `albatross`가 워크스페이스
루트이고, 워크스페이스 멤버에는 `seeds`를 제외한 `packages` 디렉터리 아래의 모든 프로젝트가 포함됩니다.

기본적으로 `uv run`과 `uv sync`는 워크스페이스 루트에서 동작합니다. 위 예제에서 `uv run`과
`uv run --package albatross`는 동등하지만, `uv run --package bird-feeder`는 `bird-feeder` 패키지에서 명령을
실행합니다.

## 워크스페이스 소스

워크스페이스 안에서 워크스페이스 멤버에 대한 의존성은 다음과 같이
[`tool.uv.sources`](dependencies.md)로 지정합니다:

```toml title="pyproject.toml"
[project]
name = "albatross"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["bird-feeder", "tqdm>=4,<5"]

[tool.uv.sources]
bird-feeder = { workspace = true }

[tool.uv.workspace]
members = ["packages/*"]

[build-system]
requires = ["uv_build>=0.14.0,<0.15"]
build-backend = "uv_build"
```

이 예제에서 `albatross` 프로젝트는 워크스페이스의 멤버인 `bird-feeder` 프로젝트에 의존합니다. `tool.uv.sources`
테이블의 `workspace = true` 키-값 쌍은 `bird-feeder` 의존성을 PyPI나 다른 레지스트리에서 가져오지 않고 워크스페이스가
제공해야 함을 나타냅니다. `workspace` 필드를 경로 문자열로 설정하여 다른 워크스페이스에서 의존성을 해결할 수도
있습니다. 경로는 소스를 선언한 프로젝트(워크스페이스 수준 소스의 경우 워크스페이스 루트)를 기준으로 해석되며, 외부
워크스페이스의 루트를 가리켜야 합니다. uv는 의존성 이름과 일치하는 멤버를 선택합니다.

!!! note

    워크스페이스 멤버 간의 의존성은 편집 가능합니다.

워크스페이스 루트의 `tool.uv.sources` 정의는 특정 멤버의 `tool.uv.sources`에서 재정의하지 않는 한 모든 멤버에
적용됩니다. 예를 들어 다음과 같은 `pyproject.toml`이 있을 때:

```toml title="pyproject.toml"
[project]
name = "albatross"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["bird-feeder", "tqdm>=4,<5"]

[tool.uv.sources]
bird-feeder = { workspace = true }
tqdm = { git = "https://github.com/tqdm/tqdm" }

[tool.uv.workspace]
members = ["packages/*"]

[build-system]
requires = ["uv_build>=0.14.0,<0.15"]
build-backend = "uv_build"
```

특정 멤버가 자체 `tool.uv.sources` 테이블에서 `tqdm` 항목을 재정의하지 않는 한, 모든 워크스페이스 멤버는 기본적으로
GitHub에서 `tqdm`을 설치합니다.

!!! note

    워크스페이스 멤버가 어떤 의존성에 대해 `tool.uv.sources`를 제공하면, 멤버의 소스가 현재 플랫폼과 일치하지 않는
    [마커](dependencies.md#platform-specific-sources)로 제한되어 있더라도 워크스페이스 루트에 있는 같은 의존성의
    `tool.uv.sources`는 무시합니다.

## 워크스페이스 레이아웃

가장 일반적인 워크스페이스 레이아웃은 루트 프로젝트와 여기에 딸린 일련의 라이브러리로 생각할 수 있습니다.

예를 들어 위 예제에 이어서, 이 워크스페이스에는 `albatross`에 명시적인 루트가 있고 `packages` 디렉터리에 두 개의
라이브러리(`bird-feeder`와 `seeds`)가 있습니다:

```text
albatross
├── packages
│   ├── bird-feeder
│   │   ├── pyproject.toml
│   │   └── src
│   │       └── bird_feeder
│   │           ├── __init__.py
│   │           └── foo.py
│   └── seeds
│       ├── pyproject.toml
│       └── src
│           └── seeds
│               ├── __init__.py
│               └── bar.py
├── pyproject.toml
├── README.md
├── uv.lock
└── src
    └── albatross
        └── __init__.py
```

`pyproject.toml`에서 `seeds`가 제외되었으므로 워크스페이스의 멤버는 `albatross`(루트)와 `bird-feeder`, 총 두
개입니다.

## 워크스페이스를 사용해야 할 때와 사용하지 말아야 할 때

워크스페이스는 단일 저장소 안에서 서로 연결된 여러 패키지를 개발하기 쉽게 하기 위한 것입니다. 코드베이스가 복잡해지면
각각 자체 의존성과 버전 제약 조건을 가진 작고 조합 가능한 패키지로 나누는 것이 도움이 될 수 있습니다.

워크스페이스는 격리와 관심사의 분리를 강제하는 데 도움이 됩니다. 예를 들어 uv에는 핵심 라이브러리와 명령줄
인터페이스용으로 별도의 패키지가 있어서, CLI와 독립적으로 핵심 라이브러리를 테스트할 수 있고 그 반대도 가능합니다.

워크스페이스의 다른 일반적인 사용 사례는 다음과 같습니다:

- 성능이 중요한 서브루틴을 확장 모듈(Rust, C++ 등)로 구현한 라이브러리.
- 각 플러그인이 루트에 의존하는 별도의 워크스페이스 패키지인, 플러그인 시스템을 갖춘 라이브러리.

워크스페이스는 멤버들의 요구 사항이 충돌하거나 멤버마다 별도의 가상 환경을 원하는 경우에는 적합하지 _않습니다_. 이
경우에는 경로 의존성이 더 나은 경우가 많습니다. 예를 들어 `albatross`와 그 멤버를 워크스페이스로 묶는 대신, 각 패키지를
독립적인 프로젝트로 정의하고 패키지 간의 의존성을 `tool.uv.sources`에 경로 의존성으로 정의할 수 있습니다:

```toml title="pyproject.toml"
[project]
name = "albatross"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = ["bird-feeder", "tqdm>=4,<5"]

[tool.uv.sources]
bird-feeder = { path = "packages/bird-feeder" }

[build-system]
requires = ["uv_build>=0.14.0,<0.15"]
build-backend = "uv_build"
```

이 방법은 동일한 이점을 많이 제공하면서도 의존성 해결과 가상 환경 관리를 더 세밀하게 제어할 수 있게 해 줍니다(단점은
`uv run --package`를 더 이상 사용할 수 없고, 대신 해당 패키지 디렉터리에서 명령을 실행해야 한다는 것입니다).

마지막으로 uv의 워크스페이스는 모든 멤버의 `requires-python` 값의 교집합을 취하여 워크스페이스 전체에 단일
`requires-python`을 강제합니다. 워크스페이스의 나머지가 지원하지 않는 Python 버전에서 특정 멤버를 테스트해야 한다면,
`uv pip`을 사용하여 별도의 가상 환경에 그 멤버를 설치해야 할 수 있습니다.

!!! note

    Python은 의존성 격리를 제공하지 않으므로, uv는 패키지가 선언된 의존성만 사용하고 다른 것은 사용하지 않는다고 보장할 수
    없습니다. 특히 워크스페이스에서는 패키지가 다른 워크스페이스 멤버가 선언한 의존성을 임포트하지 않는다고 보장할 수
    없습니다.
