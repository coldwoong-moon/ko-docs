<!-- 원문: https://docs.pytest.org/en/stable/deprecations.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용 중단과 제거

이 페이지는 현재 사용 중단되었거나 과거 메이저 릴리스에서 제거된 모든 pytest 기능을 나열합니다. 특정 기능이 제거된 이유와 대신 사용해야 할 대안을 사용자에게 명확히 설명하는 것이 목적입니다.

## 사용 중단된 기능

아래는 사용 중단된 것으로 간주되는 모든 pytest 기능의 전체 목록입니다. 이 기능을 사용하면 [`PytestWarning`](reference/reference.md#pytest.PytestWarning "pytest.PytestWarning") 또는 그 하위 클래스가 발생하며, [표준 경고 필터](how-to/capture-warnings.md#warnings)로 필터링할 수 있습니다.

### `TerminalReporter.write_line()`에 `bytes` 전달

버전 9.2부터 폐지됨.

`TerminalReporter.write_line()`에 `bytes`를 전달하는 것은 사용 중단되었습니다. 플러그인은 값을 직접 디코딩해 `str`을 전달해야 합니다. `bytes` 지원은 pytest 10에서 제거될 예정입니다.

### `_pytest.python.CallSpec2`의 이름이 `CallSpec`으로 변경됨

버전 9.1부터 폐지됨.

비공개 이름 `_pytest.python.CallSpec2`가 `CallSpec`으로 변경되었습니다.

`CallSpec2`를 임포트하는 플러그인은 `CallSpec`으로 바꿔야 합니다. 이전 별칭 `CallSpec2`는 당분간 사용할 수 있으며 pytest 10에서 제거될 예정입니다.

### 픽스처 등록 API에 `baseid`/`nodeid` 문자열 전달

버전 9.1부터 폐지됨.

[`FixtureDef`](reference/reference.md#pytest.FixtureDef "pytest.FixtureDef")에 `baseid`를 전달하거나 `FixtureManager._register_fixture`와 `FixtureManager.parsefactories`에 `nodeid` 문자열을 전달하는 것은 사용 중단되었습니다. 이들은 일부 플러그인이 사용하는 pytest 내부 API입니다.

픽스처 스코프를 지정하려면 대신 `node` 매개변수를 사용하세요. 이렇게 하면 깨지기 쉬운 문자열 접두사 일치 대신 더 견고한 노드 기반 일치를 사용할 수 있습니다.

```python
# Deprecated
fixture_manager.parsefactories(plugin_obj, nodeid="tests/sub")
fixture_manager._register_fixture(name="fix", func=func, nodeid="tests/sub")

# Use instead
fixture_manager.parsefactories(holder=plugin_obj, node=directory_node)
pytest.register_fixture(name="fix", func=func, node=directory_node)
```

`nodeid=None`(전역 가시성)을 전달하는 것에 해당하는 방법은 `node=session`입니다.

pytest 10에서 문자열 매개변수 `baseid`와 `nodeid`가 제거될 예정입니다.

### `FixtureDef.has_location`

버전 9.1부터 폐지됨.

비공개 속성 `FixtureDef.has_location`은 사용 중단되었으며 pytest 10에서 제거될 예정입니다.

이 속성은 픽스처가 수집 트리의 노드나 conftest에서 (conftest 이외의 플러그인이 아니라) 발견되었는지를 나타냈습니다. 픽스처의 재정의 순서를 결정하는 데 사용되어, “위치가 없는” 픽스처를 재정의 체인의 맨 앞으로 보냈습니다(그래서 마지막에 선택됩니다). 이제 재정의 순서는 수집 트리에서의 픽스처 가시성으로 결정되므로 이 구분은 쓸모가 없어졌습니다.

### `pytest.console_main()`

버전 9.1부터 폐지됨.

`pytest.console_main()`은 사용 중단되었으며 pytest 10에서 제거될 예정입니다.

이 함수는 `pytest` 콘솔 스크립트와 `python -m pytest`가 내부적으로 사용하는 CLI 엔트리 포인트입니다. 프로그램에서 사용하도록 의도한 적이 없으며, 공개 API에 노출되는 바람에 Python 코드에서 pytest를 호출하는 올바른 방법인 [`pytest.main()`](reference/reference.md#pytest.main "pytest.main")과 혼동을 일으켰습니다.

코드에서 `pytest.console_main()`을 호출하고 있다면 [`pytest.main()`](reference/reference.md#pytest.main "pytest.main")으로 바꾸세요:

```python
# Deprecated
pytest.console_main()

# Use this instead
exit_code = pytest.main()
```

### `--pastebin` 옵션

버전 9.1부터 폐지됨.

[`--pastebin`](reference/reference.md#cmdoption-pastebin) 옵션은 용도가 매우 제한적이고, pytest 코어에서 외부 서비스에 의존하는 유일한 기능이며, 사용률이 낮아 사용 중단되었습니다.

`--pastebin`을 구현하는 플러그인은 별도 패키지 [pytest-pastebin](https://pypi.org/project/pytest-pastebin)으로 분리되었습니다. `--pastebin`을 계속 사용하려면 `pytest-pastebin`을 설치하세요.

### 픽스처 정리 중의 `request.getfixturevalue()`

버전 9.1부터 폐지됨.

정리 중에 [`request.getfixturevalue()`](reference/reference.md#pytest.FixtureRequest.getfixturevalue "pytest.FixtureRequest.getfixturevalue")를 호출해 아직 요청되지 않은 픽스처를 요청하는 것은 사용 중단되었습니다.

정리는 pytest가 활성 스코프를 해제하기 시작한 뒤에 실행되므로 이 패턴은 깨지기 쉽습니다. 요청한 픽스처의 스코프와 현재 정리 순서에 따라 조회가 되는 것처럼 보일 수도 있고 실패할 수도 있습니다.

pytest 10에서는 정리 중에 픽스처를 처음 요청하면 오류가 됩니다. 정리 로직에 다른 픽스처가 필요하면 픽스처 시그니처에 선언하거나 픽스처가 yield하기 전에 `request.getfixturevalue()`를 호출해, 정리가 시작되기 전에 요청하세요.

정리가 시작되기 전에 이미 요청된 픽스처는 영향을 받지 않으며 활성 상태인 동안 여전히 가져올 수 있지만, 권장하지 않습니다.

### `config.inicfg`

버전 9.0부터 폐지됨.

비공개 속성 `config.inicfg`는 사용 중단되었습니다. 설정 값에 접근하려면 대신 [`config.getini()`](reference/reference.md#pytest.Config.getini "pytest.Config.getini")를 사용하세요.

`config.inicfg`는 문서화된 적이 없으며 처음부터 `_` 접두사가 있어야 했습니다. Pytest는 설정 옵션에 캐싱, 변환, 별칭 처리를 수행하므로 원시 `config.inicfg`에 직접 접근하는 방식은 유지할 수 없습니다.

**설정 값 읽기:**

`config.inicfg`에 직접 접근하는 대신 [`config.getini()`](reference/reference.md#pytest.Config.getini "pytest.Config.getini")를 사용하세요:

```python
# Deprecated
value = config.inicfg["some_option"]

# Use this instead
value = config.getini("some_option")
```

**설정 값 설정하기:**

초기화 후에 설정 값을 설정하거나 삭제하는 것은 지원되지 않습니다. 설정 값을 재정의해야 한다면 `-o` 명령줄 옵션을 사용하세요:

```bash
pytest -o some_option=value
```

또는 설정 파일에서 설정하세요.

### `@pytest.mark.parametrize`의 Collection이 아닌 이터러블

버전 9.1부터 폐지됨.

[@pytest.mark.parametrize](reference/reference.md#pytest-mark-parametrize-ref)와 [`metafunc.parametrize`](reference/reference.md#pytest.Metafunc.parametrize "pytest.Metafunc.parametrize")의 `argvalues` 매개변수에 [`Collection`](../python/library/collections.abc.md#collections.abc.Collection "(python에서)")이 아닌 이터러블(제너레이터, 이터레이터, 사용자 지정 이터러블 객체 등)을 사용하는 것은 사용 중단되었습니다.

이런 이터러블은 첫 번째 순회 후 소진되므로 다음과 같은 경우에 테스트가 예기치 않게 건너뛰어집니다.

- 같은 프로세스에서 [`pytest.main()`](reference/reference.md#pytest.main "pytest.main")을 여러 번 실행하는 경우
- 같은 마크가 여러 테스트 메서드에 적용되는 클래스 수준 parametrize 데코레이터를 사용하는 경우
- 테스트를 여러 번 수집하는 경우

문제가 되는 코드의 예:

```python
import pytest

def data_generator():
    yield 1
    yield 2

@pytest.mark.parametrize("n", data_generator())
class Test:
    def test_1(self, n):
        pass

    # test_2 will be skipped because data_generator() is exhausted.
    def test_2(self, n):
        pass
```

제너레이터와 이터레이터를 리스트나 튜플로 변환하면 해결할 수 있습니다:

```python
import pytest

def data_generator():
    yield 1
    yield 2

@pytest.mark.parametrize("n", list(data_generator()))
class Test:
    def test_1(self, n):
        pass

    def test_2(self, n):
        pass
```

[`range`](../python/builtins/stdtypes.md#range "(python에서)") 객체는 `Collection`이므로 이 사용 중단의 영향을 받지 않습니다.

### 인스턴스 메서드로 정의한 클래스 스코프 픽스처

버전 9.1부터 폐지됨.

클래스 스코프 픽스처를 (`@classmethod` 없이) 인스턴스 메서드로 정의하는 것은 사용 중단되었으며 pytest 10.0에서 제거될 예정입니다.

클래스 스코프 픽스처를 인스턴스 메서드로 정의하면 `self`에 설정한 속성이 테스트 메서드에서 보이지 않습니다. pytest는 테스트 메서드마다 테스트 클래스의 새 인스턴스를 만드는데, 픽스처는 클래스당 한 번만 다른 인스턴스에서 실행되기 때문입니다.

**이전**(사용 중단됨):

```python
class TestExample:
    @pytest.fixture(scope="class")
    def setup_data(self):
        self.data = [1, 2, 3]  # This won't be visible to tests!

    def test_something(self, setup_data):
        assert self.data == [
            1,
            2,
            3,
        ]  # AttributeError: 'TestExample' object has no attribute 'data'
```

**이후**(권장):

```python
class TestExample:
    @pytest.fixture(scope="class")
    @classmethod
    def setup_data(cls):
        cls.data = [1, 2, 3]

    def test_something(self, setup_data):
        assert self.data == [1, 2, 3]  # Works correctly
```

`@classmethod`를 사용하면 속성이 클래스 자체에 설정되어 모든 테스트 메서드에서 접근할 수 있습니다.

버전 9.2부터 폐지됨.

마찬가지로 `@classmethod`(또는 `@staticmethod`) 없이 `class`보다 높은 스코프(`module`, `package`, `session`)를 사용하는 것도 사용 중단되었으며 pytest 10.0에서 제거될 예정입니다.

### 레거시 네임스페이스 패키지에서의 `monkeypatch.syspath_prepend`

버전 9.0부터 폐지됨.

[`monkeypatch.syspath_prepend()`](reference/reference.md#pytest.MonkeyPatch.syspath_prepend "pytest.MonkeyPatch.syspath_prepend")를 사용할 때 `pkg_resources`가 임포트되어 있으면 pytest는 자동으로 `pkg_resources.fixup_namespace_packages()`를 호출합니다. 이는 `pkg_resources.declare_namespace()`를 사용하는 레거시 네임스페이스 패키지에만 필요합니다.

레거시 네임스페이스 패키지는 네이티브 네임스페이스 패키지([**PEP 420**](https://peps.python.org/pep-0420/))로 대체되어 사용 중단되었습니다. `__init__.py` 파일에서 `pkg_resources.declare_namespace()`를 사용하고 있다면, 네임스페이스 패키지에서 `__init__.py` 파일을 제거해 네이티브 네임스페이스 패키지로 마이그레이션해야 합니다.

이 사용 중단 경고는 다음 경우에만 발생합니다.

1. `pkg_resources`가 임포트되어 있고,
2. 앞에 추가하는 해당 경로에 (`pkg_resources.declare_namespace()`로) 선언된 네임스페이스 패키지가 있는 경우

이 경고를 해결하려면 레거시 네임스페이스 패키지를 네이티브 네임스페이스 패키지로 변환하세요.

**레거시 네임스페이스 패키지**(사용 중단됨):

```python
# mypkg/__init__.py
__import__("pkg_resources").declare_namespace(__name__)
```

**네이티브 네임스페이스 패키지**(권장):

`__init__.py` 파일을 완전히 제거하기만 하면 됩니다. Python 3.3 이상은 `__init__.py` 없이도 네임스페이스 패키지를 네이티브로 지원합니다.

### 마커를 사용한 훅 명세/구현 설정

버전 7.2부터 폐지됨.

pytest의 플러그인 라이브러리인 pluggy가 독립 패키지가 되고 명확한 API를 갖추기 전에는, pytest는 훅을 설정하는 데 그냥 `pytest.mark`를 사용했습니다.

[`pytest.hookimpl()`](reference/reference.md#pytest.hookimpl "pytest.hookimpl")과 [`pytest.hookspec()`](reference/reference.md#pytest.hookspec "pytest.hookspec") 데코레이터가 제공된 지 여러 해가 지났으므로 대신 이것을 사용해야 합니다.

```python
@pytest.mark.tryfirst
def pytest_runtest_call(): ...

# or
def pytest_runtest_call(): ...

pytest_runtest_call.tryfirst = True
```

다음과 같이 바꿔야 합니다:

```python
@pytest.hookimpl(tryfirst=True)
def pytest_runtest_call(): ...
```

변경된 `hookimpl` 속성:

- `tryfirst`
- `trylast`
- `optionalhook`
- `hookwrapper`

변경된 `hookwrapper` 속성:

- `firstresult`
- `historic`

### 내부 클래스를 직접 생성

버전 7.0부터 폐지됨.

이제 다음 클래스를 직접 생성하는 것은 사용 중단되었습니다.

- `_pytest.mark.structures.Mark`
- `_pytest.mark.structures.MarkDecorator`
- `_pytest.mark.structures.MarkGenerator`
- `_pytest.python.Metafunc`
- `_pytest.runner.CallInfo`
- `_pytest._code.ExceptionInfo`
- `_pytest.config.argparsing.Parser`
- `_pytest.config.argparsing.OptionGroup`
- `_pytest.pytester.HookRecorder`

이 생성자들은 항상 비공개로 간주되었지만 이제 사용 중단 경고를 발생시키며, pytest 8에서는 완전한 오류가 될 수 있습니다.

### [`pytest.Collector`](reference/reference.md#pytest.Collector "pytest.Collector")와 [`pytest.Item`](reference/reference.md#pytest.Item "pytest.Item")의 다이아몬드 상속

버전 7.0부터 폐지됨.

[`Item`](reference/reference.md#pytest.Item "pytest.Item")이면서 동시에 [`Collector`](reference/reference.md#pytest.Collector "pytest.Collector")(예: [`File`](reference/reference.md#pytest.File "pytest.File"))인 사용자 지정 pytest 노드 유형을 정의하면 이제 경고가 발생합니다. 이런 방식은 제대로 지원된 적이 없으며 디버깅하기 어려운 오류를 일으킵니다.

린팅이나 코드 분석을 제공하는 일부 플러그인이 이를 편법으로 사용해 왔습니다. 대신 항목을 수집하는 별도의 수집기 노드를 사용해야 합니다. 예제는 [Python이 아닌 테스트 다루기](example/nonpython.md#non-python-tests)와 [상속을 수정한 PR 예시](https://github.com/asmeurer/pytest-flakes/pull/40/files)를 참고하세요.

### 사용자 지정 [`Node`](reference/reference.md#pytest.nodes.Node "_pytest.nodes.Node") 하위 클래스의 생성자는 `**kwargs`를 받아야 함

버전 7.0부터 폐지됨.

[`pytest.Item`](reference/reference.md#pytest.Item "pytest.Item") 같은 노드의 사용자 지정 하위 클래스가 `__init__` 메서드를 재정의한다면 `**kwargs`를 받아야 합니다. 따라서

```python
class CustomItem(pytest.Item):
    def __init__(self, name, parent, additional_arg):
        super().__init__(name, parent)
        self.additional_arg = additional_arg
```

다음과 같이 바꿔야 합니다:

```python
class CustomItem(pytest.Item):
    def __init__(self, *, additional_arg, **kwargs):
        super().__init__(**kwargs)
        self.additional_arg = additional_arg
```

이렇게 하면 pytest가 상위 클래스에 전달할 수 있는 인수를 하드코딩하지 않게 됩니다. 전체 예제는 [Python이 아닌 테스트 다루기](example/nonpython.md#non-python-tests)를 참고하세요.

충돌이 없는 경우에는 사용 중단 경고가 발생하지 않습니다. 충돌이 있는 경우(예: [위에서 설명한](#node-ctor-fspath-deprecation) 것처럼 [`pytest.File`](reference/reference.md#pytest.File "pytest.File")이 이제 `fspath` 대신 `path`를 받는 경우)에는 이제 사용 중단 경고가 발생합니다.

### `yield_fixture` 함수/데코레이터

버전 6.2부터 폐지됨.

`pytest.yield_fixture`는 [`pytest.fixture()`](reference/reference.md#pytest.fixture "pytest.fixture")의 사용 중단된 별칭이며 pytest 10에서 제거될 예정입니다.

아주 오랫동안 별칭이었으므로 안전하게 찾아 바꿀 수 있습니다.

## 제거된 기능과 호환성을 깨는 변경 사항

[하위 호환성 정책](backwards-compatibility.md#backwards-compatibility) 정책에서 밝힌 것처럼, 사용 중단된 기능은 적절한 사용 중단 기간이 지난 뒤 메이저 릴리스에서만 제거됩니다.

사용 중단 과정을 거칠 수 없었던 일부 호환성을 깨는 변경도 함께 나열합니다.

### [`ImportError`](../python/builtins/exceptions.md#ImportError "(python에서)")에 대한 `pytest.importorskip`의 기본 동작

버전 8.2부터 폐지됨.

버전 9.1에서 제거.

전통적으로 [`pytest.importorskip()`](reference/reference.md#pytest.importorskip "pytest.importorskip")은 [`ImportError`](../python/builtins/exceptions.md#ImportError "(python에서)")를 잡았습니다. 원래 의도는 의존 모듈이 설치되지 않은 경우 테스트를 건너뛰는 것이었으며, 예를 들어 서로 다른 의존성으로 테스트할 때 사용합니다.

하지만 일부 패키지는 시스템에 설치되어 있어도 컴파일 오류나 손상된 설치 같은 다른 문제로 임포트할 수 없을 수 있습니다. 이런 경우에도 [`pytest.importorskip()`](reference/reference.md#pytest.importorskip "pytest.importorskip")은 조용히 테스트를 건너뛰었지만, 대개 사용자는 근본 문제를 해결할 수 있도록 예기치 않은 오류를 보기를 원합니다.

`8.2`에서 `exc_type` 매개변수가 추가되어, [`ModuleNotFoundError`](../python/builtins/exceptions.md#ModuleNotFoundError "(python에서)")를 전달하면 다른 오류 때문이 아니라 모듈을 정말로 찾을 수 없을 때만 테스트를 건너뛸 수 있게 되었습니다.

`9.1`부터 [`pytest.importorskip()`](reference/reference.md#pytest.importorskip "pytest.importorskip")은 기본적으로 [`ModuleNotFoundError`](../python/builtins/exceptions.md#ModuleNotFoundError "(python에서)")만 잡습니다. 이전 동작을 유지해 임포트 중 발생하는 다른 [`ImportError`](../python/builtins/exceptions.md#ImportError "(python에서)") 예외에서도 건너뛰려면 `exc_type=ImportError`를 명시적으로 전달하세요.

### Node 생성자의 `fspath` 인수를 `pathlib.Path`로 대체

버전 7.0부터 폐지됨.

버전 9.1에서 제거.

`py.path.local`에서 [`pathlib`](../python/library/pathlib.md#module-pathlib "(python에서)")으로의 전환을 지원하기 위해, [`pytest.Function.from_parent()`](reference/reference.md#pytest.Function.from_parent "pytest.Function.from_parent")와 [`pytest.Class.from_parent()`](reference/reference.md#pytest.Class.from_parent "pytest.Class.from_parent") 같은 [`Node`](reference/reference.md#pytest.nodes.Node "_pytest.nodes.Node") 생성자의 `fspath` 인수는 이제 사용 중단되었습니다.

노드를 생성하는 플러그인은 `fspath` 인수 대신 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(python에서)") 타입의 `path` 인수를 전달해야 합니다.

사용자 지정 항목과 수집기를 구현하는 플러그인은 `fspath` 매개변수(`py.path.local`)를 `path` 매개변수(`pathlib.Path`)로 바꾸고, 가능하면 `py` 라이브러리의 다른 사용도 모두 없애는 것이 좋습니다.

가능하면 사용자 지정 항목이 있는 플러그인은 [협력적 생성자](#uncooperative-constructors-deprecated)를 사용해, 상위 클래스로 넘기기만 하는 인수를 하드코딩하지 않아야 합니다.

참고

[`Node`](reference/reference.md#pytest.nodes.Node "_pytest.nodes.Node") 인수와 속성의 이름(새 속성이 `path`)은 [아래에서 설명하는](#legacy-path-hooks-deprecated) 훅의 상황(이전 인수가 `path`)과 **정반대**입니다.

이는 역사적인 이유로 생긴 아쉬운 결과이며, [py](https://pypi.org/project/py) 의존성을 서서히 제거해 나가면서 향후 버전에서 해결될 것입니다(더 자세한 논의는 [#9283](https://github.com/pytest-dev/pytest/issues/9283) 참고).

여전히 `py.path.local` 객체를 반환해야 하는 [`reportinfo()`](reference/reference.md#pytest.Item.reportinfo "pytest.Item.reportinfo") 같은 메서드의 마이그레이션이 진행 중이므로, 생성자에서 어떤 인수를 사용했든 노드에는 여전히 `fspath`(`py.path.local`)와 `path`(`pathlib.Path`) 속성이 모두 있습니다. `fspath` 속성은 향후 릴리스에서 사용 중단할 예정입니다.

### 비동기 픽스처에 의존하는 동기 테스트

버전 8.4부터 폐지됨.

버전 9.0에서 제거.

Pytest는 오래전부터 비동기 테스트 함수를 만나면 오류를 내고, 이를 처리할 수 있는 플러그인을 설치하도록 안내해 왔습니다. 하지만 동기 테스트가 의존하는 비동기 픽스처가 있을 때는 아무 오류도 내지 않았습니다. 픽스처가 async 함수이면 “unawaited coroutine” 경고가 나왔지만, 비동기 yield 픽스처에서는 그마저도 나오지 않았습니다. 비동기 테스트를 처리하는 플러그인이 설치되어 있어도 이는 문제입니다. 그런 플러그인은 비동기 픽스처를 처리하기 위해 특별한 데코레이터를 요구할 수 있고, 일부는 사용자가 실수로 동기 테스트에서 비동기 픽스처를 요청했을 때 견고하게 처리하지 못할 수 있기 때문입니다. 픽스처 값이 캐시된다는 점은 상황을 더욱 직관에 어긋나게 만들 수 있습니다. 픽스처를 비동기 테스트가 먼저 요청하고 그다음 동기 테스트가 요청하면 모든 것이 “동작”합니다.

안타깝게도 사용자가 실수한 경우와, 픽스처에서 await되지 않은 객체를 받아 직접 처리하려는 경우를 100% 확실하게 구별하는 방법은 없습니다. 실제로 직접 처리할 의도였을 때 이 경고를 억제하려면 비동기 픽스처를 동기 픽스처로 감쌀 수 있습니다:

```python
import asyncio
import pytest

@pytest.fixture
async def unawaited_fixture():
    return 1

def test_foo(unawaited_fixture):
    assert 1 == asyncio.run(unawaited_fixture)
```

다음과 같이 바꿔야 합니다

```python
import asyncio
import pytest

@pytest.fixture
def unawaited_fixture():
    async def inner_fixture():
        return 1

    return inner_fixture()

def test_foo(unawaited_fixture):
    assert 1 == asyncio.run(unawaited_fixture)
```

`pytest_fixture_setup`을 사용해 pytest가 보기 전에 코루틴/비동기 제너레이터를 처리할 수도 있습니다. 현재의 비동기 pytest 플러그인이 이 방식으로 처리합니다.

사용자가 `conftest.py`나 동기 테스트와 픽스처가 함께 있는 파일에 `autouse=True`인 비동기 픽스처를 두면 이 경고를 받게 됩니다. 비동기 픽스처를 동기 테스트와 함께 처리하도록 특별히 지원하는 플러그인을 사용하지 않는 한, 이런 방식은 피하기를 강력히 권합니다. 예측할 수 없는 동작을 일으킬 수 있고(더 큰 스코프에서는 값 캐싱 때문에 비동기 테스트가 픽스처를 처음 요청하면 “동작”하는 것처럼 보일 수 있습니다) await되지 않은 코루틴에 대한 런타임 경고를 발생시킵니다(단, yield가 아닌 픽스처에서만). 게다가 픽스처가 동기 테스트의 준비를 수행하려는 것인지 다른 개발자가 알기 어렵게 만듭니다.

[anyio pytest 플러그인](https://anyio.readthedocs.io/en/stable/testing.html)은 비동기 픽스처를 사용하는 동기 테스트를 지원하지만, 몇 가지 제한이 있습니다.

### 픽스처 함수에 마크 적용

버전 7.4부터 폐지됨.

버전 9.0에서 제거.

픽스처 함수에 마크를 적용하는 것은 아무 효과가 없었지만, 사용자가 흔히 저지르는 실수입니다.

```python
@pytest.mark.usefixtures("clean_database")
@pytest.fixture
def user() -> User: ...
```

이 경우 사용자는 `user`가 호출될 때 `usefixtures` 마크가 의도대로 `clean_database` 픽스처를 사용하는 효과를 낼 것으로 기대했지만, 실제로는 아무 효과가 없습니다.

이제 pytest는 이 문제를 만나면 경고를 발생시키며, 향후 버전에서는 오류를 발생시킬 것입니다.

### 훅의 `py.path.local` 인수를 `pathlib.Path`로 대체

버전 7.0부터 폐지됨.

버전 9.0에서 제거.

`py.path.local`에서 [`pathlib`](../python/library/pathlib.md#module-pathlib "(python에서)")으로의 전환을 지원하기 위해 다음 훅은 이제 추가 인수를 받습니다.

- [`pytest_ignore_collect(collection_path: pathlib.Path)`](reference/reference.md#std-hook-pytest_ignore_collect): `path`에 해당
- [`pytest_collect_file(file_path: pathlib.Path)`](reference/reference.md#std-hook-pytest_collect_file): `path`에 해당
- [`pytest_pycollect_makemodule(module_path: pathlib.Path)`](reference/reference.md#std-hook-pytest_pycollect_makemodule): `path`에 해당
- [`pytest_report_header(start_path: pathlib.Path)`](reference/reference.md#std-hook-pytest_report_header): `startdir`에 해당
- [`pytest_report_collectionfinish(start_path: pathlib.Path)`](reference/reference.md#std-hook-pytest_report_collectionfinish): `startdir`에 해당

함께 있던 `py.path.local` 기반 경로는 사용 중단되었습니다. 이 훅들을 직접 호출하는 플러그인은 새 `pathlib.Path` 인수만 전달해야 하고, 사용자는 훅 구현을 새 `pathlib.Path` 인수를 사용하도록 바꿔야 합니다.

참고

[위에서 설명한](#node-ctor-fspath-deprecation) [`Node`](reference/reference.md#pytest.nodes.Node "_pytest.nodes.Node") 인수와 속성의 이름(새 속성이 `path`)은 훅의 상황(이전 인수가 `path`)과 **정반대**입니다.

이는 역사적인 이유로 생긴 아쉬운 결과이며, [py](https://pypi.org/project/py) 의존성을 서서히 제거해 나가면서 향후 버전에서 해결될 것입니다(더 자세한 논의는 [#9283](https://github.com/pytest-dev/pytest/issues/9283) 참고).

### `yield` 테스트

버전 4.0에서 제거: `yield` 테스트는 `xfail`로 처리됩니다.

버전 8.4에서 제거: `yield` 테스트는 수집 오류를 발생시킵니다.

pytest는 더 이상 `yield` 방식 테스트를 지원하지 않습니다. 이는 테스트 함수가 실제로 함수와 값을 `yield`하고, 그것이 적절한 테스트 메서드로 바뀌는 방식입니다. 예:

```python
def check(x, y):
    assert x**x == y

def test_squared():
    yield check, 2, 4
    yield check, 3, 9
```

이 코드는 실제 테스트 함수 두 개를 생성합니다.

이 형태의 테스트 함수는 픽스처를 제대로 지원하지 않으므로, 사용자는 `pytest.mark.parametrize`로 바꿔야 합니다:

```python
@pytest.mark.parametrize("x, y", [(2, 4), (3, 9)])
def test_squared(x, y):
    assert x**x == y
```

### nose용으로 작성된 테스트 지원

버전 7.2부터 폐지됨.

버전 8.0에서 제거.

이제 [nose](https://nose.readthedocs.io/en/latest/) 용으로 작성된 테스트의 실행 지원은 사용 중단되었습니다.

`nose`는 수년간 유지보수 전용 상태였으며, 코드베이스 곳곳에 영향을 미치기 때문에 이 플러그인을 유지보수하기가 만만치 않습니다(자세한 내용은 [#9886](https://github.com/pytest-dev/pytest/issues/9886) 참고).

#### setup/teardown

사용자가 놀랄 수 있는 점은, 평범한 `setup`과 `teardown` 메서드가 pytest 고유 기능이 아니라 사실 `nose` 지원의 일부라는 것입니다.

```python
class Test:
    def setup(self):
        self.resource = make_resource()

    def teardown(self):
        self.resource.close()

    def test_foo(self): ...

    def test_bar(self): ...
```

pytest 고유의 지원은 `setup_method`와 `teardown_method`를 사용하므로([메서드 및 함수 수준 준비/정리](how-to/xunit_setup.md#xunit-method-setup) 참고), 위 코드는 다음과 같이 바꿔야 합니다:

```python
class Test:
    def setup_method(self):
        self.resource = make_resource()

    def teardown_method(self):
        self.resource.close()

    def test_foo(self): ...

    def test_bar(self): ...
```

간단한 찾기/바꾸기로 전체 코드베이스에서 쉽게 할 수 있습니다.

#### @with_setup

다음과 같이 [@with_setup](https://docs.pytest.org/en/stable/deprecations/with-setup-nose.html)을 사용하는 코드:

```python
from nose.tools import with_setup

def setup_some_resource(): ...

def teardown_some_resource(): ...

@with_setup(setup_some_resource, teardown_some_resource)
def test_foo(): ...
```

이 코드도 지원되는 pytest 방식으로 이식해야 합니다. 한 가지 방법은 픽스처를 사용하는 것입니다:

```python
import pytest

def setup_some_resource(): ...

def teardown_some_resource(): ...

@pytest.fixture
def some_resource():
    setup_some_resource()
    yield
    teardown_some_resource()

def test_foo(some_resource): ...
```

#### `compat_co_firstlineno` 속성

Nose는 함수의 추론된 줄 번호를 재정의할 수 있도록 함수 객체에서 이 속성을 검사합니다. Pytest는 더 이상 이 속성을 따르지 않습니다.

### `pytest.skip`, `pytest.fail`, `pytest.exit`에 `msg=` 전달

버전 7.0부터 폐지됨.

버전 8.0에서 제거.

이제 [`pytest.skip()`](reference/reference.md#pytest.skip "pytest.skip"), [`pytest.fail()`](reference/reference.md#pytest.fail "pytest.fail"), [`pytest.exit()`](reference/reference.md#pytest.exit "pytest.exit")에 키워드 인수 `msg`를 전달하는 것은 사용 중단되었으며 대신 `reason`을 사용해야 합니다. 이 변경은 이 함수들과, 이미 `reason` 인수를 받는 `@pytest.mark.skip` 및 `@pytest.mark.xfail` 마커 사이에 일관성을 주기 위한 것입니다.

```python
def test_fail_example():
    # old
    pytest.fail(msg="foo")
    # new
    pytest.fail(reason="bar")

def test_skip_example():
    # old
    pytest.skip(msg="foo")
    # new
    pytest.skip(reason="bar")

def test_exit_example():
    # old
    pytest.exit(msg="foo")
    # new
    pytest.exit(reason="bar")
```

### `pytest.Instance` 수집기

버전 7.0에서 제거.

`pytest.Instance` 수집기 유형이 제거되었습니다.

이전에는 Python 테스트 메서드가 [`Class`](reference/reference.md#pytest.Class "pytest.Class") -> `Instance` -> [`Function`](reference/reference.md#pytest.Function "pytest.Function")으로 수집되었습니다. 이제 [`Class`](reference/reference.md#pytest.Class "pytest.Class")가 테스트 메서드를 직접 수집합니다.

`Instance`를 참조하는 플러그인은 대부분 `if isinstance(node, Instance): return` 같은 검사로 이를 무시하거나 건너뛰기 위한 것입니다. 이런 플러그인은 pytest>=7에서 `Instance`에 대한 고려를 제거하기만 하면 됩니다. 다만 이런 코드가 계속 동작하도록 `pytest.Instance`와 `_pytest.python.Instance`에 더미 타입을 두었으며, 이를 임포트하면 사용 중단 경고가 발생합니다. 이것은 pytest 8에서 제거되었습니다.

### `pytest.warns(None)` 사용

버전 7.0부터 폐지됨.

버전 8.0에서 제거.

[`pytest.warns(None)`](reference/reference.md#pytest.warns "pytest.warns")은 자주 잘못 사용되었기 때문에 이제 사용 중단되었습니다. 올바른 용도는 `pytest.warns()`나 `pytest.warns(Warning)`처럼 코드가 어떤 유형이든 경고를 하나 이상 발생시키는지 확인하는 것이었습니다.

예제는 [테스트에서 경고를 사용하는 그 밖의 사례](how-to/capture-warnings.md#warns-use-cases)를 참고하세요.

### `Parser.addoption`의 하위 호환 기능

버전 2.4부터 폐지됨.

버전 8.0에서 제거.

[`Parser.addoption`](reference/reference.md#pytest.Parser.addoption "pytest.Parser.addoption")의 여러 동작이 이제 pytest 8에서 제거되었습니다(pytest 2.4.0부터 사용 중단됨).

- `parser.addoption(..., help=".. %default ..")` - 대신 `%(default)s`를 사용하세요.
- `parser.addoption(..., type="int/string/float/complex")` - 대신 `type=int` 등을 사용하세요.

### `--strict` 명령줄 옵션(다시 도입됨)

버전 6.2부터 폐지됨.

버전 9.0에서 변경.

`--strict` 명령줄 옵션은 옵션의 역할을 더 잘 전달하는 `--strict-markers`로 대체되어 사용 중단된 상태였습니다.

버전 8.1에서 실수로 `--strict`의 사용 중단을 해제했습니다.

버전 9.0에서는 `--strict`가 새로운 [`strict`](reference/reference.md#confval-strict) 설정 옵션을 설정하도록 바꾸었습니다. 이제 이 옵션은 ([`strict_markers`](reference/reference.md#confval-strict_markers)를 포함해) 엄격성과 관련된 모든 옵션을 활성화합니다.

### `pytest_cmdline_preparse` 훅 구현

버전 7.0부터 폐지됨.

버전 8.0에서 제거.

`pytest_cmdline_preparse` 훅을 구현하는 것은 공식적으로 사용 중단되었습니다. 대신 [`pytest_load_initial_conftests`](reference/reference.md#std-hook-pytest_load_initial_conftests) 훅을 구현하세요.

```python
def pytest_cmdline_preparse(config: Config, args: List[str]) -> None: ...

# becomes:

def pytest_load_initial_conftests(
    early_config: Config, parser: Parser, args: List[str]
) -> None: ...
```

### pytest 8의 수집 변경 사항

새로운 기본 수집 노드 [`pytest.Directory`](reference/reference.md#pytest.Directory "pytest.Directory")를 추가했습니다. 파일 시스템 디렉터리를 위한 모든 수집기 노드는 이 클래스를 상속해야 합니다. 이는 파일 노드를 위한 기존 [`pytest.File`](reference/reference.md#pytest.File "pytest.File")에 대응합니다.

[`pytest.Package`](reference/reference.md#pytest.Package "pytest.Package")를 [`pytest.Directory`](reference/reference.md#pytest.Directory "pytest.Directory")의 하위 클래스로 변경했습니다. `Package`는 Python 패키지인 파일 시스템 디렉터리, 즉 `__init__.py` 파일이 있는 디렉터리를 나타냅니다.

이제 [`pytest.Package`](reference/reference.md#pytest.Package "pytest.Package")는 자신의 디렉터리에 있는 파일만 수집합니다. 이전에는 재귀적으로 수집했습니다. 하위 디렉터리는 하위 수집기 노드로 수집되므로, 파일 시스템 계층 구조를 그대로 반영하는 수집 트리가 만들어집니다.

[`session.name`](reference/reference.md#pytest.Session.name "pytest.Session.name")은 이제 `""`입니다. 이전에는 rootdir의 디렉터리 이름이었습니다. 이는 항상 `""`이었던 [`session.nodeid`](reference/reference.md#pytest.nodes.Node.nodeid "_pytest.nodes.Node.nodeid")와 일치합니다.

[`pytest.Directory`](reference/reference.md#pytest.Directory "pytest.Directory")의 하위 클래스인 새로운 구체 수집 노드 [`pytest.Dir`](reference/reference.md#pytest.Dir "pytest.Dir")을 추가했습니다. 이 노드는 [`pytest.Package`](reference/reference.md#pytest.Package "pytest.Package")가 아닌, 즉 `__init__.py` 파일이 없는 파일 시스템 디렉터리를 나타냅니다. `Package`와 비슷하게 자신의 디렉터리에 있는 파일만 수집하고, 하위 디렉터리는 하위 수집기 노드로 수집합니다.

이제 플러그인이 바꾸지 않는 한 파일과 디렉터리를 합쳐 알파벳 순서로 수집합니다. 이전에는 파일을 디렉터리보다 먼저 수집했습니다.

이제 rootdir 안에 있는 초기 인수에 대해, 수집 트리는 [rootdir](reference/customize.md#rootdir)까지의 디렉터리/패키지를 포함합니다. rootdir 밖의 파일은 바로 위 디렉터리/패키지만 수집합니다. 다만 rootdir 밖에서 수집하는 것은 권장하지 않습니다.

예를 들어 다음과 같은 파일 시스템 트리가 있을 때:

```python
myroot/
    pytest.ini
    top/
    ├── aaa
    │   └── test_aaa.py
    ├── test_a.py
    ├── test_b
    │   ├── __init__.py
    │   └── test_b.py
    ├── test_c.py
    └── zzz
        ├── __init__.py
        └── test_zzz.py
```

`pytest --collect-only top/`이 표시하는 수집 트리(명확성을 위해 원래는 숨겨지는 [`Session`](reference/reference.md#pytest.Session "pytest.Session") 노드를 추가함)는 이제 다음과 같습니다:

```python
<Session>
  <Dir myroot>
    <Dir top>
      <Dir aaa>
        <Module test_aaa.py>
          <Function test_it>
      <Module test_a.py>
        <Function test_it>
      <Package test_b>
        <Module test_b.py>
          <Function test_it>
      <Module test_c.py>
        <Function test_it>
      <Package zzz>
        <Module test_zzz.py>
          <Function test_it>
```

이전에는 다음과 같았습니다:

```python
<Session>
  <Module top/test_a.py>
    <Function test_it>
  <Module top/test_c.py>
    <Function test_it>
  <Module top/aaa/test_aaa.py>
    <Function test_it>
  <Package test_b>
    <Module test_b.py>
      <Function test_it>
  <Package zzz>
    <Module test_zzz.py>
      <Function test_it>
```

수집 트리의 특정한 형태에 의존하는 코드나 플러그인은 수정이 필요할 수 있습니다.

### [`pytest.Package`](reference/reference.md#pytest.Package "pytest.Package")는 더 이상 [`pytest.Module`](reference/reference.md#pytest.Module "pytest.Module")이나 [`pytest.File`](reference/reference.md#pytest.File "pytest.File")이 아님

버전 8.0에서 변경.

`Package` 수집기 노드는 Python 패키지, 즉 `__init__.py` 파일이 있는 디렉터리를 나타냅니다. 이전에는 `Package`가 (단일 Python 모듈을 나타내는) `pytest.Module`의 하위 타입이었고, 그 모듈은 `__init__.py` 파일이었습니다. 이는 설계 실수로 판단되었습니다(자세한 내용은 [#11137](https://github.com/pytest-dev/pytest/issues/11137)과 [#7777](https://github.com/pytest-dev/pytest/issues/7777) 참고).

이제 `Package` 노드의 `path` 속성은 `__init__.py` 파일 대신 패키지 디렉터리를 가리킵니다.

`__init__.py`에 대한 (`Package`가 아닌) `Module` 노드는 수집 중에 선택되면(예: `__init__.py` 파일을 포함하도록 [`python_files`](reference/reference.md#confval-python_files)를 설정한 경우) 여전히 존재할 수 있습니다.

### `__init__.py` 파일을 수집해도 더 이상 패키지를 수집하지 않음

버전 8.0에서 제거.

이제 `pytest pkg/__init__.py`를 실행하면 `pkg/__init__.py` 파일(모듈)만 수집합니다. 이전에는 디렉터리의 다른 테스트 파일을 포함해 `pkg` 패키지 전체를 수집했지만, `__init__.py` 파일 자체의 테스트는 제외했습니다([`python_files`](reference/reference.md#confval-python_files)를 `__init__.py` 파일을 허용하도록 변경한 경우는 예외).

패키지 전체를 수집하려면 디렉터리만 지정하세요: `pytest pkg`.

### `pytest.collect` 모듈

버전 6.0부터 폐지됨.

버전 7.0에서 제거.

`pytest.collect` 모듈은 더 이상 공개 API의 일부가 아니며, 이제 모든 이름을 `pytest`에서 직접 임포트해야 합니다.

### `pytest_warning_captured` 훅

버전 6.0부터 폐지됨.

버전 7.0에서 제거.

이 훅에는 `pytest-xdist`가 직렬화할 수 없는 `item` 매개변수가 있습니다.

대신 `item` 매개변수를 `nodeid` 매개변수로 대체한 `pytest_warning_recorded` 훅을 사용하세요.

### `pytest._fillfuncargs` 함수

버전 6.0부터 폐지됨.

버전 7.0에서 제거.

이 함수는 오래된 플러그인과의 하위 호환성을 위해 유지되었습니다.

이 기능은 직접 사용하도록 만들어진 것이 아니지만, 꼭 대체해야 한다면 `function._request._fillfixtures()`를 사용하세요. 다만 이는 공개 API가 아니며 앞으로 깨질 수 있습니다.

### `--no-print-logs` 명령줄 옵션

버전 5.4부터 폐지됨.

버전 6.0에서 제거.

`--no-print-logs` 옵션과 `log_print` ini 설정이 제거되었습니다. 이를 사용했다면 대신 `--show-capture`를 사용하세요.

`pytest 3.5.0`에서 `--show-capture` 명령줄 옵션이 추가되어, 테스트가 실패했을 때 캡처된 출력을 표시하는 방법을 `no`, `stdout`, `stderr`, `log`, `all`(기본값) 중에서 지정할 수 있습니다.

### 결과 로그(`--result-log`)

버전 4.0부터 폐지됨.

버전 6.0에서 제거.

`--result-log` 옵션은 런타임에 분석할 수 있는 테스트 보고서 스트림을 생성하지만, 사용자가 파서를 직접 구현해야 하는 자체 형식을 사용합니다.

[pytest-reportlog](https://pypi.org/project/pytest-reportlog) 플러그인은 한 줄에 JSON 객체 하나를 생성하는, 더 표준적이고 확장 가능한 대안인 `--report-log` 옵션을 제공하며 같은 용도를 충족할 것입니다. 사용해 보고 의견을 보내 주세요.

플러그인에 대한 계획과 사용자 수에 따라 `pytest-reportlog` 플러그인은 언젠가 코어에 병합될 수도 있습니다.

### `pytest_collect_directory` 훅

버전 6.0에서 제거.

`pytest_collect_directory` 훅은 수년간 제대로 동작하지 않았습니다(호출은 되었지만 결과가 무시되었습니다). 대신 [`pytest_collection_modifyitems`](reference/reference.md#std-hook-pytest_collection_modifyitems)를 사용하는 것을 고려해 보세요.

### TerminalReporter.writer

버전 6.0에서 제거.

`TerminalReporter.writer` 속성은 사용 중단되었으며 더 이상 사용해서는 안 됩니다. 이 속성은 의도치 않게 해당 플러그인의 공개 API로 노출되었고 플러그인을 `py.io.TerminalWriter`에 지나치게 묶어 둡니다.

`TerminalReporter.writer`를 직접 사용하던 플러그인은 대신 같은 기능을 제공하는 `TerminalReporter` 메서드를 사용해야 합니다.

### `junit_family` 기본값이 “xunit2”로 변경됨

버전 6.0에서 변경.

`junit_family` 옵션의 기본값이 pytest 6.0에서 `xunit2`로 바뀝니다. 이는 이전 `xunit1` 형식을 갱신한 것으로, 이런 유형의 파일을 다루는 최신 도구(예: Jenkins, Azure Pipelines 등)에서 기본적으로 지원됩니다.

새 `xunit2` 형식을 사용해 보고, JUnit XML 파일을 사용하는 도구가 이를 지원하는지 확인하는 것이 좋습니다.

새 형식을 사용하려면 설정 파일을 다음과 같이 바꾸세요:

tomlini

```toml
[pytest]
junit_family = "xunit2"
```

```ini
[pytest]
junit_family = xunit2
```

사용하는 도구가 새 형식을 지원하지 않는 것으로 확인되어 레거시 버전을 계속 사용하고 싶다면, 대신 옵션을 `legacy`로 설정하세요:

tomlini

```toml
[pytest]
junit_family = "legacy"
```

```ini
[pytest]
junit_family = legacy
```

`legacy`를 사용하면 기본 형식이 `xunit2`가 되는 pytest 6.0으로 업그레이드해도 레거시/xunit1 형식을 계속 사용하게 됩니다.

사용자에게 전환을 알리기 위해, 명령줄에 `--junit-xml` 옵션이 지정되었지만 `pytest.ini`에 `junit_family`가 명시적으로 설정되지 않은 경우 pytest가 경고를 발생시킵니다.

`xunit2` 형식을 지원하는 것으로 알려진 서비스:

- [JUnit](https://plugins.jenkins.io/junit) 플러그인을 사용하는 [Jenkins](https://www.jenkins.io/).
- [Azure Pipelines](https://azure.microsoft.com/en-us/services/devops/pipelines).

### 노드 생성이 `Node.from_parent`로 변경됨

버전 6.0에서 변경.

이제 노드를 생성할 때는 이름 있는 생성자 `from_parent`를 사용해야 합니다. API 표면을 이렇게 제한하는 것은 수집 트리를 더 쉽고 간단하게 리팩터링할 수 있게 하기 위한 것입니다.

즉, 이제 `MyItem(name="foo", parent=collector, obj=42)` 대신 `MyItem.from_parent(collector, name="foo")`를 호출해야 합니다.

이전 버전의 pytest를 지원하면서 경고를 억제하려는 플러그인은 `hasattr`를 사용해 해당 버전에 `from_parent`가 있는지 확인할 수 있습니다:

```python
def pytest_pycollect_makeitem(collector, name, obj):
    if hasattr(MyItem, "from_parent"):
        item = MyItem.from_parent(collector, name="foo")
        item.obj = 42
        return item
    else:
        return MyItem(name="foo", parent=collector, obj=42)
```

`from_parent`는 매개변수를 키워드 인수로만 전달해 호출해야 합니다.

### `pytest.fixture` 인수는 키워드 전용

버전 6.0에서 제거.

pytest.fixture()에 인수를 위치 인수로 전달하는 기능이 제거되었습니다. 대신 키워드로 전달하세요.

### `fixturenames`의 별칭 `funcargnames`

버전 6.0에서 제거.

`FixtureRequest`, `Metafunc`, `Function` 클래스는 연관된 픽스처의 이름을 그 이름에 걸맞은 `fixturenames` 속성으로 추적합니다.

pytest 2.3 이전에는 이 속성의 이름이 `funcargnames`였으며, 그 이후로는 이를 별칭으로 유지해 왔습니다. 우리나 플러그인 작성자가 픽스처 이름과 `pytest.mark.parametrize` 같은 픽스처가 아닌 것이 제공하는 이름을 구별해야 하는 곳에서 자주 혼란을 주므로, 마침내 제거할 때가 되었습니다.

### `pytest.config` 전역 객체

버전 5.0에서 제거.

`pytest.config` 전역 객체는 사용 중단되었습니다. 대신 (`request` 픽스처를 통해) `request.config`를 사용하거나, 플러그인 작성자라면 `pytest_configure(config)` 훅을 사용하세요. 많은 훅이 예를 들어 `session.config`나 `item.config`를 통해 간접적으로 `config` 객체에 접근할 수도 있습니다.

### `pytest.raises`의 `"message"` 매개변수

버전 5.0에서 제거.

이 매개변수가 예외 메시지와 일치하는지 검사한다고 생각하는 것은 흔한 실수입니다. 실제로는 `pytest.raises` 검사가 실패할 때 사용자 지정 메시지를 제공하는 역할만 합니다. 사용자가 이런 실수를 하지 않도록, 그리고 거의 사용되지 않는 것으로 보이므로, pytest는 당분간 대안을 제공하지 않고 이를 사용 중단합니다.

이 매개변수의 타당한 용도가 있다면, `with` 문 끝에서 `pytest.fail`을 직접 호출하기만 해도 같은 결과를 얻을 수 있다는 점을 고려하세요.

예를 들면 다음과 같습니다.

```python
with pytest.raises(TimeoutError, message="Client got unexpected message"):
    wait_for(websocket.recv(), 0.5)
```

다음과 같이 바뀝니다:

```python
with pytest.raises(TimeoutError):
    wait_for(websocket.recv(), 0.5)
    pytest.fail("Client got unexpected message")
```

이 사용 중단과 향후 제거에 여전히 우려가 있다면 [#3974](https://github.com/pytest-dev/pytest/issues/3974)에 의견을 남겨 주세요.

### 두 번째 인수로 문자열을 사용하는 `raises` / `warns`

버전 5.0에서 제거.

대신 이들의 컨텍스트 관리자 형태를 사용하세요. 필요하면 `exec`를 직접 호출하세요.

예제:

```python
pytest.raises(ZeroDivisionError, "1 / 0")
pytest.raises(SyntaxError, "a $ b")

pytest.warns(DeprecationWarning, "my_function()")
pytest.warns(SyntaxWarning, "assert(1, 2)")
```

다음과 같이 바뀝니다:

```python
with pytest.raises(ZeroDivisionError):
    1 / 0
with pytest.raises(SyntaxError):
    exec("a $ b")  # exec is required for invalid syntax

with pytest.warns(DeprecationWarning):
    my_function()
with pytest.warns(SyntaxWarning):
    exec("assert(1, 2)")  # exec is used to avoid a top-level warning
```

### 사용자 지정 수집기에서 `Class` 사용

버전 4.0에서 제거.

`Collector` 하위 클래스에서 수집되는 노드의 유형을 사용자 지정하는 방법으로 `"Class"`라는 이름의 객체를 사용하는 것은 사용 중단되었습니다. 대신 `pytest_pycollect_makeitem`을 사용해 수집 중에 노드 유형을 사용자 지정해야 합니다.

이 문제는 새로운 수집 유형을 만드는 고급 플러그인에만 영향을 주므로, 이 경고 메시지가 보이면 작성자가 코드를 바꿀 수 있도록 연락해 주세요.

### `pytest.mark.parametrize` 안의 마크

버전 4.0에서 제거.

`pytest.mark.parametrize` 호출의 값에 마크를 적용하는 것은 이제 사용 중단되었습니다. 예를 들면 다음과 같습니다:

```python
@pytest.mark.parametrize(
    "a, b",
    [
        (3, 9),
        pytest.mark.xfail(reason="flaky")(6, 36),
        (10, 100),
        (20, 200),
        (40, 400),
        (50, 500),
    ],
)
def test_foo(a, b): ...
```

이 코드는 위 parametrize 호출의 `(6, 36)` 값에 `pytest.mark.xfail(reason="flaky")` 마크를 적용합니다.

이 방식은 읽고 이해하기 어렵다고 여겨졌으며, 구현 또한 마크 아키텍처의 추가적인 내부 개선을 가로막는 문제를 코드에 일으켰습니다.

코드를 갱신하려면 `pytest.param`을 사용하세요:

```python
@pytest.mark.parametrize(
    "a, b",
    [
        (3, 9),
        pytest.param(6, 36, marks=pytest.mark.xfail(reason="flaky")),
        (10, 100),
        (20, 200),
        (40, 400),
        (50, 500),
    ],
)
def test_foo(a, b): ...
```

### `pytest_funcarg__` 접두사

버전 4.0에서 제거.

아주 초기의 pytest 버전에서는 `pytest_funcarg__` 접두사를 사용해 픽스처를 정의할 수 있었습니다:

```python
def pytest_funcarg__data():
    return SomeData()
```

`@pytest.fixture` 데코레이터로 바꾸세요:

```python
@pytest.fixture
def data():
    return SomeData()
```

### setup.cfg 파일의 [pytest] 섹션

버전 4.0에서 제거.

다른 distutils 명령과의 충돌을 피하기 위해 `setup.cfg` 파일의 `[pytest]` 섹션 이름은 이제 `[tool:pytest]`로 지정해야 합니다.

### Metafunc.addcall

버전 4.0에서 제거.

`Metafunc.addcall`은 현재 매개변수화 메커니즘의 전신이었습니다. 대신 [`pytest.Metafunc.parametrize()`](reference/reference.md#pytest.Metafunc.parametrize "pytest.Metafunc.parametrize")를 사용해야 합니다.

예제:

```python
def pytest_generate_tests(metafunc):
    metafunc.addcall({"i": 1}, id="1")
    metafunc.addcall({"i": 2}, id="2")
```

다음과 같이 바뀝니다:

```python
def pytest_generate_tests(metafunc):
    metafunc.parametrize("i", [1, 2], ids=["1", "2"])
```

### `cached_setup`

버전 4.0에서 제거.

`request.cached_setup`은 픽스처에서 사용할 수 있는 준비/정리 메커니즘의 전신이었습니다.

예제:

```python
@pytest.fixture
def db_session():
    return request.cached_setup(
        setup=Session.create, teardown=lambda session: session.close(), scope="module"
    )
```

표준 픽스처 메커니즘을 사용하도록 다음과 같이 갱신해야 합니다:

```python
@pytest.fixture(scope="module")
def db_session():
    session = Session.create()
    yield session
    session.close()
```

자세한 내용은 [문서의 funcarg 비교 섹션](https://docs.pytest.org/en/stable/funcarg_compare.html)을 참고하세요.

### 최상위가 아닌 conftest 파일의 pytest_plugins

버전 4.0에서 제거.

이제 최상위가 아닌 conftest.py 파일에서 [`pytest_plugins`](reference/reference.md#globalvar-pytest_plugins)를 정의하는 것은 사용 중단되었습니다. 참조한 플러그인을 *전역으로* 활성화하기 때문인데, 다른 모든 pytest 기능에서 `conftest.py` 파일은 그 위치나 그 아래에 있는 테스트에만 *활성화*되므로 이는 뜻밖의 동작입니다.

### `Config.warn`과 `Node.warn`

버전 4.0에서 제거.

이 메서드들은 pytest 내부 경고 시스템의 일부였지만, `3.8`부터 pytest는 자체 경고에 내장 경고 시스템을 사용하므로 이 두 함수는 이제 사용 중단되었습니다.

`Config.warn`은 표준 `warnings.warn` 호출로 바꿔야 합니다. 예:

```python
config.warn("C1", "some warning")
```

다음과 같이 바뀝니다:

```python
warnings.warn(pytest.PytestWarning("some warning"))
```

`Node.warn`은 이제 두 가지 시그니처를 지원합니다.

- `node.warn(PytestWarning("some message"))`: 이제 이 함수를 호출하는 **권장** 방법입니다. 경고 인스턴스는 PytestWarning 또는 그 하위 클래스여야 합니다.
- `node.warn("CI", "some message")`: 이 코드/메시지 형태는 **제거**되었으며 위의 경고 인스턴스 형태로 변환해야 합니다.

### record_xml_property

버전 4.0에서 제거.

이제 `record_xml_property` 픽스처는 더 범용적인 `record_property`로 대체되어 사용 중단되었습니다. `record_property`는 다른 소비자(예: `pytest-html`)가 테스트 실행에 대한 사용자 지정 정보를 얻는 데 사용할 수 있습니다.

API가 같으므로 픽스처의 이름만 바꾸면 됩니다:

```python
def test_foo(record_xml_property): ...
```

다음과 같이 변경하세요:

```python
def test_foo(record_property): ...
```

### `pytest.main()`에 명령줄 문자열 전달

버전 4.0에서 제거.

`pytest.main()`에 명령줄 문자열을 전달하는 것은 사용 중단되었습니다:

```python
pytest.main("-v -s")
```

대신 리스트를 전달하세요:

```python
pytest.main(["-v", "-s"])
```

문자열을 전달하면 사용자는 pytest가 자신이 작업 중인 셸(예: `bash`나 `Powershell`)의 규칙을 사용해 그 명령줄을 해석할 것으로 기대하지만, 이식성 있게 그렇게 하는 것은 매우 어렵거나 불가능합니다.

### 픽스처를 직접 호출

버전 4.0에서 제거.

테스트 함수에서 요청하는 대신 픽스처 함수를 직접 호출하는 것은 사용 중단되었습니다.

예를 들면 다음과 같습니다.

```python
@pytest.fixture
def cell():
    return ...

@pytest.fixture
def full_cell():
    cell = cell()
    cell.make_full()
    return cell
```

이는 새 사용자에게 큰 혼란의 원인입니다. 새 사용자는 픽스처 함수를 호출하기도 하고 테스트 함수에서 요청하기도 하면서 둘을 섞어 쓰는 경우가 많은데, 이는 픽스처 해석 모델을 깨뜨립니다.

이런 경우에는 의존하는 픽스처에서 해당 함수를 직접 요청하기만 하면 됩니다:

```python
@pytest.fixture
def cell():
    return ...

@pytest.fixture
def full_cell(cell):
    cell.make_full()
    return cell
```

또는 픽스처 함수가 테스트 안에서 여러 번 호출되거나(위 패턴을 적용하기 어려움) 코드를 최소한으로 바꾸고 싶다면, `name` 매개변수와 함께 원래 함수를 호출하는 픽스처를 만들 수 있습니다:

```python
def cell():
    return ...

@pytest.fixture(name="cell")
def cell_fixture():
    return cell()
```

### `Node`를 통한 내부 클래스 접근

버전 4.0에서 제거.

`Node` 인스턴스를 통해 `Module`, `Function`, `Class`, `Instance`, `File`, `Item`에 접근하면 이제 다음 경고가 발생합니다:

```text
usage of Function.Module is deprecated, please use pytest.Module instead
```

사용자는 그냥 `import pytest`를 하고 `pytest` 모듈을 사용해 이 객체들에 접근해야 합니다.

이는 수년 동안 사용 중단된 것으로 문서화되어 있었지만, 이제야 실제로 사용 중단 경고를 내보냅니다.

### `Node.get_marker`

버전 4.0에서 제거.

대규모 [Marker revamp and iteration](https://docs.pytest.org/en/stable/historical-notes.html#marker-revamp)의 일부로 `_pytest.nodes.Node.get_marker`가 제거되었습니다. 코드를 갱신하는 방법에 대한 도움말은 [문서](https://docs.pytest.org/en/stable/historical-notes.html#update-marker-code)를 참고하세요.

### `somefunction.markname`

버전 4.0에서 제거.

대규모 [Marker revamp and iteration](https://docs.pytest.org/en/stable/historical-notes.html#marker-revamp)의 일부로 `MarkInfo` 사용은 이미 사용 중단되었습니다. 요소의 마커를 가져오는 유일하게 올바른 방법은 `node.iter_markers(name)`입니다.

### `pytest_namespace`

버전 4.0에서 제거.

이 훅은 설정과 초기화에 관한 pytest 내부를 크게 복잡하게 만들어 일부 버그 수정과 리팩터링을 불가능하게 하므로 사용 중단되었습니다.

사용 예:

```python
class MySymbol: ...

def pytest_namespace():
    return {"my_symbol": MySymbol()}
```

이 훅에 의존하는 플러그인 작성자는 대신 사용자가 (적절한 공개 API를 갖춘) 플러그인 모듈을 직접 임포트하도록 요구해야 합니다.

임시방편으로 플러그인 작성자는 여전히 자신의 이름을 pytest의 네임스페이스에 주입할 수 있으며, 보통 `pytest_configure` 중에 합니다:

```python
import pytest

def pytest_configure():
    pytest.my_symbol = MySymbol()
```
