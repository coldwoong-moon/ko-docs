<!-- 원문: https://github.com/openai/openai-python/blob/v3.76.1/httpx2.md | OpenAI SDK 3.76.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# HTTPX2로 마이그레이션하기

OpenAI Python SDK는 이제 동기 및 비동기 HTTP 클라이언트에 [HTTPX2](https://httpx2.pydantic.dev/)를 사용합니다. HTTPX2는 `openai`와 함께 자동으로 설치되지만, 이전의 `httpx` 패키지는 설치되지 않습니다. 이 안내서는 SDK의 HTTP 계층과 상호 작용하는 애플리케이션에서 무엇이 바뀌는지 설명합니다.

## SDK의 기본 HTTP 클라이언트를 사용하는 경우

`http_client`를 제공하지 않고 `OpenAI` 또는 `AsyncOpenAI` 클라이언트를 생성한다면 기존 API 호출, 파싱된 응답 모델, 스트리밍 API, 인증, 재시도, 숫자로 된 타임아웃이 계속 동작합니다.

```python
from openai import OpenAI

client = OpenAI(timeout=30.0)
response = client.responses.create(model="gpt-6.2-sol", input="Hello")
```

HTTPX2 extra나 별도의 설치는 필요하지 않습니다.

```sh
pip install openai
```

이전 SDK가 `httpx`를 전이 의존성으로 설치했기 때문에 애플리케이션이 이를 임포트하고 있었다면, `httpx` 의존성을 직접 추가하거나 해당 임포트를 `httpx2`로 옮기세요. 이제 SDK를 설치해도 `httpx`가 설치되지 않습니다.

## TLS 인증서와 신뢰 저장소

**HTTPX2는 SDK의 기본 HTTP 클라이언트를 사용하는 애플리케이션을 포함해 기본 TLS 신뢰 저장소를 변경합니다.** 이전에 HTTPX는 `certifi`가 제공하는 CA 번들로 인증서를 검증했습니다. HTTPX2는 대신 운영 체제의 신뢰 저장소를 사용하며, SDK는 더 이상 `certifi`를 설치하지 않습니다.

이로 인해 시스템 CA 인증서가 없는 최소 컨테이너 이미지, 기업의 TLS 검사 프록시를 사용하는 환경, 사용자 지정하거나 수정한 `certifi` 번들에 의존하던 배포에서 인증서 검증이 실패할 수 있습니다. 필요한 CA 인증서를 운영 체제의 신뢰 저장소에 설치하거나, 명시적인 인증서 번들을 구성하세요.

```sh
export SSL_CERT_FILE=/path/to/ca-bundle.pem
```

또는 신뢰할 수 있는 CA 인증서의 디렉터리를 구성하세요.

```sh
export SSL_CERT_DIR=/path/to/ca-directory
```

이 환경 변수들은 기본값인 `trust_env=True`일 때 적용됩니다. 사용자 지정 클라이언트에서 신뢰를 명시적으로 제어하려면 `verify`로 `ssl.SSLContext`를 전달하세요.

```python
import ssl
from openai import OpenAI, DefaultHttpx2Client

ssl_context = ssl.create_default_context(cafile="/path/to/ca-bundle.pem")
client = OpenAI(http_client=DefaultHttpx2Client(verify=ssl_context))
```

비동기 구성에는 `DefaultAsyncHttpx2Client(verify=ssl_context)`를 사용하세요. SDK의 aiohttp 전송 계층도 같은 HTTPX2 TLS 설정을 사용합니다.

## 사용자 지정 HTTP 클라이언트를 제공하는 경우

HTTPX2 클라이언트와 HTTPX2 구성 객체를 사용하세요. SDK는 권장 타임아웃, 연결 풀, 리디렉션 기본값을 유지하는 도우미를 제공합니다.

```python
import httpx2
from openai import OpenAI, AsyncOpenAI, DefaultHttpx2Client, DefaultAsyncHttpx2Client

proxy_client = OpenAI(http_client=DefaultHttpx2Client(proxy="http://proxy.example.com:8080"))

transport_client = OpenAI(
    http_client=DefaultHttpx2Client(
        transport=httpx2.HTTPTransport(local_address="0.0.0.0"),
        timeout=httpx2.Timeout(30.0, connect=5.0),
    )
)

async_client = AsyncOpenAI(http_client=DefaultAsyncHttpx2Client(timeout=httpx2.Timeout(30.0)))
```

직접 생성한 `httpx2.Client`와 `httpx2.AsyncClient` 인스턴스도 지원됩니다. 클라이언트를 직접 생성하면 따로 구성하지 않는 한 HTTPX2 자체의 기본값이 적용됩니다.

기존 이름인 `DefaultHttpxClient`와 `DefaultAsyncHttpxClient`는 계속 동작하지만, 이제 HTTPX2 클라이언트를 생성합니다. HTTP 클라이언트 계열을 명시적으로 나타내려면 `DefaultHttpx2Client`와 `DefaultAsyncHttpx2Client`를 사용하는 것이 좋습니다.

모듈 수준 구성도 같은 규칙을 따릅니다.

```python
import openai

openai.http_client = openai.DefaultHttpx2Client()
```

## 타임아웃, URL, 전송 계층, 연결 설정

HTTPX 전용 객체를 해당하는 HTTPX2 객체로 교체하세요.

| 이전 객체 | HTTPX2 객체 |
| --- | --- |
| `httpx.Client` | `httpx2.Client` |
| `httpx.AsyncClient` | `httpx2.AsyncClient` |
| `httpx.Timeout` | `httpx2.Timeout` |
| `httpx.URL` | `httpx2.URL` |
| `httpx.Limits` | `httpx2.Limits` |
| `httpx.HTTPTransport` | `httpx2.HTTPTransport` |
| `httpx.AsyncHTTPTransport` | `httpx2.AsyncHTTPTransport` |
| `httpx.MockTransport` | `httpx2.MockTransport` |

예를 들어 세분화된 SDK 타임아웃은 다음과 같이 바뀝니다.

```python
import httpx2
from openai import OpenAI

client = OpenAI(timeout=httpx2.Timeout(60.0, connect=5.0, read=20.0))
```

코드가 SDK의 v2와 v3를 모두 지원해야 한다면 `openai.Timeout`을 사용하세요. 이는 v2에서는 `httpx.Timeout`, v3에서는 `httpx2.Timeout`의 별칭입니다. v3에서 `httpx.Timeout`을 직접 전달하면 SDK가 기본 HTTP 클라이언트를 생성할 때 `TypeError`가 발생할 수 있습니다.

```python
import openai

timeout = openai.Timeout(connect=5.0, read=60.0, write=20.0, pool=10.0)
client = openai.OpenAI(timeout=timeout)
async_client = openai.AsyncOpenAI(timeout=timeout)
```

숫자로 된 타임아웃 값은 바뀌지 않습니다. 기존 문자열 URL도 바뀌지 않습니다. 사용자 지정 전송 계층 서브클래스, 마운트된 전송 계층, 프록시 통합, 연결 풀 계측은 HTTPX2의 전송 인터페이스를 대상으로 해야 합니다.

## 인증과 이벤트 훅

인증 핸들러와 훅은 HTTPX2 요청 및 응답 객체를 받습니다. 사용자 지정 인증 클래스와 어노테이션을 이에 맞게 업데이트하세요.

```python
import httpx2
from openai import OpenAI, DefaultHttpx2Client


def log_request(request: httpx2.Request) -> None:
    print(request.method, request.url)


client = OpenAI(http_client=DefaultHttpx2Client(event_hooks={"request": [log_request]}))
```

HTTP 인증 또는 전송 인터페이스를 서브클래싱한다면 해당하는 `httpx2` 클래스를 서브클래싱하세요. 서드파티 계측, 추적 미들웨어, 인증 통합은 HTTPX2를 명시적으로 지원해야 합니다.

표준 HTTP 클라이언트에서는 버퍼링된 읽기가 실패하더라도 SDK가 재시도 헤더를 확인합니다. SDK가 응답을 받기 전에 재정의한 `send()`나 응답 훅에서 예외가 발생하면 SDK는 그 헤더를 확인할 수 없습니다. SDK 재시도를 비활성화하려면 `max_retries=0`을 설정하세요. 전송 계층이나 인증 흐름은 여전히 요청을 다시 보낼 수 있습니다.

## 원시 응답, 스트리밍, 예외

파싱된 SDK 응답 모델은 바뀌지 않습니다. 네이티브 HTTPX2 클라이언트를 사용하면 전송 계층과 맞닿은 객체는 HTTPX2에 속합니다.

```python
import httpx2
from openai import OpenAI

client = OpenAI()
response = client.models.with_raw_response.list()

assert isinstance(response.http_response, httpx2.Response)
assert isinstance(response.http_request, httpx2.Request)
```

네이티브 클라이언트에서 파싱되지 않은 HTTP 응답을 요청할 때는 `cast_to=httpx2.Response`를 사용하세요. 스트리밍 응답 래퍼도 HTTPX2 응답 객체를 제공합니다. 애플리케이션 코드는 보통 `openai.APITimeoutError`와 `openai.APIConnectionError` 같은 SDK 예외를 처리해야 합니다. 네이티브 클라이언트에서는 예외의 근본적인 전송 원인이 HTTPX2 예외입니다.

이 타입 보장은 네이티브 HTTPX2 클라이언트에만 적용됩니다. 주입한 레거시 HTTPX 클라이언트는 `cast_to=httpx2.Response`를 지정하더라도 `httpx.Request`, `httpx.Response`, HTTPX 전송 예외를 만들어 냅니다.

## aiohttp

지원되는 aiohttp extra는 HTTPX2 네이티브 전송 계층을 사용합니다. 레거시 HTTPX나 외부 `httpx-aiohttp` 어댑터를 설치하지 않습니다.

```sh
pip install 'openai[aiohttp]'
```

```python
from openai import AsyncOpenAI, DefaultAioHttpClient

client = AsyncOpenAI(http_client=DefaultAioHttpClient())
```

`DefaultAioHttpClient()`는 `httpx2.AsyncClient`입니다. 이 도우미를 사용하는 애플리케이션은 전송 계층을 직접 생성하거나 임포트할 필요가 없습니다.

## 요청 모킹과 테스트

모의 객체는 HTTPX2 요청을 가로채고 HTTPX2 응답을 반환해야 합니다. 예를 들면 다음과 같습니다.

```python
import httpx2
from openai import OpenAI


def handler(request: httpx2.Request) -> httpx2.Response:
    return httpx2.Response(
        200,
        request=request,
        json={"object": "list", "data": []},
    )


client = OpenAI(http_client=httpx2.Client(transport=httpx2.MockTransport(handler)))
assert client.models.list().data == []
```

테스트 모음에서 RESPX를 사용한다면 HTTPX2와 호환되는 RESPX 버전이나 포크로 업데이트하세요. 레거시 HTTPX만 패치하는 RESPX 버전은 SDK의 기본 HTTPX2 클라이언트를 가로챌 수 없습니다. 이 통합을 바로 옮길 수 없다면, 아래에서 설명하는 임시 레거시 클라이언트 우회 방법을 사용해 마이그레이션하는 동안 HTTPX 전용 RESPX 설정을 계속 사용할 수 있습니다.

## 임시 우회 방법: 레거시 HTTPX 클라이언트

HTTPX 전용 전송 계층, 통합, 모킹 라이브러리에 의존하는 애플리케이션은 레거시 HTTPX를 명시적으로 설치하고 레거시 클라이언트를 주입할 수 있습니다.

```sh
pip install openai httpx
```

**레거시 HTTPX 지원은 런타임에만 제공됩니다.** SDK의 공개 타입 어노테이션은 HTTPX2 클라이언트를 받으므로, 레거시 클라이언트를 직접 전달하면 mypy, Pyright 등의 도구에서 정적 타입 검사에 실패합니다. 이 호환 경로를 의도적으로 선택할 때는 `cast(Any, ...)`나 대상을 한정한 type-ignore를 사용하세요.

```python
from typing import Any, cast

import httpx
from openai import OpenAI

client = OpenAI(http_client=cast(Any, httpx.Client()))
```

비동기 형식에도 같은 우회 방법이 필요합니다.

```python
from typing import Any, cast

import httpx
from openai import AsyncOpenAI

client = AsyncOpenAI(http_client=cast(Any, httpx.AsyncClient()))
```

레거시 클라이언트는 HTTPX의 요청, 응답, 예외 계열을 유지합니다. 레거시 응답 클래스에도 같은 타입 검사 우회 방법을 사용해 원시 응답을 `httpx.Response`로 요청하세요.

```python
from typing import Any, cast

import httpx
from openai import OpenAI

client = OpenAI(http_client=cast(Any, httpx.Client()))
response = client.get("/models", cast_to=cast(Any, httpx.Response))

assert isinstance(response, httpx.Response)
```

`cast_to=httpx2.Response`를 전달해도 레거시 HTTPX 응답이 HTTPX2 응답으로 변환되지 않습니다. 레거시 의존성은 직접 설치하고 유지 관리하세요. 레거시 HTTPX 지원은 마이그레이션을 돕기 위해 제공되며 중단될 수 있습니다.

### 기존 레거시 aiohttp 어댑터

기존 `httpx-aiohttp` 통합을 유지해야 한다면 이를 명시적으로 설치하고 레거시 클라이언트를 주입하세요.

```sh
pip install openai httpx-aiohttp
```

```python
from typing import Any, cast

from httpx_aiohttp import HttpxAiohttpClient
from openai import AsyncOpenAI

client = AsyncOpenAI(http_client=cast(Any, HttpxAiohttpClient()))
```

이 경로는 aiohttp 전송 계층을 통한 실제 요청을 포함한 전용 호환성 테스트로 검증되지만, 여전히 임시 우회 방법입니다. 새 코드에서는 `openai[aiohttp]`와 `DefaultAioHttpClient()`를 사용하는 것이 좋습니다.
