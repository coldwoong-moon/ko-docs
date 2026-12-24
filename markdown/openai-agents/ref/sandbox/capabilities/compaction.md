<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/capabilities/compaction/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Compaction`

<a id="agents.sandbox.capabilities.compaction"></a>

### `Compaction` {#agents.sandbox.capabilities.compaction.Compaction}

기반 클래스: `Capability`

소스 코드: [`agents/sandbox/capabilities/compaction.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/compaction.py#L174-L237)

<a id="agents.sandbox.capabilities.capability.Capability.clone"></a>

#### `clone` {#agents.sandbox.capabilities.compaction.Compaction.clone}

```python
clone() -> Capability
```

이 기능의 실행별 사본을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L28-L33)

<a id="agents.sandbox.capabilities.capability.Capability.bind"></a>

#### `bind` {#agents.sandbox.capabilities.compaction.Compaction.bind}

```python
bind(session: BaseSandboxSession) -> None
```

라이브 세션을 이 플러그인에 바인딩합니다(기본적으로 아무 작업도 하지 않음).

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L35-L37)

<a id="agents.sandbox.capabilities.capability.Capability.bind_run_as"></a>

#### `bind_run_as` {#agents.sandbox.capabilities.compaction.Compaction.bind_run_as}

```python
bind_run_as(user: User | None) -> None
```

모델 대상 작업을 위한 샌드박스 사용자 정체성을 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L39-L41)

<a id="agents.sandbox.capabilities.capability.Capability.bind_workspace_scope"></a>

#### `bind_workspace_scope` {#agents.sandbox.capabilities.compaction.Compaction.bind_workspace_scope}

```python
bind_workspace_scope(scope: SandboxWorkspaceScope) -> None
```

이 실행에 대한 모델 대상의 불변 경로 범위를 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L43-L45)

<a id="agents.sandbox.capabilities.capability.Capability.required_capability_types"></a>

#### `required_capability_types` {#agents.sandbox.capabilities.compaction.Compaction.required_capability_types}

```python
required_capability_types() -> set[str]
```

이 기능과 함께 있어야 하는 기능 타입을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L47-L49)

<a id="agents.sandbox.capabilities.capability.Capability.instructions"></a>

#### `instructions` {#agents.sandbox.capabilities.compaction.Compaction.instructions}

`async`

```python
instructions(manifest: Manifest) -> str | None
```

실행 준비 중에 추가되는 결정론적 instructions 조각을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L57-L60)

#### `process_context` {#agents.sandbox.capabilities.compaction.Compaction.process_context}

```python
process_context(context: list[TResponseInputItem]) -> list[TResponseInputItem]
```

압축 항목을 받으면 그 이전의 컨텍스트를 잘라냅니다.

소스 코드: [`agents/sandbox/capabilities/compaction.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/compaction.py#L222-L237)

### `CompactionModelInfo` {#agents.sandbox.capabilities.compaction.CompactionModelInfo}

기반 클래스: `BaseModel`

소스 코드: [`agents/sandbox/capabilities/compaction.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/compaction.py#L130-L145)

### `CompactionPolicy` {#agents.sandbox.capabilities.compaction.CompactionPolicy}

기반 클래스: `BaseModel`, `abc.ABC`

소스 코드: [`agents/sandbox/capabilities/compaction.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/compaction.py#L148-L152)

### `DynamicCompactionPolicy` {#agents.sandbox.capabilities.compaction.DynamicCompactionPolicy}

기반 클래스: `CompactionPolicy`

소스 코드: [`agents/sandbox/capabilities/compaction.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/compaction.py#L164-L171)

### `StaticCompactionPolicy` {#agents.sandbox.capabilities.compaction.StaticCompactionPolicy}

기반 클래스: `CompactionPolicy`

소스 코드: [`agents/sandbox/capabilities/compaction.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/compaction.py#L155-L161)

