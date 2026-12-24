<!-- 원문: https://www.postgresql.org/docs/19/app-pgreceivewal.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_receivewal {#APP-PGRECEIVEWAL}

pg_receivewal: PostgreSQL 서버에서 미리 쓰기 로그를 스트리밍합니다

## 개요

```text
pg_receivewal [option]...
```

## 설명

pg_receivewal은 실행 중인 PostgreSQL 클러스터에서 미리 쓰기 로그를 스트리밍하는 데 사용합니다. 미리 쓰기 로그는 스트리밍 복제 프로토콜을 사용하여 스트리밍되며 로컬 디렉터리에 파일로 기록됩니다. 이 디렉터리는 특정 시점 복구를 사용하여 복원할 때 아카이브 위치로 사용할 수 있습니다([25.3절](continuous-archiving.md) 참고).

pg_receivewal은 미리 쓰기 로그가 서버에서 생성되는 대로 실시간으로 스트리밍하며, [archive_command](runtime-config-wal.md#GUC-ARCHIVE-COMMAND)와 [archive_library](runtime-config-wal.md#GUC-ARCHIVE-LIBRARY)처럼 세그먼트가 완료되기를 기다리지 않습니다. 이런 이유로 pg_receivewal을 사용할 때는 [archive_timeout](runtime-config-wal.md#GUC-ARCHIVE-TIMEOUT)을 설정할 필요가 없습니다.

PostgreSQL 대기 서버의 WAL 수신자와 달리 pg_receivewal은 기본적으로 WAL 파일이 닫힐 때만 WAL 데이터를 플러시합니다. WAL 데이터를 실시간으로 플러시하려면 `--synchronous` 옵션을 지정해야 합니다. pg_receivewal은 WAL을 적용하지 않으므로, [synchronous_commit](runtime-config-wal.md#GUC-SYNCHRONOUS-COMMIT)이 `remote_apply`와 같을 때 pg_receivewal이 동기 대기 서버가 되게 해서는 안 됩니다. 그렇게 되면 결코 따라잡지 못하는 대기 서버로 보이며, 트랜잭션 커밋이 차단됩니다. 이를 피하려면 [synchronous_standby_names](runtime-config-replication.md#GUC-SYNCHRONOUS-STANDBY-NAMES)에 적절한 값을 구성하거나, pg_receivewal에 그 값과 일치하지 않는 `application_name`을 지정하거나, `synchronous_commit`의 값을 `remote_apply`가 아닌 다른 값으로 변경해야 합니다.

미리 쓰기 로그는 일반 PostgreSQL 연결을 통해 스트리밍되며 복제 프로토콜을 사용합니다. 연결은 `REPLICATION` 권한이 있는 사용자([21.2절](role-attributes.md) 참고)나 슈퍼유저로 해야 하며, `pg_hba.conf`가 복제 연결을 허용해야 합니다. 또한 스트림에 사용할 수 있는 세션이 적어도 하나 남도록 서버의 [max_wal_senders](runtime-config-replication.md#GUC-MAX-WAL-SENDERS)가 충분히 높게 구성되어 있어야 합니다.

미리 쓰기 로그 스트리밍의 시작점은 pg_receivewal이 시작될 때 계산됩니다.

1.  먼저 WAL 세그먼트 파일이 기록되는 디렉터리를 스캔하여 가장 새로운 완료된 세그먼트 파일을 찾고, 다음 WAL 세그먼트 파일의 시작 부분을 시작점으로 사용합니다.

2.  앞의 방법으로 시작점을 계산할 수 없고 복제 슬롯을 사용하면, 추가로 `READ_REPLICATION_SLOT` 명령을 실행하여 시작점으로 사용할 슬롯의 `restart_lsn`을 가져옵니다. 이 옵션은 PostgreSQL 15 이상에서 미리 쓰기 로그를 스트리밍할 때만 사용할 수 있습니다.

3.  앞의 방법으로 시작점을 계산할 수 없으면, 서버가 `IDENTIFY_SYSTEM` 명령에서 보고한 최신 WAL 플러시 위치를 사용합니다.

연결이 끊어지거나 처음에 연결을 맺을 수 없는 경우, 치명적이지 않은 오류이면 pg_receivewal은 연결을 무한정 재시도하고 가능한 한 빨리 스트리밍을 다시 시작합니다. 이 동작을 피하려면 `-n` 매개변수를 사용하세요.

치명적인 오류가 없으면 pg_receivewal은 SIGINT(Control+C)나 SIGTERM 신호로 종료될 때까지 실행됩니다.

## 옵션

`-D directory`
`--directory=directory`
:   출력을 쓸 디렉터리입니다.

    이 매개변수는 필수입니다.

`-E lsn`
`--endpos=lsn`
:   수신이 지정한 LSN에 도달하면 자동으로 복제를 중지하고 정상 종료 상태 0으로 종료합니다.

    LSN이 `lsn`과 정확히 같은 레코드가 있으면 그 레코드는 처리됩니다.

`--if-not-exists`
:   `--create-slot`을 지정했고 지정한 이름의 슬롯이 이미 존재할 때 오류를 내지 않습니다.

`-n`
`--no-loop`
:   연결 오류가 발생해도 반복해서 재시도하지 않습니다. 대신 오류와 함께 바로 종료합니다.

`--no-sync`
:   이 옵션을 사용하면 `pg_receivewal`이 WAL 데이터를 디스크로 강제로 플러시하지 않습니다. 이렇게 하면 더 빠르지만, 이후에 운영 체제가 충돌하면 WAL 세그먼트가 손상될 수 있습니다. 일반적으로 이 옵션은 테스트에 유용하지만 운영 배포에서 WAL 아카이브를 할 때는 사용해서는 안 됩니다.

    이 옵션은 `--synchronous`와 호환되지 않습니다.

`-s interval`
`--status-interval=interval`
:   서버로 되돌려 보내는 상태 패킷 사이의 간격(초)을 지정합니다. 이렇게 하면 서버에서 진행 상황을 더 쉽게 모니터링할 수 있습니다. 값이 0이면 주기적인 상태 업데이트가 완전히 비활성화되지만, 타임아웃으로 연결이 끊기는 것을 피하기 위해 서버가 요청하면 여전히 업데이트를 보냅니다. 기본값은 10초입니다.

`-S slotname`
`--slot=slotname`
:   pg_receivewal이 기존 복제 슬롯을 사용하도록 요구합니다([26.2.6절](warm-standby.md#STREAMING-REPLICATION-SLOTS) 참고). 이 옵션을 사용하면 pg_receivewal은 각 세그먼트가 디스크에 동기화된 때를 나타내는 플러시 위치를 서버에 보고하므로, 그 세그먼트가 달리 필요하지 않으면 서버가 제거할 수 있습니다.

    pg_receivewal의 복제 클라이언트가 서버에서 동기 대기 서버로 구성되어 있으면, 복제 슬롯을 사용할 때 플러시 위치를 서버에 보고하지만 WAL 파일이 닫힐 때만 보고합니다. 따라서 그 구성에서는 주 서버의 트랜잭션이 오랫동안 기다리게 되어 사실상 만족스럽게 동작하지 않습니다. 이것이 올바르게 동작하려면 `--synchronous` 옵션(아래 참고)도 지정해야 합니다.

`--synchronous`
:   WAL 데이터를 받은 직후 디스크로 플러시합니다. 또한 `--status-interval`과 관계없이 플러시한 직후 상태 패킷을 서버로 되돌려 보냅니다.

    pg_receivewal의 복제 클라이언트가 서버에서 동기 대기 서버로 구성되어 있으면, 서버에 적시에 피드백이 전송되도록 이 옵션을 지정해야 합니다.

`-v`
`--verbose`
:   상세 모드를 활성화합니다.

`-Z level`
`-Z method[:detail]`
`--compress=level`
`--compress=method[:detail]`
:   미리 쓰기 로그의 압축을 활성화합니다.

    압축 방법은 `gzip`, `lz4`(PostgreSQL이 `--with-lz4`로 컴파일된 경우), 압축하지 않음을 나타내는 `none`으로 설정할 수 있습니다. 선택적으로 압축 세부 문자열을 지정할 수 있습니다. 세부 문자열이 정수이면 압축 수준을 지정합니다. 그렇지 않으면 쉼표로 구분된 항목의 목록이어야 하며, 각 항목은 `keyword`나 `keyword=value` 형식입니다. 현재 지원되는 키워드는 `level`뿐입니다.

    압축 수준을 지정하지 않으면 기본 압축 수준이 사용됩니다. 알고리즘을 언급하지 않고 수준만 지정하면, 수준이 0보다 큰 경우 `gzip` 압축이 사용되고 수준이 0인 경우 압축이 사용되지 않습니다.

    `gzip`을 사용하면 모든 파일 이름에 접미사 `.gz`가 자동으로 추가되고, `lz4`를 사용하면 접미사 `.lz4`가 추가됩니다.

다음 명령줄 옵션은 데이터베이스 연결 매개변수를 제어합니다.

`-d connstr`
`--dbname=connstr`
:   서버에 연결하는 데 사용할 매개변수를 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)로 지정합니다. 이 매개변수들은 충돌하는 명령줄 옵션을 재정의합니다.

    이 옵션은 다른 클라이언트 애플리케이션과의 일관성을 위해 `--dbname`이라고 하지만, pg_receivewal은 클러스터의 특정 데이터베이스에 연결하지 않으므로 연결 문자열에 포함된 데이터베이스 이름은 서버가 무시합니다. 하지만 이런 방식으로 제공한 데이터베이스 이름은 `~/.pgpass`에서 복제 연결의 비밀번호를 찾을 때 기본 데이터베이스 이름(`replication`)을 재정의합니다. 마찬가지로 PostgreSQL에 연결하는 데 사용되는 미들웨어나 프록시가 연결 라우팅과 같은 목적으로 이름을 활용할 수도 있습니다.

`-h host`
`--host=host`
:   서버가 실행되고 있는 시스템의 호스트 이름을 지정합니다. 값이 슬래시로 시작하면 Unix 도메인 소켓의 디렉터리로 사용됩니다. `PGHOST` 환경 변수가 설정되어 있으면 거기에서 기본값을 가져오고, 그러지 않으면 Unix 도메인 소켓 연결을 시도합니다.

`-p port`
`--port=port`
:   서버가 연결을 수신 대기하는 TCP 포트나 로컬 Unix 도메인 소켓 파일 확장자를 지정합니다. 기본값은 `PGPORT` 환경 변수가 설정되어 있으면 그 값이고, 그러지 않으면 컴파일할 때 지정한 기본값입니다.

`-U username`
`--username=username`
:   연결할 때 사용할 사용자 이름입니다.

`-w`
`--no-password`
:   비밀번호 프롬프트를 절대 표시하지 않습니다. 서버가 비밀번호 인증을 요구하는데 `.pgpass` 파일과 같은 다른 방법으로 비밀번호를 얻을 수 없으면 연결 시도가 실패합니다. 이 옵션은 비밀번호를 입력할 사용자가 없는 일괄 작업과 스크립트에서 유용할 수 있습니다.

`-W`
`--password`
:   pg_receivewal이 데이터베이스에 연결하기 전에 비밀번호를 묻는 프롬프트를 표시하도록 강제합니다.

    서버가 비밀번호 인증을 요구하면 pg_receivewal이 자동으로 비밀번호를 물으므로 이 옵션이 꼭 필요한 경우는 없습니다. 하지만 pg_receivewal은 서버가 비밀번호를 원한다는 것을 알아내는 데 연결 시도를 한 번 낭비합니다. 추가 연결 시도를 피하기 위해 `-W`를 입력할 만한 경우도 있습니다.

pg_receivewal은 물리적 복제 슬롯을 제어하기 위해 다음 두 동작 가운데 하나를 수행할 수 있습니다.

`--create-slot`
:   `--slot`에 지정한 이름으로 새 물리적 복제 슬롯을 만든 다음 종료합니다.

`--drop-slot`
:   `--slot`에 지정한 이름의 복제 슬롯을 삭제한 다음 종료합니다.

다른 옵션도 사용할 수 있습니다.

`-V`
`--version`
:   pg_receivewal 버전을 출력하고 종료합니다.

`-?`
`--help`
:   pg_receivewal 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 종료 상태

pg_receivewal은 SIGINT나 SIGTERM 신호로 종료되면 상태 0으로 종료합니다. (이것이 정상적으로 끝내는 방법입니다. 따라서 오류가 아닙니다.) 치명적인 오류나 다른 신호의 경우 종료 상태는 0이 아닙니다.

## 환경

이 유틸리티는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수를 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 참고

[archive_command](runtime-config-wal.md#GUC-ARCHIVE-COMMAND)나 [archive_library](runtime-config-wal.md#GUC-ARCHIVE-LIBRARY) 대신 pg_receivewal을 주된 WAL 백업 방법으로 사용할 때는 복제 슬롯을 사용하는 것을 강력히 권장합니다. 그렇지 않으면 서버는 [archive_command](runtime-config-wal.md#GUC-ARCHIVE-COMMAND)나 [archive_library](runtime-config-wal.md#GUC-ARCHIVE-LIBRARY), 또는 복제 슬롯 가운데 어디에서도 WAL 스트림이 어디까지 아카이브되었는지에 관한 정보를 얻지 못하므로, 미리 쓰기 로그 파일이 백업되기 전에 자유롭게 재활용하거나 제거할 수 있습니다. 하지만 수신자가 WAL 데이터를 가져오는 속도를 따라가지 못하면 복제 슬롯 때문에 서버의 디스크 공간이 가득 찬다는 점에 유의하세요.

원본 클러스터에서 그룹 권한이 활성화되어 있으면 pg_receivewal은 받은 WAL 파일의 그룹 권한을 보존합니다.

## 예제

`mydbserver`에 있는 서버에서 미리 쓰기 로그를 스트리밍하여 로컬 디렉터리 `/usr/local/pgsql/archive`에 저장하려면 다음과 같이 합니다.

```bash
$ pg_receivewal -h mydbserver -D /usr/local/pgsql/archive
```

## 함께 보기

-   [pg_basebackup](app-pgbasebackup.md)
