<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/change_fixture_loop.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 픽스처의 이벤트 루프 스코프를 변경하는 방법

비동기 픽스처의 이벤트 루프 스코프는 [pytest_asyncio.fixture](../reference/decorators/index.md#decorators-pytest-asyncio-fixture)의 *loop_scope* 키워드 인수로 지정합니다. 다음 픽스처는 모듈 스코프 이벤트 루프에서 실행됩니다.

```python
import asyncio

import pytest

import pytest_asyncio

@pytest_asyncio.fixture(loop_scope="module")
async def current_loop():
    return asyncio.get_running_loop()

@pytest.mark.asyncio(loop_scope="module")
async def test_runs_in_module_loop(current_loop):
    assert current_loop is asyncio.get_running_loop()
```
