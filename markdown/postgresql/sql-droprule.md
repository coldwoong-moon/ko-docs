<!-- 원문: https://www.postgresql.org/docs/19/sql-droprule.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP RULE {#SQL-DROPRULE}

DROP RULE: 다시 쓰기 규칙을 제거합니다

## 개요

```text
DROP RULE [ IF EXISTS ] name ON table_name [ CASCADE | RESTRICT ]
```

## 설명

`DROP RULE`은 다시 쓰기 규칙을 삭제합니다.

## 매개변수

`IF EXISTS`
:   규칙이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   삭제할 규칙의 이름입니다.

`table_name`
:   규칙이 적용되는 테이블이나 뷰의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   규칙에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 규칙의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

다시 쓰기 규칙 `newrule`을 삭제하려면 다음과 같이 합니다.

```sql
DROP RULE newrule ON mytable;
```

## 호환성

`DROP RULE`은 전체 질의 다시 쓰기 시스템과 마찬가지로 PostgreSQL 언어 확장입니다.

## 함께 보기

-   [CREATE RULE](sql-createrule.md)
-   [ALTER RULE](sql-alterrule.md)
