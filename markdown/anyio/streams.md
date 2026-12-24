<!-- 원문: https://anyio.readthedocs.io/en/stable/streams.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 스트림

AnyIO에서 “스트림”은 한 곳에서 다른 곳으로 정보를 전송하기 위한 간단한 인터페이스입니다. 프로세스 내 통신을 의미할 수도 있고 네트워크를 통해 데이터를 보내는 것을 의미할 수도 있습니다. AnyIO는 스트림을 바이트 스트림과 객체 스트림의 두 범주로 나눕니다.

바이트 스트림(Trio 용어로는 “Streams”)은 바이트 청크를 받거나 보내는 객체입니다. 스트림 소켓의 제한을 본떠 만들어졌으므로 경계가 유지되지 않습니다. 실제로 이는, 예를 들어 `.send(b'hello ')`를 호출한 다음 `.send(b'world')`를 호출하면, 상대방은 (`b'hello'`와 `b' world'`), `b'hello world'` 또는 (`b'hel'`, `b'lo wo'`, `b'rld'`)처럼 임의의 방식으로 나뉜 데이터를 받게 된다는 의미입니다.

반면에 객체 스트림(Trio 용어로는 “Channels”)은 Python 객체를 다룹니다. 가장 일반적으로 사용되는 구현은 메모리 객체 스트림입니다. 객체 스트림의 정확한 의미론은 구현에 따라 많이 다릅니다.

많은 스트림 구현은 다른 스트림을 감쌉니다. 그중 일부는 모든 바이트 지향 스트림, 즉 `ObjectStream[bytes]`와 `ByteStream`을 감쌀 수 있습니다. 이를 통해 많은 흥미로운 사용 사례가 가능해집니다.

## 메모리 객체 스트림

메모리 객체 스트림은 여러 태스크로 생산자-소비자 패턴을 구현하기 위한 것입니다. [`create_memory_object_stream()`](api.md#anyio.create_memory_object_stream "anyio.create_memory_object_stream")을 사용하면 보내기용과 받기용의 객체 스트림 한 쌍을 얻습니다. 본질적으로 큐처럼 동작하지만, 닫기와 비동기 순회를 지원합니다.

기본적으로 메모리 객체 스트림은 버퍼 크기 0으로 만들어집니다. 즉, [`send()`](api.md#anyio.streams.memory.MemoryObjectSendStream.send "anyio.streams.memory.MemoryObjectSendStream.send")는 [`receive()`](api.md#anyio.streams.memory.MemoryObjectReceiveStream.receive "anyio.streams.memory.MemoryObjectReceiveStream.receive")를 호출하는 다른 태스크가 있을 때까지 블록합니다. 스트림을 만들 때 버퍼 크기를 원하는 값으로 설정할 수 있습니다. 버퍼 크기로 [`math.inf`](../python/library/math.md#math.inf "(in Python v3.15)")를 전달하여 무제한 버퍼를 사용할 수도 있지만 권장하지 않습니다.

메모리 객체 스트림은 `clone()` 메서드를 호출하여 복제할 수 있습니다. 각 복제본은 별도로 닫을 수 있지만, 스트림의 각 끝은 모든 복제본이 닫힌 후에만 닫힌 것으로 간주됩니다. 예를 들어, 수신 스트림의 복제본이 두 개 있다면, 송신 스트림은 두 수신 스트림이 모두 닫혔을 때만 [`BrokenResourceError`](api.md#anyio.BrokenResourceError "anyio.BrokenResourceError")를 발생시키기 시작합니다.

여러 태스크가 같은 메모리 객체 스트림(또는 그 복제본)에서 보내고 받을 수 있지만, 전송된 각 항목은 단 하나의 수신자에게만 전달됩니다.

메모리 객체 스트림의 수신 끝은 비동기 이터레이션 프로토콜을 사용하여 순회할 수 있습니다. 송신 스트림의 모든 복제본이 닫히면 루프가 종료됩니다.

예제:

```python
from anyio import create_memory_object_stream, create_task_group, run
from anyio.streams.memory import MemoryObjectReceiveStream

async def process_items(receive_stream: MemoryObjectReceiveStream[str]) -> None:
    async with receive_stream:
        async for item in receive_stream:
            print("received", item)

async def main() -> None:
    # The [str] specifies the type of the objects being passed through the
    # memory object stream. This is a bit of trick, as create_memory_object_stream
    # is actually a class masquerading as a function.
    send_stream, receive_stream = create_memory_object_stream[str]()
    async with create_task_group() as tg:
        tg.start_soon(process_items, receive_stream)
        async with send_stream:
            for num in range(10):
                await send_stream.send(f"number {num}")

run(main)
```

### 여러 생산자와 소비자 관리하기

여러 태스크가 하나의 스트림 끝을 공유하면, 가장 먼저 끝나는 태스크가 공유 객체를 닫아 다른 태스크를 방해하게 됩니다. 각 태스크가 자신의 스트림을 독립적으로 닫을 수 있도록 각자에게 복제본을 주세요:

```python
from anyio import create_memory_object_stream, create_task_group, run
from anyio.streams.memory import MemoryObjectReceiveStream, MemoryObjectSendStream

async def producer(name: str, send_stream: MemoryObjectSendStream[str]) -> None:
    async with send_stream:
        for number in range(3):
            await send_stream.send(f"{number} from producer {name}")

async def consumer(name: str, receive_stream: MemoryObjectReceiveStream[str]) -> None:
    async with receive_stream:
        async for item in receive_stream:
            print(f"consumer {name} received {item!r}")

async def main() -> None:
    send_stream, receive_stream = create_memory_object_stream[str]()
    async with create_task_group() as tg, send_stream, receive_stream:
        for name in "A", "B":
            tg.start_soon(producer, name, send_stream.clone())

        for name in "X", "Y":
            tg.start_soon(consumer, name, receive_stream.clone())

run(main)
```

원본 스트림도 복제본을 만든 후에 닫아야 합니다. 그렇지 않으면, 예를 들어 원본 송신 스트림이 열려 있는 동안 수신 태스크는 스트림의 끝을 절대 보지 못합니다. 수신 복제본은 항목을 소비자들에게 분배하며, 모든 항목을 모든 소비자에게 브로드캐스트하지 않습니다.

다른 AnyIO 스트림과 달리(그러나 Trio의 Channels와 마찬가지로), 메모리 객체 스트림은 `close()` 메서드를 사용하거나 스트림을 컨텍스트 매니저로 사용하여 동기적으로 닫을 수 있습니다:

```python
from anyio.streams.memory import MemoryObjectSendStream

def synchronous_callback(send_stream: MemoryObjectSendStream[str]) -> None:
    with send_stream:
        send_stream.send_nowait("hello")
```

## 스테이플 스트림

스테이플 스트림(stapled stream)은 상호 호환되는 수신 스트림과 송신 스트림을 결합하여 단일 양방향 스트림을 형성합니다.

두 가지 변형이 있습니다:

- [`StapledByteStream`](api.md#anyio.streams.stapled.StapledByteStream "anyio.streams.stapled.StapledByteStream")([`ByteReceiveStream`](api.md#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream")과 [`ByteSendStream`](api.md#anyio.abc.ByteSendStream "anyio.abc.ByteSendStream")을 결합합니다)
- [`StapledObjectStream`](api.md#anyio.streams.stapled.StapledObjectStream "anyio.streams.stapled.StapledObjectStream")([`ObjectReceiveStream`](api.md#anyio.abc.ObjectReceiveStream "anyio.abc.ObjectReceiveStream")과 호환되는 [`ObjectSendStream`](api.md#anyio.abc.ObjectSendStream "anyio.abc.ObjectSendStream")을 결합합니다)

## 버퍼링된 바이트 스트림

버퍼링된 바이트 스트림은 기존 바이트 지향 수신 스트림을 감싸고, 정확한 바이트 수를 받거나 주어진 구분자를 찾을 때까지 받는 것처럼 버퍼링이 필요한 특정 편의 기능을 제공합니다.

예제:

```python
from anyio import create_memory_object_stream, run
from anyio.streams.buffered import BufferedByteReceiveStream

async def main() -> None:
    send, receive = create_memory_object_stream[bytes](4)
    buffered = BufferedByteReceiveStream(receive)
    for part in b"hel", b"lo, ", b"wo", b"rld!":
        await send.send(part)

    result = await buffered.receive_exactly(8)
    print(repr(result))

    result = await buffered.receive_until(b"!", 10)
    print(repr(result))

run(main)
```

위의 스크립트는 다음과 같이 출력합니다:

```python
b'hello, w'
b'orld'
```

팁

경우에 따라 버퍼에 데이터를 직접 주입해야 할 수 있습니다. [`feed_data()`](api.md#anyio.streams.buffered.BufferedByteReceiveStream.feed_data "anyio.streams.buffered.BufferedByteReceiveStream.feed_data") 메서드로 할 수 있습니다.

## 텍스트 스트림

텍스트 스트림은 기존 수신/송신 스트림을 감싸고, 문자열을 바이트로 인코딩하고 바이트를 문자열로 디코딩합니다.

예제:

```python
from anyio import create_memory_object_stream, run
from anyio.streams.text import TextReceiveStream, TextSendStream

async def main() -> None:
    bytes_send, bytes_receive = create_memory_object_stream[bytes](1)
    text_send = TextSendStream(bytes_send)
    await text_send.send("åäö")
    result = await bytes_receive.receive()
    print(repr(result))

    text_receive = TextReceiveStream(bytes_receive)
    await bytes_send.send(result)
    text = await text_receive.receive()
    print(repr(text))

run(main)
```

위의 스크립트는 다음과 같이 출력합니다:

```python
b'\xc3\xa5\xc3\xa4\xc3\xb6'
'åäö'
```

## 파일 스트림

파일 스트림은 파일 시스템의 파일에서 읽거나 파일에 씁니다. 다른 데이터 소스를 파일로 대체하거나, 로깅이나 디버깅 목적으로 출력을 파일에 쓰는 데 유용할 수 있습니다.

예제:

```python
from anyio import run
from anyio.streams.file import FileReadStream, FileWriteStream

async def main() -> None:
    path = "/tmp/testfile"
    async with await FileWriteStream.from_path(path) as stream:
        await stream.send(b"Hello, World!")

    async with await FileReadStream.from_path(path) as stream:
        async for chunk in stream:
            print(chunk.decode(), end="")

    print()

run(main)
```

버전 3.0에 추가.

## TLS 스트림

SSL(Secure Sockets Layer)의 후속인 TLS(Transport Layer Security)는 AnyIO에서 TCP 스트림에 진본성과 기밀성을 제공하기 위해 지원되는 방법입니다.

TLS는 일반적으로 연결이 이루어진 직후에 설정됩니다. 핸드셰이크에는 다음 단계가 포함됩니다:

- 상대방에게 인증서 보내기(일반적으로 서버만)
- 신뢰할 수 있는 CA 인증서에 대해 상대방 인증서 확인하기
- 상대방 호스트 이름이 인증서와 일치하는지 확인하기

### 서버 인증서 얻기

서버용 X.509 인증서를 얻는 주요 방법은 세 가지입니다:

1. 자체 서명 인증서를 만듭니다
2. [certbot](https://certbot.eff.org/)이나 비슷한 소프트웨어를 사용하여 [Let’s Encrypt](https://letsencrypt.org/)에서 인증서를 자동으로 얻습니다
3. 인증서 판매업체에서 구매합니다

첫 번째 방법이 아마 가장 쉽지만, 서버에 연결하는 모든 클라이언트가 신뢰할 수 있는 인증서 목록에 자체 서명 인증서를 추가해야 합니다. 이는 물론 로컬 개발 외에는 비현실적이며 프로덕션 사용에는 절대 권장하지 않습니다.

두 번째 방법은 오늘날 권장되는 방법입니다. 단, 실행 중인 [certbot](https://certbot.eff.org/)이나 비슷한 소프트웨어가 필요할 때 인증서를 새 인증서로 자동 교체할 수 있는 환경이 있고, 클래스 2 검증 같은 추가 기능이 필요하지 않아야 합니다.

인증서 판매업체만 충족할 수 있는 특별한 인증서 요구 사항이 있거나, 환경에서 인증서를 자동으로 갱신하는 것이 불가능하거나 실용적이지 않은 경우에는 세 번째 방법이 유일하게 유효한 선택일 수 있습니다.

### 자체 서명 인증서 사용하기

`localhost`용 자체 서명 인증서를 만들려면 [openssl](https://www.openssl.org/) 명령줄 도구를 사용할 수 있습니다:

```bash
openssl req -x509 -newkey rsa:2048 -subj '/CN=localhost' -keyout key.pem -out cert.pem -nodes -days 365
```

이는 호스트 이름 “localhost”와 일치하는 (2048비트) RSA 개인 키(`key.pem`)와 인증서(`cert.pem`)를 만듭니다. 이 설정에서 인증서는 1년 동안 유효합니다.

이 키-인증서 쌍을 사용하여 서버를 설정하려면 다음과 같이 합니다:

```python
import ssl

from anyio import create_tcp_listener, run
from anyio.streams.tls import TLSListener, TLSStream

async def handle(client: TLSStream) -> None:
    async with client:
        name = await client.receive()
        await client.send(b"Hello, %s\n" % name)

async def main() -> None:
    # Create a context for the purpose of authenticating clients
    context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)

    # Load the server certificate and private key
    context.load_cert_chain(certfile="cert.pem", keyfile="key.pem")

    # Create the listener and start serving connections
    listener = TLSListener(await create_tcp_listener(local_port=1234), context)
    await listener.serve(handle)

run(main)
```

그런 다음 이 서버에 다음과 같이 연결할 수 있습니다:

```python
import ssl

from anyio import connect_tcp, run

async def main() -> None:
    # These two steps are only required for certificates that are not trusted by the
    # installed CA certificates on your machine, so you can skip this part if you
    # use Let's Encrypt or a commercial certificate vendor
    context = ssl.create_default_context(ssl.Purpose.SERVER_AUTH)
    context.load_verify_locations(cafile="cert.pem")

    async with await connect_tcp("localhost", 1234, ssl_context=context) as client:
        await client.send(b"Client\n")
        response = await client.receive()
        print(response)

run(main)
```

### 즉석에서 자체 서명 인증서 만들기

TLS가 활성화된 서비스를 테스트할 때는 즉석에서 인증서를 생성하는 것이 편리합니다. 이를 위해 [trustme](https://pypi.org/project/trustme/) 라이브러리를 사용할 수 있습니다:

```python
import ssl

import pytest
import trustme

@pytest.fixture(scope="session")
def ca() -> trustme.CA:
    return trustme.CA()

@pytest.fixture(scope="session")
def server_context(ca: trustme.CA) -> ssl.SSLContext:
    server_context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
    ca.issue_cert("localhost").configure_cert(server_context)
    return server_context

@pytest.fixture(scope="session")
def client_context(ca: trustme.CA) -> ssl.SSLContext:
    client_context = ssl.create_default_context(ssl.Purpose.SERVER_AUTH)
    ca.configure_trust(client_context)
    return client_context
```

그런 다음 위 픽스처의 서버 및 클라이언트 컨텍스트를 [`TLSListener`](api.md#anyio.streams.tls.TLSListener "anyio.streams.tls.TLSListener"), [`wrap()`](api.md#anyio.streams.tls.TLSStream.wrap "anyio.streams.tls.TLSStream.wrap") 또는 양쪽에서 사용하는 무엇에든 전달할 수 있습니다.

### 불규칙한 EOF 처리하기

[TLS standard](https://tools.ietf.org/html/draft-ietf-tls-tls13-28)에 따르면, 암호화된 연결은 종료 핸드셰이크로 끝나야 합니다. 이 관행은 이른바 [truncation attacks](https://en.wikipedia.org/wiki/Transport_Layer_Security#Attacks_against_TLS/SSL)를 방지합니다. 그러나 HTTP 같은 프로토콜에 대해 널리 사용되는 구현은 이 요구 사항을 대체로 무시합니다. 프로토콜 수준의 종료 신호가 종료 핸드셰이크를 불필요하게 만들기 때문입니다.

AnyIO는 (Python 표준 라이브러리의 [`ssl`](../python/library/ssl.md#module-ssl "(in Python v3.15)") 모듈과 달리) 기본적으로 표준을 따릅니다. 이것의 실질적인 의미는, TLS 종료 핸드셰이크를 건너뛸 것으로 예상되는 프로토콜을 구현하는 경우 [`wrap()`](api.md#anyio.streams.tls.TLSStream.wrap "anyio.streams.tls.TLSStream.wrap")이나 [`TLSListener`](api.md#anyio.streams.tls.TLSListener "anyio.streams.tls.TLSListener")에 `standard_compatible=False` 옵션을 전달해야 한다는 것입니다.
