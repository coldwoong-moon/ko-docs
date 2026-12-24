<!-- 원문: https://www.postgresql.org/docs/19/sql-altersubscription.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER SUBSCRIPTION {#SQL-ALTERSUBSCRIPTION}

ALTER SUBSCRIPTION: 구독의 정의를 변경합니다

## 개요

```text
ALTER SUBSCRIPTION name SERVER server_name
ALTER SUBSCRIPTION name CONNECTION 'conninfo'
ALTER SUBSCRIPTION name SET PUBLICATION publication_name [, ...] [ WITH ( publication_option [= value] [, ... ] ) ]
ALTER SUBSCRIPTION name ADD PUBLICATION publication_name [, ...] [ WITH ( publication_option [= value] [, ... ] ) ]
ALTER SUBSCRIPTION name DROP PUBLICATION publication_name [, ...] [ WITH ( publication_option [= value] [, ... ] ) ]
ALTER SUBSCRIPTION name REFRESH PUBLICATION [ WITH ( refresh_option [= value] [, ... ] ) ]
ALTER SUBSCRIPTION name REFRESH SEQUENCES
ALTER SUBSCRIPTION name ENABLE
ALTER SUBSCRIPTION name DISABLE
ALTER SUBSCRIPTION name SET ( subscription_parameter [= value] [, ... ] )
ALTER SUBSCRIPTION name SKIP ( skip_option = value )
ALTER SUBSCRIPTION name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER SUBSCRIPTION name RENAME TO new_name
```

## 설명

`ALTER SUBSCRIPTION`은 [CREATE SUBSCRIPTION](sql-createsubscription.md)에서 지정할 수 있는 대부분의 구독 속성을 변경할 수 있습니다.

`ALTER SUBSCRIPTION`을 사용하려면 구독을 소유해야 합니다. 구독의 이름을 바꾸거나 소유자를 변경하려면 데이터베이스에 대한 `CREATE` 권한이 있어야 합니다. 또한 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 합니다. 구독에 `password_required=false`가 설정되어 있으면 슈퍼유저만 구독을 수정할 수 있습니다.

발행물을 새로 고칠 때 더 이상 발행물의 일부가 아닌 릴레이션을 제거하며, 테이블 동기화 슬롯이 있으면 그것도 제거합니다. 원격 호스트에서 구독에 할당된 자원이 해제되도록 이 슬롯들을 제거해야 합니다. 네트워크 단절이나 그 밖의 오류로 PostgreSQL이 슬롯을 제거하지 못하면 오류가 보고됩니다. 이 상황에서 계속 진행하려면 작업을 다시 시도하거나, [DROP SUBSCRIPTION](sql-dropsubscription.md)에 설명된 대로 슬롯을 구독에서 분리하고 구독을 삭제해야 합니다.

`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`, `refresh` 옵션이 `true`인 `ALTER SUBSCRIPTION ... {SET|ADD|DROP} PUBLICATION ...`, `ALTER SUBSCRIPTION ... SET (failover = true|false)`, `ALTER SUBSCRIPTION ... SET (two_phase = false)` 명령은 트랜잭션 블록 안에서 실행할 수 없습니다.

`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`과 `refresh` 옵션이 `true`인 `ALTER SUBSCRIPTION ... {SET|ADD|DROP} PUBLICATION ...` 명령은, 구독에 [`two_phase`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-TWO-PHASE) 커밋이 활성화되어 있으면 [`copy_data`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-COPY-DATA)가 `false`가 아닌 한 실행할 수 없습니다. 실제 2단계 상태를 알려면 [`pg_subscription`](https://www.postgresql.org/docs/19/catalog-pg-subscription.html)의 `subtwophasestate` 열을 참고하세요.

## 매개변수

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-NAME"></a>`name`
:   속성을 변경할 구독의 이름입니다.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-SERVER"></a>`SERVER server_name`
:   이 절은 [CREATE SUBSCRIPTION](sql-createsubscription.md)으로 처음 설정한 외부 서버나 연결 문자열을 외부 서버 `server_name`으로 대체합니다.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-CONNECTION"></a>`CONNECTION 'conninfo'`
:   이 절은 [CREATE SUBSCRIPTION](sql-createsubscription.md)으로 처음 설정한 외부 서버나 연결 문자열을 연결 문자열 `conninfo`로 대체합니다.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-SETADDDROP-PUBLICATION"></a>`SET PUBLICATION publication_name`
`ADD PUBLICATION publication_name`
`DROP PUBLICATION publication_name`
:   이 형식들은 구독한 발행물의 목록을 변경합니다. `SET`은 발행물의 전체 목록을 새 목록으로 대체하고, `ADD`는 발행물 목록에 발행물을 추가하며, `DROP`은 발행물 목록에서 발행물을 제거합니다. 사용자가 나중에 추가할 수 있도록 `ADD`와 `SET` 변형에서 존재하지 않는 발행물을 지정하는 것이 허용됩니다. 자세한 정보는 [CREATE SUBSCRIPTION](sql-createsubscription.md)을 참고하세요. 기본적으로 이 명령은 `REFRESH PUBLICATION`처럼 동작하기도 합니다.

    `publication_option`은 이 작업의 추가 옵션을 지정합니다. 지원되는 옵션은 다음과 같습니다.

    `refresh` (`boolean`)
    :   `false`이면 명령이 테이블과 시퀀스 정보를 새로 고치려고 하지 않습니다. 그러면 `REFRESH PUBLICATION`을 따로 실행해야 합니다. 기본값은 `true`입니다.

    또한 암시적인 새로 고침 작업을 제어하기 위해 `REFRESH PUBLICATION`에서 설명하는 옵션을 지정할 수 있습니다.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-PUBLICATION"></a>`REFRESH PUBLICATION`
:   누락된 테이블과 시퀀스 정보를 발행자에서 가져옵니다. 그러면 [`CREATE SUBSCRIPTION`](sql-createsubscription.md)이나 마지막 `REFRESH PUBLICATION` 호출 이후 구독한 발행물에 추가된 테이블의 복제가 시작됩니다.

    시스템 카탈로그 [pg_subscription_rel](https://www.postgresql.org/docs/19/catalog-pg-subscription-rel.html)이, 구독에 알려져 있으며 여전히 발행물의 일부인 모든 테이블과 시퀀스를 기록하도록 갱신됩니다.

    `refresh_option`은 새로 고침 작업의 추가 옵션을 지정합니다. 지원되는 옵션은 다음과 같습니다.

    `copy_data` (`boolean`)
    :   복제가 시작될 때, 구독하는 발행물에 있는 테이블의 기존 데이터를 복사하고 시퀀스를 동기화할지 지정합니다. 기본값은 `true`입니다.

        이전에 구독한 테이블은, 그 후에 테이블의 행 필터 `WHERE` 절이 수정되었더라도 복사하지 않습니다.

        이전에 구독한 시퀀스는 다시 동기화하지 않습니다. 그렇게 하려면 [`ALTER SUBSCRIPTION ... REFRESH SEQUENCES`](#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-SEQUENCES)를 사용하세요.

        `copy_data = true`일 때 발생할 수 있는, 발행자와 구독자 사이의 시퀀스 정의 차이에 관한 경고를 처리하는 방법에 대한 권장 사항은 [29.7.1절](logical-replication-sequences.md#SEQUENCE-DEFINITION-MISMATCHES)을 참고하세요.

        `copy_data = true`가 [`origin`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-ORIGIN) 매개변수와 어떻게 상호작용할 수 있는지에 관한 자세한 내용은 [참고](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-NOTES)를 참고하세요.

        기존 데이터를 바이너리 형식으로 복사하는 것에 관한 자세한 내용은 `CREATE SUBSCRIPTION`의 [`binary`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-BINARY) 매개변수를 참고하세요.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-SEQUENCES"></a>`REFRESH SEQUENCES`
:   시퀀스 데이터를 발행자와 다시 동기화합니다. 구독의 시퀀스 집합을 발행물과 동기화하는(새 시퀀스를 추가하고 삭제된 시퀀스를 제거하는) [`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`](#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-PUBLICATION)과 달리, `REFRESH SEQUENCES`는 어떤 시퀀스를 구독하는지는 변경하지 않고 현재 구독 중인 모든 시퀀스의 시퀀스 데이터를 다시 동기화합니다. 발행물의 시퀀스 집합이 변경되었으면 먼저 `REFRESH PUBLICATION`을 실행하세요.

    !!! note "Note"

        시퀀스 복제를 사용하려면 발행자가 PostgreSQL 19 이상을 실행하고 있어야 합니다.

    발행자와 구독자 사이의 시퀀스 정의 차이에 관한 경고를 처리하는 방법에 대한 권장 사항은 [29.7.1절](logical-replication-sequences.md#SEQUENCE-DEFINITION-MISMATCHES)을 참고하세요.

    동기화되지 않은 시퀀스를 식별하고 처리하는 방법에 대한 권장 사항은 [29.7.2절](logical-replication-sequences.md#SEQUENCES-OUT-OF-SYNC)을 참고하세요.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-ENABLE"></a>`ENABLE`
:   이전에 비활성화된 구독을 활성화하고, 트랜잭션이 끝날 때 논리적 복제 워커를 시작합니다.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-DISABLE"></a>`DISABLE`
:   실행 중인 구독을 비활성화하고, 트랜잭션이 끝날 때 논리적 복제 워커를 중지합니다.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-SET"></a>`SET ( subscription_parameter [= value] [, ... ] )`
:   이 절은 [CREATE SUBSCRIPTION](sql-createsubscription.md)으로 처음 설정한 매개변수를 변경합니다. 자세한 정보는 그 페이지를 참고하세요. 변경할 수 있는 매개변수는 [`slot_name`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-SLOT-NAME), [`synchronous_commit`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-SYNCHRONOUS-COMMIT), [`binary`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-BINARY), [`streaming`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-STREAMING), [`disable_on_error`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-DISABLE-ON-ERROR), [`password_required`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-PASSWORD-REQUIRED), [`run_as_owner`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-RUN-AS-OWNER), [`origin`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-ORIGIN), [`failover`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-FAILOVER), [`two_phase`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-TWO-PHASE), [`retain_dead_tuples`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-RETAIN-DEAD-TUPLES), [`max_retention_duration`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-MAX-RETENTION-DURATION), [`wal_receiver_timeout`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-WAL-RECEIVER-TIMEOUT)입니다. 슈퍼유저만 `password_required = false`를 설정할 수 있습니다.

    [`slot_name`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-SLOT-NAME)를 변경할 때, 이름을 지정한 슬롯의 `failover`와 `two_phase` 속성값이 구독에 지정한 대응하는 [`failover`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-FAILOVER)와 [`two_phase`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-TWO-PHASE) 매개변수와 다를 수 있습니다. 슬롯을 만들 때 슬롯 속성 `failover`와 `two_phase`가 구독의 대응하는 매개변수와 일치하도록 하세요. 그렇지 않으면 발행자의 슬롯이 이 구독 옵션이 나타내는 것과 다르게 동작할 수 있습니다. 예를 들어 구독의 [`failover`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-FAILOVER) 옵션이 비활성화되어 있는데도 발행자의 슬롯이 대기 서버로 동기화되거나, 구독의 [`failover`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-FAILOVER) 옵션이 활성화되어 있는데도 동기화가 비활성화되어 있을 수 있습니다.

    [`failover`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-FAILOVER), [`two_phase`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-TWO-PHASE), [`retain_dead_tuples`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-RETAIN-DEAD-TUPLES) 매개변수는 구독이 비활성화되어 있을 때만 변경할 수 있습니다.

    [`two_phase`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-TWO-PHASE)를 `true`에서 `false`로 변경할 때, (`two_phase` 매개변수가 아직 `true`였을 때) 논리적 복제 워커가 준비한 트랜잭션이 발견되면 백엔드 프로세스가 오류를 보고합니다. 발행자 노드에서 준비된 트랜잭션을 해결하거나, 구독자에서 수동으로 롤백한 다음 다시 시도할 수 있습니다. 특정 구독에 해당하는 논리적 복제 워커가 준비한 트랜잭션의 패턴은 "`pg_gid_%u_%u`"(매개변수: 구독 `oid`, 원격 트랜잭션 ID `xid`)입니다. 그러한 트랜잭션을 수동으로 해결하려면 이름에 해당 구독 ID가 들어 있는 준비된 트랜잭션을 모두 롤백해야 합니다. 애플리케이션은 [`pg_prepared_xacts`](https://www.postgresql.org/docs/19/view-pg-prepared-xacts.html)를 확인하여 해당하는 준비된 트랜잭션을 찾을 수 있습니다. `two_phase` 옵션을 `true`에서 `false`로 변경한 후에는 트랜잭션이 커밋될 때 발행자가 트랜잭션을 다시 복제합니다.

    [`retain_dead_tuples`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-RETAIN-DEAD-TUPLES) 옵션을 `false`로 변경하고 이 옵션이 활성화된 다른 구독이 없으면, 충돌 감지를 위해 죽은 튜플을 보존하려고 만든 이름이 "`pg_conflict_detection`"인 복제 슬롯이 삭제됩니다.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-SKIP"></a>`SKIP ( skip_option = value )`
:   원격 트랜잭션의 모든 변경을 적용하지 않고 건너뜁니다. 들어오는 데이터가 제약 조건을 위반하면 논리적 복제는 문제가 해결될 때까지 중지됩니다. `ALTER SUBSCRIPTION ... SKIP` 명령을 사용하면 논리적 복제 워커가 그 트랜잭션 안의 모든 데이터 수정 변경을 건너뜁니다. 이 옵션은 구독자에서 [`two_phase`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-TWO-PHASE)를 활성화하여 이미 준비된 트랜잭션에는 영향을 주지 않습니다. 논리적 복제 워커가 트랜잭션을 성공적으로 건너뛰거나 트랜잭션을 완료하면 (`pg_subscription.subskiplsn`에 저장된) LSN이 지워집니다. 논리적 복제 충돌에 관한 자세한 내용은 [29.8절](logical-replication-conflicts.md)을 참고하세요.

    `skip_option`은 이 작업의 옵션을 지정합니다. 지원되는 옵션은 다음과 같습니다.

    `lsn` (`pg_lsn`)
    :   논리적 복제 워커가 변경을 건너뛸 원격 트랜잭션의 종료 LSN을 지정합니다. 종료 LSN은 트랜잭션이 커밋되거나 준비되는 LSN입니다. 개별 하위 트랜잭션을 건너뛰는 것은 지원되지 않습니다. `NONE`으로 설정하면 LSN이 재설정됩니다.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-NEW-OWNER"></a>`new_owner`
:   구독의 새 소유자의 사용자 이름입니다.

<a id="SQL-ALTERSUBSCRIPTION-PARAMS-NEW-NAME"></a>`new_name`
:   구독의 새 이름입니다.

`boolean` 타입의 매개변수를 지정할 때 `= value` 부분은 생략할 수 있으며, 이는 `TRUE`를 지정하는 것과 동등합니다.

## 예제

구독이 구독하는 발행물을 `insert_only`로 변경합니다.

```sql
ALTER SUBSCRIPTION mysub SET PUBLICATION insert_only;
```

구독을 비활성화(중지)합니다.

```sql
ALTER SUBSCRIPTION mysub DISABLE;
```

## 호환성

`ALTER SUBSCRIPTION`은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE SUBSCRIPTION](sql-createsubscription.md)
-   [DROP SUBSCRIPTION](sql-dropsubscription.md)
-   [CREATE PUBLICATION](sql-createpublication.md)
-   [ALTER PUBLICATION](sql-alterpublication.md)
