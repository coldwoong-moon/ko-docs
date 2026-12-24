<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-monitoring.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.11. 모니터링 {#LOGICAL-REPLICATION-MONITORING}

스트리밍 논리적 복제는 [스트리밍 물리적 복제](warm-standby.md#STREAMING-REPLICATION)와 비슷한 아키텍처를 기반으로 하므로, 발행 노드의 모니터링은 물리적 복제 주 서버의 모니터링과 비슷합니다([26.2.5.2절](warm-standby.md#STREAMING-REPLICATION-MONITORING) 참고).

구독에 대한 모니터링 정보는 [`pg_stat_subscription`](monitoring-stats.md#MONITORING-PG-STAT-SUBSCRIPTION)에서 볼 수 있습니다. 이 뷰에는 구독 워커마다 행이 하나씩 있습니다. 구독에는 상태에 따라 활성 구독 워커가 없거나 여러 개 있을 수 있습니다.

일반적으로 활성화된 구독에는 적용 프로세스 하나가 실행됩니다. 비활성화된 구독이나 충돌한 구독은 이 뷰에 행이 없습니다. 어떤 테이블의 초기 데이터 동기화가 진행 중이면, 동기화되는 테이블을 위한 추가 워커가 있습니다. 또한 [`streaming`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-STREAMING) 트랜잭션을 병렬로 적용하면 추가 병렬 적용 워커가 있을 수 있습니다.
