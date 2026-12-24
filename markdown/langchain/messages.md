<!-- 원문: https://docs.langchain.com/oss/python/langchain/messages | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 메시지

메시지는 LangChain에서 모델을 위한 컨텍스트의 기본 단위입니다. 모델의 입력과 출력을 나타내며, LLM과 상호작용할 때 대화 상태를 표현하는 데 필요한 콘텐츠와 메타데이터를 모두 담습니다.

메시지는 다음을 담은 객체입니다.

* [**역할**](#message-types): 메시지 타입을 식별합니다(예: `system`, `user`)
* [**콘텐츠**](#message-content): 메시지의 실제 내용을 나타냅니다(텍스트, 이미지, 오디오, 문서 등)
* [**메타데이터**](#message-metadata): 응답 정보, 메시지 ID, 토큰 사용량 같은 선택적 필드

LangChain은 모든 모델 제공자에서 작동하는 표준 메시지 타입을 제공해, 어떤 모델을 호출하든 일관된 동작을 보장합니다.

## 기본 사용법

메시지를 사용하는 가장 간단한 방법은 메시지 객체를 만들어 [호출](models.md#invocation)할 때 모델에 전달하는 것입니다.

```python
from langchain.chat_models import init_chat_model
from langchain.messages import HumanMessage, AIMessage, SystemMessage

model = init_chat_model("gpt-5-nano")

system_msg = SystemMessage("You are a helpful assistant.")
human_msg = HumanMessage("Hello, how are you?")

# Use with chat models
messages = [system_msg, human_msg]
response = model.invoke(messages)  # Returns AIMessage
```

!!! tip

    여러 턴에 걸친 [에이전트](agents.md)는 긴 메시지 이력을 누적합니다. [LangSmith](https://docs.langchain.com/langsmith/observability)는 각 턴, 도구 결과, 모델 응답을 기록하므로 전체 대화를 살펴볼 수 있습니다. 추적을 활성화하려면 [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langchain)을 따르세요.

    트레이스를 모니터링하고, 문제를 감지하고, 수정안을 제안하는 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)도 설정하기를 권장합니다.

### 텍스트 프롬프트

텍스트 프롬프트는 문자열이며, 대화 이력을 유지할 필요가 없는 간단한 생성 작업에 이상적입니다.

```python
response = model.invoke("Write a haiku about spring")
```

**텍스트 프롬프트를 사용할 시점은 다음과 같습니다.**

* 단일하고 독립적인 요청일 때
* 대화 이력이 필요 없을 때
* 코드 복잡도를 최소로 유지하고 싶을 때

### 메시지 프롬프트

또는 메시지 객체의 리스트를 제공해 메시지 리스트를 모델에 전달할 수 있습니다.

```python
from langchain.messages import SystemMessage, HumanMessage, AIMessage

messages = [
    SystemMessage("You are a poetry expert"),
    HumanMessage("Write a haiku about spring"),
    AIMessage("Cherry blossoms bloom...")
]
response = model.invoke(messages)
```

**메시지 프롬프트를 사용할 시점은 다음과 같습니다.**

* 여러 턴의 대화를 관리할 때
* 멀티모달 콘텐츠(이미지, 오디오, 파일)를 다룰 때
* 시스템 지시를 포함할 때

### 딕셔너리 형식

OpenAI 채팅 완성 형식으로 메시지를 직접 지정할 수도 있습니다.

```python
messages = [
    {"role": "system", "content": "You are a poetry expert"},
    {"role": "user", "content": "Write a haiku about spring"},
    {"role": "assistant", "content": "Cherry blossoms bloom..."}
]
response = model.invoke(messages)
```

## 메시지 타입

- [시스템 메시지](#system-message): 모델에 어떻게 동작할지 알려 주고 상호작용의 컨텍스트를 제공합니다
- [사람 메시지](#human-message): 사용자 입력과 모델과의 상호작용을 나타냅니다
- [AI 메시지](#ai-message): 텍스트 콘텐츠, 도구 호출, 메타데이터를 포함해 모델이 생성한 응답
- [도구 메시지](#tool-message): [도구 호출](models.md#tool-calling)의 출력을 나타냅니다

### 시스템 메시지

[`SystemMessage`](https://reference.langchain.com/python/langchain-core/messages/system/SystemMessage)는 모델의 동작을 준비시키는 초기 지시를 나타냅니다. 시스템 메시지를 사용해 어조를 정하고, 모델의 역할을 정의하고, 응답 지침을 세울 수 있습니다.

```python title="Basic instructions"
system_msg = SystemMessage("You are a helpful coding assistant.")

messages = [
    system_msg,
    HumanMessage("How do I create a REST API?")
]
response = model.invoke(messages)
```

```python title="Detailed persona"
from langchain.messages import SystemMessage, HumanMessage

system_msg = SystemMessage("""
You are a senior Python developer with expertise in web frameworks.
Always provide code examples and explain your reasoning.
Be concise but thorough in your explanations.
""")

messages = [
    system_msg,
    HumanMessage("How do I create a REST API?")
]
response = model.invoke(messages)
```

---

### 사람 메시지

[`HumanMessage`](https://reference.langchain.com/python/langchain-core/messages/human/HumanMessage)는 사용자 입력과 상호작용을 나타냅니다. 텍스트, 이미지, 오디오, 파일 등 모든 종류의 멀티모달 [콘텐츠](#message-content)를 담을 수 있습니다.

대화 요약처럼 사용자가 입력하지 않은 사람 메시지를 에이전트가 추가할 때는 그 메시지를 [알림 메타데이터](#notifications)로 표시할 수 있습니다.

#### 텍스트 콘텐츠

=== "메시지 객체"

    ```python
    response = model.invoke([
      HumanMessage("What is machine learning?")
    ])
    ```

=== "문자열 단축 표기"

    ```python
    # Using a string is a shortcut for a single HumanMessage
    response = model.invoke("What is machine learning?")
    ```

#### 메시지 메타데이터

```python title="Add metadata"
human_msg = HumanMessage(
    content="Hello!",
    name="alice",  # Optional: identify different users
    id="msg_123",  # Optional: unique identifier for tracing
)
```

!!! note

    `name` 필드의 동작은 제공자마다 다릅니다. 사용자 식별에 사용하는 제공자도 있고 무시하는 제공자도 있습니다. 확인하려면 모델 제공자의 [레퍼런스](https://reference.langchain.com/python/integrations/)를 참고하세요.

---

### AI 메시지

[`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)는 모델 호출의 출력을 나타냅니다. 나중에 접근할 수 있는 멀티모달 데이터, 도구 호출, 제공자별 메타데이터를 포함할 수 있습니다.

```python
response = model.invoke("Explain AI")
print(type(response))  # <class 'langchain.messages.AIMessage'>
```

모델을 호출하면 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage) 객체를 반환하며, 여기에는 응답의 모든 관련 메타데이터가 들어 있습니다.

제공자마다 메시지 타입에 가중치를 두거나 맥락을 부여하는 방식이 다릅니다. 그래서 새 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage) 객체를 직접 만들어 마치 모델에서 온 것처럼 메시지 이력에 넣는 것이 도움이 될 때가 있습니다.

```python
from langchain.messages import AIMessage, SystemMessage, HumanMessage

# Create an AI message manually (e.g., for conversation history)
ai_msg = AIMessage("I'd be happy to help you with that question!")

# Add to conversation history
messages = [
    SystemMessage("You are a helpful assistant"),
    HumanMessage("Can you help me?"),
    ai_msg,  # Insert as if it came from the model
    HumanMessage("Great! What's 2+2?")
]

response = model.invoke(messages)
```

??? note "어트리뷰트"

    - `text` (`string`)

        메시지의 텍스트 콘텐츠.

    - `content` (`string | dict[]`)

        메시지의 원시 콘텐츠.

    - `content_blocks` (`ContentBlock[]`)

        메시지의 표준화된 [콘텐츠 블록](#message-content).

    - `tool_calls` (`dict[] | None`)

        모델이 만든 도구 호출.

        호출된 도구가 없으면 비어 있습니다.

    - `id` (`string`)

        메시지의 고유 식별자(LangChain이 자동으로 생성하거나 제공자 응답에서 반환됨)

    - `usage_metadata` (`dict | None`)

        메시지의 사용량 메타데이터. 사용할 수 있는 경우 토큰 수를 담을 수 있습니다.

    - `response_metadata` (`ResponseMetadata | None`)

        메시지의 응답 메타데이터.

#### 도구 호출

모델이 [도구 호출](models.md#tool-calling)을 하면 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)에 포함됩니다.

```python
from langchain.chat_models import init_chat_model

model = init_chat_model("gpt-5-nano")

def get_weather(location: str) -> str:
    """Get the weather at a location."""
    ...

model_with_tools = model.bind_tools([get_weather])
response = model_with_tools.invoke("What's the weather in Paris?")

for tool_call in response.tool_calls:
    print(f"Tool: {tool_call['name']}")
    print(f"Args: {tool_call['args']}")
    print(f"ID: {tool_call['id']}")
```

추론이나 인용 같은 다른 구조화된 데이터도 메시지 [콘텐츠](#message-content)에 나타날 수 있습니다.

#### 토큰 사용량

[`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)는 [`usage_metadata`](https://reference.langchain.com/python/langchain-core/messages/ai/UsageMetadata) 필드에 토큰 수와 기타 사용량 메타데이터를 담을 수 있습니다.

```python
from langchain.chat_models import init_chat_model

model = init_chat_model("gpt-5-nano")

response = model.invoke("Hello!")
response.usage_metadata
```

```
{'input_tokens': 8,
 'output_tokens': 304,
 'total_tokens': 312,
 'input_token_details': {'audio': 0, 'cache_read': 0},
 'output_token_details': {'audio': 0, 'reasoning': 256}}
```

자세한 내용은 [`UsageMetadata`](https://reference.langchain.com/python/langchain-core/messages/ai/UsageMetadata)를 참고하세요.

#### 종료 이유

!!! note

    종료 이유 필드에는 `langchain-core>=1.8.4`와, `langchain-openai>=1.8.5`, `langchain-anthropic>=1.7.12`, `langchain-google-genai>=4.5.2`, `langchain-aws>=1.10.0`처럼 종료 이유를 매핑하는 통합이 필요합니다.

[`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)는 모델이 멈춘 이유를 `response_metadata`에 기록합니다.

| 키 | 값 |
| --- | ----- |
| `finish_reason` | Anthropic의 `end_turn`이나 Gemini의 `MAX_TOKENS` 같은 제공자의 원시 값. |
| `normalized_finish_reason` | 같은 이유를 아래에 나열한 공유 값 집합으로 나타낸 것. |
| `finish_state` | Anthropic 전용. `complete`, 또는 턴을 계속하려면 호출자가 요청을 한 번 더 보내야 할 때(`pause_turn`) `suspended`. |

| `normalized_finish_reason` | 의미 |
| -------------------------- | ------- |
| `stop` | 모델이 답변을 마쳤습니다. |
| `length` | 출력이 토큰 한도에 도달했습니다. |
| `context_exceeded` | 대화가 컨텍스트 윈도 한도에 도달했습니다. |
| `tool_call` | 모델이 도구 호출을 요청하고 있습니다. |
| `content_filter` | 제공자의 안전 또는 정책 필터가 출력을 차단했습니다. |
| `refusal` | 모델이 답변을 거절했습니다. 메시지에는 [`refusal` 콘텐츠 블록](#content-block-reference)도 있습니다. |
| `error` | 응답이 오류 상태로 끝났지만 출력은 반환되었습니다. |
| `other` | LangChain에 제공자의 값에 대한 매핑이 없습니다. `finish_reason`을 확인하세요. |

제공자에 걸쳐 같은 결과를 처리하려면 `normalized_finish_reason`을, 제공자의 정확한 값이 필요하면 `finish_reason`을 사용하세요.

```python
response = model.invoke("Hello!")
if response.response_metadata.get("normalized_finish_reason") == "length":
    ...  # Retry with a higher token limit, or continue the answer
```

이 키들은 제공자 통합이 설정하므로, 통합이 종료 이유를 매핑하지 않거나 제공자가 보고하지 않으면 존재하지 않습니다. `invoke`와 이벤트 스트리밍의 메시지에는 있지만 `stream`의 개별 청크에는 없습니다.

#### 불완전한 스트림

!!! note

    `langchain-core>=1.9.3`이 필요합니다.

응답 도중에 연결이 끊기는 경우처럼, 제공자는 오류를 보내지 않고 스트림을 일찍 닫을 수 있습니다. 그러면 그때까지 받은 청크가 완전한 메시지처럼 보여, 에이전트가 잘린 답변을 최종 답변으로 오해할 수 있습니다.

이를 감지하기 위해 채팅 모델은 스트림이 끝났는데 종료 이유(`finish_reason`, `normalized_finish_reason`, `finish_state`)를 담은 청크가 없으면 [`IncompleteStreamError`](https://reference.langchain.com/python/langchain-core/exceptions/IncompleteStreamError)를 발생시킬 수 있습니다. 이 오류는 재시도할 수 있으므로 [재시도 미들웨어](middleware/built-in.md#model-retry)가 기본적으로 재시도합니다. `raw_message`에는 부분 응답이 담깁니다.

API가 항상 종료 이유와 함께 스트림을 끝내는 통합은 이 검사를 기본으로 활성화합니다. 직접 설정하려면 `require_finish_signal`을 사용하세요.

```python
from langchain.chat_models import init_chat_model

# Turn the check off, for example for a server that does not send a finish reason
model = init_chat_model("openai:gpt-6.1-sol", require_finish_signal=False)
```

!!! warning

    항상 종료 이유를 보내는 모델에만 이 검사를 활성화하세요. 모델이 종료 이유를 보내지 않으면 모든 스트림이 실패합니다.

#### 스트리밍과 청크

스트리밍 중에는 전체 메시지 객체로 결합할 수 있는 [`AIMessageChunk`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessageChunk) 객체를 받습니다.

```python
chunks = []
full_message = None
for chunk in model.stream("Hi"):
    chunks.append(chunk)
    print(chunk.text)
    full_message = chunk if full_message is None else full_message + chunk
```

!!! note

    자세히 알아보려면 다음을 참고하세요.

    - [채팅 모델에서 토큰 스트리밍하기](models.md#stream)
    - [에이전트에서 토큰 및/또는 단계 스트리밍하기](streaming.md)

---

### 도구 메시지

[도구 호출](models.md#tool-calling)을 지원하는 모델에서는 AI 메시지에 도구 호출이 포함될 수 있습니다. 도구 메시지는 단일 도구 실행의 결과를 모델에 다시 전달하는 데 사용됩니다.

[도구](tools.md)는 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage) 객체를 직접 생성할 수 있습니다. 아래에 간단한 예를 보여 줍니다. 자세한 내용은 [도구 안내서](tools.md)를 읽어 보세요.

미들웨어가 도구를 실행하는 대신 도구 메시지를 만들 때는 그 메시지를 [알림 메타데이터](#notifications)로 표시할 수 있습니다. 예를 들어 [휴먼 인 더 루프 미들웨어](human-in-the-loop.md#interrupt-decision-types)는 `reject`나 `respond` 결정에 대한 도구 메시지를 표시합니다.

```python
from langchain.messages import AIMessage
from langchain.messages import ToolMessage

# After a model makes a tool call
# (Here, we demonstrate manually creating the messages for brevity)
ai_message = AIMessage(
    content=[],
    tool_calls=[{
        "name": "get_weather",
        "args": {"location": "San Francisco"},
        "id": "call_123"
    }]
)

# Execute tool and create result message
weather_result = "Sunny, 72°F"
tool_message = ToolMessage(
    content=weather_result,
    tool_call_id="call_123"  # Must match the call ID
)

# Continue conversation
messages = [
    HumanMessage("What's the weather in San Francisco?"),
    ai_message,  # Model's tool call
    tool_message,  # Tool execution result
]
response = model.invoke(messages)  # Model processes the result
```

??? note "어트리뷰트"

    - `content`(`string`, 필수)

        문자열로 변환된 도구 호출의 출력.

    - `tool_call_id`(`string`, 필수)

        이 메시지가 응답하는 도구 호출의 ID. [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)에 있는 도구 호출의 ID와 일치해야 합니다.

    - `name`(`string`, 필수)

        호출된 도구의 이름.

    - `artifact` (`dict`)

        모델에는 보내지 않지만 프로그램에서 접근할 수 있는 추가 데이터.

!!! note

    `artifact` 필드는 모델에 보내지 않지만 프로그램에서 접근할 수 있는 보충 데이터를 저장합니다. 모델의 컨텍스트를 어지럽히지 않고 원시 결과, 디버깅 정보, 이후 처리를 위한 데이터를 저장하는 데 유용합니다.

    ??? note "예제: 검색 메타데이터에 artifact 사용하기"

        예를 들어 [검색](https://docs.langchain.com/oss/python/deepagents/retrieval) 도구는 모델이 참고할 구절을 문서에서 검색할 수 있습니다. 메시지의 `content`에는 모델이 참고할 텍스트가 들어 있고, `artifact`에는 애플리케이션이 (예: 페이지를 렌더링하는 데) 사용할 수 있는 문서 식별자나 기타 메타데이터를 담을 수 있습니다. 아래 예제를 참고하세요.

        ```python
        from langchain.messages import ToolMessage

        # Sent to model
        message_content = "It was the best of times, it was the worst of times."

        # Artifact available downstream
        artifact = {"document_id": "doc_123", "page": 0}

        tool_message = ToolMessage(
            content=message_content,
            tool_call_id="call_123",
            name="search_books",
            artifact=artifact,
        )
        ```

        LangChain으로 검색 [에이전트](agents.md)를 만드는 처음부터 끝까지의 예제는 [RAG 튜토리얼](https://docs.langchain.com/oss/python/deepagents/rag)을 참고하세요.

---

## 메시지 콘텐츠

메시지의 콘텐츠는 모델에 보내는 데이터의 페이로드라고 생각할 수 있습니다. 메시지에는 느슨하게 타입이 지정된 `content` 어트리뷰트가 있으며, 문자열과 타입이 지정되지 않은 객체(예: 딕셔너리)의 리스트를 지원합니다. 덕분에 [멀티모달](#multimodal) 콘텐츠와 기타 데이터 같은 제공자 고유 구조를 LangChain 채팅 모델에서 직접 지원할 수 있습니다.

이와 별도로 LangChain은 텍스트, 추론, 인용, 멀티모달 데이터, 서버 측 도구 호출, 기타 메시지 콘텐츠를 위한 전용 콘텐츠 타입을 제공합니다. 아래의 [콘텐츠 블록](#standard-content-blocks)을 참고하세요.

LangChain 채팅 모델은 `content` 어트리뷰트에 담긴 메시지 콘텐츠를 받습니다.

여기에는 다음 중 하나가 들어갈 수 있습니다.

1. 문자열
2. 제공자 고유 형식의 콘텐츠 블록 리스트
3. [LangChain 표준 콘텐츠 블록](#standard-content-blocks)의 리스트

[멀티모달](#multimodal) 입력을 사용하는 예는 아래를 참고하세요.

```python
from langchain.messages import HumanMessage

# String content
human_message = HumanMessage("Hello, how are you?")

# Provider-native format (e.g., OpenAI)
human_message = HumanMessage(content=[
    {"type": "text", "text": "Hello, how are you?"},
    {"type": "image_url", "image_url": {"url": "https://example.com/image.jpg"}}
])

# List of standard content blocks
human_message = HumanMessage(content_blocks=[
    {"type": "text", "text": "Hello, how are you?"},
    {"type": "image", "url": "https://example.com/image.jpg"},
])
```

!!! tip

    메시지를 초기화할 때 `content_blocks`를 지정해도 메시지의 `content`가 채워지지만, 이를 위한 타입 안전한 인터페이스를 제공합니다.

### 표준 콘텐츠 블록

LangChain은 제공자에 걸쳐 작동하는 메시지 콘텐츠의 표준 표현을 제공합니다.

메시지 객체는 `content` 어트리뷰트를 표준적이고 타입 안전한 표현으로 지연 파싱하는 `content_blocks` 프로퍼티를 구현합니다. 예를 들어 [`ChatAnthropic`](https://docs.langchain.com/oss/python/integrations/chat/anthropic)이나 [`ChatOpenAI`](https://docs.langchain.com/oss/python/integrations/chat/openai)가 생성한 메시지에는 해당 제공자 형식의 `thinking` 또는 `reasoning` 블록이 포함되지만, 일관된 [`ReasoningContentBlock`](#content-block-reference) 표현으로 지연 파싱할 수 있습니다.

=== "Anthropic"

    ```python
    from langchain.messages import AIMessage

    message = AIMessage(
        content=[
            {"type": "thinking", "thinking": "...", "signature": "WaUjzkyp..."},
            {"type": "text", "text": "..."},
        ],
        response_metadata={"model_provider": "anthropic"}
    )
    message.content_blocks
    ```

    ```
    [{'type': 'reasoning',
      'reasoning': '...',
      'extras': {'signature': 'WaUjzkyp...'}},
     {'type': 'text', 'text': '...'}]
    ```

=== "OpenAI"

    ```python
    from langchain.messages import AIMessage

    message = AIMessage(
        content=[
            {
                "type": "reasoning",
                "id": "rs_abc123",
                "summary": [
                    {"type": "summary_text", "text": "summary 1"},
                    {"type": "summary_text", "text": "summary 2"},
                ],
            },
            {"type": "text", "text": "...", "id": "msg_abc123"},
        ],
        response_metadata={"model_provider": "openai"}
    )
    message.content_blocks
    ```

    ```
    [{'type': 'reasoning', 'id': 'rs_abc123', 'reasoning': 'summary 1'},
     {'type': 'reasoning', 'id': 'rs_abc123', 'reasoning': 'summary 2'},
     {'type': 'text', 'text': '...', 'id': 'msg_abc123'}]
    ```

원하는 추론 제공자를 시작하려면 [통합 안내서](https://docs.langchain.com/oss/python/integrations/providers/overview)를 참고하세요.

!!! note

    **표준 콘텐츠 직렬화하기**

    LangChain 바깥의 애플리케이션이 표준 콘텐츠 블록 표현에 접근해야 한다면, 메시지 콘텐츠에 콘텐츠 블록을 저장하도록 선택할 수 있습니다.

    그러려면 `LC_OUTPUT_VERSION` 환경 변수를 `v1`로 설정하세요. 또는 `output_version="v1"`로 채팅 모델을 초기화하세요.

    ```python
    from langchain.chat_models import init_chat_model

    model = init_chat_model("gpt-5-nano", output_version="v1")
    ```

### 멀티모달

**멀티모달**(multimodality)은 텍스트, 오디오, 이미지, 비디오처럼 서로 다른 형태의 데이터를 다루는 능력을 뜻합니다. LangChain에는 제공자에 걸쳐 사용할 수 있는 이런 데이터의 표준 타입이 있습니다.

[채팅 모델](models.md)은 멀티모달 데이터를 입력으로 받고 출력으로 생성할 수 있습니다. 아래에 멀티모달 데이터가 있는 입력 메시지의 짧은 예를 보여 줍니다.

!!! note

    추가 키는 콘텐츠 블록의 최상위에 넣거나 `"extras": {"key": value}` 안에 중첩할 수 있습니다.

    예를 들어 [OpenAI](https://docs.langchain.com/oss/python/integrations/chat/openai)는 PDF에 파일 이름이 필요합니다. 구체적인 내용은 선택한 모델의 [제공자 페이지](https://docs.langchain.com/oss/python/integrations/providers/overview)를 참고하세요.

=== "이미지 입력"

    ```python
    # From URL
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe the content of this image."},
            {"type": "image", "url": "https://example.com/path/to/image.jpg"},
        ]
    }

    # From base64 data
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe the content of this image."},
            {
                "type": "image",
                "base64": "AAAAIGZ0eXBtcDQyAAAAAGlzb21tcDQyAAACAGlzb2...",
                "mime_type": "image/jpeg",
            },
        ]
    }

    # From provider-managed File ID
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe the content of this image."},
            {"type": "image", "file_id": "file-abc123"},
        ]
    }
    ```

=== "PDF 문서 입력"

    ```python
    # From URL
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe the content of this document."},
            {"type": "file", "url": "https://example.com/path/to/document.pdf"},
        ]
    }

    # From base64 data
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe the content of this document."},
            {
                "type": "file",
                "base64": "AAAAIGZ0eXBtcDQyAAAAAGlzb21tcDQyAAACAGlzb2...",
                "mime_type": "application/pdf",
            },
        ]
    }

    # From provider-managed File ID
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe the content of this document."},
            {"type": "file", "file_id": "file-abc123"},
        ]
    }
    ```

=== "오디오 입력"

    ```python
    # From base64 data
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe the content of this audio."},
            {
                "type": "audio",
                "base64": "AAAAIGZ0eXBtcDQyAAAAAGlzb21tcDQyAAACAGlzb2...",
                "mime_type": "audio/wav",
            },
        ]
    }

    # From provider-managed File ID
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe the content of this audio."},
            {"type": "audio", "file_id": "file-abc123"},
        ]
    }
    ```

=== "비디오 입력"

    ```python
    # From base64 data
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe the content of this video."},
            {
                "type": "video",
                "base64": "AAAAIGZ0eXBtcDQyAAAAAGlzb21tcDQyAAACAGlzb2...",
                "mime_type": "video/mp4",
            },
        ]
    }

    # From provider-managed File ID
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": "Describe the content of this video."},
            {"type": "video", "file_id": "file-abc123"},
        ]
    }
    ```

!!! warning

    모든 모델이 모든 파일 타입을 지원하지는 않습니다. 지원되는 형식과 크기 제한은 모델 제공자의 [레퍼런스](https://reference.langchain.com/python/integrations/)를 확인하세요.

### 콘텐츠 블록 레퍼런스

콘텐츠 블록은 (메시지를 만들 때나 `content_blocks` 프로퍼티에 접근할 때 모두) 타입이 지정된 딕셔너리의 리스트로 표현됩니다. 리스트의 각 항목은 다음 블록 타입 중 하나를 따라야 합니다.

??? note "핵심"

    ??? note "TextContentBlock"

        **용도:** 표준 텍스트 출력

        - `type`(`string`, 필수)

            항상 `"text"`

        - `text`(`string`, 필수)

            텍스트 콘텐츠

        - `annotations` (`object[]`)

            텍스트에 대한 어노테이션 리스트

        - `extras` (`object`)

            제공자별 추가 데이터

        **예제:**

        ```python
        {
            "type": "text",
            "text": "Hello world",
            "annotations": []
        }
        ```

    ??? note "ReasoningContentBlock"

        **용도:** 모델의 추론 단계

        - `type`(`string`, 필수)

            항상 `"reasoning"`

        - `reasoning` (`string`)

            추론 콘텐츠

        - `extras` (`object`)

            제공자별 추가 데이터

        **예제:**

        ```python
        {
            "type": "reasoning",
            "reasoning": "The user is asking about...",
            "extras": {"signature": "abc123"},
        }
        ```

    ??? note "RefusalContentBlock"

        **용도:** OpenAI `refusal` 콘텐츠 파트, Anthropic `stop_reason="refusal"`, Gemini 안전 차단처럼 모델 제공자가 보고하는 명시적 거부. LangChain은 모델이 일반 텍스트로 쓴 거부는 감지하지 않습니다. `langchain-core>=1.7.5`가 필요합니다.

        - `type`(`string`, 필수)

            항상 `"refusal"`

        - `refusal`(`string`, 필수)

            거부 메시지. 제공자가 보내지 않았으면 빈 문자열

        - `extras` (`object`)

            Anthropic의 거부 `category`나 Gemini의 `finish_reason` 또는 `block_reason` 같은 제공자별 추가 데이터

        **예제:**

        ```python
        {
            "type": "refusal",
            "refusal": "",
            "extras": {"category": "cyber"},
        }
        ```

??? note "멀티모달"

    ??? note "ImageContentBlock"

        **용도:** 이미지 데이터

        - `type`(`string`, 필수)

            항상 `"image"`

        - `url` (`string`)

            이미지 위치를 가리키는 URL.

        - `base64` (`string`)

            Base64로 인코딩된 이미지 데이터.

        - `id` (`string`)

            이 콘텐츠 블록의 고유 식별자(제공자나 LangChain이 생성).

        - `mime_type` (`string`)

            이미지 [MIME 타입](https://www.iana.org/assignments/media-types/media-types.xhtml#image)(예: `image/jpeg`, `image/png`). base64 데이터에는 필수입니다.

    ??? note "AudioContentBlock"

        **용도:** 오디오 데이터

        - `type`(`string`, 필수)

            항상 `"audio"`

        - `url` (`string`)

            오디오 위치를 가리키는 URL.

        - `base64` (`string`)

            Base64로 인코딩된 오디오 데이터.

        - `id` (`string`)

            이 콘텐츠 블록의 고유 식별자(제공자나 LangChain이 생성).

        - `mime_type` (`string`)

            오디오 [MIME 타입](https://www.iana.org/assignments/media-types/media-types.xhtml#audio)(예: `audio/mpeg`, `audio/wav`). base64 데이터에는 필수입니다.

    ??? note "VideoContentBlock"

        **용도:** 비디오 데이터

        - `type`(`string`, 필수)

            항상 `"video"`

        - `url` (`string`)

            비디오 위치를 가리키는 URL.

        - `base64` (`string`)

            Base64로 인코딩된 비디오 데이터.

        - `id` (`string`)

            이 콘텐츠 블록의 고유 식별자(제공자나 LangChain이 생성).

        - `mime_type` (`string`)

            비디오 [MIME 타입](https://www.iana.org/assignments/media-types/media-types.xhtml#video)(예: `video/mp4`, `video/webm`). base64 데이터에는 필수입니다.

    ??? note "FileContentBlock"

        **용도:** 일반 파일(PDF 등)

        - `type`(`string`, 필수)

            항상 `"file"`

        - `url` (`string`)

            파일 위치를 가리키는 URL.

        - `base64` (`string`)

            Base64로 인코딩된 파일 데이터.

        - `id` (`string`)

            이 콘텐츠 블록의 고유 식별자(제공자나 LangChain이 생성).

        - `mime_type` (`string`)

            파일 [MIME 타입](https://www.iana.org/assignments/media-types/media-types.xhtml)(예: `application/pdf`). base64 데이터에는 필수입니다.

    ??? note "PlainTextContentBlock"

        **용도:** 문서 텍스트(`.txt`, `.md`)

        - `type`(`string`, 필수)

            항상 `"text-plain"`

        - `text` (`string`)

            텍스트 콘텐츠

        - `mime_type` (`string`)

            텍스트의 [MIME 타입](https://www.iana.org/assignments/media-types/media-types.xhtml)(예: `text/plain`, `text/markdown`)

??? note "도구 호출"

    ??? note "ToolCall"

        **용도:** 함수 호출

        - `type`(`string`, 필수)

            항상 `"tool_call"`

        - `name`(`string`, 필수)

            호출할 도구의 이름

        - `args`(`object`, 필수)

            도구에 전달할 인수

        - `id`(`string`, 필수)

            이 도구 호출의 고유 식별자

        **예제:**

        ```python
        {
            "type": "tool_call",
            "name": "search",
            "args": {"query": "weather"},
            "id": "call_123"
        }
        ```

    ??? note "ToolCallChunk"

        **용도:** 스트리밍되는 도구 호출 조각

        - `type`(`string`, 필수)

            항상 `"tool_call_chunk"`

        - `name` (`string`)

            호출되는 도구의 이름

        - `args` (`string`)

            부분적인 도구 인수(불완전한 JSON일 수 있음)

        - `id` (`string`)

            도구 호출 식별자

        - `index` (`number | string`)

            스트림에서 이 청크의 위치

    ??? note "InvalidToolCall"

        **용도:** JSON 파싱 오류를 잡기 위한, 형식이 잘못된 호출.

        - `type`(`string`, 필수)

            항상 `"invalid_tool_call"`

        - `name` (`string`)

            호출에 실패한 도구의 이름

        - `args` (`object`)

            도구에 전달할 인수

        - `error` (`string`)

            무엇이 잘못되었는지에 대한 설명

??? note "서버 측 도구 실행"

    ??? note "ServerToolCall"

        **용도:** 서버 측에서 실행되는 도구 호출.

        - `type`(`string`, 필수)

            항상 `"server_tool_call"`

        - `id`(`string`, 필수)

            도구 호출과 연관된 식별자.

        - `name`(`string`, 필수)

            호출할 도구의 이름.

        - `args`(`string`, 필수)

            부분적인 도구 인수(불완전한 JSON일 수 있음)

    ??? note "ServerToolCallChunk"

        **용도:** 스트리밍되는 서버 측 도구 호출 조각

        - `type`(`string`, 필수)

            항상 `"server_tool_call_chunk"`

        - `id` (`string`)

            도구 호출과 연관된 식별자.

        - `name` (`string`)

            호출되는 도구의 이름

        - `args` (`string`)

            부분적인 도구 인수(불완전한 JSON일 수 있음)

        - `index` (`number | string`)

            스트림에서 이 청크의 위치

    ??? note "ServerToolResult"

        **용도:** 검색 결과

        - `type`(`string`, 필수)

            항상 `"server_tool_result"`

        - `tool_call_id`(`string`, 필수)

            대응하는 서버 도구 호출의 식별자.

        - `id` (`string`)

            서버 도구 결과와 연관된 식별자.

        - `status`(`string`, 필수)

            서버 측 도구의 실행 상태. `"success"` 또는 `"error"`.

        - `output`

            실행된 도구의 출력.

??? note "제공자별 블록"

    ??? note "NonStandardContentBlock"

        **용도:** 제공자별 우회 수단

        - `type`(`string`, 필수)

            항상 `"non_standard"`

        - `value`(`object`, 필수)

            제공자별 데이터 구조

        **사용법:** 실험적이거나 특정 제공자에만 있는 기능에 사용

        `langchain-core`가 표준 블록 타입을 추가하면, 이에 맞는 페이로드는 `non_standard`에서 나와 새 타입으로 옮겨집니다. 페이로드가 계속 `non_standard`로 남는다고 가정하지 말고 `type`으로 분기하세요. 그리고 제공자 패키지를 `langchain-core`와 함께 업그레이드하세요.

    그 밖의 제공자별 콘텐츠 타입은 각 모델 제공자의 [레퍼런스 문서](https://docs.langchain.com/oss/python/integrations/providers/overview)에서 찾을 수 있습니다.

!!! tip

    표준 타입 정의는 [API 레퍼런스](https://reference.langchain.com/python/langchain/messages)에서 확인하세요.

!!! info

    콘텐츠 블록은 기존 코드와의 하위 호환성을 유지하면서 제공자에 걸쳐 콘텐츠 형식을 표준화하기 위해 LangChain v1에서 메시지의 새 프로퍼티로 도입되었습니다.

    콘텐츠 블록은 [`content`](https://reference.langchain.com/python/langchain-core/messages/base/BaseMessage) 프로퍼티를 대체하는 것이 아니라, 메시지의 콘텐츠를 표준화된 형식으로 접근하는 데 사용할 수 있는 새 프로퍼티입니다.

## 알림

에이전트 하네스는 백그라운드 작업 업데이트나 대화 요약처럼 사용자가 입력하지 않은 사람 메시지를 추가할 때가 있습니다. 알림 메타데이터는 프런트엔드가 이런 메시지를 사용자 입력과 다르게 표시할 수 있도록 표시해 줍니다. 미들웨어는 도구를 실행하는 대신 만든 도구 메시지도 표시할 수 있습니다.

!!! note

    알림 메타데이터에는 `langchain-core>=1.7.2`가 필요합니다.

`add_notification_metadata`는 메시지를 추가한 기능의 이름을 나타내는 `source`와, 그 기능의 필드를 담은 선택적 `data`가 있는 `HumanMessage` 또는 `ToolMessage`의 사본을 반환합니다.

```python
from langchain.messages import HumanMessage
from langchain_core.messages import add_notification_metadata

notification = add_notification_metadata(
    HumanMessage("Background task t_42 finished."),
    source="background_job",
    data={"task_id": "t_42", "status": "success"},
)
```

`get_notification_metadata`는 알림의 `source`와 `data`를 반환하고, 다른 메시지에는 `None`을 반환합니다.

```python
from langchain_core.messages import get_notification_metadata

for message in messages:
    metadata = get_notification_metadata(message)
    if metadata is None:
        print(message.text)  # A regular message
    else:
        print(f"[{metadata['source']}]", metadata.get("data"))
```

메타데이터는 메시지 콘텐츠를 바꾸지 않습니다. 모델은 작성된 그대로 콘텐츠를 읽습니다. LangChain의 채팅 모델 통합은 메타데이터를 모델에 보내지 않습니다. 스레드에 입력을 보낼 수 있는 사람은 누구나 메타데이터를 설정할 수 있으므로, 메시지를 신뢰할지 판단하는 데 사용하지 마세요. 알림은 도구 메시지일 수 있으므로, 알림을 사용자 입력으로 표시하기 전에 메시지 타입을 확인하세요.

LangChain의 알림 출처는 다음과 같습니다.

| 출처 | 추가되는 시점 | 세부 정보 |
| --- | --- | --- |
| `hitl_interrupt_decision` | 휴먼 인 더 루프 미들웨어가 `reject`나 `respond` 결정에 대한 도구 메시지를 만들 때. `data`에 `decision`이 있습니다. | [인터럽트 결정 타입](human-in-the-loop.md#interrupt-decision-types) |
| `summarization` | 요약 미들웨어가 대화 이력을 요약할 때. | [요약](middleware/built-in.md#summarization) |

Deep Agents의 알림 출처는 다음과 같습니다.

| 출처 | 추가되는 시점 | 세부 정보 |
| --- | --- | --- |
| `async_subagent` | 비동기 서브에이전트 작업이 끝나거나, 실패하거나, 입력을 기다릴 때. `data`는 작업 이벤트입니다. | [비동기 서브에이전트](https://docs.langchain.com/oss/python/deepagents/async-subagents#understand-the-lifecycle) |
| `summarization` | 에이전트가 대화 이력을 요약할 때. | [요약](https://docs.langchain.com/oss/python/deepagents/context-engineering#summarization) |
| `pinned_skill` | 에이전트가 고정된 스킬을 대화에 추가할 때. | [스킬 고정](https://docs.langchain.com/oss/python/deepagents/skills#pin-skills) |
| `rubric_grader` | 루브릭 평가기가 에이전트에 출력을 수정하라고 요청할 때. | [평가 루브릭](https://docs.langchain.com/oss/python/deepagents/rubric#rubric-verdicts) |
| `read_file_media` | `read_file`이 비디오 파일에서 추출한 프레임을 첨부할 때. `data`에 `path`와 `tool_call_id`가 있습니다. | [내장 `read_file` 도구](https://docs.langchain.com/oss/python/deepagents/multimodal#built-in-read_file-tool) |

## 직렬화

저장하기 위해 메시지를 일반 객체로 직렬화하고 다시 메시지 인스턴스로 역직렬화할 수 있습니다. 대화 이력을 저장하고 세션을 재개하는 데 유용합니다.

```python
from langchain.messages import HumanMessage
from langchain_core.load import dumpd, load

message = HumanMessage("What is the capital of France?")

# Serialize to a plain dict
serialized = dumpd(message)

# Deserialize back to a message object
restored = load(serialized)
```

!!! warning

    **`load()`는 Python 객체를 인스턴스화하며 역직렬화 중에 부수 효과를 일으킬 수 있습니다. 신뢰할 수 없거나 인증되지 않은 출처의 데이터에는 절대로 `load()`를 호출하지 마세요.**

## 채팅 모델과 함께 사용하기

[채팅 모델](models.md)은 메시지 객체의 시퀀스를 입력으로 받아 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)를 출력으로 반환합니다. 상호작용은 무상태인 경우가 많으므로, 간단한 대화 루프는 점점 길어지는 메시지 리스트로 모델을 호출하는 방식입니다.

자세히 알아보려면 아래 안내서를 참고하세요.

- [대화 이력을 저장하고 관리](short-term-memory.md)하는 내장 기능
- [메시지 자르기와 요약](short-term-memory.md#common-patterns)을 포함한 컨텍스트 윈도 관리 전략
