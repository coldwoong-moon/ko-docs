<!-- 원문: https://docs.astral.sh/uv/guides/migration/pip-to-project/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# pip에서 uv 프로젝트로 마이그레이션하기

이 가이드에서는 `requirements` 파일을 중심으로 하는 `pip`과 `pip-tools` 워크플로를, `pyproject.toml`과
`uv.lock` 파일을 사용하는 uv의 프로젝트 워크플로로 전환하는 방법을 설명합니다.

!!! note

    `pip`과 `pip-tools`에서 uv의 드롭인 인터페이스로 마이그레이션하거나, 이미 `pyproject.toml`을 사용하는 기존
    워크플로에서 마이그레이션하려는 경우, 해당 가이드는 아직 작성되지 않았습니다. 진행 상황은
    [#5200](https://github.com/astral-sh/uv/issues/5200)에서 확인하세요.

먼저 `pip`으로 개발하는 방식을 간단히 살펴본 다음 uv로 마이그레이션하는 방법을 설명합니다.

!!! tip

    생태계에 익숙하다면 [요구 사항 파일 가져오기](#importing-requirements-files) 설명으로 바로 이동해도
    됩니다.

## pip 워크플로 이해하기

### 프로젝트 의존성

프로젝트에서 패키지를 사용하려면 먼저 설치해야 합니다. `pip`은 패키지의 명령형 설치를 지원합니다. 예:

```console
$ pip install fastapi
```

이렇게 하면 `pip`이 설치된 환경에 패키지가 설치됩니다. 이 환경은 가상 환경일 수도 있고, 시스템에 설치된 Python의
전역 환경일 수도 있습니다.

그런 다음 그 패키지가 필요한 Python 스크립트를 실행할 수 있습니다:

```python title="example.py"
import fastapi
```

프로젝트 사이에 패키지가 섞이지 않도록 프로젝트마다 가상 환경을 만드는 것이 모범 사례입니다. 예:

```console
$ python -m venv
$ source .venv/bin/activate
$ pip ...
```

이 주제는 아래의 [프로젝트 환경 절](#project-environments)에서 다시 다룹니다.

### 요구 사항 파일

프로젝트를 다른 사람과 공유할 때는 필요한 모든 패키지를 미리 선언하는 것이 유용합니다. `pip`은 파일에서 요구
사항을 설치하는 것을 지원합니다. 예:

```requirements title="requirements.txt"
fastapi
```

```console
$ pip install -r requirements.txt
```

위에서 `fastapi`는 특정 버전으로 "고정"되어 있지 않습니다. 따라서 프로젝트에서 작업하는 사람마다 서로 다른 버전의
`fastapi`가 설치되어 있을 수 있습니다. `pip-tools`는 이러한 경험을 개선하기 위해 만들어졌습니다.

`pip-tools`를 사용할 때 요구 사항 파일은 프로젝트의 의존성을 지정하기도 하고 의존성을 특정 버전으로 고정하기도
합니다. 둘을 구분하는 데는 파일 확장자를 사용합니다. 예를 들어 `fastapi`와 `pydantic`이 필요하다면
`requirements.in` 파일에 지정합니다:

```requirements title="requirements.in"
fastapi
pydantic>2
```

`pydantic`에는 버전 제약 조건이 있습니다. 즉, `2.0.0`보다 나중의 `pydantic` 버전만 사용할 수 있습니다. 반대로
`fastapi`에는 버전 제약 조건이 없으므로 어떤 버전이든 사용할 수 있습니다.

이 의존성은 `requirements.txt` 파일로 컴파일할 수 있습니다:

```console
$ pip-compile requirements.in -o requirements.txt
```

```requirements title="requirements.txt"
annotated-types==0.7.0
    # via pydantic
anyio==4.8.0
    # via starlette
fastapi==0.115.11
    # via -r requirements.in
idna==3.10
    # via anyio
pydantic==2.10.6
    # via
    #   -r requirements.in
    #   fastapi
pydantic-core==2.27.2
    # via pydantic
sniffio==1.3.1
    # via anyio
starlette==0.46.1
    # via fastapi
typing-extensions==4.12.2
    # via
    #   fastapi
    #   pydantic
    #   pydantic-core
```

여기서는 모든 버전 제약 조건이 _정확한 버전_ 입니다. 각 패키지는 하나의 버전만 사용할 수 있습니다. 위 예제는
`uv pip compile`로 생성했지만 `pip-tools`의 `pip-compile`로 생성할 수도 있습니다.

덜 일반적이지만 `pip freeze`로 `requirements.txt`를 생성할 수도 있습니다. 먼저 입력 의존성을 환경에 설치한 다음
설치된 버전을 내보내는 방식입니다:

```console
$ pip install -r requirements.in
$ pip freeze > requirements.txt
```

```requirements title="requirements.txt"
annotated-types==0.7.0
anyio==4.8.0
fastapi==0.115.11
idna==3.10
pydantic==2.10.6
pydantic-core==2.27.2
sniffio==1.3.1
starlette==0.46.1
typing-extensions==4.12.2
```

의존성을 고정된 버전 집합으로 컴파일한 뒤에는 이 파일들을 버전 관리에 커밋하고 프로젝트와 함께 배포합니다.

그러면 프로젝트를 사용하려는 사람은 요구 사항 파일에서 설치합니다:

```console
$ pip install -r requirements.txt
```

<!--- TODO: Discuss equivalent commands for `uv pip compile` and `pip compile` -->

### 개발 의존성

요구 사항 파일 형식은 한 번에 하나의 의존성 집합만 설명할 수 있습니다. 즉, 개발 의존성과 같은 추가 의존성
_그룹_ 이 있으면 별도의 파일이 필요합니다. 예를 들어 `-dev` 의존성 파일을 만들어 보겠습니다:

```requirements title="requirements-dev.in"
-r requirements.in
-c requirements.txt

pytest
```

`-r requirements.in`으로 기본 요구 사항이 포함되어 있습니다. 이렇게 하면 개발 환경에서 _모든_ 의존성을 함께
고려합니다. `-c requirements.txt`는 `requirements-dev.txt`가 `requirements.txt`와 같은 버전을 사용하도록
패키지 버전을 _제한_ 합니다.

!!! note

    `-r requirements.in`과 `-c requirements.txt`를 모두 사용하는 대신 `-r requirements.txt`를 직접 사용하는
    경우도 흔합니다. 결과로 나오는 패키지 버전에는 차이가 없지만, 두 파일을 모두 사용하면 어떤 의존성이
    _직접_ 의존성이고(`-r requirements.in`으로 표시됨) 어떤 의존성이 _간접_ 의존성인지(`-c requirements.txt`로만
    표시됨) 판단할 수 있는 주석이 생성됩니다.

컴파일된 개발 의존성은 다음과 같습니다:

```requirements title="requirements-dev.txt"
annotated-types==0.7.0
    # via
    #   -c requirements.txt
    #   pydantic
anyio==4.8.0
    # via
    #   -c requirements.txt
    #   starlette
fastapi==0.115.11
    # via
    #   -c requirements.txt
    #   -r requirements.in
idna==3.10
    # via
    #   -c requirements.txt
    #   anyio
iniconfig==2.0.0
    # via pytest
packaging==24.2
    # via pytest
pluggy==1.5.0
    # via pytest
pydantic==2.10.6
    # via
    #   -c requirements.txt
    #   -r requirements.in
    #   fastapi
pydantic-core==2.27.2
    # via
    #   -c requirements.txt
    #   pydantic
pytest==8.3.5
    # via -r requirements-dev.in
sniffio==1.3.1
    # via
    #   -c requirements.txt
    #   anyio
starlette==0.46.1
    # via
    #   -c requirements.txt
    #   fastapi
typing-extensions==4.12.2
    # via
    #   -c requirements.txt
    #   fastapi
    #   pydantic
    #   pydantic-core
```

기본 의존성 파일과 마찬가지로 이 파일도 버전 관리에 커밋하고 프로젝트와 함께 배포합니다. 프로젝트에서 작업하려는
사람은 요구 사항 파일에서 설치합니다:

```console
$ pip install -r requirements-dev.txt
```

### 플랫폼별 의존성

`pip`이나 `pip-tools`로 의존성을 컴파일하면 그 결과는 생성한 플랫폼과 같은 플랫폼에서만 사용할 수 있습니다. 이는
Windows와 macOS처럼 여러 플랫폼에서 사용할 수 있어야 하는 프로젝트에 문제가 됩니다.

예를 들어 간단한 의존성을 살펴보겠습니다:

```requirements title="requirements.in"
tqdm
```

Linux에서는 다음과 같이 컴파일됩니다:

```requirements title="requirements-linux.txt"
tqdm==4.67.1
    # via -r requirements.in
```

반면 Windows에서는 다음과 같이 컴파일됩니다:

```requirements title="requirements-win.txt"
colorama==0.4.6
    # via tqdm
tqdm==4.67.1
    # via -r requirements.in
```

`colorama`는 `tqdm`의 Windows 전용 의존성입니다.

`pip`과 `pip-tools`를 사용할 때는 지원하는 플랫폼마다 요구 사항 lock 파일을 선언해야 합니다.

!!! note

    uv의 리졸버는 한 번에 여러 플랫폼용으로 의존성을 컴파일할 수 있으므로
    (["범용 해결"](../../concepts/resolution.md#universal-resolution) 참조), 모든 플랫폼에 하나의
    `requirements.txt`를 사용할 수 있습니다:

    ```console
    $ uv pip compile --universal requirements.in
    ```

    ```requirements title="requirements.txt"
    colorama==0.4.6 ; sys_platform == 'win32'
        # via tqdm
    tqdm==4.67.1
        # via -r requirements.in
    ```

    이 해결 모드는 `pyproject.toml`과 `uv.lock`을 사용할 때도 쓰입니다.

## uv 프로젝트로 마이그레이션하기

### `pyproject.toml`

`pyproject.toml`은 Python 프로젝트 메타데이터를 위한 표준화된 파일입니다. `requirements.in` 파일을 대체하며,
임의의 프로젝트 의존성 그룹을 표현할 수 있습니다. 또한 빌드 시스템이나 도구 설정 같은 프로젝트의 메타데이터를 한
곳에 모아 둘 수 있습니다.

<!-- TODO: Link to the official docs on this or write more -->

예를 들어 위의 `requirements.in`과 `requirements-dev.in` 파일은 다음과 같은 `pyproject.toml`로 옮길 수
있습니다:

```toml title="pyproject.toml"
[project]
name = "example"
version = "0.0.1"
dependencies = [
    "fastapi",
    "pydantic>2"
]

[dependency-groups]
dev = ["pytest"]
```

이렇게 가져오는 과정을 자동화하는 데 필요한 명령은 아래에서 설명합니다.

### uv lockfile

uv는 lockfile(`uv.lock`)을 사용하여 패키지 버전을 고정합니다. 이 파일의 형식은 uv 고유의 것이므로 uv가 고급
기능을 지원할 수 있습니다. 이 파일은 `requirements.txt` 파일을 대체합니다.

의존성을 추가하면 lockfile이 자동으로 만들어지고 채워지지만, `uv lock`으로 명시적으로 만들 수도 있습니다.

`requirements.txt` 파일과 달리 `uv.lock` 파일은 임의의 의존성 그룹을 표현할 수 있으므로, 개발 의존성을 고정하기
위해 여러 파일을 사용할 필요가 없습니다.

uv lockfile은 항상 [범용](../../concepts/resolution.md#universal-resolution)이므로
[플랫폼별로 의존성을 고정](#platform-specific-dependencies)하기 위해 여러 파일을 사용할 필요가 없습니다. 이렇게
하면 모든 개발자가 컴퓨터에 관계없이 일관되게 고정된 버전의 의존성을 사용할 수 있습니다.

uv lockfile은 [패키지를 특정 인덱스에 고정](../../concepts/indexes.md#pinning-a-package-to-an-index)하는
것과 같은, `requirements.txt` 파일로는 표현할 수 없는 개념도 지원합니다.

!!! tip

    일부 플랫폼에 대해서만 고정하면 된다면
    [`tool.uv.environments`](../../concepts/resolution.md#limited-resolution-environments) 설정을 사용하여
    해결과 lockfile의 범위를 제한하세요.

자세한 내용은 [lockfile](../../concepts/projects/layout.md#the-lockfile) 문서를 참조하세요.

### 요구 사항 파일 가져오기

먼저 `pyproject.toml`이 없다면 만듭니다:

```console
$ uv init
```

그런 다음 요구 사항을 가져오는 가장 쉬운 방법은 `uv add`를 사용하는 것입니다:

```console
$ uv add -r requirements.in
```

하지만 이 전환에는 미묘한 점이 있습니다. 여기서는 패키지를 정확한 버전으로 고정하지 않는 `requirements.in` 파일을
사용했으므로 uv가 이 패키지들의 새 버전을 찾습니다. uv로 전환할 때 의존성 버전이 바뀌지 않도록 이전에
`requirements.txt`에 고정한 버전을 계속 사용하고 싶을 수 있습니다.

해결책은 고정된 버전을 _제약 조건_ 으로 추가하는 것입니다. uv는 `add`에서 이를 사용하여 고정된 버전을 보존하는
것을 지원합니다:

```console
$ uv add -r requirements.in -c requirements.txt
```

`uv.lock` 파일을 만들 때 기존 버전이 유지됩니다.

#### 플랫폼별 제약 조건 가져오기

플랫폼별 의존성을 별도의 파일로 컴파일했더라도 범용 lockfile로 전환할 수 있습니다. 하지만 기존의 플랫폼별
`requirements.txt` 파일을 단순히 `-c`로 제약 조건에 지정할 수는 없습니다. 이 파일들에는 환경을 설명하는 마커가
없어서 충돌이 발생하기 때문입니다.

필요한 마커를 추가하려면 `uv pip compile`로 기존 파일을 변환하세요. 예를 들어 다음과 같은 파일이 있다고
합시다:

```requirements title="requirements-win.txt"
colorama==0.4.6
    # via tqdm
tqdm==4.67.1
    # via -r requirements.in
```

다음과 같이 마커를 추가할 수 있습니다:

```console
$ uv pip compile requirements.in -o requirements-win.txt --python-platform windows --no-strip-markers
```

결과 출력에서 `colorama`에 Windows 마커가 포함되어 있습니다:

```requirements title="requirements-win.txt"
colorama==0.4.6 ; sys_platform == 'win32'
    # via tqdm
tqdm==4.67.1
    # via -r requirements.in
```

`-o`를 사용하면 uv는 가능한 경우 기존 출력 파일과 일치하도록 버전을 제한합니다.

가져와야 할 요구 사항 파일마다 `--python-platform`과 `-o` 값을 `linux`나 `macos` 등으로 바꾸어 다른 플랫폼의
마커를 추가할 수 있습니다.

각 `requirements.txt` 파일을 변환한 다음에는 `uv add`로 의존성을 `pyproject.toml`과 `uv.lock`으로 가져올 수
있습니다:

```console
$ uv add -r requirements.in -c requirements-win.txt -c requirements-linux.txt
```

#### 개발 의존성 파일 가져오기

[개발 의존성](#development-dependencies) 절에서 설명했듯이, 개발용 의존성 그룹을 두는 경우가 흔합니다.

개발 의존성을 가져오려면 `uv add`에 `--dev` 플래그를 사용하세요:

```console
$ uv add --dev -r requirements-dev.in -c requirements-dev.txt
```

`requirements-dev.in`이 `-r`로 부모 `requirements.in`을 포함한다면, 기본 요구 사항이 `dev` 의존성 그룹에
추가되지 않도록 그 부분을 제거해야 합니다. 다음 예제는 `sed`로 `-r`로 시작하는 줄을 제거한 다음 결과를 `uv add`로
파이프합니다:

```console
$ sed '/^-r /d' requirements-dev.in | uv add --dev -r - -c requirements-dev.txt
```

`dev` 의존성 그룹 외에도 uv는 임의의 그룹 이름을 지원합니다. 예를 들어 문서를 빌드하는 전용 의존성 집합도 있다면
이를 `docs` 그룹으로 가져올 수 있습니다:

```console
$ uv add -r requirements-docs.in -c requirements-docs.txt --group docs
```

#### 의존성 소스 가져오기

다음과 같이 로컬 경로나 Git 저장소에 대한 요구 사항을 가져올 때:

```requirements title="requirements.in"
./path-dep
-e ./editable-path-dep
git-dep @ git+https://github.com/astral-sh/git-dep
```

uv는 이를 `pyproject.toml`의 `[tool.uv.sources]` 테이블에 있는
[의존성 소스](../../concepts/projects/dependencies.md#dependency-sources)로 매핑합니다:

```toml title="pyproject.toml"
[project]
dependencies = [
    "path-dep",
    "editable-path-dep",
    "git-dep",
]

[tool.uv.sources]
path-dep = { path = "./path-dep" }
editable-path-dep = { path = "./editable-path-dep", editable = true }
git-dep = { git = "https://github.com/astral-sh/git-dep" }
```

### 프로젝트 환경

`pip`과 달리 uv는 "활성" 가상 환경이라는 개념을 중심으로 하지 않습니다. 대신 uv는 각 프로젝트의 `.venv` 디렉터리에
있는 전용 가상 환경을 사용합니다. 이 환경은 자동으로 관리되므로 `uv add` 같은 명령을 실행하면 환경이 프로젝트의
의존성과 동기화됩니다.

환경에서 명령을 실행하는 권장 방법은 `uv run`을 사용하는 것입니다. 예:

```console
$ uv run pytest
```

`uv run`을 호출할 때마다 uv는 먼저 lockfile이 `pyproject.toml`과 일치하는 최신 상태인지, 환경이 lockfile과
일치하는 최신 상태인지 확인하여 수동으로 개입하지 않아도 프로젝트를 동기화된 상태로 유지합니다. `uv run`은 일관되고
고정된 환경에서 명령이 실행되도록 보장합니다.

에디터에서 사용하는 경우 등에는 `uv sync`로 프로젝트 환경을 명시적으로 만들 수도 있습니다.

!!! note

    프로젝트 안에서 uv는 기본적으로 프로젝트 디렉터리의 `.venv`를 우선하며, `VIRTUAL_ENV` 변수로 선언된 활성 환경은
    무시합니다. `--active` 플래그를 지정하면 활성 환경을 사용할 수 있습니다.

자세한 내용은 [프로젝트 환경](../../concepts/projects/layout.md#the-project-environment) 문서를
참조하세요.

## 다음 단계

이제 uv로 마이그레이션했으니 [프로젝트 개념](../../concepts/projects/index.md) 페이지에서 uv 프로젝트를 더
자세히 알아보세요.
