<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/memory/advanced_sqlite_session/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `AdvancedSQLiteSession`

<a id="agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession"></a>

기반 클래스: `SQLiteSession`

대화 분기와 사용량 분석을 갖춘 향상된 SQLite 세션입니다.

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L66-L2476)

<a id="agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.__init__"></a>

### `__init__`

```python
__init__(
    *,
    session_id: str,
    db_path: str | Path = ':memory:',
    create_tables: bool = False,
    logger: logging.Logger | None = None,
    session_settings: SessionSettings | dict[str, Any] | None = None,
    **kwargs,
)
```

AdvancedSQLiteSession을 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `session_id` | `str` | 세션의 ID입니다. | *필수* |
| `db_path` | `str \| Path` | SQLite 데이터베이스 파일의 경로입니다. 기본값은 인메모리 저장을 위한 `:memory:`입니다. | `':memory:'` |
| `create_tables` | `bool` | 구조 테이블을 만들지 여부입니다. | `False` |
| `logger` | `logging.Logger \| None` | 사용할 로거입니다. 기본값은 모듈 로거입니다. | `None` |
| `**kwargs` |  | 슈퍼클래스에 전달할 추가 키워드 인수입니다. | `{}` |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L69-L109)

### `add_items` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.add_items}

`async`

```python
add_items(items: list[TResponseInputItem]) -> None
```

세션에 항목을 추가합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items` | `list[TResponseInputItem]` | 세션에 추가할 항목입니다. | *필수* |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L439-L483)

### `get_items` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.get_items}

`async`

```python
get_items(
    limit: int | None = None,
    branch_id: str | None = None,
) -> list[TResponseInputItem]
```

현재 브랜치 또는 지정된 브랜치에서 항목을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `limit` | `int \| None` | 반환할 최대 항목 수입니다. None이면 session_settings.limit을 사용합니다. | `None` |
| `branch_id` | `str \| None` | 항목을 가져올 브랜치입니다. None이면 현재 브랜치를 사용합니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[TResponseInputItem]` | 지정된 브랜치의 대화 항목 리스트입니다. |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L485-L586)

<a id="agents.memory.sqlite_session.SQLiteSession.close"></a>

### `close` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.close}

```python
close() -> None
```

데이터베이스 연결을 닫습니다.

소스 코드: [`agents/memory/sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/memory/sqlite_session.py#L546-L585)

### `pop_item` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.pop_item}

`async`

```python
pop_item() -> TResponseInputItem | None
```

현재 브랜치에서 가장 최근 항목을 제거하고 반환합니다.

기본 구현을 재정의하여, 꺼낸 메시지의 `message_structure` 행이 동일한 트랜잭션에서 제거되고 현재 브랜치만 영향을 받게 합니다. 기반 메시지 행은 `delete_branch`와 마찬가지로 다른 브랜치가 더 이상 이를 참조하지 않을 때만 삭제됩니다. 꺼내기로 현재 브랜치의 턴이 비게 되면, 더 이상 존재하지 않는 턴이 사용량 분석에 보고되지 않도록 해당 턴의 `turn_usage` 행도 제거됩니다.

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L782-L887)

### `clear_session` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.clear_session}

`async`

```python
clear_session() -> None
```

이 세션의 모든 항목을 지웁니다.

기본 구현을 재정의하여 `message_structure`와 `turn_usage` 메타데이터 테이블이 동일한 트랜잭션에서 지워지게 합니다. 이러한 행은 `ON DELETE CASCADE` 외래 키를 선언하지만, SQLite는 `PRAGMA foreign_keys=ON`이 설정되지 않으면 외래 키를 강제하지 않습니다. 따라서 오래된 구조 및 사용량 데이터가 남지 않도록 명시적으로 삭제해야 합니다.

이전에 사용된 브랜치 ID는 예약된 상태로 유지되므로, 오래된 세션 인스턴스가 동일한 ID를 재사용한 이후의 브랜치에 쓸 수 없습니다.

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L889-L950)

### `store_run_usage` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.store_run_usage}

`async`

```python
store_run_usage(result: RunResult) -> None
```

현재 대화 턴의 사용량 데이터를 저장합니다.

이는 `Runner.run()`이 완료된 후 호출하도록 설계되었습니다. 필요한 경우 턴 데이터에서 세션 수준 사용량을 집계할 수 있습니다. 나중에 이 세션 인스턴스에서 시작된 추가와 꺼내기는 이 호출이 캡처하는 턴을 변경할 수 없습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `result` | `RunResult` | 실행의 결과입니다. | *필수* |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L952-L1015)

### `create_branch_from_turn` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.create_branch_from_turn}

`async`

```python
create_branch_from_turn(turn_number: int, branch_name: str | None = None) -> str
```

특정 사용자 메시지 턴에서 시작하는 새 브랜치를 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `turn_number` | `int` | 분기할 사용자 메시지의 브랜치 턴 번호입니다. | *필수* |
| `branch_name` | `str \| None` | 브랜치의 선택적 이름입니다. 이전에 사용된 브랜치 ID를 사용해서는 안 됩니다. None이면 자동으로 생성됩니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 새로 만들어진 브랜치의 branch_id입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 턴이 존재하지 않거나, 사용자 메시지를 포함하지 않거나, `branch_name`이 비어 있거나 이 세션에서 이미 사용된 경우입니다. |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L1396-L1413)

### `create_branch_from_content` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.create_branch_from_content}

`async`

```python
create_branch_from_content(
    search_term: str,
    branch_name: str | None = None,
) -> str
```

검색어와 일치하는 첫 번째 사용자 턴에서 브랜치를 만듭니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `search_term` | `str` | 사용자 메시지에서 검색할 텍스트입니다. | *필수* |
| `branch_name` | `str \| None` | 브랜치의 선택적 이름입니다. 이전에 사용된 브랜치 ID를 사용해서는 안 됩니다. None이면 자동으로 생성됩니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 새로 만들어진 브랜치의 branch_id입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 일치하는 턴이 없거나 `branch_name`이 비어 있거나 이 세션에서 이미 사용된 경우입니다. |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L1459-L1483)

### `switch_to_branch` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.switch_to_branch}

`async`

```python
switch_to_branch(branch_id: str) -> None
```

다른 브랜치로 전환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `branch_id` | `str` | 전환할 브랜치입니다. | *필수* |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 브랜치가 존재하지 않는 경우입니다. |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L1485-L1524)

### `delete_branch` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.delete_branch}

`async`

```python
delete_branch(branch_id: str, force: bool = False) -> None
```

브랜치와 연관된 모든 데이터를 삭제합니다.

브랜치 ID는 예약된 상태로 유지되며 이 세션에서 재사용할 수 없습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `branch_id` | `str` | 삭제할 브랜치입니다. | *필수* |
| `force` | `bool` | True이면 현재 브랜치의 삭제를 허용합니다('main'으로 전환됨). | `False` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 브랜치가 존재하지 않거나, 'main'이거나, force 없이 현재 브랜치를 삭제하려는 경우입니다. |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L1526-L1605)

### `list_branches` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.list_branches}

`async`

```python
list_branches() -> list[dict[str, Any]]
```

이 세션의 모든 브랜치를 나열합니다.

**반환값:**

- `list[dict[str, Any]]`

    다음을 포함하는 브랜치 정보 딕셔너리의 리스트입니다.

    - 'branch_id': 브랜치 식별자
    - 'message_count': 브랜치의 메시지 수
    - 'user_turns': 브랜치의 사용자 턴 수
    - 'is_current': 현재 브랜치인지 여부
    - 'created_at': 브랜치가 처음 만들어진 시각

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L1607-L1663)

### `get_conversation_turns` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.get_conversation_turns}

`async`

```python
get_conversation_turns(branch_id: str | None = None) -> list[dict[str, Any]]
```

쉽게 탐색하고 분기를 결정할 수 있도록 콘텐츠와 함께 사용자 턴을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `branch_id` | `str \| None` | 턴을 가져올 브랜치입니다(None이면 현재 브랜치). | `None` |

**반환값:**

- `list[dict[str, Any]]`

    다음을 포함하는 턴 정보 딕셔너리의 리스트입니다.

    - 'turn': 브랜치 턴 번호
    - 'content': 사용자 메시지 콘텐츠(잘림)
    - 'full_content': 전체 사용자 메시지 콘텐츠
    - 'timestamp': 턴이 만들어진 시각
    - 'can_branch': 항상 True(모든 사용자 메시지에서 분기 가능)

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L1983-L2037)

### `find_turns_by_content` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.find_turns_by_content}

`async`

```python
find_turns_by_content(
    search_term: str,
    branch_id: str | None = None,
) -> list[dict[str, Any]]
```

특정 콘텐츠를 포함하는 사용자 턴을 찾습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `search_term` | `str` | 사용자 메시지에서 검색할 텍스트입니다. | *필수* |
| `branch_id` | `str \| None` | 검색할 브랜치입니다(None이면 현재 브랜치). | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[dict[str, Any]]` | get_conversation_turns()와 동일한 형식의 일치하는 턴 리스트입니다. |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L2039-L2057)

### `get_conversation_by_turns` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.get_conversation_by_turns}

`async`

```python
get_conversation_by_turns(
    branch_id: str | None = None,
) -> dict[int, list[dict[str, str | None]]]
```

지정된 브랜치의 대화를 사용자 턴별로 그룹화하여 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `branch_id` | `str \| None` | 대화를 가져올 브랜치입니다(None이면 현재 브랜치). | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `dict[int, list[dict[str, str \| None]]]` | 턴 번호를 메시지 메타데이터 리스트에 매핑하는 딕셔너리입니다. |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L2118-L2153)

### `get_tool_usage` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.get_tool_usage}

`async`

```python
get_tool_usage(branch_id: str | None = None) -> list[tuple[str, int, int]]
```

지정된 브랜치의 모든 도구 사용을 턴별로 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `branch_id` | `str \| None` | 도구 사용을 가져올 브랜치입니다(None이면 현재 브랜치). | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[tuple[str, int, int]]` | (tool_name, usage_count, turn_number)를 담은 튜플의 리스트입니다. |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L2155-L2215)

### `get_session_usage` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.get_session_usage}

`async`

```python
get_session_usage(branch_id: str | None = None) -> dict[str, int] | None
```

세션 또는 특정 브랜치의 누적 사용량을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `branch_id` | `str \| None` | 제공하면 해당 브랜치의 사용량만 가져옵니다. None이면 모든 브랜치를 가져옵니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `dict[str, int] \| None` | 사용량 통계 딕셔너리이며, 사용량 데이터가 없으면 None입니다. |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L2217-L2273)

### `get_turn_usage` {#agents.extensions.memory.advanced_sqlite_session.AdvancedSQLiteSession.get_turn_usage}

`async`

```python
get_turn_usage(
    user_turn_number: int | None = None,
    branch_id: str | None = None,
) -> list[dict[str, Any]] | dict[str, Any]
```

전체 JSON 토큰 세부 정보와 함께 턴별 사용량 통계를 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `user_turn_number` | `int \| None` | 사용량을 가져올 특정 턴입니다. None이면 모든 턴을 반환합니다. | `None` |
| `branch_id` | `str \| None` | 사용량을 가져올 브랜치입니다(None이면 현재 브랜치). | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[dict[str, Any]] \| dict[str, Any]` | 특정 턴의 사용량 데이터 딕셔너리 또는 모든 턴에 대한 딕셔너리의 리스트입니다. |

소스 코드: [`agents/extensions/memory/advanced_sqlite_session.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/memory/advanced_sqlite_session.py#L2275-L2379)

