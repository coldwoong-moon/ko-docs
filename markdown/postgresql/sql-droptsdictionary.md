<!-- 원문: https://www.postgresql.org/docs/19/sql-droptsdictionary.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP TEXT SEARCH DICTIONARY {#SQL-DROPTSDICTIONARY}

DROP TEXT SEARCH DICTIONARY: 텍스트 검색 사전을 제거합니다

## 개요

```text
DROP TEXT SEARCH DICTIONARY [ IF EXISTS ] name [ CASCADE | RESTRICT ]
```

## 설명

`DROP TEXT SEARCH DICTIONARY`는 기존 텍스트 검색 사전을 삭제합니다. 이 명령을 실행하려면 사전의 소유자여야 합니다.

## 매개변수

`IF EXISTS`
:   텍스트 검색 사전이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 텍스트 검색 사전의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   텍스트 검색 사전에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 텍스트 검색 사전의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

텍스트 검색 사전 `english`를 제거하려면 다음과 같이 합니다.

```sql
DROP TEXT SEARCH DICTIONARY english;
```

이 사전을 사용하는 기존 텍스트 검색 구성이 있으면 이 명령은 성공하지 않습니다. 그러한 구성을 사전과 함께 삭제하려면 `CASCADE`를 추가하세요.

## 호환성

SQL 표준에는 `DROP TEXT SEARCH DICTIONARY` 문이 없습니다.

## 함께 보기

-   [ALTER TEXT SEARCH DICTIONARY](sql-altertsdictionary.md)
-   [CREATE TEXT SEARCH DICTIONARY](sql-createtsdictionary.md)
