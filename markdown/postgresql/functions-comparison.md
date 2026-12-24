<!-- 원문: https://www.postgresql.org/docs/19/functions-comparison.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.2. 비교 함수와 연산자 {#FUNCTIONS-COMPARISON}

[표 9.1](#FUNCTIONS-COMPARISON-OP-TABLE)에 나온 것처럼 일반적인 비교 연산자를 사용할 수 있습니다.

<a id="FUNCTIONS-COMPARISON-OP-TABLE"></a>**표 9.1. 비교 연산자**

| 연산자 | 설명 |
| --- | --- |
| `datatype < datatype` → `boolean` | 작음 |
| `datatype > datatype` → `boolean` | 큼 |
| `datatype <= datatype` → `boolean` | 작거나 같음 |
| `datatype >= datatype` → `boolean` | 크거나 같음 |
| `datatype = datatype` → `boolean` | 같음 |
| `datatype <> datatype` → `boolean` | 같지 않음 |
| `datatype != datatype` → `boolean` | 같지 않음 |

!!! note "Note"

    `<>`는 "같지 않음"을 나타내는 표준 SQL 표기입니다. `!=`는 별칭이며 구문 분석의 매우 초기 단계에서 `<>`로 변환됩니다. 따라서 서로 다른 일을 하는 `!=`와 `<>` 연산자를 구현할 수는 없습니다.

이 비교 연산자들은 숫자, 문자열, 날짜/시간 타입을 포함하여 자연스러운 순서가 있는 모든 내장 데이터 타입에 사용할 수 있습니다. 또한 배열, 복합 타입, 범위는 구성 요소의 데이터 타입을 비교할 수 있으면 비교할 수 있습니다.

보통 관련된 데이터 타입의 값도 비교할 수 있습니다. 예를 들어 `integer > bigint`는 작동합니다. 이런 경우 가운데 일부는 "교차 타입" 비교 연산자로 직접 구현되어 있지만, 그런 연산자가 없으면 파서가 덜 일반적인 타입을 더 일반적인 타입으로 강제 변환하고 후자의 비교 연산자를 적용합니다.

위에 나온 것처럼 모든 비교 연산자는 `boolean` 타입의 값을 반환하는 이항 연산자입니다. 따라서 `1 < 2 < 3` 같은 표현식은 유효하지 않습니다(불리언 값을 `3`과 비교하는 `<` 연산자가 없기 때문입니다). 범위 검사를 수행하려면 아래에 나온 `BETWEEN` 술어를 사용하세요.

[표 9.2](#FUNCTIONS-COMPARISON-PRED-TABLE)에 나온 것처럼 몇 가지 비교 술어도 있습니다. 이들은 연산자와 매우 비슷하게 동작하지만 SQL 표준이 규정하는 특수한 구문을 사용합니다.

<a id="FUNCTIONS-COMPARISON-PRED-TABLE"></a>**표 9.2. 비교 술어**

| 술어<br>설명<br>예 |
| --- |
| `datatype BETWEEN datatype AND datatype` → `boolean`<br>사이에 있음(범위의 끝점 포함).<br>`2 BETWEEN 1 AND 3` → `t`<br>`2 BETWEEN 3 AND 1` → `f` |
| `datatype NOT BETWEEN datatype AND datatype` → `boolean`<br>사이에 없음(`BETWEEN`의 부정).<br>`2 NOT BETWEEN 1 AND 3` → `f` |
| `datatype BETWEEN SYMMETRIC datatype AND datatype` → `boolean`<br>두 끝점 값을 정렬한 뒤 그 사이에 있음.<br>`2 BETWEEN SYMMETRIC 3 AND 1` → `t` |
| `datatype NOT BETWEEN SYMMETRIC datatype AND datatype` → `boolean`<br>두 끝점 값을 정렬한 뒤 그 사이에 없음.<br>`2 NOT BETWEEN SYMMETRIC 3 AND 1` → `f` |
| `datatype IS DISTINCT FROM datatype` → `boolean`<br>같지 않음. null을 비교 가능한 값으로 취급.<br>`1 IS DISTINCT FROM NULL` → `t`(`NULL`이 아님)<br>`NULL IS DISTINCT FROM NULL` → `f`(`NULL`이 아님) |
| `datatype IS NOT DISTINCT FROM datatype` → `boolean`<br>같음. null을 비교 가능한 값으로 취급.<br>`1 IS NOT DISTINCT FROM NULL` → `f`(`NULL`이 아님)<br>`NULL IS NOT DISTINCT FROM NULL` → `t`(`NULL`이 아님) |
| `datatype IS NULL` → `boolean`<br>값이 null인지 검사합니다.<br>`1.5 IS NULL` → `f` |
| `datatype IS NOT NULL` → `boolean`<br>값이 null이 아닌지 검사합니다.<br>`'null' IS NOT NULL` → `t` |
| `datatype ISNULL` → `boolean`<br>값이 null인지 검사합니다(비표준 구문). |
| `datatype NOTNULL` → `boolean`<br>값이 null이 아닌지 검사합니다(비표준 구문). |
| `boolean IS TRUE` → `boolean`<br>불리언 표현식의 결과가 참인지 검사합니다.<br>`true IS TRUE` → `t`<br>`NULL::boolean IS TRUE` → `f`(`NULL`이 아님) |
| `boolean IS NOT TRUE` → `boolean`<br>불리언 표현식의 결과가 거짓이거나 알 수 없음인지 검사합니다.<br>`true IS NOT TRUE` → `f`<br>`NULL::boolean IS NOT TRUE` → `t`(`NULL`이 아님) |
| `boolean IS FALSE` → `boolean`<br>불리언 표현식의 결과가 거짓인지 검사합니다.<br>`true IS FALSE` → `f`<br>`NULL::boolean IS FALSE` → `f`(`NULL`이 아님) |
| `boolean IS NOT FALSE` → `boolean`<br>불리언 표현식의 결과가 참이거나 알 수 없음인지 검사합니다.<br>`true IS NOT FALSE` → `t`<br>`NULL::boolean IS NOT FALSE` → `t`(`NULL`이 아님) |
| `boolean IS UNKNOWN` → `boolean`<br>불리언 표현식의 결과가 알 수 없음인지 검사합니다.<br>`true IS UNKNOWN` → `f`<br>`NULL::boolean IS UNKNOWN` → `t`(`NULL`이 아님) |
| `boolean IS NOT UNKNOWN` → `boolean`<br>불리언 표현식의 결과가 참이거나 거짓인지 검사합니다.<br>`true IS NOT UNKNOWN` → `t`<br>`NULL::boolean IS NOT UNKNOWN` → `f`(`NULL`이 아님) |

`BETWEEN` 술어는 범위 검사를 단순하게 해 줍니다.

```text
a BETWEEN x AND y
```

다음과 동등합니다.

```text
a >= x AND a <= y
```

`BETWEEN`은 끝점 값을 범위에 포함된 것으로 취급한다는 점에 주목하세요. `BETWEEN SYMMETRIC`은 `BETWEEN`과 같지만 `AND` 왼쪽의 인수가 오른쪽의 인수보다 작거나 같아야 한다는 요구 사항이 없습니다. 그렇지 않으면 두 인수가 자동으로 교환되므로 항상 비어 있지 않은 범위가 됩니다.

`BETWEEN`의 여러 변형은 일반적인 비교 연산자를 사용하여 구현되므로, 비교할 수 있는 모든 데이터 타입에서 작동합니다.

!!! note "Note"

    `BETWEEN` 구문에서 `AND`를 사용하면 논리 연산자로 사용하는 `AND`와 모호해집니다. 이를 해결하기 위해 `BETWEEN` 절의 두 번째 인수로는 제한된 종류의 표현식만 허용됩니다. `BETWEEN`에 더 복잡한 하위 표현식을 써야 한다면 하위 표현식을 괄호로 묶으세요.

일반적인 비교 연산자는 어느 한 입력이 null이면 참이나 거짓이 아니라 ("알 수 없음"을 의미하는) null을 냅니다. 예를 들어 `7 = NULL`은 null을 내고 `7 <> NULL`도 마찬가지입니다. 이 동작이 적합하지 않을 때는 `IS [ NOT ] DISTINCT FROM` 술어를 사용하세요.

```text
a IS DISTINCT FROM b
a IS NOT DISTINCT FROM b
```

null이 아닌 입력에 대해 `IS DISTINCT FROM`은 `<>` 연산자와 같습니다. 하지만 두 입력이 모두 null이면 거짓을 반환하고, 한 입력만 null이면 참을 반환합니다. 마찬가지로 `IS NOT DISTINCT FROM`은 null이 아닌 입력에 대해 `=`와 동일하지만, 두 입력이 모두 null이면 참을, 한 입력만 null이면 거짓을 반환합니다. 따라서 이 술어들은 사실상 null이 "알 수 없음"이 아니라 일반적인 데이터 값인 것처럼 동작합니다.

값이 null인지 아닌지 확인하려면 다음 술어를 사용하거나

```text
expression IS NULL
expression IS NOT NULL
```

동등하지만 비표준인 다음 술어를 사용하세요.

```text
expression ISNULL
expression NOTNULL
```

`NULL`은 `NULL`과 "같지" 않으므로 `expression = NULL`이라고 쓰지 *마세요*. (null 값은 알 수 없는 값을 나타내며, 두 개의 알 수 없는 값이 같은지는 알 수 없습니다.)

!!! tip "Tip"

    일부 애플리케이션은 `expression`이 null 값으로 평가되면 `expression = NULL`이 참을 반환할 것으로 기대할 수 있습니다. 이런 애플리케이션은 SQL 표준을 따르도록 수정하는 것을 적극 권장합니다. 하지만 그렇게 할 수 없다면 [transform_null_equals](runtime-config-compatible.md#GUC-TRANSFORM-NULL-EQUALS) 구성 변수를 사용할 수 있습니다. 이를 활성화하면 PostgreSQL이 `x = NULL` 절을 `x IS NULL`로 변환합니다.

`expression`이 행 값이면, `IS NULL`은 행 표현식 자체가 null이거나 행의 모든 필드가 null일 때 참이고, `IS NOT NULL`은 행 표현식 자체가 null이 아니고 행의 모든 필드가 null이 아닐 때 참입니다. 이러한 동작 때문에 `IS NULL`과 `IS NOT NULL`은 행 값 표현식에 대해 항상 서로 반대의 결과를 반환하지는 않습니다. 특히 null인 필드와 null이 아닌 필드가 모두 있는 행 값 표현식은 두 검사 모두에서 거짓을 반환합니다. 예를 들면 다음과 같습니다.

```sql
SELECT ROW(1,2.5,'this is a test') = ROW(1, 3, 'not the same');

SELECT ROW(table.*) IS NULL FROM table;  -- detect all-null rows

SELECT ROW(table.*) IS NOT NULL FROM table;  -- detect all-non-null rows

SELECT NOT(ROW(table.*) IS NOT NULL) FROM TABLE; -- detect at least one null in rows
```

어떤 경우에는 `row IS DISTINCT FROM NULL`이나 `row IS NOT DISTINCT FROM NULL`이라고 쓰는 것이 더 나을 수 있습니다. 이는 행 필드에 대한 추가 검사 없이 전체 행 값이 null인지만 검사합니다.

다음 술어를 사용하여 불리언 값을 검사할 수도 있습니다.

```text
boolean_expression IS TRUE
boolean_expression IS NOT TRUE
boolean_expression IS FALSE
boolean_expression IS NOT FALSE
boolean_expression IS UNKNOWN
boolean_expression IS NOT UNKNOWN
```

이 술어들은 피연산자가 null이더라도 null 값이 아니라 항상 참이나 거짓을 반환합니다. null 입력은 논리 값 "알 수 없음"으로 취급합니다. `IS UNKNOWN`과 `IS NOT UNKNOWN`은 입력 표현식이 불리언 타입이어야 한다는 점을 제외하면 사실상 각각 `IS NULL`과 `IS NOT NULL`과 같다는 점에 주목하세요.

[표 9.3](#FUNCTIONS-COMPARISON-FUNC-TABLE)에 나온 것처럼 비교와 관련된 함수도 몇 가지 사용할 수 있습니다.

<a id="FUNCTIONS-COMPARISON-FUNC-TABLE"></a>**표 9.3. 비교 함수**

| 함수<br>설명<br>예 |
| --- |
| `error_on_null ( anyelement )` → `anyelement`<br>입력이 null 값인지 검사하여, 그렇다면 오류를 발생시키고 그러지 않으면 입력을 반환합니다.<br>`error_on_null(42)` → `42`<br>`error_on_null(row(null,null))` → `(,)` |
| `num_nonnulls ( VARIADIC "any" )` → `integer`<br>null이 아닌 인수의 개수를 반환합니다.<br>`num_nonnulls(1, NULL, 2)` → `2` |
| `num_nulls ( VARIADIC "any" )` → `integer`<br>null인 인수의 개수를 반환합니다.<br>`num_nulls(1, NULL, 2)` → `1` |
