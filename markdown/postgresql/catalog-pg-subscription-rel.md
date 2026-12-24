<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-subscription-rel.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.55. `pg_subscription_rel` {#CATALOG-PG-SUBSCRIPTION-REL}

`pg_subscription_rel` 카탈로그는 각 구독에 대해 복제되는 각 테이블과 시퀀스의 상태를 저장합니다. 이는 다대다 매핑입니다.

이 카탈로그에는 [`CREATE SUBSCRIPTION`](sql-createsubscription.md), [`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-PUBLICATION), [`ALTER SUBSCRIPTION ... REFRESH SEQUENCES`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-SEQUENCES) 중 하나를 실행한 후 구독이 알고 있는 테이블과 시퀀스가 들어 있습니다.

**표 52.55. `pg_subscription_rel` 열**

| 열 타입<br>설명 |
| --- |
| `srsubid oid` ([`pg_subscription`](catalog-pg-subscription.md).`oid` 참조)<br>구독에 대한 참조입니다 |
| `srrelid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>테이블 또는 시퀀스에 대한 참조입니다 |
| `srsubstate char`<br>테이블 또는 시퀀스의 상태 코드입니다.<br>테이블의 상태 코드입니다. `i` = 초기화, `d` = 데이터 복사 중, `f` = 테이블 복사 완료, `s` = 동기화됨, `r` = 준비됨(일반 복제)입니다<br>시퀀스의 상태 코드입니다. `i` = 초기화, `r` = 준비됨입니다 |
| `srsublsn pg_lsn`<br>`s` 또는 `r` 상태일 때 동기화 조율에 사용되는 상태 변경의 원격 LSN이고, 그렇지 않으면 null입니다. 시퀀스의 경우에는 대신 마지막 동기화 시점의 발행자 시퀀스 페이지 LSN을 담으며, 테이블의 경우처럼 복제 진행 상황을 추적하지 않습니다. 동기화되지 않은 시퀀스를 감지하는 데 이를 사용하는 방법은 [29.7.2절](logical-replication-sequences.md#SEQUENCES-OUT-OF-SYNC)을 참고하세요. |
