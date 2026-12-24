<!-- 원문: https://www.postgresql.org/docs/19/app-pg-ctl.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_ctl {#APP-PG-CTL}

pg_ctl: PostgreSQL 서버를 초기화, 시작, 중지, 제어합니다

## 개요

```text
pg_ctl init[db] [-D datadir] [-s] [-o initdb-options]
```

```text
pg_ctl start [-D datadir] [-l filename] [-W] [-t seconds] [-s] [-o options] [-p path] [-c]
```

```text
pg_ctl stop [-D datadir] [-m s[mart] | f[ast] | i[mmediate]] [-W] [-t seconds] [-s]
```

```text
pg_ctl restart [-D datadir] [-m s[mart] | f[ast] | i[mmediate]] [-W] [-t seconds] [-s] [-o options] [-c]
```

```text
pg_ctl reload [-D datadir] [-s]
```

```text
pg_ctl status [-D datadir]
```

```text
pg_ctl promote [-D datadir] [-W] [-t seconds] [-s]
```

```text
pg_ctl logrotate [-D datadir] [-s]
```

```text
pg_ctl kill signal_name process_id
```

Microsoft Windows에서는 다음도 사용할 수 있습니다.

```text
pg_ctl register [-D datadir] [-N servicename] [-U username] [-P password] [-S a[uto] | d[emand]] [-e source] [-W] [-t seconds] [-s] [-o options]
```

```text
pg_ctl unregister [-N servicename]
```

## 설명 {#APP-PG-CTL-DESCRIPTION}

pg_ctl은 PostgreSQL 데이터베이스 클러스터를 초기화하고, PostgreSQL 데이터베이스 서버([postgres](app-postgres.md))를 시작, 중지, 다시 시작하거나, 실행 중인 서버의 상태를 표시하는 유틸리티입니다. 서버를 수동으로 시작할 수도 있지만, pg_ctl은 로그 출력을 리디렉션하고 터미널과 프로세스 그룹에서 제대로 분리하는 것과 같은 작업을 캡슐화합니다. 또한 제어된 종료를 위한 편리한 옵션도 제공합니다.

`init` 또는 `initdb` 모드는 새 PostgreSQL 데이터베이스 클러스터, 즉 단일 서버 인스턴스가 관리할 데이터베이스의 모음을 만듭니다. 이 모드는 `initdb` 명령을 호출합니다. 자세한 내용은 [initdb](app-initdb.md)를 참고하세요.

`start` 모드는 새 서버를 시작합니다. 서버는 백그라운드에서 시작되며 표준 입력은 `/dev/null`(Windows에서는 `nul`)에 연결됩니다. 유닉스 계열 시스템에서는 기본적으로 서버의 표준 출력과 표준 오류가 pg_ctl의 표준 출력(표준 오류가 아님)으로 전송됩니다. 그런 다음 pg_ctl의 표준 출력을 파일로 리디렉션하거나 rotatelogs와 같은 로그 순환 프로그램 등 다른 프로세스로 파이프해야 합니다. 그렇지 않으면 `postgres`는 (백그라운드에서) 제어 터미널에 출력을 쓰고 셸의 프로세스 그룹을 떠나지 않습니다. Windows에서는 기본적으로 서버의 표준 출력과 표준 오류가 터미널로 전송됩니다. `-l`을 사용하여 서버의 출력을 로그 파일에 덧붙이면 이러한 기본 동작을 변경할 수 있습니다. `-l`이나 출력 리디렉션 가운데 하나를 사용하는 것이 좋습니다.

`stop` 모드는 지정한 데이터 디렉터리에서 실행 중인 서버를 종료합니다. `-m` 옵션으로 서로 다른 세 가지 종료 방법을 선택할 수 있습니다. "스마트(Smart)" 모드는 새 연결을 허용하지 않은 다음, 기존 클라이언트가 모두 연결을 끊기를 기다립니다. 서버가 핫 스탠바이 상태이면 모든 클라이언트가 연결을 끊은 후 복구와 스트리밍 복제가 종료됩니다. "빠른(Fast)" 모드(기본값)는 클라이언트가 연결을 끊기를 기다리지 않습니다. 모든 활성 트랜잭션이 롤백되고 클라이언트의 연결이 강제로 끊긴 다음 서버가 종료됩니다. "즉시(Immediate)" 모드는 정상 종료 없이 모든 서버 프로세스를 즉시 중단합니다. 이 방법을 선택하면 다음에 서버를 시작할 때 충돌 복구 과정을 거치게 됩니다.

`restart` 모드는 사실상 중지한 다음 시작하는 작업을 실행합니다. 이렇게 하면 `postgres` 명령줄 옵션을 변경하거나, 서버를 다시 시작하지 않으면 변경할 수 없는 구성 파일 옵션을 변경할 수 있습니다. 서버를 시작할 때 명령줄에서 상대 경로를 사용했으면, 서버를 시작할 때와 같은 현재 디렉터리에서 pg_ctl을 실행하지 않는 한 `restart`가 실패할 수 있습니다.

`reload` 모드는 단순히 `postgres` 서버 프로세스에 SIGHUP 신호를 보내 구성 파일(`postgresql.conf`, `pg_hba.conf` 등)을 다시 읽게 합니다. 이렇게 하면 적용하기 위해 서버를 완전히 다시 시작할 필요가 없는 구성 파일 옵션을 변경할 수 있습니다.

`status` 모드는 지정한 데이터 디렉터리에서 서버가 실행 중인지 확인합니다. 실행 중이면 서버의 PID와 서버를 호출하는 데 사용된 명령줄 옵션을 표시합니다. 서버가 실행 중이 아니면 pg_ctl은 종료 상태 3을 반환합니다. 접근할 수 있는 데이터 디렉터리를 지정하지 않으면 pg_ctl은 종료 상태 4를 반환합니다.

`promote` 모드는 지정한 데이터 디렉터리에서 실행 중인 대기 서버에, 대기 모드를 끝내고 읽기/쓰기 작업을 시작하도록 명령합니다.

`logrotate` 모드는 서버 로그 파일을 순환합니다. 외부 로그 순환 도구와 함께 이 모드를 사용하는 방법에 관한 자세한 내용은 [24.3절](logfile-maintenance.md)을 참고하세요.

`kill` 모드는 지정한 프로세스에 신호를 보냅니다. 이는 주로 내장 kill 명령이 없는 Microsoft Windows에서 유용합니다. 지원되는 신호 이름의 목록을 보려면 `--help`를 사용하세요.

`register` 모드는 PostgreSQL 서버를 Microsoft Windows의 시스템 서비스로 등록합니다. `-S` 옵션을 사용하면 서비스 시작 유형을 "auto"(시스템이 시작될 때 서비스를 자동으로 시작)나 "demand"(요청 시 서비스를 시작) 가운데서 선택할 수 있습니다.

`unregister` 모드는 Microsoft Windows의 시스템 서비스 등록을 해제합니다. 이는 `register` 명령의 효과를 되돌립니다.

## 옵션 {#APP-PG-CTL-OPTIONS}

`-c`
`--core-files`
:   이것이 가능한 플랫폼에서, 코어 파일에 적용된 소프트 자원 제한을 해제하여 서버가 충돌할 때 코어 파일을 만들 수 있게 하려고 시도합니다. 이는 실패한 서버 프로세스에서 스택 추적을 얻을 수 있게 하므로 문제를 디버깅하거나 진단하는 데 유용합니다.

`-D datadir`
`--pgdata=datadir`
:   데이터베이스 구성 파일의 파일 시스템 위치를 지정합니다. 이 옵션을 생략하면 환경 변수 `PGDATA`가 사용됩니다.

`-l filename`
`--log=filename`
:   서버 로그 출력을 `filename`에 덧붙입니다. 파일이 존재하지 않으면 만듭니다. 기본적으로 클러스터 소유자만 로그 파일에 접근할 수 있습니다. 클러스터에 그룹 접근이 활성화되어 있으면 클러스터 소유자와 같은 그룹에 속한 사용자도 읽을 수 있습니다.

`-m mode`
`--mode=mode`
:   종료 모드를 지정합니다. `mode`는 `smart`, `fast`, `immediate`이거나 이 셋 가운데 하나의 첫 글자일 수 있습니다. 이 옵션을 생략하면 `fast`가 기본값입니다.

`-o options`
`--options=options`
:   `postgres` 명령에 직접 전달할 옵션을 지정합니다. `-o`는 여러 번 지정할 수 있으며, 지정한 모든 옵션이 전달됩니다.

    `options`는 하나의 그룹으로 전달되도록 보통 작은따옴표나 큰따옴표로 묶어야 합니다.

`-o initdb-options`
`--options=initdb-options`
:   `initdb` 명령에 직접 전달할 옵션을 지정합니다. `-o`는 여러 번 지정할 수 있으며, 지정한 모든 옵션이 전달됩니다.

    `initdb-options`는 하나의 그룹으로 전달되도록 보통 작은따옴표나 큰따옴표로 묶어야 합니다.

`-p path`
:   `postgres` 실행 파일의 위치를 지정합니다. 기본적으로 `postgres` 실행 파일은 `pg_ctl`과 같은 디렉터리에서 가져오며, 거기에 없으면 고정된 설치 디렉터리에서 가져옵니다. 특이한 작업을 하다가 `postgres` 실행 파일을 찾을 수 없다는 오류가 발생하는 경우가 아니면 이 옵션을 사용할 필요가 없습니다.

    `init` 모드에서 이 옵션은 비슷하게 `initdb` 실행 파일의 위치를 지정합니다.

`-s`
`--silent`
:   오류만 출력하고 정보 메시지는 출력하지 않습니다.

`-t seconds`
`--timeout=seconds`
:   작업이 완료되기를 기다릴 때 기다리는 최대 시간을 초 단위로 지정합니다(`-w` 옵션 참고). 기본값은 `PGCTLTIMEOUT` 환경 변수의 값이며, 설정되어 있지 않으면 60초입니다.

`-V`
`--version`
:   pg_ctl 버전을 출력하고 종료합니다.

`-w`
`--wait`
:   작업이 완료되기를 기다립니다. 이 옵션은 `start`, `stop`, `restart`, `promote`, `register` 모드에서 지원되며 이 모드들의 기본값입니다.

    기다릴 때 `pg_ctl`은 서버의 PID 파일을 반복해서 확인하며, 확인 사이에 짧은 시간 동안 대기합니다. PID 파일이 서버가 연결을 받아들일 준비가 되었음을 나타내면 시작이 완료된 것으로 간주합니다. 서버가 PID 파일을 제거하면 종료가 완료된 것으로 간주합니다. `pg_ctl`은 시작이나 종료의 성공 여부에 따라 종료 코드를 반환합니다.

    작업이 타임아웃(`-t` 옵션 참고) 안에 완료되지 않으면 `pg_ctl`은 0이 아닌 종료 상태로 종료합니다. 하지만 작업이 백그라운드에서 계속되어 결국 성공할 수도 있다는 점에 유의하세요.

`-W`
`--no-wait`
:   작업이 완료되기를 기다리지 않습니다. `-w` 옵션의 반대입니다.

    기다리기를 비활성화하면 요청한 동작은 시작되지만 성공 여부에 관한 피드백은 없습니다. 이 경우 작업의 진행 상황과 성공 여부를 확인하려면 서버 로그 파일이나 외부 모니터링 시스템을 사용해야 합니다.

    이전 PostgreSQL 릴리스에서는 `stop` 모드를 제외하고 이것이 기본값이었습니다.

`-?`
`--help`
:   pg_ctl 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

유효하지만 선택한 작동 모드와 관련이 없는 옵션을 지정하면 pg_ctl은 이를 무시합니다.

### Windows용 옵션 {#APP-PG-CTL-WINDOWS-OPTIONS}

`-e source`
:   Windows 서비스로 실행될 때 pg_ctl이 이벤트 로그에 기록하는 데 사용할 이벤트 소스의 이름입니다. 기본값은 `PostgreSQL`입니다. 이것은 pg_ctl 자체가 보내는 메시지만 제어한다는 점에 유의하세요. 서버가 시작된 후에는 [event_source](runtime-config-logging.md#GUC-EVENT-SOURCE) 매개변수로 지정된 이벤트 소스를 사용합니다. 서버가 시작 과정의 아주 초기에, 그 매개변수가 설정되기 전에 실패하면 기본 이벤트 소스 이름인 `PostgreSQL`을 사용하여 기록할 수도 있습니다.

`-N servicename`
:   등록할 시스템 서비스의 이름입니다. 이 이름은 서비스 이름과 표시 이름 모두로 사용됩니다. 기본값은 `PostgreSQL`입니다.

`-P password`
:   서비스를 실행할 사용자의 비밀번호입니다.

`-S start-type`
:   시스템 서비스의 시작 유형입니다. `start-type`은 `auto`나 `demand`이거나 이 둘 가운데 하나의 첫 글자일 수 있습니다. 이 옵션을 생략하면 `auto`가 기본값입니다.

`-U username`
:   서비스를 실행할 사용자의 사용자 이름입니다. 도메인 사용자의 경우 `DOMAIN\username` 형식을 사용하세요.

## 환경

`PGCTLTIMEOUT`
:   시작이나 종료가 완료되기를 기다릴 때 기다리는 시간(초)의 기본 제한입니다. 설정하지 않으면 기본값은 60초입니다.

`PGDATA`
:   기본 데이터 디렉터리 위치입니다.

대부분의 `pg_ctl` 모드는 데이터 디렉터리 위치를 알아야 합니다. 따라서 `PGDATA`가 설정되어 있지 않으면 `-D` 옵션이 필요합니다.

서버에 영향을 주는 추가 변수는 [postgres](app-postgres.md)를 참고하세요.

## 파일

`postmaster.pid`
:   pg_ctl은 서버가 현재 실행 중인지 판단하기 위해 데이터 디렉터리의 이 파일을 검사합니다.

`postmaster.opts`
:   이 파일이 데이터 디렉터리에 존재하면, `-o` 옵션으로 재정의하지 않는 한 pg_ctl은 (`restart` 모드에서) 파일의 내용을 postgres에 옵션으로 전달합니다. 이 파일의 내용은 `status` 모드에서도 표시됩니다.

## 예제 {#R1-APP-PGCTL-2}

### 서버 시작하기 {#R2-APP-PGCTL-3}

서버를 시작하고 서버가 연결을 받아들일 때까지 기다리려면 다음과 같이 합니다.

```bash
$ pg_ctl start
```

포트 5433을 사용하고 `fsync` 없이 실행하도록 서버를 시작하려면 다음을 사용합니다.

```bash
$ pg_ctl -o "-F -p 5433" start
```

### 서버 중지하기 {#R2-APP-PGCTL-4}

서버를 중지하려면 다음을 사용합니다.

```bash
$ pg_ctl stop
```

`-m` 옵션을 사용하면 서버가 *어떻게* 종료되는지 제어할 수 있습니다.

```bash
$ pg_ctl stop -m smart
```

### 서버 다시 시작하기 {#R2-APP-PGCTL-5}

서버를 다시 시작하는 것은 서버를 중지했다가 다시 시작하는 것과 거의 동등하지만, 기본적으로 `pg_ctl`은 이전에 실행 중이던 인스턴스에 전달된 명령줄 옵션을 저장하여 재사용합니다. 이전과 같은 옵션을 사용하여 서버를 다시 시작하려면 다음을 사용합니다.

```bash
$ pg_ctl restart
```

하지만 `-o`를 지정하면 이전 옵션을 모두 대체합니다. 포트 5433을 사용하고 다시 시작할 때 `fsync`를 비활성화하려면 다음과 같이 합니다.

```bash
$ pg_ctl -o "-F -p 5433" restart
```

### 서버 상태 표시하기 {#R2-APP-PGCTL-6}

다음은 pg_ctl의 상태 출력 예입니다.

```bash
$ pg_ctl status

pg_ctl: server is running (PID: 13718)
/usr/local/pgsql/bin/postgres "-D" "/usr/local/pgsql/data" "-p" "5433" "-B" "128"
```

두 번째 줄은 restart 모드에서 호출될 명령입니다.

## 함께 보기

-   [initdb](app-initdb.md)
-   [postgres](app-postgres.md)
