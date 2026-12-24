<!-- 원문: https://www.postgresql.org/docs/19/sql-rollback.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ROLLBACK {#SQL-ROLLBACK}

ROLLBACK: 현재 트랜잭션을 중단합니다

## 개요

```text
ROLLBACK [ WORK | TRANSACTION ] [ AND [ NO ] CHAIN ]
```

## 설명

`ROLLBACK`은 현재 트랜잭션을 롤백하고 트랜잭션이 수행한 모든 갱신을 버리게 합니다.

## 매개변수

<a id="SQL-ROLLBACK-TRANSACTION"></a>`WORK`
`TRANSACTION`
:   선택적 키워드입니다. 아무 효과가 없습니다.

<a id="SQL-ROLLBACK-CHAIN"></a>`AND CHAIN`
:   `AND CHAIN`을 지정하면 방금 끝난 트랜잭션과 같은 트랜잭션 특성([SET TRANSACTION](sql-set-transaction.md) 참고)을 가진 (중단되지 않은) 새 트랜잭션이 즉시 시작됩니다. 그러지 않으면 새 트랜잭션이 시작되지 않습니다.

## 참고

트랜잭션을 성공적으로 종료하려면 [`COMMIT`](sql-commit.md)을 사용하세요.

트랜잭션 블록 밖에서 `ROLLBACK`을 실행하면 경고가 나타나고 그 외에는 아무 효과가 없습니다. 트랜잭션 블록 밖에서 `ROLLBACK AND CHAIN`을 실행하면 오류입니다.

## 예제

모든 변경 사항을 중단하려면 다음과 같이 합니다.

```sql
ROLLBACK;
```

## 호환성

`ROLLBACK` 명령은 SQL 표준을 따릅니다. `ROLLBACK TRANSACTION` 형식은 PostgreSQL 확장입니다.

## 함께 보기

-   [BEGIN](sql-begin.md)
-   [COMMIT](sql-commit.md)
-   [ROLLBACK TO SAVEPOINT](sql-rollback-to.md)
