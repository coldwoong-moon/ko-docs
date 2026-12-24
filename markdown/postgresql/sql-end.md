<!-- 원문: https://www.postgresql.org/docs/19/sql-end.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# END {#SQL-END}

END: 현재 트랜잭션을 커밋합니다

## 개요

```text
END [ WORK | TRANSACTION ] [ AND [ NO ] CHAIN ]
```

## 설명

`END`는 현재 트랜잭션을 커밋합니다. 트랜잭션이 만든 모든 변경 사항이 다른 사용자에게 보이게 되며, 충돌이 발생하더라도 지속됨이 보장됩니다. 이 명령은 [`COMMIT`](sql-commit.md)과 동등한 PostgreSQL 확장입니다.

## 매개변수

`WORK`
`TRANSACTION`
:   선택적 키워드입니다. 아무 효과가 없습니다.

`AND CHAIN`
:   `AND CHAIN`을 지정하면 방금 끝난 트랜잭션과 같은 트랜잭션 특성([SET TRANSACTION](sql-set-transaction.md) 참고)을 가진 새 트랜잭션이 즉시 시작됩니다. 그러지 않으면 새 트랜잭션이 시작되지 않습니다.

## 참고

트랜잭션을 중단하려면 [`ROLLBACK`](sql-rollback.md)을 사용하세요.

트랜잭션 안에 있지 않을 때 `END`를 실행하면 해는 없지만 경고 메시지가 발생합니다.

## 예제

현재 트랜잭션을 커밋하고 모든 변경 사항을 영구적으로 만들려면 다음과 같이 합니다.

```text
END;
```

## 호환성

`END`는 SQL 표준에 규정된 [`COMMIT`](sql-commit.md)과 동등한 기능을 제공하는 PostgreSQL 확장입니다.

## 함께 보기

-   [BEGIN](sql-begin.md)
-   [COMMIT](sql-commit.md)
-   [ROLLBACK](sql-rollback.md)
