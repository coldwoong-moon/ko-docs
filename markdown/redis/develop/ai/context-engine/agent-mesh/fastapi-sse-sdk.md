<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-mesh/fastapi-sse-sdk/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Agent Mesh를 FastAPI와 통합하기

FastAPI 애플리케이션에 재개 가능한 애플리케이션 이벤트 스트림을 추가합니다.

Agent Mesh 소프트웨어 개발 키트(SDK)를 사용하면 클라이언트 연결과 독립적으로 생산자를 실행할 수 있습니다. FastAPI 클라이언트는 저장된 커서로 다시 연결하여 보존된 서버 전송 이벤트(SSE)를 재생한 다음, 같은 실행의 새 이벤트를 따라갑니다.

[FastAPI 브라우저 데모](quickstart.md#resume-fastapi-events)에서 시작하세요. 이 안내서는 애플리케이션 설정, 인가, 실행, 복구를 다룹니다. 기존 에이전트에는 [에이전트 SDK 레시피](#agent-sdk-recipes)를 사용하세요.

## 통합 설치하기

Python 3.11 이상과 네이티브 생산자 멱등성(`XADD IDMP`)을 지원하는 Redis 8.6.2 이상을 사용하세요. 업스트림 스트리밍 안내서는 Redis 8.6.6 이상을 권장합니다.

```bash
pip install 'redis-iris[fastapi-sse]'
```

독립적인 A2A 통합은 선택 사항입니다. 둘 다 `redis-iris[a2a,fastapi-sse]`로 설치하세요. 둘이 공유하는 redis-py 범위는 `>=8.0.1,<9`입니다. 로컬 Redis 또는 Redis Cloud 연결은 [데이터베이스 설정](quickstart.md#choose-your-redis-database)을 참고하세요. 배포 자격 검증은 엔드포인트 구성과 별개입니다.

## 애플리케이션 구성하기

이 퍼사드는 업스트림 FastAPI Redis SDK 객체를 변경 없이 다시 내보냅니다. 애플리케이션이 시작되기 전에 표준 수명 주기(lifespan)와 스트리밍 기능을 구성하세요.

```python
from fastapi import FastAPI
from redis_iris.agent_mesh.fastapi_sse import FastAPIRedis

app = FastAPI()
FastAPIRedis(app).lifespan().streams()
```

연결에는 TLS(Transport Layer Security) 매개변수를 포함하여 `REDIS_URL`을 설정하세요. 네임스페이스에는 `REDIS_PREFIX`를 설정하세요. SDK는 자체 Redis 풀을 만들고 닫으며, 애플리케이션이 종료되면 프로세스 내 생산자를 중지합니다. SDK의 `REDIS_*` 구성과 `.env` 소스를 사용하세요. 설정은 전역으로 캐시됩니다. 이 통합은 주입된 클라이언트, 앱별 설정, 별도의 차단 클라이언트 인수를 받지 않습니다.

차단 읽기가 완료될 수 있도록 `REDIS_SOCKET_TIMEOUT`을 설정하지 않거나 `REDIS_STREAM_HEARTBEAT_INTERVAL`(기본값 15초)보다 길게 유지하세요. 각 실시간 리더는 공유 풀의 연결 하나를 유지합니다. `REDIS_MAX_CONNECTIONS`를 설정한다면 리더와 쓰기, 그 밖의 명령을 위한 용량을 확보하세요. 릴레이 버킷이나 구독자 큐는 없습니다.

## 범위가 지정된 실행 인가하기

실행은 `scope`와 `stream_id`로 식별됩니다. 테넌트의 채팅이나 작업처럼 인가하는 리소스에 맞는 범위를 선택하세요. 여러 실행이 하나의 범위를 공유할 수 있습니다. 현재 실행을 추적하고 한 번에 하나만 실행하는 정책을 적용하는 것은 애플리케이션의 몫입니다.

범위와 실행 ID를 백엔드에 전달하기 전에 인증하고 인가하세요. `StreamBackendDep`와 `backend.sse()`는 모두 애플리케이션 접근 검사를 수행하지 않습니다. 이 예제의 애플리케이션 의존성은 작업에 대한 접근을 검증하고 인가된 테넌트와 실행 식별자를 반환합니다.

```python
from fastapi import Depends, Request
from fastapi.responses import StreamingResponse
from redis_iris.agent_mesh.fastapi_sse import StreamBackendDep

from myapp.auth import require_job_access

@app.get(
    "/jobs/{job_id}/events",
    response_class=StreamingResponse,
    responses={200: {"content": {"text/event-stream": {}}}},
)
async def job_events(
    request: Request,
    streams: StreamBackendDep,
    job=Depends(require_job_access),
):
    scope = f"tenant:{job.tenant_id}:job:{job.id}"
    return await streams.sse(job.run_id, request=request, scope=scope)
```

모든 재연결을 인가하세요. ID와 커서는 접근 권한을 부여하지 않습니다. 범위에는 문자, 숫자, 밑줄, 마침표, 콜론, 하이픈을 사용할 수 있고, 실행 ID에는 문자, 숫자, 밑줄, 하이픈을 사용할 수 있습니다. 자격 증명을 URL에 넣지 마세요.

동일 출처 쿠키 인증은 네이티브 `EventSource`와 함께 작동합니다. 베어러 토큰에는 fetch 기반 SSE 클라이언트나 인가 헤더를 받는 다른 클라이언트가 필요합니다. 열린 연결을 제한하려면 검증된 자격 증명 기한을 시간대를 인식하는 값으로 `backend.sse()`에 `expires_at`으로 전달하세요. 이는 즉각적인 취소를 제공하지 않습니다.

## 생산자를 시작하고 이벤트 게시하기

`StreamWriter`를 받는 비동기 생산자를 제공합니다.

```python
from redis_iris.agent_mesh.fastapi_sse import StreamWriter

async def run_job(writer: StreamWriter):
    result = await perform_job()
    await writer.append("job.progress", {"percent": 100})
    await writer.finish("job.completed", {"result": result})

# In your authorized start endpoint, with a StreamBackendDep named streams:
# scope and run_id come from the application's job record.
writer = await streams.start(run_job, scope=scope, stream_id=run_id)
```

`start()`는 실행을 열고, 실행이 새로 만들어진 경우에만 생산자를 시작합니다. 같은 범위와 보존된 ID로 다시 시작하면 두 번째 생산자를 만들지 않고 재시도 핸들을 반환합니다. `writer.append(type, data)`와 `writer.finish(type, data)`는 Redis 항목 ID를 반환합니다. 이벤트 유형은 애플리케이션이 정하는 이름이며, `stream.` 접두사는 SDK 이벤트용으로 예약되어 있습니다.

열기와 생성 사이에 추가 작업이 필요하면 `await streams.open(...)`을 사용하고, `writer.created`가 true일 때만 `streams.spawn(writer, producer)`를 호출하세요. HTTP 없이 읽으려면 `async with await streams.follow(run_id, scope=scope, after=cursor)`를 사용하세요. 이벤트는 `id`, `type`, `data`, `final` 필드를 노출합니다.

SDK는 생산자 태스크를 소유하고 쓰기 재시도 ID를 생성합니다. 애플리케이션은 생산자/이벤트 멱등성 키를 제공할 수 없습니다. 리더의 연결을 끊어도 태스크는 계속 실행됩니다. `cancel()`은 리더에 대해 실행을 끝내고 같은 프로세스에 있는 생산자를 취소합니다. 다른 프로세스에 있는 생산자는 계속 실행되며, 이후의 이벤트는 읽히지 않습니다. 실행을 다른 프로세스에 넘기거나 프로세스 종료 후 다시 시작할 수 없습니다. 게시만 하는 외부 워커는 지원되지 않습니다.

## 에이전트 SDK 레시피

기존 에이전트의 비동기 이벤트를 `StreamWriter` 호출로 변환하여 재개 가능한 서버 전송 이벤트(SSE)에 연결합니다. OpenAI Agents SDK, PydanticAI, Google Agent Development Kit(ADK), LangGraph 중 하나의 레시피를 선택하세요. 도구, 모델 자격 증명, 대화 상태는 계속 에이전트 프레임워크가 담당합니다. Iris는 한 턴의 이벤트를 전달합니다.

`redis-iris[fastapi-sse]`와 선택한 프레임워크를 모델 공급자 의존성과 함께 설치하세요. 이 레시피들은 [업스트림 에이전트 레시피](https://github.com/redis/fastapi-redis-sdk/blob/99b27df0f2b5100d4a4ac04762b004f2aeef986b/docs/guide/streams.md#agent-sdk-recipes)를 조정한 것으로, `openai-agents` 0.24, `pydantic-ai-slim` 2.54, `google-adk` 2.7, `langchain-core` 1.7과 함께 사용하는 `langgraph` 1.2를 대상으로 합니다. 업그레이드할 때는 이벤트 유형을 확인하세요. 각 코드 조각은 구성된 에이전트, 러너 또는 컴파일된 그래프를 인수로 받으며, 모델을 구성하거나 대화 저장소를 만들지 않습니다.

### 공유 이벤트 형식 사용하기

네 레시피는 같은 애플리케이션 이벤트 유형을 게시합니다.

| 유형 | 데이터 | 쓰기 메서드 |
| --- | --- | --- |
| `delta` | `{"text": ...}` | `append()` |
| `tool_call` | `{"id": ..., "name": ..., "args": ...}` | `append()` |
| `tool_result` | `{"id": ..., "output": ...}` | `append()` |
| `message` | `{"text": ...}`, 완성된 답변 | `finish()` |
| `turn.interrupted` | `{"interrupts": [...]}`, 승인 또는 입력 요청 | `finish()` |

브라우저에서는 `delta` 텍스트를 이어 붙이세요. 최종 `message`로는 완성된 답변을 설정하세요. 이를 이어 붙이면 스트리밍된 텍스트가 중복됩니다. LangGraph 레시피는 `turn.interrupted`도 보여 줍니다.

인터페이스에 필요한 필드만 매핑하세요. 프레임워크 이벤트 전체에는 인코딩할 수 없거나 `stream_max_event_bytes`를 초과하는 에이전트, 도구, 대화 기록이 들어 있을 수 있습니다. 큰 도구 결과는 요약하세요. 기본 페이로드 코더는 Pydantic 모델과 데이터클래스를 받지만, 출력은 여전히 이벤트 제한에 맞아야 합니다. 도구 인수와 결과에는 민감한 데이터가 들어 있을 수 있으므로, 인가된 리더가 보아야 하는 것만 게시하세요.

### 턴을 시작하고 제공하기

[애플리케이션 구성하기](#configure-the-application)에 설명된 대로 FastAPI 애플리케이션을 구성하세요. 선택한 `run_turn` 레시피를 애플리케이션의 `myapp.streaming` 모듈에 저장합니다. OpenAI Agents나 PydanticAI의 경우 다음과 같이 인가된 라우트에서 시작하세요.

```python
from fastapi import Depends
from pydantic import BaseModel
from redis_iris.agent_mesh.fastapi_sse import StreamBackendDep

from myapp.agent import agent
from myapp.auth import require_job_access
from myapp.streaming import run_turn

class Prompt(BaseModel):
    text: str

@app.post("/jobs/{job_id}/runs", status_code=202)
async def start_turn(
    body: Prompt,
    streams: StreamBackendDep,
    job=Depends(require_job_access),
):
    producer = run_turn(body.text, agent=agent)
    writer = await streams.start(
        producer,
        scope=f"tenant:{job.tenant_id}:job:{job.id}",
        stream_id=job.run_id,
    )
    return {"stream_id": writer.stream_id}
```

`myapp.agent`는 구성된 에이전트를 제공합니다. `require_job_access`는 [범위가 지정된 실행 인가하기](#authorize-scoped-runs)에서와 같이 직접 작성한 인증 및 인가 의존성입니다. 인가된 작업과 애플리케이션이 할당한 실행 ID를 반환합니다. 같은 턴을 재시도할 때는 그 ID를 재사용하고, 새 턴에는 새 ID를 할당하세요. ADK와 LangGraph에서는 `producer` 할당을 해당 레시피에 나온 호출로 바꾸세요.

기존 `job_events` 라우트를 사용하여 실행을 제공합니다. 같은 의존성을 통해 취소를 인가하세요.

```python
@app.post("/jobs/{job_id}/runs/cancel", status_code=204)
async def cancel_turn(
    streams: StreamBackendDep,
    job=Depends(require_job_access),
) -> None:
    await streams.cancel(
        job.run_id, scope=f"tenant:{job.tenant_id}:job:{job.id}"
    )
```

리더의 연결을 끊어도 생산자는 계속 실행됩니다. 이 레시피들이 사용하는 SDK 리비전에서는 생산자의 프로세스에서 취소하면 태스크가 취소되고, 태스크가 대기 중인 모델 호출이나 도구에까지 취소가 전달됩니다. 다른 프로세스가 처리한 취소는 리더로의 전달을 끝내지만 그 생산자나 모델 지출을 중지하지 않습니다. 생산자에서 태스크 취소를 잡아서 억제하지 마세요.

SDK에서 예외가 발생하면 백엔드는 예외 텍스트를 노출하는 대신 `{"reason": "error", "code": "producer_error"}`로 스트림을 끝냅니다. 예외의 문자열 `code` 어트리뷰트는 `producer_error`를 재정의합니다. 대화 기록은 프레임워크의 세션 또는 체크포인트 저장소에 보관하세요. SSE 이벤트를 재생해도 에이전트 계산은 재개되지 않습니다.

### OpenAI Agents SDK

구성된 `agents.Agent`를 `agent`로 전달하세요. 텍스트 델타는 원시 Responses API 이벤트에서, 도구 호출과 결과는 실행 항목(run-item) 이벤트에서 옵니다.

```python
import json

from agents import Runner
from openai.types.responses import ResponseTextDeltaEvent
from redis_iris.agent_mesh.fastapi_sse import StreamWriter

def run_turn(prompt: str, *, agent):
    async def produce(writer: StreamWriter) -> None:
        result = Runner.run_streamed(agent, prompt)
        async for event in result.stream_events():
            if event.type == "raw_response_event":
                if isinstance(event.data, ResponseTextDeltaEvent):
                    await writer.append("delta", {"text": event.data.delta})
            elif event.type == "run_item_stream_event":
                if event.name == "tool_called":
                    call = event.item.raw_item
                    await writer.append("tool_call", {
                        "id": call.call_id,
                        "name": call.name,
                        "args": json.loads(call.arguments or "{}"),
                    })
                elif event.name == "tool_output":
                    await writer.append("tool_result", {
                        "id": event.item.raw_item["call_id"],
                        "output": event.item.output,
                    })
        await writer.finish("message", {"text": str(result.final_output)})

    return produce
```

`stream_events()`를 모두 소비한 후 `final_output`을 읽으세요. 이 레시피는 도구 승인이 없는 턴을 처리합니다. 도구에 승인이 필요하면 [사람의 입력 처리하기](#handle-human-input)에 설명된 대로 최종 `message`를 쓰기 전에 `result.interruptions`를 처리하세요.

### PydanticAI

구성된 `pydantic_ai.Agent`를 `agent`로 전달하세요. 첫 번째 청크가 보존되도록 초기 텍스트 부분과 이후의 텍스트 델타를 모두 소비하세요.

```python
from pydantic_ai import (
    AgentRunResultEvent, FunctionToolCallEvent, FunctionToolResultEvent,
    PartDeltaEvent, PartStartEvent, TextPart, TextPartDelta,
)
from redis_iris.agent_mesh.fastapi_sse import StreamWriter

def run_turn(prompt: str, *, agent):
    async def produce(writer: StreamWriter) -> None:
        async with agent.run_stream_events(prompt) as events:
            async for event in events:
                if isinstance(event, PartStartEvent) and isinstance(event.part, TextPart):
                    if event.part.content:
                        await writer.append("delta", {"text": event.part.content})
                elif isinstance(event, PartDeltaEvent) and isinstance(event.delta, TextPartDelta):
                    await writer.append("delta", {"text": event.delta.content_delta})
                elif isinstance(event, FunctionToolCallEvent):
                    await writer.append("tool_call", {
                        "id": event.part.tool_call_id,
                        "name": event.part.tool_name,
                        "args": event.part.args_as_dict(),
                    })
                elif isinstance(event, FunctionToolResultEvent):
                    await writer.append("tool_result", {
                        "id": event.part.tool_call_id,
                        "output": event.part.content,
                    })
                elif isinstance(event, AgentRunResultEvent):
                    await writer.finish("message", {"text": event.result.output})

    return produce
```

루프를 벗어나면 실행이 닫히도록 `run_stream_events()`에 `async with`를 사용하세요. 전체 메시지 기록이 아니라 결과 출력만 게시하세요. 이 레시피는 도구가 턴 안에서 완료된다고 가정합니다. 지연된 도구 출력에는 [사람 입력 패턴](#handle-human-input)이 필요합니다.

### Google ADK

구성된 ADK `Runner`를 `runner`로 전달하세요. 생산자가 시작되기 전에 세션이 존재해야 합니다. 인가된 애플리케이션 상태에서 `user_id`와 `session_id`를 확인하고, 세션 서비스를 통해 해당 세션을 만들거나 로드하세요.

```python
from google.adk.agents.run_config import RunConfig, StreamingMode
from google.genai import types
from redis_iris.agent_mesh.fastapi_sse import StreamWriter

def run_turn(prompt: str, *, runner, user_id: str, session_id: str):
    async def produce(writer: StreamWriter) -> None:
        message = types.Content(role="user", parts=[types.Part(text=prompt)])
        config = RunConfig(streaming_mode=StreamingMode.SSE)
        answer = ""
        async for event in runner.run_async(user_id=user_id, session_id=session_id,
                                            new_message=message, run_config=config):
            if event.partial:
                # A chunk of the answer.  The final, non-partial event repeats
                # the whole text, so only chunks become deltas.
                parts = event.content.parts if event.content else None
                for part in parts or []:
                    if part.text and not part.thought:
                        await writer.append("delta", {"text": part.text})
                continue
            for call in event.get_function_calls():
                await writer.append("tool_call",
                                    {"id": call.id, "name": call.name, "args": call.args})
            for response in event.get_function_responses():
                await writer.append("tool_result",
                                    {"id": response.id, "output": response.response})
            if event.is_final_response() and event.content and event.content.parts:
                answer = "".join(part.text or "" for part in event.content.parts
                                 if not part.thought)
        await writer.finish("message", {"text": answer})

    return produce
```

시작 라우트에서 애플리케이션이 소유한 러너와 인가된 ADK 사용자 및 세션 식별자로 다음 생산자 할당을 사용하세요.

```python
producer = run_turn(
    body.text, runner=runner, user_id=user_id, session_id=session_id
)
```

`StreamingMode.SSE`는 부분 텍스트 이벤트를 활성화합니다. 부분이 아닌 최종 이벤트는 답변을 반복하므로, 또 다른 델타가 아니라 최종 `message`가 됩니다. 이 레시피는 브라우저 출력에서 사고(thought) 부분을 제외합니다. 사람을 기다리는 장기 실행 도구에는 [사람 입력 패턴](#handle-human-input)이 필요합니다.

### LangGraph

체크포인터가 있는 컴파일된 그래프를 `graph`로 전달하세요. 이 레시피는 `messages` 키가 있는 그래프 상태와 메시지가 담긴 노드 업데이트를 전제로 합니다. 텍스트 델타에는 `messages`를, 도구 호출, 도구 결과, 인터럽트에는 `updates`를 사용합니다.

```python
from langchain_core.messages import AIMessage, AIMessageChunk, ToolMessage
from redis_iris.agent_mesh.fastapi_sse import StreamWriter

def run_turn(inputs, *, graph, config):
    async def produce(writer: StreamWriter) -> None:
        answer = ""
        async for mode, chunk in graph.astream(inputs, config,
                                               stream_mode=["messages", "updates"]):
            if mode == "messages":
                message, _metadata = chunk
                if isinstance(message, AIMessageChunk) and message.text:
                    await writer.append("delta", {"text": message.text})
                continue
            if "__interrupt__" in chunk:
                # The graph waits for a person.  End this turn; the answer
                # resumes the graph as a new turn, on a new stream.
                interrupts = [item.value for item in chunk["__interrupt__"]]
                await writer.finish("turn.interrupted", {"interrupts": interrupts})
                return
            for update in chunk.values():
                for message in (update or {}).get("messages", []):
                    if isinstance(message, ToolMessage):
                        await writer.append("tool_result", {
                            "id": message.tool_call_id, "output": message.content})
                    elif isinstance(message, AIMessage) and message.tool_calls:
                        for call in message.tool_calls:
                            await writer.append("tool_call", {
                                "id": call["id"], "name": call["name"],
                                "args": call["args"]})
                    elif isinstance(message, AIMessage):
                        answer = message.text
        await writer.finish("message", {"text": answer})

    return produce
```

새 턴에는 애플리케이션이 인가한 체크포인트 스레드 ID를 사용하세요.

```python
thread = {"configurable": {"thread_id": checkpoint_thread_id}}
producer = run_turn(
    {"messages": [("user", body.text)]}, graph=graph, config=thread
)
```

인터럽트 후에는 새 실행 ID와 같은 체크포인트 스레드로 새 스트림을 시작하세요. 재개하기 전에 답변을 검증하고 인가하세요.

```python
from langgraph.types import Command

producer = run_turn(Command(resume=answer), graph=graph, config=thread)
```

`message.text`는 구조화된 콘텐츠를 반환하는 공급자를 위해 텍스트 블록을 결합합니다. 여기서는 `values` 스트림 모드를 피하세요. 단계마다 전체 상태를 보냅니다. 체크포인트 저장과 접근 격리는 애플리케이션에서 관리하세요.

### 사람의 입력 처리하기

에이전트가 승인이나 답변을 위해 일시 중지하면 `writer.finish("turn.interrupted", ...)`로 현재 스트림을 끝내세요. 리더에게 필요한 승인 필드만 게시하고, 재개 가능한 프레임워크 상태는 세션 또는 체크포인트 저장소에 저장하세요. 인가된 입력이 도착하면 프레임워크를 통해 재개하고 새 실행 ID로 새 스트림을 시작하세요.

LangGraph 레시피는 `__interrupt__` 업데이트에 대해 이를 구현합니다. OpenAI Agents SDK 인터럽트, PydanticAI 지연 도구, ADK 장기 실행 도구의 경우 해당 기능과 함께 이 레시피를 사용하기 전에 그에 맞는 프레임워크별 상태 처리와 승인 처리를 추가하세요. 프레임워크 객체 전체를 인터럽트 페이로드로 직렬화하지 마세요.

이 레시피들은 FastAPI 프로세스에서 비동기 생산자를 사용합니다. 동기 생산자, 외부 지속 워커, 배포 후 자동 계산 재시작은 추가하지 않습니다.

## 재개하고 복구하기

업데이트를 적용한 후 각 이벤트 커서를 저장하세요. `Last-Event-ID` 또는 `?after=`로 같은 범위와 실행에 다시 연결하세요. 선택 순서는 명시적인 `backend.sse(after=...)`, 헤더, 쿼리, 스트림의 시작 순입니다. 제공된 모든 커서를 검증하며, 반복되거나 형식이 잘못된 값은 실패합니다. 최종 커서에서 다시 연결하면 HTTP 204를 반환합니다.

재생은 보존 범위로 제한됩니다. 클라이언트에 복구가 필요하면 현재 상태를 일치하는 커서와 함께 반환하는 인가된 애플리케이션 엔드포인트를 제공하세요. 다시 연결할 때 알 수 없거나 만료된 실행에 대해 HTTP 404가 반환되거나, 외부에서 제거된 기록에 대해 HTTP 410이 반환되면 상태를 다시 로드하세요. 전달 중의 `stream.gap` 이벤트는 누락된 항목을 보고하고 리더는 계속 진행합니다. 완전한 기록이 필요한 클라이언트는 애플리케이션 상태를 복구해야 합니다.

헤더 이전의 오류는 `{"detail": "...", "code": "..."}` 형태입니다. 최상위 `code` 필드를 읽으세요.

| HTTP 상태 | 코드 또는 조건 | 클라이언트 동작 |
| --- | --- | --- |
| 401 | `credential_expired` | 검증된 자격 증명을 갱신합니다. |
| 404 | `stream_not_found` | 애플리케이션 상태를 가져옵니다. |
| 410 | `stream_expired` | 상태를 다시 로드합니다. 항목이 외부에서 제거되었습니다. |
| 409 | `cursor_ahead` | 애플리케이션 상태와 커서를 조정합니다. |
| 422 | `invalid_cursor`, `invalid_stream_name` | 요청을 수정합니다. |
| 503 | `stream_unavailable`, `stream_unsupported` 또는 리더 용량 | 일시적인 실패는 백오프를 적용해 재시도합니다. 지원되지 않는 기능은 서버 요구 사항을 확인합니다. |
| 204 | 최종 이벤트 소비됨 | 다시 연결하는 것을 중단합니다. |

인증 의존성은 자체 상태와 챌린지 헤더를 유지합니다. 헤더 이후에는 일시적인 실패가 연결을 닫고 클라이언트가 다시 연결합니다. SDK 이벤트인 `stream.end`(`error`, `cancelled`, `producer_lost` 결과 포함)와 `stream.error`(자격 증명 만료 또는 읽기 전용 생산자 손실 보고)를 처리하세요. 네이티브 `EventSource`는 거부된 연결의 본문을 검사할 수 없으므로, 실패를 설명하려면 애플리케이션 상태 엔드포인트나 fetch 기반 클라이언트를 사용하세요.

## 보존 구성하기

실행은 `open()`부터 `stream_max_run`으로 제한되는 고정된 수명을 가집니다. 무엇도 이를 연장하지 않습니다. 완료되면 남은 보존 기간이 최대 `stream_done_ttl`로 줄어듭니다. `stream_max_run`을 예상되는 가장 긴 실행에 맞게 최대 86,400초까지 설정하세요.

`stream_silence_timeout` 동안 새 항목을 보지 못한 리더는 `producer_lost` 최종 이벤트로 실행을 끝냅니다. `spawn()`은 생산자를 감싸 `writer.keepalive()`를 실행하며, 조용한 작업 중에 숨겨진 핑을 씁니다. 애플리케이션이 관리하는 생산자는 직접 그 컨텍스트에 들어갈 수 있습니다. 핑은 침묵 감지를 막지만 실행의 수명을 연장하지는 않습니다. 프로세스 종료로 손실된 생산자는 다시 시작되지 않습니다.

SDK는 실행이 만료될 때까지 모든 이벤트를 보존합니다. `stream_maxlen`을 초과하는 작성기는 이전 이벤트를 잘라내는 대신 `ValueError`를 발생시킵니다.

| 설정(`REDIS_` 접두사 사용) | 기본값 | 용도 |
| --- | --- | --- |
| `STREAM_MAX_RUN` | 3,600초 | 생성 시점부터의 고정된 실행 수명입니다. |
| `STREAM_DONE_TTL` | 120초 | 완료 후 남는 최대 보존 기간입니다. |
| `STREAM_MAXLEN` | 10,000 | 작성기 하나가 추가할 수 있는 최대 이벤트 수입니다. |
| `STREAM_MAX_EVENT_BYTES` | 65,536 | 인코딩된 이벤트의 최대 크기입니다. |
| `STREAM_HEARTBEAT_INTERVAL` | 15초 | SSE 핑, 차단 읽기 한도, keepalive 확인 간격입니다. |
| `STREAM_SILENCE_TIMEOUT` | 60초 | 리더가 손실된 생산자의 실행을 끝내기까지의 침묵 시간입니다. 하트비트 간격의 두 배를 넘어야 합니다. |
| `STREAM_MAX_READERS` | 256 | 프로세스당 허용되는 실시간 리더 수입니다. |
| `STREAM_REPLAY_PAGE` | 100 | Redis 읽기당 이벤트 수입니다. |
| `STREAM_MAX_CONNECTION_DURATION` | 300초 | 다시 연결하기 전의 연결 상한입니다. |
| `STREAM_READ_RETRY_WINDOW` | 30초 | 일시적인 읽기 실패의 재시도 기간입니다. |
| `STREAM_SEND_TIMEOUT` | 10초 | 정체된 전송의 한도입니다. |

데모는 `REDIS_STREAM_DONE_TTL=3600`을 설정합니다. 재생은 여전히 실행의 원래 수명에서 끝납니다. 자체 데이터베이스에 있는 애플리케이션 상태에는 별도의 보존 기간이 있습니다.

배포 자격 검증은 [베타 제한](index.md#requirements-and-limits)을 참고하세요.
