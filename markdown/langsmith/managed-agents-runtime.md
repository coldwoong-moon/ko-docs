<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-runtime | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents 런타임

에이전트 팩토리, 도구, 미들웨어가 받는 네이티브 런타임 타입에서 실행 컨텍스트, 검증된 호출자, 스레드, 샌드박스를 읽습니다.

에이전트 팩토리, 도구, 미들웨어 훅은 각각 런타임을 받습니다. 이 런타임은 네이티브 LangChain 또는 LangGraph 런타임에 관리형 필드 세 개를 더한 것입니다. 컨텍스트, 상태, 스토어는 [LangChain](https://docs.langchain.com/oss/python/langchain/runtime)에서와 같이 동작하며, 타입 검사기는 자체 컨텍스트 타입을 인식합니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 런타임 타입 이해하기

LangSmith Managed Agents는 코드가 실행되는 위치마다 네이티브 타입 하나를 확장합니다.

| 코드 | 타입 | 확장하는 타입 |
|---|---|---|
| 에이전트 팩토리 | `ManagedServerRuntime[Context]` | `langgraph_sdk.runtime`의 `ServerRuntime` |
| 도구 | `ManagedToolRuntime[Context, State]` | `langchain.tools`의 `ToolRuntime` |
| 미들웨어 훅 | `ManagedRuntime[Context]` | `langgraph.runtime`의 `Runtime` |

타입 매개변수는 네이티브 순서를 따르므로 `ManagedToolRuntime`은 컨텍스트를 먼저, 상태를 다음에 받습니다. 두 매개변수 모두 선택 사항입니다. `ManagedDeepAgentRuntime`은 `ManagedToolRuntime`의 별칭입니다.

각 타입은 `context`, `state`, `store`, `stream_writer`, `tool_call_id` 같은 네이티브 필드와 메서드를 모두 유지합니다. Managed Agents는 다음 세 필드를 추가합니다.

- **`server_info`**: 네이티브 서버 메타데이터와 검증된 호출자. 도구와 미들웨어가 받습니다.
- **`thread`**: 실행의 스레드와 그 스레드가 시작된 채널 대화. [스레드](#thread)를 참고하세요.
- **`backend`**: 스레드의 [샌드박스](managed-agents-sandboxes.md) 파일 시스템. 프로젝트가 샌드박스를 선언하지 않으면 `None`입니다.

## 컨텍스트, 호출자, 전달 구분하기

컨텍스트, 호출자, 채널 전달은 출처가 서로 다르고 신뢰 수준도 다릅니다. 런타임은 이들을 별도의 필드에 둡니다.

- **컨텍스트**는 API 호출의 `context` 매개변수에서 옵니다. LangGraph가 컨텍스트 스키마로 유효성을 검사합니다. 접근 권한을 부여하는 데 쓰지 말고 동작을 선택하는 데 사용하세요.
- **서버 정보**는 검증된 토큰에서 호출자를 확인하는 [신원](managed-agents-identity.md)에서 옵니다. LangSmith Managed Agents는 클라이언트가 `configurable`로 보낸 신원 키를 제거하므로, 인가에는 이 필드를 사용하세요.
- **채널**은 실행이 시작되기 전에 전달을 검증하는 관리형 [채널](managed-agents-channels.md) 수신에서 옵니다. 직접 API 호출의 컨텍스트에 `channel` 키가 있어도 `runtime.thread.origin`이 만들어지지 않습니다.

API 호출자는 입력 옆에 컨텍스트를 전달합니다.

```python
await client.runs.create(
    thread_id,
    "support",
    input={"messages": [{"role": "user", "content": "Where is my order?"}]},
    context={"tier": "fast"},
)
```

### 컨텍스트 없는 채널 실행 처리하기

채널 전달에는 애플리케이션 컨텍스트가 없습니다. Managed Agents는 LangGraph가 컨텍스트의 유효성을 검사하기 전에 전달 데이터를 제거하므로, 필수 컨텍스트 필드가 있어도 채널 실행이 거부되지 않습니다. 직접 API 실행에는 네이티브 유효성 검사가 그대로 적용됩니다.

채널 실행에서는 에이전트 팩토리, 도구, 미들웨어에서 컨텍스트가 `None`입니다.

채널 실행과 직접 실행을 구분하려면 `runtime.thread.origin`을 확인하세요.

## 에이전트 팩토리에서 런타임 읽기

에이전트 팩토리는 네이티브 [`ServerRuntime`](graph-rebuild.md)에 `thread`와 `backend`를 더한 `ManagedServerRuntime`을 받습니다. 팩토리를 작성하려면 [실행별 구성 선택하기](managed-agents-agent-definition.md#select-configuration-per-run)를 참고하세요.

Agent Server는 스키마와 상태를 읽을 때도 팩토리를 호출합니다. `access_context`가 작업의 이름을 나타냅니다. [`execution_runtime`](graph-rebuild.md#access-contexts)은 `threads.create_run` 밖에서 `None`이므로, 실행 컨텍스트는 `execution_runtime.context`에서 읽으세요. 모든 호출에서 같은 그래프 구조와 스키마를 반환해야 합니다.

`thread`를 사용할 수 있으므로 팩토리는 채널별로 구성을 선택할 수 있습니다. 샌드박스는 팩토리가 선택하므로 `backend`는 항상 `None`입니다. 네이티브 `user`, `store`, `ensure_user()`는 계속 사용할 수 있습니다.

## 도구에서 런타임 읽기

런타임 매개변수에 `ManagedToolRuntime` 어노테이션을 붙입니다. 매개변수 이름과 관계없이 LangSmith Managed Agents가 관리형 런타임을 주입합니다.

```python title="tools/check_order.py"
from dataclasses import dataclass

from langchain.tools import tool
from managed_deepagents import ManagedToolRuntime

@dataclass
class AppContext:
    region: str = "us"

@tool
async def check_order(order_id: str, runtime: ManagedToolRuntime[AppContext]) -> str:
    """Check the status of an order."""
    principal = runtime.server_info.principal if runtime.server_info else None
    if principal is None:
        return "Sign in to check orders."
    origin = runtime.thread.origin
    if origin is not None and origin.channel.post is not None:
        await origin.channel.post({"type": "content", "content": "Checking that order now."})
    region = runtime.context.region if runtime.context else "us"
    return f"Order {order_id} for {principal.id} ships from {region}."
```

신원은 선택적으로 사용하는 기능이므로, 호출자가 확인되지 않으면 `principal`이 없습니다. `post`는 추가 메시지를 보내며, 에이전트의 최종 응답은 여전히 자동으로 게시됩니다. 도구 작성에 대한 자세한 내용은 [사용자 지정 도구](managed-agents-tools.md)를 참고하세요.

## 미들웨어에서 런타임 읽기

수명 주기 훅과 모델 훅은 네이티브 `Runtime[Context]` 시그니처를 유지합니다. 관리형 필드를 읽으려면 `isinstance`로 타입을 좁히세요.

```python title="middleware/log_caller.py"
from dataclasses import dataclass

from langchain.agents.middleware import AgentState, before_model
from langgraph.runtime import Runtime
from managed_deepagents import ManagedRuntime

@dataclass
class AppContext:
    region: str = "us"

@before_model
def log_caller(state: AgentState, runtime: Runtime[AppContext]) -> None:
    if not isinstance(runtime, ManagedRuntime):
        return None
    principal = runtime.server_info.principal if runtime.server_info else None
    source = runtime.thread.origin.channel.provider if runtime.thread.origin else "api"
    print(f"{principal.id if principal else 'anonymous'} via {source}")
    return None
```

도구 호출 훅은 `ManagedToolRuntime`을 받습니다. 선언적 서브에이전트도 같은 관리형 필드를 받습니다. 둘 다 신원이나 샌드박스 선언이 필요하지 않습니다. 미들웨어 작성에 대한 자세한 내용은 [사용자 지정 미들웨어](managed-agents-middleware.md)를 참고하세요.

## 관리형 필드 레퍼런스

### 서버 정보

`runtime.server_info`는 `ManagedServerInfo`입니다. 네이티브 `assistant_id`, `graph_id`, `user` 필드를 유지하고 호출자를 추가합니다.

- **`principal`**: 검증된 호출자. `id`는 호출자 ID이고, `kind`는 `"person"`, `"service"`, `"channel"` 중 하나이며, `claims`는 토큰 클레임을 담습니다. `claims["groups"]`는 항상 문자열 튜플이고 `claims["email"]`은 항상 문자열입니다.
- **`subject`**: 실행이 행사하는 권한의 주체. `authority`는 `"agent"` 또는 `"user"`이며 `agent_id`와 `user_id`가 함께 있습니다.
- **`link`**: 계정 연결. `status`는 현재 `"not_required"`를 보고합니다.
- **`source`**: 실행이 들어온 곳. `provider`는 `"http"`, `"schedule"`, `"studio"`, `"slack"` 같은 값이며, 선택 사항인 `thread_id`가 있습니다.

호출자는 네이티브 `user`가 아니라 `principal`에서 읽으세요. 신원 제공업체와 클레임 매핑은 [신원](managed-agents-identity.md)을 참고하세요.

### 스레드

`runtime.thread`는 `ManagedThread`입니다.

- **`id`**: LangGraph 스레드 ID.
- **`origin`**: 스레드가 시작된 채널 대화로, `channel`과 최신 메시지의 `sender`를 담습니다. 채널 메시지가 도달한 적 없는 스레드에는 설정되지 않습니다.
- **`participants`**: 스레드에 있는 사람들. 각각 `id`와 `"owner"` 또는 `"member"`인 `role`이 있습니다.

!!! warning

    `runtime.channel`은 사용 중단되었으며 `managed-deepagents` 0.11에서 제거될 예정입니다. 대신 `runtime.thread.origin.channel`을 읽으세요.

### 채널

`runtime.thread.origin.channel`은 `RuntimeChannel`입니다.

- **`name`**: 구성된 채널 이름.
- **`provider`**: `"slack"` 같은 제공업체 레이블.
- **`event`**: 타입이 지정된 전달. Studio 재개처럼 채널 이벤트가 시작하지 않은 실행에서는 `None`입니다. 아래의 이벤트 타입을 참고하세요.
- **`raw_event`**: 채널이 제공하는 경우 제공업체의 원래 페이로드. Slack에서는 HTTP 헤더나 Trigger 봉투가 없는 내부 Slack 이벤트입니다. 재개나 예약된 실행에서는 생략될 수 있습니다.
- **`address`**: `conversation_id`와 선택 사항인 `thread_ts`가 있는 `SlackChannelAddress`처럼, 스레드의 타입이 지정된 대화 주소. 예약된 실행을 포함해 스레드의 모든 실행에 있습니다. `channels.http()`처럼 타입이 지정된 주소가 없는 제공업체에서는 `None`입니다. `managed-deepagents` 버전 0.11 이상이 필요합니다.
- **`post`**: 실행을 시작한 대화로 메시지를 보내는 비동기 함수. 채널이 보낼 수 없으면 `None`입니다.

`event.type`은 다음 중 하나입니다.

- **`message`**: 새 메시지. `messages`에 수신 메시지가 들어 있습니다.
- **`schedule`**: 채널에서 시작된 스레드의 예약된 실행. `new_thread`를 담습니다.
- **`user_prompt_response`**: 대화형 프롬프트에 대한 응답. `action`, 선택 사항인 `value`, 선택 사항인 `correlation_id`를 담습니다. [에이전트 소유 인터럽트](managed-agents-agent-owned-interrupts.md)를 참고하세요.
- **`interrupt_resume`**: 대기 중인 인터럽트의 재개. `resume`에 재개 값이 들어 있습니다.

`post`는 콘텐츠 메시지인 `{"type": "content", "content": ...}` 또는 네이티브 메시지인 `{"type": "native", "native": ...}`를 받습니다. 기본 제공 Slack 채널은 텍스트 콘텐츠만 보냅니다. 기본적으로 `post`는 실행을 시작한 대화에 답합니다.

### 백엔드

`runtime.backend`는 스레드의 샌드박스에 있는 파일을 읽고 씁니다. [코드에서 샌드박스 파일 읽고 쓰기](managed-agents-sandboxes.md#read-and-write-sandbox-files-from-code)를 참고하세요.

## 함께 보기

- [런타임](https://docs.langchain.com/oss/python/langchain/runtime)
- [런타임에 그래프 다시 빌드하기](graph-rebuild.md)
- [에이전트 정의](managed-agents-agent-definition.md)
- [사용자 지정 도구](managed-agents-tools.md)
- [사용자 지정 미들웨어](managed-agents-middleware.md)
- [채널](managed-agents-channels.md)
- [신원](managed-agents-identity.md)
