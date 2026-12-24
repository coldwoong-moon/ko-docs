<!-- 원문: https://www.postgresql.org/docs/19/plpython-data.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.2. 데이터 값 {#PLPYTHON-DATA}

일반적으로 PL/Python의 목표는 PostgreSQL 세계와 Python 세계 사이에 "자연스러운" 매핑을 제공하는 것입니다. 아래에서 설명하는 데이터 매핑 규칙은 이에 기반합니다.

## 44.2.1. 데이터 타입 매핑 {#PLPYTHON-DATA-TYPE-MAPPING}

PL/Python 함수를 호출하면 인수가 PostgreSQL 데이터 타입에서 해당하는 Python 타입으로 변환됩니다.

-   PostgreSQL `boolean`은 Python `bool`로 변환됩니다.

-   PostgreSQL `smallint`, `int`, `bigint`, `oid`는 Python `int`로 변환됩니다.

-   PostgreSQL `real`과 `double`은 Python `float`로 변환됩니다.

-   PostgreSQL `numeric`은 Python `Decimal`로 변환됩니다. 이 타입은 `cdecimal` 패키지를 사용할 수 있으면 그 패키지에서 임포트됩니다. 그렇지 않으면 표준 라이브러리의 `decimal.Decimal`이 사용됩니다. `cdecimal`은 `decimal`보다 훨씬 빠릅니다. 하지만 Python 3.3 이상에서는 `cdecimal`이 `decimal`이라는 이름으로 표준 라이브러리에 통합되었으므로 더 이상 차이가 없습니다.

-   PostgreSQL `bytea`는 Python `bytes`로 변환됩니다.

-   PostgreSQL 문자열 타입을 비롯한 다른 모든 데이터 타입은 Python `str`로 변환됩니다(모든 Python 문자열과 마찬가지로 유니코드입니다).

-   스칼라가 아닌 데이터 타입은 아래를 참고하세요.

PL/Python 함수가 반환할 때 반환 값은 다음과 같이 함수에 선언된 PostgreSQL 반환 데이터 타입으로 변환됩니다.

-   PostgreSQL 반환 타입이 `boolean`이면 반환 값의 참 여부를 *Python* 규칙에 따라 평가합니다. 즉 0과 빈 문자열은 거짓이지만, 특히 `'f'`는 참입니다.

-   PostgreSQL 반환 타입이 `bytea`이면 해당하는 Python 내장 함수를 사용하여 반환 값을 Python `bytes`로 변환하고, 그 결과를 `bytea`로 변환합니다.

-   다른 모든 PostgreSQL 반환 타입에서는 Python 내장 함수 `str`을 사용하여 반환 값을 문자열로 변환하고, 그 결과를 PostgreSQL 데이터 타입의 입력 함수에 전달합니다. (Python 값이 `float`이면 정밀도 손실을 피하기 위해 `str` 대신 내장 함수 `repr`을 사용하여 변환합니다.)

    문자열은 PostgreSQL에 전달될 때 자동으로 PostgreSQL 서버 인코딩으로 변환됩니다.

-   스칼라가 아닌 데이터 타입은 아래를 참고하세요.

선언된 PostgreSQL 반환 타입과 실제 반환 객체의 Python 데이터 타입이 논리적으로 일치하지 않아도 알려 주지 않는다는 점에 유의하세요. 값은 어떤 경우든 변환됩니다.

## 44.2.2. 널, None {#PLPYTHON-DATA-NULL}

SQL 널 값을 함수에 전달하면 Python에서 인수 값이 `None`으로 나타납니다. 예를 들어 [44.1절](plpython-funcs.md)에 있는 `pymax`의 함수 정의는 널 입력에 대해 잘못된 답을 반환합니다. 함수 정의에 `STRICT`를 추가하면 PostgreSQL이 더 합리적으로 동작하게 할 수 있습니다. 널 값을 전달하면 함수가 아예 호출되지 않고 자동으로 널 결과를 반환합니다. 또는 함수 본문에서 널 입력을 확인할 수도 있습니다.

```sql
CREATE FUNCTION pymax (a integer, b integer)
  RETURNS integer
AS $$
  if (a is None) or (b is None):
    return None
  if a > b:
    return a
  return b
$$ LANGUAGE plpython3u;
```

위에서 보듯이 PL/Python 함수에서 SQL 널 값을 반환하려면 `None` 값을 반환합니다. 이는 함수가 strict인지 여부와 관계없이 할 수 있습니다.

## 44.2.3. 배열, 리스트 {#PLPYTHON-ARRAYS}

SQL 배열 값은 PL/Python에 Python 리스트로 전달됩니다. PL/Python 함수에서 SQL 배열 값을 반환하려면 Python 리스트를 반환합니다.

```text
CREATE FUNCTION return_arr()
  RETURNS int[]
AS $$
return [1, 2, 3, 4, 5]
$$ LANGUAGE plpython3u;

SELECT return_arr();
 return_arr
-------------
 {1,2,3,4,5}
(1 row)
```

다차원 배열은 PL/Python에 중첩된 Python 리스트로 전달됩니다. 예를 들어 2차원 배열은 리스트의 리스트입니다. PL/Python 함수에서 다차원 SQL 배열을 반환할 때 각 수준의 내부 리스트는 모두 크기가 같아야 합니다. 예를 들면 다음과 같습니다.

```text
CREATE FUNCTION test_type_conversion_array_int4(x int4[]) RETURNS int4[] AS $$
plpy.info(x, type(x))
return x
$$ LANGUAGE plpython3u;

SELECT * FROM test_type_conversion_array_int4(ARRAY[[1,2,3],[4,5,6]]);
INFO:  ([[1, 2, 3], [4, 5, 6]], <type 'list'>)
 test_type_conversion_array_int4
---------------------------------
 {{1,2,3},{4,5,6}}
(1 row)
```

다차원 배열이 지원되지 않았던 PostgreSQL 버전 9.6 이하와의 하위 호환성을 위해 튜플과 같은 다른 Python 시퀀스도 허용됩니다. 하지만 이들은 복합 타입과 구별이 모호하므로 항상 1차원 배열로 취급됩니다. 같은 이유로 다차원 배열에서 복합 타입을 사용할 때는 리스트가 아니라 튜플로 표현해야 합니다.

Python에서는 문자열이 시퀀스이며, 이로 인해 Python 프로그래머에게 익숙할 수도 있는 바람직하지 않은 효과가 생길 수 있다는 점에 유의하세요.

```text
CREATE FUNCTION return_str_arr()
  RETURNS varchar[]
AS $$
return "hello"
$$ LANGUAGE plpython3u;

SELECT return_str_arr();
 return_str_arr
----------------
 {h,e,l,l,o}
(1 row)
```

## 44.2.4. 복합 타입 {#PLPYTHON-DATA-COMPOSITE-TYPES}

복합 타입 인수는 함수에 Python 매핑으로 전달됩니다. 매핑의 요소 이름은 복합 타입의 속성 이름입니다. 전달된 행의 속성이 널 값이면 매핑에서 그 값은 `None`입니다. 다음은 예입니다.

```sql
CREATE TABLE employee (
  name text,
  salary integer,
  age integer
);

CREATE FUNCTION overpaid (e employee)
  RETURNS boolean
AS $$
  if e["salary"] > 200000:
    return True
  if (e["age"] < 30) and (e["salary"] > 100000):
    return True
  return False
$$ LANGUAGE plpython3u;
```

Python 함수에서 행 타입이나 복합 타입을 반환하는 방법은 여러 가지입니다. 다음 예에서는 아래와 같은 타입이 있다고 가정합니다.

```sql
CREATE TYPE named_value AS (
  name   text,
  value  integer
);
```

복합 결과는 다음과 같이 반환할 수 있습니다.

시퀀스 타입(튜플 또는 리스트. 집합은 인덱싱할 수 없으므로 안 됩니다)
:   반환하는 시퀀스 객체의 항목 수는 복합 결과 타입의 필드 수와 같아야 합니다. 인덱스가 0인 항목은 복합 타입의 첫 번째 필드에, 1인 항목은 두 번째 필드에 할당되는 식입니다. 예를 들면 다음과 같습니다.

    ```sql
    CREATE FUNCTION make_pair (name text, value integer)
      RETURNS named_value
    AS $$
      return ( name, value )
      # or alternatively, as list: return [ name, value ]
    $$ LANGUAGE plpython3u;
    ```

    어떤 열에 대해 SQL 널을 반환하려면 해당 위치에 `None`을 넣습니다.

    복합 타입의 배열을 반환할 때는 리스트로 반환할 수 없습니다. Python 리스트가 복합 타입을 나타내는지 또 다른 배열 차원을 나타내는지 모호하기 때문입니다.

매핑(딕셔너리)
:   각 결과 타입 열의 값은 열 이름을 키로 사용하여 매핑에서 가져옵니다. 예는 다음과 같습니다.

    ```sql
    CREATE FUNCTION make_pair (name text, value integer)
      RETURNS named_value
    AS $$
      return { "name": name, "value": value }
    $$ LANGUAGE plpython3u;
    ```

    여분의 딕셔너리 키/값 쌍은 모두 무시됩니다. 누락된 키는 오류로 처리됩니다. 어떤 열에 대해 SQL 널 값을 반환하려면 해당 열 이름을 키로 하여 `None`을 넣습니다.

객체(`__getattr__` 메서드를 제공하는 모든 객체)
:   매핑과 똑같이 동작합니다. 예는 다음과 같습니다.

    ```sql
    CREATE FUNCTION make_pair (name text, value integer)
      RETURNS named_value
    AS $$
      class named_value:
        def __init__ (self, n, v):
          self.name = n
          self.value = v
      return named_value(name, value)

      # or simply
      class nv: pass
      nv.name = name
      nv.value = value
      return nv
    $$ LANGUAGE plpython3u;
    ```

`OUT` 매개변수가 있는 함수도 지원됩니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION multiout_simple(OUT i integer, OUT j integer) AS $$
return (1, 2)
$$ LANGUAGE plpython3u;

SELECT * FROM multiout_simple();
```

프로시저의 출력 매개변수도 같은 방식으로 되돌려 줍니다. 예를 들면 다음과 같습니다.

```sql
CREATE PROCEDURE python_triple(INOUT a integer, INOUT b integer) AS $$
return (a * 3, b * 3)
$$ LANGUAGE plpython3u;

CALL python_triple(5, 10);
```

## 44.2.5. 집합 반환 함수 {#PLPYTHON-DATA-SET-RETURNING-FUNCS}

PL/Python 함수는 스칼라 타입이나 복합 타입의 집합도 반환할 수 있습니다. 반환된 객체가 내부적으로 이터레이터로 변환되므로 이를 구현하는 방법은 여러 가지입니다. 다음 예에서는 아래와 같은 복합 타입이 있다고 가정합니다.

```sql
CREATE TYPE greeting AS (
  how text,
  who text
);
```

집합 결과는 다음에서 반환할 수 있습니다.

시퀀스 타입(튜플, 리스트, 집합)
:   &nbsp;

    ```sql
    CREATE FUNCTION greet (how text)
      RETURNS SETOF greeting
    AS $$
      # return tuple containing lists as composite types
      # all other combinations work also
      return ( [ how, "World" ], [ how, "PostgreSQL" ], [ how, "PL/Python" ] )
    $$ LANGUAGE plpython3u;
    ```

이터레이터(`__iter__`와 `__next__` 메서드를 제공하는 모든 객체)
:   &nbsp;

    ```sql
    CREATE FUNCTION greet (how text)
      RETURNS SETOF greeting
    AS $$
      class producer:
        def __init__ (self, how, who):
          self.how = how
          self.who = who
          self.ndx = -1

        def __iter__ (self):
          return self

        def __next__(self):
          self.ndx += 1
          if self.ndx == len(self.who):
            raise StopIteration
          return ( self.how, self.who[self.ndx] )

      return producer(how, [ "World", "PostgreSQL", "PL/Python" ])
    $$ LANGUAGE plpython3u;
    ```

제너레이터(`yield`)
:   &nbsp;

    ```sql
    CREATE FUNCTION greet (how text)
      RETURNS SETOF greeting
    AS $$
      for who in [ "World", "PostgreSQL", "PL/Python" ]:
        yield ( how, who )
    $$ LANGUAGE plpython3u;
    ```

(`RETURNS SETOF record`를 사용하는) `OUT` 매개변수가 있는 집합 반환 함수도 지원됩니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION multiout_simple_setof(n integer, OUT integer, OUT integer) RETURNS SETOF record AS $$
return [(1, 2)] * n
$$ LANGUAGE plpython3u;

SELECT * FROM multiout_simple_setof(3);
```
