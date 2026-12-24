<!-- 원문: https://www.postgresql.org/docs/19/sql-droptrigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP TRIGGER {#SQL-DROPTRIGGER}

DROP TRIGGER: 트리거를 제거합니다

## 개요

```text
DROP TRIGGER [ IF EXISTS ] name ON table_name [ CASCADE | RESTRICT ]
```

## 설명

`DROP TRIGGER`는 기존 트리거 정의를 제거합니다. 이 명령을 실행하려면 현재 사용자가 트리거가 정의된 테이블의 소유자여야 합니다.

## 매개변수

`IF EXISTS`
:   트리거가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   제거할 트리거의 이름입니다.

`table_name`
:   트리거가 정의된 테이블의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   트리거에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 트리거의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제 {#SQL-DROPTRIGGER-EXAMPLES}

테이블 `films`의 트리거 `if_dist_exists`를 파괴하려면 다음과 같이 합니다.

```sql
DROP TRIGGER if_dist_exists ON films;
```

## 호환성 {#SQL-DROPTRIGGER-COMPATIBILITY}

PostgreSQL의 `DROP TRIGGER` 문은 SQL 표준과 호환되지 않습니다. SQL 표준에서는 트리거 이름이 테이블에 국한되지 않으므로 명령이 단순히 `DROP TRIGGER name`입니다.

## 함께 보기

-   [CREATE TRIGGER](sql-createtrigger.md)
