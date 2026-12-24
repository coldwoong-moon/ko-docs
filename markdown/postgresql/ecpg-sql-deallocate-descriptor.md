<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-deallocate-descriptor.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DEALLOCATE DESCRIPTOR {#ECPG-SQL-DEALLOCATE-DESCRIPTOR}

DEALLOCATE DESCRIPTOR: SQL 디스크립터 영역의 할당을 해제합니다

## 개요

```text
DEALLOCATE DESCRIPTOR name
```

## 설명

`DEALLOCATE DESCRIPTOR`는 이름 있는 SQL 디스크립터 영역의 할당을 해제합니다.

## 매개변수

<a id="ECPG-SQL-DEALLOCATE-DESCRIPTOR-NAME"></a>`name`
:   할당을 해제할 디스크립터의 이름입니다. 대소문자를 구분합니다. SQL 식별자 또는 호스트 변수일 수 있습니다.

## 예제

```text
EXEC SQL DEALLOCATE DESCRIPTOR mydesc;
```

## 호환성

`DEALLOCATE DESCRIPTOR`는 SQL 표준에 규정되어 있습니다.

## 함께 보기

-   [ALLOCATE DESCRIPTOR](ecpg-sql-allocate-descriptor.md)
-   [GET DESCRIPTOR](ecpg-sql-get-descriptor.md)
-   [SET DESCRIPTOR](ecpg-sql-set-descriptor.md)
