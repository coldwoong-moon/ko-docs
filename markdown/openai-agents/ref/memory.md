<!-- 원문: https://openai.github.io/openai-agents-python/ref/memory/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 메모리

<a id="agents.memory"></a>

<a id="agents.memory.session.Session"></a>

### `Session` {#agents.memory.Session}

기반 클래스: `Protocol`

세션 구현을 위한 프로토콜입니다.

세션은 특정 세션의 대화 기록을 저장하여, 명시적으로 메모리를 직접 관리하지 않아도 에이전트가 컨텍스트를 유지할 수 있게 합니다.

소스 코드: [`agents/memory/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/session.py#L85-L126)

<a id="agents.memory.session.Session.get_items"></a>

#### `get_items` {#agents.memory.Session.get_items}

`async`

```python
get_items(limit: int | None = None) -> list[TResponseInputItem]
```

이 세션의 대화 기록을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `limit` | `int \| None` | 가져올 최대 항목 수입니다. None이면 모든 항목을 가져옵니다. 지정하면 최신 항목 N개를 시간순으로 반환합니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[TResponseInputItem]` | 대화 기록을 나타내는 입력 항목의 리스트입니다. |

소스 코드: [`agents/memory/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/session.py#L96-L106)

<a id="agents.memory.session.Session.add_items"></a>

#### `add_items` {#agents.memory.Session.add_items}

`async`

```python
add_items(items: list[TResponseInputItem]) -> None
```

대화 기록에 새 항목을 추가합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items` | `list[TResponseInputItem]` | 기록에 추가할 입력 항목의 리스트입니다. | *필수* |

소스 코드: [`agents/memory/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/session.py#L108-L114)

<a id="agents.memory.session.Session.pop_item"></a>

#### `pop_item` {#agents.memory.Session.pop_item}

`async`

```python
pop_item() -> TResponseInputItem | None
```

세션에서 가장 최근 항목을 제거하고 반환합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `TResponseInputItem \| None` | 가장 최근 항목이 있으면 그 항목, 세션이 비어 있으면 None입니다. |

소스 코드: [`agents/memory/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/session.py#L116-L122)

<a id="agents.memory.session.Session.clear_session"></a>

#### `clear_session` {#agents.memory.Session.clear_session}

`async`

```python
clear_session() -> None
```

이 세션의 모든 항목을 지웁니다.

소스 코드: [`agents/memory/session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/session.py#L124-L126)

<a id="agents.memory.sqlite_session.SQLiteSession"></a>

### `SQLiteSession` {#agents.memory.SQLiteSession}

기반 클래스: `SessionABC`

SQLite 기반 세션 저장소 구현입니다.

이 구현은 대화 기록을 SQLite 데이터베이스에 저장합니다. 기본적으로 프로세스가 종료되면 사라지는 인메모리 데이터베이스를 사용합니다. 영구 저장을 하려면 파일 경로를 제공하세요.

소스 코드: [`agents/memory/sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/sqlite_session.py#L18-L585)

<a id="agents.memory.sqlite_session.SQLiteSession.__init__"></a>

<a id="agents.memory.SQLiteSession.__init__"></a>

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

SQLite 세션을 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 대화 세션의 고유 식별자입니다. | *필수* |
| `db_path` | `str \| Path` | SQLite 데이터베이스 파일의 경로입니다. 기본값은 ':memory:'(인메모리 데이터베이스)입니다. | `':memory:'` |
| `sessions_table` | `str` | 세션 메타데이터를 저장할 테이블의 이름입니다. 기본값은 'agent_sessions'입니다. | `'agent_sessions'` |
| `messages_table` | `str` | 메시지 데이터를 저장할 테이블의 이름입니다. 기본값은 'agent_messages'입니다. | `'agent_messages'` |
| `session_settings` | `SessionSettings \| dict[str, Any] \| None` | 항목을 가져올 때의 기본 제한을 포함한 세션 구성 설정입니다. None이면 기본 SessionSettings()를 사용합니다. | `None` |

소스 코드: [`agents/memory/sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/sqlite_session.py#L31-L93)

<a id="agents.memory.sqlite_session.SQLiteSession.get_items"></a>

#### `get_items` {#agents.memory.SQLiteSession.get_items}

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

소스 코드: [`agents/memory/sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/sqlite_session.py#L286-L362)

<a id="agents.memory.sqlite_session.SQLiteSession.add_items"></a>

#### `add_items` {#agents.memory.SQLiteSession.add_items}

`async`

```python
add_items(items: list[TResponseInputItem]) -> None
```

대화 기록에 새 항목을 추가합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items` | `list[TResponseInputItem]` | 기록에 추가할 입력 항목의 리스트입니다. | *필수* |

소스 코드: [`agents/memory/sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/sqlite_session.py#L453-L470)

<a id="agents.memory.sqlite_session.SQLiteSession.pop_item"></a>

#### `pop_item` {#agents.memory.SQLiteSession.pop_item}

`async`

```python
pop_item() -> TResponseInputItem | None
```

세션에서 가장 최근 항목을 제거하고 반환합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `TResponseInputItem \| None` | 가장 최근 항목이 있으면 그 항목, 세션이 비어 있으면 None입니다. |

소스 코드: [`agents/memory/sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/sqlite_session.py#L472-L478)

<a id="agents.memory.sqlite_session.SQLiteSession.clear_session"></a>

#### `clear_session` {#agents.memory.SQLiteSession.clear_session}

`async`

```python
clear_session() -> None
```

이 세션의 모든 항목을 지웁니다.

소스 코드: [`agents/memory/sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/sqlite_session.py#L529-L544)

<a id="agents.memory.sqlite_session.SQLiteSession.close"></a>

#### `close` {#agents.memory.SQLiteSession.close}

```python
close() -> None
```

데이터베이스 연결을 닫습니다.

소스 코드: [`agents/memory/sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/sqlite_session.py#L546-L585)

<a id="agents.memory.openai_conversations_session.OpenAIConversationsSession"></a>

### `OpenAIConversationsSession` {#agents.memory.OpenAIConversationsSession}

기반 클래스: `SessionABC`

소스 코드: [`agents/memory/openai_conversations_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/openai_conversations_session.py#L29-L191)

<a id="agents.memory.openai_conversations_session.OpenAIConversationsSession.session_id"></a>

#### `session_id` {#agents.memory.OpenAIConversationsSession.session_id}

`property` `writable`

```python
session_id: str
```

세션 ID(대화 ID)를 가져옵니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 이 세션의 대화 ID입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 세션이 아직 초기화되지 않은 경우입니다. 세션을 초기화하려면 get_items()나 비어 있지 않은 리스트를 사용한 add_items()처럼 원격 대화에 접근하는 세션 메서드를 호출하세요. |

<a id="agents.memory.openai_conversations_session.OpenAIConversationsSession.add_items"></a>

#### `add_items` {#agents.memory.OpenAIConversationsSession.add_items}

`async`

```python
add_items(items: list[TResponseInputItem]) -> None
```

항목을 순서대로, 요청당 최대 20개씩 추가합니다.

이 세션 인스턴스를 통한 읽기와 변경은 직렬화됩니다. 별도의 인스턴스나 외부 작성자가 있으면 애플리케이션 수준의 조율이 필요합니다.

여러 요청에 걸친 쓰기는 원자적이지 않습니다. 요청이 실패하거나 취소되면 이전 배치는 저장된 상태로 남고 이후 배치는 전송되지 않습니다. 다중 요청 쓰기의 경우, 취소는 현재 요청이 완료되거나 실패할 때까지 기다린 후 인스턴스 락을 해제하고 취소를 전파합니다. 단일 요청 쓰기는 기존 취소 동작을 유지합니다. 응답이 유실된 후 저장된 청크가 중복되는 것을 막기 위해, 제공된 클라이언트가 재시도를 활성화했더라도 다중 요청 쓰기에서는 클라이언트의 자동 재시도가 비활성화됩니다. 단일 요청 쓰기는 클라이언트의 재시도 정책을 유지합니다. 원래 예외는 전파됩니다. 다시 시도하기 전에 호출자는 원격 기록을 맞춰 보아야 합니다. 전체 리스트를 다시 시도하면, 확인 응답을 받지 못한 요청을 포함하여 이미 저장된 항목이 중복될 수 있습니다.

소스 코드: [`agents/memory/openai_conversations_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/openai_conversations_session.py#L122-L163)

