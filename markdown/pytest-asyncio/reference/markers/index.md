<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/reference/markers/index.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 마커

## `pytest.mark.asyncio`

이 마커가 있는 코루틴이나 비동기 제너레이터는 pytest가 테스트 함수로 취급합니다. 마크된 함수는 pytest-asyncio가 제공하는 이벤트 루프에서 asyncio 태스크로 실행됩니다.

한 클래스나 모듈 안의 여러 비동기 테스트를 다음과 같이 여러 방식으로 마크할 수 있습니다.

데코레이터pytestmark

```python
import asyncio

import pytest

@pytest.mark.asyncio
async def test_runs_in_asyncio_event_loop():
    assert asyncio.get_running_loop()
```

```python
import asyncio

import pytest

# Marks all test coroutines in this module
pytestmark = pytest.mark.asyncio

async def test_runs_in_asyncio_event_loop():
    assert asyncio.get_running_loop()
```

*async* 테스트 함수에 *asyncio* 마커가 자동으로 추가되는 [*auto mode*](https://pytest-asyncio.readthedocs.io/en/stable/concepts.html.html#auto-mode)에서는 `pytest.mark.asyncio` 마커를 완전히 생략할 수 있습니다.

기본적으로 각 테스트는 자체 asyncio 이벤트 루프에서 실행됩니다. *asyncio* 마크에 *loop_scope* 키워드 인수를 제공하면 여러 테스트가 같은 이벤트 루프를 공유할 수 있습니다. 지원하는 스코프는 *function*, *class*, *module*, *package*, *session*입니다.

다음 코드 예제는 `TestClassScopedLoop`의 모든 테스트가 공유하는 이벤트 루프를 제공합니다.

```python
import asyncio

import pytest

@pytest.mark.asyncio(loop_scope="class")
class TestClassScopedLoop:
    loop: asyncio.AbstractEventLoop

    async def test_remember_loop(self):
        TestClassScopedLoop.loop = asyncio.get_running_loop()

    async def test_this_runs_in_same_loop(self):
        assert asyncio.get_running_loop() is TestClassScopedLoop.loop
```

클래스 스코프 이벤트 루프와 비슷하게, 마크의 스코프를 *module*로 설정하면 모듈 스코프 루프가 제공됩니다.

```python
import asyncio

import pytest

pytestmark = pytest.mark.asyncio(loop_scope="module")

loop: asyncio.AbstractEventLoop

async def test_remember_loop():
    global loop
    loop = asyncio.get_running_loop()

async def test_this_runs_in_same_loop():
    global loop
    assert asyncio.get_running_loop() is loop

class TestClassA:
    async def test_this_runs_in_same_loop(self):
        global loop
        assert asyncio.get_running_loop() is loop
```

하위 패키지는 상위 패키지와 루프를 공유하지 않습니다.

*session* 스코프로 마크된 테스트는 서로 다른 패키지에 있더라도 같은 이벤트 루프를 공유합니다.

`pytest.mark.asyncio` 마커는 설정된 이벤트 루프 팩토리 중 테스트에 사용할 일부를 선택하는 `loop_factories` 키워드 인수도 받습니다. `loop_factories`에 훅이 제공하지 않는 이름이 들어 있으면 그 테스트 변형은 건너뜁니다.
