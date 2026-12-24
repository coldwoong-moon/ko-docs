<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/a2a-sdk/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Agent Mesh를 A2A와 통합하기

A2A Python 애플리케이션에 재개 가능한 작업 업데이트를 추가합니다.

Agent Mesh 소프트웨어 개발 키트(SDK)를 사용하면 클라이언트가 연결이 끊어진 후 다른 서빙 레플리카를 통하는 경우를 포함하여 Agent2Agent(A2A) 작업 업데이트를 재개할 수 있습니다. Redis는 업데이트와 현재 Task 스냅숏을 보존합니다. 애플리케이션은 에이전트를 실행하고 접근을 제어합니다.

실행 가능한 브라우저 예제는 [A2A 빠른 시작](quickstart.md#resume-a2a-task-updates)에서 시작하세요. 이 안내서는 기존 애플리케이션에 통합을 추가하는 방법을 설명합니다.

## 통합 설치하기

Python 3.11 이상, 네이티브 생산자 멱등성(`XADD IDMP`)과 JSON(JavaScript Object Notation)을 지원하는 Redis 8.6.2 이상, 공식 A2A Python SDK 1.2.x가 필요합니다.

```bash
pip install 'redis-iris[a2a]'
```

하나의 애플리케이션에서 두 통합을 모두 사용하려면 `redis-iris[a2a,fastapi-sse]`를 설치하세요. 둘이 공유하는 redis-py 범위는 `>=8.0.1,<9`이며, 별도의 Python 환경은 필요하지 않습니다.

로컬 또는 Redis Cloud 연결에는 [빠른 시작의 데이터베이스 설정](quickstart.md#choose-your-redis-database)을 사용하세요. 데이터베이스 자격 증명은 애플리케이션 구성에 보관하세요.

## 요청 핸들러 연결하기

이 예제의 애플리케이션 팩토리는 기존 `AgentExecutor`, `AgentCard`, Starlette 인증 백엔드를 받습니다. 인증 백엔드는 자격 증명을 검증하고 `request.user`를 채워야 합니다. 애플리케이션을 생성하기 전에 카드의 스트리밍 기능을 `True`로 설정하세요.

```python
import os
from contextlib import asynccontextmanager

from a2a.server.routes import create_agent_card_routes, create_jsonrpc_routes
from redis.asyncio import Redis
from redis_iris.agent_mesh.a2a import RedisTaskEventStream, RedisTaskStore
from redis_iris.agent_mesh.a2a.routes import (
    create_resumable_rest_routes,
    resumable_streams_extension,
)
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.authentication import AuthenticationMiddleware

def create_app(agent_executor, agent_card, auth_backend):
    commands = Redis.from_url(
        os.environ["REDIS_URL"], max_connections=16, socket_timeout=5
    )
    readers = Redis.from_url(
        os.environ["REDIS_URL"], max_connections=64, socket_timeout=5
    )
    store = RedisTaskStore(commands, namespace="myapp:a2a")
    event_stream = RedisTaskEventStream(readers, store=store)
    handler = store.request_handler(
        agent_executor, agent_card=agent_card, event_stream=event_stream
    )
    agent_card.capabilities.extensions.append(resumable_streams_extension())

    @asynccontextmanager
    async def lifespan(app):
        async with commands, readers:
            try:
                yield
            finally:
                await handler.aclose()

    return Starlette(
        routes=[
            *create_agent_card_routes(agent_card),
            *create_jsonrpc_routes(handler, rpc_url="/"),
            *create_resumable_rest_routes(
                handler, agent_card=agent_card, store=store, event_stream=event_stream
            ),
        ],
        middleware=[Middleware(AuthenticationMiddleware, backend=auth_backend)],
        lifespan=lifespan,
    )
```

모든 레플리카에서 같은 Redis 데이터베이스, 네임스페이스, 소유권 정책을 사용하세요. 스냅숏과 이벤트 모두 프라이머리에서 읽으세요. 자격 증명, TLS(Transport Layer Security), 연결 풀, 타임아웃, 종료는 애플리케이션이 담당합니다.

대기 중인 각 구독은 Redis 연결 하나를 차지합니다. 별도의 읽기 풀을 사용하면 차단된 구독이 쓰기와 하트비트에 필요한 연결을 소진하지 않습니다. 소켓 타임아웃을 이벤트 스트림의 `block_ms` 간격보다 크게 설정하세요. 이 간격의 기본값은 최대 4,000밀리초이며 더 짧은 클라이언트 소켓 타임아웃에 맞춰 조정됩니다.

`RedisTaskStore`는 Task 스냅숏, 버전, 이벤트를 함께 커밋합니다. 짝을 이루는 이벤트 스트림은 그 로그를 읽으며, 스트림의 `publish()` 메서드는 또 다른 사본을 추가하지 않습니다. 계속해서 공식 요청 핸들러와 그 작업 저장소를 통해 쓰세요.

## 소유권 적용하기

기본적으로 저장소에는 인증된 사용자가 필요합니다. SDK의 Starlette 라우트 뒤에서 소유권은 사용자의 `display_name`을 사용합니다. 이 값이 여러 테넌트에 걸쳐 주체를 고유하게 식별하는지 확인하세요.

다른 ID 모델을 사용하려면 `RedisTaskStore`에 `owner_resolver`를 전달하세요. 이 콜러블은 공식 `ServerCallContext`를 받으며, 검증된 ID에서 도출한 비어 있지 않고 안정적인 소유자를 반환해야 합니다. 요청 본문, 작업 ID, 검증되지 않은 헤더에서 소유자를 도출하지 마세요.

공식 핸들러와 재개 가능한 라우트는 구독하기 전에 소유권을 확인합니다. 내부 `RedisTaskEventStream` 리더에는 요청 컨텍스트가 없으므로, 이 확인 없이 호출자에게 직접 노출하지 마세요. 작업 ID와 이벤트 커서는 접근 권한을 부여하지 않습니다.

## 구독 시작하고 재개하기

핸들러의 것과 같은 `agent_card`를 `create_resumable_rest_routes()`에 전달하세요. 카드의 스트리밍 기능이 활성화되어 있어야 합니다. 이 팩토리는 HTTP+JSON 바인딩의 `POST /message:stream` 라우트와 `GET` 또는 `POST /tasks/{id}:subscribe` 라우트에 이벤트 커서를 추가합니다. 다른 REST 라우트는 공식 SDK의 동작을 유지합니다.

기존의 활성 작업을 따라가려면 `A2A-Version: 1.0`과 함께 인증된 요청을 `/tasks/<task-id>:subscribe`로 보내세요. 커서가 없으면 응답은 현재 Task 스냅숏으로 시작하여 새 업데이트를 따라갑니다.

Task 프레임은 서버 전송 이벤트(SSE)를 사용하며 Task 버전이 들어 있는 `id:`를 담습니다. 프레임을 적용한 후 해당 ID를 저장하세요. 다시 연결할 때 그 값을 `Last-Event-ID`로 보내면 엄격하게 그 이후에 보존된 업데이트를 받습니다. 라우트는 `after` 쿼리 매개변수도 받습니다.

예를 들어 다음은 애플리케이션의 베어러 인증을 사용하는 재연결의 요청 헤더입니다.

```http
GET /tasks/<task-id>:subscribe HTTP/1.1
Accept: text/event-stream
A2A-Version: 1.0
Authorization: Bearer <application-access-token>
Last-Event-ID: <last-applied-task-version>
```

프레임을 파싱하고 재연결 상태 코드를 처리하는 SSE 클라이언트를 사용하세요. fetch 기반 브라우저 클라이언트는 버전 헤더와 인가 헤더를 모두 제공할 수 있습니다. 네이티브 `EventSource`는 이러한 헤더를 설정할 수 없습니다. 이를 사용하려면 [로컬 빠른 시작](quickstart.md#resume-a2a-task-updates)에서 보여 주는 것처럼 명시적인 고정 버전 서버 정책과 브라우저 호환 인증이 필요합니다. 라우트 팩토리는 그 정책을 설치하지 않습니다.

버전 헤더가 없으면 A2A 0.3으로 해석되어 재개 가능한 라우트에서 거부됩니다. 카드에 `resumable_streams_extension()`을 선언하면 지원을 알리지만 요청 버전을 선택하지는 않습니다. 공식 A2A 클라이언트는 `Last-Event-ID`를 보내지 않으므로, 스냅숏 다음에 실시간 업데이트가 이어지는 표준 구독을 받습니다.

메시지만 있는 응답과 오류 프레임에는 Task 버전 ID가 없습니다. 이러한 프레임이 저장된 커서를 앞으로 옮겨서는 안 됩니다. Task 버전은 원시 Redis 스트림 항목 ID가 아닙니다.

라우트 팩토리의 `credential_expiry` 콜백과 `max_connection_duration` 제한은 첫 번째 프레임을 기다리는 시간도 제한합니다. 서버가 응답 헤더를 보내기 전에 자격 증명이 만료되면 요청은 HTTP 401을 반환합니다. 다시 연결하기 전에 자격 증명을 갱신하세요. 최대 연결 지속 시간이 먼저 만료되면 요청은 `Retry-After: 1`과 함께 HTTP 503을 반환합니다. 1초를 기다린 다음 저장된 커서로 다시 연결하세요.

## 재생과 완료 처리하기

| 조건 | 동작 |
| --- | --- |
| 보존된 커서 | 커서 이후의 업데이트를 재생한 다음 새 업데이트를 따라갑니다. |
| 잘린 기록 또는 압축된 Task 교체 | 현재 Task 스냅숏을 반환한 다음 그 버전 이후의 이벤트를 따라갑니다. 스냅숏에 포함된 중간 업데이트는 재현되지 않습니다. |
| 이미 소비한 최종 커서 | HTTP 204를 반환합니다. 다시 연결하는 것을 중단하세요. |
| 종료된 작업에 커서 없음 | 구독을 거부합니다. 일반 작업 가져오기 API를 사용하세요. |
| 형식이 잘못되었거나, 반복되었거나, 미래인 커서 | HTTP 400을 반환합니다. |
| 없거나 만료된 스냅숏 | 새 요청은 TaskNotFound(HTTP 404)를 받습니다. 스트리밍 헤더를 보낸 후에는 TaskNotFound 오류 프레임을 보냅니다. |

Task를 종료, 입력 필요, 인증 필요 상태로 옮기는 업데이트는 HTTP 구독을 끝냅니다. 구독할 때 Task에 이미 입력이나 인증이 필요한 상태라면 스트림이 열린 채로 유지될 수 있습니다. 커서가 없으면 대기 중인 Task 스냅숏을 보낸 다음 기다립니다. 현재 버전과 일치하는 커서가 있으면 Task 프레임을 보내지 않고 기다립니다.

Task의 상태에 따라 행동하고, 애플리케이션의 A2A 상호 작용을 통해 필요한 입력이나 자격 증명을 제공하세요. 스트림이 닫히기를 기다리지 마세요. 구독자의 연결을 끊어도 실행은 취소되지 않습니다.

취소하려면 공식 핸들러의 취소 경로를 사용하세요. 저장된 Task가 종료되지 않은 동안에는 취소가 오래된 버전을 대체할 수 있습니다. 이후의 쓰기는 종료된 Task를 되살릴 수 없습니다. 이러한 보호 장치는 Redis 업데이트를 보호하며, 외부 효과를 되돌리지는 않습니다.

## 실행 중인 에이전트 모니터링하기

`store.request_handler()`는 `store.heartbeat(executor, interval=5.0, alive_ttl=15.0)`을 적용하여 프로세스 임대(lease) 아래에서 실행 중인 에이전트를 추적합니다. 저장된 종료 상태를 확인하고, 다른 레플리카가 Task를 취소하거나 완료하면 로컬 실행을 중지합니다. `alive_ttl`을 `interval`보다 크게 설정하세요.

저장소 기반 구독자나 `get()`은 생산자 임대가 만료되면 제출되었거나 작업 중인 Task를 `producer_lost` 상태 메시지와 함께 실패로 표시합니다. 입력이나 인증을 기다리는 Task와 추적되는 하트비트가 없는 Task는 제외됩니다. 대신 이러한 Task를 다른 프로세스에서 재개하려면 [다른 프로세스로 작업 넘기기](#hand-off-a-task-to-another-process)를 참고하세요.

래퍼는 계산을 다시 시작하지 않습니다. 래퍼가 없으면 다른 레플리카의 에이전트는 다음 쓰기에서 취소를 알게 됩니다. A2A SDK 1.2.3에서는 그 취소 이후에 계속 이벤트를 내보내면 핸들러 종료가 무기한 대기할 수도 있습니다. 래퍼는 에이전트를 먼저 중지합니다.

## 다른 프로세스로 작업 넘기기

한 프로세스가 Task를 시작하고 다른 프로세스가 완료할 수 있습니다. 둘 다 같은 Task와 순서가 지정된 이벤트 로그에 쓰므로, 어느 프로세스가 업데이트를 생성했든 모든 레플리카의 구독자는 하나의 업데이트 순서를 봅니다.

하트비트 래퍼는 실행기를 실행하기 전에 자신의 프로세스에 대해 Task를 점유(claim)합니다. 각 저장에는 그 점유가 담깁니다. 다른 프로세스가 Task를 점유한 후에는 저장소가 이전 프로세스의 저장을 `ConcurrentTaskModificationError`로 거부하므로, 멈췄다가 나중에 깨어난 프로세스가 더 새로운 작업을 덮어쓸 수 없습니다. 그 프로세스는 다음에 성공하는 하트비트에서 실행기도 중지합니다.

래퍼는 Task가 새것일 때, 실행 중인 프로세스가 없을 때, 입력이나 인증을 기다릴 때, 또는 Task를 실행하던 프로세스가 하트비트 전송을 멈췄을 때 점유를 허용합니다. 종료되거나 삭제된 Task, 호출자가 소유하지 않은 Task, 하트비트를 보내는 프로세스가 실행 중이거나 방금 점유한 Task에 대해서는 점유를 거부합니다. 점유가 거부되면 실행기가 실행되지 않고, Task는 현재 상태를 유지하며, 메시지는 Task의 기록에 추가되지 않습니다. 재개된 Task에서 실행기의 첫 번째 업데이트가 상태 또는 아티팩트 업데이트이고 `history_length`를 제한하지 않는다면, 반환된 Task의 기록을 확인하여 메시지가 수락되었는지 알아내세요.

### 대기 중인 작업을 다른 프로세스에서 계속하기

입력이나 인증을 기다리는 Task는 어디에서도 실행되고 있지 않습니다. 다음 메시지는 어느 레플리카에나 도달할 수 있습니다. 그 레플리카의 래퍼가 Task를 점유하고, 저장된 Task를 `context.current_task`로 하여 실행기를 실행합니다. 추가 구성은 필요하지 않습니다. 한 레플리카가 응답을 처리하는 동안 다른 레플리카는 같은 Task에 대한 두 번째 응답을 거부합니다.

### 장기 실행 작업 인계받기

기본적으로 하트비트 손실을 알아차린 리더는 제출되었거나 작업 중인 Task를 `producer_lost`와 함께 실패로 표시합니다. 여기에는 재개 요청이 수행하는 작업 읽기도 포함됩니다. 대신 다른 프로세스가 Task를 재개하게 하려면 모든 레플리카에서 `takeover=True`로 저장소를 만드세요.

```python
store = RedisTaskStore(commands, namespace="myapp:a2a", takeover=True)
```

Task를 재개하려면 이를 인계받는 프로세스에서 공식 요청 핸들러를 통해 Task에 메시지를 보내세요. 핸들러가 Task를 다시 로드하고, 래퍼가 이를 점유하며, 실행기가 저장된 Task로 실행됩니다. 워커는 Task 소유자의 검증된 ID를 담은 `ServerCallContext`를 사용하여 프로세스 안에서 이 호출을 할 수 있습니다.

```python
import uuid

from a2a.types import Message, Part, Role, SendMessageRequest

async def resume(handler, task_id, context_id, owner_context):
    request = SendMessageRequest(
        message=Message(
            message_id=f"resume-{uuid.uuid4()}",
            role=Role.ROLE_USER,
            task_id=task_id,
            context_id=context_id,
            parts=[Part(text="resume")],
        )
    )
    request.configuration.return_immediately = True
    return await handler.on_message_send(request, owner_context)
```

신뢰할 수 있는 워커 코드에서 Task를 소유한 ID로 `owner_context`를 만드세요. 요청 입력으로 만들지 마세요. 메시지는 Task 기록의 일부가 됩니다.

실행기가 진행 상황을 Task에 기록하게 하세요. 예를 들어 완료된 단계마다 아티팩트 하나를 기록하고, `context.current_task`에 완료된 단계가 이미 들어 있으면 건너뜁니다.

```python
from a2a.server.agent_execution import AgentExecutor

class TripPlanner(AgentExecutor):
    async def execute(self, context, event_queue):
        task = context.current_task
        done = {artifact.artifact_id for artifact in task.artifacts} if task else set()
        if "flights" not in done:
            ...  # book flights, then emit the "flights" artifact
        if "hotels" not in done:
            ...  # book hotels, then emit the "hotels" artifact
        ...  # emit the completed status

    async def cancel(self, context, event_queue):
        ...  # emit the canceled status
```

이 통합은 중지된 프로세스를 감지하거나 재개를 예약하지 않습니다. 예를 들어 작업 큐에서 워커가 실행하는 Task를 추적하고, 프로세스가 중지된 Task를 재개하거나 취소하세요. `takeover=True`를 사용하면 아무도 재개하지 않는 실행 중인 Task는 `active_ttl`이 만료될 때까지 작업 중 상태로 남고, 구독자는 그때까지 연결된 상태로 유지됩니다. 첫 번째 프로세스가 수행했지만 기록하지 않은 단계는 다음 프로세스에서 다시 실행되므로, 외부 효과를 반복해도 안전하게 만드세요.

## 보존과 제한 구성하기

다음 옵션을 `RedisTaskStore`에 전달합니다.

| 옵션 | 기본값 | 용도 |
| --- | --- | --- |
| `namespace` | `iris:a2a` | 애플리케이션과 배포를 격리합니다. |
| `active_ttl` | 604,800초(7일) | 활성 스냅숏과 이벤트의 보존 기간이며, 저장할 때마다 갱신됩니다. |
| `terminal_ttl` | 86,400초(1일) | 종료된 스냅숏과 이벤트의 보존 기간입니다. |
| `metadata_ttl` | 86,400초 | 스냅숏 만료 후 소유권과 버전의 추가 보존 기간입니다. |
| `max_task_bytes` | 1,048,576 | 직렬화된 스냅숏의 크기 제한입니다. |
| `max_event_bytes` | 1,048,576 | 직렬화된 이벤트의 크기 제한입니다. |
| `max_events` | 10,000 | 보존되는 로그의 대략적인 길이입니다. |
| `max_attempts` | 5 | 트랜잭션 경합 시 최대 시도 횟수입니다. |
| `takeover` | `False` | 제출되었거나 작업 중인 Task를 프로세스가 하트비트 전송을 멈춘 후 실패로 표시하는 대신 점유 가능한 상태로 유지합니다. [다른 프로세스로 작업 넘기기](#hand-off-a-task-to-another-process)를 참고하세요. |

하트비트는 Task 보존 기간을 연장하지 않습니다. `active_ttl`을 저장된 업데이트가 없는 가장 긴 간격보다 길게 설정하세요.

바이트 제한은 직렬화된 프로토콜 버퍼 바이트를 셉니다. 저장된 JSON 페이로드는 더 많은 공간을 사용합니다. 메모리 예산에 맞게 이벤트 제한과 로그 길이의 크기를 정하세요. 지나치게 큰 페이로드는 스냅숏이나 로그를 변경하지 않고 `A2ACapacityExceeded`를 발생시킵니다.

소유자 메타데이터는 만료될 때까지 다른 소유자가 Task ID를 재사용하지 못하게 합니다. 소유한 Task를 삭제하면 스냅숏과 이벤트가 제거되고 소유권 메타데이터는 `metadata_ttl` 동안 유지됩니다. 메타데이터가 만료된 후에는 재사용을 감지할 수 없습니다.

| 공개 API | 용도 |
| --- | --- |
| `RedisTaskStore` | 공식 SDK를 통해 소유자 범위의 스냅숏과 버전이 지정된 업데이트를 저장합니다. |
| `store.request_handler()` | 짝을 이루는 이벤트와 하트비트 추적을 갖춘 공식 핸들러를 만듭니다. |
| `store.event_stream()` | 생산자 손실 복구를 갖춘, 짝이 맞는 이벤트 리더를 만듭니다. |
| `RedisTaskEventStream` | `store=store`와 별도의 클라이언트로 리더를 명시적으로 구성합니다. |
| `store.heartbeat()` | 실행 활성 상태를 추적하고, 넘기기 위해 Task를 점유하고, 원격 취소를 알아차립니다. |
| `create_resumable_rest_routes()` | 커서를 사용할 수 있는 REST 스트리밍을 노출합니다. |
| `resumable_streams_extension()` | 에이전트 카드에서 커서 지원을 알립니다. |

저장소와 내부 리더 호출은 `A2AStorageError`, `A2ACapacityExceeded`, `A2AStreamExpired`를 발생시킬 수 있습니다. 오래되었거나 충돌하는 쓰기는 공식 SDK의 `ConcurrentTaskModificationError`를 발생시킵니다. 저장소 예외를 클라이언트에 노출하는 대신 핸들러와 라우트가 이를 프로토콜 응답으로 변환하게 하세요.

작업 목록 조회는 소유자의 Task 인덱스를 스캔하며, 소유자당 작업 수가 많지 않은 경우에 적합합니다. 검색 인덱스가 아니며, 동시 쓰기 중에 일관된 스냅숏도 아닙니다.

배포 자격 검증은 [베타 제한](index.md#requirements-and-limits)을 참고하세요. Redis 지속성은 여전히 애플리케이션이 담당합니다. 재생은 정확히 한 번의 외부 효과를 보장하지 않습니다.
