<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/run_test_with_specific_loop_factories.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 특정 이벤트 루프 팩토리로만 테스트를 실행하는 방법

`pytest_asyncio_loop_factories`는 테스트 항목마다 사용할 수 있는 이름 있는 이벤트 루프 팩토리를 결정합니다. 기본적으로 pytest-asyncio는 그 항목에 대해 반환된 모든 팩토리로 테스트를 매개변수화합니다. 훅이 반환한 팩토리 이름 중 일부만 선택하려면 `loop_factories`를 사용하세요.

`conftest.py`가 이름 있는 팩토리 두 개를 제공한다고 가정해 보겠습니다.

```python
import asyncio

class CustomEventLoop(asyncio.SelectorEventLoop):
    pass

def pytest_asyncio_loop_factories(config, item):
    return {
        "default": asyncio.new_event_loop,
        "custom": CustomEventLoop,
    }
```

그런 다음 `loop_factories`를 사용해, 사용할 수 있는 팩토리 이름 중 테스트를 실행할 것을 선택합니다.

```python
import pytest

@pytest.mark.asyncio
async def test_runs_with_every_configured_factory():
    pass

@pytest.mark.asyncio(loop_factories=["custom"])
async def test_runs_with_only_custom_factory():
    pass
```

요청한 팩토리 이름을 훅이 제공하지 않으면 그 팩토리에 해당하는 테스트 변형은 건너뜁니다.

팩토리 자체를 선언하는 방법은 [테스트에 사용자 지정 이벤트 루프 팩토리를 사용하는 방법](custom_loop_factory.md)을 참고하세요.

pytest 항목에 따라 사용할 수 있는 팩토리를 선택하는 방법은 [테스트 항목에 따라 이벤트 루프 팩토리를 설정하는 방법](configure_loop_factories_per_test.md)을 참고하세요.
