<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/parametrize_with_asyncio.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 비동기 테스트를 매개변수화하는 방법

`pytest.mark.parametrize` 마커는 동기 테스트에서와 똑같이 비동기 테스트에서도 동작합니다. 비동기 테스트 함수에 `pytest.mark.asyncio`와 `pytest.mark.parametrize`를 함께 적용할 수 있습니다.

```python
import asyncio

import pytest

@pytest.mark.asyncio
@pytest.mark.parametrize("value", [1, 2, 3])
async def test_parametrized_async_function(value):
    await asyncio.sleep(1)
    assert value > 0
```

참고

비동기 테스트를 매개변수화할 수는 있지만 각 테스트 케이스는 여전히 동시에 실행되지 않고 순차적으로 실행됩니다. pytest-asyncio가 테스트를 실행하는 방식에 대한 자세한 내용은 [테스트 실행과 동시성](../concepts.md#concepts-concurrent-execution)을 참고하세요.
