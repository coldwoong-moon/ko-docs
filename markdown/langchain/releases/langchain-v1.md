<!-- 원문: https://docs.langchain.com/oss/python/releases/langchain-v1 | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# LangChain v1의 새로운 기능

**LangChain v1은 에이전트를 만들기 위한, 초점이 분명하고 프로덕션에 사용할 수 있는 토대입니다.** 세 가지 핵심 개선을 중심으로 프레임워크를 간소화했습니다.

- **[create_agent](#create_agent)**

    `langgraph.prebuilt.create_react_agent`를 대체하는, LangChain에서 에이전트를 만드는 새 표준입니다.

- **[표준 콘텐츠 블록](#standard-content-blocks)**

    여러 제공자의 최신 LLM 기능에 통합된 방식으로 접근하게 해 주는 새 `content_blocks` 프로퍼티입니다.

- **[단순화된 네임스페이스](#simplified-package)**

    `langchain` 네임스페이스가 에이전트의 필수 구성 요소에 집중하도록 간소화되었으며, 레거시 기능은 `langchain-classic`으로 옮겨졌습니다.

업그레이드하려면 다음을 실행합니다.

=== "pip"

    ```bash
    pip install -U langchain
    ```

=== "uv"

    ```bash
    uv add langchain
    ```

전체 변경 목록은 [마이그레이션 안내서](../migrate/langchain-v1.md)를 참고하세요.

## `create_agent`

[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)는 LangChain 1.0에서 에이전트를 만드는 표준 방법입니다. [`langgraph.prebuilt.create_react_agent`](https://reference.langchain.com/python/langchain-classic/agents/react/agent/create_react_agent)보다 간단한 인터페이스를 제공하면서도 [미들웨어](#middleware)를 사용해 더 폭넓게 사용자 지정할 수 있습니다.

```python
from langchain.agents import create_agent

agent = create_agent(
    model="claude-sonnet-4-6",
    tools=[search_web, analyze_data, send_email],
    system_prompt="You are a helpful research assistant."
)

result = agent.invoke({
    "messages": [
        {"role": "user", "content": "Research AI safety trends"}
    ]
})
```

내부적으로 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)는 기본 에이전트 루프를 기반으로 합니다. 모델을 호출하고, 모델이 실행할 도구를 선택하게 하고, 더 이상 도구를 호출하지 않으면 끝냅니다.

![핵심 에이전트 루프 다이어그램](../../../langchain/img/core_agent_loop.png.webp)

자세한 내용은 [에이전트](../agents.md)를 참고하세요.

### 미들웨어

미들웨어는 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)의 가장 큰 특징입니다. 폭넓게 사용자 지정할 수 있는 진입점을 제공해 만들 수 있는 것의 한계를 높입니다.

훌륭한 에이전트에는 알맞은 정보를 알맞은 때에 모델에 제공하는 [컨텍스트 엔지니어링](../context-engineering.md)이 필요합니다. 미들웨어는 조합할 수 있는 추상화를 통해 동적 프롬프트, 대화 요약, 선택적 도구 접근, 상태 관리, 가드레일을 제어하도록 도와줍니다.

#### 미리 만들어진 미들웨어

LangChain은 다음을 포함해 일반적인 패턴을 위한 몇 가지 [미리 만들어진 미들웨어](../middleware/overview.md)를 제공합니다.

- [`PIIMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/pii/PIIMiddleware): 모델에 보내기 전에 민감한 정보 가리기
- [`SummarizationMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/SummarizationMiddleware): 대화 이력이 너무 길어지면 압축하기
- [`HumanInTheLoopMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/human_in_the_loop/HumanInTheLoopMiddleware): 민감한 도구 호출에 승인 요구하기

```python
from langchain.agents import create_agent
from langchain.agents.middleware import (
    PIIMiddleware,
    SummarizationMiddleware,
    HumanInTheLoopMiddleware
)

agent = create_agent(
    model="claude-sonnet-4-6",
    tools=[read_email, send_email],
    middleware=[
        PIIMiddleware("email", strategy="redact", apply_to_input=True),
        PIIMiddleware(
            "phone_number",
            detector=(
                r"(?:\+?\d{1,3}[\s.-]?)?"
                r"(?:\(?\d{2,4}\)?[\s.-]?)?"
                r"\d{3,4}[\s.-]?\d{4}"
			),
			strategy="block"
        ),
        SummarizationMiddleware(
            model="claude-sonnet-4-6",
            trigger={"tokens": 500}
        ),
        HumanInTheLoopMiddleware(
            interrupt_on={
                "send_email": {
                    "allowed_decisions": ["approve", "edit", "reject"]
                }
            }
        ),
    ]
)
```

#### 사용자 지정 미들웨어

필요에 맞는 사용자 지정 미들웨어를 만들 수도 있습니다. 미들웨어는 에이전트 실행의 각 단계에서 훅을 노출합니다.

![미들웨어 흐름 다이어그램](../../../langchain/img/middleware_final.png.webp)

[`AgentMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/types/AgentMiddleware) 클래스의 서브클래스에서 다음 훅 중 무엇이든 구현해 사용자 지정 미들웨어를 만듭니다.

| 훅                | 실행 시점                | 사용 사례                               |
|-------------------|--------------------------|-----------------------------------------|
| `before_agent`    | 에이전트를 호출하기 전   | 메모리 불러오기, 입력 검증              |
| `before_model`    | 각 LLM 호출 전           | 프롬프트 업데이트, 메시지 자르기        |
| `wrap_model_call` | 각 LLM 호출 전후         | 요청/응답을 가로채 수정                 |
| `wrap_tool_call`  | 각 도구 호출 전후        | 도구 실행을 가로채 수정                 |
| `after_model`     | 각 LLM 응답 후           | 출력 검증, 가드레일 적용                |
| `after_agent`     | 에이전트가 완료된 후     | 결과 저장, 정리                         |

사용자 지정 미들웨어의 예는 다음과 같습니다.

```python
from dataclasses import dataclass
from typing import Callable

from langchain_openai import ChatOpenAI

from langchain.agents.middleware import (
    AgentMiddleware,
    ModelRequest
)
from langchain.agents.middleware.types import ModelResponse

@dataclass
class Context:
    user_expertise: str = "beginner"

class ExpertiseBasedToolMiddleware(AgentMiddleware):
    def wrap_model_call(
        self,
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse]
    ) -> ModelResponse:
        user_level = request.runtime.context.user_expertise

        if user_level == "expert":
            # More powerful model
            model = ChatOpenAI(model="gpt-6.1-sol")
            tools = [advanced_search, data_analysis]
        else:
            # Less powerful model
            model = ChatOpenAI(model="gpt-5-nano")
            tools = [simple_search, basic_calculator]

        return handler(request.override(model=model, tools=tools))

agent = create_agent(
    model="claude-sonnet-4-6",
    tools=[
        simple_search,
        advanced_search,
        basic_calculator,
        data_analysis
    ],
    middleware=[ExpertiseBasedToolMiddleware()],
    context_schema=Context
)
```

자세한 내용은 [전체 미들웨어 안내서](../middleware/overview.md)를 참고하세요.

### LangGraph 기반

[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)는 [LangGraph](https://docs.langchain.com/oss/python/langgraph)를 기반으로 하므로, 다음을 통해 오래 실행되는 신뢰할 수 있는 에이전트를 자동으로 기본 지원합니다.

- **지속성**

    내장 체크포인트 기능으로 대화가 세션에 걸쳐 자동으로 유지됩니다

- **스트리밍**

    토큰, 도구 호출, 추론 과정을 실시간으로 스트리밍합니다

- **휴먼 인 더 루프**

    민감한 동작 전에 사람의 승인을 받도록 에이전트 실행을 일시 정지합니다

- **시간 여행**

    대화를 어느 시점으로든 되돌리고 다른 경로와 프롬프트를 탐색합니다

이러한 기능을 사용하기 위해 LangGraph를 배울 필요는 없습니다. 바로 작동합니다.

### 구조화된 출력

[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)는 구조화된 출력 생성을 개선했습니다.

- **메인 루프 통합**: 이제 추가 LLM 호출 없이 메인 루프에서 구조화된 출력을 생성합니다
- **구조화된 출력 전략**: 모델이 도구 호출과 제공자 측 구조화된 출력 생성 중에서 선택할 수 있습니다
- **비용 절감**: 추가 LLM 호출로 인한 비용을 없앱니다

```python
from langchain.agents import create_agent
from langchain.agents.structured_output import ToolStrategy
from pydantic import BaseModel

class Weather(BaseModel):
    temperature: float
    condition: str

def weather_tool(city: str) -> str:
    """Get the weather for a city."""
    return f"it's sunny and 70 degrees in {city}"

agent = create_agent(
    "gpt-5.4-mini",
    tools=[weather_tool],
    response_format=ToolStrategy(Weather)
)

result = agent.invoke({
    "messages": [{"role": "user", "content": "What's the weather in SF?"}]
})

print(repr(result["structured_response"]))
# results in `Weather(temperature=70.0, condition='sunny')`
```

**오류 처리**: `ToolStrategy`의 `handle_errors` 매개변수로 오류 처리를 제어합니다.

- **파싱 오류**: 모델이 원하는 구조와 일치하지 않는 데이터를 생성함
- **여러 도구 호출**: 모델이 구조화된 출력 스키마에 대해 도구 호출을 2개 이상 생성함

---

## 표준 콘텐츠 블록

!!! note

    콘텐츠 블록 지원은 현재 다음 통합에서만 사용할 수 있습니다.

    - [`langchain-anthropic`](https://pypi.org/project/langchain-anthropic/)
    - [`langchain-aws`](https://pypi.org/project/langchain-aws/)
    - [`langchain-openai`](https://pypi.org/project/langchain-openai/)
    - [`langchain-google-genai`](https://pypi.org/project/langchain-google-genai/)
    - [`langchain-ollama`](https://pypi.org/project/langchain-ollama/)

    콘텐츠 블록에 대한 더 폭넓은 지원은 더 많은 제공자에 점진적으로 적용될 예정입니다.

새로운 [`content_blocks`](https://reference.langchain.com/python/langchain-core/messages/base/BaseMessage) 프로퍼티는 여러 제공자에서 작동하는 메시지 콘텐츠의 표준 표현을 도입합니다.

```python
from langchain_anthropic import ChatAnthropic

model = ChatAnthropic(model="claude-sonnet-4-6")
response = model.invoke("What's the capital of France?")

# Unified access to content blocks
for block in response.content_blocks:
    if block["type"] == "reasoning":
        print(f"Model reasoning: {block['reasoning']}")
    elif block["type"] == "text":
        print(f"Response: {block['text']}")
    elif block["type"] == "tool_call":
        print(f"Tool call: {block['name']}({block['args']})")
```

### 이점

- **제공자에 구애받지 않음**: 제공자와 관계없이 같은 API로 추론 과정, 인용, 내장 도구(웹 검색, 코드 인터프리터 등), 기타 기능에 접근합니다
- **타입 안전**: 모든 콘텐츠 블록 타입에 대한 완전한 타입 힌트를 제공합니다
- **하위 호환**: 표준 콘텐츠를 [지연해서 불러올](../messages.md#standard-content-blocks) 수 있으므로 관련된 호환되지 않는 변경이 없습니다

자세한 내용은 [콘텐츠 블록](../messages.md#standard-content-blocks) 안내서를 참고하세요.

---

## 단순화된 패키지

LangChain v1은 에이전트의 필수 구성 요소에 집중하도록 [`langchain`](https://pypi.org/project/langchain/) 패키지 네임스페이스를 간소화합니다. 정돈된 네임스페이스는 가장 유용하고 관련 있는 기능을 노출합니다.

### 네임스페이스

| 모듈 | 사용할 수 있는 것 | 참고 |
|--------|------------------|-------|
| [`langchain.agents`](https://reference.langchain.com/python/langchain/agents) | [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent), [`AgentState`](https://reference.langchain.com/python/langchain/agents/middleware/types/AgentState) | 핵심 에이전트 생성 기능 |
| [`langchain.messages`](https://reference.langchain.com/python/langchain/messages) | 메시지 타입, [콘텐츠 블록](https://reference.langchain.com/python/langchain-core/messages/content/ContentBlock), [`trim_messages`](https://reference.langchain.com/python/langchain-core/messages/utils/trim_messages) | [`langchain-core`](https://reference.langchain.com/python/langchain-core/)에서 다시 내보냄 |
| [`langchain.tools`](https://reference.langchain.com/python/langchain/tools) | [`@tool`](https://reference.langchain.com/python/langchain-core/tools/convert/tool), [`BaseTool`](https://reference.langchain.com/python/langchain-core/tools/base/BaseTool), 주입 헬퍼 | [`langchain-core`](https://reference.langchain.com/python/langchain-core/)에서 다시 내보냄 |
| [`langchain.chat_models`](https://reference.langchain.com/python/langchain/models) | [`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model), [`BaseChatModel`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel) | 통합된 모델 초기화 |
| [`langchain.embeddings`](https://reference.langchain.com/python/langchain/embeddings) | [`Embeddings`](https://reference.langchain.com/python/langchain-core/embeddings/embeddings/Embeddings), [`init_embeddings`](https://reference.langchain.com/python/langchain/embeddings/base/init_embeddings) | 임베딩 모델 |

대부분은 편의를 위해 `langchain-core`에서 다시 내보낸 것으로, 에이전트를 만드는 데 초점을 맞춘 API 표면을 제공합니다.

```python
# Agent building
from langchain.agents import create_agent

# Messages and content
from langchain.messages import AIMessage, HumanMessage

# Tools
from langchain.tools import tool

# Model initialization
from langchain.chat_models import init_chat_model
from langchain.embeddings import init_embeddings
```

### `langchain-classic`

핵심 패키지를 가볍고 초점이 분명하게 유지하기 위해 레거시 기능은 [`langchain-classic`](https://pypi.org/project/langchain-classic)으로 옮겨졌습니다.

**`langchain-classic`에 있는 것:**

- 레거시 체인과 체인 구현
- 검색기(예: `MultiQueryRetriever` 또는 이전 `langchain.retrievers` 모듈의 모든 것)
- 형식이 잘못된 모델 출력을 복구하는 출력 파서(예: `OutputFixingParser`, `RetryOutputParser`)
- 인덱싱 API
- hub 모듈(프로그래밍 방식으로 프롬프트를 관리하는 용도)
- [`langchain-community`](https://pypi.org/project/langchain-community) 내보내기
- 기타 사용 중단된 기능

이러한 기능을 사용한다면 [`langchain-classic`](https://pypi.org/project/langchain-classic)을 설치하세요.

=== "pip"

    ```bash
    pip install langchain-classic
    ```

=== "uv"

    ```bash
    uv add langchain-classic
    ```

그런 다음 임포트를 업데이트합니다.

```python hl_lines="1 2 4 5 7 8 10 11 13 14"
from langchain import ...
from langchain_classic import ...

from langchain.chains import ...
from langchain_classic.chains import ...

from langchain.retrievers import ...
from langchain_classic.retrievers import ...

from langchain.output_parsers import OutputFixingParser
from langchain_classic.output_parsers import OutputFixingParser

from langchain import hub
from langchain_classic import hub
```

## 마이그레이션 안내서

코드를 LangChain v1로 업데이트하는 데 도움이 필요하면 [마이그레이션 안내서](../migrate/langchain-v1.md)를 참고하세요.

## 문제 보고하기

1.0에서 발견한 문제는 `'v1'` [레이블](https://github.com/langchain-ai/langchain/issues?q=state%3Aopen%20label%3Av1)을 사용해 [GitHub](https://github.com/langchain-ai/langchain/issues)에 보고해 주세요.

## 추가 자료

- **[LangChain 1.0](https://blog.langchain.com/langchain-langchain-1-0-alpha-releases/)**

    발표문 읽기

- **[미들웨어 안내서](https://blog.langchain.com/agent-middleware/)**

    미들웨어 심층 분석

- **[에이전트 문서](../agents.md)**

    전체 에이전트 문서

- **[메시지 콘텐츠](../messages.md#message-content)**

    새 콘텐츠 블록 API

- **[마이그레이션 안내서](../migrate/langchain-v1.md)**

    LangChain v1로 마이그레이션하는 방법

- **[GitHub](https://github.com/langchain-ai/langchain)**

    문제를 보고하거나 기여하기

## 함께 보기

- [버전 관리](../versioning.md): 버전 번호 이해하기
- [릴리스 정책](../release-policy.md): 상세한 릴리스 정책
