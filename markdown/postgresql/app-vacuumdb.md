<!-- 원문: https://www.postgresql.org/docs/19/app-vacuumdb.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# vacuumdb {#APP-VACUUMDB}

vacuumdb: PostgreSQL 데이터베이스의 가비지를 수집하고 분석합니다

## 개요

```text
vacuumdb [connection-option]... [option]... [-t | --table table [( column [,...] )]]... [dbname | -a | --all]
```

```text
vacuumdb [connection-option]... [option]... [-n | --schema schema]... [dbname | -a | --all]
```

```text
vacuumdb [connection-option]... [option]... [-N | --exclude-schema schema]... [dbname | -a | --all]
```

## 설명

vacuumdb는 PostgreSQL 데이터베이스를 정리하는 유틸리티입니다. vacuumdb는 PostgreSQL 질의 최적화기가 사용하는 내부 통계도 생성합니다.

vacuumdb는 SQL 명령 [`VACUUM`](sql-vacuum.md)을 감싸는 래퍼입니다. 이 유틸리티로 데이터베이스를 vacuum하고 분석하는 것과 서버에 접근하는 다른 방법으로 하는 것 사이에 실질적인 차이는 없습니다.

## 옵션

vacuumdb는 다음 명령줄 인수를 받습니다.

`-a`
`--all`
:   모든 데이터베이스를 vacuum합니다.

`--buffer-usage-limit size`
:   vacuumdb의 해당 호출에 사용할 *버퍼 접근 전략* 링 버퍼 크기를 지정합니다. 이 크기는 이 전략의 일부로 재사용될 공유 버퍼의 수를 계산하는 데 사용됩니다. [VACUUM](sql-vacuum.md)을 참고하세요.

`[-d] dbname`
`[--dbname=]dbname`
:   `-a`/`--all`을 사용하지 않을 때 정리하거나 분석할 데이터베이스의 이름을 지정합니다. 지정하지 않으면 환경 변수 `PGDATABASE`에서 데이터베이스 이름을 읽습니다. 이 변수도 설정되어 있지 않으면 연결에 지정한 사용자 이름을 사용합니다. `dbname`은 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수 있습니다. 그러면 연결 문자열 매개변수가 충돌하는 명령줄 옵션을 재정의합니다.

`--disable-page-skipping`
:   가시성 맵의 내용을 바탕으로 페이지를 건너뛰는 동작을 비활성화합니다.

`--dry-run`
:   서버로 보냈을 vacuum과 analyze 명령을 출력하되 실행하지는 않습니다.

`-e`
`--echo`
:   vacuumdb가 생성하여 서버로 보내는 명령을 출력합니다.

`-f`
`--full`
:   "full" vacuum을 수행합니다.

`-F`
`--freeze`
:   튜플을 적극적으로 "동결"합니다.

`--force-index-cleanup`
:   죽은 튜플을 가리키는 인덱스 항목을 항상 제거합니다.

`-j njobs`
`--jobs=njobs`
:   `njobs`개의 명령을 동시에 실행하여 vacuum이나 analyze 명령을 병렬로 실행합니다. 이 옵션은 처리 시간을 줄일 수 있지만 데이터베이스 서버의 부하도 늘립니다.

    vacuumdb는 데이터베이스에 `njobs`개의 연결을 열므로, [max_connections](runtime-config-connection.md#GUC-MAX-CONNECTIONS) 설정이 모든 연결을 수용할 만큼 충분히 큰지 확인하세요.

    이 모드를 `-f`(`FULL`) 옵션과 함께 사용하면, 특정 시스템 카탈로그를 병렬로 처리하는 경우 교착 상태로 인한 실패가 발생할 수 있다는 점에 유의하세요.

`--min-mxid-age mxid_age`
:   멀티트랜잭션 ID 나이가 `mxid_age` 이상인 테이블에만 vacuum이나 analyze 명령을 실행합니다. 이 설정은 멀티트랜잭션 ID 랩어라운드([24.1.5.1절](routine-vacuuming.md#VACUUM-FOR-MULTIXACT-WRAPAROUND) 참고)를 방지하기 위해 처리할 테이블의 우선순위를 정하는 데 유용합니다.

    이 옵션의 목적상 릴레이션의 멀티트랜잭션 ID 나이는 메인 릴레이션의 나이와, 연관된 TOAST 테이블이 존재하면 그 테이블의 나이 가운데 가장 큰 값입니다. vacuumdb가 실행하는 명령은 필요하면 릴레이션의 TOAST 테이블도 처리하므로, TOAST 테이블을 별도로 고려할 필요는 없습니다.

`--min-xid-age xid_age`
:   트랜잭션 ID 나이가 `xid_age` 이상인 테이블에만 vacuum이나 analyze 명령을 실행합니다. 이 설정은 트랜잭션 ID 랩어라운드([24.1.5절](routine-vacuuming.md#VACUUM-FOR-WRAPAROUND) 참고)를 방지하기 위해 처리할 테이블의 우선순위를 정하는 데 유용합니다.

    이 옵션의 목적상 릴레이션의 트랜잭션 ID 나이는 메인 릴레이션의 나이와, 연관된 TOAST 테이블이 존재하면 그 테이블의 나이 가운데 가장 큰 값입니다. vacuumdb가 실행하는 명령은 필요하면 릴레이션의 TOAST 테이블도 처리하므로, TOAST 테이블을 별도로 고려할 필요는 없습니다.

`--missing-stats-only`
:   열, 인덱스 표현식, 확장 통계 객체의 통계가 없는 릴레이션만 분석합니다. `--analyze-in-stages`와 함께 사용하면, 이 옵션은 vacuumdb가 기존 통계를 더 낮은 통계 목표로 생성된 통계로 일시적으로 바꾸지 못하게 하여 질의 최적화기의 선택이 일시적으로 나빠지는 것을 피합니다.

    이 옵션은 `--analyze-only`나 `--analyze-in-stages`와 함께만 사용할 수 있습니다.

    `--missing-stats-only`를 사용하려면 [`pg_statistic`](https://www.postgresql.org/docs/19/catalog-pg-statistic.html)과 [`pg_statistic_ext_data`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext-data.html)에 대한 `SELECT` 권한이 필요하며, 이 권한은 기본적으로 슈퍼유저로 제한된다는 점에 유의하세요.

`-n schema`
`--schema=schema`
:   `schema`에 있는 모든 테이블만 정리하거나 분석합니다. `-n` 스위치를 여러 번 써서 여러 스키마를 vacuum할 수 있습니다.

`-N schema`
`--exclude-schema=schema`
:   `schema`에 있는 테이블을 정리하거나 분석하지 않습니다. `-N` 스위치를 여러 번 써서 여러 스키마를 제외할 수 있습니다.

`--no-index-cleanup`
:   죽은 튜플을 가리키는 인덱스 항목을 제거하지 않습니다.

`--no-process-main`
:   메인 릴레이션을 건너뜁니다.

`--no-process-toast`
:   vacuum할 테이블과 연관된 TOAST 테이블이 있으면 이를 건너뜁니다.

`--no-truncate`
:   테이블 끝에 있는 빈 페이지를 잘라 내지 않습니다.

`-P parallel_workers`
`--parallel=parallel_workers`
:   *병렬 vacuum*에 사용할 병렬 워커의 수를 지정합니다. 이렇게 하면 vacuum이 여러 CPU를 활용하여 인덱스를 처리할 수 있습니다. [VACUUM](sql-vacuum.md)을 참고하세요.

`-q`
`--quiet`
:   진행 메시지를 표시하지 않습니다.

`--skip-locked`
:   처리하기 위해 즉시 잠글 수 없는 릴레이션을 건너뜁니다.

`-t table [ (column [,...]) ]`
`--table=table [ (column [,...]) ]`
:   `table`만 정리하거나 분석합니다. 열 이름은 `--analyze`나 `--analyze-only` 옵션과 함께만 지정할 수 있습니다. `-t` 스위치를 여러 번 써서 여러 테이블을 vacuum할 수 있습니다.

    `--table` 옵션으로 테이블을 지정하지 않으면 vacuumdb는 연결된 데이터베이스에 있는 모든 일반 테이블과 구체화된 뷰를 정리합니다. `--analyze-only`나 `--analyze-in-stages`도 지정하면 모든 일반 테이블, 파티션된 테이블, 구체화된 뷰를 분석합니다(외부 테이블은 제외).

    !!! tip "Tip"

        열을 지정하면 셸이 괄호를 해석하지 않도록 괄호를 이스케이프해야 할 것입니다. (아래 예제를 참고하세요.)

`-v`
`--verbose`
:   처리하는 동안 자세한 정보를 출력합니다.

`-V`
`--version`
:   vacuumdb 버전을 출력하고 종료합니다.

`-z`
`--analyze`
:   최적화기가 사용할 통계도 계산합니다.

`-Z`
`--analyze-only`
:   최적화기가 사용할 통계만 계산합니다(vacuum하지 않음).

`--analyze-in-stages`
:   `--analyze-only`와 같이 최적화기가 사용할 통계만 계산합니다(vacuum하지 않음). analyze를 세 단계로 실행합니다. 첫 번째 단계는 사용할 수 있는 통계를 더 빨리 만들기 위해 가능한 가장 낮은 통계 목표([default_statistics_target](runtime-config-query.md#GUC-DEFAULT-STATISTICS-TARGET) 참고)를 사용하고, 이후 단계는 전체 통계를 만듭니다.

    이 옵션은 복원된 덤프나 `pg_upgrade`로 새로 채워진 경우와 같이, 현재 통계가 없거나 완전히 잘못된 통계가 있는 데이터베이스를 분석할 때만 유용합니다. 기존 통계가 있는 데이터베이스에서 이 옵션으로 실행하면 초기 단계의 낮은 통계 목표 때문에 질의 최적화기의 선택이 일시적으로 나빠질 수 있다는 점에 유의하세요.

`-?`
`--help`
:   vacuumdb 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

vacuumdb는 연결 매개변수에 대해 다음 명령줄 인수도 받습니다.

`-h host`
`--host=host`
:   서버가 실행되고 있는 시스템의 호스트 이름을 지정합니다. 값이 슬래시로 시작하면 Unix 도메인 소켓의 디렉터리로 사용됩니다.

`-p port`
`--port=port`
:   서버가 연결을 수신 대기하는 TCP 포트나 로컬 Unix 도메인 소켓 파일 확장자를 지정합니다.

`-U username`
`--username=username`
:   연결할 때 사용할 사용자 이름입니다.

`-w`
`--no-password`
:   비밀번호 프롬프트를 절대 표시하지 않습니다. 서버가 비밀번호 인증을 요구하는데 `.pgpass` 파일과 같은 다른 방법으로 비밀번호를 얻을 수 없으면 연결 시도가 실패합니다. 이 옵션은 비밀번호를 입력할 사용자가 없는 일괄 작업과 스크립트에서 유용할 수 있습니다.

`-W`
`--password`
:   vacuumdb가 데이터베이스에 연결하기 전에 비밀번호를 요청하도록 강제합니다.

    이 옵션은 결코 필수가 아닙니다. 서버가 비밀번호 인증을 요구하면 vacuumdb가 비밀번호를 자동으로 요청하기 때문입니다. 하지만 vacuumdb는 서버가 비밀번호를 원한다는 것을 알아내는 데 연결 시도를 한 번 낭비합니다. 경우에 따라서는 추가 연결 시도를 피하기 위해 `-W`를 입력할 가치가 있습니다.

`--maintenance-db=dbname`
:   `-a`/`--all`을 사용할 때, vacuum할 데이터베이스의 목록을 수집하기 위해 이 데이터베이스에 연결합니다. 지정하지 않으면 `postgres` 데이터베이스를 사용하고, 그 데이터베이스가 존재하지 않으면 `template1`을 사용합니다. 이는 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수 있습니다. 그러면 연결 문자열 매개변수가 충돌하는 명령줄 옵션을 재정의합니다. 또한 데이터베이스 이름 자체를 제외한 연결 문자열 매개변수는 다른 데이터베이스에 연결할 때 재사용됩니다.

## 환경

`PGDATABASE`
`PGHOST`
`PGPORT`
`PGUSER`
:   기본 연결 매개변수

`PG_COLOR`
:   진단 메시지에 색상을 사용할지 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

이 유틸리티는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수도 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

## 진단

문제가 있으면 발생할 수 있는 문제와 오류 메시지에 관한 설명을 [VACUUM](sql-vacuum.md)과 [psql](app-psql.md)에서 참고하세요. 데이터베이스 서버가 대상 호스트에서 실행되고 있어야 합니다. 또한 libpq 프런트엔드 라이브러리가 사용하는 모든 기본 연결 설정과 환경 변수가 적용됩니다.

## 예제

데이터베이스 `test`를 정리하려면 다음과 같이 합니다.

```bash
$ vacuumdb test
```

`bigdb`라는 이름의 데이터베이스를 정리하고 최적화기를 위해 분석하려면 다음과 같이 합니다.

```bash
$ vacuumdb --analyze bigdb
```

`xyzzy`라는 이름의 데이터베이스에서 단일 테이블 `foo`를 정리하고, 최적화기를 위해 테이블의 단일 열 `bar`를 분석하려면 다음과 같이 합니다.

```bash
$ vacuumdb --analyze --verbose --table='foo(bar)' xyzzy
```

`xyzzy`라는 이름의 데이터베이스에서 `foo`와 `bar` 스키마에 있는 모든 테이블을 정리하려면 다음과 같이 합니다.

```bash
$ vacuumdb --schema='foo' --schema='bar' xyzzy
```

## 함께 보기

-   [VACUUM](sql-vacuum.md)
