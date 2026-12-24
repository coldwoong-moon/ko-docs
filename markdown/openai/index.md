<!-- 원문: https://github.com/openai/openai-python/blob/v3.76.1/README.md | OpenAI SDK 3.76.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenAI Python API 라이브러리

<!-- prettier-ignore -->
[![PyPI version](https://img.shields.io/pypi/v/openai.svg?label=pypi%20(stable))](https://pypi.org/project/openai/)

OpenAI Python 라이브러리는 Python 3.10 이상의 애플리케이션에서 OpenAI REST API를 편리하게 사용할 수 있게 해 줍니다. 이 라이브러리는 모든 요청 매개변수와 응답 필드의 타입 정의를 포함하며, [HTTPX2](https://httpx2.pydantic.dev/)로 구동되는 동기 클라이언트와 비동기 클라이언트를 모두 제공합니다.

이 라이브러리는 OpenAI의 [OpenAPI 명세](https://github.com/openai/openai-openapi)에서 생성됩니다.

## 문서

REST API 문서는 [platform.openai.com](https://platform.openai.com/docs/api-reference)에서 볼 수 있습니다. 이 라이브러리의 전체 API는 [api.md](https://github.com/openai/openai-python/blob/v3.76.1/api.md)에서 확인할 수 있습니다.

## 설치

```sh
# install from PyPI
pip install openai
```

## 사용법

이 라이브러리의 전체 API는 [api.md](https://github.com/openai/openai-python/blob/v3.76.1/api.md)에서 확인할 수 있습니다.

OpenAI 모델과 상호 작용하는 기본 API는 [Responses API](https://developers.openai.com/api/reference/resources/responses)입니다. 아래 코드로 모델에서 텍스트를 생성할 수 있습니다.

```python
import os
from openai import OpenAI

client = OpenAI(
    # This is the default and can be omitted
    api_key=os.environ.get("OPENAI_API_KEY"),
)

response = client.responses.create(
    model="gpt-6.2-sol",
    instructions="You are a coding assistant that talks like a pirate.",
    input="How do I check if a Python object is an instance of a class?",
)

print(response.output_text)
```

`api_key` 키워드 인수를 직접 전달할 수도 있지만, [python-dotenv](https://pypi.org/project/python-dotenv/)를 사용해 `.env` 파일에 `OPENAI_API_KEY="My API Key"`를 추가하는 방법을 권장합니다. 이렇게 하면 API 키가 소스 관리에 저장되지 않습니다. [여기에서 API 키를 발급받으세요](https://platform.openai.com/settings/organization/api-keys).

### 워크로드 ID 인증

클라우드 관리형 Kubernetes, Azure, Google Cloud Platform처럼 안전하고 자동화된 환경에서는 수명이 긴 API 키 대신 클라우드 ID 공급자가 발급하는 수명이 짧은 토큰으로 워크로드 ID(workload identity) 인증을 사용할 수 있습니다.

#### Kubernetes(서비스 계정 토큰)

```python
from openai import OpenAI
from openai.auth import k8s_service_account_token_provider

client = OpenAI(
    workload_identity={
        "identity_provider_id": "idp-123",
        "service_account_id": "sa-456",
        "provider": k8s_service_account_token_provider("/var/run/secrets/kubernetes.io/serviceaccount/token"),
    },
)

response = client.responses.create(
    model="gpt-6.2-sol",
    input="Hello!",
)
```

#### Azure(관리 ID)

```python
from openai import OpenAI
from openai.auth import azure_managed_identity_token_provider

client = OpenAI(
    workload_identity={
        "identity_provider_id": "idp-123",
        "service_account_id": "sa-456",
        "provider": azure_managed_identity_token_provider(
            resource="https://management.azure.com/",
        ),
    },
)
```

#### Google Cloud Platform(Compute Engine 메타데이터)

```python
from openai import OpenAI
from openai.auth import gcp_id_token_provider

client = OpenAI(
    workload_identity={
        "identity_provider_id": "idp-123",
        "service_account_id": "sa-456",
        "provider": gcp_id_token_provider(audience="https://api.openai.com/v1"),
    },
)
```

#### 사용자 지정 주체 토큰 공급자

```python
from openai import OpenAI


def get_custom_token() -> str:
    return "your-jwt-token"


client = OpenAI(
    workload_identity={
        "identity_provider_id": "idp-123",
        "service_account_id": "sa-456",
        "provider": {
            "token_type": "jwt",
            "get_token": get_custom_token,
        },
    }
)
```

토큰 갱신 여유 시간도 조정할 수 있습니다(기본값은 만료 전 1200초(20분)입니다).

```python
from openai import OpenAI
from openai.auth import k8s_service_account_token_provider

client = OpenAI(
    workload_identity={
        "identity_provider_id": "idp-123",
        "service_account_id": "sa-456",
        "provider": k8s_service_account_token_provider("/var/token"),
        "refresh_buffer_seconds": 120.0,
    }
)
```

#### X.509 워크로드 ID(상호 TLS)

X.509 워크로드 ID 페더레이션을 사용하려면 HTTPX2 클라이언트에 클라이언트 인증서와 서버 신뢰를 구성한 다음, SDK에는 ID 공급자 ID와 서비스 계정 ID만 전달합니다.

```python
import os
import ssl

from openai import OpenAI, DefaultHttpx2Client
from openai.auth import x509_workload_identity

tls_context = ssl.create_default_context(
    cafile=os.getenv("OPENAI_MTLS_CA_BUNDLE"),
)
tls_context.load_cert_chain(
    certfile=os.environ["OPENAI_MTLS_CERTIFICATE_CHAIN"],
    keyfile=os.environ["OPENAI_MTLS_PRIVATE_KEY"],
    password=os.getenv("OPENAI_MTLS_PRIVATE_KEY_PASSWORD"),
)

client = OpenAI(
    workload_identity=x509_workload_identity(
        identity_provider_id=os.environ["OPENAI_IDENTITY_PROVIDER_ID"],
        service_account_id=os.environ["OPENAI_SERVICE_ACCOUNT_ID"],
        # refresh_buffer_seconds=120.0,
    ),
    http_client=DefaultHttpx2Client(
        verify=tls_context,
        follow_redirects=False,
    ),
)
```

X.509 모드에서는 `base_url`과 `OPENAI_BASE_URL`이 모두 설정되지 않으면 기본값으로 `https://mtls.api.openai.com/v1`을 사용합니다. 구성된 동일한 HTTP 클라이언트가 고정된 mTLS 토큰 교환 엔드포인트와 API 양쪽에 인증서를 제시합니다. 토큰은 필요할 때 교환되고, 캐시되며, 자동으로 갱신됩니다. 인증서 파일, 개인 키, 비밀번호, 서버 신뢰, 프록시, 교체는 여전히 애플리케이션과 전송 계층이 맡아야 할 일입니다.

X.509 API 요청에는 HTTPS가 필요하며, 요청은 구성된 API 오리진을 벗어나면 안 됩니다. 실제 HTTP Host authority도 그 오리진과 일치해야 합니다. 공급자 API 키 헤더와 프록시 전용 헤더는 X.509 인증과 함께 API로 보낼 수 없습니다. 토큰 교환은 API 요청 훅, 인증, 쿠키를 상속하지 않습니다. ID 설정은 클라이언트를 생성할 때 고정되므로 ID를 바꾸려면 새 클라이언트를 만드세요. Azure 클라이언트는 X.509 워크로드 ID를 지원하지 않습니다.

비동기 요청에는 `AsyncOpenAI`를 `DefaultAsyncHttpx2Client`와 함께 사용하세요. 전체 코드는 [동기 롤아웃 전환 예제](https://github.com/openai/openai-python/blob/v3.76.1/examples/x509_workload_identity.py)와 [비동기 롤아웃 전환 예제](https://github.com/openai/openai-python/blob/v3.76.1/examples/x509_workload_identity_async.py)를 참고하세요. 이 예제들은 애플리케이션이 소유하는 `OPENAI_AUTH_MODE` 환경 변수로 API 키 인증과 X.509 인증 중 하나를 선택합니다. X.509 워크로드 ID는 현재 HTTP API를 지원하며, Realtime과 웹소켓은 포함되지 않습니다.

### 비전

이미지 URL을 사용하는 경우:

```python
prompt = "What is in this image?"
img_url = "https://api.nga.gov/iiif/a2e6da57-3cd1-4235-b20e-95dcaefed6c8/full/!800,800/0/default.jpg"

response = client.responses.create(
    model="gpt-6.2-sol",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": prompt},
                {"type": "input_image", "image_url": f"{img_url}"},
            ],
        }
    ],
)
```

이미지를 base64로 인코딩한 문자열로 사용하는 경우:

```python
import base64
from openai import OpenAI

client = OpenAI()

prompt = "What is in this image?"
with open("path/to/image.png", "rb") as image_file:
    b64_image = base64.b64encode(image_file.read()).decode("utf-8")

response = client.responses.create(
    model="gpt-6.2-sol",
    input=[
        {
            "role": "user",
            "content": [
                {"type": "input_text", "text": prompt},
                {"type": "input_image", "image_url": f"data:image/png;base64,{b64_image}"},
            ],
        }
    ],
)
```

신뢰할 수 있는 로컬 영상 클립에 대해 질문하려면 [클라이언트 측 동영상 이해](https://github.com/openai/openai-python/blob/v3.76.1/examples/responses/client_side_video_understanding/README.md)를 참고하세요. Responses API가 프레임과 오디오를 요청할 때 이를 반환하는 방법을 보여 줍니다.

## 비동기 사용법

`OpenAI` 대신 `AsyncOpenAI`를 임포트하고 각 API 호출에 `await`를 사용하면 됩니다.

```python
import os
import asyncio
from openai import AsyncOpenAI

client = AsyncOpenAI(
    # This is the default and can be omitted
    api_key=os.environ.get("OPENAI_API_KEY"),
)


async def main() -> None:
    response = await client.responses.create(
        model="gpt-6.2-sol", input="Explain disestablishmentarianism to a smart five year old."
    )
    print(response.output_text)


asyncio.run(main())
```

그 밖의 기능은 동기 클라이언트와 비동기 클라이언트가 동일합니다.

### aiohttp와 함께 사용하기

기본적으로 비동기 클라이언트는 HTTPX2를 사용합니다. 동시성 성능을 높이려면 `aiohttp`를 HTTPX2 전송 계층으로 사용할 수도 있습니다.

`aiohttp`를 설치하면 이 기능을 사용할 수 있습니다.

```sh
# install from PyPI
pip install openai[aiohttp]
```

그런 다음 `http_client=DefaultAioHttpClient()`로 클라이언트를 인스턴스화하면 활성화됩니다.

```python
import os
import asyncio
from openai import DefaultAioHttpClient
from openai import AsyncOpenAI


async def main() -> None:
    async with AsyncOpenAI(
        api_key=os.environ.get("OPENAI_API_KEY"),  # This is the default and can be omitted
        http_client=DefaultAioHttpClient(),
    ) as client:
        response = await client.responses.create(
            model="gpt-6.2-sol",
            input="Say this is a test",
        )
        print(response.output_text)


asyncio.run(main())
```

### HTTPX2 마이그레이션

HTTPX2가 기본 HTTP 클라이언트입니다. 사용자 지정 HTTP 클라이언트, 전송 계층, 타임아웃, 인증 핸들러, 이벤트 훅, 요청 모의 객체를 구성한다면 [HTTPX2 마이그레이션 안내](httpx2.md)를 참고하세요.

## 스트리밍 응답

서버 전송 이벤트(Server-Sent Events, SSE)를 사용한 스트리밍 응답을 지원합니다.

```python
from openai import OpenAI

client = OpenAI()

stream = client.responses.create(
    model="gpt-6.2-sol",
    input="Write a one-sentence bedtime story about a unicorn.",
    stream=True,
)

for event in stream:
    print(event)
```

비동기 클라이언트도 완전히 같은 인터페이스를 사용합니다.

```python
import asyncio
from openai import AsyncOpenAI

client = AsyncOpenAI()


async def main():
    stream = await client.responses.create(
        model="gpt-6.2-sol",
        input="Write a one-sentence bedtime story about a unicorn.",
        stream=True,
    )

    async for event in stream:
        print(event)


asyncio.run(main())
```

## Realtime API

Realtime API를 사용하면 지연 시간이 짧은 멀티모달 대화 경험을 만들 수 있습니다. 현재 텍스트와 오디오를 입력과 출력 모두로 지원하며, 웹소켓 연결을 통한 [함수 호출](https://platform.openai.com/docs/guides/function-calling)도 지원합니다.

SDK는 내부적으로 [`websockets`](https://websockets.readthedocs.io/en/stable/) 라이브러리를 사용해 연결을 관리합니다.

계속 유지되는 `client.beta.realtime` 인터페이스는 워크로드 ID 토큰을 교환하거나 Bedrock 요청에 서명하지 않습니다. 두 방식 중 하나를 사용하는 클라이언트는 `default_headers`나 `connect(extra_headers=...)`로 `Authorization` 설정을 직접 제공해야 합니다. 그러지 않으면 SDK가 웹소켓 연결을 로컬에서 거부합니다.

연결 헤더는 대소문자를 구분하지 않고 기본 헤더를 재정의하며, `omit`은 헤더를 제거합니다. 이 설정들은 공급자 인증을 활성화하지 않으면서 호출자가 선택한 헤더를 유지합니다. X.509 워크로드 ID는 HTTP만 지원합니다. 베타 웹소켓은 헤더를 명시하더라도 X.509 클라이언트를 항상 거부합니다.

Realtime API는 클라이언트가 보내는 이벤트와 서버가 보내는 이벤트의 조합으로 동작합니다. 클라이언트는 이벤트를 보내 세션 구성을 갱신하거나 텍스트와 오디오 입력을 보내는 등의 작업을 할 수 있습니다. 서버 이벤트는 오디오 응답이 완료되었거나 모델의 텍스트 응답이 수신되었음을 확인해 줍니다. 전체 이벤트 레퍼런스는 [여기](https://platform.openai.com/docs/api-reference/realtime-client-events)에서, 안내서는 [여기](https://platform.openai.com/docs/guides/realtime)에서 볼 수 있습니다.

기본적인 텍스트 기반 예제:

```py
import asyncio
from openai import AsyncOpenAI, OpenAIError


async def main():
    client = AsyncOpenAI()

    async with client.realtime.connect(model="gpt-realtime-2.1") as connection:
        await connection.session.update(session={"type": "realtime", "output_modalities": ["text"]})

        await connection.conversation.item.create(
            item={
                "type": "message",
                "role": "user",
                "content": [{"type": "input_text", "text": "Say hello!"}],
            }
        )
        await connection.response.create()

        async for event in connection:
            if event.type == "response.output_text.delta":
                print(event.delta, flush=True, end="")

            elif event.type == "response.output_text.done":
                print()

            elif event.type == "response.done":
                if event.response.status != "completed":
                    raise OpenAIError("The Realtime response did not complete")
                break
            elif event.type == "error":
                raise OpenAIError("Realtime returned an error; inspect the event in your application")
        else:
            raise OpenAIError("Realtime disconnected before response.done")


asyncio.run(main())
```

하지만 Realtime API의 진정한 매력은 오디오 입출력을 처리하는 데 있습니다. 완전한 예제는 이 [TUI 스크립트](https://github.com/openai/openai-python/blob/v3.76.1/examples/realtime/push_to_talk_app.py)를 참고하세요.

### Realtime 오류 처리

연결 시 발생하는 실패는 [웹소켓 연결 오류](#websocket-connection-errors)를 참고하세요. 연결된 뒤에는 SDK가 예외를 발생시키지 않고 [`error` 이벤트](https://platform.openai.com/docs/guides/realtime-model-capabilities#error-handling)를 이벤트 루프로 전달합니다.

```py
client = AsyncOpenAI()

async with client.realtime.connect(model="gpt-realtime-2.1") as connection:
    ...
    async for event in connection:
        if event.type == "error":
            print(event.error.type)
            print(event.error.code)
            print(event.error.event_id)
            print(event.error.message)
```

[번역 세션 도우미](realtime-translation.md)를 사용하면 오디오를 보내고, 입력을 끝내고, 최종 이벤트를 받을 수 있습니다.

## 타입 사용하기

중첩된 요청 매개변수는 [TypedDict](https://docs.python.org/3/library/typing.html#typing.TypedDict)입니다. 응답은 [Pydantic 모델](https://docs.pydantic.dev)이며, 다음과 같은 작업을 위한 도우미 메서드도 제공합니다.

- JSON으로 다시 직렬화하기, `model.to_json()`
- 딕셔너리로 변환하기, `model.to_dict()`

타입이 지정된 요청과 응답은 편집기에서 자동 완성과 문서를 제공합니다. 버그를 더 일찍 잡을 수 있도록 VS Code에서 타입 오류를 보고 싶다면 `python.analysis.typeCheckingMode`를 `basic`으로 설정하세요.

### 압축된 기록 재생하기

압축된 출력 전체를 순서대로 입력 딕셔너리로 변환합니다. `to_dict()`는 도구 정의 안의 것을 포함해 API 필드 이름, 생략된 필드, 명시적 null을 유지합니다. cast는 이 기록이 `compact()`에서 나왔다는 것을 타입 검사기에 알려 줍니다. 임의의 입력을 검증하지는 않습니다.

```python
from typing import cast
from openai.types.responses import ResponseInputParam

compacted = client.responses.compact(model="gpt-6.2-sol", previous_response_id=response.id)
history = cast(ResponseInputParam, [item.to_dict() for item in compacted.output])
history.append({"role": "user", "content": "Continue."})
client.responses.create(model="gpt-6.2-sol", input=history)
```

`client.beta.responses`의 경우 같은 변환에서 `openai.types.beta`의 `BetaResponseInputParam`을 사용하세요.

## 페이지네이션

목록 메서드는 한 번에 한 페이지를 반환합니다. 프로젝트의 모든 파일을 순회하려면 `client.files.list()`가 반환하는 이터레이터를 사용하세요. SDK가 필요에 따라 페이지를 더 가져옵니다. `limit` 매개변수는 페이지 크기를 설정합니다.

```python
from openai import OpenAI

client = OpenAI()

for file in client.files.list(limit=20):
    print(file.id)
```

비동기 클라이언트에서는 `async for`를 사용합니다.

```python
import asyncio
from openai import AsyncOpenAI


async def main() -> None:
    async with AsyncOpenAI() as client:
        async for file in client.files.list(limit=20):
            print(file.id)


asyncio.run(main())
```

페이지를 직접 가져오려면 `page.data`를 순회하고, `get_next_page()`를 호출하기 전에 `has_next_page()`를 확인하세요.

```python
from openai import OpenAI

client = OpenAI()
page = client.files.list(limit=20)
while True:
    for file in page.data:
        print(file.id)
    if not page.has_next_page():
        break
    page = page.get_next_page()
```

`AsyncOpenAI`에서는 `page = await client.files.list(limit=20)`과 `page = await page.get_next_page()`를 사용합니다. 다음 요청을 가져오기 전에 `page.next_page_info()`로 내용을 살펴볼 수도 있습니다.

## 중첩된 매개변수

중첩된 매개변수는 `TypedDict`로 타입이 지정된 딕셔너리입니다. 예를 들면 다음과 같습니다.

```python
from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    input=[
        {
            "role": "user",
            "content": "Return the price of a $12 item after a 25% discount as a JSON object.",
        }
    ],
    model="gpt-6.2-sol",
    text={"format": {"type": "json_object"}},
)
```

## 파일 업로드

파일 업로드에 해당하는 요청 매개변수는 `bytes`, 파일류 객체, [`PathLike`](https://docs.python.org/3/library/os.html#os.PathLike) 인스턴스, 또는 `(filename, contents, media type)` 튜플로 전달할 수 있습니다.

```python
from pathlib import Path
from openai import OpenAI

client = OpenAI()

client.files.create(
    file=Path("input.jsonl"),
    purpose="fine-tune",
)
```

`io.BytesIO` 같은 메모리 내 파일류 객체를 업로드할 때, API가 형식을 판단하기 위해 파일 확장자를 필요로 한다면 파일 이름을 포함하세요. 튜플로 전달하는 것이 가장 명시적인 방법입니다.

```python
import io

audio = io.BytesIO(audio_bytes)
transcription = client.audio.transcriptions.create(
    model="gpt-transcribe",
    file=("audio.wav", audio, "audio/wav"),
)
```

변경 가능한 파일류 객체를 직접 전달하기 전에 `audio.name = "audio.wav"`처럼 `.name` 어트리뷰트를 설정할 수도 있습니다. 파일 이름이 없으면 멀티파트 전송 계층이 `upload` 같은 일반적인 이름을 사용할 수 있는데, 이런 이름에는 형식 감지에 필요한 오디오 확장자가 없습니다.

비동기 클라이언트도 완전히 같은 인터페이스를 사용합니다. [`PathLike`](https://docs.python.org/3/library/os.html#os.PathLike) 인스턴스를 전달하면 파일 내용이 자동으로 비동기로 읽힙니다.

## 웹훅 검증

웹훅 서명 검증은 _선택 사항이지만 권장됩니다_.

서명을 검증한 뒤에는 `webhook-id` 헤더를 멱등성 키로 사용해 같은 이벤트를 두 번 처리하지 않도록 하세요.

웹훅에 대한 자세한 내용은 [API 문서](https://platform.openai.com/docs/guides/webhooks)를 참고하세요.

### 웹훅 페이로드 파싱하기

대부분의 경우 웹훅 검증과 페이로드 파싱을 동시에 하고 싶을 것입니다. 이를 위해 `client.webhooks.unwrap()` 메서드를 제공합니다. 이 메서드는 웹훅 요청을 파싱하고 OpenAI가 보낸 것인지 검증합니다. 서명이 유효하지 않으면 예외가 발생합니다.

`body` 매개변수는 서버가 보낸 원시 JSON 문자열이어야 합니다(먼저 파싱하지 마세요). `.unwrap()` 메서드는 웹훅이 OpenAI에서 보낸 것인지 검증한 뒤 이 JSON을 이벤트 객체로 파싱해 줍니다.

```python
from openai import OpenAI
from flask import Flask, request

app = Flask(__name__)
client = OpenAI()  # OPENAI_WEBHOOK_SECRET environment variable is used by default


@app.route("/webhook", methods=["POST"])
def webhook():
    request_body = request.get_data(as_text=True)

    try:
        event = client.webhooks.unwrap(request_body, request.headers)

        if event.type == "response.completed":
            print("Response completed:", event.data)
        elif event.type == "response.failed":
            print("Response failed:", event.data)
        else:
            print("Unhandled event type:", event.type)

        return "ok"
    except Exception as e:
        print("Invalid signature:", e)
        return "Invalid signature", 400


if __name__ == "__main__":
    app.run(port=8000)
```

### 웹훅 페이로드 직접 검증하기

경우에 따라 페이로드 파싱과 별도로 웹훅을 검증하고 싶을 수 있습니다. 이 단계들을 따로 처리하고 싶다면 웹훅 요청의 서명을 *검증하기만 하는* `client.webhooks.verify_signature()` 메서드를 사용할 수 있습니다. `.unwrap()`과 마찬가지로 서명이 유효하지 않으면 예외가 발생합니다.

`body` 매개변수는 서버가 보낸 원시 JSON 문자열이어야 합니다(먼저 파싱하지 마세요). 서명을 검증한 뒤 본문을 직접 파싱해야 합니다.

```python
import json
from openai import OpenAI
from flask import Flask, request

app = Flask(__name__)
client = OpenAI()  # OPENAI_WEBHOOK_SECRET environment variable is used by default


@app.route("/webhook", methods=["POST"])
def webhook():
    request_body = request.get_data(as_text=True)

    try:
        client.webhooks.verify_signature(request_body, request.headers)

        # Parse the body after verification
        event = json.loads(request_body)
        print("Verified event:", event)

        return "ok"
    except Exception as e:
        print("Invalid signature:", e)
        return "Invalid signature", 400


if __name__ == "__main__":
    app.run(port=8000)
```

## 오류 처리

HTTP 연결 실패와 타임아웃이 생기면 `openai.APIConnectionError` 또는 그 서브클래스의 예외가 발생합니다.

API가 성공이 아닌 상태 코드(즉 4xx 또는 5xx 응답)를 반환하면 `status_code`와 `response` 프로퍼티를 담은 `openai.APIStatusError`의 서브클래스 예외가 발생합니다.

이 예외들은 `openai.APIError`를 상속합니다.

`Stream`이나 `AsyncStream`을 소비할 때 읽기 타임아웃이 생기면 `APITimeoutError`가, 그 밖의 HTTPX 요청 실패가 생기면 `APIConnectionError`가 발생합니다. 원시 HTTPX 예외 대신 이 SDK 예외들을 처리하세요. 원래 예외는 `__cause__`로 확인할 수 있습니다. 스트림 소비는 자동으로 재시도되지 않습니다. 요청을 다시 실행하면 이미 애플리케이션에 전달된 출력이 중복될 수 있기 때문입니다. Assistants 이벤트 핸들러 도우미와 원시 `with_streaming_response` 이터레이터는 기존 예외 동작을 유지합니다.

```python
import openai
from openai import OpenAI

client = OpenAI()

try:
    # A negative token limit triggers an HTTP 400 BadRequestError.
    client.responses.create(
        model="gpt-6.2-sol",
        input="Hello!",
        max_output_tokens=-1,
    )
except openai.APIConnectionError as e:
    print("The server could not be reached")
    print(e.__cause__)  # an underlying Exception, likely raised within HTTPX2.
except openai.RateLimitError as e:
    print("A 429 status code was received; we should back off a bit.")
except openai.APIStatusError as e:
    print("Another non-200-range status code was received")
    print(e.status_code)
    print(e.response)
```

오류 코드는 다음과 같습니다.

| 상태 코드 | 오류 타입                 |
| ----------- | -------------------------- |
| 400         | `BadRequestError`          |
| 401         | `AuthenticationError`      |
| 403         | `PermissionDeniedError`    |
| 404         | `NotFoundError`            |
| 409         | `ConflictError`            |
| 422         | `UnprocessableEntityError` |
| 429         | `RateLimitError`           |
| >=500       | `InternalServerError`      |
| N/A         | `APIConnectionError`       |

### 웹소켓 연결 오류

웹소켓을 여는 데 실패하면 v3에서는 기본적으로 네이티브 예외가 발생합니다. HTTP와 같은 `openai.APIError` 서브클래스를 사용하려면(v4의 기본값) `.connect()`에 `websocket_connection_options={"use_sdk_errors": True}`를 전달하세요.

## 요청 ID

> 요청 디버깅에 대한 자세한 내용은 [이 문서](https://platform.openai.com/docs/api-reference/debugging-requests)를 참고하세요.

SDK의 모든 객체 응답은 `x-request-id` 응답 헤더에서 가져온 `_request_id` 프로퍼티를 제공합니다. 이를 통해 실패한 요청을 빠르게 로그로 남기고 OpenAI에 보고할 수 있습니다.

```python
response = await client.responses.create(
    model="gpt-6.2-sol",
    input="Say 'this is a test'.",
)
print(response._request_id)  # req_123
```

`_` 접두사를 사용하는 다른 프로퍼티와 달리 `_request_id` 프로퍼티는 _공개되어 있습니다_. 달리 문서화되어 있지 않은 한 `_` 접두사가 붙은 _다른 모든_ 프로퍼티, 메서드, 모듈은 *비공개*입니다.

!!! important "Important"
    실패한 요청의 요청 ID에 접근해야 한다면 `APIStatusError` 예외를 처리해야 합니다.

```python
import openai

try:
    response = await client.responses.create(
        model="gpt-6.2-sol",
        input="Say this is a test",
    )
except openai.APIStatusError as exc:
    print(exc.request_id)  # req_123
    raise exc
```

## 재시도

기본적으로 SDK는 연결 오류와 HTTP 408, 409, 429, 5xx 응답에 대해 HTTP 요청을 최대 두 번 재시도합니다. 요청 본문을 안전하게 다시 보낼 수 있을 때만 재시도합니다.

429 응답에서 `x-should-retry: false`는 서버가 지연 시간을 함께 지정하더라도 재시도를 중단합니다. SDK는 `retry-after-ms`를 먼저 확인하고, 그다음 초 단위 또는 HTTP 날짜로 된 `Retry-After`를 확인합니다. 양수인 지연 시간이 없으면 지터를 더한 지수 백오프를 사용합니다. 버전 2.52.0부터는 기본적으로 최대 120초의 지연까지 따르고, 더 긴 대기에는 원래 오류를 발생시킵니다. [재시도를 직접 관리한다면](https://developers.openai.com/api/docs/guides/rate-limits#when-to-manage-retries-yourself) 일시적 실패를 재시도하기 전에 전체 지연 시간만큼 기다리세요.

비동기 임베딩 큐가 **이미 재시도를 관리하고 있다면**, 큐의 작업자들은 하나의 이벤트 루프에서 [결제 관련 일시 중지를 공유](https://github.com/openai/openai-python/blob/v3.76.1/src/openai/lib/embedding_billing.py)할 수 있습니다. `openai.lib.embedding_billing`에서 `AsyncEmbeddingBilling`과 `BillingIssue`를 임포트하세요. 작업자들은 검증된 자금원이나 지출 한도를 공유하는 아직 보내지 않은 작업을 보류합니다. 이 도우미는 일시적 실패에 대해서도 한 번만 시도합니다. 큐는 재시도 지연을 따라야 하며, 작업을 다시 보내기 전에 결과가 불확실한 작업을 확인해야 합니다. 다른 SDK 호출은 평소의 재시도 설정을 유지합니다.

`max_retries` 옵션을 사용해 재시도 설정을 구성하거나 비활성화할 수 있습니다.

```python
from openai import OpenAI

# Configure the default for all requests:
client = OpenAI(
    # default is 2
    max_retries=0,
)

# Or, configure per-request:
client.with_options(max_retries=5).responses.create(
    model="gpt-6.2-sol",
    input="How can I get the name of the current day in JavaScript?",
)
```

`max_retries`는 음이 아닌 정수여야 합니다. `0`은 재시도를 비활성화합니다. 재시도 예산을 늘리려면 `1000` 같은 큰 정수를 사용하세요. 다른 값을 사용하면 요청을 보내기 전에 오류가 발생합니다.

사용자 지정 전송 계층이나 훅에서 발생한 애플리케이션 예외는 태스크 실행기의 취소 신호를 포함해 변경 없이 그대로 전파됩니다.

### 요청 한도 재시도의 마감 시간 설정하기

`rate_limit_retry_budget`을 사용하면 SDK가 429를 재시도하기 위해 기다릴 수 있는 시간을 제한할 수 있습니다. 서버가 사용할 수 있는 지연 시간을 보내지 않으면 SDK는 평소의 백오프를 같은 마감 시간과 비교합니다. 대기 시간이 마감 시간에 도달하거나 이를 넘기게 되면 SDK는 기다리지 않고 원래의 `RateLimitError`를 발생시킵니다. 이때 `on_call_finished`에 `retry_delay_exceeded`를 보고하고 `on_retry`는 건너뜁니다. `on_retry` 이후에 시간이 다 되면 SDK는 다음 전송을 건너뛰고 기다린 시간만 보고합니다.

```python
from openai import OpenAI
from openai.lib import rate_limit_retry_budget

with OpenAI() as client, rate_limit_retry_budget(10):
    client.models.list()
```

예산은 초 단위이며 블록에 들어갈 때 시작됩니다. 해당 컨텍스트 안의 모든 SDK 호출은 자식 태스크의 호출까지 포함해 마감 시간을 공유합니다. 중첩된 예산은 마감 시간을 줄이기만 할 수 있습니다. 명시적 예산은 120초보다 긴 대기를 허용할 수 있습니다. 예를 들어 300초를 기다리려면 300초보다 많은 시간이 남아 있어야 합니다.

`AsyncOpenAI`는 `anyio.fail_after`로 설정한 것처럼 더 이른 AnyIO 마감 시간도 따릅니다. SDK는 `asyncio.timeout` 마감 시간을 볼 수 없으므로, 그 타임아웃을 사용한다면 명시적 예산을 포함하세요.

이 예산은 429 이후의 재시도에만 적용됩니다. 각 시도에는 여전히 자체 HTTP `timeout`이 있으며, 재시도 마감 시간 이후에 끝날 수도 있습니다.

X.509 인증을 사용할 때 첫 번째 API 전송 전에 토큰 발급자가 429를 반환하면 명시적 예산이 여기에도 적용됩니다. 발급자 재시도가 예산에 맞지 않고 사용할 수 있는 캐시된 토큰도 없으면 SDK는 API 요청 ID가 없는 토큰 교환 오류를 발생시킵니다. 발급자의 120초 대기 한도는 여전히 적용됩니다.

스트리밍 요청을 재시도하기 전에 SDK는 잠시 429를 저장하려고 시도하고, 연결을 해제하기 위해 응답을 닫습니다. 그 뒤 재시도가 마감 시간을 넘기더라도 `RateLimitError`에는 여전히 상태와 요청 ID가 있습니다. SDK가 전체 오류를 저장했다면 본문과 코드도 사용할 수 있습니다.

이 선택적 사본의 기본 허용량은 디코딩된 데이터 4 MiB입니다. 16 MiB를 허용하려면 `rate_limit_retry_budget(10, max_saved_error_bytes=16 * 1024 * 1024)`를 사용하고, 읽기를 건너뛰려면 `max_saved_error_bytes=0`을 설정하세요. 중첩된 범위는 명시적 허용량을 낮추기만 할 수 있습니다. 허용량을 늘려도 읽기에 주어진 시간은 늘어나지 않습니다. 레거시 HTTPX 스트림은 디코더가 청크 전체를 한 번에 확장할 수 있으므로 SDK가 선택적 사본을 건너뜁니다. 버퍼링된 응답과 일반적인 최종 오류는 이 설정과 관계없이 전체 본문을 유지합니다. 사용자 지정 전송 계층은 읽기 타임아웃이나 비동기 취소를 따라야 합니다.

### 재시도 관찰하기

한 요청이 재시도를 기다리는 데 쓴 시간을 보려면 원시 응답의 `call_summary`를 읽으세요. 콜백을 등록할 필요가 없습니다.

```python
from openai import OpenAI

client = OpenAI()
response = client.models.with_raw_response.list()
if summary := response.call_summary:
    print(f"{summary.attempts_sent} attempts, {summary.total_wait:.2f}s waiting for retries")
models = response.parse()
```

모든 요청을 모니터링하려면 `on_retry`와 `on_call_finished`를 사용하세요. API 재시도 루프는 매번 대기하기 직전에 `on_retry`를 호출합니다. `on_call_finished`는 살펴볼 응답이 없는 실패와 취소도 다룹니다.

```python
from openai import OpenAI, RetryEvent, CallFinishedEvent


def show_wait(event: RetryEvent) -> None:
    print(f"{event.reason} on attempt {event.attempt}, retrying in {event.planned_delay:.2f}s")


def record_call(event: CallFinishedEvent) -> None:
    print(f"{event.outcome} after {event.attempts_sent} attempts, waited {event.total_wait:.2f}s")


client = OpenAI(on_retry=show_wait, on_call_finished=record_call)
client.models.list()
```

시간은 초 단위입니다. `server_delay`를 `planned_delay` 및 `delay_source`와 비교하면 SDK가 서버의 힌트를 따랐는지 백오프를 사용했는지 알 수 있습니다. 취소는 대기를 중단할 수 있습니다. `total_wait`는 API 재시도 루프가 실제로 기다린 시간을 측정합니다. 각 페이지에는 고유한 로컬 `call_id`가 있습니다.

`with_raw_response`와 `with_streaming_response`에서 `call_summary`는 `on_call_finished`에 전달되는 것과 같은 불변 이벤트입니다. 시간 측정은 SDK가 래퍼를 반환할 때 끝납니다. 나중에 본문을 읽거나 파싱해도 요약은 바뀌지 않습니다.

`RetryEvent.attempt`는 1에서 시작해 재시도 예산의 진행 상황을 추적합니다. `response.retries_taken`은 그 예산에 대한 재시도 횟수를 셉니다. 요약은 API로 실제 전송한 횟수를 셉니다. 예를 들어 첫 전송 전에 토큰 타임아웃이 API 재시도 루프에 도달하고 다음 시도가 성공하면 `retries_taken`은 1, `attempts_sent`는 1, `retries_sent`는 0입니다.

X.509 워크로드 ID는 내부적으로 토큰 교환을 재시도할 수 있습니다. `elapsed`에는 이 대기 시간이 포함됩니다. 이 대기는 `on_retry`를 호출하지 않고, `total_wait`에 더해지지 않으며, `response.retries_taken`에도 포함되지 않습니다.

SDK가 401 이후 토큰을 갱신하고 요청을 다시 보내면 요약은 두 전송을 모두 셉니다. 이 재전송은 재시도 예산을 사용하지 않고 `on_retry` 콜백도 호출하지 않습니다. 전송 횟수에는 토큰 교환, 리디렉션, 전송 계층 내부의 재시도가 포함되지 않습니다.

콜백은 인라인으로 실행되므로 빠르게 끝나도록 하세요. `OpenAI`에서는 일반 함수를 사용하세요. `AsyncOpenAI`는 일반 함수와 `async def` 콜백을 모두 받으며, 콜백이 반환하는 어웨이터블을 기다립니다. SDK는 일반적인 콜백 예외를 무시하고 취소는 전파합니다. 여기에는 future를 기다리는 콜백에서 발생한 `concurrent.futures.CancelledError`도 포함됩니다. AnyIO 범위가 요청을 취소하면 SDK는 완료 콜백이 이벤트를 기록할 수 있도록 보호합니다. 콜백 안의 모든 I/O에는 타임아웃을 설정하세요. 취소가 성공한 응답의 완료 콜백을 중단하면 SDK는 아직 넘겨주지 않은 스트림을 모두 닫습니다.

사본은 두 콜백을 모두 상속합니다. 예를 들어 `client.with_options(on_retry=None)`은 호출 요약을 유지하면서 해당 사본의 재시도 알림을 비활성화합니다.

[오프라인 예제](https://github.com/openai/openai-python/blob/v3.76.1/examples/retries.py)를 실행하면 429와 503이 발생한 뒤 성공하는 상황을 시뮬레이션할 수 있습니다.

## 타임아웃

기본적으로 요청은 10분 뒤에 타임아웃됩니다. float 또는 [`httpx2.Timeout`](https://httpx2.pydantic.dev/) 객체를 받는 `timeout` 옵션으로 이를 구성할 수 있습니다.

```python
import httpx2
from openai import OpenAI

# Configure the default for all requests:
client = OpenAI(
    # 20 seconds (default is 10 minutes)
    timeout=20.0,
)

# More granular control:
client = OpenAI(
    timeout=httpx2.Timeout(60.0, read=5.0, write=10.0, connect=2.0),
)

# Override per-request:
client.with_options(timeout=5.0).responses.create(
    model="gpt-6.2-sol",
    input="How can I list all files in a directory using Python?",
)
```

타임아웃이 되면 `APITimeoutError`가 발생합니다.

타임아웃된 요청은 [기본적으로 두 번 재시도됩니다](#retries).

## 고급

### 로깅

표준 라이브러리의 [`logging`](https://docs.python.org/3/library/logging.html) 모듈을 사용합니다.

환경 변수 `OPENAI_LOG`를 `info`로 설정하면 로깅을 활성화할 수 있습니다.

```shell
$ export OPENAI_LOG=info
```

더 자세한 로깅을 원하면 `debug`로 설정합니다. `warning`, `error`, `critical`로 설정하면 해당 수준 이상의 메시지만 표시됩니다. `OPENAI_LOG`는 `openai` 로거를 구성합니다. HTTP 전송 계층의 로거는 Python logging으로 따로 구성하세요.

### `None`이 `null`을 뜻하는지 누락을 뜻하는지 구분하는 방법

API 응답에서 필드는 명시적으로 `null`이거나 아예 누락될 수 있습니다. 두 경우 모두 이 라이브러리에서 값은 `None`입니다. `.model_fields_set`으로 두 경우를 구분할 수 있습니다.

```py
if response.my_field is None:
    if "my_field" not in response.model_fields_set:
        print('Got json like {}, without a "my_field" key present at all.')
    else:
        print('Got json like {"my_field": null}.')
```

### 원시 응답 데이터에 접근하기(예: 헤더)

"원시" Response 객체는 모든 HTTP 메서드 호출 앞에 `.with_raw_response.`를 붙여 접근할 수 있습니다. 예를 들면 다음과 같습니다.

```py
from openai import OpenAI

client = OpenAI()
raw_response = client.responses.with_raw_response.create(
    model="gpt-6.2-sol",
    input="Say this is a test",
)
print(raw_response.headers.get("X-My-Header"))

response = raw_response.parse()  # get the object that `responses.create()` would have returned
print(response.output_text)
```

이 메서드들은 [`LegacyAPIResponse`](https://github.com/openai/openai-python/blob/v3.76.1/src/openai/_legacy_response.py) 객체를 반환합니다. 다음 메이저 버전에서 조금 변경할 예정이므로 이는 레거시 클래스입니다.

동기 클라이언트에서는 `content`와 `text`가 프로퍼티 대신 메서드가 된다는 점을 제외하면 대부분 동일합니다. 비동기 클라이언트에서는 모든 메서드가 비동기가 됩니다.

마이그레이션 스크립트가 제공될 예정이며, 마이그레이션은 전반적으로 순조로울 것입니다.

#### `.with_streaming_response`

위 인터페이스는 요청할 때 전체 응답 본문을 즉시 읽는데, 이것이 항상 원하는 동작은 아닐 수 있습니다.

응답 본문을 스트리밍하려면 대신 `.with_streaming_response`를 사용하세요. 이 방식은 컨텍스트 관리자가 필요하며, `.read()`, `.text()`, `.json()`, `.iter_bytes()`, `.iter_text()`, `.iter_lines()`, `.parse()` 중 하나를 호출할 때에만 응답 본문을 읽습니다. 비동기 클라이언트에서는 이들이 비동기 메서드입니다.

따라서 `.with_streaming_response` 메서드는 다른 객체인 [`APIResponse`](https://github.com/openai/openai-python/blob/v3.76.1/src/openai/_response.py)를 반환하고, 비동기 클라이언트는 [`AsyncAPIResponse`](https://github.com/openai/openai-python/blob/v3.76.1/src/openai/_response.py) 객체를 반환합니다.

```python
with client.responses.with_streaming_response.create(
    model="gpt-6.2-sol",
    input="Say this is a test",
) as response:
    print(response.headers.get("X-My-Header"))

    for line in response.iter_lines():
        print(line)
```

응답이 확실히 닫히도록 컨텍스트 관리자가 필요합니다.

### 사용자 지정 요청과 문서화되지 않은 요청 만들기

이 라이브러리는 문서화된 API에 편리하게 접근할 수 있도록 타입이 지정되어 있습니다.

문서화되지 않은 엔드포인트, 매개변수, 응답 프로퍼티에 접근해야 하는 경우에도 이 라이브러리를 사용할 수 있습니다.

#### 문서화되지 않은 엔드포인트

문서화되지 않은 엔드포인트에 요청하려면 `client.get`, `client.post`와 그 밖의 HTTP 동사를 사용하면 됩니다. 이 요청을 보낼 때도 클라이언트의 옵션(재시도 등)이 적용됩니다.

```py
import httpx2

response = client.post(
    "/foo",
    cast_to=httpx2.Response,
    body={"my_param": True},
)

print(response.headers.get("x-foo"))
```

#### 문서화되지 않은 요청 매개변수

추가 매개변수를 명시적으로 보내려면 `extra_query`, `extra_body`, `extra_headers` 요청 옵션을 사용하면 됩니다.

#### 문서화되지 않은 응답 프로퍼티

문서화되지 않은 응답 프로퍼티에 접근하려면 `response.unknown_prop`처럼 추가 필드에 접근하면 됩니다. [`response.model_extra`](https://docs.pydantic.dev/latest/api/base_model/#pydantic.BaseModel.model_extra)를 사용하면 Pydantic 모델의 모든 추가 필드를 딕셔너리로 얻을 수도 있습니다.

### HTTP 클라이언트 구성하기

[HTTPX2 클라이언트](https://httpx2.pydantic.dev/)를 재정의해 프록시, 전송 계층, 인증, 이벤트 훅과 그 밖의 고급 HTTP 동작을 사용자 지정할 수 있습니다. 기존 사용자 지정 클라이언트를 업데이트할 때는 [HTTPX2 마이그레이션 안내](httpx2.md)를 참고하세요.

```python
import httpx2
from openai import OpenAI, DefaultHttpx2Client

client = OpenAI(
    # Or use the `OPENAI_BASE_URL` env var
    base_url="http://my.test.server.example.com:8083/v1",
    http_client=DefaultHttpx2Client(
        proxy="http://my.test.proxy.example.com",
        transport=httpx2.HTTPTransport(local_address="0.0.0.0"),
    ),
)
```

`with_options()`를 사용해 요청별로 클라이언트를 사용자 지정할 수도 있습니다.

```python
client.with_options(http_client=DefaultHttpx2Client(...))
```

#### 상호 TLS

클라이언트를 구성하기 전에 등록 방법, 현재 지원되는 엔드포인트, 인증서 요구 사항을 [OpenAI Mutual TLS 베타 프로그램](https://help.openai.com/en/articles/10876024-openai-mutual-tls-beta-program)에서 확인하세요.

상호 TLS(mTLS)가 필요한 API 키 인증 HTTP 요청의 경우, 네이티브 [`ssl.SSLContext`](https://docs.python.org/3/library/ssl.html#ssl.SSLContext)를 구성하고 사용자 지정 HTTP 클라이언트를 통해 전달하세요.

```python
import os
import ssl

from openai import OpenAI, DefaultHttpx2Client

# Server trust is configured independently. Without `cafile`, this uses the
# operating system's normal trusted certificate authorities.
ssl_context = ssl.create_default_context(
    cafile=os.environ.get("OPENAI_MTLS_CA_BUNDLE"),
)
ssl_context.load_cert_chain(
    # This PEM must contain the leaf certificate first, followed by every
    # intermediate certificate needed to reach the server's trust anchor.
    certfile=os.environ["OPENAI_MTLS_CERTIFICATE_CHAIN"],
    keyfile=os.environ["OPENAI_MTLS_PRIVATE_KEY"],
    password=os.environ.get("OPENAI_MTLS_PRIVATE_KEY_PASSWORD"),
)

client = OpenAI(
    api_key=os.environ["OPENAI_API_KEY"],
    # A custom HTTP client does not tell the SDK that mTLS is configured, so
    # select the mTLS endpoint explicitly. Preserve an EU or custom override.
    base_url=os.environ.get(
        "OPENAI_BASE_URL",
        "https://mtls.api.openai.com/v1",
    ),
    # A client certificate belongs to the HTTP client, not the base URL.
    # Disable redirects so it cannot follow a response to another origin.
    http_client=DefaultHttpx2Client(
        verify=ssl_context,
        follow_redirects=False,
    ),
)
```

비동기 구성도 동일합니다.

```python
import os
import ssl

from openai import AsyncOpenAI, DefaultAsyncHttpx2Client

ssl_context = ssl.create_default_context(
    cafile=os.environ.get("OPENAI_MTLS_CA_BUNDLE"),
)
ssl_context.load_cert_chain(
    certfile=os.environ["OPENAI_MTLS_CERTIFICATE_CHAIN"],
    keyfile=os.environ["OPENAI_MTLS_PRIVATE_KEY"],
    password=os.environ.get("OPENAI_MTLS_PRIVATE_KEY_PASSWORD"),
)

client = AsyncOpenAI(
    api_key=os.environ["OPENAI_API_KEY"],
    base_url=os.environ.get(
        "OPENAI_BASE_URL",
        "https://mtls.api.openai.com/v1",
    ),
    http_client=DefaultAsyncHttpx2Client(
        verify=ssl_context,
        follow_redirects=False,
    ),
)
```

전체 코드는 [동기 HTTPX2](https://github.com/openai/openai-python/blob/v3.76.1/examples/mtls_httpx2.py) 예제와 [비동기 HTTPX2](https://github.com/openai/openai-python/blob/v3.76.1/examples/mtls_httpx2_async.py) 예제를 참고하세요.

인증서를 가진 HTTP 클라이언트의 설정은 전송 계층 전체에 적용됩니다. API 키 mTLS의 경우 선택한 API 오리진 전용으로 사용하세요. X.509 워크로드 ID는 고정된 OpenAI mTLS 토큰 교환 오리진도 사용합니다. 관련 없는 서비스에 이 클라이언트를 재사용하거나, 다른 `base_url`과 함께 `with_options()`로 전달하지 마세요. API 키 mTLS에 리디렉션이 필요하다면 `follow_redirects`를 활성화하기 전에, 스킴, 호스트, 포트가 구성된 mTLS 오리진과 다른 요청을 거부하는 HTTPX2 요청 훅을 추가하세요.

`SSLContext.load_cert_chain()`은 읽을 수 없거나 형식이 잘못된 파일, 그리고 리프 인증서와 일치하지 않는 개인 키에 대해 설정 중에 예외를 발생시킵니다. 인증서 만료, 키 사용, 확장 키 사용, SAN, 신뢰 정책은 여전히 TLS 서버가 판단합니다. OpenAI는 AIA를 통해 누락된 중간 인증서를 가져오지 않으므로, 리프 인증서가 먼저 오는 완전한 클라이언트 체인 PEM을 제공하세요. 중간 체인 지원은 현재 요청에 따라 활성화됩니다. 조직에 활성화되기 전까지는 업로드한 CA가 직접 서명한 클라이언트 리프 인증서를 사용하세요.

인증서를 교체하려면 새로운 `SSLContext`, HTTP 클라이언트, `OpenAI` 또는 `AsyncOpenAI` 클라이언트를 만드세요. 이렇게 하면 새로운 연결 풀이 생성됩니다. 이전 SDK 클라이언트는 진행 중인 요청이 끝난 뒤 닫으세요. 기존 TLS 연결이 재협상될 것이라고 가정하지 마세요.

이 방법은 일반적인 API 키 HTTP 트래픽에 적용됩니다. 인증서 기반 토큰 교환에는 위에서 설명한 X.509 워크로드 ID 구성을 사용하세요. Realtime 웹소켓 mTLS는 포함되지 않습니다.

### HTTP 리소스 관리하기

기본적으로 이 라이브러리는 클라이언트가 [가비지 컬렉션](https://docs.python.org/3/reference/datamodel.html#object.__del__)될 때마다 하부 HTTP 연결을 닫습니다. 원한다면 `.close()` 메서드로 클라이언트를 직접 닫거나, 종료할 때 닫아 주는 컨텍스트 관리자를 사용할 수 있습니다.

```py
from openai import OpenAI

with OpenAI() as client:
    # make requests here
    ...

# HTTP client is now closed
```

`AsyncOpenAI`의 경우 이벤트 루프를 종료하기 전에 `async with`나 `await client.close()`를 사용하세요. 가비지 컬렉션은 비동기 정리 작업을 확실하게 기다릴 수 없습니다.

```py
import asyncio
from openai import AsyncOpenAI


async def main() -> None:
    async with AsyncOpenAI() as client:
        response = await client.responses.create(model="gpt-6.2-sol", input="Say this is a test")
        print(response.output_text)


asyncio.run(main())
```

## Microsoft Azure OpenAI

[Azure OpenAI Responses API](https://learn.microsoft.com/azure/ai-foundry/openai/how-to/responses)를 사용하려면 `OpenAI` 클라이언트에 Azure v1 엔드포인트를 구성하고 배포 이름을 `model`로 전달하세요.

```py
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["AZURE_OPENAI_API_KEY"],
    base_url="https://example-endpoint.openai.azure.com/openai/v1/",
)

response = client.responses.create(
    model="deployment-name",
    input="How do I output all files in a directory using Python?",
)
print(response.output_text)
```

버전이 지정된 Azure 엔드포인트의 경우 `AzureOpenAI` 클라이언트는 다음과 같은 추가 옵션을 지원합니다.

- `azure_endpoint`(또는 `AZURE_OPENAI_ENDPOINT` 환경 변수)
- `azure_deployment`
- `api_version`(또는 `OPENAI_API_VERSION` 환경 변수)
- `azure_ad_token`(또는 `AZURE_OPENAI_AD_TOKEN` 환경 변수)
- `azure_ad_token_provider`

## Amazon Bedrock

이 라이브러리를 [Amazon Bedrock의 OpenAI 호환 API](https://docs.aws.amazon.com/bedrock/latest/userguide/models-api-compatibility.html)와 함께 사용하려면 표준 `OpenAI` 클라이언트에 Bedrock 공급자를 구성하세요.

표준 AWS 자격 증명 체인과 SigV4 인증을 사용하려면 선택적 Bedrock 의존성을 설치하세요.

```sh
pip install 'openai[bedrock]'
```

```py
from openai import OpenAI
from openai.providers import bedrock

# Uses your normal AWS credentials. You can omit region when it is
# configured through AWS_REGION, AWS_DEFAULT_REGION, or your AWS profile.
client = OpenAI(
    provider=bedrock(
        region="us-west-2",
    )
)

response = client.responses.create(
    model="openai.gpt-5.4",
    input="Say hello!",
)

print(response.output_text)
```

이 공급자는 일반적인 SDK 리소스, 재시도, 스트리밍, 오류 처리를 유지하면서 AWS 인증과 Bedrock Mantle 엔드포인트를 구성합니다. 지원되는 엔드포인트와 기능은 AWS가 결정하며, 지원되지 않는 호출은 SDK를 통해 공급자의 일반적인 HTTP 오류로 나타납니다.

기본 AWS 자격 증명 체인은 환경 자격 증명, 공유 자격 증명 파일과 구성 파일, 이름이 지정된 프로필, SSO 및 assume-role 프로필, 그리고 ECS, EKS, EC2 메타데이터 같은 워크로드 자격 증명을 지원합니다. 이름이 지정된 프로필을 선택하려면 다음과 같이 합니다.

```py
client = OpenAI(
    provider=bedrock(
        profile="my-profile",
    )
)
```

선택적인 `session_token`과 함께 `access_key_id` 및 `secret_access_key`를 전달하거나, botocore와 호환되는 자격 증명을 반환하는 갱신 가능한 `credential_provider`를 전달할 수도 있습니다. 명시적인 bearer 옵션과 AWS 자격 증명 옵션은 함께 사용할 수 없습니다.

파생된 `https://bedrock-mantle.<region>.api.aws/openai/v1` 엔드포인트를 재정의하려면 `bedrock(...)`에 `base_url`을 전달하거나 `AWS_BEDROCK_BASE_URL`을 설정하세요. 사용자 지정 URL은 기본적으로 Mantle 서명을 유지합니다. Runtime 서명을 사용하려면 `endpoint="runtime"`을 전달하세요.

SigV4 요청에는 다시 보낼 수 있고 완전히 직렬화된 요청 본문이 필요합니다. 표준 JSON 요청은 이미 이 요구 사항을 충족하며, 응답 스트리밍은 영향을 받지 않습니다. 저수준의 일회성 요청 스트림은 보내기 전에 버퍼링하거나, 재시도를 비활성화한 상태에서 bearer 인증으로 보내야 합니다.

bearer 토큰은 호환성 또는 수동 인증 모드로 계속 사용할 수 있습니다. `AWS_BEARER_TOKEN_BEDROCK`을 [Amazon Bedrock API 키](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)로 설정하거나, `api_key`를 전달하거나, 갱신 콜백을 제공하세요.

```py
client = OpenAI(
    provider=bedrock(
        region="us-west-2",
        token_provider=lambda: refresh_bedrock_token(),
    )
)
```

명시적 인증이 없으면 하위 호환성을 위해 `AWS_BEARER_TOKEN_BEDROCK`이 기본 AWS 자격 증명 체인보다 우선합니다.

### 레거시 `BedrockOpenAI` 클라이언트

`BedrockOpenAI`와 `AsyncBedrockOpenAI`는 기존 애플리케이션을 위해 계속 제공되며, 동일한 공급자 구현에 위임합니다. 새 애플리케이션에서는 `OpenAI(provider=bedrock(...))`를 사용하는 것이 좋습니다.

```py
from openai import BedrockOpenAI

client = BedrockOpenAI(
    aws_region="us-west-2",
    aws_profile="my-profile",
)
```

레거시 모듈 클라이언트도 `openai.api_type = "amazon-bedrock"` 또는 `OPENAI_API_TYPE=amazon-bedrock`을 계속 지원합니다.

## 버전 관리

이 패키지는 대체로 [SemVer](https://semver.org/spec/v2.0.0.html) 규칙을 따르지만, 일부 하위 호환되지 않는 변경은 마이너 버전으로 릴리스될 수 있습니다.

1. 런타임 동작을 깨뜨리지 않고 정적 타입에만 영향을 주는 변경.
2. 기술적으로는 공개되어 있지만 외부 사용을 의도하거나 문서화하지 않은 라이브러리 내부의 변경. _(이런 내부 구현에 의존하고 있다면 GitHub 이슈를 열어 알려 주세요.)_
3. 실제로 대다수 사용자에게 영향을 주지 않을 것으로 예상되는 변경.

최소 지원 Python 버전의 상향은 패키지 메타데이터가 사용자를 마지막 호환 SDK 릴리스에 머물게 할 수 있는 경우 패치가 아니라 마이너 버전으로 릴리스됩니다. 지원 기간, 릴리스 처리 방식, 호환성 이력은 [Python 버전 지원 정책](python-version-policy.md)을 참고하세요.

OpenAI는 하위 호환성을 중요하게 여기며, 원활한 업그레이드 경험을 믿고 사용할 수 있도록 노력하고 있습니다.

여러분의 피드백을 기다립니다. 질문, 버그, 제안이 있으면 [이슈](https://www.github.com/openai/openai-python/issues)를 열어 주세요.

### 설치된 버전 확인하기

최신 버전으로 업그레이드했는데도 기대한 새 기능이 보이지 않는다면 Python 환경이 아직 이전 버전을 사용하고 있을 가능성이 큽니다.

런타임에 사용 중인 버전은 다음과 같이 확인할 수 있습니다.

```py
import openai

print(openai.__version__)
```

## 요구 사항

Python 3.10 이상.

## 기여하기

버그 보고와 기능 요청은 [GitHub 이슈](https://github.com/openai/openai-python/issues)로 공유해 주세요. 풀 리퀘스트는 저장소 협업자로 제한되며, 협업자가 아닌 사람의 풀 리퀘스트는 받지 않습니다. 기여 정책과 개발 안내는 [CONTRIBUTING.md](https://github.com/openai/openai-python/blob/v3.76.1/CONTRIBUTING.md)를 참고하세요. 보안 취약점은 [SECURITY.md](https://github.com/openai/openai-python/blob/v3.76.1/SECURITY.md)를 따르세요.
