<!-- 원문: https://anyio.readthedocs.io/en/stable/networking.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 소켓과 스트림 사용하기

네트워킹 기능은 틀림없이 모든 비동기 라이브러리에서 가장 중요한 부분입니다. AnyIO에는 지원되는 각 백엔드가 제공하는 저수준 프리미티브 위에 구축된 자체적인 고수준 네트워킹 구현이 있습니다.

현재 AnyIO는 다음 네트워킹 기능을 제공합니다:

- TCP 소켓(클라이언트 + 서버)
- UNIX 도메인 소켓(클라이언트 + 서버)
- UDP 소켓
- UNIX 데이터그램 소켓

원시 소켓이나 SCTP 같은 더 특이한 형태의 네트워킹은 현재 지원되지 않습니다.

경고

표준 BSD 소켓 인터페이스나 대부분의 다른 네트워킹 라이브러리와 달리, AnyIO(2.0부터)는 빈 바이트 객체를 반환하는 대신 [`EndOfStream`](api.md#anyio.EndOfStream "anyio.EndOfStream") 예외를 발생시켜 스트림의 끝을 알립니다.

## TCP 소켓 다루기

TCP(Transmission Control Protocol)는 인터넷에서 가장 일반적으로 사용되는 프로토콜입니다. 원격 호스트의 포트에 연결하여 신뢰할 수 있는 방식으로 데이터를 주고받을 수 있게 합니다.

어딘가에서 수신 대기 중인 TCP 소켓에 연결하려면 [`connect_tcp()`](api.md#anyio.connect_tcp "anyio.connect_tcp")를 사용할 수 있습니다:

```python
from anyio import connect_tcp, run

async def main() -> None:
    async with await connect_tcp("hostname", 1234) as client:
        await client.send(b"Client\n")
        response = await client.receive()
        print(response)

run(main)
```

편의를 위해, `tls=True`를 전달하거나 `ssl_context`나 `tls_hostname`에 비어 있지 않은 값을 전달하여, [`connect_tcp()`](api.md#anyio.connect_tcp "anyio.connect_tcp")로 연결 후 상대방과 TLS 세션을 설정할 수도 있습니다.

들어오는 TCP 연결을 받으려면, 먼저 [`create_tcp_listener()`](api.md#anyio.create_tcp_listener "anyio.create_tcp_listener")로 TCP 리스너를 만들고 [`serve()`](api.md#anyio.abc.Listener.serve "anyio.abc.Listener.serve")를 호출합니다:

```python
from anyio import create_tcp_listener, run
from anyio.abc import SocketStream

async def handle(client: SocketStream) -> None:
    async with client:
        name = await client.receive(1024)
        await client.send(b"Hello, %s\n" % name)

async def main() -> None:
    listener = await create_tcp_listener(local_port=1234)
    await listener.serve(handle)

run(main)
```

자세한 내용은 [TLS 스트림](streams.md#tls) 섹션을 참조하세요.

## UNIX 소켓 다루기

UNIX 도메인 소켓은 UNIX 계열 운영 체제에서 프로세스 간 통신의 한 형태입니다. 원격 호스트에 연결하는 데 사용할 수 없으며 Windows에서는 동작하지 않습니다.

UNIX 도메인 소켓의 API는 TCP 소켓의 API와 매우 비슷하지만, 호스트/포트 조합 대신 파일 시스템 경로를 사용합니다.

TCP 예제의 클라이언트를 UNIX 소켓을 사용하도록 변환하면 다음과 같습니다:

```python
from anyio import connect_unix, run

async def main() -> None:
    async with await connect_unix("/tmp/mysock") as client:
        await client.send(b"Client\n")
        response = await client.receive(1024)
        print(response)

run(main)
```

그리고 리스너는 다음과 같습니다:

```python
from anyio import create_unix_listener, run
from anyio.abc import SocketStream

async def handle(client: SocketStream) -> None:
    async with client:
        name = await client.receive(1024)
        await client.send(b"Hello, %s\n" % name)

async def main() -> None:
    listener = await create_unix_listener("/tmp/mysock")
    await listener.serve(handle)

run(main)
```

참고

UNIX 소켓 리스너는 자신이 만든 소켓을 제거하지 않으므로, 직접 삭제해야 할 수 있습니다.

### 파일 디스크립터 보내고 받기

UNIX 소켓은 열린 파일 디스크립터(소켓과 파일)를 다른 프로세스에 전달하는 데 사용할 수 있습니다. 수신 측은 [`os.fdopen()`](../python/library/os.md#os.fdopen "(in Python v3.15)")이나 [`socket.socket`](../python/library/socket.md#socket.socket "(in Python v3.15)")을 사용하여 각각 사용 가능한 파일 객체나 소켓 객체를 얻을 수 있습니다.

다음은 클라이언트가 UNIX 소켓 서버에 연결하여 서버에서 열린 파일의 디스크립터를 받고, 파일 내용을 읽은 다음 표준 출력에 출력하는 예제입니다.

클라이언트:

```python
import os

from anyio import connect_unix, run

async def main() -> None:
    async with await connect_unix("/tmp/mysock") as client:
        _, fds = await client.receive_fds(0, 1)
        with os.fdopen(fds[0]) as file:
            print(file.read())

run(main)
```

서버:

```python
from pathlib import Path

from anyio import create_unix_listener, run
from anyio.abc import SocketStream, UNIXSocketStream

async def handle(client: SocketStream) -> None:
    assert isinstance(client, UNIXSocketStream)
    async with client:
        with path.open("r") as file:
            await client.send_fds(b"this message is ignored", [file])

async def main() -> None:
    listener = await create_unix_listener("/tmp/mysock")
    await listener.serve(handle)

path = Path("/tmp/examplefile")
path.write_text("Test file")
run(main)
```

## UDP 소켓 다루기

UDP(User Datagram Protocol)는 연결, 재시도, 오류 정정 같은 기능 없이 네트워크를 통해 패킷을 보내는 방법입니다.

예를 들어, 패킷을 읽은 다음 그 내용 앞에 “Hello, “를 붙인 패킷을 보낸 사람에게 보내기만 하는 UDP “hello” 서비스를 만들고 싶다면, 다음과 같이 합니다:

```python
import socket

from anyio import create_udp_socket, run

async def main() -> None:
    async with await create_udp_socket(family=socket.AF_INET, local_port=1234) as udp:
        async for packet, (host, port) in udp:
            await udp.sendto(b"Hello, " + packet, host, port)

run(main)
```

참고

로컬 머신에서 테스트하거나 어떤 패밀리 소켓을 사용해야 하는지 모르는 경우, 앞의 예제에서 `family=socket.AF_INET`을 `local_host='localhost'`로 바꾸는 것이 좋습니다.

단일 대상에 많은 패킷을 보내는 사용 사례라면, UDP 소켓을 특정 호스트와 포트에 “연결”하여 상대방에게 데이터를 보낼 때마다 주소와 포트를 전달하지 않아도 되게 할 수 있습니다:

```python
from anyio import create_connected_udp_socket, run

async def main() -> None:
    async with await create_connected_udp_socket(
        remote_host="hostname", remote_port=1234
    ) as udp:
        await udp.send(b"Hi there!\n")

run(main)
```

## UNIX 데이터그램 소켓 다루기

UNIX 데이터그램 소켓은 UNIX 도메인 소켓의 부분 집합이며, 차이점은 UNIX 소켓이 (TCP와 비슷하게) 연속적인 바이트 스트림의 신뢰할 수 있는 통신을 구현하는 반면, UNIX 데이터그램 소켓은 (UDP와 비슷하게) 데이터 패킷의 통신을 구현한다는 것입니다.

UNIX 데이터그램 소켓의 API는 UDP 소켓의 API를 본떴지만, 호스트/포트 조합 대신 파일 시스템 경로를 사용합니다. 다음은 UNIX 데이터그램 소켓으로 작성한 UDP “hello” 서비스 예제입니다:

```python
from anyio import create_unix_datagram_socket, run

async def main() -> None:
    async with await create_unix_datagram_socket(local_path="/tmp/mysock") as unix_dg:
        async for packet, path in unix_dg:
            await unix_dg.sendto(b"Hello, " + packet, path)

run(main)
```

참고

`local_path`가 설정되지 않으면, UNIX 데이터그램 소켓은 이름 없는 주소에 바인딩되며, 일반적으로 다른 UNIX 데이터그램 소켓에서 데이터그램을 받을 수 없습니다.

UDP 소켓과 마찬가지로, 단일 대상에 많은 패킷을 보내는 경우 UNIX 데이터그램 소켓을 특정 경로에 “연결”하여 상대방에게 데이터를 보낼 때마다 경로를 전달하지 않아도 되게 할 수 있습니다:

```python
from anyio import create_connected_unix_datagram_socket, run

async def main() -> None:
    async with await create_connected_unix_datagram_socket(
        remote_path="/dev/log"
    ) as unix_dg:
        await unix_dg.send(b"Hi there!\n")

run(main)
```

## 기존 소켓을 스트림이나 리스너로 감싸기

경우에 따라 타사 코드에서 소켓을 만들고 이를 AnyIO 스트림이나 소켓 리스너로 감싸고 싶을 수 있습니다. 이를 위해 다양한 클래스 메서드가 있습니다:

- [`abc.SocketListener.from_socket()`](api.md#anyio.abc.SocketListener.from_socket "anyio.abc.SocketListener.from_socket")
- [`abc.SocketStream.from_socket()`](api.md#anyio.abc.SocketStream.from_socket "anyio.abc.SocketStream.from_socket")
- [`abc.UNIXSocketStream.from_socket()`](api.md#anyio.abc.UNIXSocketStream.from_socket "anyio.abc.UNIXSocketStream.from_socket")
- [`abc.UDPSocket.from_socket()`](api.md#anyio.abc.UDPSocket.from_socket "anyio.abc.UDPSocket.from_socket")
- [`abc.ConnectedUDPSocket.from_socket()`](api.md#anyio.abc.ConnectedUDPSocket.from_socket "anyio.abc.ConnectedUDPSocket.from_socket")
- [`abc.UNIXDatagramSocket.from_socket()`](api.md#anyio.abc.UNIXDatagramSocket.from_socket "anyio.abc.UNIXDatagramSocket.from_socket")
- [`abc.ConnectedUNIXDatagramSocket.from_socket()`](api.md#anyio.abc.ConnectedUNIXDatagramSocket.from_socket "anyio.abc.ConnectedUNIXDatagramSocket.from_socket")

## Connectable을 사용하여 원격 연결 추상화하기

AnyIO는 [`abc.ObjectStreamConnectable`](api.md#anyio.abc.ObjectStreamConnectable "anyio.abc.ObjectStreamConnectable")이나 [`abc.ByteStreamConnectable`](api.md#anyio.abc.ByteStreamConnectable "anyio.abc.ByteStreamConnectable") 인터페이스를 구현하는 클래스 계층 구조를 제공하며, 이를 통해 개발자는 네트워크 클라이언트의 연결 메커니즘을 추상화할 수 있습니다. 예를 들어, 다음과 같이 네트워크 클라이언트 클래스를 만들 수 있습니다:

```python
from os import PathLike
from ssl import SSLContext
from types import TracebackType
from typing import Self

from anyio import as_connectable
from anyio.abc import ByteStreamConnectable

class MyNetworkClient:
    def __init__(
        self,
        connectable: (
            ByteStreamConnectable | tuple[str, int] | str | bytes | PathLike[str]
        ),
        tls: bool = False,
        ssl_context: SSLContext | None = None,
    ) -> None:
        self.connectable = as_connectable(connectable, tls=tls, ssl_context=ssl_context)

    async def __aenter__(self) -> Self:
        # Connect to the remote and enter the stream's context manager
        self._stream = await self.connectable.connect()
        await self._stream.__aenter__()
        return self

    async def __aexit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        # Exit the stream's context manager, thus disconnecting it
        await self._stream.__aexit__(exc_type, exc_val, exc_tb)
```

`connectable`의 타입 어노테이션을 분석하면 다음과 같습니다:

- [`abc.ByteStreamConnectable`](api.md#anyio.abc.ByteStreamConnectable "anyio.abc.ByteStreamConnectable"): 임의의 바이트 스트림 connectable을 허용합니다
- `tuple[str, int]`: TCP 호스트/포트
- `str | bytes | PathLike[str]`: UNIX 소켓의 파일 시스템 경로

[`as_connectable()`](api.md#anyio.as_connectable "anyio.as_connectable") 함수는 사용자가 [`TCPConnectable`](api.md#anyio.TCPConnectable "anyio.TCPConnectable")이나 [`UNIXConnectable`](api.md#anyio.UNIXConnectable "anyio.UNIXConnectable") 같은 connectable을 직접 인스턴스화하는 번거로움 없이 클라이언트를 인스턴스화할 수 있게 하는 편의 기능입니다.

그렇다면 왜 이런 추가적인 번거로움을 감수해야 할까요? 사용자에게 다음과 같은 더 특이한 전송 방식을 사용할 수 있는 유연성을 제공하기 때문입니다:

- 모의 스트림(테스트용)
- 인터셉터 스트림(네트워크 지연, 멈춘 연결 등을 테스트하기 위한 것)
- SOCKS 프록시
- `CONNECT`를 통한 HTTP 터널링

특히 외부 커넥터 대신 AnyIO 스트림을 사용하여 터널링하면 [`extra()`](api.md#anyio.TypedAttributeProvider.extra "anyio.TypedAttributeProvider.extra")를 통해 상대방 주소 같은 정보를 그대로 전달할 수 있다는 장점이 있습니다.

게다가 TLS와 TCP 이외의 전송에 대한 지원을 추가하는 것이 크게 간단해집니다.
