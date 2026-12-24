<!-- 원문: https://www.postgresql.org/docs/19/sql-security-label.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SECURITY LABEL {#SQL-SECURITY-LABEL}

SECURITY LABEL: 객체에 적용되는 보안 레이블을 정의하거나 변경합니다

## 개요

```text
SECURITY LABEL [ FOR provider ] ON
{
  TABLE object_name |
  COLUMN table_name.column_name |
  AGGREGATE aggregate_name ( aggregate_signature ) |
  DATABASE object_name |
  DOMAIN object_name |
  EVENT TRIGGER object_name |
  FOREIGN TABLE object_name |
  FUNCTION function_name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] |
  LARGE OBJECT large_object_oid |
  MATERIALIZED VIEW object_name |
  [ PROCEDURAL ] LANGUAGE object_name |
  PROCEDURE procedure_name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] |
  PUBLICATION object_name |
  ROLE object_name |
  ROUTINE routine_name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ] |
  SCHEMA object_name |
  SEQUENCE object_name |
  SUBSCRIPTION object_name |
  TABLESPACE object_name |
  TYPE object_name |
  VIEW object_name
} IS { string_literal | NULL }

where aggregate_signature is:

* |
[ argmode ] [ argname ] argtype [ , ... ] |
[ [ argmode ] [ argname ] argtype [ , ... ] ] ORDER BY [ argmode ] [ argname ] argtype [ , ... ]
```

## 설명

`SECURITY LABEL`은 데이터베이스 객체에 보안 레이블을 적용합니다. 주어진 데이터베이스 객체에 레이블 공급자마다 하나씩, 임의의 개수의 보안 레이블을 연관시킬 수 있습니다. 레이블 공급자는 함수 `register_label_provider`를 사용하여 자신을 등록하는 로드 가능한 모듈입니다.

!!! note "Note"

    `register_label_provider`는 SQL 함수가 아니며, 백엔드에 로드된 C 코드에서만 호출할 수 있습니다.

레이블 공급자는 주어진 레이블이 유효한지와 주어진 객체에 그 레이블을 할당하는 것이 허용되는지를 결정합니다. 주어진 레이블의 의미도 마찬가지로 레이블 공급자의 재량에 달려 있습니다. PostgreSQL은 레이블 공급자가 보안 레이블을 해석해야 하는지, 또는 어떻게 해석해야 하는지에 아무런 제한을 두지 않으며, 보안 레이블을 저장하는 메커니즘만 제공합니다. 실제로 이 기능은 SELinux와 같은 레이블 기반 강제 접근 제어(MAC) 시스템과 통합할 수 있게 하기 위한 것입니다. 그러한 시스템은 사용자와 그룹 같은 전통적인 임의 접근 제어(DAC) 개념이 아니라 객체 레이블을 바탕으로 모든 접근 제어 결정을 내립니다.

`SECURITY LABEL`을 사용하려면 데이터베이스 객체를 소유해야 합니다.

## 매개변수

`object_name`
`table_name.column_name`
`aggregate_name`
`function_name`
`procedure_name`
`routine_name`
:   레이블을 붙일 객체의 이름입니다. 스키마에 있는 객체(테이블, 함수 등)의 이름은 스키마로 한정할 수 있습니다.

`provider`
:   이 레이블을 연관시킬 공급자의 이름입니다. 이름을 지정한 공급자가 로드되어 있어야 하며, 제안된 레이블 지정 작업에 동의해야 합니다. 정확히 하나의 공급자만 로드되어 있으면 간결하게 하기 위해 공급자 이름을 생략할 수 있습니다.

`argmode`
:   함수, 프로시저, 집계 인수의 모드로 `IN`, `OUT`, `INOUT`, `VARIADIC` 가운데 하나입니다. 생략하면 기본값은 `IN`입니다. 함수를 식별하는 데는 입력 인수만 필요하므로 `SECURITY LABEL`은 실제로 `OUT` 인수를 전혀 고려하지 않는다는 점에 유의하세요. 따라서 `IN`, `INOUT`, `VARIADIC` 인수만 나열하면 충분합니다.

`argname`
:   함수, 프로시저, 집계 인수의 이름입니다. 함수를 식별하는 데는 인수 데이터 타입만 필요하므로 `SECURITY LABEL`은 실제로 인수 이름을 전혀 고려하지 않는다는 점에 유의하세요.

`argtype`
:   함수, 프로시저 또는 집계 인수의 데이터 타입입니다.

`large_object_oid`
:   대형 객체의 OID입니다.

`PROCEDURAL`
:   이것은 의미 없는 단어입니다.

`string_literal`
:   문자열 리터럴로 쓴 보안 레이블의 새 설정입니다.

`NULL`
:   보안 레이블을 삭제하려면 `NULL`을 쓰세요.

## 예제

다음 예제는 테이블의 보안 레이블을 설정하거나 변경하는 방법을 보여 줍니다.

```sql
SECURITY LABEL FOR selinux ON TABLE mytable IS 'system_u:object_r:sepgsql_table_t:s0';
```

레이블을 제거하려면 다음과 같이 합니다.

```sql
SECURITY LABEL FOR selinux ON TABLE mytable IS NULL;
```

## 호환성

SQL 표준에는 `SECURITY LABEL` 명령이 없습니다.

## 함께 보기

-   [sepgsql](https://www.postgresql.org/docs/19/sepgsql.html)
-   `src/test/modules/dummy_seclabel`
