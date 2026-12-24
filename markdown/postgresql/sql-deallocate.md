<!-- 원문: https://www.postgresql.org/docs/19/sql-deallocate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DEALLOCATE {#SQL-DEALLOCATE}

DEALLOCATE: 준비된 문을 할당 해제합니다

## 개요

```text
DEALLOCATE [ PREPARE ] { name | ALL }
```

## 설명

`DEALLOCATE`는 이전에 준비된 SQL 문을 할당 해제하는 데 사용됩니다. 준비된 문을 명시적으로 할당 해제하지 않으면 세션이 끝날 때 할당 해제됩니다.

준비된 문에 관한 자세한 정보는 [PREPARE](sql-prepare.md)를 참고하세요.

## 매개변수

`PREPARE`
:   이 키워드는 무시됩니다.

`name`
:   할당 해제할 준비된 문의 이름입니다.

`ALL`
:   준비된 문을 모두 할당 해제합니다.

## 호환성

SQL 표준에는 `DEALLOCATE` 문이 포함되어 있지만 임베디드 SQL에서만 사용하기 위한 것입니다.

## 함께 보기

-   [EXECUTE](sql-execute.md)
-   [PREPARE](sql-prepare.md)
