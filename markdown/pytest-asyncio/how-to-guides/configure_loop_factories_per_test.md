<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/configure_loop_factories_per_test.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 테스트 항목에 따라 이벤트 루프 팩토리를 설정하는 방법

`pytest_asyncio_loop_factories`는 현재 pytest `item`과 함께 호출됩니다. 이 항목을 사용해, 수집 중인 테스트에서 이름이 지정된 이벤트 루프 팩토리 가운데 무엇을 사용할 수 있는지 결정하세요.

예를 들어 훅은 테스트의 픽스처를 검사해 특정 픽스처를 요청하는 테스트에는 다른 팩토리 매핑을 반환할 수 있습니다. `conftest.py`에서 현재 항목의 픽스처 이름을 확인하고 그 항목에 맞는 팩토리 매핑을 만듭니다.

```python
import asyncio

import pytest

class CustomEventLoop(asyncio.SelectorEventLoop):
    pass

@pytest.fixture
def requires_custom_loop():
    pass

def pytest_asyncio_loop_factories(config, item):
    if "requires_custom_loop" in item.fixturenames:
        return {"custom": CustomEventLoop}
    return {"default": asyncio.new_event_loop}
```

그런 다음 사용자 지정 팩토리를 사용해야 하는 테스트에서 이 픽스처를 요청합니다.

```python
import pytest

@pytest.mark.asyncio
async def test_runs_with_default_factory_only():
    pass

@pytest.mark.asyncio
async def test_runs_with_custom_factory_only(requires_custom_loop):
    pass
```

이 예에서 `test_runs_with_default_factory_only`는 `default`에 대해서만, `test_runs_with_custom_factory_only`는 `custom`에 대해서만 매개변수화됩니다.

픽스처 이름, 마커, 노드 ID, 파일 경로 등 현재 pytest 항목에서 얻을 수 있는 모든 정보에 같은 패턴을 사용할 수 있습니다.

이 훅은 표준 pytest 훅이므로 어디에 두는지도 중요합니다. 하위 디렉터리의 `conftest.py`에 있는 구현은 그 디렉터리 아래에서 수집된 테스트에 적용됩니다. 패키지나 디렉터리 전체가 같은 팩토리 집합을 공유해야 할 때 이 방법을 사용하세요.

항목별 로직 없이 팩토리를 선언하는 방법은 [테스트에 사용자 지정 이벤트 루프 팩토리를 사용하는 방법](custom_loop_factory.md)을 참고하세요.

테스트에서 사용할 수 있는 팩토리 중 일부만 선택하는 방법은 [특정 이벤트 루프 팩토리로만 테스트를 실행하는 방법](run_test_with_specific_loop_factories.md)을 참고하세요.
