<!-- 원문: https://www.postgresql.org/docs/19/sql-dropforeigntable.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP FOREIGN TABLE {#SQL-DROPFOREIGNTABLE}

DROP FOREIGN TABLE: 외부 테이블을 제거합니다

## 개요

```text
DROP FOREIGN TABLE [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP FOREIGN TABLE`은 외부 테이블을 제거합니다. 외부 테이블의 소유자만 외부 테이블을 제거할 수 있습니다.

## 매개변수

`IF EXISTS`
:   외부 테이블이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   삭제할 외부 테이블의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   외부 테이블에 의존하는 객체(예: 뷰)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 외부 테이블의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

두 외부 테이블 `films`와 `distributors`를 파괴하려면 다음과 같이 합니다.

```sql
DROP FOREIGN TABLE films, distributors;
```

## 호환성

이 명령은 ISO/IEC 9075-9(SQL/MED)를 따르지만, 표준은 명령당 외부 테이블 하나만 삭제할 수 있게 한다는 점과 PostgreSQL 확장인 `IF EXISTS` 옵션은 예외입니다.

## 함께 보기

-   [ALTER FOREIGN TABLE](sql-alterforeigntable.md)
-   [CREATE FOREIGN TABLE](sql-createforeigntable.md)
