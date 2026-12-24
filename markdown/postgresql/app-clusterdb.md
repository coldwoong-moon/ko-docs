<!-- 원문: https://www.postgresql.org/docs/19/app-clusterdb.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# clusterdb {#APP-CLUSTERDB}

clusterdb: PostgreSQL 데이터베이스를 클러스터링합니다

## 개요

```text
clusterdb [connection-option]... [option]... [--table | -t table]... [dbname | -a | --all]
```

## 설명

clusterdb는 PostgreSQL 데이터베이스의 테이블을 다시 클러스터링하는 유틸리티입니다. 이전에 클러스터링된 테이블을 찾아서, 마지막으로 사용한 것과 같은 인덱스로 다시 클러스터링합니다. 한 번도 클러스터링되지 않은 테이블은 영향을 받지 않습니다.

clusterdb는 SQL 명령 [CLUSTER](sql-cluster.md)를 감싸는 래퍼입니다. 이 유틸리티로 데이터베이스를 클러스터링하는 것과 서버에 접근하는 다른 방법으로 클러스터링하는 것 사이에 실질적인 차이는 없습니다.

## 옵션

clusterdb는 다음 명령줄 인수를 받습니다.

`-a`
`--all`
:   모든 데이터베이스를 클러스터링합니다.

`[-d] dbname`
`[--dbname=]dbname`
:   `-a`/`--all`을 사용하지 않을 때 클러스터링할 데이터베이스의 이름을 지정합니다. 지정하지 않으면 환경 변수 `PGDATABASE`에서 데이터베이스 이름을 읽습니다. 이 변수도 설정되어 있지 않으면 연결에 지정한 사용자 이름을 사용합니다. `dbname`은 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수 있습니다. 그러면 연결 문자열 매개변수가 충돌하는 명령줄 옵션을 재정의합니다.

`-e`
`--echo`
:   clusterdb가 생성하여 서버로 보내는 명령을 출력합니다.

`-q`
`--quiet`
:   진행 메시지를 표시하지 않습니다.

`-t table`
`--table=table`
:   `table`만 클러스터링합니다. `-t` 스위치를 여러 번 써서 여러 테이블을 클러스터링할 수 있습니다.

`-v`
`--verbose`
:   처리하는 동안 자세한 정보를 출력합니다.

`-V`
`--version`
:   clusterdb 버전을 출력하고 종료합니다.

`-?`
`--help`
:   clusterdb 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

clusterdb는 연결 매개변수에 대해 다음 명령줄 인수도 받습니다.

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
:   clusterdb가 데이터베이스에 연결하기 전에 비밀번호를 요청하도록 강제합니다.

    이 옵션은 결코 필수가 아닙니다. 서버가 비밀번호 인증을 요구하면 clusterdb가 비밀번호를 자동으로 요청하기 때문입니다. 하지만 clusterdb는 서버가 비밀번호를 원한다는 것을 알아내는 데 연결 시도를 한 번 낭비합니다. 경우에 따라서는 추가 연결 시도를 피하기 위해 `-W`를 입력할 가치가 있습니다.

`--maintenance-db=dbname`
:   `-a`/`--all`을 사용할 때, 클러스터링할 데이터베이스의 목록을 수집하기 위해 이 데이터베이스에 연결합니다. 지정하지 않으면 `postgres` 데이터베이스를 사용하고, 그 데이터베이스가 존재하지 않으면 `template1`을 사용합니다. 이는 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수 있습니다. 그러면 연결 문자열 매개변수가 충돌하는 명령줄 옵션을 재정의합니다. 또한 데이터베이스 이름 자체를 제외한 연결 문자열 매개변수는 다른 데이터베이스에 연결할 때 재사용됩니다.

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

문제가 있으면 발생할 수 있는 문제와 오류 메시지에 관한 설명을 [CLUSTER](sql-cluster.md)와 [psql](app-psql.md)에서 참고하세요. 데이터베이스 서버가 대상 호스트에서 실행되고 있어야 합니다. 또한 libpq 프런트엔드 라이브러리가 사용하는 모든 기본 연결 설정과 환경 변수가 적용됩니다.

## 예제

데이터베이스 `test`를 클러스터링하려면 다음과 같이 합니다.

```bash
$ clusterdb test
```

`xyzzy`라는 이름의 데이터베이스에서 단일 테이블 `foo`를 클러스터링하려면 다음과 같이 합니다.

```bash
$ clusterdb --table=foo xyzzy
```

## 함께 보기

-   [CLUSTER](sql-cluster.md)
