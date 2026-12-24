<!-- 원문: https://www.postgresql.org/docs/19/sql-alteroperator.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER OPERATOR {#SQL-ALTEROPERATOR}

ALTER OPERATOR: 연산자의 정의를 변경합니다

## 개요

```text
ALTER OPERATOR name ( { left_type | NONE } , right_type )
    OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }

ALTER OPERATOR name ( { left_type | NONE } , right_type )
    SET SCHEMA new_schema

ALTER OPERATOR name ( { left_type | NONE } , right_type )
    SET ( {  RESTRICT = { res_proc | NONE }
           | JOIN = { join_proc | NONE }
           | COMMUTATOR = com_op
           | NEGATOR = neg_op
           | HASHES
           | MERGES
          } [, ... ] )
```

## 설명

`ALTER OPERATOR`는 연산자의 정의를 변경합니다.

`ALTER OPERATOR`를 사용하려면 연산자를 소유해야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 연산자의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 연산자를 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 연산자의 소유권을 변경할 수 있습니다.)

## 매개변수

`name`
:   기존 연산자의 이름(선택적으로 스키마로 한정)입니다.

`left_type`
:   연산자의 왼쪽 피연산자의 데이터 타입입니다. 연산자에 왼쪽 피연산자가 없으면 `NONE`을 쓰세요.

`right_type`
:   연산자의 오른쪽 피연산자의 데이터 타입입니다.

`new_owner`
:   연산자의 새 소유자입니다.

`new_schema`
:   연산자의 새 스키마입니다.

`res_proc`
:   이 연산자의 제한 선택도 추정 함수입니다. 기존 선택도 추정 함수를 제거하려면 NONE을 쓰세요.

`join_proc`
:   이 연산자의 조인 선택도 추정 함수입니다. 기존 선택도 추정 함수를 제거하려면 NONE을 쓰세요.

`com_op`
:   이 연산자의 교환자입니다. 연산자에 기존 교환자가 없는 경우에만 변경할 수 있습니다.

`neg_op`
:   이 연산자의 부정자입니다. 연산자에 기존 부정자가 없는 경우에만 변경할 수 있습니다.

`HASHES`
:   이 연산자가 해시 조인을 지원할 수 있음을 나타냅니다. 활성화만 할 수 있고 비활성화할 수는 없습니다.

`MERGES`
:   이 연산자가 병합 조인을 지원할 수 있음을 나타냅니다. 활성화만 할 수 있고 비활성화할 수는 없습니다.

## 참고

자세한 정보는 [36.14절](xoper.md)과 [36.15절](xoper-optimization.md)을 참고하세요.

교환자는 서로가 서로의 교환자인 쌍으로 존재하므로, `ALTER OPERATOR SET COMMUTATOR`는 `com_op`의 교환자도 대상 연산자로 설정합니다. 마찬가지로 `ALTER OPERATOR SET NEGATOR`는 `neg_op`의 부정자도 대상 연산자로 설정합니다. 따라서 대상 연산자뿐만 아니라 교환자나 부정자 연산자도 소유해야 합니다.

## 예제

타입 `text`에 대한 사용자 정의 연산자 `a @@ b`의 소유자를 변경합니다.

```sql
ALTER OPERATOR @@ (text, text) OWNER TO joe;
```

타입 `int[]`에 대한 사용자 정의 연산자 `a && b`의 제한 선택도 추정 함수와 조인 선택도 추정 함수를 변경합니다.

```sql
ALTER OPERATOR && (int[], int[]) SET (RESTRICT = _int_contsel, JOIN = _int_contjoinsel);
```

`&&` 연산자를 자기 자신의 교환자로 표시합니다.

```sql
ALTER OPERATOR && (int[], int[]) SET (COMMUTATOR = &&);
```

## 호환성

SQL 표준에는 `ALTER OPERATOR` 문이 없습니다.

## 함께 보기

-   [CREATE OPERATOR](sql-createoperator.md)
-   [DROP OPERATOR](sql-dropoperator.md)
