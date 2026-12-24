<!-- 원문: https://docs.langchain.com/langsmith/server-mcp-elicitation | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# MCP를 통한 사람 개입(Human-in-the-loop)

Agent Server MCP 엔드포인트로 노출된 에이전트가 일시 중지되면 MCP 클라이언트에 입력을 요청한 다음, 답변으로 도구 호출을 재개합니다.

[MCP 엔드포인트](server-mcp.md)로 노출된 에이전트가 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출하면 [Agent Server](agent-server.md)는 [엘리시테이션(elicitation)](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation)으로 MCP 클라이언트에 답변을 요청합니다. 클라이언트가 답변하면 Agent Server가 에이전트를 재개합니다. 사람은 MCP 클라이언트를 떠나지 않고도 질문에 답하거나, 도구 호출을 검토하거나, 로그인 흐름을 완료할 수 있습니다. 대신 Agent Server API로 인터럽트에 답하려면 [서버 API를 사용한 사람 개입](add-human-in-the-loop.md)을 참고하세요.

!!! note

    MCP를 통한 사람 개입에는 `langgraph-api>=0.18.0`과, 프로토콜 리비전 `2026-07-28`을 사용하고 `elicitation` 기능을 선언하는 MCP 클라이언트가 필요합니다.

## 도구 호출을 일시 중지하고 재개하기

각 일시 중지는 클라이언트와 Agent Server 간의 왕복 한 번입니다.

1. 클라이언트가 도구를 호출합니다. Agent Server가 새 스레드에서 에이전트를 실행합니다.
2. 에이전트가 `interrupt()`를 호출합니다. 도구 호출은 `"resultType": "input_required"`를 반환하며, `inputRequests`에는 질문마다 `elicitation/create` 요청이 하나씩 들어 있고 불투명한 `requestState`가 함께 있습니다.
3. 클라이언트가 사용자에게 묻습니다. 그런 다음 같은 인수, 같은 키로 `inputResponses`에 담은 답변, 받은 `requestState`를 사용해 같은 도구를 다시 호출합니다.
4. Agent Server가 에이전트를 재개합니다. 결과는 새 `requestState`가 포함된 새 질문 라운드이거나 도구 결과입니다.

예를 들어 [엘리시테이션 요청 전달하기](#relay-elicitation-requests)의 `greeter` 에이전트는 이름을 묻습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "inputRequests": {
      "user_name": {
        "method": "elicitation/create",
        "params": {
          "message": "What is your name?",
          "mode": "form",
          "requestedSchema": {
            "properties": {
              "name": {
                "type": "string"
              }
            },
            "required": [
              "name"
            ],
            "type": "object"
          }
        }
      }
    },
    "requestState": "01a17b0e-645a-7262-9006-0c9a99e8410d.ZpGdPvXznSjaWLC1pzPMkfnCABBCtiZuYMjERmZUaDM",
    "resultType": "input_required",
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "LangGraph",
        "version": "0.18.0"
      }
    }
  }
}
```

클라이언트는 도구를 다시 호출해 답변합니다.

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "greeter",
    "arguments": {},
    "inputResponses": {
      "user_name": {
        "action": "accept",
        "content": {
          "name": "Ada"
        }
      }
    },
    "requestState": "01a17b0e-645a-7262-9006-0c9a99e8410d.ZpGdPvXznSjaWLC1pzPMkfnCABBCtiZuYMjERmZUaDM",
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {
        "elicitation": {
          "form": {}
        }
      }
    }
  }
}
```

도구 결과는 에이전트의 최종 출력을 JSON 텍스트로 나타낸 `{"greeting":"Hello, Ada!"}`입니다.

이 예제들은 요청 본문과 응답 본문을 보여 줍니다. `2026-07-28`에서 MCP 클라이언트는 `MCP-Protocol-Version: 2026-07-28` 헤더와, 본문과 일치하는 `Mcp-Method` 및 `Mcp-Name` 헤더도 보냅니다. 버전 헤더가 없으면 Agent Server는 요청이 이전 버전 클라이언트에서 온 것으로 처리합니다. 그러면 일시 중지는 [엘리시테이션을 지원하지 않는 클라이언트 지원하기](#support-clients-without-elicitation)에 설명된 오류 결과를 반환합니다.

Agent Server는 모든 라운드에 다음 규칙을 적용합니다.

- **여러 질문**: 병렬 노드 등에서 여러 인터럽트가 동시에 대기 중이면 Agent Server는 한 라운드에서 모두 묻습니다.
- **누락된 답변**: `inputResponses`에 질문에 대한 답변이 없으면 Agent Server는 같은 `requestState`로 같은 질문을 다시 묻습니다. 묻지 않은 질문에 대한 답변은 무시합니다.
- **첫 호출의 답변**: `requestState` 없이 첫 호출에서 보낸 답변은 첫 번째 질문 라운드에 대한 답변이 됩니다.
- **반복된 답변**: 클라이언트가 같은 답변을 두 번 이상 보내더라도 Agent Server는 에이전트를 한 번만 재개합니다.
- **유효하지 않은 답변**: 질문에 맞지 않는 답변은 JSON-RPC 오류 `-32602`와 HTTP 상태 400으로 실패합니다. 답변이 `requestState`와 함께 왔다면 라운드가 열린 상태로 유지되므로 클라이언트가 다시 답할 수 있습니다. `requestState`가 없는 첫 호출의 유효하지 않은 답변은 해당 호출의 스레드를 삭제하므로 클라이언트는 도구를 처음부터 다시 호출합니다.
- **유효하지 않은 상태**: 수정되었거나 다른 도구 이름 또는 다른 인수와 함께 보낸 `requestState`는 JSON-RPC 오류 `-32602`(`Invalid or expired requestState`)와 HTTP 상태 400으로 실패합니다.
- **런타임 컨텍스트**: 요청은 `arguments` 옆에 `context` 객체를 담을 수 있으며, 이는 에이전트의 [런타임 컨텍스트](https://docs.langchain.com/oss/python/langgraph/graph-api#runtime-context)가 됩니다. 요청이 라운드에 답하는 경우 재개된 실행은 그 요청의 `context`를 받습니다.
- **수명**: `requestState`가 없는 요청이 도구 호출을 완료하면 Agent Server는 스레드를 삭제합니다. `requestState`가 있는 요청이 완료하면 Agent Server는 스레드를 10분 동안 유지합니다. 그 시간 안에 마지막 답변을 다시 보내는 클라이언트는 같은 결과를 받습니다. 일시 중지된 상태로 남은 호출은 최신 질문 라운드로부터 24시간 뒤에 만료됩니다. [스레드 TTL 구성](configure-ttl.md#configuring-thread-and-checkpoint-ttl)의 `default_ttl`이 더 짧으면 두 시간 모두 짧아집니다.

## 텍스트 질문하기

인터럽트 값이 문자열이면 Agent Server는 텍스트 필드가 하나인 양식으로 묻습니다.

```python
from langgraph.graph import START, StateGraph
from langgraph.types import interrupt
from typing_extensions import TypedDict

class State(TypedDict, total=False):
    region: str

def choose_region(state: State) -> State:
    region = interrupt("Which region should the service deploy to?")
    return {"region": region}

graph = (
    StateGraph(State)
    .add_node(choose_region)
    .add_edge(START, "choose_region")
    .compile()
)
```

클라이언트는 `inputRequests`에서 다음 질문을 받습니다.

```json
{
  "answer-9ef115e0cbdb4042": {
    "method": "elicitation/create",
    "params": {
      "message": "Which region should the service deploy to?",
      "mode": "form",
      "requestedSchema": {
        "properties": {
          "response": {
            "type": "string"
          }
        },
        "required": [
          "response"
        ],
        "type": "object"
      }
    }
  }
}
```

클라이언트는 `{"action": "accept", "content": {"response": "eu-west-1"}}`처럼 `response` 필드에 답변하고, 에이전트는 문자열 `eu-west-1`로 재개됩니다. `decline`이나 `cancel` 답변은 도구 호출을 `The request for input was declined.` 또는 `The request for input was cancelled.`라는 오류 결과로 끝냅니다.

Agent Server는 질문에서 키를 도출하므로 클라이언트가 호출을 처음부터 다시 보내도 키가 같습니다. 대기 중인 두 인터럽트가 같은 텍스트 질문을 하면 답변 하나로 둘 다 재개됩니다.

## 타입이 지정된 입력 요청하기

구조화된 입력을 요청하려면 `interrupt()`에 [`response_schema`](https://docs.langchain.com/oss/python/langgraph/interrupts#define-an-interrupt-response-schema)를 전달하세요. 응답 스키마에는 `langgraph>=1.2.12`가 필요합니다. Agent Server는 스키마를 양식으로 바꾸고 각 답변을 스키마에 대조해 확인합니다. 스키마가 Pydantic 모델 같은 타입이면 에이전트가 재개되기 전에 LangGraph도 답변을 검증합니다.

```python
from typing import Literal

from langgraph.graph import START, StateGraph
from langgraph.types import interrupt
from pydantic import BaseModel, Field
from typing_extensions import TypedDict

class Deployment(BaseModel):
    region: Literal["us-east-1", "eu-west-1"]
    replicas: int = Field(ge=1, le=10)

class State(TypedDict, total=False):
    region: str
    replicas: int

def plan_deployment(state: State) -> State:
    deployment = interrupt(
        "Where should the service deploy?", response_schema=Deployment
    )
    return {"region": deployment.region, "replicas": deployment.replicas}

graph = (
    StateGraph(State)
    .add_node(plan_deployment)
    .add_edge(START, "plan_deployment")
    .compile()
)
```

클라이언트는 다음 질문을 받습니다.

```json
{
  "answer-8a201eb4b84bf9bc": {
    "method": "elicitation/create",
    "params": {
      "message": "Where should the service deploy?",
      "mode": "form",
      "requestedSchema": {
        "properties": {
          "region": {
            "enum": [
              "us-east-1",
              "eu-west-1"
            ],
            "title": "Region",
            "type": "string"
          },
          "replicas": {
            "maximum": 10,
            "minimum": 1,
            "title": "Replicas",
            "type": "integer"
          }
        },
        "required": [
          "region",
          "replicas"
        ],
        "type": "object"
      }
    }
  }
}
```

`{"region": "eu-west-1", "replicas": 3}` 같은 답변은 에이전트를 재개하고, 도구 결과는 `{"region":"eu-west-1","replicas":3}`입니다. `"replicas": 20`처럼 스키마를 벗어난 답변은 오류 `-32602`(`Form content does not match requestedSchema`)로 실패하며, 클라이언트는 다시 답할 수 있습니다. Pydantic 모델을 사용하면 `interrupt()`는 모델의 인스턴스를 반환합니다.

`int`처럼 스키마가 객체를 설명하지 않으면 양식에는 `response` 필드 하나가 있고 에이전트는 그 값으로 재개됩니다. 인터럽트 값이 문자열이 아니면 질문에 JSON으로 표시됩니다. 값이 문자열이 아니고 `response_schema`도 없는 인터럽트는 Agent Server가 물을 수 없습니다.

Agent Server는 MCP의 엘리시테이션 규칙을 따르는 양식 스키마를 받습니다.

- **필드**: 스키마는 평면 객체입니다. 각 프로퍼티는 문자열, 숫자, 정수, 불리언, 단일 선택 enum 또는 문자열 선택지의 다중 선택 배열입니다.
- **문자열 형식**: 문자열은 `email`, `uri`, `date`, `date-time` 형식을 사용할 수 있습니다.
- **필드 키워드**: 각 필드에는 `title`, `description`, `default`와 함께, 해당하는 경우 `minLength`, `maxLength`, `minimum`, `maximum`, `minItems`, `maxItems`를 지정할 수 있습니다. 필드가 `pattern`, `multipleOf`, Pydantic `gt`에서 나오는 `exclusiveMinimum` 같은 다른 키워드를 사용하는 질문은 Agent Server가 물을 수 없습니다.
- **크기**: 양식의 필드는 1~100개이며 스키마는 최대 1MiB입니다.
- **Pydantic 스키마**: Agent Server는 로컬 `$defs` 참조를 해석하고, 선택적 필드를 일반 필드로 바꾸며, 루트의 제목과 설명을 제거합니다.

Agent Server가 인터럽트를 유효한 질문으로 바꿀 수 없으면 도구 호출은 텍스트가 `This tool needs input that can't be asked over MCP`로 시작하는 오류 결과로 끝납니다.

양식에서 비밀번호, API 키, 액세스 토큰, 결제 자격 증명을 요청하지 마세요. MCP 명세에서 금지합니다. 대신 [사용자를 URL로 보내기](#send-the-user-to-a-url)에 설명된 대로 사용자를 페이지로 보내세요.

## 엘리시테이션 요청 전달하기

`type`이 `mcp_elicitation`인 인터럽트 값은 MCP 엘리시테이션 요청을 담습니다. Agent Server는 각 요청을 양식과 URL 규칙에 대조해 확인한 다음 클라이언트에 전달합니다. 다른 MCP 서버의 도구가 입력을 요청하면 [`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)와 LangChain JavaScript MCP 어댑터가 이 인터럽트를 발생시킵니다. 그러면 그런 도구를 사용하는 에이전트가 질문을 자신의 MCP 클라이언트에 전달합니다. 다음 `greeter` 에이전트처럼 에이전트가 직접 인터럽트를 발생시킬 수도 있습니다.

```python
from langgraph.graph import START, StateGraph
from langgraph.types import interrupt
from typing_extensions import TypedDict

class State(TypedDict, total=False):
    greeting: str

def ask_name(state: State) -> State:
    reply = interrupt(
        {
            "type": "mcp_elicitation",
            "requests": [
                {
                    "key": "user_name",
                    "message": "What is your name?",
                    "mode": "form",
                    "requested_schema": {
                        "type": "object",
                        "properties": {"name": {"type": "string"}},
                        "required": ["name"],
                    },
                }
            ],
        }
    )
    answer = reply["responses"]["user_name"]
    if answer["action"] != "accept":
        return {"greeting": "Hello, stranger!"}
    return {"greeting": f"Hello, {answer['content']['name']}!"}

graph = StateGraph(State).add_node(ask_name).add_edge(START, "ask_name").compile()
```

`requests`의 각 항목에는 다음 필드가 있습니다.

- **`key`**: 요청을 식별합니다. 답변은 이 키로 돌아옵니다.
- **`message`**: 사용자에게 표시할 질문.
- **`mode`**: `form` 또는 `url`.
- **`requested_schema`**: `mode`가 `form`일 때의 양식 스키마.
- **`url`**: `mode`가 `url`일 때 사용자를 보낼 페이지.

`requests`는 각 키를 해당 요청에 매핑하는 객체일 수도 있으며, 이때는 `requestedSchema`처럼 MCP가 사용하는 필드 이름을 씁니다. 이 형태에서 `mode`가 없는 요청은 양식입니다. LangChain JavaScript MCP 어댑터가 이 형태를 사용합니다. Agent Server는 `MCPAdapter`가 추가하는 `tool_name` 같은 인터럽트 값의 다른 키를 무시합니다.

에이전트는 요청마다 답변이 하나씩 있는 `{"responses": {key: answer}}`로 재개됩니다. 각 답변에는 `accept`, `decline`, `cancel` 중 하나인 `action`이 있고, 양식에 대한 `accept` 답변에는 `content`가 있습니다. Agent Server는 거절되거나 취소된 답변도 에이전트에 전달하므로 다음에 할 일은 에이전트가 결정합니다. 예제에서 질문을 거절하면 `Hello, stranger!`가 반환됩니다.

대기 중인 인터럽트가 하나뿐이면 클라이언트는 에이전트 자체의 키를 봅니다. 여러 개가 대기 중이면 Agent Server는 `<digest>.1/user_name`처럼 각 키 앞에 해당 인터럽트의 다이제스트를 붙입니다. 그러면 Agent Server는 같은 키를 사용하는 두 도구 호출을 별개의 질문으로 묻습니다. 에이전트는 여전히 자체 키로 답변을 받습니다.

### 사용자를 URL로 보내기

민감한 데이터가 MCP 클라이언트를 거치지 않도록 `"mode": "url"`을 사용해 사용자를 OAuth 동의 화면 같은 페이지로 보내세요.

```python
from langgraph.graph import START, StateGraph
from langgraph.types import interrupt
from typing_extensions import TypedDict

class State(TypedDict, total=False):
    status: str

def connect_calendar(state: State) -> State:
    reply = interrupt(
        {
            "type": "mcp_elicitation",
            "requests": [
                {
                    "key": "calendar_auth",
                    "message": "Connect your calendar to continue.",
                    "mode": "url",
                    "url": "https://example.com/oauth/calendar/start",
                }
            ],
        }
    )
    if reply["responses"]["calendar_auth"]["action"] != "accept":
        return {"status": "not connected"}
    return {"status": "connected"}

graph = (
    StateGraph(State)
    .add_node(connect_calendar)
    .add_edge(START, "connect_calendar")
    .compile()
)
```

클라이언트는 질문에서 URL을 받으며, Agent Server는 URL을 열지 않습니다.

```json
{
  "calendar_auth": {
    "method": "elicitation/create",
    "params": {
      "message": "Connect your calendar to continue.",
      "mode": "url",
      "url": "https://example.com/oauth/calendar/start"
    }
  }
}
```

`accept` 답변에는 `content`가 없습니다. 사용자가 해당 페이지에서 흐름을 마쳤음을 확인해 줍니다.

Agent Server는 URL이 다음 규칙을 충족할 때만 URL 질문을 합니다.

- **스킴**: HTTPS, 또는 `localhost`, `127.0.0.1`, `[::1]`에서의 HTTP.
- **호스트**: URL에 호스트가 지정되어 있습니다.
- **자격 증명**: URL에 사용자 이름이나 비밀번호가 없습니다.
- **길이**: URL은 최대 4,096자입니다.

클라이언트는 `elicitation` 기능의 `url` 모드를 선언해야 합니다. `form`만 선언하는 클라이언트의 경우 호출이 오류 `-32021`로 실패합니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32021,
    "message": "This tool asks for human input and needs url elicitation.",
    "data": {
      "requiredCapabilities": {
        "elicitation": {
          "url": {}
        }
      }
    }
  }
}
```

이후 라운드에 `url` 모드가 필요한 경우에도 호출은 같은 방식으로 실패합니다. 이때 Agent Server는 일시 중지된 호출을 24시간이 아니라 10분 동안 유지합니다. 그 시간 안에 클라이언트는 `url`을 선언하고 같은 답변과 `requestState`를 다시 보내 URL 질문을 받을 수 있습니다.

## 도구 호출 검토하기

[`HumanInTheLoopMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/human_in_the_loop/HumanInTheLoopMiddleware)로 만든 에이전트가 검토를 위해 일시 중지되면 Agent Server는 도구 호출마다 질문을 하나씩 합니다. 두 [인터럽트 모드](https://docs.langchain.com/oss/python/langchain/human-in-the-loop#set-the-interrupt-mode)인 기본값 배치 모드와 호출별 모드 모두 Python과 JavaScript에서 동작합니다. 호출별 모드는 Python에서 `langchain>=1.4.6`과 `interrupt_mode="per_call"`이 필요합니다. JavaScript에서는 `langchain` 패키지 1.5.18 이상과 `interruptMode: "per_call"`이 필요합니다.

질문의 메시지는 호출에 대한 미들웨어의 설명이며, 호출에 설명이 없으면 `Run <tool>?`입니다. 양식에는 다음 필드가 있습니다.

- **`decision`**: 필수. 호출이 허용하는 결정 중 하나이며 각각 제목이 있습니다.
- **`message`**: 거부 이유 또는 도구 대신 보낼 답변. 호출이 `reject`나 `respond`를 허용할 때 있습니다.
- **`args`**: 도구를 실행할 인수. 문자열에 담긴 JSON 객체이며 모델이 선택한 인수로 미리 채워집니다. 호출이 `edit`를 허용할 때 있습니다.

예를 들어 에이전트가 `to`를 `ada@example.com`으로, `subject`를 `Launch`로 설정해 `send_email`을 제안하면 클라이언트는 다음 질문을 받습니다.

```json
{
  "review-7c69d526bcc899c4.1": {
    "method": "elicitation/create",
    "params": {
      "message": "Tool execution requires approval\n\nTool: send_email\nArgs: {'to': 'ada@example.com', 'subject': 'Launch'}",
      "mode": "form",
      "requestedSchema": {
        "properties": {
          "decision": {
            "type": "string",
            "title": "Decision",
            "oneOf": [
              {
                "const": "approve",
                "title": "Approve"
              },
              {
                "const": "edit",
                "title": "Edit the arguments"
              },
              {
                "const": "reject",
                "title": "Reject"
              },
              {
                "const": "respond",
                "title": "Answer for the tool"
              }
            ]
          },
          "message": {
            "type": "string",
            "title": "Message",
            "description": "Why you reject the call, or the answer to send in its place"
          },
          "args": {
            "type": "string",
            "title": "Arguments",
            "description": "The arguments to run the tool with, as a JSON object",
            "default": "{\"to\":\"ada@example.com\",\"subject\":\"Launch\"}"
          }
        },
        "required": [
          "decision"
        ],
        "type": "object"
      }
    }
  }
}
```

Agent Server는 각 답변을 미들웨어의 결정으로 바꿉니다.

| 답변 | 결정 |
| --- | --- |
| `approve` | `{"type": "approve"}` |
| `reject` | `{"type": "reject", "message": ...}`. 메시지가 비어 있으면 생략됩니다 |
| `respond` | `{"type": "respond", "message": ...}`. 메시지가 필요합니다. |
| `edit` | `{"type": "edit", "edited_action": {"name": ..., "args": ...}}`. 검토한 도구의 이름이 들어갑니다. 배치 모드에서 JavaScript 미들웨어는 `editedAction`을 받습니다. |
| `decline` 동작 | 호출이 `reject`를 허용하면 거부 |

편집으로는 인수를 변경할 수 있지만 도구는 변경할 수 없습니다. `cancel` 답변이나, `reject`를 허용하지 않는 호출에 대한 `decline` 답변은 도구 호출을 오류 결과로 끝냅니다.

다음 답변은 오류 `-32602`로 실패하며 클라이언트는 다시 답할 수 있습니다.

- JSON 객체가 아닌 인수
- 메시지가 없는 `respond` 결정
- 호출이 허용하지 않는 결정

배치 모드에서 Agent Server는 편집된 인수가 JSON 객체인지만 확인합니다. 모델이 직접 한 호출과 마찬가지로 도구가 실행될 때 인수를 확인합니다.

호출별 모드에서는 인터럽트의 `response_schema`에 호출이 허용하는 결정과, 도구가 선언한 경우 인수 타입이 나열됩니다. Agent Server는 에이전트가 재개되기 전에 각 결정을 그 스키마에 대조해 확인합니다. 도구의 인수 타입을 어기는 편집은 `The decision does not fit the tool: "subject" is a required property` 같은 오류 `-32602`로 실패하며 어떤 도구도 실행되지 않습니다. Agent Server는 그 스키마의 참조를 절대 가져오지 않습니다. 스키마가 외부 문서를 참조하면 Agent Server는 확인 없이 질문합니다.

두 호출의 도구와 인수가 같더라도 각 도구 호출에는 자체 질문이 있습니다. 호출의 인수가 너무 커서 양식에 미리 채울 수 없으면 Agent Server는 `edit` 선택지 없이 질문합니다. 이때 `edit`만 허용하는 호출에 대해서는 물을 수 없습니다.

검토 결정에 대한 자세한 내용은 [사람 개입](https://docs.langchain.com/oss/python/langchain/human-in-the-loop)을 참고하세요.

## 엘리시테이션을 지원하지 않는 클라이언트 지원하기

엘리시테이션을 할 수 없는 클라이언트는 도구가 일시 중지될 때 명시적인 오류를 받습니다.

- **`elicitation` 기능이 없는 `2026-07-28` 클라이언트**: 호출이 JSON-RPC 오류 `-32021`(`This tool asks for human input and needs form elicitation.`)과 HTTP 상태 400으로 실패합니다. `data.requiredCapabilities`에는 `{"elicitation": {"form": {}}}`처럼 라운드에 필요한 모든 모드가 나열됩니다. 모드 없이 `elicitation`을 선언하는 클라이언트는 `form`을 지원합니다.
- **`2025-11-25` 이하의 클라이언트**: 도구가 오류 결과를 반환합니다. 첫 번째 텍스트 블록은 `This tool paused to ask for human input, and this client can't answer it.`이고, 두 번째 블록은 대기 중인 인터럽트를 JSON으로 나열합니다.
- **스레드를 유지할 수 없는 호출**: 도구가 첫 번째 텍스트 블록이 `This tool paused to ask for human input, and this call can't be resumed.`인 오류 결과를 반환합니다. 배포에서 스레드를 비활성화한 경우에 발생합니다. [사용자 지정 인증](custom-auth.md) 핸들러가 호출자에게 호출의 스레드를 만들거나 업데이트하도록 허용하지 않는 경우에도 발생합니다.

Agent Server는 `interrupt_before`나 `interrupt_after`로 설정한 정적 중단점에서 멈춘 그래프를 재개할 수 없습니다. 엘리시테이션을 할 수 있는 클라이언트의 경우 도구 호출은 오류 결과로 끝납니다. 다른 클라이언트는 중단점에서의 그래프 상태를 일반 도구 결과로 받습니다.

## LangChain 에이전트에서 답변하기

`langchain[mcp]>=1.4.0`의 `MCPAdapter`를 통해 도구를 호출하는 에이전트는 `mcp_elicitation` 인터럽트로 일시 중지되고 사용자의 답변으로 재개됩니다. JavaScript에서는 `@langchain/mcp-adapters` 2.0.0 이상이 같은 일을 합니다. 클라이언트 코드는 [엘리시테이션](https://docs.langchain.com/oss/python/langchain/mcp/tools#elicitation)을 참고하세요.

답변할 때마다 어댑터는 `requestState` 없이 도구를 처음부터 다시 호출합니다. Agent Server가 이전 질문을 다시 하면 어댑터는 같은 키로 저장된 답변으로 응답합니다. 이때 해당 라운드의 새 `requestState`를 보냅니다. 도구 뒤의 에이전트는 각 질문까지 다시 실행되고, 이전 시도의 스레드는 만료될 때까지 일시 중지된 상태로 남습니다.

이 재생이 동작하는 이유는 Agent Server가 각 키를 질문에서 도출하기 때문입니다. 재실행이 다른 질문을 하면 키가 바뀌고 어댑터는 오류를 발생시킵니다. 예를 들어 도구 뒤의 모델이 다른 인수를 제안하면 검토 질문이 바뀝니다. 질문은 비용이 큰 작업이나 부수 효과보다 앞에 두세요.

재실행이 질문을 하지 않으면 도구 호출은 저장된 답변 없이 완료되고 어댑터는 오류를 발생시키지 않습니다. 예를 들어 도구 뒤의 모델이 사용자가 승인한 호출을 건너뛸 수 있습니다.

## 일시 중지된 호출 보호하기

Agent Server는 일시 중지된 호출을 다음과 같이 보호합니다.

- **바인딩된 상태**: `requestState`는 이를 만든 호출의 에이전트, 도구 이름, 인수에 대해서만 동작합니다.
- **인가**: Agent Server는 [사용자 지정 인증](custom-auth.md) 핸들러를 통해 호출자로서 일시 중지된 스레드를 읽습니다. 다른 사용자의 `requestState`는 오류 `-32602`로 실패합니다.
- **저장된 값**: 스레드에는 `requestState`에 있는 토큰의 키 기반 해시만 저장되므로 스레드 메타데이터를 읽어도 사용할 수 있는 값이 드러나지 않습니다.

## 함께 보기

- [Agent Server의 MCP 엔드포인트](server-mcp.md)
- [서버 API를 사용한 사람 개입](add-human-in-the-loop.md)
- [인터럽트](https://docs.langchain.com/oss/python/langgraph/interrupts)
- [사람 개입](https://docs.langchain.com/oss/python/langchain/human-in-the-loop)
- [LangChain MCP 도구의 엘리시테이션](https://docs.langchain.com/oss/python/langchain/mcp/tools#elicitation)
