<!-- 원문: https://docs.pytest.org/en/stable/how-to/unittest.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest에서 `unittest` 기반 테스트를 사용하는 방법

`pytest`는 Python `unittest` 기반 테스트의 실행을 기본으로 지원합니다. 기존 `unittest` 기반 테스트 스위트에서 pytest를 테스트 러너로 활용하고, pytest의 기능을 모두 활용할 수 있도록 테스트 스위트를 점진적으로 조정할 수 있게 하기 위한 것입니다.

기존 `unittest` 스타일 테스트 스위트를 `pytest`로 실행하려면 다음과 같이 입력합니다.

```bash
pytest tests
```

pytest는 `test_*.py` 또는 `*_test.py` 파일에서 `unittest.TestCase` 서브클래스와 그 `test` 메서드를 자동으로 수집합니다.

`unittest` 기능은 거의 모두 지원합니다.

- [`unittest.skip()`](../../python/library/unittest.md#unittest.skip "(python에서)")/[`unittest.skipIf()`](../../python/library/unittest.md#unittest.skipIf "(python에서)") 스타일 데코레이터
- [`unittest.TestCase.setUp()`](../../python/library/unittest.md#unittest.TestCase.setUp "(python에서)")/[`unittest.TestCase.tearDown()`](../../python/library/unittest.md#unittest.TestCase.tearDown "(python에서)")
- [`unittest.TestCase.setUpClass()`](../../python/library/unittest.md#unittest.TestCase.setUpClass "(python에서)")/[`unittest.TestCase.tearDownClass()`](../../python/library/unittest.md#unittest.TestCase.tearDownClass "(python에서)")
- [`unittest.setUpModule()`](../../python/library/unittest.md#unittest.setUpModule "(python에서)")/[`unittest.tearDownModule()`](../../python/library/unittest.md#unittest.tearDownModule "(python에서)")
- [`unittest.TestCase.subTest()`](../../python/library/unittest.md#unittest.TestCase.subTest "(python에서)")(버전 `9.0`부터)

현재까지 pytest는 다음 기능을 지원하지 않습니다.

- [load_tests protocol](https://docs.python.org/3/library/unittest.html#load-tests-protocol);

## 바로 얻을 수 있는 이점

pytest로 테스트 스위트를 실행하면 대부분의 경우 기존 코드를 수정하지 않고도 여러 기능을 활용할 수 있습니다.

- [더 유용한 정보가 담긴 트레이스백](../example/reportingdemo.md#tbreportdemo)을 얻습니다.
- [stdout과 stderr](capture-stdout-stderr.md#captures)를 캡처합니다.
- [`-k`](../reference/reference.md#cmdoption-k)와 [`-m`](../reference/reference.md#cmdoption-m) 플래그로 [테스트 선택 옵션](usage.md#select-tests)을 사용합니다.
- [첫 번째(또는 N번째) 실패 후 중단하기](failures.md#maxfail);
- 테스트가 실패했을 때 디버깅하기 위한 [–pdb](failures.md#pdb-option) 명령줄 옵션을 사용합니다(아래의 [참고](#pdb-unittest-note)를 확인하세요).
- [pytest-xdist](https://pypi.org/project/pytest-xdist) 플러그인으로 테스트를 여러 CPU에 분산합니다.
- `self.assert*` 함수 대신 [일반 assert 문](assert.md#assert)을 사용합니다([unittest2pytest](https://pypi.org/project/unittest2pytest)가 여기에 큰 도움이 됩니다).

## `unittest.TestCase` 서브클래스에서 사용하는 pytest 기능

다음 pytest 기능은 `unittest.TestCase` 서브클래스에서 동작합니다.

- [Marks](mark.md#mark): [skip](skipping.md#skip), [skipif](skipping.md#skipif), [xfail](skipping.md#xfail);
- [Auto-use fixtures](#mixing-fixtures);

다음 pytest 기능은 **동작하지 않으며**, 설계 철학이 다르므로 앞으로도 동작하지 않을 것입니다.

- [픽스처](../reference/fixtures.md#fixture)(`autouse` 픽스처는 제외, [아래](#mixing-fixtures) 참고).
- [Parametrization](parametrize.md#parametrize);
- [Custom hooks](writing_plugins.md#writing-plugins);

서드파티 플러그인은 플러그인과 테스트 스위트에 따라 잘 동작할 수도 있고 그렇지 않을 수도 있습니다.

## 마크를 사용해 `unittest.TestCase` 서브클래스에 pytest 픽스처 섞어 쓰기

`pytest`로 unittest를 실행하면 `unittest.TestCase` 스타일 테스트에서 [픽스처 메커니즘](../reference/fixtures.md#fixture)을 사용할 수 있습니다. pytest 픽스처 기능을 적어도 훑어보았다고 가정하고, 클래스에 캐시되는 데이터베이스 객체를 설정하는 pytest `db_class` 픽스처를 통합한 다음 unittest 스타일 테스트에서 참조하는 예제로 바로 들어가 보겠습니다.

```python
# content of conftest.py

# we define a fixture function below and it will be "used" by
# referencing its name from tests

import pytest

@pytest.fixture(scope="class")
def db_class(request):
    class DummyDB:
        pass

    # set a class attribute on the invoking test context
    request.cls.db = DummyDB()
```

이 코드는 픽스처 함수 `db_class`를 정의합니다. 이 함수는 사용되는 경우 각 테스트 클래스마다 한 번 호출되며 클래스 수준의 `db` 어트리뷰트를 `DummyDB` 인스턴스로 설정합니다. 픽스처 함수는 특별한 `request` 객체를 받아 이를 수행합니다. 이 객체를 통해 픽스처를 사용하는 클래스를 나타내는 `cls` 어트리뷰트처럼 [요청한 테스트 컨텍스트](fixtures.md#request-context)에 접근할 수 있습니다. 이 구조는 픽스처 작성과 실제 테스트 코드를 분리하고, 픽스처 이름이라는 최소한의 참조만으로 픽스처를 재사용할 수 있게 합니다. 이제 픽스처 정의를 사용하는 실제 `unittest.TestCase` 클래스를 작성해 보겠습니다.

```python
# content of test_unittest_db.py

import unittest

import pytest

@pytest.mark.usefixtures("db_class")
class MyTest(unittest.TestCase):
    def test_method1(self):
        assert hasattr(self, "db")
        assert 0, self.db  # fail for demo purposes

    def test_method2(self):
        assert 0, self.db  # fail for demo purposes
```

클래스 데코레이터 `@pytest.mark.usefixtures("db_class")`는 pytest 픽스처 함수 `db_class`가 클래스마다 한 번 호출되게 합니다. 일부러 실패하게 한 assert 문 덕분에 트레이스백에서 `self.db` 값을 살펴볼 수 있습니다.

```pytest
$ pytest test_unittest_db.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 2 items

test_unittest_db.py FF                                               [100%]

================================= FAILURES =================================
___________________________ MyTest.test_method1 ____________________________

self = <test_unittest_db.MyTest testMethod=test_method1>

    def test_method1(self):
        assert hasattr(self, "db")
>       assert 0, self.db  # fail for demo purposes
        ^^^^^^^^^^^^^^^^^
E       AssertionError: <conftest.db_class.<locals>.DummyDB object at 0xdeadbeef0001>
E       assert 0

test_unittest_db.py:11: AssertionError
___________________________ MyTest.test_method2 ____________________________

self = <test_unittest_db.MyTest testMethod=test_method2>

    def test_method2(self):
>       assert 0, self.db  # fail for demo purposes
        ^^^^^^^^^^^^^^^^^
E       AssertionError: <conftest.db_class.<locals>.DummyDB object at 0xdeadbeef0001>
E       assert 0

test_unittest_db.py:14: AssertionError
========================= short test summary info ==========================
FAILED test_unittest_db.py::MyTest::test_method1 - AssertionError: <conft...
FAILED test_unittest_db.py::MyTest::test_method2 - AssertionError: <conft...
============================ 2 failed in 0.12s =============================
```

이 기본 pytest 트레이스백은 두 테스트 메서드가 같은 `self.db` 인스턴스를 공유한다는 것을 보여 줍니다. 위의 클래스 스코프 픽스처 함수를 작성할 때 의도한 바입니다.

## autouse 픽스처 사용하기와 다른 픽스처에 접근하기

대개는 주어진 테스트에 필요한 픽스처의 사용을 명시적으로 선언하는 편이 낫지만, 특정 컨텍스트에서 자동으로 사용되는 픽스처가 필요할 때도 있습니다. 어쨌든 전통적인 unittest-setup 스타일은 이런 암묵적인 픽스처 작성을 요구하며, 이 방식에 익숙하거나 이 방식을 좋아할 수도 있습니다.

`@pytest.fixture(autouse=True)`로 픽스처 함수를 표시하고, 사용하고 싶은 컨텍스트에 픽스처 함수를 정의할 수 있습니다. `TestCase` 클래스의 모든 테스트 메서드를 미리 초기화한 `samplefile.ini`가 있는 임시 디렉터리에서 실행되게 하는 `initdir` 픽스처를 살펴보겠습니다. `initdir` 픽스처 자체는 pytest 내장 [`tmp_path`](../reference/reference.md#std-fixture-tmp_path) 픽스처를 사용해 테스트별 임시 디렉터리 생성을 위임합니다.

```python
# content of test_unittest_cleandir.py
import unittest

import pytest

class MyTest(unittest.TestCase):
    @pytest.fixture(autouse=True)
    def initdir(self, tmp_path, monkeypatch):
        monkeypatch.chdir(tmp_path)  # change to pytest-provided temporary directory
        tmp_path.joinpath("samplefile.ini").write_text("# testdata", encoding="utf-8")

    def test_method(self):
        with open("samplefile.ini", encoding="utf-8") as f:
            s = f.read()
        assert "testdata" in s
```

`autouse` 플래그가 있으므로 `initdir` 픽스처 함수는 자신이 정의된 클래스의 모든 메서드에 사용됩니다. 이는 앞의 예제처럼 클래스에 `@pytest.mark.usefixtures("initdir")` 마커를 사용하는 것의 간단한 표현입니다.

이 테스트 모듈을 실행하면 다음과 같이

```pytest
$ pytest -q test_unittest_cleandir.py
.                                                                    [100%]
1 passed in 0.12s
```

테스트 하나가 통과합니다. `initdir` 픽스처 함수가 `test_method`보다 먼저 실행되었기 때문입니다.

참고

`unittest.TestCase` 메서드는 픽스처 인수를 직접 받을 수 없습니다. 이를 구현하면 일반적인 unittest.TestCase 테스트 스위트를 실행하는 기능에 지장을 줄 가능성이 높기 때문입니다.

위의 `usefixtures`와 `autouse` 예제는 pytest 픽스처를 unittest 스위트에 섞어 쓰는 데 도움이 될 것입니다.

`unittest.TestCase` 상속에서 *일반 assert*로 점차 옮겨 가면서 단계별로 pytest의 전체 기능을 활용하기 시작할 수도 있습니다.

참고

두 프레임워크의 구조적 차이 때문에 `unittest` 기반 테스트의 준비와 정리는 `pytest`의 표준 `setup`과 `teardown` 단계가 아니라 테스트의 `call` 단계에서 수행됩니다. 일부 상황, 특히 오류를 추론할 때는 이 점을 이해하는 것이 중요할 수 있습니다. 예를 들어 `unittest` 기반 스위트가 준비 과정에서 오류를 일으키면, `pytest`는 `setup` 단계에서는 오류를 보고하지 않고 대신 `call` 중에 오류를 발생시킵니다.
