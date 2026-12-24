<!-- 원문: https://docs.pytest.org/en/stable/how-to/cache.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 실패한 테스트를 다시 실행하고 테스트 실행 사이에 상태를 유지하는 방법

## 사용법

이 플러그인은 지난 `pytest` 호출에서 실패한 테스트를 다시 실행하는 두 가지 명령줄 옵션을 제공합니다.

- [`--lf, --last-failed`](../reference/reference.md#cmdoption-last-failed) - 실패한 테스트만 다시 실행합니다.
- [`--ff, --failed-first`](../reference/reference.md#cmdoption-failed-first) - 실패한 테스트를 먼저 실행한 다음 나머지 테스트를 실행합니다.

정리용으로(대개 필요하지 않습니다) [`--cache-clear`](../reference/reference.md#cmdoption-cache-clear) 옵션을 사용하면 테스트를 실행하기 전에 세션 간 캐시 내용을 모두 제거할 수 있습니다.

다른 플러그인은 [config.cache](#config-cache) 객체에 접근해 `pytest` 호출 사이에 **json으로 인코딩할 수 있는** 값을 설정하거나 가져올 수 있습니다.

참고

이 플러그인은 기본적으로 활성화되어 있지만 필요하면 비활성화할 수 있습니다. [이름으로 플러그인 비활성화/등록 해제하기](plugins.md#cmdunregister)를 참고하세요(이 플러그인의 내부 이름은 `cacheprovider`입니다).

## 실패한 테스트만 다시 실행하거나 먼저 실행하기

먼저 50번의 테스트 호출을 만들고 그중 2개만 실패하게 해 보겠습니다.

```python
# content of test_50.py
import pytest

@pytest.mark.parametrize("i", range(50))
def test_num(i):
    if i in (17, 25):
        pytest.fail("bad luck")
```

처음 실행하면 실패가 두 개 표시됩니다.

```pytest
$ pytest -q
.................F.......F........................                   [100%]
================================= FAILURES =================================
_______________________________ test_num[17] _______________________________

i = 17

    @pytest.mark.parametrize("i", range(50))
    def test_num(i):
        if i in (17, 25):
>           pytest.fail("bad luck")
E           Failed: bad luck

test_50.py:7: Failed
_______________________________ test_num[25] _______________________________

i = 25

    @pytest.mark.parametrize("i", range(50))
    def test_num(i):
        if i in (17, 25):
>           pytest.fail("bad luck")
E           Failed: bad luck

test_50.py:7: Failed
========================= short test summary info ==========================
FAILED test_50.py::test_num[17] - Failed: bad luck
FAILED test_50.py::test_num[25] - Failed: bad luck
2 failed, 48 passed in 0.12s
```

그다음 [`--lf`](../reference/reference.md#cmdoption-last-failed)와 함께 실행하면 다음과 같습니다.

```pytest
$ pytest --lf
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 2 items
run-last-failure: rerun previous 2 failures

test_50.py FF                                                        [100%]

================================= FAILURES =================================
_______________________________ test_num[17] _______________________________

i = 17

    @pytest.mark.parametrize("i", range(50))
    def test_num(i):
        if i in (17, 25):
>           pytest.fail("bad luck")
E           Failed: bad luck

test_50.py:7: Failed
_______________________________ test_num[25] _______________________________

i = 25

    @pytest.mark.parametrize("i", range(50))
    def test_num(i):
        if i in (17, 25):
>           pytest.fail("bad luck")
E           Failed: bad luck

test_50.py:7: Failed
========================= short test summary info ==========================
FAILED test_50.py::test_num[17] - Failed: bad luck
FAILED test_50.py::test_num[25] - Failed: bad luck
============================ 2 failed in 0.12s =============================
```

지난 실행에서 실패한 테스트 두 개만 실행했고, 통과한 테스트 48개는 실행하지 않았습니다(“deselected”).

이제 [`--ff`](../reference/reference.md#cmdoption-failed-first) 옵션으로 실행하면 모든 테스트가 실행되지만 이전에 실패한 테스트가 먼저 실행됩니다(이어지는 `FF`와 점에서 볼 수 있습니다).

```pytest
$ pytest --ff
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 50 items
run-last-failure: rerun previous 2 failures first

test_50.py FF................................................        [100%]

================================= FAILURES =================================
_______________________________ test_num[17] _______________________________

i = 17

    @pytest.mark.parametrize("i", range(50))
    def test_num(i):
        if i in (17, 25):
>           pytest.fail("bad luck")
E           Failed: bad luck

test_50.py:7: Failed
_______________________________ test_num[25] _______________________________

i = 25

    @pytest.mark.parametrize("i", range(50))
    def test_num(i):
        if i in (17, 25):
>           pytest.fail("bad luck")
E           Failed: bad luck

test_50.py:7: Failed
========================= short test summary info ==========================
FAILED test_50.py::test_num[17] - Failed: bad luck
FAILED test_50.py::test_num[25] - Failed: bad luck
======================= 2 failed, 48 passed in 0.12s =======================
```

새로운 [`--nf, --new-first`](../reference/reference.md#cmdoption-new-first) 옵션: 새 테스트를 먼저 실행하고 이어서 나머지 테스트를 실행합니다. 두 경우 모두 테스트는 파일 수정 시각으로도 정렬되며 더 최근의 파일이 먼저 옵니다.

## 지난 실행에서 실패한 테스트가 없을 때의 동작

[`--lfnf, --last-failed-no-failures`](../reference/reference.md#cmdoption-last-failed-no-failures) 옵션은 [`--last-failed`](../reference/reference.md#cmdoption-last-failed)의 동작을 제어합니다. 이전에 (알려진) 실패가 없거나 캐시된 `lastfailed` 데이터를 찾을 수 없을 때 테스트를 실행할지 결정합니다.

두 가지 선택지가 있습니다.

- `all`: 알려진 테스트 실패가 없으면 모든 테스트(전체 테스트 스위트)를 실행합니다. 이것이 기본값입니다.
- `none`: 알려진 테스트 실패가 없으면 그렇다는 메시지만 출력하고 성공으로 종료합니다.

예제:

```bash
pytest --last-failed --last-failed-no-failures all    # runs the full test suite (default behavior)
pytest --last-failed --last-failed-no-failures none   # runs no tests and exits successfully
```

## 새로운 config.cache 객체

플러그인이나 conftest.py 지원 코드는 pytest `config` 객체를 사용해 캐시된 값을 가져올 수 있습니다. 다음은 pytest 호출 사이에 이전에 만든 상태를 재사용하는 [픽스처](../reference/fixtures.md#fixture)를 구현한 기본적인 플러그인 예제입니다.

```python
# content of test_caching.py
import pytest

def expensive_computation():
    print("running expensive computation...")

@pytest.fixture
def mydata(pytestconfig):
    cache = getattr(pytestconfig, "cache", None)
    if cache is None:
        # pytestconfig not having the cache attribute means the
        # cache plugin is disabled.
        expensive_computation()
        return 42

    val = cache.get("example/value", None)
    if val is None:
        expensive_computation()
        val = 42
        cache.set("example/value", val)
    return val

def test_function(mydata):
    assert mydata == 23
```

이 명령을 처음 실행하면 print 문을 볼 수 있습니다.

```pytest
$ pytest -q
F                                                                    [100%]
================================= FAILURES =================================
______________________________ test_function _______________________________

mydata = 42

    def test_function(mydata):
>       assert mydata == 23
E       assert 42 == 23

test_caching.py:26: AssertionError
-------------------------- Captured stdout setup ---------------------------
running expensive computation...
========================= short test summary info ==========================
FAILED test_caching.py::test_function - assert 42 == 23
1 failed in 0.12s
```

두 번째로 실행하면 값을 캐시에서 가져오므로 아무것도 출력되지 않습니다.

```pytest
$ pytest -q
F                                                                    [100%]
================================= FAILURES =================================
______________________________ test_function _______________________________

mydata = 42

    def test_function(mydata):
>       assert mydata == 23
E       assert 42 == 23

test_caching.py:26: AssertionError
========================= short test summary info ==========================
FAILED test_caching.py::test_function - assert 42 == 23
1 failed in 0.12s
```

자세한 내용은 [`config.cache 픽스처`](../reference/reference.md#std-fixture-cache)를 참고하세요.

## 캐시 내용 살펴보기

[`--cache-show`](../reference/reference.md#cmdoption-cache-show) 명령줄 옵션을 사용하면 언제든지 캐시 내용을 들여다볼 수 있습니다.

```pytest
$ pytest --cache-show
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
cachedir: /home/sweet/project/.pytest_cache
--------------------------- cache values for '*' ---------------------------
cache/lastfailed contains:
  {'test_caching.py::test_function': True}
cache/nodeids contains:
  ['test_caching.py::test_function']
example/value contains:
  42

========================== no tests ran in 0.12s ===========================
```

[`--cache-show`](../reference/reference.md#cmdoption-cache-show)는 필터링할 glob 패턴을 지정하는 선택적 인수를 받습니다.

```pytest
$ pytest --cache-show example/*
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
cachedir: /home/sweet/project/.pytest_cache
----------------------- cache values for 'example/*' -----------------------
example/value contains:
  42

========================== no tests ran in 0.12s ===========================
```

## 캐시 내용 지우기

다음과 같이 [`--cache-clear`](../reference/reference.md#cmdoption-cache-clear) 옵션을 추가하면 pytest가 모든 캐시 파일과 값을 지우게 할 수 있습니다.

```bash
pytest --cache-clear
```

속도보다 격리와 정확성이 더 중요한 지속적 통합(CI) 서버에서 호출할 때 권장합니다.

## 단계별 실행

[`--lf`](../reference/reference.md#cmdoption-last-failed) [`-x`](../reference/reference.md#cmdoption-x) 대신, 특히 테스트 스위트의 상당 부분이 실패할 것으로 예상될 때 [`--sw, --stepwise`](../reference/reference.md#cmdoption-stepwise)를 사용하면 실패를 한 번에 하나씩 고칠 수 있습니다. 테스트 스위트는 첫 번째 실패까지 실행된 다음 멈춥니다. 다음에 호출하면 마지막으로 실패한 테스트부터 계속해서 다음 실패하는 테스트까지 실행합니다. [`--stepwise-skip`](../reference/reference.md#cmdoption-stepwise-skip) 옵션을 사용하면 실패한 테스트 하나를 무시하고 대신 두 번째로 실패한 테스트에서 실행을 멈출 수 있습니다. 실패하는 테스트에서 막혔을 때 나중으로 미루고 일단 무시하고 싶은 경우에 유용합니다. `--stepwise-skip`을 지정하면 `--stepwise`도 암묵적으로 활성화됩니다.
