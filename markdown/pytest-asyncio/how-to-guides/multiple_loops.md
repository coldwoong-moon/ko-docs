<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/multiple_loops.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 여러 이벤트 루프로 테스트하는 방법

경고

*event_loop_policy* 픽스처를 재정의하는 방식은 사용 중단되었으며 pytest-asyncio의 향후 버전에서 제거될 예정입니다. 대신 `pytest_asyncio_loop_factories` 훅을 사용하세요. 자세한 내용은 [테스트에 사용자 지정 이벤트 루프 팩토리를 사용하는 방법](custom_loop_factory.md)을 참고하세요.

*event_loop_policy* 픽스처를 매개변수화하면 모든 비동기 테스트가 매개변수화됩니다. 다음 예에서는 모든 비동기 테스트가 픽스처 매개변수에 있는 이벤트 루프마다 한 번씩, 여러 번 실행됩니다.

```python
import asyncio
import warnings

with warnings.catch_warnings():
    warnings.simplefilter("ignore", DeprecationWarning)
    from asyncio import DefaultEventLoopPolicy

import pytest

class CustomEventLoopPolicy(DefaultEventLoopPolicy):
    pass

@pytest.fixture(
    scope="session",
    params=(
        CustomEventLoopPolicy(),
        CustomEventLoopPolicy(),
    ),
)
def event_loop_policy(request):
    return request.param

@pytest.mark.asyncio
@pytest.mark.filterwarnings("ignore::DeprecationWarning")
async def test_uses_custom_event_loop_policy():
    assert isinstance(asyncio.get_event_loop_policy(), CustomEventLoopPolicy)
```

테스트의 일부만 서로 다른 이벤트 루프로 실행하려면 픽스처의 스코프를 *package*, *module*, *class*로 제한할 수 있습니다.
