<!-- 원문: https://www.postgresql.org/docs/19/replication-origins.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 48장. 복제 진행 상황 추적 {#REPLICATION-ORIGINS}

복제 원본은 [논리 디코딩](logicaldecoding.md) 위에 논리 복제 솔루션을 더 쉽게 구현할 수 있도록 하기 위한 것입니다. 복제 원본은 두 가지 흔한 문제에 대한 해결책을 제공합니다.

-   복제 진행 상황을 안전하게 추적하는 방법

-   행의 원본에 따라 복제 동작을 변경하는 방법. 예를 들어 양방향 복제 구성에서 루프를 방지하는 것입니다

복제 원본에는 이름과 ID라는 두 가지 프로퍼티만 있습니다. 이름은 시스템 간에 원본을 참조할 때 사용해야 하는 것으로, 자유 형식 `text`입니다. 서로 다른 복제 솔루션이 만든 복제 원본들 사이에 충돌이 일어날 가능성이 낮도록 사용해야 합니다. 예를 들어 이름 앞에 복제 솔루션의 이름을 붙입니다. ID는 공간 효율이 중요한 상황에서 긴 버전을 저장하지 않아도 되게 하는 데만 사용됩니다. ID는 절대로 시스템 간에 공유해서는 안 됩니다.

복제 원본은 [`pg_replication_origin_create()`](functions-admin.md#PG-REPLICATION-ORIGIN-CREATE) 함수를 사용하여 만들고, [`pg_replication_origin_drop()`](functions-admin.md#PG-REPLICATION-ORIGIN-DROP)을 사용하여 삭제하며, [`pg_replication_origin`](catalog-pg-replication-origin.md) 시스템 카탈로그에서 볼 수 있습니다.

복제 솔루션을 구축할 때 쉽지 않은 부분 하나는 재생 진행 상황을 안전하게 추적하는 것입니다. 적용 프로세스나 전체 클러스터가 죽었을 때, 데이터가 어디까지 성공적으로 복제되었는지 알아낼 수 있어야 합니다. 재생한 모든 트랜잭션마다 테이블의 행을 갱신하는 것과 같은 단순한 해결책에는 런타임 오버헤드와 데이터베이스 팽창 같은 문제가 있습니다.

복제 원본 인프라를 사용하면 ([`pg_replication_origin_session_setup()`](functions-admin.md#PG-REPLICATION-ORIGIN-SESSION-SETUP) 함수를 사용하여) 세션을 원격 노드에서 재생 중인 것으로 표시할 수 있습니다. 또한 [`pg_replication_origin_xact_setup()`](functions-admin.md#PG-REPLICATION-ORIGIN-XACT-SETUP)을 사용하여 모든 원본 트랜잭션의 LSN과 커밋 타임스탬프를 트랜잭션별로 구성할 수 있습니다. 이렇게 하면 복제 진행 상황이 충돌에 안전한 방식으로 유지됩니다. 모든 복제 원본의 재생 진행 상황은 [`pg_replication_origin_status`](view-pg-replication-origin-status.md) 뷰에서 볼 수 있습니다. 예를 들어 복제를 재개할 때 개별 원본의 진행 상황은, 임의의 원본에 대해서는 [`pg_replication_origin_progress()`](functions-admin.md#PG-REPLICATION-ORIGIN-PROGRESS)을 사용하고 현재 세션에 구성된 원본에 대해서는 [`pg_replication_origin_session_progress()`](functions-admin.md#PG-REPLICATION-ORIGIN-SESSION-PROGRESS)을 사용하여 얻을 수 있습니다.

정확히 한 시스템에서 다른 한 시스템으로 복제하는 것보다 복잡한 복제 토폴로지에서는, 재생된 행을 다시 복제하는 것을 피하기 어렵다는 또 다른 문제가 있을 수 있습니다. 이는 복제 순환과 비효율을 모두 초래할 수 있습니다. 복제 원본은 이를 인식하고 방지하는 선택적 메커니즘을 제공합니다. 앞 단락에서 언급한 함수를 사용하여 구성하면, 세션이 생성하여 출력 플러그인 콜백([47.6절](logicaldecoding-output-plugin.md) 참고)에 전달되는 모든 변경과 트랜잭션에 그것을 생성한 세션의 복제 원본이 태그로 붙습니다. 이를 통해 출력 플러그인에서 이들을 다르게 처리할 수 있습니다. 예를 들어 로컬에서 발생한 행을 제외한 모든 행을 무시할 수 있습니다. 또한 [`filter_by_origin_cb`](logicaldecoding-output-plugin-writing.md#LOGICALDECODING-OUTPUT-PLUGIN-FILTER-ORIGIN) 콜백을 사용하여 출처에 따라 논리 디코딩 변경 스트림을 필터링할 수 있습니다. 이 콜백을 통한 필터링은 유연성은 떨어지지만 출력 플러그인에서 하는 것보다 훨씬 효율적입니다.
