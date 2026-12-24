<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-replication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.6. 복제 {#RUNTIME-CONFIG-REPLICATION}

이 설정들은 *스트리밍 복제*, 즉 *물리적 복제*([26.2.5절](warm-standby.md#STREAMING-REPLICATION) 참고)와 *논리적 복제*([29장](logical-replication.md) 참고)의 동작을 제어합니다.

*물리적 복제*에서 서버는 주 서버이거나 대기 서버입니다. 주 서버는 데이터를 보낼 수 있고, 대기 서버는 항상 복제된 데이터를 받는 쪽입니다. 계단식 복제([26.2.7절](warm-standby.md#CASCADING-REPLICATION) 참고)를 사용하면 대기 서버가 받는 쪽이면서 보내는 쪽이 될 수도 있습니다. 매개변수는 주로 송신 서버와 대기 서버를 위한 것이지만, 일부 매개변수는 주 서버에서만 의미가 있습니다. 필요하다면 설정이 클러스터마다 달라도 문제없습니다.

*논리적 복제*에서는 *발행자*([`CREATE PUBLICATION`](sql-createpublication.md)을 실행하는 서버)가 *구독자*([`CREATE SUBSCRIPTION`](sql-createsubscription.md)을 실행하는 서버)에게 데이터를 복제합니다. 서버는 동시에 발행자이자 구독자일 수도 있습니다. 이어지는 절에서는 발행자를 "송신자"라고 부른다는 점에 유의하세요. 논리적 복제 구성 설정에 대한 자세한 내용은 [29.13절](logical-replication-config.md)을 참고하세요.

## 19.6.1. 송신 서버 {#RUNTIME-CONFIG-REPLICATION-SENDER}

이 매개변수들은 하나 이상의 대기 서버로 복제 데이터를 보낼 모든 서버에서 설정할 수 있습니다. 주 서버는 항상 송신 서버이므로 이 매개변수들은 항상 주 서버에 설정해야 합니다. 대기 서버가 주 서버가 된 후에도 이 매개변수들의 역할과 의미는 변하지 않습니다.

<a id="GUC-MAX-WAL-SENDERS"></a>`max_wal_senders` (`integer`)
:   대기 서버나 스트리밍 베이스 백업 클라이언트의 최대 동시 연결 수(즉, 동시에 실행되는 WAL 송신 프로세스의 최대 수)를 지정합니다. 기본값은 `10`입니다. 값 `0`은 복제가 비활성화된다는 뜻입니다. 스트리밍 클라이언트가 갑자기 연결을 끊으면 시간 초과에 도달할 때까지 버려진 연결 슬롯이 남아 있을 수 있으므로, 연결이 끊긴 클라이언트가 즉시 다시 연결할 수 있도록 이 매개변수를 예상되는 최대 클라이언트 수보다 약간 높게 설정해야 합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. 또한 대기 서버의 연결을 허용하려면 `wal_level`을 `replica` 이상으로 설정해야 합니다.

    대기 서버를 실행할 때는 이 매개변수를 주 서버의 값과 같거나 더 큰 값으로 설정해야 합니다. 그렇지 않으면 대기 서버에서 쿼리가 허용되지 않습니다.

<a id="GUC-MAX-REPACK-REPLICATION-SLOTS"></a>`max_repack_replication_slots` (`integer`)
:   `REPACK` 명령이 사용할 최대 복제 슬롯 수를 지정합니다. 기본값은 5입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-MAX-REPLICATION-SLOTS"></a>`max_replication_slots` (`integer`)
:   서버가 지원할 수 있는 최대 복제 슬롯 수([26.2.6절](warm-standby.md#STREAMING-REPLICATION-SLOTS) 참고)를 지정합니다. 기본값은 10입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. 현재 있는 복제 슬롯 수보다 낮은 값으로 설정하면 서버가 시작되지 않습니다. 또한 복제 슬롯을 사용하려면 `wal_level`을 `replica` 이상으로 설정해야 합니다.

<a id="GUC-OUTPUT-PLUGIN-LIBRARIES"></a>`output_plugin_libraries` (`string`)
:   [dynamic_library_path](runtime-config-client.md#GUC-DYNAMIC-LIBRARY-PATH)에 설치된 라이브러리 중에서 복제 클라이언트가 논리적 출력 플러그인으로 사용해도 된다고 신뢰하는 라이브러리를 나열합니다. 다른 라이브러리에 대한 [논리적 디코딩](logicaldecoding-example.md)이나 [복제](https://www.postgresql.org/docs/19/protocol-replication.html) 요청은 모두 거부됩니다. 모든 사용자가 이 제한을 받습니다. 기본값은 `'pgoutput, test_decoding'`이며, 표준 PostgreSQL 배포판에 포함된 두 논리적 출력 플러그인입니다. (이 목록에서 이들을 제거했을 때 시스템의 동작은 [표 19.2](#GUC-OUTPUT-PLUGIN-LIBRARIES-BUILTINS)에 설명되어 있습니다.)

    형식은 라이브러리 이름을 쉼표로 구분한 목록이며, 각 이름은 [`LOAD`](sql-load.md) 명령에서와 같이 해석됩니다(단, 논리적 디코딩 클라이언트는 대소문자나 경로 구조의 차이 없이 목록의 항목과 *정확히* 일치하는 플러그인 이름을 지정해야 합니다). 항목 사이의 공백은 무시되며, 라이브러리 이름에 공백이나 쉼표를 포함해야 한다면 이름을 큰따옴표로 감싸세요.

    이 목록에 추가한 라이브러리가 서버에 로드될 때 슈퍼유저가 아닌 사용자에게 의도치 않게 추가 권한을 주지 않도록 하는 것은 서버 관리자의 책임입니다.

    !!! note "Note"

        `output_plugin_libraries` 매개변수가 없는 버전에서 서버를 업데이트할 때, 다음 쿼리를 사용하면 모든 영구 논리적 복제 슬롯에 필요한 플러그인 목록을 만드는 데 도움이 됩니다.

        ```sql
        SELECT DISTINCT plugin FROM pg_replication_slots WHERE plugin IS NOT NULL;
        ```

        `output_plugin_libraries`를 조정하기 전에 목록이 안전한지 신중하게 검토하세요.

        위 쿼리는 과거 어느 시점에 복제 슬롯에 성공적으로 추가된 플러그인만 표시할 수 있습니다. 새로 거부된 요청은 다음과 비슷한 메시지로 로그에 나타납니다.

        ```text
        ERROR:  library "..." may not be used as an output plugin
        DETAIL:  The configuration parameter "output_plugin_libraries" (currently 'pgoutput, test_decoding') does not name this library as a trusted output plugin.
        HINT:  If it is safe for all REPLICATION users to use this library as an output plugin, add it to "output_plugin_libraries" and reload the server configuration.
        ```

    <a id="GUC-OUTPUT-PLUGIN-LIBRARIES-BUILTINS"></a>**표 19.2. 기본적으로 허용되는 플러그인**

    | 플러그인 | 설명 |
    | --- | --- |
    | [pgoutput](logicaldecoding-output-plugin.md#LOGICALDECODING-PGOUTPUT) | 논리적 복제를 위한 핵심 플러그인입니다. `output_plugin_libraries`에서 `pgoutput`을 제거하면 이후의 구독 연결과 구독용 복제 슬롯의 유지 관리가 오류와 함께 실패합니다. (서버를 이렇게 구성하면 기존 복제 도구가 매끄럽게 대처하지 못할 수 있다는 점에 주의하세요.) |
    | [test_decoding](test-decoding.md) | WAL 스트림을 사람이 읽을 수 있는 텍스트 표현으로 디코딩합니다. [pg_recvlogical](app-pgrecvlogical.md)은 기본적으로 이 플러그인을 사용하므로, `output_plugin_libraries`에서 이를 제거하면 대체 플러그인을 설치하고 [`--plugin`](app-pgrecvlogical.md#APP-PGRECVLOGICAL-OPTION-PLUGIN)으로 명시적으로 선택하지 않는 한 이 유틸리티를 사용할 수 없습니다. |

<a id="GUC-WAL-KEEP-SIZE"></a>`wal_keep_size` (`integer`)
:   대기 서버가 스트리밍 복제를 위해 가져가야 할 경우에 대비하여 `pg_wal` 디렉터리에 보관하는 과거 WAL 파일의 최소 크기를 지정합니다. 송신 서버에 연결된 대기 서버가 `wal_keep_size`메가바이트보다 많이 뒤처지면 송신 서버가 대기 서버에 아직 필요한 WAL 세그먼트를 제거할 수 있으며, 이 경우 복제 연결이 종료됩니다. 그 결과 다운스트림 연결도 결국 실패합니다. (하지만 WAL 아카이빙을 사용하고 있다면 대기 서버는 아카이브에서 세그먼트를 가져와 복구할 수 있습니다.)

    이는 `pg_wal`에 유지되는 세그먼트의 최소 크기만 설정합니다. 시스템은 WAL 아카이빙이나 체크포인트에서의 복구를 위해 더 많은 세그먼트를 유지해야 할 수 있습니다. `wal_keep_size`가 0(기본값)이면 시스템은 대기 서버용으로 추가 세그먼트를 보관하지 않으므로, 대기 서버가 사용할 수 있는 오래된 WAL 세그먼트의 수는 이전 체크포인트의 위치와 WAL 아카이빙 상태에 따라 달라집니다. 단위 없이 값을 지정하면 메가바이트로 간주합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-MAX-SLOT-WAL-KEEP-SIZE"></a>`max_slot_wal_keep_size` (`integer`)
:   체크포인트 시점에 [복제 슬롯](warm-standby.md#STREAMING-REPLICATION-SLOTS)이 `pg_wal` 디렉터리에 유지할 수 있는 WAL 파일의 최대 크기를 지정합니다. `max_slot_wal_keep_size`가 -1(기본값)이면 복제 슬롯은 WAL 파일을 무제한으로 유지할 수 있습니다. 그렇지 않으면 복제 슬롯의 restart_lsn이 현재 LSN보다 지정한 크기를 초과하여 뒤처질 때, 필요한 WAL 파일이 제거되어 그 슬롯을 사용하는 대기 서버가 더 이상 복제를 계속할 수 없게 될 수 있습니다. 복제 슬롯의 WAL 사용 가능 여부는 [pg_replication_slots](https://www.postgresql.org/docs/19/view-pg-replication-slots.html)에서 볼 수 있습니다. 단위 없이 값을 지정하면 메가바이트로 간주합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-IDLE-REPLICATION-SLOT-TIMEOUT"></a>`idle_replication_slot_timeout` (`integer`)
:   이 기간보다 오래 비활성 상태([복제 연결](https://www.postgresql.org/docs/19/protocol-replication.html)이 사용하지 않는 상태)로 남아 있는 복제 슬롯을 무효화합니다. 단위 없이 값을 지정하면 초로 간주합니다. 값 0(기본값)은 유휴 시간 초과 무효화 메커니즘을 비활성화합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    유휴 시간 초과로 인한 슬롯 무효화는 체크포인트 중에 일어납니다. 체크포인트는 `checkpoint_timeout` 간격으로 일어나므로, `idle_replication_slot_timeout`을 초과한 시점과 다음 체크포인트에서 슬롯 무효화가 실행되는 시점 사이에 약간의 지연이 있을 수 있습니다. 이런 지연을 피하려면 체크포인트를 강제로 실행하여 비활성 슬롯을 즉시 무효화할 수 있습니다. 슬롯의 비활성 기간은 슬롯의 [pg_replication_slots](https://www.postgresql.org/docs/19/view-pg-replication-slots.html).`inactive_since` 값을 사용하여 계산합니다.

    유휴 시간 초과 무효화 메커니즘은 WAL을 예약하지 않는 슬롯이나, 대기 서버에서 주 서버로부터 동기화되고 있는 슬롯(즉, [pg_replication_slots](https://www.postgresql.org/docs/19/view-pg-replication-slots.html).`synced` 값이 `true`인 대기 서버 슬롯)에는 적용되지 않는다는 점에 유의하세요. 동기화된 슬롯은 변경 사항을 만들어 내기 위한 논리적 디코딩을 수행하지 않으므로 항상 비활성으로 간주됩니다.

<a id="GUC-WAL-SENDER-TIMEOUT"></a>`wal_sender_timeout` (`integer`)
:   이 시간보다 오래 비활성 상태인 복제 연결을 종료합니다. 송신 서버가 대기 서버의 충돌이나 네트워크 중단을 감지하는 데 유용합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 60초입니다. 값 0은 시간 초과 메커니즘을 비활성화합니다.

    클러스터가 여러 지리적 위치에 분산되어 있다면, 위치마다 다른 값을 사용하여 클러스터를 더 유연하게 관리할 수 있습니다. 네트워크 지연 시간이 짧은 대기 서버에는 작은 값이 장애를 더 빨리 감지하는 데 유용하고, 네트워크 지연 시간이 긴 원격 위치의 대기 서버에는 큰 값이 상태를 더 잘 판단하는 데 도움이 됩니다.

<a id="GUC-WAL-SENDER-SHUTDOWN-TIMEOUT"></a>`wal_sender_shutdown_timeout` (`integer`)
:   서버가 종료할 때 모든 WAL 데이터가 수신자에게 복제되기를 기다리는 최대 시간을 지정합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 값 `-1`(기본값)은 시간 초과 메커니즘을 비활성화하여, 수신자가 따라잡을 때까지 WAL 송신자가 필요한 만큼 기다리게 합니다. 값 `0`은 수신자가 따라잡기를 기다리지 않고 WAL 송신자를 종료하게 합니다.

    복제를 사용할 때 송신 서버는 일반적으로 모든 WAL 데이터가 수신자에게 전송될 때까지 기다린 후 종료를 완료합니다. 이렇게 하면 종료 후에도 송신자와 수신자가 동기화된 상태를 유지하는 데 도움이 되며, 이는 물리적 복제의 전환에 특히 중요하지만 종료가 지연될 수 있습니다.

    이 매개변수를 0이나 양수 값으로 설정하면, 시간이 초과되었을 때 서버는 기다리기를 멈추고 종료를 완료합니다. 예를 들어 지연 시간이 긴 네트워크에서 복제가 느리거나 논리적 복제 적용 워커가 잠금을 기다리며 차단되어 있을 때 종료 시간을 줄일 수 있습니다. 하지만 이 경우 종료 후 송신자와 수신자가 동기화되지 않은 상태일 수 있습니다. 정상적인 상황에서 모든 WAL 데이터가 수신자에게 복제될 수 있을 만큼 충분히 큰 값을 선택하도록 주의해야 합니다.

    이 매개변수는 `primary_conninfo`와 `CREATE SUBSCRIPTION`의 `CONNECTION` 절에서 설정할 수 있으므로(예: 연결 문자열에 `options=-cwal_sender_shutdown_timeout=10s` 포함), 복제 연결마다 다른 시간 초과를 사용할 수 있습니다. 예를 들어 물리적 복제와 논리적 복제를 모두 사용할 때, 물리적 복제에서는 (예: 전환을 위해) 비활성화하고 논리적 복제에서는 활성화하여 종료 시간을 제한할 수 있습니다.

<a id="GUC-TRACK-COMMIT-TIMESTAMP"></a>`track_commit_timestamp` (`boolean`)
:   트랜잭션의 커밋 시각을 기록합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. 기본값은 `off`입니다.

## 19.6.2. 주 서버 {#RUNTIME-CONFIG-REPLICATION-PRIMARY}

이 매개변수들은 하나 이상의 대기 서버로 복제 데이터를 보낼 주 서버에서 설정할 수 있습니다. 이 매개변수들 외에도 주 서버에서 [wal_level](runtime-config-wal.md#GUC-WAL-LEVEL)을 적절히 설정해야 하며, 선택적으로 WAL 아카이빙도 활성화할 수 있다는 점에 유의하세요([19.5.3절](runtime-config-wal.md#RUNTIME-CONFIG-WAL-ARCHIVING) 참고). 대기 서버에서 이 매개변수들의 값은 의미가 없지만, 대기 서버가 주 서버가 될 가능성에 대비하여 설정해 두고 싶을 수 있습니다.

<a id="GUC-SYNCHRONOUS-STANDBY-NAMES"></a>`synchronous_standby_names` (`string`)
:   [26.2.8절](warm-standby.md#SYNCHRONOUS-REPLICATION)에서 설명하는 *동기 복제*를 지원할 수 있는 대기 서버의 목록을 지정합니다. 활성 동기 대기 서버는 하나 이상 있으며, 커밋을 기다리는 트랜잭션은 이 대기 서버들이 데이터를 받았음을 확인한 후에 진행할 수 있습니다. 동기 대기 서버는 이 목록에 이름이 있으면서, 현재 연결되어 데이터를 실시간으로 스트리밍하고 있는([`pg_stat_replication`](monitoring-stats.md#MONITORING-PG-STAT-REPLICATION-VIEW) 뷰에서 상태가 `streaming`으로 표시되는) 서버입니다. 동기 대기 서버를 둘 이상 지정하면 매우 높은 가용성과 데이터 손실 방지를 얻을 수 있습니다.

    이 목적에 사용되는 대기 서버의 이름은 대기 서버의 연결 정보에 설정된 `application_name` 설정입니다. 물리적 복제 대기 서버의 경우 `primary_conninfo` 설정에서 지정해야 하며, 기본값은 [cluster_name](runtime-config-logging.md#GUC-CLUSTER-NAME)이 설정되어 있으면 그 설정이고 그렇지 않으면 `walreceiver`입니다. 논리적 복제의 경우 구독의 연결 정보에서 설정할 수 있으며, 기본값은 구독 이름입니다. 다른 복제 스트림 소비자는 해당 문서를 참고하세요.

    이 매개변수는 다음 구문 중 하나를 사용하여 대기 서버의 목록을 지정합니다.

    ```text
    [FIRST] num_sync ( standby_name [, ...] )
    ANY num_sync ( standby_name [, ...] )
    standby_name [, ...]
    ```

    여기서 `num_sync`는 트랜잭션이 응답을 기다려야 하는 동기 대기 서버의 수이고, `standby_name`은 대기 서버의 이름입니다. `num_sync`는 0보다 큰 정수 값이어야 합니다. `FIRST`와 `ANY`는 나열된 서버 중에서 동기 대기 서버를 선택하는 방법을 지정합니다.

    키워드 `FIRST`는 `num_sync`와 함께 우선순위 기반 동기 복제를 지정하며, 우선순위에 따라 선택된 `num_sync`개의 동기 대기 서버에 WAL 레코드가 복제될 때까지 트랜잭션 커밋을 기다리게 합니다. 예를 들어 `FIRST 3 (s1, s2, s3, s4)`로 설정하면 각 커밋은 대기 서버 `s1`, `s2`, `s3`, `s4` 중에서 선택된 우선순위가 높은 세 대기 서버의 응답을 기다립니다. 목록에서 이름이 앞에 나오는 대기 서버일수록 우선순위가 높으며 동기 대기 서버로 간주됩니다. 목록에서 뒤에 나오는 다른 대기 서버는 잠재적인 동기 대기 서버를 나타냅니다. 현재 동기 대기 서버 중 하나가 어떤 이유로든 연결이 끊기면, 즉시 그다음으로 우선순위가 높은 대기 서버로 대체됩니다. 키워드 `FIRST`는 선택 사항입니다.

    키워드 `ANY`는 `num_sync`와 함께 쿼럼 기반 동기 복제를 지정하며, 나열된 대기 서버 중 *최소* `num_sync`개에 WAL 레코드가 복제될 때까지 트랜잭션 커밋을 기다리게 합니다. 예를 들어 `ANY 3 (s1, s2, s3, s4)`로 설정하면 `s1`, `s2`, `s3`, `s4` 중 최소한 임의의 세 대기 서버가 응답하는 즉시 각 커밋이 진행됩니다.

    `FIRST`와 `ANY`는 대소문자를 구분하지 않습니다. 이 키워드를 대기 서버의 이름으로 사용한다면 해당 `standby_name`을 큰따옴표로 감싸야 합니다.

    세 번째 구문은 PostgreSQL 버전 9.6 이전에 사용되었으며 여전히 지원됩니다. `FIRST`를 사용하고 `num_sync`가 1인 첫 번째 구문과 같습니다. 예를 들어 `FIRST 1 (s1, s2)`와 `s1, s2`는 의미가 같으며, `s1`이나 `s2` 중 하나가 동기 대기 서버로 선택됩니다.

    특수 항목 `*`는 모든 대기 서버 이름과 일치합니다.

    대기 서버 이름의 고유성을 강제하는 메커니즘은 없습니다. 중복이 있으면 일치하는 대기 서버 중 하나를 우선순위가 더 높은 것으로 간주하지만, 정확히 어느 것인지는 정해져 있지 않습니다.

    !!! note "Note"

        각 `standby_name`은 `*`가 아니라면 유효한 SQL 식별자 형태여야 합니다. 필요하면 큰따옴표를 사용할 수 있습니다. 하지만 `standby_name`은 큰따옴표로 감쌌는지와 관계없이 대기 서버의 애플리케이션 이름과 대소문자를 구분하지 않고 비교된다는 점에 유의하세요.

    여기에 동기 대기 서버 이름을 지정하지 않으면 동기 복제가 활성화되지 않으며 트랜잭션 커밋은 복제를 기다리지 않습니다. 이것이 기본 구성입니다. 동기 복제가 활성화되어 있더라도 [synchronous_commit](runtime-config-wal.md#GUC-SYNCHRONOUS-COMMIT) 매개변수를 `local`이나 `off`로 설정하여 개별 트랜잭션이 복제를 기다리지 않도록 구성할 수 있습니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SYNCHRONIZED-STANDBY-SLOTS"></a>`synchronized_standby_slots` (`string`)
:   논리적 WAL 송신 프로세스가 기다릴 스트리밍 복제 대기 서버 슬롯 이름을 쉼표로 구분한 목록입니다. 논리적 WAL 송신 프로세스는 지정한 복제 슬롯이 WAL을 받았음을 확인한 후에만 디코딩된 변경 사항을 플러그인으로 보냅니다. 이렇게 하면 변경 사항을 해당 물리적 대기 서버가 받아 플러시할 때까지 논리적 복제 장애 조치 슬롯이 그 변경 사항을 소비하지 않는다고 보장됩니다. 대기 서버가 승격된 후 논리적 복제 연결을 물리적 대기 서버로 전환하려면, 그 대기 서버의 물리적 복제 슬롯을 여기에 나열해야 합니다. `synchronized_standby_slots`에 지정한 슬롯이 없거나 무효화되었으면 논리적 복제가 진행되지 않는다는 점에 유의하세요. 또한 복제 관리 함수 [`pg_replication_slot_advance`](functions-admin.md#PG-REPLICATION-SLOT-ADVANCE), [`pg_logical_slot_get_changes`](functions-admin.md#PG-LOGICAL-SLOT-GET-CHANGES), [`pg_logical_slot_peek_changes`](functions-admin.md#PG-LOGICAL-SLOT-PEEK-CHANGES)를 논리적 장애 조치 슬롯에 사용하면, `synchronized_standby_slots`에 지정된 모든 물리적 슬롯이 WAL을 받았음을 확인할 때까지 차단됩니다.

    `synchronized_standby_slots`의 물리적 복제 슬롯에 해당하는 대기 서버는 주 서버에서 논리적 장애 조치 슬롯의 변경 사항을 받을 수 있도록 `sync_replication_slots = true`로 구성해야 합니다.

## 19.6.3. 대기 서버 {#RUNTIME-CONFIG-REPLICATION-STANDBY}

이 설정들은 물리적 복제 데이터를 받을 [대기 서버](warm-standby.md#STANDBY-SERVER-OPERATION)의 동작을 제어합니다. 주 서버에서 이 값들은 의미가 없습니다.

<a id="GUC-PRIMARY-CONNINFO"></a>`primary_conninfo` (`string`)
:   대기 서버가 송신 서버에 연결하는 데 사용할 연결 문자열을 지정합니다. 이 문자열은 [32.1.1절](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)에서 설명하는 형식입니다. 이 문자열에 지정하지 않은 옵션이 있으면 해당하는 환경 변수([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고)를 확인합니다. 환경 변수도 설정되어 있지 않으면 기본값을 사용합니다.

    연결 문자열에는 송신 서버의 호스트 이름(또는 주소)과, 대기 서버의 기본값과 다른 경우 포트 번호를 지정해야 합니다. 또한 송신 서버에서 적절한 권한을 가진 역할에 해당하는 사용자 이름도 지정하세요([26.2.5.1절](warm-standby.md#STREAMING-REPLICATION-AUTHENTICATION) 참고). 송신자가 비밀번호 인증을 요구한다면 비밀번호도 제공해야 합니다. 비밀번호는 `primary_conninfo` 문자열이나 대기 서버의 별도 `~/.pgpass` 파일(데이터베이스 이름으로 `replication`을 사용)에 제공할 수 있습니다.

    복제 슬롯 동기화([47.2.3절](logicaldecoding-explanation.md#LOGICALDECODING-REPLICATION-SLOTS-SYNCHRONIZATION) 참고)를 위해서는 `primary_conninfo` 문자열에 유효한 `dbname`도 지정해야 합니다. 이는 슬롯 동기화에만 사용되며 스트리밍에서는 무시됩니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. WAL 수신 프로세스가 실행되는 동안 이 매개변수를 변경하면, 그 프로세스는 종료하라는 시그널을 받고 새 설정으로 다시 시작됩니다(`primary_conninfo`가 빈 문자열인 경우는 제외). 서버가 대기 모드가 아니면 이 설정은 효과가 없습니다.

<a id="GUC-PRIMARY-SLOT-NAME"></a>`primary_slot_name` (`string`)
:   스트리밍 복제로 송신 서버에 연결할 때 업스트림 노드의 리소스 제거를 제어하기 위해 사용할 기존 복제 슬롯을 선택적으로 지정합니다([26.2.6절](warm-standby.md#STREAMING-REPLICATION-SLOTS) 참고). 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. WAL 수신 프로세스가 실행되는 동안 이 매개변수를 변경하면, 그 프로세스는 종료하라는 시그널을 받고 새 설정으로 다시 시작됩니다. `primary_conninfo`가 설정되어 있지 않거나 서버가 대기 모드가 아니면 이 설정은 효과가 없습니다. `pg_conflict_detection`은 충돌 감지 슬롯용으로 예약되어 있으므로 이름으로 사용할 수 없습니다.

<a id="GUC-HOT-STANDBY"></a>`hot_standby` (`boolean`)
:   [26.4절](hot-standby.md)에서 설명하는 것처럼 복구 중에 연결하여 쿼리를 실행할 수 있는지 지정합니다. 기본값은 `on`입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. 아카이브 복구 중이거나 대기 모드일 때만 효과가 있습니다.

<a id="GUC-MAX-STANDBY-ARCHIVE-DELAY"></a>`max_standby_archive_delay` (`integer`)
:   핫 스탠바이가 활성화되어 있을 때, [26.4.2절](hot-standby.md#HOT-STANDBY-CONFLICT)에서 설명하는 것처럼 곧 적용될 WAL 항목과 충돌하는 대기 서버의 쿼리를 취소하기 전에 대기 서버가 얼마나 기다려야 하는지 결정합니다. `max_standby_archive_delay`는 WAL 데이터를 WAL 아카이브에서 읽고 있을 때(따라서 최신이 아닐 때) 적용됩니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 30초입니다. 값 -1은 충돌하는 쿼리가 완료될 때까지 대기 서버가 무기한 기다리게 합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    `max_standby_archive_delay`는 쿼리가 취소되기 전까지 실행될 수 있는 최대 시간과 같지 않다는 점에 유의하세요. 이는 WAL 세그먼트 하나의 데이터를 적용하는 데 허용되는 최대 전체 시간입니다. 따라서 어떤 쿼리가 WAL 세그먼트의 앞부분에서 상당한 지연을 일으켰다면, 이후의 충돌하는 쿼리에 주어지는 유예 시간은 훨씬 짧아집니다.

<a id="GUC-MAX-STANDBY-STREAMING-DELAY"></a>`max_standby_streaming_delay` (`integer`)
:   핫 스탠바이가 활성화되어 있을 때, [26.4.2절](hot-standby.md#HOT-STANDBY-CONFLICT)에서 설명하는 것처럼 곧 적용될 WAL 항목과 충돌하는 대기 서버의 쿼리를 취소하기 전에 대기 서버가 얼마나 기다려야 하는지 결정합니다. `max_standby_streaming_delay`는 스트리밍 물리적 복제로 WAL 데이터를 받고 있을 때 적용됩니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 30초입니다. 값 -1은 충돌하는 쿼리가 완료될 때까지 대기 서버가 무기한 기다리게 합니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    `max_standby_streaming_delay`는 쿼리가 취소되기 전까지 실행될 수 있는 최대 시간과 같지 않다는 점에 유의하세요. 이는 주 서버에서 WAL 데이터를 받은 후 적용하는 데 허용되는 최대 전체 시간입니다. 따라서 어떤 쿼리가 상당한 지연을 일으켰다면, 대기 서버가 다시 따라잡을 때까지 이후의 충돌하는 쿼리에 주어지는 유예 시간은 훨씬 짧아집니다.

<a id="GUC-WAL-RECEIVER-CREATE-TEMP-SLOT"></a>`wal_receiver_create_temp_slot` (`boolean`)
:   사용할 영구 복제 슬롯이 ([primary_slot_name](#GUC-PRIMARY-SLOT-NAME)을 사용하여) 구성되어 있지 않을 때 WAL 수신 프로세스가 원격 인스턴스에 임시 복제 슬롯을 만들지 지정합니다. 기본값은 off입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. WAL 수신 프로세스가 실행되는 동안 이 매개변수를 변경하면, 그 프로세스는 종료하라는 시그널을 받고 새 설정으로 다시 시작됩니다.

<a id="GUC-WAL-RECEIVER-STATUS-INTERVAL"></a>`wal_receiver_status_interval` (`integer`)
:   대기 서버의 WAL 수신 프로세스가 주 서버나 업스트림 대기 서버로 복제 진행 상황에 대한 정보를 보내는 최소 빈도를 지정합니다. 이 정보는 그 서버에서 [`pg_stat_replication`](monitoring-stats.md#MONITORING-PG-STAT-REPLICATION-VIEW) 뷰로 볼 수 있습니다. 대기 서버는 마지막으로 쓴 미리 쓰기 로그 위치, 디스크로 마지막으로 플러시한 위치, 마지막으로 적용한 위치를 보고합니다. 이 매개변수의 값은 보고 사이의 최대 시간입니다. 업데이트는 쓰기 위치나 플러시 위치가 변경될 때마다 전송되며, 이 매개변수가 0이 아닌 값으로 설정되어 있으면 이 매개변수가 지정하는 빈도로도 전송됩니다. 이 매개변수를 무시하고 업데이트를 보내는 추가적인 경우도 있습니다. 예를 들어 기존 WAL의 처리가 완료되었을 때나 `synchronous_commit`이 `remote_apply`로 설정되어 있을 때가 그렇습니다. 따라서 적용 위치는 실제 위치보다 약간 뒤처질 수 있습니다. 단위 없이 값을 지정하면 초로 간주합니다. 기본값은 10초입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-HOT-STANDBY-FEEDBACK"></a>`hot_standby_feedback` (`boolean`)
:   핫 스탠바이가 대기 서버에서 현재 실행 중인 쿼리에 대한 피드백을 주 서버나 업스트림 대기 서버로 보낼지 지정합니다. 이 매개변수를 사용하면 정리 레코드로 인한 쿼리 취소를 없앨 수 있지만, 일부 워크로드에서는 주 서버에서 데이터베이스 비대화가 발생할 수 있습니다. 피드백 메시지는 `wal_receiver_status_interval`마다 한 번보다 자주 보내지 않습니다. 기본값은 `off`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    계단식 복제를 사용하면 피드백은 결국 주 서버에 도달할 때까지 업스트림으로 전달됩니다. 대기 서버는 받은 피드백을 업스트림으로 전달하는 것 외에 다른 용도로 사용하지 않습니다.

    대기 서버의 시계가 앞이나 뒤로 옮겨지면 피드백 메시지가 필요한 간격으로 전송되지 않을 수 있다는 점에 유의하세요. 피드백 메커니즘이 타임스탬프를 기반으로 하므로, 극단적인 경우 주 서버에서 죽은 행이 오랜 기간 제거되지 않을 위험이 지속될 수 있습니다.

<a id="GUC-WAL-RECEIVER-TIMEOUT"></a>`wal_receiver_timeout` (`integer`)
:   이 시간보다 오래 비활성 상태인 복제 연결을 종료합니다. 수신하는 대기 서버가 주 노드의 충돌이나 네트워크 중단을 감지하는 데 유용합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 60초입니다. 값 0은 시간 초과 메커니즘을 비활성화합니다.

<a id="GUC-WAL-RETRIEVE-RETRY-INTERVAL"></a>`wal_retrieve_retry_interval` (`integer`)
:   어떤 소스(스트리밍 물리적 복제, 로컬 `pg_wal`, WAL 아카이브)에서도 WAL 데이터를 사용할 수 없을 때, 대기 서버가 WAL 데이터를 다시 가져오려고 시도하기 전에 얼마나 기다려야 하는지 지정합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 5초입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    이 매개변수는 복구 중인 노드가 새 WAL 데이터를 사용할 수 있을 때까지 기다리는 시간을 제어해야 하는 구성에서 유용합니다. 예를 들어 아카이브 복구에서 이 매개변수의 값을 줄이면 새 WAL 파일을 더 빨리 감지하도록 복구의 반응성을 높일 수 있습니다. WAL 활동이 적은 시스템에서는 값을 늘리면 WAL 아카이브에 접근하는 데 필요한 요청의 양이 줄어듭니다. 이는 예를 들어 인프라에 접근한 횟수를 계산에 넣는 클라우드 환경에서 유용합니다.

    논리적 복제에서 이 매개변수는 실패하는 복제 적용 워커나 테이블/시퀀스 동기화 워커를 얼마나 자주 다시 생성할지도 제한합니다.

<a id="GUC-RECOVERY-MIN-APPLY-DELAY"></a>`recovery_min_apply_delay` (`integer`)
:   기본적으로 대기 서버는 가능한 한 빨리 송신 서버의 WAL 레코드를 복원합니다. 데이터 손실 오류를 바로잡을 기회를 제공하는, 시간이 지연된 데이터 사본을 두는 것이 유용할 수 있습니다. 이 매개변수를 사용하면 지정한 시간만큼 복구를 지연시킬 수 있습니다. 예를 들어 이 매개변수를 `5min`으로 설정하면, 대기 서버는 대기 서버의 시스템 시각이 주 서버가 보고한 커밋 시각보다 최소 5분 지났을 때만 각 트랜잭션 커밋을 재생합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 기본값은 0이며 지연을 추가하지 않습니다.

    서버 간의 복제 지연이 이 매개변수의 값을 초과할 수 있으며, 이 경우 지연을 추가하지 않습니다. 지연은 주 서버에서 기록된 WAL 타임스탬프와 대기 서버의 현재 시각 사이에서 계산된다는 점에 유의하세요. 네트워크 지연이나 계단식 복제 구성으로 인한 전송 지연은 실제 대기 시간을 크게 줄일 수 있습니다. 주 서버와 대기 서버의 시스템 시계가 동기화되어 있지 않으면 복구가 예상보다 일찍 레코드를 적용할 수 있지만, 이 매개변수의 유용한 설정은 서버 간의 일반적인 시간 편차보다 훨씬 크므로 큰 문제가 아닙니다.

    지연은 트랜잭션 커밋의 WAL 레코드에서만 발생합니다. 다른 레코드는 가능한 한 빨리 재생되며, 해당 커밋 레코드가 적용될 때까지 그 효과가 보이지 않도록 MVCC 가시성 규칙이 보장하므로 문제가 되지 않습니다.

    지연은 복구 중인 데이터베이스가 일관된 상태에 도달한 시점부터 대기 서버가 승격되거나 트리거될 때까지 발생합니다. 그 후 대기 서버는 더 기다리지 않고 복구를 끝냅니다.

    WAL 레코드는 적용할 준비가 될 때까지 대기 서버에 보관해야 합니다. 따라서 지연이 길수록 WAL 파일이 더 많이 쌓여 대기 서버의 `pg_wal` 디렉터리에 필요한 디스크 공간이 늘어납니다.

    이 매개변수는 스트리밍 물리적 복제 배포에 사용하기 위한 것이지만, 매개변수를 지정하면 충돌 복구를 제외한 모든 경우에 적용됩니다. 이 기능을 사용하면 `hot_standby_feedback`이 지연되어 주 서버에서 비대화가 발생할 수 있으므로, 둘을 함께 사용할 때는 주의하세요.

    !!! warning "Warning"

        `synchronous_commit`이 `remote_apply`로 설정되어 있으면 동기 복제가 이 설정의 영향을 받으며, 모든 `COMMIT`은 적용될 때까지 기다려야 합니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SYNC-REPLICATION-SLOTS"></a>`sync_replication_slots` (`boolean`)
:   물리적 대기 서버가 주 서버의 논리적 장애 조치 슬롯을 동기화할 수 있게 하여, 장애 조치 후 논리적 구독자가 새 주 서버에서 복제를 재개할 수 있게 합니다.

    기본적으로 비활성화되어 있습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

## 19.6.4. 구독자 {#RUNTIME-CONFIG-REPLICATION-SUBSCRIBER}

이 설정들은 논리적 복제 구독자의 동작을 제어합니다. 발행자에서 이 값들은 의미가 없습니다. 자세한 내용은 [29.13절](logical-replication-config.md)을 참고하세요.

<a id="GUC-MAX-ACTIVE-REPLICATION-ORIGINS"></a>`max_active_replication_origins` (`integer`)
:   동시에 추적할 수 있는 복제 오리진([48장](https://www.postgresql.org/docs/19/replication-origins.html) 참고)의 수를 지정하며, 사실상 서버에서 만들 수 있는 논리적 복제 구독의 수를 제한합니다. 현재 추적 중인 복제 오리진의 수([pg_replication_origin_status](https://www.postgresql.org/docs/19/view-pg-replication-origin-status.html)에 반영됨)보다 낮은 값으로 설정하면 서버가 시작되지 않습니다. 기본값은 10입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. `max_active_replication_origins`는 최소한 구독자에 추가할 구독 수에 테이블 동기화를 위한 여유분을 더한 값으로 설정해야 합니다.

<a id="GUC-MAX-LOGICAL-REPLICATION-WORKERS"></a>`max_logical_replication_workers` (`integer`)
:   논리적 복제 워커의 최대 수를 지정합니다. 여기에는 리더 적용 워커, 병렬 적용 워커, 테이블/시퀀스 동기화 워커가 포함됩니다.

    논리적 복제 워커는 `max_worker_processes`로 정의된 풀에서 가져옵니다.

    기본값은 4입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-MAX-SYNC-WORKERS-PER-SUBSCRIPTION"></a>`max_sync_workers_per_subscription` (`integer`)
:   구독당 동기화 워커의 최대 수입니다. 이 매개변수는 구독을 초기화하는 동안이나 새 테이블이 추가될 때 테이블의 초기 데이터 복사에 대한 병렬 처리의 양을 제어합니다. 시퀀스 동기화에도 추가 워커 하나가 필요합니다.

    현재 구독마다 테이블당 하나의 테이블 동기화 워커와 하나의 시퀀스 동기화 워커만 있을 수 있습니다.

    동기화 워커는 `max_logical_replication_workers`로 정의된 풀에서 가져옵니다.

    기본값은 2입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-MAX-PARALLEL-APPLY-WORKERS-PER-SUBSCRIPTION"></a>`max_parallel_apply_workers_per_subscription` (`integer`)
:   구독당 병렬 적용 워커의 최대 수입니다. 이 매개변수는 구독 매개변수 `streaming = parallel`을 사용하여 진행 중인 트랜잭션을 스트리밍할 때 병렬 처리의 양을 제어합니다.

    병렬 적용 워커는 `max_logical_replication_workers`로 정의된 풀에서 가져옵니다.

    기본값은 2입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.
