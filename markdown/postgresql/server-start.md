<!-- 원문: https://www.postgresql.org/docs/19/server-start.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 18.3. 데이터베이스 서버 시작 {#SERVER-START}

누구든 데이터베이스에 접근하려면 먼저 데이터베이스 서버를 시작해야 합니다. 데이터베이스 서버 프로그램의 이름은 `postgres`입니다.

미리 패키징된 PostgreSQL 버전을 사용한다면, 운영 체제의 관례에 따라 서버를 백그라운드 작업으로 실행하는 방법이 거의 틀림없이 포함되어 있습니다. 패키지의 인프라를 사용하여 서버를 시작하는 것이 직접 방법을 알아내는 것보다 훨씬 수고가 적습니다. 자세한 내용은 패키지 수준의 문서를 참고하세요.

서버를 수동으로 시작하는 가장 기본적인 방법은 `-D` 옵션으로 데이터 디렉터리의 위치를 지정하여 `postgres`를 직접 호출하는 것입니다. 예를 들면 다음과 같습니다.

```bash
$ postgres -D /usr/local/pgsql/data
```

이렇게 하면 서버가 포그라운드에서 실행됩니다. 이 작업은 PostgreSQL 사용자 계정으로 로그인한 상태에서 해야 합니다. `-D`가 없으면 서버는 환경 변수 `PGDATA`가 가리키는 데이터 디렉터리를 사용하려고 합니다. 그 변수도 지정되지 않았다면 실패합니다.

일반적으로 `postgres`는 백그라운드에서 시작하는 것이 더 좋습니다. 그러려면 일반적인 Unix 셸 구문을 사용합니다.

```bash
$ postgres -D /usr/local/pgsql/data >logfile 2>&1 &
```

위에서 보인 것처럼 서버의 stdout과 stderr 출력을 어딘가에 저장하는 것이 중요합니다. 감사 목적과 문제 진단에 도움이 됩니다. (로그 파일 처리에 대한 더 자세한 논의는 [24.3절](logfile-maintenance.md)을 참고하세요.)

`postgres` 프로그램은 그 밖에도 여러 명령줄 옵션을 받습니다. 자세한 내용은 [postgres](app-postgres.md) 레퍼런스 페이지와 아래의 [19장](runtime-config.md)을 참고하세요.

이 셸 구문은 금세 번거로워질 수 있습니다. 그래서 일부 작업을 단순화하기 위해 래퍼 프로그램 [pg_ctl](app-pg-ctl.md)이 제공됩니다. 예를 들어 다음은,

```text
pg_ctl start -l logfile
```

서버를 백그라운드에서 시작하고 출력을 지정한 로그 파일에 넣습니다. 여기서 `-D` 옵션은 `postgres`에서와 같은 의미입니다. `pg_ctl`은 서버를 중지할 수도 있습니다.

일반적으로 컴퓨터가 부팅될 때 데이터베이스 서버를 시작하고 싶을 것입니다. 자동 시작 스크립트는 운영 체제마다 다릅니다. PostgreSQL과 함께 `contrib/start-scripts` 디렉터리에 몇 가지 예제 스크립트가 배포됩니다. 이를 설치하려면 root 권한이 필요합니다.

부팅할 때 데몬을 시작하는 관례는 시스템마다 다릅니다. 많은 시스템에는 `/etc/rc.local` 또는 `/etc/rc.d/rc.local` 파일이 있습니다. 다른 시스템에서는 `init.d`나 `rc.d` 디렉터리를 사용합니다. 어떤 방법을 쓰든 서버는 PostgreSQL 사용자 계정으로 실행해야 하며, *root나* 다른 사용자로 실행해서는 *안 됩니다*. 따라서 아마도 `su postgres -c '...'`를 사용하여 명령을 구성해야 할 것입니다. 예를 들면 다음과 같습니다.

```text
su postgres -c 'pg_ctl start -D /usr/local/pgsql/data -l serverlog'
```

다음은 운영 체제별 제안 몇 가지입니다. (각 경우에 일반적인 값을 보인 곳에는 올바른 설치 디렉터리와 사용자 이름을 사용해야 합니다.)

-   FreeBSD에서는 PostgreSQL 소스 배포판의 `contrib/start-scripts/freebsd` 파일을 살펴보세요.

-   OpenBSD에서는 `/etc/rc.local` 파일에 다음 줄을 추가하세요.

    ```text
    if [ -x /usr/local/pgsql/bin/pg_ctl -a -x /usr/local/pgsql/bin/postgres ]; then
        su -l postgres -c '/usr/local/pgsql/bin/pg_ctl start -s -l /var/postgresql/log -D /usr/local/pgsql/data'
        echo -n ' postgresql'
    fi
    ```

-   Linux 시스템에서는 다음을

    ```text
    /usr/local/pgsql/bin/pg_ctl start -l logfile -D /usr/local/pgsql/data
    ```

    `/etc/rc.d/rc.local`이나 `/etc/rc.local`에 추가하거나, PostgreSQL 소스 배포판의 `contrib/start-scripts/linux` 파일을 살펴보세요.

    systemd를 사용할 때는 다음 서비스 유닛 파일을 사용할 수 있습니다(예: `/etc/systemd/system/postgresql.service`).

    ```text
    [Unit]
    Description=PostgreSQL database server
    Documentation=man:postgres(1)
    After=network-online.target
    Wants=network-online.target

    [Service]
    Type=notify
    User=postgres
    ExecStart=/usr/local/pgsql/bin/postgres -D /usr/local/pgsql/data
    ExecReload=/bin/kill -HUP $MAINPID
    KillMode=mixed
    KillSignal=SIGINT
    Restart=on-failure
    TimeoutSec=infinity

    [Install]
    WantedBy=multi-user.target
    ```

    `Type=notify`를 사용하려면 서버 바이너리가 `configure --with-systemd`로 빌드되어 있어야 합니다.

    시간 초과 설정을 신중하게 고려하세요. 이 글을 쓰는 시점에 systemd의 기본 시간 초과는 90초이며, 그 시간 안에 준비되었음을 보고하지 않는 프로세스를 종료합니다. 하지만 시작할 때 충돌 복구를 수행해야 할 수도 있는 PostgreSQL 서버는 준비되기까지 훨씬 오래 걸릴 수 있습니다. 제안된 값인 `infinity`는 시간 초과 로직을 비활성화합니다.

-   NetBSD에서는 취향에 따라 FreeBSD나 Linux 시작 스크립트를 사용하세요.

-   Solaris에서는 다음 줄이 들어 있는 `/etc/init.d/postgresql` 파일을 만드세요.

    ```text
    su - postgres -c "/usr/local/pgsql/bin/pg_ctl start -l logfile -D /usr/local/pgsql/data"
    ```

    그런 다음 `/etc/rc3.d`에 이 파일을 가리키는 심볼릭 링크를 `S99postgresql`로 만드세요.

서버가 실행되는 동안 서버의 PID는 데이터 디렉터리의 `postmaster.pid` 파일에 저장됩니다. 이 파일은 여러 서버 인스턴스가 같은 데이터 디렉터리에서 실행되는 것을 막는 데 사용되며, 서버를 종료하는 데에도 사용할 수 있습니다.

## 18.3.1. 서버 시작 실패 {#SERVER-START-FAILURES}

서버가 시작에 실패하는 흔한 이유가 몇 가지 있습니다. 서버의 로그 파일을 확인하거나, (표준 출력이나 표준 오류를 리디렉션하지 않고) 직접 시작하여 어떤 오류 메시지가 나타나는지 확인하세요. 아래에서 가장 흔한 오류 메시지 몇 가지를 더 자세히 설명합니다.

```text
LOG:  could not bind IPv4 address "127.0.0.1": Address already in use
HINT:  Is another postmaster already running on port 5432? If not, wait a few seconds and retry.
FATAL:  could not create any TCP/IP sockets
```

이는 대개 메시지가 말하는 그대로입니다. 이미 서버가 실행 중인 포트에서 다른 서버를 시작하려고 한 것입니다. 하지만 커널 오류 메시지가 `Address already in use`나 그 변형이 아니라면 다른 문제일 수 있습니다. 예를 들어 예약된 포트 번호에서 서버를 시작하려고 하면 다음과 같은 메시지가 나타날 수 있습니다.

```bash
$ postgres -p 666
LOG:  could not bind IPv4 address "127.0.0.1": Permission denied
HINT:  Is another postmaster already running on port 666? If not, wait a few seconds and retry.
FATAL:  could not create any TCP/IP sockets
```

다음과 같은 메시지는,

```text
FATAL:  could not create shared memory segment: Invalid argument
DETAIL:  Failed system call was shmget(key=5440001, size=4011376640, 03600).
```

아마도 공유 메모리 크기에 대한 커널 제한이 PostgreSQL이 만들려는 작업 영역(이 예제에서는 4011376640바이트)보다 작다는 뜻입니다. 이는 `shared_memory_type`을 `sysv`로 설정한 경우에만 발생할 가능성이 큽니다. 그런 경우 버퍼 수([shared_buffers](runtime-config-resource.md#GUC-SHARED-BUFFERS))를 평소보다 줄여 서버를 시작해 보거나, 허용되는 공유 메모리 크기를 늘리도록 커널을 다시 구성할 수 있습니다. 같은 머신에서 여러 서버를 시작하려고 할 때 요청한 전체 공간이 커널 제한을 초과하는 경우에도 이 메시지를 볼 수 있습니다.

다음과 같은 오류는,

```text
FATAL:  could not create semaphores: No space left on device
DETAIL:  Failed system call was semget(5440126, 17, 03600).
```

디스크 공간이 부족하다는 뜻이 *아닙니다*. System V 세마포어 수에 대한 커널 제한이 PostgreSQL이 만들려는 수보다 작다는 뜻입니다. 위와 마찬가지로 허용되는 연결 수([max_connections](runtime-config-connection.md#GUC-MAX-CONNECTIONS))를 줄여 서버를 시작함으로써 문제를 우회할 수도 있지만, 결국에는 커널 제한을 늘리고 싶을 것입니다.

System V IPC 기능을 구성하는 방법에 대한 자세한 내용은 [18.4.1절](kernel-resources.md#SYSVIPC)에 있습니다.

## 18.3.2. 클라이언트 연결 문제 {#CLIENT-CONNECTION-PROBLEMS}

클라이언트 측에서 발생할 수 있는 오류 조건은 매우 다양하고 애플리케이션에 따라 다르지만, 그중 몇 가지는 서버를 시작한 방식과 직접 관련이 있을 수 있습니다. 아래에 보인 것 이외의 조건은 해당 클라이언트 애플리케이션의 문서에 설명되어 있을 것입니다.

```text
psql: error: connection to server at "server.joe.com" (123.123.123.123), port 5432 failed: Connection refused
        Is the server running on that host and accepting TCP/IP connections?
```

이는 "통신할 서버를 찾을 수 없습니다"라는 일반적인 실패입니다. TCP/IP 통신을 시도하면 위와 같이 나타납니다. 흔한 실수는 서버가 원격 TCP 연결을 받아들이도록 [listen_addresses](runtime-config-connection.md#GUC-LISTEN-ADDRESSES)를 구성하는 것을 잊는 것입니다.

또는 로컬 서버와 Unix 도메인 소켓 통신을 시도할 때 다음과 같은 메시지를 볼 수 있습니다.

```text
psql: error: connection to server on socket "/tmp/.s.PGSQL.5432" failed: No such file or directory
        Is the server running locally and accepting connections on that socket?
```

서버가 실제로 실행 중이라면, 클라이언트가 생각하는 소켓 경로(여기서는 `/tmp`)가 서버의 [unix_socket_directories](runtime-config-connection.md#GUC-UNIX-SOCKET-DIRECTORIES) 설정과 일치하는지 확인하세요.

연결 실패 메시지는 항상 서버 주소나 소켓 경로 이름을 보여 주므로, 클라이언트가 올바른 곳에 연결하려 하는지 확인하는 데 유용합니다. 실제로 그곳에서 대기하는 서버가 없다면, 커널 오류 메시지는 예시처럼 일반적으로 `Connection refused` 또는 `No such file or directory`입니다. (이 맥락에서 `Connection refused`는 서버가 연결 요청을 받아 거부했다는 뜻이 *아니라는* 점을 아는 것이 중요합니다. 그런 경우에는 [20.15절](client-authentication-problems.md)에서 보이는 것처럼 다른 메시지가 나타납니다.) `Connection timed out` 같은 다른 오류 메시지는 네트워크 연결이 없거나 방화벽이 연결을 차단하는 것 같은 더 근본적인 문제를 나타낼 수 있습니다.
