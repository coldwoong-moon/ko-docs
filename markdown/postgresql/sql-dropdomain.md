<!-- 원문: https://www.postgresql.org/docs/19/sql-dropdomain.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP DOMAIN {#SQL-DROPDOMAIN}

DROP DOMAIN: 도메인을 제거합니다

## 개요

```text
DROP DOMAIN [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP DOMAIN`은 도메인을 제거합니다. 도메인의 소유자만 도메인을 제거할 수 있습니다.

## 매개변수

`IF EXISTS`
:   도메인이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 도메인의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   도메인에 의존하는 객체(예: 테이블 열)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 도메인의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제 {#SQL-DROPDOMAIN-EXAMPLES}

도메인 `box`를 제거하려면 다음과 같이 합니다.

```sql
DROP DOMAIN box;
```

## 호환성 {#SQL-DROPDOMAIN-COMPATIBILITY}

이 명령은 PostgreSQL 확장인 `IF EXISTS` 옵션을 제외하면 SQL 표준을 따릅니다.

## 함께 보기 {#SQL-DROPDOMAIN-SEE-ALSO}

-   [CREATE DOMAIN](sql-createdomain.md)
-   [ALTER DOMAIN](sql-alterdomain.md)
