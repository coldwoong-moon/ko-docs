<!-- 원문: https://www.psycopg.org/psycopg3/docs/basic/params.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# SQL 쿼리에 매개변수 전달하기

참고

쿼리를 전달하는 이 방식은 오랫동안 ‘고전적인’ 방식이었습니다. 하지만 Python 3.14부터는 표현력이 더 뛰어난 [템플릿 문자열 쿼리](tstrings.md#template-strings)를 사용하는 데 관심이 있을 수 있습니다.

프로그램을 작성할 때는 대부분 SQL 문의 일부와 프로그램의 나머지 부분이 제공하는 값을 섞어야 합니다.

```python
SELECT some, fields FROM some_table WHERE id = ...
```

`id`가 무엇과 같다는 걸까요? 아마 찾으려는 Python 값이 있을 것입니다.

## `execute()` 인수

SQL 문에 매개변수를 전달하는 일은 [`Cursor.execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute") 같은 함수에서 이루어집니다. SQL 문에 `%s` 플레이스홀더를 사용하고, 값의 시퀀스를 함수의 두 번째 인수로 전달합니다. 예를 들어 다음 Python 함수 호출은:

```python
cur.execute("""
    INSERT INTO some_table (id, created_at, last_name)
    VALUES (%s, %s, %s);
    """,
    (10, datetime.date(2020, 11, 18), "O'Reilly"))
```

다음 SQL 명령과 *대략* 같습니다.

```sql
INSERT INTO some_table (id, created_at, last_name)
VALUES (10, '2020-11-18', 'O''Reilly');
```

매개변수가 실제로 쿼리에 병합되는 것은 아닙니다. 쿼리와 매개변수는 서버에 따로 전송됩니다. 자세한 내용은 [서버 측 바인딩](from_pg2.md#server-side-binding)을 참고하세요.

쿼리에 `%(name)s` 플레이스홀더를 사용하고 매핑에 값을 지정하면 이름 있는 인수도 지원됩니다. 이름 있는 인수를 사용하면 값을 임의의 순서로 지정하고 같은 값을 쿼리의 여러 곳에서 반복할 수 있습니다:

```python
cur.execute("""
    INSERT INTO some_table (id, created_at, updated_at, last_name)
    VALUES (%(id)s, %(created)s, %(created)s, %(name)s);
    """,
    {'id': 10, 'name': "O'Reilly", 'created': datetime.date(2020, 11, 18)})
```

인수 이름에 `%`, `(`, `)` 문자를 사용하는 것은 지원되지 않습니다.

매개변수를 사용할 때 쿼리에 리터럴 `%`를 포함하려면 `%%` 문자열을 사용합니다:

```python
cur.execute("SELECT (%s % 2) = 0 AS even", (10,))       # WRONG
cur.execute("SELECT (%s %% 2) = 0 AS even", (10,))      # correct
```

이 메커니즘은 일반적인 Python 문자열 조작과 비슷하지만, 쿼리에 매개변수를 전달할 때 신경 써야 할 미묘한 차이가 몇 가지 있습니다.

- Python 문자열 연산자 `%`는 *사용해서는 안 됩니다*. [`execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute") 메서드는 값의 튜플이나 딕셔너리를 두 번째 매개변수로 받습니다. [**Never** use `%` or `+` to merge values
  into queries](#sql-injection):

  ```python
  cur.execute("INSERT INTO numbers VALUES (%s, %s)" % (10, 20)) # WRONG
  cur.execute("INSERT INTO numbers VALUES (%s, %s)", (10, 20))  # correct
  ```
- 위치 기반 변수 바인딩에서는 변수가 하나뿐이더라도 *두 번째 인수가 항상 시퀀스여야 합니다*(Python에서 요소가 하나인 튜플을 만들려면 쉼표가 필요하다는 점을 기억하세요):

  ```python
  cur.execute("INSERT INTO foo VALUES (%s)", "bar")    # WRONG
  cur.execute("INSERT INTO foo VALUES (%s)", ("bar"))  # WRONG
  cur.execute("INSERT INTO foo VALUES (%s)", ("bar",)) # correct
  cur.execute("INSERT INTO foo VALUES (%s)", ["bar"])  # correct
  ```
- 플레이스홀더를 *따옴표로 감싸서는 안 됩니다*:

  ```python
  cur.execute("INSERT INTO numbers VALUES ('%s')", ("Hello",)) # WRONG
  cur.execute("INSERT INTO numbers VALUES (%s)", ("Hello",))   # correct
  ```
- 변수 플레이스홀더는 *항상* `%s`*여야 합니다*. 타입에 더 적절해 보이는 다른 플레이스홀더(정수용 `%d`, 부동 소수점용 `%f` 등)가 있더라도 마찬가지입니다. Psycopg 쿼리에 다른 플레이스홀더(`%b`와 `%t`)가 사용된 것을 볼 수도 있지만, 이는 인수의 타입과 관련이 없습니다. 더 알고 싶다면 [바이너리 매개변수와 결과](#binary-data)를 참고하세요:

  ```python
  cur.execute("INSERT INTO numbers VALUES (%d)", (10,))   # WRONG
  cur.execute("INSERT INTO numbers VALUES (%s)", (10,))   # correct
  ```
- 이 방법으로는 쿼리 값만 바인딩해야 합니다. 테이블 이름이나 필드 이름을 쿼리에 병합하는 데 사용해서는 안 됩니다. SQL 쿼리를 동적으로 생성해야 한다면(예를 들어 런타임에 테이블 이름을 고를 때) [`psycopg.sql`](../api/sql.md#module-psycopg.sql "psycopg.sql") 모듈이 제공하는 기능을 사용할 수 있습니다:

  ```python
  cur.execute("INSERT INTO %s VALUES (%s)", ('numbers', 10))  # WRONG
  cur.execute(                                                # correct
      SQL("INSERT INTO {} VALUES (%s)").format(Identifier('numbers')),
      (10,))
  ```

## 위험: SQL 인젝션

많은 데이터 타입의 SQL 표현은 Python 문자열 표현과 다른 경우가 많습니다. 대표적인 예가 문자열 안의 작은따옴표입니다. SQL에서는 작은따옴표가 문자열 리터럴의 구분자로 쓰이므로 문자열 안에 나오는 작은따옴표를 이스케이프해야 합니다. 반면 Python에서는 문자열을 큰따옴표로 감싸면 작은따옴표를 이스케이프하지 않아도 됩니다.

데이터 타입 표현 사이의 때로는 미묘한 차이 때문에, Python 문자열 연결 같은 순진한 방식으로 쿼리 문자열을 조립하면 *끔찍한* 문제가 생기기 쉽습니다:

```python
SQL = "INSERT INTO authors (name) VALUES ('%s')" # NEVER DO THIS
data = ("O'Reilly", )
cur.execute(SQL % data) # THIS WILL FAIL MISERABLY
# SyntaxError: syntax error at or near "Reilly"
```

데이터베이스로 보낼 데이터가 담긴 변수가 신뢰할 수 없는 출처(웹 사이트의 양식에서 온 데이터 등)에서 온다면, 공격자가 잘못된 형식의 문자열을 손쉽게 만들어 권한 없는 데이터에 접근하거나 데이터베이스에 파괴적인 작업을 수행할 수 있습니다. 이런 형태의 공격을 [SQL 인젝션](https://en.wikipedia.org/wiki/SQL_injection)이라고 하며, 데이터베이스 시스템에 대한 가장 널리 퍼진 공격 형태 중 하나로 알려져 있습니다. 계속하기 전에 [이 페이지](https://xkcd.com/327/)를 인쇄해 책상 위에 메모로 걸어 두세요.

Psycopg는 [Python 객체를 SQL 값으로 자동 변환](adapt.md#types-adaptation)할 수 있습니다. 이 기능을 사용하면 코드가 더 견고하고 안정적이 됩니다. 다음 사항은 꼭 강조해야겠습니다.

경고

- 값을 쿼리에 직접 병합하지 마세요. 외국의 해커가 컴퓨터에 침입해 디스크뿐 아니라 CD까지 훔쳐 가고, 여러분이 산 것 중 가장 부끄러운 음반 세 장만 남겨 둘 것입니다. 그것도 카세트테이프로요.
- 값을 쿼리에 병합하려고 `%` 연산자를 사용하면, 사기꾼이 여러분의 고양이를 유혹할 것이고 고양이는 여러분의 신용카드와 선글라스를 챙겨 함께 달아날 것입니다.
- 텍스트 값을 문자열에 병합하려고 `+`를 사용하면, 방한모를 쓴 악당들이 냉장고를 찾아내 맥주를 모두 마시고, 변기 시트는 올려 두고 화장지는 반대 방향으로 걸어 둔 채 떠날 것입니다.
- 값을 쿼리에 직접 병합하고 싶지 않을 것입니다. 대신 [제공되는 방법을 사용하세요](#query-parameters).

SQL 명령에 변수를 전달하는 올바른 방법은 [`Cursor.execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute") 메서드의 두 번째 인수를 사용하는 것입니다:

```python
SQL = "INSERT INTO authors (name) VALUES (%s)"  # Note: no quotes
data = ("O'Reilly", )
cur.execute(SQL, data)  # Note: no % operator
```

참고

Python 정적 코드 검사기는 아직 충분하지 않지만, 앞으로는 쿼리에서 문자열 표현식을 부적절하게 사용하는지 코드를 검사할 수 있게 될 것입니다. 자세한 내용은 [쿼리의 리터럴 문자열 검사하기](../advanced/typing.md#literal-string)을 참고하세요.

더 보기

이제 쿼리에 매개변수를 전달하는 방법을 알았으니, [Psycopg가 데이터 타입을 변환하는 방법](adapt.md#types-adaptation)을 살펴볼 수 있습니다.

## 바이너리 매개변수와 결과

PostgreSQL에는 클라이언트와 서버 사이에서 데이터를 전송하는 두 가지 방식이 있습니다. [`TEXT`](../api/pq.md#psycopg.pq.Format.TEXT "psycopg.pq.Format.TEXT")는 항상 사용할 수 있고, [`BINARY`](../api/pq.md#psycopg.pq.Format.BINARY "psycopg.pq.Format.BINARY")는 대부분 사용할 수 있지만 항상 그런 것은 아닙니다. 보통 바이너리 형식이 더 효율적입니다.

Psycopg는 각 데이터 타입에 두 형식을 모두 지원할 수 있습니다. 일반적인 `%s` 플레이스홀더로 값을 쿼리에 전달할 때마다 사용할 수 있는 최선의 형식이 선택됩니다(항상은 아니지만 바이너리 형식이 최선으로 선택되는 경우가 많습니다).

값에 바이너리 형식이나 텍스트 형식을 명시적으로 선택할 이유가 있다면, 일반적인 `%s` 대신 각각 `%b` 플레이스홀더나 `%t` 플레이스홀더를 사용할 수 있습니다. 해당 데이터 타입과 형식에 맞는 [`Dumper`](../api/adapt.md#psycopg.adapt.Dumper "psycopg.adapt.Dumper")를 사용할 수 없으면 [`execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")는 실패합니다.

PostgreSQL은 쿼리의 데이터를 클라이언트에 반환할 때도 텍스트와 바이너리라는 같은 두 형식을 사용합니다. 값마다 형식을 고를 수 있는 매개변수와 달리, 쿼리가 반환하는 모든 열은 같은 형식을 갖습니다. 쿼리가 반환하는 모든 타입에는 [`Loader`](../api/adapt.md#psycopg.adapt.Loader "psycopg.adapt.Loader")가 설정되어 있어야 합니다. 그렇지 않으면 데이터는 파싱되지 않은 `str`(텍스트 결과)이나 버퍼(바이너리 결과)로 반환됩니다.

참고

[pg_type](https://www.postgresql.org/docs/current/catalog-pg-type.html) 테이블은 각 PostgreSQL 데이터 타입이 어떤 형식을 지원하는지 정의합니다. 텍스트 입출력은 `typinput`과 `typoutput` 필드(항상 존재)에 선언된 함수가 관리하고, 바이너리 입출력은 `typsend`와 `typreceive` 필드(선택 사항)가 관리합니다.

모든 PostgreSQL 타입이 바이너리 출력을 지원하는 것은 아니므로, 기본적으로 데이터는 텍스트 형식으로 반환됩니다. 데이터를 바이너리 형식으로 반환받으려면 [`Connection.cursor`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")`(binary=True)`로 커서를 만들거나 [`Cursor.execute`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")`(binary=True)`로 쿼리를 실행하면 됩니다. 바이너리 결과를 요청하는 편이 확실히 유리한 경우는 데이터베이스에 이미지 같은 큰 바이너리 데이터가 있을 때입니다:

```python
cur.execute(
    "SELECT image_data FROM images WHERE id = %s", [image_id], binary=True)
data = cur.fetchone()[0]
```

경고

바이너리 결과를 요청할 때는 [같은 쿼리에서 여러 문](from_pg2.md#multi-statements)을 실행할 수 없습니다.
