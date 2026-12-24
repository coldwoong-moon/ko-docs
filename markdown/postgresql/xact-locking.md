<!-- 원문: https://www.postgresql.org/docs/19/xact-locking.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 67.2. 트랜잭션과 잠금 {#XACT-LOCKING}

현재 실행 중인 트랜잭션의 트랜잭션 ID는 [`pg_locks`](view-pg-locks.md)의 `virtualxid`와 `transactionid` 열에 표시됩니다. 읽기 전용 트랜잭션은 `virtualxid`는 있지만 `transactionid`는 NULL이고, 읽기-쓰기 트랜잭션에서는 두 열이 모두 설정됩니다.

일부 잠금 유형은 `virtualxid`를 기다리고, 다른 유형은 `transactionid`를 기다립니다. 행 수준 읽기 잠금과 쓰기 잠금은 잠긴 행에 직접 기록되며 [pgrowlocks](pgrowlocks.md) 확장을 사용하여 살펴볼 수 있습니다. 행 수준 읽기 잠금은 멀티트랜잭션 ID(`mxid`. [24.1.5.1절](routine-vacuuming.md#VACUUM-FOR-MULTIXACT-WRAPAROUND) 참고) 할당이 필요할 수도 있습니다.
