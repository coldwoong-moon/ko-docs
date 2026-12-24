<!-- 원문: https://www.postgresql.org/docs/19/mvcc.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 13장. 동시성 제어 {#MVCC}

이 장에서는 둘 이상의 세션이 동시에 같은 데이터에 접근하려고 할 때 PostgreSQL 데이터베이스 시스템의 동작을 설명합니다. 이 상황에서의 목표는 엄격한 데이터 무결성을 유지하면서 모든 세션이 효율적으로 접근할 수 있게 하는 것입니다. 데이터베이스 애플리케이션의 모든 개발자는 이 장에서 다루는 주제에 익숙해야 합니다.

**목차**

-   [13.1. 소개](mvcc-intro.md)
-   [13.2. 트랜잭션 격리](transaction-iso.md)
    -   [13.2.1. 커밋된 읽기 격리 수준](transaction-iso.md#XACT-READ-COMMITTED)
    -   [13.2.2. 반복 가능한 읽기 격리 수준](transaction-iso.md#XACT-REPEATABLE-READ)
    -   [13.2.3. 직렬화 가능 격리 수준](transaction-iso.md#XACT-SERIALIZABLE)
-   [13.3. 명시적 잠금](explicit-locking.md)
    -   [13.3.1. 테이블 수준 잠금](explicit-locking.md#LOCKING-TABLES)
    -   [13.3.2. 행 수준 잠금](explicit-locking.md#LOCKING-ROWS)
    -   [13.3.3. 페이지 수준 잠금](explicit-locking.md#LOCKING-PAGES)
    -   [13.3.4. 교착 상태](explicit-locking.md#LOCKING-DEADLOCKS)
    -   [13.3.5. 권고 잠금](explicit-locking.md#ADVISORY-LOCKS)
-   [13.4. 애플리케이션 수준의 데이터 일관성 검사](applevel-consistency.md)
    -   [13.4.1. 직렬화 가능 트랜잭션으로 일관성 강제하기](applevel-consistency.md#SERIALIZABLE-CONSISTENCY)
    -   [13.4.2. 명시적 차단 잠금으로 일관성 강제하기](applevel-consistency.md#NON-SERIALIZABLE-CONSISTENCY)
-   [13.5. 직렬화 실패 처리](mvcc-serialization-failure-handling.md)
-   [13.6. 주의 사항](mvcc-caveats.md)
-   [13.7. 잠금과 인덱스](locking-indexes.md)
