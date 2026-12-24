<!-- 원문: https://www.postgresql.org/docs/19/sql-droptstemplate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP TEXT SEARCH TEMPLATE {#SQL-DROPTSTEMPLATE}

DROP TEXT SEARCH TEMPLATE: 텍스트 검색 템플릿을 제거합니다

## 개요

```text
DROP TEXT SEARCH TEMPLATE [ IF EXISTS ] name [ CASCADE | RESTRICT ]
```

## 설명

`DROP TEXT SEARCH TEMPLATE`은 기존 텍스트 검색 템플릿을 삭제합니다. 이 명령을 사용하려면 슈퍼유저여야 합니다.

## 매개변수

`IF EXISTS`
:   텍스트 검색 템플릿이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 텍스트 검색 템플릿의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   텍스트 검색 템플릿에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 텍스트 검색 템플릿의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

텍스트 검색 템플릿 `thesaurus`를 제거하려면 다음과 같이 합니다.

```sql
DROP TEXT SEARCH TEMPLATE thesaurus;
```

이 템플릿을 사용하는 기존 텍스트 검색 사전이 있으면 이 명령은 성공하지 않습니다. 그러한 사전을 템플릿과 함께 삭제하려면 `CASCADE`를 추가하세요.

## 호환성

SQL 표준에는 `DROP TEXT SEARCH TEMPLATE` 문이 없습니다.

## 함께 보기

-   [ALTER TEXT SEARCH TEMPLATE](sql-altertstemplate.md)
-   [CREATE TEXT SEARCH TEMPLATE](sql-createtstemplate.md)
