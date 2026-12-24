<!-- 원문: https://openai.github.io/openai-agents-python/ref/result/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Results`

<a id="agents.result"></a>

### `AgentToolInvocation` {#agents.result.AgentToolInvocation}

`dataclass`

중첩된 에이전트 도구 호출에 대한 불변 메타데이터입니다.

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L73-L88)

#### `tool_name` {#agents.result.AgentToolInvocation.tool_name}

`instance-attribute`

```python
tool_name: str
```

모델에 노출된 중첩 도구의 이름입니다.

#### `tool_call_id` {#agents.result.AgentToolInvocation.tool_call_id}

`instance-attribute`

```python
tool_call_id: str
```

중첩된 호출의 도구 호출 ID입니다.

#### `tool_arguments` {#agents.result.AgentToolInvocation.tool_arguments}

`instance-attribute`

```python
tool_arguments: str
```

중첩된 호출의 원시 JSON 인수입니다.

### `RunResultBase` {#agents.result.RunResultBase}

`dataclass`

기반 클래스: `abc.ABC`

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L384-L567)

#### `input` {#agents.result.RunResultBase.input}

`instance-attribute`

```python
input: str | list[TResponseInputItem]
```

원래 입력 항목, 즉 run()이 호출되기 전의 항목입니다. 입력을 변경하는 핸드오프 입력 필터가 있으면 변경된 버전의 입력일 수 있습니다.

#### `new_items` {#agents.result.RunResultBase.new_items}

`instance-attribute`

```python
new_items: list[RunItem]
```

에이전트 실행 중에 생성된 새 항목입니다. 여기에는 새 메시지, 도구 호출과 그 출력 등이 포함됩니다.

#### `raw_responses` {#agents.result.RunResultBase.raw_responses}

`instance-attribute`

```python
raw_responses: list[ModelResponse]
```

에이전트 실행 중에 모델이 생성한 원시 LLM 응답입니다.

#### `final_output` {#agents.result.RunResultBase.final_output}

`instance-attribute`

```python
final_output: Any
```

마지막 에이전트의 출력입니다.

#### `input_guardrail_results` {#agents.result.RunResultBase.input_guardrail_results}

`instance-attribute`

```python
input_guardrail_results: list[InputGuardrailResult]
```

입력 메시지에 대한 가드레일 결과입니다.

#### `output_guardrail_results` {#agents.result.RunResultBase.output_guardrail_results}

`instance-attribute`

```python
output_guardrail_results: list[OutputGuardrailResult]
```

에이전트의 최종 출력에 대한 가드레일 결과입니다.

#### `tool_input_guardrail_results` {#agents.result.RunResultBase.tool_input_guardrail_results}

`instance-attribute`

```python
tool_input_guardrail_results: list[ToolInputGuardrailResult]
```

실행 중에 수행된 모든 도구의 도구 입력 가드레일 결과입니다.

#### `tool_output_guardrail_results` {#agents.result.RunResultBase.tool_output_guardrail_results}

`instance-attribute`

```python
tool_output_guardrail_results: list[ToolOutputGuardrailResult]
```

실행 중에 수행된 모든 도구의 도구 출력 가드레일 결과입니다.

#### `context_wrapper` {#agents.result.RunResultBase.context_wrapper}

`instance-attribute`

```python
context_wrapper: RunContextWrapper[Any]
```

에이전트 실행의 컨텍스트 래퍼입니다.

#### `last_agent` {#agents.result.RunResultBase.last_agent}

`property` `abstractmethod`

```python
last_agent: Agent[Any]
```

마지막으로 실행된 에이전트입니다.

#### `agent_tool_invocation` {#agents.result.RunResultBase.agent_tool_invocation}

`property`

```python
agent_tool_invocation: AgentToolInvocation | None
```

`Agent.as_tool()`이 생성한 결과에 대한 불변 메타데이터입니다.

일반적인 최상위 실행에서는 `None`을 반환합니다.

#### `last_response_id` {#agents.result.RunResultBase.last_response_id}

`property`

```python
last_response_id: str | None
```

마지막 모델 응답의 응답 ID를 가져오는 편의 메서드입니다.

#### `release_agents` {#agents.result.RunResultBase.release_agents}

```python
release_agents(*, release_new_items: bool = True) -> None
```

이 결과가 보유한 에이전트에 대한 강한 참조를 해제합니다. 이 메서드를 호출한 후 에이전트가 가비지 컬렉션되었다면 `item.agent` 또는 `last_agent`에 접근할 때 `None`이 반환될 수 있습니다. 호출자는 결과 검사를 마치고 관련 에이전트 그래프를 즉시 해제하려는 경우 이를 사용할 수 있습니다.

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L471-L483)

#### `final_output_as` {#agents.result.RunResultBase.final_output_as}

```python
final_output_as(cls: type[T], raise_if_incorrect_type: bool = False) -> T
```

최종 출력을 특정 타입으로 캐스팅하는 편의 메서드입니다. 기본적으로 캐스팅은 타입 검사기만을 위한 것입니다. `raise_if_incorrect_type`을 True로 설정하면 최종 출력이 주어진 타입이 아닌 경우 TypeError가 발생합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `type[T]` | 최종 출력을 캐스팅할 타입입니다. | *필수* |
| `raise_if_incorrect_type` | `bool` | True이면 최종 출력이 주어진 타입이 아닌 경우 TypeError가 발생합니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `T` | 주어진 타입으로 캐스팅된 최종 출력입니다. |

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L500-L516)

#### `to_input_list` {#agents.result.RunResultBase.to_input_list}

```python
to_input_list(
    *,
    mode: ToInputListMode = 'preserve_all',
) -> list[TResponseInputItem]
```

이 실행의 입력 항목 뷰를 만듭니다.

``mode="preserve_all"``은 ``new_items``를 전체 일반 항목 기록으로 변환하는 기존 동작을 유지합니다. ``mode="normalized"``는 핸드오프 필터링이 모델 기록을 재작성한 경우 표준 연속 입력을 우선하며, 일반적인 실행에서는 동일하게 유지됩니다.

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L518-L540)

### `RunResult` {#agents.result.RunResult}

`dataclass`

기반 클래스: `RunResultBase`

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L570-L680)

#### `input` {#agents.result.RunResult.input}

`instance-attribute`

```python
input: str | list[TResponseInputItem]
```

원래 입력 항목, 즉 run()이 호출되기 전의 항목입니다. 입력을 변경하는 핸드오프 입력 필터가 있으면 변경된 버전의 입력일 수 있습니다.

#### `new_items` {#agents.result.RunResult.new_items}

`instance-attribute`

```python
new_items: list[RunItem]
```

에이전트 실행 중에 생성된 새 항목입니다. 여기에는 새 메시지, 도구 호출과 그 출력 등이 포함됩니다.

#### `raw_responses` {#agents.result.RunResult.raw_responses}

`instance-attribute`

```python
raw_responses: list[ModelResponse]
```

에이전트 실행 중에 모델이 생성한 원시 LLM 응답입니다.

#### `final_output` {#agents.result.RunResult.final_output}

`instance-attribute`

```python
final_output: Any
```

마지막 에이전트의 출력입니다.

#### `input_guardrail_results` {#agents.result.RunResult.input_guardrail_results}

`instance-attribute`

```python
input_guardrail_results: list[InputGuardrailResult]
```

입력 메시지에 대한 가드레일 결과입니다.

#### `output_guardrail_results` {#agents.result.RunResult.output_guardrail_results}

`instance-attribute`

```python
output_guardrail_results: list[OutputGuardrailResult]
```

에이전트의 최종 출력에 대한 가드레일 결과입니다.

#### `tool_input_guardrail_results` {#agents.result.RunResult.tool_input_guardrail_results}

`instance-attribute`

```python
tool_input_guardrail_results: list[ToolInputGuardrailResult]
```

실행 중에 수행된 모든 도구의 도구 입력 가드레일 결과입니다.

#### `tool_output_guardrail_results` {#agents.result.RunResult.tool_output_guardrail_results}

`instance-attribute`

```python
tool_output_guardrail_results: list[ToolOutputGuardrailResult]
```

실행 중에 수행된 모든 도구의 도구 출력 가드레일 결과입니다.

#### `context_wrapper` {#agents.result.RunResult.context_wrapper}

`instance-attribute`

```python
context_wrapper: RunContextWrapper[Any]
```

에이전트 실행의 컨텍스트 래퍼입니다.

#### `agent_tool_invocation` {#agents.result.RunResult.agent_tool_invocation}

`property`

```python
agent_tool_invocation: AgentToolInvocation | None
```

`Agent.as_tool()`이 생성한 결과에 대한 불변 메타데이터입니다.

일반적인 최상위 실행에서는 `None`을 반환합니다.

#### `last_response_id` {#agents.result.RunResult.last_response_id}

`property`

```python
last_response_id: str | None
```

마지막 모델 응답의 응답 ID를 가져오는 편의 메서드입니다.

#### `max_turns` {#agents.result.RunResult.max_turns}

`class-attribute` `instance-attribute`

```python
max_turns: int | None = 10
```

이 실행에 허용되는 최대 턴 수이며, 제한이 없으면 ``None``입니다.

#### `interruptions` {#agents.result.RunResult.interruptions}

`class-attribute` `instance-attribute`

```python
interruptions: list[ToolApprovalItem] = field(default_factory=list)
```

이 실행에서 보류 중인 도구 승인 요청(인터럽션)입니다.

#### `last_agent` {#agents.result.RunResult.last_agent}

`property`

```python
last_agent: Agent[Any]
```

마지막으로 실행된 에이전트입니다.

#### `release_agents` {#agents.result.RunResult.release_agents}

```python
release_agents(*, release_new_items: bool = True) -> None
```

이 결과가 보유한 에이전트에 대한 강한 참조를 해제합니다. 이 메서드를 호출한 후 에이전트가 가비지 컬렉션되었다면 `item.agent` 또는 `last_agent`에 접근할 때 `None`이 반환될 수 있습니다. 호출자는 결과 검사를 마치고 관련 에이전트 그래프를 즉시 해제하려는 경우 이를 사용할 수 있습니다.

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L471-L483)

#### `final_output_as` {#agents.result.RunResult.final_output_as}

```python
final_output_as(cls: type[T], raise_if_incorrect_type: bool = False) -> T
```

최종 출력을 특정 타입으로 캐스팅하는 편의 메서드입니다. 기본적으로 캐스팅은 타입 검사기만을 위한 것입니다. `raise_if_incorrect_type`을 True로 설정하면 최종 출력이 주어진 타입이 아닌 경우 TypeError가 발생합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `type[T]` | 최종 출력을 캐스팅할 타입입니다. | *필수* |
| `raise_if_incorrect_type` | `bool` | True이면 최종 출력이 주어진 타입이 아닌 경우 TypeError가 발생합니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `T` | 주어진 타입으로 캐스팅된 최종 출력입니다. |

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L500-L516)

#### `to_input_list` {#agents.result.RunResult.to_input_list}

```python
to_input_list(
    *,
    mode: ToInputListMode = 'preserve_all',
) -> list[TResponseInputItem]
```

이 실행의 입력 항목 뷰를 만듭니다.

``mode="preserve_all"``은 ``new_items``를 전체 일반 항목 기록으로 변환하는 기존 동작을 유지합니다. ``mode="normalized"``는 핸드오프 필터링이 모델 기록을 재작성한 경우 표준 연속 입력을 우선하며, 일반적인 실행에서는 동일하게 유지됩니다.

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L518-L540)

#### `to_state` {#agents.result.RunResult.to_state}

```python
to_state() -> RunState[Any]
```

이 결과에서 실행을 재개하기 위한 RunState를 만듭니다.

실행이 중단되었을 때(예: 도구 승인을 위해) 유용합니다. 반환된 상태에서 도구 호출을 승인하거나 거부한 다음, 이를 `Runner.run()`에 다시 전달하여 실행을 계속할 수 있습니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RunState[Any]` | 실행을 재개하는 데 사용할 수 있는 RunState입니다. |

!!! example "Example"
    ```python
    # Run agent until it needs approval
    result = await Runner.run(agent, "Use the delete_file tool")

    if result.interruptions:
        # Approve the tool call
        state = result.to_state()
        state.approve(result.interruptions[0])

        # Resume the run
        result = await Runner.run(agent, state)
    ```

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L630-L677)

### `RunResultStreaming` {#agents.result.RunResultStreaming}

`dataclass`

기반 클래스: `RunResultBase`

스트리밍 모드로 실행한 에이전트의 결과입니다. `stream_events` 메서드를 사용하여 시맨틱 이벤트가 생성되는 대로 받을 수 있습니다.

스트리밍 메서드는 다음 예외를 발생시킵니다.

- 에이전트가 max_turns 제한을 초과하면 MaxTurnsExceeded 예외
- 가드레일이 작동하면 트립와이어 예외(예: InputGuardrailTripwireTriggered 또는 OutputGuardrailTripwireTriggered)

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L683-L1485)

#### `input` {#agents.result.RunResultStreaming.input}

`instance-attribute`

```python
input: str | list[TResponseInputItem]
```

원래 입력 항목, 즉 run()이 호출되기 전의 항목입니다. 입력을 변경하는 핸드오프 입력 필터가 있으면 변경된 버전의 입력일 수 있습니다.

#### `new_items` {#agents.result.RunResultStreaming.new_items}

`instance-attribute`

```python
new_items: list[RunItem]
```

에이전트 실행 중에 생성된 새 항목입니다. 여기에는 새 메시지, 도구 호출과 그 출력 등이 포함됩니다.

#### `raw_responses` {#agents.result.RunResultStreaming.raw_responses}

`instance-attribute`

```python
raw_responses: list[ModelResponse]
```

에이전트 실행 중에 모델이 생성한 원시 LLM 응답입니다.

#### `input_guardrail_results` {#agents.result.RunResultStreaming.input_guardrail_results}

`instance-attribute`

```python
input_guardrail_results: list[InputGuardrailResult]
```

입력 메시지에 대한 가드레일 결과입니다.

#### `output_guardrail_results` {#agents.result.RunResultStreaming.output_guardrail_results}

`instance-attribute`

```python
output_guardrail_results: list[OutputGuardrailResult]
```

에이전트의 최종 출력에 대한 가드레일 결과입니다.

#### `tool_input_guardrail_results` {#agents.result.RunResultStreaming.tool_input_guardrail_results}

`instance-attribute`

```python
tool_input_guardrail_results: list[ToolInputGuardrailResult]
```

실행 중에 수행된 모든 도구의 도구 입력 가드레일 결과입니다.

#### `tool_output_guardrail_results` {#agents.result.RunResultStreaming.tool_output_guardrail_results}

`instance-attribute`

```python
tool_output_guardrail_results: list[ToolOutputGuardrailResult]
```

실행 중에 수행된 모든 도구의 도구 출력 가드레일 결과입니다.

#### `context_wrapper` {#agents.result.RunResultStreaming.context_wrapper}

`instance-attribute`

```python
context_wrapper: RunContextWrapper[Any]
```

에이전트 실행의 컨텍스트 래퍼입니다.

#### `agent_tool_invocation` {#agents.result.RunResultStreaming.agent_tool_invocation}

`property`

```python
agent_tool_invocation: AgentToolInvocation | None
```

`Agent.as_tool()`이 생성한 결과에 대한 불변 메타데이터입니다.

일반적인 최상위 실행에서는 `None`을 반환합니다.

#### `last_response_id` {#agents.result.RunResultStreaming.last_response_id}

`property`

```python
last_response_id: str | None
```

마지막 모델 응답의 응답 ID를 가져오는 편의 메서드입니다.

#### `current_agent` {#agents.result.RunResultStreaming.current_agent}

`instance-attribute`

```python
current_agent: Agent[Any]
```

현재 실행 중인 에이전트입니다.

#### `current_turn` {#agents.result.RunResultStreaming.current_turn}

`instance-attribute`

```python
current_turn: int
```

현재 턴 번호입니다.

#### `max_turns` {#agents.result.RunResultStreaming.max_turns}

`instance-attribute`

```python
max_turns: int | None
```

에이전트를 실행할 수 있는 최대 턴 수이며, 제한이 없으면 ``None``입니다.

#### `final_output` {#agents.result.RunResultStreaming.final_output}

`instance-attribute`

```python
final_output: Any
```

에이전트의 최종 출력입니다. 에이전트의 실행이 끝날 때까지는 None입니다.

#### `is_complete` {#agents.result.RunResultStreaming.is_complete}

`class-attribute` `instance-attribute`

```python
is_complete: bool = False
```

에이전트의 실행이 끝났는지 여부입니다.

#### `interruptions` {#agents.result.RunResultStreaming.interruptions}

`class-attribute` `instance-attribute`

```python
interruptions: list[ToolApprovalItem] = field(default_factory=list)
```

이 실행에서 보류 중인 도구 승인 요청(인터럽션)입니다.

#### `last_agent` {#agents.result.RunResultStreaming.last_agent}

`property`

```python
last_agent: Agent[Any]
```

마지막으로 실행된 에이전트입니다. 에이전트 실행이 진행됨에 따라 갱신되므로, 진짜 마지막 에이전트는 에이전트 실행이 완료된 후에만 사용할 수 있습니다.

#### `failure_stage` {#agents.result.RunResultStreaming.failure_stage}

`property`

```python
failure_stage: Literal['model', 'input_guardrail', 'output_guardrail'] | None
```

`stream_events()`가 발생시킨 오류의 출처입니다.

`stream_events()`의 예외를 잡을 때 이 프로퍼티를 읽으세요. SDK가 출처를 식별할 수 있으면 `model`, `input_guardrail` 또는 `output_guardrail`을 반환합니다. 성공, 취소, 그리고 도구, 훅, 세션 오류를 포함한 알 수 없거나 모호한 출처에 대해서는 `None`을 반환합니다. 재시도로 복구된 모델 실패는 실패 단계를 설정하지 않습니다. 이 프로퍼티는 예외를 변경하지 않습니다.

#### `run_loop_exception` {#agents.result.RunResultStreaming.run_loop_exception}

`property`

```python
run_loop_exception: BaseException | None
```

백그라운드 실행 루프가 발생시킨 예외입니다(있는 경우).

실행 루프가 스트림 이벤트를 생성하기 전에(예: 초기 샌드박스 초기화 중에) 실패하면, 예외가 :meth:`stream_events`를 통해 다시 발생하지 않을 수 있습니다. 이 프로퍼티는 스트림을 소비한 후 조용한 실패를 확인할 수 있는 신뢰할 만한 방법을 호출자에게 제공합니다.

```python
result = Runner.run_streamed(agent, "hello")
async for event in result.stream_events():
    pass
if result.run_loop_exception:
    raise result.run_loop_exception
```

실행 루프가 오류 없이 완료되었거나, 아직 끝나지 않았거나, 취소된 경우 ``None``을 반환합니다.

#### `release_agents` {#agents.result.RunResultStreaming.release_agents}

```python
release_agents(*, release_new_items: bool = True) -> None
```

이 결과가 보유한 에이전트에 대한 강한 참조를 해제합니다. 이 메서드를 호출한 후 에이전트가 가비지 컬렉션되었다면 `item.agent` 또는 `last_agent`에 접근할 때 `None`이 반환될 수 있습니다. 호출자는 결과 검사를 마치고 관련 에이전트 그래프를 즉시 해제하려는 경우 이를 사용할 수 있습니다.

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L471-L483)

#### `final_output_as` {#agents.result.RunResultStreaming.final_output_as}

```python
final_output_as(cls: type[T], raise_if_incorrect_type: bool = False) -> T
```

최종 출력을 특정 타입으로 캐스팅하는 편의 메서드입니다. 기본적으로 캐스팅은 타입 검사기만을 위한 것입니다. `raise_if_incorrect_type`을 True로 설정하면 최종 출력이 주어진 타입이 아닌 경우 TypeError가 발생합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `type[T]` | 최종 출력을 캐스팅할 타입입니다. | *필수* |
| `raise_if_incorrect_type` | `bool` | True이면 최종 출력이 주어진 타입이 아닌 경우 TypeError가 발생합니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `T` | 주어진 타입으로 캐스팅된 최종 출력입니다. |

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L500-L516)

#### `to_input_list` {#agents.result.RunResultStreaming.to_input_list}

```python
to_input_list(
    *,
    mode: ToInputListMode = 'preserve_all',
) -> list[TResponseInputItem]
```

이 실행의 입력 항목 뷰를 만듭니다.

``mode="preserve_all"``은 ``new_items``를 전체 일반 항목 기록으로 변환하는 기존 동작을 유지합니다. ``mode="normalized"``는 핸드오프 필터링이 모델 기록을 재작성한 경우 표준 연속 입력을 우선하며, 일반적인 실행에서는 동일하게 유지됩니다.

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L518-L540)

#### `cancel` {#agents.result.RunResultStreaming.cancel}

```python
cancel(mode: Literal['immediate', 'after_turn'] = 'immediate') -> None
```

스트리밍 실행을 취소합니다.

**매개변수:**

- **`mode`** (`Literal['immediate', 'after_turn']`) (기본값: `'immediate'`)

    취소 전략입니다.

    - "immediate": 즉시 중지하고, 모든 태스크를 취소하고, 큐를 비웁니다(기본값).
    - "after_turn": 중지하기 전에 현재 턴을 정상적으로 완료합니다.
        * LLM 응답이 끝나도록 허용합니다.
        * 보류 중인 도구 호출을 실행합니다.
        * 세션 상태를 올바르게 저장합니다.
        * 사용량을 정확하게 추적합니다.
        * 다음 턴이 시작되기 전에 중지합니다.

!!! example "Example"
    ```python
    result = Runner.run_streamed(agent, "Task", session=session)

    async for event in result.stream_events():
        if user_interrupted():
            result.cancel(mode="after_turn")  # Graceful
            # result.cancel()  # Immediate (default)
    ```

참고: cancel()을 호출한 후에는 취소가 올바르게 완료되도록 stream_events()를 계속 소비해야 합니다. 즉시 취소가 요청된 후에는 cancel()을 추가로 호출해도 효과가 없습니다.

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L1045-L1095)

#### `stream_events` {#agents.result.RunResultStreaming.stream_events}

`async`

```python
stream_events() -> AsyncIterator[StreamEvent]
```

새 항목이 생성되는 대로 그 델타를 스트리밍합니다. OpenAI Responses API의 타입을 사용하므로 이는 시맨틱 이벤트입니다. 각 이벤트에는 이벤트의 타입을 설명하는 `type` 필드와 해당 이벤트의 데이터가 있습니다.

다음 예외가 발생합니다.

- 에이전트가 max_turns 제한을 초과하면 MaxTurnsExceeded 예외
- 가드레일이 작동하면 트립와이어 예외(예: InputGuardrailTripwireTriggered 또는 OutputGuardrailTripwireTriggered)

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L1113-L1270)

#### `to_state` {#agents.result.RunResultStreaming.to_state}

```python
to_state() -> RunState[Any]
```

이 스트리밍 결과에서 실행을 재개하기 위한 RunState를 만듭니다.

실행이 중단되었을 때(예: 도구 승인을 위해) 유용합니다. 반환된 상태에서 도구 호출을 승인하거나 거부한 다음, 이를 `Runner.run_streamed()`에 다시 전달하여 실행을 계속할 수 있습니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RunState[Any]` | 실행을 재개하는 데 사용할 수 있는 RunState입니다. |

!!! example "Example"
    ```python
    # Run agent until it needs approval
    result = Runner.run_streamed(agent, "Use the delete_file tool")
    async for event in result.stream_events():
        pass

    if result.interruptions:
        # Approve the tool call
        state = result.to_state()
        state.approve(result.interruptions[0])

        # Resume the run
        result = Runner.run_streamed(agent, state)
        async for event in result.stream_events():
            pass
    ```

소스 코드: [`agents/result.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/result.py#L1417-L1485)

