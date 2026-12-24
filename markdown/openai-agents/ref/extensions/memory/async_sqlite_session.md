<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/memory/async_sqlite_session/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Async Sqlite Session`

<a id="agents.extensions.memory.async_sqlite_session"></a>

### `AsyncSQLiteSession` {#agents.extensions.memory.async_sqlite_session.AsyncSQLiteSession}

기반 클래스: `SessionABC`

비동기 SQLite 기반 세션 저장소 구현입니다.

이 구현은 대화 기록을 SQLite 데이터베이스에 저장합니다. 기본적으로 프로세스가 종료되면 사라지는 인메모리 데이터베이스를 사용합니다. 영구 저장을 하려면 파일 경로를 제공하세요.

소스 코드: [`agents/extensions/memory/async_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/async_sqlite_session.py#L24-L549)

<a id="agents.extensions.memory.async_sqlite_session.AsyncSQLiteSession.__init__"></a>

#### `__init__`

```python
__init__(
    session_id: str,
    db_path: str | Path = ':memory:',
    sessions_table: str = 'agent_sessions',
    messages_table: str = 'agent_messages',
    session_settings: SessionSettings | dict[str, Any] | None = None,
)
```

비동기 SQLite 세션을 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 대화 세션의 고유 식별자입니다. | *필수* |
| `db_path` | `str \| Path` | SQLite 데이터베이스 파일의 경로입니다. 기본값은 ':memory:'(인메모리 데이터베이스)입니다. | `':memory:'` |
| `sessions_table` | `str` | 세션 메타데이터를 저장할 테이블의 이름입니다. 기본값은 'agent_sessions'입니다. | `'agent_sessions'` |
| `messages_table` | `str` | 메시지 데이터를 저장할 테이블의 이름입니다. 기본값은 'agent_messages'입니다. | `'agent_messages'` |
| `session_settings` | `SessionSettings \| dict[str, Any] \| None` | 항목을 가져올 때의 기본 제한을 포함한 세션 구성 설정입니다. None이면 기본 SessionSettings()를 사용합니다. | `None` |

소스 코드: [`agents/extensions/memory/async_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/async_sqlite_session.py#L34-L66)

#### `get_items` {#agents.extensions.memory.async_sqlite_session.AsyncSQLiteSession.get_items}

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

소스 코드: [`agents/extensions/memory/async_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/async_sqlite_session.py#L248-L325)

#### `add_items` {#agents.extensions.memory.async_sqlite_session.AsyncSQLiteSession.add_items}

`async`

```python
add_items(items: list[TResponseInputItem]) -> None
```

대화 기록에 새 항목을 추가합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items` | `list[TResponseInputItem]` | 기록에 추가할 입력 항목의 리스트입니다. | *필수* |

소스 코드: [`agents/extensions/memory/async_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/async_sqlite_session.py#L434-L447)

#### `pop_item` {#agents.extensions.memory.async_sqlite_session.AsyncSQLiteSession.pop_item}

`async`

```python
pop_item() -> TResponseInputItem | None
```

세션에서 가장 최근 항목을 제거하고 반환합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `TResponseInputItem \| None` | 가장 최근 항목이 있으면 그 항목, 세션이 비어 있으면 None입니다. |

소스 코드: [`agents/extensions/memory/async_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/async_sqlite_session.py#L449-L497)

#### `clear_session` {#agents.extensions.memory.async_sqlite_session.AsyncSQLiteSession.clear_session}

`async`

```python
clear_session() -> None
```

이 세션의 모든 항목을 지웁니다.

소스 코드: [`agents/extensions/memory/async_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/async_sqlite_session.py#L499-L511)

#### `close` {#agents.extensions.memory.async_sqlite_session.AsyncSQLiteSession.close}

`async`

```python
close() -> None
```

데이터베이스 연결을 닫습니다.

세션은 첫 번째 닫기 시도부터 종료 상태가 됩니다. 이후 작업은 데이터베이스를 다시 열지 않고 RuntimeError를 발생시킵니다. 반복 호출과 동시 호출은 안전합니다. 반복 호출은 이전 닫기가 완료되지 않은 소유 연결을 다시 닫으려고 시도합니다.

소스 코드: [`agents/extensions/memory/async_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/async_sqlite_session.py#L513-L549)

