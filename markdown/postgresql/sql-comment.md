<!-- 원문: https://www.postgresql.org/docs/19/sql-comment.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# COMMENT {#SQL-COMMENT}

COMMENT: 객체의 주석을 정의하거나 변경합니다

## 개요

```text
COMMENT ON
{
  ACCESS METHOD object_name |
  AGGREGATE aggregate_name ( aggregate_signature ) |
  CAST (source_type AS target_type) |
  COLLATION object_name |
  COLUMN relation_name.column_name |
  CONSTRAINT constraint_name ON table_name |
  CONSTRAINT constraint_name ON DOMAIN domain_name |
  CONVERSION object_name |
  DATABASE object_name |
  DOMAIN object_name |
  EXTENSION object_name |
  EVENT TRIGGER object_name |
  FOREIGN DATA WRAPPER object_name |
  FOREIGN TABLE object_name |
  FUNCTION function_name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] |
  INDEX object_name |
  LARGE OBJECT large_object_oid |
  MATERIALIZED VIEW object_name |
  OPERATOR operator_name (left_type, right_type) |
  OPERATOR CLASS object_name USING index_method |
  OPERATOR FAMILY object_name USING index_method |
  POLICY policy_name ON table_name |
  [ PROCEDURAL ] LANGUAGE object_name |
  PROCEDURE procedure_name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] |
  PUBLICATION object_name |
  ROLE object_name |
  ROUTINE routine_name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] |
  RULE rule_name ON table_name |
  SCHEMA object_name |
  SEQUENCE object_name |
  SERVER object_name |
  STATISTICS object_name |
  SUBSCRIPTION object_name |
  TABLE object_name |
  TABLESPACE object_name |
  TEXT SEARCH CONFIGURATION object_name |
  TEXT SEARCH DICTIONARY object_name |
  TEXT SEARCH PARSER object_name |
  TEXT SEARCH TEMPLATE object_name |
  TRANSFORM FOR type_name LANGUAGE lang_name |
  TRIGGER trigger_name ON table_name |
  TYPE object_name |
  VIEW object_name
} IS { string_literal | NULL }

where aggregate_signature is:

* |
[ argmode ] [ argname ] argtype [ , ... ] |
[ [ argmode ] [ argname ] argtype [ , ... ] ] ORDER BY [ argmode ] [ argname ] argtype [ , ... ]
```

## 설명

`COMMENT`는 데이터베이스 객체에 대한 주석을 저장, 교체, 제거합니다.

각 객체에는 주석 문자열이 하나만 저장됩니다. 같은 객체에 새 `COMMENT` 명령을 실행하면 기존 주석이 교체됩니다. `NULL`이나 빈 문자열(`''`)을 지정하면 주석이 제거됩니다. 주석은 해당 객체가 삭제될 때 자동으로 삭제됩니다.

주석을 다는 객체에 `SHARE UPDATE EXCLUSIVE` 잠금을 얻습니다.

대부분의 객체 종류에서는 객체의 소유자만 주석을 설정할 수 있습니다. 역할에는 소유자가 없으므로, `COMMENT ON ROLE`의 규칙은 슈퍼유저 역할에 주석을 달려면 슈퍼유저여야 하고, 그 밖의 경우에는 `CREATEROLE` 권한이 있고 대상 역할에 대한 `ADMIN OPTION`을 부여받았어야 한다는 것입니다. 마찬가지로 접근 메서드에도 소유자가 없으므로 접근 메서드에 주석을 달려면 슈퍼유저여야 합니다. 물론 슈퍼유저는 무엇에든 주석을 달 수 있습니다.

주석은 psql의 `\d` 계열 명령을 사용하여 볼 수 있습니다. psql이 사용하는 것과 같은 내장 함수, 즉 `obj_description`, `col_description`, `shobj_description`([표 9.83](functions-info.md#FUNCTIONS-INFO-COMMENT-TABLE) 참고)을 바탕으로 주석을 가져오는 다른 사용자 인터페이스를 구축할 수 있습니다.

## 매개변수

`object_name`
`relation_name.column_name`
`aggregate_name`
`constraint_name`
`function_name`
`operator_name`
`policy_name`
`procedure_name`
`routine_name`
`rule_name`
`trigger_name`
:   주석을 달 객체의 이름입니다. 스키마에 있는 객체(테이블, 함수 등)의 이름은 스키마로 한정할 수 있습니다. 열에 주석을 달 때 `relation_name`은 테이블, 뷰, 복합 타입, 외부 테이블 가운데 하나를 가리켜야 합니다.

`table_name`
`domain_name`
:   제약 조건, 트리거, 규칙, 정책에 대한 주석을 만들 때, 이 매개변수들은 그 객체가 정의된 테이블이나 도메인의 이름을 지정합니다.

`source_type`
:   캐스트의 원본 데이터 타입의 이름입니다.

`target_type`
:   캐스트의 대상 데이터 타입의 이름입니다.

`argmode`
:   함수, 프로시저 또는 집계 인수의 모드로 `IN`, `OUT`, `INOUT`, `VARIADIC` 가운데 하나입니다. 생략하면 기본값은 `IN`입니다. 함수를 식별하는 데는 입력 인수만 필요하므로 `COMMENT`는 실제로 `OUT` 인수에 주의를 기울이지 않는다는 점에 유의하세요. 따라서 `IN`, `INOUT`, `VARIADIC` 인수만 나열하면 충분합니다.

`argname`
:   함수, 프로시저 또는 집계 인수의 이름입니다. 함수를 식별하는 데는 인수 데이터 타입만 필요하므로 `COMMENT`는 실제로 인수 이름에 주의를 기울이지 않는다는 점에 유의하세요.

`argtype`
:   함수, 프로시저 또는 집계 인수의 데이터 타입입니다.

`large_object_oid`
:   대형 객체의 OID입니다.

`left_type`
`right_type`
:   연산자 인수의 데이터 타입(선택적으로 스키마로 한정)입니다. 전위 연산자의 없는 인수에는 `NONE`을 쓰세요.

`PROCEDURAL`
:   이것은 의미 없는 단어입니다.

`type_name`
:   변환의 데이터 타입의 이름입니다.

`lang_name`
:   변환의 언어의 이름입니다.

`string_literal`
:   문자열 리터럴로 쓴 새 주석 내용입니다. 빈 문자열(`''`)은 주석을 제거합니다.

`NULL`
:   주석을 제거하려면 `NULL`을 쓰세요.

## 참고

현재 주석을 보는 것에 대한 보안 메커니즘은 없습니다. 데이터베이스에 연결된 모든 사용자가 그 데이터베이스에 있는 객체의 모든 주석을 볼 수 있습니다. 데이터베이스, 역할, 테이블스페이스와 같은 공유 객체의 경우 주석이 전역으로 저장되므로, 클러스터의 어느 데이터베이스에든 연결된 모든 사용자가 공유 객체의 모든 주석을 볼 수 있습니다. 따라서 보안에 중요한 정보를 주석에 넣지 마세요.

## 예제

테이블 `mytable`에 주석을 달려면 다음과 같이 합니다.

```sql
COMMENT ON TABLE mytable IS 'This is my table.';
```

다시 제거하려면 다음과 같이 합니다.

```sql
COMMENT ON TABLE mytable IS NULL;
```

몇 가지 예를 더 들면 다음과 같습니다.

```sql
COMMENT ON ACCESS METHOD gin IS 'GIN index access method';
COMMENT ON AGGREGATE my_aggregate (double precision) IS 'Computes sample variance';
COMMENT ON CAST (text AS int4) IS 'Allow casts from text to int4';
COMMENT ON COLLATION "fr_CA" IS 'Canadian French';
COMMENT ON COLUMN my_table.my_column IS 'Employee ID number';
COMMENT ON CONVERSION my_conv IS 'Conversion to UTF8';
COMMENT ON CONSTRAINT bar_col_cons ON bar IS 'Constrains column col';
COMMENT ON CONSTRAINT dom_col_constr ON DOMAIN dom IS 'Constrains col of domain';
COMMENT ON DATABASE my_database IS 'Development Database';
COMMENT ON DOMAIN my_domain IS 'Email Address Domain';
COMMENT ON EVENT TRIGGER abort_ddl IS 'Aborts all DDL commands';
COMMENT ON EXTENSION hstore IS 'implements the hstore data type';
COMMENT ON FOREIGN DATA WRAPPER mywrapper IS 'my foreign data wrapper';
COMMENT ON FOREIGN TABLE my_foreign_table IS 'Employee Information in other database';
COMMENT ON FUNCTION my_function (timestamp) IS 'Returns Roman Numeral';
COMMENT ON INDEX my_index IS 'Enforces uniqueness on employee ID';
COMMENT ON LANGUAGE plpython IS 'Python support for stored procedures';
COMMENT ON LARGE OBJECT 346344 IS 'Planning document';
COMMENT ON MATERIALIZED VIEW my_matview IS 'Summary of order history';
COMMENT ON OPERATOR ^ (text, text) IS 'Performs intersection of two texts';
COMMENT ON OPERATOR - (NONE, integer) IS 'Unary minus';
COMMENT ON OPERATOR CLASS int4ops USING btree IS '4 byte integer operators for btrees';
COMMENT ON OPERATOR FAMILY integer_ops USING btree IS 'all integer operators for btrees';
COMMENT ON POLICY my_policy ON mytable IS 'Filter rows by users';
COMMENT ON PROCEDURE my_proc (integer, integer) IS 'Runs a report';
COMMENT ON PUBLICATION alltables IS 'Publishes all operations on all tables';
COMMENT ON ROLE my_role IS 'Administration group for finance tables';
COMMENT ON ROUTINE my_routine (integer, integer) IS 'Runs a routine (which is a function or procedure)';
COMMENT ON RULE my_rule ON my_table IS 'Logs updates of employee records';
COMMENT ON SCHEMA my_schema IS 'Departmental data';
COMMENT ON SEQUENCE my_sequence IS 'Used to generate primary keys';
COMMENT ON SERVER myserver IS 'my foreign server';
COMMENT ON STATISTICS my_statistics IS 'Improves planner row estimations';
COMMENT ON SUBSCRIPTION alltables IS 'Subscription for all operations on all tables';
COMMENT ON TABLE my_schema.my_table IS 'Employee Information';
COMMENT ON TABLESPACE my_tablespace IS 'Tablespace for indexes';
COMMENT ON TEXT SEARCH CONFIGURATION my_config IS 'Special word filtering';
COMMENT ON TEXT SEARCH DICTIONARY swedish IS 'Snowball stemmer for Swedish language';
COMMENT ON TEXT SEARCH PARSER my_parser IS 'Splits text into words';
COMMENT ON TEXT SEARCH TEMPLATE snowball IS 'Snowball stemmer';
COMMENT ON TRANSFORM FOR hstore LANGUAGE plpython3u IS 'Transform between hstore and Python dict';
COMMENT ON TRIGGER my_trigger ON my_table IS 'Used for RI';
COMMENT ON TYPE complex IS 'Complex number data type';
COMMENT ON VIEW my_view IS 'View of departmental costs';
COMMENT ON VIEW my_view IS NULL;
```

## 호환성

SQL 표준에는 `COMMENT` 명령이 없습니다.
