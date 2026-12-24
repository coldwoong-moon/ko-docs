<!-- 원문: https://www.postgresql.org/docs/19/sql-createsubscription.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE SUBSCRIPTION {#SQL-CREATESUBSCRIPTION}

CREATE SUBSCRIPTION: 새 구독을 정의합니다

## 개요

```text
CREATE SUBSCRIPTION subscription_name
    { SERVER server_name | CONNECTION 'conninfo' }
    PUBLICATION publication_name [, ...]
    [ WITH ( subscription_parameter [= value] [, ... ] ) ]
```

## 설명

`CREATE SUBSCRIPTION`은 새 논리적 복제 구독을 추가합니다. 구독을 만든 사용자가 구독의 소유자가 됩니다. 구독 이름은 현재 데이터베이스에 있는 기존의 모든 구독 이름과 달라야 합니다.

구독은 발행자에 대한 복제 연결을 나타냅니다. 따라서 이 명령은 로컬 카탈로그에 정의를 추가할 뿐만 아니라 보통 발행자에 복제 슬롯도 만듭니다.

구독이 처음부터 비활성화되어 있지 않는 한, 이 명령을 실행한 트랜잭션이 커밋될 때 새 구독의 데이터를 복제하기 위해 논리적 복제 워커가 시작됩니다.

구독을 만들 수 있으려면 `pg_create_subscription` 역할의 권한과 현재 데이터베이스에 대한 `CREATE` 권한이 있어야 합니다.

구독과 논리적 복제 전반에 관한 추가 정보는 [29.2절](logical-replication-subscription.md)과 [29장](logical-replication.md)에 있습니다.

## 매개변수

<a id="SQL-CREATESUBSCRIPTION-PARAMS-NAME"></a>`subscription_name`
:   새 구독의 이름입니다.

<a id="SQL-CREATESUBSCRIPTION-PARAMS-SERVER"></a>`SERVER server_name`
:   연결에 사용할 외부 서버입니다. 서버의 외부 데이터 래퍼에 `connection_function`이 등록되어 있어야 하며, 서버에 구독 소유자의 사용자 매핑이 존재해야 합니다. 또한 구독 소유자는 `server_name`에 대한 `USAGE` 권한을 가지고 있어야 합니다.

<a id="SQL-CREATESUBSCRIPTION-PARAMS-CONNECTION"></a>`CONNECTION 'conninfo'`
:   발행자 데이터베이스에 연결하는 방법을 정의하는 libpq 연결 문자열입니다. 자세한 내용은 [32.1.1절](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)을 참고하세요.

<a id="SQL-CREATESUBSCRIPTION-PARAMS-PUBLICATION"></a>`PUBLICATION publication_name [, ...]`
:   구독할 발행자의 발행물 이름입니다.

<a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH"></a>`WITH ( subscription_parameter [= value] [, ... ] )`
:   이 절은 구독의 선택적 매개변수를 지정합니다.

    다음 매개변수는 구독을 만드는 동안 일어나는 일을 제어합니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-CONNECT"></a>`connect` (`boolean`)
    :   `CREATE SUBSCRIPTION` 명령이 발행자에 연결할지 여부를 지정합니다. 기본값은 `true`입니다. 이를 `false`로 설정하면 `create_slot`, `enabled`, `copy_data`의 값이 강제로 `false`가 됩니다. (`connect`를 `false`로 설정하면서 `create_slot`, `enabled`, `copy_data`를 `true`로 설정할 수는 없습니다.)

        이 옵션이 `false`이면 연결을 하지 않으므로 어떤 테이블과 시퀀스도 구독하지 않습니다. 복제를 시작하려면 복제 슬롯을 수동으로 만들고, 필요하면 장애 조치를 활성화하고, 구독을 활성화하고, 구독을 새로 고쳐야 합니다. 예제는 [29.2.3절](logical-replication-subscription.md#LOGICAL-REPLICATION-SUBSCRIPTION-EXAMPLES-DEFERRED-SLOT)을 참고하세요.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-CREATE-SLOT"></a>`create_slot` (`boolean`)
    :   명령이 발행자에 복제 슬롯을 만들지 지정합니다. 기본값은 `true`입니다.

        `false`로 설정하면 다른 방법으로 발행자의 슬롯을 직접 만들어야 합니다. 예제는 [29.2.3절](logical-replication-subscription.md#LOGICAL-REPLICATION-SUBSCRIPTION-EXAMPLES-DEFERRED-SLOT)을 참고하세요.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-ENABLED"></a>`enabled` (`boolean`)
    :   구독이 활발하게 복제해야 하는지, 아니면 설정만 해 두고 아직 시작하지 않아야 하는지를 지정합니다. 기본값은 `true`입니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-SLOT-NAME"></a>`slot_name` (`string`)
    :   사용할 발행자의 복제 슬롯 이름입니다. 기본적으로 구독의 이름을 슬롯 이름으로 사용합니다. `pg_conflict_detection`은 충돌 감지용으로 예약되어 있으므로 이름으로 사용할 수 없습니다.

        `slot_name`을 `NONE`으로 설정하면 구독과 연관된 복제 슬롯이 없게 됩니다. 그러한 구독은 `enabled`와 `create_slot`도 모두 `false`로 설정해야 합니다. 나중에 복제 슬롯을 수동으로 만들려는 경우에 사용하세요. 예제는 [29.2.3절](logical-replication-subscription.md#LOGICAL-REPLICATION-SUBSCRIPTION-EXAMPLES-DEFERRED-SLOT)을 참고하세요.

        `slot_name`을 유효한 이름으로 설정하고 `create_slot`을 `false`로 설정하는 경우, 이름을 지정한 슬롯의 `failover` 속성값이 구독에 지정한 대응하는 `failover` 매개변수와 다를 수 있습니다. 항상 슬롯 속성 `failover`가 구독의 대응하는 매개변수와 일치하고, 그 반대도 마찬가지인지 확인하세요. 그렇지 않으면 발행자의 슬롯이 이 구독 옵션이 나타내는 것과 다르게 동작할 수 있습니다. 예를 들어 구독의 `failover` 옵션이 비활성화되어 있는데도 발행자의 슬롯이 대기 서버로 동기화되거나, 구독의 `failover` 옵션이 활성화되어 있는데도 동기화가 비활성화되어 있을 수 있습니다.

    다음 매개변수는 구독이 만들어진 후 구독의 복제 동작을 제어합니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-BINARY"></a>`binary` (`boolean`)
    :   구독이 발행자에게 데이터를 (텍스트가 아니라) 바이너리 형식으로 보내도록 요청할지 지정합니다. 기본값은 `false`입니다. 초기 테이블 동기화 복사(`copy_data` 참고)도 같은 형식을 사용합니다. 바이너리 형식은 텍스트 형식보다 빠를 수 있지만 머신 아키텍처와 PostgreSQL 버전 사이의 이식성이 떨어집니다. 바이너리 형식은 데이터 타입에 매우 의존적입니다. 예를 들어 `smallint` 열에서 `integer` 열로의 복사는 텍스트 형식에서는 잘 동작하지만 바이너리 형식에서는 허용되지 않습니다. 이 옵션을 활성화하더라도 바이너리 send 함수와 receive 함수가 있는 데이터 타입만 바이너리로 전송됩니다. 초기 동기화에서는 모든 데이터 타입에 바이너리 send 함수와 receive 함수가 있어야 하며, 그렇지 않으면 동기화가 실패한다는 점에 유의하세요(send/receive 함수에 관한 자세한 내용은 [CREATE TYPE](sql-createtype.md)를 참고하세요). 이 매개변수는 시퀀스에는 영향을 주지 않습니다.

        버전이 서로 다른 서버 사이에서 복제할 때, 발행자에는 어떤 데이터 타입의 바이너리 send 함수가 있지만 구독자에는 그 타입의 바이너리 receive 함수가 없을 수 있습니다. 그러한 경우 데이터 전송이 실패하므로 `binary` 옵션을 사용할 수 없습니다.

        발행자가 16 이전의 PostgreSQL 버전이면 `binary = true`이더라도 초기 테이블 동기화는 텍스트 형식을 사용합니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-COPY-DATA"></a>`copy_data` (`boolean`)
    :   복제가 시작될 때 구독하는 발행물에 이미 있는 데이터를 복사할지 지정합니다. 기본값은 `true`입니다.

        발행물에 `WHERE` 절이 들어 있으면 복사되는 데이터에 영향을 줍니다. 자세한 내용은 [참고](#SQL-CREATESUBSCRIPTION-NOTES)를 참고하세요.

        `copy_data = true`가 `origin` 매개변수와 어떻게 상호작용할 수 있는지에 관한 자세한 내용은 [참고](#SQL-CREATESUBSCRIPTION-NOTES)를 참고하세요.

        `copy_data = true`일 때 발생할 수 있는, 발행자와 구독자 사이의 시퀀스 정의 차이에 관한 경고를 처리하는 방법에 대한 권장 사항은 [29.7.1절](logical-replication-sequences.md#SEQUENCE-DEFINITION-MISMATCHES)을 참고하세요.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-STREAMING"></a>`streaming` (`enum`)
    :   이 구독에 대해 진행 중인 트랜잭션의 스트리밍을 활성화할지 지정합니다. 기본값은 `parallel`이며, 사용 가능한 병렬 적용 워커가 있으면 들어오는 변경을 그 가운데 하나를 통해 직접 적용한다는 뜻입니다. 스트리밍 트랜잭션을 처리할 수 있는 병렬 적용 워커가 없으면 변경을 임시 파일에 쓰고 트랜잭션이 커밋된 후에 적용합니다. 병렬 적용 워커에서 오류가 발생하면 원격 트랜잭션의 종료 LSN이 서버 로그에 보고되지 않을 수 있다는 점에 유의하세요. 이 매개변수는 시퀀스에는 영향을 주지 않습니다.

        !!! caution "Caution"

            발행자와 구독자의 스키마가 다르면 교착 상태가 발생할 위험이 있지만 그러한 경우는 드뭅니다. 적용 워커는 이러한 트랜잭션을 자동으로 재시도하는 기능을 갖추고 있습니다.

        `on`으로 설정하면 들어오는 변경을 임시 파일에 쓴 다음, 트랜잭션이 발행자에서 커밋되고 구독자가 그것을 받은 후에만 적용합니다.

        `off`로 설정하면 모든 트랜잭션이 발행자에서 완전히 디코딩된 다음에야 전체가 구독자로 전송됩니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-SYNCHRONOUS-COMMIT"></a>`synchronous_commit` (`enum`)
    :   이 매개변수의 값은 이 구독의 적용 워커 프로세스 안에서 [synchronous_commit](runtime-config-wal.md#GUC-SYNCHRONOUS-COMMIT) 설정을 재정의합니다. 기본값은 `off`입니다. 이 매개변수는 시퀀스에는 영향을 주지 않습니다.

        논리적 복제에는 `off`를 사용해도 안전합니다. 동기화가 빠져서 구독자가 트랜잭션을 잃더라도 발행자가 데이터를 다시 보냅니다.

        동기 논리적 복제를 수행할 때는 다른 설정이 적절할 수 있습니다. 논리적 복제 워커는 쓰기와 플러시의 위치를 발행자에 보고하며, 동기 복제를 사용할 때 발행자는 실제 플러시를 기다립니다. 이는 구독이 동기 복제에 사용될 때 구독자의 `synchronous_commit`을 `off`로 설정하면 발행자에서 `COMMIT`의 지연 시간이 늘어날 수 있다는 뜻입니다. 이 시나리오에서는 `synchronous_commit`을 `local` 이상으로 설정하는 것이 유리할 수 있습니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-TWO-PHASE"></a>`two_phase` (`boolean`)
    :   이 구독에 2단계 커밋을 활성화할지 지정합니다. 기본값은 `false`입니다. 이 매개변수는 시퀀스에는 영향을 주지 않습니다.

        2단계 커밋을 활성화하면 준비된 트랜잭션이 `PREPARE TRANSACTION` 시점에 구독자로 전송되며, 구독자에서도 2단계 트랜잭션으로 처리됩니다. 그렇지 않으면 준비된 트랜잭션은 커밋될 때에만 구독자로 전송되고, 구독자가 즉시 처리합니다.

        2단계 커밋의 구현에서는 복제가 초기 테이블 동기화 단계를 성공적으로 마쳐야 합니다. 따라서 구독에 `two_phase`를 활성화하더라도 초기화 단계가 완료될 때까지 내부 2단계 상태는 일시적으로 "보류 중"으로 남습니다. 실제 2단계 상태를 알려면 [`pg_subscription`](https://www.postgresql.org/docs/19/catalog-pg-subscription.html)의 `subtwophasestate` 열을 참고하세요.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-DISABLE-ON-ERROR"></a>`disable_on_error` (`boolean`)
    :   발행자로부터 데이터를 복제하는 동안 구독 워커가 오류를 감지하면 구독을 자동으로 비활성화할지 지정합니다. 기본값은 `false`입니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-PASSWORD-REQUIRED"></a>`password_required` (`boolean`)
    :   `true`로 설정하면 이 구독의 결과로 발행자에 만들어지는 연결은 비밀번호 인증을 사용해야 하며, 비밀번호를 연결 문자열의 일부로 지정해야 합니다. 구독을 슈퍼유저가 소유하면 이 설정은 무시됩니다. 기본값은 `true`입니다. 슈퍼유저만 이 값을 `false`로 설정할 수 있습니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-RUN-AS-OWNER"></a>`run_as_owner` (`boolean`)
    :   true이면 모든 복제 동작이 구독 소유자로 수행됩니다. false이면 복제 워커는 각 테이블이나 시퀀스에 대한 동작을 그 릴레이션의 소유자로 수행합니다. 후자의 구성이 일반적으로 훨씬 더 안전합니다. 자세한 내용은 [29.12절](logical-replication-security.md)을 참고하세요. 기본값은 `false`입니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-ORIGIN"></a>`origin` (`string`)
    :   구독이 발행자에게 출처가 없는 변경만 보내도록 요청할지, 아니면 출처와 관계없이 변경을 보내도록 요청할지 지정합니다. `origin`을 `none`으로 설정하면 구독은 발행자에게 출처가 없는 변경만 보내도록 요청합니다. `origin`을 `any`로 설정하면 발행자는 출처와 관계없이 변경을 보냅니다. 기본값은 `any`입니다. 이 매개변수는 시퀀스에는 영향을 주지 않습니다.

        `copy_data = true`가 `origin` 매개변수와 어떻게 상호작용할 수 있는지에 관한 자세한 내용은 [참고](#SQL-CREATESUBSCRIPTION-NOTES)를 참고하세요.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-FAILOVER"></a>`failover` (`boolean`)
    :   장애 조치 후 새 주 서버에서 논리적 복제를 재개할 수 있도록, 구독과 연관된 복제 슬롯을 대기 서버로 동기화하는 것을 활성화할지 지정합니다. 기본값은 `false`입니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-RETAIN-DEAD-TUPLES"></a>`retain_dead_tuples` (`boolean`)
    :   구독자에서 충돌 감지에 필요한 정보(예: 죽은 튜플, 커밋 타임스탬프, 출처)를 보존할지 지정합니다. 기본값은 `false`입니다. `true`로 설정하면 [update_deleted](logical-replication-conflicts.md#CONFLICT-UPDATE-DELETED)의 감지가 활성화되고, 충돌을 감지하기 위한 정보가 제거되지 않도록 구독자에 이름이 "`pg_conflict_detection`"인 물리적 복제 슬롯이 만들어집니다. 이 매개변수는 시퀀스에는 영향을 주지 않습니다.

        충돌 감지에 유용한 정보는 슬롯이 만들어진 후에만 보존된다는 점에 유의하세요. [pg_replication_slots](https://www.postgresql.org/docs/19/view-pg-replication-slots.html)를 쿼리하여 이 슬롯이 존재하는지 확인할 수 있습니다. 한 노드의 여러 구독에서 이 옵션을 활성화하더라도 복제 슬롯은 하나만 만들어집니다. 또한 복제 슬롯을 사용할 수 있으려면 `wal_level`을 `replica` 이상으로 설정해야 합니다.

        !!! caution "Caution"

            구독이 비활성화되어 있으면 충돌 감지용 정보를 제거할 수 없으므로, 구독이 활성화될 때까지 정보가 쌓인다는 점에 유의하세요. 지나치게 많이 쌓이지 않도록, 구독이 오랫동안 비활성 상태로 있을 예정이면 `retain_dead_tuples`를 비활성화하는 것이 좋습니다. 구독이 활성화되어 있지만 적용 워커가 실행되고 있지 않은 동안에도, 예를 들어 워커가 변경을 적용하는 데 반복해서 실패하는 경우에도 마찬가지입니다. 보존되고 있는 가장 오래된 정보는 [pg_replication_slots](https://www.postgresql.org/docs/19/view-pg-replication-slots.html)에 있는 "`pg_conflict_detection`" 슬롯의 `xmin`으로 확인할 수 있습니다.

            또한 논리적 복제에서 충돌 감지를 위해 `retain_dead_tuples`를 활성화할 때는 데이터 보존 요구 사항과 전체 시스템 성능의 균형을 맞추도록 복제 토폴로지를 설계하는 것이 중요합니다. 이 옵션은 적절하게 적용하면 성능 오버헤드가 최소한에 그칩니다. 다음 시나리오는 이 옵션을 활성화할 때 효과적인 사용 패턴을 보여 줍니다.

            a. 양방향 쓰기가 있는 큰 테이블: 발행자 노드와 구독자 노드 모두에서 동시 쓰기가 일어나는 큰 테이블의 경우, 발행자는 발행물을 만들 때 행 필터를 정의하여 데이터를 나눌 수 있습니다. 이렇게 하면 여러 구독이 테이블의 서로 겹치지 않는 부분 집합을 병렬로 복제하여 처리량을 최적화할 수 있습니다.

            b. 쓰기가 활성화된 구독자: 구독자 노드가 쓰기 작업을 수행할 것으로 예상되면 여러 발행물과 구독을 사용하여 복제를 구성할 수 있습니다. 테이블을 이 발행물들에 분산하면 작업 부하가 여러 적용 워커에 나누어져 동시성이 향상되고 경합이 줄어듭니다.

            c. 읽기 전용 구독자: 하나 또는 여러 발행자 노드가 동시 쓰기 작업을 수행하는 구성에서, 읽기 전용 구독자 노드는 인덱스 스캔을 수행하면 성능에 영향을 받지 않고 변경을 복제할 수 있습니다. 하지만 구독자가 복제 지연이나 스캔 성능(예: 순차 스캔으로 인한)의 영향을 받는다면, 앞의 두 전략 가운데 하나를 따라 구독자의 작업 부하를 분산해야 합니다.

        발행자가 물리적 대기 서버이면 이 옵션을 활성화할 수 없습니다.

        이 옵션을 활성화하면 발행자에서 로컬로 일어난 변경에 대해서만 충돌 감지에 유용한 정보의 보존이 보장됩니다. 다른 출처에서 비롯된 변경에 대해서는 신뢰할 수 있는 충돌 감지를 보장할 수 없습니다.

        [update_deleted](logical-replication-conflicts.md#CONFLICT-UPDATE-DELETED)의 감지에는 구독자에서 [`track_commit_timestamp`](runtime-config-replication.md#GUC-TRACK-COMMIT-TIMESTAMP)도 활성화되어 있어야 하며, 이것이 활성화되어 있지 않은 상태에서 `retain_dead_tuples`를 활성화하면 경고가 발생합니다. 나중에 `track_commit_timestamp`를 비활성화하면 충돌 감지용 정보는 계속 보존되지만 충돌이 대신 [update_missing](logical-replication-conflicts.md#CONFLICT-UPDATE-MISSING)으로 보고되므로, 보존이 더 이상 목적에 맞지 않게 됩니다.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-MAX-RETENTION-DURATION"></a>`max_retention_duration` (`integer`)
    :   `retain_dead_tuples`가 활성화되어 있을 때 이 구독의 적용 워커가 충돌 감지에 유용한 정보를 보존할 수 있는 최대 기간(밀리초)입니다. 기본값은 `0`이며, 감지 목적으로 더 이상 필요하지 않을 때까지 정보를 보존한다는 뜻입니다.

        `retain_dead_tuples`가 활성화된 구독과 연관된 모든 적용 워커가, 보존 기간이 해당 구독에 설정된 `max_retention_duration`을 초과했음을 확인하면 충돌 감지에 유용한 정보를 더 이상 보존하지 않습니다. 적어도 하나의 적용 워커가 보존 기간이 지정한 한도 안에 있음을 확인하거나, `retain_dead_tuples = true`로 새 구독을 만들면 보존이 자동으로 재개됩니다. 또는 `retain_dead_tuples`를 다시 활성화하여 보존을 수동으로 재개할 수 있습니다.

        이 매개변수의 값이 0보다 큰 다른 구독이 아직 그 값을 초과하지 않았거나, 다른 구독이 이 옵션을 0으로 설정한 경우에는 전체 보존이 중지되지 않는다는 점에 유의하세요.

        이 옵션은 `retain_dead_tuples`가 활성화되어 있고 구독과 연관된 적용 워커가 활성 상태일 때만 효과가 있습니다.

        !!! caution "Caution"

            구독이 비활성화되어 있거나 적용 워커가 실행되고 있지 않은 동안에는 보존 기간을 평가하지 않는다는 점에 유의하세요. 따라서 구독이 활성화되거나 적용 워커가 재개될 때까지 충돌 감지를 위해 보존하는 정보가 이 설정과 관계없이 계속 쌓입니다. 지나치게 많이 쌓이지 않도록, 구독이 오랫동안 비활성 상태로 있을 예정이면 `retain_dead_tuples`를 비활성화하는 것을 고려하세요.

        !!! warning "Warning"

            이 옵션을 0이 아닌 값으로 설정하면 충돌 감지용 정보가 너무 일찍 제거되어 충돌이 잘못 감지될 수 있다는 점에 유의하세요.

    <a id="SQL-CREATESUBSCRIPTION-PARAMS-WITH-WAL-RECEIVER-TIMEOUT"></a>`wal_receiver_timeout` (`text`)
    :   이 매개변수의 값은 이 구독의 적용 워커 프로세스 안에서 [wal_receiver_timeout](runtime-config-replication.md#GUC-WAL-RECEIVER-TIMEOUT) 설정을 재정의합니다. 기본값은 `-1`이며, 전역 설정을 재정의하지 않는다는 뜻입니다. 즉 서버 구성, 명령줄, 역할 설정, 데이터베이스 설정의 값을 대신 사용합니다.

`boolean` 타입의 매개변수를 지정할 때 `= value` 부분은 생략할 수 있으며, 이는 `TRUE`를 지정하는 것과 동등합니다.

## 참고 {#SQL-CREATESUBSCRIPTION-NOTES}

구독과 발행물 인스턴스 사이의 접근 제어를 구성하는 방법에 관한 자세한 내용은 [29.12절](logical-replication-security.md)을 참고하세요.

복제 슬롯을 만드는 경우(기본 동작) `CREATE SUBSCRIPTION`은 트랜잭션 블록 안에서 실행할 수 없습니다.

같은 데이터베이스 클러스터에 연결하는 구독을 만드는 것(예: 같은 클러스터의 데이터베이스 사이에서 복제하거나 같은 데이터베이스 안에서 복제하기 위해)은 같은 명령의 일부로 복제 슬롯을 만들지 않는 경우에만 성공합니다. 그렇지 않으면 `CREATE SUBSCRIPTION` 호출이 멈춥니다. 이것이 동작하게 하려면 (플러그인 이름 `pgoutput`으로 함수 `pg_create_logical_replication_slot`을 사용하여) 복제 슬롯을 따로 만들고 매개변수 `create_slot = false`를 사용하여 구독을 만드세요. 예제는 [29.2.3절](logical-replication-subscription.md#LOGICAL-REPLICATION-SUBSCRIPTION-EXAMPLES-DEFERRED-SLOT)을 참고하세요. 이는 구현상의 제한이며 향후 릴리스에서 해제될 수 있습니다.

발행물의 테이블에 `WHERE` 절이 있으면 `expression`이 `false`나 `NULL`로 평가되는 행은 발행되지 않습니다. 구독에 여러 발행물이 있고 같은 테이블이 서로 다른 `WHERE` 절로 발행된 경우, (해당 발행 작업을 가리키는) 표현식 가운데 하나라도 충족되면 행이 발행됩니다. `WHERE` 절이 서로 다른 경우, 발행물 가운데 하나에 (해당 발행 작업을 가리키는) `WHERE` 절이 없거나 발행물이 [`FOR ALL TABLES`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-ALL-TABLES) 또는 [`FOR TABLES IN SCHEMA`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-TABLES-IN-SCHEMA)로 선언되어 있으면, 다른 표현식의 정의와 관계없이 행이 항상 발행됩니다. 구독자가 15 이전의 PostgreSQL 버전이면 초기 데이터 동기화 단계에서 모든 행 필터링이 무시됩니다. 이 경우 처음에 복사된 데이터 가운데 이후의 필터링과 맞지 않는 데이터를 삭제하는 것을 고려할 수 있습니다. 초기 데이터 동기화는 기존 테이블 데이터를 복사할 때 발행물의 [`publish`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH) 매개변수를 고려하지 않으므로, DML로는 복제되지 않을 일부 행이 복사될 수 있습니다. 예제는 [29.2.2절](logical-replication-subscription.md#LOGICAL-REPLICATION-SUBSCRIPTION-EXAMPLES)을 참고하세요.

같은 테이블이 서로 다른 열 목록으로 발행된 여러 발행물을 포함하는 구독은 지원되지 않습니다.

사용자가 나중에 추가할 수 있도록 존재하지 않는 발행물을 지정하는 것이 허용됩니다. 이는 [`pg_subscription`](https://www.postgresql.org/docs/19/catalog-pg-subscription.html)에 존재하지 않는 발행물이 있을 수 있다는 뜻입니다.

구독 매개변수 `copy_data = true`와 `origin = NONE`의 조합을 사용하면 초기 동기화 테이블 데이터가 발행자에서 직접 복사되므로, 그 데이터의 진짜 출처를 알 수 없습니다. 발행자에도 구독이 있으면 복사된 테이블 데이터가 더 위쪽 업스트림에서 비롯되었을 수 있습니다. 이 시나리오가 감지되면 사용자에게 WARNING이 기록되지만, 이 경고는 잠재적인 문제를 나타내는 것일 뿐입니다. 복사된 데이터의 출처가 정말로 원하는 것인지 필요한 확인을 하는 것은 사용자의 책임입니다.

(발행자에 만들어진 다른 구독으로 인해) 로컬이 아닌 출처의 데이터가 포함되어 있을 수 있는 테이블을 찾으려면 다음 SQL 쿼리를 시도해 보세요.

```bash
# substitute <pub-names> below with your publication name(s) to be queried
SELECT DISTINCT PT.schemaname, PT.tablename
FROM pg_publication_tables PT
     JOIN pg_class C ON (C.relname = PT.tablename)
     JOIN pg_namespace N ON (N.nspname = PT.schemaname),
     pg_subscription_rel PS
WHERE C.relnamespace = N.oid AND
      (PS.srrelid = C.oid OR
      C.oid IN (SELECT relid FROM pg_partition_ancestors(PS.srrelid) UNION
                SELECT relid FROM pg_partition_tree(PS.srrelid))) AND
      PT.pubname IN (<pub-names>);
```

## 예제

발행물 `mypublication`과 `insert_only`의 테이블을 복제하고 커밋 즉시 복제를 시작하는, 원격 서버에 대한 구독을 만듭니다.

```sql
CREATE SUBSCRIPTION mysub
         CONNECTION 'host=192.168.1.50 port=5432 user=foo dbname=foodb'
        PUBLICATION mypublication, insert_only;
```

`insert_only` 발행물의 테이블을 복제하고 나중에 활성화할 때까지 복제를 시작하지 않는, 원격 서버에 대한 구독을 만듭니다.

```sql
CREATE SUBSCRIPTION mysub
         CONNECTION 'host=192.168.1.50 port=5432 user=foo dbname=foodb'
        PUBLICATION insert_only
               WITH (enabled = false);
```

## 호환성

`CREATE SUBSCRIPTION`은 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER SUBSCRIPTION](sql-altersubscription.md)
-   [DROP SUBSCRIPTION](sql-dropsubscription.md)
-   [CREATE PUBLICATION](sql-createpublication.md)
-   [ALTER PUBLICATION](sql-alterpublication.md)
