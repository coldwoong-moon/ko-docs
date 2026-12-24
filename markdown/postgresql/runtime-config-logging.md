<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-logging.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.8. 오류 보고와 로깅 {#RUNTIME-CONFIG-LOGGING}

## 19.8.1. 로그를 남길 위치 {#RUNTIME-CONFIG-LOGGING-WHERE}

<a id="GUC-LOG-DESTINATION"></a>`log_destination` (`string`)
:   PostgreSQL은 stderr, csvlog, jsonlog, syslog를 포함하여 서버 메시지를 로그로 남기는 여러 방법을 지원합니다. Windows에서는 eventlog도 지원합니다. 이 매개변수를 원하는 로그 대상을 쉼표로 구분한 목록으로 설정하세요. 기본값은 stderr에만 로그를 남기는 것입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    `log_destination`에 csvlog가 포함되어 있으면 로그 항목이 "쉼표로 구분된 값"(CSV) 형식으로 출력되며, 로그를 프로그램에 로드하기에 편리합니다. 자세한 내용은 [19.8.4절](#RUNTIME-CONFIG-LOGGING-CSVLOG)을 참고하세요. CSV 형식의 로그 출력을 생성하려면 [logging_collector](#GUC-LOGGING-COLLECTOR)가 활성화되어 있어야 합니다.

    `log_destination`에 jsonlog가 포함되어 있으면 로그 항목이 JSON 형식으로 출력되며, 로그를 프로그램에 로드하기에 편리합니다. 자세한 내용은 [19.8.5절](#RUNTIME-CONFIG-LOGGING-JSONLOG)을 참고하세요. JSON 형식의 로그 출력을 생성하려면 [logging_collector](#GUC-LOGGING-COLLECTOR)가 활성화되어 있어야 합니다.

    stderr, csvlog, jsonlog 중 하나라도 포함되어 있으면, 로깅 수집기가 현재 사용 중인 로그 파일의 위치와 관련 로깅 대상을 기록하기 위해 `current_logfiles` 파일이 만들어집니다. 이 파일을 사용하면 인스턴스가 현재 사용 중인 로그를 편리하게 찾을 수 있습니다. 다음은 이 파일 내용의 예입니다.

    ```text
    stderr log/postgresql.log
    csvlog log/postgresql.csv
    jsonlog log/postgresql.json
    ```

    `current_logfiles`는 교체로 인해 새 로그 파일이 만들어질 때와 `log_destination`이 다시 로드될 때 다시 만들어집니다. `log_destination`에 stderr, csvlog, jsonlog가 모두 포함되어 있지 않을 때와 로깅 수집기가 비활성화되어 있을 때 제거됩니다.

    !!! note "Note"

        대부분의 Unix 시스템에서 `log_destination`에 syslog 옵션을 사용하려면 시스템 syslog 데몬의 구성을 변경해야 합니다. PostgreSQL은 syslog 기능(facility) `LOCAL0`부터 `LOCAL7`까지에 로그를 남길 수 있지만([syslog_facility](#GUC-SYSLOG-FACILITY) 참고), 대부분의 플랫폼에서 기본 syslog 구성은 이런 메시지를 모두 버립니다. 작동하게 하려면 다음과 같은 내용을

        ```text
        local0.*    /var/log/postgresql
        ```

        syslog 데몬의 구성 파일에 추가해야 합니다.

        Windows에서 `log_destination`에 `eventlog` 옵션을 사용할 때는, Windows 이벤트 뷰어가 이벤트 로그 메시지를 깔끔하게 표시할 수 있도록 이벤트 소스와 그 라이브러리를 운영 체제에 등록해야 합니다. 자세한 내용은 [18.12절](event-log-registration.md)을 참고하세요.

<a id="GUC-LOGGING-COLLECTOR"></a>`logging_collector` (`boolean`)
:   이 매개변수는 *로깅 수집기*를 활성화합니다. 로깅 수집기는 stderr로 전송된 로그 메시지를 캡처하여 로그 파일로 리디렉션하는 백그라운드 프로세스입니다. 일부 메시지 타입은 syslog 출력에 나타나지 않을 수 있으므로, 이 방법이 syslog에 로그를 남기는 것보다 유용한 경우가 많습니다. (흔한 예로는 동적 링커 실패 메시지가 있고, `archive_command` 같은 스크립트가 만들어 내는 오류 메시지도 있습니다.) 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

    !!! note "Note"

        로깅 수집기를 사용하지 않고 stderr에 로그를 남길 수 있으며, 이 경우 로그 메시지는 서버의 stderr가 향하는 곳으로 갑니다. 하지만 이 방법은 로그 파일을 교체하는 편리한 방법을 제공하지 않으므로 로그 양이 적을 때만 적합합니다. 또한 일부 플랫폼에서는 로깅 수집기를 사용하지 않으면, 같은 로그 파일에 동시에 쓰는 여러 프로세스가 서로의 출력을 덮어쓸 수 있으므로 로그 출력이 사라지거나 깨질 수 있습니다.

    !!! note "Note"

        로깅 수집기는 메시지를 버리지 않도록 설계되었습니다. 따라서 부하가 극도로 높은 경우, 수집기가 뒤처졌을 때 추가 로그 메시지를 보내려는 서버 프로세스가 차단될 수 있습니다. 반면 syslog는 메시지를 쓸 수 없으면 버리는 쪽을 택하므로, 그런 경우 일부 메시지를 로그에 남기지 못할 수 있지만 시스템의 나머지 부분을 차단하지는 않습니다.

        로깅 수집기는 로그 메시지가 영구 저장소에 도달했다고 보장하지 않습니다. 시스템 충돌, 정전, 로그 파일을 쓰는 중의 오류로 인해 메시지가 여전히 사라질 수 있습니다.

<a id="GUC-LOG-DIRECTORY"></a>`log_directory` (`string`)
:   `logging_collector`가 활성화되어 있을 때 이 매개변수는 로그 파일을 만들 디렉터리를 결정합니다. 절대 경로로 지정하거나 클러스터 데이터 디렉터리를 기준으로 한 상대 경로로 지정할 수 있습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `log`입니다.

<a id="GUC-LOG-FILENAME"></a>`log_filename` (`string`)
:   `logging_collector`가 활성화되어 있을 때 이 매개변수는 만들어지는 로그 파일의 이름을 설정합니다. 값은 `strftime` 패턴으로 취급되므로, `%` 이스케이프를 사용하여 시간에 따라 달라지는 파일 이름을 지정할 수 있습니다. (시간대에 의존하는 `%` 이스케이프가 있으면 [log_timezone](#GUC-LOG-TIMEZONE)에 지정된 시간대에서 계산한다는 점에 유의하세요.) 지원되는 `%` 이스케이프는 Open Group의 [strftime](https://pubs.opengroup.org/onlinepubs/009695399/functions/strftime.html) 명세에 나열된 것과 비슷합니다. 시스템의 `strftime`을 직접 사용하지 않으므로 플랫폼별 (비표준) 확장은 작동하지 않는다는 점에 유의하세요. 기본값은 `postgresql-%Y-%m-%d_%H%M%S.log`입니다.

    이스케이프 없이 파일 이름을 지정한다면, 결국 전체 디스크가 가득 차지 않도록 로그 교체 유틸리티를 사용할 계획을 세워야 합니다. 8.4 이전 릴리스에서는 `%` 이스케이프가 없으면 PostgreSQL이 새 로그 파일의 생성 시각을 에포크로 덧붙였지만, 이제는 그렇지 않습니다.

    `log_destination`에서 CSV 형식 출력이 활성화되어 있으면, 타임스탬프가 적용된 로그 파일 이름에 `.csv`를 덧붙여 CSV 형식 출력의 파일 이름을 만듭니다. (`log_filename`이 `.log`로 끝나면 덧붙이는 대신 접미사를 바꿉니다.)

    `log_destination`에서 JSON 형식 출력이 활성화되어 있으면, 타임스탬프가 적용된 로그 파일 이름에 `.json`을 덧붙여 JSON 형식 출력의 파일 이름을 만듭니다. (`log_filename`이 `.log`로 끝나면 덧붙이는 대신 접미사를 바꿉니다.)

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-LOG-FILE-MODE"></a>`log_file_mode` (`integer`)
:   Unix 시스템에서 `logging_collector`가 활성화되어 있을 때 이 매개변수는 로그 파일의 권한을 설정합니다. (Microsoft Windows에서는 이 매개변수가 무시됩니다.) 매개변수 값은 `chmod`와 `umask` 시스템 호출이 받아들이는 형식으로 지정한 숫자 모드여야 합니다. (관례적인 8진수 형식을 사용하려면 숫자가 `0`(영)으로 시작해야 합니다.)

    기본 권한은 `0600`이며, 서버 소유자만 로그 파일을 읽거나 쓸 수 있다는 뜻입니다. 흔히 유용한 다른 설정은 소유자 그룹의 멤버가 파일을 읽을 수 있게 하는 `0640`입니다. 하지만 이런 설정을 활용하려면 파일을 클러스터 데이터 디렉터리 밖에 저장하도록 [log_directory](#GUC-LOG-DIRECTORY)를 변경해야 한다는 점에 유의하세요. 어떤 경우든 로그 파일에는 민감한 데이터가 들어 있을 수 있으므로, 누구나 읽을 수 있게 하는 것은 현명하지 않습니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-LOG-ROTATION-AGE"></a>`log_rotation_age` (`integer`)
:   `logging_collector`가 활성화되어 있을 때 이 매개변수는 개별 로그 파일을 사용하는 최대 시간을 결정하며, 이 시간이 지나면 새 로그 파일을 만듭니다. 단위 없이 값을 지정하면 분으로 간주합니다. 기본값은 24시간입니다. 시간을 기준으로 새 로그 파일을 만드는 기능을 비활성화하려면 0으로 설정하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-LOG-ROTATION-SIZE"></a>`log_rotation_size` (`integer`)
:   `logging_collector`가 활성화되어 있을 때 이 매개변수는 개별 로그 파일의 최대 크기를 결정합니다. 로그 파일에 이 양만큼 데이터를 내보낸 후 새 로그 파일을 만듭니다. 단위 없이 값을 지정하면 킬로바이트로 간주합니다. 기본값은 10메가바이트입니다. 크기를 기준으로 새 로그 파일을 만드는 기능을 비활성화하려면 0으로 설정하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-LOG-TRUNCATE-ON-ROTATION"></a>`log_truncate_on_rotation` (`boolean`)
:   `logging_collector`가 활성화되어 있을 때 이 매개변수를 켜면 PostgreSQL은 이름이 같은 기존 로그 파일에 덧붙이지 않고 파일을 잘라 냅니다(덮어씁니다). 다만 시간을 기준으로 한 교체로 새 파일을 열 때만 잘라 내며, 서버를 시작할 때나 크기를 기준으로 교체할 때는 그렇게 하지 않습니다. 꺼져 있으면 모든 경우에 기존 파일에 덧붙입니다. 예를 들어 이 설정을 `postgresql-%H.log` 같은 `log_filename`과 함께 사용하면, 시간별 로그 파일 24개를 생성한 다음 순환하면서 덮어씁니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    예: `server_log.Mon`, `server_log.Tue` 등의 이름으로 하루에 로그 파일 하나씩 7일치 로그를 보관하고, 지난주의 로그를 이번 주의 로그로 자동으로 덮어쓰려면 `log_filename`을 `server_log.%a`로, `log_truncate_on_rotation`을 `on`으로, `log_rotation_age`를 `1440`으로 설정합니다.

    예: 한 시간에 로그 파일 하나씩 24시간치 로그를 보관하되, 로그 파일 크기가 1GB를 초과하면 더 일찍 교체하려면 `log_filename`을 `server_log.%H%M`으로, `log_truncate_on_rotation`을 `on`으로, `log_rotation_age`를 `60`으로, `log_rotation_size`를 `1000000`으로 설정합니다. `log_filename`에 `%M`을 포함하면, 크기를 기준으로 한 교체가 일어날 때 그 시간의 처음 파일 이름과 다른 파일 이름을 선택할 수 있습니다.

<a id="GUC-SYSLOG-FACILITY"></a>`syslog_facility` (`enum`)
:   syslog에 로그를 남기도록 활성화되어 있을 때 이 매개변수는 사용할 syslog "기능(facility)"을 결정합니다. `LOCAL0`, `LOCAL1`, `LOCAL2`, `LOCAL3`, `LOCAL4`, `LOCAL5`, `LOCAL6`, `LOCAL7` 중에서 선택할 수 있으며, 기본값은 `LOCAL0`입니다. 시스템 syslog 데몬의 문서도 참고하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SYSLOG-IDENT"></a>`syslog_ident` (`string`)
:   syslog에 로그를 남기도록 활성화되어 있을 때 이 매개변수는 syslog 로그에서 PostgreSQL 메시지를 식별하는 데 사용할 프로그램 이름을 결정합니다. 기본값은 `postgres`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SYSLOG-SEQUENCE-NUMBERS"></a>`syslog_sequence_numbers` (`boolean`)
:   syslog에 로그를 남기고 이 매개변수가 켜져 있으면(기본값), 각 메시지 앞에 증가하는 시퀀스 번호(예: `[2]`)가 붙습니다. 이렇게 하면 많은 syslog 구현이 기본적으로 수행하는 "--- last message repeated N times ---" 억제를 우회합니다. 더 최신의 syslog 구현에서는 반복 메시지 억제를 구성할 수 있으므로(예: rsyslog의 `$RepeatedMsgReduction`) 필요하지 않을 수 있습니다. 또한 실제로 반복 메시지를 억제하고 싶다면 이 매개변수를 끌 수 있습니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-SYSLOG-SPLIT-MESSAGES"></a>`syslog_split_messages` (`boolean`)
:   syslog에 로그를 남기도록 활성화되어 있을 때 이 매개변수는 메시지를 syslog에 전달하는 방식을 결정합니다. 켜져 있으면(기본값) 메시지를 줄 단위로 나누고, 긴 줄은 전통적인 syslog 구현의 일반적인 크기 제한인 1024바이트에 맞도록 나눕니다. 꺼져 있으면 PostgreSQL 서버 로그 메시지를 그대로 syslog 서비스에 전달하며, 크기가 클 수 있는 메시지를 처리하는 것은 syslog 서비스에 달려 있습니다.

    syslog가 최종적으로 텍스트 파일에 로그를 남긴다면 어느 쪽이든 결과는 같으며, 대부분의 syslog 구현은 큰 메시지를 처리하지 못하거나 처리하도록 특별히 구성해야 하므로 설정을 켜 두는 것이 가장 좋습니다. 하지만 syslog가 최종적으로 다른 매체에 쓴다면, 메시지를 논리적으로 함께 유지하는 것이 필요하거나 더 유용할 수 있습니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-EVENT-SOURCE"></a>`event_source` (`string`)
:   이벤트 로그에 로그를 남기도록 활성화되어 있을 때 이 매개변수는 로그에서 PostgreSQL 메시지를 식별하는 데 사용할 프로그램 이름을 결정합니다. 기본값은 `PostgreSQL`입니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

## 19.8.2. 로그를 남길 시점 {#RUNTIME-CONFIG-LOGGING-WHEN}

<a id="GUC-LOG-MIN-MESSAGES"></a>`log_min_messages` (`string`)
:   서버 로그에 쓸 [메시지 수준](#RUNTIME-CONFIG-SEVERITY-LEVELS)을 제어합니다. 값은 0개 이상의 `process type:level` 항목과 정확히 하나의 필수 `level` 항목을 쉼표로 구분한 목록이며, 후자는 나열되지 않은 프로세스 타입의 기본값이 됩니다. 유효한 프로세스 타입은 아래 표에 나열되어 있습니다.

    -   `archiver`
    -   `autovacuum`
    -   `backend`
    -   `bgworker`
    -   `bgwriter`
    -   `checkpointer`
    -   `ioworker`
    -   `postmaster`
    -   `slotsyncworker`
    -   `startup`
    -   `syslogger`
    -   `walreceiver`
    -   `walsender`
    -   `walsummarizer`
    -   `walwriter`

    유효한 `level` 값은 `DEBUG5`, `DEBUG4`, `DEBUG3`, `DEBUG2`, `DEBUG1`, `INFO`, `NOTICE`, `WARNING`, `ERROR`, `LOG`, `FATAL`, `PANIC`입니다. 각 수준에는 그 뒤에 나오는 모든 수준이 포함됩니다. 뒤에 나오는 수준일수록 로그에 보내는 메시지가 적습니다. 기본값은 `WARNING`이며, 모든 프로세스 타입에 그 수준을 적용합니다. 여기서 `LOG`의 순위는 [client_min_messages](runtime-config-client.md#GUC-CLIENT-MIN-MESSAGES)에서와 다르다는 점에 유의하세요. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    예: `walsender`와 `autovacuum`은 `DEBUG1` 수준으로, 나머지는 모두 `ERROR` 수준으로 로그를 남기려면 `log_min_messages`를 `error, walsender:debug1, autovacuum:debug1`로 설정합니다.

<a id="GUC-LOG-MIN-ERROR-STATEMENT"></a>`log_min_error_statement` (`enum`)
:   오류 상태를 일으킨 SQL 문 중 서버 로그에 기록할 것을 제어합니다. 지정한 [심각도](#RUNTIME-CONFIG-SEVERITY-LEVELS) 이상의 메시지에 대한 로그 항목에 현재 SQL 문이 포함됩니다. 유효한 값은 `DEBUG5`, `DEBUG4`, `DEBUG3`, `DEBUG2`, `DEBUG1`, `INFO`, `NOTICE`, `WARNING`, `ERROR`, `LOG`, `FATAL`, `PANIC`입니다. 기본값은 `ERROR`이며, 오류, 로그 메시지, 치명적인 오류, 패닉을 일으킨 문장을 로그에 남긴다는 뜻입니다. 실패한 문장의 로깅을 사실상 끄려면 이 매개변수를 `PANIC`으로 설정하세요. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-LOG-MIN-DURATION-STATEMENT"></a>`log_min_duration_statement` (`integer`)
:   완료된 문장이 최소한 지정한 시간 동안 실행되었다면 그 지속 시간을 로그에 남깁니다. 예를 들어 `250ms`로 설정하면 250ms 이상 실행된 모든 SQL 문을 로그에 남깁니다. 이 매개변수를 활성화하면 애플리케이션에서 최적화되지 않은 쿼리를 찾아내는 데 도움이 될 수 있습니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 0으로 설정하면 모든 문장의 지속 시간을 출력합니다. `-1`(기본값)은 문장 지속 시간의 로깅을 비활성화합니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    이 설정은 [log_min_duration_sample](#GUC-LOG-MIN-DURATION-SAMPLE)을 재정의합니다. 즉 지속 시간이 이 설정을 초과하는 쿼리는 샘플링 대상이 아니며 항상 로그에 남습니다.

    확장 쿼리 프로토콜을 사용하는 클라이언트의 경우 Parse, Bind, Execute 단계의 지속 시간을 각각 로그에 남깁니다.

    !!! note "Note"

        이 옵션을 [log_statement](#GUC-LOG-STATEMENT)와 함께 사용하면, `log_statement` 때문에 로그에 남은 문장의 텍스트는 지속 시간 로그 메시지에서 반복되지 않습니다. syslog를 사용하지 않는다면, 프로세스 ID나 세션 ID를 사용하여 문장 메시지를 나중의 지속 시간 메시지와 연결할 수 있도록 [log_line_prefix](#GUC-LOG-LINE-PREFIX)를 사용하여 PID나 세션 ID를 로그에 남기는 것을 권장합니다.

<a id="GUC-LOG-MIN-DURATION-SAMPLE"></a>`log_min_duration_sample` (`integer`)
:   최소한 지정한 시간 동안 실행된 완료된 문장의 지속 시간을 샘플링할 수 있게 합니다. [log_min_duration_statement](#GUC-LOG-MIN-DURATION-STATEMENT)와 같은 종류의 로그 항목을 만들지만 실행된 문장의 일부에 대해서만 만들며, 샘플 비율은 [log_statement_sample_rate](#GUC-LOG-STATEMENT-SAMPLE-RATE)로 제어합니다. 예를 들어 `100ms`로 설정하면 100ms 이상 실행된 모든 SQL 문이 샘플링 대상으로 고려됩니다. 트래픽이 너무 많아 모든 쿼리를 로그에 남길 수 없을 때 이 매개변수를 활성화하면 도움이 될 수 있습니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 0으로 설정하면 모든 문장의 지속 시간을 샘플링합니다. `-1`(기본값)은 문장 지속 시간의 샘플링을 비활성화합니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    이 설정은 `log_min_duration_statement`보다 우선순위가 낮습니다. 즉 지속 시간이 `log_min_duration_statement`를 초과하는 문장은 샘플링 대상이 아니며 항상 로그에 남습니다.

    `log_min_duration_statement`에 대한 다른 참고 사항은 이 설정에도 적용됩니다.

<a id="GUC-LOG-STATEMENT-SAMPLE-RATE"></a>`log_statement_sample_rate` (`floating point`)
:   지속 시간이 [log_min_duration_sample](#GUC-LOG-MIN-DURATION-SAMPLE)을 초과하는 문장 중 로그에 남길 비율을 결정합니다. 샘플링은 확률적입니다. 예를 들어 `0.5`는 통계적으로 주어진 문장이 로그에 남을 확률이 2분의 1이라는 뜻입니다. 기본값은 `1.0`이며, 샘플링된 모든 문장을 로그에 남긴다는 뜻입니다. 0으로 설정하면 `log_min_duration_sample`을 `-1`로 설정한 것과 마찬가지로 샘플링된 문장 지속 시간의 로깅이 비활성화됩니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-LOG-TRANSACTION-SAMPLE-RATE"></a>`log_transaction_sample_rate` (`floating point`)
:   다른 이유로 로그에 남는 문장 외에, 모든 문장을 로그에 남길 트랜잭션의 비율을 설정합니다. 문장의 지속 시간과 관계없이 새 트랜잭션마다 적용됩니다. 샘플링은 확률적입니다. 예를 들어 `0.1`은 통계적으로 주어진 트랜잭션이 로그에 남을 확률이 10분의 1이라는 뜻입니다. `log_transaction_sample_rate`는 트랜잭션의 샘플을 구성하는 데 도움이 될 수 있습니다. 기본값은 `0`이며, 추가 트랜잭션의 문장을 로그에 남기지 않는다는 뜻입니다. `1`로 설정하면 모든 트랜잭션의 모든 문장을 로그에 남깁니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    !!! note "Note"

        문장을 로그에 남기는 모든 옵션과 마찬가지로 이 옵션은 상당한 오버헤드를 추가할 수 있습니다.

<a id="GUC-LOG-STARTUP-PROGRESS-INTERVAL"></a>`log_startup_progress_interval` (`integer`)
:   시작 프로세스가 아직 진행 중인 오래 실행되는 작업에 대한 메시지를 로그에 남기기까지의 시간과, 그 작업에 대한 이후 진행 메시지 사이의 간격을 설정합니다. 기본값은 10초입니다. `0`으로 설정하면 이 기능이 비활성화됩니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 이 설정은 각 작업에 별도로 적용됩니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

    예를 들어 데이터 디렉터리를 동기화하는 데 25초가 걸리고 그 후 로그를 남기지 않는 릴레이션을 재설정하는 데 8초가 걸리며 이 설정이 기본값인 10초라면, 데이터 디렉터리 동기화에 대해서는 10초 동안 진행된 후와 20초 동안 진행된 후에 메시지를 로그에 남기지만, 로그를 남기지 않는 릴레이션의 재설정에 대해서는 아무것도 로그에 남기지 않습니다.

[표 19.3](#RUNTIME-CONFIG-SEVERITY-LEVELS)에서는 PostgreSQL이 사용하는 메시지 심각도 수준을 설명합니다. 로깅 출력을 syslog나 Windows의 eventlog로 보내면 심각도 수준은 표에 보인 대로 변환됩니다.

<a id="RUNTIME-CONFIG-SEVERITY-LEVELS"></a>**표 19.3. 메시지 심각도 수준**

| 심각도 | 사용법 | syslog | eventlog |
| --- | --- | --- | --- |
| `DEBUG1 .. DEBUG5` | 개발자가 사용할 정보를 단계적으로 더 자세히 제공합니다. | `DEBUG` | `INFORMATION` |
| `INFO` | 사용자가 암시적으로 요청한 정보를 제공합니다. 예: `VACUUM VERBOSE`의 출력. | `INFO` | `INFORMATION` |
| `NOTICE` | 사용자에게 도움이 될 수 있는 정보를 제공합니다. 예: 긴 식별자가 잘렸다는 알림. | `NOTICE` | `INFORMATION` |
| `WARNING` | 발생할 가능성이 있는 문제에 대해 경고합니다. 예: 트랜잭션 블록 밖의 `COMMIT`. | `NOTICE` | `WARNING` |
| `ERROR` | 현재 명령을 중단시킨 오류를 보고합니다. | `WARNING` | `ERROR` |
| `LOG` | 관리자가 관심을 가질 만한 정보를 보고합니다. 예: 체크포인트 활동. | `INFO` | `INFORMATION` |
| `FATAL` | 현재 세션을 중단시킨 오류를 보고합니다. | `ERR` | `ERROR` |
| `PANIC` | 모든 데이터베이스 세션을 중단시킨 오류를 보고합니다. | `CRIT` | `ERROR` |

## 19.8.3. 로그에 남길 내용 {#RUNTIME-CONFIG-LOGGING-WHAT}

!!! note "Note"

    무엇을 로그에 남길지에 대한 선택은 보안에 영향을 줄 수 있습니다. [24.3절](logfile-maintenance.md)을 참고하세요.

<a id="GUC-APPLICATION-NAME"></a>`application_name` (`string`)
:   `application_name`은 `NAMEDATALEN`자(표준 빌드에서는 64자)보다 짧은 임의의 문자열일 수 있습니다. 일반적으로 애플리케이션이 서버에 연결할 때 설정합니다. 이 이름은 `pg_stat_activity` 뷰에 표시되고 CSV 로그 항목에 포함됩니다. [log_line_prefix](#GUC-LOG-LINE-PREFIX) 매개변수를 사용하여 일반 로그 항목에도 포함할 수 있습니다. `application_name` 값에는 출력 가능한 ASCII 문자만 사용할 수 있습니다. 다른 문자는 [C 스타일 16진수 이스케이프](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS-ESCAPE)로 바뀝니다.

<a id="GUC-DEBUG-PRINT-RAW-PARSE"></a>`debug_print_raw_parse` (`boolean`)
`debug_print_parse` (`boolean`)
`debug_print_rewritten` (`boolean`)
`debug_print_plan` (`boolean`)
:   이 매개변수들은 여러 디버깅 출력을 내보내도록 활성화합니다. 설정하면 실행되는 각 쿼리에 대해 결과로 나온 원시 구문 분석 트리, 구문 분석 트리, 쿼리 재작성기의 출력, 실행 플랜을 출력합니다. 이 메시지들은 `LOG` 메시지 수준으로 나오므로, 기본적으로 서버 로그에는 나타나지만 클라이언트로는 전송되지 않습니다. [client_min_messages](runtime-config-client.md#GUC-CLIENT-MIN-MESSAGES)나 [log_min_messages](#GUC-LOG-MIN-MESSAGES)를 조정하여 이를 변경할 수 있습니다. 이 매개변수들은 기본적으로 꺼져 있습니다.

<a id="GUC-DEBUG-PRETTY-PRINT"></a>`debug_pretty_print` (`boolean`)
:   `debug_pretty_print`를 설정하면 `debug_print_raw_parse`, `debug_print_parse`, `debug_print_rewritten`, `debug_print_plan`이 만들어 내는 메시지를 들여씁니다. 꺼져 있을 때 사용하는 "압축된" 형식보다 읽기 쉽지만 훨씬 긴 출력이 나옵니다. 기본적으로 켜져 있습니다.

<a id="GUC-LOG-AUTOVACUUM-MIN-DURATION"></a>`log_autovacuum_min_duration` (`integer`)
:   autovacuum이 실행한 vacuum 동작이 최소한 지정한 시간 동안 실행되었다면 로그에 남깁니다. 0으로 설정하면 autovacuum의 모든 vacuum 동작을 로그에 남깁니다. `-1`은 autovacuum의 vacuum 동작 로깅을 비활성화합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 예를 들어 `250ms`로 설정하면 250ms 이상 실행된 모든 자동 vacuum을 로그에 남깁니다. 또한 이 매개변수가 `-1`이 아닌 값으로 설정되어 있으면, 충돌하는 잠금이나 동시에 삭제된 릴레이션 때문에 autovacuum의 vacuum 동작을 건너뛴 경우 메시지를 로그에 남깁니다. 기본값은 `10min`입니다. 이 매개변수를 활성화하면 autovacuum의 vacuum 활동을 추적하는 데 도움이 될 수 있습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-LOG-AUTOANALYZE-MIN-DURATION"></a>`log_autoanalyze_min_duration` (`integer`)
:   autovacuum이 실행한 analyze 동작이 최소한 지정한 시간 동안 실행되었다면 로그에 남깁니다. 0으로 설정하면 autovacuum의 모든 analyze 동작을 로그에 남깁니다. `-1`은 autovacuum의 analyze 동작 로깅을 비활성화합니다. 단위 없이 값을 지정하면 밀리초로 간주합니다. 예를 들어 `250ms`로 설정하면 250ms 이상 실행된 모든 자동 analyze를 로그에 남깁니다. 또한 이 매개변수가 `-1`이 아닌 값으로 설정되어 있으면, 충돌하는 잠금이나 동시에 삭제된 릴레이션 때문에 autovacuum의 analyze 동작을 건너뛴 경우 메시지를 로그에 남깁니다. 기본값은 `10min`입니다. 이 매개변수를 활성화하면 autovacuum의 analyze 활동을 추적하는 데 도움이 될 수 있습니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 단, 테이블 저장소 매개변수를 변경하여 개별 테이블에 대해 이 설정을 재정의할 수 있습니다.

<a id="GUC-LOG-CHECKPOINTS"></a>`log_checkpoints` (`boolean`)
:   체크포인트와 재시작 지점을 서버 로그에 남깁니다. 로그 메시지에는 쓴 버퍼 수와 쓰는 데 걸린 시간을 포함한 몇 가지 통계가 포함됩니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 on입니다.

<a id="GUC-LOG-CONNECTIONS"></a>`log_connections` (`string`)
:   서버에 대한 각 연결의 여러 측면을 로그에 남깁니다. 기본값은 빈 문자열 `''`이며, 모든 연결 로깅을 비활성화합니다. 다음 옵션을 단독으로 또는 쉼표로 구분한 목록으로 지정할 수 있습니다.

    <a id="LOG-CONNECTIONS-OPTIONS"></a>**표 19.4. 연결 로깅 옵션**

    | 이름 | 설명 |
    | --- | --- |
    | `receipt` | 연결을 받았음을 로그에 남깁니다. |
    | `authentication` | 인증 방법이 사용자를 식별하는 데 사용한 원래 신원을 로그에 남깁니다. 대부분의 경우 신원 문자열은 PostgreSQL 사용자 이름과 일치하지만, 일부 서드파티 인증 방법은 서버가 저장하기 전에 원래 사용자 식별자를 변경할 수 있습니다. 실패한 인증은 이 설정의 값과 관계없이 항상 로그에 남습니다. |
    | `authorization` | 인가가 성공적으로 완료되었음을 로그에 남깁니다. 이 시점에는 연결이 설정되었지만 백엔드가 아직 완전히 준비되지 않았습니다. 로그 메시지에는 인가된 사용자 이름과, 해당하는 경우 데이터베이스 이름 및 애플리케이션 이름이 포함됩니다. |
    | `setup_durations` | 연결이 첫 번째 쿼리를 실행할 준비가 될 때까지 연결을 설정하고 백엔드를 준비하는 데 걸린 시간을 로그에 남깁니다. 로그 메시지에는 세 가지 지속 시간이 포함됩니다. 전체 설정 지속 시간(postmaster가 들어오는 연결을 받아들일 때 시작하여 연결이 쿼리를 받을 준비가 되면 끝남), 새 백엔드를 포크하는 데 걸린 시간, 사용자를 인증하는 데 걸린 시간입니다. |
    | `all` | 모든 옵션을 지정하는 것과 같은 편의용 별칭입니다. 다른 옵션의 목록에 `all`을 지정하면 연결의 모든 측면을 로그에 남깁니다. |

    연결 종료의 로깅은 [log_disconnections](#GUC-LOG-DISCONNECTIONS)로 별도로 제어합니다.

    하위 호환성을 위해 `on`, `off`, `true`, `false`, `yes`, `no`, `1`, `0`도 여전히 지원됩니다. 긍정 값은 `receipt`, `authentication`, `authorization` 옵션을 지정하는 것과 같습니다.

    슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 세션을 시작할 때 이 매개변수를 변경할 수 있으며, 세션 안에서는 전혀 변경할 수 없습니다.

    !!! note "Note"

        psql 같은 일부 클라이언트 프로그램은 비밀번호가 필요한지 판단하는 동안 두 번 연결을 시도하므로, "connection received" 메시지가 중복된다고 해서 반드시 문제가 있는 것은 아닙니다.

<a id="GUC-LOG-DISCONNECTIONS"></a>`log_disconnections` (`boolean`)
:   세션 종료를 로그에 남깁니다. 로그 출력은 `log_connections`와 비슷한 정보에 세션의 지속 시간을 더하여 제공합니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 세션을 시작할 때 이 매개변수를 변경할 수 있으며, 세션 안에서는 전혀 변경할 수 없습니다. 기본값은 `off`입니다.

<a id="GUC-LOG-DURATION"></a>`log_duration` (`boolean`)
:   완료된 모든 문장의 지속 시간을 로그에 남깁니다. 기본값은 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    확장 쿼리 프로토콜을 사용하는 클라이언트의 경우 Parse, Bind, Execute 단계의 지속 시간을 각각 로그에 남깁니다.

    !!! note "Note"

        `log_duration`을 활성화하는 것과 [log_min_duration_statement](#GUC-LOG-MIN-DURATION-STATEMENT)를 0으로 설정하는 것의 차이는, `log_min_duration_statement`를 초과하면 쿼리 텍스트를 강제로 로그에 남기지만 이 옵션은 그렇지 않다는 것입니다. 따라서 `log_duration`이 `on`이고 `log_min_duration_statement`가 양수 값이면, 모든 지속 시간을 로그에 남기지만 쿼리 텍스트는 임계값을 초과하는 문장에만 포함됩니다. 이 동작은 부하가 높은 설치에서 통계를 수집할 때 유용할 수 있습니다.

<a id="GUC-LOG-ERROR-VERBOSITY"></a>`log_error_verbosity` (`enum`)
:   로그에 남는 각 메시지에 대해 서버 로그에 쓸 세부 정보의 양을 제어합니다. 유효한 값은 `TERSE`, `DEFAULT`, `VERBOSE`이며, 뒤로 갈수록 표시되는 메시지에 더 많은 필드를 추가합니다. `TERSE`는 `DETAIL`, `HINT`, `QUERY`, `CONTEXT` 오류 정보를 로그에 남기지 않습니다. `VERBOSE` 출력에는 `SQLSTATE` 오류 코드([부록 A](https://www.postgresql.org/docs/19/errcodes-appendix.html)도 참고)와 오류를 생성한 소스 코드 파일 이름, 함수 이름, 줄 번호가 포함됩니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-LOG-HOSTNAME"></a>`log_hostname` (`boolean`)
:   기본적으로 연결 로그 메시지에는 연결하는 호스트의 IP 주소만 표시됩니다. 이 매개변수를 켜면 호스트 이름도 로그에 남깁니다. 호스트 이름 확인 설정에 따라 무시할 수 없는 성능 저하가 생길 수 있다는 점에 유의하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-LOG-LINE-PREFIX"></a>`log_line_prefix` (`string`)
:   `stderr`, `syslog`, `eventlog`로 보내는 각 로그 항목의 시작 부분에 출력되는 `printf` 스타일 문자열입니다. `%` 문자는 아래에 설명한 상태 정보로 바뀌는 "이스케이프 시퀀스"를 시작합니다. 인식되지 않는 이스케이프는 무시됩니다. 다른 문자는 로그 줄에 그대로 복사됩니다. 일부 이스케이프는 세션 프로세스에서만 인식되며, 주 서버 프로세스 같은 백그라운드 프로세스에서는 빈 것으로 취급됩니다. % 뒤, 옵션 앞에 숫자 리터럴을 지정하여 상태 정보를 왼쪽이나 오른쪽으로 정렬할 수 있습니다. 음수 값은 최소 너비가 되도록 상태 정보의 오른쪽을 공백으로 채우고, 양수 값은 왼쪽을 채웁니다. 채우기는 사람이 로그 파일을 읽기 쉽게 하는 데 유용할 수 있습니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다. 기본값은 `'%m [%p] '`이며, 타임스탬프와 프로세스 ID를 로그에 남깁니다.

    | 이스케이프 | 효과 | 세션 전용 |
    | --- | --- | --- |
    | `%a` | 애플리케이션 이름 | 예 |
    | `%u` | 사용자 이름 | 예 |
    | `%d` | 데이터베이스 이름 | 예 |
    | `%r` | 원격 호스트 이름 또는 IP 주소와 원격 포트 | 예 |
    | `%h` | 원격 호스트 이름 또는 IP 주소 | 예 |
    | `%L` | 로컬 주소(클라이언트가 연결한 서버의 IP 주소) | 예 |
    | `%b` | 백엔드 타입 | 아니요 |
    | `%p` | 프로세스 ID | 아니요 |
    | `%P` | 이 프로세스가 병렬 쿼리 워커인 경우 병렬 그룹 리더의 프로세스 ID | 아니요 |
    | `%t` | 밀리초가 없는 타임스탬프 | 아니요 |
    | `%m` | 밀리초가 있는 타임스탬프 | 아니요 |
    | `%n` | 밀리초가 있는 타임스탬프(Unix 에포크) | 아니요 |
    | `%i` | 명령 태그: 세션의 현재 명령 타입 | 예 |
    | `%e` | SQLSTATE 오류 코드 | 아니요 |
    | `%c` | 세션 ID: 아래 참고 | 아니요 |
    | `%l` | 각 세션 또는 프로세스의 로그 줄 번호(1부터 시작) | 아니요 |
    | `%s` | 프로세스 시작 타임스탬프 | 아니요 |
    | `%v` | 가상 트랜잭션 ID(procNumber/localXID). [67.1절](https://www.postgresql.org/docs/19/transaction-id.html) 참고 | 아니요 |
    | `%x` | 트랜잭션 ID(할당되지 않았으면 0). [67.1절](https://www.postgresql.org/docs/19/transaction-id.html) 참고 | 아니요 |
    | `%q` | 출력을 만들지 않지만, 세션이 아닌 프로세스에 문자열의 이 지점에서 멈추라고 알립니다. 세션 프로세스에서는 무시됩니다 | 아니요 |
    | `%Q` | 현재 쿼리의 쿼리 식별자. 쿼리 식별자는 기본적으로 계산되지 않으므로, [compute_query_id](runtime-config-statistics.md#GUC-COMPUTE-QUERY-ID) 매개변수를 활성화하거나 쿼리 식별자를 계산하는 서드파티 모듈을 구성하지 않으면 이 필드는 0입니다. | 예 |
    | `%%` | 리터럴 `%` | 아니요 |

    백엔드 타입은 [`pg_stat_activity`](monitoring-stats.md#MONITORING-PG-STAT-ACTIVITY-VIEW) 뷰의 `backend_type` 열에 해당하지만, 그 뷰에 나타나지 않는 추가 타입이 로그에 나타날 수 있습니다.

    `%c` 이스케이프는 점으로 구분된 두 개의 4바이트 16진수(앞에 0을 붙이지 않음)로 이루어진 준고유 세션 식별자를 출력합니다. 이 숫자들은 프로세스 시작 시각과 프로세스 ID이므로, `%c`는 이 항목들을 출력하는 공간을 절약하는 방법으로도 사용할 수 있습니다. 예를 들어 `pg_stat_activity`에서 세션 식별자를 생성하려면 다음 쿼리를 사용합니다.

    ```sql
    SELECT to_hex(trunc(EXTRACT(EPOCH FROM backend_start))::integer) || '.' ||
           to_hex(pid)
    FROM pg_stat_activity;
    ```

    !!! tip "Tip"

        `log_line_prefix`에 비어 있지 않은 값을 설정한다면, 로그 줄의 나머지 부분과 시각적으로 구분되도록 보통 마지막 문자를 공백으로 해야 합니다. 구두점 문자를 사용할 수도 있습니다.

    !!! tip "Tip"

        Syslog는 자체적으로 타임스탬프와 프로세스 ID 정보를 만들어 내므로, syslog에 로그를 남긴다면 이런 이스케이프를 포함하지 않는 것이 좋습니다.

    !!! tip "Tip"

        `%q` 이스케이프는 사용자 이름이나 데이터베이스 이름처럼 세션(백엔드) 맥락에서만 사용할 수 있는 정보를 포함할 때 유용합니다. 예를 들면 다음과 같습니다.

        ```text
        log_line_prefix = '%m [%p] %q%u@%d/%a '
        ```

    !!! note "Note"

        [log_statement](#GUC-LOG-STATEMENT)는 식별자를 계산하기 전에 출력을 생성하므로, `%Q` 이스케이프는 `log_statement`가 출력하는 줄에 대해 항상 0 식별자를 보고합니다. 여기에는 식별자를 계산할 수 없는 유효하지 않은 문장도 포함됩니다.

<a id="GUC-LOG-LOCK-WAITS"></a>`log_lock_waits` (`boolean`)
:   세션이 잠금을 획득하기 위해 [deadlock_timeout](runtime-config-locks.md#GUC-DEADLOCK-TIMEOUT)보다 오래 기다릴 때 로그 메시지를 생성할지 제어합니다. 잠금 대기가 성능 저하를 일으키는지 판단하는 데 유용합니다. 기본값은 `on`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-LOG-LOCK-FAILURES"></a>`log_lock_failures` (`boolean`)
:   잠금 획득에 실패했을 때 자세한 로그 메시지를 생성할지 제어합니다. 잠금 실패의 원인을 분석하는 데 유용합니다. 현재 `SELECT NOWAIT`로 인한 잠금 실패만 지원됩니다. 기본값은 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-LOG-RECOVERY-CONFLICT-WAITS"></a>`log_recovery_conflict_waits` (`boolean`)
:   시작 프로세스가 복구 충돌 때문에 `deadlock_timeout`보다 오래 기다릴 때 로그 메시지를 생성할지 제어합니다. 복구 충돌 때문에 복구가 WAL을 적용하지 못하는지 판단하는 데 유용합니다.

    기본값은 `off`입니다. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-LOG-PARAMETER-MAX-LENGTH"></a>`log_parameter_max_length` (`integer`)
:   0보다 크면, 오류가 아닌 문장 로깅 메시지와 함께 로그에 남는 각 바인드 매개변수 값을 이 바이트 수로 잘라 냅니다. 0은 오류가 아닌 문장 로그에 대한 바인드 매개변수의 로깅을 비활성화합니다. `-1`(기본값)은 바인드 매개변수를 전부 로그에 남깁니다. 단위 없이 값을 지정하면 바이트로 간주합니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    이 설정은 [log_statement](#GUC-LOG-STATEMENT), [log_min_duration_statement](#GUC-LOG-MIN-DURATION-STATEMENT) 및 관련 설정의 결과로 출력되는 로그 메시지에만 영향을 줍니다. 이 설정이 0이 아니면 약간의 오버헤드가 추가되며, 특히 매개변수가 바이너리 형식으로 전송되면 텍스트로 변환해야 하므로 더욱 그렇습니다.

<a id="GUC-LOG-PARAMETER-MAX-LENGTH-ON-ERROR"></a>`log_parameter_max_length_on_error` (`integer`)
:   0보다 크면, 오류 메시지에 보고되는 각 바인드 매개변수 값을 이 바이트 수로 잘라 냅니다. 0(기본값)은 오류 메시지에 바인드 매개변수를 포함하지 않습니다. `-1`은 바인드 매개변수를 전부 출력합니다. 단위 없이 값을 지정하면 바이트로 간주합니다.

    이 설정이 0이 아니면, 결국 오류가 발생하든 하지 않든 PostgreSQL이 각 문장을 시작할 때 매개변수 값의 텍스트 표현을 메모리에 저장해야 하므로 오버헤드가 추가됩니다. 바인드 매개변수를 텍스트로 보낼 때보다 바이너리 형식으로 보낼 때 오버헤드가 더 큽니다. 전자는 문자열을 복사하기만 하면 되지만 후자는 데이터 변환이 필요하기 때문입니다.

<a id="GUC-LOG-STATEMENT"></a>`log_statement` (`enum`)
:   어떤 SQL 문을 로그에 남길지 제어합니다. 유효한 값은 `none`(끔), `ddl`, `mod`, `all`(모든 문장)입니다. `ddl`은 `CREATE`, `ALTER`, `DROP` 문 같은 모든 데이터 정의 문을 로그에 남깁니다. `mod`는 모든 `ddl` 문에 더해 `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `COPY FROM` 같은 데이터 변경 문을 로그에 남깁니다. `PREPARE`, `EXECUTE`, `EXPLAIN ANALYZE` 문도 포함된 명령이 해당하는 타입이면 로그에 남깁니다. 확장 쿼리 프로토콜을 사용하는 클라이언트의 경우 Execute 메시지를 받을 때 로깅이 이루어지며, Bind 매개변수의 값이 포함됩니다(값에 들어 있는 작은따옴표는 두 번 씁니다).

    기본값은 `none`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

    !!! note "Note"

        로그 메시지는 문장 타입을 결정하기 위한 기본적인 구문 분석이 끝난 후에만 나오므로, 단순한 구문 오류가 있는 문장은 `log_statement` = `all` 설정에서도 로그에 남지 않습니다. 확장 쿼리 프로토콜의 경우 이 설정은 마찬가지로 Execute 단계 전(즉, 구문 분석이나 계획 중)에 실패한 문장을 로그에 남기지 않습니다. 이런 문장을 로그에 남기려면 `log_min_error_statement`를 `ERROR`(또는 그보다 낮은 수준)로 설정하세요.

        로그에 남은 문장은 민감한 데이터를 드러낼 수 있으며 평문 비밀번호가 들어 있을 수도 있습니다.

<a id="GUC-LOG-REPLICATION-COMMANDS"></a>`log_replication_commands` (`boolean`)
:   각 복제 명령과 `walsender` 프로세스의 복제 슬롯 획득/해제를 서버 로그에 남깁니다. 복제 명령에 대한 자세한 내용은 [54.4절](https://www.postgresql.org/docs/19/protocol-replication.html)을 참고하세요. 기본값은 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-LOG-TEMP-FILES"></a>`log_temp_files` (`integer`)
:   임시 파일의 이름과 크기를 로그에 남길지 제어합니다. 임시 파일은 정렬, 해시, 임시 쿼리 결과를 위해 만들어질 수 있습니다. 이 설정으로 활성화하면 각 임시 파일이 삭제될 때 파일 크기를 바이트로 지정한 로그 항목이 나옵니다. 값 0은 모든 임시 파일 정보를 로그에 남기고, 양수 값은 크기가 지정한 데이터 양 이상인 파일만 로그에 남깁니다. 단위 없이 값을 지정하면 킬로바이트로 간주합니다. 기본 설정은 -1이며 이런 로깅을 비활성화합니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.

<a id="GUC-LOG-TIMEZONE"></a>`log_timezone` (`string`)
:   서버 로그에 쓰는 타임스탬프에 사용할 시간대를 설정합니다. [TimeZone](runtime-config-client.md#GUC-TIMEZONE)과 달리 이 값은 클러스터 전체에 적용되므로 모든 세션이 일관되게 타임스탬프를 보고합니다. 내장 기본값은 `GMT`이지만 일반적으로 `postgresql.conf`에서 재정의됩니다. initdb가 시스템 환경에 해당하는 설정을 그곳에 넣습니다. 자세한 내용은 [8.5.3절](datatype-datetime.md#DATATYPE-TIMEZONES)을 참고하세요. 이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

## 19.8.4. CSV 형식 로그 출력 사용 {#RUNTIME-CONFIG-LOGGING-CSVLOG}

`log_destination` 목록에 `csvlog`를 포함하면 로그 파일을 데이터베이스 테이블로 편리하게 가져올 수 있습니다. 이 옵션은 다음 열을 가진 쉼표로 구분된 값(CSV) 형식으로 로그 줄을 내보냅니다. 밀리초가 있는 타임스탬프, 사용자 이름, 데이터베이스 이름, 프로세스 ID, 클라이언트 호스트:포트 번호, 세션 ID, 세션별 줄 번호, 명령 태그, 세션 시작 시각, 가상 트랜잭션 ID, 일반 트랜잭션 ID, 오류 심각도, SQLSTATE 코드, 오류 메시지, 오류 메시지 세부 정보, 힌트, (있는 경우) 오류를 일으킨 내부 쿼리, 그 안에서 오류 위치의 문자 수, 오류 컨텍스트, (있고 `log_min_error_statement`로 활성화된 경우) 오류를 일으킨 사용자 쿼리, 그 안에서 오류 위치의 문자 수, (`log_error_verbosity`가 `verbose`로 설정된 경우) PostgreSQL 소스 코드에서 오류의 위치, 애플리케이션 이름, 백엔드 타입, 병렬 그룹 리더의 프로세스 ID, 쿼리 ID입니다. 다음은 CSV 형식 로그 출력을 저장하기 위한 테이블 정의의 예입니다.

```sql
CREATE TABLE postgres_log
(
  log_time timestamp(3) with time zone,
  user_name text,
  database_name text,
  process_id integer,
  connection_from text,
  session_id text,
  session_line_num bigint,
  command_tag text,
  session_start_time timestamp with time zone,
  virtual_transaction_id text,
  transaction_id bigint,
  error_severity text,
  sql_state_code text,
  message text,
  detail text,
  hint text,
  internal_query text,
  internal_query_pos integer,
  context text,
  query text,
  query_pos integer,
  location text,
  application_name text,
  backend_type text,
  leader_pid integer,
  query_id bigint,
  PRIMARY KEY (session_id, session_line_num)
);
```

로그 파일을 이 테이블로 가져오려면 `COPY FROM` 명령을 사용합니다.

```sql
COPY postgres_log FROM '/full/path/to/logfile.csv' WITH csv;
```

함께 제공되는 [file_fdw](file-fdw.md) 모듈을 사용하여 파일을 외부 테이블로 접근할 수도 있습니다.

CSV 로그 파일을 쉽게 가져오려면 해야 할 일이 몇 가지 있습니다.

1.  `log_filename`과 `log_rotation_age`를 설정하여 로그 파일에 일관되고 예측 가능한 이름 체계를 제공하세요. 그러면 파일 이름이 무엇일지 예측할 수 있고, 개별 로그 파일이 완료되어 가져올 준비가 된 시점을 알 수 있습니다.

2.  크기를 기준으로 한 로그 교체는 로그 파일 이름을 예측하기 어렵게 만들므로, `log_rotation_size`를 0으로 설정하여 비활성화하세요.

3.  오래된 로그 데이터가 같은 파일에서 새 데이터와 섞이지 않도록 `log_truncate_on_rotation`을 `on`으로 설정하세요.

4.  위의 테이블 정의에는 기본 키 지정이 포함되어 있습니다. 이는 같은 정보를 실수로 두 번 가져오는 것을 막는 데 유용합니다. `COPY` 명령은 가져오는 모든 데이터를 한꺼번에 커밋하므로, 오류가 하나라도 있으면 전체 가져오기가 실패합니다. 일부만 기록된 로그 파일을 가져온 후 나중에 파일이 완료되었을 때 다시 가져오면, 기본 키 위반으로 가져오기가 실패합니다. 가져오기 전에 로그가 완료되고 닫힐 때까지 기다리세요. 이 절차를 따르면 완전히 기록되지 않은 부분적인 줄을 실수로 가져오는 것도 막을 수 있으며, 그런 줄도 `COPY`를 실패하게 합니다.

## 19.8.5. JSON 형식 로그 출력 사용 {#RUNTIME-CONFIG-LOGGING-JSONLOG}

`log_destination` 목록에 `jsonlog`를 포함하면 로그 파일을 여러 프로그램으로 편리하게 가져올 수 있습니다. 이 옵션은 JSON 형식으로 로그 줄을 내보냅니다.

null 값을 가진 문자열 필드는 출력에서 제외됩니다. 향후 추가 필드가 더해질 수 있습니다. `jsonlog` 출력을 처리하는 사용자 애플리케이션은 알 수 없는 필드를 무시해야 합니다.

각 로그 줄은 [표 19.5](#RUNTIME-CONFIG-LOGGING-JSONLOG-KEYS-VALUES)에 보인 키 집합과 관련 값을 가진 JSON 객체로 직렬화됩니다.

<a id="RUNTIME-CONFIG-LOGGING-JSONLOG-KEYS-VALUES"></a>**표 19.5. JSON 로그 항목의 키와 값**

| 키 이름 | 타입 | 설명 |
| --- | --- | --- |
| `timestamp` | 문자열 | 밀리초가 있는 타임스탬프 |
| `user` | 문자열 | 사용자 이름 |
| `dbname` | 문자열 | 데이터베이스 이름 |
| `pid` | 숫자 | 프로세스 ID |
| `remote_host` | 문자열 | 클라이언트 호스트 |
| `remote_port` | 숫자 | 클라이언트 포트 |
| `session_id` | 문자열 | 세션 ID |
| `line_num` | 숫자 | 세션별 줄 번호 |
| `ps` | 문자열 | 현재 ps 표시 |
| `session_start` | 문자열 | 세션 시작 시각 |
| `vxid` | 문자열 | 가상 트랜잭션 ID |
| `txid` | 문자열 | 일반 트랜잭션 ID |
| `error_severity` | 문자열 | 오류 심각도 |
| `state_code` | 문자열 | SQLSTATE 코드 |
| `message` | 문자열 | 오류 메시지 |
| `detail` | 문자열 | 오류 메시지 세부 정보 |
| `hint` | 문자열 | 오류 메시지 힌트 |
| `internal_query` | 문자열 | 오류를 일으킨 내부 쿼리 |
| `internal_position` | 숫자 | 내부 쿼리에서의 커서 인덱스 |
| `context` | 문자열 | 오류 컨텍스트 |
| `statement` | 문자열 | 클라이언트가 제공한 쿼리 문자열 |
| `cursor_position` | 숫자 | 쿼리 문자열에서의 커서 인덱스 |
| `func_name` | 문자열 | 오류 위치의 함수 이름 |
| `file_name` | 문자열 | 오류 위치의 파일 이름 |
| `file_line_num` | 숫자 | 오류 위치의 파일 줄 번호 |
| `application_name` | 문자열 | 클라이언트 애플리케이션 이름 |
| `backend_type` | 문자열 | 백엔드 타입 |
| `leader_pid` | 숫자 | 활성 병렬 워커의 리더 프로세스 ID |
| `query_id` | 숫자 | 쿼리 ID |

## 19.8.6. 프로세스 제목 {#RUNTIME-CONFIG-LOGGING-PROC-TITLE}

이 설정들은 서버 프로세스의 프로세스 제목을 수정하는 방식을 제어합니다. 프로세스 제목은 일반적으로 ps 같은 프로그램이나 Windows의 Process Explorer로 봅니다. 자세한 내용은 [27.1절](monitoring-ps.md)을 참고하세요.

<a id="GUC-CLUSTER-NAME"></a>`cluster_name` (`string`)
:   여러 목적으로 이 데이터베이스 클러스터(인스턴스)를 식별하는 이름을 설정합니다. 클러스터 이름은 이 클러스터에 있는 모든 서버 프로세스의 프로세스 제목에 나타납니다. 또한 대기 서버 연결의 기본 애플리케이션 이름입니다([synchronous_standby_names](runtime-config-replication.md#GUC-SYNCHRONOUS-STANDBY-NAMES) 참고).

    이름은 `NAMEDATALEN`자(표준 빌드에서는 64자)보다 짧은 임의의 문자열일 수 있습니다. `cluster_name` 값에는 출력 가능한 ASCII 문자만 사용할 수 있습니다. 다른 문자는 [C 스타일 16진수 이스케이프](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS-ESCAPE)로 바뀝니다. 이 매개변수를 빈 문자열 `''`(기본값)로 설정하면 이름이 표시되지 않습니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-UPDATE-PROCESS-TITLE"></a>`update_process_title` (`boolean`)
:   서버가 새 SQL 명령을 받을 때마다 프로세스 제목을 업데이트하도록 활성화합니다. 이 설정의 기본값은 대부분의 플랫폼에서 `on`이지만, 프로세스 제목을 업데이트하는 오버헤드가 더 큰 Windows에서는 `off`입니다. 슈퍼유저와 적절한 `SET` 권한이 있는 사용자만 이 설정을 변경할 수 있습니다.
