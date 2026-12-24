<!-- 원문: https://www.postgresql.org/docs/19/sql-close.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CLOSE {#SQL-CLOSE}

CLOSE: 커서를 닫습니다

## 개요

```text
CLOSE { name | ALL }
```

## 설명

`CLOSE`는 열린 커서와 연관된 자원을 해제합니다. 커서를 닫은 후에는 그 커서에 대한 이후의 작업이 허용되지 않습니다. 더 이상 필요하지 않은 커서는 닫아야 합니다.

유지할 수 없는 모든 열린 커서는 `COMMIT`이나 `ROLLBACK`으로 트랜잭션이 종료될 때 암시적으로 닫힙니다. 유지 가능한 커서는 커서를 만든 트랜잭션이 `ROLLBACK`을 통해 중단되면 암시적으로 닫힙니다. 커서를 만든 트랜잭션이 성공적으로 커밋되면, 유지 가능한 커서는 명시적인 `CLOSE`를 실행하거나 클라이언트가 연결을 끊을 때까지 열린 상태로 남습니다.

## 매개변수

`name`
:   닫을 열린 커서의 이름입니다.

`ALL`
:   열린 커서를 모두 닫습니다.

## 참고

PostgreSQL에는 명시적인 `OPEN` 커서 문이 없으며, 커서는 선언될 때 열린 것으로 간주됩니다. 커서를 선언하려면 [`DECLARE`](sql-declare.md) 문을 사용하세요.

[`pg_cursors`](https://www.postgresql.org/docs/19/view-pg-cursors.html) 시스템 뷰를 질의하여 사용할 수 있는 모든 커서를 볼 수 있습니다.

나중에 롤백되는 세이브포인트 이후에 커서를 닫으면 `CLOSE`는 롤백되지 않습니다. 즉, 커서는 닫힌 상태로 남습니다.

## 예제

커서 `liahona`를 닫으려면 다음과 같이 합니다.

```text
CLOSE liahona;
```

## 호환성

`CLOSE`는 SQL 표준을 완전히 따릅니다. `CLOSE ALL`은 PostgreSQL 확장입니다.

## 함께 보기

-   [DECLARE](sql-declare.md)
-   [FETCH](sql-fetch.md)
-   [MOVE](sql-move.md)
