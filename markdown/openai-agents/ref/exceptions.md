<!-- 원문: https://openai.github.io/openai-agents-python/ref/exceptions/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Exceptions`

<a id="agents.exceptions"></a>

### `RunErrorDetails` {#agents.exceptions.RunErrorDetails}

`dataclass`

예외가 발생했을 때 에이전트 실행에서 수집된 데이터입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L345-L363)

#### `tool_input_guardrail_results` {#agents.exceptions.RunErrorDetails.tool_input_guardrail_results}

`class-attribute` `instance-attribute`

```python
tool_input_guardrail_results: list[ToolInputGuardrailResult] = field(default_factory=list)
```

실행이 실패하기 전에 완료된 턴에서 누적된 도구 입력 가드레일 결과입니다.

#### `tool_output_guardrail_results` {#agents.exceptions.RunErrorDetails.tool_output_guardrail_results}

`class-attribute` `instance-attribute`

```python
tool_output_guardrail_results: list[ToolOutputGuardrailResult] = field(default_factory=list)
```

실행이 실패하기 전에 완료된 턴에서 누적된 도구 출력 가드레일 결과입니다.

### `AgentsException` {#agents.exceptions.AgentsException}

기반 클래스: `Exception`

Agents SDK의 모든 예외의 기본 클래스입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L366-L373)

### `MaxTurnsExceeded` {#agents.exceptions.MaxTurnsExceeded}

기반 클래스: `AgentsException`

최대 턴 수를 초과했을 때 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L376-L383)

### `ModelBehaviorError` {#agents.exceptions.ModelBehaviorError}

기반 클래스: `AgentsException`

모델이 예상치 못한 동작을 할 때(예: 존재하지 않는 도구를 호출하거나 잘못된 형식의 JSON을 제공할 때) 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L386-L396)

### `ModelRefusalError` {#agents.exceptions.ModelRefusalError}

기반 클래스: `AgentsException`

모델이 요청된 출력의 생성을 거부할 때 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L399-L407)

#### `refusal` {#agents.exceptions.ModelRefusalError.refusal}

`instance-attribute`

```python
refusal: str = refusal
```

모델이 반환한 거부 텍스트입니다.

### `ModelTimeoutError` {#agents.exceptions.ModelTimeoutError}

기반 클래스: `AgentsException`

모델 호출 시도가 구성된 타임아웃을 초과할 때 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L410-L417)

### `UserError` {#agents.exceptions.UserError}

기반 클래스: `AgentsException`

사용자가 SDK를 사용하면서 오류를 범할 때 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L420-L427)

### `MCPToolCancellationError` {#agents.exceptions.MCPToolCancellationError}

기반 클래스: `AgentsException`

MCP 도구 호출이 내부적으로 취소될 때 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L434-L441)

### `ToolTimeoutError` {#agents.exceptions.ToolTimeoutError}

기반 클래스: `AgentsException`

함수 도구 호출이 타임아웃을 초과할 때 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L444-L453)

### `InputGuardrailTripwireTriggered` {#agents.exceptions.InputGuardrailTripwireTriggered}

기반 클래스: `AgentsException`

가드레일 트립와이어가 트리거될 때 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L456-L466)

#### `guardrail_result` {#agents.exceptions.InputGuardrailTripwireTriggered.guardrail_result}

`instance-attribute`

```python
guardrail_result: InputGuardrailResult = guardrail_result
```

트리거된 가드레일의 결과 데이터입니다.

### `OutputGuardrailTripwireTriggered` {#agents.exceptions.OutputGuardrailTripwireTriggered}

기반 클래스: `AgentsException`

가드레일 트립와이어가 트리거될 때 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L469-L479)

#### `guardrail_result` {#agents.exceptions.OutputGuardrailTripwireTriggered.guardrail_result}

`instance-attribute`

```python
guardrail_result: OutputGuardrailResult = guardrail_result
```

트리거된 가드레일의 결과 데이터입니다.

### `ToolInputGuardrailTripwireTriggered` {#agents.exceptions.ToolInputGuardrailTripwireTriggered}

기반 클래스: `AgentsException`

도구 입력 가드레일 트립와이어가 트리거될 때 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L482-L494)

#### `guardrail` {#agents.exceptions.ToolInputGuardrailTripwireTriggered.guardrail}

`instance-attribute`

```python
guardrail: ToolInputGuardrail[Any] = guardrail
```

트리거된 가드레일입니다.

#### `output` {#agents.exceptions.ToolInputGuardrailTripwireTriggered.output}

`instance-attribute`

```python
output: ToolGuardrailFunctionOutput = output
```

가드레일 함수에서 나온 출력입니다.

### `ToolOutputGuardrailTripwireTriggered` {#agents.exceptions.ToolOutputGuardrailTripwireTriggered}

기반 클래스: `AgentsException`

도구 출력 가드레일 트립와이어가 트리거될 때 발생하는 예외입니다.

소스 코드: [`agents/exceptions.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/exceptions.py#L497-L509)

#### `guardrail` {#agents.exceptions.ToolOutputGuardrailTripwireTriggered.guardrail}

`instance-attribute`

```python
guardrail: ToolOutputGuardrail[Any] = guardrail
```

트리거된 가드레일입니다.

#### `output` {#agents.exceptions.ToolOutputGuardrailTripwireTriggered.output}

`instance-attribute`

```python
output: ToolGuardrailFunctionOutput = output
```

가드레일 함수에서 나온 출력입니다.

