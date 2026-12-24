<!-- 원문: https://www.postgresql.org/docs/19/views.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53장. 시스템 뷰 {#VIEWS}

시스템 카탈로그 외에도 PostgreSQL은 여러 내장 뷰를 제공합니다. 일부 시스템 뷰는 시스템 카탈로그에 대해 흔히 사용하는 쿼리에 편리하게 접근할 수 있게 해 줍니다. 다른 뷰는 서버 내부 상태에 접근할 수 있게 해 줍니다.

정보 스키마([35장](information-schema.md))는 시스템 뷰의 기능과 겹치는 대체 뷰 집합을 제공합니다. 정보 스키마는 SQL 표준이고 여기에서 설명하는 뷰는 PostgreSQL에 고유한 것이므로, 정보 스키마가 필요한 모든 정보를 제공한다면 보통 정보 스키마를 사용하는 것이 더 좋습니다.

[표 53.1](views-overview.md#VIEW-TABLE)에는 여기에서 설명하는 시스템 뷰가 나열되어 있습니다. 각 뷰에 대한 더 자세한 문서는 아래에 이어집니다. 누적된 통계에 접근할 수 있게 해 주는 추가 뷰도 있으며, 이들은 [표 27.2](monitoring-stats.md#MONITORING-STATS-VIEWS-TABLE)에 설명되어 있습니다.

**목차**

-   [53.1. 개요](views-overview.md)
-   [53.2. `pg_aios`](https://www.postgresql.org/docs/19/view-pg-aios.html)
-   [53.3. `pg_available_extensions`](view-pg-available-extensions.md)
-   [53.4. `pg_available_extension_versions`](https://www.postgresql.org/docs/19/view-pg-available-extension-versions.html)
-   [53.5. `pg_backend_memory_contexts`](view-pg-backend-memory-contexts.md)
-   [53.6. `pg_config`](https://www.postgresql.org/docs/19/view-pg-config.html)
-   [53.7. `pg_cursors`](view-pg-cursors.md)
-   [53.8. `pg_dsm_registry_allocations`](https://www.postgresql.org/docs/19/view-pg-dsm-registry-allocations.html)
-   [53.9. `pg_file_settings`](view-pg-file-settings.md)
-   [53.10. `pg_group`](https://www.postgresql.org/docs/19/view-pg-group.html)
-   [53.11. `pg_hba_file_rules`](view-pg-hba-file-rules.md)
-   [53.12. `pg_ident_file_mappings`](https://www.postgresql.org/docs/19/view-pg-ident-file-mappings.html)
-   [53.13. `pg_indexes`](view-pg-indexes.md)
-   [53.14. `pg_locks`](view-pg-locks.md)
-   [53.15. `pg_matviews`](view-pg-matviews.md)
-   [53.16. `pg_policies`](view-pg-policies.md)
-   [53.17. `pg_prepared_statements`](view-pg-prepared-statements.md)
-   [53.18. `pg_prepared_xacts`](view-pg-prepared-xacts.md)
-   [53.19. `pg_publication_sequences`](https://www.postgresql.org/docs/19/view-pg-publication-sequences.html)
-   [53.20. `pg_publication_tables`](https://www.postgresql.org/docs/19/view-pg-publication-tables.html)
-   [53.21. `pg_replication_origin_status`](https://www.postgresql.org/docs/19/view-pg-replication-origin-status.html)
-   [53.22. `pg_replication_slots`](view-pg-replication-slots.md)
-   [53.23. `pg_roles`](view-pg-roles.md)
-   [53.24. `pg_rules`](view-pg-rules.md)
-   [53.25. `pg_seclabels`](https://www.postgresql.org/docs/19/view-pg-seclabels.html)
-   [53.26. `pg_sequences`](view-pg-sequences.md)
-   [53.27. `pg_settings`](view-pg-settings.md)
-   [53.28. `pg_shadow`](https://www.postgresql.org/docs/19/view-pg-shadow.html)
-   [53.29. `pg_shmem_allocations`](view-pg-shmem-allocations.md)
-   [53.30. `pg_shmem_allocations_numa`](https://www.postgresql.org/docs/19/view-pg-shmem-allocations-numa.html)
-   [53.31. `pg_stats`](view-pg-stats.md)
-   [53.32. `pg_stats_ext`](https://www.postgresql.org/docs/19/view-pg-stats-ext.html)
-   [53.33. `pg_stats_ext_exprs`](https://www.postgresql.org/docs/19/view-pg-stats-ext-exprs.html)
-   [53.34. `pg_tables`](view-pg-tables.md)
-   [53.35. `pg_timezone_abbrevs`](https://www.postgresql.org/docs/19/view-pg-timezone-abbrevs.html)
-   [53.36. `pg_timezone_names`](view-pg-timezone-names.md)
-   [53.37. `pg_user`](view-pg-user.md)
-   [53.38. `pg_user_mappings`](https://www.postgresql.org/docs/19/view-pg-user-mappings.html)
-   [53.39. `pg_views`](view-pg-views.md)
-   [53.40. `pg_wait_events`](https://www.postgresql.org/docs/19/view-pg-wait-events.html)
