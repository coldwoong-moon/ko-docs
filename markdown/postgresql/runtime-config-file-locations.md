<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-file-locations.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.2. 파일 위치 {#RUNTIME-CONFIG-FILE-LOCATIONS}

앞서 언급한 `postgresql.conf` 파일 외에도 PostgreSQL은 수동으로 편집하는 세 가지 구성 파일을 더 사용하며, 이 파일들은 클라이언트 인증(사용 방법은 [20장](client-authentication.md)에서 설명)과 SSL 호스트 구성을 제어합니다. 기본적으로 네 구성 파일은 모두 데이터베이스 클러스터의 데이터 디렉터리에 저장됩니다. 이 절에서 설명하는 매개변수를 사용하면 구성 파일을 다른 곳에 둘 수 있습니다. (이렇게 하면 관리가 쉬워질 수 있습니다. 특히 구성 파일을 따로 보관하면 제대로 백업되는지 확인하기가 더 쉬운 경우가 많습니다.)

<a id="GUC-DATA-DIRECTORY"></a>`data_directory` (`string`)
:   데이터 저장에 사용할 디렉터리를 지정합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-CONFIG-FILE"></a>`config_file` (`string`)
:   주 서버 구성 파일(관례상 `postgresql.conf`)을 지정합니다. 이 매개변수는 `postgres` 명령줄에서만 설정할 수 있습니다.

<a id="GUC-HBA-FILE"></a>`hba_file` (`string`)
:   호스트 기반 인증을 위한 구성 파일(관례상 `pg_hba.conf`)을 지정합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

<a id="GUC-IDENT-FILE"></a>`ident_file` (`string`)
:   사용자 이름 매핑을 위한 구성 파일(관례상 `pg_ident.conf`)을 지정합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. [20.2절](auth-username-maps.md)도 참고하세요.

<a id="GUC-HOSTS-FILE"></a>`hosts_file` (`string`)
:   호스트 기반 SSL 구성을 위한 구성 파일(관례상 `pg_hosts.conf`)을 지정합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다. [18.9.6절](ssl-tcp.md#SSL-SNI)도 참고하세요.

<a id="GUC-EXTERNAL-PID-FILE"></a>`external_pid_file` (`string`)
:   서버 관리 프로그램이 사용하도록 서버가 만들 추가 프로세스 ID(PID) 파일의 이름을 지정합니다. 이 매개변수는 서버를 시작할 때만 설정할 수 있습니다.

기본 설치에서는 위의 매개변수가 하나도 명시적으로 설정되지 않습니다. 대신 데이터 디렉터리는 `-D` 명령줄 옵션이나 `PGDATA` 환경 변수로 지정하며, 구성 파일은 모두 데이터 디렉터리 안에서 찾습니다.

구성 파일을 데이터 디렉터리가 아닌 다른 곳에 두려면, `postgres -D` 명령줄 옵션이나 `PGDATA` 환경 변수가 구성 파일이 있는 디렉터리를 가리켜야 하고, 데이터 디렉터리가 실제로 어디에 있는지 나타내도록 `postgresql.conf`에서(또는 명령줄에서) `data_directory` 매개변수를 설정해야 합니다. `data_directory`는 데이터 디렉터리의 위치에 대해서는 `-D`와 `PGDATA`를 재정의하지만 구성 파일의 위치에 대해서는 그렇지 않다는 점에 유의하세요.

원한다면 `config_file`, `hba_file`, `ident_file`, `hosts_file` 매개변수를 사용하여 구성 파일의 이름과 위치를 개별적으로 지정할 수 있습니다. `config_file`은 `postgres` 명령줄에서만 지정할 수 있지만, 나머지는 주 구성 파일 안에서 설정할 수 있습니다. 네 매개변수와 `data_directory`를 모두 명시적으로 설정했다면 `-D`나 `PGDATA`를 지정할 필요가 없습니다.

이 매개변수들을 설정할 때 상대 경로는 `postgres`가 시작된 디렉터리를 기준으로 해석됩니다.
