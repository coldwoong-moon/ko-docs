<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/memory/dapr_session/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `DaprSession`

<a id="agents.extensions.memory.dapr_session.DaprSession"></a>

기반 클래스: `SessionABC`

[`Session`](../../memory.md#agents.memory.session.Session)의 Dapr State Store 구현입니다.

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L70-L589)

<a id="agents.extensions.memory.dapr_session.DaprSession.__init__"></a>

### `__init__`

```python
__init__(
    session_id: str,
    *,
    state_store_name: str,
    dapr_client: DaprClient,
    ttl: int | None = None,
    consistency: ConsistencyLevel = DAPR_CONSISTENCY_EVENTUAL,
    session_settings: SessionSettings | dict[str, Any] | None = None,
)
```

새 DaprSession을 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 대화의 고유 식별자입니다. | *필수* |
| `state_store_name` | `str` | Dapr 상태 저장소 구성 요소의 이름입니다. | *필수* |
| `dapr_client` | `DaprClient` | 미리 구성된 Dapr 클라이언트입니다. | *필수* |
| `ttl` | `int \| None` | 세션 데이터의 유효 기간(TTL, 초)입니다. None이면 데이터가 무기한 유지됩니다. TTL 지원 여부는 기반 상태 저장소 구현에 따라 다릅니다. 기본값은 None입니다. | `None` |
| `consistency` | `ConsistencyLevel` | 상태 작업의 일관성 수준입니다. DAPR_CONSISTENCY_EVENTUAL 또는 DAPR_CONSISTENCY_STRONG 상수를 사용하세요. 강한 일관성은 쓰기와 삭제 작업에 대해 요청되며(저장소에 따라 다름), 읽기 작업은 기반 Dapr 클라이언트가 와이어 수준 일관성을 노출하는지에 따라 달라집니다. 기본값은 DAPR_CONSISTENCY_EVENTUAL입니다. | `DAPR_CONSISTENCY_EVENTUAL` |
| `session_settings` | `SessionSettings \| None` | 항목을 가져올 때의 기본 제한을 포함한 세션 구성 설정입니다. None이면 기본 SessionSettings()를 사용합니다. | `None` |

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L75-L119)

### `from_address` {#agents.extensions.memory.dapr_session.DaprSession.from_address}

`classmethod`

```python
from_address(
    session_id: str,
    *,
    state_store_name: str,
    dapr_address: str = 'localhost:50001',
    session_settings: SessionSettings | dict[str, Any] | None = None,
    **kwargs: Any,
) -> DaprSession
```

Dapr 사이드카 주소에서 세션을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 대화 ID입니다. | *필수* |
| `state_store_name` | `str` | Dapr 상태 저장소 구성 요소의 이름입니다. | *필수* |
| `dapr_address` | `str` | Dapr 사이드카 gRPC 주소입니다. 기본값은 "localhost:50001"입니다. | `'localhost:50001'` |
| `session_settings` | `SessionSettings \| None` | 항목을 가져올 때의 기본 제한을 포함한 세션 구성 설정입니다. None이면 기본 SessionSettings()를 사용합니다. | `None` |
| `**kwargs` | `Any` | 주 생성자에 전달되는 추가 키워드 인수입니다(예: ttl, consistency). | `{}` |

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `DaprSession` | `DaprSession` | 지정된 Dapr 사이드카에 연결된 DaprSession의 인스턴스입니다. |

!!! note "Note"
    Dapr Python SDK는 HTTP 엔드포인트(기본값: http://localhost:3500)에서 상태 확인을 수행합니다. Dapr 사이드카가 --dapr-http-port 3500으로 시작되었는지 확인하세요. 또는 연결 오류를 피하기 위해 다음 환경 변수 중 하나를 설정하세요: DAPR_HTTP_ENDPOINT(예: "http://localhost:3500") 또는 DAPR_HTTP_PORT(예: "3500").

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L121-L160)

### `get_items` {#agents.extensions.memory.dapr_session.DaprSession.get_items}

`async`

```python
get_items(limit: int | None = None) -> list[TResponseInputItem]
```

이 세션의 대화 기록을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `limit` | `int \| None` | 가져올 최대 항목 수입니다. None이면 session_settings.limit을 사용합니다. 지정하면 최신 항목 N개를 시간순으로 반환합니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[TResponseInputItem]` | 대화 기록을 나타내는 입력 항목의 리스트입니다. |

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L302-L362)

### `add_items` {#agents.extensions.memory.dapr_session.DaprSession.add_items}

`async`

```python
add_items(items: list[TResponseInputItem]) -> None
```

대화 기록에 새 항목을 추가합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items` | `list[TResponseInputItem]` | 기록에 추가할 입력 항목의 리스트입니다. | *필수* |

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L366-L455)

### `pop_item` {#agents.extensions.memory.dapr_session.DaprSession.pop_item}

`async`

```python
pop_item() -> TResponseInputItem | None
```

세션에서 가장 최근 항목을 제거하고 반환합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `TResponseInputItem \| None` | 가장 최근 항목이 있으면 그 항목, 세션이 비어 있으면 None입니다. |

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L457-L500)

### `clear_session` {#agents.extensions.memory.dapr_session.DaprSession.clear_session}

`async`

```python
clear_session() -> None
```

이 세션의 모든 항목을 지웁니다.

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L502-L517)

### `close` {#agents.extensions.memory.dapr_session.DaprSession.close}

`async`

```python
close() -> None
```

Dapr 클라이언트 연결을 닫습니다.

이 세션이 Dapr 클라이언트를 소유한 경우(즉, from_address로 만든 경우)에만 연결을 닫습니다. 이 경우 세션은 종료 상태가 되고 이후 작업은 RuntimeError를 발생시킵니다. 클라이언트가 외부에서 주입된 경우 그 수명 주기를 관리할 책임은 호출자에게 있으며, 이 메서드는 아무 작업도 하지 않습니다.

세션은 첫 번째 닫기 시도부터 종료 상태입니다. 클라이언트 해제가 실패하거나 취소되더라도 작업은 여전히 예외를 발생시키며, 이후의 close()가 끝나지 않은 정리를 다시 시도합니다. 클라이언트가 해제된 후에는 반복 호출과 동시 호출이 안전하며 아무 작업도 하지 않습니다.

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L519-L539)

<a id="agents.extensions.memory.dapr_session.DaprSession.__aenter__"></a>

### `__aenter__`

`async`

```python
__aenter__() -> DaprSession
```

비동기 컨텍스트 관리자에 진입합니다.

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L541-L543)

<a id="agents.extensions.memory.dapr_session.DaprSession.__aexit__"></a>

### `__aexit__`

`async`

```python
__aexit__(exc_type, exc_val, exc_tb) -> None
```

비동기 컨텍스트 관리자를 종료하고 연결을 닫습니다.

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L545-L547)

### `ping` {#agents.extensions.memory.dapr_session.DaprSession.ping}

`async`

```python
ping() -> bool
```

메타데이터를 확인하여 Dapr 연결을 테스트합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool` | Dapr에 도달할 수 있으면 True, 그렇지 않으면 False입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `RuntimeError` | 세션이 클라이언트를 소유하고 있고 이미 닫힌 경우입니다. |

소스 코드: [`agents/extensions/memory/dapr_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/dapr_session.py#L549-L589)

