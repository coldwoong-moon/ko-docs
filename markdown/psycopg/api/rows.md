<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/rows.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `rows`: 행 팩토리 구현

이 모듈은 몇 가지 범용 `RowFactory` 구현을 제공합니다. 이를 사용하면 데이터베이스에서 기본 튜플보다 더 복잡한 구조로 데이터를 가져올 수 있습니다.

이 객체들을 사용하는 방법은 [새 행 팩토리 만들기](../advanced/rows.md#row-factory-create)를 확인하세요.

**type psycopg.rows.Row**
  커서가 (예를 들어 [`fetchone()`](cursors.md#psycopg.Cursor.fetchone "psycopg.Cursor.fetchone")으로) 반환하는 레코드의 타입. 커서의 행 팩토리에 따라 달라집니다. 기본적으로 레코드는 튜플입니다. 자세한 내용은 [정적 타이핑](../advanced/typing.md#static-typing)을 참고하세요.

**psycopg.rows.tuple_row(*cursor: [Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[Any] | [AsyncCursor](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")[Any]*) → [RowMaker](#psycopg.rows.RowMaker "psycopg.rows.RowMaker")[TupleRow]**
  행을 단순한 튜플로 나타내는 행 팩토리.

  [`connect()`](connections.md#psycopg.Connection.connect "psycopg.Connection.connect")나 [`cursor()`](connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")를 `row_factory` 매개변수 없이 호출할 때 사용되는 기본 팩토리입니다.

  예제:

  ```python
  >>> cur = conn.cursor(row_factory=tuple_row)
  >>> cur.execute("SELECT 10 AS foo, 'hello' AS bar").fetchone()
  (10, 'hello')
  ```

**psycopg.rows.dict_row(*cursor: [Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[Any] | [AsyncCursor](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")[Any]*) → [RowMaker](#psycopg.rows.RowMaker "psycopg.rows.RowMaker")[DictRow]**
  행을 딕셔너리로 나타내는 행 팩토리.

  딕셔너리의 키는 반환된 열의 이름에서 가져옵니다.

  예제:

  ```python
  >>> cur = conn.cursor(row_factory=dict_row)
  >>> cur.execute("SELECT 10 AS foo, 'hello' AS bar").fetchone()
  {'foo': 10, 'bar': 'hello'}
  ```

**psycopg.rows.namedtuple_row(*cursor: [Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[Any] | [AsyncCursor](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")[Any]*) → [RowMaker](#psycopg.rows.RowMaker "psycopg.rows.RowMaker")[NamedTuple]**
  행을 [`namedtuple`](../../python/library/collections.md#collections.namedtuple "(in Python v3.15)")로 나타내는 행 팩토리.

  필드 이름은 반환된 열의 이름에서 가져오며, 유효하지 않은 이름을 처리하기 위해 약간 변형합니다.

  예제:

  ```python
  >>> cur = conn.cursor(row_factory=namedtuple_row)
  >>> cur.execute("SELECT 10 AS foo, 'hello' AS bar").fetchone()
  Row(foo=10, bar='hello')
  ```

**psycopg.rows.scalar_row(*cursor: [Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[Any] | [AsyncCursor](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")[Any]*) → [RowMaker](#psycopg.rows.RowMaker "psycopg.rows.RowMaker")[Any]**
  첫 번째 열을 스칼라 값으로 반환하는 행 팩토리를 생성합니다.

  예제:

  ```python
  >>> cur = conn.cursor(row_factory=scalar_row)
  >>> cur.execute("SELECT 10 AS foo, 'hello' AS bar").fetchone()
  10
  ```

  버전 3.2에 추가.

**psycopg.rows.class_row(*cls: type[T]*) → [BaseRowFactory](#psycopg.rows.BaseRowFactory "psycopg.rows.BaseRowFactory")[T]**
  행을 `cls` 클래스의 인스턴스로 나타내는 행 팩토리를 생성합니다.

  클래스는 모든 출력 열 이름을 키워드 매개변수로 지원해야 합니다.

  **매개변수:**
    **cls** – 각 행에 대해 반환할 클래스. 쿼리가 반환하는 필드를 키워드 인수로 지원해야 합니다.

  **반환 형식:**
    `Callable[[Cursor],` [`RowMaker`](#psycopg.rows.RowMaker "psycopg.rows.RowMaker")[~T]]

  행 팩토리가 아니라 행 팩토리를 만드는 팩토리입니다. `row_factory=class_row(MyClass)`를 지정하면 가져올 때 `MyClass` 객체를 반환하는 연결과 커서가 만들어집니다.

  예제:

  ```python
  from dataclasses import dataclass
  import psycopg
  from psycopg.rows import class_row

  @dataclass
  class Person:
      first_name: str
      last_name: str
      age: int = None

  conn = psycopg.connect()
  cur = conn.cursor(row_factory=class_row(Person))

  cur.execute("select 'John' as first_name, 'Smith' as last_name").fetchone()
  # Person(first_name='John', last_name='Smith', age=None)
  ```

**psycopg.rows.args_row(*func: Callable[..., T]*) → [BaseRowFactory](#psycopg.rows.BaseRowFactory "psycopg.rows.BaseRowFactory")[T]**
  모든 행에 대해 위치 매개변수로 `func`를 호출하는 행 팩토리를 생성합니다.

  **매개변수:**
    **func** – 각 행에 대해 호출할 함수. 쿼리가 반환하는 필드를 위치 인수로 지원해야 합니다.

**psycopg.rows.kwargs_row(*func: Callable[..., T]*) → [BaseRowFactory](#psycopg.rows.BaseRowFactory "psycopg.rows.BaseRowFactory")[T]**
  모든 행에 대해 키워드 매개변수로 `func`를 호출하는 행 팩토리를 생성합니다.

  **매개변수:**
    **func** – 각 행에 대해 호출할 함수. 쿼리가 반환하는 필드를 키워드 인수로 지원해야 합니다.

## 형식적인 행 프로토콜

이 객체들은 [mypy](https://mypy.readthedocs.io/) 같은 정적 타입 검사를 위해 직접 만든 행 어댑터를 기술하는 데 사용할 수 있습니다.

**class psycopg.rows.RowMaker**
  값의 시퀀스를 받아 객체를 반환하는 콜러블 프로토콜.

  값의 시퀀스는 데이터베이스 쿼리가 반환한 것으로, 이미 올바른 Python 타입으로 변환되어 있습니다. 반환값은 프로그램이 받고자 하는 객체입니다. 기본적으로([`tuple_row()`](#psycopg.rows.tuple_row "psycopg.rows.tuple_row")) 단순한 튜플이지만 어떤 타입의 객체든 될 수 있습니다.

  일반적으로 `RowMaker` 함수는 [`RowFactory`](#psycopg.rows.RowFactory "psycopg.rows.RowFactory")가 반환합니다.

  **__call__(*values: Sequence[Any]*) → [Row](#psycopg.rows.Row "psycopg.rows.Row")**
    데이터베이스에서 온 값의 시퀀스를 완성된 객체로 변환합니다.

**class psycopg.rows.RowFactory**
  [`Cursor`](cursors.md#psycopg.Cursor "psycopg.Cursor")를 받아 [`RowMaker`](#psycopg.rows.RowMaker "psycopg.rows.RowMaker")를 반환하는 콜러블 프로토콜.

  `RowFactory`는 일반적으로 `Cursor`가 결과를 받을 때 호출됩니다. 이렇게 하면 커서의 상태(예를 들어 [`description`](cursors.md#psycopg.Cursor.description "psycopg.Cursor.description") 어트리뷰트)를 검사해 `RowMaker`가 완전한 객체를 만들도록 도울 수 있습니다.

  예를 들어 [`dict_row()`](#psycopg.rows.dict_row "psycopg.rows.dict_row") `RowFactory`는 열 이름을 사용해 딕셔너리의 키를 정의하고, 값을 사용해 각 레코드의 딕셔너리를 만드는 `RowMaker` 함수를 반환합니다.

  **__call__(*cursor: [Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[[Row](#psycopg.rows.Row "psycopg.rows.Row")]*) → [RowMaker](#psycopg.rows.RowMaker "psycopg.rows.RowMaker")[[Row](#psycopg.rows.Row "psycopg.rows.Row")]**
    커서의 결과를 검사하고 행을 변환할 [`RowMaker`](#psycopg.rows.RowMaker "psycopg.rows.RowMaker")를 반환합니다.

**class psycopg.rows.AsyncRowFactory**
  [`RowFactory`](#psycopg.rows.RowFactory "psycopg.rows.RowFactory")와 같지만 비동기 커서를 인수로 받습니다.

**class psycopg.rows.BaseRowFactory**
  [`RowFactory`](#psycopg.rows.RowFactory "psycopg.rows.RowFactory")와 같지만 두 종류의 커서를 모두 인수로 받습니다.

`RowFactory`와 `AsyncRowFactory`를 모두 구현하는 객체를 만들기는 쉽습니다. 보통 행 팩토리를 구현하는 데 필요한 것은 커서의 [`description`](cursors.md#psycopg.Cursor.description "psycopg.Cursor.description")에 접근하는 것뿐이며, 이는 두 종류의 커서가 모두 제공합니다.
