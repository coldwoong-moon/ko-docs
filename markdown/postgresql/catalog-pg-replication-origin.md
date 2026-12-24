<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-replication-origin.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.44. `pg_replication_origin` {#CATALOG-PG-REPLICATION-ORIGIN}

`pg_replication_origin` 카탈로그에는 생성된 모든 복제 원점이 들어 있습니다. 복제 원점에 대한 자세한 내용은 [48장](https://www.postgresql.org/docs/19/replication-origins.html)을 참고하세요.

대부분의 시스템 카탈로그와 달리 `pg_replication_origin`은 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_replication_origin` 사본이 하나만 있습니다.

**표 52.44. `pg_replication_origin` 열**

| 열 타입<br>설명 |
| --- |
| `roident oid`<br>클러스터 전체에서 고유한 복제 원점 식별자입니다. 결코 시스템 밖으로 나가서는 안 됩니다. |
| `roname text`<br>사용자가 정의한, 복제 원점의 외부 이름입니다. |
