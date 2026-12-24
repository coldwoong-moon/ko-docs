<!-- 원문: https://www.postgresql.org/docs/19/sql-alterrule.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER RULE {#SQL-ALTERRULE}

ALTER RULE: 규칙의 정의를 변경합니다

## 개요

```text
ALTER RULE name ON table_name RENAME TO new_name
```

## 설명

`ALTER RULE`은 기존 규칙의 속성을 변경합니다. 현재 사용할 수 있는 동작은 규칙의 이름을 변경하는 것뿐입니다.

`ALTER RULE`을 사용하려면 규칙이 적용되는 테이블이나 뷰를 소유해야 합니다.

## 매개변수

`name`
:   변경할 기존 규칙의 이름입니다.

`table_name`
:   규칙이 적용되는 테이블이나 뷰의 이름(선택적으로 스키마로 한정)입니다.

`new_name`
:   규칙의 새 이름입니다.

## 예제

기존 규칙의 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER RULE notify_all ON emp RENAME TO notify_me;
```

## 호환성

`ALTER RULE`은 전체 쿼리 재작성 시스템과 마찬가지로 PostgreSQL 언어 확장입니다.

## 함께 보기

-   [CREATE RULE](sql-createrule.md)
-   [DROP RULE](sql-droprule.md)
