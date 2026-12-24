<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/run_class_tests_in_same_loop.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클래스의 모든 테스트를 같은 이벤트 루프에서 실행하는 방법

테스트에 `pytest.mark.asyncio(loop_scope="class")` 마크를 붙이면 모든 테스트를 같은 이벤트 루프 안에서 실행할 수 있습니다. *asyncio* 마커를 클래스 데코레이터로 사용하면 쉽게 할 수 있습니다.

```python
import asyncio

import pytest

@pytest.mark.asyncio(loop_scope="class")
class TestInOneEventLoopPerClass:
    loop: asyncio.AbstractEventLoop

    async def test_remember_loop(self):
        TestInOneEventLoopPerClass.loop = asyncio.get_running_loop()

    async def test_assert_same_loop(self):
        assert asyncio.get_running_loop() is TestInOneEventLoopPerClass.loop
```
