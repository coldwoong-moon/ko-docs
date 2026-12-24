<!-- 원문: https://www.postgresql.org/docs/19/sql-alterextension.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER EXTENSION {#SQL-ALTEREXTENSION}

ALTER EXTENSION: 확장의 정의를 변경합니다

## 개요

```text
ALTER EXTENSION name UPDATE [ TO new_version ]
ALTER EXTENSION name SET SCHEMA new_schema
ALTER EXTENSION name ADD member_object
ALTER EXTENSION name DROP member_object

where member_object is:

  ACCESS METHOD object_name |
  AGGREGATE aggregate_name ( aggregate_signature ) |
  CAST (source_type AS target_type) |
  COLLATION object_name |
  CONVERSION object_name |
  DOMAIN object_name |
  EVENT TRIGGER object_name |
  FOREIGN DATA WRAPPER object_name |
  FOREIGN TABLE object_name |
  FUNCTION function_name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] |
  MATERIALIZED VIEW object_name |
  OPERATOR operator_name (left_type, right_type) |
  OPERATOR CLASS object_name USING index_method |
  OPERATOR FAMILY object_name USING index_method |
  [ PROCEDURAL ] LANGUAGE object_name |
  PROCEDURE procedure_name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] |
  ROUTINE routine_name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] |
  SCHEMA object_name |
  SEQUENCE object_name |
  SERVER object_name |
  TABLE object_name |
  TEXT SEARCH CONFIGURATION object_name |
  TEXT SEARCH DICTIONARY object_name |
  TEXT SEARCH PARSER object_name |
  TEXT SEARCH TEMPLATE object_name |
  TRANSFORM FOR type_name LANGUAGE lang_name |
  TYPE object_name |
  VIEW object_name

and aggregate_signature is:

* |
[ argmode ] [ argname ] argtype [ , ... ] |
[ [ argmode ] [ argname ] argtype [ , ... ] ] ORDER BY [ argmode ] [ argname ] argtype [ , ... ]
```

## 설명

`ALTER EXTENSION`은 설치된 확장의 정의를 변경합니다. 여러 하위 형식이 있습니다.

`UPDATE`
:   이 형식은 확장을 새 버전으로 갱신합니다. 확장은 현재 설치된 버전을 요청한 버전으로 수정할 수 있는 적절한 갱신 스크립트(또는 일련의 스크립트)를 제공해야 합니다.

`SET SCHEMA`
:   이 형식은 확장의 객체를 다른 스키마로 이동합니다. 이 명령이 성공하려면 확장이 *재배치 가능*해야 합니다.

`ADD member_object`
:   이 형식은 기존 객체를 확장에 추가합니다. 이는 주로 확장 갱신 스크립트에서 유용합니다. 이후 그 객체는 확장의 멤버로 취급됩니다. 특히 확장을 삭제해야만 그 객체를 삭제할 수 있습니다.

`DROP member_object`
:   이 형식은 확장에서 멤버 객체를 제거합니다. 이는 주로 확장 갱신 스크립트에서 유용합니다. 객체는 삭제되지 않고 확장과의 연결만 해제됩니다.

이러한 작업에 관한 자세한 정보는 [36.17절](extend-extensions.md)을 참고하세요.

`ALTER EXTENSION`을 사용하려면 확장을 소유해야 합니다. `ADD`/`DROP` 형식은 추가하거나 삭제하는 객체의 소유권도 필요합니다.

## 매개변수

`name`
:   설치된 확장의 이름입니다.

`new_version`
:   원하는 확장의 새 버전입니다. 식별자나 문자열 리터럴로 쓸 수 있습니다. 지정하지 않으면 `ALTER EXTENSION UPDATE`는 확장의 제어 파일에 기본 버전으로 표시된 버전으로 갱신하려고 시도합니다.

`new_schema`
:   확장의 새 스키마입니다.

`object_name`
`aggregate_name`
`function_name`
`operator_name`
`procedure_name`
`routine_name`
:   확장에 추가하거나 확장에서 제거할 객체의 이름입니다. 테이블, 집계, 도메인, 외부 테이블, 함수, 연산자, 연산자 클래스, 연산자 패밀리, 프로시저, 루틴, 시퀀스, 텍스트 검색 객체, 타입, 뷰의 이름은 스키마로 한정할 수 있습니다.

`source_type`
:   캐스트의 원본 데이터 타입의 이름입니다.

`target_type`
:   캐스트의 대상 데이터 타입의 이름입니다.

`argmode`
:   함수, 프로시저 또는 집계 인수의 모드로 `IN`, `OUT`, `INOUT`, `VARIADIC` 가운데 하나입니다. 생략하면 기본값은 `IN`입니다. 함수를 식별하는 데는 입력 인수만 필요하므로 `ALTER EXTENSION`은 실제로 `OUT` 인수에 주의를 기울이지 않는다는 점에 유의하세요. 따라서 `IN`, `INOUT`, `VARIADIC` 인수만 나열하면 충분합니다.

`argname`
:   함수, 프로시저 또는 집계 인수의 이름입니다. 함수를 식별하는 데는 인수 데이터 타입만 필요하므로 `ALTER EXTENSION`은 실제로 인수 이름에 주의를 기울이지 않는다는 점에 유의하세요.

`argtype`
:   함수, 프로시저 또는 집계 인수의 데이터 타입입니다.

`left_type`
`right_type`
:   연산자 인수의 데이터 타입(선택적으로 스키마로 한정)입니다. 전위 연산자의 없는 인수에는 `NONE`을 쓰세요.

`PROCEDURAL`
:   이것은 의미 없는 단어입니다.

`type_name`
:   변환의 데이터 타입의 이름입니다.

`lang_name`
:   변환의 언어의 이름입니다.

## 예제

`hstore` 확장을 버전 2.0으로 갱신하려면 다음과 같이 합니다.

```sql
ALTER EXTENSION hstore UPDATE TO '2.0';
```

`hstore` 확장의 스키마를 `utils`로 변경하려면 다음과 같이 합니다.

```sql
ALTER EXTENSION hstore SET SCHEMA utils;
```

`hstore` 확장에 기존 함수를 추가하려면 다음과 같이 합니다.

```sql
ALTER EXTENSION hstore ADD FUNCTION populate_record(anyelement, hstore);
```

## 호환성

`ALTER EXTENSION`은 PostgreSQL 확장입니다.

## 함께 보기 {#SQL-ALTEREXTENSION-SEE-ALSO}

-   [CREATE EXTENSION](sql-createextension.md)
-   [DROP EXTENSION](sql-dropextension.md)
