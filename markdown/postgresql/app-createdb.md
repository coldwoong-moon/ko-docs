<!-- 원문: https://www.postgresql.org/docs/19/app-createdb.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# createdb {#APP-CREATEDB}

createdb: 새 PostgreSQL 데이터베이스를 만듭니다

## 개요

```text
createdb [connection-option]... [option]... [dbname [description]]
```

## 설명 {#R1-APP-CREATEDB-1}

createdb는 새 PostgreSQL 데이터베이스를 만듭니다.

보통 이 명령을 실행하는 데이터베이스 사용자가 새 데이터베이스의 소유자가 됩니다. 하지만 실행하는 사용자에게 적절한 권한이 있으면 `-O` 옵션을 통해 다른 소유자를 지정할 수 있습니다.

createdb는 SQL 명령 [`CREATE DATABASE`](sql-createdatabase.md)를 감싸는 래퍼입니다. 이 유틸리티로 데이터베이스를 만드는 것과 서버에 접근하는 다른 방법으로 만드는 것 사이에 실질적인 차이는 없습니다.

## 옵션

createdb는 다음 명령줄 인수를 받습니다.

`dbname`
:   만들 데이터베이스의 이름을 지정합니다. 이름은 이 클러스터의 모든 PostgreSQL 데이터베이스 가운데 고유해야 합니다. 기본값은 현재 시스템 사용자와 같은 이름의 데이터베이스를 만드는 것입니다.

`description`
:   새로 만든 데이터베이스와 연결할 주석을 지정합니다.

`-D tablespace`
`--tablespace=tablespace`
:   데이터베이스의 기본 테이블스페이스를 지정합니다. (이 이름은 큰따옴표로 묶인 식별자로 처리됩니다.)

`-e`
`--echo`
:   createdb가 생성하여 서버로 보내는 명령을 출력합니다.

`-E encoding`
`--encoding=encoding`
:   이 데이터베이스에서 사용할 문자 인코딩 체계를 지정합니다. PostgreSQL 서버가 지원하는 문자 집합은 [23.3.1절](multibyte.md#MULTIBYTE-CHARSET-SUPPORTED)에 설명되어 있습니다.

`-l locale`
`--locale=locale`
:   이 데이터베이스에서 사용할 로캘을 지정합니다. 이는 `--lc-collate`, `--lc-ctype`, `--icu-locale`을 같은 값으로 지정하는 것과 동등합니다. 일부 로캘은 ICU에서만 유효하며 `--icu-locale`로 설정해야 합니다.

`--lc-collate=locale`
:   이 데이터베이스에서 사용할 LC_COLLATE 설정을 지정합니다.

`--lc-ctype=locale`
:   이 데이터베이스에서 사용할 LC_CTYPE 설정을 지정합니다.

`--builtin-locale=locale`
:   builtin 공급자를 사용할 때의 로캘 이름을 지정합니다. 로캘 지원은 [23.1절](locale.md)에 설명되어 있습니다.

`--icu-locale=locale`
:   ICU 로캘 공급자를 선택한 경우 이 데이터베이스에서 사용할 ICU 로캘 ID를 지정합니다.

`--icu-rules=rules`
:   이 데이터베이스의 기본 콜레이션의 동작을 사용자 정의하기 위한 추가 콜레이션 규칙을 지정합니다. 이는 ICU에서만 지원됩니다.

`--locale-provider={builtin|libc|icu}`
:   데이터베이스의 기본 콜레이션에 사용할 로캘 공급자를 지정합니다.

`-O owner`
`--owner=owner`
:   새 데이터베이스를 소유할 데이터베이스 사용자를 지정합니다. (이 이름은 큰따옴표로 묶인 식별자로 처리됩니다.)

`-S strategy`
`--strategy=strategy`
:   데이터베이스 생성 전략을 지정합니다. 자세한 내용은 [CREATE DATABASE STRATEGY](sql-createdatabase.md#CREATE-DATABASE-STRATEGY)를 참고하세요.

`-T template`
`--template=template`
:   이 데이터베이스를 만드는 데 사용할 템플릿 데이터베이스를 지정합니다. (이 이름은 큰따옴표로 묶인 식별자로 처리됩니다.)

`-V`
`--version`
:   createdb 버전을 출력하고 종료합니다.

`-?`
`--help`
:   createdb 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

옵션 `-D`, `-l`, `-E`, `-O`, `-T`는 기반 SQL 명령 [`CREATE DATABASE`](sql-createdatabase.md)의 옵션에 해당합니다. 이 옵션들에 관한 자세한 정보는 그곳을 참고하세요.

createdb는 연결 매개변수에 대해 다음 명령줄 인수도 받습니다.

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
:   createdb가 데이터베이스에 연결하기 전에 비밀번호를 요청하도록 강제합니다.

    이 옵션은 결코 필수가 아닙니다. 서버가 비밀번호 인증을 요구하면 createdb가 비밀번호를 자동으로 요청하기 때문입니다. 하지만 createdb는 서버가 비밀번호를 원한다는 것을 알아내는 데 연결 시도를 한 번 낭비합니다. 경우에 따라서는 추가 연결 시도를 피하기 위해 `-W`를 입력할 가치가 있습니다.

`--maintenance-db=dbname`
:   새 데이터베이스를 만들 때 연결할 데이터베이스의 이름을 지정합니다. 지정하지 않으면 `postgres` 데이터베이스를 사용합니다. 그 데이터베이스가 존재하지 않으면(또는 만드는 새 데이터베이스의 이름이면) `template1`을 사용합니다. 이는 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수 있습니다. 그러면 연결 문자열 매개변수가 충돌하는 명령줄 옵션을 재정의합니다.

## 환경

`PGDATABASE`
:   설정되어 있으면, 명령줄에서 재정의하지 않는 한 만들 데이터베이스의 이름입니다.

`PGHOST`
`PGPORT`
`PGUSER`
:   기본 연결 매개변수입니다. `PGUSER`는 명령줄이나 `PGDATABASE`로 만들 데이터베이스의 이름을 지정하지 않은 경우 그 이름도 결정합니다.

`PG_COLOR`
:   진단 메시지에 색상을 사용할지 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

이 유틸리티는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수도 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

## 진단

문제가 있으면 발생할 수 있는 문제와 오류 메시지에 관한 설명을 [CREATE DATABASE](sql-createdatabase.md)와 [psql](app-psql.md)에서 참고하세요. 데이터베이스 서버가 대상 호스트에서 실행되고 있어야 합니다. 또한 libpq 프런트엔드 라이브러리가 사용하는 모든 기본 연결 설정과 환경 변수가 적용됩니다.

## 예제

기본 데이터베이스 서버를 사용하여 데이터베이스 `demo`를 만들려면 다음과 같이 합니다.

```bash
$ createdb demo
```

호스트 `eden`, 포트 5000의 서버와 템플릿 데이터베이스 `template0`을 사용하여 데이터베이스 `demo`를 만드는 명령줄 명령과 기반 SQL 명령은 다음과 같습니다.

```bash
$ createdb -p 5000 -h eden -T template0 -e demo
CREATE DATABASE demo TEMPLATE template0;
```

## 함께 보기

-   [dropdb](app-dropdb.md)
-   [CREATE DATABASE](sql-createdatabase.md)
