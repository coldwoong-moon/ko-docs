<!-- 원문: https://anyio.readthedocs.io/en/stable/testing.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# AnyIO로 테스트하기

AnyIO는 [pytest](https://docs.pytest.org/en/latest/) 플러그인 형태로 라이브러리나 애플리케이션을 테스트하기 위한 내장 지원을 제공합니다. 이 플러그인은 AnyIO 배포판의 일부이므로, 사용하기 위해 추가로 설치할 것은 없습니다.

## 비동기 테스트 만들기

Pytest는 비동기 테스트 함수의 실행을 네이티브로 지원하지 않으므로, AnyIO pytest 플러그인이 인식하도록 표시해야 합니다. 다음 세 가지 방법 중 하나로 할 수 있습니다:

1. pytest 구성에서 `anyio_mode = "auto"` 옵션을 설정하거나, `--anyio-mode=auto` 명령줄 플래그를 전달하기
2. `pytest.mark.anyio` 마커 사용하기
3. 직접 또는 다른 픽스처를 통해 `anyio_backend` 픽스처 사용하기

따라서 가장 간단한 방법은 다음과 같습니다:

```toml
[tool.pytest.ini_options]
anyio_mode = "auto"
```

참고

`pytest-asyncio`가 설치되어 있고 자체 `auto` 모드를 사용하도록 구성된 경우에는 AnyIO 플러그인과 충돌하므로 이 방법이 동작하지 않습니다. 이를 방지하려면 pytest 구성에서 `asyncio_mode` 옵션을 제거하여 `pytest-asyncio`가 기본 strict 모드를 사용하게 하면 됩니다.

AnyIO 테스트가 다른 비동기 테스트 플러그인과 공존해야 하는 경우, 차선책은 `pytest.mark.anyio` 마커를 사용하는 것입니다:

```python
import pytest

# This is the same as using the @pytest.mark.anyio on all test functions in the module
pytestmark = pytest.mark.anyio

async def test_something() -> None: ...
```

참고

마커는 비동기 테스트 함수에만 영향을 줍니다.

이 마커로 모듈, 클래스 또는 함수를 표시하는 것은 `pytest.mark.usefixtures('anyio_backend')`를 적용하는 것과 같은 효과가 있습니다.

따라서 테스트와 픽스처에서 픽스처를 직접 요구할 수도 있습니다:

```python
async def test_something(anyio_backend: str) -> None: ...
```

## 실행할 백엔드 지정하기

`anyio_backend` 픽스처는 테스트와 픽스처를 실행할 백엔드와 그 옵션을 결정합니다. AnyIO pytest 플러그인에는 지원되는 모든 백엔드에서 모든 것을 실행하는, 이 이름의 함수 스코프 픽스처가 있습니다.

전체 프로젝트의 백엔드/옵션을 변경한다면, 최상위 `conftest.py`에 다음과 같은 것을 넣으세요:

```python
@pytest.fixture
def anyio_backend():
    return 'asyncio'
```

선택한 백엔드에 다른 옵션을 지정하려면 (백엔드 이름, 옵션 딕셔너리)의 튜플을 전달하면 됩니다:

```python
import sys
from typing import Any

import pytest

@pytest.fixture(
    params=[
        pytest.param(("asyncio", {"use_uvloop": True}), id="asyncio+uvloop"),
        pytest.param(("asyncio", {"use_uvloop": False}), id="asyncio"),
        pytest.param(
            ("trio", {"restrict_keyboard_interrupt_to_checkpoints": True}), id="trio"
        ),
    ]
)
def anyio_backend(request: pytest.FixtureRequest) -> tuple[str, dict[str, Any]]:
    backend, options = request.param
    if backend == "asyncio" and options.get("use_uvloop"):
        pytest.importorskip("winloop" if sys.platform == "win32" else "uvloop")

    return request.param
```

`use_uvloop=True` 변형을 사용하려면 uvloop(Windows에서는 winloop)가 설치되어 있어야 합니다. `importorskip()` 호출은 선택적 의존성이 없을 때 이 변형만 건너뛰며, 표준 asyncio와 Trio 변형은 여전히 실행됩니다. 대신 의존성이 없을 때 테스트가 실패해야 한다면 해당 호출을 제거하세요.

특정 백엔드에서 단일 테스트를 실행해야 한다면 `@pytest.mark.parametrize`를 사용할 수 있습니다(실제 테스트 함수에 `anyio_backend` 매개변수를 추가하는 것을 잊지 마세요. 그렇지 않으면 pytest가 불평합니다):

```python
@pytest.mark.parametrize('anyio_backend', ['asyncio'])
async def test_on_asyncio_only(anyio_backend):
    ...
```

`anyio_backend` 픽스처는 문자열이나 튜플을 반환할 수 있으므로, 편의를 위해 (`anyio_backend` 픽스처에 의존하는) 두 개의 추가 함수 스코프 픽스처가 제공됩니다:

- `anyio_backend_name`: 백엔드의 이름(예: `asyncio`)
- `anyio_backend_options`: 백엔드를 실행하는 데 사용되는 옵션 키워드의 딕셔너리

## 비동기 픽스처

이 플러그인은 테스트에 사용되는 비동기 서비스를 설정하고 해제하기 위해 코루틴 함수를 픽스처로 사용하는 것도 지원합니다.

AnyIO pytest 플러그인이 비동기 픽스처를 실행하게 하는 방법은 두 가지입니다:

1. AnyIO가 활성화된 테스트에서 사용합니다(첫 번째 섹션 참조)
2. 픽스처 자체에서 `anyio_backend` 픽스처(또는 이를 사용하는 다른 픽스처)를 사용합니다

가장 간단한 방법은 첫 번째 옵션을 사용하는 것입니다:

```python
import pytest

pytestmark = pytest.mark.anyio

@pytest.fixture
async def server():
    server = await setup_server()
    yield server
    await server.shutdown()

async def test_server(server):
    result = await server.do_something()
    assert result == 'foo'
```

`autouse=True` 픽스처의 경우 다른 접근 방식을 사용해야 할 수 있습니다:

```python
@pytest.fixture(autouse=True)
async def server(anyio_backend):
    server = await setup_server()
    yield
    await server.shutdown()

async def test_server():
    result = await client.do_something_on_the_server()
    assert result == 'foo'
```

## 더 높은 스코프로 비동기 픽스처 사용하기

`function`이 아닌 스코프를 가진 비동기 픽스처의 경우, 기본 `anyio_backend` 픽스처가 함수 스코프이므로 자신만의 `anyio_backend` 픽스처를 정의해야 합니다:

```python
@pytest.fixture(scope='module')
def anyio_backend():
    return 'asyncio'

@pytest.fixture(scope='module')
async def server(anyio_backend):
    server = await setup_server()
    yield
    await server.shutdown()
```

## 내장 유틸리티 픽스처

네트워크 서비스 테스트를 더 쉽게 하기 위해 몇 가지 유용한 pytest 픽스처가 제공됩니다:

- `free_tcp_port_factory`: 사용되지 않는 TCP 포트 번호를 생성하는 콜러블([`FreePortFactory`](api.md#anyio.pytest_plugin.FreePortFactory "anyio.pytest_plugin.FreePortFactory"))을 반환하는 세션 스코프 픽스처
- `free_udp_port_factory`: 사용되지 않는 UDP 포트 번호를 생성하는 콜러블([`FreePortFactory`](api.md#anyio.pytest_plugin.FreePortFactory "anyio.pytest_plugin.FreePortFactory"))을 반환하는 세션 스코프 픽스처
- `free_tcp_port`: `free_tcp_port_factory` 픽스처를 호출하여 빈 TCP 포트 번호를 생성하는 함수 수준 픽스처
- `free_udp_port`: `free_udp_port_factory` 픽스처를 호출하여 빈 UDP 포트 번호를 생성하는 함수 수준 픽스처

하드코딩된 포트 번호 대신 이러한 픽스처를 사용하면 포트가 이미 할당되어 발생하는 오류를 피할 수 있습니다. 특히 `pytest-xdist`나 `tox`, 또는 여러 인터프리터에서 테스트 스위트를 병렬로 실행할 수 있는 비슷한 도구를 통해 같은 테스트 스위트의 여러 인스턴스를 동시에 실행할 때는 반드시 필요합니다.

예를 들어, 임시 포트에 네트워크 리스너를 설정한 다음 연결할 수 있습니다:

```python
from anyio import connect_tcp, create_task_group, create_tcp_listener
from anyio.abc import SocketStream

async def test_echo(free_tcp_port: int) -> None:
    async def handle(client_stream: SocketStream) -> None:
        async with client_stream:
            payload = await client_stream.receive()
            await client_stream.send(payload[::-1])

    async with (
        await create_tcp_listener(local_port=free_tcp_port) as listener,
        create_task_group() as tg,
    ):
        tg.start_soon(listener.serve, handle)

        async with await connect_tcp("127.0.0.1", free_tcp_port) as stream:
            await stream.send(b"hello")
            assert await stream.receive() == b"olleh"

        tg.cancel_scope.cancel()
```

이는 임시 포트에 바인딩하고 바인딩 후 해당 포트를 가져오는 방법을 네이티브로 제공하지 않는 API에 주로 유용합니다. 그러나 AnyIO 자체의 API로 작업한다면 이 네이티브 기능을 활용할 수 있습니다:

```python
from anyio import connect_tcp, create_task_group, create_tcp_listener
from anyio.abc import SocketAttribute, SocketStream

async def test_echo() -> None:
    async def handle(client_stream: SocketStream) -> None:
        async with client_stream:
            payload = await client_stream.receive()
            await client_stream.send(payload[::-1])

    async with (
        await create_tcp_listener(local_host="127.0.0.1") as listener,
        create_task_group() as tg,
    ):
        tg.start_soon(listener.serve, handle)
        port = listener.extra(SocketAttribute.local_port)

        async with await connect_tcp("127.0.0.1", port) as stream:
            await stream.send(b"hello")
            assert await stream.receive() == b"olleh"

        tg.cancel_scope.cancel()
```

버전 4.9.0에 추가.

## 기술적 세부 사항

픽스처와 테스트는 각 백엔드별로 따로 구현된 “테스트 러너”가 실행합니다. 테스트 러너는 요청 중에 이벤트 루프를 열어 두어, 픽스처의 코드가 테스트의 코드와(그리고 서로) 통신할 수 있게 합니다.

테스트 러너는 일치하는 첫 번째 비동기 테스트나 픽스처가 실행되려고 할 때 만들어지고, 같은 픽스처가 해제되거나 테스트 실행이 끝났을 때 종료됩니다. 따라서 더 높은 차원의(`class` 이상의 스코프를 가진) 비동기 픽스처를 사용하지 않으면, 일치하는 각 테스트마다 별도의 테스트 러너가 만들어집니다. 반대로, `function`보다 높은 스코프의 비동기 픽스처가 하나라도 모든 테스트에서 공유되면, 테스트 세션 동안 테스트 러너는 하나만 만들어집니다.

### 컨텍스트 변수 전파

비동기 테스트 러너는 모든 비동기 픽스처와 테스트를 같은 태스크에서 실행하므로, 비동기 테스트 러너 내에서 비동기 픽스처나 테스트에 설정된 컨텍스트 변수는 같은 러너 내의 다른 비동기 픽스처와 테스트에 영향을 줍니다. 그러나 이러한 컨텍스트 변수는 동기 테스트와 픽스처, 또는 다른 비동기 테스트 러너로 전달되지 **않습니다**.

### 다른 비동기 테스트 러너와의 비교

`pytest-asyncio` 라이브러리는 asyncio 코드에서만 동작합니다. AnyIO pytest 플러그인처럼, (더 높은 차원의 `event_loop` 픽스처를 지정하여) 더 높은 차원의 픽스처를 지원하게 할 수 있습니다. 그러나 각 비동기 픽스처의 설정 단계와 해제 단계를 연산마다 새 비동기 태스크에서 실행하므로, 컨텍스트 변수 전파가 불가능하고 태스크 그룹과 취소 스코프가 제대로 동작하지 못합니다.

Trio 프로젝트를 테스트하기 위해 만들어진 `pytest-trio` 라이브러리는 Trio 코드에서만 동작합니다. 또한 함수 스코프 비동기 픽스처만 지원합니다. AnyIO pytest 플러그인과의 또 다른 중요한 차이점은, 의존성 그래프가 허용하는 경우 비동기 픽스처의 설정과 해제를 동시에 실행하려고 시도한다는 것입니다.
