<!-- 원문: https://www.postgresql.org/docs/19/two-phase.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 67.4. 2단계 트랜잭션 {#TWO-PHASE}

PostgreSQL은 여러 분산 시스템이 트랜잭션 방식으로 함께 작동할 수 있게 하는 2단계 커밋(2PC) 프로토콜을 지원합니다. 관련 명령은 `PREPARE TRANSACTION`, `COMMIT PREPARED`, `ROLLBACK PREPARED`입니다. 2단계 트랜잭션은 외부 트랜잭션 관리 시스템에서 사용하기 위한 것입니다. PostgreSQL은 X/Open XA 표준이 제안한 기능과 모델을 따르지만, 덜 자주 사용되는 일부 측면은 구현하지 않습니다.

사용자가 `PREPARE TRANSACTION`을 실행하면 그다음에 가능한 명령은 `COMMIT PREPARED`나 `ROLLBACK PREPARED`뿐입니다. 일반적으로 이 준비된 상태는 아주 짧은 시간 동안만 유지되도록 의도된 것이지만, 외부 가용성 문제 때문에 트랜잭션이 오랫동안 이 상태에 머물 수도 있습니다. 수명이 짧은 준비된 트랜잭션은 공유 메모리와 WAL에만 저장됩니다. 체크포인트에 걸쳐 있는 트랜잭션은 `pg_twophase` 디렉터리에 기록됩니다. 현재 준비된 트랜잭션은 [`pg_prepared_xacts`](view-pg-prepared-xacts.md)를 사용하여 살펴볼 수 있습니다.
