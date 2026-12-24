<!-- 원문: https://www.postgresql.org/docs/19/app-psql.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# psql {#APP-PSQL}

psql: PostgreSQL 대화형 터미널

## 개요

```text
psql [option]... [dbname [username]]
```

## 설명

psql은 PostgreSQL의 터미널 기반 프런트엔드입니다. 쿼리를 대화식으로 입력하고, PostgreSQL에 실행을 요청하고, 쿼리 결과를 볼 수 있습니다. 또는 파일이나 명령줄 인수에서 입력을 받을 수도 있습니다. 또한 psql은 스크립트를 쉽게 작성하고 매우 다양한 작업을 자동화할 수 있도록 여러 메타 명령과 다양한 셸 유사 기능을 제공합니다.

## 옵션 {#R1-APP-PSQL-3}

<a id="APP-PSQL-OPTION-ECHO-ALL"></a>`-a`
`--echo-all`
:   비어 있지 않은 모든 입력 줄을 읽는 대로 표준 출력에 출력합니다. (대화식으로 읽은 줄에는 적용되지 않습니다.) 이는 변수 `ECHO`를 `all`로 설정하는 것과 동등합니다.

<a id="APP-PSQL-OPTION-NO-ALIGN"></a>`-A`
`--no-align`
:   정렬되지 않은 출력 모드로 전환합니다. (기본 출력 모드는 `aligned`입니다.) 이는 `\pset format unaligned`와 동등합니다.

<a id="APP-PSQL-OPTION-ECHO-ERRORS"></a>`-b`
`--echo-errors`
:   실패한 SQL 명령을 표준 오류 출력에 출력합니다. 이는 변수 `ECHO`를 `errors`로 설정하는 것과 동등합니다.

<a id="APP-PSQL-OPTION-COMMAND"></a>`-c command`
`--command=command`
:   psql이 주어진 명령 문자열 `command`를 실행하도록 지정합니다. 이 옵션은 반복할 수 있으며 `-f` 옵션과 어떤 순서로든 결합할 수 있습니다. `-c`나 `-f`를 지정하면 psql은 표준 입력에서 명령을 읽지 않고, 대신 모든 `-c`와 `-f` 옵션을 순서대로 처리한 후 종료합니다.

    `command`는 서버가 완전히 파싱할 수 있는 명령 문자열(즉, psql 고유의 기능이 들어 있지 않음)이거나 단일 백슬래시 명령이어야 합니다. 따라서 `-c` 옵션 안에서 SQL과 psql 메타 명령을 섞을 수 없습니다. 그렇게 하려면 `-c` 옵션을 반복해서 사용하거나 문자열을 psql로 파이프할 수 있습니다. 예를 들면 다음과 같습니다.

    ```text
    psql -c '\x' -c 'SELECT * FROM foo;'
    ```

    또는 다음과 같이 할 수도 있습니다.

    ```text
    echo '\x \\ SELECT * FROM foo;' | psql
    ```

    (`\\`는 구분자 메타 명령입니다.)

    `-c`에 전달된 각 SQL 명령 문자열은 단일 요청으로 서버에 전송됩니다. 이 때문에 문자열에 여러 SQL 명령이 들어 있더라도, 여러 트랜잭션으로 나누는 명시적 `BEGIN`/`COMMIT` 명령이 문자열에 포함되어 있지 않으면 서버는 문자열을 단일 트랜잭션으로 실행합니다. (서버가 다중 쿼리 문자열을 처리하는 방법에 관한 자세한 내용은 [54.2.2.1절](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-MULTI-STATEMENT)을 참고하세요.)

    여러 명령을 하나의 트랜잭션에서 실행하고 싶지 않으면, `-c` 명령을 반복해서 사용하거나 여러 명령을 psql의 표준 입력으로 공급하세요. 위에서 보인 것처럼 echo를 사용하거나 셸 here-document를 사용할 수 있습니다. 예를 들면 다음과 같습니다.

    ```text
    psql <<EOF
    \x
    SELECT * FROM foo;
    EOF
    ```

<a id="APP-PSQL-OPTION-CSV"></a>`--csv`
:   CSV(쉼표로 구분된 값) 출력 모드로 전환합니다. 이는 `\pset format csv`와 동등합니다.

<a id="APP-PSQL-OPTION-DBNAME"></a>`-d dbname`
`--dbname=dbname`
:   연결할 데이터베이스의 이름을 지정합니다. 이는 명령줄에서 옵션이 아닌 첫 번째 인수로 `dbname`을 지정하는 것과 동등합니다. `dbname`은 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수 있습니다. 이 경우 연결 문자열 매개변수가 충돌하는 모든 명령줄 옵션을 재정의합니다.

<a id="APP-PSQL-OPTION-ECHO-QUERIES"></a>`-e`
`--echo-queries`
:   서버로 전송되는 모든 SQL 명령을 표준 출력에도 복사합니다. 이는 변수 `ECHO`를 `queries`로 설정하는 것과 동등합니다.

<a id="APP-PSQL-OPTION-ECHO-HIDDEN"></a>`-E`
`--echo-hidden`
:   `\d`와 다른 백슬래시 명령이 생성하는 실제 쿼리를 출력합니다. 이를 사용하여 psql의 내부 작동을 살펴볼 수 있습니다. 이는 변수 `ECHO_HIDDEN`을 `on`으로 설정하는 것과 동등합니다.

<a id="APP-PSQL-OPTION-FILE"></a>`-f filename`
`--file=filename`
:   표준 입력이 아니라 파일 `filename`에서 명령을 읽습니다. 이 옵션은 반복할 수 있으며 `-c` 옵션과 어떤 순서로든 결합할 수 있습니다. `-c`나 `-f`를 지정하면 psql은 표준 입력에서 명령을 읽지 않고, 대신 모든 `-c`와 `-f` 옵션을 순서대로 처리한 후 종료합니다. 그 점을 제외하면 이 옵션은 메타 명령 `\i`와 대체로 동등합니다.

    `filename`이 `-`(하이픈)이면 EOF 표시나 `\q` 메타 명령이 나올 때까지 표준 입력을 읽습니다. 이를 사용하여 파일의 입력 사이에 대화형 입력을 섞을 수 있습니다. 하지만 이 경우에는 (`-n`을 지정한 것처럼) Readline이 사용되지 않는다는 점에 유의하세요.

    이 옵션을 사용하는 것은 `psql < filename`을 쓰는 것과 미묘하게 다릅니다. 일반적으로 둘 다 예상대로 작동하지만, `-f`를 사용하면 줄 번호가 있는 오류 메시지와 같은 몇 가지 좋은 기능을 사용할 수 있습니다. 또한 이 옵션을 사용하면 시작 오버헤드가 줄어들 가능성도 조금 있습니다. 반면 셸의 입력 리디렉션을 사용하는 방법은 (이론적으로) 모든 것을 손으로 입력했을 때 받았을 출력과 정확히 같은 출력을 산출하도록 보장됩니다.

<a id="APP-PSQL-OPTION-FIELD-SEPARATOR"></a>`-F separator`
`--field-separator=separator`
:   정렬되지 않은 출력의 필드 구분자로 `separator`를 사용합니다. 이는 `\pset fieldsep`이나 `\f`와 동등합니다.

<a id="APP-PSQL-OPTION-FIELD-HOST"></a>`-h hostname`
`--host=hostname`
:   서버가 실행되고 있는 시스템의 호스트 이름을 지정합니다. 값이 슬래시로 시작하면 Unix 도메인 소켓의 디렉터리로 사용됩니다.

<a id="APP-PSQL-OPTION-HTML"></a>`-H`
`--html`
:   HTML 출력 모드로 전환합니다. 이는 `\pset format html`이나 `\H` 명령과 동등합니다.

<a id="APP-PSQL-OPTION-LIST"></a>`-l`
`--list`
:   사용할 수 있는 모든 데이터베이스를 나열한 다음 종료합니다. 연결과 관련 없는 다른 옵션은 무시됩니다. 이는 메타 명령 `\list`와 비슷합니다.

    이 옵션을 사용하면 psql은 명령줄에서 다른 데이터베이스의 이름을 지정하지 않는 한 데이터베이스 `postgres`에 연결합니다(옵션 `-d`나 옵션이 아닌 인수로 지정하며, 서비스 항목을 통해 지정할 수도 있지만 환경 변수로는 지정할 수 없음).

<a id="APP-PSQL-OPTION-LOG-FILE"></a>`-L filename`
`--log-file=filename`
:   모든 쿼리 출력을 일반 출력 대상 외에 파일 `filename`에도 씁니다.

<a id="APP-PSQL-OPTION-NO-READLINE"></a>`-n`
`--no-readline`
:   줄 편집에 Readline을 사용하지 않고 명령 기록도 사용하지 않습니다(아래의 ["명령줄 편집" 절](#APP-PSQL-READLINE) 참고).

<a id="APP-PSQL-OPTION-OUTPUT"></a>`-o filename`
`--output=filename`
:   모든 쿼리 출력을 파일 `filename`에 넣습니다. 이는 명령 `\o`와 동등합니다.

<a id="APP-PSQL-OPTION-PORT"></a>`-p port`
`--port=port`
:   서버가 연결을 수신 대기하는 TCP 포트나 로컬 Unix 도메인 소켓 파일 확장자를 지정합니다. 기본값은 `PGPORT` 환경 변수의 값이며, 설정되어 있지 않으면 컴파일할 때 지정한 포트(보통 5432)입니다.

<a id="APP-PSQL-OPTION-PSET"></a>`-P assignment`
`--pset=assignment`
:   `\pset` 스타일로 출력 옵션을 지정합니다. 여기서는 이름과 값을 공백 대신 등호로 구분해야 한다는 점에 유의하세요. 예를 들어 출력 형식을 LaTeX로 설정하려면 `-P format=latex`를 쓸 수 있습니다.

<a id="APP-PSQL-OPTION-QUIET"></a>`-q`
`--quiet`
:   psql이 조용히 작업하도록 지정합니다. 기본적으로 psql은 환영 메시지와 다양한 정보 출력을 출력합니다. 이 옵션을 사용하면 이런 일이 일어나지 않습니다. 이는 `-c` 옵션과 함께 사용할 때 유용합니다. 이는 변수 `QUIET`를 `on`으로 설정하는 것과 동등합니다.

<a id="APP-PSQL-OPTION-RECORD-SEPARATOR"></a>`-R separator`
`--record-separator=separator`
:   정렬되지 않은 출력의 레코드 구분자로 `separator`를 사용합니다. 이는 `\pset recordsep`과 동등합니다.

<a id="APP-PSQL-OPTION-SINGLE-STEP"></a>`-s`
`--single-step`
:   단일 단계 모드로 실행합니다. 즉, 각 명령을 서버로 보내기 전에 사용자에게 확인을 요청하며, 실행을 취소하는 옵션도 제공합니다. 스크립트를 디버깅할 때 이를 사용하세요.

<a id="APP-PSQL-OPTION-SINGLE-LINE"></a>`-S`
`--single-line`
:   세미콜론처럼 줄바꿈이 SQL 명령을 종료하는 단일 줄 모드로 실행합니다.

    !!! note "Note"

        이 모드는 꼭 필요로 하는 사용자를 위해 제공되지만, 반드시 사용을 권장하는 것은 아닙니다. 특히 한 줄에 SQL과 메타 명령을 섞으면 경험이 적은 사용자에게는 실행 순서가 항상 명확하지 않을 수 있습니다.

<a id="APP-PSQL-OPTION-TUPLES-ONLY"></a>`-t`
`--tuples-only`
:   열 이름과 결과 행 수 바닥글 등의 출력을 끕니다. 이는 `\t`나 `\pset tuples_only`와 동등합니다.

<a id="APP-PSQL-OPTION-TABLE-ATTR"></a>`-T table_options`
`--table-attr=table_options`
:   HTML `table` 태그 안에 배치할 옵션을 지정합니다. 자세한 내용은 `\pset tableattr`를 참고하세요.

<a id="APP-PSQL-OPTION-USERNAME"></a>`-U username`
`--username=username`
:   기본값 대신 사용자 `username`으로 데이터베이스에 연결합니다. (물론 그렇게 할 권한이 있어야 합니다.)

<a id="APP-PSQL-OPTION-VARIABLE"></a>`-v assignment`
`--set=assignment`
`--variable=assignment`
:   `\set` 메타 명령처럼 변수 할당을 수행합니다. 명령줄에서 이름과 값(있는 경우)을 등호로 구분해야 한다는 점에 유의하세요. 변수를 설정 해제하려면 등호를 생략하세요. 변수를 빈 값으로 설정하려면 등호를 사용하되 값을 생략하세요. 이 할당은 명령줄을 처리하는 동안 수행되므로, 연결 상태를 반영하는 변수는 나중에 덮어써집니다.

<a id="APP-PSQL-OPTION-VERSION"></a>`-V`
`--version`
:   psql 버전을 출력하고 종료합니다.

<a id="APP-PSQL-OPTION-NO-PASSWORD"></a>`-w`
`--no-password`
:   비밀번호 프롬프트를 절대 표시하지 않습니다. 서버가 비밀번호 인증을 요구하고 `.pgpass` 파일과 같은 다른 출처에서 비밀번호를 얻을 수 없으면 연결 시도가 실패합니다. 이 옵션은 비밀번호를 입력할 사용자가 없는 배치 작업과 스크립트에서 유용할 수 있습니다.

    이 옵션은 전체 세션 동안 설정된 상태로 유지되므로 초기 연결 시도뿐만 아니라 메타 명령 `\connect`의 사용에도 영향을 준다는 점에 유의하세요.

<a id="APP-PSQL-OPTION-PASSWORD"></a>`-W`
`--password`
:   비밀번호가 사용되지 않더라도 데이터베이스에 연결하기 전에 psql이 비밀번호를 묻도록 강제합니다.

    서버가 비밀번호 인증을 요구하고 `.pgpass` 파일과 같은 다른 출처에서 비밀번호를 얻을 수 없으면, psql은 어쨌든 비밀번호를 묻습니다. 하지만 psql은 서버가 비밀번호를 원한다는 것을 알아내기 위해 연결 시도를 한 번 낭비합니다. 경우에 따라 추가 연결 시도를 피하기 위해 `-W`를 입력할 가치가 있습니다.

    이 옵션은 전체 세션 동안 설정된 상태로 유지되므로 초기 연결 시도뿐만 아니라 메타 명령 `\connect`의 사용에도 영향을 준다는 점에 유의하세요.

<a id="APP-PSQL-OPTION-EXPANDED"></a>`-x`
`--expanded`
:   확장된 테이블 형식 모드를 켭니다. 이는 `\x`나 `\pset expanded`와 동등합니다.

<a id="APP-PSQL-OPTION-NO-PSQLRC"></a>`-X`
`--no-psqlrc`
:   시작 파일(시스템 전체 `psqlrc` 파일과 사용자의 `~/.psqlrc` 파일 모두)을 읽지 않습니다.

<a id="APP-PSQL-OPTION-FIELD-SEPARATOR-ZERO"></a>`-z`
`--field-separator-zero`
:   정렬되지 않은 출력의 필드 구분자를 0 바이트로 설정합니다. 이는 `\pset fieldsep_zero`와 동등합니다.

<a id="APP-PSQL-OPTION-RECORD-SEPARATOR-ZERO"></a>`-0`
`--record-separator-zero`
:   정렬되지 않은 출력의 레코드 구분자를 0 바이트로 설정합니다. 이는 예를 들어 `xargs -0`과 연동할 때 유용합니다. 이는 `\pset recordsep_zero`와 동등합니다.

<a id="APP-PSQL-OPTION-SINGLE-TRANSACTION"></a>`-1`
`--single-transaction`
:   이 옵션은 하나 이상의 `-c`나 `-f` 옵션과 함께만 사용할 수 있습니다. 이 옵션을 사용하면 psql은 그러한 첫 번째 옵션 전에 `BEGIN` 명령을, 마지막 옵션 후에 `COMMIT` 명령을 실행하여 모든 명령을 단일 트랜잭션으로 감쌉니다. 명령 가운데 하나라도 실패하고 변수 `ON_ERROR_STOP`이 설정되어 있으면 대신 `ROLLBACK` 명령을 보냅니다. 이렇게 하면 모든 명령이 성공적으로 완료되거나 아무 변경도 적용되지 않습니다.

    명령 자체에 `BEGIN`, `COMMIT`, `ROLLBACK`이 들어 있으면 이 옵션은 원하는 효과를 내지 못합니다. 또한 개별 명령을 트랜잭션 블록 안에서 실행할 수 없으면 이 옵션을 지정했을 때 전체 트랜잭션이 실패합니다.

<a id="APP-PSQL-OPTION-HELP"></a>`-?`
`--help[=topic]`
:   psql에 관한 도움말을 표시하고 종료합니다. 선택적 `topic` 매개변수(기본값은 `options`)는 psql의 어떤 부분을 설명할지 선택합니다. `commands`는 psql의 백슬래시 명령을 설명하고, `options`는 psql에 전달할 수 있는 명령줄 옵션을 설명하며, `variables`는 psql 구성 변수에 관한 도움말을 표시합니다.

## 종료 상태

psql은 정상적으로 끝나면 셸에 0을 반환하고, 자체적인 치명적 오류(예: 메모리 부족, 파일을 찾을 수 없음)가 발생하면 1을, 서버와의 연결이 끊어졌고 세션이 대화형이 아니었으면 2를, 스크립트에서 오류가 발생했고 변수 `ON_ERROR_STOP`이 설정되어 있었으면 3을 반환합니다.

## 사용법

### 데이터베이스에 연결하기 {#R2-APP-PSQL-CONNECTING}

psql은 일반적인 PostgreSQL 클라이언트 애플리케이션입니다. 데이터베이스에 연결하려면 대상 데이터베이스의 이름, 서버의 호스트 이름과 포트 번호, 연결에 사용할 데이터베이스 사용자 이름을 알아야 합니다. 이 매개변수들은 각각 명령줄 옵션 `-d`, `-h`, `-p`, `-U`로 psql에 알려 줄 수 있습니다. 어떤 옵션에도 속하지 않는 인수가 발견되면 데이터베이스 이름으로 해석됩니다(데이터베이스 이름이 이미 주어졌으면 데이터베이스 사용자 이름으로 해석됩니다). 이 옵션들이 모두 필요한 것은 아니며 유용한 기본값이 있습니다. 호스트 이름을 생략하면 psql은 Unix 도메인 소켓을 통해 로컬 호스트의 서버에 연결하고, Windows에서는 TCP/IP를 통해 `localhost`에 연결합니다. 기본 포트 번호는 컴파일할 때 결정됩니다. 데이터베이스 서버가 같은 기본값을 사용하므로 대부분의 경우 포트를 지정하지 않아도 됩니다. 기본 데이터베이스 사용자 이름은 운영 체제 사용자 이름입니다. 데이터베이스 사용자 이름이 결정되면 이를 기본 데이터베이스 이름으로 사용합니다. 아무 데이터베이스 사용자 이름으로 아무 데이터베이스에나 연결할 수 있는 것은 아니라는 점에 유의하세요. 접근 권한에 관해서는 데이터베이스 관리자가 알려 주었을 것입니다.

기본값이 맞지 않으면 환경 변수 `PGDATABASE`, `PGHOST`, `PGPORT`, `PGUSER`를 적절한 값으로 설정하여 입력을 줄일 수 있습니다. (추가 환경 변수는 [32.15절](https://www.postgresql.org/docs/19/libpq-envars.html)을 참고하세요.) 비밀번호를 매번 입력하지 않도록 `~/.pgpass` 파일을 두는 것도 편리합니다. 자세한 정보는 [32.16절](https://www.postgresql.org/docs/19/libpq-pgpass.html)을 참고하세요.

연결 매개변수를 지정하는 또 다른 방법은 데이터베이스 이름 대신 사용하는 `conninfo` 문자열이나 URI입니다. 이 메커니즘을 사용하면 연결을 매우 폭넓게 제어할 수 있습니다. 예를 들면 다음과 같습니다.

```bash
$ psql "service=myservice sslmode=require"
$ psql postgresql://dbmaster:5433/mydb?sslmode=require
```

이 방법으로 [32.18절](https://www.postgresql.org/docs/19/libpq-ldap.html)에서 설명하는 대로 연결 매개변수 조회에 LDAP를 사용할 수도 있습니다. 사용할 수 있는 모든 연결 옵션에 관한 자세한 정보는 [32.1.2절](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-PARAMKEYWORDS)을 참고하세요.

어떤 이유로든(예: 권한 부족, 대상 호스트에서 서버가 실행되고 있지 않음 등) 연결할 수 없으면 psql은 오류를 반환하고 종료합니다.

표준 입력과 표준 출력이 모두 터미널이면 psql은 클라이언트 인코딩을 "auto"로 설정하며, 로캘 설정(Unix 시스템에서는 `LC_CTYPE` 환경 변수)에서 적절한 클라이언트 인코딩을 감지합니다. 이것이 예상대로 작동하지 않으면 환경 변수 `PGCLIENTENCODING`을 사용하여 클라이언트 인코딩을 재정의할 수 있습니다.

### SQL 명령 입력하기 {#R2-APP-PSQL-4}

일반적인 작동에서 psql은 현재 연결된 데이터베이스의 이름과 그 뒤에 문자열 `=>`가 있는 프롬프트를 제공합니다. 예를 들면 다음과 같습니다.

```bash
$ psql testdb
psql (19.0)
Type "help" for help.

testdb=>
```

프롬프트에서 사용자는 SQL 명령을 입력할 수 있습니다. 보통 명령을 종료하는 세미콜론에 도달하면 입력 줄을 서버로 보냅니다. 줄의 끝은 명령을 종료하지 않습니다. 따라서 명확성을 위해 명령을 여러 줄에 걸쳐 쓸 수 있습니다. 명령이 오류 없이 전송되고 실행되면 명령의 결과가 화면에 표시됩니다.

신뢰할 수 없는 사용자가 [안전한 스키마 사용 패턴](ddl-schemas.md#DDL-SCHEMAS-PATTERNS)을 채택하지 않은 데이터베이스에 접근할 수 있으면, `search_path`에서 누구나 쓸 수 있는 스키마를 제거하여 세션을 시작하세요. 연결 문자열에 `options=-csearch_path=`를 추가하거나 다른 SQL 명령 전에 `SELECT pg_catalog.set_config('search_path', '', false)`를 실행할 수 있습니다. 이 고려 사항은 psql에만 해당하는 것이 아니며, 임의의 SQL 명령을 실행하는 모든 인터페이스에 적용됩니다.

명령이 실행될 때마다 psql은 [`LISTEN`](sql-listen.md)과 [`NOTIFY`](sql-notify.md)가 생성한 비동기 알림 이벤트도 확인합니다.

C 스타일 블록 주석은 처리와 제거를 위해 서버로 전달되지만, SQL 표준 주석은 psql이 제거합니다.

### 메타 명령 {#APP-PSQL-META-COMMANDS}

psql에 입력하는 것 가운데 따옴표로 묶지 않은 백슬래시로 시작하는 것은 psql 자체가 처리하는 psql 메타 명령입니다. 이 명령들은 psql을 관리나 스크립팅에 더 유용하게 만듭니다. 메타 명령은 흔히 슬래시 명령이나 백슬래시 명령이라고 합니다.

psql 명령의 형식은 백슬래시 바로 뒤에 명령 동사가 오고 그 뒤에 인수가 오는 것입니다. 인수는 임의 개수의 공백 문자로 명령 동사 및 다른 인수와 구분됩니다.

인수에 공백을 포함하려면 작은따옴표로 묶으면 됩니다. 인수에 작은따옴표를 포함하려면 작은따옴표로 묶은 텍스트 안에 작은따옴표를 두 번 쓰세요. 또한 작은따옴표 안에 들어 있는 모든 것에는 `\n`(줄바꿈), `\t`(탭), `\b`(백스페이스), `\r`(캐리지 리턴), `\f`(폼 피드), `\digits`(8진수), `\xdigits`(16진수)에 대한 C와 비슷한 치환이 적용됩니다. 작은따옴표로 묶은 텍스트 안에서 다른 문자 앞에 오는 백슬래시는 그 문자가 무엇이든 그 문자 하나를 이스케이프합니다.

인수 안에 따옴표로 묶지 않은 콜론(`:`)과 그 뒤에 psql 변수 이름이 나타나면, 아래의 [SQL 보간](#APP-PSQL-INTERPOLATION)에서 설명하는 대로 변수의 값으로 교체됩니다. 거기에서 설명하는 `:'variable_name'`과 `:"variable_name"` 형식도 작동합니다. `:{?variable_name}` 구문을 사용하면 변수가 정의되어 있는지 검사할 수 있습니다. 이는 TRUE나 FALSE로 치환됩니다. 콜론을 백슬래시로 이스케이프하면 치환되지 않습니다.

인수 안에서 백쿼트(`` ` ``)로 묶은 텍스트는 셸에 전달되는 명령줄로 받아들여집니다. 명령의 출력(후행 줄바꿈은 제거됨)이 백쿼트로 묶은 텍스트를 교체합니다. 백쿼트로 묶은 텍스트 안에서는 특별한 인용이나 다른 처리가 일어나지 않습니다. 단, `variable_name`이 psql 변수 이름일 때 `:variable_name`이 나타나면 변수의 값으로 교체됩니다. 또한 `:'variable_name'`이 나타나면 단일 셸 명령 인수가 되도록 적절하게 인용된 변수의 값으로 교체됩니다. (변수에 무엇이 들어 있는지 매우 확실하지 않은 한 거의 항상 후자의 형식이 바람직합니다.) 캐리지 리턴과 줄바꿈 문자는 모든 플랫폼에서 안전하게 인용할 수 없으므로, 값에 그런 문자가 나타나면 `:'variable_name'` 형식은 오류 메시지를 출력하고 변수 값을 치환하지 않습니다.

일부 명령은 (테이블 이름과 같은) SQL 식별자를 인수로 받습니다. 이 인수들은 SQL의 구문 규칙을 따릅니다. 따옴표로 묶지 않은 글자는 강제로 소문자가 되고, 큰따옴표(`"`)는 글자를 대소문자 변환으로부터 보호하고 식별자에 공백을 포함할 수 있게 합니다. 큰따옴표 안에서 쌍을 이룬 큰따옴표는 결과 이름에서 하나의 큰따옴표로 줄어듭니다. 예를 들어 `FOO"BAR"BAZ`는 `fooBARbaz`로 해석되고, `"A weird"" name"`은 `A weird" name`이 됩니다.

인수 파싱은 줄의 끝이나 따옴표로 묶지 않은 또 다른 백슬래시를 만나면 멈춥니다. 따옴표로 묶지 않은 백슬래시는 새 메타 명령의 시작으로 받아들여집니다. 특수 시퀀스 `\\`(백슬래시 두 개)는 인수의 끝을 표시하고 SQL 명령이 있으면 계속 파싱합니다. 이렇게 하면 한 줄에 SQL과 psql 명령을 자유롭게 섞을 수 있습니다. 하지만 어떤 경우든 메타 명령의 인수는 줄의 끝을 넘어 계속될 수 없습니다.

많은 메타 명령이 *현재 쿼리 버퍼*에 작용합니다. 이는 입력했지만 아직 실행을 위해 서버로 보내지 않은 SQL 명령 텍스트를 담고 있는 버퍼일 뿐입니다. 여기에는 이전 입력 줄과 같은 줄에서 메타 명령 앞에 나타나는 텍스트가 포함됩니다.

많은 메타 명령에는 `x`를 옵션으로 덧붙일 수도 있습니다. 이렇게 하면 `\x`나 `\pset expanded`를 사용한 것처럼 결과가 확장 모드로 표시됩니다.

다음과 같은 메타 명령이 정의되어 있습니다.

<a id="APP-PSQL-META-COMMAND-A"></a>`\a`
:   현재 테이블 출력 형식이 정렬되지 않은 형식이면 정렬된 형식으로 전환합니다. 정렬되지 않은 형식이 아니면 정렬되지 않은 형식으로 설정합니다. 이 명령은 하위 호환성을 위해 유지됩니다. 더 일반적인 해결책은 `\pset`을 참고하세요.

<a id="APP-PSQL-META-COMMAND-BIND"></a>`\bind` [ `parameter` ] ...
:   다음 쿼리 실행에 사용할 쿼리 매개변수를 설정하며, 지정한 매개변수는 모든 매개변수 자리 표시자(`$1` 등)에 전달됩니다.

    예를 들면 다음과 같습니다.

    ```sql
    INSERT INTO tbl1 VALUES ($1, $2) \bind 'first value' 'second value' \g
    ```

    이는 `\gx`와 `\gset` 같은 `\g` 이외의 쿼리 실행 명령에서도 작동합니다.

    이 명령은 단순 쿼리 프로토콜을 사용하는 일반적인 psql 작동과 달리 확장 쿼리 프로토콜([54.1.2절](https://www.postgresql.org/docs/19/protocol-overview.html#PROTOCOL-QUERY-CONCEPTS) 참고)을 사용하게 합니다. 따라서 이 명령은 psql에서 확장 쿼리 프로토콜을 테스트하는 데 유용할 수 있습니다. (쿼리에 매개변수가 없고 이 명령이 매개변수를 0개 지정하더라도 확장 쿼리 프로토콜을 사용합니다.) 이 명령은 다음에 실행하는 쿼리에만 영향을 줍니다. 이후의 모든 쿼리는 기본적으로 단순 쿼리 프로토콜을 사용합니다.

<a id="APP-PSQL-META-COMMAND-BIND-NAMED"></a>`\bind_named statement_name` [ `parameter` ] ...
:   `\bind_named`는 첫 번째 매개변수로 기존 준비된 문의 이름을 받는다는 점을 제외하면 `\bind`와 동등합니다. 빈 문자열은 이름 없는 준비된 문을 나타냅니다.

    예를 들면 다음과 같습니다.

    ```sql
    INSERT INTO tbls1 VALUES ($1, $2) \parse stmt1
    \bind_named stmt1 'first value' 'second value' \g
    ```

    이 명령은 단순 쿼리 프로토콜을 사용하는 일반적인 psql 작동과 달리 확장 쿼리 프로토콜([54.1.2절](https://www.postgresql.org/docs/19/protocol-overview.html#PROTOCOL-QUERY-CONCEPTS) 참고)을 사용하게 합니다. 따라서 이 명령은 psql에서 확장 쿼리 프로토콜을 테스트하는 데 유용할 수 있습니다.

<a id="APP-PSQL-META-COMMAND-C-LC"></a>`\c` 또는 `\connect [ -reuse-previous=on|off ] [ dbname [ username ] [ host ] [ port ] | conninfo ]`
:   PostgreSQL 서버에 대한 새 연결을 맺습니다. 사용할 연결 매개변수는 위치 구문(데이터베이스 이름, 사용자, 호스트, 포트 가운데 하나 이상)이나 [32.1.1절](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)에 자세히 설명된 `conninfo` 연결 문자열을 사용하여 지정할 수 있습니다. 인수가 주어지지 않으면 이전과 같은 매개변수를 사용하여 새 연결을 맺습니다.

    `dbname`, `username`, `host`, `port` 가운데 어느 것이든 `-`로 지정하는 것은 그 매개변수를 생략하는 것과 동등합니다.

    새 연결은 데이터베이스 이름, 사용자, 호스트, 포트뿐만 아니라 `sslmode`와 같은 다른 설정도 포함하여 이전 연결의 연결 매개변수를 재사용할 수 있습니다. 기본적으로 매개변수는 위치 구문에서는 재사용되지만 `conninfo` 문자열이 주어지면 재사용되지 않습니다. 첫 번째 인수로 `-reuse-previous=on`이나 `-reuse-previous=off`를 전달하면 그 기본값을 재정의합니다. 매개변수를 재사용하면, 위치 매개변수나 `conninfo` 문자열에 명시적으로 지정하지 않은 모든 매개변수를 기존 연결의 매개변수에서 가져옵니다. 예외적으로 위치 구문을 사용하여 `host` 설정을 이전 값에서 변경하면, 기존 연결의 매개변수에 있는 `hostaddr` 설정은 버려집니다. 또한 기존 연결에 사용된 비밀번호는 사용자, 호스트, 포트 설정이 변경되지 않은 경우에만 재사용됩니다. 명령이 특정 매개변수를 지정하지도 재사용하지도 않으면 libpq 기본값을 사용합니다.

    새 연결을 성공적으로 맺으면 이전 연결은 닫힙니다. 연결 시도가 실패하면(잘못된 사용자 이름, 접근 거부 등) psql이 대화형 모드일 때 이전 연결이 유지됩니다. 하지만 비대화형 스크립트를 실행할 때는 이전 연결이 닫히고 오류가 보고됩니다. 이 때문에 스크립트가 종료될 수도 있고 그러지 않을 수도 있습니다. 종료되지 않으면 또 다른 `\connect` 명령이 성공적으로 실행될 때까지 데이터베이스에 접근하는 모든 명령이 실패합니다. 이러한 구분은 한편으로는 오타에 대한 사용자 편의를 위해, 다른 한편으로는 스크립트가 실수로 잘못된 데이터베이스에 작용하지 않게 하는 안전 메커니즘으로 선택되었습니다. `\connect` 명령이 매개변수를 재사용하려고 할 때마다, 재사용되는 값은 이후에 실패한 시도의 값이 아니라 마지막으로 성공한 연결의 값이라는 점에 유의하세요. 하지만 비대화형 `\connect`가 실패한 경우에는 스크립트가 실패한 `\connect`의 값이 재사용될 것으로 예상할 가능성이 높으므로, 이후에 매개변수를 재사용할 수 없습니다.

    예를 들면 다음과 같습니다.

    ```text
    => \c mydb myuser host.dom 6432
    => \c service=foo
    => \c "host=localhost port=5432 dbname=mydb connect_timeout=10 sslmode=disable"
    => \c -reuse-previous=on sslmode=require    -- changes only sslmode
    => \c postgresql://tom@localhost/mydb?application_name=myapp
    ```

<a id="APP-PSQL-META-COMMAND-C-UC"></a>`\C [ title ]`
:   쿼리 결과로 출력되는 모든 테이블의 제목을 설정하거나 그러한 제목을 설정 해제합니다. 이 명령은 `\pset title title`과 동등합니다. (이 명령의 이름은 "caption"에서 유래했습니다. 예전에는 HTML 테이블의 캡션을 설정하는 데만 사용되었기 때문입니다.)

<a id="APP-PSQL-META-COMMAND-CD"></a>`\cd [ directory ]`
:   현재 작업 디렉터리를 `directory`로 변경합니다. 인수가 없으면 현재 사용자의 홈 디렉터리로 변경합니다. 홈 디렉터리를 찾는 방법에 관한 자세한 내용은 [32.16절](https://www.postgresql.org/docs/19/libpq-pgpass.html)을 참고하세요.

    !!! tip "Tip"

        현재 작업 디렉터리를 출력하려면 `\! pwd`를 사용하세요.

<a id="APP-PSQL-META-COMMAND-CLOSE-PREPARED"></a>`\close_prepared prepared_statement_name`
:   지정한 준비된 문을 닫습니다. 빈 문자열은 이름 없는 준비된 문을 나타냅니다. 이 이름의 준비된 문이 존재하지 않으면 이 작업은 아무 일도 하지 않습니다.

    예를 들면 다음과 같습니다.

    ```sql
    SELECT $1 \parse stmt1
    \close_prepared stmt1
    ```

    이 명령은 단순 쿼리 프로토콜을 사용하는 일반적인 psql 작동과 달리 확장 쿼리 프로토콜을 사용하게 합니다. 따라서 이 명령은 psql에서 확장 쿼리 프로토콜을 테스트하는 데 유용할 수 있습니다.

<a id="APP-PSQL-META-COMMAND-CONNINFO"></a>`\conninfo`
:   SSL을 사용 중이면 SSL 관련 정보를 포함하여 현재 데이터베이스 연결에 관한 정보를 출력합니다.

    `Client User` 필드는 연결 시점의 사용자를 표시하고, `Superuser` 필드는 (현재 실행 컨텍스트의) 현재 사용자에게 슈퍼유저 권한이 있는지 나타낸다는 점에 유의하세요. 이 사용자들은 보통 같지만, 예를 들어 `SET ROLE` 명령으로 현재 사용자가 변경되었으면 다를 수 있습니다.

<a id="APP-PSQL-META-COMMANDS-COPY"></a>`\copy { table [ ( column_list ) ] } from { 'filename' | program 'command' | stdin | pstdin } [ [ with ] ( option [, ...] ) ] [ where condition ]`
`\copy { table [ ( column_list ) ] | ( query ) } to { 'filename' | program 'command' | stdout | pstdout } [ [ with ] ( option [, ...] ) ]`
:   프런트엔드(클라이언트) 복사를 수행합니다. 이는 SQL [`COPY`](sql-copy.md) 명령을 실행하는 작업이지만, 서버가 지정한 파일을 읽거나 쓰는 대신 psql이 파일을 읽거나 쓰고 서버와 로컬 파일 시스템 사이에서 데이터를 전달합니다. 이는 파일 접근 가능성과 권한이 서버가 아니라 로컬 사용자의 것이며, SQL 슈퍼유저 권한이 필요하지 않음을 의미합니다.

    `program`을 지정하면 psql이 `command`를 실행하고, `command`에서 오거나 `command`로 가는 데이터는 서버와 클라이언트 사이에서 전달됩니다. 이 경우에도 실행 권한은 서버가 아니라 로컬 사용자의 것이며, SQL 슈퍼유저 권한이 필요하지 않습니다.

    `\copy ... from stdin`의 경우 데이터 행은 명령을 실행한 것과 같은 원본에서 읽으며, `\.`만 들어 있는 줄을 읽거나 스트림이 EOF에 도달할 때까지 계속됩니다. 이 옵션은 SQL 스크립트 파일 안에서 인라인으로 테이블을 채우는 데 유용합니다. `\copy ... to stdout`의 경우 출력은 psql 명령 출력과 같은 곳으로 전송되며, `COPY count` 명령 상태는 (데이터 행과 혼동될 수 있으므로) 출력되지 않습니다. 현재 명령 원본이나 `\o` 옵션에 관계없이 psql의 표준 입력이나 표준 출력을 읽거나 쓰려면 `from pstdin`이나 `to pstdout`을 쓰세요.

    이 명령의 구문은 SQL [`COPY`](sql-copy.md) 명령의 구문과 비슷합니다. 데이터 원본/대상을 제외한 모든 옵션은 `COPY`에 지정된 것과 같습니다. 이 때문에 `\copy` 메타 명령에는 특별한 파싱 규칙이 적용됩니다. 대부분의 다른 메타 명령과 달리, 줄의 나머지 전체를 항상 `\copy`의 인수로 받아들이며, 인수에서 변수 보간과 백쿼트 확장을 수행하지 않습니다.

    !!! tip "Tip"

        `\copy ... to`와 같은 결과를 얻는 또 다른 방법은 SQL `COPY ... TO STDOUT` 명령을 사용하고 `\g filename`이나 `\g |program`으로 종료하는 것입니다. `\copy`와 달리 이 방법을 사용하면 명령을 여러 줄에 걸쳐 쓸 수 있으며, 변수 보간과 백쿼트 확장도 사용할 수 있습니다.

    !!! tip "Tip"

        모든 데이터가 클라이언트/서버 연결을 거쳐야 하므로, 이 작업들은 데이터 원본이나 대상이 파일이나 프로그램인 SQL `COPY` 명령만큼 효율적이지 않습니다. 데이터 양이 많으면 SQL 명령이 더 나을 수 있습니다.

<a id="APP-PSQL-META-COMMAND-COPYRIGHT"></a>`\copyright`
:   PostgreSQL의 저작권과 배포 조건을 표시합니다.

<a id="APP-PSQL-META-COMMANDS-CROSSTABVIEW"></a>`\crosstabview [ colV [ colH [ colD [ sortcolH ] ] ] ]`
:   (`\g`처럼) 현재 쿼리 버퍼를 실행하고 결과를 교차표 격자로 표시합니다. 쿼리는 적어도 세 개의 열을 반환해야 합니다. `colV`로 식별되는 출력 열은 세로 헤더가 되고, `colH`로 식별되는 출력 열은 가로 헤더가 됩니다. `colD`는 격자 안에 표시할 출력 열을 식별합니다. `sortcolH`는 가로 헤더의 선택적 정렬 열을 식별합니다.

    각 열 지정은 열 번호(1부터 시작)나 열 이름일 수 있습니다. 열 이름에는 일반적인 SQL 대소문자 변환과 인용 규칙이 적용됩니다. 생략하면 `colV`는 열 1로, `colH`는 열 2로 간주합니다. `colH`는 `colV`와 달라야 합니다. `colD`를 지정하지 않으면 쿼리 결과에 정확히 세 개의 열이 있어야 하며, `colV`도 `colH`도 아닌 열을 `colD`로 간주합니다.

    맨 왼쪽 열로 표시되는 세로 헤더에는 열 `colV`에 있는 값이 쿼리 결과와 같은 순서로 들어가지만 중복은 제거됩니다.

    첫 번째 행으로 표시되는 가로 헤더에는 열 `colH`에 있는 값이 중복이 제거된 상태로 들어갑니다. 기본적으로 이 값들은 쿼리 결과와 같은 순서로 나타납니다. 하지만 선택적 `sortcolH` 인수가 주어지면, 이는 값이 정수여야 하는 열을 식별하며, `colH`의 값은 대응하는 `sortcolH` 값에 따라 정렬되어 가로 헤더에 나타납니다.

    교차표 격자 안에서, `colH`의 서로 다른 각 값 `x`와 `colV`의 서로 다른 각 값 `y`에 대해, 교차점 `(x,y)`에 있는 셀에는 `colH`의 값이 `x`이고 `colV`의 값이 `y`인 쿼리 결과 행의 `colD` 열 값이 들어갑니다. 그런 행이 없으면 셀은 비어 있습니다. 그런 행이 여러 개이면 오류가 보고됩니다.

<a id="APP-PSQL-META-COMMAND-D"></a>`\d[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   `pattern`과 일치하는 각 릴레이션(테이블, 뷰, 구체화된 뷰, 인덱스, 시퀀스, 외부 테이블)이나 복합 타입에 대해, 모든 열, 열의 타입, 테이블스페이스(기본값이 아닌 경우), `NOT NULL`이나 기본값과 같은 특수 속성을 표시합니다. 인덱스, 제약 조건, 규칙, 트리거, 발행물과 같은 연결된 객체도 표시합니다. 외부 테이블의 경우 연결된 외부 서버도 표시합니다. ("패턴과 일치"는 아래의 [패턴](#APP-PSQL-PATTERNS)에 정의되어 있습니다.)

    일부 유형의 릴레이션에 대해 `\d`는 각 열의 추가 정보를 표시합니다. 시퀀스의 경우 열 값, 인덱스의 경우 인덱싱된 표현식, 외부 테이블의 경우 외부 데이터 래퍼 옵션입니다.

    명령 형식 `\d+`는 더 많은 정보를 표시한다는 점을 제외하면 동일합니다. 예를 들어 테이블의 열과 연결된 주석, 테이블에 OID가 있는지 여부, 릴레이션이 뷰이면 뷰 정의, 기본값이 아닌 [복제 식별자](sql-altertable.md#SQL-ALTERTABLE-REPLICA-IDENTITY) 설정, 릴레이션에 접근 메서드가 있으면 [접근 메서드](sql-create-access-method.md) 이름을 표시합니다.

    기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요.

    !!! note "Note"

        `\d`를 `pattern` 인수 없이 사용하면 `\dtvmsE`와 동등하며, 보이는 모든 테이블, 뷰, 구체화된 뷰, 시퀀스, 외부 테이블의 목록을 표시합니다. 이는 순전히 편의를 위한 것입니다.

        다른 많은 명령과 마찬가지로 명령 이름에 `x`를 덧붙이면 이 명령에 대해서만 결과가 확장 모드로 표시됩니다. 하지만 이는 `\d`를 `pattern` 인수 없이 사용하거나 시퀀스를 설명하는 데 사용할 때만 적용된다는 점에 유의하세요. 확장 출력에 대한 같은 제한이 `\x on`과 `\x auto`에도 적용됩니다. (`\dx`는 다른 명령이므로) `x` 한정자는 `\d` 바로 뒤에 올 수 없으며, `S`나 `+` 한정자 뒤에만 올 수 있습니다. 예를 들어 `\d+x`는 `\dtvmsE+x`와 동등하며 모든 릴레이션의 목록을 확장 모드로 표시합니다.

<a id="APP-PSQL-META-COMMAND-DA-LC"></a>`\da[Sx] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   집계 함수를 반환 타입 및 작용하는 데이터 타입과 함께 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 집계만 표시합니다. 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DA-UC"></a>`\dA[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   접근 메서드를 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 접근 메서드만 표시합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 접근 메서드가 연결된 핸들러 함수 및 설명과 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DAC"></a>`\dAc[x+] [`[`access-method-pattern`](#APP-PSQL-PATTERNS)` [`[`input-type-pattern`](#APP-PSQL-PATTERNS)`]]`
:   연산자 클래스를 나열합니다([36.16.1절](xindex.md#XINDEX-OPCLASS) 참고). `access-method-pattern`을 지정하면 이름이 그 패턴과 일치하는 접근 메서드와 연결된 연산자 클래스만 나열합니다. `input-type-pattern`을 지정하면 이름이 그 패턴과 일치하는 입력 타입과 연결된 연산자 클래스만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 연산자 클래스가 연결된 연산자 패밀리 및 소유자와 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DAF"></a>`\dAf[x+] [`[`access-method-pattern`](#APP-PSQL-PATTERNS)` [`[`input-type-pattern`](#APP-PSQL-PATTERNS)`]]`
:   연산자 패밀리를 나열합니다([36.16.5절](xindex.md#XINDEX-OPFAMILY) 참고). `access-method-pattern`을 지정하면 이름이 그 패턴과 일치하는 접근 메서드와 연결된 연산자 패밀리만 나열합니다. `input-type-pattern`을 지정하면 이름이 그 패턴과 일치하는 입력 타입과 연결된 연산자 패밀리만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 연산자 패밀리가 소유자와 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DAO"></a>`\dAo[x+] [`[`access-method-pattern`](#APP-PSQL-PATTERNS)` [`[`operator-family-pattern`](#APP-PSQL-PATTERNS)`]]`
:   연산자 패밀리와 연결된 연산자를 나열합니다([36.16.2절](xindex.md#XINDEX-STRATEGIES) 참고). `access-method-pattern`을 지정하면 이름이 그 패턴과 일치하는 접근 메서드와 연결된 연산자 패밀리의 구성원만 나열합니다. `operator-family-pattern`을 지정하면 이름이 그 패턴과 일치하는 연산자 패밀리의 구성원만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 연산자가 (정렬 연산자이면) 정렬 연산자 패밀리 및 기반 함수가 누출 방지인지 여부와 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DAP"></a>`\dAp[x+] [`[`access-method-pattern`](#APP-PSQL-PATTERNS)` [`[`operator-family-pattern`](#APP-PSQL-PATTERNS)`]]`
:   연산자 패밀리와 연결된 지원 함수를 나열합니다([36.16.3절](xindex.md#XINDEX-SUPPORT) 참고). `access-method-pattern`을 지정하면 이름이 그 패턴과 일치하는 접근 메서드와 연결된 연산자 패밀리의 함수만 나열합니다. `operator-family-pattern`을 지정하면 이름이 그 패턴과 일치하는 연산자 패밀리의 함수만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 함수가 실제 매개변수 목록과 함께 자세하게 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DB"></a>`\db[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   테이블스페이스를 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 테이블스페이스만 표시합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 테이블스페이스가 연결된 옵션, 디스크상의 크기, 권한, 설명과 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DC-LC"></a>`\dc[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   문자 집합 인코딩 사이의 변환을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 변환만 나열합니다. 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 객체가 연결된 설명과 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DCONFIG"></a>`\dconfig[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   서버 구성 매개변수와 그 값을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 매개변수만 나열합니다. `pattern`이 없으면 기본값이 아닌 값으로 설정된 매개변수만 나열합니다. (모든 매개변수를 보려면 `\dconfig *`를 사용하세요.) 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 매개변수가 데이터 타입, 매개변수를 설정할 수 있는 컨텍스트, 접근 권한(기본값이 아닌 접근 권한이 부여된 경우)과 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DC-UC"></a>`\dC[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   타입 캐스트를 나열합니다. `pattern`을 지정하면 원본 타입이나 대상 타입이 패턴과 일치하는 캐스트만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 기반 함수가 누출 방지인지 여부와 캐스트의 설명을 포함하여 각 캐스트에 관한 추가 정보가 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DD-LC"></a>`\dd[Sx] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   `constraint`, `operator class`, `operator family`, `rule`, `trigger` 타입 객체의 설명을 표시합니다. 다른 모든 주석은 해당 객체 타입에 대한 각각의 백슬래시 명령으로 볼 수 있습니다.

    `\dd`는 `pattern`과 일치하는 객체의 설명을 표시하며, 인수가 주어지지 않으면 적절한 타입의 보이는 객체의 설명을 표시합니다. 하지만 어느 경우든 설명이 있는 객체만 나열됩니다. 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다.

    객체의 설명은 [`COMMENT`](sql-comment.md) SQL 명령으로 만들 수 있습니다.

<a id="APP-PSQL-META-COMMAND-DD-UC"></a>`\dD[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   도메인을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 도메인만 표시합니다. 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 객체가 연결된 권한 및 설명과 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DDP"></a>`\ddp[x] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   기본 접근 권한 설정을 나열합니다. 기본 권한 설정이 내장 기본값에서 변경된 각 역할(및 해당하는 경우 스키마)에 대해 항목이 표시됩니다. `pattern`을 지정하면 역할 이름이나 스키마 이름이 패턴과 일치하는 항목만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다.

    [`ALTER DEFAULT PRIVILEGES`](sql-alterdefaultprivileges.md) 명령은 기본 접근 권한을 설정하는 데 사용됩니다. 권한 표시의 의미는 [5.9절](ddl-priv.md)에 설명되어 있습니다.

<a id="APP-PSQL-META-COMMAND-DE"></a>`\dE[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
`\di[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
`\dm[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
`\ds[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
`\dt[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
`\dv[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   이 명령 그룹에서 글자 `E`, `i`, `m`, `s`, `t`, `v`는 각각 외부 테이블, 인덱스, 구체화된 뷰, 시퀀스, 테이블, 뷰를 나타냅니다. 이 글자들 가운데 일부나 전부를 어떤 순서로든 지정하여 이 타입의 객체 목록을 얻을 수 있습니다. 예를 들어 `\dti`는 테이블과 인덱스를 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 객체가 지속성 상태(영구, 임시, 로그를 남기지 않음), 디스크상의 물리적 크기, 연결된 설명(있는 경우)과 함께 나열됩니다. `pattern`을 지정하면 이름이 패턴과 일치하는 객체만 나열합니다. 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요.

<a id="APP-PSQL-META-COMMAND-DES"></a>`\des[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   외부 서버를 나열합니다(기억법: "external servers"). `pattern`을 지정하면 이름이 패턴과 일치하는 서버만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 서버의 접근 권한, 타입, 버전, 옵션, 설명을 포함하여 각 서버의 전체 설명이 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DET"></a>`\det[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   외부 테이블을 나열합니다(기억법: "external tables"). `pattern`을 지정하면 테이블 이름이나 스키마 이름이 패턴과 일치하는 항목만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 일반 옵션과 외부 테이블 설명도 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DEU"></a>`\deu[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   사용자 매핑을 나열합니다(기억법: "external users"). `pattern`을 지정하면 사용자 이름이 패턴과 일치하는 매핑만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 매핑에 관한 추가 정보가 표시됩니다.

    !!! caution "Caution"

        `\deu+`는 원격 사용자의 사용자 이름과 비밀번호도 표시할 수 있으므로 이를 노출하지 않도록 주의해야 합니다.

<a id="APP-PSQL-META-COMMAND-DEW"></a>`\dew[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   외부 데이터 래퍼를 나열합니다(기억법: "external wrappers"). `pattern`을 지정하면 이름이 패턴과 일치하는 외부 데이터 래퍼만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 외부 데이터 래퍼의 접근 권한, 옵션, 설명도 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DF-LC"></a>`\df[anptwSx+] [` [`pattern`](#APP-PSQL-PATTERNS) `[ arg_pattern ... ] ]`
:   함수를 결과 데이터 타입, 인수 데이터 타입, 함수 타입과 함께 나열합니다. 함수 타입은 "agg"(집계), "normal", "procedure", "trigger", "window"로 분류됩니다. 특정 타입의 함수만 표시하려면 명령에 해당하는 글자 `a`, `n`, `p`, `t`, `w`를 추가하세요. `pattern`을 지정하면 이름이 패턴과 일치하는 함수만 표시합니다. 추가 인수는 모두 타입 이름 패턴이며, 함수의 첫 번째, 두 번째 등의 인수의 타입 이름과 비교됩니다. (일치하는 함수에는 지정한 것보다 더 많은 인수가 있을 수 있습니다. 이를 막으려면 마지막 `arg_pattern`으로 대시 `-`를 쓰세요.) 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 변동성, 병렬 안전성, 소유자, 보안 분류, 누출 방지인지 여부, 접근 권한, 언어, 내부 이름(C 함수와 내부 함수만 해당), 설명을 포함하여 각 함수에 관한 추가 정보가 표시됩니다. 특정 함수의 소스 코드는 `\sf`를 사용하여 볼 수 있습니다.

<a id="APP-PSQL-META-COMMAND-DF-UC"></a>`\dF[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   텍스트 검색 구성을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 구성만 표시합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 기반 텍스트 검색 파서와 각 파서 토큰 타입에 대한 사전 목록을 포함하여 각 구성의 전체 설명이 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DFD"></a>`\dFd[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   텍스트 검색 사전을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 사전만 표시합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 기반 텍스트 검색 템플릿과 옵션 값을 포함하여 선택된 각 사전에 관한 추가 정보가 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DFP"></a>`\dFp[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   텍스트 검색 파서를 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 파서만 표시합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 기반 함수와 인식되는 토큰 타입 목록을 포함하여 각 파서의 전체 설명이 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DFT"></a>`\dFt[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   텍스트 검색 템플릿을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 템플릿만 표시합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 기반 함수 이름을 포함하여 각 템플릿에 관한 추가 정보가 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DG"></a>`\dg[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   데이터베이스 역할을 나열합니다. ("사용자"와 "그룹"의 개념이 "역할"로 통합되었으므로 이 명령은 이제 `\du`와 동등합니다.) 기본적으로 사용자가 만든 역할만 표시됩니다. 시스템 역할을 포함하려면 `S` 한정자를 지정하세요. `pattern`을 지정하면 이름이 패턴과 일치하는 역할만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 역할에 관한 추가 정보가 표시됩니다. 현재는 각 역할의 주석이 추가됩니다.

<a id="APP-PSQL-META-COMMAND-DL-LC"></a>`\dl[x+]`
:   이는 대형 객체의 목록을 표시하는 `\lo_list`의 별칭입니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 대형 객체가 연결된 권한(있는 경우)과 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DL-UC"></a>`\dL[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   절차적 언어를 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 언어만 나열합니다. 기본적으로 사용자가 만든 언어만 표시됩니다. 시스템 객체를 포함하려면 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 언어가 호출 핸들러, 검증자, 접근 권한, 시스템 객체인지 여부와 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DN"></a>`\dn[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   스키마(네임스페이스)를 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 스키마만 나열합니다. 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 객체가 연결된 권한 및 설명(있는 경우)과 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DO-LC"></a>`\do[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS) `[ arg_pattern [ arg_pattern ] ] ]`
:   연산자를 피연산자 타입 및 결과 타입과 함께 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 연산자만 나열합니다. `arg_pattern`을 하나 지정하면 오른쪽 인수의 타입 이름이 그 패턴과 일치하는 전위 연산자만 나열합니다. `arg_pattern`을 두 개 지정하면 인수 타입 이름이 그 패턴들과 일치하는 이항 연산자만 나열합니다. (또는 단항 연산자의 사용되지 않는 인수에 `-`를 쓰세요.) 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 기반 함수의 이름과 누출 방지인지 여부를 포함하여 각 연산자에 관한 추가 정보가 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DO-UC"></a>`\dO[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   콜레이션을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 콜레이션만 나열합니다. 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 콜레이션이 연결된 설명(있는 경우)과 함께 나열됩니다. 현재 데이터베이스의 인코딩에서 사용할 수 있는 콜레이션만 표시되므로 같은 설치의 서로 다른 데이터베이스에서 결과가 다를 수 있다는 점에 유의하세요.

<a id="APP-PSQL-META-COMMAND-DP-LC"></a>`\dp[Sx] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   테이블, 뷰, 시퀀스를 연결된 접근 권한과 함께 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 테이블, 뷰, 시퀀스만 나열합니다. 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다.

    [`GRANT`](sql-grant.md)와 [`REVOKE`](sql-revoke.md) 명령은 접근 권한을 설정하는 데 사용됩니다. 권한 표시의 의미는 [5.9절](ddl-priv.md)에 설명되어 있습니다.

<a id="APP-PSQL-META-COMMAND-DP-UC"></a>`\dP[itnx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   파티션된 릴레이션을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 항목만 나열합니다. 명령에 한정자 `t`(테이블)와 `i`(인덱스)를 덧붙여 나열할 릴레이션의 종류를 필터링할 수 있습니다. 기본적으로 파티션된 테이블과 인덱스가 나열됩니다.

    한정자 `n`("nested")을 사용하거나 패턴을 지정하면 루트가 아닌 파티션된 릴레이션도 포함되며, 파티션된 각 릴레이션의 부모를 표시하는 열이 나타납니다.

    명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 릴레이션의 파티션 크기 합계도 릴레이션의 설명과 함께 표시됩니다. `n`을 `+`와 결합하면 두 가지 크기가 표시됩니다. 하나는 직접 연결된 리프 파티션의 전체 크기를 포함하고, 다른 하나는 간접적으로 연결된 하위 파티션을 포함한 모든 파티션의 전체 크기를 표시합니다.

<a id="APP-PSQL-META-COMMAND-DRDS"></a>`\drds[x] [` [`role-pattern`](#APP-PSQL-PATTERNS)` [ `[`database-pattern`](#APP-PSQL-PATTERNS) `] ]`
:   정의된 구성 설정을 나열합니다. 이 설정은 역할별이거나 데이터베이스별이거나 둘 다일 수 있습니다. `role-pattern`과 `database-pattern`은 각각 나열할 특정 역할과 데이터베이스를 선택하는 데 사용됩니다. 생략하거나 `*`를 지정하면 각각 역할별이 아닌 설정이나 데이터베이스별이 아닌 설정을 포함하여 모든 설정이 나열됩니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다.

    [`ALTER ROLE`](sql-alterrole.md)과 [`ALTER DATABASE`](sql-alterdatabase.md) 명령은 역할별 및 데이터베이스별 구성 설정을 정의하는 데 사용됩니다.

<a id="APP-PSQL-META-COMMAND-DRG"></a>`\drg[Sx] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   할당된 옵션(`ADMIN`, `INHERIT`, `SET`)과 부여자를 포함하여 부여된 각 역할 구성원 자격에 관한 정보를 나열합니다. 역할 구성원 자격에 관한 정보는 [`GRANT`](sql-grant.md) 명령을 참고하세요.

    기본적으로 사용자가 만든 역할에 대한 부여만 표시됩니다. 시스템 역할을 포함하려면 `S` 한정자를 지정하세요. `pattern`을 지정하면 이름이 패턴과 일치하는 역할에 대한 부여만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DRP"></a>`\dRp[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   복제 발행물을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 발행물만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 발행물과 연결된 테이블, 제외된 테이블, 스키마도 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DRS"></a>`\dRs[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   복제 구독을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 구독만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 구독의 추가 속성이 표시됩니다.

<a id="APP-PSQL-META-COMMAND-DT"></a>`\dT[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   데이터 타입을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 타입만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 타입이 내부 이름과 크기, `enum` 타입이면 허용되는 값, 연결된 권한과 함께 나열됩니다. 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요.

<a id="APP-PSQL-META-COMMAND-DU"></a>`\du[Sx+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   데이터베이스 역할을 나열합니다. ("사용자"와 "그룹"의 개념이 "역할"로 통합되었으므로 이 명령은 이제 `\dg`와 동등합니다.) 기본적으로 사용자가 만든 역할만 표시됩니다. 시스템 역할을 포함하려면 `S` 한정자를 지정하세요. `pattern`을 지정하면 이름이 패턴과 일치하는 역할만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 역할에 관한 추가 정보가 표시됩니다. 현재는 각 역할의 주석이 추가됩니다.

<a id="APP-PSQL-META-COMMAND-DX-LC"></a>`\dx[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   설치된 확장을 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 확장만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 일치하는 각 확장에 속한 모든 객체가 나열됩니다.

<a id="APP-PSQL-META-COMMAND-DX-UC"></a>`\dX[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   확장 통계를 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 확장 통계만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 객체가 연결된 설명과 함께 나열됩니다.

    각 종류의 확장 통계의 상태는 통계 종류의 이름을 딴 열(예: Ndistinct)에 표시됩니다. `defined`는 통계를 만들 때 요청되었음을 의미하고, NULL은 요청되지 않았음을 의미합니다. [`ANALYZE`](sql-analyze.md)가 실행되어 플래너가 통계를 사용할 수 있는지 알고 싶으면 `pg_stats_ext`를 사용할 수 있습니다.

<a id="APP-PSQL-META-COMMAND-DY"></a>`\dy[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   이벤트 트리거를 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 이벤트 트리거만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 객체가 연결된 설명과 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-EDIT"></a>`\e` 또는 `\edit [ filename ] [ line_number ]`
:   `filename`을 지정하면 파일을 편집합니다. 편집기가 종료된 후 파일의 내용이 현재 쿼리 버퍼에 복사됩니다. `filename`이 주어지지 않으면 현재 쿼리 버퍼를 임시 파일에 복사한 다음 같은 방식으로 편집합니다. 또는 현재 쿼리 버퍼가 비어 있으면 가장 최근에 실행한 쿼리를 임시 파일에 복사하고 같은 방식으로 편집합니다.

    파일이나 이전 쿼리를 편집하다가 파일을 수정하지 않고 편집기를 종료하면 쿼리 버퍼가 지워집니다. 그러지 않으면 쿼리 버퍼의 새 내용은 전체 버퍼를 한 줄로 취급하여 psql의 일반적인 규칙에 따라 다시 파싱됩니다. 완전한 쿼리는 즉시 실행됩니다. 즉, 쿼리 버퍼에 세미콜론이 들어 있거나 세미콜론으로 끝나면, 그 지점까지의 모든 것이 실행되고 쿼리 버퍼에서 제거됩니다. 쿼리 버퍼에 남아 있는 것은 다시 표시됩니다. 보내려면 세미콜론이나 `\g`를 입력하고, 쿼리 버퍼를 지워 취소하려면 `\r`을 입력하세요.

    버퍼를 한 줄로 취급하는 것은 주로 메타 명령에 영향을 줍니다. 버퍼에서 메타 명령 뒤에 있는 것은 여러 줄에 걸쳐 있더라도 모두 메타 명령의 인수로 받아들여집니다. (따라서 이 방법으로는 메타 명령을 사용하는 스크립트를 만들 수 없습니다. 그런 경우에는 `\i`를 사용하세요.)

    줄 번호를 지정하면 psql은 파일이나 쿼리 버퍼의 지정한 줄에 커서를 놓습니다. 숫자로만 이루어진 단일 인수가 주어지면 psql은 이를 파일 이름이 아니라 줄 번호로 가정한다는 점에 유의하세요.

    !!! tip "Tip"

        편집기를 구성하고 사용자 지정하는 방법은 아래의 [환경](#APP-PSQL-ENVIRONMENT)을 참고하세요.

<a id="APP-PSQL-META-COMMAND-ECHO"></a>`\echo text [ ... ]`
:   평가된 인수를 공백으로 구분하고 뒤에 줄바꿈을 붙여 표준 출력에 출력합니다. 이는 스크립트의 출력 사이에 정보를 섞는 데 유용할 수 있습니다. 예를 들면 다음과 같습니다.

    ```text
    => \echo `date`
    Tue Oct 26 21:40:57 CEST 1999
    ```

    첫 번째 인수가 따옴표로 묶지 않은 `-n`이면 후행 줄바꿈을 쓰지 않습니다(첫 번째 인수도 쓰지 않습니다).

    !!! tip "Tip"

        `\o` 명령을 사용하여 쿼리 출력을 리디렉션하면 이 명령 대신 `\qecho`를 사용하는 것이 좋을 수 있습니다. `\warn`도 참고하세요.

<a id="APP-PSQL-META-COMMAND-EF"></a>`\ef [ function_description [ line_number ] ]`
:   이 명령은 이름을 지정한 함수나 프로시저의 정의를 `CREATE OR REPLACE FUNCTION`이나 `CREATE OR REPLACE PROCEDURE` 명령 형식으로 가져와 편집합니다. 편집은 `\edit`와 같은 방식으로 수행됩니다. 저장하지 않고 편집기를 종료하면 문이 버려집니다. 저장하고 편집기를 종료하면, 세미콜론을 추가한 경우 갱신된 명령이 즉시 실행됩니다. 그러지 않으면 다시 표시됩니다. 보내려면 세미콜론이나 `\g`를 입력하고, 취소하려면 `\r`을 입력하세요.

    대상 함수는 이름만으로, 또는 이름과 인수로(예: `foo(integer, text)`) 지정할 수 있습니다. 같은 이름의 함수가 둘 이상이면 인수 타입을 지정해야 합니다.

    함수를 지정하지 않으면 편집할 빈 `CREATE FUNCTION` 템플릿이 제공됩니다.

    줄 번호를 지정하면 psql은 함수 본문의 지정한 줄에 커서를 놓습니다. (함수 본문은 일반적으로 파일의 첫 번째 줄에서 시작하지 않는다는 점에 유의하세요.)

    대부분의 다른 메타 명령과 달리, 줄의 나머지 전체를 항상 `\ef`의 인수로 받아들이며, 인수에서 변수 보간과 백쿼트 확장을 수행하지 않습니다.

    !!! tip "Tip"

        편집기를 구성하고 사용자 지정하는 방법은 아래의 [환경](#APP-PSQL-ENVIRONMENT)을 참고하세요.

<a id="APP-PSQL-META-COMMAND-ENCODING"></a>`\encoding [ encoding ]`
:   클라이언트 문자 집합 인코딩을 설정합니다. 인수가 없으면 이 명령은 현재 인코딩을 표시합니다.

<a id="APP-PSQL-META-COMMAND-ERRVERBOSE"></a>`\errverbose`
:   `VERBOSITY`를 `verbose`로, `SHOW_CONTEXT`를 `always`로 설정한 것처럼 가장 최근의 서버 오류 메시지를 최대 상세도로 반복합니다.

<a id="APP-PSQL-META-COMMAND-EV"></a>`\ev [ view_name [ line_number ] ]`
:   이 명령은 이름을 지정한 뷰의 정의를 `CREATE OR REPLACE VIEW` 명령 형식으로 가져와 편집합니다. 편집은 `\edit`와 같은 방식으로 수행됩니다. 저장하지 않고 편집기를 종료하면 문이 버려집니다. 저장하고 편집기를 종료하면, 세미콜론을 추가한 경우 갱신된 명령이 즉시 실행됩니다. 그러지 않으면 다시 표시됩니다. 보내려면 세미콜론이나 `\g`를 입력하고, 취소하려면 `\r`을 입력하세요.

    뷰를 지정하지 않으면 편집할 빈 `CREATE VIEW` 템플릿이 제공됩니다.

    줄 번호를 지정하면 psql은 뷰 정의의 지정한 줄에 커서를 놓습니다.

    대부분의 다른 메타 명령과 달리, 줄의 나머지 전체를 항상 `\ev`의 인수로 받아들이며, 인수에서 변수 보간과 백쿼트 확장을 수행하지 않습니다.

<a id="APP-PSQL-META-COMMAND-F"></a>`\f [ string ]`
:   정렬되지 않은 쿼리 출력의 필드 구분자를 설정합니다. 기본값은 세로 막대(`|`)입니다. 이는 `\pset fieldsep`과 동등합니다.

<a id="APP-PSQL-META-COMMAND-G"></a>`\g [ (option=value [...]) ] [ filename ]`
`\g [ (option=value [...]) ] [ |command ]`
:   현재 쿼리 버퍼를 실행하기 위해 서버로 보냅니다.

    `\g` 뒤에 괄호가 나타나면, 괄호는 공백으로 구분된 `option=value` 형식 지정 옵션 절의 목록을 둘러쌉니다. 이 절들은 `\pset option value` 명령과 같은 방식으로 해석되지만 이 쿼리 동안에만 적용됩니다. 이 목록에서는 `=` 기호 주위에 공백이 허용되지 않지만 옵션 절 사이에는 공백이 필요합니다. `=value`를 생략하면, 이름을 지정한 `option`은 명시적 `value`가 없는 `\pset option`과 같은 방식으로 변경됩니다.

    `filename`이나 `|command` 인수가 주어지면, 쿼리의 출력은 평소처럼 표시되지 않고 이름을 지정한 파일에 쓰이거나 주어진 셸 명령으로 파이프됩니다. 파일이나 명령에는 쿼리가 성공적으로 0개 이상의 튜플을 반환한 경우에만 쓰이며, 쿼리가 실패하거나 데이터를 반환하지 않는 SQL 명령이면 쓰이지 않습니다.

    현재 쿼리 버퍼가 비어 있으면 가장 최근에 보낸 쿼리가 대신 다시 실행됩니다. 이 동작을 제외하면 인수가 없는 `\g`는 본질적으로 세미콜론과 동등합니다. 인수가 있으면 `\g`는 `\o` 명령에 대한 "일회성" 대안을 제공하며, 보통 `\pset`으로 설정하는 출력 형식 옵션을 추가로 일회성으로 조정할 수 있게 합니다.

    마지막 인수가 `|`로 시작하면 줄의 나머지 전체를 실행할 `command`로 받아들이며, 거기에서 변수 보간과 백쿼트 확장을 수행하지 않습니다. 줄의 나머지는 단순히 그대로 셸에 전달됩니다.

<a id="APP-PSQL-META-COMMAND-GDESC"></a>`\gdesc`
:   현재 쿼리 버퍼의 결과에 대한 설명(즉, 열 이름과 데이터 타입)을 표시합니다. 쿼리는 실제로 실행되지 않습니다. 하지만 어떤 종류의 구문 오류가 들어 있으면 그 오류는 일반적인 방식으로 보고됩니다.

    현재 쿼리 버퍼가 비어 있으면 가장 최근에 보낸 쿼리를 대신 설명합니다.

<a id="APP-PSQL-META-COMMAND-GETENV"></a>`\getenv psql_var env_var`
:   환경 변수 `env_var`의 값을 가져와 psql 변수 `psql_var`에 할당합니다. psql 프로세스의 환경에 `env_var`가 정의되어 있지 않으면 `psql_var`는 변경되지 않습니다. 예를 들면 다음과 같습니다.

    ```text
    => \getenv home HOME
    => \echo :home
    /home/postgres
    ```

<a id="APP-PSQL-META-COMMAND-GEXEC"></a>`\gexec`
:   현재 쿼리 버퍼를 서버로 보낸 다음, 쿼리 출력(있는 경우)의 각 행의 각 열을 실행할 SQL 문으로 취급합니다. 예를 들어 `my_table`의 각 열에 인덱스를 만들려면 다음과 같이 합니다.

    ```text
    => SELECT format('CREATE INDEX ON my_table (%I)', attname)
    -> FROM pg_attribute
    -> WHERE attrelid = 'my_table'::regclass AND attnum > 0
    -> ORDER BY attnum
    -> \gexec
    CREATE INDEX
    CREATE INDEX
    CREATE INDEX
    CREATE INDEX
    ```

    생성된 쿼리는 행이 반환되는 순서대로, 그리고 열이 둘 이상이면 각 행 안에서 왼쪽에서 오른쪽으로 실행됩니다. NULL 필드는 무시됩니다. 생성된 쿼리는 처리를 위해 그대로 서버로 전송되므로, psql 메타 명령일 수 없고 psql 변수 참조가 들어갈 수도 없습니다. 개별 쿼리가 실패해도 `ON_ERROR_STOP`이 설정되어 있지 않은 한 나머지 쿼리의 실행이 계속됩니다. 각 쿼리의 실행에는 `ECHO` 처리가 적용됩니다. (`\gexec`를 사용할 때는 `ECHO`를 `all`이나 `queries`로 설정하는 것이 바람직한 경우가 많습니다.) 쿼리 로깅, 단일 단계 모드, 시간 측정, 기타 쿼리 실행 기능도 생성된 각 쿼리에 적용됩니다.

    현재 쿼리 버퍼가 비어 있으면 가장 최근에 보낸 쿼리가 대신 다시 실행됩니다.

<a id="APP-PSQL-META-COMMAND-GSET"></a>`\gset [ prefix ]`
:   현재 쿼리 버퍼를 서버로 보내고 쿼리의 출력을 psql 변수에 저장합니다(아래의 [변수](#APP-PSQL-VARIABLES) 참고). 실행할 쿼리는 정확히 하나의 행을 반환해야 합니다. 행의 각 열은 열과 같은 이름의 별도 변수에 저장됩니다. 예를 들면 다음과 같습니다.

    ```text
    => SELECT 'hello' AS var1, 10 AS var2
    -> \gset
    => \echo :var1 :var2
    hello 10
    ```

    `prefix`를 지정하면, 사용할 변수 이름을 만들기 위해 그 문자열을 쿼리의 열 이름 앞에 붙입니다.

    ```text
    => SELECT 'hello' AS var1, 10 AS var2
    -> \gset result_
    => \echo :result_var1 :result_var2
    hello 10
    ```

    열 결과가 NULL이면 해당 변수는 설정되지 않고 설정 해제됩니다.

    쿼리가 실패하거나 하나의 행을 반환하지 않으면 변수가 변경되지 않습니다.

    현재 쿼리 버퍼가 비어 있으면 가장 최근에 보낸 쿼리가 대신 다시 실행됩니다.

<a id="APP-PSQL-META-COMMAND-GX"></a>`\gx [ (option=value [...]) ] [ filename ]`
`\gx [ (option=value [...]) ] [ |command ]`
:   `\gx`는 `\pset` 옵션 목록에 `expanded=on`이 포함된 것처럼 이 쿼리에 확장 출력 모드를 강제한다는 점을 제외하면 `\g`와 동등합니다. `\x`도 참고하세요.

<a id="APP-PSQL-META-COMMAND-HELP"></a>`\h` 또는 `\help [ command ]`
:   지정한 SQL 명령의 구문 도움말을 제공합니다. `command`를 지정하지 않으면 psql은 구문 도움말을 사용할 수 있는 모든 명령을 나열합니다. `command`가 별표(`*`)이면 모든 SQL 명령의 구문 도움말을 표시합니다.

    대부분의 다른 메타 명령과 달리, 줄의 나머지 전체를 항상 `\help`의 인수로 받아들이며, 인수에서 변수 보간과 백쿼트 확장을 수행하지 않습니다.

    !!! note "Note"

        입력을 단순하게 하기 위해, 여러 단어로 이루어진 명령을 따옴표로 묶을 필요가 없습니다. 따라서 `\help alter table`을 입력해도 됩니다.

<a id="APP-PSQL-META-COMMAND-HTML"></a>`\H` 또는 `\html`
:   HTML 쿼리 출력 형식을 켭니다. HTML 형식이 이미 켜져 있으면 기본 정렬 텍스트 형식으로 다시 전환합니다. 이 명령은 호환성과 편의를 위한 것이며, 다른 출력 옵션을 설정하는 방법은 `\pset`을 참고하세요.

<a id="APP-PSQL-META-COMMAND-INCLUDE"></a>`\i` 또는 `\include filename`
:   파일 `filename`에서 입력을 읽고 키보드로 입력한 것처럼 실행합니다.

    `filename`이 `-`(하이픈)이면 EOF 표시나 `\q` 메타 명령이 나올 때까지 표준 입력을 읽습니다. 이를 사용하여 파일의 입력 사이에 대화형 입력을 섞을 수 있습니다. Readline 동작은 가장 바깥쪽 수준에서 활성 상태일 때만 사용된다는 점에 유의하세요.

    !!! note "Note"

        줄을 읽는 대로 화면에서 보려면 변수 `ECHO`를 `all`로 설정해야 합니다.

<a id="PSQL-METACOMMAND-IF"></a>`\if expression`
`\elif expression`
`\else`
`\endif`
:   이 명령 그룹은 중첩할 수 있는 조건부 블록을 구현합니다. 조건부 블록은 `\if`로 시작하고 `\endif`로 끝나야 합니다. 그 사이에 임의 개수의 `\elif` 절이 있을 수 있으며, 선택적으로 그 뒤에 `\else` 절 하나가 올 수 있습니다. 조건부 블록을 이루는 명령들 사이에는 일반 쿼리와 다른 유형의 백슬래시 명령이 나타날 수 있습니다(보통 나타납니다).

    `\if`와 `\elif` 명령은 인수를 읽어 불리언 표현식으로 평가합니다. 표현식이 `true`를 산출하면 처리가 정상적으로 계속되고, 그러지 않으면 일치하는 `\elif`, `\else`, `\endif`에 도달할 때까지 줄을 건너뜁니다. `\if`나 `\elif` 검사가 성공하면 같은 블록에 있는 이후 `\elif` 명령의 인수는 평가되지 않고 거짓으로 취급됩니다. `\else` 뒤의 줄은 앞에서 일치하는 `\if`나 `\elif`가 성공하지 않은 경우에만 처리됩니다.

    `\if`나 `\elif` 명령의 `expression` 인수에는 다른 백슬래시 명령 인수와 마찬가지로 변수 보간과 백쿼트 확장이 적용됩니다. 그 후 on/off 옵션 변수의 값처럼 평가됩니다. 따라서 유효한 값은 `true`, `false`, `1`, `0`, `on`, `off`, `yes`, `no` 가운데 하나와 대소문자를 구분하지 않고 모호하지 않게 일치하는 모든 것입니다. 예를 들어 `t`, `T`, `tR`은 모두 `true`로 간주됩니다.

    참이나 거짓으로 올바르게 평가되지 않는 표현식은 경고를 생성하고 거짓으로 취급됩니다.

    건너뛰는 줄은 쿼리와 백슬래시 명령을 식별하기 위해 정상적으로 파싱되지만, 쿼리는 서버로 전송되지 않으며 조건문(`\if`, `\elif`, `\else`, `\endif`) 이외의 백슬래시 명령은 무시됩니다. 조건부 명령은 중첩이 유효한지만 확인됩니다. 건너뛴 줄의 변수 참조는 확장되지 않으며 백쿼트 확장도 수행되지 않습니다.

    주어진 조건부 블록의 모든 백슬래시 명령은 같은 소스 파일에 나타나야 합니다. 모든 로컬 `\if` 블록이 닫히기 전에 주 입력 파일이나 `\include`로 포함한 파일에서 EOF에 도달하면 psql은 오류를 발생시킵니다.

    다음은 예제입니다.

    ```sql
    -- check for the existence of two separate records in the database and store
    -- the results in separate psql variables
    SELECT
        EXISTS (SELECT 1 FROM customer WHERE customer_id = 123) AS is_customer,
        EXISTS (SELECT 1 FROM employee WHERE employee_id = 456) AS is_employee
    \gset
    \if :is_customer
        SELECT * FROM customer WHERE customer_id = 123;
    \elif :is_employee
        \echo 'is not a customer but is an employee'
        SELECT * FROM employee WHERE employee_id = 456;
    \else
        \if yes
            \echo 'not a customer or employee'
        \else
            \echo 'this will never print'
        \endif
    \endif
    ```

<a id="APP-PSQL-META-COMMAND-INCLUDE-RELATIVE"></a>`\ir` 또는 `\include_relative filename`
:   `\ir` 명령은 `\i`와 비슷하지만 상대 파일 이름을 다르게 해석합니다. 대화형 모드에서 실행할 때 두 명령은 동일하게 동작합니다. 하지만 스크립트에서 호출하면 `\ir`은 현재 작업 디렉터리가 아니라 스크립트가 있는 디렉터리를 기준으로 파일 이름을 해석합니다.

<a id="APP-PSQL-META-COMMAND-LIST"></a>`\l[x+]` 또는 `\list[x+] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   서버에 있는 데이터베이스를 나열하고 이름, 소유자, 문자 집합 인코딩, 접근 권한을 표시합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 데이터베이스만 나열합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 데이터베이스 크기, 기본 테이블스페이스, 설명도 표시됩니다. 크기 정보는 현재 사용자에게 `CONNECT` 권한이 있는 데이터베이스에 대해, 또는 현재 사용자가 슈퍼유저이거나 `pg_read_all_stats` 역할의 권한을 가진 경우에 사용할 수 있습니다.

<a id="APP-PSQL-META-COMMAND-LO-EXPORT"></a>`\lo_export loid filename`
:   데이터베이스에서 OID가 `loid`인 대형 객체를 읽어 `filename`에 씁니다. 이는 데이터베이스 서버를 실행하는 사용자의 권한으로 서버의 파일 시스템에서 작동하는 서버 함수 `lo_export`와 미묘하게 다르다는 점에 유의하세요.

    !!! tip "Tip"

        대형 객체의 OID를 알아내려면 `\lo_list`를 사용하세요.

<a id="APP-PSQL-META-COMMAND-LO-IMPORT"></a>`\lo_import filename [ comment ]`
:   파일을 PostgreSQL 대형 객체에 저장합니다. 선택적으로 주어진 주석을 객체와 연결합니다. 예를 들면 다음과 같습니다.

    ```text
    foo=> \lo_import '/home/peter/pictures/photo.xcf' 'a picture of me'
    lo_import 152801
    ```

    응답은 대형 객체가 객체 ID 152801을 받았음을 나타내며, 이 ID는 이후에 새로 만든 대형 객체에 접근하는 데 사용할 수 있습니다. 가독성을 위해 모든 객체에 항상 사람이 읽을 수 있는 주석을 연결하는 것이 좋습니다. OID와 주석은 모두 `\lo_list` 명령으로 볼 수 있습니다.

    이 명령은 서버의 사용자와 파일 시스템이 아니라 로컬 파일 시스템에서 로컬 사용자로 작동하므로 서버 측 `lo_import`와 미묘하게 다르다는 점에 유의하세요.

<a id="APP-PSQL-META-COMMAND-LO-LIST"></a>`\lo_list[x+]`
:   현재 데이터베이스에 저장된 모든 PostgreSQL 대형 객체의 목록을 제공된 주석과 함께 표시합니다. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다. 명령 이름에 `+`를 덧붙이면 각 대형 객체가 연결된 권한(있는 경우)과 함께 나열됩니다.

<a id="APP-PSQL-META-COMMAND-LO-UNLINK"></a>`\lo_unlink loid`
:   데이터베이스에서 OID가 `loid`인 대형 객체를 삭제합니다.

    !!! tip "Tip"

        대형 객체의 OID를 알아내려면 `\lo_list`를 사용하세요.

<a id="APP-PSQL-META-COMMAND-OUT"></a>`\o` 또는 `\out [ filename ]`
`\o` 또는 `\out [ |command ]`
:   이후의 쿼리 결과를 파일 `filename`에 저장하거나 셸 명령 `command`로 파이프하도록 합니다. 인수를 지정하지 않으면 쿼리 출력이 표준 출력으로 재설정됩니다.

    인수가 `|`로 시작하면 줄의 나머지 전체를 실행할 `command`로 받아들이며, 거기에서 변수 보간과 백쿼트 확장을 수행하지 않습니다. 줄의 나머지는 단순히 그대로 셸에 전달됩니다.

    "쿼리 결과"에는 데이터베이스 서버에서 얻은 모든 테이블, 명령 응답, 알림과 데이터베이스를 쿼리하는 다양한 백슬래시 명령(예: `\d`)의 출력이 포함되지만, 오류 메시지는 포함되지 않습니다.

    !!! tip "Tip"

        쿼리 결과 사이에 텍스트 출력을 섞으려면 `\qecho`를 사용하세요.

<a id="APP-PSQL-META-COMMAND-PRINT"></a>`\p` 또는 `\print`
:   현재 쿼리 버퍼를 표준 출력에 출력합니다. 현재 쿼리 버퍼가 비어 있으면 가장 최근에 실행한 쿼리를 대신 출력합니다.

<a id="APP-PSQL-META-COMMAND-PARSE"></a>`\parse statement_name`
:   대상 준비된 문 객체의 이름을 기반으로 현재 쿼리 버퍼에서 준비된 문을 만듭니다. 빈 문자열은 이름 없는 준비된 문을 나타냅니다.

    예를 들면 다음과 같습니다.

    ```sql
    SELECT $1 \parse stmt1
    ```

    이 명령은 단순 쿼리 프로토콜을 사용하는 일반적인 psql 작동과 달리 확장 쿼리 프로토콜을 사용하게 합니다. 이 명령은 [Parse (F)](https://www.postgresql.org/docs/19/protocol-message-formats.html#PROTOCOL-MESSAGE-FORMATS-PARSE) 메시지를 보내므로 psql에서 확장 쿼리 프로토콜을 테스트하는 데 유용할 수 있습니다. 이 명령은 다음에 실행하는 쿼리에만 영향을 줍니다. 이후의 모든 쿼리는 기본적으로 단순 쿼리 프로토콜을 사용합니다.

<a id="APP-PSQL-META-COMMAND-PASSWORD"></a>`\password [ username ]`
:   지정한 사용자(기본값은 현재 사용자)의 비밀번호를 변경합니다. 이 명령은 새 비밀번호를 묻고, 암호화하고, `ALTER ROLE` 명령으로 서버에 보냅니다. 이렇게 하면 새 비밀번호가 명령 기록, 서버 로그 등에 평문으로 나타나지 않습니다.

<a id="APP-PSQL-META-COMMAND-PROMPT"></a>`\prompt [ text ] name`
:   사용자에게 텍스트를 입력하도록 요청하고, 그 텍스트를 변수 `name`에 할당합니다. 선택적 프롬프트 문자열 `text`를 지정할 수 있습니다. (여러 단어로 된 프롬프트의 경우 텍스트를 작은따옴표로 둘러싸세요.)

    기본적으로 `\prompt`는 입력과 출력에 터미널을 사용합니다. 하지만 `-f` 명령줄 스위치를 사용했으면 `\prompt`는 표준 입력과 표준 출력을 사용합니다.

<a id="APP-PSQL-META-COMMAND-PSET"></a>`\pset [ option [ value ] ]`
:   이 명령은 쿼리 결과 테이블의 출력에 영향을 주는 옵션을 설정합니다. `option`은 설정할 옵션을 나타냅니다. `value`의 의미는 선택한 옵션에 따라 다릅니다. 일부 옵션에서는 `value`를 생략하면 해당 옵션의 설명에 나온 대로 옵션이 전환되거나 설정 해제됩니다. 그러한 동작이 언급되어 있지 않으면 `value`를 생략했을 때 현재 설정이 표시될 뿐입니다.

    인수가 없는 `\pset`은 모든 출력 옵션의 현재 상태를 표시합니다.

    조정할 수 있는 출력 옵션은 다음과 같습니다.

    <a id="APP-PSQL-META-COMMAND-PSET-BORDER"></a>`border`
    :   `value`는 숫자여야 합니다. 일반적으로 숫자가 클수록 테이블에 테두리와 선이 더 많아지지만, 세부 사항은 특정 형식에 따라 다릅니다. HTML 형식에서는 `border=...` 속성으로 직접 변환됩니다. 대부분의 다른 형식에서는 0(테두리 없음), 1(내부 구분선), 2(테이블 틀) 값만 의미가 있으며, 2보다 큰 값은 `border = 2`와 똑같이 취급됩니다. `latex`와 `latex-longtable` 형식에서는 데이터 행 사이에 구분선을 추가하는 3 값도 추가로 허용됩니다.

    <a id="APP-PSQL-META-COMMAND-PSET-COLUMNS"></a>`columns`
    :   `wrapped` 형식의 목표 폭을 설정하며, 출력이 페이저가 필요하거나 확장 자동 모드에서 세로 표시로 전환해야 할 만큼 넓은지 결정하는 폭 제한도 설정합니다. 0(기본값)이면 목표 폭은 환경 변수 `COLUMNS`로 제어되며, `COLUMNS`가 설정되어 있지 않으면 감지된 화면 폭으로 제어됩니다. 또한 `columns`가 0이면 `wrapped` 형식은 화면 출력에만 영향을 줍니다. `columns`가 0이 아니면 파일과 파이프 출력도 그 폭으로 줄바꿈됩니다.

    <a id="APP-PSQL-META-COMMAND-PSET-CSV-FIELDSEP"></a>`csv_fieldsep`
    :   CSV 출력 형식에 사용할 필드 구분자를 지정합니다. 구분자 문자가 필드 값에 나타나면 그 필드는 표준 CSV 규칙에 따라 큰따옴표로 묶여 출력됩니다. 기본값은 쉼표입니다.

    <a id="APP-PSQL-META-COMMAND-PSET-DISPLAY-FALSE"></a>`display_false`
    :   거짓 값 대신 출력할 문자열을 설정합니다. 기본값은 `f`를 출력하는 것입니다.

    <a id="APP-PSQL-META-COMMAND-PSET-DISPLAY-TRUE"></a>`display_true`
    :   참 값 대신 출력할 문자열을 설정합니다. 기본값은 `t`를 출력하는 것입니다.

    <a id="APP-PSQL-META-COMMAND-PSET-EXPANDED"></a>`expanded`(또는 `x`)
    :   `value`를 지정하면 확장 모드를 활성화하거나 비활성화하는 `on`이나 `off`, 또는 `auto`여야 합니다. `value`를 생략하면 이 명령은 on과 off 설정 사이를 전환합니다. 확장 모드가 활성화되면 쿼리 결과는 왼쪽에 열 이름, 오른쪽에 데이터가 있는 두 열로 표시됩니다. 이 모드는 일반적인 "가로" 모드에서 데이터가 화면에 들어가지 않을 때 유용합니다. auto 설정에서는 쿼리 출력에 열이 둘 이상 있고 출력이 화면보다 넓을 때마다 확장 모드를 사용하고, 그러지 않으면 일반 모드를 사용합니다. auto 설정은 aligned와 wrapped 형식에서만 효과가 있습니다. 다른 형식에서는 항상 확장 모드가 꺼진 것처럼 동작합니다.

    <a id="APP-PSQL-META-COMMAND-PSET-FIELDSEP"></a>`fieldsep`
    :   정렬되지 않은 출력 형식에 사용할 필드 구분자를 지정합니다. 이렇게 하면 예를 들어 다른 프로그램이 선호할 수 있는 탭으로 구분된 출력을 만들 수 있습니다. 탭을 필드 구분자로 설정하려면 `\pset fieldsep '\t'`를 입력하세요. 기본 필드 구분자는 `'|'`(세로 막대)입니다.

    <a id="APP-PSQL-META-COMMAND-PSET-FIELDSEP-ZERO"></a>`fieldsep_zero`
    :   정렬되지 않은 출력 형식에 사용할 필드 구분자를 0 바이트로 설정합니다.

    <a id="APP-PSQL-META-COMMAND-PSET-FOOTER"></a>`footer`
    :   `value`를 지정하면 `on`이나 `off`여야 하며, 테이블 바닥글(`(n rows)` 개수)의 표시를 활성화하거나 비활성화합니다. `value`를 생략하면 이 명령은 바닥글 표시를 켜거나 끕니다.

    <a id="APP-PSQL-META-COMMAND-PSET-FORMAT"></a>`format`
    :   출력 형식을 `aligned`, `asciidoc`, `csv`, `html`, `latex`, `latex-longtable`, `troff-ms`, `unaligned`, `wrapped` 가운데 하나로 설정합니다. 고유한 약어가 허용됩니다.

        `aligned` 형식은 사람이 읽을 수 있도록 보기 좋게 정리된 표준 텍스트 출력입니다. 이것이 기본값입니다.

        `unaligned` 형식은 행의 모든 열을 현재 활성화된 필드 구분자로 구분하여 한 줄에 씁니다. 이는 탭으로 구분된 형식이나 쉼표로 구분된 형식처럼 다른 프로그램이 읽어 들일 출력을 만드는 데 유용합니다. 하지만 필드 구분자 문자가 열 값에 나타나더라도 특별하게 취급되지 않으므로, 그런 목적에는 CSV 형식이 더 적합할 수 있습니다.

        `csv` 형식은 [RFC 4180](https://datatracker.ietf.org/doc/html/rfc4180)에 설명된 인용 규칙을 적용하여 열 값을 쉼표로 구분하여 씁니다. 이 출력은 서버의 `COPY` 명령의 CSV 형식과 호환됩니다. `tuples_only` 매개변수가 `on`이 아니면 열 이름이 있는 헤더 줄이 생성됩니다. 제목과 바닥글은 출력되지 않습니다. 각 행은 시스템에 따라 다른 줄 끝 문자로 끝나며, 일반적으로 Unix 계열 시스템에서는 단일 줄바꿈(`\n`)이고 Microsoft Windows에서는 캐리지 리턴과 줄바꿈 시퀀스(`\r\n`)입니다. 쉼표가 아닌 필드 구분자 문자는 `\pset csv_fieldsep`으로 선택할 수 있습니다.

        `wrapped` 형식은 `aligned`와 비슷하지만, 출력이 목표 열 폭에 맞도록 넓은 데이터 값을 여러 줄로 줄바꿈합니다. 목표 폭은 `columns` 옵션에 설명된 대로 결정됩니다. psql은 열 헤더 제목을 줄바꿈하려고 하지 않으므로, 열 헤더에 필요한 전체 폭이 목표를 초과하면 `wrapped` 형식은 `aligned`와 똑같이 동작한다는 점에 유의하세요.

        `asciidoc`, `html`, `latex`, `latex-longtable`, `troff-ms` 형식은 각각의 마크업 언어를 사용하는 문서에 포함하기 위한 테이블을 출력합니다. 이들은 완전한 문서가 아닙니다! HTML에서는 필요하지 않을 수 있지만, LaTeX에서는 완전한 문서 래퍼가 있어야 합니다. `latex` 형식은 LaTeX의 `tabular` 환경을 사용합니다. `latex-longtable` 형식에는 LaTeX `longtable`과 `booktabs` 패키지가 필요합니다.

    <a id="APP-PSQL-META-COMMAND-PSET-LINESTYLE"></a>`linestyle`
    :   테두리 선 그리기 스타일을 `ascii`, `old-ascii`, `unicode` 가운데 하나로 설정합니다. 고유한 약어가 허용됩니다. (즉, 한 글자로 충분합니다.) 기본 설정은 `ascii`입니다. 이 옵션은 `aligned`와 `wrapped` 출력 형식에만 영향을 줍니다.

        `ascii` 스타일은 일반 ASCII 문자를 사용합니다. 데이터의 줄바꿈은 오른쪽 여백에 `+` 기호를 사용하여 표시됩니다. `wrapped` 형식이 줄바꿈 문자 없이 데이터를 한 줄에서 다음 줄로 줄바꿈하면, 첫 번째 줄의 오른쪽 여백에 점(`.`)이 표시되고 다음 줄의 왼쪽 여백에 다시 표시됩니다.

        `old-ascii` 스타일은 일반 ASCII 문자를 사용하며, PostgreSQL 8.4 이전에서 사용된 형식 스타일을 사용합니다. 데이터의 줄바꿈은 왼쪽 열 구분자 대신 `:` 기호를 사용하여 표시됩니다. 줄바꿈 문자 없이 데이터가 한 줄에서 다음 줄로 줄바꿈되면 왼쪽 열 구분자 대신 `;` 기호를 사용합니다.

        `unicode` 스타일은 Unicode 상자 그리기 문자를 사용합니다. 데이터의 줄바꿈은 오른쪽 여백에 캐리지 리턴 기호를 사용하여 표시됩니다. 줄바꿈 문자 없이 데이터가 한 줄에서 다음 줄로 줄바꿈되면, 첫 번째 줄의 오른쪽 여백에 줄임표 기호가 표시되고 다음 줄의 왼쪽 여백에 다시 표시됩니다.

        `border` 설정이 0보다 크면 `linestyle` 옵션은 테두리 선을 그리는 문자도 결정합니다. 일반 ASCII 문자는 어디서나 작동하지만, Unicode 문자를 인식하는 디스플레이에서는 Unicode 문자가 더 보기 좋습니다.

    <a id="APP-PSQL-META-COMMAND-PSET-NULL"></a>`null`
    :   null 값 대신 출력할 문자열을 설정합니다. 기본값은 아무것도 출력하지 않는 것이며, 이는 빈 문자열로 오인되기 쉽습니다. 예를 들어 `\pset null '(null)'`을 선호할 수 있습니다.

    <a id="APP-PSQL-META-COMMAND-PSET-NUMERICLOCALE"></a>`numericlocale`
    :   `value`를 지정하면 `on`이나 `off`여야 하며, 소수점 왼쪽의 숫자 그룹을 구분하는 로캘별 문자의 표시를 활성화하거나 비활성화합니다. `value`를 생략하면 이 명령은 일반 숫자 출력과 로캘별 숫자 출력 사이를 전환합니다.

    <a id="APP-PSQL-META-COMMAND-PSET-PAGER"></a>`pager`
    :   쿼리와 psql 도움말 출력에 페이저 프로그램을 사용할지 제어합니다. `pager` 옵션이 `off`이면 페이저 프로그램을 사용하지 않습니다. `pager` 옵션이 `on`이면 적절한 때, 즉 출력이 터미널로 가고 화면에 들어가지 않을 때 페이저를 사용합니다. `pager` 옵션은 `always`로도 설정할 수 있으며, 이 경우 화면에 들어가는지에 관계없이 모든 터미널 출력에 페이저를 사용합니다. `value`가 없는 `\pset pager`는 페이저 사용을 켜거나 끕니다.

        환경 변수 `PSQL_PAGER`나 `PAGER`가 설정되어 있으면, 페이지로 나눌 출력이 지정한 프로그램으로 파이프됩니다. 그러지 않으면 플랫폼에 따라 다른 기본 프로그램(예: `more`)을 사용합니다.

        `\watch` 명령을 사용하여 쿼리를 반복 실행하면, Unix 시스템에서는 대신 환경 변수 `PSQL_WATCH_PAGER`를 사용하여 페이저 프로그램을 찾습니다. 이는 기존 페이저를 혼란스럽게 할 수 있으므로 별도로 구성되지만, psql의 출력 형식을 이해하는 도구(예: `pspg --stream`)로 출력을 보내는 데 사용할 수 있습니다.

    <a id="APP-PSQL-META-COMMAND-PSET-PAGER-MIN-LINES"></a>`pager_min_lines`
    :   `pager_min_lines`를 페이지 높이보다 큰 수로 설정하면, 표시할 출력이 적어도 이만큼의 줄이 되지 않는 한 페이저 프로그램을 호출하지 않습니다. 기본 설정은 0입니다.

    <a id="APP-PSQL-META-COMMAND-PSET-RECORDSEP"></a>`recordsep`
    :   정렬되지 않은 출력 형식에 사용할 레코드(줄) 구분자를 지정합니다. 기본값은 줄바꿈 문자입니다.

    <a id="APP-PSQL-META-COMMAND-PSET-RECORDSEP-ZERO"></a>`recordsep_zero`
    :   정렬되지 않은 출력 형식에 사용할 레코드 구분자를 0 바이트로 설정합니다.

    <a id="APP-PSQL-META-COMMAND-PSET-TABLEATTR"></a>`tableattr`(또는 `T`)
    :   HTML 형식에서 이는 `table` 태그 안에 배치할 속성을 지정합니다. 예를 들어 `cellpadding`이나 `bgcolor`일 수 있습니다. `border`는 이미 `\pset border`가 처리하므로 여기에 지정하지 않는 것이 좋다는 점에 유의하세요. `value`가 주어지지 않으면 테이블 속성이 설정 해제됩니다.

        `latex-longtable` 형식에서 이는 왼쪽 정렬된 데이터 타입이 들어 있는 각 열의 비례 폭을 제어합니다. 공백으로 구분된 값의 목록으로 지정합니다(예: `'0.2 0.2 0.6'`). 지정하지 않은 출력 열은 마지막으로 지정한 값을 사용합니다.

    <a id="APP-PSQL-META-COMMAND-PSET-TITLE"></a>`title`(또는 `C`)
    :   이후에 출력되는 모든 테이블의 테이블 제목을 설정합니다. 이를 사용하여 출력에 설명 태그를 붙일 수 있습니다. `value`가 주어지지 않으면 제목이 설정 해제됩니다.

    <a id="APP-PSQL-META-COMMAND-PSET-TUPLES-ONLY"></a>`tuples_only`(또는 `t`)
    :   `value`를 지정하면 `on`이나 `off`여야 하며, 튜플 전용 모드를 활성화하거나 비활성화합니다. `value`를 생략하면 이 명령은 일반 출력과 튜플 전용 출력 사이를 전환합니다. 일반 출력에는 열 헤더, 제목, 다양한 바닥글과 같은 추가 정보가 포함됩니다. 튜플 전용 모드에서는 실제 테이블 데이터만 표시됩니다.

    <a id="APP-PSQL-META-COMMAND-PSET-UNICODE-BORDER-LINESTYLE"></a>`unicode_border_linestyle`
    :   `unicode` 선 스타일의 테두리 그리기 스타일을 `single`이나 `double` 가운데 하나로 설정합니다.

    <a id="APP-PSQL-META-COMMAND-PSET-UNICODE-COLUMN-LINESTYLE"></a>`unicode_column_linestyle`
    :   `unicode` 선 스타일의 열 그리기 스타일을 `single`이나 `double` 가운데 하나로 설정합니다.

    <a id="APP-PSQL-META-COMMAND-PSET-UNICODE-HEADER-LINESTYLE"></a>`unicode_header_linestyle`
    :   `unicode` 선 스타일의 헤더 그리기 스타일을 `single`이나 `double` 가운데 하나로 설정합니다.

    <a id="APP-PSQL-META-COMMAND-PSET-XHEADER-WIDTH"></a>`xheader_width`
    :   확장 출력의 헤더 최대 폭을 `full`(기본값), `column`, `page`, `integer value` 가운데 하나로 설정합니다.

        `full`: 확장 헤더를 자르지 않으며, 가장 넓은 출력 줄만큼 넓어집니다.

        `column`: 헤더 줄을 첫 번째 열의 폭으로 자릅니다.

        `page`: 헤더 줄을 터미널 폭으로 자릅니다.

        `integer value`: 헤더 줄의 정확한 최대 폭을 지정합니다.

    이러한 여러 형식이 어떻게 보이는지에 관한 예는 아래의 [예제](#APP-PSQL-EXAMPLES)에서 볼 수 있습니다.

    !!! tip "Tip"

        `\pset`에는 다양한 단축 명령이 있습니다. `\a`, `\C`, `\f`, `\H`, `\t`, `\T`, `\x`를 참고하세요.

<a id="APP-PSQL-META-COMMAND-QUIT"></a>`\q` 또는 `\quit`
:   psql 프로그램을 종료합니다. 스크립트 파일에서는 그 스크립트의 실행만 종료됩니다.

<a id="APP-PSQL-META-COMMAND-QECHO"></a>`\qecho text [ ... ]`
:   이 명령은 출력이 `\o`로 설정한 쿼리 출력 채널에 쓰인다는 점을 제외하면 `\echo`와 동일합니다.

<a id="APP-PSQL-META-COMMAND-RESET"></a>`\r` 또는 `\reset`
:   쿼리 버퍼를 재설정합니다(지웁니다).

<a id="APP-PSQL-META-COMMAND-RESTRICT"></a>`\restrict restrict_key`
:   제공된 키로 "제한된" 모드에 들어갑니다. 이 모드에서 허용되는 유일한 메타 명령은 제한된 모드를 종료하는 `\unrestrict`입니다. 키에는 영숫자 문자만 들어갈 수 있습니다.

    이 명령은 주로 pg_dump, pg_dumpall, pg_restore가 생성한 일반 텍스트 덤프에서 사용하기 위한 것이지만, 다른 곳에서도 유용할 수 있습니다.

<a id="APP-PSQL-META-COMMAND-S"></a>`\s [ filename ]`
:   psql의 명령줄 기록을 `filename`에 출력합니다. `filename`을 생략하면 기록은 표준 출력에 쓰입니다(적절하면 페이저를 사용함). psql을 Readline 지원 없이 빌드했으면 이 명령을 사용할 수 없습니다.

<a id="APP-PSQL-META-COMMAND-SET"></a>`\set [ name [ value [ ... ] ] ]`
:   psql 변수 `name`을 `value`로 설정하며, 값이 둘 이상 주어지면 모든 값을 연결한 것으로 설정합니다. 인수가 하나만 주어지면 변수는 빈 문자열 값으로 설정됩니다. 변수를 설정 해제하려면 `\unset` 명령을 사용하세요.

    인수가 없는 `\set`은 현재 설정된 모든 psql 변수의 이름과 값을 표시합니다.

    유효한 변수 이름에는 글자, 숫자, 밑줄이 들어갈 수 있습니다. 자세한 내용은 아래의 [변수](#APP-PSQL-VARIABLES)를 참고하세요. 변수 이름은 대소문자를 구분합니다.

    일부 변수는 psql의 동작을 제어하거나 연결 상태를 반영하도록 자동으로 설정된다는 점에서 특별합니다. 이 변수들은 아래의 [변수](#APP-PSQL-VARIABLES)에 문서화되어 있습니다.

    !!! note "Note"

        이 명령은 SQL 명령 [`SET`](sql-set.md)과 관련이 없습니다.

<a id="APP-PSQL-META-COMMAND-SETENV"></a>`\setenv name [ value ]`
:   환경 변수 `name`을 `value`로 설정하며, `value`를 제공하지 않으면 환경 변수를 설정 해제합니다. 예를 들면 다음과 같습니다.

    ```text
    testdb=> \setenv PAGER less
    testdb=> \setenv LESS -imx4F
    ```

<a id="APP-PSQL-META-COMMAND-SF"></a>`\sf[+] function_description`
:   이 명령은 이름을 지정한 함수나 프로시저의 정의를 `CREATE OR REPLACE FUNCTION`이나 `CREATE OR REPLACE PROCEDURE` 명령 형식으로 가져와 표시합니다. 정의는 `\o`로 설정한 현재 쿼리 출력 채널에 출력됩니다.

    대상 함수는 이름만으로, 또는 이름과 인수로(예: `foo(integer, text)`) 지정할 수 있습니다. 같은 이름의 함수가 둘 이상이면 인수 타입을 지정해야 합니다.

    명령 이름에 `+`를 덧붙이면 출력 줄에 번호가 매겨지며, 함수 본문의 첫 번째 줄이 1번 줄이 됩니다.

    대부분의 다른 메타 명령과 달리, 줄의 나머지 전체를 항상 `\sf`의 인수로 받아들이며, 인수에서 변수 보간과 백쿼트 확장을 수행하지 않습니다.

<a id="APP-PSQL-META-COMMAND-SV"></a>`\sv[+] view_name`
:   이 명령은 이름을 지정한 뷰의 정의를 `CREATE OR REPLACE VIEW` 명령 형식으로 가져와 표시합니다. 정의는 `\o`로 설정한 현재 쿼리 출력 채널에 출력됩니다.

    명령 이름에 `+`를 덧붙이면 출력 줄에 1부터 번호가 매겨집니다.

    대부분의 다른 메타 명령과 달리, 줄의 나머지 전체를 항상 `\sv`의 인수로 받아들이며, 인수에서 변수 보간과 백쿼트 확장을 수행하지 않습니다.

<a id="APP-PSQL-META-COMMAND-PIPELINE"></a>`\startpipeline`
`\sendpipeline`
`\syncpipeline`
`\endpipeline`
`\flushrequest`
`\flush`
`\getresults [ number_results ]`
:   이 명령 그룹은 SQL 문의 파이프라이닝을 구현합니다. 파이프라인은 `\startpipeline`으로 시작하고 `\endpipeline`으로 끝나야 합니다. 그 사이에 임의 개수의 `\syncpipeline` 명령이 있을 수 있으며, 이 명령은 진행 중인 파이프라인을 끝내거나 전송 버퍼를 비우지 않고 [동기화 메시지](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-EXT-QUERY)를 보냅니다. 파이프라인 모드에서는 이전 문의 결과를 기다리지 않고 문을 서버로 보냅니다. 자세한 내용은 [32.5절](https://www.postgresql.org/docs/19/libpq-pipeline-mode.html)을 참고하세요.

    파이프라인이 진행되는 동안 실행되는 모든 쿼리는 확장 쿼리 프로토콜을 사용합니다. 쿼리는 세미콜론으로 끝나면 파이프라인에 추가됩니다. 진행 중인 파이프라인에서 메타 명령 `\bind`, `\bind_named`, `\close_prepared`, `\parse`를 사용할 수 있습니다. 파이프라인이 진행되는 동안 `\sendpipeline`은 현재 쿼리 버퍼를 파이프라인에 추가합니다. `\g`, `\gx`, `\gdesc`와 같은 다른 메타 명령은 파이프라인 모드에서 허용되지 않습니다.

    `\flushrequest`는 파이프라인에 플러시 명령을 추가하여, 동기화를 보내거나 파이프라인을 끝내지 않고 `\getresults`로 결과를 읽을 수 있게 합니다. `\getresults`는 아직 보내지 않은 데이터를 자동으로 서버로 밀어 보냅니다. `\flush`를 사용하여 보내지 않은 데이터를 수동으로 밀어 보낼 수 있습니다.

    `\getresults`는 선택적 `number_results` 매개변수를 받습니다. 제공하면 보류 중인 결과 가운데 처음 `number_results`개만 읽습니다. 제공하지 않거나 `0`이면 보류 중인 모든 결과를 읽습니다.

    파이프라인 모드가 활성 상태이면 전용 프롬프트 변수를 사용하여 파이프라인 상태를 보고할 수 있습니다. 자세한 내용은 [`%P`](#APP-PSQL-PROMPTING-P-UC)를 참고하세요.

    `COPY`는 파이프라인 모드에서 지원되지 않습니다.

    예를 들면 다음과 같습니다.

    ```text
    \startpipeline
    SELECT * FROM pg_class;
    SELECT 1 \bind \sendpipeline
    \flushrequest
    \getresults
    \endpipeline
    ```

<a id="APP-PSQL-META-COMMAND-T-LC"></a>`\t`
:   출력 열 이름 제목과 행 수 바닥글의 표시를 전환합니다. 이 명령은 `\pset tuples_only`와 동등하며 편의를 위해 제공됩니다.

<a id="APP-PSQL-META-COMMAND-T-UC"></a>`\T table_options`
:   HTML 출력 형식에서 `table` 태그 안에 배치할 속성을 지정합니다. 이 명령은 `\pset tableattr table_options`와 동등합니다.

<a id="APP-PSQL-META-COMMAND-TIMING"></a>`\timing [ on | off ]`
:   매개변수가 있으면 각 SQL 문에 걸리는 시간의 표시를 켜거나 끕니다. 매개변수가 없으면 표시를 켜짐과 꺼짐 사이에서 전환합니다. 표시 단위는 밀리초입니다. 1초보다 긴 간격은 분:초 형식으로도 표시되며, 필요하면 시와 일 필드가 추가됩니다.

<a id="APP-PSQL-META-COMMAND-UNRESTRICT"></a>`\unrestrict restrict_key`
:   지정한 키가 제한된 모드에 들어갈 때 `\restrict`에 주어진 키와 일치하면 "제한된" 모드(즉, 다른 모든 메타 명령이 차단된 모드)를 종료합니다.

    이 명령은 주로 pg_dump, pg_dumpall, pg_restore가 생성한 일반 텍스트 덤프에서 사용하기 위한 것이지만, 다른 곳에서도 유용할 수 있습니다.

    대부분의 다른 메타 명령과 달리, 줄의 나머지 전체를 항상 `\unrestrict`의 인수로 받아들이며, 변수 보간과 백쿼트 확장을 수행하지 않습니다.

<a id="APP-PSQL-META-COMMAND-UNSET"></a>`\unset name`
:   psql 변수 `name`을 설정 해제(삭제)합니다.

    psql의 동작을 제어하는 대부분의 변수는 설정 해제할 수 없습니다. 대신 `\unset` 명령은 변수를 기본값으로 설정하는 것으로 해석됩니다. 아래의 [변수](#APP-PSQL-VARIABLES)를 참고하세요.

<a id="APP-PSQL-META-COMMAND-WRITE"></a>`\w` 또는 `\write filename`
`\w` 또는 `\write |command`
:   현재 쿼리 버퍼를 파일 `filename`에 쓰거나 셸 명령 `command`로 파이프합니다. 현재 쿼리 버퍼가 비어 있으면 가장 최근에 실행한 쿼리를 대신 씁니다.

    인수가 `|`로 시작하면 줄의 나머지 전체를 실행할 `command`로 받아들이며, 거기에서 변수 보간과 백쿼트 확장을 수행하지 않습니다. 줄의 나머지는 단순히 그대로 셸에 전달됩니다.

<a id="APP-PSQL-META-COMMAND-WARN"></a>`\warn text [ ... ]`
:   이 명령은 출력이 표준 출력이 아니라 psql의 표준 오류 채널에 쓰인다는 점을 제외하면 `\echo`와 동일합니다.

<a id="APP-PSQL-META-COMMAND-WATCH"></a>`\watch [ i[nterval]=seconds ] [ c[ount]=times ] [ m[in_rows]=rows ] [ seconds ]`
:   중단되거나, 쿼리가 실패하거나, 실행 횟수 제한(주어진 경우)에 도달하거나, 쿼리가 더 이상 최소 행 수를 반환하지 않을 때까지 (`\g`처럼) 현재 쿼리 버퍼를 반복하여 실행합니다. 실행 사이에 지정한 초(기본값 2) 동안 기다립니다. 기본 대기 시간은 변수 [`WATCH_INTERVAL`](#APP-PSQL-VARIABLES-WATCH-INTERVAL)로 변경할 수 있습니다. 하위 호환성을 위해 `seconds`는 `interval=` 접두사를 붙이거나 붙이지 않고 지정할 수 있습니다. 각 쿼리 결과는 `\pset title` 문자열(있는 경우), 쿼리 시작 시점의 시간, 지연 간격이 포함된 헤더와 함께 표시됩니다.

    현재 쿼리 버퍼가 비어 있으면 가장 최근에 보낸 쿼리가 대신 다시 실행됩니다.

<a id="APP-PSQL-META-COMMAND-X"></a>`\x [ on | off | auto ]`
:   확장 테이블 형식 모드를 설정하거나 전환합니다. 따라서 `\pset expanded`와 동등합니다.

<a id="APP-PSQL-META-COMMAND-Z"></a>`\z[Sx] [` [`pattern`](#APP-PSQL-PATTERNS)` ]`
:   테이블, 뷰, 시퀀스를 연결된 접근 권한과 함께 나열합니다. `pattern`을 지정하면 이름이 패턴과 일치하는 테이블, 뷰, 시퀀스만 나열합니다. 기본적으로 사용자가 만든 객체만 표시됩니다. 시스템 객체를 포함하려면 패턴이나 `S` 한정자를 지정하세요. 명령 이름에 `x`를 덧붙이면 결과가 확장 모드로 표시됩니다.

    이는 `\dp`("display privileges")의 별칭입니다.

<a id="APP-PSQL-META-COMMAND-EXCLAMATION-MARK"></a>`\! [ command ]`
:   인수가 없으면 하위 셸로 빠져나갑니다. 하위 셸이 종료되면 psql이 재개됩니다. 인수가 있으면 셸 명령 `command`를 실행합니다.

    대부분의 다른 메타 명령과 달리, 줄의 나머지 전체를 항상 `\!`의 인수로 받아들이며, 인수에서 변수 보간과 백쿼트 확장을 수행하지 않습니다. 줄의 나머지는 단순히 그대로 셸에 전달됩니다.

<a id="APP-PSQL-META-COMMAND-QUESTION-MARK"></a>`\? [ topic ]`
:   도움말 정보를 표시합니다. 선택적 `topic` 매개변수(기본값은 `commands`)는 psql의 어떤 부분을 설명할지 선택합니다. `commands`는 psql의 백슬래시 명령을 설명하고, `options`는 psql에 전달할 수 있는 명령줄 옵션을 설명하며, `variables`는 psql 구성 변수에 관한 도움말을 표시합니다.

<a id="APP-PSQL-META-COMMAND-SEMICOLON"></a>`\;`
:   백슬래시-세미콜론은 앞의 명령들과 같은 의미의 메타 명령이 아닙니다. 단순히 추가 처리 없이 쿼리 버퍼에 세미콜론을 추가하게 합니다.

    보통 psql은 현재 줄에 입력이 더 남아 있더라도 명령을 끝내는 세미콜론에 도달하는 즉시 SQL 명령을 서버로 보냅니다. 따라서 예를 들어 다음을 입력하면

    ```sql
    SELECT 1; SELECT 2; SELECT 3;
    ```

    세 개의 SQL 명령이 서버로 개별적으로 전송되며, 각 명령의 결과가 표시된 후 다음 명령으로 계속 진행합니다. 하지만 `\;`로 입력한 세미콜론은 명령 처리를 일으키지 않으므로, 그 앞의 명령과 뒤의 명령이 사실상 결합되어 하나의 요청으로 서버에 전송됩니다. 따라서 예를 들어 다음을 입력하면

    ```sql
    SELECT 1\; SELECT 2\; SELECT 3;
    ```

    백슬래시가 없는 세미콜론에 도달했을 때 세 개의 SQL 명령이 단일 요청으로 서버에 전송됩니다. 여러 트랜잭션으로 나누는 명시적 `BEGIN`/`COMMIT` 명령이 문자열에 포함되어 있지 않으면, 서버는 그러한 요청을 단일 트랜잭션으로 실행합니다. (서버가 다중 쿼리 문자열을 처리하는 방법에 관한 자세한 내용은 [54.2.2.1절](https://www.postgresql.org/docs/19/protocol-flow.html#PROTOCOL-FLOW-MULTI-STATEMENT)을 참고하세요.)

#### 패턴 {#APP-PSQL-PATTERNS}

다양한 `\d` 명령은 표시할 객체 이름을 지정하는 `pattern` 매개변수를 받습니다. 가장 단순한 경우 패턴은 객체의 정확한 이름일 뿐입니다. 패턴 안의 문자는 SQL 이름에서와 마찬가지로 보통 소문자로 변환됩니다. 예를 들어 `\dt FOO`는 `foo`라는 이름의 테이블을 표시합니다. SQL 이름에서와 마찬가지로 패턴을 큰따옴표로 둘러싸면 소문자로 변환되지 않습니다. 패턴에 실제 큰따옴표 문자를 포함해야 하면, 큰따옴표로 묶은 시퀀스 안에 큰따옴표를 두 번 쓰세요. 이 역시 SQL의 따옴표로 묶은 식별자에 대한 규칙과 일치합니다. 예를 들어 `\dt "FOO""BAR"`는 (`foo"bar`가 아니라) `FOO"BAR`라는 이름의 테이블을 표시합니다. SQL 이름에 대한 일반적인 규칙과 달리 패턴의 일부만 큰따옴표로 둘러쌀 수 있습니다. 예를 들어 `\dt FOO"FOO"BAR`는 `fooFOObar`라는 이름의 테이블을 표시합니다.

`pattern` 매개변수를 완전히 생략할 때마다 `\d` 명령은 현재 스키마 검색 경로에서 보이는 모든 객체를 표시합니다. 이는 패턴으로 `*`를 사용하는 것과 동등합니다. (객체가 들어 있는 스키마가 검색 경로에 있고, 같은 종류와 이름의 객체가 검색 경로의 더 앞에 나타나지 않으면 그 객체가 *보인다*고 합니다. 이는 명시적 스키마 한정 없이 이름으로 객체를 참조할 수 있다는 말과 동등합니다.) 가시성에 관계없이 데이터베이스의 모든 객체를 보려면 패턴으로 `*.*`를 사용하세요.

패턴 안에서 `*`는 (문자가 없는 경우를 포함하여) 모든 문자 시퀀스와 일치하고 `?`는 모든 단일 문자와 일치합니다. (이 표기법은 Unix 셸 파일 이름 패턴과 비슷합니다.) 예를 들어 `\dt int*`는 이름이 `int`로 시작하는 테이블을 표시합니다. 하지만 큰따옴표 안에서 `*`와 `?`는 이런 특별한 의미를 잃고 그대로 일치합니다.

점(`.`)이 들어 있는 릴레이션 패턴은 스키마 이름 패턴과 그 뒤에 오는 객체 이름 패턴으로 해석됩니다. 예를 들어 `\dt foo*.*bar*`는 스키마 이름이 `foo`로 시작하는 스키마에 있는, 테이블 이름에 `bar`가 포함된 모든 테이블을 표시합니다. 점이 나타나지 않으면 패턴은 현재 스키마 검색 경로에서 보이는 객체와만 일치합니다. 이 경우에도 큰따옴표 안의 점은 특별한 의미를 잃고 그대로 일치합니다. 점(`.`)이 두 개 들어 있는 릴레이션 패턴은 데이터베이스 이름, 스키마 이름 패턴, 객체 이름 패턴의 순서로 해석됩니다. 데이터베이스 이름 부분은 패턴으로 취급되지 않으며 현재 연결된 데이터베이스의 이름과 일치해야 합니다. 그러지 않으면 오류가 발생합니다.

점(`.`)이 들어 있는 스키마 패턴은 데이터베이스 이름과 그 뒤에 오는 스키마 이름 패턴으로 해석됩니다. 예를 들어 `\dn mydb.*foo*`는 스키마 이름에 `foo`가 포함된 모든 스키마를 표시합니다. 데이터베이스 이름 부분은 패턴으로 취급되지 않으며 현재 연결된 데이터베이스의 이름과 일치해야 합니다. 그러지 않으면 오류가 발생합니다.

고급 사용자는 모든 숫자와 일치하는 `[0-9]`와 같은 문자 클래스 등 정규 표현식 표기법을 사용할 수 있습니다. 모든 정규 표현식 특수 문자는 [9.7.3.2절](functions-matching.md#POSIX-SYNTAX-DETAILS)에 명시된 대로 작동합니다. 단, `.`는 위에서 언급한 것처럼 구분자로 받아들여지고, `*`는 정규 표현식 표기 `.*`로 변환되고, `?`는 `.`로 변환되고, `$`는 그대로 일치합니다. 필요하면 `.` 대신 `?`, `R*` 대신 `(R+|)`, `R?` 대신 `(R|)`를 써서 이 패턴 문자들을 흉내 낼 수 있습니다. 정규 표현식의 일반적인 해석과 달리 패턴은 전체 이름과 일치해야 하므로 정규 표현식 문자로서 `$`는 필요하지 않습니다(즉, 패턴에 `$`가 자동으로 덧붙습니다). 패턴이 고정되지 않게 하려면 시작이나 끝에 `*`를 쓰세요. 큰따옴표 안에서는 모든 정규 표현식 특수 문자가 특별한 의미를 잃고 그대로 일치한다는 점에 유의하세요. 또한 연산자 이름 패턴(즉, `\do`의 인수)에서는 정규 표현식 특수 문자가 그대로 일치합니다.

### 고급 기능

#### 변수 {#APP-PSQL-VARIABLES}

psql은 일반적인 Unix 명령 셸과 비슷한 변수 치환 기능을 제공합니다. 변수는 단순히 이름/값 쌍이며, 값은 임의 길이의 모든 문자열일 수 있습니다. 이름은 글자(라틴 문자가 아닌 글자 포함), 숫자, 밑줄로 구성되어야 합니다.

변수를 설정하려면 psql 메타 명령 `\set`을 사용하세요. 예를 들어 다음은

```text
testdb=> \set foo bar
```

변수 `foo`를 값 `bar`로 설정합니다. 변수의 내용을 가져오려면 이름 앞에 콜론을 붙이세요. 예를 들면 다음과 같습니다.

```text
testdb=> \echo :foo
bar
```

이는 일반 SQL 명령과 메타 명령에서 모두 작동합니다. 자세한 내용은 아래의 [SQL 보간](#APP-PSQL-INTERPOLATION)에 있습니다.

두 번째 인수 없이 `\set`을 호출하면 변수는 빈 문자열 값으로 설정됩니다. 변수를 설정 해제(즉, 삭제)하려면 `\unset` 명령을 사용하세요. 모든 변수의 값을 표시하려면 인수 없이 `\set`을 호출하세요.

!!! note "Note"

    `\set`의 인수에는 다른 명령과 같은 치환 규칙이 적용됩니다. 따라서 `\set :foo 'something'`과 같은 흥미로운 참조를 구성하여 각각 Perl이나 PHP로 유명한 "소프트 링크"나 "가변 변수"를 얻을 수 있습니다. 불행히도(아니면 다행히도?) 이 구문으로 유용한 일을 할 방법은 없습니다. 반면 `\set bar :foo`는 변수를 복사하는 완전히 유효한 방법입니다.

이 변수들 가운데 다수는 psql이 특별하게 취급합니다. 이들은 변수의 값을 변경하여 실행 시간에 변경할 수 있는 특정 옵션 설정을 나타내거나, 경우에 따라 psql의 변경 가능한 상태를 나타냅니다. 관례상 특별하게 취급되는 모든 변수의 이름은 ASCII 대문자(그리고 경우에 따라 숫자와 밑줄)로만 구성됩니다. 향후 최대한의 호환성을 보장하려면 자체 목적으로 그러한 변수 이름을 사용하지 마세요.

psql의 동작을 제어하는 변수는 일반적으로 설정 해제하거나 유효하지 않은 값으로 설정할 수 없습니다. `\unset` 명령은 허용되지만 변수를 기본값으로 설정하는 것으로 해석됩니다. 두 번째 인수가 없는 `\set` 명령은 `on` 값을 받아들이는 제어 변수의 경우 변수를 그 값으로 설정하는 것으로 해석되고, 다른 변수의 경우 거부됩니다. 또한 `on`과 `off` 값을 받아들이는 제어 변수는 `true`와 `false` 같은 불리언 값의 다른 일반적인 표기도 받아들입니다.

특별하게 취급되는 변수는 다음과 같습니다.

<a id="APP-PSQL-VARIABLES-AUTOCOMMIT"></a>`AUTOCOMMIT`
:   `on`(기본값)이면 각 SQL 명령은 성공적으로 완료될 때 자동으로 커밋됩니다. 이 모드에서 커밋을 미루려면 `BEGIN`이나 `START TRANSACTION` SQL 명령을 입력해야 합니다. `off`이거나 설정되어 있지 않으면 `COMMIT`이나 `END`를 명시적으로 실행할 때까지 SQL 명령이 커밋되지 않습니다. 자동 커밋 꺼짐 모드는 아직 트랜잭션 블록 안에 있지 않은 명령 가운데, 그 자체가 `BEGIN`이나 다른 트랜잭션 제어 명령이 아니고 트랜잭션 블록 안에서 실행할 수 없는 명령(예: `VACUUM`)도 아닌 명령의 바로 앞에 암시적 `BEGIN`을 대신 실행하는 방식으로 작동합니다.

    !!! note "Note"

        자동 커밋 꺼짐 모드에서는 `ABORT`나 `ROLLBACK`을 입력하여 실패한 트랜잭션을 명시적으로 포기해야 합니다. 또한 커밋하지 않고 세션을 종료하면 작업 내용을 잃게 된다는 점도 명심하세요.

    !!! note "Note"

        자동 커밋 켜짐 모드는 PostgreSQL의 전통적인 동작이지만, 자동 커밋 꺼짐이 SQL 규격에 더 가깝습니다. 자동 커밋 꺼짐을 선호하면 시스템 전체 `psqlrc` 파일이나 `~/.psqlrc` 파일에서 설정하는 것이 좋습니다.

<a id="APP-PSQL-VARIABLES-COMP-KEYWORD-CASE"></a>`COMP_KEYWORD_CASE`
:   SQL 키워드를 완성할 때 사용할 대소문자를 결정합니다. `lower`나 `upper`로 설정하면 완성된 단어는 각각 소문자나 대문자가 됩니다. `preserve-lower`나 `preserve-upper`(기본값)로 설정하면 완성된 단어는 이미 입력한 단어의 대소문자를 따르지만, 아무것도 입력하지 않고 완성하는 단어는 각각 소문자나 대문자가 됩니다.

<a id="APP-PSQL-VARIABLES-DBNAME"></a>`DBNAME`
:   현재 연결된 데이터베이스의 이름입니다. 데이터베이스에 연결할 때마다(프로그램 시작 포함) 설정되지만, 변경하거나 설정 해제할 수 있습니다.

<a id="APP-PSQL-VARIABLES-ECHO"></a>`ECHO`
:   `all`로 설정하면 비어 있지 않은 모든 입력 줄을 읽는 대로 표준 출력에 출력합니다. (대화식으로 읽은 줄에는 적용되지 않습니다.) 프로그램을 시작할 때 이 동작을 선택하려면 스위치 `-a`를 사용하세요. `queries`로 설정하면 psql은 각 쿼리를 서버로 보낼 때 표준 출력에 출력합니다. 이 동작을 선택하는 스위치는 `-e`입니다. `errors`로 설정하면 실패한 쿼리만 표준 오류 출력에 표시합니다. 이 동작의 스위치는 `-b`입니다. `none`(기본값)으로 설정하면 쿼리를 표시하지 않습니다.

<a id="APP-PSQL-VARIABLES-ECHO-HIDDEN"></a>`ECHO_HIDDEN`
:   이 변수를 `on`으로 설정하면 백슬래시 명령이 데이터베이스를 쿼리할 때 쿼리를 먼저 표시합니다. 이 기능은 PostgreSQL의 내부를 살펴보고 자체 프로그램에서 비슷한 기능을 제공하는 데 도움이 됩니다. (프로그램을 시작할 때 이 동작을 선택하려면 스위치 `-E`를 사용하세요.) 이 변수를 `noexec` 값으로 설정하면 쿼리를 표시하기만 하고 실제로 서버로 보내 실행하지는 않습니다. 기본값은 `off`입니다.

<a id="APP-PSQL-VARIABLES-ENCODING"></a>`ENCODING`
:   현재 클라이언트 문자 집합 인코딩입니다. 데이터베이스에 연결할 때마다(프로그램 시작 포함), 그리고 `\encoding`으로 인코딩을 변경할 때 설정되지만, 변경하거나 설정 해제할 수 있습니다.

<a id="APP-PSQL-VARIABLES-ERROR"></a>`ERROR`
:   마지막 SQL 쿼리가 실패했으면 `true`, 성공했으면 `false`입니다. `SQLSTATE`도 참고하세요.

<a id="APP-PSQL-VARIABLES-FETCH-COUNT"></a>`FETCH_COUNT`
:   이 변수를 0보다 큰 정수 값으로 설정하면, 표시하기 전에 전체 결과 집합을 모으는 기본 동작 대신 `SELECT` 쿼리의 결과를 그만큼의 행 그룹으로 가져와 표시합니다. 따라서 결과 집합의 크기에 관계없이 제한된 양의 메모리만 사용됩니다. 이 기능을 활성화할 때는 100에서 1000까지의 설정을 흔히 사용합니다. 이 기능을 사용하면 이미 일부 행을 표시한 후에 쿼리가 실패할 수 있다는 점을 명심하세요.

    !!! tip "Tip"

        이 기능과 함께 어떤 출력 형식이든 사용할 수 있지만, 기본 `aligned` 형식은 `FETCH_COUNT`개 행의 각 그룹이 따로 형식화되어 행 그룹마다 열 폭이 달라지므로 보기 좋지 않은 경향이 있습니다. 다른 출력 형식이 더 잘 작동합니다.

<a id="APP-PSQL-VARIABLES-HIDE-TABLEAM"></a>`HIDE_TABLEAM`
:   이 변수를 `true`로 설정하면 테이블의 접근 메서드 세부 정보를 표시하지 않습니다. 이는 주로 회귀 테스트에 유용합니다.

<a id="APP-PSQL-VARIABLES-HIDE-TOAST-COMPRESSION"></a>`HIDE_TOAST_COMPRESSION`
:   이 변수를 `true`로 설정하면 열 압축 방법 세부 정보를 표시하지 않습니다. 이는 주로 회귀 테스트에 유용합니다.

<a id="APP-PSQL-VARIABLES-HISTCONTROL"></a>`HISTCONTROL`
:   이 변수를 `ignorespace`로 설정하면 공백으로 시작하는 줄을 기록 목록에 입력하지 않습니다. `ignoredups` 값으로 설정하면 이전 기록 줄과 일치하는 줄을 입력하지 않습니다. `ignoreboth` 값은 두 옵션을 결합합니다. `none`(기본값)으로 설정하면 대화형 모드에서 읽은 모든 줄을 기록 목록에 저장합니다.

    !!! note "Note"

        이 기능은 뻔뻔하게도 Bash에서 베낀 것입니다.

<a id="APP-PSQL-VARIABLES-HISTFILE"></a>`HISTFILE`
:   기록 목록을 저장하는 데 사용할 파일 이름입니다. 설정되어 있지 않으면 파일 이름은 `PSQL_HISTORY` 환경 변수에서 가져옵니다. 이것도 설정되어 있지 않으면 기본값은 `~/.psql_history`이고, Windows에서는 `%APPDATA%\postgresql\psql_history`입니다. 예를 들어 다음을

    ```text
    \set HISTFILE ~/.psql_history-:DBNAME
    ```

    `~/.psqlrc`에 넣으면 psql은 각 데이터베이스마다 별도의 기록을 유지합니다.

    !!! note "Note"

        이 기능은 뻔뻔하게도 Bash에서 베낀 것입니다.

<a id="APP-PSQL-VARIABLES-HISTSIZE"></a>`HISTSIZE`
:   명령 기록에 저장할 최대 명령 수입니다(기본값 500). 음수 값으로 설정하면 제한이 적용되지 않습니다.

    !!! note "Note"

        이 기능은 뻔뻔하게도 Bash에서 베낀 것입니다.

<a id="APP-PSQL-VARIABLES-HOST"></a>`HOST`
:   현재 연결된 데이터베이스 서버 호스트입니다. 데이터베이스에 연결할 때마다(프로그램 시작 포함) 설정되지만, 변경하거나 설정 해제할 수 있습니다.

<a id="APP-PSQL-VARIABLES-IGNOREEOF"></a>`IGNOREEOF`
:   1 이하로 설정하면 psql의 대화형 세션에 EOF 문자(보통 Control+D)를 보낼 때 애플리케이션이 종료됩니다. 더 큰 숫자 값으로 설정하면 대화형 세션을 종료하기 위해 그 수만큼 연속으로 EOF 문자를 입력해야 합니다. 변수를 숫자가 아닌 값으로 설정하면 10으로 해석됩니다. 기본값은 0입니다.

    !!! note "Note"

        이 기능은 뻔뻔하게도 Bash에서 베낀 것입니다.

<a id="APP-PSQL-VARIABLES-LASTOID"></a>`LASTOID`
:   `INSERT`나 `\lo_import` 명령에서 반환된, 마지막으로 영향을 받은 OID의 값입니다. 이 변수는 다음 SQL 명령의 결과가 표시된 후까지만 유효하다고 보장됩니다. 버전 12부터 PostgreSQL 서버는 OID 시스템 열을 더 이상 지원하지 않으므로, 그러한 서버를 대상으로 할 때 `INSERT` 후의 LASTOID는 항상 0입니다.

<a id="APP-PSQL-VARIABLES-LAST-ERROR-MESSAGE"></a>`LAST_ERROR_MESSAGE`
`LAST_ERROR_SQLSTATE`
:   현재 psql 세션에서 가장 최근에 실패한 쿼리의 기본 오류 메시지와 연결된 SQLSTATE 코드이며, 현재 세션에서 오류가 발생하지 않았으면 빈 문자열과 `00000`입니다.

<a id="APP-PSQL-VARIABLES-ON-ERROR-ROLLBACK"></a>`ON_ERROR_ROLLBACK`
:   `on`으로 설정하면, 트랜잭션 블록의 문이 오류를 생성할 때 오류가 무시되고 트랜잭션이 계속됩니다. `interactive`로 설정하면 그러한 오류는 대화형 세션에서만 무시되고 스크립트 파일을 읽을 때는 무시되지 않습니다. `off`(기본값)로 설정하면 트랜잭션 블록에서 오류를 생성하는 문은 전체 트랜잭션을 중단시킵니다. 오류 롤백 모드는 트랜잭션 블록 안에 있는 각 명령 바로 앞에 암시적 `SAVEPOINT`를 대신 실행한 다음, 명령이 실패하면 세이브포인트로 롤백하는 방식으로 작동합니다.

<a id="APP-PSQL-VARIABLES-ON-ERROR-STOP"></a>`ON_ERROR_STOP`
:   기본적으로 명령 처리는 오류가 발생한 후에도 계속됩니다. 이 변수를 `on`으로 설정하면 대신 처리가 즉시 중지됩니다. 대화형 모드에서 psql은 명령 프롬프트로 돌아가고, 그러지 않으면 psql은 오류 코드 3을 반환하며 종료합니다. 이는 오류 코드 1로 보고되는 치명적 오류 상태와 이 경우를 구별하기 위한 것입니다. 어느 경우든 현재 실행 중인 모든 스크립트(최상위 스크립트가 있으면 그 스크립트와 그 스크립트가 호출했을 수 있는 다른 스크립트)가 즉시 종료됩니다. 최상위 명령 문자열에 여러 SQL 명령이 들어 있었으면 현재 명령에서 처리가 중지됩니다.

<a id="APP-PSQL-VARIABLES-PIPELINE-COMMAND-COUNT"></a>`PIPELINE_COMMAND_COUNT`
:   진행 중인 파이프라인의 큐에 있는 명령의 수입니다.

<a id="APP-PSQL-VARIABLES-PIPELINE-RESULT-COUNT"></a>`PIPELINE_RESULT_COUNT`
:   진행 중인 파이프라인의 명령 가운데 뒤에 `\flushrequest`나 `\syncpipeline`이 와서 서버가 결과를 보내도록 강제된 명령의 수입니다. 이 결과는 `\getresults`로 가져올 수 있습니다.

<a id="APP-PSQL-VARIABLES-PIPELINE-SYNC-COUNT"></a>`PIPELINE_SYNC_COUNT`
:   진행 중인 파이프라인의 큐에 있는 동기화 메시지의 수입니다.

<a id="APP-PSQL-VARIABLES-PORT"></a>`PORT`
:   현재 연결된 데이터베이스 서버 포트입니다. 데이터베이스에 연결할 때마다(프로그램 시작 포함) 설정되지만, 변경하거나 설정 해제할 수 있습니다.

<a id="APP-PSQL-VARIABLES-PROMPT"></a>`PROMPT1`
`PROMPT2`
`PROMPT3`
:   psql이 표시하는 프롬프트의 모양을 지정합니다. 아래의 [프롬프트](#APP-PSQL-PROMPTING)를 참고하세요.

<a id="APP-PSQL-VARIABLES-QUIET"></a>`QUIET`
:   이 변수를 `on`으로 설정하는 것은 명령줄 옵션 `-q`와 동등합니다. 대화형 모드에서는 그다지 유용하지 않을 것입니다.

<a id="APP-PSQL-VARIABLES-ROW-COUNT"></a>`ROW_COUNT`
:   마지막 SQL 쿼리가 반환하거나 영향을 준 행의 수이며, 쿼리가 실패했거나 행 수를 보고하지 않았으면 0입니다.

<a id="APP-PSQL-VARIABLES-SERVER-VERSION-NAME"></a>`SERVER_VERSION_NAME`
`SERVER_VERSION_NUM`
:   문자열로 된 서버의 버전 번호(예: `9.6.2`, `10.1`, `11beta1`)와 숫자 형식으로 된 버전 번호(예: `90602`, `100001`)입니다. 데이터베이스에 연결할 때마다(프로그램 시작 포함) 설정되지만, 변경하거나 설정 해제할 수 있습니다.

<a id="APP-PSQL-VARIABLES-SERVICE"></a>`SERVICE`
:   해당하는 경우 서비스 이름입니다.

<a id="APP-PSQL-VARIABLES-SHELL-ERROR"></a>`SHELL_ERROR`
:   마지막 셸 명령이 실패했으면 `true`, 성공했으면 `false`입니다. 이는 백쿼트(`` ` ``) 확장과 `\!`, `\g`, `\o`, `\w`, `\copy` 메타 명령을 통해 호출된 셸 명령에 적용됩니다. `\o`의 경우 이 변수는 다음 `\o` 명령으로 출력 파이프가 닫힐 때 갱신된다는 점에 유의하세요. `SHELL_EXIT_CODE`도 참고하세요.

<a id="APP-PSQL-VARIABLES-SHELL-EXIT-CODE"></a>`SHELL_EXIT_CODE`
:   마지막 셸 명령이 반환한 종료 상태입니다. 0~127은 프로그램 종료 코드를 나타내고, 128~255는 시그널에 의한 종료를 나타내며, -1은 프로그램을 시작하지 못했거나 종료 상태를 수집하지 못했음을 나타냅니다. 이는 백쿼트(`` ` ``) 확장과 `\!`, `\g`, `\o`, `\w`, `\copy` 메타 명령을 통해 호출된 셸 명령에 적용됩니다. `\o`의 경우 이 변수는 다음 `\o` 명령으로 출력 파이프가 닫힐 때 갱신된다는 점에 유의하세요. `SHELL_ERROR`도 참고하세요.

<a id="APP-PSQL-VARIABLES-SHOW-ALL-RESULTS"></a>`SHOW_ALL_RESULTS`
:   이 변수를 `off`로 설정하면 결합된 쿼리(`\;`)의 모든 결과 대신 마지막 결과만 표시됩니다. 기본값은 `on`입니다. off 동작은 이전 버전의 psql과의 호환성을 위한 것입니다.

<a id="APP-PSQL-VARIABLES-SHOW-CONTEXT"></a>`SHOW_CONTEXT`
:   이 변수를 `never`, `errors`, `always` 값으로 설정하여 서버의 메시지에 `CONTEXT` 필드를 표시할지 제어할 수 있습니다. 기본값은 `errors`입니다(컨텍스트가 오류 메시지에는 표시되지만 알림이나 경고 메시지에는 표시되지 않음을 의미함). 이 설정은 `VERBOSITY`가 `terse`나 `sqlstate`로 설정되어 있으면 효과가 없습니다. (방금 받은 오류의 자세한 버전이 필요할 때 사용하는 `\errverbose`도 참고하세요.)

<a id="APP-PSQL-VARIABLES-SINGLELINE"></a>`SINGLELINE`
:   이 변수를 `on`으로 설정하는 것은 명령줄 옵션 `-S`와 동등합니다.

<a id="APP-PSQL-VARIABLES-SINGLESTEP"></a>`SINGLESTEP`
:   이 변수를 `on`으로 설정하는 것은 명령줄 옵션 `-s`와 동등합니다.

<a id="APP-PSQL-VARIABLES-SQLSTATE"></a>`SQLSTATE`
:   마지막 SQL 쿼리의 실패와 연결된 오류 코드([부록 A](https://www.postgresql.org/docs/19/errcodes-appendix.html) 참고)이며, 성공했으면 `00000`입니다.

<a id="APP-PSQL-VARIABLES-USER"></a>`USER`
:   현재 연결에 사용 중인 데이터베이스 사용자입니다. 데이터베이스에 연결할 때마다(프로그램 시작 포함) 설정되지만, 변경하거나 설정 해제할 수 있습니다.

<a id="APP-PSQL-VARIABLES-VERBOSITY"></a>`VERBOSITY`
:   이 변수를 `default`, `verbose`, `terse`, `sqlstate` 값으로 설정하여 오류 보고의 상세도를 제어할 수 있습니다. (방금 받은 오류의 자세한 버전이 필요할 때 사용하는 `\errverbose`도 참고하세요.)

<a id="APP-PSQL-VARIABLES-VERSION"></a>`VERSION`
`VERSION_NAME`
`VERSION_NUM`
:   이 변수들은 프로그램을 시작할 때 psql의 버전을 반영하도록 설정되며, 각각 자세한 문자열, 짧은 문자열(예: `9.6.2`, `10.1`, `11beta1`), 숫자(예: `90602`, `100001`)입니다. 변경하거나 설정 해제할 수 있습니다.

<a id="APP-PSQL-VARIABLES-WATCH-INTERVAL"></a>`WATCH_INTERVAL`
:   이 변수는 `\watch`가 쿼리 실행 사이에 기다리는 기본 간격을 초 단위로 설정합니다. 기본값은 2초입니다. 명령에 간격을 지정하면 이 변수를 재정의합니다.

#### SQL 보간 {#APP-PSQL-INTERPOLATION}

psql 변수의 핵심 기능은 변수를 메타 명령의 인수뿐만 아니라 일반 SQL 문에도 치환("보간")할 수 있다는 것입니다. 또한 psql은 SQL 리터럴과 식별자로 사용되는 변수 값이 올바르게 인용되도록 하는 기능을 제공합니다. 인용 없이 값을 보간하는 구문은 변수 이름 앞에 콜론(`:`)을 붙이는 것입니다. 예를 들어 다음은

```text
testdb=> \set foo 'my_table'
testdb=> SELECT * FROM :foo;
```

테이블 `my_table`을 쿼리합니다. 이는 안전하지 않을 수 있다는 점에 유의하세요. 변수의 값이 그대로 복사되므로 짝이 맞지 않는 따옴표나 심지어 백슬래시 명령이 들어 있을 수도 있습니다. 값을 넣는 곳에서 값이 의미가 통하는지 확인해야 합니다.

값을 SQL 리터럴이나 식별자로 사용할 때는 인용되도록 하는 것이 가장 안전합니다. 변수의 값을 SQL 리터럴로 인용하려면 콜론을 쓰고 그 뒤에 작은따옴표로 묶은 변수 이름을 쓰세요. 값을 SQL 식별자로 인용하려면 콜론을 쓰고 그 뒤에 큰따옴표로 묶은 변수 이름을 쓰세요. 이 구문들은 변수 값 안에 포함된 따옴표와 다른 특수 문자를 올바르게 처리합니다. 앞의 예제는 다음과 같이 쓰는 것이 더 안전합니다.

```text
testdb=> \set foo 'my_table'
testdb=> SELECT * FROM :"foo";
```

인용된 SQL 리터럴과 식별자 안에서는 변수 보간이 수행되지 않습니다. 따라서 `':foo'`와 같은 구문으로는 변수의 값에서 인용된 리터럴을 생성할 수 없습니다(그리고 작동한다고 해도 값에 포함된 따옴표를 올바르게 처리하지 못하므로 안전하지 않을 것입니다).

이 메커니즘을 사용하는 한 가지 예는 파일의 내용을 테이블 열에 복사하는 것입니다. 먼저 파일을 변수에 로드한 다음 변수의 값을 인용된 문자열로 보간합니다.

```text
testdb=> \set content `cat my_file.txt`
testdb=> INSERT INTO my_table VALUES (:'content');
```

(`my_file.txt`에 NUL 바이트가 들어 있으면 이 방법도 여전히 작동하지 않는다는 점에 유의하세요. psql은 변수 값에 포함된 NUL 바이트를 지원하지 않습니다.)

콜론은 SQL 명령에 적법하게 나타날 수 있으므로, 보간 시도로 보이는 것(즉, `:name`, `:'name'`, `:"name"`)은 이름을 지정한 변수가 현재 설정되어 있지 않은 한 교체되지 않습니다. 어떤 경우든 콜론을 백슬래시로 이스케이프하여 치환되지 않게 할 수 있습니다.

`:{?name}` 특수 구문은 변수가 존재하는지에 따라 TRUE나 FALSE를 반환하므로, 콜론을 백슬래시로 이스케이프하지 않는 한 항상 치환됩니다.

변수에 대한 콜론 구문은 ECPG와 같은 내장 쿼리 언어를 위한 표준 SQL입니다. 배열 슬라이스와 타입 캐스트에 대한 콜론 구문은 PostgreSQL 확장이며, 표준 사용법과 충돌할 때가 있습니다. 변수의 값을 SQL 리터럴이나 식별자로 이스케이프하는 콜론-따옴표 구문은 psql 확장입니다.

#### 프롬프트 {#APP-PSQL-PROMPTING}

psql이 표시하는 프롬프트는 원하는 대로 사용자 지정할 수 있습니다. 세 변수 `PROMPT1`, `PROMPT2`, `PROMPT3`에는 프롬프트의 모양을 설명하는 문자열과 특수 이스케이프 시퀀스가 들어 있습니다. 프롬프트 1은 psql이 새 명령을 요청할 때 표시되는 일반 프롬프트입니다. 프롬프트 2는 명령을 입력하는 동안 입력이 더 필요할 때, 예를 들어 명령이 세미콜론으로 끝나지 않았거나 따옴표가 닫히지 않았을 때 표시됩니다. 프롬프트 3은 SQL `COPY FROM STDIN` 명령을 실행하고 있고 터미널에서 행 값을 입력해야 할 때 표시됩니다.

선택된 프롬프트 변수의 값은 백분율 기호(`%`)를 만나는 경우를 제외하고 그대로 출력됩니다. 다음 문자에 따라 특정 다른 텍스트가 대신 치환됩니다. 정의된 치환은 다음과 같습니다.

<a id="APP-PSQL-PROMPTING-M-UC"></a>`%M`
:   데이터베이스 서버의 전체 호스트 이름(도메인 이름 포함)입니다. Unix 도메인 소켓을 통한 연결이면 `[local]`이고, Unix 도메인 소켓이 컴파일할 때 정한 기본 위치에 있지 않으면 `[local:/dir/name]`입니다.

<a id="APP-PSQL-PROMPTING-M-LC"></a>`%m`
:   첫 번째 점에서 자른 데이터베이스 서버의 호스트 이름이며, Unix 도메인 소켓을 통한 연결이면 `[local]`입니다.

<a id="APP-PSQL-PROMPTING-GT"></a>`%>`
:   데이터베이스 서버가 수신 대기하는 포트 번호입니다.

<a id="APP-PSQL-PROMPTING-N"></a>`%n`
:   데이터베이스 세션 사용자 이름입니다. (`SET SESSION AUTHORIZATION` 명령의 결과로 데이터베이스 세션 중에 이 값의 확장이 바뀔 수 있습니다.)

<a id="APP-PSQL-PROMPTING-S"></a>`%S`
:   [search_path](runtime-config-client.md#GUC-SEARCH-PATH)의 현재 값이며, PostgreSQL 17 이전을 실행하는 서버에 연결되어 있으면 `?`입니다.

<a id="APP-PSQL-PROMPTING-S"></a>`%s`
:   서비스의 이름입니다.

<a id="APP-PSQL-PROMPTING-SLASH"></a>`%/`
:   현재 데이터베이스의 이름입니다.

<a id="APP-PSQL-PROMPTING-TILDE"></a>`%~`
:   `%/`와 비슷하지만, 데이터베이스가 기본 데이터베이스이면 출력은 `~`(물결표)입니다.

<a id="APP-PSQL-PROMPTING-NUMBERSIGN"></a>`%#`
:   세션 사용자가 데이터베이스 슈퍼유저이면 `#`이고, 그러지 않으면 `>`입니다. (`SET SESSION AUTHORIZATION` 명령의 결과로 데이터베이스 세션 중에 이 값의 확장이 바뀔 수 있습니다.)

<a id="APP-PSQL-PROMPTING-P"></a>`%p`
:   현재 연결된 백엔드의 프로세스 ID입니다.

<a id="APP-PSQL-PROMPTING-P-UC"></a>`%P`
:   파이프라인 상태입니다. 파이프라인 안에 있지 않으면 `off`, 진행 중인 파이프라인 안에 있으면 `on`, 중단된 파이프라인 안에 있으면 `abort`입니다.

<a id="APP-PSQL-PROMPTING-R"></a>`%R`
:   프롬프트 1에서는 보통 `=`이지만, 세션이 조건부 블록의 비활성 분기에 있으면 `@`, 단일 줄 모드이면 `^`, 세션이 데이터베이스에서 연결 해제되어 있으면(`\connect`가 실패하면 발생할 수 있음) `!`입니다. 프롬프트 2에서 `%R`은 psql이 입력을 더 기다리는 이유에 따라 다른 문자로 교체됩니다. 명령이 단순히 아직 끝나지 않았으면 `-`이지만, 끝나지 않은 `/* ... */` 주석이 있으면 `*`, 끝나지 않은 따옴표로 묶은 문자열이 있으면 작은따옴표, 끝나지 않은 따옴표로 묶은 식별자가 있으면 큰따옴표, 끝나지 않은 달러 인용 문자열이 있으면 달러 기호, 짝이 맞지 않는 왼쪽 괄호가 있으면 `(`입니다. 프롬프트 3에서 `%R`은 아무것도 생성하지 않습니다.

<a id="APP-PSQL-PROMPTING-I"></a>`%i`
:   연결된 서버가 핫 스탠바이 모드로 실행되고 있는지 나타냅니다. 서버가 현재 핫 스탠바이 상태이고 [in_hot_standby](runtime-config-preset.md#GUC-IN-HOT-STANDBY)를 `on`으로 보고하면 값은 `standby`로 표시되고, 그러지 않으면 `primary`로 표시됩니다. 이는 여러 서버에 연결할 때 각 연결의 역할을 빠르게 확인하는 데 유용합니다. PostgreSQL 13 이전을 실행하는 서버에 연결되어 있으면 `?` 값이 표시됩니다.

<a id="APP-PSQL-PROMPTING-X"></a>`%x`
:   트랜잭션 상태입니다. 트랜잭션 블록 안에 있지 않으면 빈 문자열, 트랜잭션 블록 안에 있으면 `*`, 실패한 트랜잭션 블록 안에 있으면 `!`, 트랜잭션 상태를 확정할 수 없으면(예: 연결이 없는 경우) `?`입니다.

<a id="APP-PSQL-PROMPTING-L"></a>`%l`
:   현재 문 안의 줄 번호이며 `1`부터 시작합니다.

<a id="APP-PSQL-PROMPTING-DIGITS"></a>`%digits`
:   지정한 8진수 코드의 문자로 치환됩니다.

<a id="APP-PSQL-PROMPTING-NAME"></a>`%:name:`
:   psql 변수 `name`의 값입니다. 자세한 내용은 위의 [변수](#APP-PSQL-VARIABLES)를 참고하세요.

<a id="APP-PSQL-PROMPTING-COMMAND"></a>`` %`command` ``
:   일반적인 "백틱" 치환과 비슷한, `command`의 출력입니다.

<a id="APP-PSQL-PROMPTING-SQUARE-BRACKETS"></a>`%[` ... `%]`
:   프롬프트에는 예를 들어 프롬프트 텍스트의 색상, 배경, 스타일을 변경하거나 터미널 창의 제목을 변경하는 터미널 제어 문자가 들어갈 수 있습니다. Readline의 줄 편집 기능이 올바르게 작동하려면 이러한 출력되지 않는 제어 문자를 `%[`와 `%]`로 둘러싸서 보이지 않는 것으로 지정해야 합니다. 프롬프트 안에 이러한 쌍이 여러 번 나타날 수 있습니다. 예를 들어 다음은

    ```text
    testdb=> \set PROMPT1 '%[%033[1;33;40m%]%n@%/%R%[%033[0m%]%# '
    ```

    VT100과 호환되고 색상을 지원하는 터미널에서 굵은(`1;`) 검은 바탕의 노란색(`33;40`) 프롬프트를 표시합니다.

<a id="APP-PSQL-PROMPTING-W"></a>`%w`
:   `PROMPT1`의 가장 최근 출력과 같은 폭의 공백입니다. 이를 `PROMPT2` 설정으로 사용하면 여러 줄로 된 문이 첫 번째 줄과 정렬되지만 보조 프롬프트는 보이지 않습니다.

프롬프트에 백분율 기호를 삽입하려면 `%%`를 쓰세요. 기본 프롬프트는 프롬프트 1과 2의 경우 `'%/%R%x%# '`이고 프롬프트 3의 경우 `'>> '`입니다.

!!! note "Note"

    이 기능은 뻔뻔하게도 tcsh에서 베낀 것입니다.

#### 명령줄 편집 {#APP-PSQL-READLINE}

psql은 편리한 줄 편집과 검색을 위해 Readline이나 libedit 라이브러리를 사용할 수 있으면 사용합니다. 명령 기록은 psql이 종료될 때 자동으로 저장되고 psql이 시작될 때 다시 로드됩니다. 이전 줄을 가져오려면 위쪽 화살표나 control-P를 입력하세요.

(모든 컨텍스트는 결코 아니지만) 많은 컨텍스트에서 탭 완성을 사용하여 일부만 입력한 키워드와 SQL 객체 이름을 채울 수도 있습니다. 예를 들어 명령을 시작할 때 `ins`를 입력하고 TAB을 누르면 `insert into`가 채워집니다. 그런 다음 테이블이나 스키마 이름의 몇 글자를 입력하고 `TAB`을 누르면 완성되지 않은 이름이 채워지거나, 가능한 완성이 둘 이상이면 그 메뉴가 제공됩니다. (사용 중인 라이브러리에 따라 메뉴를 얻으려면 `TAB`을 두 번 이상 눌러야 할 수 있습니다.)

SQL 객체 이름에 대한 탭 완성은 가능한 일치 항목을 찾기 위해 서버로 쿼리를 보내야 합니다. 일부 상황에서는 이것이 다른 작업에 방해가 될 수 있습니다. 예를 들어 `BEGIN` 후에 탭 완성 쿼리가 중간에 실행되면 `SET TRANSACTION ISOLATION LEVEL`을 실행하기에는 너무 늦습니다. 탭 완성을 전혀 원하지 않으면, 홈 디렉터리에 있는 `.inputrc`라는 이름의 파일에 다음을 넣어 영구적으로 끌 수 있습니다.

```text
$if psql
set disable-completion on
$endif
```

(이는 psql이 아니라 Readline의 기능입니다. 자세한 내용은 Readline 문서를 읽어 보세요.)

`-n`(`--no-readline`) 명령줄 옵션도 psql을 한 번 실행하는 동안 Readline 사용을 비활성화하는 데 유용할 수 있습니다. 이렇게 하면 탭 완성, 명령줄 기록의 사용이나 기록, 여러 줄로 된 명령의 편집을 할 수 없습니다. `TAB` 문자가 들어 있는 텍스트를 복사하여 붙여 넣어야 할 때 특히 유용합니다.

## 환경 {#APP-PSQL-ENVIRONMENT}

<a id="APP-PSQL-ENVIRONMENT-COLUMNS"></a>`COLUMNS`
:   `\pset columns`가 0이면 `wrapped` 형식의 폭과, 넓은 출력에 페이저가 필요한지 또는 확장 자동 모드에서 세로 형식으로 전환해야 하는지 결정하는 폭을 제어합니다.

<a id="APP-PSQL-ENVIRONMENT-PGDATABASE"></a>`PGDATABASE`
`PGHOST`
`PGPORT`
`PGUSER`
:   기본 연결 매개변수입니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

<a id="APP-PSQL-ENVIRONMENT-PG-COLOR"></a>`PG_COLOR`
:   진단 메시지에 색상을 사용할지 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

<a id="APP-PSQL-ENVIRONMENT-PSQL-EDITOR"></a>`PSQL_EDITOR`
`EDITOR`
`VISUAL`
:   `\e`, `\ef`, `\ev` 명령이 사용하는 편집기입니다. 이 변수들은 나열된 순서대로 검사되며, 설정된 첫 번째 변수를 사용합니다. 아무것도 설정되어 있지 않으면 기본값은 Unix 시스템에서는 `vi`, Windows 시스템에서는 `notepad.exe`를 사용하는 것입니다.

<a id="APP-PSQL-ENVIRONMENT-PSQL-EDITOR-LINENUMBER-ARG"></a>`PSQL_EDITOR_LINENUMBER_ARG`
:   `\e`, `\ef`, `\ev`를 줄 번호 인수와 함께 사용하면, 이 변수는 사용자의 편집기에 시작 줄 번호를 전달하는 데 사용할 명령줄 인수를 지정합니다. Emacs나 vi와 같은 편집기에서 이는 더하기 기호입니다. 옵션 이름과 줄 번호 사이에 공백이 필요하면 변수의 값에 후행 공백을 포함하세요. 예를 들면 다음과 같습니다.

    ```text
    PSQL_EDITOR_LINENUMBER_ARG='+'
    PSQL_EDITOR_LINENUMBER_ARG='--line '
    ```

    기본값은 Unix 시스템에서 `+`입니다(기본 편집기 `vi`에 해당하며 다른 많은 일반적인 편집기에도 유용함). 하지만 Windows 시스템에는 기본값이 없습니다.

<a id="APP-PSQL-ENVIRONMENT-PSQL-HISTORY"></a>`PSQL_HISTORY`
:   명령 기록 파일의 대체 위치입니다. 물결표(`~`) 확장이 수행됩니다.

<a id="APP-PSQL-ENVIRONMENT-PAGER"></a>`PSQL_PAGER`
`PAGER`
:   쿼리의 결과가 화면에 들어가지 않으면 이 명령을 통해 파이프됩니다. 일반적인 값은 `more`나 `less`입니다. `PSQL_PAGER`나 `PAGER`를 빈 문자열로 설정하거나 `\pset` 명령의 페이저 관련 옵션을 조정하여 페이저 사용을 비활성화할 수 있습니다. 이 변수들은 나열된 순서대로 검사되며, 설정된 첫 번째 변수를 사용합니다. 둘 다 설정되어 있지 않으면 기본값은 대부분의 플랫폼에서는 `more`, Cygwin에서는 `less`를 사용하는 것입니다.

<a id="APP-PSQL-ENVIRONMENT-PSQL-WATCH-PAGER"></a>`PSQL_WATCH_PAGER`
:   `\watch` 명령으로 쿼리를 반복 실행하면 기본적으로 페이저를 사용하지 않습니다. Unix 시스템에서는 `PSQL_WATCH_PAGER`를 페이저 명령으로 설정하여 이 동작을 변경할 수 있습니다. `pspg` 페이저(PostgreSQL의 일부는 아니지만 많은 오픈 소스 소프트웨어 배포판에서 사용할 수 있음)는 `--stream` 옵션으로 시작하면 `\watch`의 출력을 표시할 수 있습니다.

<a id="APP-PSQL-ENVIRONMENT-PSQLRC"></a>`PSQLRC`
:   사용자의 `.psqlrc` 파일의 대체 위치입니다. 물결표(`~`) 확장이 수행됩니다.

<a id="APP-PSQL-ENVIRONMENT-SHELL"></a>`SHELL`
:   `\!` 명령이 실행하는 명령입니다.

<a id="APP-PSQL-ENVIRONMENT-TMPDIR"></a>`TMPDIR`
:   임시 파일을 저장하는 디렉터리입니다. 기본값은 `/tmp`입니다.

이 유틸리티는 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수도 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

## 파일

<a id="APP-PSQL-FILES-PSQLRC"></a>`psqlrc`와 `~/.psqlrc`
:   `-X` 옵션을 전달하지 않으면 psql은 데이터베이스에 연결한 후 일반 명령을 받아들이기 전에, 시스템 전체 시작 파일(`psqlrc`)에 이어 사용자의 개인 시작 파일(`~/.psqlrc`)에서 명령을 읽고 실행하려고 시도합니다. 이 파일들을 사용하여 일반적으로 `\set`과 `SET` 명령으로 클라이언트나 서버를 취향에 맞게 설정할 수 있습니다.

    시스템 전체 시작 파일의 이름은 `psqlrc`입니다. 기본적으로 설치의 "시스템 구성" 디렉터리에서 이 파일을 찾으며, 이 디렉터리는 `pg_config --sysconfdir`을 실행하여 가장 확실하게 알아낼 수 있습니다. 일반적으로 이 디렉터리는 PostgreSQL 실행 파일이 들어 있는 디렉터리를 기준으로 `../etc/`입니다. 찾을 디렉터리는 `PGSYSCONFDIR` 환경 변수로 명시적으로 설정할 수 있습니다.

    사용자의 개인 시작 파일의 이름은 `.psqlrc`이며 호출하는 사용자의 홈 디렉터리에서 찾습니다. Windows에서 개인 시작 파일의 이름은 대신 `%APPDATA%\postgresql\psqlrc.conf`입니다. 어느 경우든 `PSQLRC` 환경 변수를 설정하여 이 기본 파일 경로를 재정의할 수 있습니다.

    시스템 전체 시작 파일과 사용자의 개인 시작 파일 모두, 파일 이름에 대시와 PostgreSQL 주 릴리스나 부 릴리스 식별자를 덧붙여 특정 psql 버전용으로 만들 수 있습니다. 예를 들면 `~/.psqlrc-19`나 `~/.psqlrc-19.0`입니다. 버전이 가장 구체적으로 일치하는 파일을 버전이 지정되지 않은 파일보다 우선하여 읽습니다. 이 버전 접미사는 위에서 설명한 대로 파일 경로를 결정한 후에 추가됩니다.

<a id="APP-PSQL-FILES-PSQL-HISTORY"></a>`.psql_history`
:   명령줄 기록은 파일 `~/.psql_history`에 저장되며, Windows에서는 `%APPDATA%\postgresql\psql_history`에 저장됩니다.

    기록 파일의 위치는 psql 변수 `HISTFILE`이나 환경 변수 `PSQL_HISTORY`로 명시적으로 설정할 수 있습니다.

## 참고

-   psql은 주 버전이 같거나 더 오래된 서버와 가장 잘 작동합니다. 서버가 psql 자체보다 새 버전이면 백슬래시 명령이 실패할 가능성이 특히 높습니다. 하지만 `\d` 계열의 백슬래시 명령은 9.2까지의 이전 버전 서버에서 작동해야 하지만, psql 자체보다 새로운 서버에서는 반드시 작동하지는 않습니다. SQL 명령을 실행하고 쿼리 결과를 표시하는 일반적인 기능은 더 새로운 주 버전의 서버에서도 작동해야 하지만, 모든 경우에 보장할 수는 없습니다.

    psql을 사용하여 주 버전이 서로 다른 여러 서버에 연결하려면 최신 버전의 psql을 사용하는 것이 좋습니다. 또는 각 주 버전의 psql 복사본을 보관해 두고 각 서버와 일치하는 버전을 사용할 수도 있습니다. 하지만 실제로는 이런 추가적인 복잡함이 필요하지 않을 것입니다.

-   PostgreSQL 9.6 이전에는 `-c` 옵션이 `-X`(`--no-psqlrc`)를 의미했지만, 이제는 그렇지 않습니다.

-   PostgreSQL 8.4 이전에는 psql에서 한 글자 백슬래시 명령의 첫 번째 인수를 중간에 공백 없이 명령 바로 뒤에서 시작할 수 있었습니다. 이제는 공백이 필요합니다.

## Windows 사용자를 위한 참고 사항

psql은 "콘솔 애플리케이션"으로 빌드됩니다. Windows 콘솔 창은 시스템의 나머지 부분과 다른 인코딩을 사용하므로, psql 안에서 8비트 문자를 사용할 때는 특별히 주의해야 합니다. psql은 문제가 있는 콘솔 코드 페이지를 감지하면 시작할 때 경고합니다. 콘솔 코드 페이지를 변경하려면 두 가지가 필요합니다.

-   `cmd.exe /c chcp 1252`를 입력하여 코드 페이지를 설정하세요. (1252는 독일어에 적절한 코드 페이지입니다. 필요한 값으로 바꾸세요.) Cygwin을 사용하고 있으면 이 명령을 `/etc/profile`에 넣을 수 있습니다.

-   래스터 글꼴은 ANSI 코드 페이지에서 작동하지 않으므로 콘솔 글꼴을 `Lucida Console`로 설정하세요.

## 예제 {#APP-PSQL-EXAMPLES}

첫 번째 예제는 명령을 여러 줄의 입력에 걸쳐 쓰는 방법을 보여 줍니다. 프롬프트가 바뀌는 것에 주목하세요.

```text
testdb=> CREATE TABLE my_table (
testdb(>  first integer NOT NULL DEFAULT 0,
testdb(>  second text)
testdb-> ;
CREATE TABLE
```

이제 테이블 정의를 다시 살펴보겠습니다.

```text
testdb=> \d my_table
              Table "public.my_table"
 Column |  Type   | Collation | Nullable | Default
--------+---------+-----------+----------+---------
 first  | integer |           | not null | 0
 second | text    |           |          |
```

이제 프롬프트를 더 흥미로운 것으로 변경합니다.

```text
testdb=> \set PROMPT1 '%n@%m %~%R%# '
peter@localhost testdb=>
```

테이블을 데이터로 채웠고 이를 살펴보고 싶다고 가정해 보겠습니다.

```text
peter@localhost testdb=> SELECT * FROM my_table;
 first | second
-------+--------
     1 | one
     2 | two
     3 | three
     4 | four
(4 rows)
```

`\pset` 명령을 사용하여 테이블을 여러 가지 방식으로 표시할 수 있습니다.

```text
peter@localhost testdb=> \pset border 2
Border style is 2.
peter@localhost testdb=> SELECT * FROM my_table;
+-------+--------+
| first | second |
+-------+--------+
|     1 | one    |
|     2 | two    |
|     3 | three  |
|     4 | four   |
+-------+--------+
(4 rows)

peter@localhost testdb=> \pset border 0
Border style is 0.
peter@localhost testdb=> SELECT * FROM my_table;
first second
----- ------
    1 one
    2 two
    3 three
    4 four
(4 rows)

peter@localhost testdb=> \pset border 1
Border style is 1.
peter@localhost testdb=> \pset format csv
Output format is csv.
peter@localhost testdb=> \pset tuples_only
Tuples only is on.
peter@localhost testdb=> SELECT second, first FROM my_table;
one,1
two,2
three,3
four,4
peter@localhost testdb=> \pset format unaligned
Output format is unaligned.
peter@localhost testdb=> \pset fieldsep '\t'
Field separator is "    ".
peter@localhost testdb=> SELECT second, first FROM my_table;
one     1
two     2
three   3
four    4
```

또는 짧은 명령을 사용하세요.

```text
peter@localhost testdb=> \a \t \x
Output format is aligned.
Tuples only is off.
Expanded display is on.
peter@localhost testdb=> SELECT * FROM my_table;
-[ RECORD 1 ]-
first  | 1
second | one
-[ RECORD 2 ]-
first  | 2
second | two
-[ RECORD 3 ]-
first  | 3
second | three
-[ RECORD 4 ]-
first  | 4
second | four
```

또한 `\g`를 사용하여 이러한 출력 형식 옵션을 한 쿼리에 대해서만 설정할 수 있습니다.

```text
peter@localhost testdb=> SELECT * FROM my_table
peter@localhost testdb-> \g (format=aligned tuples_only=off expanded=on)
-[ RECORD 1 ]-
first  | 1
second | one
-[ RECORD 2 ]-
first  | 2
second | two
-[ RECORD 3 ]-
first  | 3
second | three
-[ RECORD 4 ]-
first  | 4
second | four
```

다음은 `\df` 명령을 사용하여 이름이 `int*pl`과 일치하고 두 번째 인수가 `bigint` 타입인 함수만 찾는 예제입니다.

```text
testdb=> \df int*pl * bigint
                          List of functions
   Schema   |  Name   | Result data type | Argument data types | Type
------------+---------+------------------+---------------------+------
 pg_catalog | int28pl | bigint           | smallint, bigint    | func
 pg_catalog | int48pl | bigint           | integer, bigint     | func
 pg_catalog | int8pl  | bigint           | bigint, bigint      | func
(3 rows)
```

여기서는 `+` 옵션을 사용하여 이 함수들 가운데 하나에 관한 추가 정보를 표시하고, `x`를 사용하여 결과를 확장 모드로 표시합니다.

```text
testdb=> \df+x int*pl integer bigint
List of functions
-[ RECORD 1 ]-------+-----------------------------
Schema              | pg_catalog
Name                | int48pl
Result data type    | bigint
Argument data types | integer, bigint
Type                | func
Volatility          | immutable
Parallel            | safe
Owner               | postgres
Security            | invoker
Leakproof?          | no
Access privileges   |
Language            | internal
Internal name       | int48pl
Description         | implementation of + operator
```

적합한 경우 `\crosstabview` 명령으로 쿼리 결과를 교차표 표현으로 표시할 수 있습니다.

```text
testdb=> SELECT first, second, first > 2 AS gt2 FROM my_table;
 first | second | gt2
-------+--------+-----
     1 | one    | f
     2 | two    | f
     3 | three  | t
     4 | four   | t
(4 rows)

testdb=> \crosstabview first second
 first | one | two | three | four
-------+-----+-----+-------+------
     1 | f   |     |       |
     2 |     | f   |       |
     3 |     |     | t     |
     4 |     |     |       | t
(4 rows)
```

이 두 번째 예제는 행이 숫자 역순으로 정렬되고 열이 독립적인 오름차순 숫자 순서로 정렬된 곱셈표를 보여 줍니다.

```text
testdb=> SELECT t1.first AS "A", t2.first+100 AS "B", t1.first*(t2.first+100) AS "AxB",
testdb-> row_number() OVER (ORDER BY t2.first) AS ord
testdb-> FROM my_table t1 CROSS JOIN my_table t2 ORDER BY 1 DESC
testdb-> \crosstabview "A" "B" "AxB" ord
 A | 101 | 102 | 103 | 104
---+-----+-----+-----+-----
 4 | 404 | 408 | 412 | 416
 3 | 303 | 306 | 309 | 312
 2 | 202 | 204 | 206 | 208
 1 | 101 | 102 | 103 | 104
(4 rows)
```
