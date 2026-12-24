<!-- 원문: https://www.postgresql.org/docs/19/app-pg-isready.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_isready {#APP-PG-ISREADY}

pg_isready: PostgreSQL 서버의 연결 상태를 확인합니다

## 개요

```text
pg_isready [connection-option]... [option]...
```

## 설명 {#APP-PG-ISREADY-DESCRIPTION}

pg_isready는 PostgreSQL 데이터베이스 서버의 연결 상태를 확인하는 유틸리티입니다. 종료 상태는 연결 확인의 결과를 나타냅니다.

## 옵션 {#APP-PG-ISREADY-OPTIONS}

`-d dbname`
`--dbname=dbname`
:   연결할 데이터베이스의 이름을 지정합니다. `dbname`은 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수 있습니다. 그러면 연결 문자열 매개변수가 충돌하는 명령줄 옵션을 재정의합니다.

`-h hostname`
`--host=hostname`
:   서버가 실행되고 있는 시스템의 호스트 이름을 지정합니다. 값이 슬래시로 시작하면 Unix 도메인 소켓의 디렉터리로 사용됩니다.

`-p port`
`--port=port`
:   서버가 연결을 수신 대기하는 TCP 포트나 로컬 Unix 도메인 소켓 파일 확장자를 지정합니다. 기본값은 `PGPORT` 환경 변수의 값이며, 설정되어 있지 않으면 컴파일할 때 지정한 포트(보통 5432)입니다.

`-q`
`--quiet`
:   상태 메시지를 표시하지 않습니다. 스크립트를 작성할 때 유용합니다.

`-t seconds`
`--timeout=seconds`
:   연결을 시도할 때 서버가 응답하지 않는다고 반환하기 전에 기다릴 최대 시간(초)입니다. 0으로 설정하면 비활성화됩니다. 기본값은 3초입니다.

`-U username`
`--username=username`
:   기본값 대신 사용자 `username`으로 데이터베이스에 연결합니다.

`-V`
`--version`
:   pg_isready 버전을 출력하고 종료합니다.

`-?`
`--help`
:   pg_isready 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 종료 상태

pg_isready는 서버가 정상적으로 연결을 받아들이고 있으면 `0`, 서버가 연결을 거부하고 있으면(예: 시작 중) `1`, 연결 시도에 대한 응답이 없으면 `2`, 시도하지 않았으면(예: 유효하지 않은 매개변수 때문에) `3`을 셸에 반환합니다.

## 환경

`pg_isready`는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수도 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 참고 {#APP-PG-ISREADY-NOTES}

서버 상태를 얻기 위해 올바른 사용자 이름, 비밀번호, 데이터베이스 이름 값을 제공할 필요는 없습니다. 하지만 잘못된 값을 제공하면 서버가 실패한 연결 시도를 로그에 기록합니다.

## 예제 {#APP-PG-ISREADY-EXAMPLES}

표준적인 사용법은 다음과 같습니다.

```bash
$ pg_isready
/tmp:5432 - accepting connections
$ echo $?
0
```

시작 중인 PostgreSQL 클러스터에 대해 연결 매개변수를 지정하여 실행하면 다음과 같습니다.

```bash
$ pg_isready -h localhost -p 5433
localhost:5433 - rejecting connections
$ echo $?
1
```

응답하지 않는 PostgreSQL 클러스터에 대해 연결 매개변수를 지정하여 실행하면 다음과 같습니다.

```bash
$ pg_isready -h someremotehost
someremotehost:5432 - no response
$ echo $?
2
```
