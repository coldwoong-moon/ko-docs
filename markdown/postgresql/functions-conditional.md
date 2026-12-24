<!-- 원문: https://www.postgresql.org/docs/19/functions-conditional.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.19. 조건 표현식 {#FUNCTIONS-CONDITIONAL}

이 절에서는 PostgreSQL에서 사용할 수 있는 SQL 준수 조건 표현식을 설명합니다.

!!! tip "Tip"

    이러한 조건 표현식의 기능보다 더 많은 것이 필요하다면, 표현력이 더 풍부한 프로그래밍 언어로 서버 측 함수를 작성하는 것을 고려할 수 있습니다.

!!! note "Note"

    `COALESCE`, `GREATEST`, `LEAST`는 구문상 함수와 비슷하지만 일반 함수가 아니므로, 명시적인 `VARIADIC` 배열 인수와 함께 사용할 수 없습니다.

## 9.19.1. `CASE` {#FUNCTIONS-CASE}

SQL `CASE` 표현식은 다른 프로그래밍 언어의 if/else 문과 비슷한 일반적인 조건 표현식입니다.

```text
CASE WHEN condition THEN result
     [WHEN ...]
     [ELSE result]
END
```

`CASE` 절은 표현식이 유효한 곳이면 어디에서나 사용할 수 있습니다. 각 `condition`은 `boolean` 결과를 반환하는 표현식입니다. 조건의 결과가 참이면 `CASE` 표현식의 값은 그 조건 뒤에 오는 `result`이고, `CASE` 표현식의 나머지는 처리되지 않습니다. 조건의 결과가 참이 아니면 이후의 `WHEN` 절을 같은 방식으로 검사합니다. 참을 내는 `WHEN condition`이 없으면 `CASE` 표현식의 값은 `ELSE` 절의 `result`입니다. `ELSE` 절을 생략했고 참인 조건이 없으면 결과는 null입니다.

예를 들면 다음과 같습니다.

```text
SELECT * FROM test;

 a
---
 1
 2
 3


SELECT a,
       CASE WHEN a=1 THEN 'one'
            WHEN a=2 THEN 'two'
            ELSE 'other'
       END
    FROM test;

 a | case
---+-------
 1 | one
 2 | two
 3 | other
```

모든 `result` 표현식의 데이터 타입은 단일 출력 타입으로 변환할 수 있어야 합니다. 자세한 내용은 [10.5절](typeconv-union-case.md)을 참고하세요.

위의 일반 형식의 변형인 "단순" 형식의 `CASE` 표현식이 있습니다.

```text
CASE expression
    WHEN value THEN result
    [WHEN ...]
    [ELSE result]
END
```

첫 번째 `expression`을 계산한 다음, 같은 것을 찾을 때까지 `WHEN` 절의 각 `value` 표현식과 비교합니다. 일치하는 것이 없으면 `ELSE` 절의 `result`(또는 null 값)가 반환됩니다. 이는 C의 `switch` 문과 비슷합니다.

위의 예제는 단순 `CASE` 구문을 사용하여 다음과 같이 쓸 수 있습니다.

```text
SELECT a,
       CASE a WHEN 1 THEN 'one'
              WHEN 2 THEN 'two'
              ELSE 'other'
       END
    FROM test;

 a | case
---+-------
 1 | one
 2 | two
 3 | other
```

`CASE` 표현식은 결과를 결정하는 데 필요하지 않은 하위 표현식을 평가하지 않습니다. 예를 들어 다음은 0으로 나누기 실패를 피하는 한 가지 방법입니다.

```sql
SELECT ... WHERE CASE WHEN x <> 0 THEN y/x > 1.5 ELSE false END;
```

!!! note "Note"

    [4.2.14절](sql-expressions.md#SYNTAX-EXPRESS-EVAL)에서 설명하는 것처럼 표현식의 하위 표현식이 서로 다른 시점에 평가되는 여러 상황이 있으므로, "`CASE`는 필요한 하위 표현식만 평가한다"는 원칙은 절대적이지 않습니다. 예를 들어 상수 하위 표현식 `1/0`은 실행 시간에 절대 진입하지 않을 `CASE` 갈래 안에 있더라도 보통 계획 시점에 0으로 나누기 실패를 일으킵니다.

## 9.19.2. `COALESCE` {#FUNCTIONS-COALESCE-NVL-IFNULL}

```text
COALESCE(value [, ...])
```

`COALESCE` 함수는 null이 아닌 첫 번째 인수를 반환합니다. 모든 인수가 null일 때만 null이 반환됩니다. 표시할 데이터를 가져올 때 null 값을 기본값으로 대체하는 데 자주 사용합니다. 예를 들면 다음과 같습니다.

```sql
SELECT COALESCE(description, short_description, '(none)') ...
```

이는 `description`이 null이 아니면 그 값을, 그러지 않고 `short_description`이 null이 아니면 그 값을, 그러지 않으면 `(none)`을 반환합니다.

인수는 모두 공통 데이터 타입으로 변환할 수 있어야 하며, 그 타입이 결과의 타입이 됩니다(자세한 내용은 [10.5절](typeconv-union-case.md) 참고).

`CASE` 표현식과 마찬가지로 `COALESCE`는 결과를 결정하는 데 필요한 인수만 평가합니다. 즉, null이 아닌 첫 번째 인수의 오른쪽에 있는 인수는 평가되지 않습니다. 이 SQL 표준 함수는 다른 일부 데이터베이스 시스템에서 사용하는 `NVL`이나 `IFNULL`과 비슷한 기능을 제공합니다.

## 9.19.3. `NULLIF` {#FUNCTIONS-NULLIF}

```text
NULLIF(value1, value2)
```

`NULLIF` 함수는 `value1`이 `value2`와 같으면 null 값을, 그러지 않으면 `value1`을 반환합니다. 이를 사용하여 위에 나온 `COALESCE` 예제의 역연산을 수행할 수 있습니다.

```sql
SELECT NULLIF(value, '(none)') ...
```

이 예제에서 `value`가 `(none)`이면 null이 반환되고, 그러지 않으면 `value`의 값이 반환됩니다.

두 인수는 비교 가능한 타입이어야 합니다. 구체적으로 말하면 `value1 = value2`라고 쓴 것과 정확히 똑같이 비교되므로, 사용할 수 있는 적절한 `=` 연산자가 있어야 합니다.

결과의 타입은 첫 번째 인수의 타입과 같지만 미묘한 점이 있습니다. 실제로 반환되는 것은 암시된 `=` 연산자의 첫 번째 인수이며, 경우에 따라 이는 두 번째 인수의 타입과 일치하도록 승격된 것입니다. 예를 들어 `NULLIF(1, 2.2)`는 `numeric`을 냅니다. `integer = numeric` 연산자는 없고 `numeric = numeric`만 있기 때문입니다.

## 9.19.4. `GREATEST`와 `LEAST` {#FUNCTIONS-GREATEST-LEAST}

```text
GREATEST(value [, ...])
```

```text
LEAST(value [, ...])
```

`GREATEST`와 `LEAST` 함수는 임의 개수의 표현식 목록에서 가장 큰 값이나 가장 작은 값을 선택합니다. 표현식은 모두 공통 데이터 타입으로 변환할 수 있어야 하며, 그 타입이 결과의 타입이 됩니다(자세한 내용은 [10.5절](typeconv-union-case.md) 참고).

인수 목록의 NULL 값은 무시됩니다. 모든 표현식이 NULL로 평가될 때만 결과가 NULL입니다. (이는 SQL 표준과 다른 점입니다. 표준에 따르면 인수 가운데 하나라도 NULL이면 반환 값이 NULL입니다. 다른 일부 데이터베이스는 이렇게 동작합니다.)
