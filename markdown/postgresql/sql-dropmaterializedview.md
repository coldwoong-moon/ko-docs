<!-- 원문: https://www.postgresql.org/docs/19/sql-dropmaterializedview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP MATERIALIZED VIEW {#SQL-DROPMATERIALIZEDVIEW}

DROP MATERIALIZED VIEW: 구체화된 뷰를 제거합니다

## 개요

```text
DROP MATERIALIZED VIEW [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP MATERIALIZED VIEW`는 기존 구체화된 뷰를 삭제합니다. 이 명령을 실행하려면 구체화된 뷰의 소유자여야 합니다.

## 매개변수

`IF EXISTS`
:   구체화된 뷰가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   제거할 구체화된 뷰의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   구체화된 뷰에 의존하는 객체(예: 다른 구체화된 뷰나 일반 뷰)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 구체화된 뷰의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

다음 명령은 `order_summary`라는 구체화된 뷰를 제거합니다.

```sql
DROP MATERIALIZED VIEW order_summary;
```

## 호환성

`DROP MATERIALIZED VIEW`는 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE MATERIALIZED VIEW](sql-creatematerializedview.md)
-   [ALTER MATERIALIZED VIEW](sql-altermaterializedview.md)
-   [REFRESH MATERIALIZED VIEW](sql-refreshmaterializedview.md)
