<!-- 원문: https://openai.github.io/openai-agents-python/ref/testing/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Testing`

<a id="agents.testing"></a>

Agents SDK 워크플로를 위한 결정론적 테스트 더블입니다.

<a id="agents.testing.sandbox.SandboxScriptError"></a>

### `SandboxScriptError` {#agents.testing.SandboxScriptError}

기반 클래스: `Exception`

유효하지 않거나 완전히 소비되지 않은 샌드박스 스크립트의 기본 예외입니다.

소스 코드: [`agents/testing/sandbox.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/sandbox.py#L58-L59)

<a id="agents.testing.sandbox.InvalidSandboxStep"></a>

### `InvalidSandboxStep` {#agents.testing.InvalidSandboxStep}

기반 클래스: `SandboxScriptError`

팩토리 생성 시점에 샌드박스 단계가 유효하지 않을 때 발생합니다.

소스 코드: [`agents/testing/sandbox.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/sandbox.py#L62-L76)

<a id="agents.testing.sandbox.UnexpectedSandboxCall"></a>

### `UnexpectedSandboxCall` {#agents.testing.UnexpectedSandboxCall}

기반 클래스: `SandboxScriptError`

호출이 구성된 다음 샌드박스 단계와 일치하지 않을 때 발생합니다.

소스 코드: [`agents/testing/sandbox.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/sandbox.py#L79-L96)

<a id="agents.testing.model.ModelScriptError"></a>

### `ModelScriptError` {#agents.testing.ModelScriptError}

기반 클래스: `Exception`

유효하지 않거나 완전히 소비되지 않은 모델 스크립트의 기본 예외입니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L91-L92)

<a id="agents.testing.sandbox.SandboxCallMatcherError"></a>

### `SandboxCallMatcherError` {#agents.testing.SandboxCallMatcherError}

기반 클래스: `SandboxScriptError`

샌드박스 단계 매처가 호출을 거부할 때 발생합니다.

소스 코드: [`agents/testing/sandbox.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/sandbox.py#L99-L106)

<a id="agents.testing.model.InvalidModelStep"></a>

### `InvalidModelStep` {#agents.testing.InvalidModelStep}

기반 클래스: `ModelScriptError`

모델 단계가 스크립트 큐에 들어가기 전에 유효하지 않을 때 발생합니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L106-L118)

<a id="agents.testing.sandbox.UnconsumedSandboxSteps"></a>

### `UnconsumedSandboxSteps` {#agents.testing.UnconsumedSandboxSteps}

기반 클래스: `SandboxScriptError`

구성된 샌드박스 단계가 소비되지 않고 남아 있을 때 발생합니다.

소스 코드: [`agents/testing/sandbox.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/sandbox.py#L109-L121)

<a id="agents.testing.model.UnexpectedModelCall"></a>

### `UnexpectedModelCall` {#agents.testing.UnexpectedModelCall}

기반 클래스: `ModelScriptError`

구성된 모든 단계가 소비된 후 모델이 호출될 때 발생합니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L121-L127)

<a id="agents.testing.sandbox.SandboxCall"></a>

### `SandboxCall` {#agents.testing.SandboxCall}

`dataclass`

호출 시점의 분리된 샌드박스 호출 스냅샷입니다.

소스 코드: [`agents/testing/sandbox.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/sandbox.py#L124-L131)

<a id="agents.testing.model.UnconsumedModelSteps"></a>

### `UnconsumedModelSteps` {#agents.testing.UnconsumedModelSteps}

기반 클래스: `ModelScriptError`

구성된 모든 단계를 소비하기 전에 테스트가 끝날 때 발생합니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L130-L135)

<a id="agents.testing.model.ModelCall"></a>

### `ModelCall` {#agents.testing.ModelCall}

`dataclass`

제공자 중립적인 ``Model`` 경계에서 기록된 호출입니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L138-L152)

<a id="agents.testing.sandbox.SandboxStepSpec"></a>

### `SandboxStepSpec` {#agents.testing.SandboxStepSpec}

기반 클래스: `TypedDict`

스크립트로 작성된 하나의 FIFO 샌드박스 호출의 딕셔너리 형식입니다.

소스 코드: [`agents/testing/sandbox.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/sandbox.py#L138-L145)

<a id="agents.testing.model.ModelStep"></a>

### `ModelStep` {#agents.testing.ModelStep}

`dataclass`

하나의 결정론적 모델 호출 결과입니다.

``output``은 정규화된 SDK 출력 항목 경계를 사용합니다. 모델 호출에서 예외를 발생시키려면 ``error``를, 기록된 호출에서 결과를 도출하려면 ``responder``를, 고급 스트리밍 테스트를 위해 정확한 정규화된 이벤트 스트림을 제공하려면 ``stream_events``를 설정하세요. ``ScriptedModel``은 ``ModelStepSpec``이 설명하는 동등한 딕셔너리 형식도 받습니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L171-L222)

<a id="agents.testing.model.ModelStep.raise_error"></a>

#### `raise_error` {#agents.testing.ModelStep.raise_error}

`classmethod`

```python
raise_error(
    error: Exception,
    *,
    retry_advice: ModelRetryAdvice | None = None,
) -> ModelStep
```

선택적 제공자 재시도 지침과 함께 ``error``를 발생시키는 단계를 만듭니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L191-L199)

<a id="agents.testing.model.ModelStep.respond"></a>

#### `respond` {#agents.testing.ModelStep.respond}

`classmethod`

```python
respond(responder: ModelResponder) -> ModelStep
```

기록된 호출에서 결과를 도출하는 단계를 만듭니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L201-L204)

<a id="agents.testing.model.ModelStep.stream"></a>

#### `stream` {#agents.testing.ModelStep.stream}

`classmethod`

```python
stream(
    events: Sequence[TResponseStreamEvent] | ModelStreamFactory,
    *,
    output: Sequence[TResponseOutputItem] = (),
    usage: Usage | None = None,
    response_id: str | None = 'resp-789',
) -> ModelStep
```

정확한 정규화된 스트림 이벤트 시퀀스 또는 팩토리로 단계를 만듭니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L206-L222)

<a id="agents.testing.model.ModelStepSpec"></a>

### `ModelStepSpec` {#agents.testing.ModelStepSpec}

기반 클래스: `TypedDict`

``ScriptedModel``이 받는 ``ModelStep``의 딕셔너리 형식입니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L225-L236)

<a id="agents.testing.model.ScriptedModel"></a>

### `ScriptedModel` {#agents.testing.ScriptedModel}

기반 클래스: `Model`

에이전트 워크플로를 테스트하기 위한 결정론적이고 제공자 중립적인 모델입니다.

각 단계는 ``ModelStep``, 동등한 ``ModelStepSpec`` 딕셔너리, ``ModelResponse``, 정규화된 출력 항목 시퀀스 또는 예외일 수 있습니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L250-L586)

<a id="agents.testing.model.ScriptedModel.calls"></a>

#### `calls` {#agents.testing.ScriptedModel.calls}

`property`

```python
calls: tuple[ModelCall, ...]
```

기록된 모델 호출의 분리된 스냅샷을 반환합니다.

<a id="agents.testing.model.ScriptedModel.remaining_steps"></a>

#### `remaining_steps` {#agents.testing.ScriptedModel.remaining_steps}

`property`

```python
remaining_steps: int
```

아직 실행되지 않은 구성된 모델 호출의 개수를 반환합니다.

<a id="agents.testing.model.ScriptedModel.first_call"></a>

#### `first_call` {#agents.testing.ScriptedModel.first_call}

`property`

```python
first_call: ModelCall | None
```

첫 번째로 기록된 호출이 있으면 반환합니다.

<a id="agents.testing.model.ScriptedModel.last_call"></a>

#### `last_call` {#agents.testing.ScriptedModel.last_call}

`property`

```python
last_call: ModelCall | None
```

가장 최근에 기록된 호출이 있으면 반환합니다.

<a id="agents.models.interface.Model.get_default_model_settings"></a>

#### `get_default_model_settings` {#agents.testing.ScriptedModel.get_default_model_settings}

```python
get_default_model_settings() -> ModelSettings | None
```

이 모델의 기본값을 반환하거나, 에이전트의 암시적 기본값을 유지하려면 None을 반환합니다.

기본 구현은 문자열 ``model`` 이름을 노출하는 어댑터를 인식합니다. 네임스페이스가 포함된 식별자를 사용하는 어댑터는 표준 모델 이름을 사용하여 이를 재정의할 수 있습니다. 명시적인 에이전트 설정과 명시적인 모델 선택이 이 훅보다 우선합니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L47-L57)

<a id="agents.models.interface.Model.close"></a>

#### `close` {#agents.testing.ScriptedModel.close}

`async`

```python
close() -> None
```

모델이 보유한 모든 리소스를 해제합니다.

지속 연결을 유지하는 모델은 이를 재정의할 수 있습니다. 기본 구현은 아무 작업도 하지 않습니다.

소스 코드: [`agents/models/interface.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/models/interface.py#L74-L80)

<a id="agents.testing.model.ScriptedModel.enqueue"></a>

#### `enqueue` {#agents.testing.ScriptedModel.enqueue}

```python
enqueue(step: ModelScriptItem) -> None
```

모델 단계 하나를 추가합니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L292-L294)

<a id="agents.testing.model.ScriptedModel.extend"></a>

#### `extend` {#agents.testing.ScriptedModel.extend}

```python
extend(steps: Iterable[ModelScriptItem]) -> None
```

여러 모델 단계를 추가합니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L296-L301)

<a id="agents.testing.model.ScriptedModel.set_default_usage"></a>

#### `set_default_usage` {#agents.testing.ScriptedModel.set_default_usage}

```python
set_default_usage(usage: Usage | None) -> None
```

자체 사용량을 제공하지 않는 스크립트 단계의 사용량을 설정합니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L303-L305)

<a id="agents.testing.model.ScriptedModel.get_retry_advice"></a>

#### `get_retry_advice` {#agents.testing.ScriptedModel.get_retry_advice}

```python
get_retry_advice(request: ModelRetryAdviceRequest) -> ModelRetryAdvice | None
```

발생한 바로 그 스크립트 오류에 첨부된 재시도 조언을 반환합니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L307-L312)

<a id="agents.testing.model.ScriptedModel.assert_complete"></a>

#### `assert_complete` {#agents.testing.ScriptedModel.assert_complete}

```python
assert_complete() -> None
```

구성된 단계가 소비되지 않고 남아 있으면 예외를 발생시킵니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L314-L320)

<a id="agents.testing.sandbox.ScriptedSandboxSession"></a>

### `ScriptedSandboxSession` {#agents.testing.ScriptedSandboxSession}

기반 클래스: `BaseSandboxSession`, `abc.ABC`

``scripted_sandbox_session``의 타입이 지정된 결과 인터페이스입니다.

소스 코드: [`agents/testing/sandbox.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/sandbox.py#L303-L318)

<a id="agents.testing.sandbox.ScriptedSandboxSession.calls"></a>

#### `calls` {#agents.testing.ScriptedSandboxSession.calls}

`property` `abstractmethod`

```python
calls: tuple[SandboxCall, ...]
```

호출 기록의 분리된 스냅샷을 호출 순서대로 반환합니다.

<a id="agents.testing.sandbox.ScriptedSandboxSession.remaining_steps"></a>

#### `remaining_steps` {#agents.testing.ScriptedSandboxSession.remaining_steps}

`property` `abstractmethod`

```python
remaining_steps: int
```

남아 있는 구성된 호출의 개수를 반환합니다.

<a id="agents.testing.sandbox.ScriptedSandboxSession.assert_complete"></a>

#### `assert_complete` {#agents.testing.ScriptedSandboxSession.assert_complete}

`abstractmethod`

```python
assert_complete() -> None
```

구성된 샌드박스 호출이 소비되지 않고 남아 있으면 예외를 발생시킵니다.

소스 코드: [`agents/testing/sandbox.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/sandbox.py#L316-L318)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.stop"></a>

#### `stop` {#agents.testing.ScriptedSandboxSession.stop}

`async`

```python
stop() -> None
```

워크스페이스를 저장하거나 스냅샷을 만듭니다.

참고: `stop()`은 의도적으로 저장만 수행합니다. 샌드박스 리소스(Docker 컨테이너, 원격 세션 등)를 해체해야 하는 샌드박스는 대신 `shutdown()`을 구현해야 합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L388-L417)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.supports_docker_volume_mounts"></a>

#### `supports_docker_volume_mounts` {#agents.testing.ScriptedSandboxSession.supports_docker_volume_mounts}

```python
supports_docker_volume_mounts() -> bool
```

이 백엔드가 매니페스트를 적용하기 전에 Docker 볼륨 마운트를 연결하는지 여부를 반환합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L439-L442)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.shutdown"></a>

#### `shutdown` {#agents.testing.ScriptedSandboxSession.shutdown}

`async`

```python
shutdown() -> None
```

샌드박스 리소스를 해체합니다(최선 노력 방식).

기본적으로 아무 작업도 하지 않습니다. 샌드박스별 세션(예: Docker)은 이를 재정의해야 합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L447-L456)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.aclose"></a>

#### `aclose` {#agents.testing.ScriptedSandboxSession.aclose}

`async`

```python
aclose() -> None
```

``async with`` 외부에서 세션 정리 수명 주기를 실행합니다.

이는 ``__aexit__()``와 동일한, 세션이 소유한 정리를 수행합니다. ``stop()``을 통해 워크스페이스를 저장하거나 스냅샷을 만들고, ``shutdown()``을 통해 세션 리소스를 해체하고, 세션 범위 의존성을 닫습니다. 세션이 샌드박스 클라이언트에서 온 경우, Docker 컨테이너 제거나 임시 호스트 워크스페이스 삭제 같은 백엔드별 삭제를 위해 클라이언트의 ``delete()``를 별도로 호출하세요.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L482-L498)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.register_pre_stop_hook"></a>

#### `register_pre_stop_hook` {#agents.testing.ScriptedSandboxSession.register_pre_stop_hook}

```python
register_pre_stop_hook(hook: Callable[[], Awaitable[None]]) -> None
```

세션 워크스페이스가 저장되기 전에 한 번 실행할 비동기 훅을 등록합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L545-L553)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.run_pre_stop_hooks"></a>

#### `run_pre_stop_hooks` {#agents.testing.ScriptedSandboxSession.run_pre_stop_hooks}

`async`

```python
run_pre_stop_hooks() -> None
```

워크스페이스 저장 전에 등록된 중지 전 훅을 한 번 실행합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L555-L578)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.register_persist_workspace_skip_path"></a>

#### `register_persist_workspace_skip_path` {#agents.testing.ScriptedSandboxSession.register_persist_workspace_skip_path}

```python
register_persist_workspace_skip_path(path: Path | str) -> Path
```

런타임이 만든 워크스페이스 경로를 이후의 워크스페이스 스냅샷에서 제외합니다.

생성된 마운트 구성이나 일시적인 싱크 출력처럼 지속적인 워크스페이스 상태의 일부가 아닌 세션 부수 효과에 이를 사용하세요.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L617-L642)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.exec"></a>

#### `exec` {#agents.testing.ScriptedSandboxSession.exec}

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

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.read"></a>

#### `read` {#agents.testing.ScriptedSandboxSession.read}

`abstractmethod` `async`

```python
read(path: Path, *, user: str | User | None = None) -> io.IOBase
```

세션의 워크스페이스에서 파일을 읽습니다.

:param path: 컨테이너의 절대 경로 또는 워크스페이스 루트를 기준으로 한 상대 경로.

:param user: 읽기를 수행할 선택적 샌드박스 사용자.

:returns: 읽을 수 있는 파일류 객체.

:raises: FileNotFoundError: 경로가 존재하지 않는 경우.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L932-L941)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.read_bounded"></a>

#### `read_bounded` {#agents.testing.ScriptedSandboxSession.read_bounded}

`async`

```python
read_bounded(path: Path, *, max_bytes: int) -> bytes
```

최대 ``max_bytes`` 바이트의 접두 부분을 읽습니다.

세션 정체성과 ``read(path)``와 동일한 경로 범위를 사용합니다. 결과가 정확히 ``max_bytes`` 바이트라고 해서 EOF를 나타내는 것은 아닙니다. SDK가 제공하는 백엔드는 소스에서 가져오는 양을 제한합니다. 호환성을 위해 사용자 정의 백엔드는 ``read()``가 반환한 스트림을 소비하고 닫는 폴백을 상속합니다. 이 폴백은 ``read()``가 반환하기 전에 그 내부에서 가져온 데이터를 제한할 수 없습니다. 이를 보장하려면 ``_read_bounded``를 재정의하세요. 인코딩된 전송은 제한된 프레이밍 한도를 초과하는 응답을 거부할 수 있습니다. 실패 시 페이로드가 없는 ``WorkspaceArchiveReadError`` 진단 정보를 사용합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L949-L981)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.write"></a>

#### `write` {#agents.testing.ScriptedSandboxSession.write}

`abstractmethod` `async`

```python
write(path: Path, data: io.IOBase, *, user: str | User | None = None) -> None
```

세션의 워크스페이스에 파일을 씁니다.

:param path: 컨테이너의 절대 경로 또는 워크스페이스 루트를 기준으로 한 상대 경로.

:param data: 페이로드의 시작 위치에 놓인 파일류 객체.

:param user: 쓰기를 수행할 선택적 샌드박스 사용자.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L998-L1012)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.running"></a>

#### `running` {#agents.testing.ScriptedSandboxSession.running}

`abstractmethod` `async`

```python
running() -> bool
```

:returns: 기반 샌드박스가 현재 실행 중인지 여부.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1169-L1173)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.persist_workspace"></a>

#### `persist_workspace` {#agents.testing.ScriptedSandboxSession.persist_workspace}

`abstractmethod` `async`

```python
persist_workspace() -> io.IOBase
```

세션의 워크스페이스를 바이트 스트림으로 직렬화합니다.

:returns: 워크스페이스 콘텐츠를 나타내는 읽을 수 있는 바이트 스트림. 이식 가능한 tar 스트림은 소스 백엔드의 워크스페이스 루트 디렉터리를 포함하지 않고 워크스페이스를 기준으로 한 상대 멤버 경로를 사용해야 합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1175-L1182)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.hydrate_workspace"></a>

#### `hydrate_workspace` {#agents.testing.ScriptedSandboxSession.hydrate_workspace}

`abstractmethod` `async`

```python
hydrate_workspace(data: io.IOBase) -> None
```

직렬화된 바이트 스트림으로 세션의 워크스페이스를 채웁니다.

:param data: `persist_workspace`가 생성한 읽을 수 있는 바이트 스트림. 이식 가능한 tar 스트림은 이 세션의 워크스페이스 루트 아래에 추출됩니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1184-L1190)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.ls"></a>

#### `ls` {#agents.testing.ScriptedSandboxSession.ls}

`async`

```python
ls(path: Path | str, *, user: str | User | None = None) -> list[FileEntry]
```

디렉터리 콘텐츠를 나열합니다.

:param path: 나열할 경로.

:param user: 나열을 수행할 선택적 샌드박스 사용자.

:returns: `FileEntry` 객체의 리스트.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1192-L1213)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.rm"></a>

#### `rm` {#agents.testing.ScriptedSandboxSession.rm}

`async`

```python
rm(
    path: Path | str,
    *,
    recursive: bool = False,
    user: str | User | None = None,
) -> None
```

파일 또는 디렉터리를 제거합니다.

:param path: 제거할 경로.

:param recursive: true이면 디렉터리를 재귀적으로 제거합니다.

:param user: 제거를 수행할 선택적 샌드박스 사용자.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1215-L1239)

<a id="agents.sandbox.session.base_sandbox_session.BaseSandboxSession.mv"></a>

#### `mv` {#agents.testing.ScriptedSandboxSession.mv}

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

#### `same_file` {#agents.testing.ScriptedSandboxSession.same_file}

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

#### `mkdir` {#agents.testing.ScriptedSandboxSession.mkdir}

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

#### `extract` {#agents.testing.ScriptedSandboxSession.extract}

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

#### `should_provision_manifest_accounts_on_resume` {#agents.testing.ScriptedSandboxSession.should_provision_manifest_accounts_on_resume}

```python
should_provision_manifest_accounts_on_resume() -> bool
```

재개 시 매니페스트가 관리하는 사용자와 그룹을 다시 프로비저닝해야 하는지 여부를 반환합니다.

소스 코드: [`agents/sandbox/session/base_sandbox_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/sandbox/session/base_sandbox_session.py#L1483-L1486)

<a id="agents.testing.model.assistant_message"></a>

### `assistant_message` {#agents.testing.assistant_message}

```python
assistant_message(
    text: str,
    *,
    item_id: str = 'scripted-message',
) -> TResponseOutputItem
```

정규화된 어시스턴트 텍스트 출력 항목 하나를 만듭니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L589-L604)

<a id="agents.testing.sandbox.scripted_sandbox_session"></a>

### `scripted_sandbox_session` {#agents.testing.scripted_sandbox_session}

```python
scripted_sandbox_session(
    steps: Iterable[SandboxStepSpec | Mapping[str, Any]] = (),
    *,
    manifest: Manifest | None = None,
) -> ScriptedSandboxSession
```

에이전트 워크플로 테스트를 위한 결정론적이고 제공자가 없는 샌드박스 세션을 만듭니다.

각 FIFO 단계는 ``method``와 함께 ``result``, ``responder``, ``error`` 중 정확히 하나를 정의합니다. 선택적 ``match`` 콜러블은 분리된 ``SandboxCall``을 받습니다. 반환된 객체가 세션 자체이므로 ``SandboxRunConfig(session=session)``에 직접 전달하세요. 구성된 모델 대상 메서드만 보입니다. 두 PTY 메서드는 하나의 공개된 세션 기능을 이루므로 어느 하나라도 구성되면 함께 노출됩니다. 수명 주기, 저장, 마운트 또는 더 넓은 파일 시스템 동작에는 사용자 정의 ``BaseSandboxSession`` 또는 실제 제공자를 사용하세요.

소스 코드: [`agents/testing/sandbox.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/sandbox.py#L601-L617)

<a id="agents.testing.model.function_call"></a>

### `function_call` {#agents.testing.function_call}

```python
function_call(
    name: str,
    arguments: str | Mapping[str, Any],
    *,
    call_id: str,
    item_id: str | None = None,
    namespace: str | None = None,
) -> TResponseOutputItem
```

정규화된 함수 도구 호출 출력 항목 하나를 만듭니다.

소스 코드: [`agents/testing/model.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/testing/model.py#L616-L639)

