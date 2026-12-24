<!-- 원문: https://docs.sqlalchemy.org/en/21/core/operators.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 연산자 레퍼런스

이 섹션에서는 SQL 표현식을 구성하는 데 사용할 수 있는 연산자의 사용법을 자세히 설명합니다.

이 메서드들은 [`Operators`](sqlelement.md#sqlalchemy.sql.expression.Operators "sqlalchemy.sql.expression.Operators") 기반 클래스와 [`ColumnOperators`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators "sqlalchemy.sql.expression.ColumnOperators") 기반 클래스를 기준으로 제시합니다. 따라서 다음을 포함한 이 클래스들의 하위 클래스에서 메서드를 사용할 수 있습니다.

- [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체
- [`ColumnElement`](sqlelement.md#sqlalchemy.sql.expression.ColumnElement "sqlalchemy.sql.expression.ColumnElement") 객체. 더 일반적으로 모든 Core SQL 표현식 언어의 열 수준 표현식의 근원입니다.
- [`InstrumentedAttribute`](../orm/internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute") 객체. ORM 수준의 매핑된 어트리뷰트입니다.

연산자는 다음을 포함한 튜토리얼 섹션에서 처음 소개합니다.

- [SQLAlchemy 통합 튜토리얼](../tutorial/index.md) - [2.0 스타일](../glossary.md#term-2.0-style)의 통합 튜토리얼
- [객체 관계 튜토리얼](https://docs.sqlalchemy.org/en/21/orm/tutorial.html) - [1.x 스타일](../glossary.md#term-1.x-style)의 ORM 튜토리얼
- [SQL 표현식 언어 튜토리얼](https://docs.sqlalchemy.org/en/21/core/tutorial.html) - [1.x 스타일](../glossary.md#term-1.x-style)의 Core 튜토리얼

## 비교 연산자

숫자, 문자열, 날짜 등을 비롯한 많은 데이터 타입에 적용되는 기본 비교입니다.

- [`ColumnOperators.__eq__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__eq__ "sqlalchemy.sql.expression.ColumnOperators.__eq__") (Python “`==`” 연산자):

  ```pycon+sql
  >>> print(column("x") == 5)
  x = :x_1
  ```
- [`ColumnOperators.__ne__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__ne__ "sqlalchemy.sql.expression.ColumnOperators.__ne__") (Python “`!=`” 연산자):

  ```pycon+sql
  >>> print(column("x") != 5)
  x != :x_1
  ```
- [`ColumnOperators.__gt__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__gt__ "sqlalchemy.sql.expression.ColumnOperators.__gt__") (Python “`>`” 연산자):

  ```pycon+sql
  >>> print(column("x") > 5)
  x > :x_1
  ```
- [`ColumnOperators.__lt__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__lt__ "sqlalchemy.sql.expression.ColumnOperators.__lt__") (Python “`<`” 연산자):

  ```pycon+sql
  >>> print(column("x") < 5)
  x < :x_1
  ```
- [`ColumnOperators.__ge__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__ge__ "sqlalchemy.sql.expression.ColumnOperators.__ge__") (Python “`>=`” 연산자):

  ```pycon+sql
  >>> print(column("x") >= 5)
  x >= :x_1
  ```
- [`ColumnOperators.__le__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__le__ "sqlalchemy.sql.expression.ColumnOperators.__le__") (Python “`<=`” 연산자):

  ```pycon+sql
  >>> print(column("x") <= 5)
  x <= :x_1
  ```
- [`ColumnOperators.between()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.between "sqlalchemy.sql.expression.ColumnOperators.between"):

  ```pycon+sql
  >>> print(column("x").between(5, 10))
  x BETWEEN :x_1 AND :x_2
  ```

## IN 비교

SQL IN 연산자는 SQLAlchemy에서 그 자체로 하나의 주제입니다. IN 연산자는 보통 고정된 값의 목록에 사용하므로, SQLAlchemy의 바인드 매개변수 변환 기능은 컴파일을 위한 중간 SQL 문자열을 렌더링하고 두 번째 단계에서 이를 최종 바인드 매개변수 목록으로 만드는 특수한 형태의 SQL 컴파일을 사용합니다. 다시 말해 “그냥 동작합니다”.

### 값 목록에 대한 IN

IN은 가장 일반적으로 [`ColumnOperators.in_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 메서드에 값의 리스트를 전달하여 사용합니다:

```pycon+sql
>>> print(column("x").in_([1, 2, 3]))
x IN (__[POSTCOMPILE_x_1])
```

특수한 바인드 형식 `__[POSTCOMPILE`은 아래와 같이 실행 시점에 개별 매개변수로 렌더링됩니다:

```pycon+sql
>>> stmt = select(User.id).where(User.id.in_([1, 2, 3]))
>>> result = conn.execute(stmt)
SELECT user_account.id
FROM user_account
WHERE user_account.id IN (?, ?, ?)
[...] (1, 2, 3)
```

### 빈 IN 표현식

SQLAlchemy는 행을 반환하지 않는 백엔드별 서브쿼리를 렌더링하여, 빈 IN 표현식에 대해 수학적으로 유효한 결과를 만듭니다. 역시 다시 말해 “그냥 동작합니다”:

```pycon+sql
>>> stmt = select(User.id).where(User.id.in_([]))
>>> result = conn.execute(stmt)
SELECT user_account.id
FROM user_account
WHERE user_account.id IN (SELECT 1 FROM (SELECT 1) WHERE 1!=1)
[...] ()
```

위의 “빈 집합” 서브쿼리는 올바르게 일반화되며, 그대로 유지되는 IN 연산자를 기준으로 렌더링됩니다.

### NOT IN

“NOT IN”은 [`ColumnOperators.not_in()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in") 연산자로 사용할 수 있습니다:

```pycon+sql
>>> print(column("x").not_in([1, 2, 3]))
(x NOT IN (__[POSTCOMPILE_x_1]))
```

보통은 `~` 연산자로 부정하여 더 쉽게 사용할 수 있습니다:

```pycon+sql
>>> print(~column("x").in_([1, 2, 3]))
(x NOT IN (__[POSTCOMPILE_x_1]))
```

### 튜플 IN 표현식

IN에서는 튜플을 튜플과 비교하는 것이 흔합니다. 다른 사용 사례와 더불어, 행을 잠재적인 복합 기본 키 값의 집합과 일치시키는 경우를 수용하기 때문입니다. [`tuple_()`](sqlelement.md#sqlalchemy.sql.expression.tuple_ "sqlalchemy.sql.expression.tuple_") 구성 요소는 튜플 비교의 기본 구성 단위를 제공합니다. 그런 다음 `Tuple.in_()` 연산자가 튜플의 리스트를 받습니다:

```pycon+sql
>>> from sqlalchemy import tuple_
>>> tup = tuple_(column("x", Integer), column("y", Integer))
>>> expr = tup.in_([(1, 2), (3, 4)])
>>> print(expr)
(x, y) IN (__[POSTCOMPILE_param_1])
```

렌더링된 매개변수를 보여 주면 다음과 같습니다:

```pycon+sql
>>> tup = tuple_(User.id, Address.id)
>>> stmt = select(User.name).join(Address).where(tup.in_([(1, 1), (2, 2)]))
>>> conn.execute(stmt).all()
SELECT user_account.name
FROM user_account JOIN address ON user_account.id = address.user_id
WHERE (user_account.id, address.id) IN (VALUES (?, ?), (?, ?))
[...] (1, 1, 2, 2)
[('spongebob',), ('sandy',)]
```

### 서브쿼리 IN

마지막으로 [`ColumnOperators.in_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.in_ "sqlalchemy.sql.expression.ColumnOperators.in_") 연산자와 [`ColumnOperators.not_in()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.not_in "sqlalchemy.sql.expression.ColumnOperators.not_in") 연산자는 서브쿼리와 함께 동작합니다. 이 형식에서는 이름이 지정된 서브쿼리로 명시적으로 변환하지 않고 [`Select`](selectable.md#sqlalchemy.sql.expression.Select "sqlalchemy.sql.expression.Select") 구성 요소를 직접 전달합니다:

```pycon+sql
>>> print(column("x").in_(select(user_table.c.id)))
x IN (SELECT user_account.id
FROM user_account)
```

튜플은 예상대로 동작합니다:

```pycon+sql
>>> print(
...     tuple_(column("x"), column("y")).in_(
...         select(user_table.c.id, address_table.c.id).join(address_table)
...     )
... )
(x, y) IN (SELECT user_account.id, address.id
FROM user_account JOIN address ON user_account.id = address.user_id)
```

## 동일성 비교

이 연산자들은 `NULL` 같은 특수 SQL 값과, 일부 데이터베이스가 지원하는 `true`나 `false` 같은 불리언 상수를 검사하는 데 관련됩니다.

- [`ColumnOperators.is_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_"):

  이 연산자는 정확히 “x IS y”에 해당하는 SQL을 제공하며, 가장 흔히 “<expr> IS NULL”로 볼 수 있습니다. `NULL` 상수는 일반 Python `None`을 사용하여 가장 쉽게 얻을 수 있습니다:

  ```pycon+sql
  >>> print(column("x").is_(None))
  x IS NULL
  ```

  필요하면 [`null()`](sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 구성 요소를 사용하여 SQL NULL을 명시적으로 사용할 수도 있습니다:

  ```pycon+sql
  >>> from sqlalchemy import null
  >>> print(column("x").is_(null()))
  x IS NULL
  ```

  [`ColumnOperators.is_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_") 연산자는 오버로드된 [`ColumnOperators.__eq__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__eq__ "sqlalchemy.sql.expression.ColumnOperators.__eq__") 연산자, 즉 `==`를 `None`이나 [`null()`](sqlelement.md#sqlalchemy.sql.expression.null "sqlalchemy.sql.expression.null") 값과 함께 사용하면 자동으로 호출됩니다. 따라서 특히 동적인 값과 함께 사용할 때는 보통 [`ColumnOperators.is_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")를 명시적으로 사용할 필요가 없습니다:

  ```pycon+sql
  >>> a = None
  >>> print(column("x") == a)
  x IS NULL
  ```

  Python `is` 연산자는 **오버로드되지 않는다**는 점에 유의하세요. Python은 `==`와 `!=` 같은 연산자를 오버로드하는 훅을 제공하지만 `is`를 다시 정의하는 방법은 제공하지 **않습니다**.
- [`ColumnOperators.is_not()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_not "sqlalchemy.sql.expression.ColumnOperators.is_not"):

  [`ColumnOperators.is_()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_ "sqlalchemy.sql.expression.ColumnOperators.is_")와 비슷하게 “IS NOT”을 만듭니다:

  ```pycon+sql
  >>> print(column("x").is_not(None))
  x IS NOT NULL
  ```

  마찬가지로 `!= None`과 동등합니다:

  ```pycon+sql
  >>> print(column("x") != None)
  x IS NOT NULL
  ```
- [`ColumnOperators.is_distinct_from()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.is_distinct_from "sqlalchemy.sql.expression.ColumnOperators.is_distinct_from"):

  SQL IS DISTINCT FROM을 만듭니다:

  ```pycon+sql
  >>> print(column("x").is_distinct_from("some value"))
  x IS DISTINCT FROM :x_1
  ```
- [`ColumnOperators.isnot_distinct_from()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from "sqlalchemy.sql.expression.ColumnOperators.isnot_distinct_from"):

  SQL IS NOT DISTINCT FROM을 만듭니다:

  ```pycon+sql
  >>> print(column("x").isnot_distinct_from("some value"))
  x IS NOT DISTINCT FROM :x_1
  ```

## 문자열 비교

- [`ColumnOperators.like()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.like "sqlalchemy.sql.expression.ColumnOperators.like"):

  ```pycon+sql
  >>> print(column("x").like("word"))
  x LIKE :x_1
  ```
- [`ColumnOperators.ilike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.ilike "sqlalchemy.sql.expression.ColumnOperators.ilike"):

  대소문자를 구분하지 않는 LIKE는 일반 백엔드에서 SQL `lower()` 함수를 사용합니다. PostgreSQL 백엔드에서는 `ILIKE`를 사용합니다:

  ```pycon+sql
  >>> print(column("x").ilike("word"))
  lower(x) LIKE lower(:x_1)
  ```
- [`ColumnOperators.notlike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notlike "sqlalchemy.sql.expression.ColumnOperators.notlike"):

  ```pycon+sql
  >>> print(column("x").notlike("word"))
  x NOT LIKE :x_1
  ```
- [`ColumnOperators.notilike()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.notilike "sqlalchemy.sql.expression.ColumnOperators.notilike"):

  ```pycon+sql
  >>> print(column("x").notilike("word"))
  lower(x) NOT LIKE lower(:x_1)
  ```

## 문자열 포함

문자열 포함 연산자는 기본적으로 LIKE와 문자열 연결 연산자의 조합으로 만들어지며, 문자열 연결 연산자는 대부분의 백엔드에서 `||`이고 때로는 `concat()` 같은 함수입니다.

- [`ColumnOperators.startswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.startswith "sqlalchemy.sql.expression.ColumnOperators.startswith"):

  ```pycon+sql
  >>> print(column("x").startswith("word"))
  x LIKE :x_1 || '%'
  ```
- [`ColumnOperators.endswith()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.endswith "sqlalchemy.sql.expression.ColumnOperators.endswith"):

  ```pycon+sql
  >>> print(column("x").endswith("word"))
  x LIKE '%' || :x_1
  ```
- [`ColumnOperators.contains()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.contains "sqlalchemy.sql.expression.ColumnOperators.contains"):

  ```pycon+sql
  >>> print(column("x").contains("word"))
  x LIKE '%' || :x_1 || '%'
  ```

## 문자열 일치

일치 연산자는 항상 백엔드별로 다르며, 데이터베이스에 따라 서로 다른 동작과 결과를 제공할 수 있습니다.

- [`ColumnOperators.match()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.match "sqlalchemy.sql.expression.ColumnOperators.match"):

  이는 기반 데이터베이스의 MATCH 기능을 사용할 수 있을 때 이를 활용하는 방언별 연산자입니다:

  ```pycon+sql
  >>> print(column("x").match("word"))
  x MATCH :x_1
  ```
- [`ColumnOperators.regexp_match()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_match "sqlalchemy.sql.expression.ColumnOperators.regexp_match"):

  이 연산자는 방언별로 다릅니다. 예를 들어 PostgreSQL 방언을 기준으로 보여 줄 수 있습니다:

  ```pycon+sql
  >>> from sqlalchemy.dialects import postgresql
  >>> print(column("x").regexp_match("word").compile(dialect=postgresql.dialect()))
  x ~ %(x_1)s::VARCHAR
  ```

  또는 MySQL의 경우 다음과 같습니다:

  ```pycon+sql
  >>> from sqlalchemy.dialects import mysql
  >>> print(column("x").regexp_match("word").compile(dialect=mysql.dialect()))
  x REGEXP %s
  ```

## 문자열 변경

- [`ColumnOperators.concat()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.concat "sqlalchemy.sql.expression.ColumnOperators.concat"):

  문자열 연결:

  ```pycon+sql
  >>> print(column("x").concat("some string"))
  x || :x_1
  ```

  이 연산자는 [`String`](type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")에서 파생된 열 표현식을 다룰 때 [`ColumnOperators.__add__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__add__ "sqlalchemy.sql.expression.ColumnOperators.__add__"), 즉 Python `+` 연산자로 사용할 수 있습니다:

  ```pycon+sql
  >>> print(column("x", String) + "some string")
  x || :x_1
  ```

  이 연산자는 데이터베이스별로 적절한 구성 요소를 만듭니다. 예를 들어 MySQL에서는 역사적으로 `concat()` SQL 함수였습니다:

  ```pycon+sql
  >>> print((column("x", String) + "some string").compile(dialect=mysql.dialect()))
  concat(x, %s)
  ```
- [`ColumnOperators.regexp_replace()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.regexp_replace "sqlalchemy.sql.expression.ColumnOperators.regexp_replace"):

  `ColumnOperators.regexp()`를 보완하며, 이를 지원하는 백엔드에 대해 REGEXP REPLACE에 해당하는 것을 만듭니다:

  ```pycon+sql
  >>> print(column("x").regexp_replace("foo", "bar").compile(dialect=postgresql.dialect()))
  REGEXP_REPLACE(x, %(x_1)s::VARCHAR, %(x_2)s::VARCHAR)
  ```
- [`ColumnOperators.collate()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.collate "sqlalchemy.sql.expression.ColumnOperators.collate"):

  표현식 시점에 특정 콜레이션을 제공하는 COLLATE SQL 연산자를 만듭니다:

  ```pycon+sql
  >>> print(
  ...     (column("x").collate("latin1_german2_ci") == "Müller").compile(
  ...         dialect=mysql.dialect()
  ...     )
  ... )
  (x COLLATE latin1_german2_ci) = %s
  ```

  리터럴 값에 COLLATE를 사용하려면 [`literal()`](sqlelement.md#sqlalchemy.sql.expression.literal "sqlalchemy.sql.expression.literal") 구성 요소를 사용합니다:

  ```pycon+sql
  >>> from sqlalchemy import literal
  >>> print(
  ...     (literal("Müller").collate("latin1_german2_ci") == column("x")).compile(
  ...         dialect=mysql.dialect()
  ...     )
  ... )
  (%s COLLATE latin1_german2_ci) = x
  ```

## 산술 연산자

- [`ColumnOperators.__add__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__add__ "sqlalchemy.sql.expression.ColumnOperators.__add__"), [`ColumnOperators.__radd__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__radd__ "sqlalchemy.sql.expression.ColumnOperators.__radd__") (Python “`+`” 연산자):

  ```pycon+sql
  >>> print(column("x") + 5)
  x + :x_1
  >>> print(5 + column("x"))
  :x_1 + x
  ```

  표현식의 데이터 타입이 [`String`](type_basics.md#sqlalchemy.types.String "sqlalchemy.types.String")이나 비슷한 것이면, [`ColumnOperators.__add__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__add__ "sqlalchemy.sql.expression.ColumnOperators.__add__") 연산자는 대신 [문자열 연결](#queryguide-operators-concat-op)을 만든다는 점에 유의하세요.
- [`ColumnOperators.__sub__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__sub__ "sqlalchemy.sql.expression.ColumnOperators.__sub__"), [`ColumnOperators.__rsub__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__rsub__ "sqlalchemy.sql.expression.ColumnOperators.__rsub__") (Python “`-`” 연산자):

  ```pycon+sql
  >>> print(column("x") - 5)
  x - :x_1
  >>> print(5 - column("x"))
  :x_1 - x
  ```
- [`ColumnOperators.__mul__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__mul__ "sqlalchemy.sql.expression.ColumnOperators.__mul__"), [`ColumnOperators.__rmul__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__rmul__ "sqlalchemy.sql.expression.ColumnOperators.__rmul__") (Python “`*`” 연산자):

  ```pycon+sql
  >>> print(column("x") * 5)
  x * :x_1
  >>> print(5 * column("x"))
  :x_1 * x
  ```
- [`ColumnOperators.__truediv__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__truediv__ "sqlalchemy.sql.expression.ColumnOperators.__truediv__"), [`ColumnOperators.__rtruediv__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__rtruediv__ "sqlalchemy.sql.expression.ColumnOperators.__rtruediv__") (Python “`/`” 연산자). 이는 Python `truediv` 연산자이며, 정수에 대해 진정한 나눗셈이 일어나도록 합니다:

  ```pycon+sql
  >>> print(column("x") / 5)
  x / CAST(:x_1 AS NUMERIC)
  >>> print(5 / column("x"))
  :x_1 / CAST(x AS NUMERIC)
  ```

  버전 2.0에서 변경: 이제 Python `/` 연산자는 정수에 대해 진정한 나눗셈이 일어나도록 합니다.
- [`ColumnOperators.__floordiv__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__floordiv__ "sqlalchemy.sql.expression.ColumnOperators.__floordiv__"), [`ColumnOperators.__rfloordiv__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__rfloordiv__ "sqlalchemy.sql.expression.ColumnOperators.__rfloordiv__") (Python “`//`” 연산자). 이는 Python `floordiv` 연산자이며, 내림 나눗셈이 일어나도록 합니다. 기본 백엔드와 PostgreSQL 같은 백엔드에서 SQL `/` 연산자는 보통 정수 값에 대해 이렇게 동작합니다:

  ```pycon+sql
  >>> print(column("x", Integer) // 5)
  x / :x_1
  >>> print(5 // column("x", Integer))
  :x_1 / x
  ```

  기본적으로 내림 나눗셈을 사용하지 않는 백엔드이거나 숫자 값과 함께 사용하는 경우, 내림 나눗셈이 되도록 FLOOR() 함수를 사용합니다:

  ```pycon+sql
  >>> print(column("x") // 5.5)
  FLOOR(x / :x_1)
  >>> print(5 // column("x", Numeric))
  FLOOR(:x_1 / x)
  ```

  버전 2.0에 추가: FLOOR 나눗셈 지원
- [`ColumnOperators.__mod__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__mod__ "sqlalchemy.sql.expression.ColumnOperators.__mod__"), [`ColumnOperators.__rmod__()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.__rmod__ "sqlalchemy.sql.expression.ColumnOperators.__rmod__") (Python “`%`” 연산자):

  ```pycon+sql
  >>> print(column("x") % 5)
  x % :x_1
  >>> print(5 % column("x"))
  :x_1 % x
  ```

## 비트 연산자

비트 연산자 함수는 서로 다른 백엔드 전반에서 비트 연산자에 균일하게 접근할 수 있게 하며, 정수와 비트 문자열(예: PostgreSQL [`BIT`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.BIT "sqlalchemy.dialects.postgresql.BIT") 등) 같은 호환되는 값에 사용할 것으로 예상합니다. 이들은 일반적인 불리언 연산자가 **아니라는** 점에 유의하세요.

버전 2.0.2에 추가: 비트 연산 전용 연산자를 추가했습니다.

- [`ColumnOperators.bitwise_not()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_not "sqlalchemy.sql.expression.ColumnOperators.bitwise_not"), [`bitwise_not()`](sqlelement.md#sqlalchemy.sql.expression.bitwise_not "sqlalchemy.sql.expression.bitwise_not"). 열 수준 메서드로 사용할 수 있으며, 부모 객체에 대한 비트 NOT 절을 만듭니다:

  ```pycon+sql
  >>> print(column("x").bitwise_not())
  ~x
  ```

  이 연산자는 열 표현식 수준 메서드로도 사용할 수 있으며, 개별 열 표현식에 비트 NOT을 적용합니다:

  ```pycon+sql
  >>> from sqlalchemy import bitwise_not
  >>> print(bitwise_not(column("x")))
  ~x
  ```
- [`ColumnOperators.bitwise_and()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_and "sqlalchemy.sql.expression.ColumnOperators.bitwise_and")는 비트 AND를 만듭니다:

  ```pycon+sql
  >>> print(column("x").bitwise_and(5))
  x & :x_1
  ```
- [`ColumnOperators.bitwise_or()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_or "sqlalchemy.sql.expression.ColumnOperators.bitwise_or")는 비트 OR를 만듭니다:

  ```pycon+sql
  >>> print(column("x").bitwise_or(5))
  x | :x_1
  ```
- [`ColumnOperators.bitwise_xor()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_xor "sqlalchemy.sql.expression.ColumnOperators.bitwise_xor")는 비트 XOR를 만듭니다:

  ```pycon+sql
  >>> print(column("x").bitwise_xor(5))
  x ^ :x_1
  ```

  PostgreSQL 방언에서는 비트 XOR를 나타내는 데 “#”을 사용합니다. 이러한 백엔드 중 하나를 사용하면 자동으로 출력됩니다:

  ```pycon+sql
  >>> from sqlalchemy.dialects import postgresql
  >>> print(column("x").bitwise_xor(5).compile(dialect=postgresql.dialect()))
  x # %(x_1)s::INTEGER
  ```
- [`ColumnOperators.bitwise_rshift()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_rshift"), [`ColumnOperators.bitwise_lshift()`](sqlelement.md#sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift "sqlalchemy.sql.expression.ColumnOperators.bitwise_lshift")는 비트 시프트 연산자를 만듭니다:

  ```pycon+sql
  >>> print(column("x").bitwise_rshift(5))
  x >> :x_1
  >>> print(column("x").bitwise_lshift(5))
  x << :x_1
  ```

## 접속과 부정 사용하기

가장 흔한 접속인 “AND”는 [`Select.where()`](selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 메서드와, [`Update.where()`](dml.md#sqlalchemy.sql.expression.Update.where "sqlalchemy.sql.expression.Update.where") 및 [`Delete.where()`](dml.md#sqlalchemy.sql.expression.Delete.where "sqlalchemy.sql.expression.Delete.where") 같은 비슷한 메서드를 반복해서 사용하면 자동으로 적용됩니다:

```pycon+sql
>>> print(
...     select(address_table.c.email_address)
...     .where(user_table.c.name == "squidward")
...     .where(address_table.c.user_id == user_table.c.id)
... )
SELECT address.email_address
FROM address, user_account
WHERE user_account.name = :name_1 AND address.user_id = user_account.id
```

[`Select.where()`](selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where"), [`Update.where()`](dml.md#sqlalchemy.sql.expression.Update.where "sqlalchemy.sql.expression.Update.where"), [`Delete.where()`](dml.md#sqlalchemy.sql.expression.Delete.where "sqlalchemy.sql.expression.Delete.where")는 여러 표현식도 받으며 효과는 같습니다:

```pycon+sql
>>> print(
...     select(address_table.c.email_address).where(
...         user_table.c.name == "squidward",
...         address_table.c.user_id == user_table.c.id,
...     )
... )
SELECT address.email_address
FROM address, user_account
WHERE user_account.name = :name_1 AND address.user_id = user_account.id
```

“AND” 접속과 그 짝인 “OR”는 [`and_()`](sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_") 함수와 [`or_()`](sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_") 함수로 직접 사용할 수도 있습니다:

```pycon+sql
>>> from sqlalchemy import and_, or_
>>> print(
...     select(address_table.c.email_address).where(
...         and_(
...             or_(user_table.c.name == "squidward", user_table.c.name == "sandy"),
...             address_table.c.user_id == user_table.c.id,
...         )
...     )
... )
SELECT address.email_address
FROM address, user_account
WHERE (user_account.name = :name_1 OR user_account.name = :name_2)
AND address.user_id = user_account.id
```

부정은 [`not_()`](sqlelement.md#sqlalchemy.sql.expression.not_ "sqlalchemy.sql.expression.not_") 함수로 사용할 수 있습니다. 이는 보통 불리언 표현식의 연산자를 반전시킵니다:

```pycon+sql
>>> from sqlalchemy import not_
>>> print(not_(column("x") == 5))
x != :x_1
```

적절한 경우 `NOT` 같은 키워드를 적용할 수도 있습니다:

```pycon+sql
>>> from sqlalchemy import Boolean
>>> print(not_(column("x", Boolean)))
NOT x
```

## 접속 연산자

위의 접속 함수 [`and_()`](sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_"), [`or_()`](sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_"), [`not_()`](sqlelement.md#sqlalchemy.sql.expression.not_ "sqlalchemy.sql.expression.not_")는 오버로드된 Python 연산자로도 사용할 수 있습니다.

참고

Python `&`, `|`, `~` 연산자는 언어에서 우선순위가 높습니다. 따라서 아래 예와 같이 그 자체에 표현식을 포함하는 피연산자에는 보통 괄호를 적용해야 합니다.

- [`Operators.__and__()`](sqlelement.md#sqlalchemy.sql.expression.Operators.__and__ "sqlalchemy.sql.expression.Operators.__and__") (Python “`&`” 연산자):

  Python 이항 `&` 연산자는 [`and_()`](sqlelement.md#sqlalchemy.sql.expression.and_ "sqlalchemy.sql.expression.and_")와 똑같이 동작하도록 오버로드되어 있습니다(두 피연산자를 둘러싼 괄호에 유의하세요):

  ```pycon+sql
  >>> print((column("x") == 5) & (column("y") == 10))
  x = :x_1 AND y = :y_1
  ```
- [`Operators.__or__()`](sqlelement.md#sqlalchemy.sql.expression.Operators.__or__ "sqlalchemy.sql.expression.Operators.__or__") (Python “`|`” 연산자):

  Python 이항 `|` 연산자는 [`or_()`](sqlelement.md#sqlalchemy.sql.expression.or_ "sqlalchemy.sql.expression.or_")와 똑같이 동작하도록 오버로드되어 있습니다(두 피연산자를 둘러싼 괄호에 유의하세요):

  ```pycon+sql
  >>> print((column("x") == 5) | (column("y") == 10))
  x = :x_1 OR y = :y_1
  ```
- [`Operators.__invert__()`](sqlelement.md#sqlalchemy.sql.expression.Operators.__invert__ "sqlalchemy.sql.expression.Operators.__invert__") (Python “`~`” 연산자):

  Python 이항 `~` 연산자는 [`not_()`](sqlelement.md#sqlalchemy.sql.expression.not_ "sqlalchemy.sql.expression.not_")과 똑같이 동작하도록 오버로드되어 있으며, 기존 연산자를 반전시키거나 표현식 전체에 `NOT` 키워드를 적용합니다:

  ```pycon+sql
  >>> print(~(column("x") == 5))
  x != :x_1
  >>> from sqlalchemy import Boolean
  >>> print(~column("x", Boolean))
  NOT x
  ```

## 괄호와 그룹화

표현식의 괄호는 Python 코드에서 괄호가 놓인 위치가 아니라 연산자 우선순위에 따라 렌더링됩니다. 해석된 Python 표현식에서 괄호를 감지할 수단이 없기 때문입니다. 따라서 다음과 같은 표현식은:

```pycon+sql
>>> expr = or_(
...     User.name == "squidward", and_(Address.user_id == User.id, User.name == "sandy")
... )
```

AND 연산자가 OR보다 자연적으로 우선하므로 괄호를 포함하지 않습니다:

```pycon+sql
>>> print(expr)
user_account.name = :name_1 OR address.user_id = user_account.id AND user_account.name = :name_2
```

반면 OR가 AND보다 먼저 평가되지 않을 다음 표현식은 괄호를 포함합니다:

```pycon+sql
>>> expr = and_(
...     Address.user_id == User.id, or_(User.name == "squidward", User.name == "sandy")
... )
>>> print(expr)
address.user_id = user_account.id AND (user_account.name = :name_1 OR user_account.name = :name_2)
```

수학 연산자에도 같은 동작이 적용됩니다. 괄호가 있는 아래 Python 표현식에서는 곱셈 연산자가 덧셈 연산자보다 자연적으로 우선하므로 SQL에 괄호가 포함되지 않습니다:

```pycon+sql
>>> print(column("q") + (column("x") * column("y")))
q + x * y
```

반면 덧셈 연산자가 곱셈 연산자보다 먼저 일어나지 않을 다음 표현식에는 괄호가 붙습니다:

```pycon+sql
>>> print(column("q") * (column("x") + column("y")))
q * (x + y)
```

이에 관한 더 자세한 배경 설명은 FAQ의 [괄호 규칙은 왜 이런가요?](../faq/sqlexpressions.md#faq-sql-expression-paren-rules)에 있습니다.
