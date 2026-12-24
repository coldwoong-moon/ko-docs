<!-- 원문: https://openai.github.io/openai-agents-python/ref/guardrail/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Guardrails`

<a id="agents.guardrail"></a>

### `GuardrailFunctionOutput` {#agents.guardrail.GuardrailFunctionOutput}

`dataclass`

가드레일 함수의 출력입니다.

소스 코드: [`agents/guardrail.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/guardrail.py#L20-L33)

#### `output_info` {#agents.guardrail.GuardrailFunctionOutput.output_info}

`instance-attribute`

```python
output_info: Any
```

가드레일 출력에 대한 선택적 정보입니다. 예를 들어 가드레일은 수행한 검사와 세분화된 결과에 대한 정보를 포함할 수 있습니다.

#### `tripwire_triggered` {#agents.guardrail.GuardrailFunctionOutput.tripwire_triggered}

`instance-attribute`

```python
tripwire_triggered: bool
```

트립와이어가 트리거되었는지 여부입니다. 트리거되면 에이전트의 실행이 중단됩니다.

### `InputGuardrailResult` {#agents.guardrail.InputGuardrailResult}

`dataclass`

가드레일 실행의 결과입니다.

소스 코드: [`agents/guardrail.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/guardrail.py#L36-L46)

#### `guardrail` {#agents.guardrail.InputGuardrailResult.guardrail}

`instance-attribute`

```python
guardrail: InputGuardrail[Any]
```

실행된 가드레일입니다.

#### `output` {#agents.guardrail.InputGuardrailResult.output}

`instance-attribute`

```python
output: GuardrailFunctionOutput
```

가드레일 함수의 출력입니다.

### `OutputGuardrailResult` {#agents.guardrail.OutputGuardrailResult}

`dataclass`

가드레일 실행의 결과입니다.

소스 코드: [`agents/guardrail.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/guardrail.py#L49-L69)

#### `guardrail` {#agents.guardrail.OutputGuardrailResult.guardrail}

`instance-attribute`

```python
guardrail: OutputGuardrail[Any]
```

실행된 가드레일입니다.

#### `agent_output` {#agents.guardrail.OutputGuardrailResult.agent_output}

`instance-attribute`

```python
agent_output: Any
```

가드레일이 검사한 에이전트의 출력입니다.

#### `agent` {#agents.guardrail.OutputGuardrailResult.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

가드레일이 검사한 에이전트입니다.

#### `output` {#agents.guardrail.OutputGuardrailResult.output}

`instance-attribute`

```python
output: GuardrailFunctionOutput
```

가드레일 함수의 출력입니다.

### `InputGuardrail` {#agents.guardrail.InputGuardrail}

`dataclass`

기반 클래스: `Generic[TContext]`

입력 가드레일은 에이전트와 병렬로 또는 에이전트가 시작되기 전에 실행되는 검사입니다. 다음과 같은 작업에 사용할 수 있습니다.

- 입력 메시지가 주제에서 벗어났는지 확인
- 예상치 못한 입력이 감지되면 에이전트 실행의 제어권을 넘겨받기

`@input_guardrail()` 데코레이터를 사용하여 함수를 `InputGuardrail`로 바꾸거나, `InputGuardrail`을 직접 만들 수 있습니다.

가드레일 함수는 `GuardrailFunctionOutput`을 반환합니다. `tripwire_triggered` 필드가 `True`이면 에이전트의 실행이 즉시 중지되고 `InputGuardrailTripwireTriggered` 예외가 발생합니다.

소스 코드: [`agents/guardrail.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/guardrail.py#L72-L129)

#### `guardrail_function` {#agents.guardrail.InputGuardrail.guardrail_function}

`instance-attribute`

```python
guardrail_function: Callable[[RunContextWrapper[TContext], Agent[Any], str | list[TResponseInputItem]], MaybeAwaitable[GuardrailFunctionOutput]]
```

에이전트 입력과 컨텍스트를 받아 `GuardrailFunctionOutput`을 반환하는 함수입니다. 출력은 트립와이어가 트리거되었는지를 표시하며, 선택적으로 가드레일의 출력에 대한 정보를 포함할 수 있습니다.

#### `name` {#agents.guardrail.InputGuardrail.name}

`class-attribute` `instance-attribute`

```python
name: str | None = None
```

추적에 사용되는 가드레일의 이름입니다. 제공하지 않으면 가드레일 함수의 이름을 사용합니다.

#### `run_in_parallel` {#agents.guardrail.InputGuardrail.run_in_parallel}

`class-attribute` `instance-attribute`

```python
run_in_parallel: bool = True
```

가드레일을 에이전트와 동시에 실행할지(True, 기본값) 또는 에이전트가 시작되기 전에 실행할지(False) 여부입니다. 핸드오프 검사는 항상 대상 모델을 차단합니다.

### `OutputGuardrail` {#agents.guardrail.OutputGuardrail}

`dataclass`

기반 클래스: `Generic[TContext]`

출력 가드레일은 에이전트의 최종 출력에 대해 실행되는 검사입니다. 출력이 특정 검증 기준을 통과하는지 확인하는 데 사용할 수 있습니다.

`@output_guardrail()` 데코레이터를 사용하여 함수를 `OutputGuardrail`로 바꾸거나, `OutputGuardrail`을 직접 만들 수 있습니다.

가드레일 함수는 `GuardrailFunctionOutput`을 반환합니다. `tripwire_triggered` 필드가 `True`이면 `OutputGuardrailTripwireTriggered` 예외가 발생합니다.

소스 코드: [`agents/guardrail.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/guardrail.py#L132-L182)

#### `guardrail_function` {#agents.guardrail.OutputGuardrail.guardrail_function}

`instance-attribute`

```python
guardrail_function: Callable[[RunContextWrapper[TContext], Agent[Any], Any], MaybeAwaitable[GuardrailFunctionOutput]]
```

최종 에이전트, 그 출력, 컨텍스트를 받아 `GuardrailFunctionOutput`을 반환하는 함수입니다. 출력은 트립와이어가 트리거되었는지를 표시하며, 선택적으로 가드레일의 출력에 대한 정보를 포함할 수 있습니다.

#### `name` {#agents.guardrail.OutputGuardrail.name}

`class-attribute` `instance-attribute`

```python
name: str | None = None
```

추적에 사용되는 가드레일의 이름입니다. 제공하지 않으면 가드레일 함수의 이름을 사용합니다.

### `input_guardrail` {#agents.guardrail.input_guardrail}

```python
input_guardrail(
    func: _InputGuardrailFuncSync[TContext_co],
    *,
    name: str | None = None,
    run_in_parallel: bool = True,
) -> InputGuardrail[TContext_co]
input_guardrail(
    func: _InputGuardrailFuncAsync[TContext_co],
    *,
    name: str | None = None,
    run_in_parallel: bool = True,
) -> InputGuardrail[TContext_co]
input_guardrail(
    *,
    name: str | None = None,
    run_in_parallel: bool = True,
) -> Callable[[_InputGuardrailFuncSync[TContext_co] | _InputGuardrailFuncAsync[TContext_co]], InputGuardrail[TContext_co]]
input_guardrail(
    func: _InputGuardrailFuncSync[TContext_co] | _InputGuardrailFuncAsync[TContext_co] | None = None,
    *,
    name: str | None = None,
    run_in_parallel: bool = True,
) -> InputGuardrail[TContext_co] | Callable[[_InputGuardrailFuncSync[TContext_co] | _InputGuardrailFuncAsync[TContext_co]], InputGuardrail[TContext_co]]
```

동기 또는 비동기 함수를 `InputGuardrail`로 변환하는 데코레이터입니다. 직접(괄호 없이) 또는 키워드 인수와 함께 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```python
@input_guardrail
def my_sync_guardrail(...): ...

@input_guardrail(name="guardrail_name", run_in_parallel=False)
async def my_async_guardrail(...): ...
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `func` | `_InputGuardrailFuncSync[TContext_co] \| _InputGuardrailFuncAsync[TContext_co] \| None` | 감쌀 가드레일 함수입니다. | `None` |
| `name` | `str \| None` | 가드레일의 선택적 이름입니다. 제공하지 않으면 함수의 이름을 사용합니다. | `None` |
| `run_in_parallel` | `bool` | 가드레일을 에이전트와 동시에 실행할지(True, 기본값) 또는 에이전트가 시작되기 전에 실행할지(False) 여부입니다. 핸드오프 검사는 항상 대상 모델을 차단합니다. | `True` |

소스 코드: [`agents/guardrail.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/guardrail.py#L227-L273)

### `output_guardrail` {#agents.guardrail.output_guardrail}

```python
output_guardrail(
    func: _OutputGuardrailFuncSync[TContext_co],
    *,
    name: str | None = None,
) -> OutputGuardrail[TContext_co]
output_guardrail(
    func: _OutputGuardrailFuncAsync[TContext_co],
    *,
    name: str | None = None,
) -> OutputGuardrail[TContext_co]
output_guardrail(
    *,
    name: str | None = None,
) -> Callable[[_OutputGuardrailFuncSync[TContext_co] | _OutputGuardrailFuncAsync[TContext_co]], OutputGuardrail[TContext_co]]
output_guardrail(
    func: _OutputGuardrailFuncSync[TContext_co] | _OutputGuardrailFuncAsync[TContext_co] | None = None,
    *,
    name: str | None = None,
) -> OutputGuardrail[TContext_co] | Callable[[_OutputGuardrailFuncSync[TContext_co] | _OutputGuardrailFuncAsync[TContext_co]], OutputGuardrail[TContext_co]]
```

동기 또는 비동기 함수를 `OutputGuardrail`로 변환하는 데코레이터입니다. 직접(괄호 없이) 또는 키워드 인수와 함께 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```python
@output_guardrail
def my_sync_guardrail(...): ...

@output_guardrail(name="guardrail_name")
async def my_async_guardrail(...): ...
```

소스 코드: [`agents/guardrail.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/guardrail.py#L312-L350)

