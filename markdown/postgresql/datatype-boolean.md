<!-- 원문: https://www.postgresql.org/docs/19/datatype-boolean.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.6. 불리언 타입 {#DATATYPE-BOOLEAN}

PostgreSQL은 표준 SQL 타입 `boolean`을 제공합니다. [표 8.19](#DATATYPE-BOOLEAN-TABLE)를 참고하세요. `boolean` 타입은 "참", "거짓", 그리고 SQL null 값으로 표현되는 세 번째 상태인 "알 수 없음"의 여러 상태를 가질 수 있습니다.

<a id="DATATYPE-BOOLEAN-TABLE"></a>**표 8.19. 불리언 데이터 타입**

| 이름 | 저장 크기 | 설명 |
| --- | --- | --- |
| `boolean` | 1바이트 | 참 또는 거짓 상태 |

불리언 상수는 SQL 쿼리에서 SQL 키워드 `TRUE`, `FALSE`, `NULL`로 나타낼 수 있습니다.

`boolean` 타입의 데이터 타입 입력 함수는 "참" 상태에 대해 다음 문자열 표현을 받아들이고,

-   `true`
-   `yes`
-   `on`
-   `1`

"거짓" 상태에 대해 다음 표현을 받아들입니다.

-   `false`
-   `no`
-   `off`
-   `0`

이 문자열의 고유한 접두사도 받아들입니다. 예를 들면 `t`나 `n`입니다. 앞뒤의 공백은 무시되며 대소문자는 구분하지 않습니다.

`boolean` 타입의 데이터 타입 출력 함수는 [예제 8.2](#DATATYPE-BOOLEAN-EXAMPLE)에 나온 것처럼 항상 `t`나 `f`를 내보냅니다.

<a id="DATATYPE-BOOLEAN-EXAMPLE"></a>**예제 8.2. `boolean` 타입 사용하기**

```sql
CREATE TABLE test1 (a boolean, b text);
INSERT INTO test1 VALUES (TRUE, 'sic est');
INSERT INTO test1 VALUES (FALSE, 'non est');
SELECT * FROM test1;
 a |    b
---+---------
 t | sic est
 f | non est

SELECT * FROM test1 WHERE a;
 a |    b
---+---------
 t | sic est
```

키워드 `TRUE`와 `FALSE`는 SQL 쿼리에서 불리언 상수를 쓰는 권장(SQL 준수) 방법입니다. 하지만 `'yes'::boolean`처럼 [4.1.2.7절](sql-syntax-lexical.md#SQL-SYNTAX-CONSTANTS-GENERIC)에서 설명하는 일반 문자열 리터럴 상수 구문을 따라 문자열 표현을 사용할 수도 있습니다.

파서는 `TRUE`와 `FALSE`가 `boolean` 타입임을 자동으로 이해하지만, `NULL`은 어떤 타입이든 될 수 있으므로 그렇지 않다는 점에 유의하세요. 따라서 일부 상황에서는 `NULL::boolean`처럼 `NULL`을 `boolean`으로 명시적으로 캐스트해야 할 수 있습니다. 반대로 리터럴이 `boolean` 타입이어야 함을 파서가 추론할 수 있는 상황에서는 문자열 리터럴 불리언 값에서 캐스트를 생략할 수 있습니다.
