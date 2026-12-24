<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/capabilities/memory/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Memory`

<a id="agents.sandbox.capabilities.memory"></a>

### `Memory` {#agents.sandbox.capabilities.memory.Memory}

기반 클래스: `Capability`

에이전트를 위한 샌드박스 메모리 아티팩트를 읽고 생성합니다.

메모리 읽기에는 `Shell`이 필요합니다. 라이브 업데이트가 활성화된 경우에는 `Filesystem`이 필요합니다.

소스 코드: [`agents/sandbox/capabilities/memory.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/memory.py#L20-L91)

#### `layout` {#agents.sandbox.capabilities.memory.Memory.layout}

`class-attribute` `instance-attribute`

```python
layout: MemoryLayoutConfig = Field(default_factory=MemoryLayoutConfig)
```

롤아웃 파일과 메모리 파일에 사용되는 파일 시스템 레이아웃입니다.

#### `read` {#agents.sandbox.capabilities.memory.Memory.read}

`class-attribute` `instance-attribute`

```python
read: MemoryReadConfig | None = Field(default_factory=MemoryReadConfig)
```

읽기 측 구성입니다. 메모리 읽기를 비활성화하려면 `None`으로 설정하세요.

#### `generate` {#agents.sandbox.capabilities.memory.Memory.generate}

`class-attribute` `instance-attribute`

```python
generate: MemoryGenerateConfig | None = Field(default_factory=MemoryGenerateConfig)
```

생성 구성입니다. 백그라운드 메모리 생성을 비활성화하려면 `None`으로 설정하세요.

#### `clone` {#agents.sandbox.capabilities.memory.Memory.clone}

```python
clone() -> Memory
```

상태를 가진 메모리 모델 객체를 깊은 복사하지 않고 실행별 사본을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/memory.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/memory.py#L34-L36)

<a id="agents.sandbox.capabilities.capability.Capability.bind"></a>

#### `bind` {#agents.sandbox.capabilities.memory.Memory.bind}

```python
bind(session: BaseSandboxSession) -> None
```

라이브 세션을 이 플러그인에 바인딩합니다(기본적으로 아무 작업도 하지 않음).

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L35-L37)

<a id="agents.sandbox.capabilities.capability.Capability.bind_run_as"></a>

#### `bind_run_as` {#agents.sandbox.capabilities.memory.Memory.bind_run_as}

```python
bind_run_as(user: User | None) -> None
```

모델 대상 작업을 위한 샌드박스 사용자 정체성을 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L39-L41)

<a id="agents.sandbox.capabilities.capability.Capability.bind_workspace_scope"></a>

#### `bind_workspace_scope` {#agents.sandbox.capabilities.memory.Memory.bind_workspace_scope}

```python
bind_workspace_scope(scope: SandboxWorkspaceScope) -> None
```

이 실행에 대한 모델 대상의 불변 경로 범위를 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L43-L45)

<a id="agents.sandbox.capabilities.capability.Capability.sampling_params"></a>

#### `sampling_params` {#agents.sandbox.capabilities.memory.Memory.sampling_params}

```python
sampling_params(sampling_params: dict[str, Any]) -> dict[str, Any]
```

이 기능에 필요한 추가 모델 요청 매개변수를 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L62-L65)

<a id="agents.sandbox.capabilities.capability.Capability.process_context"></a>

#### `process_context` {#agents.sandbox.capabilities.memory.Memory.process_context}

```python
process_context(context: list[TResponseInputItem]) -> list[TResponseInputItem]
```

샘플링 전에 모델 입력 컨텍스트를 변환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L67-L69)

