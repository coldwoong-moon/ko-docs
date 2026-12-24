<!-- 원문: https://www.postgresql.org/docs/19/sql-commit.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# COMMIT {#SQL-COMMIT}

COMMIT: 현재 트랜잭션을 커밋합니다

## 개요

```text
COMMIT [ WORK | TRANSACTION ] [ AND [ NO ] CHAIN ]
```

## 설명

`COMMIT`은 현재 트랜잭션을 커밋합니다. 트랜잭션이 적용한 모든 변경 사항이 다른 사용자에게 보이게 되며, 충돌이 발생하더라도 지속된다고 보장됩니다.

트랜잭션이 중단된 상태이면 변경 사항이 적용되지 않으며, `COMMIT`의 효과는 명령 태그 출력을 포함하여 `ROLLBACK`의 효과와 동일합니다.

어느 경우든 `AND CHAIN` 매개변수를 지정하면 동일하게 구성된 새 트랜잭션이 시작됩니다.

트랜잭션에 관한 자세한 정보는 [3.4절](tutorial-transactions.md)을 참고하세요.

## 매개변수

<a id="SQL-COMMIT-TRANSACTION"></a>`WORK`
`TRANSACTION`
:   선택적 키워드입니다. 아무 효과가 없습니다.

<a id="SQL-COMMIT-CHAIN"></a>`AND CHAIN`
:   `AND CHAIN`을 지정하면 방금 끝난 트랜잭션과 같은 트랜잭션 특성([SET TRANSACTION](sql-set-transaction.md) 참고)을 가진 새 트랜잭션이 즉시 시작됩니다. 그러지 않으면 새 트랜잭션이 시작되지 않습니다.

## 출력

중단되지 않은 트랜잭션이 성공적으로 완료되면 `COMMIT` 명령은 다음 형식의 명령 태그를 반환합니다.

```text
COMMIT
```

하지만 중단된 트랜잭션에서 `COMMIT` 명령은 다음 형식의 명령 태그를 반환합니다.

```text
ROLLBACK
```

## 참고

트랜잭션을 중단하려면 [ROLLBACK](sql-rollback.md)을 사용하세요.

트랜잭션 안에 있지 않을 때 `COMMIT`을 실행해도 해가 없지만 경고 메시지가 나타납니다. 트랜잭션 안에 있지 않을 때 `COMMIT AND CHAIN`을 실행하면 오류입니다.

## 예제

현재 트랜잭션을 커밋하고 모든 변경 사항을 영구적으로 만들려면 다음과 같이 합니다.

```sql
COMMIT;
```

## 호환성

`COMMIT` 명령은 SQL 표준을 따릅니다. 단, 트랜잭션이 이미 중단된 경우에 예외 조건이 발생하지 않는다는 점은 예외입니다.

`COMMIT TRANSACTION` 형식은 PostgreSQL 확장입니다.

## 함께 보기

-   [BEGIN](sql-begin.md)
-   [ROLLBACK](sql-rollback.md)
-   [3.4절](tutorial-transactions.md)
