<!-- 원문: https://www.postgresql.org/docs/19/views-overview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.1. 개요 {#VIEWS-OVERVIEW}

[표 53.1](#VIEW-TABLE)에는 시스템 뷰가 나열되어 있습니다. 각 카탈로그에 대한 더 자세한 문서는 아래에 이어집니다. 따로 언급한 경우를 제외하고 여기에서 설명하는 모든 뷰는 읽기 전용입니다.

<a id="VIEW-TABLE"></a>**표 53.1. 시스템 뷰**

| 뷰 이름 | 용도 |
| --- | --- |
| [`pg_aios`](view-pg-aios.md) | 사용 중인 비동기 IO 핸들 |
| [`pg_available_extensions`](view-pg-available-extensions.md) | 사용 가능한 확장 |
| [`pg_available_extension_versions`](view-pg-available-extension-versions.md) | 사용 가능한 확장의 버전 |
| [`pg_backend_memory_contexts`](view-pg-backend-memory-contexts.md) | 백엔드 메모리 컨텍스트 |
| [`pg_config`](view-pg-config.md) | 컴파일 시점 구성 매개변수 |
| [`pg_cursors`](view-pg-cursors.md) | 열린 커서 |
| [`pg_dsm_registry_allocations`](view-pg-dsm-registry-allocations.md) | DSM 레지스트리에서 추적하는 공유 메모리 할당 |
| [`pg_file_settings`](view-pg-file-settings.md) | 구성 파일 내용의 요약 |
| [`pg_group`](view-pg-group.md) | 데이터베이스 사용자 그룹 |
| [`pg_hba_file_rules`](view-pg-hba-file-rules.md) | 클라이언트 인증 구성 파일 내용의 요약 |
| [`pg_ident_file_mappings`](view-pg-ident-file-mappings.md) | 클라이언트 사용자 이름 매핑 구성 파일 내용의 요약 |
| [`pg_indexes`](view-pg-indexes.md) | 인덱스 |
| [`pg_locks`](view-pg-locks.md) | 현재 유지되거나 대기 중인 잠금 |
| [`pg_matviews`](view-pg-matviews.md) | 구체화된 뷰 |
| [`pg_policies`](view-pg-policies.md) | 정책 |
| [`pg_prepared_statements`](view-pg-prepared-statements.md) | 준비된 문 |
| [`pg_prepared_xacts`](view-pg-prepared-xacts.md) | 준비된 트랜잭션 |
| [`pg_publication_sequences`](view-pg-publication-sequences.md) | 발행과 그에 연관된 시퀀스의 정보 |
| [`pg_publication_tables`](view-pg-publication-tables.md) | 발행과 그에 연관된 테이블의 정보 |
| [`pg_replication_origin_status`](view-pg-replication-origin-status.md) | 복제 진행 상황을 포함한 복제 출처에 관한 정보 |
| [`pg_replication_slots`](view-pg-replication-slots.md) | 복제 슬롯 정보 |
| [`pg_roles`](view-pg-roles.md) | 데이터베이스 역할 |
| [`pg_rules`](view-pg-rules.md) | 규칙 |
| [`pg_seclabels`](view-pg-seclabels.md) | 보안 레이블 |
| [`pg_sequences`](view-pg-sequences.md) | 시퀀스 |
| [`pg_settings`](view-pg-settings.md) | 매개변수 설정 |
| [`pg_shadow`](view-pg-shadow.md) | 데이터베이스 사용자 |
| [`pg_shmem_allocations`](view-pg-shmem-allocations.md) | 공유 메모리 할당 |
| [`pg_shmem_allocations_numa`](view-pg-shmem-allocations-numa.md) | 공유 메모리 할당에 대한 NUMA 노드 매핑 |
| [`pg_stats`](view-pg-stats.md) | 플래너 통계 |
| [`pg_stats_ext`](view-pg-stats-ext.md) | 확장된 플래너 통계 |
| [`pg_stats_ext_exprs`](view-pg-stats-ext-exprs.md) | 표현식에 대한 확장된 플래너 통계 |
| [`pg_tables`](view-pg-tables.md) | 테이블 |
| [`pg_timezone_abbrevs`](view-pg-timezone-abbrevs.md) | 시간대 약어 |
| [`pg_timezone_names`](view-pg-timezone-names.md) | 시간대 이름 |
| [`pg_user`](view-pg-user.md) | 데이터베이스 사용자 |
| [`pg_user_mappings`](view-pg-user-mappings.md) | 사용자 매핑 |
| [`pg_views`](view-pg-views.md) | 뷰 |
| [`pg_wait_events`](view-pg-wait-events.md) | 대기 이벤트 |
