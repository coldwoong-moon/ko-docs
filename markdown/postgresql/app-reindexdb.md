<!-- 원문: https://www.postgresql.org/docs/19/app-reindexdb.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# reindexdb {#APP-REINDEXDB}

reindexdb: PostgreSQL 데이터베이스를 재인덱싱합니다

## 개요

```text
reindexdb [connection-option]... [option]... [-S | --schema schema]... [-t | --table table]... [-i | --index index]... [-s | --system] [dbname | -a | --all]
```

## 설명

reindexdb는 PostgreSQL 데이터베이스의 인덱스를 다시 구축하는 유틸리티입니다.

reindexdb는 SQL 명령 [`REINDEX`](sql-reindex.md)를 감싸는 래퍼입니다. 이 유틸리티로 데이터베이스를 재인덱싱하는 것과 서버에 접근하는 다른 방법으로 재인덱싱하는 것 사이에 실질적인 차이는 없습니다.

## 옵션

reindexdb는 다음 명령줄 인수를 받습니다.

`-a`
`--all`
:   모든 데이터베이스를 재인덱싱합니다.

`--concurrently`
:   `CONCURRENTLY` 옵션을 사용합니다. 이 옵션의 모든 주의 사항이 자세히 설명되어 있는 [REINDEX](sql-reindex.md)를 참고하세요.

`[-d] dbname`
`[--dbname=]dbname`
:   `-a`/`--all`을 사용하지 않을 때 재인덱싱할 데이터베이스의 이름을 지정합니다. 지정하지 않으면 환경 변수 `PGDATABASE`에서 데이터베이스 이름을 읽습니다. 이 변수도 설정되어 있지 않으면 연결에 지정한 사용자 이름을 사용합니다. `dbname`은 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수 있습니다. 그러면 연결 문자열 매개변수가 충돌하는 명령줄 옵션을 재정의합니다.

`-e`
`--echo`
:   reindexdb가 생성하여 서버로 보내는 명령을 출력합니다.

`-i index`
`--index=index`
:   `index`만 다시 만듭니다. `-i` 스위치를 여러 번 써서 여러 인덱스를 다시 만들 수 있습니다.

`-j njobs`
`--jobs=njobs`
:   `njobs`개의 명령을 동시에 실행하여 reindex 명령을 병렬로 실행합니다. 이 옵션은 처리 시간을 줄일 수 있지만 데이터베이스 서버의 부하도 늘립니다.

    reindexdb는 데이터베이스에 `njobs`개의 연결을 열므로, [max_connections](runtime-config-connection.md#GUC-MAX-CONNECTIONS) 설정이 모든 연결을 수용할 만큼 충분히 큰지 확인하세요.

    이 옵션은 `--system` 옵션과 호환되지 않는다는 점에 유의하세요.

`-q`
`--quiet`
:   진행 메시지를 표시하지 않습니다.

`-s`
`--system`
:   데이터베이스의 시스템 카탈로그만 재인덱싱합니다.

`-S schema`
`--schema=schema`
:   `schema`만 재인덱싱합니다. `-S` 스위치를 여러 번 써서 여러 스키마를 재인덱싱할 수 있습니다.

`-t table`
`--table=table`
:   `table`만 재인덱싱합니다. `-t` 스위치를 여러 번 써서 여러 테이블을 재인덱싱할 수 있습니다.

`--tablespace=tablespace`
:   인덱스를 다시 구축할 테이블스페이스를 지정합니다. (이 이름은 큰따옴표로 묶인 식별자로 처리됩니다.)

`-v`
`--verbose`
:   처리하는 동안 자세한 정보를 출력합니다.

`-V`
`--version`
:   reindexdb 버전을 출력하고 종료합니다.

`-?`
`--help`
:   reindexdb 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

reindexdb는 연결 매개변수에 대해 다음 명령줄 인수도 받습니다.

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
:   reindexdb가 데이터베이스에 연결하기 전에 비밀번호를 요청하도록 강제합니다.

    이 옵션은 결코 필수가 아닙니다. 서버가 비밀번호 인증을 요구하면 reindexdb가 비밀번호를 자동으로 요청하기 때문입니다. 하지만 reindexdb는 서버가 비밀번호를 원한다는 것을 알아내는 데 연결 시도를 한 번 낭비합니다. 경우에 따라서는 추가 연결 시도를 피하기 위해 `-W`를 입력할 가치가 있습니다.

`--maintenance-db=dbname`
:   `-a`/`--all`을 사용할 때, 재인덱싱할 데이터베이스의 목록을 수집하기 위해 이 데이터베이스에 연결합니다. 지정하지 않으면 `postgres` 데이터베이스를 사용하고, 그 데이터베이스가 존재하지 않으면 `template1`을 사용합니다. 이는 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수 있습니다. 그러면 연결 문자열 매개변수가 충돌하는 명령줄 옵션을 재정의합니다. 또한 데이터베이스 이름 자체를 제외한 연결 문자열 매개변수는 다른 데이터베이스에 연결할 때 재사용됩니다.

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

문제가 있으면 발생할 수 있는 문제와 오류 메시지에 관한 설명을 [REINDEX](sql-reindex.md)와 [psql](app-psql.md)에서 참고하세요. 데이터베이스 서버가 대상 호스트에서 실행되고 있어야 합니다. 또한 libpq 프런트엔드 라이브러리가 사용하는 모든 기본 연결 설정과 환경 변수가 적용됩니다.

## 예제

데이터베이스 `test`를 재인덱싱하려면 다음과 같이 합니다.

```bash
$ reindexdb test
```

`abcd`라는 이름의 데이터베이스에서 테이블 `foo`와 인덱스 `bar`를 재인덱싱하려면 다음과 같이 합니다.

```bash
$ reindexdb --table=foo --index=bar abcd
```

## 함께 보기

-   [REINDEX](sql-reindex.md)
