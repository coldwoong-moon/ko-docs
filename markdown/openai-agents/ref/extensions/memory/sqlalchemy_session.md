<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/memory/sqlalchemy_session/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `SQLAlchemySession`

<a id="agents.extensions.memory.sqlalchemy_session.SQLAlchemySession"></a>

기반 클래스: `SessionABC`

[`Session`](../../memory.md#agents.memory.session.Session)의 SQLAlchemy 구현입니다.

소스 코드: [`agents/extensions/memory/sqlalchemy_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/sqlalchemy_session.py#L73-L685)

### `engine` {#agents.extensions.memory.sqlalchemy_session.SQLAlchemySession.engine}

`property`

```python
engine: AsyncEngine
```

기반 SQLAlchemy AsyncEngine에 접근합니다.

이 프로퍼티는 연결 풀 상태 확인, 엔진 설정 구성, 필요할 때 엔진을 직접 폐기하는 것과 같은 고급 사용 사례를 위해 엔진에 직접 접근할 수 있게 합니다.

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `AsyncEngine` | `AsyncEngine` | SQLAlchemy 비동기 엔진 인스턴스입니다. |

<a id="agents.extensions.memory.sqlalchemy_session.SQLAlchemySession.__init__"></a>

### `__init__`

```python
__init__(
    session_id: str,
    *,
    engine: AsyncEngine,
    create_tables: bool = False,
    sessions_table: str = 'agent_sessions',
    messages_table: str = 'agent_messages',
    session_settings: SessionSettings | dict[str, Any] | None = None,
    ensure_ascii: bool = True,
)
```

새 SQLAlchemySession을 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 대화의 고유 식별자입니다. | *필수* |
| `engine` | `AsyncEngine` | 미리 구성된 SQLAlchemy 비동기 엔진입니다. 엔진은 비동기 드라이버로 만들어야 합니다(예: 'postgresql+asyncpg://', 'mysql+aiomysql://' 또는 'sqlite+aiosqlite://'). | *필수* |
| `create_tables` | `bool` | 필요한 테이블과 인덱스를 자동으로 만들지 여부입니다. 프로덕션 사용을 위해 기본값은 False입니다. 마이그레이션을 사용하지 않는 개발 및 테스트에서는 True로 설정하세요. | `False` |
| `sessions_table` | `str` | 필요한 경우 세션의 기본 테이블 이름을 재정의합니다. | `'agent_sessions'` |
| `messages_table` | `str` | 필요한 경우 메시지의 기본 테이블 이름을 재정의합니다. | `'agent_messages'` |
| `session_settings` | `SessionSettings \| None` | 세션 구성 설정입니다. | `None` |
| `ensure_ascii` | `bool` | 세션 항목을 JSON으로 직렬화할 때 ASCII가 아닌 문자를 이스케이프할지 여부입니다. 기존 저장 형식을 유지하기 위해 기본값은 True입니다. | `True` |

소스 코드: [`agents/extensions/memory/sqlalchemy_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/sqlalchemy_session.py#L161-L252)

### `from_url` {#agents.extensions.memory.sqlalchemy_session.SQLAlchemySession.from_url}

`classmethod`

```python
from_url(
    session_id: str,
    *,
    url: str,
    engine_kwargs: dict[str, Any] | None = None,
    session_settings: SessionSettings | dict[str, Any] | None = None,
    **kwargs: Any,
) -> SQLAlchemySession
```

데이터베이스 URL 문자열에서 세션을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 대화 ID입니다. | *필수* |
| `url` | `str` | 임의의 SQLAlchemy 비동기 URL입니다. 예: "postgresql+asyncpg://user:pass@host/db". | *필수* |
| `engine_kwargs` | `dict[str, Any] \| None` | sqlalchemy.ext.asyncio.create_async_engine에 전달되는 추가 키워드 인수입니다. | `None` |
| `session_settings` | `SessionSettings \| None` | 항목을 가져올 때의 기본 제한을 포함한 세션 구성 설정입니다. None이면 기본 SessionSettings()를 사용합니다. | `None` |
| `**kwargs` | `Any` | 주 생성자에 전달되는 추가 키워드 인수입니다(예: create_tables, 사용자 정의 테이블 이름 등). | `{}` |

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `SQLAlchemySession` | `SQLAlchemySession` | 지정된 데이터베이스에 연결된 SQLAlchemySession의 인스턴스입니다. |

소스 코드: [`agents/extensions/memory/sqlalchemy_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/sqlalchemy_session.py#L257-L284)

### `get_items` {#agents.extensions.memory.sqlalchemy_session.SQLAlchemySession.get_items}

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

소스 코드: [`agents/extensions/memory/sqlalchemy_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/sqlalchemy_session.py#L347-L413)

### `add_items` {#agents.extensions.memory.sqlalchemy_session.SQLAlchemySession.add_items}

`async`

```python
add_items(items: list[TResponseInputItem]) -> None
```

대화 기록에 새 항목을 추가합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items` | `list[TResponseInputItem]` | 기록에 추가할 입력 항목의 리스트입니다. | *필수* |

소스 코드: [`agents/extensions/memory/sqlalchemy_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/sqlalchemy_session.py#L553-L586)

### `pop_item` {#agents.extensions.memory.sqlalchemy_session.SQLAlchemySession.pop_item}

`async`

```python
pop_item() -> TResponseInputItem | None
```

트랜잭션이 확정된 후 가장 최근 항목을 제거합니다.

소스 코드: [`agents/extensions/memory/sqlalchemy_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/sqlalchemy_session.py#L588-L591)

### `clear_session` {#agents.extensions.memory.sqlalchemy_session.SQLAlchemySession.clear_session}

`async`

```python
clear_session() -> None
```

트랜잭션이 확정된 후 기록을 지웁니다.

소스 코드: [`agents/extensions/memory/sqlalchemy_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/sqlalchemy_session.py#L656-L659)

