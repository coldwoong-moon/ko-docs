<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-subscription.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.54. `pg_subscription` {#CATALOG-PG-SUBSCRIPTION}

`pg_subscription` 카탈로그에는 존재하는 모든 논리적 복제 구독이 들어 있습니다. 논리적 복제에 대한 자세한 내용은 [29장](logical-replication.md)을 참고하세요.

대부분의 시스템 카탈로그와 달리 `pg_subscription`은 클러스터의 모든 데이터베이스가 공유합니다. 데이터베이스마다 하나씩이 아니라 클러스터마다 `pg_subscription` 사본이 하나만 있습니다.

`subconninfo` 열에는 평문 비밀번호가 들어 있을 수 있으므로 일반 사용자의 접근 권한이 취소되어 있습니다.

**표 52.54. `pg_subscription` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `subdbid oid` ([`pg_database`](catalog-pg-database.md).`oid` 참조)<br>구독이 있는 데이터베이스의 OID입니다 |
| `subskiplsn pg_lsn`<br>유효한 LSN이면 변경 사항을 건너뛸 트랜잭션의 종료 LSN이고, 그렇지 않으면 `0/0000000`입니다. |
| `subname name`<br>구독의 이름입니다. |
| `subowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>구독의 소유자입니다 |
| `subenabled bool`<br>true이면 구독이 활성화되어 있으며 복제 중이어야 합니다 |
| `subbinary bool`<br>true이면 구독은 발행자에게 데이터를 이진 형식으로 보내도록 요청합니다 |
| `substream char`<br>진행 중인 트랜잭션의 스트리밍을 처리하는 방법을 제어합니다. `f` = 진행 중인 트랜잭션의 스트리밍을 허용하지 않음, `t` = 진행 중인 트랜잭션의 변경 사항을 디스크에 내려 두었다가 트랜잭션이 발행자에서 커밋되고 구독자가 이를 받은 후 한꺼번에 적용, `p` = 병렬 적용 워커를 사용할 수 있으면 이를 사용하여 변경 사항을 직접 적용(사용할 수 있는 워커가 없으면 `t`와 같음)입니다 |
| `subtwophasestate char`<br>2단계 모드의 상태 코드입니다. `d` = 비활성화됨, `p` = 활성화 대기 중, `e` = 활성화됨입니다 |
| `subdisableonerr bool`<br>true이면 구독의 워커 중 하나가 오류를 감지할 때 구독이 비활성화됩니다 |
| `subpasswordrequired bool`<br>true이면 구독은 인증을 위해 비밀번호를 지정해야 합니다 |
| `subrunasowner bool`<br>true이면 구독은 구독 소유자의 권한으로 실행됩니다 |
| `subfailover bool`<br>true이면 업스트림 데이터베이스의 연결된 복제 슬롯(즉 주 슬롯과 테이블 동기화 슬롯)을 대기 서버에 동기화할 수 있습니다 |
| `subretaindeadtuples bool`<br>true이면 [update_deleted](logical-replication-conflicts.md#CONFLICT-UPDATE-DELETED) 감지가 활성화되고, 충돌 감지에 유용한 구독자의 정보(예: 죽은 튜플, 커밋 타임스탬프, 원점)가 유지됩니다. |
| `submaxretention int4`<br>충돌 감지에 유용한 정보(예: 죽은 튜플, 커밋 타임스탬프, 원점)를 유지할 수 있는 최대 기간(밀리초)입니다. |
| `subretentionactive bool`<br>충돌 감지에 유용한 정보(예: 죽은 튜플, 커밋 타임스탬프, 원점)의 유지 상태입니다. [`retain_dead_tuples`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-RETAIN-DEAD-TUPLES)가 활성화되어 있고, [`max_retention_duration`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-MAX-RETENTION-DURATION)이 정의된 경우 유지 기간이 이를 초과하지 않았으면 true입니다. |
| `subserver oid` ([`pg_foreign_server`](catalog-pg-foreign-server.md).`oid` 참조)<br>연결 문자열에 사용할 외부 서버입니다. `subconninfo`가 null이 아니면 0입니다. |
| `subconninfo text`<br>업스트림 데이터베이스에 대한 연결 문자열입니다. `subserver`가 0이 아니면 `NULL`입니다. |
| `subslotname name`<br>업스트림 데이터베이스에 있는 복제 슬롯의 이름입니다(로컬 복제 원점 이름으로도 사용됨). null은 `NONE`을 나타냅니다 |
| `subsynccommit text`<br>구독의 워커가 사용할 `synchronous_commit` 설정입니다 |
| `subwalrcvtimeout text`<br>구독의 워커가 사용할 `wal_receiver_timeout` 설정입니다 |
| `subpublications text[]`<br>구독하는 발행 이름의 배열입니다. 업스트림 데이터베이스에 정의된 발행을 참조합니다. 발행에 대한 자세한 내용은 [29.1절](logical-replication-publication.md)을 참고하세요. |
| `suborigin text`<br>원점 값은 `none` 또는 `any`여야 합니다. 기본값은 `any`입니다. `none`이면 구독은 발행자에게 원점이 없는 변경 사항만 보내도록 요청합니다. `any`이면 발행자는 원점과 관계없이 변경 사항을 보냅니다. |
