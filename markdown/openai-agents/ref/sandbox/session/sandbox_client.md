<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/session/sandbox_client/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Sandbox clients`

<a id="agents.sandbox.session.sandbox_client"></a>

### `BaseSandboxClient` {#agents.sandbox.session.sandbox_client.BaseSandboxClient}

기반 클래스: `abc.ABC`, `Generic[ClientOptionsT]`

소스 코드: [`agents/sandbox/session/sandbox_client.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_client.py#L109-L281)

#### `create` {#agents.sandbox.session.sandbox_client.BaseSandboxClient.create}

`abstractmethod` `async`

```python
create(
    *,
    snapshot: SnapshotSpec | SnapshotBase | None = None,
    manifest: Manifest | None = None,
    options: ClientOptionsT,
) -> SandboxSession
```

새 세션을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `snapshot` | `SnapshotSpec \| SnapshotBase \| None` | 세션의 스냅샷 인스턴스를 만드는 데 사용되는 스냅샷 또는 사양입니다. 생략하면 세션은 아무 작업도 하지 않는 스냅샷을 사용합니다. | `None` |
| `manifest` | `Manifest \| None` | 세션이 시작될 때 워크스페이스에 구체화할 선택적 매니페스트입니다. | `None` |
| `options` | `ClientOptionsT` | 샌드박스별 설정입니다. 예를 들어 Docker는 ``DockerSandboxClientOptions(image="...")``를 기대합니다. | *필수* |

반환값: `async with`로 진입하거나 `await session.aclose()`로 명시적으로 닫을 수 있는 `SandboxSession`입니다.

소스 코드: [`agents/sandbox/session/sandbox_client.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_client.py#L147-L167)

#### `delete` {#agents.sandbox.session.sandbox_client.BaseSandboxClient.delete}

`abstractmethod` `async`

```python
delete(session: SandboxSession) -> SandboxSession
```

세션을 삭제하고 샌드박스 리소스를 해제합니다.

소스 코드: [`agents/sandbox/session/sandbox_client.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_client.py#L169-L171)

#### `resume` {#agents.sandbox.session.sandbox_client.BaseSandboxClient.resume}

`abstractmethod` `async`

```python
resume(state: SandboxSessionState) -> SandboxSession
```

이전에 저장된 `SandboxSessionState`에서 소유 세션을 재개합니다.

제공자는 먼저 `state`가 식별하는 백엔드 샌드박스에 다시 연결을 시도해야 합니다. `delete()`가 호출되지 않은 채 프로세스/클라이언트가 비정상 종료된 경우를 포함하여 해당 리소스가 아직 존재하면, 반환된 세션은 동일한 백엔드 샌드박스를 대상으로 하고 나중에 이를 정리할 수 있어야 합니다.

원래 백엔드 샌드박스를 사용할 수 없는 경우, 제공자는 대체 샌드박스를 만들 수 있으며 `SandboxSession.start()` 중에 `state.snapshot`에서 그 워크스페이스를 채워야 합니다.

반환된 세션은 제공자 수명 주기를 소유합니다. 이미 실행 중인 샌드박스 세션을 재사용하려면 라이브 `session=`을 전달하세요.

소스 코드: [`agents/sandbox/session/sandbox_client.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_client.py#L173-L192)

#### `serialize_session_state` {#agents.sandbox.session.sandbox_client.BaseSandboxClient.serialize_session_state}

```python
serialize_session_state(state: SandboxSessionState) -> dict[str, object]
```

백엔드별 샌드박스 상태를 JSON 호환 페이로드로 직렬화합니다.

소스 코드: [`agents/sandbox/session/sandbox_client.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_client.py#L194-L218)

#### `deserialize_session_state` {#agents.sandbox.session.sandbox_client.BaseSandboxClient.deserialize_session_state}

`abstractmethod`

```python
deserialize_session_state(payload: dict[str, object]) -> SandboxSessionState
```

JSON 호환 페이로드에서 백엔드별 샌드박스 상태를 역직렬화합니다.

소스 코드: [`agents/sandbox/session/sandbox_client.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_client.py#L279-L281)

### `BaseSandboxClientOptions` {#agents.sandbox.session.sandbox_client.BaseSandboxClientOptions}

기반 클래스: `BaseModel`

JSON 왕복 변환이 필요한 샌드박스 클라이언트 옵션의 다형성 기본 클래스입니다.

소스 코드: [`agents/sandbox/session/sandbox_client.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_client.py#L29-L106)

