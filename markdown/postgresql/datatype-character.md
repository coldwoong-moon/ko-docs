<!-- 원문: https://www.postgresql.org/docs/19/datatype-character.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.3. 문자 타입 {#DATATYPE-CHARACTER}

<a id="DATATYPE-CHARACTER-TABLE"></a>**표 8.4. 문자 타입**

| 이름 | 설명 |
| --- | --- |
| `character varying(n)`, `varchar(n)` | 제한이 있는 가변 길이 |
| `character(n)`, `char(n)`, `bpchar(n)` | 고정 길이, 공백으로 채움 |
| `bpchar` | 제한 없는 가변 길이, 공백 잘라 냄 |
| `text` | 제한 없는 가변 길이 |

[표 8.4](#DATATYPE-CHARACTER-TABLE)에 PostgreSQL에서 사용할 수 있는 범용 문자 타입이 나와 있습니다.

SQL은 두 가지 기본 문자 타입인 `character varying(n)`과 `character(n)`을 정의합니다. 여기에서 `n`은 양의 정수입니다. 두 타입 모두 최대 `n`개의 문자(바이트가 아님) 길이의 문자열을 저장할 수 있습니다. 이 타입의 열에 더 긴 문자열을 저장하려고 하면 오류가 발생합니다. 단, 초과하는 문자가 모두 공백이면 문자열이 최대 길이로 잘립니다. (조금 기이한 이 예외는 SQL 표준이 요구하는 것입니다.) 하지만 값을 `character varying(n)`이나 `character(n)`으로 명시적으로 캐스트하면, 길이를 초과하는 값은 오류 없이 `n`개의 문자로 잘립니다. (이 역시 SQL 표준이 요구하는 것입니다.) 저장할 문자열이 선언된 길이보다 짧으면, `character` 타입의 값은 공백으로 채워지고 `character varying` 타입의 값은 더 짧은 문자열을 그대로 저장합니다.

또한 PostgreSQL은 모든 길이의 문자열을 저장하는 `text` 타입을 제공합니다. `text` 타입은 SQL 표준에 없지만 다른 여러 SQL 데이터베이스 관리 시스템에도 있습니다. `text`는 PostgreSQL의 기본 문자열 데이터 타입입니다. 문자열을 다루는 대부분의 내장 함수가 `character varying`이 아니라 `text`를 받거나 반환하도록 선언되어 있기 때문입니다. 많은 경우 `character varying`은 `text`에 대한 [도메인](domains.md)인 것처럼 동작합니다.

타입 이름 `varchar`는 `character varying`의 별칭이고, `bpchar`(길이 지정자가 있는 경우)와 `char`는 `character`의 별칭입니다. `varchar`와 `char` 별칭은 SQL 표준에 정의되어 있으며, `bpchar`는 PostgreSQL 확장입니다.

지정하는 경우 길이 `n`은 0보다 커야 하고 10,485,760을 초과할 수 없습니다. `character varying`(또는 `varchar`)을 길이 지정자 없이 사용하면 모든 길이의 문자열을 받아들입니다. `bpchar`에 길이 지정자가 없으면 역시 모든 길이의 문자열을 받아들이지만 뒤쪽 공백은 의미가 없는 것으로 취급합니다. `character`(또는 `char`)에 지정자가 없으면 `character(1)`과 동등합니다.

`character` 타입의 값은 지정한 너비 `n`까지 공백으로 물리적으로 채워지며, 그 상태로 저장되고 표시됩니다. 하지만 뒤쪽 공백은 의미가 없는 것으로 취급하며 `character` 타입의 두 값을 비교할 때 무시합니다. 공백이 의미가 있는 콜레이션에서는 이 동작이 예상하지 못한 결과를 낼 수 있습니다. 예를 들어 `C` 로캘에서는 공백이 줄 바꿈보다 큰데도 `SELECT 'a '::CHAR(2) COLLATE "C" < E'a\n'::CHAR(2)`는 참을 반환합니다. `character` 값을 다른 문자열 타입으로 변환하면 뒤쪽 공백이 제거됩니다. `character varying`과 `text` 값에서, 그리고 패턴 매칭, 즉 `LIKE`와 정규 표현식을 사용할 때는 뒤쪽 공백이 의미가 *있다*는 점에 유의하세요.

이러한 데이터 타입에 저장할 수 있는 문자는 데이터베이스를 생성할 때 선택하는 데이터베이스 문자 집합에 따라 결정됩니다. 특정 문자 집합과 관계없이 코드가 0인 문자(NUL이라고도 함)는 저장할 수 없습니다. 자세한 정보는 [23.3절](multibyte.md)을 참고하세요.

짧은 문자열(최대 126바이트)의 저장 요구량은 1바이트에 실제 문자열을 더한 것이며, `character`의 경우 공백 채움도 포함됩니다. 더 긴 문자열에는 1바이트 대신 4바이트의 오버헤드가 있습니다. 긴 문자열은 시스템이 자동으로 압축하므로 디스크의 물리적 요구량은 더 적을 수 있습니다. 매우 긴 값은 더 짧은 열 값에 대한 빠른 접근을 방해하지 않도록 백그라운드 테이블에 저장되기도 합니다. 어떤 경우든 저장할 수 있는 가장 긴 문자열은 약 1GB입니다. (데이터 타입 선언에서 `n`에 허용되는 최댓값은 이보다 작습니다. 멀티바이트 문자 인코딩에서는 문자 수와 바이트 수가 상당히 다를 수 있으므로 이를 바꾸는 것은 유용하지 않습니다. 특정한 상한 없이 긴 문자열을 저장하려면 임의의 길이 제한을 만들어 내지 말고 `text`나 길이 지정자 없는 `character varying`을 사용하세요.)

!!! tip "Tip"

    공백으로 채우는 타입을 사용할 때 저장 공간이 늘어나는 것과, 길이가 제한된 열에 저장할 때 길이를 검사하는 데 몇 번의 CPU 사이클이 더 드는 것을 제외하면 세 타입 사이에 성능 차이는 없습니다. 다른 일부 데이터베이스 시스템에서는 `character(n)`에 성능상의 이점이 있지만 PostgreSQL에는 그런 이점이 없습니다. 사실 `character(n)`은 추가 저장 비용 때문에 보통 셋 가운데 가장 느립니다. 대부분의 상황에서는 대신 `text`나 `character varying`을 사용해야 합니다.

문자열 리터럴의 구문에 관한 정보는 [4.1.2.1절](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS)을, 사용 가능한 연산자와 함수에 관한 정보는 [9장](functions.md)을 참고하세요.

**예제 8.1. 문자 타입 사용하기**

```text
CREATE TABLE test1 (a character(4));
INSERT INTO test1 VALUES ('ok');
SELECT a, char_length(a) FROM test1; -- (1)

  a   | char_length
------+-------------
 ok   |           2


CREATE TABLE test2 (b varchar(5));
INSERT INTO test2 VALUES ('ok');
INSERT INTO test2 VALUES ('good      ');
INSERT INTO test2 VALUES ('too long');
ERROR:  value too long for type character varying(5)
INSERT INTO test2 VALUES ('too long'::varchar(5)); -- explicit truncation
SELECT b, char_length(b) FROM test2;

   b   | char_length
-------+-------------
 ok    |           2
 good  |           5
 too l |           5
```

1.  `char_length` 함수는 [9.4절](functions-string.md)에서 설명합니다.

PostgreSQL에는 [표 8.5](#DATATYPE-CHARACTER-SPECIAL-TABLE)에 나온 것처럼 두 가지 고정 길이 문자 타입이 더 있습니다. 이 타입들은 범용으로 사용하기 위한 것이 아니라 내부 시스템 카탈로그에서만 사용하기 위한 것입니다. `name` 타입은 식별자를 저장하는 데 사용합니다. 길이는 현재 64바이트(사용 가능한 문자 63개와 종결자)로 정의되어 있지만, `C` 소스 코드에서는 상수 `NAMEDATALEN`을 사용하여 참조해야 합니다. 길이는 컴파일 시점에 설정되며(따라서 특수한 용도에 맞게 조정할 수 있음), 기본 최대 길이는 향후 릴리스에서 바뀔 수 있습니다. `"char"` 타입(따옴표에 주의)은 1바이트의 저장 공간만 사용하므로 하나의 ASCII 문자만 저장할 수 있다는 점에서 `char(1)`과 다릅니다. 시스템 카탈로그에서 단순한 열거형 타입으로 사용합니다.

<a id="DATATYPE-CHARACTER-SPECIAL-TABLE"></a>**표 8.5. 특수 문자 타입**

| 이름 | 저장 크기 | 설명 |
| --- | --- | --- |
| `"char"` | 1바이트 | 1바이트 내부 타입 |
| `name` | 64바이트 | 객체 이름을 위한 내부 타입 |
