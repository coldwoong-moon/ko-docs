<!-- 원문: https://docs.pytest.org/en/stable/explanation/goodpractices.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 좋은 통합 관행

## 가상 환경에 패키지 설치하기

개발할 때는 애플리케이션과 그 의존성, 그리고 `pytest` 패키지 자체를 가상 환경에 설치하는 것을 권장합니다. 이렇게 하면 코드와 의존성이 시스템 Python 설치와 격리됩니다.

참고

최근의 Debian, Ubuntu, Fedora 릴리스 같은 많은 시스템은 가상 환경 밖에서 `pip install`을 그냥 실행하면 `error: externally-managed-environment`와 함께 거부합니다([**PEP 668**](https://peps.python.org/pep-0668/) 참고). 운영 체제의 도구를 망가뜨릴 수 있는 `--break-system-packages`로 이를 우회하지 말고 가상 환경을 만드세요.

[Packaging Python Projects](https://packaging.python.org/en/latest/tutorials/packaging-projects.html "(packaging에서)")에 설명된 대로 저장소의 루트에 `pyproject.toml` 파일을 만듭니다. 처음 몇 줄은 다음과 같아야 합니다.

```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "PACKAGENAME"
version = "PACKAGEVERSION"

[dependency-groups]
dev = ["pytest"]
```

여기서 `PACKAGENAME`과 `PACKAGEVERSION`은 각각 패키지의 이름과 버전입니다. `dev` [의존성 그룹](https://packaging.python.org/en/latest/specifications/dependency-groups.html "(packaging에서)")에는 `pytest`처럼 개발에 필요한 도구를 나열합니다.

그런 다음 같은 디렉터리에서 다음을 실행해 가상 환경을 만들고 `dev` 그룹과 함께 패키지를 “편집 가능” 모드로 설치할 수 있습니다.

venv + pipuvvirtualenv

[`venv`](../../python/library/venv.md#module-venv "(python에서)")와 [pip](https://pip.pypa.io/en/stable/index.html "(pip에서)")을 사용합니다(`pip install --group`에는 pip 25.1 이상이 필요합니다).

```bash
python3 -m venv .venv
source .venv/bin/activate   # on Windows: .venv\Scripts\activate
pip install -e . --group dev
pytest
```

[uv](https://docs.astral.sh/uv/)는 `.venv`를 만들고, 패키지를 편집 가능 모드로 설치하며, 기본적으로 `dev` 그룹을 설치합니다.

```bash
uv sync
uv run pytest
```

[`venv`](../../python/library/venv.md#module-venv "(python에서)")와 같지만 [virtualenv](https://virtualenv.pypa.io/en/stable/index.html "(virtualenv에서)")가 환경을 만듭니다.

```bash
virtualenv .venv
source .venv/bin/activate   # on Windows: .venv\Scripts\activate
pip install -e . --group dev
pytest
```

이렇게 하면 소스 코드(테스트와 애플리케이션 모두)를 변경하고 원할 때마다 테스트를 다시 실행할 수 있습니다.

### 운영 체제의 pytest 사용하기

일부 프로젝트는 의도적으로 운영 체제가 제공하는 `pytest`를 사용합니다. 예를 들어 배포판이 직접 빌드하고 패키징하는 소프트웨어를 테스트하거나, 테스트 스위트에서 `pytest`를 명령으로 사용할 수 있기만 하면 되는 경우입니다. 이런 경우에는 시스템 Python에 `pip`으로 설치하지 말고 시스템 패키지 관리자로 `pytest`를 설치하세요(예: `apt install python3-pytest` 또는 `dnf install python3-pytest`). 그러면 배포판이 제공하는 버전이 설치되며, 최신 릴리스보다 오래된 버전일 수 있습니다.

## Python 테스트 탐색 규약

`pytest`는 다음과 같은 표준 테스트 탐색을 구현합니다.

- 인수를 지정하지 않으면 (설정되어 있는 경우) [`testpaths`](../reference/reference.md#confval-testpaths)나 현재 디렉터리에서 수집을 시작합니다. 또는 디렉터리, 파일 이름, 노드 id를 어떤 조합으로든 명령줄 인수로 사용할 수 있습니다.
- [`norecursedirs`](../reference/reference.md#confval-norecursedirs)와 일치하지 않는 한 디렉터리 안으로 재귀적으로 들어갑니다.
- 이 디렉터리들에서 `test_*.py` 또는 `*_test.py` 파일을 찾아 [테스트 패키지 이름](#test-package-name)으로 임포트합니다.
- 이 파일들에서 다음 테스트 항목을 수집합니다.

  - 클래스 밖에 있고 `test`로 시작하는 테스트 함수나 메서드.
  - `Test`로 시작하는 테스트 클래스(`__init__` 메서드가 없는 것) 안에 있고 `test`로 시작하는 테스트 함수나 메서드. `@staticmethod`와 `@classmethods`로 데코레이트한 메서드도 대상입니다.

테스트 탐색을 사용자 지정하는 방법의 예제는 [표준 (Python) 테스트 탐색 변경하기](../example/pythoncollection.md)를 참고하세요.

Python 모듈 안에서 `pytest`는 표준 [unittest.TestCase](../how-to/unittest.md#unittest-testcase) 상속 기법을 사용하는 테스트도 탐색합니다.

## 테스트 배치 구조 선택하기

`pytest`는 흔히 쓰이는 두 가지 테스트 배치 구조를 지원합니다.

### 애플리케이션 코드 밖에 테스트 두기

기능 테스트가 많거나 다른 이유로 테스트를 실제 애플리케이션 코드와 분리하고 싶다면(대개 좋은 생각입니다), 실제 애플리케이션 코드 밖의 별도 디렉터리에 테스트를 두는 것이 유용할 수 있습니다.

```text
pyproject.toml
src/
    mypkg/
        __init__.py
        app.py
        view.py
tests/
    test_app.py
    test_view.py
    ...
```

이 구조의 이점은 다음과 같습니다.

- `pip install .`을 실행한 뒤 설치된 버전에 대해 테스트를 실행할 수 있습니다.
- `pip install --editable .`을 실행한 뒤 편집 가능 설치를 사용해 로컬 사본에 대해 테스트를 실행할 수 있습니다.

새 프로젝트에는 `importlib` [임포트 모드](pythonpath.md#import-modes)를 권장합니다(자세한 설명은 [which-import-mode](#which-import-mode) 참고). 이렇게 하려면 설정 파일에 다음을 추가합니다.

```toml
# content of pytest.toml
[pytest]
addopts = ["--import-mode=importlib"]
```

일반적으로, 특히 기본 임포트 모드인 `prepend`를 사용한다면 `src` 레이아웃을 사용하는 것을 **강력히** 권장합니다. 이 구조에서는 애플리케이션 루트 패키지가 루트의 하위 디렉터리, 즉 `mypkg` 대신 `src/mypkg/`에 있습니다.

이 레이아웃은 흔히 빠지는 많은 함정을 막아 주고 여러 이점이 있습니다. 자세한 내용은 Ionel Cristian Mărieș의 훌륭한 [블로그 글](https://blog.ionelmc.ro/2014/05/25/python-packaging/#the-structure>)에 더 잘 설명되어 있습니다.

참고

편집 가능 설치를 사용하지 않고 위와 같은 `src` 레이아웃을 사용한다면, 로컬 사본에 대해 직접 테스트를 실행하기 위해 Python의 모듈 파일 검색 경로를 확장해야 합니다. `PYTHONPATH` 환경 변수를 설정해 임시로 할 수 있습니다.

```bash
PYTHONPATH=src pytest
```

또는 [`pythonpath`](../reference/reference.md#confval-pythonpath) 설정 변수를 사용해 설정 파일에 다음을 추가하면 영구적으로 적용할 수 있습니다.

tomlini

```toml
[pytest]
pythonpath = ["src"]
```

```ini
[pytest]
pythonpath = src
```

참고

편집 가능 설치를 사용하지 않고 `src` 레이아웃도 사용하지 않는다면(`mypkg`가 루트 디렉터리에 바로 있는 경우), Python이 기본적으로 현재 디렉터리를 `sys.path`에 넣어 패키지를 임포트할 수 있다는 점을 이용해 `python -m pytest`를 실행하면 로컬 사본에 대해 직접 테스트를 실행할 수 있습니다.

`pytest`를 호출하는 것과 `python -m pytest`를 호출하는 것의 차이에 대한 자세한 내용은 [pytest와 python -m pytest 호출 비교](pythonpath.md#pytest-vs-python-m-pytest)를 참고하세요.

더 보기

**[src layout vs flat layout](https://packaging.python.org/en/latest/discussions/src-layout-vs-flat-layout.html "(packaging에서)")**
  Python Packaging User Guide에서는 `src` 레이아웃과 `flat` 레이아웃의 장단점을 논의합니다.

### 애플리케이션 코드의 일부로 테스트 두기

테스트와 애플리케이션 모듈 사이에 직접적인 관계가 있고 테스트를 애플리케이션과 함께 배포하고 싶다면, 테스트 디렉터리를 애플리케이션 패키지 안에 넣는 것이 유용합니다.

```text
pyproject.toml
[src/]mypkg/
    __init__.py
    app.py
    view.py
    tests/
        __init__.py
        test_app.py
        test_view.py
        ...
```

이 방식에서는 [`--pyargs`](../reference/reference.md#cmdoption-pyargs) 옵션을 사용해 테스트를 쉽게 실행할 수 있습니다.

```bash
pytest --pyargs mypkg
```

`pytest`는 `mypkg`가 설치된 곳을 찾아 거기서 테스트를 수집합니다.

이 레이아웃은 앞 절에서 언급한 `src` 레이아웃과도 함께 사용할 수 있습니다.

참고

애플리케이션에 네임스페이스 패키지(PEP420)를 사용할 수 있지만, pytest는 여전히 `__init__.py` 파일이 있는지에 따라 [테스트 패키지 이름](#test-package-name)을 결정합니다. 위에서 권장한 두 파일 시스템 레이아웃 중 하나를 사용하면서 디렉터리에서 `__init__.py` 파일을 빼더라도 그대로 동작할 것입니다. 하지만 “안에 넣은 테스트”에서는 애플리케이션 코드에 접근할 때 절대 임포트를 사용해야 합니다.

참고

`prepend`와 `append` 임포트 모드에서 pytest는 파일 시스템을 재귀적으로 탐색하다가 `"a/b/test_module.py"` 테스트 파일을 찾으면 다음과 같이 임포트 이름을 결정합니다.

- `basedir`을 결정합니다. 이는 (루트 쪽으로) “위로” 올라가면서 `__init__.py`가 없는 첫 번째 디렉터리입니다. 예를 들어 `a`와 `b` 모두 `__init__.py` 파일을 포함하고 있으면 `a`의 상위 디렉터리가 `basedir`이 됩니다.
- `sys.path.insert(0, basedir)`을 수행해 테스트 모듈을 정규화된 전체 임포트 이름으로 임포트할 수 있게 합니다.
- `import a.b.test_module`을 수행합니다. 여기서 경로는 경로 구분자 `/`를 “.” 문자로 바꿔 결정합니다. 즉 디렉터리와 파일 이름이 임포트 이름에 직접 대응하는 규약을 따라야 합니다.

다소 발전된 이 임포트 기법을 쓰는 이유는, 큰 프로젝트에서는 여러 테스트 모듈이 서로 임포트할 수 있으므로 표준적인 임포트 이름을 도출하면 테스트 모듈이 두 번 임포트되는 것 같은 뜻밖의 일을 피하는 데 도움이 되기 때문입니다.

[`--import-mode=importlib`](../reference/reference.md#cmdoption-import-mode)을 사용하면 pytest가 `sys.path`를 변경할 필요가 없으므로 상황이 덜 복잡해지고 뜻밖의 일이 훨씬 줄어듭니다.

### 임포트 모드 선택하기

역사적인 이유로 pytest는 새 프로젝트에 권장하는 `importlib` 임포트 모드 대신 `prepend` [임포트 모드](pythonpath.md#import-modes)를 기본값으로 사용합니다. 권장하는 이유는 `prepend` 모드의 동작 방식에 있습니다.

전체 패키지 이름을 도출할 패키지가 없으므로 `pytest`는 테스트 파일을 *최상위* 모듈로 임포트합니다. 첫 번째 예제([src 레이아웃](#src-layout))의 테스트 파일은 `tests/`를 `sys.path`에 추가하는 방식으로 `test_app`과 `test_view` 최상위 모듈로 임포트됩니다.

이 때문에 임포트 모드 `importlib`에 비해 단점이 생깁니다. 테스트 파일에 **고유한 이름**이 있어야 합니다.

같은 이름의 테스트 모듈이 필요하다면, 우회 방법으로 `tests` 디렉터리와 하위 디렉터리에 `__init__.py` 파일을 추가해 패키지로 만들 수 있습니다.

```text
pyproject.toml
mypkg/
    ...
tests/
    __init__.py
    foo/
        __init__.py
        test_view.py
    bar/
        __init__.py
        test_view.py
```

이제 pytest는 모듈을 `tests.foo.test_view`와 `tests.bar.test_view`로 로드하므로 같은 이름의 모듈을 둘 수 있습니다. 하지만 이제 미묘한 문제가 생깁니다. `tests` 디렉터리에서 테스트 모듈을 로드하기 위해 pytest가 저장소의 루트를 `sys.path` 앞에 추가하는데, 그 부작용으로 이제 `mypkg`도 임포트할 수 있게 됩니다.

[tox](#tox) 같은 도구로 가상 환경에서 패키지를 테스트하는 경우 이는 문제가 됩니다. 저장소의 로컬 코드가 아니라 패키지의 *설치된* 버전을 테스트하고 싶기 때문입니다.

`importlib` 임포트 모드에는 위의 단점이 전혀 없습니다. 테스트 모듈을 임포트할 때 `sys.path`를 변경하지 않기 때문입니다.

## tox

작업을 마치고 실제 패키지가 모든 테스트를 통과하는지 확인하고 싶다면, virtualenv 테스트 자동화 도구인 [tox](https://tox.wiki/en/stable/index.html "(tox에서)")를 살펴보는 것이 좋습니다. `tox`는 미리 정의한 의존성으로 virtualenv 환경을 설정한 다음, 미리 설정한 테스트 명령을 옵션과 함께 실행하도록 도와줍니다. 소스 코드 체크아웃이 아니라 설치된 패키지에 대해 테스트를 실행하므로 패키징 결함을 발견하는 데 도움이 됩니다.

## setuptools로 실행하지 마세요

setuptools와의 통합은 **권장하지 않습니다**. 즉 `python setup.py test`나 `pytest-runner`를 사용하지 말아야 하며, 앞으로 동작하지 않을 수도 있습니다.

이 방식은 setuptools의 사용 중단된 기능에 의존하고 pip의 보안 메커니즘을 깨뜨리는 기능을 이용하므로 사용 중단되었습니다. 예를 들어 ‘setup_requires’와 ‘tests_require’는 `pip --require-hashes`를 우회합니다. 자세한 내용과 마이그레이션 방법은 [pytest-runner 공지](https://github.com/pytest-dev/pytest-runner#deprecation-notice)를 참고하세요. [pypa/setuptools#1684](https://github.com/pypa/setuptools/issues/1684)도 참고하세요.

setuptools는 [test 명령을 제거](https://github.com/pypa/setuptools/issues/931)할 계획입니다.

## flake8-pytest-style로 검사하기

프로젝트에서 pytest를 올바르게 사용하고 있는지 확인하는 데 [flake8-pytest-style](https://github.com/m-burst/flake8-pytest-style) flake8 플러그인을 사용하는 것이 도움이 될 수 있습니다.

flake8-pytest-style은 픽스처, 테스트 함수 이름, 마커의 잘못된 사용처럼 pytest 코드에서 흔한 실수와 코딩 스타일 위반을 검사합니다. 이 플러그인을 사용하면 이런 오류를 개발 과정 초기에 발견하고 pytest 코드를 일관되고 유지보수하기 쉽게 유지할 수 있습니다.

flake8-pytest-style이 감지하는 린트 목록은 [PyPI 페이지](https://pypi.org/project/flake8-pytest-style/)에서 볼 수 있습니다.

참고

flake8-pytest-style은 공식 pytest 프로젝트가 아닙니다. 일부 규칙은 `@pytest.fixture` 대신 `@pytest.fixture()`를 사용하는 것처럼 특정 스타일을 강제하지만, 선호하는 스타일에 맞게 플러그인을 설정할 수 있습니다.

## pytest의 엄격 모드 사용하기

버전 9.0에 추가.

pytest에는 동작을 더 엄격하게 만드는 설정 옵션이 여러 개 있습니다. 이 옵션들은 호환성이나 다른 이유로 기본적으로 꺼져 있지만, 가능하면 활성화하는 것이 좋습니다.

[`strict`](../reference/reference.md#confval-strict) 설정 옵션을 설정하면 모든 엄격성 옵션을 한 번에 활성화할 수 있습니다.

tomlini

```toml
[pytest]
strict = true
```

```ini
[pytest]
strict = true
```

이 옵션이 활성화하는 옵션과 그 효과는 [`strict`](../reference/reference.md#confval-strict) 문서를 참고하세요.

앞으로 pytest에 새로운 엄격성 옵션이 추가되면 엄격 모드에서는 그 옵션도 활성화됩니다. 따라서 고정(pin/lock)된 버전의 pytest를 사용하거나, 새로운 엄격성 옵션이 추가되는 대로 적극적으로 받아들이려는 경우에만 엄격 모드를 활성화해야 합니다. 새 옵션을 자동으로 적용하고 싶지 않다면 옵션을 개별적으로 활성화할 수 있습니다.

tomlini

```toml
[pytest]
strict_config = true
strict_markers = true
strict_parametrization_ids = true
strict_xfail = true
```

```ini
[pytest]
strict_config = true
strict_markers = true
strict_parametrization_ids = true
strict_xfail = true
```

엄격 모드를 사용하고 싶지만 특정 옵션 때문에 곤란하다면 그 옵션만 개별적으로 끌 수 있습니다.

tomlini

```toml
[pytest]
strict = true
strict_parametrization_ids = false
```

```ini
[pytest]
strict = true
strict_parametrization_ids = false
```
