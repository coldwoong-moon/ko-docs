<!-- 원문: https://openai.github.io/openai-agents-python/ref/models/interface/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Model interface`

<a id="agents.models.interface"></a>

### `ModelTracing` {#agents.models.interface.ModelTracing}

기반 클래스: `enum.Enum`

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L20-L34)

#### `DISABLED` {#agents.models.interface.ModelTracing.DISABLED}

`class-attribute` `instance-attribute`

```python
DISABLED = 0
```

추적이 완전히 비활성화됩니다.

#### `ENABLED` {#agents.models.interface.ModelTracing.ENABLED}

`class-attribute` `instance-attribute`

```python
ENABLED = 1
```

추적이 활성화되며 모든 데이터가 포함됩니다.

#### `ENABLED_WITHOUT_DATA` {#agents.models.interface.ModelTracing.ENABLED_WITHOUT_DATA}

`class-attribute` `instance-attribute`

```python
ENABLED_WITHOUT_DATA = 2
```

추적이 활성화되지만 입력/출력은 포함되지 않습니다.

### `Model` {#agents.models.interface.Model}

기반 클래스: `abc.ABC`

LLM을 호출하기 위한 기본 인터페이스입니다.

모델 구현은 각 도구 호출에 비어 있지 않은 호출 ID를 할당해야 합니다. 호출 ID는 실행과 그 직렬화된 재개 계보의 수명 동안 하나의 표준 호출을 식별해야 하며, 변경된 도구 정체성이나 페이로드에 재사용해서는 안 됩니다. 완료된 호출이 정확히 그대로 다시 전달되면 런타임은 호출을 다시 실행하지 않고 이를 생략할 수 있습니다. 도구 출력은 상관관계를 위해 호출 ID를 유지해야 합니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L37-L158)

#### `get_default_model_settings` {#agents.models.interface.Model.get_default_model_settings}

```python
get_default_model_settings() -> ModelSettings | None
```

이 모델의 기본값을 반환하거나, 에이전트의 암시적 기본값을 유지하려면 None을 반환합니다.

기본 구현은 문자열 ``model`` 이름을 노출하는 어댑터를 인식합니다. 네임스페이스가 포함된 식별자를 사용하는 어댑터는 표준 모델 이름을 사용하여 이를 재정의할 수 있습니다. 명시적인 에이전트 설정과 명시적인 모델 선택이 이 훅보다 우선합니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L47-L57)

#### `close` {#agents.models.interface.Model.close}

`async`

```python
close() -> None
```

모델이 보유한 모든 리소스를 해제합니다.

지속 연결을 유지하는 모델은 이를 재정의할 수 있습니다. 기본 구현은 아무 작업도 하지 않습니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L74-L80)

#### `get_retry_advice` {#agents.models.interface.Model.get_retry_advice}

```python
get_retry_advice(request: ModelRetryAdviceRequest) -> ModelRetryAdvice | None
```

실패한 모델 요청에 대한 제공자별 재시도 지침을 반환합니다.

모델은 이를 재정의하여 다시 전달해도 안전한지, retry-after 지연, 명시적인 서버 재시도 지침 같은 전송별 또는 제공자별 힌트를 드러낼 수 있습니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L82-L88)

#### `get_response` {#agents.models.interface.Model.get_response}

`abstractmethod` `async`

```python
get_response(
    system_instructions: str | None,
    input: str | list[TResponseInputItem],
    model_settings: ModelSettings,
    tools: list[Tool],
    output_schema: AgentOutputSchemaBase | None,
    handoffs: list[Handoff],
    tracing: ModelTracing,
    *,
    previous_response_id: str | None,
    conversation_id: str | None,
    prompt: ResponsePromptParam | None,
) -> ModelResponse
```

모델에서 응답을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `system_instructions` | `str \| None` | 사용할 시스템 instructions입니다. | *필수* |
| `input` | `str \| list[TResponseInputItem]` | OpenAI Responses 형식의 모델 입력 항목입니다. | *필수* |
| `model_settings` | `ModelSettings` | 사용할 모델 설정입니다. | *필수* |
| `tools` | `list[Tool]` | 모델이 사용할 수 있는 도구입니다. | *필수* |
| `output_schema` | `AgentOutputSchemaBase \| None` | 사용할 출력 스키마입니다. | *필수* |
| `handoffs` | `list[Handoff]` | 모델이 사용할 수 있는 핸드오프입니다. | *필수* |
| `tracing` | `ModelTracing` | 추적 구성입니다. | *필수* |
| `previous_response_id` | `str \| None` | 이전 응답의 ID입니다. OpenAI Responses API를 제외하면 일반적으로 모델에서 사용되지 않습니다. | *필수* |
| `conversation_id` | `str \| None` | 저장된 대화의 ID입니다(있는 경우). | *필수* |
| `prompt` | `ResponsePromptParam \| None` | 모델에 사용할 프롬프트 구성입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `ModelResponse` | 전체 모델 응답입니다. |

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L90-L123)

#### `stream_response` {#agents.models.interface.Model.stream_response}

`abstractmethod`

```python
stream_response(
    system_instructions: str | None,
    input: str | list[TResponseInputItem],
    model_settings: ModelSettings,
    tools: list[Tool],
    output_schema: AgentOutputSchemaBase | None,
    handoffs: list[Handoff],
    tracing: ModelTracing,
    *,
    previous_response_id: str | None,
    conversation_id: str | None,
    prompt: ResponsePromptParam | None,
) -> AsyncIterator[TResponseStreamEvent]
```

모델에서 응답을 스트리밍합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `system_instructions` | `str \| None` | 사용할 시스템 instructions입니다. | *필수* |
| `input` | `str \| list[TResponseInputItem]` | OpenAI Responses 형식의 모델 입력 항목입니다. | *필수* |
| `model_settings` | `ModelSettings` | 사용할 모델 설정입니다. | *필수* |
| `tools` | `list[Tool]` | 모델이 사용할 수 있는 도구입니다. | *필수* |
| `output_schema` | `AgentOutputSchemaBase \| None` | 사용할 출력 스키마입니다. | *필수* |
| `handoffs` | `list[Handoff]` | 모델이 사용할 수 있는 핸드오프입니다. | *필수* |
| `tracing` | `ModelTracing` | 추적 구성입니다. | *필수* |
| `previous_response_id` | `str \| None` | 이전 응답의 ID입니다. OpenAI Responses API를 제외하면 일반적으로 모델에서 사용되지 않습니다. | *필수* |
| `conversation_id` | `str \| None` | 저장된 대화의 ID입니다(있는 경우). | *필수* |
| `prompt` | `ResponsePromptParam \| None` | 모델에 사용할 프롬프트 구성입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `AsyncIterator[TResponseStreamEvent]` | OpenAI Responses 형식의 응답 스트림 이벤트 이터레이터입니다. |

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L125-L158)

### `ModelProvider` {#agents.models.interface.ModelProvider}

기반 클래스: `abc.ABC`

모델 제공자의 기본 인터페이스입니다.

모델 제공자는 이름으로 모델을 조회하는 역할을 합니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L161-L184)

#### `get_model` {#agents.models.interface.ModelProvider.get_model}

`abstractmethod`

```python
get_model(model_name: str | None) -> Model
```

이름으로 모델을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `model_name` | `str \| None` | 가져올 모델의 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Model` | 모델입니다. |

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L167-L176)

#### `aclose` {#agents.models.interface.ModelProvider.aclose}

`async`

```python
aclose() -> None
```

제공자가 보유한 모든 리소스를 해제합니다.

지속되는 모델이나 네트워크 연결을 캐시하는 제공자는 이를 재정의할 수 있습니다. 기본 구현은 아무 작업도 하지 않습니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L178-L184)

