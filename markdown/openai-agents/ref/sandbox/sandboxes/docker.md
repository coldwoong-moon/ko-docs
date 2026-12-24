<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/sandboxes/docker/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Docker sandbox`

<a id="agents.sandbox.sandboxes.docker"></a>

### `DockerSandboxClient` {#agents.sandbox.sandboxes.docker.DockerSandboxClient}

기반 클래스: `BaseSandboxClient[DockerSandboxClientOptions]`

소스 코드: [`agents/sandbox/sandboxes/docker.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/docker.py#L1847-L2184)

<a id="agents.sandbox.session.sandbox_client.BaseSandboxClient.serialize_session_state"></a>

#### `serialize_session_state` {#agents.sandbox.sandboxes.docker.DockerSandboxClient.serialize_session_state}

```python
serialize_session_state(state: SandboxSessionState) -> dict[str, object]
```

백엔드별 샌드박스 상태를 JSON 호환 페이로드로 직렬화합니다.

소스 코드: [`agents/sandbox/session/sandbox_client.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_client.py#L194-L218)

### `DockerSandboxClientOptions` {#agents.sandbox.sandboxes.docker.DockerSandboxClientOptions}

기반 클래스: `BaseSandboxClientOptions`

소스 코드: [`agents/sandbox/sandboxes/docker.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/docker.py#L223-L253)

### `DockerSandboxSession` {#agents.sandbox.sandboxes.docker.DockerSandboxSession}

기반 클래스: `BaseSandboxSession`

소스 코드: [`agents/sandbox/sandboxes/docker.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/docker.py#L472-L1844)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.aclose"></a>

#### `aclose` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.aclose}

`async`

```python
aclose() -> None
```

``async with`` 외부에서 세션 정리 수명 주기를 실행합니다.

이는 ``__aexit__()``와 동일한, 세션이 소유한 정리를 수행합니다. ``stop()``을 통해 워크스페이스를 저장하거나 스냅샷을 만들고, ``shutdown()``을 통해 세션 리소스를 해체하고, 세션 범위 의존성을 닫습니다. 세션이 샌드박스 클라이언트에서 온 경우, Docker 컨테이너 제거나 임시 호스트 워크스페이스 삭제 같은 백엔드별 삭제를 위해 클라이언트의 ``delete()``를 별도로 호출하세요.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L482-L498)

#### `rm` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.rm}

`async`

```python
rm(
    path: Path | str,
    *,
    recursive: bool = False,
    user: str | User | None = None,
) -> None
```

구성된 경우 재귀적 제거에 라이브 호스트 측 권한을 사용합니다.

소스 코드: [`agents/sandbox/sandboxes/docker.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/docker.py#L524-L537)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.register_pre_stop_hook"></a>

#### `register_pre_stop_hook` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.register_pre_stop_hook}

```python
register_pre_stop_hook(hook: Callable[[], Awaitable[None]]) -> None
```

세션 워크스페이스가 저장되기 전에 한 번 실행할 비동기 훅을 등록합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L545-L553)

#### `supports_docker_volume_mounts` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.supports_docker_volume_mounts}

```python
supports_docker_volume_mounts() -> bool
```

Docker는 컨테이너를 만들 때 볼륨 드라이버 마운트를 연결합니다.

소스 코드: [`agents/sandbox/sandboxes/docker.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/docker.py#L547-L550)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.run_pre_stop_hooks"></a>

#### `run_pre_stop_hooks` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.run_pre_stop_hooks}

`async`

```python
run_pre_stop_hooks() -> None
```

워크스페이스 저장 전에 등록된 중지 전 훅을 한 번 실행합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L555-L578)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.register_persist_workspace_skip_path"></a>

#### `register_persist_workspace_skip_path` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.register_persist_workspace_skip_path}

```python
register_persist_workspace_skip_path(path: Path | str) -> Path
```

런타임이 만든 워크스페이스 경로를 이후의 워크스페이스 스냅샷에서 제외합니다.

생성된 마운트 구성이나 일시적인 싱크 출력처럼 지속적인 워크스페이스 상태의 일부가 아닌 세션 부수 효과에 이를 사용하세요.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L617-L642)

#### `exec` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.exec}

`async`

```python
exec(
    *command: str | Path,
    timeout: float | None = None,
    shell: bool | list[str] = True,
    user: str | User | None = None,
) -> ExecResult
```

명령을 실행하며, 기본 셸에서는 타임아웃 시 그룹 종료를 시도합니다.

프로세스 그룹을 벗어난 하위 프로세스는 워크스페이스를 계속 수정할 수 있습니다. 직접 명령과 사용자 정의 셸은 Docker의 기본 실행 의미 체계를 유지하며, 역시 타임아웃 후에도 계속될 수 있습니다. Docker는 모든 하위 프로세스가 중지되었는지 확인할 수 없으므로, 감독 프로세스가 종료되었더라도 ``ExecTimeoutError.context["termination_confirmed"]``는 false입니다. 보호된 마운트는 전체 컨텍스트를 가릴 수 있습니다.

소스 코드: [`agents/sandbox/sandboxes/docker.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/docker.py#L937-L959)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.read_bounded"></a>

#### `read_bounded` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.read_bounded}

`async`

```python
read_bounded(path: Path, *, max_bytes: int) -> bytes
```

최대 ``max_bytes`` 바이트의 접두 부분을 읽습니다.

세션 정체성과 ``read(path)``와 동일한 경로 범위를 사용합니다. 결과가 정확히 ``max_bytes`` 바이트라고 해서 EOF를 나타내는 것은 아닙니다. SDK가 제공하는 백엔드는 소스에서 가져오는 양을 제한합니다. 호환성을 위해 사용자 정의 백엔드는 ``read()``가 반환한 스트림을 소비하고 닫는 폴백을 상속합니다. 이 폴백은 ``read()``가 반환하기 전에 그 내부에서 가져온 데이터를 제한할 수 없습니다. 이를 보장하려면 ``_read_bounded``를 재정의하세요. 인코딩된 전송은 제한된 프레이밍 한도를 초과하는 응답을 거부할 수 있습니다. 실패 시 페이로드가 없는 ``WorkspaceArchiveReadError`` 진단 정보를 사용합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L949-L981)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.mv"></a>

#### `mv` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.mv}

`async`

```python
mv(
    source: Path | str,
    destination: Path | str,
    *,
    user: str | User | None = None,
) -> None
```

일반 파일 또는 심볼릭 링크의 이름을 바꾸며, 대상 항목이 있으면 대체합니다.

디렉터리와 특수 파일 소스는 지원되지 않으며 이동 전에 거부됩니다. 다른 워크스페이스 파일 API와 마찬가지로 호출자는 충돌하는 변경을 직렬화해야 합니다.

exec 폴백에는 ``mv -T``(GNU 또는 호환 도구)가 필요합니다. 이 옵션이 없는 도구는 소스를 이동하지 않고 실패합니다. 이를 대상 사전 검사로 대체하지 마세요. 그렇지 않으면 동시에 만들어진 디렉터리가 소스를 하위 항목으로 받을 수 있습니다.

이는 `exec`만 제공하는 백엔드를 위한 셸 폴백입니다. UnixLocal처럼 파일 시스템에 직접 접근할 수 있는 백엔드는 디스크립터 기준의 `os.rename`으로 이를 재정의하므로, 검증한 경로가 곧 이름을 바꾸는 항목이 됩니다.

:param source: 이동할 일반 파일 또는 심볼릭 링크.

:param destination: 이동할 대상 경로.

:param user: 이동을 수행할 선택적 샌드박스 사용자.

:raises ExecNonZeroError: 대상이 기존 디렉터리이거나 이동이 실패한 경우.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1241-L1281)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.same_file"></a>

#### `same_file` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.same_file}

`async`

```python
same_file(
    left: Path | str,
    right: Path | str,
    *,
    follow_symlinks: bool = True,
    user: str | User | None = None,
) -> bool
```

두 경로가 샌드박스 파일 시스템에서 같은 파일을 가리키는지 여부를 반환합니다.

이는 장치와 inode를 비교하는 `test -ef`를 통해 파일 시스템에 묻습니다. 문자열로는 다른 두 경로가 하나의 파일일 수 있습니다. 대소문자를 접는 파일 시스템은 `notes.txt`와 `Notes.txt`를 단일 항목으로 저장하고, APFS는 유니코드 정규화도 접으므로 악센트가 있는 한 이름의 NFC 표기와 NFD 표기도 단일 항목입니다. 어떤 문자열 비교로도 이에 답할 수 없으며, 세션을 구동하는 호스트도 마찬가지입니다. 호스트는 샌드박스가 실행되는 시스템과 다른 종류일 수 있기 때문입니다.

`test -ef`는 심볼릭 링크를 해석합니다. ``follow_symlinks=False``이면, 같은 심볼릭 링크를 가리키는 두 경로를 포함하여 어느 한쪽의 최종 항목이 심볼릭 링크인 경우 false를 반환합니다. 이 모드는 심볼릭 링크가 아닌 항목만 비교하며, apply-patch 소스를 제거하기 전에 사용됩니다.

이는 `exec`만 제공하는 백엔드를 위한 셸 폴백입니다. UnixLocal은 두 항목에 대한 디스크립터 기준의 `stat`으로 이를 재정의합니다.

:param left: 비교할 첫 번째 경로.

:param right: 비교할 두 번째 경로.

:param follow_symlinks: false이면 어느 한쪽의 최종 항목이 심볼릭 링크일 때 false를 반환합니다.

:param user: 비교를 수행할 선택적 샌드박스 사용자.

:returns: 두 경로가 같은 파일로 해석되면 True.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1283-L1333)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.mkdir"></a>

#### `mkdir` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.mkdir}

`async`

```python
mkdir(
    path: Path | str,
    *,
    parents: bool = False,
    user: str | User | None = None,
) -> None
```

디렉터리를 만듭니다.

:param path: 원격에 만들 디렉터리.

:param parents: true이면 없는 상위 디렉터리를 만듭니다.

:param user: 디렉터리를 만들 선택적 샌드박스 사용자.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1335-L1357)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.extract"></a>

#### `extract` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.extract}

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

#### `should_provision_manifest_accounts_on_resume` {#agents.sandbox.sandboxes.docker.DockerSandboxSession.should_provision_manifest_accounts_on_resume}

```python
should_provision_manifest_accounts_on_resume() -> bool
```

재개 시 매니페스트가 관리하는 사용자와 그룹을 다시 프로비저닝해야 하는지 여부를 반환합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1483-L1486)

### `DockerSandboxSessionState` {#agents.sandbox.sandboxes.docker.DockerSandboxSessionState}

기반 클래스: `SandboxSessionState`

소스 코드: [`agents/sandbox/sandboxes/docker.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/sandboxes/docker.py#L193-L220)

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.mount_authority_rebound"></a>

#### `mount_authority_rebound` {#agents.sandbox.sandboxes.docker.DockerSandboxSessionState.mount_authority_rebound}

`property`

```python
mount_authority_rebound: bool
```

저장된 마운트 토폴로지가 신뢰할 수 있는 현재 구성에서 다시 바인딩되었는지 여부입니다.

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.__pydantic_init_subclass__"></a>

<a id="agents.sandbox.sandboxes.docker.DockerSandboxSessionState.__pydantic_init_subclass__"></a>

#### `__pydantic_init_subclass__`

`classmethod`

```python
__pydantic_init_subclass__(**kwargs: Any) -> None
```

모든 서브클래스를 ``type`` 필드 기본값으로 자동 등록합니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L70-L91)

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.parse"></a>

#### `parse` {#agents.sandbox.sandboxes.docker.DockerSandboxSessionState.parse}

`classmethod`

```python
parse(payload: object) -> SandboxSessionState
```

*payload*를 올바른 등록된 서브클래스로 역직렬화합니다.

``SandboxSessionState`` 인스턴스(이미 서브클래스이면 그대로 반환하고, 순수한 기본 인스턴스이면 ``model_dump`` -> 레지스트리 조회를 통해 업그레이드) 또는 일반 ``dict``를 받습니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L93-L156)

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.model_validate_json"></a>

#### `model_validate_json` {#agents.sandbox.sandboxes.docker.DockerSandboxSessionState.model_validate_json}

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

#### `rebind_persisted_path_grants` {#agents.sandbox.sandboxes.docker.DockerSandboxSessionState.rebind_persisted_path_grants}

```python
rebind_persisted_path_grants(
    trusted_manifest: Manifest | None,
) -> SandboxSessionState
```

저장된 경로 권한을 신뢰할 수 있는 현재 구성의 권한으로 대체합니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L258-L297)

<a id="agents.sandbox.session.sandbox_session_state.SandboxSessionState.rebind_persisted_mount_authority"></a>

#### `rebind_persisted_mount_authority` {#agents.sandbox.sandboxes.docker.DockerSandboxSessionState.rebind_persisted_mount_authority}

```python
rebind_persisted_mount_authority(
    trusted_manifest: Manifest | None,
    *,
    provider_backend_id: str,
) -> SandboxSessionState
```

신뢰할 수 있는 현재 매니페스트가 정확히 일치하면 거기에서 가려진 마운트 권한을 복원합니다.

소스 코드: [`agents/sandbox/session/sandbox_session_state.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session_state.py#L299-L326)

