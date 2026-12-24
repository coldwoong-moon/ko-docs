<!-- 원문: https://docs.pytest.org/en/stable/reference/fixtures.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 픽스처 레퍼런스

더 보기

[픽스처에 대하여](../explanation/fixtures.md#about-fixtures)

더 보기

[픽스처를 사용하는 방법](../how-to/fixtures.md#how-to-fixtures)

## 내장 픽스처

[픽스처](reference.md#fixtures-api)는 [@pytest.fixture](reference.md#pytest-fixture-api) 데코레이터로 정의합니다. pytest에는 유용한 내장 픽스처가 여러 개 있습니다.

> **[`capfd`](reference.md#std-fixture-capfd)**
>   파일 디스크립터 `1`과 `2`로의 출력을 텍스트로 캡처합니다.
>
> **[`capfdbinary`](reference.md#std-fixture-capfdbinary)**
>   파일 디스크립터 `1`과 `2`로의 출력을 바이트로 캡처합니다.
>
> **[`caplog`](reference.md#std-fixture-caplog)**
>   로깅을 제어하고 로그 항목에 접근합니다.
>
> **[`capsys`](reference.md#std-fixture-capsys)**
>   `sys.stdout`과 `sys.stderr`로의 출력을 텍스트로 캡처합니다.
>
> **[`capteesys`](reference.md#std-fixture-capteesys)**
>   [`capsys`](reference.md#std-fixture-capsys)와 같은 방식으로 캡처하지만, [`--capture`](reference.md#cmdoption-capture)에 따라 텍스트를 그대로 통과시키기도 합니다.
>
> **[`capsysbinary`](reference.md#std-fixture-capsysbinary)**
>   `sys.stdout`과 `sys.stderr`로의 출력을 바이트로 캡처합니다.
>
> **[`cache`](reference.md#std-fixture-cache)**
>   pytest 실행 사이에 값을 저장하고 가져옵니다.
>
> **[`doctest_namespace`](reference.md#std-fixture-doctest_namespace)**
>   doctest 네임스페이스에 주입되는 딕셔너리를 제공합니다.
>
> **[`monkeypatch`](reference.md#std-fixture-monkeypatch)**
>   클래스, 함수, 딕셔너리, `os.environ` 및 기타 객체를 일시적으로 수정합니다.
>
> **[`pytestconfig`](reference.md#std-fixture-pytestconfig)**
>   설정 값, 플러그인 관리자, 플러그인 훅에 접근합니다.
>
> **[`subtests`](reference.md#std-fixture-subtests)**
>   테스트 함수 안에서 서브테스트를 선언할 수 있게 합니다.
>
> **[`record_property`](reference.md#std-fixture-record_property)**
>   테스트에 추가 프로퍼티를 더합니다.
>
> **[`record_testsuite_property`](reference.md#std-fixture-record_testsuite_property)**
>   테스트 스위트에 추가 프로퍼티를 더합니다.
>
> **[`recwarn`](reference.md#std-fixture-recwarn)**
>   테스트 함수가 내는 경고를 기록합니다.
>
> **[`request`](reference.md#std-fixture-request)**
>   실행 중인 테스트 함수에 대한 정보를 제공합니다.
>
> **[`testdir`](reference.md#std-fixture-testdir)**
>   pytest 플러그인을 실행하고 테스트하는 데 도움이 되는 임시 테스트 디렉터리를 제공합니다.
>
> **[`tmp_path`](reference.md#std-fixture-tmp_path)**
>   각 테스트 함수마다 고유한 임시 디렉터리를 가리키는 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 객체를 제공합니다.
>
> **[`tmp_path_factory`](reference.md#std-fixture-tmp_path_factory)**
>   세션 스코프 임시 디렉터리를 만들고 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 객체를 반환합니다.
>
> **[`tmpdir`](reference.md#std-fixture-tmpdir)**
>   각 테스트 함수마다 고유한 임시 디렉터리를 가리키는 [py.path.local](https://py.readthedocs.io/en/latest/path.html) 객체를 제공합니다. [`tmp_path`](reference.md#std-fixture-tmp_path)로 대체되었습니다.
>
> **[`tmpdir_factory`](reference.md#std-fixture-tmpdir_factory)**
>   세션 스코프 임시 디렉터리를 만들고 `py.path.local` 객체를 반환합니다. [`tmp_path_factory`](reference.md#std-fixture-tmp_path_factory)로 대체되었습니다.

## 픽스처 사용 가능 범위

픽스처를 사용할 수 있는지는 테스트의 관점에서 결정됩니다. 테스트는 픽스처가 정의된 스코프 안에 있을 때만 그 픽스처를 요청할 수 있습니다. 픽스처가 클래스 안에 정의되어 있으면 그 클래스 안의 테스트만 요청할 수 있습니다. 하지만 픽스처가 모듈의 전역 스코프에 정의되어 있으면, 클래스 안에 정의된 테스트를 포함해 그 모듈의 모든 테스트가 요청할 수 있습니다.

마찬가지로 테스트는 autouse 픽스처가 정의된 것과 같은 스코프에 있을 때만 그 autouse 픽스처의 영향을 받을 수 있습니다([autouse 픽스처는 자신의 스코프에서 가장 먼저 실행됩니다](#autouse-order) 참고).

픽스처를 요청하는 테스트가 관련된 모든 픽스처를 볼 수 있는 한, 픽스처도 어디에 정의되어 있든 다른 픽스처를 요청할 수 있습니다.

예를 들어 다음은 자신이 정의된 스코프에는 없는 픽스처(`inner`)를 요청하는 픽스처(`outer`)가 있는 테스트 파일입니다.

```python
from __future__ import annotations

import pytest

@pytest.fixture
def order():
    return []

@pytest.fixture
def outer(order, inner):
    order.append("outer")

class TestOne:
    @pytest.fixture
    def inner(self, order):
        order.append("one")

    def test_order(self, order, outer):
        assert order == ["one", "outer"]

class TestTwo:
    @pytest.fixture
    def inner(self, order):
        order.append("two")

    def test_order(self, order, outer):
        assert order == ["two", "outer"]
```

테스트의 관점에서는 의존하는 각 픽스처를 보는 데 아무 문제가 없습니다.

![../../../../pytest/_images/test_fixtures_request_different_scope.svg](../../../pytest/_images/test_fixtures_request_different_scope.svg)

따라서 테스트를 실행할 때 `outer`는 `inner`를 찾는 데 아무 문제가 없습니다. pytest가 테스트의 관점에서 탐색했기 때문입니다.

참고

픽스처가 정의된 스코프는 픽스처의 인스턴스가 만들어지는 순서에 영향을 주지 않습니다. 순서는 [여기](#fixture-order)에 설명된 논리로 정해집니다.

### `conftest.py`: 여러 파일에서 픽스처 공유하기

`conftest.py` 파일은 디렉터리 전체에 픽스처를 제공하는 수단입니다. `conftest.py`에 정의된 픽스처는 임포트하지 않아도 그 패키지의 모든 테스트에서 사용할 수 있습니다(pytest가 자동으로 탐색합니다).

테스트가 들어 있는 디렉터리/패키지를 여러 단계로 중첩할 수 있으며, 각 디렉터리에 자체 픽스처가 담긴 `conftest.py`를 두어 상위 디렉터리의 `conftest.py` 파일이 제공하는 픽스처에 더할 수 있습니다.

예를 들어 다음과 같은 테스트 파일 구조가 있다면

```python
tests/
    __init__.py

    conftest.py
        # content of tests/conftest.py
        import pytest

        @pytest.fixture
        def order():
            return []

        @pytest.fixture
        def top(order, innermost):
            order.append("top")

    test_top.py
        # content of tests/test_top.py
        import pytest

        @pytest.fixture
        def innermost(order):
            order.append("innermost top")

        def test_order(order, top):
            assert order == ["innermost top", "top"]

    subpackage/
        __init__.py

        conftest.py
            # content of tests/subpackage/conftest.py
            import pytest

            @pytest.fixture
            def mid(order):
                order.append("mid subpackage")

        test_subpackage.py
            # content of tests/subpackage/test_subpackage.py
            import pytest

            @pytest.fixture
            def innermost(order, mid):
                order.append("innermost subpackage")

            def test_order(order, top):
                assert order == ["mid subpackage", "innermost subpackage", "top"]
```

스코프의 경계를 다음과 같이 나타낼 수 있습니다.

![../../../../pytest/_images/fixture_availability.svg](../../../pytest/_images/fixture_availability.svg)

디렉터리는 그 자체로 일종의 스코프가 되며, 그 디렉터리의 `conftest.py` 파일에 정의된 픽스처는 해당 스코프 전체에서 사용할 수 있습니다.

테스트는 픽스처를 찾아 위로(원 밖으로) 올라갈 수 있지만, 탐색을 계속하기 위해 아래로(원 안으로) 내려갈 수는 없습니다. 따라서 `tests/subpackage/test_subpackage.py::test_order`는 `tests/subpackage/test_subpackage.py`에 정의된 `innermost` 픽스처를 찾을 수 있지만, `tests/test_top.py`에 정의된 픽스처를 찾으려면 한 단계 아래로(원 안으로) 내려가야 하므로 사용할 수 없습니다.

테스트가 처음 찾은 픽스처가 사용됩니다. 따라서 특정 스코프에서 픽스처의 동작을 변경하거나 확장해야 한다면 [픽스처를 재정의](../how-to/fixtures.md#override-fixtures)할 수 있습니다.

`conftest.py` 파일을 사용해 [디렉터리별 로컬 플러그인](../how-to/writing_plugins.md#conftest-py-plugins)을 구현할 수도 있습니다.

### 서드파티 플러그인의 픽스처

하지만 픽스처가 이 구조 안에 정의되어야만 테스트에서 사용할 수 있는 것은 아닙니다. 설치된 서드파티 플러그인이 제공할 수도 있으며, 많은 pytest 플러그인이 이런 방식으로 동작합니다. 플러그인이 설치되어 있기만 하면 테스트 스위트의 어디서든 플러그인이 제공하는 픽스처를 요청할 수 있습니다.

서드파티 플러그인은 테스트 스위트 구조의 바깥에서 제공되므로, 테스트 스위트의 `conftest.py` 파일이나 디렉터리처럼 스코프를 제공하지는 않습니다. 그래서 pytest는 앞에서 설명한 대로 스코프 밖으로 나가면서 픽스처를 찾고, 플러그인에 정의된 픽스처에는 *마지막에* 도달합니다.

예를 들어 다음과 같은 파일 구조가 있다고 해 보겠습니다.

```python
tests/
    __init__.py

    conftest.py
        # content of tests/conftest.py
        import pytest

        @pytest.fixture
        def order():
            return []

    subpackage/
        __init__.py

        conftest.py
            # content of tests/subpackage/conftest.py
            import pytest

            @pytest.fixture(autouse=True)
            def mid(order, b_fix):
                order.append("mid subpackage")

        test_subpackage.py
            # content of tests/subpackage/test_subpackage.py
            import pytest

            @pytest.fixture
            def inner(order, mid, a_fix):
                order.append("inner subpackage")

            def test_order(order, inner):
                assert order == ["b_fix", "mid subpackage", "a_fix", "inner subpackage"]
```

`plugin_a`가 설치되어 있고 `a_fix` 픽스처를 제공하며, `plugin_b`가 설치되어 있고 `b_fix` 픽스처를 제공한다면, 테스트의 픽스처 탐색은 다음과 같은 모습입니다.

![../../../../pytest/_images/fixture_availability_plugins.svg](../../../pytest/_images/fixture_availability_plugins.svg)

pytest는 먼저 `tests/` 안의 스코프에서 `a_fix`와 `b_fix`를 찾아본 뒤에야 플러그인에서 찾습니다.

참고

테스트의 이름(또는 테스트가 속한 스코프)과 함께 `pytest`를 호출하고 [`--fixtures`](reference.md#cmdoption-fixtures) 플래그를 지정하면(예: `pytest --fixtures test_something.py`), 주어진 테스트에서 어떤 픽스처를 사용할 수 있는지 알 수 있습니다(이름이 `_`로 시작하는 픽스처는 [`-v`](reference.md#cmdoption-v) 플래그도 지정해야 표시됩니다).

## 픽스처 인스턴스화 순서

pytest가 테스트를 실행하려면, 어떤 픽스처를 실행할지 알아낸 다음 실행 순서를 정해야 합니다. 이를 위해 3가지 요소를 고려합니다.

1. 스코프
2. 의존성
3. autouse

픽스처나 테스트의 이름, 정의된 위치, 정의된 순서, 픽스처가 요청된 순서는 우연을 제외하면 실행 순서에 영향을 주지 않습니다. pytest는 이런 우연이 실행할 때마다 일관되게 유지되도록 노력하지만, 여기에 의존해서는 안 됩니다. 순서를 제어하고 싶다면 이 3가지에 의존하고 의존성을 명확히 정해 두는 것이 가장 안전합니다.

### 상위 스코프 픽스처가 먼저 실행됩니다

함수가 픽스처를 요청할 때 상위 스코프(예: `session`)의 픽스처는 하위 스코프(예: `function`이나 `class`)의 픽스처보다 먼저 실행됩니다.

예를 들면 다음과 같습니다.

```python
from __future__ import annotations

import pytest

@pytest.fixture(scope="session")
def order():
    return []

@pytest.fixture
def func(order):
    order.append("function")

@pytest.fixture(scope="class")
def cls(order):
    order.append("class")

@pytest.fixture(scope="module")
def mod(order):
    order.append("module")

@pytest.fixture(scope="package")
def pack(order):
    order.append("package")

@pytest.fixture(scope="session")
def sess(order):
    order.append("session")

class TestClass:
    def test_order(self, func, cls, mod, pack, sess, order):
        assert order == ["session", "package", "module", "class", "function"]
```

더 큰 스코프의 픽스처가 먼저 실행되므로 이 테스트는 통과합니다.

순서를 풀어 보면 다음과 같습니다.

![../../../../pytest/_images/test_fixtures_order_scope.svg](../../../pytest/_images/test_fixtures_order_scope.svg)

### 같은 순위의 픽스처는 의존성에 따라 실행됩니다

픽스처가 다른 픽스처를 요청하면 그 다른 픽스처가 먼저 실행됩니다. 따라서 픽스처 `a`가 픽스처 `b`를 요청하면 `b`가 먼저 실행됩니다. `a`는 `b`에 의존하며 `b` 없이는 동작할 수 없기 때문입니다. `a`에 `b`의 결과가 필요하지 않더라도, 반드시 `b` 다음에 실행되어야 한다면 `b`를 요청할 수 있습니다.

예를 들면 다음과 같습니다.

```python
from __future__ import annotations

import pytest

@pytest.fixture
def order():
    return []

@pytest.fixture
def a(order):
    order.append("a")

@pytest.fixture
def b(a, order):
    order.append("b")

@pytest.fixture
def c(b, order):
    order.append("c")

@pytest.fixture
def d(c, b, order):
    order.append("d")

@pytest.fixture
def e(d, b, order):
    order.append("e")

@pytest.fixture
def f(e, order):
    order.append("f")

@pytest.fixture
def g(f, c, order):
    order.append("g")

def test_order(g, order):
    assert order == ["a", "b", "c", "d", "e", "f", "g"]
```

무엇이 무엇에 의존하는지 그려 보면 다음과 같습니다.

![../../../../pytest/_images/test_fixtures_order_dependencies.svg](../../../pytest/_images/test_fixtures_order_dependencies.svg)

각 픽스처가 제공하는 규칙(어떤 픽스처 다음에 와야 하는지)이 충분히 포괄적이므로 다음과 같이 평평하게 펼칠 수 있습니다.

![../../../../pytest/_images/test_fixtures_order_dependencies_flat.svg](../../../pytest/_images/test_fixtures_order_dependencies_flat.svg)

pytest가 명확하고 선형적인 의존성 사슬, 즉 주어진 테스트의 작업 순서를 알아낼 수 있으려면 이런 요청을 통해 충분한 정보를 제공해야 합니다. 모호한 점이 있어 작업 순서를 두 가지 이상으로 해석할 수 있다면, pytest가 언제든 그중 어느 해석이든 선택할 수 있다고 가정해야 합니다.

예를 들어 `d`가 `c`를 요청하지 않았다면 그래프는 다음과 같습니다.

![../../../../pytest/_images/test_fixtures_order_dependencies_unclear.svg](../../../pytest/_images/test_fixtures_order_dependencies_unclear.svg)

`g` 외에는 아무것도 `c`를 요청하지 않았고 `g`는 `f`도 요청하므로, 이제 `c`가 `f`, `e`, `d`의 앞에 와야 하는지 뒤에 와야 하는지 분명하지 않습니다. `c`에 정해진 규칙은 `b` 다음, `g` 이전에 실행되어야 한다는 것뿐입니다.

이 경우 pytest는 `c`가 어디에 와야 하는지 알지 못하므로, `g`와 `b` 사이의 어디에든 올 수 있다고 가정해야 합니다.

이것이 반드시 나쁜 것은 아니지만 염두에 두어야 합니다. 실행 순서가 테스트가 대상으로 하는 동작에 영향을 주거나 다른 방식으로 테스트의 결과에 영향을 줄 수 있다면, pytest가 그 순서를 선형화하거나 “평평하게 펼칠” 수 있도록 순서를 명시적으로 정의해야 합니다.

### autouse 픽스처는 자신의 스코프에서 가장 먼저 실행됩니다

autouse 픽스처는 자신을 참조할 수 있는 모든 테스트에 적용되는 것으로 간주되므로, 그 스코프의 다른 픽스처보다 먼저 실행됩니다. autouse 픽스처가 요청하는 픽스처는 실제 autouse 픽스처가 적용되는 테스트에서 사실상 autouse 픽스처가 됩니다.

따라서 픽스처 `a`가 autouse이고 픽스처 `b`는 아니지만 `a`가 `b`를 요청한다면, `b`도 사실상 autouse 픽스처가 됩니다. 다만 `a`가 적용되는 테스트에서만 그렇습니다.

바로 앞의 예제에서 `d`가 `c`를 요청하지 않으면 그래프가 불분명해졌습니다. 하지만 `c`가 autouse였다면 `c`가 `b`와 `a`에 의존하므로 `b`와 `a`도 사실상 autouse가 됩니다. 그 결과 모두 그 스코프에서 autouse가 아닌 픽스처보다 위로 옮겨집니다.

따라서 테스트 파일이 다음과 같다면

```python
from __future__ import annotations

import pytest

@pytest.fixture
def order():
    return []

@pytest.fixture
def a(order):
    order.append("a")

@pytest.fixture
def b(a, order):
    order.append("b")

@pytest.fixture(autouse=True)
def c(b, order):
    order.append("c")

@pytest.fixture
def d(b, order):
    order.append("d")

@pytest.fixture
def e(d, order):
    order.append("e")

@pytest.fixture
def f(e, order):
    order.append("f")

@pytest.fixture
def g(f, c, order):
    order.append("g")

def test_order_and_g(g, order):
    assert order == ["a", "b", "c", "d", "e", "f", "g"]
```

그래프는 다음과 같습니다.

![../../../../pytest/_images/test_fixtures_order_autouse.svg](../../../pytest/_images/test_fixtures_order_autouse.svg)

이제 그래프에서 `c`를 `d` 위에 놓을 수 있으므로 pytest는 다시 그래프를 다음과 같이 선형화할 수 있습니다.

![../../../../pytest/_images/test_fixtures_order_autouse_flat.svg](../../../pytest/_images/test_fixtures_order_autouse_flat.svg)

이 예제에서 `c`는 `b`와 `a`도 사실상 autouse 픽스처로 만듭니다.

하지만 autouse를 사용할 때는 주의하세요. autouse 픽스처는 테스트가 요청하지 않더라도 자신에게 닿을 수 있는 모든 테스트에서 자동으로 실행되기 때문입니다. 예를 들어 다음 파일을 살펴보세요.

```python
from __future__ import annotations

import pytest

@pytest.fixture(scope="class")
def order():
    return []

@pytest.fixture(scope="class", autouse=True)
def c1(order):
    order.append("c1")

@pytest.fixture(scope="class")
def c2(order):
    order.append("c2")

@pytest.fixture(scope="class")
def c3(order, c1):
    order.append("c3")

class TestClassWithC1Request:
    def test_order(self, order, c1, c3):
        assert order == ["c1", "c3"]

class TestClassWithoutC1Request:
    def test_order(self, order, c2):
        assert order == ["c1", "c2"]
```

`TestClassWithoutC1Request`에서는 아무것도 `c1`을 요청하지 않지만, 그 안의 테스트에서도 `c1`이 실행됩니다.

![../../../../pytest/_images/test_fixtures_order_autouse_multiple_scopes.svg](../../../pytest/_images/test_fixtures_order_autouse_multiple_scopes.svg)

하지만 autouse 픽스처 하나가 autouse가 아닌 픽스처를 요청했다고 해서, 그 픽스처가 적용될 수 있는 모든 컨텍스트에서 autouse 픽스처가 되는 것은 아닙니다. 실제 autouse 픽스처(autouse가 아닌 픽스처를 요청한 픽스처)가 적용될 수 있는 컨텍스트에서만 사실상 autouse 픽스처가 됩니다.

예를 들어 다음 테스트 파일을 살펴보세요.

```python
from __future__ import annotations

import pytest

@pytest.fixture
def order():
    return []

@pytest.fixture
def c1(order):
    order.append("c1")

@pytest.fixture
def c2(order):
    order.append("c2")

class TestClassWithAutouse:
    @pytest.fixture(autouse=True)
    def c3(self, order, c2):
        order.append("c3")

    def test_req(self, order, c1):
        assert order == ["c2", "c3", "c1"]

    def test_no_req(self, order):
        assert order == ["c2", "c3"]

class TestClassWithoutAutouse:
    def test_req(self, order, c1):
        assert order == ["c1"]

    def test_no_req(self, order):
        assert order == []
```

이를 풀어 보면 다음과 같습니다.

![../../../../pytest/_images/test_fixtures_order_autouse_temp_effects.svg](../../../pytest/_images/test_fixtures_order_autouse_temp_effects.svg)

`TestClassWithAutouse` 안의 `test_req`와 `test_no_req`에서는 `c3`가 사실상 `c2`를 autouse 픽스처로 만듭니다. 그래서 요청하지 않았는데도 두 테스트 모두에서 `c2`와 `c3`가 실행되고, `test_req`에서 `c2`와 `c3`가 `c1`보다 먼저 실행됩니다.

이것이 `c2`를 *실제* autouse 픽스처로 만든다면, `TestClassWithoutAutouse` 안의 테스트도 원하면 `c2`를 참조할 수 있으므로 그 테스트에서도 `c2`가 실행될 것입니다. 하지만 그렇지 않습니다. `TestClassWithoutAutouse` 테스트는 `c3`를 볼 수 없으므로, 그 테스트의 관점에서 `c2`는 autouse 픽스처가 아니기 때문입니다.

참고

테스트의 이름(또는 테스트가 속한 스코프)과 함께 `pytest`를 호출하고 [`--setup-plan`](reference.md#cmdoption-setup-plan) 플래그를 지정하면(예: `pytest --setup-plan test_something.py`), 주어진 테스트에서 픽스처가 어떤 순서로 실행될지 알 수 있습니다(이름이 `_`로 시작하는 픽스처는 [`-v`](reference.md#cmdoption-v) 플래그도 지정해야 표시됩니다).
