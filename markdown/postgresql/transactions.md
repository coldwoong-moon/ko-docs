<!-- 원문: https://www.postgresql.org/docs/19/transactions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 67장. 트랜잭션 처리 {#TRANSACTIONS}

이 장에서는 PostgreSQL 트랜잭션 관리 시스템의 내부 구조를 개괄합니다. 트랜잭션(transaction)이라는 단어는 흔히 *xact*로 줄여 씁니다.

**목차**

-   [67.1. 트랜잭션과 식별자](transaction-id.md)
-   [67.2. 트랜잭션과 잠금](xact-locking.md)
-   [67.3. 서브트랜잭션](subxacts.md)
-   [67.4. 2단계 트랜잭션](two-phase.md)
