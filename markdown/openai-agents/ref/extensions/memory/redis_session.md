<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/memory/redis_session/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `RedisSession`

<a id="agents.extensions.memory.redis_session.RedisSession"></a>

기반 클래스: `SessionABC`

[`Session`](../../memory.md#agents.memory.session.Session)의 Redis 구현입니다.

소스 코드: [`agents/extensions/memory/redis_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/redis_session.py#L358-L835)

<a id="agents.extensions.memory.redis_session.RedisSession.__init__"></a>

### `__init__`

```python
__init__(
    session_id: str,
    *,
    redis_client: Redis | RedisCluster,
    key_prefix: str = 'agents:session',
    ttl: int | None = None,
    session_settings: SessionSettings | dict[str, Any] | None = None,
)
```

새 RedisSession을 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 대화의 고유 식별자입니다. | *필수* |
| `redis_client` | `Redis \| RedisCluster` | 미리 구성된 Redis 비동기 클라이언트입니다. RedisCluster 클라이언트는 기록 읽기와 꺼내기를 지원하지만, 내장된 추가, 지우기, 압축 대체에는 독립 실행형 Redis가 필요합니다. 서브클래스는 클러스터와 호환되는 자체 쓰기 메서드를 제공할 수 있습니다. | *필수* |
| `key_prefix` | `str` | 충돌을 피하기 위한 Redis 키의 접두사입니다. 기본값은 "agents:session"입니다. | `'agents:session'` |
| `ttl` | `int \| None` | 세션 데이터의 유효 기간(TTL, 초)입니다. None이면 데이터가 무기한 유지됩니다. Redis가 지원하는 만료 범위를 벗어난 값은 항목을 추가할 때 ValueError를 발생시킵니다. 기본값은 None입니다. | `None` |
| `session_settings` | `SessionSettings \| None` | 항목을 가져올 때의 기본 제한을 포함한 세션 구성 설정입니다. None이면 기본 SessionSettings()를 사용합니다. | `None` |

소스 코드: [`agents/extensions/memory/redis_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/redis_session.py#L363-L406)

### `from_url` {#agents.extensions.memory.redis_session.RedisSession.from_url}

`classmethod`

```python
from_url(
    session_id: str,
    *,
    url: str,
    redis_kwargs: dict[str, Any] | None = None,
    session_settings: SessionSettings | dict[str, Any] | None = None,
    **kwargs: Any,
) -> RedisSession
```

Redis URL 문자열에서 세션을 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 대화 ID입니다. | *필수* |
| `url` | `str` | Redis URL입니다. 예: "redis://localhost:6379/0" 또는 "rediss://host:6380". | *필수* |
| `redis_kwargs` | `dict[str, Any] \| None` | redis.asyncio.from_url에 전달되는 추가 키워드 인수입니다. | `None` |
| `session_settings` | `SessionSettings \| None` | 항목을 가져올 때의 기본 제한을 포함한 세션 구성 설정입니다. None이면 기본 SessionSettings()를 사용합니다. | `None` |
| `**kwargs` | `Any` | 주 생성자에 전달되는 추가 키워드 인수입니다(예: key_prefix, ttl 등). | `{}` |

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `RedisSession` | `RedisSession` | 지정된 Redis 서버에 연결된 RedisSession의 인스턴스입니다. |

소스 코드: [`agents/extensions/memory/redis_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/redis_session.py#L408-L443)

### `get_items` {#agents.extensions.memory.redis_session.RedisSession.get_items}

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

소스 코드: [`agents/extensions/memory/redis_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/redis_session.py#L646-L700)

### `add_items` {#agents.extensions.memory.redis_session.RedisSession.add_items}

`async`

```python
add_items(items: list[TResponseInputItem]) -> None
```

대화 기록에 새 항목을 추가합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items` | `list[TResponseInputItem]` | 기록에 추가할 입력 항목의 리스트입니다. | *필수* |

소스 코드: [`agents/extensions/memory/redis_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/redis_session.py#L704-L721)

### `pop_item` {#agents.extensions.memory.redis_session.RedisSession.pop_item}

`async`

```python
pop_item() -> TResponseInputItem | None
```

세션에서 가장 최근 항목을 제거하고 반환합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `TResponseInputItem \| None` | 가장 최근 항목이 있으면 그 항목, 세션이 비어 있으면 None입니다. |

소스 코드: [`agents/extensions/memory/redis_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/redis_session.py#L739-L747)

### `clear_session` {#agents.extensions.memory.redis_session.RedisSession.clear_session}

`async`

```python
clear_session() -> None
```

이 세션을 지우며, 다른 Redis 데이터 타입이 차지한 키는 거부합니다.

충돌하는 세션 ID는 다른 세션과 레거시 키를 공유할 수 있습니다. 이 경우 어떤 키도 삭제하지 않고 Redis ResponseError를 발생시킵니다.

소스 코드: [`agents/extensions/memory/redis_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/redis_session.py#L769-L777)

### `close` {#agents.extensions.memory.redis_session.RedisSession.close}

`async`

```python
close() -> None
```

Redis 연결을 닫습니다.

이 세션이 Redis 클라이언트를 소유한 경우(즉, from_url로 만든 경우)에만 연결을 닫습니다. 이 경우 세션은 종료 상태가 되고 이후 작업은 RuntimeError를 발생시킵니다. 클라이언트가 외부에서 주입된 경우 그 수명 주기를 관리할 책임은 호출자에게 있으며, 이 메서드는 아무 작업도 하지 않습니다.

세션은 첫 번째 닫기 시도부터 종료 상태입니다. 클라이언트 해제가 실패하거나 취소되더라도 작업은 여전히 예외를 발생시키며, 이후의 close()가 끝나지 않은 정리를 다시 시도합니다. 클라이언트가 해제된 후에는 반복 호출과 동시 호출이 안전하며 아무 작업도 하지 않습니다.

소스 코드: [`agents/extensions/memory/redis_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/redis_session.py#L783-L817)

### `ping` {#agents.extensions.memory.redis_session.RedisSession.ping}

`async`

```python
ping() -> bool
```

Redis 연결을 테스트합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool` | Redis에 도달할 수 있으면 True, 그렇지 않으면 False입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `RuntimeError` | 세션이 클라이언트를 소유하고 있고 이미 닫힌 경우입니다. |

소스 코드: [`agents/extensions/memory/redis_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/redis_session.py#L819-L835)

