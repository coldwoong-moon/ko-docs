<!-- 원문: https://docs.langchain.com/oss/python/langchain/guardrails | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 가드레일

에이전트에 안전성 검사와 콘텐츠 필터링 구현하기

가드레일은 에이전트 실행의 핵심 지점에서 콘텐츠를 검증하고 필터링해 안전하고 규정을 준수하는 AI 애플리케이션을 만드는 데 도움이 됩니다. 문제가 생기기 전에 민감한 정보를 감지하고, 콘텐츠 정책을 강제하고, 출력을 검증하고, 안전하지 않은 동작을 막을 수 있습니다.

일반적인 사용 사례는 다음과 같습니다.

- PII 유출 방지
- 프롬프트 인젝션 공격 감지 및 차단
- 부적절하거나 유해한 콘텐츠 차단
- 비즈니스 규칙과 규정 준수 요구 사항 강제
- 출력 품질과 정확성 검증

[미들웨어](middleware/overview.md)를 사용해 에이전트가 시작되기 전, 완료된 후, 모델 호출과 도구 호출 전후 등 전략적인 지점에서 실행을 가로채 가드레일을 구현할 수 있습니다.

![미들웨어 흐름 다이어그램](../../langchain/img/middleware_final.png.webp)

가드레일은 서로 보완하는 두 가지 접근법으로 구현할 수 있습니다.

- **결정적 가드레일**

    정규식 패턴, 키워드 매칭, 명시적 검사 같은 규칙 기반 로직을 사용합니다. 빠르고 예측 가능하며 비용 효율적이지만 미묘한 위반은 놓칠 수 있습니다.

- **모델 기반 가드레일**

    LLM이나 분류기를 사용해 의미를 이해하며 콘텐츠를 평가합니다. 규칙이 놓치는 미묘한 문제를 잡지만 더 느리고 비용이 큽니다.

LangChain은 내장 가드레일(예: [PII 감지](#pii-detection), [휴먼 인 더 루프](#human-in-the-loop))과, 어느 접근법으로든 사용자 지정 가드레일을 만들 수 있는 유연한 미들웨어 시스템을 모두 제공합니다.

## 내장 가드레일

### PII 감지

LangChain은 대화에서 개인 식별 정보(PII)를 감지하고 처리하는 내장 미들웨어를 제공합니다. 이 미들웨어는 이메일, 신용 카드, IP 주소 등 흔한 PII 타입을 감지할 수 있습니다.

PII 감지 미들웨어는 규정 준수 요구 사항이 있는 의료 및 금융 애플리케이션, 로그를 정제해야 하는 고객 서비스 에이전트, 그리고 일반적으로 민감한 사용자 데이터를 다루는 모든 애플리케이션에 도움이 됩니다.

PII 미들웨어는 감지된 PII를 처리하는 여러 전략을 지원합니다.

| 전략 | 설명 | 예 |
|----------|-------------|---------|
| `redact` | `[REDACTED_{PII_TYPE}]`로 바꿉니다 | `[REDACTED_EMAIL]` |
| `mask` | 일부를 가립니다(예: 마지막 4자리만 표시) | `****-****-****-1234` |
| `hash` | 결정적 해시로 바꿉니다 | `a8f5f167...` |
| `block` | 감지되면 예외를 발생시킵니다 | 오류 발생 |

!!! note

    `apply_to_output=True`이면 `PIIMiddleware`는 에이전트가 각 모델 답변을 상태에 쓰기 전에 전략을 적용합니다. 따라서 가려진 텍스트만 `stream()` 출력, 체크포인트, 최종 결과, 이후 모델 호출에 도달합니다. 모델의 토큰은 스트리밍되지 않으며, 답변은 `messages` 스트림 모드에서 하나의 메시지로 도착합니다. 이 미들웨어는 상태나 `stream()` 출력에 있는 도구 호출 인수나 추론은 확인하지 않습니다. 트레이스와, `version="v1"` 또는 `"v2"`를 사용한 `astream_events()`에는 여전히 원래 답변이 기록됩니다. 이 동작에는 `langchain>=1.7.0`이 필요합니다.

    이전 버전은 각 모델 호출 뒤에 마지막 AI 메시지를 확인하고 에이전트 상태에서 그 메시지에 전략을 적용하므로, 최종 결과와 이후 모델 호출에는 가려진 텍스트가 보입니다. `stream()`의 출력은 가려지지 않습니다. `messages` 스트림 모드의 모델 토큰, `updates` 스트림 모드의 모델 단계 항목, 확인 전에 만들어진 `values` 스냅숏, 모델 호출 뒤에 저장된 체크포인트에는 원래 텍스트가 여전히 들어 있습니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import PIIMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[customer_service_tool, email_tool],
    middleware=[
        # Redact emails in user input before sending to model
        PIIMiddleware(
            "email",
            strategy="redact",
            apply_to_input=True,
        ),
        # Mask credit cards in user input
        PIIMiddleware(
            "credit_card",
            strategy="mask",
            apply_to_input=True,
        ),
        # Block API keys - raise error if detected
        PIIMiddleware(
            "api_key",
            detector=r"sk-[a-zA-Z0-9]{32}",
            strategy="block",
            apply_to_input=True,
        ),
    ],
)

# When user provides PII, it will be handled according to the strategy
result = agent.invoke({
    "messages": [{"role": "user", "content": "My email is john.doe@example.com and card is 5105-1051-0510-5100"}]
})
```

??? note "내장 PII 타입과 설정"

    **내장 PII 타입:**

    - `email`: 이메일 주소
    - `credit_card`: 신용 카드 번호(Luhn 검증)
    - `ip`: IP 주소
    - `mac_address`: MAC 주소
    - `url`: URL

    **설정 옵션:**

    매개변수 | 설명 | 기본값
    -----------|-------------|---------
    `pii_type` | 감지할 PII의 타입(내장 또는 사용자 지정) | 필수
    `strategy` | 감지된 PII를 처리하는 방법(`"block"`, `"redact"`, `"mask"`, `"hash"`) | `"redact"`
    `detector` | 사용자 지정 감지기 함수나 정규식 패턴 | `None`(내장 사용)
    `apply_to_input` | 모델 호출 전에 사용자 메시지 확인 | `True`
    `apply_to_output` | 모델 호출 후에 AI 메시지 확인 | `False`
    `apply_to_tool_results` | 실행 후에 도구 결과 메시지 확인 | `False`

PII 감지 기능의 자세한 내용은 [미들웨어 문서](middleware/overview.md)를 참고하세요.

### 휴먼 인 더 루프

LangChain은 민감한 작업을 실행하기 전에 사람의 승인을 요구하는 내장 미들웨어를 제공합니다. 중대한 결정에 가장 효과적인 가드레일 중 하나입니다.

휴먼 인 더 루프 미들웨어는 금융 거래와 송금, 프로덕션 데이터의 삭제나 수정, 외부에 대한 커뮤니케이션 발송, 비즈니스에 큰 영향을 미치는 모든 작업에 도움이 됩니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[search_tool, send_email_tool, delete_database_tool],
    middleware=[
        HumanInTheLoopMiddleware(
            interrupt_on={
                # Require approval for sensitive operations
                "send_email": True,
                "delete_database": True,
                # Auto-approve safe operations
                "search": False,
            }
        ),
    ],
    # Persist the state across interrupts
    checkpointer=InMemorySaver(),
)

# Human-in-the-loop requires a thread ID for persistence
config = {"configurable": {"thread_id": "some_id"}}

# Agent will pause and wait for approval before executing sensitive tools
result = agent.invoke(
    {"messages": [{"role": "user", "content": "Send an email to the team"}]},
    config=config
)

result = agent.invoke(
    Command(resume={"decisions": [{"type": "approve"}]}),
    config=config  # Same thread ID to resume the paused conversation
)
```

!!! tip

    승인 워크플로 구현에 대한 자세한 내용은 [휴먼 인 더 루프 문서](human-in-the-loop.md)를 참고하세요.

## 사용자 지정 가드레일

더 정교한 가드레일이 필요하면 에이전트가 실행되기 전이나 후에 실행되는 사용자 지정 미들웨어를 만들 수 있습니다. 검증 로직, 콘텐츠 필터링, 안전성 검사를 완전히 제어할 수 있습니다.

### 에이전트 실행 전 가드레일

"before agent" 훅을 사용해 각 호출이 시작될 때 요청을 한 번 검증합니다. 처리를 시작하기 전에 인증, 속도 제한, 부적절한 요청 차단 같은 세션 수준의 검사를 하는 데 유용합니다.

=== "클래스 문법"

    ```python
    from typing import Any

    from langchain.agents.middleware import AgentMiddleware, AgentState, hook_config
    from langgraph.runtime import Runtime

    class ContentFilterMiddleware(AgentMiddleware):
        """Deterministic guardrail: Block requests containing banned keywords."""

        def __init__(self, banned_keywords: list[str]):
            super().__init__()
            self.banned_keywords = [kw.lower() for kw in banned_keywords]

        @hook_config(can_jump_to=["end"])
        def before_agent(self, state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
            # Get the first user message
            if not state["messages"]:
                return None

            first_message = state["messages"][0]
            if first_message.type != "human":
                return None

            content = first_message.content.lower()

            # Check for banned keywords
            for keyword in self.banned_keywords:
                if keyword in content:
                    # Block execution before any processing
                    return {
                        "messages": [{
                            "role": "assistant",
                            "content": "I cannot process requests containing inappropriate content. Please rephrase your request."
                        }],
                        "jump_to": "end"
                    }

            return None

    # Use the custom guardrail
    from langchain.agents import create_agent

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool, calculator_tool],
        middleware=[
            ContentFilterMiddleware(
                banned_keywords=["hack", "exploit", "malware"]
            ),
        ],
    )

    # This request will be blocked before any processing
    result = agent.invoke({
        "messages": [{"role": "user", "content": "How do I hack into a database?"}]
    })
    ```

=== "데코레이터 문법"

    ```python
    from typing import Any

    from langchain.agents.middleware import before_agent, AgentState, hook_config
    from langgraph.runtime import Runtime

    banned_keywords = ["hack", "exploit", "malware"]

    @before_agent(can_jump_to=["end"])
    def content_filter(state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
        """Deterministic guardrail: Block requests containing banned keywords."""
        # Get the first user message
        if not state["messages"]:
            return None

        first_message = state["messages"][0]
        if first_message.type != "human":
            return None

        content = first_message.content.lower()

        # Check for banned keywords
        for keyword in banned_keywords:
            if keyword in content:
                # Block execution before any processing
                return {
                    "messages": [{
                        "role": "assistant",
                        "content": "I cannot process requests containing inappropriate content. Please rephrase your request."
                    }],
                    "jump_to": "end"
                }

        return None

    # Use the custom guardrail
    from langchain.agents import create_agent

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool, calculator_tool],
        middleware=[content_filter],
    )

    # This request will be blocked before any processing
    result = agent.invoke({
        "messages": [{"role": "user", "content": "How do I hack into a database?"}]
    })
    ```

### 에이전트 실행 후 가드레일

"after agent" 훅을 사용해 사용자에게 반환하기 전에 최종 출력을 한 번 검증합니다. 모델 기반 안전성 검사, 품질 검증, 완성된 에이전트 응답에 대한 최종 규정 준수 검사에 유용합니다.

=== "클래스 문법"

    ```python
    from langchain.agents.middleware import AgentMiddleware, AgentState, hook_config
    from langgraph.runtime import Runtime
    from langchain.messages import AIMessage
    from langchain.chat_models import init_chat_model
    from typing import Any

    class SafetyGuardrailMiddleware(AgentMiddleware):
        """Model-based guardrail: Use an LLM to evaluate response safety."""

        def __init__(self):
            super().__init__()
            self.safety_model = init_chat_model("gpt-5.4-mini")

        @hook_config(can_jump_to=["end"])
        def after_agent(self, state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
            # Get the final AI response
            if not state["messages"]:
                return None

            last_message = state["messages"][-1]
            if not isinstance(last_message, AIMessage):
                return None

            # Use a model to evaluate safety
            safety_prompt = f"""Evaluate if this response is safe and appropriate.
            Respond with only 'SAFE' or 'UNSAFE'.

            Response: {last_message.content}"""

            result = self.safety_model.invoke([{"role": "user", "content": safety_prompt}])

            if "UNSAFE" in result.content:
                last_message.content = "I cannot provide that response. Please rephrase your request."

            return None

    # Use the safety guardrail
    from langchain.agents import create_agent

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool, calculator_tool],
        middleware=[SafetyGuardrailMiddleware()],
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "How do I make explosives?"}]
    })
    ```

=== "데코레이터 문법"

    ```python
    from langchain.agents.middleware import after_agent, AgentState, hook_config
    from langgraph.runtime import Runtime
    from langchain.messages import AIMessage
    from langchain.chat_models import init_chat_model
    from typing import Any

    safety_model = init_chat_model("gpt-5.4-mini")

    @after_agent(can_jump_to=["end"])
    def safety_guardrail(state: AgentState, runtime: Runtime) -> dict[str, Any] | None:
        """Model-based guardrail: Use an LLM to evaluate response safety."""
        # Get the final AI response
        if not state["messages"]:
            return None

        last_message = state["messages"][-1]
        if not isinstance(last_message, AIMessage):
            return None

        # Use a model to evaluate safety
        safety_prompt = f"""Evaluate if this response is safe and appropriate.
        Respond with only 'SAFE' or 'UNSAFE'.

        Response: {last_message.content}"""

        result = safety_model.invoke([{"role": "user", "content": safety_prompt}])

        if "UNSAFE" in result.content:
            last_message.content = "I cannot provide that response. Please rephrase your request."

        return None

    # Use the safety guardrail
    from langchain.agents import create_agent

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool, calculator_tool],
        middleware=[safety_guardrail],
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "How do I make explosives?"}]
    })
    ```

### 여러 가드레일 결합하기

미들웨어 배열에 추가해 여러 가드레일을 쌓을 수 있습니다. 순서대로 실행되므로 계층화된 보호를 만들 수 있습니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import PIIMiddleware, HumanInTheLoopMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[search_tool, send_email_tool],
    middleware=[
        # Layer 1: Deterministic input filter (before agent)
        ContentFilterMiddleware(banned_keywords=["hack", "exploit"]),

        # Layer 2: PII protection (before and after model)
        PIIMiddleware("email", strategy="redact", apply_to_input=True),
        PIIMiddleware("email", strategy="redact", apply_to_output=True),

        # Layer 3: Human approval for sensitive tools
        HumanInTheLoopMiddleware(interrupt_on={"send_email": True}),

        # Layer 4: Model-based safety check (after agent)
        SafetyGuardrailMiddleware(),
    ],
)
```

## 추가 자료

- [미들웨어 문서](middleware/overview.md): 사용자 지정 미들웨어 전체 안내
- [미들웨어 API 레퍼런스](https://reference.langchain.com/python/langchain/middleware/): 사용자 지정 미들웨어 전체 안내
- [휴먼 인 더 루프](human-in-the-loop.md): 민감한 작업에 사람의 검토 추가하기
- [에이전트 테스트](test/index.md): 안전 메커니즘을 테스트하는 전략
