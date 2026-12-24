<!-- 원문: https://www.postgresql.org/docs/19/plpython-funcs.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.1. PL/Python 함수 {#PLPYTHON-FUNCS}

PL/Python의 함수는 표준 [CREATE FUNCTION](sql-createfunction.md) 구문으로 선언합니다.

```sql
CREATE FUNCTION funcname (argument-list)
  RETURNS return-type
AS $$
  # PL/Python function body
$$ LANGUAGE plpython3u;
```

함수의 본문은 단순히 Python 스크립트입니다. 함수를 호출하면 인수가 리스트 `args`의 요소로 전달되며, 이름 있는 인수는 Python 스크립트에 일반 변수로도 전달됩니다. 보통은 이름 있는 인수를 사용하는 것이 더 읽기 쉽습니다. 결과는 일반적인 방법대로 `return`이나 (결과 집합 문의 경우) `yield`를 사용하여 Python 코드에서 반환합니다. 반환 값을 제공하지 않으면 Python은 기본값 `None`을 반환합니다. PL/Python은 Python의 `None`을 SQL 널 값으로 변환합니다. 프로시저에서는 Python 코드의 결과가 `None`이어야 하며(일반적으로 `return` 문 없이 프로시저를 끝내거나 인수 없는 `return` 문을 사용하여 이렇게 합니다), 그렇지 않으면 오류가 발생합니다.

예를 들어 두 정수 중 더 큰 것을 반환하는 함수는 다음과 같이 정의할 수 있습니다.

```sql
CREATE FUNCTION pymax (a integer, b integer)
  RETURNS integer
AS $$
  if a > b:
    return a
  return b
$$ LANGUAGE plpython3u;
```

함수 정의의 본문으로 제공한 Python 코드는 Python 함수로 변환됩니다. 예를 들어 위의 코드는 다음과 같이 됩니다.

```text
def __plpython_procedure_pymax_23456():
  if a > b:
    return a
  return b
```

여기서는 PostgreSQL이 함수에 할당한 OID가 23456이라고 가정합니다.

인수는 전역 변수로 설정됩니다. Python의 범위 규칙 때문에 여기에는 미묘한 결과가 따릅니다. 블록에서 변수를 전역으로 다시 선언하지 않는 한, 함수 안에서 인수 변수에 그 변수 이름 자체를 포함하는 식의 값을 다시 대입할 수 없습니다. 예를 들어 다음은 동작하지 않습니다.

```sql
CREATE FUNCTION pystrip(x text)
  RETURNS text
AS $$
  x = x.strip()  # error
  return x
$$ LANGUAGE plpython3u;
```

`x`에 대입하면 `x`가 블록 전체에서 지역 변수가 되고, 따라서 대입문 오른쪽의 `x`가 PL/Python 함수 매개변수가 아니라 아직 대입되지 않은 지역 변수 `x`를 가리키기 때문입니다. `global` 문을 사용하면 이를 동작하게 할 수 있습니다.

```sql
CREATE FUNCTION pystrip(x text)
  RETURNS text
AS $$
  global x
  x = x.strip()  # ok now
  return x
$$ LANGUAGE plpython3u;
```

하지만 PL/Python의 이러한 구현 세부 사항에 의존하지 않는 것이 좋습니다. 함수 매개변수를 읽기 전용으로 취급하는 것이 더 낫습니다.
