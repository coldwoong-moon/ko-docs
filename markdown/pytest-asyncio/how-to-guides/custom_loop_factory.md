<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/custom_loop_factory.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 테스트에 사용자 지정 이벤트 루프 팩토리를 사용하는 방법

`conftest.py`에 `pytest_asyncio_loop_factories`를 구현하면 pytest-asyncio가 사용자 지정 이벤트 루프 팩토리로 비동기 테스트를 실행할 수 있습니다. 이 훅은 팩토리 이름을 루프 팩토리 콜러블에 대응시키는 매핑을 반환해, 테스트 항목에서 사용할 수 있는 이름 있는 이벤트 루프 팩토리를 제공합니다.

```python
import asyncio

import pytest

class CustomEventLoop(asyncio.SelectorEventLoop):
    pass

def pytest_asyncio_loop_factories(config, item):
    return {
        "stdlib": asyncio.new_event_loop,
        "custom": CustomEventLoop,
    }
```

이 훅은 현재 pytest `item`을 받으므로 테스트마다 다른 팩토리 매핑을 반환할 수 있습니다. 항목에 따라 팩토리를 설정하는 방법은 [테스트 항목에 따라 이벤트 루프 팩토리를 설정하는 방법](configure_loop_factories_per_test.md)을 참고하세요.

설정한 팩토리 중 일부만으로 테스트를 실행하려면 [특정 이벤트 루프 팩토리로만 테스트를 실행하는 방법](run_test_with_specific_loop_factories.md)을 참고하세요.
