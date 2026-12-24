<!-- 원문: https://www.postgresql.org/docs/19/sql-dropcollation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP COLLATION {#SQL-DROPCOLLATION}

DROP COLLATION: 콜레이션을 제거합니다

## 개요

```text
DROP COLLATION [ IF EXISTS ] name [ CASCADE | RESTRICT ]
```

## 설명 {#SQL-DROPCOLLATION-DESCRIPTION}

`DROP COLLATION`은 이전에 정의한 콜레이션을 제거합니다. 콜레이션을 삭제할 수 있으려면 그 콜레이션을 소유해야 합니다.

## 매개변수

`IF EXISTS`
:   콜레이션이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   콜레이션의 이름입니다. 콜레이션 이름은 스키마로 한정할 수 있습니다.

`CASCADE`
:   콜레이션에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 콜레이션의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제 {#SQL-DROPCOLLATION-EXAMPLES}

`german`이라는 이름의 콜레이션을 삭제하려면 다음과 같이 합니다.

```sql
DROP COLLATION german;
```

## 호환성 {#SQL-DROPCOLLATION-COMPAT}

`DROP COLLATION` 명령은 PostgreSQL 확장인 `IF EXISTS` 옵션을 제외하면 SQL 표준을 따릅니다.

## 함께 보기

-   [ALTER COLLATION](sql-altercollation.md)
-   [CREATE COLLATION](sql-createcollation.md)
