<!-- 원문: https://www.postgresql.org/docs/19/sql-syntax-calling-funcs.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 4.3. 함수 호출하기 {#SQL-SYNTAX-CALLING-FUNCS}

PostgreSQL에서는 이름 있는 매개변수를 가진 함수를 *위치* 표기법이나 *이름* 표기법으로 호출할 수 있습니다. 이름 표기법은 매개변수와 실제 인수 사이의 연결을 더 명시적이고 신뢰할 수 있게 만들어 주므로 매개변수가 많은 함수에 특히 유용합니다. 위치 표기법에서는 함수 선언에 정의된 것과 같은 순서로 인수 값을 써서 함수를 호출합니다. 이름 표기법에서는 인수가 이름으로 함수 매개변수와 연결되므로 어떤 순서로든 쓸 수 있습니다. 각 표기법에 대해 [10.3절](typeconv-func.md)에 설명된 함수 인수 타입의 영향도 고려하세요.

어느 표기법에서든 함수 선언에 기본값이 지정된 매개변수는 호출에 전혀 쓰지 않아도 됩니다. 이것은 어떤 매개변수 조합이든 생략할 수 있는 이름 표기법에서 특히 유용합니다. 위치 표기법에서는 매개변수를 오른쪽에서 왼쪽으로만 생략할 수 있습니다.

PostgreSQL은 위치 표기법과 이름 표기법을 결합한 *혼합* 표기법도 지원합니다. 이 경우 위치 매개변수를 먼저 쓰고 그 뒤에 이름 있는 매개변수를 씁니다.

다음 예제에서는 아래의 함수 정의를 사용하여 세 가지 표기법의 사용법을 보여 줍니다.

```sql
CREATE FUNCTION concat_lower_or_upper(a text, b text, uppercase boolean DEFAULT false)
RETURNS text
AS
$$
 SELECT CASE
        WHEN $3 THEN UPPER($1 || ' ' || $2)
        ELSE LOWER($1 || ' ' || $2)
        END;
$$
LANGUAGE SQL IMMUTABLE STRICT;
```

`concat_lower_or_upper` 함수에는 `a`와 `b`라는 두 개의 필수 매개변수가 있습니다. 또한 기본값이 `false`인 선택적 매개변수 `uppercase`가 있습니다. 입력 `a`와 `b`를 이어 붙인 다음 `uppercase` 매개변수에 따라 대문자나 소문자로 강제 변환합니다. 이 함수 정의의 나머지 세부 사항은 여기에서 중요하지 않습니다(자세한 정보는 [36장](extend.md)을 참고하세요).

## 4.3.1. 위치 표기법 사용하기 {#SQL-SYNTAX-CALLING-FUNCS-POSITIONAL}

위치 표기법은 PostgreSQL에서 함수에 인수를 전달하는 전통적인 메커니즘입니다. 예를 들면 다음과 같습니다.

```text
SELECT concat_lower_or_upper('Hello', 'World', true);
 concat_lower_or_upper
-----------------------
 HELLO WORLD
(1 row)
```

모든 인수를 순서대로 지정했습니다. `uppercase`를 `true`로 지정했으므로 결과는 대문자입니다. 또 다른 예는 다음과 같습니다.

```text
SELECT concat_lower_or_upper('Hello', 'World');
 concat_lower_or_upper
-----------------------
 hello world
(1 row)
```

여기에서는 `uppercase` 매개변수를 생략했으므로 기본값인 `false`를 받아 출력이 소문자가 됩니다. 위치 표기법에서는 기본값이 있는 한 인수를 오른쪽에서 왼쪽으로 생략할 수 있습니다.

## 4.3.2. 이름 표기법 사용하기 {#SQL-SYNTAX-CALLING-FUNCS-NAMED}

이름 표기법에서는 `=>`로 인수 표현식과 구분하여 각 인수의 이름을 지정합니다. 예를 들면 다음과 같습니다.

```text
SELECT concat_lower_or_upper(a => 'Hello', b => 'World');
 concat_lower_or_upper
-----------------------
 hello world
(1 row)
```

이번에도 `uppercase` 인수를 생략했으므로 암묵적으로 `false`로 설정됩니다. 이름 표기법을 사용하는 장점 가운데 하나는 인수를 어떤 순서로든 지정할 수 있다는 것입니다. 예를 들면 다음과 같습니다.

```text
SELECT concat_lower_or_upper(a => 'Hello', b => 'World', uppercase => true);
 concat_lower_or_upper
-----------------------
 HELLO WORLD
(1 row)

SELECT concat_lower_or_upper(a => 'Hello', uppercase => true, b => 'World');
 concat_lower_or_upper
-----------------------
 HELLO WORLD
(1 row)
```

":="를 기반으로 하는 오래된 구문도 하위 호환성을 위해 지원합니다.

```text
SELECT concat_lower_or_upper(a := 'Hello', uppercase := true, b := 'World');
 concat_lower_or_upper
-----------------------
 HELLO WORLD
(1 row)
```

## 4.3.3. 혼합 표기법 사용하기 {#SQL-SYNTAX-CALLING-FUNCS-MIXED}

혼합 표기법은 위치 표기법과 이름 표기법을 결합합니다. 하지만 이미 언급했듯이 이름 있는 인수는 위치 인수 앞에 올 수 없습니다. 예를 들면 다음과 같습니다.

```text
SELECT concat_lower_or_upper('Hello', 'World', uppercase => true);
 concat_lower_or_upper
-----------------------
 HELLO WORLD
(1 row)
```

위 쿼리에서 인수 `a`와 `b`는 위치로 지정하고 `uppercase`는 이름으로 지정했습니다. 이 예제에서는 설명을 덧붙이는 것 외에 별 효과가 없습니다. 기본값이 있는 매개변수가 많은 더 복잡한 함수에서는 이름 표기법이나 혼합 표기법이 입력을 크게 줄이고 오류 가능성을 낮출 수 있습니다.

!!! note "Note"

    이름 호출 표기법과 혼합 호출 표기법은 현재 집계 함수를 호출할 때 사용할 수 없습니다(하지만 집계 함수를 윈도 함수로 사용할 때는 작동합니다).
