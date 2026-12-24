<!-- 원문: https://www.postgresql.org/docs/19/sql-alterlanguage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER LANGUAGE {#SQL-ALTERLANGUAGE}

ALTER LANGUAGE: 절차적 언어의 정의를 변경합니다

## 개요

```text
ALTER [ PROCEDURAL ] LANGUAGE name RENAME TO new_name
ALTER [ PROCEDURAL ] LANGUAGE name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
```

## 설명

`ALTER LANGUAGE`는 절차적 언어의 정의를 변경합니다. 유일한 기능은 언어의 이름을 바꾸거나 새 소유자를 지정하는 것입니다. `ALTER LANGUAGE`를 사용하려면 슈퍼유저이거나 언어의 소유자여야 합니다.

## 매개변수

`name`
:   언어의 이름

`new_name`
:   언어의 새 이름

`new_owner`
:   언어의 새 소유자

## 호환성

SQL 표준에는 `ALTER LANGUAGE` 문이 없습니다.

## 함께 보기

-   [CREATE LANGUAGE](sql-createlanguage.md)
-   [DROP LANGUAGE](sql-droplanguage.md)
