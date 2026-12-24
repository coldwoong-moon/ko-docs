<!-- 원문: https://openai.github.io/openai-agents-python/ref/decorators/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Decorators`

<a id="agents.decorators"></a>

Agents SDK 구성 요소를 정의하기 위한 공개 데코레이터입니다.

`tool`은 `function_tool`의 별칭입니다.

<a id="agents.guardrail.input_guardrail"></a>

### `input_guardrail` {#agents.decorators.input_guardrail}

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

<a id="agents.tool_guardrails.tool_input_guardrail"></a>

### `tool_input_guardrail` {#agents.decorators.tool_input_guardrail}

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

<a id="agents.tool_guardrails.tool_output_guardrail"></a>

### `tool_output_guardrail` {#agents.decorators.tool_output_guardrail}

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

<a id="agents.guardrail.output_guardrail"></a>

### `output_guardrail` {#agents.decorators.output_guardrail}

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

<a id="agents.tool.function_tool"></a>

### `function_tool` {#agents.decorators.function_tool}

```python
function_tool(
    func: ToolFunction[...],
    *,
    name_override: str | None = None,
    description_override: str | None = None,
    docstring_style: DocstringStyle | None = None,
    use_docstring_info: bool = True,
    failure_error_function: ToolErrorFunction | None = None,
    strict_mode: bool = True,
    is_enabled: bool | Callable[[RunContextWrapper[Any], AgentBase], MaybeAwaitable[bool]] = True,
    needs_approval: bool | Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]] = False,
    tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None,
    tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None,
    timeout: float | None = None,
    timeout_behavior: ToolTimeoutBehavior = 'error_as_result',
    timeout_error_function: ToolErrorFunction | None = None,
    defer_loading: bool = False,
    custom_data_extractor: FunctionToolCustomDataExtractor | None = None,
    allowed_callers: list[ToolCaller] | None = None,
    output_type: Any | None = None,
    output_json_schema: dict[str, Any] | None = None,
) -> FunctionTool
function_tool(
    *,
    name_override: str | None = None,
    description_override: str | None = None,
    docstring_style: DocstringStyle | None = None,
    use_docstring_info: bool = True,
    failure_error_function: ToolErrorFunction | None = None,
    strict_mode: bool = True,
    is_enabled: bool | Callable[[RunContextWrapper[Any], AgentBase], MaybeAwaitable[bool]] = True,
    needs_approval: bool | Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]] = False,
    tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None,
    tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None,
    timeout: float | None = None,
    timeout_behavior: ToolTimeoutBehavior = 'error_as_result',
    timeout_error_function: ToolErrorFunction | None = None,
    defer_loading: bool = False,
    custom_data_extractor: FunctionToolCustomDataExtractor | None = None,
    allowed_callers: list[ToolCaller] | None = None,
    output_type: Any | None = None,
    output_json_schema: dict[str, Any] | None = None,
) -> Callable[[ToolFunction[...]], FunctionTool]
function_tool(
    func: ToolFunction[...] | None = None,
    *,
    name_override: str | None = None,
    description_override: str | None = None,
    docstring_style: DocstringStyle | None = None,
    use_docstring_info: bool = True,
    failure_error_function: ToolErrorFunction | None | object = _UNSET_FAILURE_ERROR_FUNCTION,
    strict_mode: bool = True,
    is_enabled: bool | Callable[[RunContextWrapper[Any], AgentBase], MaybeAwaitable[bool]] = True,
    needs_approval: bool | Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]] = False,
    tool_input_guardrails: list[ToolInputGuardrail[Any]] | None = None,
    tool_output_guardrails: list[ToolOutputGuardrail[Any]] | None = None,
    timeout: float | None = None,
    timeout_behavior: ToolTimeoutBehavior = 'error_as_result',
    timeout_error_function: ToolErrorFunction | None = None,
    defer_loading: bool = False,
    custom_data_extractor: FunctionToolCustomDataExtractor | None = None,
    allowed_callers: list[ToolCaller] | None = None,
    output_type: Any | None = None,
    output_json_schema: dict[str, Any] | None = None,
) -> FunctionTool | Callable[[ToolFunction[...]], FunctionTool]
```

함수에서 FunctionTool을 만드는 데코레이터입니다. 기본적으로 다음을 수행합니다.

1. 함수 서명을 파싱하여 도구 매개변수의 JSON 스키마를 만듭니다.
2. 함수의 docstring을 사용하여 도구의 설명을 채웁니다.
3. 함수의 docstring을 사용하여 인수 설명을 채웁니다.

docstring 스타일은 자동으로 감지되지만 재정의할 수 있습니다.

함수가 첫 번째 인수로 `RunContextWrapper`를 받는 경우, 이는 도구를 사용하는 에이전트의 컨텍스트 타입과 *반드시* 일치해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `func` | `ToolFunction[...] \| None` | 감쌀 함수입니다. | `None` |
| `name_override` | `str \| None` | 제공하면 함수의 이름 대신 이 이름을 도구에 사용합니다. | `None` |
| `description_override` | `str \| None` | 제공하면 함수의 docstring 대신 이 설명을 도구에 사용합니다. | `None` |
| `docstring_style` | `DocstringStyle \| None` | 제공하면 도구의 docstring에 이 스타일을 사용합니다. 제공하지 않으면 스타일을 자동으로 감지하려고 시도합니다. | `None` |
| `use_docstring_info` | `bool` | True이면 함수의 docstring을 사용하여 도구의 설명과 인수 설명을 채웁니다. | `True` |
| `failure_error_function` | `ToolErrorFunction \| None \| object` | 제공하면 도구 호출이 실패할 때 이 함수를 사용하여 오류 메시지를 생성합니다. 오류 메시지는 LLM으로 전송됩니다. None을 전달하면 오류 메시지가 전송되지 않고 대신 예외가 발생합니다. | `_UNSET_FAILURE_ERROR_FUNCTION` |
| `strict_mode` | `bool` | 도구의 JSON 스키마에 strict 모드를 활성화할지 여부입니다. 올바른 JSON 입력이 나올 가능성을 높이므로 True로 설정할 것을 *강력히* 권장합니다. False이면 strict가 아닌 JSON 스키마를 허용합니다. 예를 들어 매개변수에 기본값이 있으면 선택 사항이 되고, 추가 프로퍼티가 허용되는 식입니다. 자세한 내용은 다음을 참고하세요: https://platform.openai.com/docs/guides/structured-outputs?api-mode=responses#supported-schemas | `True` |
| `is_enabled` | `bool \| Callable[[RunContextWrapper[Any], AgentBase], MaybeAwaitable[bool]]` | 도구의 활성화 여부입니다. 불리언이거나, 실행 컨텍스트와 에이전트를 받아 도구의 활성화 여부를 반환하는 콜러블일 수 있습니다. 비활성화된 도구는 런타임에 LLM에게 숨겨집니다. | `True` |
| `needs_approval` | `bool \| Callable[[RunContextWrapper[Any], dict[str, Any], str], Awaitable[bool]]` | 도구 실행 전에 승인이 필요한지 여부입니다. True이면 실행이 중단되며, 계속하기 전에 RunState.approve()로 도구 호출을 승인하거나 RunState.reject()로 거부해야 합니다. 불리언(항상 승인이 필요하거나 전혀 필요하지 않음)이거나, (run_context, tool_parameters, call_id)를 받아 해당 호출에 승인이 필요한지 여부를 반환하는 함수일 수 있습니다. | `False` |
| `tool_input_guardrails` | `list[ToolInputGuardrail[Any]] \| None` | 도구를 호출하기 전에 실행할 가드레일의 선택적 리스트입니다. | `None` |
| `tool_output_guardrails` | `list[ToolOutputGuardrail[Any]] \| None` | 도구가 반환한 후에 실행할 가드레일의 선택적 리스트입니다. | `None` |
| `timeout` | `float \| None` | 각 도구 호출의 선택적 타임아웃(초)입니다. | `None` |
| `timeout_behavior` | `ToolTimeoutBehavior` | 타임아웃 처리 모드입니다. "error_as_result"는 모델이 볼 수 있는 메시지를 반환하고, "raise_exception"은 ToolTimeoutError를 발생시키고 실행을 실패로 처리합니다. | `'error_as_result'` |
| `timeout_error_function` | `ToolErrorFunction \| None` | timeout_behavior="error_as_result"일 때 타임아웃 메시지에 사용되는 선택적 포매터입니다. | `None` |
| `defer_loading` | `bool` | Responses API 도구 검색이 명시적으로 불러올 때까지 이 도구 정의를 숨길지 여부입니다. | `False` |
| `custom_data_extractor` | `FunctionToolCustomDataExtractor \| None` | 내보낸 ``ToolCallOutputItem``에 첨부할 SDK 전용 사용자 정의 데이터를 반환하는 선택적 콜백입니다. 반환된 매핑은 모델로 전송되지 않습니다. | `None` |
| `allowed_callers` | `list[ToolCaller] \| None` | OpenAI Responses 모델에서 도구를 호출할 수 있는 호출자입니다. 생성된 프로그램이 도구를 호출할 수 있게 하려면 ``"programmatic"``을 포함하세요. | `None` |
| `output_type` | `Any \| None` | strict 출력 스키마를 생성하고 검증하는 데 사용되는 선택적 Python 출력 타입입니다. 프로그래밍 방식 도구의 경우 생략하면 구조화된 반환 어노테이션에서 추론됩니다. 콜러블에 사용할 수 있는 반환 어노테이션이 없으면 이 재정의를 사용하세요. | `None` |
| `output_json_schema` | `dict[str, Any] \| None` | 프로그래밍 방식 호출자를 위해 도구의 출력을 설명하는 선택적 JSON 스키마입니다. 이 저수준 우회 수단은 ``output_type``과 함께 사용할 수 없습니다. | `None` |

소스 코드: [`agents/tool.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/tool.py#L2892-L3134)

