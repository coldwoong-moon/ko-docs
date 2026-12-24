<!-- 원문: https://www.postgresql.org/docs/19/protocol-replication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 54.4. 스트리밍 복제 프로토콜 {#PROTOCOL-REPLICATION}

스트리밍 복제를 시작하기 위해 프런트엔드는 시작 메시지에서 `replication` 매개변수를 보냅니다. 불리언 값 `true`(또는 `on`, `yes`, `1`)는 백엔드에 물리적 복제 walsender 모드로 들어가라고 지시합니다. 이 모드에서는 SQL 문 대신 아래에 나오는 소수의 복제 명령을 실행할 수 있습니다.

`replication` 매개변수의 값으로 `database`를 전달하면, 백엔드에 `dbname` 매개변수에 지정된 데이터베이스에 연결하여 논리적 복제 walsender 모드로 들어가라고 지시합니다. 논리적 복제 walsender 모드에서는 아래에 나오는 복제 명령뿐 아니라 일반 SQL 명령도 실행할 수 있습니다.

물리적 복제 walsender 모드와 논리적 복제 walsender 모드 모두에서 단순 쿼리 프로토콜만 사용할 수 있습니다.

복제 명령을 시험해 보기 위해, `replication` 옵션이 포함된 연결 문자열을 사용하여 psql이나 libpq를 사용하는 다른 도구로 복제 연결을 만들 수 있습니다. 예를 들면 다음과 같습니다.

```text
psql "dbname=postgres replication=database" -c "IDENTIFY_SYSTEM;"
```

하지만 (물리적 복제에는) [pg_receivewal](app-pgreceivewal.md)을, (논리적 복제에는) [pg_recvlogical](app-pgrecvlogical.md)을 사용하는 것이 더 유용한 경우가 많습니다.

[log_replication_commands](runtime-config-logging.md#GUC-LOG-REPLICATION-COMMANDS)가 활성화되어 있으면 복제 명령이 서버 로그에 기록됩니다.

복제 모드에서 받아들이는 명령은 다음과 같습니다.

<a id="PROTOCOL-REPLICATION-IDENTIFY-SYSTEM"></a>`IDENTIFY_SYSTEM`
:   서버에 자신을 식별하도록 요청합니다. 서버는 다음 네 필드를 담은 단일 행의 결과 집합으로 응답합니다.

    `systemid` (`text`)
    :   클러스터를 식별하는 고유한 시스템 식별자입니다. 대기 서버를 초기화하는 데 사용한 베이스 백업이 같은 클러스터에서 온 것인지 확인하는 데 사용할 수 있습니다.

    `timeline` (`int8`)
    :   현재 타임라인 ID입니다. 대기 서버가 주 서버와 일관되는지 확인하는 데도 유용합니다.

    `xlogpos` (`text`)
    :   현재 WAL 플러시 위치입니다. 스트리밍을 시작할 수 있는, 미리 쓰기 로그의 알려진 위치를 얻는 데 유용합니다.

    `dbname` (`text`)
    :   연결된 데이터베이스 또는 널입니다.

<a id="PROTOCOL-REPLICATION-SHOW"></a>`SHOW name`
:   서버에 런타임 매개변수의 현재 설정을 보내도록 요청합니다. SQL 명령 [SHOW](sql-show.md)와 비슷합니다.

    `name`
    :   런타임 매개변수의 이름입니다. 사용할 수 있는 매개변수는 [19장](runtime-config.md)에 설명되어 있습니다.

<a id="PROTOCOL-REPLICATION-TIMELINE-HISTORY"></a>`TIMELINE_HISTORY tli`
:   서버에 타임라인 `tli`의 타임라인 히스토리 파일을 보내도록 요청합니다. 서버는 다음 두 필드를 담은 단일 행의 결과 집합으로 응답합니다. 필드는 `text`로 표시되어 있지만, 실제로는 인코딩 변환 없이 원시 바이트를 반환합니다.

    `filename` (`text`)
    :   타임라인 히스토리 파일의 파일 이름입니다. 예: `00000002.history`.

    `content` (`text`)
    :   타임라인 히스토리 파일의 내용입니다.

<a id="PROTOCOL-REPLICATION-CREATE-REPLICATION-SLOT"></a>`CREATE_REPLICATION_SLOT slot_name` [ `TEMPORARY` ] { `PHYSICAL` | `LOGICAL output_plugin` } [ ( `option` [, ...] ) ]
:   물리적 복제 슬롯이나 논리적 복제 슬롯을 생성합니다. 복제 슬롯에 대한 자세한 내용은 [26.2.6절](warm-standby.md#STREAMING-REPLICATION-SLOTS)을 참고하세요.

    `slot_name`
    :   생성할 슬롯의 이름입니다. 유효한 복제 슬롯 이름이어야 합니다([26.2.6.1절](warm-standby.md#STREAMING-REPLICATION-SLOTS-MANIPULATION) 참고). `pg_conflict_detection`은 충돌 감지용으로 예약되어 있으므로 이름으로 사용할 수 없습니다.

    `output_plugin`
    :   논리적 디코딩에 사용되는 출력 플러그인의 이름입니다([47.6절](logicaldecoding-output-plugin.md) 참고).

    `TEMPORARY`
    :   이 복제 슬롯이 임시 슬롯임을 지정합니다. 임시 슬롯은 디스크에 저장되지 않으며, 오류가 발생하거나 세션이 끝나면 자동으로 삭제됩니다.

    다음 옵션이 지원됩니다.

    `TWO_PHASE [ boolean ]`
    :   참이면 이 논리적 복제 슬롯은 2단계 커밋의 디코딩을 지원합니다. 이 옵션을 사용하면 `PREPARE TRANSACTION`, `COMMIT PREPARED`, `ROLLBACK PREPARED` 같은 2단계 커밋 관련 명령이 디코딩되어 전송됩니다. 트랜잭션은 `PREPARE TRANSACTION` 시점에 디코딩되어 전송됩니다. 기본값은 거짓입니다.

    `RESERVE_WAL [ boolean ]`
    :   참이면 이 물리적 복제 슬롯은 즉시 WAL을 예약합니다. 그렇지 않으면 WAL은 스트리밍 복제 클라이언트가 연결할 때에만 예약됩니다. 기본값은 거짓입니다.

    `SNAPSHOT { 'export' | 'use' | 'nothing' }`
    :   논리적 슬롯 초기화 중에 생성된 스냅샷을 어떻게 할지 결정합니다. 기본값인 `'export'`는 다른 세션에서 사용할 수 있도록 스냅샷을 내보냅니다. 이 옵션은 트랜잭션 안에서 사용할 수 없습니다. `'use'`는 명령을 실행하는 현재 트랜잭션에 스냅샷을 사용합니다. 이 옵션은 트랜잭션 안에서 사용해야 하며, `CREATE_REPLICATION_SLOT`이 그 트랜잭션에서 실행되는 첫 명령이어야 합니다. 마지막으로 `'nothing'`은 평소처럼 스냅샷을 논리적 디코딩에만 사용하고 그 외에는 아무것도 하지 않습니다.

    `FAILOVER [ boolean ]`
    :   참이면 페일오버 후에 논리적 복제를 재개할 수 있도록 슬롯이 대기 서버로 동기화되게 합니다. 기본값은 거짓입니다.

    이 명령에 대한 응답으로 서버는 다음 필드를 담은 한 행의 결과 집합을 보냅니다.

    `slot_name` (`text`)
    :   새로 생성된 복제 슬롯의 이름입니다.

    `consistent_point` (`text`)
    :   슬롯이 일관된 상태가 된 WAL 위치입니다. 이 복제 슬롯에서 스트리밍을 시작할 수 있는 가장 이른 위치입니다.

    `snapshot_name` (`text`)
    :   명령이 내보낸 스냅샷의 식별자입니다. 스냅샷은 이 연결에서 새 명령이 실행되거나 복제 연결이 닫힐 때까지 유효합니다. 생성된 슬롯이 물리적 슬롯이면 널입니다.

    `output_plugin` (`text`)
    :   새로 생성된 복제 슬롯이 사용하는 출력 플러그인의 이름입니다. 생성된 슬롯이 물리적 슬롯이면 널입니다.

<a id="PROTOCOL-REPLICATION-CREATE-REPLICATION-SLOT-LEGACY"></a>`CREATE_REPLICATION_SLOT slot_name` [ `TEMPORARY` ] { `PHYSICAL` [ `RESERVE_WAL` ] | `LOGICAL output_plugin` [ `EXPORT_SNAPSHOT` | `NOEXPORT_SNAPSHOT` | `USE_SNAPSHOT` | `TWO_PHASE` ] }
:   이전 릴리스와의 호환성을 위해 `CREATE_REPLICATION_SLOT` 명령의 이 대체 구문도 여전히 지원됩니다.

<a id="PROTOCOL-REPLICATION-ALTER-REPLICATION-SLOT"></a>`ALTER_REPLICATION_SLOT slot_name` ( `option` [, ...] )
:   복제 슬롯의 정의를 변경합니다. 복제 슬롯에 대한 자세한 내용은 [26.2.6절](warm-standby.md#STREAMING-REPLICATION-SLOTS)을 참고하세요. 이 명령은 현재 논리적 복제 슬롯에 대해서만 지원됩니다.

    `slot_name`
    :   변경할 슬롯의 이름입니다. 유효한 복제 슬롯 이름이어야 합니다([26.2.6.1절](warm-standby.md#STREAMING-REPLICATION-SLOTS-MANIPULATION) 참고).

    다음 옵션이 지원됩니다.

    `TWO_PHASE [ boolean ]`
    :   참이면 이 논리적 복제 슬롯은 2단계 커밋의 디코딩을 지원합니다. 이 옵션을 사용하면 `PREPARE TRANSACTION`, `COMMIT PREPARED`, `ROLLBACK PREPARED` 같은 2단계 커밋 관련 명령이 디코딩되어 전송됩니다. 트랜잭션은 `PREPARE TRANSACTION` 시점에 디코딩되어 전송됩니다.

    `FAILOVER [ boolean ]`
    :   참이면 페일오버 후에 논리적 복제를 재개할 수 있도록 슬롯이 대기 서버로 동기화되게 합니다.

<a id="PROTOCOL-REPLICATION-READ-REPLICATION-SLOT"></a>`READ_REPLICATION_SLOT slot_name`
:   복제 슬롯과 관련된 일부 정보를 읽습니다. 복제 슬롯이 존재하지 않으면 `NULL` 값을 담은 튜플을 반환합니다. 이 명령은 현재 물리적 복제 슬롯에 대해서만 지원됩니다.

    이 명령에 대한 응답으로 서버는 다음 필드를 담은 한 행의 결과 집합을 반환합니다.

    `slot_type` (`text`)
    :   복제 슬롯의 유형으로, `physical` 또는 `NULL`입니다.

    `restart_lsn` (`text`)
    :   복제 슬롯의 `restart_lsn`입니다.

    `restart_tli` (`int8`)
    :   현재 타임라인 히스토리를 따를 때 `restart_lsn`과 연결된 타임라인 ID입니다.

<a id="PROTOCOL-REPLICATION-START-REPLICATION"></a>`START_REPLICATION` [ `SLOT slot_name` ] [ `PHYSICAL` ] `XXX/XXX` [ `TIMELINE tli` ]
:   서버에 WAL 위치 `XXX/XXX`에서 시작하여 WAL 스트리밍을 시작하도록 지시합니다. `TIMELINE` 옵션이 지정되면 스트리밍은 타임라인 `tli`에서 시작되고, 그렇지 않으면 서버의 현재 타임라인이 선택됩니다. 예를 들어 요청한 WAL 구간이 이미 재활용되었으면 서버는 오류로 응답할 수 있습니다. 성공하면 서버는 CopyBothResponse 메시지로 응답한 다음 프런트엔드로 WAL 스트리밍을 시작합니다.

    `slot_name`으로 슬롯의 이름을 제공하면, 복제가 진행됨에 따라 슬롯이 갱신되어 대기 서버에 어떤 WAL 세그먼트가 아직 필요한지, 그리고 `hot_standby_feedback`이 켜져 있으면 어떤 트랜잭션이 아직 필요한지 서버가 알 수 있습니다.

    클라이언트가 최신은 아니지만 서버 히스토리의 일부인 타임라인을 요청하면, 서버는 요청된 시작 지점부터 서버가 다른 타임라인으로 전환한 지점까지 그 타임라인의 모든 WAL을 스트리밍합니다. 클라이언트가 이전 타임라인의 정확히 끝에서 스트리밍을 요청하면 서버는 COPY 모드를 완전히 건너뜁니다.

    최신이 아닌 타임라인의 모든 WAL을 스트리밍한 뒤, 서버는 COPY 모드를 종료하여 스트리밍을 끝냅니다. 클라이언트도 COPY 모드를 종료하여 이를 확인 응답하면, 서버는 이 서버의 히스토리에서 다음 타임라인을 나타내는 한 행 두 열의 결과 집합을 보냅니다. 첫 번째 열은 다음 타임라인의 ID(`int8` 타입)이고, 두 번째 열은 전환이 일어난 WAL 위치(`text` 타입)입니다. 보통 전환 위치는 스트리밍된 WAL의 끝이지만, 서버가 승격되기 전에 자신이 아직 재생하지 않은 이전 타임라인의 WAL 일부를 보낼 수 있는 예외적인 경우가 있습니다. 마지막으로 서버는 두 개의 CommandComplete 메시지(하나는 CopyData를 끝내고, 다른 하나는 `START_REPLICATION` 자체를 끝냄)를 보내고, 새 명령을 받을 준비가 됩니다.

    WAL 데이터는 일련의 CopyData 메시지로 전송됩니다. 자세한 내용은 [54.6절](protocol-message-types.md)과 [54.7절](protocol-message-formats.md)을 참고하세요. (이렇게 하면 다른 정보를 섞을 수 있습니다. 특히 서버는 스트리밍을 시작한 뒤 장애가 발생하면 ErrorResponse 메시지를 보낼 수 있습니다.) 서버에서 클라이언트로 보내는 각 CopyData 메시지의 페이로드에는 다음 형식 중 하나의 메시지가 들어 있습니다.

    <a id="PROTOCOL-REPLICATION-WALDATA"></a>WALData (B)
    :   Byte1('w')
        :   메시지가 WAL 데이터임을 식별합니다.

        Int64
        :   이 메시지에 있는 WAL 데이터의 시작 지점입니다.

        Int64
        :   서버에 있는 WAL의 현재 끝입니다.

        Int64
        :   전송 시점의 서버 시스템 시계로, 2000-01-01 자정 이후의 마이크로초 수입니다.

        Byte`n`
        :   WAL 데이터 스트림의 한 구간입니다.

            단일 WAL 레코드는 두 개의 WALData 메시지에 나뉘지 않습니다. WAL 레코드가 WAL 페이지 경계를 넘어 이미 연속 레코드를 사용하여 나뉘어 있을 때는 페이지 경계에서 나뉠 수 있습니다. 즉 첫 번째 주 WAL 레코드와 그 연속 레코드는 서로 다른 WALData 메시지로 전송될 수 있습니다.

    <a id="PROTOCOL-REPLICATION-PRIMARY-KEEPALIVE-MESSAGE"></a>주 서버 킵얼라이브 메시지 (B)
    :   Byte1('k')
        :   메시지가 발신자 킵얼라이브임을 식별합니다.

        Int64
        :   서버에 있는 WAL의 현재 끝입니다.

        Int64
        :   전송 시점의 서버 시스템 시계로, 2000-01-01 자정 이후의 마이크로초 수입니다.

        Byte1
        :   1은 타임아웃으로 연결이 끊기는 것을 피하기 위해 클라이언트가 이 메시지에 가능한 한 빨리 응답해야 함을 의미합니다. 그렇지 않으면 0입니다.

    <a id="PROTOCOL-REPLICATION-PRIMARY-STATUS-UPDATE"></a>주 서버 상태 업데이트 (B)
    :   Byte1('s')
        :   메시지가 주 서버 상태 업데이트임을 식별합니다.

        Int64
        :   서버에 마지막으로 삽입된 WAL 레코드의 끝입니다.

        Int64
        :   현재 서버에서 커밋 단계에 있는 가장 오래된 트랜잭션 ID와 그 에포크입니다. 최상위 32비트는 에포크이고, 최하위 32비트는 트랜잭션 ID입니다. 서버에 활성 트랜잭션이 없으면 이 숫자는 다음에 할당될 트랜잭션 ID가 됩니다.

        Int64
        :   서버에서 다음에 할당될 트랜잭션 ID와 그 에포크입니다. 최상위 32비트는 에포크이고, 최하위 32비트는 트랜잭션 ID입니다.

        Int64
        :   전송 시점의 서버 시스템 시계로, 2000-01-01 자정 이후의 마이크로초 수입니다.

    수신 프로세스는 다음 메시지 형식 중 하나를 (역시 CopyData 메시지의 페이로드로) 사용하여 언제든지 발신자에게 응답을 보낼 수 있습니다.

    <a id="PROTOCOL-REPLICATION-STANDBY-STATUS-UPDATE"></a>대기 서버 상태 업데이트 (F)
    :   Byte1('r')
        :   메시지가 수신자 상태 업데이트임을 식별합니다.

        Int64
        :   대기 서버에서 받아 디스크에 쓴 마지막 WAL 바이트 + 1의 위치입니다.

        Int64
        :   대기 서버에서 디스크로 플러시된 마지막 WAL 바이트 + 1의 위치입니다.

        Int64
        :   대기 서버에서 적용된 마지막 WAL 바이트 + 1의 위치입니다.

        Int64
        :   전송 시점의 클라이언트 시스템 시계로, 2000-01-01 자정 이후의 마이크로초 수입니다.

        Byte1
        :   1이면 클라이언트가 서버에 이 메시지에 즉시 응답하도록 요청합니다. 서버에 핑을 보내 연결이 여전히 정상인지 시험하는 데 사용할 수 있습니다.

    <a id="PROTOCOL-REPLICATION-HOT-STANDBY-FEEDBACK-MESSAGE"></a>핫 스탠바이 피드백 메시지 (F)
    :   Byte1('h')
        :   메시지가 핫 스탠바이 피드백 메시지임을 식별합니다.

        Int64
        :   전송 시점의 클라이언트 시스템 시계로, 2000-01-01 자정 이후의 마이크로초 수입니다.

        Int32
        :   복제 슬롯의 `catalog_xmin`을 제외한, 대기 서버의 현재 전역 `xmin`입니다. 이 값과 뒤따르는 `catalog_xmin`이 모두 0이면, 이 연결에서 핫 스탠바이 피드백을 더 이상 보내지 않는다는 알림으로 취급됩니다. 이후 0이 아닌 메시지를 보내면 피드백 메커니즘을 다시 시작할 수 있습니다.

        Int32
        :   대기 서버의 전역 `xmin` xid의 에포크입니다.

        Int32
        :   대기 서버에 있는 복제 슬롯의 가장 낮은 `catalog_xmin`입니다. 대기 서버에 `catalog_xmin`이 없거나 핫 스탠바이 피드백을 비활성화하는 중이면 0으로 설정됩니다.

        Int32
        :   대기 서버의 `catalog_xmin` xid의 에포크입니다.

    <a id="PROTOCOL-REPLICATION-STANDBY-WAL-STATUS-REQUEST"></a>주 서버 상태 업데이트 요청 (F)
    :   Byte1('p')
        :   메시지가 주 서버 상태 업데이트에 대한 요청임을 식별합니다.

        Int64
        :   전송 시점의 클라이언트 시스템 시계로, 2000-01-01 자정 이후의 마이크로초 수입니다.

<a id="PROTOCOL-REPLICATION-START-REPLICATION-SLOT-LOGICAL"></a>`START_REPLICATION SLOT slot_name LOGICAL XXX/XXX` [ ( `option_name` [ `option_value` ] [, ...] ) ]
:   서버에 WAL 위치 `XXX/XXX`와 슬롯의 `confirmed_flush_lsn`([53.22절](view-pg-replication-slots.md) 참고) 중 더 큰 쪽에서 시작하여 논리적 복제를 위한 WAL 스트리밍을 시작하도록 지시합니다. 이 동작 덕분에 클라이언트는 처리할 데이터가 없을 때 로컬 LSN 상태를 갱신하지 않아도 되기가 더 쉬워집니다. 하지만 요청한 것과 다른 LSN에서 시작하면 특정 종류의 클라이언트 오류를 잡아내지 못할 수 있습니다. 따라서 클라이언트는 `START_REPLICATION`을 실행하기 전에 `confirmed_flush_lsn`이 예상과 일치하는지 확인하는 것이 좋을 수 있습니다.

    예를 들어 슬롯이 존재하지 않으면 서버는 오류로 응답할 수 있습니다. 성공하면 서버는 CopyBothResponse 메시지로 응답한 다음 프런트엔드로 WAL 스트리밍을 시작합니다.

    CopyBothResponse 메시지 안의 메시지는 두 개의 CommandComplete 메시지를 포함하여 `START_REPLICATION ... PHYSICAL`에 대해 설명한 것과 같은 형식입니다.

    선택한 슬롯과 연결된 출력 플러그인은 스트리밍할 출력을 처리하는 데 사용됩니다.

    `SLOT slot_name`
    :   변경 사항을 스트리밍할 슬롯의 이름입니다. 이 매개변수는 필수이며, `LOGICAL` 모드로 `CREATE_REPLICATION_SLOT`을 사용하여 생성한 기존 논리적 복제 슬롯에 해당해야 합니다.

    `XXX/XXX`
    :   스트리밍을 시작할 WAL 위치입니다.

    `option_name`
    :   슬롯의 논리적 디코딩 출력 플러그인에 전달되는 옵션의 이름입니다. 표준 플러그인(`pgoutput`)이 받아들이는 옵션은 [47.6.1.1절](logicaldecoding-output-plugin.md#LOGICALDECODING-PGOUTPUT-OPTIONS)을 참고하세요.

    `option_value`
    :   지정한 옵션과 연결된, 문자열 상수 형태의 선택적 값입니다.

<a id="PROTOCOL-REPLICATION-DROP-REPLICATION-SLOT"></a>`DROP_REPLICATION_SLOT slot_name` [ `WAIT` ]
:   복제 슬롯을 삭제하고 예약된 서버 측 리소스를 해제합니다.

    `slot_name`
    :   삭제할 슬롯의 이름입니다.

    `WAIT`
    :   이 옵션을 사용하면 슬롯이 활성 상태일 때 오류를 발생시키는 기본 동작 대신, 슬롯이 비활성 상태가 될 때까지 명령이 기다립니다.

<a id="PROTOCOL-REPLICATION-UPLOAD-MANIFEST"></a>`UPLOAD_MANIFEST`
:   증분 백업을 받기 위한 준비로 백업 매니페스트를 업로드합니다.

<a id="PROTOCOL-REPLICATION-BASE-BACKUP"></a>`BASE_BACKUP` [ ( `option` [, ...] ) ]
:   서버에 베이스 백업 스트리밍을 시작하도록 지시합니다. 시스템은 백업이 시작되기 전에 자동으로 백업 모드로 전환되고, 백업이 완료되면 백업 모드에서 벗어납니다. 다음 옵션을 받아들입니다.

    `LABEL 'label'`
    :   백업의 레이블을 설정합니다. 지정하지 않으면 백업 레이블 `base backup`이 사용됩니다. 레이블의 따옴표 규칙은 표준 SQL 문자열과 같습니다.

    `TARGET 'target'`
    :   백업을 어디로 보낼지 서버에 알립니다. 대상이 기본값인 `client`이면 백업 데이터가 클라이언트로 전송됩니다. `server`이면 백업 데이터가 서버에서 `TARGET_DETAIL` 옵션으로 지정한 경로 이름에 기록됩니다. `blackhole`이면 백업 데이터를 어디에도 보내지 않고 그냥 버립니다.

        `server` 대상을 사용하려면 슈퍼유저 권한이 있거나 `pg_write_server_files` 롤을 부여받아야 합니다.

    `TARGET_DETAIL 'detail'`
    :   백업 대상에 대한 추가 정보를 제공합니다.

        현재 이 옵션은 백업 대상이 `server`일 때만 사용할 수 있습니다. 백업을 기록할 서버 디렉터리를 지정합니다.

    `PROGRESS [ boolean ]`
    :   참으로 설정하면 진행 상황 보고를 생성하는 데 필요한 정보를 요청합니다. 이렇게 하면 각 테이블스페이스의 헤더에 대략적인 크기가 함께 전송되며, 이를 사용하여 스트림이 얼마나 진행되었는지 계산할 수 있습니다. 이 크기는 전송이 시작되기도 전에 모든 파일의 크기를 한 번 열거하여 계산하므로 성능에 부정적인 영향을 줄 수 있습니다. 특히 첫 데이터가 스트리밍되기까지 시간이 더 걸릴 수 있습니다. 증분 백업의 경우 각 파일은 디스크상의 크기가 아니라 아카이브에서 차지할 크기로 계산됩니다. 백업 중에 데이터베이스 파일이 변경될 수 있으므로 이 크기는 근사치일 뿐이며, 크기를 추정한 시점과 실제 파일을 보내는 시점 사이에 커지거나 작아질 수 있습니다. 기본값은 거짓입니다.

    `CHECKPOINT { 'fast' | 'spread' }`
    :   베이스 백업을 시작할 때 수행할 체크포인트의 유형을 설정합니다. 기본값은 `spread`입니다.

    `WAL [ boolean ]`
    :   참으로 설정하면 필요한 WAL 세그먼트를 백업에 포함합니다. 이렇게 하면 백업 시작과 백업 중지 사이의 모든 파일이 베이스 디렉터리 tar 파일의 `pg_wal` 디렉터리에 포함됩니다. 기본값은 거짓입니다.

    `WAIT [ boolean ]`
    :   참으로 설정하면 백업은 마지막으로 필요한 WAL 세그먼트가 아카이브될 때까지 기다리거나, WAL 아카이빙이 활성화되어 있지 않으면 경고를 냅니다. 거짓이면 백업은 기다리지도 경고하지도 않으며, 필요한 로그를 사용할 수 있게 할 책임은 클라이언트에 맡겨집니다. 기본값은 참입니다.

    `COMPRESSION 'method'`
    :   서버에 지정한 방법을 사용하여 백업을 압축하도록 지시합니다. 현재 지원되는 방법은 `gzip`, `lz4`, `zstd`입니다.

    `COMPRESSION_DETAIL detail`
    :   선택한 압축 방법에 대한 세부 사항을 지정합니다. `COMPRESSION` 옵션과 함께 사용할 때만 사용해야 합니다. 값이 정수이면 압축 수준을 지정합니다. 그렇지 않으면 각각 `keyword` 또는 `keyword=value` 형태인 항목을 쉼표로 구분한 목록이어야 합니다. 현재 지원되는 키워드는 `level`, `long`, `workers`입니다.

        `level` 키워드는 압축 수준을 설정합니다. `gzip`의 경우 압축 수준은 `1`에서 `9` 사이의 정수여야 하고(기본값은 `Z_DEFAULT_COMPRESSION` 또는 `-1`), `lz4`의 경우 1에서 12 사이의 정수여야 하며(기본값은 빠른 압축 모드인 `0`), `zstd`의 경우 `ZSTD_minCLevel()`(보통 `-131072`)에서 `ZSTD_maxCLevel()`(보통 `22`) 사이의 정수여야 합니다(기본값은 `ZSTD_CLEVEL_DEFAULT` 또는 `3`).

        `long` 키워드는 메모리를 더 많이 사용하는 대신 압축률을 높이는 장거리 매칭 모드를 활성화합니다. 장거리 모드는 `zstd`에서만 지원됩니다.

        `workers` 키워드는 병렬 압축에 사용할 스레드 수를 설정합니다. 병렬 압축은 `zstd`에서만 지원됩니다.

    `MAX_RATE rate`
    :   단위 시간당 서버에서 클라이언트로 전송되는 최대 데이터양을 제한(스로틀)합니다. 예상 단위는 초당 킬로바이트입니다. 이 옵션을 지정하면 값은 0이거나 32 kB부터 1 GB까지의 범위(양 끝 포함)에 있어야 합니다. 0을 전달하거나 옵션을 지정하지 않으면 전송에 제한이 없습니다.

    `TABLESPACE_MAP [ boolean ]`
    :   참이면 `pg_tblspc` 디렉터리에 있는 심볼릭 링크에 대한 정보를 `tablespace_map`이라는 파일에 포함합니다. 테이블스페이스 맵 파일에는 `pg_tblspc/` 디렉터리에 존재하는 각 심볼릭 링크 이름과 그 심볼릭 링크의 전체 경로가 들어 있습니다. 기본값은 거짓입니다.

    `VERIFY_CHECKSUMS [ boolean ]`
    :   참이면 체크섬이 활성화되어 있는 경우 베이스 백업 중에 체크섬을 검증합니다. 거짓이면 이를 건너뜁니다. 기본값은 참입니다.

    `MANIFEST manifest_option`
    :   이 옵션을 `yes` 또는 `force-encode` 값으로 지정하면 백업 매니페스트가 생성되어 백업과 함께 전송됩니다. 매니페스트는 포함될 수 있는 WAL 파일을 제외하고 백업에 있는 모든 파일의 목록입니다. 각 파일의 크기, 마지막 수정 시간, 선택적으로 체크섬도 저장합니다. `force-encode` 값은 모든 파일 이름을 16진수로 인코딩하도록 강제합니다. 그렇지 않으면 이 유형의 인코딩은 이름이 UTF8이 아닌 옥텟 시퀀스인 파일에 대해서만 수행됩니다. `force-encode`는 주로 백업 매니페스트를 읽는 클라이언트가 이 경우를 처리할 수 있는지 확인하는 테스트 용도입니다. 이전 릴리스와의 호환성을 위해 기본값은 `MANIFEST 'no'`입니다.

    `MANIFEST_CHECKSUMS checksum_algorithm`
    :   백업 매니페스트에 포함된 각 파일에 적용할 체크섬 알고리즘을 지정합니다. 현재 사용할 수 있는 알고리즘은 `NONE`, `CRC32C`, `SHA224`, `SHA256`, `SHA384`, `SHA512`입니다. 기본값은 `CRC32C`입니다.

    `INCREMENTAL`
    :   증분 백업을 요청합니다. 이 옵션으로 베이스 백업을 실행하기 전에 `UPLOAD_MANIFEST` 명령을 실행해야 합니다.

    백업이 시작되면 서버는 먼저 두 개의 일반 결과 집합을 보내고, 이어서 하나 이상의 CopyOutResponse 결과를 보냅니다.

    첫 번째 일반 결과 집합에는 두 열로 된 단일 행에 백업의 시작 위치가 들어 있습니다. 첫 번째 열에는 XLogRecPtr 형식의 시작 위치가 들어 있고, 두 번째 열에는 해당 타임라인 ID가 들어 있습니다.

    두 번째 일반 결과 집합에는 테이블스페이스마다 한 행이 있습니다. 이 행의 필드는 다음과 같습니다.

    `spcoid` (`oid`)
    :   테이블스페이스의 OID이며, 베이스 디렉터리이면 널입니다.

    `spclocation` (`text`)
    :   테이블스페이스 디렉터리의 전체 경로이며, 베이스 디렉터리이면 널입니다.

    `size` (`int8`)
    :   진행 상황 보고를 요청한 경우, 테이블스페이스에 대해 생성될 아카이브의 대략적인 크기(킬로바이트, 1024바이트 단위)입니다. 그렇지 않으면 널입니다. 이 크기는 서버 측 압축을 적용하기 전에 측정됩니다. 증분 백업의 경우 이 크기는 테이블스페이스의 크기보다 훨씬 작을 수 있습니다. 이전 백업 이후 변경되지 않았거나 일부만 변경된 릴레이션 파일은 변경된 블록만 담은 더 작은 증분 파일로 대체할 수 있기 때문입니다.

    두 번째 일반 결과 집합 뒤에 CopyOutResponse가 전송됩니다. 각 CopyData 메시지의 페이로드에는 다음 형식 중 하나의 메시지가 들어 있습니다.

    새 아카이브 (B)
    :   Byte1('n')
        :   메시지가 새 아카이브의 시작을 나타냄을 식별합니다. 주 데이터 디렉터리에 대한 아카이브 하나와 추가 테이블스페이스마다 아카이브 하나씩이 있습니다. 각각은 (POSIX 1003.1-2008 표준에 규정된 "ustar 교환 형식"을 따르는) tar 형식을 사용합니다.

        String
        :   이 아카이브의 파일 이름입니다.

        String
        :   주 데이터 디렉터리의 경우 빈 문자열입니다. 다른 테이블스페이스의 경우 이 아카이브가 생성된 원본 디렉터리의 전체 경로입니다.

    매니페스트 (B)
    :   Byte1('m')
        :   메시지가 백업 매니페스트의 시작을 나타냄을 식별합니다.

    아카이브 데이터 또는 매니페스트 데이터 (B)
    :   Byte1('d')
        :   메시지에 아카이브 데이터나 매니페스트 데이터가 들어 있음을 식별합니다.

        Byte`n`
        :   데이터 바이트입니다.

    진행 상황 보고 (B)
    :   Byte1('p')
        :   메시지가 진행 상황 보고임을 식별합니다.

        Int64
        :   백업이 시작된 이후 모든 테이블스페이스에 걸쳐 처리된 누적 바이트 수입니다. 서버 측 압축을 적용하기 전의 아카이브 데이터를 셉니다.

    CopyOutResponse가, 또는 그러한 응답이 모두 전송된 뒤, 시작 위치와 같은 형식으로 백업의 WAL 끝 위치를 담은 마지막 일반 결과 집합이 전송됩니다.

    데이터 디렉터리와 각 테이블스페이스의 tar 아카이브에는 PostgreSQL 파일이든 같은 디렉터리에 추가된 다른 파일이든 관계없이 디렉터리의 모든 파일이 들어 있습니다. 제외되는 파일은 다음뿐입니다.

    -   `postmaster.pid`

    -   `postmaster.opts`

    -   `pg_internal.init`(여러 디렉터리에 있음)

    -   `pgsql_tmp`로 시작하는 모든 파일이나 디렉터리와 임시 릴레이션 등, PostgreSQL 서버가 작동하는 동안 생성된 여러 가지 임시 파일과 디렉터리.

    -   로그되지 않는 릴레이션. 단, 복구 시 (빈) 로그되지 않는 릴레이션을 다시 생성하는 데 필요한 init 포크는 예외입니다.

    -   하위 디렉터리를 포함한 `pg_wal`. WAL 파일을 포함하여 백업을 실행하면 합성된 버전의 `pg_wal`이 포함되지만, 여기에는 백업이 작동하는 데 필요한 파일만 들어 있고 나머지 내용은 들어 있지 않습니다.

    -   `pg_dynshmem`, `pg_notify`, `pg_replslot`, `pg_serial`, `pg_snapshots`, `pg_stat_tmp`, `pg_subtrans`는 (심볼릭 링크이더라도) 빈 디렉터리로 복사됩니다.

    -   (위에 나열한 디렉터리에 대한 것이 아닌) 심볼릭 링크와 특수 장치 파일 및 운영 체제 파일처럼 일반 파일과 디렉터리가 아닌 파일은 건너뜁니다. (`pg_tblspc`의 심볼릭 링크는 유지됩니다.)

    서버의 기반 파일 시스템이 지원하면 소유자, 그룹, 파일 모드가 설정됩니다.

위의 모든 명령에서 `boolean` 타입의 매개변수를 지정할 때 `value` 부분은 생략할 수 있으며, 이는 `TRUE`를 지정하는 것과 같습니다.
