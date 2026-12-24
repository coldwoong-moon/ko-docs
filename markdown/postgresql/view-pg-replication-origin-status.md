<!-- 원문: https://www.postgresql.org/docs/19/view-pg-replication-origin-status.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 53.21. `pg_replication_origin_status` {#VIEW-PG-REPLICATION-ORIGIN-STATUS}

`pg_replication_origin_status` 뷰에는 특정 오리진에 대한 재생이 얼마나 진행되었는지에 관한 정보가 들어 있습니다. 복제 오리진에 관한 자세한 내용은 [48장](https://www.postgresql.org/docs/19/replication-origins.html)을 참고하세요.

**표 53.21. `pg_replication_origin_status` 열**

| 열 타입<br>설명 |
| --- |
| `local_id oid` ([`pg_replication_origin`](https://www.postgresql.org/docs/19/catalog-pg-replication-origin.html).`roident` 참조)<br>내부 노드 식별자입니다 |
| `external_id text` ([`pg_replication_origin`](https://www.postgresql.org/docs/19/catalog-pg-replication-origin.html).`roname` 참조)<br>외부 노드 식별자입니다 |
| `remote_lsn pg_lsn`<br>데이터가 복제된 지점까지의 오리진 노드 LSN입니다. |
| `local_lsn pg_lsn`<br>`remote_lsn`이 복제된 이 노드의 LSN입니다. 비동기 커밋을 사용할 때 데이터를 디스크에 영구 저장하기 전에 커밋 레코드를 플러시하는 데 사용됩니다. |
