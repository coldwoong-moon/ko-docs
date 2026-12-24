<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/reference/decorators/index.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데코레이터

`@pytest_asyncio.fixture` 데코레이터를 사용하면 코루틴과 비동기 제너레이터 함수를 pytest 픽스처로 사용할 수 있습니다.

이 데코레이터는 @pytest.fixture가 지원하는 모든 인수를 받습니다. 또한 `@pytest_asyncio.fixture`는 픽스처를 실행할 이벤트 루프를 선택하는 *loop_scope* 키워드 인수를 지원합니다([asyncio 이벤트 루프](../../concepts.md#concepts-event-loops) 참고). 기본 이벤트 루프 스코프는 *function* 스코프입니다. 사용할 수 있는 루프 스코프는 *session*, *package*, *module*, *class*, *function*입니다.

픽스처의 *loop_scope*는 캐싱 *scope*와 별개로 선택할 수 있습니다. 하지만 이벤트 루프 스코프는 픽스처의 캐싱 스코프보다 크거나 같아야 합니다. 다시 말해 같은 이벤트 루프 안에서 비동기 픽스처를 여러 번 다시 평가할 수는 있지만, 비동기 픽스처에서 실행 중인 이벤트 루프를 바꿀 수는 없습니다.

예제:

```python
import pytest_asyncio

@pytest_asyncio.fixture
async def fixture_runs_in_fresh_loop_for_every_function(): ...

@pytest_asyncio.fixture(loop_scope="session", scope="module")
async def fixture_runs_in_session_loop_once_per_module(): ...

@pytest_asyncio.fixture(loop_scope="module", scope="module")
async def fixture_runs_in_module_loop_once_per_module(): ...

@pytest_asyncio.fixture(loop_scope="module")
async def fixture_runs_in_module_loop_once_per_function(): ...
```

*auto* 모드는 표준 `@pytest.fixture` 데코레이터로 선언한 코루틴과 비동기 제너레이터 함수를 pytest-asyncio 픽스처로 자동 변환합니다.
