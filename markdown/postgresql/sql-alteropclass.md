<!-- 원문: https://www.postgresql.org/docs/19/sql-alteropclass.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER OPERATOR CLASS {#SQL-ALTEROPCLASS}

ALTER OPERATOR CLASS: 연산자 클래스의 정의를 변경합니다

## 개요

```text
ALTER OPERATOR CLASS name USING index_method
    RENAME TO new_name

ALTER OPERATOR CLASS name USING index_method
    OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }

ALTER OPERATOR CLASS name USING index_method
    SET SCHEMA new_schema
```

## 설명

`ALTER OPERATOR CLASS`는 연산자 클래스의 정의를 변경합니다.

`ALTER OPERATOR CLASS`를 사용하려면 연산자 클래스를 소유해야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 연산자 클래스의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 연산자 클래스를 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 연산자 클래스의 소유권을 변경할 수 있습니다.)

## 매개변수

`name`
:   기존 연산자 클래스의 이름(선택적으로 스키마로 한정)입니다.

`index_method`
:   이 연산자 클래스가 대상으로 하는 인덱스 메서드의 이름입니다.

`new_name`
:   연산자 클래스의 새 이름입니다.

`new_owner`
:   연산자 클래스의 새 소유자입니다.

`new_schema`
:   연산자 클래스의 새 스키마입니다.

## 호환성

SQL 표준에는 `ALTER OPERATOR CLASS` 문이 없습니다.

## 함께 보기

-   [CREATE OPERATOR CLASS](sql-createopclass.md)
-   [DROP OPERATOR CLASS](sql-dropopclass.md)
-   [ALTER OPERATOR FAMILY](sql-alteropfamily.md)
