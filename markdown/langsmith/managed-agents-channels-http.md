<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-channels-http | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# HTTP로 Managed Agent를 사용자 지정 채널에 연결하기

웹훅을 보낼 수 있는 모든 외부 서비스에서 LangSmith Managed Agents 실행을 시작하고, 자체 전송 방식으로 응답을 돌려보냅니다.

HTTP 채널은 관리형 에이전트를 모든 외부 서비스가 호출할 수 있는 HTTP 엔드포인트로 만듭니다. 주문 시스템, 지원 도구, 자체 애플리케이션처럼 LangSmith Managed Agents가 직접 지원하지 않는 제공업체에 사용하세요.

콜백 두 개를 제공합니다. 하나는 요청을 인증하고, 다른 하나는 요청을 메시지로 변환하면서 호출자와 메시지가 속한 대화를 지정합니다. 신뢰할 수 있는 인계, 에이전트 실행, 답글은 Managed Agents가 맡습니다. 제공업체 관리형 대안은 [Slack](managed-agents-channels-slack.md)을 참고하세요.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

!!! note

    HTTP 채널에는 `managed-deepagents>=0.8.0`이 필요합니다.

`verify`, `parse`, 선택 사항인 `post`는 외부 서비스와 에이전트 실행 사이에 있습니다.

![세 행으로 된 흐름도. 외부 서비스 행에서는 수신 이벤트가 제공업체 웹훅으로 도착하고, 답글은 제공업체가 사용자에게 전달합니다. 직접 작성한 코드 행에서는 verify가 서명을 확인하고, parse가 콘텐츠와 스레드 ID를 추출해 메시지를 반환하고, post가 대상에 답글을 보냅니다. Managed Agents 행에서는 에이전트 실행이 스레드에서 수행되고 응답을 post에 넘깁니다.](../../langsmith/img/http-channel-flow-light.png.webp)

## 프로젝트 구조

HTTP 채널 선언은 다른 채널과 마찬가지로 `channels/` 아래에 둡니다.

```text
my-agent/
  agent.py
  channels/
    orders.py
```

파일 이름이 채널 이름과 엔드포인트 경로가 됩니다. 프로젝트는 HTTP 채널을 둘 이상 선언할 수 있으며 이름은 고유해야 합니다. 전체 프로젝트 구성은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

## HTTP 채널 추가하기

1. **채널 선언하기**

    ```python title="channels/orders.py"
    from managed_deepagents import channels

    from lib.orders import parse, verify

    channel = channels.http(
        provider="orders",
        verify=verify,
        parse=parse,
    )
    ```

    `provider`는 외부 서비스의 이름이며 채널 이름과는 별개입니다. LangSmith Managed Agents는 이 값을 호출자의 ID와 함께 Agent Auth로 보내, 실행이 사용할 수 있는 자격 증명의 [주체](managed-agents-identity.md)를 확인합니다. 따라서 제공업체는 호출자 ID의 네임스페이스 역할을 합니다.

    같은 서비스를 다루는 채널끼리는 제공업체 하나를 공유하세요. 둘 다 `provider: "shopify"`를 선언한 두 Shopify 채널 `channels/orders`와 `channels/refunds`는 같은 Shopify 사용자를 하나의 주체로 확인합니다. `provider: "slack"`을 선언한 채널은 호출자 ID가 같더라도 다른 주체로 확인합니다.

    채널을 선언하면 제공업체가 등록되므로 비어 있지 않은 이름이면 무엇이든 동작합니다.

2. **요청 검증하기**

    Managed Agents는 먼저 `verify`를 호출합니다. `True`를 반환하면 `parse`로 진행하고, `False`를 반환하면 `401`로 요청을 거부합니다. `verify`는 `async def`일 수 있습니다.

    `verify`는 Starlette `request`와 원래의 `raw_body` 바이트가 있는 `HttpChannelRequest`를 받습니다. 서명은 다시 직렬화한 본문이 아니라 바이트를 기준으로 확인하세요.

    ```python title="lib/orders.py"
    import hashlib
    import hmac
    import os

    from managed_deepagents import HttpChannelRequest

    def verify(context: HttpChannelRequest) -> bool:
        secret = os.environ["ORDERS_WEBHOOK_SECRET"]
        digest = hmac.new(secret.encode(), context.raw_body, hashlib.sha256).hexdigest()
        received = context.request.headers.get("x-orders-signature", "")
        return hmac.compare_digest(f"sha256={digest}", received)
    ```

    !!! warning

        이 엔드포인트에는 플랫폼 인증이 없습니다. 채널 이벤트 라우트는 Managed Agents 수신 단계가 아니라 어댑터 안에서 인증합니다. 따라서 공개 인터넷과 에이전트 실행 사이를 막아 주는 것은 `verify`뿐입니다. 항상 서명이나 공유 시크릿을 확인하고, 절대 무조건 요청을 받아들이지 마세요.

    서명 키에는 [배포 시크릿](managed-agents-deploy.md)을 사용하세요. `verify` 콜백에서 예외가 발생하면 `500`으로 요청을 거부합니다.

    채널 자격 증명은 실행이 필요한 `connections.get`이 아니라 환경에서 가져오세요. 실행 중에 에이전트의 도구가 사용하는 자격 증명은 [연결 관리하기](managed-agents-connections.md)를 참고하세요.

3. **요청을 메시지로 파싱하기**

    `parse`는 검증된 요청을 실행을 시작하는 메시지로 변환하거나 이벤트를 무시합니다. `verify`와 같은 `HttpChannelRequest`를 받으므로 요청 헤더도 사용할 수 있으며, 비동기일 수 있습니다. 다음 두 형태 중 하나를 반환하세요.

    - `{"type": "message", "message": {...}}`는 실행을 시작합니다.
    - `{"type": "ignore"}`는 이벤트를 건너뜁니다.

    둘 다 선택 사항인 `response`(Starlette `Response`)를 받습니다.

    메시지에는 필수 필드가 네 개 있습니다.

    - **`user_id`**: 검증된 이벤트에서 확인한, 외부 서비스에서의 호출자 ID(문자열). Agent Auth가 이를 실행이 사용할 수 있는 자격 증명의 주체에 대응시키므로, 인증되지 않은 필드가 아니라 검증된 데이터에서 도출하세요. 숫자로 된 제공업체 ID는 `str()`로 변환하세요.
    - **`thread_id`**: 실행할 대화(UUID). Managed Agents는 이를 소문자로 바꿔 지속되는 에이전트 스레드에 대응시키므로, 같은 값은 같은 대화를 이어 갑니다.
    - **`target`**: 제공업체에서 답글을 보낼 대상을 식별하는 JSON 값. 에이전트 스레드 UUID와는 별개입니다. 채널이 실행을 시작하기만 하더라도 포함하세요.
    - **`content`**: 메시지 텍스트 또는 LangChain 콘텐츠 블록의 리스트.

    !!! warning

        `thread_id`는 UUID여야 합니다. Managed Agents는 다른 값을 `400`으로 거부하므로, 외부 대화 ID를 예를 들어 `uuid.uuid5`로 UUID에 대응시킨 뒤 반환하세요.

    `verify`가 들어 있는 `lib/orders` 파일에 `parse`를 추가합니다. 두 예제의 임포트를 파일 맨 위에서 합치고, `HttpChannelRequest` 임포트는 하나만 남기세요.

    ```python title="lib/orders.py"
    import json
    import uuid

    from managed_deepagents import HttpChannelParseResult, HttpChannelRequest

    ORDERS_NAMESPACE = uuid.UUID("6f0c9a3e-8f1a-4f5e-9c2b-7d4e1a2b3c4d")

    def parse(context: HttpChannelRequest) -> HttpChannelParseResult:
        event = json.loads(context.raw_body)
        if event.get("type") != "order.comment":
            return {"type": "ignore"}
        return {
            "type": "message",
            "message": {
                "user_id": str(event["actor"]["id"]),
                "thread_id": str(uuid.uuid5(ORDERS_NAMESPACE, str(event["order"]["id"]))),
                "content": event["comment"]["body"],
                "target": str(event["order"]["id"]),
            },
            "raw_event": event,
        }
    ```

    제공업체가 받는 내용을 제어하려면 `response`를 반환하세요. Managed Agents는 메시지의 경우 실행이 수락된 뒤에, 무시된 이벤트의 경우 즉시 이를 보냅니다. 실행을 시작하지 않고 제공업체의 검증 챌린지에 답할 때 사용하세요.

    이 예제는 Starlette의 `JSONResponse`를 사용합니다. 사용하기 전에 프로젝트 의존성에 Starlette를 추가하세요.

    ```bash
    uv add "starlette>=1.6.0"
    ```

    ```python
    from starlette.responses import JSONResponse

    return {
        "type": "ignore",
        "response": JSONResponse({"challenge": event["challenge"]}),
    }
    ```

4. **post로 답글 보내기**

    에이전트의 최종 응답을 외부 서비스로 전달하려면 비동기 `post` 콜백을 추가합니다. 실행을 시작하기만 하는 채널에서는 생략하세요.

    `post`는 검증된 `target`과 메시지가 담긴 입력 하나를 받습니다. 자동 답글은 `content` 필드가 있는 `type: "content"`를 사용합니다. 명시적인 네이티브 메시지는 `native` 필드가 있는 `type: "native"`를 사용합니다. 게시한 메시지의 `id`와 선택 사항인 `url`을 반환하세요.

    이 예제들은 콘텐츠 메시지를 지원하고 네이티브 메시지는 거부합니다. `target`은 `parse`가 반환한 주문 ID입니다.

    ```python title="channels/orders.py"
    import os

    import httpx
    from managed_deepagents import HttpChannelPostInput, HttpPostedMessage, channels

    from lib.orders import parse, verify

    async def post(input: HttpChannelPostInput) -> HttpPostedMessage:
        if input["type"] != "content":
            raise ValueError("This adapter supports content messages only")
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://orders.example.com/api/comments",
                headers={"authorization": f"Bearer {os.environ['ORDERS_API_TOKEN']}"},
                json={"order_id": input["target"], "body": input["content"]},
            )
            response.raise_for_status()
        return {"id": str(response.json()["id"])}

    channel = channels.http(
        provider="orders",
        verify=verify,
        parse=parse,
        post=post,
    )
    ```

    Managed Agents는 제공업체가 이미 받은 응답과는 별개로, 실행이 끝난 뒤 답글을 게시합니다. 답글이 없는 경우는 두 가지입니다. [인터럽트](managed-agents-tools.md#respond-to-an-interrupt)에서 일시 중지한 실행과, 에이전트가 이미 최종 메시지를 직접 전달한 실행입니다. 실패한 `post`는 전달 실패로 기록됩니다.

    실행이나 전달 실패를 처리하려면 선택 사항인 비동기 `on_error(error, target)` 콜백을 추가하세요. 이 콜백은 기본 오류 답글을 대체하며 검증된 답글 대상을 받습니다.

## 엔드포인트 호출하기

배포된 HTTP 채널은 제공업체 이름이 아니라 채널 이름으로 요청을 받습니다.

```text
POST https://<deployment-url>/channels/<name>/events
```

`channels/orders.py`의 선언은 `/channels/orders/events`에서 접근할 수 있습니다.

요청 본문은 `parse` 콜백이 디코딩합니다. JSON, 양식 데이터, 텍스트, 바이트를 읽을 수 있습니다. 위의 예제들은 JSON을 예상합니다.

`parse`가 자체 `response`를 반환하지 않았다면 LangSmith Managed Agents는 다음 중 하나로 답합니다.

| 상태 | 본문 | 원인 |
| --- | --- | --- |
| `202` | `{"status": "accepted", "deliveryId": "..."}` | 실행이 시작되었습니다. |
| `202` | `{"status": "ignored"}` | `parse`가 무시 결과를 반환했습니다. |
| `400` | `{"error": "invalid channel payload"}` | 디코더가 본문을 거부하는 등의 이유로 `parse`에서 예외가 발생했습니다. |
| `400` | `{"error": "invalid channel parse result"}` | `parse`가 인식할 수 없는 형태를 반환했습니다. |
| `400` | `{"error": "invalid channel message"}` | 메시지의 호출자, 스레드 UUID, 콘텐츠 또는 JSON `target`이 유효하지 않습니다. |
| `401` | `{"error": "invalid channel signature"}` | `verify`가 요청을 거부했습니다. |
| `500` | `{"error": "channel verification failed"}` | `verify`에서 예외가 발생했습니다. |
| `500` | `{"error": "channel runtime is not configured"}` | 관리형 런타임에 필수 구성이 없습니다. |
| `500` | `{"error": "channel run could not be started"}` | 에이전트 실행을 시작하지 못했습니다. |

`202`는 실행이 끝났다는 뜻이 아니라 수락되었다는 뜻입니다. 에이전트의 답은 구성된 경우 나중에 `post`를 통해 도착합니다.

## 에이전트에서 이벤트 읽기

도구와 미들웨어는 [`runtime.thread.origin.channel`](managed-agents-runtime.md#channel)에서 전달을 읽습니다. 파서 예제에서는 `provider`가 `"orders"`입니다.

`runtime.thread.origin.channel.raw_event`에 JSON 제공업체 데이터를 노출하려면 `parse`에서 `raw_event`를 반환하세요. 생략하면 `raw_event`는 `None`입니다.

답글의 `target`은 비공개로 유지됩니다. 코드가 채널에서 이를 읽을 수 없습니다.

LangSmith Managed Agents는 파싱된 메시지로 채널의 `event`를 만듭니다. 본문을 다시 디코딩하거나 제공업체 이벤트를 자동으로 보존하지 않습니다.

## 에이전트 배포하기

HTTP 채널에는 제공업체 인가가 필요하지 않으므로 표준 명령으로 배포합니다. LangSmith Managed Agents가 선언에 따라 엔드포인트를 마운트합니다.

```bash
uv run mda deploy
```

서명 키와 답글용 자격 증명을 프로젝트의 `.env`에 넣으면 `mda deploy`가 배포 시크릿으로 전달합니다. 그런 다음 `https://<deployment-url>/channels/<name>/events`를 외부 서비스의 웹훅 대상으로 등록하세요.

## 채널 어댑터를 패키지로 공유하기

재사용할 수 있는 채널 어댑터는 HTTP 채널을 만드는 패키지입니다. 제공업체별 코드를 따로 게시하면 다른 프로젝트가 콜백을 복사하거나 LangSmith Managed Agents SDK를 변경하지 않고 설치할 수 있습니다.

패키지는 요청 검증, 이벤트 파싱, 선택적인 답글 전달을 책임집니다. 에이전트 실행과 신뢰할 수 있는 인계는 여전히 Managed Agents가 책임집니다.

### 어댑터 패키징하기

이 가이드의 주문 어댑터를 패키징하려면 `verify`, `parse`, `post`와 그 헬퍼를 패키지로 옮깁니다. 시크릿은 게시되는 소스가 아니라 환경 변수에 두세요. HTTP 채널 선언을 반환하는 팩토리를 내보냅니다.

`pyproject.toml`에 `managed-deepagents`에 대한 일반 Python 의존성을 선언합니다. 콜백을 `mda_orders/orders.py`에 넣고 팩토리를 내보냅니다.

```python title="mda_orders/__init__.py"
from managed_deepagents import HttpChannel, channels

from .orders import parse, post, verify

def orders_channel() -> HttpChannel:
    return channels.http(
        provider="orders",
        verify=verify,
        parse=parse,
        post=post,
    )
```

패키지 메타데이터에 지원하는 `managed-deepagents` 버전을 선언하세요. 게시하기 전에 그 버전들로 테스트하세요.

### 프로젝트에서 패키지 사용하기

`mda-orders`는 예시 패키지 이름이며 게시된 통합이 아닙니다. 애플리케이션 의존성으로 설치하고 `channels/` 아래에 채널을 선언하려면 다음과 같이 합니다.

```python title="channels/orders.py"
from mda_orders import orders_channel

channel = orders_channel()
```

채널 파일 이름 `channels/orders.py`가 엔드포인트를 결정합니다. 즉 `/channels/orders/events`입니다.

`provider` 값인 `"orders"`는 호출자 신원의 네임스페이스이므로 릴리스 간에 바꾸지 말고 유지하세요.

### 게시하기 전에

유효한 서명과 유효하지 않은 서명, 무시된 이벤트, 대화와 스레드의 대응, 답글 전달을 테스트하세요. 필요한 환경 변수, 지원하는 이벤트 타입, 제공업체의 제한 사항을 문서화하세요. 어댑터를 게시해도 관리형 제공업체 프로비저닝은 추가되지 않습니다. 제공업체 앱을 만들고, 자격 증명을 구성하고, 웹훅을 등록하는 방법을 문서화하세요.

배포 시크릿과 웹훅 등록은 [에이전트 배포하기](#deploy-the-agent)를 참고하세요.

## 함께 보기

- [채널 개요](managed-agents-channels.md): 채널이 메시징 서비스를 에이전트에 연결하는 방식을 이해합니다.
- [Slack](managed-agents-channels-slack.md): 대신 제공업체 관리형 Slack 채널을 사용합니다.
- [신원](managed-agents-identity.md): 호출자를 인증하고 채널 실행의 범위를 확인된 사용자로 한정합니다.
- [에이전트 배포하기](managed-agents-deploy.md): 관리형 에이전트를 구성하고 배포합니다.
