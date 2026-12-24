<!-- 원문: https://docs.pytest.org/en/stable/reference/customize.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 설정

## 명령줄 옵션과 설정 파일 설정

일반 도움말 옵션을 사용하면 명령줄 옵션과 설정 옵션에 대한 도움말을 볼 수 있습니다.

```bash
pytest -h   # prints options _and_ config file settings
```

설치된 플러그인이 등록한 명령줄 및 설정 파일 설정이 표시됩니다.

## 설정 파일 형식

많은 [pytest 설정](reference.md#ini-options-ref)은 *설정 파일*에서 설정할 수 있으며, 관례상 저장소의 루트 디렉터리에 둡니다.

pytest가 지원하는 설정 파일의 간단한 예는 다음과 같습니다.

### pytest.toml

버전 9.0에 추가.

`pytest.toml` 파일은 비어 있더라도 다른 파일보다 우선합니다.

또는 숨김 버전인 `.pytest.toml`을 사용할 수 있습니다.

toml

```toml
# pytest.toml or .pytest.toml
[pytest]
minversion = "9.0"
addopts = ["-ra", "-q"]
testpaths = [
    "tests",
    "integration",
]
```

### pytest.ini

`pytest.ini` 파일은 비어 있더라도 (`pytest.toml`과 `.pytest.toml`을 제외한) 다른 파일보다 우선합니다.

또는 숨김 버전인 `.pytest.ini`를 사용할 수 있습니다.

ini

```ini
# pytest.ini or .pytest.ini
[pytest]
minversion = 6.0
addopts = -ra -q
testpaths =
    tests
    integration
```

### pyproject.toml

버전 6.0에 추가.

버전 9.0에서 변경.

`pyproject.toml` 파일을 설정에 사용할 수 있습니다.

tomlini

네이티브 TOML 타입을 활용하려면 `[tool.pytest]`를 사용하세요(pytest 9.0부터 지원).

```toml
# pyproject.toml
[tool.pytest]
minversion = "9.0"
addopts = ["-ra", "-q"]
testpaths = [
    "tests",
    "integration",
]
```

INI 스타일 설정에는 `[tool.pytest.ini_options]`를 사용하세요(pytest 6.0부터 지원).

```toml
# pyproject.toml
[tool.pytest.ini_options]
minversion = "6.0"
addopts = "-ra -q"
testpaths = [
    "tests",
    "integration",
]
```

아직 6.0보다 오래된 pytest 버전을 실행하는 프로젝트라면 `pytest.ini`나 `tox.ini`에도 `minversion`을 유지하세요. 그런 버전은 `pyproject.toml`을 읽지 않습니다.

### tox.ini

`tox.ini` 파일은 [tox](https://tox.readthedocs.io) 프로젝트의 설정 파일이며, `[pytest]` 섹션이 있으면 pytest 설정을 담는 데도 사용할 수 있습니다.

ini

```ini
# tox.ini
[pytest]
minversion = 6.0
addopts = -ra -q
testpaths =
    tests
    integration
```

### setup.cfg

`setup.cfg` 파일은 범용 설정 파일로, 원래 (지금은 사용 중단된) `distutils`와 [setuptools](https://setuptools.pypa.io/en/stable/userguide/declarative_config.html "(setuptools에서)")에서 사용했습니다. `[tool:pytest]` 섹션이 있으면 pytest 설정을 담는 데도 사용할 수 있습니다.

ini

```ini
# setup.cfg
[tool:pytest]
minversion = 6.0
addopts = -ra -q
testpaths =
    tests
    integration
```

경고

매우 간단한 사용 사례가 아니라면 `setup.cfg` 사용은 권장하지 않습니다. `.cfg` 파일은 `pytest.ini`, `tox.ini`와 다른 파서를 사용하므로 추적하기 어려운 문제를 일으킬 수 있습니다. 가능하면 `pytest.ini`, `tox.ini`나 `pyproject.toml`에 pytest 설정을 두는 것을 권장합니다.

## 초기화: rootdir과 configfile 결정하기

pytest는 테스트를 실행할 때마다 명령줄 인수(지정한 테스트 파일, 경로)와 설정 파일의 존재 여부에 따라 `rootdir`을 결정합니다. 결정된 `rootdir`과 `configfile`은 시작할 때 pytest 헤더의 일부로 출력됩니다.

`pytest`가 `rootdir`을 사용하는 용도를 요약하면 다음과 같습니다.

- 수집 중에 *nodeid*를 만듭니다. 각 테스트에는 고유한 *nodeid*가 할당되며, 이는 `rootdir`을 기준으로 하고 전체 경로, 클래스 이름, 함수 이름, (있는 경우) 매개변수화를 반영합니다.
- 플러그인이 프로젝트/테스트 실행별 정보를 저장하는 안정적인 위치로 사용합니다. 예를 들어 내부 [cache](../how-to/cache.md#cache) 플러그인은 `rootdir`에 `.pytest_cache` 하위 디렉터리를 만들어 테스트 실행 간 상태를 저장합니다.

`rootdir`은 `sys.path`/`PYTHONPATH`를 수정하거나 모듈을 임포트하는 방식에 영향을 주는 데 사용되지 **않습니다**. 자세한 내용은 [pytest 임포트 메커니즘과 sys.path/PYTHONPATH](../explanation/pythonpath.md#pythonpath)를 참고하세요.

[`--rootdir=path`](reference.md#cmdoption-rootdir) 명령줄 옵션을 사용하면 특정 디렉터리를 강제로 지정할 수 있습니다. 다른 명령줄 옵션과 달리 `--rootdir`은 설정 파일 안의 [`addopts`](reference.md#confval-addopts)와 함께 사용할 수 없습니다. `rootdir`은 설정 파일을 *찾는* 데 이미 사용되기 때문입니다.

### `rootdir` 찾기

`args`에서 rootdir을 찾는 알고리즘은 다음과 같습니다.

- 명령줄에 [`-c`](reference.md#cmdoption-c)를 전달하면 이를 설정 파일로 사용하고 그 디렉터리를 `rootdir`로 사용합니다.
- 지정한 `args` 중 파일 시스템에 존재하는 경로로 인식되는 것들의 공통 상위 디렉터리를 결정합니다. 그런 경로가 없으면 공통 상위 디렉터리는 현재 작업 디렉터리로 설정됩니다.
- 공통 상위 디렉터리와 그 위쪽에서 `pytest.toml`, `.pytest.toml`, `pytest.ini`, `.pytest.ini`, `pyproject.toml`, `tox.ini`, `setup.cfg` 파일을 찾습니다. 일치하는 것이 있으면 그 파일이 `configfile`이 되고 그 디렉터리가 `rootdir`이 됩니다.
- 설정 파일을 찾지 못하면 공통 상위 디렉터리에서 위쪽으로 `setup.py`를 찾아 `rootdir`을 결정합니다.
- `setup.py`를 찾지 못하면 지정한 각 `args`와 그 위쪽에서 `pytest.toml`, `.pytest.toml`, `pytest.ini`, `.pytest.ini`, `pyproject.toml`, `tox.ini`, `setup.cfg`를 찾습니다. 일치하는 것이 있으면 그 파일이 `configfile`이 되고 그 디렉터리가 `rootdir`이 됩니다.
- `configfile`을 찾지 못했고 설정 인수도 전달하지 않았다면 이미 결정된 공통 상위 디렉터리를 루트 디렉터리로 사용합니다. 따라서 패키지의 일부가 아니고 특별한 설정 파일도 없는 구조에서도 pytest를 사용할 수 있습니다.

`args`를 지정하지 않으면 pytest는 현재 작업 디렉터리 아래의 테스트를 수집하고 거기서부터 `rootdir` 결정도 시작합니다.

파일은 다음 조건을 충족할 때만 설정 파일로 일치합니다.

- `pytest.toml`: 비어 있더라도 항상 일치하며 가장 높은 우선순위를 가집니다.
- `pytest.ini`: 비어 있더라도 항상 일치하며 (`pytest.toml`과 `.pytest.toml` 다음으로) 우선합니다.
- `pyproject.toml`: `[tool.pytest]` 또는 `[tool.pytest.ini_options]` 테이블이 있어야 합니다.
- `tox.ini`: `[pytest]` 섹션이 있어야 합니다.
- `setup.cfg`: `[tool:pytest]` 섹션이 있어야 합니다.

마지막으로, 다른 일치 항목을 찾지 못하면 `pyproject.toml` 파일이 `configfile`로 간주됩니다. 이 경우 `[tool.pytest]` 테이블(버전 `9.0`부터)이나 `[tool.pytest.ini_options]` 테이블(버전 `8.1`부터)이 없더라도 마찬가지입니다.

파일은 위 순서대로 고려합니다. 여러 `configfiles` 후보의 옵션은 절대 병합되지 않으며, 처음으로 일치한 파일이 사용됩니다.

설정 파일은 `rootpath`의 값도 결정합니다.

이후 [`Config`](reference.md#pytest.Config "pytest.Config") 객체(훅이나 [`pytestconfig`](reference.md#std-fixture-pytestconfig) 픽스처를 통해 접근 가능)에는 다음 어트리뷰트가 있습니다.

- [`config.rootpath`](reference.md#pytest.Config.rootpath "pytest.Config.rootpath"): 결정된 루트 디렉터리이며 반드시 존재합니다. 테스트 주소(“nodeid”)를 만드는 기준 디렉터리로 사용되며, 플러그인이 테스트 실행별 정보를 저장하는 데도 사용할 수 있습니다.
- [`config.inipath`](reference.md#pytest.Config.inipath "pytest.Config.inipath"): 결정된 `configfile`이며 `None`일 수 있습니다(역사적인 이유로 이름이 `inipath`입니다).

버전 6.1에 추가: `config.rootpath`와 `config.inipath` 프로퍼티. 이들은 타입이 `py.path.local`인 이전의 `config.rootdir`과 `config.inifile`의 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 버전이며, 이전 것들도 하위 호환성을 위해 여전히 존재합니다.

예제:

```bash
pytest path/to/testdir path/other/
```

위 명령은 공통 상위 디렉터리를 `path`로 결정한 다음, 다음과 같이 설정 파일을 확인합니다.

```text
# first look for path/pytest.toml
path/pytest.toml
path/pytest.ini
path/pyproject.toml  # must contain a [tool.pytest] table to match
path/tox.ini         # must contain [pytest] section to match
path/setup.cfg       # must contain [tool:pytest] section to match
pytest.toml
pytest.ini
... # all the way up to the root

# now look for setup.py
path/setup.py
setup.py
... # all the way up to the root
```

경고

사용자 지정 pytest 플러그인의 명령줄 인수에는 `pytest --log-output ../../test.log args`처럼 경로가 포함될 수 있습니다. 이 경우 `args`가 필수이며, 그렇지 않으면 pytest는 test.log의 디렉터리를 rootdir 결정에 사용합니다([#1435](https://github.com/pytest-dev/pytest/issues/1435)도 참고). 현재 작업 디렉터리를 가리키는 점 `.`도 사용할 수 있습니다.

## 내장 설정 파일 옵션

옵션의 전체 목록은 [레퍼런스 문서](reference.md#ini-options-ref)를 참고하세요.

## 구문 강조 테마 사용자 지정

pytest가 사용하는 구문 강조 테마는 두 환경 변수로 사용자 지정할 수 있습니다.

- [`PYTEST_THEME`](reference.md#envvar-PYTEST_THEME)은 사용할 [pygment 스타일](https://pygments.org/docs/styles/)을 설정합니다.
- [`PYTEST_THEME_MODE`](reference.md#envvar-PYTEST_THEME_MODE)는 이 스타일을 *light* 또는 *dark*로 설정합니다.
