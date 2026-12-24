<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/sql.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `sql`: SQL 문자열 조립

이 모듈에는 SQL을 편리하고 안전한 방식으로 동적으로 생성하는 데 유용한 객체와 함수가 들어 있습니다. SQL 식별자(예: 테이블 이름과 필드 이름)는 쿼리 인수처럼 [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute") 메서드에 전달할 수 없습니다:

```python
# This will not work
table_name = 'my_table'
cur.execute("INSERT INTO %s VALUES (%s, %s)", [table_name, 10, 20])
```

SQL 쿼리는 인수가 병합되기 전에 조립되어야 합니다. 예를 들면 다음과 같습니다:

```python
# This works, but it is not optimal
table_name = 'my_table'
cur.execute(
    "INSERT INTO %s VALUES (%%s, %%s)" % table_name,
    [10, 20])
```

어느 정도 동작하기는 하지만 언제 사고가 나도 이상하지 않습니다. 테이블 이름이 유효하지 않은 SQL 리터럴이어서 따옴표 처리가 필요할 수 있습니다. 테이블 이름이 신뢰할 수 없는 출처에서 온다면 보안 문제는 훨씬 더 심각합니다.

참고

저수준 함수 [`escape_identifier()`](pq.md#psycopg.pq.Escaping.escape_identifier "psycopg.pq.Escaping.escape_identifier")를 사용해 단일 식별자를 이스케이프할 수 있지만, 이 함수는 `bytes`를 다루므로 실제로 사용하기에 번거롭습니다. 동적 쿼리를 안전하게 만들 때 권장하는 방법은 아래에서 설명하는 `psycopg.sql` 모듈입니다.

`psycopg.sql` 모듈이 제공하는 객체를 사용하면, 문의 가변 부분을 쿼리 매개변수와 명확히 구분하면서 SQL 문을 즉석에서 생성할 수 있습니다:

```python
from psycopg import sql

cur.execute(
    sql.SQL("INSERT INTO {} VALUES (%s, %s)")
        .format(sql.Identifier('my_table')),
    [10, 20])
```

## 모듈 사용법

보통 쿼리의 템플릿을 `{}` 스타일 플레이스홀더가 있는 [`SQL`](#psycopg.sql.SQL "psycopg.sql.SQL") 인스턴스로 표현하고, [`format()`](#psycopg.sql.SQL.format "psycopg.sql.SQL.format")을 사용해 가변 부분을 병합해야 합니다. 가변 부분은 모두 [`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable")의 서브클래스여야 합니다. 쿼리에 여전히 `%s` 스타일 플레이스홀더를 두고 [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")에 값을 전달할 수 있습니다. 이러한 값 플레이스홀더는 `format()`이 건드리지 않습니다:

```python
query = sql.SQL("SELECT {field} FROM {table} WHERE {pkey} = %s").format(
    field=sql.Identifier('my_name'),
    table=sql.Identifier('some_table'),
    pkey=sql.Identifier('id'))
```

결과 객체는 [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute"), [`executemany()`](cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany"), [`copy()`](cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy") 같은 커서 메서드에 직접 전달하도록 만들어졌지만, [`as_string()`](#psycopg.sql.Composable.as_string "psycopg.sql.Composable.as_string") 메서드를 사용해 쿼리를 Python 문자열로 조립하는 데도 사용할 수 있습니다:

```python
cur.execute(query, (42,))
full_query = query.as_string(cur)
```

쿼리의 일부가 쉼표로 구분된 필드 이름 목록처럼 길이가 변하는 인수의 시퀀스라면, [`SQL.join()`](#psycopg.sql.SQL.join "psycopg.sql.SQL.join") 메서드로 쿼리에 전달할 수 있습니다:

```python
query = sql.SQL("SELECT {fields} FROM {table}").format(
    fields=sql.SQL(',').join([
        sql.Identifier('field1'),
        sql.Identifier('field2'),
        sql.Identifier('field3'),
    ]),
    table=sql.Identifier('some_table'))
```

## `sql` 객체

`sql` 객체의 상속 계층은 다음과 같습니다.

[`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable"): 공통 인터페이스를 제공하는 기본 클래스

`|__` [`SQL`](#psycopg.sql.SQL "psycopg.sql.SQL"): SQL 쿼리의 리터럴 조각

`|__` [`Identifier`](#psycopg.sql.Identifier "psycopg.sql.Identifier"): PostgreSQL 식별자 또는 점으로 구분된 식별자의 시퀀스

`|__` [`Literal`](#psycopg.sql.Literal "psycopg.sql.Literal"): 쿼리에 하드코딩되는 값

`|__` [`Placeholder`](#psycopg.sql.Placeholder "psycopg.sql.Placeholder"): `%s` 스타일 플레이스홀더로, 값은 나중에 [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute") 등으로 추가됩니다

`|__` [`Composed`](#psycopg.sql.Composed "psycopg.sql.Composed"): `Composable` 인스턴스의 시퀀스.

**class psycopg.sql.Composable**
  SQL 문자열을 조립하는 데 사용할 수 있는 객체의 추상 기본 클래스.

  `Composable` 객체는 `+` 연산자로 결합할 수 있습니다. 결과는 결합된 객체가 담긴 [`Composed`](#psycopg.sql.Composed "psycopg.sql.Composed") 인스턴스입니다. 정수 인수와 함께 `*` 연산자도 지원됩니다. 결과는 왼쪽 인수를 요청한 횟수만큼 반복한 `Composed` 인스턴스입니다.

  `SQL`과 `Composed` 객체는 쿼리 문자열 대신 [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute"), [`executemany()`](cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany"), [`copy()`](cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy")에 직접 전달할 수 있습니다.

  **as_string(*context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*) → str**
    객체의 값을 문자열로 반환합니다.

    **매개변수:**
      **context** – 문자열을 평가할 컨텍스트.

  버전 3.2에서 변경: `context` 매개변수는 선택 사항입니다.

  경고

  컨텍스트를 지정하지 않으면 결과는 ‘일반적인’ 것이 되며 특정 대상 연결에 맞추어지지 않습니다. 연결 인코딩이나 이스케이프 스타일 같은 세부 사항은 고려되지 않습니다.

  **abstractmethod as_bytes(*context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*) → bytes**
    객체의 값을 바이트로 반환합니다.

    **매개변수:**
      **context** – 객체를 평가할 컨텍스트.

    이 메서드는 쿼리 문자열 대신 `Composable`이 전달되면 [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute"), [`executemany()`](cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany"), [`copy()`](cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy")가 자동으로 호출합니다.

  버전 3.2에서 변경: `context` 매개변수는 선택 사항입니다. 자세한 내용은 [`as_string`](#psycopg.sql.as_string "psycopg.sql.as_string")을 참고하세요.

**class psycopg.sql.SQL(*obj: [LiteralString](../../python/library/typing.md#typing.LiteralString "(in Python v3.15)")*)**
  SQL 문의 조각을 나타내는 [`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable").

  `SQL`은 쿼리의 가변 부분(예: 필드 이름이나 테이블 이름)을 병합할 템플릿을 만드는 데 유용한 [`join()`](#psycopg.sql.SQL.join "psycopg.sql.SQL.join")과 [`format()`](#psycopg.sql.SQL.format "psycopg.sql.SQL.format") 메서드를 제공합니다.

  `obj` 문자열은 어떤 형태의 이스케이프도 거치지 않으므로 가변 식별자나 값을 나타내기에 적합하지 않습니다. 템플릿이나 SQL 문의 조각을 나타내는 상수 문자열을 전달하는 데만 사용해야 합니다. 가변 부분을 나타내려면 [`Identifier`](#psycopg.sql.Identifier "psycopg.sql.Identifier")나 [`Literal`](#psycopg.sql.Literal "psycopg.sql.Literal") 같은 다른 객체를 사용하세요.

  `SQL` 객체는 쿼리 문자열 대신 [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute"), [`executemany()`](cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany"), [`copy()`](cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy")에 직접 전달할 수 있습니다.

  예제:

  ```python
  >>> query = sql.SQL("SELECT {0} FROM {1}").format(
  ...    sql.SQL(', ').join([sql.Identifier('foo'), sql.Identifier('bar')]),
  ...    sql.Identifier('table'))
  >>> print(query.as_string(conn))
  SELECT "foo", "bar" FROM "table"
  ```

  버전 3.1에서 변경: 입력 객체는 [`LiteralString`](../../python/library/typing.md#typing.LiteralString "(in Python v3.15)")이어야 합니다. 자세한 내용은 [**PEP 675**](https://peps.python.org/pep-0675/)를 참고하세요.

  **format(args: Any*, *kwargs: Any*) → [Composed](#psycopg.sql.Composed "psycopg.sql.Composed")**
    [`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable") 객체를 템플릿에 병합합니다.

    **매개변수:**
      - **args** – 번호가 있는(`{0}`, `{1}`) 또는 자동으로 번호가 매겨지는(`{}`) 플레이스홀더를 대체할 매개변수
      - **kwargs** – 이름 있는(`{name}`) 플레이스홀더를 대체할 매개변수

    **반환:**
      플레이스홀더가 대체된 `SQL` 문자열의 결합

    이 메서드는 Python `str.format()` 메서드와 비슷합니다. 문자열 템플릿은 자동으로 번호가 매겨지는(`{}`), 번호가 있는(`{0}`, `{1}` 등), 이름 있는(`{name}`) 플레이스홀더를 지원하며, 위치 인수가 번호가 있는 플레이스홀더를, 키워드가 이름 있는 플레이스홀더를 대체합니다. 하지만 플레이스홀더 수정자(`{0!r}`, `{0:<10}`)는 지원되지 않습니다.

    템플릿에 `Composable` 객체를 전달하면 그 [`as_string()`](#psycopg.sql.as_string "psycopg.sql.as_string") 메서드에 따라 병합됩니다. 다른 Python 객체를 전달하면 [`Literal`](#psycopg.sql.Literal "psycopg.sql.Literal") 객체로 감싸지므로 SQL 규칙에 따라 이스케이프됩니다.

    예제:

    ```python
    >>> print(sql.SQL("SELECT * FROM {} WHERE {} = %s")
    ...     .format(sql.Identifier('people'), sql.Identifier('id'))
    ...     .as_string(conn))
    SELECT * FROM "people" WHERE "id" = %s

    >>> print(sql.SQL("SELECT * FROM {tbl} WHERE name = {name}")
    ...     .format(tbl=sql.Identifier('people'), name="O'Rourke"))
    ...     .as_string(conn))
    SELECT * FROM "people" WHERE name = 'O''Rourke'
    ```

  **join(*seq: Iterable[Template]*) → Template**

  **join(*seq: Iterable[Any]*) → [Composed](#psycopg.sql.Composed "psycopg.sql.Composed")**
    [`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable")의 시퀀스를 결합합니다.

    **매개변수:**
      **seq** – 결합할 요소.

    `SQL` 객체의 문자열을 사용해 `seq`의 요소를 구분합니다. [`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable")이 아닌 요소는 [`Literal`](#psycopg.sql.Literal "psycopg.sql.Literal")로 간주됩니다.

    인수가 `Template` 인스턴스이면 모든 항목을 결합한 `Template`을 반환합니다. 인수는 모두 템플릿이거나 모두 템플릿이 아니어야 합니다.

    [`Composed`](#psycopg.sql.Composed "psycopg.sql.Composed") 객체도 이터러블이므로 이 메서드의 인수로 사용할 수 있습니다.

    예제:

    ```python
    >>> snip = sql.SQL(', ').join(
    ...     sql.Identifier(n) for n in ['foo', 'bar', 'baz'])
    >>> print(snip.as_string(conn))
    "foo", "bar", "baz"
    ```

    버전 3.3에서 변경: [`Template`](../../python/library/string.templatelib.md#string.templatelib.Template "(in Python v3.15)") 시퀀스 지원을 추가했습니다. [중첩된 템플릿 문자열](../basic/tstrings.md#tstring-template-nested)을 참고하세요.

**class psycopg.sql.Identifier(strings: str*)**
  SQL 식별자 또는 점으로 구분된 시퀀스를 나타내는 [`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable").

  식별자는 보통 테이블이나 필드 같은 데이터베이스 객체의 이름을 나타냅니다. PostgreSQL 식별자의 이스케이프는 SQL 문자열 리터럴과 [다른 규칙](https://www.postgresql.org/docs/current/sql-syntax-lexical.html#SQL-SYNTAX-IDENTIFIERS)을 따릅니다(예를 들어 작은따옴표 대신 큰따옴표를 사용합니다).

  예제:

  ```python
  >>> t1 = sql.Identifier("foo")
  >>> t2 = sql.Identifier("ba'r")
  >>> t3 = sql.Identifier('ba"z')
  >>> print(sql.SQL(', ').join([t1, t2, t3]).as_string(conn))
  "foo", "ba'r", "ba""z"
  ```

  정규화된 이름, 즉 점으로 구분된 식별자의 시퀀스를 나타내기 위해 객체에 여러 문자열을 전달할 수 있습니다.

  예제:

  ```python
  >>> query = sql.SQL("SELECT {} FROM {}").format(
  ...     sql.Identifier("table", "field"),
  ...     sql.Identifier("schema", "table"))
  >>> print(query.as_string(conn))
  SELECT "table"."field" FROM "schema"."table"
  ```

**class psycopg.sql.Literal(*obj: Any*)**
  쿼리에 포함할 SQL 값을 나타내는 [`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable").

  보통은 쿼리에 플레이스홀더를 넣고 값을 [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute") 인수로 전달하는 것이 좋습니다. 하지만 쿼리에 리터럴 값을 꼭, 정말로 꼭 포함해야 한다면 이 객체를 사용할 수 있습니다.

  `as_string()`이 반환하는 문자열은 Python 객체에 대한 일반적인 [변환 규칙](../basic/adapt.md#types-adaptation)을 따릅니다.

  예제:

  ```python
  >>> s1 = sql.Literal("fo'o")
  >>> s2 = sql.Literal(42)
  >>> s3 = sql.Literal(date(2000, 1, 1))
  >>> print(sql.SQL(', ').join([s1, s2, s3]).as_string(conn))
  'fo''o', 42, '2000-01-01'::date
  ```

  버전 3.1에서 변경: 모호한 컨텍스트에서 유용하다면 표현에 타입 캐스트를 추가합니다(예: `'2000-01-01'::date`).

**class psycopg.sql.Placeholder(*name: str = ''*, *format: str | [PyFormat](adapt.md#psycopg.adapt.PyFormat "psycopg.adapt.PyFormat") = PyFormat.AUTO*)**
  쿼리 매개변수의 플레이스홀더를 나타내는 [`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable").

  이름을 지정하면 이름 있는 플레이스홀더(예: `%(name)s`, `%(name)b`)를, 그렇지 않으면 위치 플레이스홀더(예: `%s`, `%b`)를 생성합니다.

  이 객체는 인수의 수가 변하는 SQL 쿼리를 생성하는 데 유용합니다.

  예제:

  ```python
  >>> names = ['foo', 'bar', 'baz']

  >>> q1 = sql.SQL("INSERT INTO my_table ({}) VALUES ({})").format(
  ...     sql.SQL(', ').join(map(sql.Identifier, names)),
  ...     sql.SQL(', ').join(sql.Placeholder() * len(names)))
  >>> print(q1.as_string(conn))
  INSERT INTO my_table ("foo", "bar", "baz") VALUES (%s, %s, %s)

  >>> q2 = sql.SQL("INSERT INTO my_table ({}) VALUES ({})").format(
  ...     sql.SQL(', ').join(map(sql.Identifier, names)),
  ...     sql.SQL(', ').join(map(sql.Placeholder, names)))
  >>> print(q2.as_string(conn))
  INSERT INTO my_table ("foo", "bar", "baz") VALUES (%(foo)s, %(bar)s, %(baz)s)
  ```

**class psycopg.sql.Composed(*seq: Sequence[Any]*)**
  `Composable`의 시퀀스로 이루어진 [`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable") 객체.

  이 객체는 보통 `Composable` 연산자와 메서드([`SQL.format()`](#psycopg.sql.SQL.format "psycopg.sql.SQL.format") 메서드 등)를 사용해 만듭니다. `Composed` 객체는 쿼리 문자열 대신 [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute"), [`executemany()`](cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany"), [`copy()`](cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy")에 직접 전달할 수 있습니다.

  객체의 시퀀스를 인수로 지정해 `Composed`를 직접 만들 수도 있습니다. `Composable`이 아닌 객체는 [`Literal`](#psycopg.sql.Literal "psycopg.sql.Literal")로 감싸집니다.

  예제:

  ```python
  >>> comp = sql.Composed(
  ...     [sql.SQL("INSERT INTO "), sql.Identifier("table")])
  >>> print(comp.as_string(conn))
  INSERT INTO "table"
  ```

  `Composed` 객체는 이터러블입니다(예를 들어 [`SQL.join`](#psycopg.sql.SQL.join "psycopg.sql.SQL.join")에서 사용할 수 있습니다).

  **join(*joiner: [SQL](#psycopg.sql.SQL "psycopg.sql.SQL") | [LiteralString](../../python/library/typing.md#typing.LiteralString "(in Python v3.15)")*) → [Composed](#psycopg.sql.Composed "psycopg.sql.Composed")**
    `Composed` 항목 사이에 `joiner`를 끼워 넣은 새 `Composed`를 반환합니다.

    `joiner`는 [`SQL`](#psycopg.sql.SQL "psycopg.sql.SQL")이거나, [`SQL`](#psycopg.sql.SQL "psycopg.sql.SQL")로 해석될 문자열이어야 합니다.

    예제:

    ```python
    >>> fields = sql.Identifier('foo') + sql.Identifier('bar')  # a Composed
    >>> print(fields.join(', ').as_string(conn))
    "foo", "bar"
    ```

## 유틸리티 함수

**psycopg.sql.as_string(*obj: Any*, *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*) → str**
  SQL 규칙에 따라 객체를 문자열로 변환합니다.

  **매개변수:**
    - **obj** – 변환할 객체
    - **context** – 객체를 변환할 컨텍스트

  변환은 `obj`의 타입에 따라 이루어집니다.

  - [`Composable`](#psycopg.sql.Composable "psycopg.sql.Composable") 객체는 [`as_string()`](#psycopg.sql.Composable.as_string "psycopg.sql.Composable.as_string") 메서드에 따라 변환됩니다.
  - [`Template`](../../python/library/string.templatelib.md#string.templatelib.Template "(in Python v3.15)") 문자열은 [템플릿 문자열 쿼리](../basic/tstrings.md#template-strings)에 설명된 규칙에 따라 변환됩니다.
  - 그 밖의 모든 객체는 [쿼리에 전달된 매개변수](../basic/adapt.md#types-adaptation)인 것처럼 변환됩니다.

  `context`를 지정하면 연결의 인코딩이나 등록된 덤퍼를 사용하는 등 변환을 사용자 지정하는 데 쓰입니다.

  버전 3.3에 추가.

**psycopg.sql.as_bytes(*obj: Any*, *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*) → bytes**
  SQL 규칙에 따라 객체를 바이트 문자열로 변환합니다.

  **매개변수:**
    - **obj** – 변환할 객체
    - **context** – 객체를 변환할 컨텍스트

  자세한 내용은 [`as_string()`](#psycopg.sql.as_string "psycopg.sql.as_string")을 참고하세요.

  버전 3.3에 추가.

**psycopg.sql.NULL**

**psycopg.sql.DEFAULT**
  쿼리에서 자주 유용한 [`SQL`](#psycopg.sql.SQL "psycopg.sql.SQL") 객체.

**psycopg.sql.quote(*obj: Any*, *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*) → str**
  Python 객체를 따옴표로 감싼 SQL 문자열로 변환합니다.

  이 함수는 예를 들어 배치 SQL을 생성하기 위해 Python 문자열을 따옴표로 감싼 SQL 리터럴로 꼭 변환해야 하고, 사용할 시점에 연결을 사용할 수 없는 경우에만 사용하세요.

  이 함수는 변환 규칙을 캐시하지 않으므로 비교적 비효율적입니다. `context`를 전달하면 사용할 변환 규칙을 조정할 수 있고, 그렇지 않으면 전역 규칙만 사용됩니다.
