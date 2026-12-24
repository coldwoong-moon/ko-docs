<!-- 원문: https://www.postgresql.org/docs/19/sql-droptsconfig.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP TEXT SEARCH CONFIGURATION {#SQL-DROPTSCONFIG}

DROP TEXT SEARCH CONFIGURATION: 텍스트 검색 구성을 제거합니다

## 개요

```text
DROP TEXT SEARCH CONFIGURATION [ IF EXISTS ] name [ CASCADE | RESTRICT ]
```

## 설명

`DROP TEXT SEARCH CONFIGURATION`은 기존 텍스트 검색 구성을 삭제합니다. 이 명령을 실행하려면 구성의 소유자여야 합니다.

## 매개변수

`IF EXISTS`
:   텍스트 검색 구성이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 텍스트 검색 구성의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   텍스트 검색 구성에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 텍스트 검색 구성의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

텍스트 검색 구성 `my_english`를 제거하려면 다음과 같이 합니다.

```sql
DROP TEXT SEARCH CONFIGURATION my_english;
```

`to_tsvector` 호출에서 이 구성을 참조하는 기존 인덱스가 있으면 이 명령은 성공하지 않습니다. 그러한 인덱스를 텍스트 검색 구성과 함께 삭제하려면 `CASCADE`를 추가하세요.

## 호환성

SQL 표준에는 `DROP TEXT SEARCH CONFIGURATION` 문이 없습니다.

## 함께 보기

-   [ALTER TEXT SEARCH CONFIGURATION](sql-altertsconfig.md)
-   [CREATE TEXT SEARCH CONFIGURATION](sql-createtsconfig.md)
