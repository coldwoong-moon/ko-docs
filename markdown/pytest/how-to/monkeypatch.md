<!-- 원문: https://docs.pytest.org/en/stable/how-to/monkeypatch.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 모듈과 환경을 monkeypatch/모의(mock)하는 방법

테스트에서 전역 설정에 의존하는 기능이나, 네트워크 접근처럼 쉽게 테스트할 수 없는 코드를 호출하는 기능을 실행해야 할 때가 있습니다. `monkeypatch` 픽스처는 어트리뷰트, 딕셔너리 항목, 환경 변수를 안전하게 설정하거나 삭제하고, 임포트를 위해 `sys.path`를 수정하는 일을 도와줍니다.

`monkeypatch` 픽스처는 테스트에서 기능을 안전하게 패치하고 모의하기 위한 다음 헬퍼 메서드를 제공합니다.

- [`monkeypatch.setattr(obj, name, value, raising=True)`](../reference/reference.md#pytest.MonkeyPatch.setattr "pytest.MonkeyPatch.setattr")
- [`monkeypatch.delattr(obj, name, raising=True)`](../reference/reference.md#pytest.MonkeyPatch.delattr "pytest.MonkeyPatch.delattr")
- [`monkeypatch.setitem(mapping, name, value)`](../reference/reference.md#pytest.MonkeyPatch.setitem "pytest.MonkeyPatch.setitem")
- [`monkeypatch.delitem(obj, name, raising=True)`](../reference/reference.md#pytest.MonkeyPatch.delitem "pytest.MonkeyPatch.delitem")
- [`monkeypatch.setenv(name, value, prepend=None)`](../reference/reference.md#pytest.MonkeyPatch.setenv "pytest.MonkeyPatch.setenv")
- [`monkeypatch.delenv(name, raising=True)`](../reference/reference.md#pytest.MonkeyPatch.delenv "pytest.MonkeyPatch.delenv")
- [`monkeypatch.syspath_prepend(path)`](../reference/reference.md#pytest.MonkeyPatch.syspath_prepend "pytest.MonkeyPatch.syspath_prepend")
- [`monkeypatch.chdir(path)`](../reference/reference.md#pytest.MonkeyPatch.chdir "pytest.MonkeyPatch.chdir")
- [`monkeypatch.context()`](../reference/reference.md#pytest.MonkeyPatch.context "pytest.MonkeyPatch.context")

요청한 테스트 함수나 픽스처가 끝나면 모든 수정 사항이 되돌려집니다. `raising` 매개변수는 설정/삭제 작업의 대상이 없을 때 `KeyError`나 `AttributeError`를 발생시킬지 결정합니다.

다음과 같은 상황을 생각해 보세요.

1. Modifying the behavior of a function or the property of a class for a test e.g.
there is an API call or database connection you will not make for a test but you know
what the expected output should be. Use [`monkeypatch.setattr`](../reference/reference.md#pytest.MonkeyPatch.setattr "pytest.MonkeyPatch.setattr") to patch the
function or property with your desired testing behavior. This can include your own functions.
Use [`monkeypatch.delattr`](../reference/reference.md#pytest.MonkeyPatch.delattr "pytest.MonkeyPatch.delattr") to remove the function or property for the test.

2. Modifying the values of dictionaries e.g. you have a global configuration that
you want to modify for certain test cases. Use [`monkeypatch.setitem`](../reference/reference.md#pytest.MonkeyPatch.setitem "pytest.MonkeyPatch.setitem") to patch the
dictionary for the test. [`monkeypatch.delitem`](../reference/reference.md#pytest.MonkeyPatch.delitem "pytest.MonkeyPatch.delitem") can be used to remove items.

3. Modifying environment variables for a test e.g. to test program behavior if an
environment variable is missing, or to set multiple values to a known variable.
[`monkeypatch.setenv`](../reference/reference.md#pytest.MonkeyPatch.setenv "pytest.MonkeyPatch.setenv") and [`monkeypatch.delenv`](../reference/reference.md#pytest.MonkeyPatch.delenv "pytest.MonkeyPatch.delenv") can be used for
these patches.

4. Use `monkeypatch.setenv("PATH", value, prepend=os.pathsep)` to modify `$PATH`, and
[`monkeypatch.chdir`](../reference/reference.md#pytest.MonkeyPatch.chdir "pytest.MonkeyPatch.chdir") to change the context of the current working directory
during a test.

5. Use [`monkeypatch.syspath_prepend`](../reference/reference.md#pytest.MonkeyPatch.syspath_prepend "pytest.MonkeyPatch.syspath_prepend") to modify `sys.path` which will also
call `pkg_resources.fixup_namespace_packages` and [`importlib.invalidate_caches()`](../../python/library/importlib.md#importlib.invalidate_caches "(python에서)").

6. Use [`monkeypatch.context`](../reference/reference.md#pytest.MonkeyPatch.context "pytest.MonkeyPatch.context") to apply patches only in a specific scope, which can help
control teardown of complex fixtures or patches to the stdlib.

소개 자료와 만들어진 동기에 대한 논의는 [monkeypatch 블로그 글](https://tetamap.wordpress.com//2009/03/03/monkeypatching-in-unit-tests-done-right/)을 참고하세요.

## 함수 monkeypatch하기

사용자 디렉터리를 다루는 상황을 생각해 보세요. 테스트에서는 테스트가 실행 중인 사용자에 의존하지 않기를 바랄 것입니다. `monkeypatch`를 사용하면 사용자에 의존하는 함수가 항상 특정 값을 반환하도록 패치할 수 있습니다.

이 예제에서는 [`monkeypatch.setattr`](../reference/reference.md#pytest.MonkeyPatch.setattr "pytest.MonkeyPatch.setattr")로 `Path.home`을 패치해, 테스트를 실행할 때 항상 알려진 테스트 경로 `Path("/abc")`를 사용하게 합니다. 이렇게 하면 테스트에서 실행 중인 사용자에 대한 의존성이 사라집니다. [`monkeypatch.setattr`](../reference/reference.md#pytest.MonkeyPatch.setattr "pytest.MonkeyPatch.setattr")은 패치된 함수를 사용할 함수보다 먼저 호출해야 합니다. 테스트 함수가 끝나면 `Path.home` 수정 사항은 되돌려집니다.

```python
# contents of test_module.py with source code and the test
from pathlib import Path

def getssh():
    """Simple function to return expanded homedir ssh path."""
    return Path.home() / ".ssh"

def test_getssh(monkeypatch):
    # mocked return function to replace Path.home
    # always return '/abc'
    def mockreturn():
        return Path("/abc")

    # Application of the monkeypatch to replace Path.home
    # with the behavior of mockreturn defined above.
    monkeypatch.setattr(Path, "home", mockreturn)

    # Calling getssh() will use mockreturn in place of Path.home
    # for this test with the monkeypatch.
    x = getssh()
    assert x == Path("/abc/.ssh")
```

## 반환된 객체 monkeypatch하기: 모의 클래스 만들기

[`monkeypatch.setattr`](../reference/reference.md#pytest.MonkeyPatch.setattr "pytest.MonkeyPatch.setattr")을 클래스와 함께 사용하면 함수가 반환하는 값 대신 객체를 모의할 수 있습니다. API url을 받아 json 응답을 반환하는 간단한 함수를 생각해 보세요.

```python
# contents of app.py, a simple API retrieval example
import requests

def get_json(url):
    """Takes a URL, and returns the JSON."""
    r = requests.get(url)
    return r.json()
```

테스트를 위해서는 반환된 응답 객체 `r`을 모의해야 합니다. `r`의 모의 객체에는 딕셔너리를 반환하는 `.json()` 메서드가 필요합니다. 테스트 파일에 `r`을 나타내는 클래스를 정의하면 됩니다.

```python
# contents of test_app.py, a simple test for our API retrieval
# import requests for the purposes of monkeypatching
import requests

# our app.py that includes the get_json() function
# this is the previous code block example
import app

# custom class to be the mock return value
# will override the requests.Response returned from requests.get
class MockResponse:
    # mock json() method always returns a specific testing dictionary
    @staticmethod
    def json():
        return {"mock_key": "mock_response"}

def test_get_json(monkeypatch):
    # Any arguments may be passed and mock_get() will always return our
    # mocked object, which only has the .json() method.
    def mock_get(*args, **kwargs):
        return MockResponse()

    # apply the monkeypatch for requests.get to mock_get
    monkeypatch.setattr(requests, "get", mock_get)

    # app.get_json, which contains requests.get, uses the monkeypatch
    result = app.get_json("https://fakeurl")
    assert result["mock_key"] == "mock_response"
```

`monkeypatch`는 `mock_get` 함수로 `requests.get`에 모의를 적용합니다. `mock_get` 함수는 `MockResponse` 클래스의 인스턴스를 반환합니다. 이 클래스에는 알려진 테스트용 딕셔너리를 반환하도록 정의한 `json()` 메서드가 있으며 외부 API 연결이 필요하지 않습니다.

테스트하는 시나리오에 알맞은 복잡도로 `MockResponse` 클래스를 만들 수 있습니다. 예를 들어 항상 `True`를 반환하는 `ok` 프로퍼티를 넣거나, 모의한 `json()` 메서드가 입력 문자열에 따라 다른 값을 반환하게 할 수 있습니다.

이 모의는 `fixture`를 사용해 여러 테스트에서 공유할 수 있습니다.

```python
# contents of test_app.py, a simple test for our API retrieval
import pytest
import requests

# app.py that includes the get_json() function
import app

# custom class to be the mock return value of requests.get()
class MockResponse:
    @staticmethod
    def json():
        return {"mock_key": "mock_response"}

# monkeypatched requests.get moved to a fixture
@pytest.fixture
def mock_response(monkeypatch):
    """Requests.get() mocked to return {'mock_key':'mock_response'}."""

    def mock_get(*args, **kwargs):
        return MockResponse()

    monkeypatch.setattr(requests, "get", mock_get)

# notice our test uses the custom fixture instead of monkeypatch directly
def test_get_json(mock_response):
    result = app.get_json("https://fakeurl")
    assert result["mock_key"] == "mock_response"
```

나아가 모의를 모든 테스트에 적용하도록 설계했다면, `fixture`를 `conftest.py` 파일로 옮기고 `autouse=True` 옵션을 사용할 수 있습니다.

## 전역 패치 예제: “requests”의 원격 작업 막기

모든 테스트에서 “requests” 라이브러리가 http 요청을 하지 못하게 하려면 다음과 같이 할 수 있습니다.

```python
# contents of conftest.py
import pytest

@pytest.fixture(autouse=True)
def no_requests(monkeypatch):
    """Remove requests.sessions.Session.request for all tests."""
    monkeypatch.delattr("requests.sessions.Session.request")
```

이 autouse 픽스처는 각 테스트 함수마다 실행되어 `request.session.Session.request` 메서드를 삭제하므로, 테스트 안에서 http 요청을 만들려는 모든 시도가 실패합니다.

참고

`open`, `compile` 등의 내장 함수를 패치하면 pytest의 내부가 망가질 수 있으므로 권장하지 않습니다. 피할 수 없다면 [`--tb=native`](../reference/reference.md#cmdoption-tb), [`--assert=plain`](../reference/reference.md#cmdoption-assert), [`--capture=no`](../reference/reference.md#cmdoption-capture)를 전달하는 것이 도움이 될 수 있지만 보장할 수는 없습니다.

참고

pytest가 사용하는 `stdlib` 함수와 일부 서드파티 라이브러리를 패치하면 pytest 자체가 망가질 수 있다는 점에 유의하세요. 표준 라이브러리의 원본 객체 대신 자신의 코드가 사용하는 참조를 패치하는 것이 좋습니다. 예를 들어 모듈에서 `from os import getcwd`를 한다면 `os.getcwd`가 아니라 `mymodule.getcwd`를 패치하세요.

직접 관리하는 코드라면 의존성을 명시적으로 만들어 전역으로 패치하는 대신 테스트 대상 코드에 전달할 수 있게 하는 것이 장기적으로 더 안전한 패턴입니다. stdlib 객체를 패치하는 일을 피할 수 없다면 [`MonkeyPatch.context()`](../reference/reference.md#pytest.MonkeyPatch.context "pytest.MonkeyPatch.context")를 사용해 패치 범위를 테스트하려는 블록으로 제한하세요.

```python
import functools

def test_partial(monkeypatch):
    with monkeypatch.context() as m:
        m.setattr(functools, "partial", 3)
        assert functools.partial == 3
```

자세한 내용은 [#3290](https://github.com/pytest-dev/pytest/issues/3290)을 참고하세요.

## 환경 변수 monkeypatch하기

환경 변수를 다룰 때는 테스트를 위해 값을 안전하게 바꾸거나 시스템에서 삭제해야 하는 경우가 많습니다. `monkeypatch`는 `setenv`와 `delenv` 메서드로 이를 수행하는 메커니즘을 제공합니다. 테스트할 예제 코드는 다음과 같습니다.

```python
# contents of our original code file e.g. code.py
import os

def get_os_user_lower():
    """Simple retrieval function.
    Returns lowercase USER or raises OSError."""
    username = os.getenv("USER")

    if username is None:
        raise OSError("USER environment is not set.")

    return username.lower()
```

가능한 경로는 두 가지입니다. 첫째, `USER` 환경 변수에 값이 설정되어 있는 경우입니다. 둘째, `USER` 환경 변수가 없는 경우입니다. `monkeypatch`를 사용하면 실행 중인 환경에 영향을 주지 않고 두 경로를 모두 안전하게 테스트할 수 있습니다.

```python
# contents of our test file e.g. test_code.py
import pytest

def test_upper_to_lower(monkeypatch):
    """Set the USER env var to assert the behavior."""
    monkeypatch.setenv("USER", "TestingUser")
    assert get_os_user_lower() == "testinguser"

def test_raise_exception(monkeypatch):
    """Remove the USER env var and assert OSError is raised."""
    monkeypatch.delenv("USER", raising=False)

    with pytest.raises(OSError):
        _ = get_os_user_lower()
```

이 동작을 `fixture` 구조로 옮겨 여러 테스트에서 공유할 수 있습니다.

```python
# contents of our test file e.g. test_code.py
import pytest

@pytest.fixture
def mock_env_user(monkeypatch):
    monkeypatch.setenv("USER", "TestingUser")

@pytest.fixture
def mock_env_missing(monkeypatch):
    monkeypatch.delenv("USER", raising=False)

# notice the tests reference the fixtures for mocks
def test_upper_to_lower(mock_env_user):
    assert get_os_user_lower() == "testinguser"

def test_raise_exception(mock_env_missing):
    with pytest.raises(OSError):
        _ = get_os_user_lower()
```

## 딕셔너리 monkeypatch하기

[`monkeypatch.setitem`](../reference/reference.md#pytest.MonkeyPatch.setitem "pytest.MonkeyPatch.setitem")을 사용하면 테스트 중에 딕셔너리의 값을 특정 값으로 안전하게 설정할 수 있습니다. 다음의 단순화한 연결 문자열 예제를 살펴보세요.

```python
# contents of app.py to generate a simple connection string
DEFAULT_CONFIG = {"user": "user1", "database": "db1"}

def create_connection_string(config=None):
    """Creates a connection string from input or defaults."""
    config = config or DEFAULT_CONFIG
    return f"User Id={config['user']}; Location={config['database']};"
```

테스트를 위해 `DEFAULT_CONFIG` 딕셔너리를 특정 값으로 패치할 수 있습니다.

```python
# contents of test_app.py
# app.py with the connection string function (prior code block)
import app

def test_connection(monkeypatch):
    # Patch the values of DEFAULT_CONFIG to specific
    # testing values only for this test.
    monkeypatch.setitem(app.DEFAULT_CONFIG, "user", "test_user")
    monkeypatch.setitem(app.DEFAULT_CONFIG, "database", "test_db")

    # expected result based on the mocks
    expected = "User Id=test_user; Location=test_db;"

    # the test uses the monkeypatched dictionary settings
    result = app.create_connection_string()
    assert result == expected
```

[`monkeypatch.delitem`](../reference/reference.md#pytest.MonkeyPatch.delitem "pytest.MonkeyPatch.delitem")을 사용해 값을 제거할 수 있습니다.

```python
# contents of test_app.py
import pytest

# app.py with the connection string function
import app

def test_missing_user(monkeypatch):
    # patch the DEFAULT_CONFIG to be missing the 'user' key
    monkeypatch.delitem(app.DEFAULT_CONFIG, "user", raising=False)

    # Key error expected because a config is not passed, and the
    # default is now missing the 'user' entry.
    with pytest.raises(KeyError):
        _ = app.create_connection_string()
```

픽스처의 모듈성 덕분에 필요한 모의마다 별도의 픽스처를 정의하고, 필요한 테스트에서 참조할 수 있습니다.

```python
# contents of test_app.py
import pytest

# app.py with the connection string function
import app

# all of the mocks are moved into separated fixtures
@pytest.fixture
def mock_test_user(monkeypatch):
    """Set the DEFAULT_CONFIG user to test_user."""
    monkeypatch.setitem(app.DEFAULT_CONFIG, "user", "test_user")

@pytest.fixture
def mock_test_database(monkeypatch):
    """Set the DEFAULT_CONFIG database to test_db."""
    monkeypatch.setitem(app.DEFAULT_CONFIG, "database", "test_db")

@pytest.fixture
def mock_missing_default_user(monkeypatch):
    """Remove the user key from DEFAULT_CONFIG"""
    monkeypatch.delitem(app.DEFAULT_CONFIG, "user", raising=False)

# tests reference only the fixture mocks that are needed
def test_connection(mock_test_user, mock_test_database):
    expected = "User Id=test_user; Location=test_db;"

    result = app.create_connection_string()
    assert result == expected

def test_missing_user(mock_missing_default_user):
    with pytest.raises(KeyError):
        _ = app.create_connection_string()
```

## API 레퍼런스

[`MonkeyPatch`](../reference/reference.md#pytest.MonkeyPatch "pytest.MonkeyPatch") 클래스의 문서를 참고하세요.
