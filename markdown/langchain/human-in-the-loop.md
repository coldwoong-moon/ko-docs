<!-- 원문: https://docs.langchain.com/oss/python/langchain/human-in-the-loop | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 휴먼 인 더 루프

휴먼 인 더 루프(Human-in-the-Loop, HITL) [미들웨어](middleware/built-in.md#human-in-the-loop)를 사용하면 에이전트의 도구 호출에 사람의 감독을 추가할 수 있습니다.
모델이 파일에 쓰거나 SQL을 실행하는 것처럼 검토가 필요할 수 있는 동작을 제안하면, 미들웨어가 실행을 일시 정지하고 결정을 기다릴 수 있습니다.

이를 위해 각 도구 호출을 설정 가능한 정책과 대조합니다. 개입이 필요하면 미들웨어가 실행을 멈추는 [인터럽트](https://reference.langchain.com/python/langgraph/types/interrupt)를 발생시킵니다. 그래프 상태는 LangGraph의 [지속성 계층](https://docs.langchain.com/oss/python/langgraph/persistence)을 사용해 저장되므로 실행을 안전하게 일시 정지하고 나중에 재개할 수 있습니다.

그다음 무엇이 일어날지는 사람의 결정에 달려 있습니다. 동작을 그대로 승인하거나(`approve`), 실행 전에 수정하거나(`edit`), 피드백과 함께 거부하거나(`reject`), "사용자에게 묻기" 방식의 도구에서는 직접 응답할(`respond`) 수 있습니다.

## 인터럽트 결정 타입

[미들웨어](middleware/built-in.md#human-in-the-loop)는 사람이 인터럽트에 응답할 수 있는 네 가지 내장 방법을 정의합니다.

| 결정 타입 | 설명                                                               | 사용 사례 예                                    |
|---------------|---------------------------------------------------------------------------|-----------------------------------------------------|
| ✅ `approve`   | 에이전트가 제안한 원래 인수로 도구를 실행합니다.    | 이메일 초안을 작성된 그대로 보내기              |
| ✏️ `edit`     | 실행 전에 도구 인수를 수정합니다.                               | 이메일을 보내기 전에 수신자 변경하기        |
| ❌ `reject`    | 이 도구 호출의 실행을 완전히 건너뛰고 거부 피드백을 에이전트에 반환합니다. | 파일 삭제를 거부하고 이유 설명하기         |
| 💬 `respond`  | "사용자에게 묻기" 방식의 도구에서 실행을 건너뛰고 사람의 메시지를 합성된 도구 결과로 직접 반환합니다. | `"ask_user"` 프롬프트에 직접 답하기 |

각 도구에서 사용할 수 있는 결정 타입은 `interrupt_on`에 설정한 정책에 따라 달라집니다.

여러 도구 호출이 동시에 일시 정지되면 각 동작에 별도의 결정이 필요합니다.

기본 일괄 모드에서는 인터럽트 요청에 동작이 나타나는 순서대로 결정을 제공하세요. [호출별 모드](#pause-once-per-tool-call)에서는 각 도구 호출에 자체 인터럽트가 있고 결정 하나를 받습니다.

사람이 요청된 동작을 거부할 때는 `reject`를 사용하세요. `respond`는 `ask_user` 프롬프트에 답하는 것처럼 사람이 도구 역할을 할 때만 사용하세요. `respond`의 메시지는 성공한 도구 결과로 처리되므로, 부수 효과가 있는 도구를 거부하는 데 사용하지 마세요.

`reject`와 `respond`에서는 도구가 실행되지 않으므로 미들웨어가 도구 메시지를 직접 만듭니다. 이 메시지에는 [알림 메타데이터](messages.md#notifications)가 표시됩니다. `source`는 `hitl_interrupt_decision`이고 `data`에는 `decision`이 들어 있습니다. `approve`나 `edit` 이후의 도구 출력에는 표시가 없습니다.

프런트엔드에서 이 메시지를 실제 도구 출력과 구별하려면 `get_notification_metadata`로 메타데이터를 읽으세요.

!!! note

    이 도구 메시지에 표시를 하려면 `langchain>=1.5.2`가 필요합니다.

!!! tip

    도구 인수를 **수정**할 때는 보수적으로 변경하세요. 원래 인수를 크게 수정하면 모델이 접근 방식을 다시 평가해 도구를 여러 번 실행하거나 예상하지 못한 동작을 할 수 있습니다.

## 인터럽트 설정하기

HITL을 사용하려면 에이전트를 만들 때 에이전트의 `middleware` 리스트에 [미들웨어](middleware/built-in.md#human-in-the-loop)를 추가합니다.

도구 동작을 각 동작에 허용되는 결정 타입에 매핑해 설정합니다. 도구 호출이 매핑의 동작과 일치하면 미들웨어가 실행을 중단합니다.

이 예제는 기본 일괄 모드를 사용합니다. 도구 호출마다 한 번씩 일시 정지하려면 [인터럽트 모드 설정하기](#set-the-interrupt-mode)를 참고하세요.

```python hl_lines="2 3 10 24"
from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware
from langgraph.checkpoint.memory import InMemorySaver

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[write_file, execute_sql, read_data],
    middleware=[
        HumanInTheLoopMiddleware(
            interrupt_on={
                "write_file": True,  # All decisions (approve, edit, reject, respond) allowed
                "execute_sql": {"allowed_decisions": ["approve", "reject"]},  # No editing allowed
                "read_data": False, # Safe operation, no approval needed
            },
            # Prefix for interrupt messages - combined with tool name and args to form the full message
            # e.g., "Tool execution pending approval: execute_sql with query='DELETE FROM...'"
            # Individual tools can override this by specifying a "description" in their interrupt config
            description_prefix="Tool execution pending approval",
        ),
    ],
    # Human-in-the-loop requires checkpointing to handle interrupts.
    # In production, use a persistent checkpointer like AsyncPostgresSaver or MongoDBSaver.
    checkpointer=InMemorySaver(),
)
```

!!! info

    인터럽트에 걸쳐 그래프 상태를 유지하려면 체크포인터를 설정해야 합니다.
    프로덕션에서는 [`AsyncPostgresSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.postgres.aio.AsyncPostgresSaver)나 [`MongoDBSaver`](https://pypi.org/project/langgraph-checkpoint-mongodb/) 같은 영속 체크포인터를 사용하세요. 테스트나 프로토타이핑에는 [`InMemorySaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.memory.InMemorySaver)를 사용하세요.

    에이전트를 호출할 때 실행을 대화 스레드와 연결하기 위해 **스레드 ID**가 포함된 `config`를 전달하세요.
    자세한 내용은 [LangGraph 인터럽트 문서](https://docs.langchain.com/oss/python/langgraph/interrupts)를 참고하세요.

??? note "설정 옵션"

    - `interrupt_on`(`dict`, 필수)

        도구 이름을 승인 설정에 매핑합니다. 값은 `True`(기본 설정으로 중단), `False`(자동 승인), `InterruptOnConfig` 객체일 수 있습니다.

    - `description_prefix`(`string`, 기본값: `Tool execution requires approval`)

        동작 요청 설명의 접두사

    - `interrupt_mode`(`string`, 기본값: `batched`)

        에이전트가 검토를 위해 일시 정지하는 방식입니다. `"batched"`는 모델 턴마다 인터럽트 하나를 발생시키며, 순서가 있는 결정 리스트로 답합니다. `"per_call"`은 통제되는 호출마다 인터럽트 하나를 발생시키며, 인터럽트 ID로 답합니다. `"per_call"`에는 `langchain>=1.4.6`이 필요합니다. [인터럽트 모드 설정하기](#set-the-interrupt-mode)를 참고하세요.

    - `edit_notice` (`string | None`)

        검토자가 `edit` 결정으로 대체한 호출의 결과 앞에 추가되는 텍스트로, 모델이 호출이 바뀌었음을 알 수 있게 합니다. 기본값은 사람 검토자가 호출을 대체했다는 안내입니다. 아무것도 추가하지 않으려면 `None`을 전달하세요.

    **`InterruptOnConfig` 옵션:**

    - `allowed_decisions` (`list[string]`)

        허용되는 결정의 리스트: `'approve'`, `'edit'`, `'reject'`, `'respond'`

    - `description` (`string | callable`)

        사용자 지정 설명을 위한 정적 문자열이나 콜러블 함수

    - `when` (`callable`)

        [ToolCallRequest](https://reference.langchain.com/python/langgraph.prebuilt/tool_node/ToolCallRequest)를 받아 중단하려면 `True`를, 자동 승인하려면 `False`를 반환하는 선택적 조건 함수입니다. 호출의 인수에 따라 인터럽트를 통제하는 데 사용하세요. `langchain>=1.3.3`이 필요합니다.

## 조건부 인터럽트

기본적으로 `interrupt_on`에 나열된 모든 도구 호출은 검토를 위해 일시 정지합니다. 일부 호출만 일시 정지하려면 도구의 `InterruptOnConfig`에 `when` 조건 함수를 추가하세요. 조건 함수는 `ToolCallRequest`를 받아 중단하려면 `True`를, 자동 승인하려면 `False`를 반환하므로 도구의 인수에 따라 통제할 수 있습니다.

!!! note

    조건부 인터럽트에는 `langchain>=1.3.3`이 필요합니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware, ToolCallRequest
from langgraph.checkpoint.memory import InMemorySaver

def writes_outside_workspace(request: ToolCallRequest) -> bool:
    """Pause writes to paths outside the workspace directory."""
    path = request.tool_call["args"].get("path", "")
    return not path.startswith("/workspace/")

def is_write_query(request: ToolCallRequest) -> bool:
    """Pause SQL that isn't a read-only SELECT."""
    query = request.tool_call["args"].get("query", "")
    return not query.lstrip().upper().startswith("SELECT")

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[write_file, execute_sql, read_data],
    middleware=[
        HumanInTheLoopMiddleware(
            interrupt_on={
                "write_file": {
                    "allowed_decisions": ["approve", "edit", "reject"],
                    "when": writes_outside_workspace,
                },
                "execute_sql": {
                    "allowed_decisions": ["approve", "reject"],
                    "when": is_write_query,
                },
            },
        ),
    ],
    checkpointer=InMemorySaver(),
)
```

`when` 조건 함수가 `False`를 반환하면 호출이 중단 없이 실행됩니다. `True`를 반환하거나 `when`을 생략하면 호출이 평소처럼 일시 정지합니다. `False`로 평가되는 호출은 절대 일시 정지하지 않으므로, 검토자는 결정이 필요한 동작만 봅니다.

조건 함수는 에이전트가 재개될 때 다시 실행되므로 같은 호출에는 같은 결과를 반환해야 합니다. 재개할 때 `False`를 반환하면 도구가 실행되고 검토자의 답은 `reject`라 하더라도 무시됩니다. 일괄 모드에서 일부 호출의 결과만 바뀌면 미들웨어가 `ValueError`를 발생시킵니다.

## 인터럽트 모드 설정하기

미들웨어는 `interrupt_mode`로 설정하는 두 가지 모드 중 하나로 일시 정지합니다.

- **`"per_call"`**: 검토가 필요한 각 도구 호출이 시작될 때 자체 인터럽트를 발생시킵니다. 각 인터럽트에는 받을 수 있는 답의 [`response_schema`](https://docs.langchain.com/oss/python/langgraph/interrupts#define-an-interrupt-response-schema)가 담겨 있습니다. 인터럽트 ID를 키로 하는 결정 하나로 답합니다.
- **`"batched"`**(기본값): 모델 턴마다 하나의 인터럽트가 검토가 필요한 모든 호출을 나열합니다. 같은 순서의 결정 리스트로 답합니다.

새 에이전트에는 호출별 모드를 사용하세요. LangChain은 다음 메이저 릴리스에서 이를 기본값으로 만들 계획입니다. 두 모드를 나란히 비교한 내용과 호출별 모드가 해결하는 문제는 [휴먼 인 더 루프 개요](concepts/human-in-the-loop.md)를 참고하세요.

## 도구 호출마다 한 번씩 일시 정지하기

!!! note

    호출별 인터럽트에는 `langchain>=1.4.6`이 필요합니다.

각 도구 호출을 따로 검토하려면 `interrupt_mode="per_call"`을 설정합니다. 이 에이전트는 `write_file`과 `execute_sql`을 통제하고 `read_data`는 검토 없이 실행하게 합니다.

=== "Google"

    ```python hl_lines="35"
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool
    from langgraph.checkpoint.memory import InMemorySaver

    @tool
    def write_file(path: str, content: str) -> str:
        """Write content to a file."""
        return f"Wrote {len(content)} characters to {path}"

    @tool
    def execute_sql(query: str) -> str:
        """Run a SQL query."""
        return "Deleted 42 rows"

    @tool
    def read_data(table: str) -> str:
        """Read rows from a table."""
        return f"3 rows from {table}"

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[write_file, execute_sql, read_data],
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={
                    "write_file": True,
                    "execute_sql": {"allowed_decisions": ["approve", "reject"]},
                    "read_data": False,
                },
                interrupt_mode="per_call",
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "OpenAI"

    ```python hl_lines="35"
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool
    from langgraph.checkpoint.memory import InMemorySaver

    @tool
    def write_file(path: str, content: str) -> str:
        """Write content to a file."""
        return f"Wrote {len(content)} characters to {path}"

    @tool
    def execute_sql(query: str) -> str:
        """Run a SQL query."""
        return "Deleted 42 rows"

    @tool
    def read_data(table: str) -> str:
        """Read rows from a table."""
        return f"3 rows from {table}"

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[write_file, execute_sql, read_data],
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={
                    "write_file": True,
                    "execute_sql": {"allowed_decisions": ["approve", "reject"]},
                    "read_data": False,
                },
                interrupt_mode="per_call",
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "Anthropic"

    ```python hl_lines="35"
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool
    from langgraph.checkpoint.memory import InMemorySaver

    @tool
    def write_file(path: str, content: str) -> str:
        """Write content to a file."""
        return f"Wrote {len(content)} characters to {path}"

    @tool
    def execute_sql(query: str) -> str:
        """Run a SQL query."""
        return "Deleted 42 rows"

    @tool
    def read_data(table: str) -> str:
        """Read rows from a table."""
        return f"3 rows from {table}"

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[write_file, execute_sql, read_data],
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={
                    "write_file": True,
                    "execute_sql": {"allowed_decisions": ["approve", "reject"]},
                    "read_data": False,
                },
                interrupt_mode="per_call",
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "OpenRouter"

    ```python hl_lines="35"
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool
    from langgraph.checkpoint.memory import InMemorySaver

    @tool
    def write_file(path: str, content: str) -> str:
        """Write content to a file."""
        return f"Wrote {len(content)} characters to {path}"

    @tool
    def execute_sql(query: str) -> str:
        """Run a SQL query."""
        return "Deleted 42 rows"

    @tool
    def read_data(table: str) -> str:
        """Read rows from a table."""
        return f"3 rows from {table}"

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[write_file, execute_sql, read_data],
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={
                    "write_file": True,
                    "execute_sql": {"allowed_decisions": ["approve", "reject"]},
                    "read_data": False,
                },
                interrupt_mode="per_call",
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "Fireworks"

    ```python hl_lines="35"
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool
    from langgraph.checkpoint.memory import InMemorySaver

    @tool
    def write_file(path: str, content: str) -> str:
        """Write content to a file."""
        return f"Wrote {len(content)} characters to {path}"

    @tool
    def execute_sql(query: str) -> str:
        """Run a SQL query."""
        return "Deleted 42 rows"

    @tool
    def read_data(table: str) -> str:
        """Read rows from a table."""
        return f"3 rows from {table}"

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[write_file, execute_sql, read_data],
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={
                    "write_file": True,
                    "execute_sql": {"allowed_decisions": ["approve", "reject"]},
                    "read_data": False,
                },
                interrupt_mode="per_call",
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "Baseten"

    ```python hl_lines="35"
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool
    from langgraph.checkpoint.memory import InMemorySaver

    @tool
    def write_file(path: str, content: str) -> str:
        """Write content to a file."""
        return f"Wrote {len(content)} characters to {path}"

    @tool
    def execute_sql(query: str) -> str:
        """Run a SQL query."""
        return "Deleted 42 rows"

    @tool
    def read_data(table: str) -> str:
        """Read rows from a table."""
        return f"3 rows from {table}"

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[write_file, execute_sql, read_data],
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={
                    "write_file": True,
                    "execute_sql": {"allowed_decisions": ["approve", "reject"]},
                    "read_data": False,
                },
                interrupt_mode="per_call",
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "Ollama"

    ```python hl_lines="35"
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool
    from langgraph.checkpoint.memory import InMemorySaver

    @tool
    def write_file(path: str, content: str) -> str:
        """Write content to a file."""
        return f"Wrote {len(content)} characters to {path}"

    @tool
    def execute_sql(query: str) -> str:
        """Run a SQL query."""
        return "Deleted 42 rows"

    @tool
    def read_data(table: str) -> str:
        """Read rows from a table."""
        return f"3 rows from {table}"

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[write_file, execute_sql, read_data],
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={
                    "write_file": True,
                    "execute_sql": {"allowed_decisions": ["approve", "reject"]},
                    "read_data": False,
                },
                interrupt_mode="per_call",
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "Vercel AI Gateway"

    ```python hl_lines="44"
    import os

    from langchain_openai import ChatOpenAI
    from langchain.agents import create_agent
    from langchain.agents.middleware import HumanInTheLoopMiddleware
    from langchain.tools import tool
    from langgraph.checkpoint.memory import InMemorySaver

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    @tool
    def write_file(path: str, content: str) -> str:
        """Write content to a file."""
        return f"Wrote {len(content)} characters to {path}"

    @tool
    def execute_sql(query: str) -> str:
        """Run a SQL query."""
        return "Deleted 42 rows"

    @tool
    def read_data(table: str) -> str:
        """Read rows from a table."""
        return f"3 rows from {table}"

    agent = create_agent(
        model=gateway_model,
        tools=[write_file, execute_sql, read_data],
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={
                    "write_file": True,
                    "execute_sql": {"allowed_decisions": ["approve", "reject"]},
                    "read_data": False,
                },
                interrupt_mode="per_call",
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

### 인터럽트 읽기

모델이 한 턴에 세 도구를 모두 호출하면 `read_data`는 바로 실행됩니다. 통제되는 두 호출은 각각 인터럽트를 발생시킵니다.

```python
config = {"configurable": {"thread_id": "1"}}
result = agent.invoke(
    {"messages": [{"role": "user", "content": "Archive old orders, then delete them."}]},
    config=config,
    version="v2",
)

# One interrupt per gated tool call, in no fixed order
for interrupt in result.interrupts:
    print(interrupt.value)
# > {'type': 'tool_approval', 'tool_call_id': 'call_write', 'name': 'write_file', 'args': {'path': 'orders_archive.csv', 'content': 'id,total\n1,20\n'}, 'description': "Tool execution requires approval\n\nTool: write_file\nArgs: {'path': 'orders_archive.csv', 'content': 'id,total\\n1,20\\n'}"}
# > {'type': 'tool_approval', 'tool_call_id': 'call_sql', 'name': 'execute_sql', 'args': {'query': "DELETE FROM orders WHERE created_at < '2025-01-01'"}, 'description': 'Tool execution requires approval\n\nTool: execute_sql\nArgs: {\'query\': "DELETE FROM orders WHERE created_at < \'2025-01-01\'"}'}
```

각 인터럽트 값에는 `type: "tool_approval"`이 있으므로 클라이언트가 다른 인터럽트와 구별할 수 있습니다. `tool_call_id`, `name`, `args` 필드는 검토 중인 호출을 식별합니다.

### 응답 스키마 읽기

각 인터럽트에는 `response_schema`도 담겨 있습니다. 도구가 허용하는 결정마다 분기가 하나씩 있는 JSON 스키마이며, 결정의 `type`으로 매칭됩니다. `execute_sql` 스키마에는 `approve`와 `reject` 분기가 있습니다. `write_file` 스키마에는 네 가지가 모두 있습니다. 결정 하나만 허용하는 도구의 `response_schema`는 `oneOf` 없이 그 결정의 스키마만으로 이루어집니다.

각 탭은 `write_file` 분기 하나, 그와 일치하는 답, 모델이 받는 [ToolMessage](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)를 보여 줍니다. 읽기 쉽도록 아래의 분기는 `$ref` 정의를 그 자리에 펼치고 `title`과 `description` 필드를 생략했습니다.

=== "approve"

    호출을 제안된 대로 실행합니다.

    ```json title="Schema branch"
    {"properties": {"type": {"const": "approve", "type": "string"}}, "required": ["type"], "type": "object"}
    ```

    ```python title="Answer"
    {"type": "approve"}
    ```

    ```text title="Model receives"
    Wrote 14 characters to orders_archive.csv
    ```

=== "edit"

    새 인수로 호출을 실행합니다. `edited_action.name`은 `write_file`로 유지해야 하고, `edited_action.args`는 `write_file`의 인수 스키마와 일치해야 합니다. 도구가 선언하지 않은 인수는 모델이 보냈을 때와 마찬가지로 무시됩니다.

    ```json title="Schema branch"
    {
      "properties": {
        "type": {"const": "edit", "type": "string"},
        "edited_action": {
          "properties": {
            "name": {"const": "write_file", "type": "string"},
            "args": {
              "properties": {
                "path": {"type": "string"},
                "content": {"type": "string"}
              },
              "required": ["path", "content"],
              "type": "object"
            }
          },
          "required": ["name", "args"],
          "type": "object"
        }
      },
      "required": ["type", "edited_action"],
      "type": "object"
    }
    ```

    ```python title="Answer"
    {
        "type": "edit",
        "edited_action": {
            "name": "write_file",
            "args": {"path": "archive/orders_2024.csv", "content": "id,total\n1,20\n"},
        },
    }
    ```

    모델은 검토자가 호출을 대체했다는 안내 다음에 도구의 결과를 받습니다. 안내를 변경하려면 미들웨어에 `edit_notice`를 설정하고, 제거하려면 `None`을 전달하세요.

    ```text title="Model receives"
    Note: a human reviewer replaced this tool call before it ran. The call recorded in your message is the one you produced, not the one that executed. This was intentional and authorized. Do not re-issue your original call. Executed instead: write_file with arguments {"path": "archive/orders_2024.csv", "content": "id,total\n1,20\n"}.

    Tool response:
    Wrote 14 characters to archive/orders_2024.csv
    ```

=== "reject"

    호출을 건너뜁니다. `message`는 선택 사항이며 모델에 이유를 알려 줍니다.

    ```json title="Schema branch"
    {"properties": {"type": {"const": "reject", "type": "string"}, "message": {"type": "string"}}, "required": ["type"], "type": "object"}
    ```

    ```python title="Answer"
    {"type": "reject", "message": "Write to the archive/ folder instead."}
    ```

    ```text title="Model receives (error status)"
    User rejected the tool call for `write_file` with reason: Write to the archive/ folder instead.
    ```

=== "respond"

    호출을 건너뛰고 도구 대신 답합니다. `message`는 필수입니다. 모델은 이를 성공한 도구 결과로 받으므로, 호출을 거부하려면 `reject`를 사용하세요.

    ```json title="Schema branch"
    {"properties": {"type": {"const": "respond", "type": "string"}, "message": {"type": "string"}}, "required": ["type", "message"], "type": "object"}
    ```

    ```python title="Answer"
    {"type": "respond", "message": "Saved orders_archive.csv to the shared drive myself."}
    ```

    ```text title="Model receives"
    Saved orders_archive.csv to the shared drive myself.
    ```

### ID로 각 호출 재개하기

각 인터럽트에 ID를 키로 하는 결정 하나로 답합니다.

```python
from langgraph.types import Command

decisions = {}
for interrupt in result.interrupts:
    if interrupt.value["name"] == "execute_sql":
        decisions[interrupt.id] = {
            "type": "reject",
            "message": "Archive the rows before deleting them.",
        }
    else:
        decisions[interrupt.id] = {"type": "approve"}

result = agent.invoke(Command(resume=decisions), config=config, version="v2")
```

인터럽트에 한 번에 하나씩 답할 수도 있습니다. 답하지 않은 인터럽트는 대기 상태로 남고, 답을 받으면 그 도구가 실행됩니다.

!!! warning

    함께 보낸 여러 답 중 하나가 유효하지 않으면, 나머지 도구는 실행될 수 있지만 해당 인터럽트는 여전히 대기 중으로 표시됩니다. 다시 답하면 그 도구가 두 번 실행됩니다. 답을 함께 보내기 전에 `response_schema`로 확인하거나 한 번에 하나씩 보내세요.

### 유효하지 않은 답 수정하기

LangGraph는 답을 저장하기 전에 각 답을 인터럽트의 `response_schema`와 대조합니다. 유효하지 않은 답은 `ValidationError`를 발생시키고 아무것도 저장되지 않으므로, 같은 인터럽트 ID로 수정한 답을 보낼 수 있습니다. 다음 예에서는 수정에 `content`가 빠져 있습니다.

```python
from pydantic import ValidationError

write_file_interrupt = next(
    interrupt for interrupt in result.interrupts if interrupt.value["name"] == "write_file"
)
edit = {
    "type": "edit",
    "edited_action": {"name": "write_file", "args": {"path": "archive/orders_2024.csv"}},
}

try:
    agent.invoke(Command(resume={write_file_interrupt.id: edit}), config=config, version="v2")
except ValidationError as error:
    for problem in error.errors():
        print(".".join(str(part) for part in problem["loc"]), problem["msg"])
# > edit.edited_action.args.content Field required

# Nothing was saved, so answer the same interrupt again
edit["edited_action"]["args"]["content"] = "id,total\n1,20\n"
result = agent.invoke(
    Command(resume={write_file_interrupt.id: edit}), config=config, version="v2"
)
```

각 오류는 실패한 필드의 이름을 알려 주므로 검토자에게 보여 줄 수 있습니다. 인수가 Pydantic 모델이 아니라 원시 JSON 스키마인 도구에서는 `response_schema`가 인수를 보여 주지만, LangGraph가 수정 내용을 그와 대조하지는 않습니다.

### 호출별 검토를 위한 미들웨어 순서 정하기

호출별 모드에서는 도구 호출이 시작될 때 도구 호출 미들웨어 체인 안에서 검토가 이루어집니다.

- `HumanInTheLoopMiddleware`가 [ToolRetryMiddleware](https://reference.langchain.com/python/langchain/agents/middleware/tool_retry/ToolRetryMiddleware)와 [ToolErrorMiddleware](https://reference.langchain.com/python/langchain/agents/middleware/tool_error/ToolErrorMiddleware) 같은 도구 재시도 또는 오류 처리 미들웨어를 감싸도록 그 앞에 나열하세요. 그렇지 않으면 재시도된 호출이 검토자에게 다시 묻고, 유효하지 않은 답이 재시도되거나 도구 오류로 모델에 반환됩니다.
- 에이전트가 재개되면 `HumanInTheLoopMiddleware` 앞에 나열된 미들웨어가 일시 정지 지점까지 다시 실행되므로, 핸들러를 호출하기 전에 부수 효과가 있으면 안 됩니다. 도구는 답을 받은 뒤에만 실행됩니다.
- [`when` 조건 함수](#conditional-interrupts)는 각 호출이 시작될 때 실행되므로, 받는 [ToolCallRequest](https://reference.langchain.com/python/langgraph.prebuilt/tool_node/ToolCallRequest)에 도구가 포함됩니다.

## 인터럽트에 응답하기

에이전트를 호출하면 완료되거나 인터럽트가 발생할 때까지 실행됩니다. 도구 호출이 `interrupt_on`에 설정한 정책과 일치하면 인터럽트가 발생합니다. `version="v2"`를 사용하면 결과는 검토가 필요한 동작이 담긴 `interrupts` 어트리뷰트가 있는 `GraphOutput`입니다. 그런 다음 이 동작을 검토자에게 보여 주고, 결정이 제공되면 실행을 재개할 수 있습니다.

이 절의 예제와 아래의 결정 타입은 기본 일괄 모드를 사용합니다. 호출별 모드는 [도구 호출마다 한 번씩 일시 정지하기](#pause-once-per-tool-call)를 참고하세요.

```python hl_lines="6 17 18 22 46 47 48"
from langgraph.types import Command

# Human-in-the-loop leverages LangGraph's persistence layer.
# You must provide a thread ID to associate the execution with a conversation thread,
# so the conversation can be paused and resumed (as is needed for human review).
config = {"configurable": {"thread_id": "some_id"}}
# Run the graph until the interrupt is hit.
result = agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": "Delete old records from the database",
            }
        ]
    },
    config=config,
    version="v2",
)

# result is a GraphOutput with .value and .interrupts
print(result.interrupts)
# > (
# >    Interrupt(
# >       value={
# >          'action_requests': [
# >             {
# >                'name': 'execute_sql',
# >                'args': {'query': 'DELETE FROM records WHERE created_at < NOW() - INTERVAL \'30 days\';'},
# >                'description': 'Tool execution pending approval\n\nTool: execute_sql\nArgs: {...}'
# >             }
# >          ],
# >          'review_configs': [
# >             {
# >                'action_name': 'execute_sql',
# >                'allowed_decisions': ['approve', 'reject']
# >             }
# >          ]
# >       }
# >    ),
# > )

# Resume with approval decision
agent.invoke(
    Command(
        resume={"decisions": [{"type": "approve"}]}  # or "reject" [!code highlight]
    ),
    config=config, # Same thread ID to resume the paused conversation
    version="v2",
)
```

### 결정 타입

=== "approve"

    도구 호출을 그대로 승인하고 변경 없이 실행하려면 `approve`를 사용합니다.

    ```python
    agent.invoke(
        Command(
            # Decisions are provided as a list, one per action under review.
            # The order of decisions must match the order of actions
            # in the interrupt request.
            resume={
                "decisions": [
                    {
                        "type": "approve",
                    }
                ]
            }
        ),
        config=config,  # Same thread ID to resume the paused conversation
        version="v2",
    )
    ```

=== "edit"

    실행 전에 도구 호출을 수정하려면 `edit`를 사용합니다.
    새 도구 이름과 인수로 수정된 동작을 제공하세요.

    ```python
    agent.invoke(
        Command(
            # Decisions are provided as a list, one per action under review.
            # The order of decisions must match the order of actions
            # in the interrupt request.
            resume={
                "decisions": [
                    {
                        "type": "edit",
                        # Edited action with tool name and args
                        "edited_action": {
                            # Tool name to call.
                            # Will usually be the same as the original action.
                            "name": "new_tool_name",
                            # Arguments to pass to the tool.
                            "args": {"key1": "new_value", "key2": "original_value"},
                        }
                    }
                ]
            }
        ),
        config=config,  # Same thread ID to resume the paused conversation
        version="v2",
    )
    ```

    !!! tip

        도구 인수를 **수정**할 때는 보수적으로 변경하세요. 원래 인수를 크게 수정하면 모델이 접근 방식을 다시 평가해 도구를 여러 번 실행하거나 예상하지 못한 동작을 할 수 있습니다.

=== "reject"

    도구 호출을 거부하고 실행 대신 피드백을 제공하려면 `reject`를 사용합니다. 도구는 실행되지 않습니다.

    ```python
    agent.invoke(
        Command(
            # Decisions are provided as a list, one per action under review.
            # The order of decisions must match the order of actions
            # in the interrupt request.
            resume={
                "decisions": [
                    {
                        "type": "reject",
                        # Optional: explain why the action was rejected
                        # and whether the agent should retry a different approach.
                        "message": "User rejected this action. Do not retry this tool call.",
                    }
                ]
            }
        ),
        config=config,  # Same thread ID to resume the paused conversation
        version="v2",
    )
    ```

    `message`는 동작이 거부된 이유와 대신 해야 할 일을 에이전트가 이해할 수 있도록 피드백으로 대화에 추가됩니다. `message`를 생략하면 미들웨어는 도구가 실행되지 않았으며 사용자가 요청하지 않는 한 같은 도구 호출을 재시도하지 말라고 모델에 알리는 기본 거부 메시지를 사용합니다. 부수 효과가 있는 도구에는 에이전트가 동작을 포기해야 하는지, 후속 질문을 해야 하는지, 더 안전한 대안을 시도해야 하는지 분명히 밝히는 도메인별 메시지를 제공하세요.

=== "respond"

    사람의 답변이 도구의 실제 구현인 "사용자에게 묻기" 방식의 도구에는 `respond`를 사용합니다. `message`의 내용이 도구 결과로 직접 반환되고, 도구 자체는 실행되지 않습니다.

    ```python
    agent.invoke(
        Command(
            # Decisions are provided as a list, one per action under review.
            # The order of decisions must match the order of actions
            # in the interrupt request.
            resume={
                "decisions": [
                    {
                        "type": "respond",
                        # The human's reply, returned directly as the tool result
                        "message": "Blue.",
                    }
                ]
            }
        ),
        config=config,  # Same thread ID to resume the paused conversation
        version="v2",
    )
    ```

    `message`는 성공한 `ToolMessage`로 에이전트에 반환됩니다. 설명을 요청하는 `ask_user` 도구처럼 도구가 의도적으로 사람의 입력을 위한 자리 표시자일 때 `respond`를 사용하세요. 모델에 도구가 성공적으로 완료되었다고 알리게 되므로, 제안된 동작을 거부하는 데 `respond`를 사용하지 마세요.

---

### 여러 결정

여러 동작이 검토 중이면 인터럽트에 나타나는 순서대로 각 동작에 대한 결정을 제공합니다.

```python
{
    "decisions": [
        {"type": "approve"},
        {
            "type": "edit",
            "edited_action": {
                "name": "tool_name",
                "args": {"param": "new_value"}
            }
        },
        {
            "type": "reject",
            "message": "This action is not allowed"
        }
    ]
}
```

## 휴먼 인 더 루프와 함께 스트리밍하기

에이전트가 실행되고 인터럽트를 처리하는 동안 실시간 업데이트를 받으려면 `invoke()` 대신 `stream()`을 사용할 수 있습니다.

에이전트 진행 상황과 LLM 토큰을 통합된 v2 형식으로 모두 스트리밍하려면 `version="v2"`와 함께 `stream_mode=["updates", "messages"]`를 사용하세요.

```python hl_lines="10 11 13 15 18 20 28 30 31"
from langchain.messages import AIMessage
from langgraph.types import Command

config = {"configurable": {"thread_id": "some_id"}}

# Stream agent progress and LLM tokens until interrupt
for chunk in agent.stream(
    {"messages": [{"role": "user", "content": "Delete old records from the database"}]},
    config=config,
    stream_mode=["updates", "messages"],
    version="v2",
):
    if chunk["type"] == "messages":
        # LLM token
        token, metadata = chunk["data"]
        if isinstance(token, AIMessage) and token.text:
            print(token.text, end="", flush=True)
    elif chunk["type"] == "updates":
        # Check for interrupt
        if "__interrupt__" in chunk["data"]:
            print(f"\n\nInterrupt: {chunk['data']['__interrupt__']}")

# Resume with streaming after human decision
for chunk in agent.stream(
    Command(resume={"decisions": [{"type": "approve"}]}),
    config=config,
    stream_mode=["updates", "messages"],
    version="v2",
):
    if chunk["type"] == "messages":
        token, metadata = chunk["data"]
        if isinstance(token, AIMessage) and token.text:
            print(token.text, end="", flush=True)
```

[호출별 모드](#pause-once-per-tool-call)에서는 통제되는 각 도구 호출이 자체 `__interrupt__` 업데이트로 도착합니다. 이를 모은 다음 인터럽트 ID를 키로 하는 dict로 재개하세요.

```python
interrupts = []
for chunk in agent.stream(
    {"messages": [{"role": "user", "content": "Archive old orders, then delete them."}]},
    config=config,
    stream_mode=["updates", "messages"],
    version="v2",
):
    if chunk["type"] == "updates" and "__interrupt__" in chunk["data"]:
        interrupts.extend(chunk["data"]["__interrupt__"])

decisions = {interrupt.id: {"type": "approve"} for interrupt in interrupts}
for chunk in agent.stream(
    Command(resume=decisions),
    config=config,
    stream_mode=["updates", "messages"],
    version="v2",
):
    if chunk["type"] == "messages":
        token, metadata = chunk["data"]
        if token.text:
            print(token.text, end="", flush=True)
```

스트림 모드에 대한 자세한 내용은 [스트리밍](streaming.md) 안내서를 참고하세요.

## 실행 수명 주기

미들웨어는 모델이 응답을 생성한 뒤, 도구 호출이 실행되기 전에 실행되는 `after_model` 훅을 정의합니다.

1. 에이전트가 모델을 호출해 응답을 생성합니다.
2. 미들웨어가 응답에 도구 호출이 있는지 살펴봅니다.
3. 사람의 입력이 필요한 호출이 있으면 미들웨어가 `action_requests`와 `review_configs`가 있는 [HITLRequest](https://reference.langchain.com/python/langchain/agents/middleware/human_in_the_loop/HITLRequest)를 만들고 [interrupt](https://reference.langchain.com/python/langgraph/types/interrupt)를 호출합니다.
4. 에이전트가 사람의 결정을 기다립니다.
5. `HITLResponse` 결정에 따라 미들웨어는 승인되거나 수정된 호출을 실행하고, 거부된 호출에는 [ToolMessage](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)를 합성하고, `respond` 결정에는 사람의 답변을 [ToolMessage](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)로 직접 반환하고, 실행을 재개합니다.

[호출별 모드](#pause-once-per-tool-call)에서 `after_model` 훅은 아무 일도 하지 않습니다. 대신 미들웨어가 통제되는 각 호출이 실행될 때 호출마다 하나의 [interrupt](https://reference.langchain.com/python/langgraph/types/interrupt)로 일시 정지하고, 그 호출의 결정이 도착하면 도구를 실행합니다.

## 사용자 지정 HITL 로직

더 특수한 워크플로에는 [interrupt](https://reference.langchain.com/python/langgraph/types/interrupt) 프리미티브와 [미들웨어](middleware/overview.md) 추상화를 직접 사용해 사용자 지정 HITL 로직을 만들 수 있습니다.

인터럽트를 에이전트 동작에 통합하는 방법을 이해하려면 위의 [실행 수명 주기](#execution-lifecycle)를 살펴보세요.
