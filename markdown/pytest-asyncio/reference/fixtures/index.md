<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/reference/fixtures/index.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 픽스처

## event_loop_policy

경고

*event_loop_policy* 픽스처를 재정의하는 방식은 사용 중단되었으며 pytest-asyncio의 향후 버전에서 제거될 예정입니다. 대신 `pytest_asyncio_loop_factories` 훅을 사용하세요. 자세한 내용은 [훅](../hooks.md)을 참고하세요.

asyncio 이벤트 루프를 만드는 데 사용하는 이벤트 루프 정책을 반환합니다. 기본 반환값은 *asyncio.get_event_loop_policy()*입니다.

다른 이벤트 루프 정책을 사용해야 할 때 이 픽스처를 재정의할 수 있습니다.

```python
import asyncio
import warnings

with warnings.catch_warnings():
    warnings.simplefilter("ignore", DeprecationWarning)
    from asyncio import DefaultEventLoopPolicy

import pytest

class CustomEventLoopPolicy(DefaultEventLoopPolicy):
    pass

@pytest.fixture(scope="module")
def event_loop_policy(request):
    return CustomEventLoopPolicy()

@pytest.mark.asyncio(loop_scope="module")
@pytest.mark.filterwarnings("ignore::DeprecationWarning")
async def test_uses_custom_event_loop_policy():
    assert isinstance(asyncio.get_event_loop_policy(), CustomEventLoopPolicy)
```

픽스처 매개변수로 여러 정책을 제공할 수 있습니다. 이 픽스처는 모든 pytest-asyncio 테스트에 자동으로 적용됩니다. 따라서 pytest-asyncio가 관리하는 모든 테스트는 픽스처 매개변수마다 한 번씩 실행됩니다. 다음 예에서는 서로 다른 이벤트 루프 정책으로 테스트를 실행합니다.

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
    params=(
        DefaultEventLoopPolicy(),
        CustomEventLoopPolicy(),
    ),
)
def event_loop_policy(request):
    return request.param

@pytest.mark.asyncio
@pytest.mark.filterwarnings("ignore::DeprecationWarning")
async def test_uses_custom_event_loop_policy():
    assert isinstance(asyncio.get_event_loop_policy(), DefaultEventLoopPolicy)
```

## unused_tcp_port

localhost 인터페이스에서 사용하지 않는 TCP 포트 하나를 찾아 yield합니다. 임시 테스트 서버를 바인딩할 때 유용합니다.

## unused_tcp_port_factory

호출할 때마다 사용하지 않는 서로 다른 TCP 포트를 반환하는 콜러블입니다. 테스트에 사용하지 않는 TCP 포트가 여러 개 필요할 때 유용합니다.

```python
def a_test(unused_tcp_port_factory):
    _port1, _port2 = unused_tcp_port_factory(), unused_tcp_port_factory()
```

## unused_udp_port와 unused_udp_port_factory

TCP용 픽스처와 똑같이 동작하지만 사용하지 않는 UDP 포트를 반환합니다.
