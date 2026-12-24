<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/sandboxes/unix_local/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Unix local sandbox`

<a id="agents.sandbox.sandboxes.unix_local"></a>

### `UnixLocalSandboxClient` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxClient}

기반 클래스: `BaseSandboxClient[UnixLocalSandboxClientOptions | None]`

신뢰할 수 있는 개발 또는 외부에서 격리된 실행을 위한 로컬 호스트 세션을 만듭니다.

Linux 세션은 OS 수준의 명령 격리를 추가하지 않습니다. macOS 세션은 sandbox-exec를 통해 파일 시스템 제한을 적용하지만 네트워크 격리를 제공하지 않습니다. 별도의 워크스페이스와 호스트 환경 필터링은 OS 격리 경계를 형성하지 않습니다. 신뢰할 수 없는 입력의 영향을 받은 명령을 포함하여 신뢰할 수 없는 명령에는 적절하게 구성된 Docker 또는 호스티드 백엔드를 사용하거나 외부 격리를 제공하세요.

소스 코드: [`agents/sandbox/sandboxes/unix_local.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/unix_local.py#L1760-L1892)

<a id="agents.sandbox.session.sandbox_client.BaseSandboxClient.serialize_session_state"></a>

#### `serialize_session_state` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxClient.serialize_session_state}

```python
serialize_session_state(state: SandboxSessionState) -> dict[str, object]
```

백엔드별 샌드박스 상태를 JSON 호환 페이로드로 직렬화합니다.

소스 코드: [`agents/sandbox/session/sandbox_client.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_client.py#L194-L218)

#### `delete` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxClient.delete}

`async`

```python
delete(session: SandboxSession) -> SandboxSession
```

디스크에 있는 워크스페이스 디렉터리를 최선 노력 방식으로 정리합니다.

소스 코드: [`agents/sandbox/sandboxes/unix_local.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/unix_local.py#L1849-L1876)

### `UnixLocalSandboxClientOptions` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxClientOptions}

기반 클래스: `BaseSandboxClientOptions`

소스 코드: [`agents/sandbox/sandboxes/unix_local.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/unix_local.py#L298-L311)

### `UnixLocalSandboxSession` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSession}

기반 클래스: `BaseSandboxSession`

호스트에서 명령을 실행하고 호스트 파일 시스템을 워크스페이스로 사용하는(`self.state.manifest.root`를 루트로 함) Unix 전용 세션 구현입니다.

Linux에서 명령은 이 백엔드가 추가하는 OS 수준의 격리 없이 실행됩니다. macOS에서 명령은 sandbox-exec 파일 시스템 제한을 사용하며, 이는 네트워크 격리를 제공하지 않습니다. 워크스페이스 경로와 SDK 파일 API 보호 장치는 임의의 Linux 셸 명령을 격리하지 않습니다. 이 백엔드는 신뢰할 수 있는 로컬 실행이나 외부에서 제공되는 격리 안에서 사용하세요.

사용자 범위의 나열과 쓰기에는 시스템 python3와 그 표준 라이브러리에 대한 sudo 접근 권한이 필요합니다. 이러한 작업은 애플리케이션의 인터프리터나 가상 환경과 무관하게 Python 격리 모드에서 신뢰할 수 있는 파일 워커를 실행합니다.

소스 코드: [`agents/sandbox/sandboxes/unix_local.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/unix_local.py#L328-L1757)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.supports_docker_volume_mounts"></a>

#### `supports_docker_volume_mounts` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSession.supports_docker_volume_mounts}

```python
supports_docker_volume_mounts() -> bool
```

이 백엔드가 매니페스트를 적용하기 전에 Docker 볼륨 마운트를 연결하는지 여부를 반환합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L439-L442)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.aclose"></a>

#### `aclose` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSession.aclose}

`async`

```python
aclose() -> None
```

``async with`` 외부에서 세션 정리 수명 주기를 실행합니다.

이는 ``__aexit__()``와 동일한, 세션이 소유한 정리를 수행합니다. ``stop()``을 통해 워크스페이스를 저장하거나 스냅샷을 만들고, ``shutdown()``을 통해 세션 리소스를 해체하고, 세션 범위 의존성을 닫습니다. 세션이 샌드박스 클라이언트에서 온 경우, Docker 컨테이너 제거나 임시 호스트 워크스페이스 삭제 같은 백엔드별 삭제를 위해 클라이언트의 ``delete()``를 별도로 호출하세요.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L482-L498)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.register_pre_stop_hook"></a>

#### `register_pre_stop_hook` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSession.register_pre_stop_hook}

```python
register_pre_stop_hook(hook: Callable[[], Awaitable[None]]) -> None
```

세션 워크스페이스가 저장되기 전에 한 번 실행할 비동기 훅을 등록합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L545-L553)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.run_pre_stop_hooks"></a>

#### `run_pre_stop_hooks` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSession.run_pre_stop_hooks}

`async`

```python
run_pre_stop_hooks() -> None
```

워크스페이스 저장 전에 등록된 중지 전 훅을 한 번 실행합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L555-L578)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.register_persist_workspace_skip_path"></a>

#### `register_persist_workspace_skip_path` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSession.register_persist_workspace_skip_path}

```python
register_persist_workspace_skip_path(path: Path | str) -> Path
```

런타임이 만든 워크스페이스 경로를 이후의 워크스페이스 스냅샷에서 제외합니다.

생성된 마운트 구성이나 일시적인 싱크 출력처럼 지속적인 워크스페이스 상태의 일부가 아닌 세션 부수 효과에 이를 사용하세요.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L617-L642)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.exec"></a>

#### `exec` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSession.exec}

`async`

```python
exec(
    *command: str | Path,
    timeout: float | None = None,
    shell: bool | list[str] = True,
    user: str | User | None = None,
) -> ExecResult
```

세션 안에서 명령을 실행합니다.

:param command: 명령과 인수(문자열로 변환됨).

:param timeout: 선택적 실제 경과 시간 타임아웃(초).

:param shell: 이 명령을 셸에서 실행할지 여부. ``True``를 제공하면 ``sh -lc``를 접두사로 붙여 명령을 실행합니다. 리스트를 제공하여 사용자 정의 셸 접두사를 사용할 수 있습니다.

:returns: stdout/stderr와 종료 코드를 담은 ``ExecResult``.

:raises TimeoutError: 샌드박스가 `timeout` 안에 완료할 수 없는 경우.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L650-L672)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.read_bounded"></a>

#### `read_bounded` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSession.read_bounded}

`async`

```python
read_bounded(path: Path, *, max_bytes: int) -> bytes
```

최대 ``max_bytes`` 바이트의 접두 부분을 읽습니다.

세션 정체성과 ``read(path)``와 동일한 경로 범위를 사용합니다. 결과가 정확히 ``max_bytes`` 바이트라고 해서 EOF를 나타내는 것은 아닙니다. SDK가 제공하는 백엔드는 소스에서 가져오는 양을 제한합니다. 호환성을 위해 사용자 정의 백엔드는 ``read()``가 반환한 스트림을 소비하고 닫는 폴백을 상속합니다. 이 폴백은 ``read()``가 반환하기 전에 그 내부에서 가져온 데이터를 제한할 수 없습니다. 이를 보장하려면 ``_read_bounded``를 재정의하세요. 인코딩된 전송은 제한된 프레이밍 한도를 초과하는 응답을 거부할 수 있습니다. 실패 시 페이로드가 없는 ``WorkspaceArchiveReadError`` 진단 정보를 사용합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L949-L981)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.extract"></a>

#### `extract` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSession.extract}

`async`

```python
extract(
    path: Path | str,
    data: io.IOBase,
    *,
    compression_scheme: Literal['tar', 'zip'] | None = None,
    archive_limits: SandboxArchiveLimits | None = None,
) -> None
```

압축된 아카이브를 원격의 대상에 씁니다. 선택적으로 쓴 후 아카이브를 추출합니다.

:param path: 추출할 호스트 머신의 경로

:param data: 파일류 io 스트림.

:param compression_scheme: "tar" 또는 "zip". 제공하지 않으면 경로에서 추론하려고 시도합니다.

:param archive_limits: 선택적 호출별 아카이브 리소스 제한. 생략하면 세션 기본값이 사용됩니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1359-L1390)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.should_provision_manifest_accounts_on_resume"></a>

#### `should_provision_manifest_accounts_on_resume` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSession.should_provision_manifest_accounts_on_resume}

```python
should_provision_manifest_accounts_on_resume() -> bool
```

재개 시 매니페스트가 관리하는 사용자와 그룹을 다시 프로비저닝해야 하는지 여부를 반환합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1483-L1486)

### `UnixLocalSandboxSessionState` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSessionState}

기반 클래스: `SandboxSessionState`

소스 코드: [`agents/sandbox/sandboxes/unix_local.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/unix_local.py#L293-L295)

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.mount_authority_rebound"></a>

#### `mount_authority_rebound` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSessionState.mount_authority_rebound}

`property`

```python
mount_authority_rebound: bool
```

저장된 마운트 토폴로지가 신뢰할 수 있는 현재 구성에서 다시 바인딩되었는지 여부입니다.

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.__pydantic_init_subclass__"></a>

<a id="agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSessionState.__pydantic_init_subclass__"></a>

#### `__pydantic_init_subclass__`

`classmethod`

```python
__pydantic_init_subclass__(**kwargs: Any) -> None
```

모든 서브클래스를 ``type`` 필드 기본값으로 자동 등록합니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L70-L91)

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.parse"></a>

#### `parse` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSessionState.parse}

`classmethod`

```python
parse(payload: object) -> SandboxSessionState
```

*payload*를 올바른 등록된 서브클래스로 역직렬화합니다.

``SandboxSessionState`` 인스턴스(이미 서브클래스이면 그대로 반환하고, 순수한 기본 인스턴스이면 ``model_dump`` -> 레지스트리 조회를 통해 업그레이드) 또는 일반 ``dict``를 받습니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L93-L156)

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.model_validate_json"></a>

#### `model_validate_json` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSessionState.model_validate_json}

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

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.rebind_persisted_path_grants"></a>

#### `rebind_persisted_path_grants` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSessionState.rebind_persisted_path_grants}

```python
rebind_persisted_path_grants(
    trusted_manifest: Manifest | None,
) -> SandboxSessionState
```

저장된 경로 권한을 신뢰할 수 있는 현재 구성의 권한으로 대체합니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L258-L297)

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.rebind_persisted_mount_authority"></a>

#### `rebind_persisted_mount_authority` {#agents.sandbox.sandboxes.unix_local.UnixLocalSandboxSessionState.rebind_persisted_mount_authority}

```python
rebind_persisted_mount_authority(
    trusted_manifest: Manifest | None,
    *,
    provider_backend_id: str,
) -> SandboxSessionState
```

신뢰할 수 있는 현재 매니페스트가 정확히 일치하면 거기에서 가려진 마운트 권한을 복원합니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L299-L326)

