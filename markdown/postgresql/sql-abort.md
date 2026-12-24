<!-- 원문: https://www.postgresql.org/docs/19/sql-abort.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ABORT {#SQL-ABORT}

ABORT: 현재 트랜잭션을 중단합니다

## 개요

```text
ABORT [ WORK | TRANSACTION ] [ AND [ NO ] CHAIN ]
```

## 설명

`ABORT`는 현재 트랜잭션을 롤백하고 트랜잭션이 수행한 모든 갱신을 버립니다. 이 명령은 동작이 표준 SQL 명령 [`ROLLBACK`](sql-rollback.md)과 동일하며, 역사적인 이유로만 존재합니다.

## 매개변수

`WORK`
`TRANSACTION`
:   선택적 키워드입니다. 아무 효과가 없습니다.

`AND CHAIN`
:   `AND CHAIN`을 지정하면 방금 끝난 트랜잭션과 같은 트랜잭션 특성([`SET TRANSACTION`](sql-set-transaction.md) 참고)을 가진 새 트랜잭션이 즉시 시작됩니다. 그러지 않으면 새 트랜잭션이 시작되지 않습니다.

## 참고

트랜잭션을 성공적으로 종료하려면 [`COMMIT`](sql-commit.md)을 사용하세요.

트랜잭션 블록 밖에서 `ABORT`를 실행하면 경고가 발생하며 그 외에는 아무런 효과가 없습니다.

## 예제

모든 변경 사항을 중단하려면 다음과 같이 합니다.

```text
ABORT;
```

## 호환성

이 명령은 역사적인 이유로 존재하는 PostgreSQL 확장입니다. `ROLLBACK`이 이에 해당하는 표준 SQL 명령입니다.

## 함께 보기

-   [BEGIN](sql-begin.md)
-   [COMMIT](sql-commit.md)
-   [ROLLBACK](sql-rollback.md)
