<!-- 원문: https://openai.github.io/openai-agents-python/ref/run_state/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Run State`

<a id="agents.run_state"></a>

휴먼인더루프 지원과 함께 에이전트 실행을 직렬화하고 재개하기 위한 RunState 클래스입니다.

### `RunState` {#agents.run_state.RunState}

`dataclass`

기반 클래스: `Generic[TContext, TAgent]`

컨텍스트, 사용량, 인터럽션을 포함한 에이전트 실행의 직렬화 가능한 스냅샷입니다.

``RunState``는 휴먼인더루프 흐름의 지속적인 일시 중지/재개 경계입니다. 모델 응답, 생성된 항목, 승인 상태, 선택적 서버 관리형 대화 식별자를 포함하여 중단된 실행을 계속하는 데 충분한 정보를 저장합니다.

저장할 때는 기본적으로 스키마 1.26을 사용합니다. 이 실행이나 중첩된 실행이 strict MCP 인수 생략, 호스티드 MCP 승인 응답의 전달, 또는 상태만 있는 패치 결과를 기록하거나, 보류 중인 압축 행 ID를 유지하는 경우 1.28을 지원하는 워커로 스냅샷을 라우팅하세요. 이전 스냅샷에는 전달 기록이 없으므로 여전히 그러한 결과를 다시 전달할 수 있습니다. 로컬 MCP 승인 정책에는 최소 스키마 1.27이 필요하며, 복원 후 보류 중인 각 로컬 MCP 승인에 대해 새로운 결정이 필요합니다. SDK가 복원 과정에서 거부를 유지할 수 있도록 고유한 에이전트 이름을 사용하세요. 이 SDK는 스키마 1.0부터 1.22까지와 1.25도 읽습니다. 프리뷰 스키마 1.23과 1.24는 읽지 않습니다.

0.26.1 같은 이전 SDK는 1.26을 읽을 수 없습니다. 1.26으로 처음 저장하기 전에, 이를 읽을 수 없는 워커를 비우거나 1.26 스냅샷을 호환되는 워커로 라우팅하세요. 롤백 중에도 보류 중인 스냅샷을 위해 호환되는 워커를 사용할 수 있도록 유지하세요.

재개된 도구 작업 후 다른 모델 호출로 이어지는 상황에서 Session 추가가 실패하면, 이는 직렬화를 거쳐도 보류 상태로 남습니다. 해당 기록에 대한 독점적 접근 권한을 가지고 원래 Session 백엔드와 세션 ID로 재개하세요. Runner는 다음 모델 호출 전에 도구를 다시 실행하지 않고 정확한 보류 배치를 맞춰 봅니다. 변경되었거나 모호한 기록은 애플리케이션에서 복구해야 합니다. 독립적으로 복원된 스냅샷을 동일한 Session에 대해 동시에 재개해서는 안 됩니다.

컨텍스트 직렬화는 의도적으로 보수적입니다.

- 매핑 컨텍스트는 직접 왕복 변환됩니다.
- 사용자 정의 컨텍스트에는 직렬화기와 역직렬화기가 필요할 수 있습니다.
- 안전한 직렬화기를 사용할 수 없는 경우에도 스냅샷은 기록되지만, 경고를 내보내고 원래 컨텍스트 타입을 다시 만드는 데 필요한 것을 설명하는 메타데이터를 기록합니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L890-L2910)

#### `pending_input` {#agents.run_state.RunState.pending_input}

`property`

```python
pending_input: list[TResponseInputItem]
```

다음에 재개되는 모델 호출을 위해 현재 준비된 입력의 사본을 반환합니다.

<a id="agents.run_state.RunState.__init__"></a>

#### `__init__`

```python
__init__(
    context: RunContextWrapper[TContext],
    original_input: str | list[Any],
    starting_agent: TAgent,
    max_turns: int | None = 10,
    *,
    conversation_id: str | None = None,
    previous_response_id: str | None = None,
    auto_previous_response_id: bool = False,
)
```

새 RunState를 초기화합니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L1036-L1081)

#### `add_input` {#agents.run_state.RunState.add_input}

```python
add_input(input: str | list[TResponseInputItem]) -> None
```

다음에 재개되는 모델 호출 직전에 받아들일 입력을 준비합니다.

문자열 입력은 사용자 메시지로 정규화됩니다. 여러 번 호출하면 삽입 순서가 유지됩니다. 입력은 가드레일과 대화 소유권 경계가 받아들일 때까지 보류 상태로 남습니다. 종료 상태는 상태를 변경하기 전에 새 입력을 거부합니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L1127-L1172)

#### `clear_pending_input` {#agents.run_state.RunState.clear_pending_input}

```python
clear_pending_input() -> None
```

다음에 재개되는 모델 호출을 위해 준비된 모든 입력을 제거합니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L1174-L1176)

#### `get_interruptions` {#agents.run_state.RunState.get_interruptions}

```python
get_interruptions() -> list[ToolApprovalItem]
```

현재 단계의 보류 중인 인터럽션의 분리된 사본을 반환합니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L1178-L1210)

#### `get_blocked_tool_approval_call_id` {#agents.run_state.RunState.get_blocked_tool_approval_call_id}

```python
get_blocked_tool_approval_call_id(approval_item: ToolApprovalItem) -> str | None
```

보류 중인 승인을 다시 실행할 수 없는 경우 현재 실행의 호출 ID를 반환합니다.

차단된 승인에는 커밋된 출력 없이 실행됨으로 표시된 호출이 있습니다. 이 표시는 훅과 입력 가드레일보다 먼저 이루어질 수 있으므로, 도구 본문이 실행되었거나, 외부 작업이 성공했거나, 부수 효과가 발생하지 않았음을 증명하지 않습니다. 다시 시도하거나 새 실행을 시작하기 전에 외부 결과를 확인하세요.

중첩된 ``Agent.as_tool()`` 승인의 경우, 승인이 더 깊은 하위 항목에 속하더라도 이 상태에 있는 바깥쪽 에이전트 도구 호출 ID를 반환합니다. 로컬 승인의 경우 자체 호출 ID를 반환합니다. 차단되지 않은 보류 중인 승인에 대해서는 ``None``을 반환합니다. 이는 승인하거나 거부하면 실행이 끝난다는 것을 보장하지 않습니다.

이 메서드는 현재 상태를 읽기만 합니다. 호출을 승인, 거부, 실행 또는 해결하지 않습니다. 항목이 더 이상 보류 중이 아니거나 그 소유자를 고유하게 식별할 수 없으면 ``UserError``를 발생시킵니다. ``get_interruptions()``의 항목을 전달하세요.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L1212-L1240)

#### `approve` {#agents.run_state.RunState.approve}

```python
approve(approval_item: ToolApprovalItem, always_approve: bool = False) -> None
```

도구 호출을 승인하고 이 상태로 다시 실행하여 계속합니다.

함수 도구의 경우 ``always_approve``는 승인 항목의 에이전트에만 적용됩니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L1659-L1674)

#### `reject` {#agents.run_state.RunState.reject}

```python
reject(
    approval_item: ToolApprovalItem,
    always_reject: bool = False,
    *,
    rejection_message: str | None = None,
) -> None
```

도구 호출을 거부하고 이 상태로 다시 실행하여 계속합니다.

함수 도구의 경우 ``always_reject``는 승인 항목의 에이전트에만 적용됩니다. ``rejection_message``를 제공하면 실행이 재개될 때 그 텍스트가 그대로 모델로 전송됩니다. 그렇지 않으면 실행 수준의 도구 오류 포매터 또는 SDK 기본 메시지가 사용됩니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L1676-L1705)

#### `to_json` {#agents.run_state.RunState.to_json}

```python
to_json(
    *,
    context_serializer: ContextSerializer | None = None,
    strict_context: bool = False,
    include_tracing_api_key: bool = False,
) -> dict[str, Any]
```

실행 상태를 JSON 호환 딕셔너리로 직렬화합니다.

strict MCP 생략, 도구 전달 기록, 압축 행 ID에는 스키마 1.28이 필요합니다. 로컬 MCP 승인 정책에는 최소 1.27이 필요합니다. 다른 실행은 1.26을 사용합니다. 어떤 형식도 실패한 옵트인 응답을 누가 마무리해야 하는지, 또는 해당 응답에 아직 어떤 결과가 필요한지 기록하지 않습니다. 상태에 그러한 정보가 필요하면 재시도나 검사를 위해 인메모리 RunState를 유지하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `context_serializer` | `ContextSerializer \| None` | 매핑이 아닌 컨텍스트 값을 직렬화하는 선택적 함수입니다. | `None` |
| `strict_context` | `bool` | True이면 매핑 컨텍스트 또는 context_serializer를 요구합니다. | `False` |
| `include_tracing_api_key` | `bool` | True이면 트레이스 페이로드에 추적 API 키를 포함합니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `dict[str, Any]` | 실행 상태의 딕셔너리 표현입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `UserError` | 필수 상태(에이전트, 컨텍스트)가 없거나, 훅 인스턴스 어트리뷰트 없이는 이름이 같은 에이전트를 구별할 수 없거나, 저장하면 중단된 응답을 마무리하는 데 필요한 정보가 손실되는 경우입니다. 구별할 수 없는 에이전트의 경우 실행을 시작하기 전에 고유한 이름을 사용하세요. |

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L2241-L2445)

#### `to_string` {#agents.run_state.RunState.to_string}

```python
to_string(
    *,
    context_serializer: ContextSerializer | None = None,
    strict_context: bool = False,
    include_tracing_api_key: bool = False,
) -> str
```

실행 상태를 JSON 문자열로 직렬화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `include_tracing_api_key` | `bool` | True이면 트레이스 페이로드에 추적 API 키를 포함합니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 실행 상태의 JSON 문자열 표현입니다. |

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L2650-L2672)

#### `set_trace` {#agents.run_state.RunState.set_trace}

```python
set_trace(trace: Trace | None) -> None
```

직렬화/재개를 위해 트레이스 메타데이터를 캡처합니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L2674-L2676)

#### `set_tool_use_tracker_snapshot` {#agents.run_state.RunState.set_tool_use_tracker_snapshot}

```python
set_tool_use_tracker_snapshot(
    snapshot: Mapping[str, Sequence[str]] | None,
) -> None
```

직렬화된 도구 사용 추적기 데이터의 사본을 저장합니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L2683-L2694)

#### `set_reasoning_item_id_policy` {#agents.run_state.RunState.set_reasoning_item_id_policy}

```python
set_reasoning_item_id_policy(policy: Literal['preserve', 'omit'] | None) -> None
```

추론 항목 ID가 다음 턴의 모델 입력에 어떻게 나타나야 하는지 저장합니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L2696-L2698)

#### `get_tool_use_tracker_snapshot` {#agents.run_state.RunState.get_tool_use_tracker_snapshot}

```python
get_tool_use_tracker_snapshot() -> dict[str, list[str]]
```

도구 사용 추적기 스냅샷의 방어적 사본을 반환합니다.

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L2700-L2705)

#### `from_string` {#agents.run_state.RunState.from_string}

`staticmethod` `async`

```python
from_string(
    initial_agent: Agent[Any],
    state_string: str,
    *,
    context_override: ContextOverride | None = None,
    context_deserializer: ContextDeserializer | None = None,
    strict_context: bool = False,
) -> RunState[Any, Agent[Any]]
```

JSON 문자열에서 실행 상태를 역직렬화합니다.

이 메서드는 `to_string()` 메서드로 직렬화된 문자열에서 실행 상태를 역직렬화하는 데 사용됩니다.

신뢰할 수 있는 저장소의 상태만, 또는 애플리케이션이 전체 스냅샷의 무결성과 소유권을 확인한 후에만 상태를 역직렬화하세요. 직렬화된 상태에는 도구 승인과 보류 중인 도구 호출이 포함됩니다. 이 메서드는 해당 상태를 인증하지 않습니다. 클라이언트가 제공한 상태를 이 메서드에 직접 전달하지 마세요. 대신 스냅샷을 서버에 보관하고, 권한이 확인된 승인 결정을 서버가 소유한 상태에 적용하세요. `context_override`와 `strict_context` 모두 스냅샷 무결성을 확인하지 않습니다.

훅 인스턴스 어트리뷰트는 스키마 1.21 이상에서 에이전트를 식별하지 않습니다. 이러한 어트리뷰트 없이 구별할 수 없는 이름이 같은 에이전트는 거부됩니다. 훅 상태가 에이전트의 식별 순서를 변경했을 수 있는 이전 스냅샷은 거부됩니다. 저장 가능한 새 실행을 시작하기 전에 고유한 이름을 사용하세요. 에이전트의 이름을 바꾸더라도 모호한 기존 체크포인트는 복구되지 않습니다.

보류 중인 로컬 MCP 호출을 실행하려면 스키마 1.18 이상이 기록한 수신자 바인딩이 필요합니다. 재개할 때 애플리케이션의 MCP 서버 구성과 순서를 변경하지 마세요. 바인딩은 도구 목록 라우팅의 변경을 감지하지만, 전송 설정이나 자격 증명의 변경은 감지하지 않습니다. 보류 중인 MCP 호출을 로컬 함수나 핸드오프로 대체하려면 새 실행을 시작하세요. 이전 스냅샷에 이러한 바인딩이 없는 경우 MCP 호출을 실행하려면 새 실행을 시작하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `initial_agent` | `Agent[Any]` | 최초 에이전트입니다(해석을 위한 에이전트 맵을 만드는 데 사용됨). | *필수* |
| `state_string` | `str` | 역직렬화할 JSON 문자열입니다. | *필수* |
| `context_override` | `ContextOverride \| None` | 직렬화된 컨텍스트 대신 사용할 선택적 컨텍스트 매핑 또는 RunContextWrapper입니다. | `None` |
| `context_deserializer` | `ContextDeserializer \| None` | 매핑이 아닌 컨텍스트 값을 다시 만드는 선택적 함수입니다. | `None` |
| `strict_context` | `bool` | True이면 매핑이 아닌 컨텍스트에 대해 역직렬화기 또는 재정의를 요구합니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RunState[Any, Agent[Any]]` | 다시 만들어진 RunState 인스턴스입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `UserError` | 문자열이 유효하지 않은 JSON이거나 호환되지 않는 스키마 버전인 경우입니다. |

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L2707-L2799)

#### `from_json` {#agents.run_state.RunState.from_json}

`staticmethod` `async`

```python
from_json(
    initial_agent: Agent[Any],
    state_json: dict[str, Any],
    *,
    context_override: ContextOverride | None = None,
    context_deserializer: ContextDeserializer | None = None,
    strict_context: bool = False,
) -> RunState[Any, Agent[Any]]
```

JSON 딕셔너리에서 실행 상태를 역직렬화합니다.

이 메서드는 `to_json()` 메서드로 만든 딕셔너리에서 실행 상태를 역직렬화하는 데 사용됩니다.

신뢰할 수 있는 저장소의 상태만, 또는 애플리케이션이 전체 스냅샷의 무결성과 소유권을 확인한 후에만 상태를 역직렬화하세요. 직렬화된 상태에는 도구 승인과 보류 중인 도구 호출이 포함됩니다. 이 메서드는 해당 상태를 인증하지 않습니다. 클라이언트가 제공한 상태를 이 메서드에 직접 전달하지 마세요. 대신 스냅샷을 서버에 보관하고, 권한이 확인된 승인 결정을 서버가 소유한 상태에 적용하세요. `context_override`와 `strict_context` 모두 스냅샷 무결성을 확인하지 않습니다.

훅 인스턴스 어트리뷰트는 스키마 1.21 이상에서 에이전트를 식별하지 않습니다. 이러한 어트리뷰트 없이 구별할 수 없는 이름이 같은 에이전트는 거부됩니다. 훅 상태가 에이전트의 식별 순서를 변경했을 수 있는 이전 스냅샷은 거부됩니다. 저장 가능한 새 실행을 시작하기 전에 고유한 이름을 사용하세요. 에이전트의 이름을 바꾸더라도 모호한 기존 체크포인트는 복구되지 않습니다.

보류 중인 로컬 MCP 호출을 실행하려면 스키마 1.18 이상이 기록한 수신자 바인딩이 필요합니다. 재개할 때 애플리케이션의 MCP 서버 구성과 순서를 변경하지 마세요. 바인딩은 도구 목록 라우팅의 변경을 감지하지만, 전송 설정이나 자격 증명의 변경은 감지하지 않습니다. 보류 중인 MCP 호출을 로컬 함수나 핸드오프로 대체하려면 새 실행을 시작하세요. 이전 스냅샷에 이러한 바인딩이 없는 경우 MCP 호출을 실행하려면 새 실행을 시작하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `initial_agent` | `Agent[Any]` | 최초 에이전트입니다(해석을 위한 에이전트 맵을 만드는 데 사용됨). | *필수* |
| `state_json` | `dict[str, Any]` | 역직렬화할 JSON 딕셔너리입니다. | *필수* |
| `context_override` | `ContextOverride \| None` | 직렬화된 컨텍스트 대신 사용할 선택적 컨텍스트 매핑 또는 RunContextWrapper입니다. | `None` |
| `context_deserializer` | `ContextDeserializer \| None` | 매핑이 아닌 컨텍스트 값을 다시 만드는 선택적 함수입니다. | `None` |
| `strict_context` | `bool` | True이면 매핑이 아닌 컨텍스트에 대해 역직렬화기 또는 재정의를 요구합니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RunState[Any, Agent[Any]]` | 다시 만들어진 RunState 인스턴스입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `UserError` | 딕셔너리의 스키마 버전이 호환되지 않는 경우입니다. |

소스 코드: [`agents/run_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_state.py#L2801-L2910)

