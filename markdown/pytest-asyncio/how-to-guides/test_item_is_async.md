<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/test_item_is_async.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 테스트 함수가 비동기인지 확인하는 방법

테스트 항목이 비동기이고 pytest-asyncio가 관리하는지 확인하려면 `pytest_asyncio.is_async_item`을 사용하세요.

```python
from pytest_asyncio import is_async_test

def pytest_collection_modifyitems(items):
    for item in items:
        if is_async_test(item):
            pass
```
