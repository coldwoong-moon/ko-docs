<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-allocate-descriptor.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALLOCATE DESCRIPTOR {#ECPG-SQL-ALLOCATE-DESCRIPTOR}

ALLOCATE DESCRIPTOR: SQL 디스크립터 영역을 할당합니다

## 개요

```text
ALLOCATE DESCRIPTOR name
```

## 설명

`ALLOCATE DESCRIPTOR`는 새로운 이름 있는 SQL 디스크립터 영역을 할당합니다. 이 영역은 PostgreSQL 서버와 호스트 프로그램 사이에서 데이터를 교환하는 데 사용할 수 있습니다.

디스크립터 영역은 사용한 후 `DEALLOCATE DESCRIPTOR` 명령을 사용하여 해제해야 합니다.

## 매개변수

<a id="ECPG-SQL-ALLOCATE-DESCRIPTOR-NAME"></a>`name`
:   SQL 디스크립터의 이름이며, 대소문자를 구분합니다. SQL 식별자 또는 호스트 변수일 수 있습니다.

## 예제

```text
EXEC SQL ALLOCATE DESCRIPTOR mydesc;
```

## 호환성

`ALLOCATE DESCRIPTOR`는 SQL 표준에 규정되어 있습니다.

## 함께 보기

-   [DEALLOCATE DESCRIPTOR](ecpg-sql-deallocate-descriptor.md)
-   [GET DESCRIPTOR](ecpg-sql-get-descriptor.md)
-   [SET DESCRIPTOR](ecpg-sql-set-descriptor.md)
