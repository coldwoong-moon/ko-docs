<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/capabilities/filesystem/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Filesystem`

<a id="agents.sandbox.capabilities.filesystem"></a>

### `Filesystem` {#agents.sandbox.capabilities.filesystem.Filesystem}

기반 클래스: `Capability`

소스 코드: [`agents/sandbox/capabilities/filesystem.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/filesystem.py#L27-L52)

#### `configure_tools` {#agents.sandbox.capabilities.filesystem.Filesystem.configure_tools}

`class-attribute` `instance-attribute`

```python
configure_tools: FilesystemToolConfigurator | None = Field(default=None, exclude=True)
```

번들로 제공되는 파일 시스템 도구를 사용자 정의하거나 대체할 수 있는 선택적 콜백입니다.

<a id="agents.sandbox.capabilities.capability.Capability.clone"></a>

#### `clone` {#agents.sandbox.capabilities.filesystem.Filesystem.clone}

```python
clone() -> Capability
```

이 기능의 실행별 사본을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L28-L33)

<a id="agents.sandbox.capabilities.capability.Capability.bind"></a>

#### `bind` {#agents.sandbox.capabilities.filesystem.Filesystem.bind}

```python
bind(session: BaseSandboxSession) -> None
```

라이브 세션을 이 플러그인에 바인딩합니다(기본적으로 아무 작업도 하지 않음).

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L35-L37)

<a id="agents.sandbox.capabilities.capability.Capability.bind_run_as"></a>

#### `bind_run_as` {#agents.sandbox.capabilities.filesystem.Filesystem.bind_run_as}

```python
bind_run_as(user: User | None) -> None
```

모델 대상 작업을 위한 샌드박스 사용자 정체성을 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L39-L41)

<a id="agents.sandbox.capabilities.capability.Capability.bind_workspace_scope"></a>

#### `bind_workspace_scope` {#agents.sandbox.capabilities.filesystem.Filesystem.bind_workspace_scope}

```python
bind_workspace_scope(scope: SandboxWorkspaceScope) -> None
```

이 실행에 대한 모델 대상의 불변 경로 범위를 바인딩합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L43-L45)

<a id="agents.sandbox.capabilities.capability.Capability.required_capability_types"></a>

#### `required_capability_types` {#agents.sandbox.capabilities.filesystem.Filesystem.required_capability_types}

```python
required_capability_types() -> set[str]
```

이 기능과 함께 있어야 하는 기능 타입을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L47-L49)

<a id="agents.sandbox.capabilities.capability.Capability.instructions"></a>

#### `instructions` {#agents.sandbox.capabilities.filesystem.Filesystem.instructions}

`async`

```python
instructions(manifest: Manifest) -> str | None
```

실행 준비 중에 추가되는 결정론적 instructions 조각을 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L57-L60)

<a id="agents.sandbox.capabilities.capability.Capability.sampling_params"></a>

#### `sampling_params` {#agents.sandbox.capabilities.filesystem.Filesystem.sampling_params}

```python
sampling_params(sampling_params: dict[str, Any]) -> dict[str, Any]
```

이 기능에 필요한 추가 모델 요청 매개변수를 반환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L62-L65)

<a id="agents.sandbox.capabilities.capability.Capability.process_context"></a>

#### `process_context` {#agents.sandbox.capabilities.filesystem.Filesystem.process_context}

```python
process_context(context: list[TResponseInputItem]) -> list[TResponseInputItem]
```

샘플링 전에 모델 입력 컨텍스트를 변환합니다.

소스 코드: [`agents/sandbox/capabilities/capability.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/capability.py#L67-L69)

### `FilesystemToolSet` {#agents.sandbox.capabilities.filesystem.FilesystemToolSet}

`dataclass`

파일 시스템 기능이 노출하는 도구의 변경 가능한 번들입니다.

소스 코드: [`agents/sandbox/capabilities/filesystem.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/capabilities/filesystem.py#L15-L21)

