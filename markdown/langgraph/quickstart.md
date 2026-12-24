<!-- 원문: https://docs.langchain.com/oss/python/langgraph/quickstart | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 빠른 시작

이 빠른 시작에서는 LangGraph Graph API로 계산기 에이전트를 만드는 방법을 보여 줍니다.

이미 에이전트가 있고 배포하려는 경우에는 [LangSmith Agent Server](https://docs.langchain.com/langsmith/agent-server)를 참고하세요.

!!! tip

    **AI 코딩 어시스턴트를 사용하나요?**

    - [LangChain 문서 MCP 서버](https://docs.langchain.com/use-these-docs)를 설치하면 에이전트가 최신 LangChain 문서와 예제에 접근할 수 있습니다.

        ??? note "LangChain 문서 MCP 서버 연결하기"

            내 코딩 에이전트가 최신 LangChain, LangGraph, LangSmith 문서와 API 레퍼런스를 찾아볼 수 있도록 두 LangChain 문서 MCP 서버를 모두 연결해 줘.

            추가할 서버:

            - `docs-langchain`: https://docs.langchain.com/mcp
            - `reference-langchain`: https://reference.langchain.com/mcp

            내가 어떤 에이전트나 편집기를 쓰는지(Claude Code, Cursor, Codex CLI, Claude Desktop, Deep Agents Code, VS Code, Antigravity 또는 다른 MCP 호환 클라이언트) 알아내고, https://docs.langchain.com/use-these-docs.md 에서 그에 맞는 설정을 사용해 줘.

            - Claude Code: 각 서버에 대해 `claude mcp add --transport http`를 사용합니다(기본값은 프로젝트 범위. 내가 전역 접근을 요청할 때만 `--scope user`를 사용).
            - Codex CLI: 각 서버 URL로 `codex mcp add`를 사용합니다.
            - Cursor, Deep Agents Code, VS Code 또는 Antigravity: 해당 페이지에 나온 내 클라이언트용 필드 이름으로 두 항목을 MCP 설정 JSON에 병합합니다.
            - Claude Desktop: Settings > Connectors에서 두 URL을 추가합니다.

            다른 MCP URL을 지어내지 마. 설정한 뒤 두 서버가 모두 목록에 있고 접근할 수 있는지 확인해 줘.

    - [LangChain Skills](https://github.com/langchain-ai/langchain-skills)를 설치하면 LangChain 생태계 작업에서 에이전트의 성능이 좋아집니다.

        ??? note "LangChain Skills 설치하기"

            내 코딩 에이전트가 LangChain, LangGraph, Deep Agents, LangSmith 추적과 평가 작업을 더 잘하도록 LangChain Skills를 설치해 줘.

            내가 어떤 코딩 에이전트를 쓰는지 알아낸 다음 https://github.com/langchain-ai/langchain-skills 에서 설치해 줘.

            플러그인을 우선 사용해 줘. 플러그인에는 스킬과 함께 LangChain 문서 및 API 레퍼런스 MCP 서버가 들어 있어.

            - Claude Code: `claude plugin install langchain-skills --marketplace langchain-ai/langchain-skills`를 실행합니다. v2.1.292 이전의 Claude Code 버전에서는 세션 안에서 `/plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `/plugin install langchain-skills@langchain-skills`를 실행합니다.
            - Codex: `codex plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `codex plugin add langchain-skills@langchain-skills`를 실행합니다.
            - Deep Agents Code: `dcode plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `dcode plugin install langchain-skills@langchain-skills`를 실행합니다.

            Agent Skills를 지원하는 다른 에이전트라면 스킬만 설치해 줘.

            ```bash
            npx skills add langchain-ai/langchain-skills --skill '*' --yes
            ```

            내가 전역 설치를 요청하면 `--global`을 추가해 줘. 사용 중단된 `langsmith-skills` 저장소의 스킬이 이미 있다면, 저장소 README의 마이그레이션 단계에 따라 먼저 제거해 줘.

            다른 스킬 패키지 이름이나 설치 URL을 지어내지 마. 설치한 뒤에는 새 에이전트 세션을 시작하라고 알려 주고, 스킬을 사용할 수 있는지 확인해 줘.

## 사전 준비

시작하기 전에 모델 제공자(예: Gemini, Anthropic, OpenAI)의 API 키가 있는지 확인하세요.
사용할 수 있는 모든 제공자는 [채팅 모델 통합](https://docs.langchain.com/oss/python/integrations/chat)을 참고하세요.

[LangSmith Gateway](https://docs.langchain.com/langsmith/llm-gateway)를 사용한다면 [직접 발급받은 제공자 키를 사용](https://docs.langchain.com/langsmith/llm-gateway-first-request)하거나, 제공자 키 없이 모델에 접근할 수 있는 [Gateway Credits](https://docs.langchain.com/langsmith/llm-gateway-credits)를 사용할 수 있습니다.

## 준비

`langgraph`, `langchain`, `langchain-anthropic`을 설치합니다.

=== "pip"

    ```bash
    pip install -U langgraph langchain langchain-anthropic
    ```

=== "uv"

    ```bash
    uv add langgraph langchain langchain-anthropic
    ```

이 예제는 Anthropic을 사용합니다. 셸이나 `.env` 파일에 API 키를 설정합니다.

=== "Shell"

    ```bash
    export ANTHROPIC_API_KEY="your-api-key"
    ```

=== ".env"

    ```bash
    ANTHROPIC_API_KEY=your-api-key
    ```

다른 제공자를 사용하려면 [채팅 모델 통합](https://docs.langchain.com/oss/python/integrations/chat)을 참고해 다음 단계의 모델 초기화 부분을 맞게 고치세요.

## 에이전트 만들기

모델은 도구를 호출할 수 있으며, 에이전트는 모델이 최종 답변을 반환할 때까지 모델을 다시 호출합니다.

파일을 하나 만듭니다. 아래 각 단계의 코드를 이전 단계의 코드 아래에 추가합니다.

개념 설명은 [Graph API 개요](graph-api.md)를 참고하세요.

??? note "LangGraph Graph API 계산기 빠른 시작 만들기"

    LangGraph 빠른 시작을 따라 이 작업 디렉터리에 Graph API로 LangGraph 계산기 에이전트를 만들어 줘.

    ## 1단계: 안내서 읽기

    이 프로젝트가 Python을 쓰는지 TypeScript/JavaScript를 쓰는지 알아내. 해당 페이지를 가져와 따르고, 패키지 이름, 모델 문자열, 코드는 그 페이지를 기준으로 삼아.

    - Python: https://docs.langchain.com/oss/python/langgraph/quickstart.md
    - TypeScript: https://docs.langchain.com/oss/javascript/langgraph/quickstart.md

    ## 2단계: 의존성 설치하기

    이 프로젝트에서 이미 쓰고 있는 패키지 관리자로 이 빠른 시작에 필요한 패키지를 설치해.

    ## 3단계: 모델 자격 증명 설정하기

    이 빠른 시작은 기본적으로 Anthropic을 사용해. `ANTHROPIC_API_KEY`가 설정되어 있는지 확인해. 설정되어 있지 않으면 사용자에게 키를 만들어 셸이나 `.env` 파일에 설정해 달라고 요청한 다음, 멈추고 확인을 기다려. API 키를 지어내거나, 하드코딩하거나, 커밋하지 마. 사용자가 통합 문서에 있는 다른 채팅 모델 제공자를 원하면 확인을 받은 뒤 예제를 그에 맞게 바꿔.

    ## 4단계: 계산기 에이전트 구현하기

    안내서에 따라 도구와 모델을 정의하고, 이어서 Graph API의 상태, 노드, 에지, 컴파일된 그래프를 정의해.

    ## 5단계: LangSmith 추적(선택)

    사용자에게 추적을 원하는지 물어봐. 원한다면 `LANGSMITH_TRACING=true`와 `LANGSMITH_API_KEY`를 직접 설정해 달라고 요청해. LangSmith 키를 지어내지 마.

    ## 6단계: 에이전트 실행하기

    안내서의 산술 질의 예제로 에이전트를 호출하고 최종 결과를 출력해.

    ## 규칙

    - 이 빠른 시작의 범위를 벗어나지 마. 사용자가 요청하지 않는 한 배포, 평가, 관련 없는 프레임워크를 추가하지 마.
    - 다른 에이전트 패턴을 만들어 내기보다 가져온 안내서에 나온 구조를 우선해.
    - 비밀 값, 제공자 선택, 프로젝트 관례가 불분명하면 추측하지 말고 물어봐.

## 1. 도구와 모델 정의하기

이 예제는 Claude Sonnet 모델을 사용하며 덧셈, 곱셈, 나눗셈 도구를 정의합니다.

에이전트용 파일(`agent.py` 또는 `agent.ts`)을 만듭니다. 다음을 추가합니다.

```python
from langchain.tools import tool
from langchain.chat_models import init_chat_model

model = init_chat_model(
    "claude-sonnet-4-6",
    temperature=0
)

# Define tools
@tool
def multiply(a: int, b: int) -> int:
    """Multiply `a` and `b`.

    Args:
        a: First int
        b: Second int
    """
    return a * b

@tool
def add(a: int, b: int) -> int:
    """Adds `a` and `b`.

    Args:
        a: First int
        b: Second int
    """
    return a + b

@tool
def divide(a: int, b: int) -> float:
    """Divide `a` and `b`.

    Args:
        a: First int
        b: Second int
    """
    return a / b

# Augment the LLM with tools
tools = [add, multiply, divide]
tools_by_name = {tool.name: tool for tool in tools}
model_with_tools = model.bind_tools(tools)
```

## 2. 상태 정의하기

그래프의 상태에는 메시지와 LLM 호출 횟수가 저장됩니다.

도구와 모델 아래에 다음을 추가합니다.

!!! tip

    LangGraph의 상태는 에이전트가 실행되는 동안 계속 유지됩니다.

    `Annotated` 타입에 `operator.add`를 함께 쓰면 새 메시지가 기존 리스트를 대체하지 않고 리스트에 추가됩니다.

```python
from langchain.messages import AnyMessage
from typing_extensions import TypedDict, Annotated
import operator

class MessagesState(TypedDict):
    messages: Annotated[list[AnyMessage], operator.add]
    llm_calls: int
```

## 3. 모델 노드 정의하기

모델 노드는 LLM을 호출하고 도구를 호출할지 결정합니다.

상태 스키마 아래에 다음을 추가합니다.

```python
from langchain.messages import SystemMessage

def llm_call(state: dict):
    """LLM decides whether to call a tool or not"""

    return {
        "messages": [
            model_with_tools.invoke(
                [
                    SystemMessage(
                        content="You are a helpful assistant tasked with performing arithmetic on a set of inputs."
                    )
                ]
                + state["messages"]
            )
        ],
        "llm_calls": state.get('llm_calls', 0) + 1
    }
```

## 4. 도구 노드 정의하기

도구 노드는 도구를 호출하고 결과를 반환합니다.

모델 노드 아래에 다음을 추가합니다.

```python
from langchain.messages import ToolMessage

def tool_node(state: dict):
    """Performs the tool call"""

    result = []
    for tool_call in state["messages"][-1].tool_calls:
        tool = tools_by_name[tool_call["name"]]
        observation = tool.invoke(tool_call["args"])
        result.append(ToolMessage(content=observation, tool_call_id=tool_call["id"]))
    return {"messages": result}
```

## 5. 종료 로직 정의하기

조건부 에지 함수는 LLM이 도구를 호출했는지에 따라 도구 노드 또는 종료 지점으로 라우팅합니다.

도구 노드 아래에 다음을 추가합니다.

```python
from typing import Literal
from langgraph.graph import StateGraph, START, END

def should_continue(state: MessagesState) -> Literal["tool_node", END]:
    """Decide if we should continue the loop or stop based upon whether the LLM made a tool call"""

    messages = state["messages"]
    last_message = messages[-1]

    # If the LLM makes a tool call, then perform an action
    if last_message.tool_calls:
        return "tool_node"

    # Otherwise, we stop (reply to the user)
    return END
```

## 6. 에이전트 구성하고 컴파일하기

라우팅 함수 아래에 다음을 추가합니다. [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)로 그래프를 구성하고 [`compile`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/compile)로 컴파일합니다.

```python
# Build workflow
agent_builder = StateGraph(MessagesState)

# Add nodes
agent_builder.add_node("llm_call", llm_call)
agent_builder.add_node("tool_node", tool_node)

# Add edges to connect nodes
agent_builder.add_edge(START, "llm_call")
agent_builder.add_conditional_edges(
    "llm_call",
    should_continue,
    ["tool_node", END]
)
agent_builder.add_edge("tool_node", "llm_call")

# Compile the agent
agent = agent_builder.compile()
```

## 7. LangSmith 추적 설정하기

[LangSmith](https://smith.langchain.com)는 에이전트가 실행되는 동안의 도구 호출과 모델 응답을 보여 줍니다.

이 단계는 선택 사항입니다. [smith.langchain.com](https://smith.langchain.com)에서 가입하고 API 키를 만든 다음, 에이전트를 실행하기 전에 셸에서 다음 환경 변수를 설정합니다.

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY="your-langsmith-api-key"
```

## 8. 에이전트 실행하기

컴파일된 그래프 아래에 다음을 추가합니다.

```python
from langchain.messages import HumanMessage

messages = [HumanMessage(content="Add 3 and 4.")]
messages = agent.invoke({"messages": messages})
for m in messages["messages"]:
    m.pretty_print()
```

파일을 실행합니다.

```bash
python agent.py
```

사람 메시지, `add` 도구 호출, 도구 결과 `7`, 어시스턴트의 최종 답변이 표시됩니다. 정확한 문구는 모델에 따라 다르지만 도구 결과는 `7`입니다.

파일이 맞는지 전체 예제와 비교해 확인하세요.

??? note "전체 코드 예제"

    ```python
    # Step 2: Define tools and model

    from langchain.tools import tool
    from langchain.chat_models import init_chat_model

    model = init_chat_model(
        "claude-sonnet-4-6",
        temperature=0
    )

    # Define tools
    @tool
    def multiply(a: int, b: int) -> int:
        """Multiply `a` and `b`.

        Args:
            a: First int
            b: Second int
        """
        return a * b

    @tool
    def add(a: int, b: int) -> int:
        """Adds `a` and `b`.

        Args:
            a: First int
            b: Second int
        """
        return a + b

    @tool
    def divide(a: int, b: int) -> float:
        """Divide `a` and `b`.

        Args:
            a: First int
            b: Second int
        """
        return a / b

    # Augment the LLM with tools
    tools = [add, multiply, divide]
    tools_by_name = {tool.name: tool for tool in tools}
    model_with_tools = model.bind_tools(tools)

    # Step 3: Define state

    from langchain.messages import AnyMessage
    from typing_extensions import TypedDict, Annotated
    import operator

    class MessagesState(TypedDict):
        messages: Annotated[list[AnyMessage], operator.add]
        llm_calls: int

    # Step 4: Define model node
    from langchain.messages import SystemMessage

    def llm_call(state: MessagesState):
        """LLM decides whether to call a tool or not"""

        return {
            "messages": [
                model_with_tools.invoke(
                    [
                        SystemMessage(
                            content="You are a helpful assistant tasked with performing arithmetic on a set of inputs."
                        )
                    ]
                    + state["messages"]
                )
            ],
            "llm_calls": state.get('llm_calls', 0) + 1
        }

    # Step 5: Define tool node

    from langchain.messages import ToolMessage

    def tool_node(state: MessagesState):
        """Performs the tool call"""

        result = []
        for tool_call in state["messages"][-1].tool_calls:
            tool = tools_by_name[tool_call["name"]]
            observation = tool.invoke(tool_call["args"])
            result.append(ToolMessage(content=observation, tool_call_id=tool_call["id"]))
        return {"messages": result}

    # Step 6: Define end logic

    from typing import Literal
    from langgraph.graph import StateGraph, START, END

    # Conditional edge function to route to the tool node or end based upon whether the LLM made a tool call
    def should_continue(state: MessagesState) -> Literal["tool_node", END]:
        """Decide if we should continue the loop or stop based upon whether the LLM made a tool call"""

        messages = state["messages"]
        last_message = messages[-1]

        # If the LLM makes a tool call, then perform an action
        if last_message.tool_calls:
            return "tool_node"

        # Otherwise, we stop (reply to the user)
        return END

    # Step 7: Build and compile the agent

    # Build workflow
    agent_builder = StateGraph(MessagesState)

    # Add nodes
    agent_builder.add_node("llm_call", llm_call)
    agent_builder.add_node("tool_node", tool_node)

    # Add edges to connect nodes
    agent_builder.add_edge(START, "llm_call")
    agent_builder.add_conditional_edges(
        "llm_call",
        should_continue,
        ["tool_node", END]
    )
    agent_builder.add_edge("tool_node", "llm_call")

    # Compile the agent
    agent = agent_builder.compile()

    # Step 8: Set up LangSmith tracing (optional)
    # export LANGSMITH_TRACING=true
    # export LANGSMITH_API_KEY="your-langsmith-api-key"

    # Step 9: Run the agent
    from langchain.messages import HumanMessage
    messages = [HumanMessage(content="Add 3 and 4.")]
    messages = agent.invoke({"messages": messages})
    for m in messages["messages"]:
        m.pretty_print()
    ```

    - **[예제 트레이스 보기](https://smith.langchain.com/public/8d85def4-7ae3-4a13-bdc0-e3972aedabcd/r)**

        이 예제의 공개 LangSmith 실행을 엽니다.

## 다음 단계

이제 작동하는 계산기 에이전트가 생겼습니다. 다음 주제 중 하나로 이어 가세요.

- **Graph API로 만들기**: [Graph API 구축 체크리스트](use-graph-api.md)와 [Graph API로 사고하기](thinking-in-graph-api.md)를 참고하세요.
- **지속성 추가하기**: [체크포인터](persistence.md)를 사용하면 실행을 세션을 넘어 일시 정지하고 재개할 수 있습니다.
- **휴먼 인 더 루프 추가하기**: 승인이나 수정을 위해 [인터럽트](interrupts.md)로 일시 정지합니다.
- **결과 스트리밍하기**: 토큰과 상태 업데이트는 [스트리밍](streaming.md)을 참고하세요.
- **더 깊이 알아보기**: [워크플로와 에이전트](workflows-agents.md).
- **배포하기**: [LangSmith Agent Server](https://docs.langchain.com/langsmith/agent-server)로 에이전트를 호스팅합니다.
- **평가하기**: [LangSmith 평가](https://docs.langchain.com/langsmith/evaluation-quickstart)로 동작을 테스트합니다.
