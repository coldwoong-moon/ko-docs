<!-- 원문: https://www.postgresql.org/docs/19/sql-droptable.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP TABLE {#SQL-DROPTABLE}

DROP TABLE: 테이블을 제거합니다

## 개요

```text
DROP TABLE [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP TABLE`은 데이터베이스에서 테이블을 제거합니다. 테이블 소유자, 스키마 소유자, 슈퍼유저만 테이블을 삭제할 수 있습니다. 테이블을 파괴하지 않고 테이블의 행을 비우려면 [`DELETE`](sql-delete.md)나 [`TRUNCATE`](sql-truncate.md)를 사용하세요.

`DROP TABLE`은 대상 테이블에 존재하는 모든 인덱스, 규칙, 트리거, 제약 조건을 항상 제거합니다. 하지만 뷰나 다른 테이블의 외래 키 제약 조건이 참조하는 테이블을 삭제하려면 `CASCADE`를 지정해야 합니다. (`CASCADE`는 의존하는 뷰를 완전히 제거하지만, 외래 키의 경우에는 외래 키 제약 조건만 제거하고 다른 테이블을 완전히 제거하지는 않습니다.)

## 매개변수

`IF EXISTS`
:   테이블이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   삭제할 테이블의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   테이블에 의존하는 객체(예: 뷰)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 테이블의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

두 테이블 `films`와 `distributors`를 파괴하려면 다음과 같이 합니다.

```sql
DROP TABLE films, distributors;
```

## 호환성

이 명령은 SQL 표준을 따르지만, 표준은 명령당 테이블 하나만 삭제할 수 있게 한다는 점과 PostgreSQL 확장인 `IF EXISTS` 옵션은 예외입니다.

## 함께 보기

-   [ALTER TABLE](sql-altertable.md)
-   [CREATE TABLE](sql-createtable.md)
