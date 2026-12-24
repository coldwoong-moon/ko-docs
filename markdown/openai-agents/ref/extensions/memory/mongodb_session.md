<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/memory/mongodb_session/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `MongoDBSession`

<a id="agents.extensions.memory.mongodb_session.MongoDBSession"></a>

기반 클래스: `SessionABC`

[`Session`](../../memory.md#agents.memory.session.Session)의 MongoDB 구현입니다.

대화 항목은 ``messages`` 컬렉션에 논리적 배치 문서로 저장됩니다. 항목별로 저장된 레거시 문서도 계속 읽을 수 있습니다. 가벼운 ``sessions`` 컬렉션은 각 세션의 메타데이터(생성 시각, 마지막 갱신 시각)를 추적합니다. 각 논리적 배치는 MongoDB의 단일 문서 크기 제한 안에 들어가야 합니다. 너무 큰 배치는 부분 배치를 저장하지 않고 원자적으로 실패합니다.

인덱스는 세션 프로토콜 메서드 중 하나를 처음 호출할 때 ``(client, database, sessions_collection, messages_collection)`` 조합마다 한 번 만들어집니다. 이후 호출은 설정을 완전히 건너뜁니다.

각 메시지 문서에는 해당 문서의 마지막 항목에 대한 ``seq`` 필드가 있습니다. 시퀀스 범위는 세션 메타데이터 문서의 카운터를 원자적으로 증가시켜 할당됩니다. 이는 여러 작성자와 프로세스에 걸쳐 안전한, 엄격하게 단조로운 삽입 순서를 보장합니다. 반면 ``_id`` / ObjectId로 정렬하면 초 단위로만 정확하고 머신 간에 단조롭지 않습니다.

소스 코드: [`agents/extensions/memory/mongodb_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/mongodb_session.py#L76-L612)

<a id="agents.extensions.memory.mongodb_session.MongoDBSession.__init__"></a>

### `__init__`

```python
__init__(
    session_id: str,
    *,
    client: AsyncMongoClient[Any],
    database: str = 'agents',
    sessions_collection: str = 'agent_sessions',
    messages_collection: str = 'agent_messages',
    session_settings: SessionSettings | dict[str, Any] | None = None,
)
```

새 MongoDBSession을 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 대화의 고유 식별자입니다. | *필수* |
| `client` | `AsyncMongoClient[Any]` | 미리 구성된 ``AsyncMongoClient`` 인스턴스입니다. | *필수* |
| `database` | `str` | 사용할 MongoDB 데이터베이스의 이름입니다. 기본값은 ``"agents"``입니다. | `'agents'` |
| `sessions_collection` | `str` | 세션 메타데이터를 저장하는 컬렉션의 이름입니다. 기본값은 ``"agent_sessions"``입니다. | `'agent_sessions'` |
| `messages_collection` | `str` | 논리적 대화 배치와 항목별 레거시 레코드를 저장하는 컬렉션의 이름입니다. 기본값은 ``"agent_messages"``입니다. | `'agent_messages'` |
| `session_settings` | `SessionSettings \| dict[str, Any] \| None` | 선택적 세션 구성입니다. ``None``이면 기본 [`SessionSettings`](https://openai.github.io/openai-agents-python/ref/memory/session_settings/#agents.memory.session_settings.SessionSettings)가 사용됩니다(항목 제한 없음). | `None` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `TypeError` | ``session_id``가 문자열이 아닌 경우입니다. |

소스 코드: [`agents/extensions/memory/mongodb_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/mongodb_session.py#L115-L163)

### `from_uri` {#agents.extensions.memory.mongodb_session.MongoDBSession.from_uri}

`classmethod`

```python
from_uri(
    session_id: str,
    *,
    uri: str,
    database: str = 'agents',
    client_kwargs: dict[str, Any] | None = None,
    session_settings: SessionSettings | dict[str, Any] | None = None,
    **kwargs: Any,
) -> MongoDBSession
```

MongoDB URI 문자열에서 세션을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 대화 ID입니다. | *필수* |
| `uri` | `str` | MongoDB 연결 URI입니다. 예: ``"mongodb://localhost:27017"`` 또는 ``"mongodb+srv://user:pass@cluster.example.com"``. | *필수* |
| `database` | `str` | 사용할 MongoDB 데이터베이스의 이름입니다. | `'agents'` |
| `client_kwargs` | `dict[str, Any] \| None` | `pymongo.asynchronous.mongo_client.AsyncMongoClient`에 전달되는 추가 키워드 인수입니다. | `None` |
| `session_settings` | `SessionSettings \| dict[str, Any] \| None` | 선택적 세션 구성 설정입니다. | `None` |
| `**kwargs` | `Any` | 주 생성자에 전달되는 추가 키워드 인수입니다(예: ``sessions_collection``, ``messages_collection``). | `{}` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `MongoDBSession` | 지정된 MongoDB 서버에 연결된 [`MongoDBSession`](#agents.extensions.memory.mongodb_session.MongoDBSession)입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `TypeError` | ``session_id``가 문자열이 아닌 경우입니다. |

소스 코드: [`agents/extensions/memory/mongodb_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/mongodb_session.py#L169-L215)

### `get_items` {#agents.extensions.memory.mongodb_session.MongoDBSession.get_items}

`async`

```python
get_items(limit: int | None = None) -> list[TResponseInputItem]
```

이 세션의 대화 기록을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `limit` | `int \| None` | 가져올 최대 항목 수입니다. ``None``이면 실제 제한은 :attr:`session_settings`에서 가져옵니다. 그것도 ``None``이면 모든 항목을 반환합니다. 반환된 리스트는 항상 시간순(오래된 것부터)입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[TResponseInputItem]` | 대화 기록을 나타내는 입력 항목의 리스트입니다. |

소스 코드: [`agents/extensions/memory/mongodb_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/mongodb_session.py#L302-L363)

### `add_items` {#agents.extensions.memory.mongodb_session.MongoDBSession.add_items}

`async`

```python
add_items(items: list[TResponseInputItem]) -> None
```

새 항목을 추가하고 배치 결과를 알 때까지 기다립니다.

소스 코드: [`agents/extensions/memory/mongodb_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/mongodb_session.py#L367-L374)

### `pop_item` {#agents.extensions.memory.mongodb_session.MongoDBSession.pop_item}

`async`

```python
pop_item() -> TResponseInputItem | None
```

파괴적 점유가 확정된 후 가장 최근 항목을 제거합니다.

소스 코드: [`agents/extensions/memory/mongodb_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/mongodb_session.py#L415-L418)

### `clear_session` {#agents.extensions.memory.mongodb_session.MongoDBSession.clear_session}

`async`

```python
clear_session() -> None
```

권한 있는 삭제가 확정된 후 기록을 지웁니다.

소스 코드: [`agents/extensions/memory/mongodb_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/mongodb_session.py#L531-L534)

### `close` {#agents.extensions.memory.mongodb_session.MongoDBSession.close}

`async`

```python
close() -> None
```

기반 MongoDB 연결을 닫습니다.

이 세션이 클라이언트를 소유한 경우(즉, :meth:`from_uri`로 만든 경우)에만 클라이언트를 닫습니다. 이 경우 세션은 종료 상태가 되고 이후 작업은 ``RuntimeError``를 발생시킵니다. 클라이언트가 외부에서 주입된 경우 그 수명 주기를 관리할 책임은 호출자에게 있으며, 이 메서드는 아무 작업도 하지 않습니다.

세션은 첫 번째 닫기 시도부터 종료 상태입니다. 클라이언트 해제가 실패하거나 취소되더라도 작업은 여전히 예외를 발생시키며, 이후의 close()가 해제를 다시 시도합니다. ``AsyncMongoClient.close``는 이를 허용합니다.

소스 코드: [`agents/extensions/memory/mongodb_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/mongodb_session.py#L578-L595)

### `ping` {#agents.extensions.memory.mongodb_session.MongoDBSession.ping}

`async`

```python
ping() -> bool
```

MongoDB 연결을 테스트합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool` | 서버에 도달할 수 있으면 ``True``, 그렇지 않으면 ``False``입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `RuntimeError` | 세션이 클라이언트를 소유하고 있고 이미 닫힌 경우입니다. |

소스 코드: [`agents/extensions/memory/mongodb_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/mongodb_session.py#L597-L612)

