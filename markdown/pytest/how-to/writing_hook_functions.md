<!-- 원문: https://docs.pytest.org/en/stable/how-to/writing_hook_functions.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 훅 함수 작성하기

## 훅 함수 검증과 실행

pytest는 주어진 훅 명세에 대해 등록된 플러그인의 훅 함수를 호출합니다. 모든 테스트 항목의 수집이 완료된 뒤 pytest가 호출하는 `pytest_collection_modifyitems(session, config, items)` 훅의 전형적인 훅 함수를 살펴보겠습니다.

플러그인에 `pytest_collection_modifyitems` 함수를 구현하면, pytest는 등록하는 동안 명세와 일치하는 인수 이름을 사용했는지 확인하고 그렇지 않으면 중단합니다.

가능한 구현을 살펴보겠습니다.

```python
def pytest_collection_modifyitems(config, items):
    # called after collection is completed
    # you can modify the ``items`` list
    ...
```

여기서 `pytest`는 `config`(pytest 설정 객체)와 `items`(수집된 테스트 항목의 리스트)를 전달하지만, 함수 시그니처에 적지 않은 `session` 인수는 전달하지 않습니다. 이렇게 인수를 동적으로 “가지치기”하므로 `pytest`는 “향후 호환성”을 갖습니다. 기존 훅 구현의 시그니처를 깨뜨리지 않고 새로운 이름의 훅 매개변수를 도입할 수 있기 때문입니다. pytest 플러그인이 전반적으로 오랫동안 호환성을 유지하는 이유 중 하나입니다.

`pytest_runtest_*`가 아닌 훅 함수는 예외를 발생시킬 수 없다는 점에 유의하세요. 예외를 발생시키면 pytest 실행이 망가집니다.

## firstresult: None이 아닌 첫 결과에서 멈추기

`pytest` 훅에 대한 호출은 대부분 호출된 훅 함수의 None이 아닌 결과를 모두 담은 **결과 리스트**를 냅니다.

일부 훅 명세는 `firstresult=True` 옵션을 사용합니다. 이 경우 훅 호출은 등록된 N개의 함수 중 하나가 처음으로 None이 아닌 결과를 반환할 때까지만 실행되고, 그 결과가 전체 훅 호출의 결과가 됩니다. 이때 나머지 훅 함수는 호출되지 않습니다.

## 훅 래퍼: 다른 훅의 앞뒤에서 실행하기

pytest 플러그인은 다른 훅 구현의 실행을 감싸는 훅 래퍼를 구현할 수 있습니다. 훅 래퍼는 정확히 한 번 yield하는 제너레이터 함수입니다. pytest는 훅을 호출할 때 먼저 훅 래퍼를 실행하며 일반 훅과 같은 인수를 전달합니다.

훅 래퍼의 yield 지점에서 pytest는 다음 훅 구현을 실행하고 그 결과를 yield 지점으로 반환하거나, 예외가 발생했다면 예외를 전파합니다.

다음은 훅 래퍼를 정의하는 예입니다.

```python
import pytest

@pytest.hookimpl(wrapper=True)
def pytest_pyfunc_call(pyfuncitem):
    do_something_before_next_hook_executes()

    # If the outcome is an exception, will raise the exception.
    res = yield

    new_res = post_process_result(res)

    # Override the return value to the plugin system.
    return new_res
```

훅 래퍼는 훅의 결과를 반환하거나 예외를 발생시켜야 합니다.

많은 경우 래퍼는 실제 훅 구현의 앞뒤에서 추적이나 다른 부수 효과만 수행하면 되므로 `yield`의 결과 값을 반환하면 됩니다. 가장 간단한(하지만 쓸모없는) 훅 래퍼는 `return (yield)`입니다.

다른 경우에는 래퍼가 결과를 조정하거나 변형하고 싶을 수 있으며, 이때는 새 값을 반환하면 됩니다. 하위 훅의 결과가 변경 가능한 객체라면 래퍼가 그 결과를 수정할 수도 있지만 피하는 편이 나을 것입니다.

훅 구현이 예외로 실패했다면, 래퍼는 `yield`를 `try-catch-finally`로 감싸 그 예외를 전파하거나 억제하거나 전혀 다른 예외를 발생시켜 처리할 수 있습니다.

자세한 내용은 [훅 래퍼에 대한 pluggy 문서](https://pluggy.readthedocs.io/en/stable/index.html#hookwrappers "(pluggy에서)")를 참고하세요.

## 훅 함수 순서/호출 예제

주어진 훅 명세에 대해 구현이 둘 이상 있을 수 있으므로, 일반적으로 `hook` 실행을 `1:N` 함수 호출로 봅니다. 여기서 `N`은 등록된 함수의 수입니다. 어떤 훅 구현이 다른 구현보다 앞에 오거나 뒤에 오도록, 즉 크기가 `N`인 함수 목록에서의 위치에 영향을 주는 방법이 있습니다.

```python
# Plugin 1
@pytest.hookimpl(tryfirst=True)
def pytest_collection_modifyitems(items):
    # will execute as early as possible
    ...

# Plugin 2
@pytest.hookimpl(trylast=True)
def pytest_collection_modifyitems(items):
    # will execute as late as possible
    ...

# Plugin 3
@pytest.hookimpl(wrapper=True)
def pytest_collection_modifyitems(items):
    # will execute even before the tryfirst one above!
    try:
        return (yield)
    finally:
        # will execute after all non-wrappers executed
        ...
```

실행 순서는 다음과 같습니다.

1. Plugin3의 pytest_collection_modifyitems가 yield 지점까지 호출됩니다. 훅 래퍼이기 때문입니다.
2. Plugin1의 pytest_collection_modifyitems가 호출됩니다. `tryfirst=True`로 마크되어 있기 때문입니다.
3. Plugin2의 pytest_collection_modifyitems가 호출됩니다. `trylast=True`로 마크되어 있기 때문입니다(하지만 이 마크가 없어도 Plugin1 다음에 옵니다).
4. 그런 다음 Plugin3의 pytest_collection_modifyitems가 yield 지점 이후의 코드를 실행합니다. yield는 래퍼가 아닌 구현을 호출한 결과를 받거나, 래퍼가 아닌 구현에서 예외가 발생했다면 예외를 발생시킵니다.

훅 래퍼에도 `tryfirst`와 `trylast`를 사용할 수 있으며, 이 경우 훅 래퍼끼리의 순서에 영향을 줍니다.

참고

pytest는 이름이 `pytest_`로 시작하는 훅 구현만 찾습니다. `@pytest.hookimpl`의 `specname` 인수를 사용하면 구현에 다른 접미사를 붙일 수 있지만(예: `pytest_collection_modifyitems_tryfirst`), 함수 이름은 여전히 `pytest_`로 시작해야 합니다. `my_collection_modifyitems`라는 이름의 훅 구현은 `@pytest.hookimpl(specname="pytest_collection_modifyitems")`로 데코레이트하더라도 무시됩니다.

## 새 훅 선언하기

참고

여기서는 새 훅을 추가하는 방법과 일반적인 동작 방식을 간단히 살펴봅니다. 더 완전한 개요는 [pluggy 문서](https://pluggy.readthedocs.io/en/latest/)에서 볼 수 있습니다.

플러그인과 `conftest.py` 파일은 새 훅을 선언할 수 있으며, 다른 플러그인은 이를 구현해 동작을 바꾸거나 새 플러그인과 상호 작용할 수 있습니다.

**pytest_addhooks(*pluginmanager*)**
  [`pluginmanager.add_hookspecs(module_or_class, prefix)`](../reference/reference.md#pytest.PytestPluginManager.add_hookspecs "pytest.PytestPluginManager.add_hookspecs")를 호출해 새 훅을 추가할 수 있도록 플러그인 등록 시점에 호출됩니다.

  **매개변수:**
    **pluginmanager** – pytest 플러그인 관리자입니다.

  참고

  이 훅은 훅 래퍼와 호환되지 않습니다.

  ### conftest 플러그인에서 사용하기

  conftest 플러그인이 이 훅을 구현하면 conftest가 등록될 때 즉시 호출됩니다.

훅은 대개 아무것도 하지 않는 함수로 선언하며, 훅이 언제 호출되고 어떤 반환값을 기대하는지 설명하는 문서만 담습니다. 함수 이름은 반드시 `pytest_`로 시작해야 합니다. 그렇지 않으면 pytest가 인식하지 못합니다.

예를 들어 보겠습니다. 다음 코드가 `sample_hook.py` 모듈에 있다고 가정합니다.

```python
def pytest_my_hook(config):
    """
    Receives the pytest config and does things with it
    """
```

훅을 pytest에 등록하려면 별도의 모듈이나 클래스로 구성해야 합니다. 그런 다음 `pytest_addhooks` 함수(이것 자체도 pytest가 제공하는 훅입니다)를 사용해 이 클래스나 모듈을 `pluginmanager`에 전달할 수 있습니다.

```python
def pytest_addhooks(pluginmanager):
    """This example assumes the hooks are grouped in the 'sample_hook' module."""
    from my_app.tests import sample_hook

    pluginmanager.add_hookspecs(sample_hook)
```

실제 예제는 [xdist](https://github.com/pytest-dev/pytest-xdist)의 [newhooks.py](https://github.com/pytest-dev/pytest-xdist/blob/v3.8.0/src/xdist/newhooks.py)를 참고하세요.

훅은 픽스처와 다른 훅 모두에서 호출할 수 있습니다. 두 경우 모두 `config` 객체에 있는 `hook` 객체를 통해 훅을 호출합니다. 대부분의 훅은 `config` 객체를 직접 받으며, 픽스처는 같은 객체를 제공하는 `pytestconfig` 픽스처를 사용할 수 있습니다.

```python
@pytest.fixture()
def my_fixture(pytestconfig):
    # call the hook called "pytest_my_hook"
    # 'result' will be a list of return values from all registered functions.
    result = pytestconfig.hook.pytest_my_hook(config=pytestconfig)
```

참고

훅은 키워드 인수로만 매개변수를 받습니다.

이제 훅을 사용할 준비가 되었습니다. 이 훅에 함수를 등록하려면 다른 플러그인이나 사용자가 자신의 `conftest.py`에 올바른 시그니처로 `pytest_my_hook` 함수를 정의하기만 하면 됩니다.

예제:

```python
def pytest_my_hook(config):
    """
    Print all active hooks to the screen.
    """
    print(config.hook)
```

참고

다른 훅과 달리 [`pytest_generate_tests`](../reference/reference.md#std-hook-pytest_generate_tests) 훅은 테스트 모듈이나 테스트 클래스 안에 정의해도 탐색됩니다. 다른 훅은 [conftest.py 플러그인](writing_plugins.md#localplugin)이나 외부 플러그인에 있어야 합니다. [픽스처와 테스트 함수를 매개변수화하는 방법](parametrize.md#parametrize-basics)과 [훅](../reference/reference.md#hook-reference)을 참고하세요.

## pytest_addoption에서 훅 사용하기

때로는 다른 플러그인의 훅을 바탕으로 한 플러그인이 명령줄 옵션을 정의하는 방식을 바꿔야 할 때가 있습니다. 예를 들어 어떤 플러그인이 제공하는 명령줄 옵션의 기본값을 다른 플러그인이 정의해야 할 수 있습니다. 플러그인 관리자를 사용하면 훅을 설치하고 사용해 이를 구현할 수 있습니다. 플러그인은 다음과 같이 훅을 정의하고 추가한 뒤 pytest_addoption을 사용합니다.

```python
# contents of hooks.py

# Use firstresult=True because we only want one plugin to define this
# default value
@hookspec(firstresult=True)
def pytest_config_file_default_value():
    """Return the default value for the config file command line option."""

# contents of myplugin.py

def pytest_addhooks(pluginmanager):
    """This example assumes the hooks are grouped in the 'hooks' module."""
    from . import hooks

    pluginmanager.add_hookspecs(hooks)

def pytest_addoption(parser, pluginmanager):
    default_value = pluginmanager.hook.pytest_config_file_default_value()
    parser.addoption(
        "--config-file",
        help="Config file to use, defaults to %(default)s",
        default=default_value,
    )
```

그러면 (setuptools 엔트리 포인트나 `-p` 명령줄 옵션으로 설치된) 다른 플러그인이 기본값을 제공하는 훅 구현을 정의할 수 있습니다.

```python
# contents of third_party_plugin.py

def pytest_config_file_default_value():
    return "config.yaml"
```

참고

**conftest.py 파일의 훅 구현은 다른 플러그인이** `pytest_addoption()`**을 실행하는 동안에는 사용할 수 없습니다**. conftest.py 파일은 내장 플러그인, 서드파티 플러그인, 명령줄 플러그인이 (`pytest_addoption()` 훅의 실행을 포함해) 이미 초기화된 *뒤에* 탐색되고 로드되기 때문입니다.

하지만 [초기 conftest 파일](writing_plugins.md#pluginorder) 자체는 `pytest_addoption()`을 구현해 자체 명령줄 옵션을 추가할 *수 있습니다*. 초기 conftest가 로드되면 그 `pytest_addoption()` 훅이 즉시 호출됩니다.

플러그인의 `pytest_addoption()`이 실행되는 동안에는 먼저 로드된 플러그인의 훅 구현만 사용할 수 있습니다. 여기에는 다음이 포함됩니다.

- 내장 플러그인
- 명령줄에서 `-p`로 명시적으로 로드한 플러그인
- (setuptools 엔트리 포인트로) 설치된 서드파티 플러그인
- `PYTEST_PLUGINS` 환경 변수로 지정한 플러그인

전체 플러그인 탐색 순서는 [도구 시작 시 플러그인 탐색 순서](writing_plugins.md#pluginorder)를 참고하세요.

## 서드파티 플러그인의 훅을 선택적으로 사용하기

위에서 설명한 대로 플러그인의 새 훅을 사용하는 일은 표준 [검증 메커니즘](#validation) 때문에 조금 까다로울 수 있습니다. 설치되지 않은 플러그인에 의존하면 검증이 실패하고, 사용자는 오류 메시지를 이해하기 어려울 것입니다.

한 가지 방법은 플러그인 모듈에 훅 함수를 직접 선언하는 대신 훅 구현을 새 플러그인으로 미루는 것입니다. 예를 들면 다음과 같습니다.

```python
# contents of myplugin.py

class DeferPlugin:
    """Simple plugin to defer pytest-xdist hook functions."""

    def pytest_testnodedown(self, node, error):
        """standard xdist hook function."""

def pytest_configure(config):
    if config.pluginmanager.hasplugin("xdist"):
        config.pluginmanager.register(DeferPlugin())
```

이렇게 하면 어떤 플러그인이 설치되어 있는지에 따라 조건부로 훅을 설치할 수 있다는 이점도 있습니다.

## 훅 함수 사이에서 항목에 데이터 저장하기

플러그인은 한 훅 구현에서 [`Item`](../reference/reference.md#pytest.Item "pytest.Item")에 데이터를 저장하고 다른 훅 구현에서 접근해야 하는 경우가 많습니다. 흔한 해결책은 항목에 비공개 어트리뷰트를 직접 할당하는 것이지만, mypy 같은 타입 검사기는 이를 좋아하지 않으며 다른 플러그인과 충돌할 수도 있습니다. 그래서 pytest는 더 나은 방법인 [`item.stash`](../reference/reference.md#pytest.nodes.Node.stash "_pytest.nodes.Node.stash")를 제공합니다.

플러그인에서 “stash”를 사용하려면 먼저 플러그인의 최상위 수준 어딘가에 “stash 키”를 만듭니다.

```python
been_there_key = pytest.StashKey[bool]()
done_that_key = pytest.StashKey[str]()
```

그런 다음 어느 시점에 이 키를 사용해 데이터를 저장합니다.

```python
def pytest_runtest_setup(item: pytest.Item) -> None:
    item.stash[been_there_key] = True
    item.stash[done_that_key] = "no"
```

그리고 다른 시점에 데이터를 가져옵니다.

```python
def pytest_runtest_teardown(item: pytest.Item) -> None:
    if not item.stash[been_there_key]:
        print("Oh?")
    item.stash[done_that_key] = "yes!"
```

stash는 모든 노드 타입([`Class`](../reference/reference.md#pytest.Class "pytest.Class"), [`Session`](../reference/reference.md#pytest.Session "pytest.Session") 등)에서 사용할 수 있으며, 필요하면 [`Config`](../reference/reference.md#pytest.Config "pytest.Config")에서도 사용할 수 있습니다.
