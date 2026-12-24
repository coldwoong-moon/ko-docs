<!-- 원문: https://www.postgresql.org/docs/19/functions-comparisons.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.26. 행과 배열 비교 {#FUNCTIONS-COMPARISONS}

이 절에서는 값 그룹 사이에서 여러 번 비교하는 데 쓰이는 몇 가지 특수한 구성을 설명합니다. 이 형식들은 구문상 앞 절의 서브쿼리 형식과 관련이 있지만 서브쿼리를 포함하지 않습니다. 배열 하위 표현식을 포함하는 형식은 PostgreSQL 확장이며, 나머지는 SQL을 준수합니다. 이 절에서 설명하는 모든 표현식 형식은 불리언(참/거짓) 결과를 반환합니다.

## 9.26.1. `IN` {#FUNCTIONS-COMPARISONS-IN-SCALAR}

```text
expression IN (value [, ...])
```

오른쪽은 괄호로 묶은 표현식 목록입니다. 왼쪽 표현식의 결과가 오른쪽 표현식 가운데 하나와 같으면 결과는 "참"입니다. 이는 다음을 줄여 쓴 표기입니다.

```text
expression = value1
OR
expression = value2
OR
...
```

왼쪽 표현식이 null을 내거나, 오른쪽에 같은 값이 없고 오른쪽 표현식 가운데 하나라도 null을 내면, `IN` 구성의 결과는 거짓이 아니라 null이라는 점에 유의하세요. 이는 null 값의 불리언 조합에 대한 SQL의 일반적인 규칙에 따른 것입니다.

## 9.26.2. `NOT IN` {#FUNCTIONS-COMPARISONS-NOT-IN}

```text
expression NOT IN (value [, ...])
```

오른쪽은 괄호로 묶은 표현식 목록입니다. 왼쪽 표현식의 결과가 오른쪽 표현식 모두와 같지 않으면 결과는 "참"입니다. 이는 다음을 줄여 쓴 표기입니다.

```text
expression <> value1
AND
expression <> value2
AND
...
```

왼쪽 표현식이 null을 내거나, 오른쪽에 같은 값이 없고 오른쪽 표현식 가운데 하나라도 null을 내면, `NOT IN` 구성의 결과는 단순하게 예상할 수 있는 참이 아니라 null이라는 점에 유의하세요. 이는 null 값의 불리언 조합에 대한 SQL의 일반적인 규칙에 따른 것입니다.

!!! tip "Tip"

    `x NOT IN y`는 모든 경우에 `NOT (x IN y)`와 동등합니다. 하지만 `IN`으로 작업할 때보다 `NOT IN`으로 작업할 때 초보자가 null 값 때문에 실수할 가능성이 훨씬 높습니다. 가능하면 조건을 긍정형으로 표현하는 것이 가장 좋습니다.

## 9.26.3. `ANY`/`SOME`(배열) {#FUNCTIONS-COMPARISONS-ANY-SOME}

```text
expression operator ANY (array expression)
expression operator SOME (array expression)
```

오른쪽은 괄호로 묶은 표현식이며 배열 값을 내야 합니다. 왼쪽 표현식을 평가하여 주어진 `operator`로 배열의 각 요소와 비교하며, 연산자는 불리언 결과를 내야 합니다. 참인 결과가 하나라도 나오면 `ANY`의 결과는 "참"입니다. 참인 결과가 없으면(배열의 요소가 0개인 경우 포함) 결과는 "거짓"입니다.

배열 표현식이 null 배열을 내면 `ANY`의 결과는 null입니다. 왼쪽 표현식이 null을 내면 `ANY`의 결과는 보통 null입니다(하지만 strict가 아닌 비교 연산자는 다른 결과를 낼 수도 있습니다). 또한 오른쪽 배열에 null 요소가 있고 참인 비교 결과가 나오지 않으면 (역시 strict 비교 연산자를 가정할 때) `ANY`의 결과는 거짓이 아니라 null입니다. 이는 null 값의 불리언 조합에 대한 SQL의 일반적인 규칙에 따른 것입니다.

`SOME`은 `ANY`의 동의어입니다.

## 9.26.4. `ALL`(배열) {#FUNCTIONS-COMPARISONS-ALL}

```text
expression operator ALL (array expression)
```

오른쪽은 괄호로 묶은 표현식이며 배열 값을 내야 합니다. 왼쪽 표현식을 평가하여 주어진 `operator`로 배열의 각 요소와 비교하며, 연산자는 불리언 결과를 내야 합니다. 모든 비교가 참을 내면(배열의 요소가 0개인 경우 포함) `ALL`의 결과는 "참"입니다. 거짓인 결과가 하나라도 있으면 결과는 "거짓"입니다.

배열 표현식이 null 배열을 내면 `ALL`의 결과는 null입니다. 왼쪽 표현식이 null을 내면 `ALL`의 결과는 보통 null입니다(하지만 strict가 아닌 비교 연산자는 다른 결과를 낼 수도 있습니다). 또한 오른쪽 배열에 null 요소가 있고 거짓인 비교 결과가 나오지 않으면 (역시 strict 비교 연산자를 가정할 때) `ALL`의 결과는 참이 아니라 null입니다. 이는 null 값의 불리언 조합에 대한 SQL의 일반적인 규칙에 따른 것입니다.

## 9.26.5. 행 생성자 비교 {#ROW-WISE-COMPARISON}

```text
row_constructor operator row_constructor
```

양쪽은 각각 [4.2.13절](sql-expressions.md#SQL-SYNTAX-ROW-CONSTRUCTORS)에서 설명하는 행 생성자입니다. 두 행 생성자의 필드 수는 같아야 합니다. 주어진 `operator`는 대응하는 필드의 각 쌍에 적용됩니다. (필드의 타입이 서로 다를 수 있으므로, 각 쌍에 대해 서로 다른 특정 연산자가 선택될 수 있습니다.) 선택된 모든 연산자는 어떤 B-tree 연산자 클래스의 구성원이거나 B-tree 연산자 클래스의 `=` 구성원의 부정자여야 합니다. 즉, 행 생성자 비교는 `operator`가 `=`, `<>`, `<`, `<=`, `>`, `>=`이거나 이 가운데 하나와 의미가 비슷할 때만 가능합니다.

`=`와 `<>`의 경우는 다른 경우와 약간 다르게 작동합니다. 두 행은 대응하는 모든 구성원이 null이 아니고 같으면 같은 것으로 간주됩니다. 대응하는 구성원 가운데 하나라도 null이 아니고 같지 않으면 두 행은 같지 않습니다. 그 밖의 경우 행 비교의 결과는 알 수 없음(null)입니다.

`<`, `<=`, `>`, `>=`의 경우 행 요소를 왼쪽에서 오른쪽으로 비교하며, 같지 않거나 null인 요소 쌍을 찾는 즉시 멈춥니다. 이 요소 쌍 가운데 하나라도 null이면 행 비교의 결과는 알 수 없음(null)이고, 그러지 않으면 이 요소 쌍의 비교가 결과를 결정합니다. 예를 들어 `ROW(1,2,NULL) < ROW(1,3,0)`은 세 번째 요소 쌍을 고려하지 않으므로 null이 아니라 참을 냅니다.

```text
row_constructor IS DISTINCT FROM row_constructor
```

이 구성은 `<>` 행 비교와 비슷하지만 null 입력에 대해 null을 내지 않습니다. 대신 null 값은 null이 아닌 값과 같지 않은(구별되는) 것으로, 두 null은 같은(구별되지 않는) 것으로 간주합니다. 따라서 결과는 참이나 거짓이며 절대 null이 아닙니다.

```text
row_constructor IS NOT DISTINCT FROM row_constructor
```

이 구성은 `=` 행 비교와 비슷하지만 null 입력에 대해 null을 내지 않습니다. 대신 null 값은 null이 아닌 값과 같지 않은(구별되는) 것으로, 두 null은 같은(구별되지 않는) 것으로 간주합니다. 따라서 결과는 항상 참이나 거짓이며 절대 null이 아닙니다.

## 9.26.6. 복합 타입 비교 {#COMPOSITE-TYPE-COMPARISON}

```text
record operator record
```

SQL 명세에 따르면 행 단위 비교는 결과가 두 NULL 값의 비교나 NULL과 NULL이 아닌 값의 비교에 달려 있으면 NULL을 반환해야 합니다. PostgreSQL은 두 행 생성자의 결과를 비교할 때([9.26.5절](#ROW-WISE-COMPARISON)에서처럼)나 행 생성자를 서브쿼리의 출력과 비교할 때([9.25절](functions-subquery.md)에서처럼)만 이렇게 합니다. 두 복합 타입 값을 비교하는 다른 맥락에서는 두 NULL 필드 값을 같은 것으로 간주하고, NULL을 NULL이 아닌 값보다 큰 것으로 간주합니다. 이는 복합 타입에 대해 일관된 정렬과 인덱싱 동작을 갖기 위해 필요합니다.

양쪽을 평가하여 행 단위로 비교합니다. 복합 타입 비교는 `operator`가 `=`, `<>`, `<`, `<=`, `>`, `>=`이거나 이 가운데 하나와 의미가 비슷할 때 허용됩니다. (구체적으로 말하면, 연산자가 B-tree 연산자 클래스의 구성원이거나 B-tree 연산자 클래스의 `=` 구성원의 부정자이면 행 비교 연산자가 될 수 있습니다.) 위 연산자들의 기본 동작은 행 생성자에 대한 `IS [ NOT ] DISTINCT FROM`과 같습니다([9.26.5절](#ROW-WISE-COMPARISON) 참고).

기본 B-tree 연산자 클래스가 없는 요소가 포함된 행의 매칭을 지원하기 위해, 복합 타입 비교용으로 `*=`, `*<>`, `*<`, `*<=`, `*>`, `*>=` 연산자가 정의되어 있습니다. 이 연산자들은 두 행의 내부 바이너리 표현을 비교합니다. 같음 연산자로 비교한 두 행이 같더라도 바이너리 표현은 다를 수 있습니다. 이 비교 연산자에 따른 행의 순서는 결정적이지만 그 밖에는 의미가 없습니다. 이 연산자들은 내부적으로 구체화된 뷰에 사용되며, 복제나 B-Tree 중복 제거([65.1.4.3절](https://www.postgresql.org/docs/19/btree.html#BTREE-DEDUPLICATION) 참고) 같은 다른 특수한 목적에 유용할 수 있습니다. 하지만 쿼리를 작성하는 데 일반적으로 유용하도록 의도된 것은 아닙니다.
