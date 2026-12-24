<!-- 원문: https://www.postgresql.org/docs/19/app-createuser.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# createuser {#APP-CREATEUSER}

createuser: 새 PostgreSQL 사용자 계정을 정의합니다

## 개요

```text
createuser [connection-option]... [option]... [username]
```

## 설명

createuser는 새 PostgreSQL 사용자(더 정확히는 역할)를 만듭니다. 슈퍼유저와 `CREATEROLE` 권한이 있는 사용자만 새 사용자를 만들 수 있으므로, createuser는 슈퍼유저나 `CREATEROLE` 권한이 있는 사용자로 연결할 수 있는 사람이 호출해야 합니다.

`SUPERUSER`, `REPLICATION`, `BYPASSRLS` 권한이 있는 역할을 만들려면 단지 `CREATEROLE` 권한만으로는 안 되고 슈퍼유저로 연결해야 합니다. 슈퍼유저라는 것은 데이터베이스 안의 모든 접근 권한 검사를 우회할 수 있음을 의미하므로 슈퍼유저 접근을 가볍게 부여해서는 안 됩니다. `CREATEROLE`도 [매우 광범위한 권한](role-attributes.md#ROLE-CREATION)을 부여합니다.

createuser는 SQL 명령 [`CREATE ROLE`](sql-createrole.md)을 감싸는 래퍼입니다. 이 유틸리티로 사용자를 만드는 것과 서버에 접근하는 다른 방법으로 만드는 것 사이에 실질적인 차이는 없습니다.

## 옵션

createuser는 다음 명령줄 인수를 받습니다.

`username`
:   만들 PostgreSQL 사용자의 이름을 지정합니다. 이 이름은 이 PostgreSQL 설치 환경에 있는 기존의 모든 역할과 달라야 합니다.

`-a role`
`--with-admin=role`
:   admin 옵션과 함께 새 역할의 멤버로 자동으로 추가되어, 새 역할의 멤버십을 다른 역할에 부여할 권리를 갖게 될 기존 역할을 지정합니다. `-a` 스위치를 여러 번 써서 여러 기존 역할을 지정할 수 있습니다.

`-c number`
`--connection-limit=number`
:   새 사용자의 최대 연결 수를 설정합니다. 기본값은 제한을 설정하지 않는 것입니다.

`-d`
`--createdb`
:   새 사용자가 데이터베이스를 만들 수 있습니다.

`-D`
`--no-createdb`
:   새 사용자가 데이터베이스를 만들 수 없습니다. 이것이 기본값입니다.

`-e`
`--echo`
:   createuser가 생성하여 서버로 보내는 명령을 출력합니다.

`-E`
`--encrypted`
:   이 옵션은 더 이상 쓰지 않지만 하위 호환성을 위해 여전히 허용됩니다.

`-g role`
`--member-of=role`
`--role=role`(사용 중단)
:   새 역할을 지정한 기존 역할의 멤버로 자동으로 추가하도록 지정합니다. `-g` 스위치를 여러 번 써서 여러 기존 역할을 지정할 수 있습니다.

`-i`
`--inherit`
:   새 역할은 자신이 멤버인 역할의 권한을 자동으로 상속합니다. 이것이 기본값입니다.

`-I`
`--no-inherit`
:   새 역할은 자신이 멤버인 역할의 권한을 자동으로 상속하지 않습니다.

`--interactive`
:   명령줄에 사용자 이름을 지정하지 않으면 사용자 이름을 묻고, `-d`/`-D`, `-r`/`-R`, `-s`/`-S` 옵션 가운데 명령줄에 지정하지 않은 것도 묻습니다. (PostgreSQL 9.1까지는 이것이 기본 동작이었습니다.)

`-l`
`--login`
:   새 사용자가 로그인할 수 있습니다(즉, 사용자 이름을 초기 세션 사용자 식별자로 사용할 수 있습니다). 이것이 기본값입니다.

`-L`
`--no-login`
:   새 사용자가 로그인할 수 없습니다. (로그인 권한이 없는 역할도 데이터베이스 권한을 관리하는 수단으로 여전히 유용합니다.)

`-m role`
`--with-member=role`
:   새 역할의 멤버로 자동으로 추가될 기존 역할을 지정합니다. `-m` 스위치를 여러 번 써서 여러 기존 역할을 지정할 수 있습니다.

`-P`
`--pwprompt`
:   지정하면 createuser가 새 사용자의 비밀번호를 묻습니다. 비밀번호 인증을 사용할 계획이 없으면 필요하지 않습니다.

`-r`
`--createrole`
:   새 사용자가 다른 역할을 만들고, 변경하고, 삭제하고, 주석을 달고, 보안 레이블을 변경할 수 있습니다. 즉, 이 사용자는 `CREATEROLE` 권한을 갖습니다. 이 권한이 부여하는 기능에 관한 자세한 내용은 [role creation](role-attributes.md#ROLE-CREATION)을 참고하세요.

`-R`
`--no-createrole`
:   새 사용자가 새 역할을 만들 수 없습니다. 이것이 기본값입니다.

`-s`
`--superuser`
:   새 사용자가 슈퍼유저가 됩니다.

`-S`
`--no-superuser`
:   새 사용자가 슈퍼유저가 되지 않습니다. 이것이 기본값입니다.

`-v timestamp`
`--valid-until=timestamp`
:   역할의 비밀번호가 더 이상 유효하지 않게 되는 날짜와 시각을 설정합니다. 기본값은 비밀번호 만료 날짜를 설정하지 않는 것입니다.

`-V`
`--version`
:   createuser 버전을 출력하고 종료합니다.

`--bypassrls`
:   새 사용자가 모든 행 수준 보안(RLS) 정책을 우회합니다.

`--no-bypassrls`
:   새 사용자가 행 수준 보안(RLS) 정책을 우회하지 않습니다. 이것이 기본값입니다.

`--replication`
:   새 사용자가 `REPLICATION` 권한을 갖습니다. 이 권한은 [CREATE ROLE](sql-createrole.md) 문서에 더 자세히 설명되어 있습니다.

`--no-replication`
:   새 사용자가 `REPLICATION` 권한을 갖지 않습니다. 이 권한은 [CREATE ROLE](sql-createrole.md) 문서에 더 자세히 설명되어 있습니다. 이것이 기본값입니다.

`-?`
`--help`
:   createuser 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

createuser는 연결 매개변수에 대해 다음 명령줄 인수도 받습니다.

`-h host`
`--host=host`
:   서버가 실행되고 있는 시스템의 호스트 이름을 지정합니다. 값이 슬래시로 시작하면 Unix 도메인 소켓의 디렉터리로 사용됩니다.

`-p port`
`--port=port`
:   서버가 연결을 수신 대기하는 TCP 포트나 로컬 Unix 도메인 소켓 파일 확장자를 지정합니다.

`-U username`
`--username=username`
:   연결할 때 사용할 사용자 이름입니다(만들 사용자 이름이 아닙니다).

`-w`
`--no-password`
:   비밀번호 프롬프트를 절대 표시하지 않습니다. 서버가 비밀번호 인증을 요구하는데 `.pgpass` 파일과 같은 다른 방법으로 비밀번호를 얻을 수 없으면 연결 시도가 실패합니다. 이 옵션은 비밀번호를 입력할 사용자가 없는 일괄 작업과 스크립트에서 유용할 수 있습니다.

`-W`
`--password`
:   createuser가 비밀번호를 요청하도록 강제합니다(새 사용자의 비밀번호가 아니라 서버에 연결하기 위한 비밀번호입니다).

    이 옵션은 결코 필수가 아닙니다. 서버가 비밀번호 인증을 요구하면 createuser가 비밀번호를 자동으로 요청하기 때문입니다. 하지만 createuser는 서버가 비밀번호를 원한다는 것을 알아내는 데 연결 시도를 한 번 낭비합니다. 경우에 따라서는 추가 연결 시도를 피하기 위해 `-W`를 입력할 가치가 있습니다.

## 환경

`PGHOST`
`PGPORT`
`PGUSER`
:   기본 연결 매개변수

`PG_COLOR`
:   진단 메시지에 색상을 사용할지 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

이 유틸리티는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수도 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

## 진단

문제가 있으면 발생할 수 있는 문제와 오류 메시지에 관한 설명을 [CREATE ROLE](sql-createrole.md)과 [psql](app-psql.md)에서 참고하세요. 데이터베이스 서버가 대상 호스트에서 실행되고 있어야 합니다. 또한 libpq 프런트엔드 라이브러리가 사용하는 모든 기본 연결 설정과 환경 변수가 적용됩니다.

## 예제

기본 데이터베이스 서버에 사용자 `joe`를 만들려면 다음과 같이 합니다.

```bash
$ createuser joe
```

추가 속성 몇 가지를 묻게 하면서 기본 데이터베이스 서버에 사용자 `joe`를 만들려면 다음과 같이 합니다.

```bash
$ createuser --interactive joe
Shall the new role be a superuser? (y/n) n
Shall the new role be allowed to create databases? (y/n) n
Shall the new role be allowed to create more new roles? (y/n) n
```

호스트 `eden`, 포트 5000의 서버를 사용하여, 속성을 명시적으로 지정하고 기반 명령을 살펴보면서 같은 사용자 `joe`를 만들려면 다음과 같이 합니다.

```bash
$ createuser -h eden -p 5000 -S -D -R -e joe
CREATE ROLE joe NOSUPERUSER NOCREATEDB NOCREATEROLE INHERIT LOGIN;
```

사용자 `joe`를 슈퍼유저로 만들고 즉시 비밀번호를 할당하려면 다음과 같이 합니다.

```bash
$ createuser -P -s -e joe
Enter password for new role: xyzzy
Enter it again: xyzzy
CREATE ROLE joe PASSWORD 'SCRAM-SHA-256$4096:44560wPMLfjqiAzyPDZ/eQ==$4CA054rZlSFEq8Z3FEhToBTa2X6KnWFxFkPwIbKoDe0=:L/nbSZRCjp6RhOhKK56GoR1zibCCSePKshCJ9lnl3yw=' SUPERUSER CREATEDB CREATEROLE INHERIT LOGIN NOREPLICATION NOBYPASSRLS;
```

위의 예제에서 새 비밀번호는 입력할 때 실제로 화면에 표시되지 않지만, 명확하게 하기 위해 입력한 내용을 표시했습니다. 보시다시피 비밀번호는 클라이언트로 전송되기 전에 암호화됩니다.

## 함께 보기

-   [dropuser](app-dropuser.md)
-   [CREATE ROLE](sql-createrole.md)
-   [createrole_self_grant](runtime-config-client.md#GUC-CREATEROLE-SELF-GRANT)
