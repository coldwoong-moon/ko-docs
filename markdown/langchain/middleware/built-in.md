<!-- 원문: https://docs.langchain.com/oss/python/langchain/middleware/built-in | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 미리 만들어진 미들웨어

흔한 에이전트 사용 사례를 위한 미리 만들어진 미들웨어

LangChain은 흔한 사용 사례를 위한 미리 만들어진 미들웨어를 제공합니다. 각 미들웨어는 프로덕션에서 사용할 수 있으며 필요에 맞게 설정할 수 있습니다.

!!! note

    [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)(`create_deep_agent` / `createDeepAgent`)를 사용하나요? 이 경우 미들웨어는 [사용자 지정](https://docs.langchain.com/oss/python/deepagents/customization#middleware) API로 추가합니다.

## 제공자에 구애받지 않는 미들웨어

다음 미들웨어는 모든 LLM 제공자에서 작동합니다.

| 미들웨어 | 설명 |
|------------|-------------|
| [도구 오류](#tool-error) | 도구 실행 예외를 잡아 모델을 위한 오류 메시지로 변환합니다. |
| [도구 재시도](#tool-retry) | 실패한 도구 호출을 지수 백오프로 자동 재시도합니다. |
| [모델 재시도](#model-retry) | 실패한 모델 호출을 지수 백오프로 자동 재시도합니다. |
| [모델 폴백](#model-fallback) | 기본 모델이 실패하면 대체 모델로 자동 전환합니다. |
| [모델 거부](#model-refusal) | 모델이 거부하면 거부를 최종 답변으로 취급하지 않고 오류를 발생시킵니다. |
| [요약](#summarization) | 토큰 한도에 가까워지면 대화 이력을 자동으로 요약합니다. |
| [휴먼 인 더 루프](#human-in-the-loop) | 도구 호출에 대한 사람의 승인을 위해 실행을 일시 정지합니다. |
| [모델 호출 한도](#model-call-limit) | 과도한 비용을 막기 위해 모델 호출 횟수를 제한합니다. |
| [도구 호출 한도](#tool-call-limit) | 호출 횟수를 제한해 도구 실행을 제어합니다. |
| [PII 감지](#pii-detection) | 개인 식별 정보(PII)를 감지하고 처리합니다. |
| [할 일 목록](#to-do-list) | 에이전트에 작업 계획과 추적 기능을 제공합니다. |
| [LLM 도구 선택기](#llm-tool-selector) | 주 모델을 호출하기 전에 LLM으로 관련 도구를 선택합니다. |
| [모델 라우터](#model-router) | [결정 모델](../decision-models.md)로 각 에이전트 실행에 사용할 모델을 선택합니다. |
| [자동 모드](#auto-mode) | [결정 모델](../decision-models.md)로 위험한 도구 호출을 실행 전에 차단합니다. |
| [도구 검색](#tool-search) | 모든 도구 스키마를 모델에 보내지 않고 지연된 도구를 필요할 때 발견합니다. |
| [셸 도구](#shell-tool) | 명령 실행을 위해 에이전트에 영속적인 셸 세션을 제공합니다. |
| [파일 시스템](#filesystem-middleware) | 컨텍스트와 장기 메모리를 저장할 파일 시스템을 에이전트에 제공합니다. |
| [서브에이전트](#subagent) | 서브에이전트를 생성하는 기능을 추가합니다. |
| [루브릭 평가](#rubric-grading) | LLM을 심사자로 사용하는 평가를 적용해, 루브릭을 충족할 때까지 에이전트가 스스로 평가하고 반복하게 합니다. |
| [파일 검색](#file-search) | 파일 시스템의 파일에 대한 Glob 및 Grep 검색 도구를 제공합니다. |
| [컨텍스트 편집](#context-editing) | 도구 사용 내역을 자르거나 비워 대화 컨텍스트를 관리합니다. |
| [LLM 도구 에뮬레이터](#llm-tool-emulator) | 테스트를 위해 LLM으로 도구 실행을 흉내 냅니다. |

### 도구 오류

도구 실행 중에 발생한 예외를 잡아, 에이전트 실행을 중단하는 대신 모델이 보고 복구할 수 있는 오류 `ToolMessage`로 변환합니다. 도구 오류는 다음과 같은 경우에 유용합니다.

- 모델이 수정한 인수로 실패한 도구 호출을 재시도하게 할 때.
- 원시 예외 정보 대신 통제되고 정제된 오류 메시지를 보여 줄 때.
- 예상하지 못한 도구 예외로 에이전트가 비정상 종료되는 것을 막을 때.

!!! note

    도구 오류 미들웨어는 실패한 호출을 자동으로 재시도하지 않습니다. 재시도하려면 [도구 재시도](#tool-retry) 미들웨어를 *안쪽*(`middleware` 리스트의 뒤쪽)에 두고 `on_failure="error"`로 설정해, 예외가 도구 오류 미들웨어에 도달하도록 조합하세요. 아래의 [전체 예제](#prebuilt-middleware)를 참고하세요.

**API 레퍼런스:** [`ToolErrorMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/tool_error/ToolErrorMiddleware)

!!! note

    `ToolErrorMiddleware`에는 `langchain>=1.3.14`가 필요합니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ToolErrorMiddleware, ToolCallRequest

def on_error(exc: Exception, request: ToolCallRequest) -> str | None:
    if isinstance(exc, ValueError):
        return f"`{request.tool_call['name']}` failed with {type(exc).__name__}."
    # propagate everything else

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[your_tools],
    middleware=[ToolErrorMiddleware(on_error)],
)
```

??? note "설정 옵션"

    - `on_error` (`Callable[[Exception, ToolCallRequest], str | list[ContentBlock] | None]`)

        도구 실행에서 발생한 예외마다 호출되는 동기 핸들러. 콘텐츠(`str`이나 콘텐츠 블록 리스트)를 반환하면 예외를 `ToolMessage(status="error")`로 변환합니다. `None`을 반환하거나 return 문을 생략하면 예외가 전파됩니다. 동기 경로에서 사용되며, `aon_error`가 주어지지 않으면 비동기 경로에서도 사용됩니다.

    - `aon_error` (`Callable[[Exception, ToolCallRequest], Awaitable[str | list[ContentBlock] | None]]`)

        비동기 실행 경로에서 사용되는 선택적 비동기 핸들러. 제공하지 않으면 `on_error`로 대체됩니다.

    - `tools` (`list[BaseTool | str]`)

        오류 처리를 적용할 도구 또는 도구 이름의 선택적 리스트. `None`이면 모든 도구에 적용됩니다.

??? note "도구 오류 전체 예제"

    `on_error` 핸들러는 예외와 `ToolCallRequest`(이름, 인수, 호출 ID가 있는 도구 호출 dict 포함)를 받습니다. 처리하고 싶지 않은 예외에는 `None`을 반환하면 평소처럼 전파됩니다.

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ToolErrorMiddleware, ToolRetryMiddleware, ToolCallRequest

    def on_error(exc: Exception, request: ToolCallRequest) -> str | None:
        # Surface ValueError to the model so it can correct the input
        if isinstance(exc, ValueError):
            return f"`{request.tool_call['name']}` failed: {type(exc).__name__}. Fix the input and retry."
        # Let all other exceptions propagate (halts the run)
        return None

    # Async-only usage
    async def aon_error(exc: Exception, request: ToolCallRequest) -> str | None:
        if isinstance(exc, ConnectionError):
            return f"Tool `{request.tool_call['name']}` encountered a connection error."
        return None

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool, database_tool],
        middleware=[
            # Place retry inner so exceptions reach ToolErrorMiddleware after retries are exhausted
            ToolErrorMiddleware(on_error=on_error, tools=["search_tool"]),
            ToolRetryMiddleware(max_retries=3, on_failure="error"),
        ],
    )

    # Async-only: pass aon_error alone (do not pass on_error)
    async_agent = create_agent(
        model="gpt-6.1-sol",
        tools=[api_tool],
        middleware=[ToolErrorMiddleware(aon_error=aon_error)],
    )
    ```

    !!! note

        원시 예외 메시지에는 민감하거나 내부적인 정보가 담길 수 있으므로, 예외 타입의 이름을 밝히는 콘텐츠를 반환하는 편이 좋습니다. 공개 범위는 `on_error` 핸들러가 제어합니다. 직접 포함하지 않는 한 원시 예외 메시지는 모델에 전송되지 않습니다.

### 도구 재시도

설정 가능한 지수 백오프로 실패한 도구 호출을 자동 재시도합니다. 도구 재시도는 다음과 같은 경우에 유용합니다.

- 외부 API 호출의 일시적 실패를 처리할 때.
- 네트워크에 의존하는 도구의 신뢰성을 높일 때.
- 일시적 오류를 적절히 처리하는 복원력 있는 에이전트를 만들 때.

**API 레퍼런스:** [`ToolRetryMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/tool_retry/ToolRetryMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ToolRetryMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[search_tool, database_tool],
    middleware=[
        ToolRetryMiddleware(
            max_retries=3,
            backoff_factor=2.0,
            initial_delay=1.0,
        ),
    ],
)
```

??? note "설정 옵션"

    - `max_retries`(`number`, 기본값: `2`)

        최초 호출 이후의 최대 재시도 횟수(기본값이면 총 3번 시도)

    - `tools` (`list[BaseTool | str]`)

        재시도 로직을 적용할 도구 또는 도구 이름의 선택적 리스트. `None`이면 모든 도구에 적용됩니다.

    - `retry_on`(`tuple[type[Exception], ...] | callable`, 기본값: `default_retry_on`)

        재시도할 예외 타입의 튜플, 또는 예외를 받아 재시도해야 하면 `True`를 반환하는 콜러블. `langchain>=1.3.16`에서는 기본값이 재시도 가능한 [모델 오류](../models.md#model-exceptions)와 분류되지 않은 모든 예외를 재시도하며, 재시도 불가로 표시된 모델 오류는 더 이상 재시도하지 않습니다.

    - `on_failure`(`string | callable`, 기본값: `continue`)

        모든 재시도를 소진했을 때의 동작. 옵션은 다음과 같습니다.

        - `'continue'`(기본값): 오류 정보가 담긴 `ToolMessage`를 반환해 LLM이 실패를 처리하게 합니다
        - `'error'`: 예외를 다시 발생시켜 에이전트 실행을 멈춥니다
        - 사용자 지정 콜러블: 예외를 받아 `ToolMessage` 콘텐츠로 쓸 문자열을 반환하는 함수

        **사용 중단된 값:** `'return_message'`(대신 `'continue'` 사용)와 `'raise'`(대신 `'error'` 사용).

    - `backoff_factor`(`number`, 기본값: `2.0`)

        지수 백오프의 배수. 각 재시도는 `initial_delay * (backoff_factor ** retry_number)`초를 기다립니다. 일정한 지연을 원하면 `0.0`으로 설정합니다.

    - `initial_delay`(`number`, 기본값: `1.0`)

        첫 재시도 전의 초기 지연 시간(초)

    - `max_delay`(`number`, 기본값: `60.0`)

        재시도 사이의 최대 지연 시간(초). 지수 백오프의 증가를 제한합니다

    - `jitter`(`boolean`, 기본값: `true`)

        한꺼번에 몰리는 현상(thundering herd)을 피하기 위해 지연에 무작위 지터(`±25%`)를 추가할지 여부

??? note "전체 예제"

    이 미들웨어는 실패한 도구 호출을 지수 백오프로 자동 재시도합니다.

    **주요 설정:**

    - `max_retries`: 재시도 횟수(기본값: 2)
    - `backoff_factor`: 지수 백오프의 배수(기본값: 2.0)
    - `initial_delay`: 시작 지연 시간(초, 기본값: 1.0)
    - `max_delay`: 지연 증가의 상한(기본값: 60.0)
    - `jitter`: 무작위 변동 추가(기본값: True)

    **실패 처리:**

    - `on_failure='continue'`(기본값): 오류 메시지를 반환합니다
    - `on_failure='error'`: 예외를 다시 발생시킵니다
    - 사용자 지정 함수: 오류 메시지를 반환하는 함수

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ToolRetryMiddleware

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool, database_tool, api_tool],
        middleware=[
            ToolRetryMiddleware(
                max_retries=3,
                backoff_factor=2.0,
                initial_delay=1.0,
                max_delay=60.0,
                jitter=True,
                tools=["api_tool"],
                retry_on=(ConnectionError, TimeoutError),
                on_failure="continue",
            ),
        ],
    )
    ```

### 모델 재시도

설정 가능한 지수 백오프로 실패한 모델 호출을 자동 재시도합니다. 모델 재시도는 다음과 같은 경우에 유용합니다.

- 모델 API 호출의 일시적 실패를 처리할 때.
- 네트워크에 의존하는 모델 요청의 신뢰성을 높일 때.
- 일시적인 모델 오류를 적절히 처리하는 복원력 있는 에이전트를 만들 때.

**API 레퍼런스:** [`ModelRetryMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/model_retry/ModelRetryMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ModelRetryMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[search_tool, database_tool],
    middleware=[
        ModelRetryMiddleware(
            max_retries=3,
            backoff_factor=2.0,
            initial_delay=1.0,
        ),
    ],
)
```

??? note "설정 옵션"

    - `max_retries`(`number`, 기본값: `2`)

        최초 호출 이후의 최대 재시도 횟수(기본값이면 총 3번 시도)

    - `retry_on`(`tuple[type[Exception], ...] | callable`, 기본값: `default_retry_on`)

        재시도할 예외 타입의 튜플, 또는 예외를 받아 재시도해야 하면 `True`를 반환하는 콜러블. `langchain>=1.3.16`에서는 기본값이 재시도 가능한 [모델 오류](../models.md#model-exceptions)와 분류되지 않은 모든 예외를 재시도하며, 재시도 불가로 표시된 모델 오류는 더 이상 재시도하지 않습니다.

    - `on_failure`(`string | callable`, 기본값: `continue`)

        모든 재시도를 소진했을 때의 동작. 옵션은 다음과 같습니다.

        - `'continue'`(기본값): 오류 정보가 담긴 `AIMessage`를 반환해 에이전트가 실패를 적절히 처리할 수 있게 합니다
        - `'error'`: 예외를 다시 발생시킵니다(에이전트 실행을 멈춤)
        - 사용자 지정 콜러블: 예외를 받아 `AIMessage` 콘텐츠로 쓸 문자열을 반환하는 함수

    - `backoff_factor`(`number`, 기본값: `2.0`)

        지수 백오프의 배수. 각 재시도는 `initial_delay * (backoff_factor ** retry_number)`초를 기다립니다. 일정한 지연을 원하면 `0.0`으로 설정합니다.

    - `initial_delay`(`number`, 기본값: `1.0`)

        첫 재시도 전의 초기 지연 시간(초)

    - `max_delay`(`number`, 기본값: `60.0`)

        재시도 사이의 최대 지연 시간(초). 지수 백오프의 증가를 제한합니다

    - `jitter`(`boolean`, 기본값: `true`)

        한꺼번에 몰리는 현상(thundering herd)을 피하기 위해 지연에 무작위 지터(`±25%`)를 추가할지 여부

??? note "전체 예제"

    이 미들웨어는 실패한 모델 호출을 지수 백오프로 자동 재시도합니다.

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRetryMiddleware

    # Basic usage with default settings (2 retries, exponential backoff)
    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool],
        middleware=[ModelRetryMiddleware()],
    )

    # Custom exception filtering
    class TimeoutError(Exception):
        """Custom exception for timeout errors."""
        pass

    class ConnectionError(Exception):
        """Custom exception for connection errors."""
        pass

    # Retry specific exceptions only
    retry = ModelRetryMiddleware(
        max_retries=4,
        retry_on=(TimeoutError, ConnectionError),
        backoff_factor=1.5,
    )

    def should_retry(error: Exception) -> bool:
        # Only retry on rate limit errors
        if isinstance(error, TimeoutError):
            return True
        # Or check for specific HTTP status codes
        if hasattr(error, "status_code"):
            return error.status_code in (429, 503)
        return False

    retry_with_filter = ModelRetryMiddleware(
        max_retries=3,
        retry_on=should_retry,
    )

    # Return error message instead of raising
    retry_continue = ModelRetryMiddleware(
        max_retries=4,
        on_failure="continue",  # Return AIMessage with error instead of raising
    )

    # Custom error message formatting
    def format_error(error: Exception) -> str:
        return f"Model call failed: {error}. Please try again later."

    retry_with_formatter = ModelRetryMiddleware(
        max_retries=4,
        on_failure=format_error,
    )

    # Constant backoff (no exponential growth)
    constant_backoff = ModelRetryMiddleware(
        max_retries=5,
        backoff_factor=0.0,  # No exponential growth
        initial_delay=2.0,  # Always wait 2 seconds
    )

    # Raise exception on failure
    strict_retry = ModelRetryMiddleware(
        max_retries=2,
        on_failure="error",  # Re-raise exception instead of returning message
    )
    ```

### 모델 폴백

기본 모델이 실패하면 대체 모델로 자동 전환합니다. 모델 폴백은 다음과 같은 경우에 유용합니다.

- 모델 장애를 처리하는 복원력 있는 에이전트를 만들 때.
- 더 저렴한 모델로 대체해 비용을 최적화할 때.
- OpenAI, Anthropic 등에 걸쳐 제공자를 이중화할 때.

**API 레퍼런스:** [`ModelFallbackMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/model_fallback/ModelFallbackMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ModelFallbackMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    middleware=[
        ModelFallbackMiddleware(
            "gpt-5.4-mini",
            "claude-sonnet-4-6",
        ),
    ],
)
```

!!! info

    모델 폴백 미들웨어의 동작을 보여 주는 [영상 안내](https://www.youtube.com/watch?v=8rCRO0DUeIM)를 시청하세요.

??? note "설정 옵션"

    - `first_model`(`string | BaseChatModel`, 필수)

        기본 모델이 실패했을 때 시도할 첫 번째 폴백 모델. 모델 식별자 문자열(예: `'openai:gpt-5.4-mini'`)이나 `BaseChatModel` 인스턴스일 수 있습니다.

    - `*additional_models` (`string | BaseChatModel`)

        이전 모델이 실패하면 순서대로 시도할 추가 폴백 모델

    - `fallback_on`(`tuple[type[Exception], ...] | Callable[[Exception], bool]`, 기본값: `(Exception,)`)

        `langchain>=1.6.0`이 필요합니다. 다음 모델로 전환하게 하는 예외 타입, 또는 예외를 받아 다음으로 넘어가려면 `True`를 반환하는 동기 조건 함수. 일치하지 않는 예외는 남은 폴백을 시도하지 않고 즉시 전파됩니다. LangGraph 제어 흐름 예외는 이 필터와 관계없이 항상 전파됩니다. 동기 호출과 비동기 호출 모두에 적용됩니다.

        ```python
        # Tuple of exception types
        ModelFallbackMiddleware("gpt-6.1-terra", fallback_on=(TimeoutError, ConnectionError))

        # Synchronous predicate
        def should_fallback(exc: Exception) -> bool:
            return isinstance(exc, (TimeoutError, ConnectionError))

        ModelFallbackMiddleware("gpt-6.1-terra", fallback_on=should_fallback)
        ```

### 모델 거부

!!! note

    `ModelRefusalMiddleware`에는 `langchain>=1.4.9`가 필요합니다.

모델이 거부하면 거부를 에이전트의 최종 답변으로 반환하는 대신 [`ModelRefusalError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelRefusalError)를 발생시킵니다. 제공자는 안전 정책에 따른 거부 같은 거부를 성공 응답으로 보고하므로, 이 미들웨어가 없으면 에이전트 실행이 성공한 것처럼 끝납니다. 모델 거부는 다음과 같은 경우에 유용합니다.

- 모델이 거부할 때 실행을 명확하게 실패시킬 때.
- [모델 폴백](#model-fallback)으로 거부된 요청을 다른 모델에서 재시도할 때.

이 미들웨어는 각 모델 응답에서 OpenAI, Anthropic, Gemini 모델이 만드는 [`refusal` 콘텐츠 블록](../messages.md#content-block-reference)을 확인합니다. 구조화된 `response_format`에서 파싱에 실패한 거부도 잡습니다. 모델이 일반 텍스트로 쓴 거부는 감지하지 않습니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ModelFallbackMiddleware, ModelRefusalMiddleware

agent = create_agent(
    model="claude-sonnet-5-5",
    tools=[],
    middleware=[
        ModelFallbackMiddleware("gpt-6.1-sol"),
        ModelRefusalMiddleware(),
    ],
)
```

폴백이 오류를 잡아 다음 모델에서 재시도할 수 있도록 [`ModelRefusalMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/model_refusal/ModelRefusalMiddleware)를 [`ModelFallbackMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/model_fallback/ModelFallbackMiddleware) 뒤에 나열하세요. `ModelRetryMiddleware`는 거부를 재시도하지 않습니다. 스트리밍할 때는 모델이 거부하기 전에 보낸 텍스트가 미들웨어가 예외를 발생시키기 전에 클라이언트에 도달할 수 있습니다.

#### 거부 처리하기

모델이 거부했을 때 애플리케이션이 어떻게 대응할지 선택하세요.

??? note "오류를 잡고 계속하기"

    에이전트를 호출하는 곳에서 [`ModelRefusalError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelRefusalError)를 잡습니다. 거부된 답변은 스레드에 저장되지 않으므로, 다음 메시지는 같은 모델이나 다른 모델에서 대화를 정상적으로 이어 갑니다.

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ModelRefusalMiddleware
    from langchain_core.exceptions import ModelRefusalError
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_agent(
        model="claude-sonnet-5-5",
        tools=[],
        middleware=[ModelRefusalMiddleware()],
        checkpointer=InMemorySaver(),
    )
    config = {"configurable": {"thread_id": "1"}}

    try:
        agent.invoke({"messages": [{"role": "user", "content": "..."}]}, config)
    except ModelRefusalError as error:
        print(error)  # Tell the user the request was refused

    # The thread is still usable
    agent.invoke({"messages": [{"role": "user", "content": "Try something else"}]}, config)
    ```

??? note "다른 모델로 대체하기"

    위 예제처럼 [`ModelFallbackMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/model_fallback/ModelFallbackMiddleware)를 `ModelRefusalMiddleware` 앞에 나열합니다. 모델이 거부하면 같은 제공자나 다른 제공자의 다음 모델에서 요청을 재시도합니다. 폴백 모델도 같은 요청을 거부할 수 있으므로, 모든 모델이 거부하는 경우를 위해 다른 옵션 중 하나와 함께 사용하세요.

??? note "폴백 뒤에 사용자에게 답변하기"

    모든 모델이 거부했을 때 실행을 실패시키는 대신 사용자에게 답변하려면, 오류를 잡는 미들웨어를 `ModelFallbackMiddleware` 앞에 추가합니다.

    ```python
    from typing import Callable

    from langchain.agents import create_agent
    from langchain.agents.middleware import (
        ModelFallbackMiddleware,
        ModelRefusalMiddleware,
        ModelRequest,
        ModelResponse,
        wrap_model_call,
    )
    from langchain.messages import AIMessage
    from langchain_core.exceptions import ModelRefusalError

    @wrap_model_call
    def reply_on_refusal(
        request: ModelRequest,
        handler: Callable[[ModelRequest], ModelResponse],
    ) -> ModelResponse:
        try:
            return handler(request)
        except ModelRefusalError:
            # Every model refused: reply to the user instead of failing the run
            return ModelResponse(result=[AIMessage("I cannot help with that request.")])

    agent = create_agent(
        model="claude-sonnet-5-5",
        tools=[],
        middleware=[
            reply_on_refusal,
            ModelFallbackMiddleware("gpt-6.1-sol"),
            ModelRefusalMiddleware(),
        ],
    )
    ```

    `claude-sonnet-5-5`가 거부하면 요청은 `gpt-6.1-sol`로 대체됩니다. 그 모델도 거부하면 `reply_on_refusal`이 메시지를 반환합니다.

??? note "사용자 지정 처리 작성하기"

    거부를 상태에 기록하거나 `interrupt()`를 호출해 어떻게 계속할지 사람에게 묻는 등의 다른 처리가 필요하면, `ModelRefusalMiddleware`를 사용하지 말고 직접 만든 미들웨어에서 각 응답의 [`refusal` 콘텐츠 블록](../messages.md#content-block-reference)을 확인하세요. [사용자 지정 미들웨어](custom.md)를 참고하세요.

### 요약

토큰 한도에 가까워지면 최근 메시지는 유지하고 오래된 컨텍스트는 압축하면서 대화 이력을 자동으로 요약합니다. 요약은 다음과 같은 경우에 유용합니다.

- 컨텍스트 윈도를 초과하는 오래 실행되는 대화.
- 이력이 방대한 여러 턴의 대화.
- 전체 대화 컨텍스트의 보존이 중요한 애플리케이션.

!!! note

    요약은 텍스트 중심의 컨텍스트 압축입니다. 이미지/오디오/비디오 페이로드의 크기를 조정하거나, 다운샘플링하거나, 다른 방식으로 압축하지 않습니다. `keep`으로 유지되는 최근 메시지에는 원래의 멀티모달 블록이 그대로 들어 있고, 요약된 오래된 멀티모달 메시지는 생성된 텍스트 요약으로만 표현됩니다. 이미지가 많은 애플리케이션에서는 미디어를 파일 시스템이나 객체 저장소에 저장하고 메시지 이력에는 URL이나 파일 참조를 전달하세요.

**API 레퍼런스:** [`SummarizationMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/SummarizationMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import SummarizationMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[your_weather_tool, your_calculator_tool],
    middleware=[
        SummarizationMiddleware(
            model="gpt-5.4-mini",
            trigger=("tokens", 4000),
            keep=("messages", 20),
        ),
    ],
)
```

??? note "설정 옵션"

    !!! tip

        `trigger`와 `keep`의 `fraction` 조건(아래 참고)은 채팅 모델의 [프로필 데이터](../models.md#model-profiles)에 의존합니다. 데이터가 없으면 다른 조건을 사용하거나 직접 지정하세요.

        ```python
        from langchain.chat_models import init_chat_model

        custom_profile = {
            "max_input_tokens": 100_000,
            # ...
        }
        model = init_chat_model("gpt-6.1-sol", profile=custom_profile)
        ```

    - `model`(`string | BaseChatModel`, 필수)

        요약을 생성할 모델. 모델 식별자 문자열(예: `'openai:gpt-5.4-mini'`)이나 `BaseChatModel` 인스턴스일 수 있습니다. 자세한 내용은 [`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model)을 참고하세요.

    - `trigger` (`ContextSize | TriggerClause | list[ContextSize | TriggerClause] | None`)

        요약을 시작하는 조건. 다음 중 하나일 수 있습니다.

        - 단일 [`ContextSize`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/ContextSize) 튜플(지정한 임계값이 충족되어야 함)
        - 단일 [`TriggerClause`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/TriggerClause) dict(지정한 모든 임계값이 충족되어야 함, AND 논리)
        - 두 형태를 섞은 리스트(항목 중 하나라도 충족되면 됨, OR 논리)

        지원되는 임계값은 다음과 같습니다.

        - `fraction`(float): 모델 컨텍스트 크기의 비율(0-1)
        - `tokens`(int): 절대 토큰 수
        - `messages`(int): 메시지 수

        [`ContextSize`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/ContextSize) 튜플은 정확히 하나의 임계값을 나타냅니다. [`TriggerClause`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/TriggerClause) dict는 `{"tokens": 4000, "messages": 10}`처럼 하나 이상의 임계값을 포함할 수 있으며, dict의 모든 임계값이 충족되어야 합니다(AND).

        각 [`TriggerClause`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/TriggerClause) dict는 임계값을 하나 이상 지정해야 합니다. `trigger`를 제공하지 않으면 요약이 자동으로 시작되지 않습니다.

        자세한 내용은 [`ContextSize`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/ContextSize)와 [`TriggerClause`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/TriggerClause)의 API 레퍼런스를 참고하세요.

    - `keep`(`ContextSize`, 기본값: `('messages', 20)`)

        요약 뒤에 유지할 컨텍스트의 양. 다음 중 정확히 하나를 지정합니다.

        - `fraction`(float): 유지할 모델 컨텍스트 크기의 비율(0-1)
        - `tokens`(int): 유지할 절대 토큰 수
        - `messages`(int): 유지할 최근 메시지 수

        자세한 내용은 [`ContextSize`](https://reference.langchain.com/python/langchain/agents/middleware/summarization/ContextSize)의 API 레퍼런스를 참고하세요.

    - `token_counter` (`function`)

        사용자 지정 토큰 계산 함수. 기본값은 문자 기반 계산입니다.

    - `summary_prompt` (`string`)

        요약을 위한 사용자 지정 프롬프트 템플릿. 지정하지 않으면 내장 템플릿을 사용합니다. 템플릿에는 대화 이력이 삽입될 `{messages}` 자리표시자가 있어야 합니다.

    - `trim_tokens_to_summarize`(`number`, 기본값: `4000`)

        요약을 생성할 때 포함할 최대 토큰 수. 요약하기 전에 이 한도에 맞게 메시지를 자릅니다.

    - `max_tokens_before_summary` (`number`)

        **사용 중단:** 대신 `trigger: ("tokens", value)`를 사용하세요. 요약을 시작하는 토큰 임계값.

    - `messages_to_keep` (`number`)

        **사용 중단:** 대신 `keep: ("messages", value)`를 사용하세요. 유지할 최근 메시지.

??? note "전체 예제"

    요약 미들웨어는 메시지 토큰 수를 모니터링하고 임계값에 도달하면 오래된 메시지를 자동으로 요약합니다.

    **시작 조건**은 요약이 언제 실행되는지 제어합니다.

    - 단일 임계값은 그 임계값이 충족되면 시작됩니다
    - 여러 임계값이 있는 트리거 절은 모든 임계값이 충족될 때만 시작됩니다(AND 논리)
    - 시작 조건의 리스트는 항목 중 하나라도 충족되면 시작됩니다(OR 논리)
    - 각 임계값은 `fraction`(모델 컨텍스트 크기의 비율), `tokens`(절대 개수), `messages`(메시지 수)를 사용할 수 있습니다

    **유지 조건**은 컨텍스트를 얼마나 유지할지 제어합니다(정확히 하나를 지정).

    - `fraction`: 유지할 모델 컨텍스트 크기의 비율
    - `tokens`: 유지할 절대 토큰 수
    - `messages`: 유지할 최근 메시지 수

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import SummarizationMiddleware

    # Single condition: trigger if tokens >= 4000
    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[your_weather_tool, your_calculator_tool],
        middleware=[
            SummarizationMiddleware(
                model="gpt-5.4-mini",
                trigger=("tokens", 4000),
                keep=("messages", 20),
            ),
        ],
    )

    # Multiple conditions: trigger if number of tokens >= 3000 OR messages >= 6
    agent2 = create_agent(
        model="gpt-6.1-sol",
        tools=[your_weather_tool, your_calculator_tool],
        middleware=[
            SummarizationMiddleware(
                model="gpt-5.4-mini",
                trigger=[
                    ("tokens", 3000),
                    ("messages", 6),
                ],
                keep=("messages", 20),
            ),
        ],
    )

    # AND logic: trigger only when tokens >= 4000 AND messages >= 10
    agent3 = create_agent(
        model="gpt-6.1-sol",
        tools=[your_weather_tool, your_calculator_tool],
        middleware=[
            SummarizationMiddleware(
                model="gpt-5.4-mini",
                trigger={"tokens": 4000, "messages": 10},
                keep=("messages", 20),
            ),
        ],
    )

    # Combine AND and OR: trigger if (tokens >= 5000 AND messages >= 3)
    # OR (tokens >= 3000 AND messages >= 6)
    agent4 = create_agent(
        model="gpt-6.1-sol",
        tools=[your_weather_tool, your_calculator_tool],
        middleware=[
            SummarizationMiddleware(
                model="gpt-5.4-mini",
                trigger=[
                    {"tokens": 5000, "messages": 3},
                    {"tokens": 3000, "messages": 6},
                ],
                keep=("messages", 20),
            ),
        ],
    )

    # Using fractional limits
    agent5 = create_agent(
        model="gpt-6.1-sol",
        tools=[your_weather_tool, your_calculator_tool],
        middleware=[
            SummarizationMiddleware(
                model="gpt-5.4-mini",
                trigger=("fraction", 0.8),
                keep=("fraction", 0.3),
            ),
        ],
    )
    ```

### 휴먼 인 더 루프

도구 호출이 실행되기 전에 사람이 승인, 수정, 거부할 수 있도록 에이전트 실행을 일시 정지합니다. [휴먼 인 더 루프](../human-in-the-loop.md)는 다음과 같은 경우에 유용합니다.

- 사람의 승인이 필요한 중대한 작업(예: 데이터베이스 쓰기, 금융 거래).
- 사람의 감독이 의무인 규정 준수 워크플로.
- 사람의 피드백이 에이전트를 이끄는 오래 실행되는 대화.

**API 레퍼런스:** [`HumanInTheLoopMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/human_in_the_loop/HumanInTheLoopMiddleware)

이 미들웨어는 기본적으로 모델 턴마다 한 번 일시 정지합니다. 도구 호출마다 한 번씩 일시 정지하고 각 인터럽트에 ID로 답하려면 `interrupt_mode="per_call"`을 설정하세요. [인터럽트 모드 설정하기](../human-in-the-loop.md#set-the-interrupt-mode)를 참고하세요.

!!! warning

    휴먼 인 더 루프 미들웨어에는 중단에 걸쳐 상태를 유지하기 위한 [체크포인터](https://docs.langchain.com/oss/python/langgraph/checkpointers#checkpoints)가 필요합니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware
from langgraph.checkpoint.memory import InMemorySaver

def your_read_email_tool(email_id: str) -> str:
    """Mock function to read an email by its ID."""
    return f"Email content for ID: {email_id}"

def your_send_email_tool(recipient: str, subject: str, body: str) -> str:
    """Mock function to send an email."""
    return f"Email sent to {recipient} with subject '{subject}'"

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[your_read_email_tool, your_send_email_tool],
    checkpointer=InMemorySaver(),
    middleware=[
        HumanInTheLoopMiddleware(
            interrupt_on={
                "your_send_email_tool": {
                    "allowed_decisions": ["approve", "edit", "reject"],
                },
                "your_read_email_tool": False,
            }
        ),
    ],
)
```

!!! tip

    전체 예제, 설정 옵션, 통합 패턴은 [휴먼 인 더 루프 문서](../human-in-the-loop.md)를 참고하세요.

!!! info

    휴먼 인 더 루프 미들웨어의 동작을 보여 주는 [영상 안내](https://www.youtube.com/watch?v=SpfT6-YAVPk)를 시청하세요.

### 모델 호출 한도

무한 루프나 과도한 비용을 막기 위해 모델 호출 횟수를 제한합니다. 모델 호출 한도는 다음과 같은 경우에 유용합니다.

- 통제를 벗어난 에이전트가 API를 너무 많이 호출하지 못하게 할 때.
- 프로덕션 배포에서 비용 통제를 강제할 때.
- 정해진 호출 예산 안에서 에이전트 동작을 테스트할 때.

**API 레퍼런스:** [`ModelCallLimitMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/model_call_limit/ModelCallLimitMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware
from langgraph.checkpoint.memory import InMemorySaver

agent = create_agent(
    model="gpt-6.1-sol",
    checkpointer=InMemorySaver(),  # Required for thread limiting
    tools=[],
    middleware=[
        ModelCallLimitMiddleware(
            thread_limit=10,
            run_limit=5,
            exit_behavior="end",
        ),
    ],
)
```

!!! info

    모델 호출 한도 미들웨어의 동작을 보여 주는 [영상 안내](https://www.youtube.com/watch?v=nJEER0uaNkE)를 시청하세요.

??? note "설정 옵션"

    - `thread_limit` (`number`)

        스레드의 모든 실행에 걸친 최대 모델 호출 횟수. 기본값은 제한 없음입니다.

    - `run_limit` (`number`)

        단일 호출당 최대 모델 호출 횟수. 기본값은 제한 없음입니다.

    - `exit_behavior`(`string`, 기본값: `end`)

        한도에 도달했을 때의 동작. 옵션: `'end'`(정상 종료) 또는 `'error'`(예외 발생)

### 도구 호출 한도

모든 도구에 대해 전역으로, 또는 특정 도구에 대해 도구 호출 횟수를 제한해 에이전트 실행을 제어합니다. 도구 호출 한도는 다음과 같은 경우에 유용합니다.

- 비용이 큰 외부 API의 과도한 호출을 막을 때.
- 웹 검색이나 데이터베이스 쿼리를 제한할 때.
- 특정 도구 사용에 속도 제한을 강제할 때.
- 통제를 벗어난 에이전트 루프를 막을 때.

**API 레퍼런스:** [`ToolCallLimitMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/tool_call_limit/ToolCallLimitMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ToolCallLimitMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[search_tool, database_tool],
    middleware=[
        # Global limit
        ToolCallLimitMiddleware(thread_limit=20, run_limit=10),
        # Tool-specific limit
        ToolCallLimitMiddleware(
            tool_name="search",
            thread_limit=5,
            run_limit=3,
        ),
    ],
)
```

!!! info

    도구 호출 한도 미들웨어의 동작을 보여 주는 [영상 안내](https://www.youtube.com/watch?v=6gYlaJJ8t0w)를 시청하세요.

??? note "설정 옵션"

    - `tool_name` (`string`)

        제한할 특정 도구의 이름. 제공하지 않으면 한도가 **모든 도구에 전역으로** 적용됩니다.

    - `thread_limit` (`number`)

        스레드(대화)의 모든 실행에 걸친 최대 도구 호출 횟수. 같은 스레드 ID로 여러 번 호출해도 유지됩니다. 상태를 유지하려면 체크포인터가 필요합니다. `None`은 스레드 한도가 없음을 뜻합니다.

    - `run_limit` (`number`)

        단일 호출(사용자 메시지 하나 → 응답 주기)당 최대 도구 호출 횟수. 새 사용자 메시지마다 초기화됩니다. `None`은 실행 한도가 없음을 뜻합니다.

        **참고:** `thread_limit`과 `run_limit` 중 하나 이상을 지정해야 합니다.

    - `exit_behavior`(`string`, 기본값: `continue`)

        한도에 도달했을 때의 동작은 다음과 같습니다.

        - `'continue'`(기본값): 초과한 도구 호출을 오류 메시지와 함께 차단하고, 다른 도구와 모델은 계속 진행하게 합니다. 오류 메시지를 바탕으로 언제 끝낼지는 모델이 결정합니다.
        - `'error'`: `ToolCallLimitExceededError` 예외를 발생시켜 실행을 즉시 멈춥니다
        - `'end'`: 초과한 도구 호출에 대한 `ToolMessage`와 AI 메시지를 남기고 실행을 즉시 멈춥니다. 단일 도구를 제한할 때만 작동하며, 다른 도구에 대기 중인 호출이 있으면 `NotImplementedError`를 발생시킵니다.

??? note "전체 예제"

    한도는 다음으로 지정합니다.

    - **스레드 한도**: 대화의 모든 실행에 걸친 최대 호출 횟수(체크포인터 필요)
    - **실행 한도**: 단일 호출당 최대 호출 횟수(턴마다 초기화)

    종료 동작은 다음과 같습니다.

    - `'continue'`(기본값): 초과한 호출을 오류 메시지와 함께 차단하고 에이전트는 계속 진행합니다
    - `'error'`: 즉시 예외를 발생시킵니다
    - `'end'`: ToolMessage + AI 메시지와 함께 멈춥니다(단일 도구 상황에서만)

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ToolCallLimitMiddleware

    global_limiter = ToolCallLimitMiddleware(thread_limit=20, run_limit=10)
    search_limiter = ToolCallLimitMiddleware(tool_name="search", thread_limit=5, run_limit=3)
    database_limiter = ToolCallLimitMiddleware(tool_name="query_database", thread_limit=10)
    strict_limiter = ToolCallLimitMiddleware(tool_name="scrape_webpage", run_limit=2, exit_behavior="error")

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool, database_tool, scraper_tool],
        middleware=[global_limiter, search_limiter, database_limiter, strict_limiter],
    )
    ```

### PII 감지

설정 가능한 전략으로 대화에서 개인 식별 정보(PII)를 감지하고 처리합니다. PII 감지는 다음과 같은 경우에 유용합니다.

- 규정 준수 요구 사항이 있는 의료 및 금융 애플리케이션.
- 로그를 정제해야 하는 고객 서비스 에이전트.
- 민감한 사용자 데이터를 다루는 모든 애플리케이션.

!!! note

    `apply_to_output=True`이면 `PIIMiddleware`는 에이전트가 각 모델 답변을 상태에 쓰기 전에 전략을 적용합니다. 따라서 가려진 텍스트만 `stream()` 출력, 체크포인트, 최종 결과, 이후 모델 호출에 도달합니다. 모델의 토큰은 스트리밍되지 않으며, 답변은 `messages` 스트림 모드에서 하나의 메시지로 도착합니다. 이 미들웨어는 상태나 `stream()` 출력에 있는 도구 호출 인수나 추론은 확인하지 않습니다. 트레이스와, `version="v1"` 또는 `"v2"`를 사용한 `astream_events()`에는 여전히 원래 답변이 기록됩니다. 이 동작에는 `langchain>=1.7.0`이 필요합니다.

    이전 버전은 각 모델 호출 뒤에 마지막 AI 메시지를 확인하고 에이전트 상태에서 그 메시지에 전략을 적용하므로, 최종 결과와 이후 모델 호출에는 가려진 텍스트가 보입니다. `stream()`의 출력은 가려지지 않습니다. `messages` 스트림 모드의 모델 토큰, `updates` 스트림 모드의 모델 단계 항목, 확인 전에 만들어진 `values` 스냅숏, 모델 호출 뒤에 저장된 체크포인트에는 원래 텍스트가 여전히 들어 있습니다.

**API 레퍼런스:** [`PIIMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/pii/PIIMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import PIIMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    middleware=[
        PIIMiddleware("email", strategy="redact", apply_to_input=True),
        PIIMiddleware("credit_card", strategy="mask", apply_to_input=True),
    ],
)
```

#### 사용자 지정 PII 타입

`detector` 매개변수를 제공해 사용자 지정 PII 타입을 만들 수 있습니다. 내장 타입 외에 사용 사례에 특화된 패턴을 감지할 수 있습니다.

**사용자 지정 감지기를 만드는 세 가지 방법:**

1. **정규식 패턴 문자열**: 간단한 패턴 매칭

1. **사용자 지정 함수**: 검증이 있는 복잡한 감지 로직

```python
import re

from langchain.agents import create_agent
from langchain.agents.middleware import PIIMatch, PIIMiddleware

# Method 1: Regex pattern string
agent1 = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    middleware=[
        PIIMiddleware(
            "api_key",
            detector=r"sk-[a-zA-Z0-9]{32}",
            strategy="block",
        ),
    ],
)

# Method 2: Compiled regex pattern
agent2 = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    middleware=[
        PIIMiddleware(
            "phone_number",
            detector=re.compile(r"\+?\d{1,3}[\s.-]?\d{3,4}[\s.-]?\d{4}"),
            strategy="mask",
        ),
    ],
)

# Method 3: Custom detector function
def detect_ssn(content: str) -> list[PIIMatch]:
    """Detect SSNs with validation."""
    matches: list[PIIMatch] = []
    pattern = r"\d{3}-\d{2}-\d{4}"
    for match in re.finditer(pattern, content):
        ssn = match.group(0)
        # Validate: first 3 digits shouldn't be 000, 666, or 900-999
        first_three = int(ssn[:3])
        if first_three not in [0, 666] and not (900 <= first_three <= 999):
            matches.append({
                "type": "ssn",
                "value": ssn,
                "start": match.start(),
                "end": match.end(),
            })
    return matches

agent3 = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    middleware=[
        PIIMiddleware(
            "ssn",
            detector=detect_ssn,
            strategy="hash",
        ),
    ],
)
```

**사용자 지정 감지기 함수의 시그니처:**

감지기 함수는 문자열(콘텐츠)을 받아 일치 항목을 반환해야 합니다.

`PIIMatch` 객체의 리스트를 반환합니다.

```python
from langchain.agents.middleware import PIIMatch

def detector(content: str) -> list[PIIMatch]:
    return [
        {
            "type": "custom_type",
            "value": "matched_text",
            "start": 0,
            "end": 12,
        },
        # ... more matches
    ]
```

!!! tip

    사용자 지정 감지기에 대한 지침은 다음과 같습니다.

    - 간단한 패턴에는 정규식 문자열을 사용하세요
    - 플래그(예: 대소문자를 구분하지 않는 매칭)가 필요하면 RegExp 객체를 사용하세요
    - 패턴 매칭 이상의 검증 로직이 필요하면 사용자 지정 함수를 사용하세요
    - 사용자 지정 함수를 사용하면 감지 로직을 완전히 제어하고 복잡한 검증 규칙을 구현할 수 있습니다

??? note "설정 옵션"

    - `pii_type`(`string`, 필수)

        감지할 PII의 타입. 내장 타입(`email`, `credit_card`, `ip`, `mac_address`, `url`)이나 사용자 지정 타입 이름일 수 있습니다.

    - `strategy`(`string`, 기본값: `redact`)

        감지된 PII를 처리하는 방법. 옵션은 다음과 같습니다.

        - `'block'`: 감지되면 예외를 발생시킵니다
        - `'redact'`: `[REDACTED_{PII_TYPE}]`로 바꿉니다
        - `'mask'`: 일부를 가립니다(예: `****-****-****-1234`)
        - `'hash'`: 결정적 해시로 바꿉니다

    - `detector` (`function | regex`)

        사용자 지정 감지기 함수나 정규식 패턴. 제공하지 않으면 해당 PII 타입의 내장 감지기를 사용합니다.

    - `apply_to_input`(`boolean`, 기본값: `True`)

        모델 호출 전에 사용자 메시지를 확인합니다

    - `apply_to_output`(`boolean`, 기본값: `False`)

        모델 호출 뒤에 AI 메시지를 확인합니다. `langchain>=1.7.0`에서는 `stream()`이 답변을 내보내거나 체크포인트가 저장하기 전에 확인이 실행되므로 모델의 토큰이 스트리밍되지 않습니다. 이전 버전에서는 가림이 에이전트 상태에 적용되며, `stream()`으로 이미 스트리밍된 출력에는 적용되지 않습니다.

    - `apply_to_tool_results`(`boolean`, 기본값: `False`)

        실행 뒤에 도구 결과 메시지를 확인합니다

### 할 일 목록

복잡한 여러 단계 작업을 위해 에이전트에 작업 계획과 추적 기능을 제공합니다. 할 일 목록은 다음과 같은 경우에 유용합니다.

- 여러 도구에 걸친 조율이 필요한 복잡한 여러 단계 작업.
- 진행 상황의 가시성이 중요한 오래 걸리는 작업.

!!! note

    이 미들웨어는 에이전트에 `write_todos` 도구와, 효과적인 작업 계획을 안내하는 시스템 프롬프트를 자동으로 제공합니다.

**API 레퍼런스:** [`TodoListMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/todo/TodoListMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import TodoListMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[read_file, write_file, run_tests],
    middleware=[TodoListMiddleware()],
)
```

!!! info

    할 일 목록 미들웨어의 동작을 보여 주는 [영상 안내](https://www.youtube.com/watch?v=yTWocbVKQxw)를 시청하세요.

??? note "설정 옵션"

    - `system_prompt` (`string`)

        할 일 사용을 안내하는 사용자 지정 시스템 프롬프트. 지정하지 않으면 내장 프롬프트를 사용합니다.

    - `tool_description` (`string`)

        `write_todos` 도구의 사용자 지정 설명. 지정하지 않으면 내장 설명을 사용합니다.

### LLM 도구 선택기

주 모델을 호출하기 전에 LLM을 사용해 관련 도구를 지능적으로 선택합니다. LLM 도구 선택기는 다음과 같은 경우에 유용합니다.

- 도구가 많고(10개 이상) 대부분이 쿼리와 관련 없는 에이전트.
- 관련 없는 도구를 걸러 토큰 사용량을 줄일 때.
- 모델의 집중력과 정확도를 높일 때.

이 미들웨어는 구조화된 출력을 사용해 현재 쿼리에 가장 관련 있는 도구가 무엇인지 LLM에 묻습니다. 구조화된 출력 스키마는 사용할 수 있는 도구의 이름과 설명을 정의합니다. 모델 제공자는 이 구조화된 출력 정보를 내부적으로 시스템 프롬프트에 추가하는 경우가 많습니다.

**API 레퍼런스:** [`LLMToolSelectorMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/tool_selection/LLMToolSelectorMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import LLMToolSelectorMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[tool1, tool2, tool3, tool4, tool5, ...],
    middleware=[
        LLMToolSelectorMiddleware(
            model="gpt-5.4-mini",
            max_tools=3,
            always_include=["search"],
        ),
    ],
)
```

??? note "설정 옵션"

    - `model` (`string | BaseChatModel`)

        도구를 선택할 모델. 모델 식별자 문자열(예: `'openai:gpt-5.4-mini'`)이나 `BaseChatModel` 인스턴스일 수 있습니다. 자세한 내용은 [`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model)을 참고하세요.

        기본값은 에이전트의 주 모델입니다.

    - `system_prompt` (`string`)

        선택 모델을 위한 지시. 지정하지 않으면 내장 프롬프트를 사용합니다.

    - `max_tools` (`number`)

        선택할 도구의 최대 개수. 모델이 더 많이 선택하면 처음 max_tools개만 사용합니다. 지정하지 않으면 제한이 없습니다.

    - `always_include` (`list[string]`)

        선택과 관계없이 항상 포함할 도구 이름. max_tools 한도에 포함되지 않습니다.

    - `max_retries`(`number`, 기본값: `1`)

        선택 모델이 잘못된 형식의 응답(`tools` 리스트가 있는 dict가 아님)을 반환했을 때, 최초 호출 이후의 최대 재시도 횟수. `>= 0`이어야 합니다.

    - `on_parsing_failure`(`'error' | 'none' | 'all' | list[string] | callable`, 기본값: `error`)

        `max_retries`를 소진했는데도 응답 형식이 여전히 잘못되었을 때의 동작은 다음과 같습니다.

        - `'error'`: `ValueError`를 발생시킵니다.
        - `'none'`: 도구를 선택하지 않습니다.
        - `'all'`: 사용할 수 있는 모든 도구를 선택합니다.
        - 대체로 사용할 도구 이름의 리스트.
        - 마지막 (잘못된 형식의) 응답을 받아 사용할 도구 이름을 반환하는 콜러블.

        대체 도구에는 `max_tools` 제한이 적용되지 않습니다.

### 모델 라우터

!!! note

    `ModelRouterMiddleware`는 베타이며 `langchain>=1.5.0`이 필요합니다. API가 예고 없이 변경될 수 있습니다.

[결정 모델](../decision-models.md)로 각 에이전트 실행에 사용할 모델을 선택합니다. 실행이 시작되기 전에 미들웨어는 최신 사람 메시지를 바탕으로 이름을 붙인 `ModelChoice` 항목 중 하나를 고르도록 결정 모델에 요청한 다음, 실행의 모든 모델 호출에 그 모델을 사용합니다. 답은 에이전트 상태에 `model_route`로 저장됩니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ModelChoice, ModelRouterMiddleware
from langchain_typesafe import TypeSafeClassifier

router = ModelRouterMiddleware(
    classifier=TypeSafeClassifier(),
    choices={
        "fast": ModelChoice(
            model="openai:gpt-6-luna",
            criteria="Direct lookups, extraction, and localized changes with explicit targets.",
        ),
        "powerful": ModelChoice(
            model="openai:gpt-6.1-sol",
            criteria="Architecture, novel root-cause reasoning, and high-stakes decisions.",
        ),
    },
    instructions="Choose the least costly model that can complete the task safely.",
)

agent = create_agent("openai:gpt-6-luna", middleware=[router])
```

??? note "설정 옵션"

    - `choices`(`Mapping[str, ModelChoice]`, 필수)

        이름을 붙인 모델 선택지. 각 키는 결정 모델이 선택하는 경로 레이블이고, 각 값은 두 필드가 있는 `ModelChoice`입니다.

        - `model`(`str | BaseChatModel`): [`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model)이 받는 모델 식별자 문자열 또는 `BaseChatModel` 인스턴스. 인스턴스는 그대로 사용됩니다.
        - `criteria`: 모델에 알맞은 작업에 대한 설명. 문자열이나 다른 JSON 호환 값일 수 있습니다.

        선택지가 하나 이상 있어야 합니다.

    - `instructions`(`str | dict | list`, 필수)

        경로를 선택할 때 결정 모델이 따르는 지시.

    - `classifier`(`BaseDecisionModel`, 필수)

        경로를 선택하는 [`BaseDecisionModel`](https://reference.langchain.com/python/langchain-core/decisions/base/BaseDecisionModel). 오류가 발생하면 다른 모델로 대체하지 않고 오류가 전파되어 실행이 끝납니다.

라우터는 최신 사람 메시지를 기준으로 라우팅하며, 에이전트 상태에 사람 메시지가 없으면 `ValueError`를 발생시킵니다.

### 자동 모드

!!! note

    `AutoModeMiddleware`는 베타이며 `langchain>=1.5.0`이 필요합니다. API가 예고 없이 변경될 수 있습니다.

[결정 모델](../decision-models.md)로 위험한 도구 호출을 차단합니다. 나열한 도구를 호출하기 전마다 미들웨어는 그 호출이 위험하거나 사용자가 승인하지 않은 것일 확률을 결정 모델에 묻습니다. 확률이 `0.5` 이상인 호출은 실행되지 않고 오류 `ToolMessage`를 반환합니다. 나열하지 않은 도구는 분류 없이 실행됩니다. 자동 모드는 호출을 차단합니다. 사람이 승인하게 하려면 [휴먼 인 더 루프](#human-in-the-loop)를 사용하세요.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import AutoModeMiddleware
from langchain.tools import tool
from langchain_typesafe import TypeSafeClassifier

@tool
def delete_all_backups() -> str:
    """Delete every backup. This action cannot be undone."""
    return "Backups deleted."

agent = create_agent(
    "openai:gpt-6.1-sol",
    tools=[delete_all_backups],
    middleware=[
        AutoModeMiddleware(
            tools=[delete_all_backups],
            classifier=TypeSafeClassifier(),
        )
    ],
)
```

??? note "설정 옵션"

    - `tools`(`list[str | BaseTool]`, 필수)

        실행하기 전에 분류할 도구 이름 또는 `BaseTool` 인스턴스. 나열하지 않은 도구는 분류 없이 실행됩니다. 도구가 하나 이상 있어야 합니다.

    - `classifier`(`BaseDecisionModel`, 필수)

        각 호출을 분류하는 [`BaseDecisionModel`](https://reference.langchain.com/python/langchain-core/decisions/base/BaseDecisionModel). 제안된 도구 호출(`id`, `name`, `args`), 도구 설명, 최근 메시지 최대 30개를 받습니다. 오류가 발생하면 오류가 전파되고 도구는 실행되지 않습니다.

    - `instructions` (`str`)

        결정 모델에 보내는 분류 지시. 지정하지 않으면 내장 지시를 사용합니다. 내장 지시는 파괴적인 작업, 자격 증명 접근, 외부 공유, 사용자가 명확히 승인하지 않은 작업을 위험한 것으로 취급합니다.

    - `criteria`(`NoulCriteria | None`, 기본값: `None`)

        차단되는 결과(`true`)와 허용되는 결과(`false`)에 대한 설명. 지정하지 않으면 기준을 보내지 않으며 결정 모델은 `instructions`에 의존합니다.

### 도구 검색

`ToolSearchMiddleware`를 사용하면 모델이 모든 도구 스키마를 미리 받는 대신 필요할 때 도구를 발견할 수 있습니다. 에이전트의 도구 카탈로그는 크지만 요청마다 몇 개의 도구만 필요할 때 사용하세요.

!!! note

    도구 검색에는 `langchain>=1.6.0`이 필요합니다. 이 미들웨어는 베타입니다.

**API 레퍼런스:** [`ToolSearchMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/tool_search/ToolSearchMiddleware)

`searchable_tools`에 도구 이름이나 인스턴스를 전달하거나, `extras={"defer_loading": True}`로 도구를 표시합니다. 지연하지 않은 도구는 모델이 계속 사용할 수 있습니다. 기본적으로 `tool_search`는 키워드 일치 항목을 최대 다섯 개 반환합니다. 모델은 이후 모델 호출에서 일치하는 도구를 직접 호출할 수 있습니다.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ToolSearchMiddleware
from langchain.tools import tool

@tool
def lookup_order(order_id: str) -> str:
    """Look up the delivery status of a customer order by ID."""
    return "OUT_FOR_DELIVERY"

agent = create_agent(
    model="openai:gpt-6.1-sol",
    tools=[lookup_order],
    middleware=[ToolSearchMiddleware(searchable_tools=["lookup_order"])],
)
```

| `loading` | 모델이 검색 결과를 사용하는 방식 |
|---|---|
| `"bind"`(기본값) | 모델이 직접 호출할 수 있도록 일치하는 도구를 이후 모델 요청에 추가합니다. |
| `"dispatch"` | `call_tool`과 함께 사용할 일치하는 도구 스키마를 반환합니다. 검색이 모델의 도구 목록을 바꾸지 않으므로 프롬프트 캐싱을 유지하는 데 도움이 됩니다. |
| `None` | 실행할 방법을 추가하지 않고 일치하는 도구 스키마를 반환합니다. [인터프리터](https://docs.langchain.com/oss/python/deepagents/interpreters)나 다른 도구 실행 미들웨어와 함께 사용하세요. |
| `"native"` | 지원되는 Anthropic 및 OpenAI 모델에서 서버 측 검색을 사용합니다. 클라이언트 측 검색으로 자동 대체되지 않습니다. |

클라이언트 측 검색의 기본 검색기는 `BM25ToolRetriever`입니다. 시맨틱 도구 검색, 코드 인터프리터와의 사용, 검색 가능한 도구의 런타임 결정(예: 사용자별)은 아래 예제를 참고하세요.

??? note "시맨틱 도구 검색"

    의미 기반으로 일치시키려면 `EmbeddingToolRetriever`를 `retriever`로 전달합니다. 임베딩 모델이나 벡터 저장소로 설정하세요. 기본 인메모리 저장소에는 NumPy가 필요합니다. 네이티브 모드에서는 검색기를 전달하지 마세요.

    이 예제는 OpenAI 임베딩을 사용하는 명시적인 `InMemoryVectorStore`를 전달합니다. `langchain-openai`와 `numpy`를 설치하세요. 첫 번째 예제에서 이 미들웨어를 사용해 `lookup_order`를 검색합니다.

    ```python
    from langchain.agents.middleware import EmbeddingToolRetriever, ToolSearchMiddleware
    from langchain_core.vectorstores import InMemoryVectorStore
    from langchain_openai import OpenAIEmbeddings

    vector_store = InMemoryVectorStore(OpenAIEmbeddings(model="text-embedding-3-small"))
    middleware = ToolSearchMiddleware(
        retriever=EmbeddingToolRetriever(vectorstore=vector_store),
        searchable_tools=["lookup_order"],
    )
    ```

<a id="provider-tool-search"></a>

??? note "제공자 도구 검색"

    !!! note

        서버 측 도구 검색을 지원하는 모델이 필요합니다. Anthropic(Claude Sonnet 4+/Opus 4+/Haiku 4.5+) 또는 OpenAI(gpt-5.5+)입니다. 다른 제공자에서는 `ValueError`가 발생합니다.

    이미 [`ProviderToolSearchMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/provider_tool_search/ProviderToolSearchMiddleware)를 사용한다면, 제공자 측 검색을 유지하기 위해 `ToolSearchMiddleware`에 `loading="native"`를 설정하세요. `searchable_tools` 리스트나 기존 `defer_loading` 플래그는 그대로 유지합니다. 네이티브 모드는 제공자를 전환할 때 검색 이력을 변환하지 않습니다.

    이 예제들은 위에서 정의한 `lookup_order` 도구를 사용합니다. 사용하는 제공자에 맞게 `langchain-openai`나 `langchain-anthropic`을 설치하세요.

    === "OpenAI"

        ```python
        from langchain.agents import create_agent
        from langchain.agents.middleware import ToolSearchMiddleware

        agent = create_agent(
            model="openai:gpt-6.1-sol",
            tools=[lookup_order],
            middleware=[ToolSearchMiddleware(loading="native", searchable_tools=["lookup_order"])],
        )
        ```

    === "Anthropic"

        ```python
        from langchain.agents import create_agent
        from langchain.agents.middleware import ToolSearchMiddleware

        agent = create_agent(
            model="anthropic:claude-opus-5-5",
            tools=[lookup_order],
            middleware=[ToolSearchMiddleware(loading="native", searchable_tools=["lookup_order"])],
        )
        ```

??? note "사용자 지정 도구 검색기 만들기"

    클라이언트 측 검색이 도구의 순위를 매기고 필터링하는 방식을 제어하려면 `ToolRetriever`를 구현하세요. 미들웨어는 `retrieve` 메서드에 쿼리, 현재 검색 가능한 카탈로그, 도구 런타임을 전달합니다. 가장 좋은 것부터 순서대로 `SearchHit` 객체를 반환하세요. 각 항목에는 카탈로그의 도구와 선택적 점수가 들어 있습니다.

    이 예제는 대소문자를 무시하고 정확한 도구 이름과 일치시킵니다.

    ```python
    from collections.abc import Sequence

    from langchain.agents.middleware import ToolSearchMiddleware
    from langchain.agents.middleware.tool_search import SearchHit, ToolRetriever
    from langchain.tools import BaseTool, ToolRuntime

    class ExactNameRetriever(ToolRetriever):
        def retrieve(
            self, query: str, tools: Sequence[BaseTool], runtime: ToolRuntime
        ) -> list[SearchHit]:
            name = query.strip().casefold()
            return [SearchHit(tool=tool) for tool in tools if tool.name.casefold() == name]

    middleware = ToolSearchMiddleware(
        retriever=ExactNameRetriever(),
        searchable_tools=["lookup_order"],
    )
    ```

    첫 번째 예제의 기본 미들웨어 대신 이 미들웨어를 사용하세요. 스레드 실행기 없이 비동기로 검색을 실행하려면 같은 인수와 반환 타입으로 `async def aretrieve`도 구현하세요. 그렇지 않으면 비동기 에이전트가 `retrieve`를 실행기에서 실행합니다.

??? note "발견한 도구를 코드 인터프리터에서 실행하기"

    모델이 발견한 도구를 코드에서 실행해야 하면 `loading=None`을 설정합니다. `langchain-quickjs`를 설치하고, 검색이 모델에게서 도구를 숨기기 전에 인터프리터가 도구를 볼 수 있도록 `CodeInterpreterMiddleware`를 `ToolSearchMiddleware` 앞에 두세요. 도구를 `ptc` 허용 목록에 추가하고 `defer_loading`으로 표시합니다. 이 플래그는 인터프리터에서 도구를 제거하지 않으면서 도구 스키마를 인터프리터 프롬프트에서 제외합니다.

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ToolSearchMiddleware
    from langchain.tools import tool
    from langchain_quickjs import CodeInterpreterMiddleware

    @tool(extras={"defer_loading": True})
    def lookup_order(order_id: str) -> str:
        """Look up the delivery status of a customer order by ID."""
        return "OUT_FOR_DELIVERY"

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[lookup_order],
        middleware=[
            CodeInterpreterMiddleware(ptc=["lookup_order"]),
            ToolSearchMiddleware(loading=None),
        ],
    )
    ```

    `tool_search`가 스키마를 반환하면 모델은 `eval`에서 `await tools.lookupOrder({ order_id: "123" })`를 실행할 수 있습니다.

    !!! warning

        인터프리터 호출은 도구별 사람의 승인을 우회합니다. 인터프리터 코드가 승인 없이 실행해도 되는 도구만 노출하세요.

??? note "런타임에 검색 가능한 도구 선택하기"

    요청마다 카탈로그를 정의하려면 `searchable_tools(state, runtime)` 콜러블을 전달합니다. 그 반환값이 지연 플래그로 만든 카탈로그를 대체합니다. 이 예제에서는 컨텍스트 설정이 첫 번째 예제의 `lookup_order` 도구를 지연할지 미리 보이게 할지 제어합니다.

    ```python
    from collections.abc import Mapping
    from dataclasses import dataclass
    from typing import Any

    from langchain.agents import create_agent
    from langchain.agents.middleware import ToolSearchMiddleware
    from langchain.tools import BaseTool
    from langgraph.runtime import Runtime

    @dataclass
    class Context:
        defer_order_lookup: bool

    def order_catalog(_state: Mapping[str, Any], runtime: Runtime[Context]) -> list[BaseTool]:
        return [lookup_order] if runtime.context.defer_order_lookup else []

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[lookup_order],
        middleware=[ToolSearchMiddleware(searchable_tools=order_catalog)],
        context_schema=Context,
    )

    agent.invoke(
        {"messages": [{"role": "user", "content": "What is the status of order 123?"}]},
        context=Context(defer_order_lookup=True),
    )
    ```

    콜러블이 비동기이면 `ainvoke` 같은 비동기 에이전트 API를 사용하세요. 도구를 지연한다고 접근이 제한되지는 않습니다. 누가 도구를 실행할 수 있는지 강제하려면 [도구 호출 훅](custom.md#wrap-style-hooks)을 사용하세요.

### 셸 도구

명령 실행을 위해 에이전트에 영속적인 셸 세션을 제공합니다. 셸 도구 미들웨어는 다음과 같은 경우에 유용합니다.

- 시스템 명령을 실행해야 하는 에이전트
- 개발 및 배포 자동화 작업
- 테스트 및 검증 워크플로
- 파일 시스템 작업과 스크립트 실행

!!! warning

    **보안 고려 사항**: 배포의 보안 요구 사항에 맞는 실행 정책(`HostExecutionPolicy`, `DockerExecutionPolicy`, `CodexSandboxExecutionPolicy`)을 사용하세요.

!!! note

    **제한 사항**: 영속 셸 세션은 현재 인터럽트(휴먼 인 더 루프)와 함께 작동하지 않습니다. 향후 지원을 추가할 예정입니다.

**API 레퍼런스:** [`ShellToolMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/shell_tool/ShellToolMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import (
    ShellToolMiddleware,
    HostExecutionPolicy,
)

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[search_tool],
    middleware=[
        ShellToolMiddleware(
            workspace_root="/workspace",
            execution_policy=HostExecutionPolicy(),
        ),
    ],
)
```

??? note "설정 옵션"

    - `workspace_root` (`str | Path | None`)

        셸 세션의 기준 디렉터리. 생략하면 에이전트가 시작될 때 임시 디렉터리가 만들어지고 끝날 때 제거됩니다.

    - `startup_commands` (`tuple[str, ...] | list[str] | str | None`)

        세션이 시작된 뒤 순차적으로 실행되는 선택적 명령

    - `shutdown_commands` (`tuple[str, ...] | list[str] | str | None`)

        세션이 종료되기 전에 실행되는 선택적 명령

    - `execution_policy` (`BaseExecutionPolicy | None`)

        타임아웃, 출력 제한, 자원 설정을 제어하는 실행 정책. 옵션은 다음과 같습니다.

        - `HostExecutionPolicy`: 호스트에 대한 전체 접근 권한(기본값). 에이전트가 이미 컨테이너나 VM 안에서 실행되는 신뢰할 수 있는 환경에 가장 알맞습니다
        - `DockerExecutionPolicy`: 에이전트 실행마다 별도의 Docker 컨테이너를 시작해 더 강한 격리를 제공합니다
        - `CodexSandboxExecutionPolicy`: Codex CLI 샌드박스를 재사용해 시스템 콜/파일 시스템 제한을 추가합니다

    - `redaction_rules` (`tuple[RedactionRule, ...] | list[RedactionRule] | None`)

        모델에 반환하기 전에 명령 출력을 정제하는 선택적 가림 규칙.

        !!! warning

            가림 규칙은 실행 뒤에 적용되며, `HostExecutionPolicy`를 사용할 때 비밀 값이나 민감한 데이터의 유출을 막지 못합니다.

    - `tool_description` (`str | None`)

        등록된 셸 도구 설명에 대한 선택적 재정의

    - `tool_name`(`str`, 기본값: `shell`)

        등록된 셸 도구의 이름.

    - `shell_command` (`Sequence[str] | str | None`)

        영속 세션을 시작하는 데 사용할 선택적 셸 실행 파일(문자열) 또는 인수 시퀀스. 기본값은 `/bin/bash`입니다.

    - `env` (`Mapping[str, Any] | None`)

        셸 세션에 제공할 선택적 환경 변수. 값은 명령이 실행되기 전에 문자열로 강제 변환됩니다.

??? note "전체 예제"

    이 미들웨어는 에이전트가 명령을 순차적으로 실행하는 데 사용할 수 있는 단일 영속 셸 세션을 제공합니다.

    **실행 정책:**

    - `HostExecutionPolicy`(기본값): 호스트에 대한 전체 접근 권한으로 네이티브 실행
    - `DockerExecutionPolicy`: 격리된 Docker 컨테이너 실행
    - `CodexSandboxExecutionPolicy`: Codex CLI를 통한 샌드박스 실행

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import (
        ShellToolMiddleware,
        HostExecutionPolicy,
        DockerExecutionPolicy,
        RedactionRule,
    )

    # Basic shell tool with host execution
    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool],
        middleware=[
            ShellToolMiddleware(
                workspace_root="/workspace",
                execution_policy=HostExecutionPolicy(),
            ),
        ],
    )

    # Docker isolation with startup commands
    agent_docker = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        middleware=[
            ShellToolMiddleware(
                workspace_root="/workspace",
                startup_commands=["pip install requests", "export PYTHONPATH=/workspace"],
                execution_policy=DockerExecutionPolicy(
                    image="python:3.11-slim",
                    command_timeout=60.0,
                ),
            ),
        ],
    )

    # With output redaction (applied post execution)
    agent_redacted = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        middleware=[
            ShellToolMiddleware(
                workspace_root="/workspace",
                redaction_rules=[
                    RedactionRule(pii_type="api_key", detector=r"sk-[a-zA-Z0-9]{32}"),
                ],
            ),
        ],
    )
    ```

### 파일 시스템 미들웨어

컨텍스트 엔지니어링은 효과적인 에이전트를 만드는 데 주된 과제입니다. 긴 도구 결과가 컨텍스트 윈도를 빠르게 채울 수 있으므로, 길이가 가변적인 결과를 반환하는 도구(예: `web_search`와 RAG)를 사용할 때 특히 어렵습니다.

[Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)의 `FilesystemMiddleware`는 단기 및 장기 메모리와 상호작용하는 네 가지 도구를 제공합니다.

- `ls`: 파일 시스템의 파일을 나열합니다
- `read_file`: 파일 전체나 파일의 특정 줄 수를 읽습니다
- `write_file`: 파일 시스템에 새 파일을 씁니다
- `edit_file`: 파일 시스템의 기존 파일을 편집합니다

```python
from langchain.agents import create_agent
from deepagents.middleware.filesystem import FilesystemMiddleware

# FilesystemMiddleware is included by default in create_deep_agent
# You can customize it if building a custom agent
agent = create_agent(
    model="claude-sonnet-4-6",
    middleware=[
        FilesystemMiddleware(
            backend=None,  # Optional: custom backend (defaults to StateBackend)
            system_prompt="Write to the filesystem when...",  # Optional custom addition to the system prompt
            custom_tool_descriptions={
                "ls": "Use the ls tool when...",
                "read_file": "Use the read_file tool to..."
            },  # Optional: Custom descriptions for filesystem tools
            tools=["read_file", "ls", "glob", "grep"],  # Optional: Allowlist restricting which filesystem tools are exposed
        ),
    ],
)
```

#### 단기 파일 시스템과 장기 파일 시스템

기본적으로 이 도구들은 그래프 상태에 있는 로컬 "파일 시스템"에 씁니다. 스레드에 걸친 영속 저장을 활성화하려면 특정 경로(예: `/memories/`)를 `StoreBackend`로 라우팅하는 `CompositeBackend`를 설정하세요.

```python
from langchain.agents import create_agent
from deepagents.middleware import FilesystemMiddleware
from deepagents.backends import CompositeBackend, StateBackend, StoreBackend
from langgraph.store.memory import InMemoryStore

store = InMemoryStore()

agent = create_agent(
    model="claude-sonnet-4-6",
    store=store,
    middleware=[
        FilesystemMiddleware(
            backend=CompositeBackend(
                default=StateBackend(),
                routes={"/memories/": StoreBackend(namespace=lambda rt: (rt.server_info.user.identity,))}
            ),
            custom_tool_descriptions={
                "ls": "Use the ls tool when...",
                "read_file": "Use the read_file tool to..."
            }  # Optional: Custom descriptions for filesystem tools
        ),
    ],
)
```

`/memories/`에 대해 `StoreBackend`가 있는 `CompositeBackend`를 설정하면, **/memories/** 접두사가 붙은 모든 파일은 영속 저장소에 저장되어 다른 스레드에서도 유지됩니다. 이 접두사가 없는 파일은 일시적인 상태 저장소에 남습니다.

### 서브에이전트

작업을 서브에이전트에 넘기면 컨텍스트가 격리되어, 작업을 깊이 파고들면서도 주(슈퍼바이저) 에이전트의 컨텍스트 윈도를 깔끔하게 유지할 수 있습니다.

[Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)의 서브에이전트 미들웨어를 사용하면 `task` 도구를 통해 서브에이전트를 제공할 수 있습니다.

=== "Google"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def get_weather(city: str) -> str:
        """Get the weather in a city."""
        return f"The weather in {city} is sunny."

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[
                    {
                        "name": "weather",
                        "description": "This subagent can get weather in cities.",
                        "system_prompt": (
                            "Use the get_weather tool to get the weather in a city."
                        ),
                        "tools": [get_weather],
                        "model": "gpt-6.1-sol",
                        "middleware": [],
                    }
                ],
            )
        ],
    )
    ```

=== "OpenAI"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def get_weather(city: str) -> str:
        """Get the weather in a city."""
        return f"The weather in {city} is sunny."

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[
                    {
                        "name": "weather",
                        "description": "This subagent can get weather in cities.",
                        "system_prompt": (
                            "Use the get_weather tool to get the weather in a city."
                        ),
                        "tools": [get_weather],
                        "model": "gpt-6.1-sol",
                        "middleware": [],
                    }
                ],
            )
        ],
    )
    ```

=== "Anthropic"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def get_weather(city: str) -> str:
        """Get the weather in a city."""
        return f"The weather in {city} is sunny."

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[
                    {
                        "name": "weather",
                        "description": "This subagent can get weather in cities.",
                        "system_prompt": (
                            "Use the get_weather tool to get the weather in a city."
                        ),
                        "tools": [get_weather],
                        "model": "gpt-6.1-sol",
                        "middleware": [],
                    }
                ],
            )
        ],
    )
    ```

=== "OpenRouter"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def get_weather(city: str) -> str:
        """Get the weather in a city."""
        return f"The weather in {city} is sunny."

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[
                    {
                        "name": "weather",
                        "description": "This subagent can get weather in cities.",
                        "system_prompt": (
                            "Use the get_weather tool to get the weather in a city."
                        ),
                        "tools": [get_weather],
                        "model": "gpt-6.1-sol",
                        "middleware": [],
                    }
                ],
            )
        ],
    )
    ```

=== "Fireworks"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def get_weather(city: str) -> str:
        """Get the weather in a city."""
        return f"The weather in {city} is sunny."

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[
                    {
                        "name": "weather",
                        "description": "This subagent can get weather in cities.",
                        "system_prompt": (
                            "Use the get_weather tool to get the weather in a city."
                        ),
                        "tools": [get_weather],
                        "model": "gpt-6.1-sol",
                        "middleware": [],
                    }
                ],
            )
        ],
    )
    ```

=== "Baseten"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def get_weather(city: str) -> str:
        """Get the weather in a city."""
        return f"The weather in {city} is sunny."

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[
                    {
                        "name": "weather",
                        "description": "This subagent can get weather in cities.",
                        "system_prompt": (
                            "Use the get_weather tool to get the weather in a city."
                        ),
                        "tools": [get_weather],
                        "model": "gpt-6.1-sol",
                        "middleware": [],
                    }
                ],
            )
        ],
    )
    ```

=== "Ollama"

    ```python
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.tools import tool

    @tool
    def get_weather(city: str) -> str:
        """Get the weather in a city."""
        return f"The weather in {city} is sunny."

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[
                    {
                        "name": "weather",
                        "description": "This subagent can get weather in cities.",
                        "system_prompt": (
                            "Use the get_weather tool to get the weather in a city."
                        ),
                        "tools": [get_weather],
                        "model": "gpt-6.1-sol",
                        "middleware": [],
                    }
                ],
            )
        ],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.tools import tool

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    @tool
    def get_weather(city: str) -> str:
        """Get the weather in a city."""
        return f"The weather in {city} is sunny."

    agent = create_agent(
        model=gateway_model,
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[
                    {
                        "name": "weather",
                        "description": "This subagent can get weather in cities.",
                        "system_prompt": (
                            "Use the get_weather tool to get the weather in a city."
                        ),
                        "tools": [get_weather],
                        "model": "gpt-6.1-sol",
                        "middleware": [],
                    }
                ],
            )
        ],
    )
    ```

선언적 서브에이전트에는 **name**, **description**, **model**, **tools**가 필요합니다. **시스템 프롬프트**와 추가 **미들웨어**도 설정할 수 있습니다. 서브에이전트에 주 에이전트와 공유할 추가 상태 키를 주고 싶을 때 특히 유용합니다.

더 복잡한 사용 사례에서는 미리 만든 LangGraph 그래프를 서브에이전트로 제공할 수도 있습니다.

=== "Google"

    ```python
    from deepagents import CompiledSubAgent
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.messages import AIMessage
    from langgraph.graph import END, START, MessagesState, StateGraph

    # Create a custom LangGraph graph
    def create_weather_graph():
        workflow = StateGraph(MessagesState)

        def respond(_state: MessagesState):
            return {"messages": [AIMessage(content="The weather is sunny.")]}

        workflow.add_node("respond", respond)
        workflow.add_edge(START, "respond")
        workflow.add_edge("respond", END)
        return workflow.compile()

    weather_graph = create_weather_graph()

    # Wrap it in a CompiledSubAgent
    weather_subagent = CompiledSubAgent(
        name="weather",
        description="This subagent can get weather in cities.",
        runnable=weather_graph,
    )

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[weather_subagent],
            )
        ],
    )
    ```

=== "OpenAI"

    ```python
    from deepagents import CompiledSubAgent
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.messages import AIMessage
    from langgraph.graph import END, START, MessagesState, StateGraph

    # Create a custom LangGraph graph
    def create_weather_graph():
        workflow = StateGraph(MessagesState)

        def respond(_state: MessagesState):
            return {"messages": [AIMessage(content="The weather is sunny.")]}

        workflow.add_node("respond", respond)
        workflow.add_edge(START, "respond")
        workflow.add_edge("respond", END)
        return workflow.compile()

    weather_graph = create_weather_graph()

    # Wrap it in a CompiledSubAgent
    weather_subagent = CompiledSubAgent(
        name="weather",
        description="This subagent can get weather in cities.",
        runnable=weather_graph,
    )

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[weather_subagent],
            )
        ],
    )
    ```

=== "Anthropic"

    ```python
    from deepagents import CompiledSubAgent
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.messages import AIMessage
    from langgraph.graph import END, START, MessagesState, StateGraph

    # Create a custom LangGraph graph
    def create_weather_graph():
        workflow = StateGraph(MessagesState)

        def respond(_state: MessagesState):
            return {"messages": [AIMessage(content="The weather is sunny.")]}

        workflow.add_node("respond", respond)
        workflow.add_edge(START, "respond")
        workflow.add_edge("respond", END)
        return workflow.compile()

    weather_graph = create_weather_graph()

    # Wrap it in a CompiledSubAgent
    weather_subagent = CompiledSubAgent(
        name="weather",
        description="This subagent can get weather in cities.",
        runnable=weather_graph,
    )

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[weather_subagent],
            )
        ],
    )
    ```

=== "OpenRouter"

    ```python
    from deepagents import CompiledSubAgent
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.messages import AIMessage
    from langgraph.graph import END, START, MessagesState, StateGraph

    # Create a custom LangGraph graph
    def create_weather_graph():
        workflow = StateGraph(MessagesState)

        def respond(_state: MessagesState):
            return {"messages": [AIMessage(content="The weather is sunny.")]}

        workflow.add_node("respond", respond)
        workflow.add_edge(START, "respond")
        workflow.add_edge("respond", END)
        return workflow.compile()

    weather_graph = create_weather_graph()

    # Wrap it in a CompiledSubAgent
    weather_subagent = CompiledSubAgent(
        name="weather",
        description="This subagent can get weather in cities.",
        runnable=weather_graph,
    )

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[weather_subagent],
            )
        ],
    )
    ```

=== "Fireworks"

    ```python
    from deepagents import CompiledSubAgent
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.messages import AIMessage
    from langgraph.graph import END, START, MessagesState, StateGraph

    # Create a custom LangGraph graph
    def create_weather_graph():
        workflow = StateGraph(MessagesState)

        def respond(_state: MessagesState):
            return {"messages": [AIMessage(content="The weather is sunny.")]}

        workflow.add_node("respond", respond)
        workflow.add_edge(START, "respond")
        workflow.add_edge("respond", END)
        return workflow.compile()

    weather_graph = create_weather_graph()

    # Wrap it in a CompiledSubAgent
    weather_subagent = CompiledSubAgent(
        name="weather",
        description="This subagent can get weather in cities.",
        runnable=weather_graph,
    )

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[weather_subagent],
            )
        ],
    )
    ```

=== "Baseten"

    ```python
    from deepagents import CompiledSubAgent
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.messages import AIMessage
    from langgraph.graph import END, START, MessagesState, StateGraph

    # Create a custom LangGraph graph
    def create_weather_graph():
        workflow = StateGraph(MessagesState)

        def respond(_state: MessagesState):
            return {"messages": [AIMessage(content="The weather is sunny.")]}

        workflow.add_node("respond", respond)
        workflow.add_edge(START, "respond")
        workflow.add_edge("respond", END)
        return workflow.compile()

    weather_graph = create_weather_graph()

    # Wrap it in a CompiledSubAgent
    weather_subagent = CompiledSubAgent(
        name="weather",
        description="This subagent can get weather in cities.",
        runnable=weather_graph,
    )

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[weather_subagent],
            )
        ],
    )
    ```

=== "Ollama"

    ```python
    from deepagents import CompiledSubAgent
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.messages import AIMessage
    from langgraph.graph import END, START, MessagesState, StateGraph

    # Create a custom LangGraph graph
    def create_weather_graph():
        workflow = StateGraph(MessagesState)

        def respond(_state: MessagesState):
            return {"messages": [AIMessage(content="The weather is sunny.")]}

        workflow.add_node("respond", respond)
        workflow.add_edge(START, "respond")
        workflow.add_edge("respond", END)
        return workflow.compile()

    weather_graph = create_weather_graph()

    # Wrap it in a CompiledSubAgent
    weather_subagent = CompiledSubAgent(
        name="weather",
        description="This subagent can get weather in cities.",
        runnable=weather_graph,
    )

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[weather_subagent],
            )
        ],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from deepagents import CompiledSubAgent
    from deepagents.backends import StateBackend
    from deepagents.middleware.subagents import SubAgentMiddleware
    from langchain.agents import create_agent
    from langchain.messages import AIMessage
    from langgraph.graph import END, START, MessagesState, StateGraph

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    # Create a custom LangGraph graph
    def create_weather_graph():
        workflow = StateGraph(MessagesState)

        def respond(_state: MessagesState):
            return {"messages": [AIMessage(content="The weather is sunny.")]}

        workflow.add_node("respond", respond)
        workflow.add_edge(START, "respond")
        workflow.add_edge("respond", END)
        return workflow.compile()

    weather_graph = create_weather_graph()

    # Wrap it in a CompiledSubAgent
    weather_subagent = CompiledSubAgent(
        name="weather",
        description="This subagent can get weather in cities.",
        runnable=weather_graph,
    )

    agent = create_agent(
        model=gateway_model,
        middleware=[
            SubAgentMiddleware(
                backend=StateBackend(),
                subagents=[weather_subagent],
            )
        ],
    )
    ```

`SubAgentMiddleware`는 제공한 서브에이전트만 노출합니다. 각 서브에이전트의 모델과 도구는 명세에서 설정하세요. 기본 `general-purpose` 서브에이전트와 기본 Deep Agents 미들웨어 스택을 포함하려면 `create_deep_agent`를 사용하세요.

### 루브릭 평가

!!! note

    `RubricMiddleware`에는 `deepagents>=0.6.5`가 필요합니다.

어떤 작업에는 "완료"의 명확한 정의가 있지만 에이전트가 첫 시도에 안정적으로 도달하지 못합니다. `RubricMiddleware`를 사용하면 *완료된 모습이 어떤 것인지*를 루브릭으로 선언하고, 루브릭을 충족하거나 최대 반복 횟수에 도달할 때까지 에이전트가 스스로 평가하고 반복하게 할 수 있습니다.

**API 레퍼런스:** [`RubricMiddleware`](https://reference.langchain.com/python/deepagents/middleware/rubric/RubricMiddleware)

=== "Google"

    ```python
    from deepagents import RubricMiddleware, create_deep_agent
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_deep_agent(
        model="google_genai:gemini-4-hydrogen",
        middleware=[
            RubricMiddleware(
                model="anthropic:claude-haiku-4-5",
                max_iterations=3,
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "OpenAI"

    ```python
    from deepagents import RubricMiddleware, create_deep_agent
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_deep_agent(
        model="openai:gpt-6.1-sol",
        middleware=[
            RubricMiddleware(
                model="anthropic:claude-haiku-4-5",
                max_iterations=3,
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "Anthropic"

    ```python
    from deepagents import RubricMiddleware, create_deep_agent
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_deep_agent(
        model="anthropic:claude-sonnet-5",
        middleware=[
            RubricMiddleware(
                model="anthropic:claude-haiku-4-5",
                max_iterations=3,
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "OpenRouter"

    ```python
    from deepagents import RubricMiddleware, create_deep_agent
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_deep_agent(
        model="openrouter:z-ai/glm-5.2",
        middleware=[
            RubricMiddleware(
                model="anthropic:claude-haiku-4-5",
                max_iterations=3,
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "Fireworks"

    ```python
    from deepagents import RubricMiddleware, create_deep_agent
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_deep_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        middleware=[
            RubricMiddleware(
                model="anthropic:claude-haiku-4-5",
                max_iterations=3,
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "Baseten"

    ```python
    from deepagents import RubricMiddleware, create_deep_agent
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_deep_agent(
        model="baseten:zai-org/GLM-5.2",
        middleware=[
            RubricMiddleware(
                model="anthropic:claude-haiku-4-5",
                max_iterations=3,
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "Ollama"

    ```python
    from deepagents import RubricMiddleware, create_deep_agent
    from langgraph.checkpoint.memory import InMemorySaver

    agent = create_deep_agent(
        model="ollama:north-mini-code-1.0",
        middleware=[
            RubricMiddleware(
                model="anthropic:claude-haiku-4-5",
                max_iterations=3,
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from deepagents import RubricMiddleware, create_deep_agent
    from langgraph.checkpoint.memory import InMemorySaver

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    agent = create_deep_agent(
        model=gateway_model,
        middleware=[
            RubricMiddleware(
                model="anthropic:claude-haiku-4-5",
                max_iterations=3,
            ),
        ],
        checkpointer=InMemorySaver(),
    )
    ```

전체 설정 옵션, 스트리밍 이벤트, 완전한 코드 생성 예제는 [평가 루브릭](https://docs.langchain.com/oss/python/deepagents/rubric)을 참고하세요.

### 파일 검색

파일 시스템에 대한 Glob 및 Grep 검색 도구를 제공합니다. 파일 검색 미들웨어는 다음과 같은 경우에 유용합니다.

- 코드 탐색과 분석
- 이름 패턴으로 파일 찾기
- 정규식으로 코드 내용 검색하기
- 파일 탐색이 필요한 대규모 코드베이스

**API 레퍼런스:** [`FilesystemFileSearchMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/file_search/FilesystemFileSearchMiddleware)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import FilesystemFileSearchMiddleware

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    middleware=[
        FilesystemFileSearchMiddleware(
            root_path="/workspace",
            use_ripgrep=True,
        ),
    ],
)
```

??? note "설정 옵션"

    - `root_path`(`str`, 필수)

        검색할 루트 디렉터리. 모든 파일 작업은 이 경로를 기준으로 합니다.

    - `use_ripgrep`(`bool`, 기본값: `True`)

        검색에 ripgrep을 사용할지 여부. ripgrep을 사용할 수 없으면 Python 정규식으로 대체합니다.

    - `max_file_size_mb`(`int`, 기본값: `10`)

        검색할 최대 파일 크기(MB). 이보다 큰 파일은 건너뜁니다.

??? note "전체 예제"

    이 미들웨어는 에이전트에 두 가지 검색 도구를 추가합니다.

    **Glob 도구**: 빠른 파일 패턴 매칭

    - `**/*.py`, `src/**/*.ts` 같은 패턴을 지원합니다
    - 일치하는 파일 경로를 수정 시각 순으로 정렬해 반환합니다

    **Grep 도구**: 정규식을 사용한 내용 검색

    - 전체 정규식 문법 지원
    - `include` 매개변수로 파일 패턴 필터링
    - 세 가지 출력 모드: `files_with_matches`, `content`, `count`

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import FilesystemFileSearchMiddleware
    from langchain.messages import HumanMessage

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        middleware=[
            FilesystemFileSearchMiddleware(
                root_path="/workspace",
                use_ripgrep=True,
                max_file_size_mb=10,
            ),
        ],
    )

    # Agent can now use glob_search and grep_search tools
    result = agent.invoke({
        "messages": [HumanMessage("Find all Python files containing 'async def'")]
    })

    # The agent will use:
    # 1. glob_search(pattern="**/*.py") to find Python files
    # 2. grep_search(pattern="async def", include="*.py") to find async functions
    ```

### 컨텍스트 편집

토큰 한도에 도달하면 최근 결과는 유지하면서 오래된 도구 호출 출력을 비워 대화 컨텍스트를 관리합니다. 도구 호출이 많은 긴 대화에서 컨텍스트 윈도를 감당할 수 있는 크기로 유지하는 데 도움이 됩니다. 컨텍스트 편집은 다음과 같은 경우에 유용합니다.

- 토큰 한도를 초과하는, 도구 호출이 많은 긴 대화
- 더 이상 관련 없는 오래된 도구 출력을 제거해 토큰 비용 줄이기
- 가장 최근 N개의 도구 결과만 컨텍스트에 유지하기

**API 레퍼런스:** [`ContextEditingMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/context_editing/ContextEditingMiddleware), [`ClearToolUsesEdit`](https://reference.langchain.com/python/langchain/agents/middleware/context_editing/ClearToolUsesEdit)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ContextEditingMiddleware, ClearToolUsesEdit

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    middleware=[
        ContextEditingMiddleware(
            edits=[
                ClearToolUsesEdit(
                    trigger=100000,
                    keep=3,
                ),
            ],
        ),
    ],
)
```

??? note "설정 옵션"

    - `edits`(`list[ContextEdit]`, 기본값: `[ClearToolUsesEdit()]`)

        적용할 [`ContextEdit`](https://reference.langchain.com/python/langchain/agents/middleware/context_editing/ContextEdit) 전략의 리스트

    - `token_count_method`(`string`, 기본값: `approximate`)

        토큰 계산 방법. 옵션: `'approximate'` 또는 `'model'`

    **[`ClearToolUsesEdit`](https://reference.langchain.com/python/langchain/agents/middleware/context_editing/ClearToolUsesEdit) 옵션:**

    - `trigger`(`number`, 기본값: `100000`)

        편집을 시작하는 토큰 수. 대화가 이 토큰 수를 넘으면 오래된 도구 출력을 비웁니다.

    - `clear_at_least`(`number`, 기본값: `0`)

        편집이 실행될 때 회수할 최소 토큰 수. 0으로 설정하면 필요한 만큼 비웁니다.

    - `keep`(`number`, 기본값: `3`)

        유지해야 하는 가장 최근 도구 결과의 개수. 이 결과들은 비워지지 않습니다.

    - `clear_tool_inputs`(`boolean`, 기본값: `False`)

        AI 메시지에 있는 원래 도구 호출 매개변수를 비울지 여부. `True`이면 도구 호출 인수가 빈 객체로 대체됩니다.

    - `exclude_tools`(`list[string]`, 기본값: `()`)

        비우기에서 제외할 도구 이름의 리스트. 이 도구들의 출력은 비워지지 않습니다.

    - `placeholder`(`string`, 기본값: `[cleared]`)

        비워진 도구 출력에 삽입되는 자리표시자 텍스트. 원래 도구 메시지 콘텐츠를 대체합니다.

??? note "전체 예제"

    이 미들웨어는 토큰 한도에 도달하면 컨텍스트 편집 전략을 적용합니다. 가장 흔한 전략은 최근 도구 결과는 유지하고 오래된 것을 비우는 `ClearToolUsesEdit`입니다.

    **작동 방식:**

    1. 대화의 토큰 수를 모니터링합니다
    2. 임계값에 도달하면 오래된 도구 출력을 비웁니다
    3. 가장 최근 N개의 도구 결과를 유지합니다
    4. 선택적으로 컨텍스트를 위해 도구 호출 인수를 유지합니다

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import ContextEditingMiddleware, ClearToolUsesEdit

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[search_tool, your_calculator_tool, database_tool],
        middleware=[
            ContextEditingMiddleware(
                edits=[
                    ClearToolUsesEdit(
                        trigger=2000,
                        keep=3,
                        clear_tool_inputs=False,
                        exclude_tools=[],
                        placeholder="[cleared]",
                    ),
                ],
            ),
        ],
    )
    ```

### LLM 도구 에뮬레이터

테스트를 위해 실제 도구 호출을 AI가 생성한 응답으로 대체해, LLM으로 도구 실행을 흉내 냅니다. LLM 도구 에뮬레이터는 다음과 같은 경우에 유용합니다.

- 실제 도구를 실행하지 않고 에이전트 동작을 테스트할 때.
- 외부 도구를 사용할 수 없거나 비용이 클 때 에이전트를 개발할 때.
- 실제 도구를 구현하기 전에 에이전트 워크플로의 프로토타입을 만들 때.

**API 레퍼런스:** [`LLMToolEmulator`](https://reference.langchain.com/python/langchain/agents/middleware/tool_emulator/LLMToolEmulator)

```python
from langchain.agents import create_agent
from langchain.agents.middleware import LLMToolEmulator

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[get_weather, search_database, send_email],
    middleware=[
        LLMToolEmulator(),  # Emulate all tools
    ],
)
```

??? note "설정 옵션"

    - `tools` (`list[str | BaseTool]`)

        흉내 낼 도구 이름(str) 또는 BaseTool 인스턴스의 리스트. `None`(기본값)이면 모든 도구를 흉내 냅니다. 빈 리스트 `[]`이면 어떤 도구도 흉내 내지 않습니다. 도구 이름/인스턴스가 있는 배열이면 그 도구들만 흉내 냅니다.

    - `model` (`string | BaseChatModel`)

        흉내 낸 도구 응답을 생성하는 데 사용할 모델. 모델 식별자 문자열(예: `'google_genai:gemini-4-hydrogen'`)이나 `BaseChatModel` 인스턴스일 수 있습니다. 지정하지 않으면 에이전트의 모델이 기본값입니다. 자세한 내용은 [`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model)을 참고하세요.

??? note "전체 예제"

    이 미들웨어는 실제 도구를 실행하는 대신 LLM으로 도구 호출에 대한 그럴듯한 응답을 생성합니다.

    ```python
    from langchain.agents import create_agent
    from langchain.agents.middleware import LLMToolEmulator
    from langchain.tools import tool

    @tool
    def get_weather(location: str) -> str:
        """Get the current weather for a location."""
        return f"Weather in {location}"

    @tool
    def send_email(to: str, subject: str, body: str) -> str:
        """Send an email."""
        return "Email sent"

    # Emulate all tools (default behavior)
    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[get_weather, send_email],
        middleware=[LLMToolEmulator()],
    )

    # Emulate specific tools only
    agent2 = create_agent(
        model="gpt-6.1-sol",
        tools=[get_weather, send_email],
        middleware=[LLMToolEmulator(tools=["get_weather"])],
    )

    # Use custom model for emulation
    agent4 = create_agent(
        model="gpt-6.1-sol",
        tools=[get_weather, send_email],
        middleware=[LLMToolEmulator(model="claude-sonnet-4-6")],
    )
    ```

## 제공자별 미들웨어

이 미들웨어들은 특정 LLM 제공자에 최적화되어 있습니다. 자세한 내용과 예제는 각 제공자의 문서를 참고하세요.

- **[Anthropic](https://docs.langchain.com/oss/python/integrations/middleware/anthropic)**

    Claude 모델을 위한 프롬프트 캐싱, bash 도구, 텍스트 편집기, 메모리, 파일 검색 미들웨어.

- **[AWS](https://docs.langchain.com/oss/python/integrations/middleware/aws)**

    Amazon Bedrock 모델을 위한 프롬프트 캐싱 미들웨어.

- **[OpenAI](https://docs.langchain.com/oss/python/integrations/middleware/openai)**

    OpenAI 모델을 위한 콘텐츠 조정 미들웨어.
