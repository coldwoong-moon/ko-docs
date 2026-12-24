<!-- 원문: https://openai.github.io/openai-agents-python/ref/run_config/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Run Config`

<a id="agents.run_config"></a>

### `ModelInputData` {#agents.run_config.ModelInputData}

`dataclass`

모델로 전송될 데이터를 담는 컨테이너입니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L59-L64)

### `CallModelData` {#agents.run_config.CallModelData}

`dataclass`

기반 클래스: `Generic[TContext]`

모델 호출 전에 `RunConfig.call_model_input_filter`에 전달되는 데이터입니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L67-L73)

### `ToolErrorFormatterArgs` {#agents.run_config.ToolErrorFormatterArgs}

`dataclass`

기반 클래스: `Generic[TContext]`

``RunConfig.tool_error_formatter`` 콜백에 전달되는 데이터입니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L82-L109)

#### `kind` {#agents.run_config.ToolErrorFormatterArgs.kind}

`instance-attribute`

```python
kind: Literal['approval_rejected', 'tool_not_found', 'tool_exception']
```

형식을 지정하는 도구 오류의 범주입니다.

#### `tool_type` {#agents.run_config.ToolErrorFormatterArgs.tool_type}

`instance-attribute`

```python
tool_type: Literal['function', 'computer', 'shell', 'apply_patch', 'custom']
```

오류를 발생시킨 도구 런타임입니다.

#### `tool_name` {#agents.run_config.ToolErrorFormatterArgs.tool_name}

`instance-attribute`

```python
tool_name: str
```

오류를 발생시킨 도구의 이름입니다.

#### `call_id` {#agents.run_config.ToolErrorFormatterArgs.call_id}

`instance-attribute`

```python
call_id: str
```

고유한 도구 호출 식별자입니다.

#### `default_message` {#agents.run_config.ToolErrorFormatterArgs.default_message}

`instance-attribute`

```python
default_message: str
```

이 오류 종류에 대한 SDK 기본 메시지입니다.

#### `run_context` {#agents.run_config.ToolErrorFormatterArgs.run_context}

`instance-attribute`

```python
run_context: RunContextWrapper[TContext]
```

현재 실행의 활성 실행 컨텍스트입니다.

#### `error` {#agents.run_config.ToolErrorFormatterArgs.error}

`class-attribute` `instance-attribute`

```python
error: Exception | None = None
```

``tool_exception``인 경우 원래 예외이며, 그렇지 않으면 ``None``입니다.

이 예외에는 민감한 데이터가 포함될 수 있습니다. 애플리케이션이 승인한 세부 정보만 반환하세요. SDK는 이 정책으로 처리된 오류의 트레이스에 원래 예외를 포함하지 않습니다.

### `OutputGuardrailBlockedMessageArgs` {#agents.run_config.OutputGuardrailBlockedMessageArgs}

`dataclass`

기반 클래스: `Generic[TContext]`

출력 가드레일의 차단 메시지 포매터에 전달되는 데이터입니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L115-L129)

#### `default_message` {#agents.run_config.OutputGuardrailBlockedMessageArgs.default_message}

`instance-attribute`

```python
default_message: str
```

데이터가 없는 SDK 기본 자리표시자입니다.

#### `guardrail_name` {#agents.run_config.OutputGuardrailBlockedMessageArgs.guardrail_name}

`instance-attribute`

```python
guardrail_name: str
```

트립와이어를 트리거한 출력 가드레일의 이름입니다.

#### `agent` {#agents.run_config.OutputGuardrailBlockedMessageArgs.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

최종 출력이 거부된 에이전트입니다.

#### `run_context` {#agents.run_config.OutputGuardrailBlockedMessageArgs.run_context}

`instance-attribute`

```python
run_context: RunContextWrapper[TContext]
```

활성 실행 컨텍스트 래퍼입니다.

### `ToolExecutionConfig` {#agents.run_config.ToolExecutionConfig}

`dataclass`

로컬 도구 호출을 위한 SDK 측 실행 설정을 묶은 것입니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L142-L165)

#### `max_function_tool_concurrency` {#agents.run_config.ToolExecutionConfig.max_function_tool_concurrency}

`class-attribute` `instance-attribute`

```python
max_function_tool_concurrency: int | None = None
```

동시에 실행할 로컬 함수 도구 호출의 최대 개수입니다.

한 턴에서 내보낸 모든 함수 도구 호출을 시작하는 기본 동작을 유지하려면 `None`으로 설정하세요. 이는 제공자 측의 `parallel_tool_calls` 동작을 변경하지 않습니다.

#### `pre_approval_tool_input_guardrails` {#agents.run_config.ToolExecutionConfig.pre_approval_tool_input_guardrails}

`class-attribute` `instance-attribute`

```python
pre_approval_tool_input_guardrails: bool = False
```

보류 중인 승인 인터럽션을 내보내기 전에 함수 도구 입력 가드레일을 실행합니다.

동일한 가드레일은 승인 후 도구 실행 직전에 여전히 다시 실행됩니다.

### `SandboxConcurrencyLimits` {#agents.run_config.SandboxConcurrencyLimits}

`dataclass`

샌드박스 구체화 작업의 동시성 제한입니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L168-L188)

#### `manifest_entries` {#agents.run_config.SandboxConcurrencyLimits.manifest_entries}

`class-attribute` `instance-attribute`

```python
manifest_entries: int | None = DEFAULT_MAX_MANIFEST_ENTRY_CONCURRENCY
```

샌드박스 세션당 동시에 구체화할 매니페스트 항목의 최대 개수입니다.

이 매니페스트 항목 제한을 비활성화하려면 `None`으로 설정하세요.

#### `local_dir_files` {#agents.run_config.SandboxConcurrencyLimits.local_dir_files}

`class-attribute` `instance-attribute`

```python
local_dir_files: int | None = DEFAULT_MAX_LOCAL_DIR_FILE_CONCURRENCY
```

각 local_dir 매니페스트 항목에 대해 동시에 복사할 파일의 최대 개수입니다.

이 local-dir별 파일 복사 제한을 비활성화하려면 `None`으로 설정하세요.

### `SandboxArchiveLimits` {#agents.run_config.SandboxArchiveLimits}

`dataclass`

샌드박스 아카이브 추출의 리소스 제한입니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L191-L222)

#### `max_input_bytes` {#agents.run_config.SandboxArchiveLimits.max_input_bytes}

`class-attribute` `instance-attribute`

```python
max_input_bytes: int | None = DEFAULT_MAX_ARCHIVE_INPUT_BYTES
```

`BaseSandboxSession.extract()`가 받아들이는 아카이브 입력의 최대 바이트 수입니다.

이 입력 크기 제한을 비활성화하려면 `None`으로 설정하세요.

#### `max_extracted_bytes` {#agents.run_config.SandboxArchiveLimits.max_extracted_bytes}

`class-attribute` `instance-attribute`

```python
max_extracted_bytes: int | None = DEFAULT_MAX_ARCHIVE_EXTRACTED_BYTES
```

아카이브가 추출할 수 있는, 선언된 최대 바이트 수입니다.

이 추출 크기 제한을 비활성화하려면 `None`으로 설정하세요.

#### `max_members` {#agents.run_config.SandboxArchiveLimits.max_members}

`class-attribute` `instance-attribute`

```python
max_members: int | None = DEFAULT_MAX_ARCHIVE_MEMBERS
```

추출 가능한 아카이브 멤버의 최대 개수입니다.

이 멤버 수 제한을 비활성화하려면 `None`으로 설정하세요.

### `SandboxRunConfig` {#agents.run_config.SandboxRunConfig}

`dataclass`

`Runner`를 위한 샌드박스 런타임 구성을 묶은 것입니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L225-L357)

#### `client` {#agents.run_config.SandboxRunConfig.client}

`class-attribute` `instance-attribute`

```python
client: BaseSandboxClient[Any] | None = None
```

샌드박스 세션을 생성하거나 재개하는 데 사용되는 샌드박스 클라이언트입니다.

#### `options` {#agents.run_config.SandboxRunConfig.options}

`class-attribute` `instance-attribute`

```python
options: Any | None = None
```

새 세션을 생성할 때 사용되는 샌드박스 클라이언트별 옵션입니다.

#### `session` {#agents.run_config.SandboxRunConfig.session}

`class-attribute` `instance-attribute`

```python
session: BaseSandboxSession | None = None
```

현재 프로세스에 대한 라이브 샌드박스 세션 재정의입니다.

#### `session_state` {#agents.run_config.SandboxRunConfig.session_state}

`class-attribute` `instance-attribute`

```python
session_state: SandboxSessionState | None = None
```

`RunState` 페이로드를 사용하지 않을 때 재개할 명시적인 샌드박스 세션 상태입니다.

#### `manifest` {#agents.run_config.SandboxRunConfig.manifest}

`class-attribute` `instance-attribute`

```python
manifest: Manifest | None = None
```

새 세션 생성을 위한 선택적 샌드박스 매니페스트 재정의입니다.

딕셔너리 입력으로는 로컬 호스트 소스나 추가 경로 권한을 승인할 수 없습니다. 이러한 항목은 애플리케이션 코드에서 호스트 경로를 검증한 후 신뢰할 수 있는 `Manifest` 인스턴스에 구성하세요.

#### `snapshot` {#agents.run_config.SandboxRunConfig.snapshot}

`class-attribute` `instance-attribute`

```python
snapshot: SnapshotSpec | SnapshotBase | None = None
```

새 세션 생성에 사용되는 선택적 샌드박스 스냅샷입니다.

#### `concurrency_limits` {#agents.run_config.SandboxRunConfig.concurrency_limits}

`class-attribute` `instance-attribute`

```python
concurrency_limits: SandboxConcurrencyLimits = field(default_factory=SandboxConcurrencyLimits)
```

샌드박스 구체화 작업의 동시성 제한입니다.

#### `archive_limits` {#agents.run_config.SandboxRunConfig.archive_limits}

`class-attribute` `instance-attribute`

```python
archive_limits: SandboxArchiveLimits | None = None
```

샌드박스 아카이브 추출의 리소스 제한입니다.

SDK 아카이브 리소스 제한이 없는 기본 동작을 유지하려면 `None`으로 설정하세요. SDK 기본값을 활성화하려면 `SandboxArchiveLimits()`를 사용하세요.

#### `cwd` {#agents.run_config.SandboxRunConfig.cwd}

`class-attribute` `instance-attribute`

```python
cwd: str | PurePath | None = None
```

샌드박스 워크스페이스 루트를 기준으로 하는, 모델에 표시되는 선택적 작업 디렉터리입니다.

내장된 `exec_command`, `view_image`, `apply_patch` 도구가 사용하는 상대 경로는 이 디렉터리를 기준으로 해석됩니다. 경로를 다루는 사용자 정의 기능은 바인딩된 `SandboxWorkspaceScope`를 명시적으로 적용해야 합니다. 러너가 `cwd`를 검증할 때 디렉터리가 존재하고 구성된 샌드박스 사용자가 접근할 수 있어야 합니다. 새 세션의 경우 러너는 해당 검증 전에 매니페스트를 구체화합니다. 이 설정은 상대 경로 해석만 변경합니다. 실행을 `cwd`로 제한하거나, 공유 세션의 워크스페이스 정책이 허용하는 다른 경로에 대한 접근을 막거나, `Manifest.root`를 변경하거나, `BaseSandboxSession`을 직접 사용할 때의 경로 동작을 변경하지 않습니다.

### `RunConfig` {#agents.run_config.RunConfig}

`dataclass`

전체 에이전트 실행에 대한 설정을 구성합니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L360-L630)

#### `model` {#agents.run_config.RunConfig.model}

`class-attribute` `instance-attribute`

```python
model: str | Model | None = None
```

전체 에이전트 실행에 사용할 모델입니다. 설정하면 모든 에이전트에 설정된 모델을 재정의합니다. 아래에 전달하는 model_provider가 이 모델 이름을 해석할 수 있어야 합니다.

#### `model_provider` {#agents.run_config.RunConfig.model_provider}

`class-attribute` `instance-attribute`

```python
model_provider: ModelProvider = field(default_factory=MultiProvider)
```

문자열 모델 이름을 조회할 때 사용할 모델 제공자입니다. 기본값은 OpenAI입니다.

#### `model_settings` {#agents.run_config.RunConfig.model_settings}

`class-attribute` `instance-attribute`

```python
model_settings: ModelSettings | None = None
```

전역 모델 설정을 구성합니다. null이 아닌 값은 에이전트별 모델 설정을 재정의합니다. ``ModelSettings`` 인스턴스 또는 그 필드를 담은 딕셔너리를 받습니다.

#### `handoff_input_filter` {#agents.run_config.RunConfig.handoff_input_filter}

`class-attribute` `instance-attribute`

```python
handoff_input_filter: HandoffInputFilter | None = None
```

모든 핸드오프에 적용할 전역 입력 필터입니다. `Handoff.input_filter`가 설정되어 있으면 그것이 우선합니다. 입력 필터를 사용하면 새 에이전트로 전송되는 입력을 편집할 수 있습니다. 자세한 내용은 `Handoff.input_filter`의 문서를 참고하세요. 서버 관리형 대화(`conversation_id`, `previous_response_id` 또는 `auto_previous_response_id`)는 핸드오프 입력 필터를 지원하지 않습니다.

#### `nest_handoff_history` {#agents.run_config.RunConfig.nest_handoff_history}

`class-attribute` `instance-attribute`

```python
nest_handoff_history: bool = False
```

옵트인 베타: 손실 없는 메시지 항목을 원래 위치에 유지하면서 이전 실행 기록을 순서가 있는 어시스턴트 요약 구간으로 압축합니다. 중첩 핸드오프를 안정화하는 동안에는 기본적으로 비활성화되어 있습니다. 압축된 대화록 동작을 활성화하려면 True로 설정하세요. 중첩은 민감한 데이터를 제거하지 않습니다. 도구 인수와 출력이 요약 텍스트에 남을 수 있습니다. 이 설정이 True인 경우에도 명시적인 `Handoff.input_filter` 또는 `RunConfig.handoff_input_filter`는 자동 중첩을 대체합니다. 기록을 필터링하고 중첩하려면 사용자 정의 필터가 `agents.handoffs.nest_handoff_history`를 직접 호출해야 합니다. 그 호출 전에 `input_history`, `pre_handoff_items`, `new_items`를 정제하거나, 반환된 `input_history`를 정제하세요. 이 헬퍼는 중첩된 기록을 만들 때 기존 `input_items` 재정의를 무시합니다. 서버 관리형 대화(`conversation_id`, `previous_response_id` 또는 `auto_previous_response_id`)는 경고와 함께 이 동작을 자동으로 비활성화합니다.

#### `handoff_history_mapper` {#agents.run_config.RunConfig.handoff_history_mapper}

`class-attribute` `instance-attribute`

```python
handoff_history_mapper: HandoffHistoryMapper | None = None
```

정규화된 대화록(기록 + 핸드오프 항목)을 받아 다음 에이전트에 전달할 입력 기록을 반환하는 선택적 함수입니다. `None`으로 두면 러너는 손실 없는 메시지 항목 주위에 순서가 있는 요약 구간을 사용합니다. 제공하면 함수의 반환값이 그대로 입력 기록으로 사용됩니다. 이 함수는 `nest_handoff_history`가 True일 때만 실행됩니다.

#### `input_guardrails` {#agents.run_config.RunConfig.input_guardrails}

`class-attribute` `instance-attribute`

```python
input_guardrails: list[InputGuardrail[Any]] | None = None
```

최초 실행 입력에 대해 실행할 입력 가드레일의 리스트입니다.

#### `output_guardrails` {#agents.run_config.RunConfig.output_guardrails}

`class-attribute` `instance-attribute`

```python
output_guardrails: list[OutputGuardrail[Any]] | None = None
```

실행의 최종 출력에 대해 실행할 출력 가드레일의 리스트입니다.

#### `tracing_disabled` {#agents.run_config.RunConfig.tracing_disabled}

`class-attribute` `instance-attribute`

```python
tracing_disabled: bool = False
```

에이전트 실행에 대한 추적의 비활성화 여부입니다. 비활성화하면 에이전트 실행을 추적하지 않습니다.

#### `tracing` {#agents.run_config.RunConfig.tracing}

`class-attribute` `instance-attribute`

```python
tracing: TracingConfig | None = None
```

이 실행의 추적 구성입니다.

#### `trace_include_sensitive_data` {#agents.run_config.RunConfig.trace_include_sensitive_data}

`class-attribute` `instance-attribute`

```python
trace_include_sensitive_data: bool = field(default_factory=_default_trace_include_sensitive_data)
```

잠재적으로 민감한 데이터(예: 도구 호출 또는 LLM 생성의 입력/출력)를 트레이스에 포함할지 여부입니다. False이면 이러한 이벤트에 대한 스팬은 여전히 생성되지만 민감한 데이터는 포함되지 않습니다.

#### `workflow_name` {#agents.run_config.RunConfig.workflow_name}

`class-attribute` `instance-attribute`

```python
workflow_name: str = 'Agent workflow'
```

추적에 사용되는 실행의 이름입니다. "Code generation workflow" 또는 "Customer support agent"처럼 실행의 논리적인 이름이어야 합니다.

#### `trace_id` {#agents.run_config.RunConfig.trace_id}

`class-attribute` `instance-attribute`

```python
trace_id: str | None = None
```

추적에 사용할 사용자 정의 트레이스 ID입니다. 제공하지 않으면 새 트레이스 ID를 생성합니다.

#### `group_id` {#agents.run_config.RunConfig.group_id}

`class-attribute` `instance-attribute`

```python
group_id: str | None = None
```

동일한 대화 또는 프로세스의 여러 트레이스를 연결하기 위해 추적에 사용할 그룹화 식별자입니다. 예를 들어 채팅 스레드 ID를 사용할 수 있습니다.

#### `trace_metadata` {#agents.run_config.RunConfig.trace_metadata}

`class-attribute` `instance-attribute`

```python
trace_metadata: dict[str, Any] | None = None
```

트레이스에 포함할 추가 메타데이터의 선택적 딕셔너리입니다.

#### `session_input_callback` {#agents.run_config.RunConfig.session_input_callback}

`class-attribute` `instance-attribute`

```python
session_input_callback: SessionInputCallback | None = None
```

새 입력이 제공될 때 세션 기록을 처리하는 방법을 정의합니다.

- `None`(기본값): 새 입력이 세션 기록에 추가됩니다.
- `SessionInputCallback`: 기록과 새 입력을 받아 원하는 결합된 항목 리스트를 반환하는 사용자 정의 함수입니다.

#### `call_model_input_filter` {#agents.run_config.RunConfig.call_model_input_filter}

`class-attribute` `instance-attribute`

```python
call_model_input_filter: CallModelInputFilter | None = None
```

모델을 호출하기 직전에 호출되는 선택적 콜백입니다. 현재 에이전트, 컨텍스트, 모델 입력(instructions 및 입력 항목)을 받으며, 모델 호출에 사용할 (수정되었을 수 있는) `ModelInputData`를 반환해야 합니다.

이를 통해 모델로 전송되는 입력을 편집할 수 있습니다. 예를 들어 토큰 제한 안에 머물도록 할 수 있습니다. 또한 입력에 시스템 프롬프트를 추가하는 데 사용할 수도 있습니다.

#### `tool_error_formatter` {#agents.run_config.RunConfig.tool_error_formatter}

`class-attribute` `instance-attribute`

```python
tool_error_formatter: ToolErrorFormatter | None = None
```

모델에 반환되는 도구 오류 메시지의 형식을 지정하는 선택적 콜백입니다.

``None``을 반환하면 SDK 기본 메시지를 사용합니다.

일반적인 함수 도구 예외의 경우, 이 콜백은 도구가 암시적인 기본 실패 핸들러를 사용할 때만 적용됩니다. ``None``(오류 전파)을 포함한 명시적인 도구별 핸들러가 우선합니다. ``Agent.as_tool()``과 로컬 MCP 팩토리로 만든 도구는 기존 ``failure_error_function`` 정책을 유지하며, 이 콜백은 그 예외의 형식을 지정하지 않습니다. 타임아웃, 취소, 스키마 기반 프로그램 호출 실패는 기존 정책을 유지합니다. 콜백이 실패하면 기본 메시지를 사용합니다. 반환된 메시지는 모델 입력, 기록, 트레이스에 들어갈 수 있으므로 애플리케이션이 승인한 세부 정보만 반환하세요.

#### `session_settings` {#agents.run_config.RunConfig.session_settings}

`class-attribute` `instance-attribute`

```python
session_settings: SessionSettings | None = None
```

세션 설정을 구성합니다. null이 아닌 값은 세션의 기본 설정을 재정의합니다. 가져올 항목 수와 같은 세션 동작을 제어하는 데 사용됩니다.

#### `reasoning_item_id_policy` {#agents.run_config.RunConfig.reasoning_item_id_policy}

`class-attribute` `instance-attribute`

```python
reasoning_item_id_policy: ReasoningItemIdPolicy | None = None
```

추론 항목을 다음 턴의 모델 입력으로 변환하는 방식을 제어합니다.

- ``None`` / ``"preserve"``는 추론 항목 ID를 그대로 유지합니다.
- ``"omit"``은 러너가 만든 모델 입력에서 추론 항목 ID를 제거합니다.

#### `sandbox` {#agents.run_config.RunConfig.sandbox}

`class-attribute` `instance-attribute`

```python
sandbox: SandboxRunConfig | None = None
```

`SandboxAgent` 실행을 위한 선택적 샌드박스 런타임 구성입니다.

#### `tool_execution` {#agents.run_config.RunConfig.tool_execution}

`class-attribute` `instance-attribute`

```python
tool_execution: ToolExecutionConfig | None = None
```

로컬 도구 호출을 위한 선택적 SDK 측 실행 설정입니다.

#### `tool_not_found_behavior` {#agents.run_config.RunConfig.tool_not_found_behavior}

`class-attribute` `instance-attribute`

```python
tool_not_found_behavior: ToolNotFoundBehavior = 'raise_error'
```

모델이 내보낸 해석되지 않은 함수 도구 호출을 제어합니다.

- ``"raise_error"``는 기본 동작을 유지하며 ``ModelBehaviorError``를 발생시킵니다.
- ``"return_error_to_model"``은 모델이 볼 수 있는 ``function_call_output`` 오류를 반환하고 실행을 계속하게 합니다.

#### `tool_name_collision_policy` {#agents.run_config.RunConfig.tool_name_collision_policy}

`class-attribute` `instance-attribute`

```python
tool_name_collision_policy: ToolNameCollisionPolicy = 'warn'
```

함수 도구 이름과 핸드오프 이름 사이의 충돌을 제어합니다.

- ``"warn"``은 조치 가능한 경고를 로그에 기록하고 현재 디스패치에서 우선하는 것만 노출합니다.
- ``"error"``는 모델을 호출하기 전에 ``UserError``를 발생시킵니다.

네임스페이스가 지정된 도구와 지연 로딩 도구에 대한 기존의 엄격한 검증은 변경되지 않습니다.

#### `output_guardrail_blocked_message` {#agents.run_config.RunConfig.output_guardrail_blocked_message}

`class-attribute` `instance-attribute`

```python
output_guardrail_blocked_message: str | OutputGuardrailBlockedMessageFormatter | None = None
```

출력 가드레일이 거부한 종료 도구 출력을 대신하여 유지되는, 데이터가 없는 자리표시자를 사용자 정의합니다.

비어 있지 않은 문자열 또는 안전한 실행 메타데이터를 받는 동기 포매터를 전달하세요. ``None``이나 유효하지 않은 값을 반환하거나 포매터에서 예외가 발생하면 SDK 기본값을 사용합니다. 거부된 출력과 가드레일의 ``output_info``는 포매터에 절대 전달되지 않습니다.

#### `run_handoff_input_guardrails` {#agents.run_config.RunConfig.run_handoff_input_guardrails}

`class-attribute` `instance-attribute`

```python
run_handoff_input_guardrails: bool = False
```

각 핸드오프 후 대상 에이전트의 첫 번째 모델 호출 전에 그 에이전트의 입력 가드레일을 실행합니다.

이러한 검사는 가드레일이 평소에 병렬로 실행되는 경우에도 차단 방식으로 동작합니다. 로컬 기록을 사용하면 핸드오프 및 모델 입력 필터를 거친 후의 대상 에이전트 입력을 봅니다. 새로운 ``auto_previous_response_id=True`` 체인에서는 이미 서버로 전송된 도구 결과를 포함하여 이 실행의 이전 항목도 봅니다. 실행 수준 입력 가드레일은 다시 실행되지 않습니다. 원본 에이전트의 도구, 핸드오프 콜백, 대상 설정은 이미 실행되었을 수 있습니다.

가드레일이 적용된 핸드오프는 ``conversation_id``를 사용하거나, ``previous_response_id``로 시작하거나, 서버 관리형 기록을 재개하는 경우 대상 에이전트의 첫 번째 모델 호출 전에 ``UserError``를 발생시킵니다. 체크포인트로는 응답 체인이 어디서 시작되었는지 확인할 수 없습니다. 일시 중지를 넘나드는 가드레일 적용 핸드오프에는 로컬 기록을 사용하세요. 러너는 또한 서버 항목 참조, 기록이나 입력에 대한 요청 재정의, 그리고 컨텍스트 재작성으로 최초 입력이 변경되었거나 중복 제거로 항목의 다른 버전이 버려진 서버 체인을 거부합니다. 서버 기록을 가져오지는 않습니다. 이 검사는 SDK 입력 항목을 대상으로 하며, 사용자 정의 모델이 제공할 수 있는 추가 컨텍스트는 대상으로 하지 않습니다.

처음부터, 그리고 재개할 때마다 동일한 구성을 전달하세요. RunState는 이 옵션이 필요하다는 사실만 기록합니다. 이를 활성화하지 않고 재개하면 러너는 계속하기 전에 ``UserError``를 발생시킵니다. 옵션을 활성화하고 동일한 상태로 다시 시도하세요. 중첩된 에이전트 도구의 경우, 상위 실행은 도구의 구성을 확인하고 승인된 배치를 디스패치하기 전에 활성 도구를 해석하기 위한 설정을 실행할 수 있습니다. 이 옵션을 서버 관리형 기록 및 ``call_model_input_filter``와 함께 사용하면 실행 전에 ``UserError``가 발생합니다. 수명 주기 훅은 관찰자로 취급하세요. 가드레일이 적용된 전환 중, 대상 에이전트의 첫 응답이 성공하기 전에 만들어진 체크포인트는 재개할 수 없습니다.

### `RunOptions` {#agents.run_config.RunOptions}

기반 클래스: `TypedDict`, `Generic[TContext]`

``AgentRunner`` 메서드의 인수입니다.

소스 코드: [`agents/run_config.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/run_config.py#L633-L661)

#### `context` {#agents.run_config.RunOptions.context}

`instance-attribute`

```python
context: NotRequired[TContext | None]
```

실행의 컨텍스트입니다.

#### `max_turns` {#agents.run_config.RunOptions.max_turns}

`instance-attribute`

```python
max_turns: NotRequired[int | None]
```

실행할 최대 턴 수입니다. 제한을 비활성화하려면 ``None``으로 설정하세요.

#### `hooks` {#agents.run_config.RunOptions.hooks}

`instance-attribute`

```python
hooks: NotRequired[RunHooks[TContext] | None]
```

실행의 수명 주기 훅입니다.

#### `run_config` {#agents.run_config.RunOptions.run_config}

`instance-attribute`

```python
run_config: NotRequired[RunConfig | dict[str, Any] | None]
```

실행 구성입니다.

#### `previous_response_id` {#agents.run_config.RunOptions.previous_response_id}

`instance-attribute`

```python
previous_response_id: NotRequired[str | None]
```

이전 응답의 ID입니다(있는 경우).

#### `auto_previous_response_id` {#agents.run_config.RunOptions.auto_previous_response_id}

`instance-attribute`

```python
auto_previous_response_id: NotRequired[bool]
```

첫 번째 턴에 대한 자동 응답 체이닝을 활성화합니다.

#### `conversation_id` {#agents.run_config.RunOptions.conversation_id}

`instance-attribute`

```python
conversation_id: NotRequired[str | None]
```

저장된 대화의 ID입니다(있는 경우).

#### `session` {#agents.run_config.RunOptions.session}

`instance-attribute`

```python
session: NotRequired[Session | None]
```

실행의 세션입니다.

#### `error_handlers` {#agents.run_config.RunOptions.error_handlers}

`instance-attribute`

```python
error_handlers: NotRequired[RunErrorHandlers[TContext] | None]
```

오류 종류를 키로 하는 오류 핸들러입니다.

