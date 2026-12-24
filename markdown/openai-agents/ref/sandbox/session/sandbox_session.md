<!-- 원문: https://openai.github.io/openai-agents-python/ref/sandbox/session/sandbox_session/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `SandboxSession`

<a id="agents.sandbox.session.sandbox_session"></a>

### `SandboxSession` {#agents.sandbox.session.sandbox_session.SandboxSession}

기반 클래스: `BaseSandboxSession`

추적이 활성 상태일 때 샌드박스 작업을 감사 이벤트와 SDK 추적 스팬으로 감쌉니다.

소스 코드: [`agents/sandbox/session/sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/sandbox_session.py#L222-L766)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.supports_docker_volume_mounts"></a>

#### `supports_docker_volume_mounts` {#agents.sandbox.session.sandbox_session.SandboxSession.supports_docker_volume_mounts}

```python
supports_docker_volume_mounts() -> bool
```

이 백엔드가 매니페스트를 적용하기 전에 Docker 볼륨 마운트를 연결하는지 여부를 반환합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L439-L442)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.aclose"></a>

#### `aclose` {#agents.sandbox.session.sandbox_session.SandboxSession.aclose}

`async`

```python
aclose() -> None
```

``async with`` 외부에서 세션 정리 수명 주기를 실행합니다.

이는 ``__aexit__()``와 동일한, 세션이 소유한 정리를 수행합니다. ``stop()``을 통해 워크스페이스를 저장하거나 스냅샷을 만들고, ``shutdown()``을 통해 세션 리소스를 해체하고, 세션 범위 의존성을 닫습니다. 세션이 샌드박스 클라이언트에서 온 경우, Docker 컨테이너 제거나 임시 호스트 워크스페이스 삭제 같은 백엔드별 삭제를 위해 클라이언트의 ``delete()``를 별도로 호출하세요.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L482-L498)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.register_pre_stop_hook"></a>

#### `register_pre_stop_hook` {#agents.sandbox.session.sandbox_session.SandboxSession.register_pre_stop_hook}

```python
register_pre_stop_hook(hook: Callable[[], Awaitable[None]]) -> None
```

세션 워크스페이스가 저장되기 전에 한 번 실행할 비동기 훅을 등록합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L545-L553)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.run_pre_stop_hooks"></a>

#### `run_pre_stop_hooks` {#agents.sandbox.session.sandbox_session.SandboxSession.run_pre_stop_hooks}

`async`

```python
run_pre_stop_hooks() -> None
```

워크스페이스 저장 전에 등록된 중지 전 훅을 한 번 실행합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L555-L578)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.extract"></a>

#### `extract` {#agents.sandbox.session.sandbox_session.SandboxSession.extract}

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

#### `should_provision_manifest_accounts_on_resume` {#agents.sandbox.session.sandbox_session.SandboxSession.should_provision_manifest_accounts_on_resume}

```python
should_provision_manifest_accounts_on_resume() -> bool
```

재개 시 매니페스트가 관리하는 사용자와 그룹을 다시 프로비저닝해야 하는지 여부를 반환합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1483-L1486)

