<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/capabilities/skills/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Skills`

<a id="agents.sandbox.capabilities.skills"></a>

### `Skills` {#agents.sandbox.capabilities.skills.Skills}

기반 클래스: `Capability`

샌드박스 안의 Codex 자동 검색 루트에 스킬을 마운트합니다.

소스 코드: [`agents/sandbox/capabilities/skills.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/skills.py#L637-L1058)

<a id="agents.sandbox.capabilities.capability.Capability.clone"></a>

#### `clone` {#agents.sandbox.capabilities.skills.Skills.clone}

```python
clone() -> Capability
```

이 기능의 실행별 사본을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L28-L33)

<a id="agents.sandbox.capabilities.capability.Capability.bind_run_as"></a>

#### `bind_run_as` {#agents.sandbox.capabilities.skills.Skills.bind_run_as}

```python
bind_run_as(user: User | None) -> None
```

모델 대상 작업을 위한 샌드박스 사용자 정체성을 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L39-L41)

<a id="agents.sandbox.capabilities.capability.Capability.bind_workspace_scope"></a>

#### `bind_workspace_scope` {#agents.sandbox.capabilities.skills.Skills.bind_workspace_scope}

```python
bind_workspace_scope(scope: SandboxWorkspaceScope) -> None
```

이 실행에 대한 모델 대상의 불변 경로 범위를 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L43-L45)

<a id="agents.sandbox.capabilities.capability.Capability.required_capability_types"></a>

#### `required_capability_types` {#agents.sandbox.capabilities.skills.Skills.required_capability_types}

```python
required_capability_types() -> set[str]
```

이 기능과 함께 있어야 하는 기능 타입을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L47-L49)

<a id="agents.sandbox.capabilities.capability.Capability.sampling_params"></a>

#### `sampling_params` {#agents.sandbox.capabilities.skills.Skills.sampling_params}

```python
sampling_params(sampling_params: dict[str, Any]) -> dict[str, Any]
```

이 기능에 필요한 추가 모델 요청 매개변수를 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L62-L65)

<a id="agents.sandbox.capabilities.capability.Capability.process_context"></a>

#### `process_context` {#agents.sandbox.capabilities.skills.Skills.process_context}

```python
process_context(context: list[TResponseInputItem]) -> list[TResponseInputItem]
```

샘플링 전에 모델 입력 컨텍스트를 변환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L67-L69)

### `Skill` {#agents.sandbox.capabilities.skills.Skill}

기반 클래스: `BaseModel`

소스 코드: [`agents/sandbox/capabilities/skills.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/skills.py#L542-L634)

### `SkillMetadata` {#agents.sandbox.capabilities.skills.SkillMetadata}

`dataclass`

instructions로 렌더링할 수 있는 스킬의 인덱싱된 메타데이터입니다.

소스 코드: [`agents/sandbox/capabilities/skills.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/skills.py#L127-L133)

### `LazySkillSource` {#agents.sandbox.capabilities.skills.LazySkillSource}

기반 클래스: `BaseModel`, `abc.ABC`

스킬 메타데이터와 온디맨드 스킬 구체화의 소스입니다.

소스 코드: [`agents/sandbox/capabilities/skills.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/skills.py#L136-L155)

### `LocalDirLazySkillSource` {#agents.sandbox.capabilities.skills.LocalDirLazySkillSource}

기반 클래스: `LazySkillSource`

호스트 파일 시스템의 로컬 디렉터리에서 스킬을 지연 로드합니다.

소스 코드: [`agents/sandbox/capabilities/skills.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/skills.py#L158-L293)

