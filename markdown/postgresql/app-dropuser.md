<!-- 원문: https://www.postgresql.org/docs/19/app-dropuser.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dropuser {#APP-DROPUSER}

dropuser: PostgreSQL 사용자 계정을 제거합니다

## 개요

```text
dropuser [connection-option]... [option]... [username]
```

## 설명

dropuser는 기존 PostgreSQL 사용자를 제거합니다. 슈퍼유저는 이 명령을 사용하여 모든 역할을 제거할 수 있습니다. 그러지 않으면 슈퍼유저가 아닌 역할만 제거할 수 있으며, `CREATEROLE` 권한이 있고 대상 역할에 대한 `ADMIN OPTION`을 부여받은 사용자만 제거할 수 있습니다.

dropuser는 SQL 명령 [`DROP ROLE`](sql-droprole.md)을 감싸는 래퍼입니다. 이 유틸리티로 사용자를 삭제하는 것과 서버에 접근하는 다른 방법으로 삭제하는 것 사이에 실질적인 차이는 없습니다.

## 옵션

dropuser는 다음 명령줄 인수를 받습니다.

`username`
:   제거할 PostgreSQL 사용자의 이름을 지정합니다. 명령줄에 이름을 지정하지 않고 `-i`/`--interactive` 옵션을 사용하면 이름을 묻습니다.

`-e`
`--echo`
:   dropuser가 생성하여 서버로 보내는 명령을 출력합니다.

`-i`
`--interactive`
:   실제로 사용자를 제거하기 전에 확인을 요청하고, 명령줄에 사용자 이름을 지정하지 않으면 사용자 이름을 묻습니다.

`-V`
`--version`
:   dropuser 버전을 출력하고 종료합니다.

`--if-exists`
:   사용자가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`-?`
`--help`
:   dropuser 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

dropuser는 연결 매개변수에 대해 다음 명령줄 인수도 받습니다.

`-h host`
`--host=host`
:   서버가 실행되고 있는 시스템의 호스트 이름을 지정합니다. 값이 슬래시로 시작하면 Unix 도메인 소켓의 디렉터리로 사용됩니다.

`-p port`
`--port=port`
:   서버가 연결을 수신 대기하는 TCP 포트나 로컬 Unix 도메인 소켓 파일 확장자를 지정합니다.

`-U username`
`--username=username`
:   연결할 때 사용할 사용자 이름입니다(삭제할 사용자 이름이 아닙니다).

`-w`
`--no-password`
:   비밀번호 프롬프트를 절대 표시하지 않습니다. 서버가 비밀번호 인증을 요구하는데 `.pgpass` 파일과 같은 다른 방법으로 비밀번호를 얻을 수 없으면 연결 시도가 실패합니다. 이 옵션은 비밀번호를 입력할 사용자가 없는 일괄 작업과 스크립트에서 유용할 수 있습니다.

`-W`
`--password`
:   dropuser가 데이터베이스에 연결하기 전에 비밀번호를 요청하도록 강제합니다.

    이 옵션은 결코 필수가 아닙니다. 서버가 비밀번호 인증을 요구하면 dropuser가 비밀번호를 자동으로 요청하기 때문입니다. 하지만 dropuser는 서버가 비밀번호를 원한다는 것을 알아내는 데 연결 시도를 한 번 낭비합니다. 경우에 따라서는 추가 연결 시도를 피하기 위해 `-W`를 입력할 가치가 있습니다.

## 환경

`PGHOST`
`PGPORT`
`PGUSER`
:   기본 연결 매개변수

`PG_COLOR`
:   진단 메시지에 색상을 사용할지 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

이 유틸리티는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수도 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

## 진단

문제가 있으면 발생할 수 있는 문제와 오류 메시지에 관한 설명을 [DROP ROLE](sql-droprole.md)과 [psql](app-psql.md)에서 참고하세요. 데이터베이스 서버가 대상 호스트에서 실행되고 있어야 합니다. 또한 libpq 프런트엔드 라이브러리가 사용하는 모든 기본 연결 설정과 환경 변수가 적용됩니다.

## 예제

기본 데이터베이스 서버에서 사용자 `joe`를 제거하려면 다음과 같이 합니다.

```bash
$ dropuser joe
```

호스트 `eden`, 포트 5000의 서버를 사용하여, 확인을 거치고 기반 명령을 살펴보면서 사용자 `joe`를 제거하려면 다음과 같이 합니다.

```bash
$ dropuser -p 5000 -h eden -i -e joe
Role "joe" will be permanently removed.
Are you sure? (y/n) y
DROP ROLE joe;
```

## 함께 보기

-   [createuser](app-createuser.md)
-   [DROP ROLE](sql-droprole.md)
