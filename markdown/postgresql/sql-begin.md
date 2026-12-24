<!-- 원문: https://www.postgresql.org/docs/19/sql-begin.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# BEGIN {#SQL-BEGIN}

BEGIN: 트랜잭션 블록을 시작합니다

## 개요

```text
BEGIN [ WORK | TRANSACTION ] [ transaction_mode [, ...] ]

where transaction_mode is one of:

    ISOLATION LEVEL { SERIALIZABLE | REPEATABLE READ | READ COMMITTED | READ UNCOMMITTED }
    READ WRITE | READ ONLY
    [ NOT ] DEFERRABLE
```

## 설명

`BEGIN`은 트랜잭션 블록을 시작합니다. 즉, `BEGIN` 명령 뒤의 모든 문은 명시적 [`COMMIT`](sql-commit.md)이나 [`ROLLBACK`](sql-rollback.md)이 주어질 때까지 단일 트랜잭션에서 실행됩니다. 기본적으로(`BEGIN` 없이) PostgreSQL은 "autocommit" 모드로 트랜잭션을 실행합니다. 즉, 각 문은 자체 트랜잭션에서 실행되고 문이 끝날 때 암시적으로 커밋이 수행됩니다(실행이 성공한 경우이며, 그러지 않으면 롤백이 수행됨).

트랜잭션을 시작하고 커밋하는 데는 상당한 CPU와 디스크 활동이 필요하므로, 문은 트랜잭션 블록에서 더 빠르게 실행됩니다. 여러 관련 변경 사항을 적용할 때 일관성을 보장하는 데에도 트랜잭션 안에서 여러 문을 실행하는 것이 유용합니다. 다른 세션은 관련 갱신이 모두 수행되지 않은 중간 상태를 볼 수 없습니다.

격리 수준, 읽기/쓰기 모드, 연기 가능 모드를 지정하면, 새 트랜잭션은 [`SET TRANSACTION`](sql-set-transaction.md)을 실행한 것처럼 그러한 특성을 갖습니다.

## 매개변수

`WORK`
`TRANSACTION`
:   선택적 키워드입니다. 아무 효과가 없습니다.

이 문의 다른 매개변수의 의미에 관한 정보는 [SET TRANSACTION](sql-set-transaction.md)을 참고하세요.

## 참고

[`START TRANSACTION`](sql-start-transaction.md)은 `BEGIN`과 기능이 같습니다.

트랜잭션 블록을 종료하려면 [`COMMIT`](sql-commit.md)이나 [`ROLLBACK`](sql-rollback.md)을 사용하세요.

이미 트랜잭션 블록 안에 있을 때 `BEGIN`을 실행하면 경고 메시지가 나타납니다. 트랜잭션의 상태에는 영향이 없습니다. 트랜잭션 블록 안에 트랜잭션을 중첩하려면 세이브포인트를 사용하세요([SAVEPOINT](sql-savepoint.md) 참고).

하위 호환성을 위해 연속된 `transaction_modes` 사이의 쉼표는 생략할 수 있습니다.

## 예제

트랜잭션 블록을 시작하려면 다음과 같이 합니다.

```sql
BEGIN;
```

## 호환성

`BEGIN`은 PostgreSQL 언어 확장입니다. SQL 표준 명령 [`START TRANSACTION`](sql-start-transaction.md)과 동등하며, 이 명령의 레퍼런스 페이지에 추가 호환성 정보가 있습니다.

`DEFERRABLE transaction_mode`는 PostgreSQL 언어 확장입니다.

덧붙여 말하면 `BEGIN` 키워드는 임베디드 SQL에서 다른 목적으로 사용됩니다. 데이터베이스 애플리케이션을 이식할 때는 트랜잭션 의미에 주의하는 것이 좋습니다.

## 함께 보기

-   [COMMIT](sql-commit.md)
-   [ROLLBACK](sql-rollback.md)
-   [START TRANSACTION](sql-start-transaction.md)
-   [SAVEPOINT](sql-savepoint.md)
