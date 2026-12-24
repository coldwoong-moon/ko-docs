<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/session/sandbox_session_state/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `SandboxSessionState`

<a id="agents.sandbox.session.sandbox_session_state"></a>

### `SandboxSessionState` {#agents.sandbox.session.sandbox_session_state.SandboxSessionState}

기반 클래스: `BaseModel`

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L30-L491)

#### `mount_authority_rebound` {#agents.sandbox.session.sandbox_session_state.SandboxSessionState.mount_authority_rebound}

`property`

```python
mount_authority_rebound: bool
```

저장된 마운트 토폴로지가 신뢰할 수 있는 현재 구성에서 다시 바인딩되었는지 여부입니다.

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.__pydantic_init_subclass__"></a>

#### `__pydantic_init_subclass__`

`classmethod`

```python
__pydantic_init_subclass__(**kwargs: Any) -> None
```

모든 서브클래스를 ``type`` 필드 기본값으로 자동 등록합니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L70-L91)

#### `parse` {#agents.sandbox.session.sandbox_session_state.SandboxSessionState.parse}

`classmethod`

```python
parse(payload: object) -> SandboxSessionState
```

*payload*를 올바른 등록된 서브클래스로 역직렬화합니다.

``SandboxSessionState`` 인스턴스(이미 서브클래스이면 그대로 반환하고, 순수한 기본 인스턴스이면 ``model_dump`` -> 레지스트리 조회를 통해 업그레이드) 또는 일반 ``dict``를 받습니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L93-L156)

#### `model_validate_json` {#agents.sandbox.session.sandbox_session_state.SandboxSessionState.model_validate_json}

`classmethod`

```python
model_validate_json(
    json_data: str | bytes | bytearray,
    *,
    strict: bool | None = None,
    extra: Literal['allow', 'ignore', 'forbid'] | None = None,
    context: Any | None = None,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> Self
```

잘못된 형식의 입력을 공개 오류에 남기지 않고 JSON을 검증합니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L158-L217)

#### `rebind_persisted_path_grants` {#agents.sandbox.session.sandbox_session_state.SandboxSessionState.rebind_persisted_path_grants}

```python
rebind_persisted_path_grants(
    trusted_manifest: Manifest | None,
) -> SandboxSessionState
```

저장된 경로 권한을 신뢰할 수 있는 현재 구성의 권한으로 대체합니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L258-L297)

#### `rebind_persisted_mount_authority` {#agents.sandbox.session.sandbox_session_state.SandboxSessionState.rebind_persisted_mount_authority}

```python
rebind_persisted_mount_authority(
    trusted_manifest: Manifest | None,
    *,
    provider_backend_id: str,
) -> SandboxSessionState
```

신뢰할 수 있는 현재 매니페스트가 정확히 일치하면 거기에서 가려진 마운트 권한을 복원합니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L299-L326)

