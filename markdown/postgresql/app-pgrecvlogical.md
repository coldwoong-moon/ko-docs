<!-- 원문: https://www.postgresql.org/docs/19/app-pgrecvlogical.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_recvlogical {#APP-PGRECVLOGICAL}

pg_recvlogical: PostgreSQL 논리적 디코딩 스트림을 제어합니다

## 개요

```text
pg_recvlogical [option]...
```

## 설명

`pg_recvlogical`은 논리적 디코딩 복제 슬롯을 제어하고 그러한 복제 슬롯에서 데이터를 스트리밍합니다.

복제 모드 연결을 만들므로 [pg_receivewal](app-pgreceivewal.md)과 같은 제약이 적용되며, 논리적 복제의 제약도 추가로 적용됩니다([47장](logicaldecoding.md) 참고).

`pg_recvlogical`에는 논리적 디코딩 SQL 인터페이스의 peek 모드와 get 모드에 해당하는 것이 없습니다. 데이터에 대한 재생 확인은 데이터를 받는 동안과 정상적으로 종료할 때 지연하여 보냅니다. 슬롯에서 대기 중인 데이터를 소비하지 않고 살펴보려면 [`pg_logical_slot_peek_changes`](functions-admin.md#FUNCTIONS-REPLICATION)를 사용하세요.

치명적인 오류가 없으면 pg_recvlogical은 SIGINT(Control+C)나 SIGTERM 신호로 종료될 때까지 실행됩니다.

pg_recvlogical은 SIGHUP 신호를 받으면 현재 출력 파일을 닫고 `--file` 옵션으로 지정한 파일 이름을 사용하여 새 파일을 엽니다. 이를 통해 먼저 현재 파일의 이름을 바꾼 다음 pg_recvlogical에 SIGHUP 신호를 보내 출력 파일을 순환할 수 있습니다.

## 옵션

동작을 선택하려면 다음 옵션 가운데 적어도 하나를 지정해야 합니다.

`--create-slot`
:   `--dbname`으로 지정한 데이터베이스에 대해 `--plugin`으로 지정한 출력 플러그인을 사용하여, `--slot`으로 지정한 이름의 새 논리적 복제 슬롯을 만듭니다.

    이 동작에는 `--slot`과 `--dbname` 옵션이 필요합니다.

    `--enable-two-phase`와 `--enable-failover` 옵션은 `--create-slot`과 함께 지정할 수 있습니다.

`--drop-slot`
:   `--slot`으로 지정한 이름의 복제 슬롯을 삭제한 다음 종료합니다.

    이 동작에는 `--slot` 옵션이 필요합니다.

`--start`
:   `--slot`으로 지정한 논리적 복제 슬롯에서 변경의 스트리밍을 시작하고, 신호로 종료될 때까지 계속합니다. 서버 종료나 연결 끊김으로 서버 쪽 변경 스트림이 끝나면 `--no-loop`를 지정하지 않는 한 반복해서 재시도합니다.

    이 동작에는 `--slot`, `--dbname`, `--file` 옵션이 필요합니다.

    스트림 형식은 슬롯을 만들 때 지정한 출력 플러그인이 결정합니다.

    연결은 슬롯을 만드는 데 사용한 것과 같은 데이터베이스에 해야 합니다.

`--create-slot`과 `--start`는 함께 지정할 수 있습니다. `--drop-slot`은 다른 동작과 결합할 수 없습니다.

다음 명령줄 옵션은 출력의 위치와 형식, 그리고 다른 복제 동작을 제어합니다.

`-E lsn`
`--endpos=lsn`
:   `--start` 모드에서 수신이 지정한 LSN에 도달하면 자동으로 복제를 중지하고 정상 종료 상태 0으로 종료합니다. `--start` 모드가 아닐 때 지정하면 오류가 발생합니다.

    LSN이 `lsn`과 정확히 같은 레코드가 있으면 그 레코드는 출력됩니다.

    `--endpos` 옵션은 트랜잭션 경계를 인식하지 못하므로 트랜잭션 중간에 출력을 자를 수 있습니다. 부분적으로 출력된 트랜잭션은 소비되지 않으며, 다음에 슬롯에서 읽을 때 다시 재생됩니다. 개별 메시지는 결코 잘리지 않습니다.

`--enable-failover`
:   슬롯이 대기 서버에 동기화될 수 있게 합니다. 이 옵션은 `--create-slot`과 함께만 지정할 수 있습니다.

`-f filename`
`--file=filename`
:   받아서 디코딩한 트랜잭션 데이터를 이 파일에 씁니다. 표준 출력에는 `-`를 사용하세요.

    이 매개변수는 `--start`에 필요합니다.

`-F interval_seconds`
`--fsync-interval=interval_seconds`
:   출력 파일이 디스크에 안전하게 플러시되도록 pg_recvlogical이 `fsync()` 호출을 얼마나 자주 실행해야 하는지 지정합니다. 기본값은 10초입니다.

    서버는 가끔 클라이언트에 플러시를 수행하고 플러시 위치를 서버에 보고하도록 요청합니다. 이 설정은 그에 더하여 플러시를 더 자주 수행하기 위한 것입니다.

    간격을 `0`으로 지정하면 `fsync()` 호출을 전혀 실행하지 않지만, 여전히 서버에 진행 상황을 보고합니다. 이 경우 충돌이 발생하면 데이터가 손실될 수 있습니다.

`-I lsn`
`--startpos=lsn`
:   `--start` 모드에서 지정한 LSN부터 복제를 시작합니다. 이 옵션의 효과에 관한 자세한 내용은 [47장](logicaldecoding.md)과 [54.4절](https://www.postgresql.org/docs/19/protocol-replication.html)의 문서를 참고하세요. 다른 모드에서는 무시됩니다.

`--if-not-exists`
:   `--create-slot`을 지정했고 지정한 이름의 슬롯이 이미 존재할 때 오류를 내지 않습니다.

`-n`
`--no-loop`
:   서버에 대한 연결이 끊어지면 반복해서 재시도하지 않고 바로 종료합니다.

`-o name[=value]`
`--option=name[=value]`
:   옵션 `name`을, 지정한 경우 옵션 값 `value`와 함께 출력 플러그인에 전달합니다. 어떤 옵션이 있고 그 효과가 무엇인지는 사용하는 출력 플러그인에 따라 다릅니다.

`-P plugin`<a id="APP-PGRECVLOGICAL-OPTION-PLUGIN"></a>
`--plugin=plugin`
:   슬롯을 만들 때 지정한 논리적 디코딩 출력 플러그인을 사용합니다. PostgreSQL이 제공하는 플러그인에 관한 정보는 [47.6절](logicaldecoding-output-plugin.md)을 참고하세요. 기본값은 [test_decoding](test-decoding.md)입니다. 슬롯이 이미 존재하면 이 옵션은 아무 효과가 없습니다.

`-s interval_seconds`
`--status-interval=interval_seconds`
:   이 옵션은 [pg_receivewal](app-pgreceivewal.md)의 같은 이름의 옵션과 같은 효과가 있습니다. 그곳의 설명을 참고하세요.

`-S slot_name`
`--slot=slot_name`
:   `--start` 모드에서는 `slot_name`이라는 기존 논리적 복제 슬롯을 사용합니다. `--create-slot` 모드에서는 이 이름으로 슬롯을 만듭니다. `--drop-slot` 모드에서는 이 이름의 슬롯을 삭제합니다.

    이 매개변수는 모든 동작에 필요합니다.

`-t`
`--enable-two-phase`
`--two-phase`(사용 중단됨)
:   준비된 트랜잭션의 디코딩을 활성화합니다. 이 옵션은 `--create-slot`과 함께만 지정할 수 있습니다.

`-v`
`--verbose`
:   상세 모드를 활성화합니다.

다음 명령줄 옵션은 데이터베이스 연결 매개변수를 제어합니다.

`-d dbname`
`--dbname=dbname`
:   연결할 데이터베이스입니다. 이것이 자세히 무엇을 의미하는지는 동작의 설명을 참고하세요. `dbname`은 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수 있습니다. 그런 경우 연결 문자열 매개변수가 충돌하는 명령줄 옵션을 재정의합니다.

    이 매개변수는 `--create-slot`과 `--start`에 필요합니다.

`-h hostname-or-ip`
`--host=hostname-or-ip`
:   서버가 실행되고 있는 시스템의 호스트 이름을 지정합니다. 값이 슬래시로 시작하면 Unix 도메인 소켓의 디렉터리로 사용됩니다. `PGHOST` 환경 변수가 설정되어 있으면 거기에서 기본값을 가져오고, 그러지 않으면 Unix 도메인 소켓 연결을 시도합니다.

`-p port`
`--port=port`
:   서버가 연결을 수신 대기하는 TCP 포트나 로컬 Unix 도메인 소켓 파일 확장자를 지정합니다. 기본값은 `PGPORT` 환경 변수가 설정되어 있으면 그 값이고, 그러지 않으면 컴파일할 때 지정한 기본값입니다.

`-U user`
`--username=user`
:   연결할 사용자 이름입니다. 기본값은 현재 운영 체제 사용자 이름입니다.

`-w`
`--no-password`
:   비밀번호 프롬프트를 절대 표시하지 않습니다. 서버가 비밀번호 인증을 요구하는데 `.pgpass` 파일과 같은 다른 방법으로 비밀번호를 얻을 수 없으면 연결 시도가 실패합니다. 이 옵션은 비밀번호를 입력할 사용자가 없는 일괄 작업과 스크립트에서 유용할 수 있습니다.

`-W`
`--password`
:   pg_recvlogical이 데이터베이스에 연결하기 전에 비밀번호를 묻는 프롬프트를 표시하도록 강제합니다.

    서버가 비밀번호 인증을 요구하면 pg_recvlogical이 자동으로 비밀번호를 물으므로 이 옵션이 꼭 필요한 경우는 없습니다. 하지만 pg_recvlogical은 서버가 비밀번호를 원한다는 것을 알아내는 데 연결 시도를 한 번 낭비합니다. 추가 연결 시도를 피하기 위해 `-W`를 입력할 만한 경우도 있습니다.

다음 추가 옵션을 사용할 수 있습니다.

`-V`
`--version`
:   pg_recvlogical 버전을 출력하고 종료합니다.

`-?`
`--help`
:   pg_recvlogical 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 종료 상태

pg_recvlogical은 SIGINT나 SIGTERM 신호로 종료되면 상태 0으로 종료합니다. (이것이 정상적으로 끝내는 방법입니다. 따라서 오류가 아닙니다.) 치명적인 오류나 다른 신호의 경우 종료 상태는 0이 아닙니다.

## 환경

이 유틸리티는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수를 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 참고

원본 클러스터에서 그룹 권한이 활성화되어 있으면 pg_recvlogical은 출력 파일의 그룹 권한을 보존합니다.

## 예제

예는 [47.1절](logicaldecoding-example.md)을 참고하세요.

## 함께 보기

-   [pg_receivewal](app-pgreceivewal.md)
