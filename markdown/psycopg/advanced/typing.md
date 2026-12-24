<!-- 원문: https://www.psycopg.org/psycopg3/docs/advanced/typing.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 정적 타이핑

Psycopg 소스 코드에는 [**PEP 0484**](https://peps.python.org/pep-0484/) 타입 힌트에 따라 어노테이션이 달려 있으며, 현재 버전의 [Mypy](http://mypy-lang.org/)를 `--strict` 모드로 사용해 검사합니다.

애플리케이션도 Mypy로 검사한다면 Psycopg 타입을 활용해 Psycopg 객체와 데이터베이스가 반환한 데이터를 올바르게 사용하는지 검증할 수 있습니다.

## 제네릭 타입

Psycopg의 [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection")과 [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor") 객체는 [`Generic`](../../python/library/typing.md#typing.Generic "(in Python v3.15)") 객체이며, 반환되는 레코드의 타입인 `Row` 매개변수를 지원합니다. 이 매개변수는 생성자나 [`cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor") 메서드에 `row_factory` 매개변수를 전달해 설정할 수 있습니다.

기본적으로 [`Cursor.fetchall()`](../api/cursors.md#psycopg.Cursor.fetchall "psycopg.Cursor.fetchall")처럼 레코드를 생성하는 메서드는 크기와 내용을 알 수 없는 일반 튜플을 반환합니다. 따라서 [`connect()`](../api/module.md#psycopg.connect "psycopg.connect") 함수는 `psycopg.Connection[tuple[Any, ...]]` 타입의 객체를, [`Connection.cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")는 `psycopg.Cursor[tuple[Any, ...]]` 타입의 객체를 반환합니다. 범용 연결 코드를 작성한다면 `Connection[Any]`와 `Cursor[Any]` 같은 어노테이션을 사용하는 것이 실용적일 수 있습니다.

```python
conn = psycopg.connect() # type is psycopg.Connection[tuple[Any, ...]]

cur = conn.cursor()      # type is psycopg.Cursor[tuple[Any, ...]]

rec = cur.fetchone()     # type is tuple[Any, ...] | None

rec = next(cur)          # type is tuple[Any, ...]

recs = cur.fetchall()    # type is List[tuple[Any, ...]]
```

## 반환되는 행의 타입

데이터를 다른 타입으로, 예를 들어 딕셔너리로 반환하는 연결과 커서를 사용하려면 [`connect()`](../api/connections.md#psycopg.Connection.connect "psycopg.Connection.connect")와 [`cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor") 메서드의 `row_factory` 인수를 사용할 수 있습니다. 이 인수는 커서의 가져오기 메서드가 어떤 타입의 레코드를 반환할지 제어하고, 반환되는 객체에 그에 맞는 어노테이션을 붙입니다. 자세한 내용은 [행 팩토리](rows.md#row-factories)를 참고하세요.

```python
dconn = psycopg.connect(row_factory=dict_row)
# dconn type is psycopg.Connection[dict[str, Any]]

dcur = conn.cursor(row_factory=dict_row)
dcur = dconn.cursor()
# dcur type is psycopg.Cursor[dict[str, Any]] in both cases

drec = dcur.fetchone()
# drec type is dict[str, Any] | None
```

## `fetchone()`의 답답함

버전 3.3에서 변경.

정적 타입 검사기를 사용하고 있고 커서가 정확히 한 개의 레코드를 반환한다고 100% 확신하는데도 반환된 행이 `None`일 수 있다는 말을 들으면 답답합니다. 예를 들면 다음과 같습니다.

```python
import psycopg
from psycopg.rows import scalar_row

def count_records() -> int:
    conn = psycopg.connect()
    cur = conn.cursor(row_factory=scalar_row)
    cur.execute("SELECT count(*) FROM mytable")
    rv: int = cur.fetchone()  # mypy error here
    return rv
```

`count(*)`는 테이블이 비어 있더라도 항상 숫자가 담긴 레코드를 반환합니다(그냥 0을 보고합니다). 하지만 Mypy는 *incompatible types in assignment (expression has type “Any | None”, variable has type “int”)* 같은 오류를 보고합니다. 이 오류를 우회하려면 `if`나 `assert`, 또는 다른 우회 방법(`(rv,) = cur.fetchall()`이나 그 밖의 끔찍한 편법)을 사용해야 합니다.

Psycopg 3.3부터 커서는 [이터레이터](https://docs.python.org/3/glossary.html#term-iterable)이므로 [`next`](../../python/builtins/functions.md#next "(in Python v3.15)") 함수를 지원합니다. `next(cur)`는 `cur.fetchone()`처럼 동작하지만 행을 반환하는 것이 보장됩니다(결과 집합에 행이 없으면 아무것도 반환하지 않고 `StopIteration`을 발생시킵니다). 따라서 위 함수는 다음과 같이 끝낼 수 있습니다.

```python
def count_records() -> int:
    ...
    rv: int = next(cur)
    return rv
```

그러면 정적 검사기도 만족합니다.

마찬가지로 비동기 코드에서는 `await` [`anext`](../../python/builtins/functions.md#anext "(in Python v3.15)")`(cur)` 표현식을 사용할 수 있습니다.

## 제네릭 풀 타입

버전 3.2에 추가.

[`ConnectionPool`](../api/pool.md#psycopg_pool.ConnectionPool "psycopg_pool.ConnectionPool") 클래스와 비슷한 클래스들은 `connection_class` 인수에 대해 제네릭입니다. [`connection()`](../api/pool.md#psycopg_pool.ConnectionPool.connection "psycopg_pool.ConnectionPool.connection") 메서드에는 그 타입의 연결을 반환한다는 어노테이션이 붙어 있으며, 반환되는 레코드는 [반환되는 행의 타입](#row-factory-static)에서 설명한 규칙을 따릅니다.

현재로서는 제네릭 클래스를 `connection_class`로 사용할 경우 `kwargs`에 `row_factory`를 일관되게 지정해야 한다는 점에 유의하세요. 그러지 않으면 타입 시스템과 런타임이 일치하지 않습니다.

```python
from psycopg import Connection
from psycopg.rows import DictRow, dict_row

with ConnectionPool(
    connection_class=Connection[DictRow],   # provides type hinting
    kwargs={"row_factory": dict_row},       # works at runtime
) as pool:
    # reveal_type(pool): ConnectionPool[Connection[dict[str, Any]]]

    with pool.connection() as conn:
        # reveal_type(conn): Connection[dict[str, Any]]

        row = conn.execute("SELECT now()").fetchone()
        # reveal_type(row): dict[str, Any] | None

        print(row)  # {"now": datetime.datetime(...)}
```

제네릭이 아닌 `Connection` 서브클래스(반환되는 행의 타입이 매개변수화되지 않은 것)를 사용한다면 `kwargs`를 지정할 필요가 없습니다.

```python
class MyConnection(Connection[DictRow]):
    def __init__(self, *args, **kwargs):
        kwargs["row_factory"] = dict_row
        super().__init__(*args, **kwargs)

with ConnectionPool(connection_class=MyConnection) as pool:
    # reveal_type(pool): ConnectionPool[MyConnection]

    with pool.connection() as conn:
        # reveal_type(conn): MyConnection

        row = conn.execute("SELECT now()").fetchone()
        # reveal_type(row): dict[str, Any] | None

        print(row)  # {"now": datetime.datetime(...)}
```

## 예제: 레코드를 Pydantic 모델로 반환하기

[Pydantic](https://pydantic-docs.helpmanual.io/)을 사용하면 런타임에 정적 타이핑을 강제할 수 있습니다. Pydantic 모델 팩토리를 사용하면 Mypy로 코드를 정적으로 검사할 수 있고, 데이터베이스를 쿼리할 때 반환된 행이 모델과 호환되지 않으면 예외가 발생합니다.

다음 예제는 `mypy --strict`로 검사해도 아무 문제가 보고되지 않습니다. 호환되지 않는 데이터를 반환하는 쿼리에 `Person`을 사용하면 Pydantic도 런타임 오류를 발생시킵니다.

```python
from datetime import date
from typing import Optional

import psycopg
from psycopg.rows import class_row
from pydantic import BaseModel

class Person(BaseModel):
    id: int
    first_name: str
    last_name: str
    dob: Optional[date]

def fetch_person(id: int) -> Person:
    with psycopg.connect() as conn:
        with conn.cursor(row_factory=class_row(Person)) as cur:
            cur.execute(
                """
                SELECT id, first_name, last_name, dob
                FROM (VALUES
                    (1, 'John', 'Doe', '2000-01-01'::date),
                    (2, 'Jane', 'White', NULL)
                ) AS data (id, first_name, last_name, dob)
                WHERE id = %(id)s;
                """,
                {"id": id},
            )
            obj = cur.fetchone()

            # reveal_type(obj) would return 'Optional[Person]' here

            if not obj:
                raise KeyError(f"person {id} not found")

            # reveal_type(obj) would return 'Person' here

            return obj

for id in [1, 2]:
    p = fetch_person(id)
    if p.dob:
        print(f"{p.first_name} was born in {p.dob.year}")
    else:
        print(f"Who knows when {p.first_name} was born")
```

## 쿼리의 리터럴 문자열 검사하기

[**PEP 675**](https://peps.python.org/pep-0675/)에 따르면 [`execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute") 메서드와 비슷한 메서드는 리터럴 문자열만 입력으로 받아야 합니다. 즉 쿼리는 임의의 문자열 표현식이 아니라 코드에 있는 리터럴 문자열에서 와야 합니다.

예를 들어 쿼리에 인수를 전달하는 일은 문자열 조립이 아니라 `execute()`의 두 번째 인수로 해야 합니다.

```python
def get_record(conn: psycopg.Connection[Any], id: int) -> Any:
    cur = conn.execute("SELECT * FROM my_table WHERE id = %s" % id)  # BAD!
    return cur.fetchone()

# the function should be implemented as:

def get_record(conn: psycopg.Connection[Any], id: int) -> Any:
    cur = conn.execute("select * FROM my_table WHERE id = %s", (id,))
    return cur.fetchone()
```

쿼리를 동적으로 조립한다면 [`sql.SQL`](../api/sql.md#psycopg.sql.SQL "psycopg.sql.SQL") 객체와 비슷한 객체를 사용해 테이블 이름과 필드 이름을 안전하게 이스케이프해야 합니다. `SQL()` 객체의 매개변수는 리터럴 문자열이어야 합니다.

```python
def count_records(conn: psycopg.Connection[Any], table: str) -> int:
    query = "SELECT count(*) FROM %s" % table  # BAD!
    return conn.execute(query).fetchone()[0]

# the function should be implemented as:

def count_records(conn: psycopg.Connection[Any], table: str) -> int:
    query = sql.SQL("SELECT count(*) FROM {}").format(sql.Identifier(table))
    return conn.execute(query).fetchone()[0]
```

이 글을 쓰는 시점에 이 검사를 구현한 Python 정적 분석기는 없습니다([mypy는 구현하지 않았고](https://github.com/python/mypy/issues/12554), [Pyre](https://pyre-check.org/)는 구현했지만 [아직 Psycopg와 함께 동작하지 않습니다](https://github.com/facebook/pyre-check/issues/636)). 타입 검사기의 지원이 완성되면 위의 잘못된 문들은 오류로 보고될 것입니다.
