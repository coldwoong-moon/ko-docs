<!-- 원문: https://docs.pytest.org/en/stable/how-to/writing_plugins.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 플러그인 작성하기

자신의 프로젝트에서 사용할 [로컬 conftest 플러그인](#local-conftest-plugins)이나, 서드파티 프로젝트를 포함한 여러 프로젝트에서 사용할 수 있는 [pip으로 설치할 수 있는 플러그인](#pip-installable-plugins)을 쉽게 구현할 수 있습니다. 플러그인을 작성하지 않고 사용하기만 하려면 [플러그인을 설치하고 사용하는 방법](plugins.md#using-plugins)을 참고하세요.

플러그인에는 하나 이상의 훅 함수가 들어 있습니다. [훅 작성하기](writing_hook_functions.md#writinghooks)에서는 훅 함수를 직접 작성하는 기본 방법과 세부 사항을 설명합니다. `pytest`는 다음 플러그인의 [잘 정의된 훅](../reference/reference.md#hook-reference)을 호출해 설정, 수집, 실행, 보고의 모든 측면을 구현합니다.

- 내장 플러그인: pytest의 내부 `_pytest` 디렉터리에서 로드합니다.
- [외부 플러그인](plugins.md#extplugins): 패키징 메타데이터의 [엔트리 포인트](#pip-installable-plugins)를 통해 탐색되는 설치된 서드파티 모듈
- [conftest.py plugins](#conftest-py-plugins): 테스트 디렉터리에서 자동으로 탐색되는 모듈

원칙적으로 각 훅 호출은 `1:N` Python 함수 호출입니다. 여기서 `N`은 주어진 명세에 대해 등록된 구현 함수의 수입니다. 모든 명세와 구현은 `pytest_` 접두사 명명 규칙을 따르므로 쉽게 구별하고 찾을 수 있습니다.

## 도구 시작 시 플러그인 탐색 순서

`pytest`는 도구가 시작될 때 다음과 같은 방식으로 플러그인 모듈을 로드합니다.

1. 명령줄에서 `-p no:name` 옵션을 찾아 그 플러그인이 로드되지 않게 *차단*합니다(내장 플러그인도 이 방법으로 차단할 수 있습니다). 이는 일반적인 명령줄 파싱보다 먼저 이루어집니다.
2. 모든 내장 플러그인을 로드합니다.
3. 명령줄에서 `-p name` 옵션을 찾아 지정한 플러그인을 로드합니다. 이는 일반적인 명령줄 파싱보다 먼저 이루어집니다.
4. [`PYTEST_DISABLE_PLUGIN_AUTOLOAD`](../reference/reference.md#envvar-PYTEST_DISABLE_PLUGIN_AUTOLOAD) 환경 변수가 설정되어 있지 않으면, 설치된 서드파티 패키지의 [엔트리 포인트](#pip-installable-plugins)로 등록된 모든 플러그인을 로드합니다.
5. [`PYTEST_PLUGINS`](../reference/reference.md#envvar-PYTEST_PLUGINS) 환경 변수로 지정한 모든 플러그인을 로드합니다.
6. 모든 “초기” `conftest.py` 파일을 로드합니다.

   - 테스트 경로를 결정합니다. 명령줄에 지정한 경로를 사용하고, 없으면 [`testpaths`](../reference/reference.md#confval-testpaths)가 정의되어 있고 rootdir에서 실행하는 경우 그 값을 사용하며, 그렇지 않으면 현재 디렉터리를 사용합니다.
   - 각 테스트 경로에 대해, 테스트 경로의 디렉터리 부분을 기준으로 `conftest.py`와 `test*/conftest.py`가 있으면 로드합니다. `conftest.py` 파일을 로드하기 전에 [`--confcutdir`](../reference/reference.md#cmdoption-confcutdir) 한계까지 상위 디렉터리의 `conftest.py` 파일을 로드합니다. `--confcutdir`을 지정하지 않으면 한계는 설정 파일이 있는 디렉터리이고, 설정 파일을 찾지 못하면 [rootdir](../reference/customize.md#rootdir)이 기본값입니다. `conftest.py` 파일을 로드한 뒤에는 [`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins) 변수가 있으면 여기에 지정된 모든 플러그인을 재귀적으로 로드합니다.

## conftest.py: 디렉터리별 로컬 플러그인

로컬 `conftest.py` 플러그인에는 디렉터리별 훅 구현이 들어 있습니다. 세션과 테스트 실행 활동은 파일 시스템의 루트에 더 가까운 `conftest.py` 파일에 정의된 모든 훅을 호출합니다. 다음은 `pytest_runtest_setup` 훅을 구현해 `a` 하위 디렉터리의 테스트에서는 호출되지만 다른 디렉터리에서는 호출되지 않게 하는 예입니다:

```python
a/conftest.py:
    def pytest_runtest_setup(item):
        # called for running each test in 'a' directory
        print("setting up", item)

a/test_sub.py:
    def test_sub():
        pass

test_flat.py:
    def test_flat():
        pass
```

다음과 같이 실행할 수 있습니다:

```python
pytest test_flat.py --capture=no  # will not show "setting up"
pytest a/test_sub.py --capture=no  # will show "setting up"
```

참고

Python 패키지 디렉터리(즉 `__init__.py`가 들어 있는 디렉터리)에 있지 않은 `conftest.py` 파일이 있으면 “import conftest”가 모호해질 수 있습니다. `PYTHONPATH`나 `sys.path`에 다른 `conftest.py` 파일도 있을 수 있기 때문입니다. 따라서 프로젝트에서는 `conftest.py`를 패키지 범위 안에 두거나, `conftest.py` 파일에서 아무것도 임포트하지 않는 것이 좋은 관행입니다.

[pytest 임포트 메커니즘과 sys.path/PYTHONPATH](../explanation/pythonpath.md#pythonpath)도 참고하세요.

참고

pytest가 시작 과정에서 플러그인을 탐색하는 방식 때문에, 일부 훅은 [초기](#pluginorder) 파일이 아닌 conftest.py 파일에서 구현할 수 없습니다. 자세한 내용은 각 훅의 문서를 참고하세요.

## 플러그인 직접 작성하기

플러그인을 작성하고 싶다면 참고할 수 있는 실제 예제가 많이 있습니다.

- 사용자 지정 수집 예제 플러그인: [Yaml 파일에 테스트를 지정하는 기본 예제](../example/nonpython.md#yaml-plugin)
- pytest 자체 기능을 제공하는 내장 플러그인
- 추가 기능을 제공하는 많은 [외부 플러그인](https://docs.pytest.org/en/stable/reference/plugin_list.html#plugin-list)

이 모든 플러그인은 기능을 확장하고 추가하기 위해 [훅](../reference/reference.md#hook-reference)이나 [픽스처](../reference/fixtures.md#fixture)를 구현합니다.

참고

플러그인 작성을 위한 [cookiecutter 템플릿](https://github.com/audreyr/cookiecutter)인 훌륭한 [cookiecutter-pytest-plugin](https://github.com/pytest-dev/cookiecutter-pytest-plugin) 프로젝트를 꼭 살펴보세요.

이 템플릿은 동작하는 플러그인, tox로 실행하는 테스트, 자세한 README 파일, 미리 설정된 엔트리 포인트를 갖춘 훌륭한 출발점을 제공합니다.

자신 외에 만족하는 사용자가 생기면 [플러그인을 pytest-dev에 기여](../contributing.md#submitplugin)하는 것도 고려해 보세요.

## 다른 사람이 설치할 수 있는 플러그인 만들기

플러그인을 외부에 공개하려면 배포판에 이른바 엔트리 포인트를 정의해 `pytest`가 플러그인 모듈을 찾게 할 수 있습니다. 엔트리 포인트는 [패키징 도구](https://packaging.python.org/en/latest/specifications/entry-points.html "(packaging에서)")가 제공하는 기능입니다.

pytest는 `pytest11` 엔트리 포인트를 조회해 플러그인을 탐색하므로, `pyproject.toml` 파일에 이를 정의하면 플러그인을 사용할 수 있게 됩니다.

```toml
# sample ./pyproject.toml file
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "myproject"
classifiers = [
    "Framework :: Pytest",
]

[project.entry-points.pytest11]
myproject = "myproject.pluginmodule"
```

패키지를 이렇게 설치하면 `pytest`는 `myproject.pluginmodule`을 [훅](../reference/reference.md#hook-reference)을 정의할 수 있는 플러그인으로 로드합니다. 등록되었는지는 `pytest --trace-config`로 확인하세요.

참고

사용자가 플러그인을 쉽게 찾을 수 있도록 [PyPI 분류자](https://pypi.org/classifiers/) 목록에 `Framework :: Pytest`를 반드시 포함하세요.

## assertion 재작성

`pytest`의 주요 기능 중 하나는 일반 assert 문을 사용하고, assertion이 실패했을 때 표현식을 자세히 검사해 보여 주는 것입니다. 이는 파싱된 AST를 바이트코드로 컴파일하기 전에 수정하는 “assertion 재작성”이 제공합니다. `pytest`가 시작될 때 일찍 설치되는 [**PEP 302**](https://peps.python.org/pep-0302/) 임포트 훅이 이를 수행하며, 모듈이 임포트될 때 재작성합니다. 하지만 프로덕션에서 실행할 것과 다른 바이트코드를 테스트하고 싶지는 않으므로, 이 훅은 ([`python_files`](../reference/reference.md#confval-python_files) 설정 옵션으로 정의된) 테스트 모듈 자체와 플러그인에 속한 모듈만 재작성합니다. 임포트되는 다른 모듈은 재작성되지 않으며 일반적인 assertion 동작이 일어납니다.

다른 모듈에 assertion 재작성을 활성화해야 하는 assertion 헬퍼가 있다면, 임포트하기 전에 그 모듈을 재작성하도록 `pytest`에 명시적으로 요청해야 합니다.

**register_assert_rewrite(names*)**
  임포트할 때 재작성할 모듈 이름을 하나 이상 등록합니다.

  이 함수는 해당 모듈 또는 패키지 안의 모든 모듈의 assert 문이 재작성되게 합니다. 따라서 모듈이 실제로 임포트되기 전에 이 함수를 호출해야 하며, 패키지를 사용하는 플러그인이라면 대개 __init__.py에서 호출합니다.

  **매개변수:**
    **names** – 등록할 모듈 이름입니다.

패키지로 만든 pytest 플러그인을 작성할 때 특히 중요합니다. 임포트 훅은 `conftest.py` 파일과 `pytest11` 엔트리 포인트에 나열된 모듈만 플러그인으로 취급합니다. 예를 들어 다음 패키지를 살펴보세요:

```python
pytest_foo/__init__.py
pytest_foo/plugin.py
pytest_foo/helper.py
```

전형적인 `pyproject.toml`의 일부는 다음과 같습니다.

```toml
[project.entry-points.pytest11]
foo = "pytest_foo.plugin"
```

이 경우 `pytest_foo/plugin.py`만 재작성됩니다. 헬퍼 모듈에도 재작성해야 하는 assert 문이 있다면 임포트하기 전에 그렇게 표시해야 합니다. 가장 쉬운 방법은 `__init__.py` 모듈 안에서 재작성하도록 표시하는 것입니다. 패키지 안의 모듈을 임포트할 때 이 모듈이 항상 먼저 임포트되기 때문입니다. 이렇게 하면 `plugin.py`는 여전히 평소처럼 `helper.py`를 임포트할 수 있습니다. 그러면 `pytest_foo/__init__.py`의 내용은 다음과 같아야 합니다.

```python
import pytest

pytest.register_assert_rewrite("pytest_foo.helper")
```

## 테스트 모듈이나 conftest 파일에서 플러그인 요구/로드하기

[`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins)를 사용해 테스트 모듈이나 `conftest.py` 파일에서 플러그인을 요구할 수 있습니다.

```python
pytest_plugins = ["name1", "name2"]
```

테스트 모듈이나 conftest 플러그인이 로드될 때 지정한 플러그인도 함께 로드됩니다. 애플리케이션 내부 모듈을 포함해 어떤 모듈이든 플러그인으로 지정할 수 있습니다.

```python
pytest_plugins = "myapp.testsupport.myplugin"
```

[`-p`](../reference/reference.md#cmdoption-p) 명령줄 옵션에서와 마찬가지로 설치된 플러그인의 엔트리 포인트 이름을 사용할 수도 있습니다.

```python
pytest_plugins = ("xdist",)
```

[`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins)는 재귀적으로 처리됩니다. 따라서 위 예제에서 `myapp.testsupport.myplugin`도 [`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins)를 선언하고 있다면 그 변수의 내용도 플러그인으로 로드되며, 이런 식으로 계속됩니다.

참고

루트가 아닌 `conftest.py` 파일에서 [`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins) 변수로 플러그인을 요구하는 방식은 사용 중단되었습니다.

이것이 중요한 이유는 `conftest.py` 파일은 디렉터리별 훅 구현을 담지만, 플러그인은 일단 임포트되면 전체 디렉터리 트리에 영향을 주기 때문입니다. 혼란을 피하기 위해 테스트 루트 디렉터리에 있지 않은 `conftest.py` 파일에 [`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins)를 정의하는 방식은 사용 중단되었으며 경고를 일으킵니다.

이 메커니즘을 사용하면 [엔트리 포인트 패키징 메타데이터](https://packaging.python.org/en/latest/guides/creating-and-discovering-plugins.html "(packaging에서)") 기법으로 외부 플러그인을 만들 필요 없이 애플리케이션 안에서, 심지어 외부 애플리케이션과도 픽스처를 쉽게 공유할 수 있습니다.

[`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins)로 임포트된 플러그인은 자동으로 assertion 재작성 대상으로도 표시됩니다([`pytest.register_assert_rewrite()`](../reference/reference.md#pytest.register_assert_rewrite "pytest.register_assert_rewrite") 참고). 하지만 효과가 있으려면 모듈이 아직 임포트되지 않은 상태여야 합니다. [`pytest_plugins`](../reference/reference.md#globalvar-pytest_plugins) 문을 처리하는 시점에 이미 임포트되어 있다면 경고가 발생하고 플러그인 안의 assertion은 재작성되지 않습니다. 이를 해결하려면 모듈을 임포트하기 전에 [`pytest.register_assert_rewrite()`](../reference/reference.md#pytest.register_assert_rewrite "pytest.register_assert_rewrite")를 직접 호출하거나, 플러그인이 등록된 뒤로 임포트를 미루도록 코드를 구성할 수 있습니다.

## 이름으로 다른 플러그인에 접근하기

플러그인이 다른 플러그인의 코드와 협력하고 싶다면 다음과 같이 플러그인 관리자를 통해 참조를 얻을 수 있습니다.

```python
plugin = config.pluginmanager.get_plugin("name_of_plugin")
```

기존 플러그인의 이름을 보려면 [`--trace-config`](../reference/reference.md#cmdoption-trace-config) 옵션을 사용하세요.

## 사용자 지정 마커 등록하기

플러그인이 마커를 사용한다면, 마커가 pytest의 도움말에 나타나고 [불필요한 경고를 일으키지](mark.md#unknown-marks) 않도록 등록해야 합니다. 예를 들어 다음 플러그인은 모든 사용자를 위해 `cool_marker`와 `mark_with`를 등록합니다.

```python
def pytest_configure(config):
    config.addinivalue_line("markers", "cool_marker: this one is for cool tests.")
    config.addinivalue_line(
        "markers", "mark_with(arg, arg2): this marker takes arguments."
    )
```

## 플러그인 테스트하기

pytest에는 플러그인 코드의 테스트를 작성하는 데 도움이 되는 `pytester`라는 플러그인이 포함되어 있습니다. 이 플러그인은 기본적으로 비활성화되어 있으므로 사용하기 전에 활성화해야 합니다.

테스트 디렉터리의 `conftest.py` 파일에 다음 줄을 추가하면 됩니다.

```python
# content of conftest.py

pytest_plugins = ["pytester"]
```

또는 `-p pytester` 명령줄 옵션으로 pytest를 호출할 수 있습니다.

그러면 플러그인 코드를 테스트하는 데 [`pytester`](../reference/reference.md#pytest.Pytester "pytest.Pytester") 픽스처를 사용할 수 있습니다.

이 플러그인으로 무엇을 할 수 있는지 예제로 살펴보겠습니다. 함수를 yield하는 `hello` 픽스처를 제공하는 플러그인을 개발했고, 이 함수는 선택적 매개변수 하나로 호출할 수 있다고 해 보겠습니다. 값을 제공하지 않으면 `Hello World!`라는 문자열 값을, 문자열 값을 제공하면 `Hello {value}!`를 반환합니다.

```python
import pytest

def pytest_addoption(parser):
    group = parser.getgroup("helloworld")
    group.addoption(
        "--name",
        action="store",
        dest="name",
        default="World",
        help='Default "name" for hello().',
    )

@pytest.fixture
def hello(request):
    name = request.config.getoption("name")

    def _hello(name=None):
        if not name:
            name = request.config.getoption("name")
        return f"Hello {name}!"

    return _hello
```

`pytester` 픽스처는 임시 `conftest.py` 파일과 테스트 파일을 만드는 편리한 API를 제공합니다. 또한 테스트를 실행하고 결과 객체를 반환받아 테스트의 결과를 검증할 수 있습니다.

```python
def test_hello(pytester):
    """Make sure that our plugin works."""

    # create a temporary conftest.py file
    pytester.makeconftest(
        """
        import pytest

        @pytest.fixture(params=[
            "Brianna",
            "Andreas",
            "Floris",
        ])
        def name(request):
            return request.param
    """
    )

    # create a temporary pytest test file
    pytester.makepyfile(
        """
        def test_hello_default(hello):
            assert hello() == "Hello World!"

        def test_hello_name(hello, name):
            assert hello(name) == "Hello {0}!".format(name)
    """
    )

    # run all tests with pytest
    result = pytester.runpytest()

    # check that all 4 tests passed
    result.assert_outcomes(passed=4)
```

참고

[`pytest.RunResult.assert_outcomes()`](../reference/reference.md#pytest.RunResult.assert_outcomes "pytest.RunResult.assert_outcomes")는 pytest의 표준 터미널 요약을 파싱합니다. 이 요약을 변경하거나 제거하는 플러그인이 있으면 결과 파싱에 실패할 수 있습니다. 중첩 실행에서 `-p no:<plugin>`으로 출력을 변경하는 플러그인을 비활성화하거나, 중첩 실행이 서드파티 플러그인을 탐색하지 않아야 한다면 `PYTEST_DISABLE_PLUGIN_AUTOLOAD=1`을 설정하세요.

또한 pytest를 실행하기 전에 예제를 `pytester`의 격리된 환경으로 복사할 수도 있습니다. 이렇게 하면 테스트하는 로직을 별도의 파일로 분리할 수 있으며, 긴 테스트나 긴 `conftest.py` 파일에 특히 유용합니다.

`pytester.copy_example`이 동작하려면 설정 파일에 `pytester_example_dir`을 설정해 pytest가 예제 파일을 어디서 찾아야 하는지 알려 주어야 합니다.

```toml
# content of pytest.toml
[pytest]
pytester_example_dir = "."
```

```python
# content of test_example.py

def test_plugin(pytester):
    pytester.copy_example("test_example.py")
    pytester.runpytest("-k", "test_example")

def test_example():
    pass
```

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
configfile: pytest.toml
collected 2 items

test_example.py ..                                                   [100%]

============================ 2 passed in 0.12s =============================
```

`runpytest()`가 반환하는 결과 객체와 이 객체가 제공하는 메서드에 대한 자세한 내용은 [`RunResult`](../reference/reference.md#pytest.RunResult "_pytest.pytester.RunResult") 문서를 확인하세요.
