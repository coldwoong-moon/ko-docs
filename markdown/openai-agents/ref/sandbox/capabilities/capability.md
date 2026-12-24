<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/capabilities/capability/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Capability`

<a id="agents.sandbox.capabilities.capability"></a>

### `Capability` {#agents.sandbox.capabilities.capability.Capability}

기반 클래스: `BaseModel`

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L16-L69)

#### `clone` {#agents.sandbox.capabilities.capability.Capability.clone}

```python
clone() -> Capability
```

이 기능의 실행별 사본을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L28-L33)

#### `bind` {#agents.sandbox.capabilities.capability.Capability.bind}

```python
bind(session: BaseSandboxSession) -> None
```

라이브 세션을 이 플러그인에 바인딩합니다(기본적으로 아무 작업도 하지 않음).

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L35-L37)

#### `bind_run_as` {#agents.sandbox.capabilities.capability.Capability.bind_run_as}

```python
bind_run_as(user: User | None) -> None
```

모델 대상 작업을 위한 샌드박스 사용자 정체성을 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L39-L41)

#### `bind_workspace_scope` {#agents.sandbox.capabilities.capability.Capability.bind_workspace_scope}

```python
bind_workspace_scope(scope: SandboxWorkspaceScope) -> None
```

이 실행에 대한 모델 대상의 불변 경로 범위를 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L43-L45)

#### `required_capability_types` {#agents.sandbox.capabilities.capability.Capability.required_capability_types}

```python
required_capability_types() -> set[str]
```

이 기능과 함께 있어야 하는 기능 타입을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L47-L49)

#### `instructions` {#agents.sandbox.capabilities.capability.Capability.instructions}

`async`

```python
instructions(manifest: Manifest) -> str | None
```

실행 준비 중에 추가되는 결정론적 instructions 조각을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L57-L60)

#### `sampling_params` {#agents.sandbox.capabilities.capability.Capability.sampling_params}

```python
sampling_params(sampling_params: dict[str, Any]) -> dict[str, Any]
```

이 기능에 필요한 추가 모델 요청 매개변수를 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L62-L65)

#### `process_context` {#agents.sandbox.capabilities.capability.Capability.process_context}

```python
process_context(context: list[TResponseInputItem]) -> list[TResponseInputItem]
```

샘플링 전에 모델 입력 컨텍스트를 변환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L67-L69)

