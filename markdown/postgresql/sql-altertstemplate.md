<!-- 원문: https://www.postgresql.org/docs/19/sql-altertstemplate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER TEXT SEARCH TEMPLATE {#SQL-ALTERTSTEMPLATE}

ALTER TEXT SEARCH TEMPLATE: 텍스트 검색 템플릿의 정의를 변경합니다

## 개요

```text
ALTER TEXT SEARCH TEMPLATE name RENAME TO new_name
ALTER TEXT SEARCH TEMPLATE name SET SCHEMA new_schema
```

## 설명

`ALTER TEXT SEARCH TEMPLATE`은 텍스트 검색 템플릿의 정의를 변경합니다. 현재 지원되는 유일한 기능은 템플릿의 이름을 변경하는 것입니다.

`ALTER TEXT SEARCH TEMPLATE`을 사용하려면 슈퍼유저여야 합니다.

## 매개변수

`name`
:   기존 텍스트 검색 템플릿의 이름(선택적으로 스키마로 한정)입니다.

`new_name`
:   텍스트 검색 템플릿의 새 이름입니다.

`new_schema`
:   텍스트 검색 템플릿의 새 스키마입니다.

## 호환성

SQL 표준에는 `ALTER TEXT SEARCH TEMPLATE` 문이 없습니다.

## 함께 보기

-   [CREATE TEXT SEARCH TEMPLATE](sql-createtstemplate.md)
-   [DROP TEXT SEARCH TEMPLATE](sql-droptstemplate.md)
