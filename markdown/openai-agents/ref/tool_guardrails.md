<!-- 원문: https://openai.github.io/openai-agents-python/ref/tool_guardrails/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Tool Guardrails`

<a id="agents.tool_guardrails"></a>

### `ToolInputGuardrailResult` {#agents.tool_guardrails.ToolInputGuardrailResult}

`dataclass`

도구 입력 가드레일 실행의 결과입니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L26-L34)

#### `guardrail` {#agents.tool_guardrails.ToolInputGuardrailResult.guardrail}

`instance-attribute`

```python
guardrail: ToolInputGuardrail[Any]
```

실행된 가드레일입니다.

#### `output` {#agents.tool_guardrails.ToolInputGuardrailResult.output}

`instance-attribute`

```python
output: ToolGuardrailFunctionOutput
```

가드레일 함수의 출력입니다.

### `ToolOutputGuardrailResult` {#agents.tool_guardrails.ToolOutputGuardrailResult}

`dataclass`

도구 출력 가드레일 실행의 결과입니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L37-L45)

#### `guardrail` {#agents.tool_guardrails.ToolOutputGuardrailResult.guardrail}

`instance-attribute`

```python
guardrail: ToolOutputGuardrail[Any]
```

실행된 가드레일입니다.

#### `output` {#agents.tool_guardrails.ToolOutputGuardrailResult.output}

`instance-attribute`

```python
output: ToolGuardrailFunctionOutput
```

가드레일 함수의 출력입니다.

### `RejectContentBehavior` {#agents.tool_guardrails.RejectContentBehavior}

기반 클래스: `TypedDict`

도구 호출/출력을 거부하지만 모델에 메시지를 전달하고 실행을 계속합니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L48-L52)

### `RaiseExceptionBehavior` {#agents.tool_guardrails.RaiseExceptionBehavior}

기반 클래스: `TypedDict`

실행을 중단하기 위해 예외를 발생시킵니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L55-L58)

### `AllowBehavior` {#agents.tool_guardrails.AllowBehavior}

기반 클래스: `TypedDict`

일반적인 도구 실행을 계속하도록 허용합니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L61-L64)

### `ToolGuardrailFunctionOutput` {#agents.tool_guardrails.ToolGuardrailFunctionOutput}

`dataclass`

도구 가드레일 함수의 출력입니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L67-L125)

#### `output_info` {#agents.tool_guardrails.ToolGuardrailFunctionOutput.output_info}

`instance-attribute`

```python
output_info: Any
```

수행한 검사에 대한 선택적 데이터입니다. 예를 들어 가드레일은 수행한 검사와 세분화된 결과에 대한 정보를 포함할 수 있습니다.

#### `behavior` {#agents.tool_guardrails.ToolGuardrailFunctionOutput.behavior}

`class-attribute` `instance-attribute`

```python
behavior: RejectContentBehavior | RaiseExceptionBehavior | AllowBehavior = field(default_factory=lambda: AllowBehavior(type='allow'))
```

이 가드레일 결과가 처리될 때 시스템이 어떻게 반응해야 하는지 정의합니다.

- allow: 간섭 없이 일반적인 도구 실행을 계속하도록 허용합니다(기본값).
- reject_content: 도구 호출/출력을 거부하지만 모델에 메시지를 전달하고 실행을 계속합니다.
- raise_exception: ToolGuardrailTripwireTriggered 예외를 발생시켜 실행을 중단합니다.

#### `allow` {#agents.tool_guardrails.ToolGuardrailFunctionOutput.allow}

`classmethod`

```python
allow(output_info: Any = None) -> ToolGuardrailFunctionOutput
```

도구 실행을 정상적으로 계속하도록 허용하는 가드레일 출력을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `output_info` | `Any` | 수행한 검사에 대한 선택적 데이터입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `ToolGuardrailFunctionOutput` | 일반적인 실행을 허용하도록 구성된 ToolGuardrailFunctionOutput입니다. |

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L87-L97)

#### `reject_content` {#agents.tool_guardrails.ToolGuardrailFunctionOutput.reject_content}

`classmethod`

```python
reject_content(
    message: str,
    output_info: Any = None,
) -> ToolGuardrailFunctionOutput
```

도구 호출/출력을 거부하지만 실행을 계속하는 가드레일 출력을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `message` | `str` | 도구 결과 대신 모델로 보낼 메시지입니다. | *필수* |
| `output_info` | `Any` | 수행한 검사에 대한 선택적 데이터입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `ToolGuardrailFunctionOutput` | 콘텐츠를 거부하도록 구성된 ToolGuardrailFunctionOutput입니다. |

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L99-L113)

#### `raise_exception` {#agents.tool_guardrails.ToolGuardrailFunctionOutput.raise_exception}

`classmethod`

```python
raise_exception(output_info: Any = None) -> ToolGuardrailFunctionOutput
```

실행을 중단하기 위해 예외를 발생시키는 가드레일 출력을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `output_info` | `Any` | 수행한 검사에 대한 선택적 데이터입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `ToolGuardrailFunctionOutput` | 예외를 발생시키도록 구성된 ToolGuardrailFunctionOutput입니다. |

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L115-L125)

### `ToolInputGuardrailData` {#agents.tool_guardrails.ToolInputGuardrailData}

`dataclass`

도구 입력 가드레일 함수에 전달되는 입력 데이터입니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L128-L140)

#### `context` {#agents.tool_guardrails.ToolInputGuardrailData.context}

`instance-attribute`

```python
context: ToolContext[Any]
```

현재 도구 실행에 대한 정보를 담은 도구 컨텍스트입니다.

#### `agent` {#agents.tool_guardrails.ToolInputGuardrailData.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

도구를 실행하는 에이전트입니다.

### `ToolOutputGuardrailData` {#agents.tool_guardrails.ToolOutputGuardrailData}

`dataclass`

기반 클래스: `ToolInputGuardrailData`

도구 출력 가드레일 함수에 전달되는 입력 데이터입니다.

입력 데이터에 도구의 출력을 더해 확장합니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L143-L153)

#### `context` {#agents.tool_guardrails.ToolOutputGuardrailData.context}

`instance-attribute`

```python
context: ToolContext[Any]
```

현재 도구 실행에 대한 정보를 담은 도구 컨텍스트입니다.

#### `agent` {#agents.tool_guardrails.ToolOutputGuardrailData.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

도구를 실행하는 에이전트입니다.

#### `output` {#agents.tool_guardrails.ToolOutputGuardrailData.output}

`instance-attribute`

```python
output: Any
```

도구 함수가 생성한 출력입니다.

### `ToolInputGuardrail` {#agents.tool_guardrails.ToolInputGuardrail}

`dataclass`

기반 클래스: `Generic[TContext_co]`

함수 도구가 호출되기 전에 실행되는 가드레일입니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L159-L183)

#### `guardrail_function` {#agents.tool_guardrails.ToolInputGuardrail.guardrail_function}

`instance-attribute`

```python
guardrail_function: Callable[[ToolInputGuardrailData], MaybeAwaitable[ToolGuardrailFunctionOutput]]
```

가드레일 로직을 구현하는 함수입니다.

#### `name` {#agents.tool_guardrails.ToolInputGuardrail.name}

`class-attribute` `instance-attribute`

```python
name: str | None = None
```

가드레일의 선택적 이름입니다. 제공하지 않으면 함수 이름을 사용합니다.

### `ToolOutputGuardrail` {#agents.tool_guardrails.ToolOutputGuardrail}

`dataclass`

기반 클래스: `Generic[TContext_co]`

함수 도구가 호출된 후에 실행되는 가드레일입니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L186-L210)

#### `guardrail_function` {#agents.tool_guardrails.ToolOutputGuardrail.guardrail_function}

`instance-attribute`

```python
guardrail_function: Callable[[ToolOutputGuardrailData], MaybeAwaitable[ToolGuardrailFunctionOutput]]
```

가드레일 로직을 구현하는 함수입니다.

#### `name` {#agents.tool_guardrails.ToolOutputGuardrail.name}

`class-attribute` `instance-attribute`

```python
name: str | None = None
```

가드레일의 선택적 이름입니다. 제공하지 않으면 함수 이름을 사용합니다.

### `tool_input_guardrail` {#agents.tool_guardrails.tool_input_guardrail}

```python
tool_input_guardrail(
    func: _ToolInputFuncSync,
    *,
    name: str | None = None,
) -> ToolInputGuardrail[Any]
tool_input_guardrail(
    func: _ToolInputFuncAsync,
    *,
    name: str | None = None,
) -> ToolInputGuardrail[Any]
tool_input_guardrail(
    *,
    name: str | None = None,
) -> Callable[[_ToolInputFuncSync | _ToolInputFuncAsync], ToolInputGuardrail[Any]]
tool_input_guardrail(
    func: _ToolInputFuncSync | _ToolInputFuncAsync | None = None,
    *,
    name: str | None = None,
) -> ToolInputGuardrail[Any] | Callable[[_ToolInputFuncSync | _ToolInputFuncAsync], ToolInputGuardrail[Any]]
```

함수에서 ToolInputGuardrail을 만드는 데코레이터입니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L236-L251)

### `tool_output_guardrail` {#agents.tool_guardrails.tool_output_guardrail}

```python
tool_output_guardrail(
    func: _ToolOutputFuncSync,
    *,
    name: str | None = None,
) -> ToolOutputGuardrail[Any]
tool_output_guardrail(
    func: _ToolOutputFuncAsync,
    *,
    name: str | None = None,
) -> ToolOutputGuardrail[Any]
tool_output_guardrail(
    *,
    name: str | None = None,
) -> Callable[[_ToolOutputFuncSync | _ToolOutputFuncAsync], ToolOutputGuardrail[Any]]
tool_output_guardrail(
    func: _ToolOutputFuncSync | _ToolOutputFuncAsync | None = None,
    *,
    name: str | None = None,
) -> ToolOutputGuardrail[Any] | Callable[[_ToolOutputFuncSync | _ToolOutputFuncAsync], ToolOutputGuardrail[Any]]
```

함수에서 ToolOutputGuardrail을 만드는 데코레이터입니다.

소스 코드: [`agents/tool_guardrails.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool_guardrails.py#L276-L291)

