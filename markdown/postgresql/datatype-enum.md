<!-- 원문: https://www.postgresql.org/docs/19/datatype-enum.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.7. 열거형 타입 {#DATATYPE-ENUM}

열거형(enum) 타입은 정적이고 순서가 있는 값 집합으로 이루어진 데이터 타입입니다. 여러 프로그래밍 언어가 지원하는 `enum` 타입과 동등합니다. 열거형 타입의 예로는 요일이나 어떤 데이터의 상태 값 집합을 들 수 있습니다.

## 8.7.1. 열거형 타입의 선언 {#DATATYPE-ENUM-DECLARATION}

열거형 타입은 [CREATE TYPE](sql-createtype.md) 명령을 사용하여 생성합니다. 예를 들면 다음과 같습니다.

```sql
CREATE TYPE mood AS ENUM ('sad', 'ok', 'happy');
```

생성한 열거형 타입은 다른 타입과 매우 비슷하게 테이블과 함수 정의에서 사용할 수 있습니다.

```text
CREATE TYPE mood AS ENUM ('sad', 'ok', 'happy');
CREATE TABLE person (
    name text,
    current_mood mood
);
INSERT INTO person VALUES ('Moe', 'happy');
SELECT * FROM person WHERE current_mood = 'happy';
 name | current_mood
------+--------------
 Moe  | happy
(1 row)
```

## 8.7.2. 순서 {#DATATYPE-ENUM-ORDERING}

열거형 타입의 값 순서는 타입을 생성할 때 값을 나열한 순서입니다. 열거형에는 모든 표준 비교 연산자와 관련 집계 함수가 지원됩니다. 예를 들면 다음과 같습니다.

```text
INSERT INTO person VALUES ('Larry', 'sad');
INSERT INTO person VALUES ('Curly', 'ok');
SELECT * FROM person WHERE current_mood > 'sad';
 name  | current_mood
-------+--------------
 Moe   | happy
 Curly | ok
(2 rows)

SELECT * FROM person WHERE current_mood > 'sad' ORDER BY current_mood;
 name  | current_mood
-------+--------------
 Curly | ok
 Moe   | happy
(2 rows)

SELECT name
FROM person
WHERE current_mood = (SELECT MIN(current_mood) FROM person);
 name
-------
 Larry
(1 row)
```

## 8.7.3. 타입 안전성 {#DATATYPE-ENUM-TYPE-SAFETY}

각 열거형 데이터 타입은 별개이며 다른 열거형 타입과 비교할 수 없습니다. 다음 예제를 참고하세요.

```sql
CREATE TYPE happiness AS ENUM ('happy', 'very happy', 'ecstatic');
CREATE TABLE holidays (
    num_weeks integer,
    happiness happiness
);
INSERT INTO holidays(num_weeks,happiness) VALUES (4, 'happy');
INSERT INTO holidays(num_weeks,happiness) VALUES (6, 'very happy');
INSERT INTO holidays(num_weeks,happiness) VALUES (8, 'ecstatic');
INSERT INTO holidays(num_weeks,happiness) VALUES (2, 'sad');
ERROR:  invalid input value for enum happiness: "sad"
SELECT person.name, holidays.num_weeks FROM person, holidays
  WHERE person.current_mood = holidays.happiness;
ERROR:  operator does not exist: mood = happiness
```

정말 이런 작업을 해야 한다면 사용자 정의 연산자를 작성하거나 쿼리에 명시적 캐스트를 추가할 수 있습니다.

```text
SELECT person.name, holidays.num_weeks FROM person, holidays
  WHERE person.current_mood::text = holidays.happiness::text;
 name | num_weeks
------+-----------
 Moe  |         4
(1 row)
```

## 8.7.4. 구현 세부 사항 {#DATATYPE-ENUM-IMPLEMENTATION-DETAILS}

열거형 레이블은 대소문자를 구분하므로 `'happy'`는 `'HAPPY'`와 같지 않습니다. 레이블의 공백도 의미가 있습니다.

열거형 타입은 주로 정적인 값 집합을 위한 것이지만, 기존 열거형 타입에 새 값을 추가하고 값의 이름을 바꾸는 것도 지원합니다([ALTER TYPE](sql-altertype.md) 참고). 열거형 타입을 삭제하고 다시 생성하지 않는 한, 열거형 타입에서 기존 값을 제거하거나 그 값의 정렬 순서를 변경할 수 없습니다.

열거형 값은 디스크에서 4바이트를 차지합니다. 열거형 값의 텍스트 레이블 길이는 PostgreSQL에 컴파일된 `NAMEDATALEN` 설정으로 제한됩니다. 표준 빌드에서는 최대 63바이트입니다.

내부 열거형 값에서 텍스트 레이블로의 변환은 시스템 카탈로그 [`pg_enum`](https://www.postgresql.org/docs/19/catalog-pg-enum.html)에 보관됩니다. 이 카탈로그를 직접 쿼리하는 것이 유용할 수 있습니다.
