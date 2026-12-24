<!-- 원문: https://www.postgresql.org/docs/19/sql-dropoperator.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP OPERATOR {#SQL-DROPOPERATOR}

DROP OPERATOR: 연산자를 제거합니다

## 개요

```text
DROP OPERATOR [ IF EXISTS ] name ( { left_type | NONE } , right_type ) [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP OPERATOR`는 데이터베이스 시스템에서 기존 연산자를 삭제합니다. 이 명령을 실행하려면 연산자의 소유자여야 합니다.

## 매개변수

`IF EXISTS`
:   연산자가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 연산자의 이름(선택적으로 스키마로 한정)입니다.

`left_type`
:   연산자의 왼쪽 피연산자의 데이터 타입입니다. 연산자에 왼쪽 피연산자가 없으면 `NONE`을 쓰세요.

`right_type`
:   연산자의 오른쪽 피연산자의 데이터 타입입니다.

`CASCADE`
:   연산자에 의존하는 객체(예: 이를 사용하는 뷰)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 연산자의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

타입 `integer`에 대한 거듭제곱 연산자 `a^b`를 제거하려면 다음과 같이 합니다.

```sql
DROP OPERATOR ^ (integer, integer);
```

타입 `bit`에 대한 비트 보수 전위 연산자 `~b`를 제거하려면 다음과 같이 합니다.

```sql
DROP OPERATOR ~ (none, bit);
```

하나의 명령으로 여러 연산자를 제거하려면 다음과 같이 합니다.

```sql
DROP OPERATOR ~ (none, bit), ^ (integer, integer);
```

## 호환성

SQL 표준에는 `DROP OPERATOR` 문이 없습니다.

## 함께 보기

-   [CREATE OPERATOR](sql-createoperator.md)
-   [ALTER OPERATOR](sql-alteroperator.md)
