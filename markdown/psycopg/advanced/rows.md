<!-- 원문: https://www.psycopg.org/psycopg3/docs/advanced/rows.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 행 팩토리

커서의 `fetch*` 메서드는 기본적으로 데이터베이스에서 받은 레코드를 튜플로 반환합니다. 사용자 지정 *행 팩토리*를 사용해 프로그래머의 필요에 더 잘 맞게 바꿀 수 있습니다.

[`psycopg.rows`](../api/rows.md#module-psycopg.rows "psycopg.rows") 모듈은 바로 사용할 수 있는 여러 행 팩토리를 제공합니다. 예를 들어 레코드를 딕셔너리로 반환하려면 [`dict_row`](../api/rows.md#psycopg.rows.dict_row "psycopg.rows.dict_row")를 사용할 수 있습니다:

```python
>>> from psycopg.rows import dict_row

>>> conn = psycopg.connect(DSN, row_factory=dict_row)

>>> conn.execute("select 'John Doe' as name, 33 as age").fetchone()
{'name': 'John Doe', 'age': 33}
```

`row_factory` 매개변수는 [`connect()`](../api/connections.md#psycopg.Connection.connect "psycopg.Connection.connect") 메서드와 [`cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor") 메서드가 지원합니다. 나중에 지정한 `row_factory`가 앞서 지정한 것을 재정의합니다. [`Connection.row_factory`](../api/connections.md#psycopg.Connection.row_factory "psycopg.Connection.row_factory")나 [`Cursor.row_factory`](../api/cursors.md#psycopg.Cursor.row_factory "psycopg.Cursor.row_factory") 어트리뷰트를 변경해 무엇을 반환할지 바꿀 수도 있습니다:

```python
>>> cur = conn.cursor(row_factory=dict_row)
>>> cur.execute("select 'John Doe' as name, 33 as age").fetchone()
{'name': 'John Doe', 'age': 33}

>>> from psycopg.rows import namedtuple_row
>>> cur.row_factory = namedtuple_row
>>> cur.execute("select 'John Doe' as name, 33 as age").fetchone()
Row(name='John Doe', age=33)
```

원하는 객체를 반환하려면 [`class_row`](../api/rows.md#psycopg.rows.class_row "psycopg.rows.class_row")나 [`args_row`](../api/rows.md#psycopg.rows.args_row "psycopg.rows.args_row") 같은 행 팩토리 *생성기*를 사용하거나 [행 팩토리를 직접 작성](#row-factory-create)할 수 있습니다:

```python
>>> from dataclasses import dataclass

>>> @dataclass
... class Person:
...     name: str
...     age: int
...     weight: Optional[int] = None

>>> from psycopg.rows import class_row
>>> cur = conn.cursor(row_factory=class_row(Person))
>>> cur.execute("select 'John Doe' as name, 33 as age").fetchone()
Person(name='John Doe', age=33, weight=None)
```

참고

`Connection`이나 `Cursor` 생성자에서 어떤 `row_factory`를 선택하는지에 따라, 정적 타입 검사를 위해 객체에 붙는 어노테이션이 달라집니다.

예를 들어 `row_factory=dict_row`를 선언하면 커서의 `fetchall()`이 `list[tuple[Any, ...]]` 대신 `list[dict[str, Any]]`를 반환하는 것으로 어노테이션됩니다.

자세한 내용은 [정적 타이핑](typing.md#static-typing)을 확인하세요.

## 새 행 팩토리 만들기

*행 팩토리*는 [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor") 객체를 받아 다른 콜러블인 *행 생성기(row maker)*를 반환하는 콜러블입니다. 행 생성기는 원시 데이터(값의 시퀀스)를 받아 원하는 객체를 반환합니다.

행 팩토리의 역할은 쿼리 결과를 검사하고(쿼리가 실행되어 커서에서 [`description`](../api/cursors.md#psycopg.Cursor.description "psycopg.Cursor.description")과 [`pgresult`](../api/cursors.md#psycopg.Cursor.pgresult "psycopg.Cursor.pgresult") 같은 프로퍼티를 사용할 수 있게 된 뒤에 호출됩니다), 반복 호출하기에 효율적인 콜러블을 준비하는 것입니다(예를 들어 열 이름을 추출하고 정리해 지역 변수에 저장해 두기 때문에 효율적입니다).

형식적으로 이 객체들은 [`RowFactory`](../api/rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")와 [`RowMaker`](../api/rows.md#psycopg.rows.RowMaker "psycopg.rows.RowMaker") 프로토콜로 표현됩니다.

`RowFactory` 객체는 예를 들어 다음과 같이 클래스로 구현하거나:

```python
from typing import Any, Sequence
from psycopg import Cursor

class DictRowFactory:
    def __init__(self, cursor: Cursor[Any]):
        self.fields = [c.name for c in cursor.description]

    def __call__(self, values: Sequence[Any]) -> dict[str, Any]:
        return dict(zip(self.fields, values))
```

중첩 함수로 구현할 수 있습니다.

```python
def dict_row_factory(cursor: Cursor[Any]) -> RowMaker[dict[str, Any]]:
    fields = [c.name for c in cursor.description]

    def make_row(values: Sequence[Any]) -> dict[str, Any]:
        return dict(zip(fields, values))

    return make_row
```

이후 [`Connection.connect()`](../api/connections.md#psycopg.Connection.connect "psycopg.Connection.connect")나 [`Connection.cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")에 `row_factory` 인수를 지정하거나 [`Connection.row_factory`](../api/connections.md#psycopg.Connection.row_factory "psycopg.Connection.row_factory") 어트리뷰트를 설정해 사용할 수 있습니다.

```python
conn = psycopg.connect(row_factory=DictRowFactory)
cur = conn.execute("SELECT first_name, last_name, age FROM persons")
person = cur.fetchone()
print(f"{person['first_name']} {person['last_name']}")
```
