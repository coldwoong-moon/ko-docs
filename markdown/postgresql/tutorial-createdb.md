<!-- 원문: https://www.postgresql.org/docs/19/tutorial-createdb.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 1.3. 데이터베이스 생성하기 {#TUTORIAL-CREATEDB}

데이터베이스 서버에 접근할 수 있는지 알아보는 첫 번째 시험은 데이터베이스를 생성해 보는 것입니다. 실행 중인 PostgreSQL 서버는 많은 데이터베이스를 관리할 수 있습니다. 보통 프로젝트별로 또는 사용자별로 별도의 데이터베이스를 사용합니다.

사이트 관리자가 이미 사용할 데이터베이스를 생성해 두었을 수도 있습니다. 그런 경우에는 이 단계를 생략하고 다음 절로 건너뛸 수 있습니다.

명령줄에서 새 데이터베이스를 생성하려면 다음 명령을 사용합니다. 이 예에서 데이터베이스 이름은 `mydb`입니다.

```bash
$ createdb mydb
```

아무 응답이 없으면 이 단계가 성공한 것이므로 이 절의 나머지 부분을 건너뛸 수 있습니다.

다음과 비슷한 메시지가 표시된다면,

```text
createdb: command not found
```

PostgreSQL이 제대로 설치되지 않은 것입니다. 아예 설치되지 않았거나 셸의 검색 경로에 포함되도록 설정되지 않은 것입니다. 대신 절대 경로로 명령을 호출해 보세요.

```bash
$ /usr/local/pgsql/bin/createdb mydb
```

여러분의 환경에서는 경로가 다를 수 있습니다. 문제를 해결하려면 사이트 관리자에게 문의하거나 설치 지침을 확인하세요.

다음과 같은 응답이 나올 수도 있습니다.

```text
createdb: error: connection to server on socket "/tmp/.s.PGSQL.5432" failed: No such file or directory
        Is the server running locally and accepting connections on that socket?
```

이것은 서버가 시작되지 않았거나, `createdb`가 접속하려는 곳에서 수신 대기하고 있지 않다는 뜻입니다. 마찬가지로 설치 지침을 확인하거나 관리자에게 문의하세요.

다음과 같은 응답이 나올 수도 있습니다.

```text
createdb: error: connection to server on socket "/tmp/.s.PGSQL.5432" failed: FATAL:  role "joe" does not exist
```

여기에는 여러분의 로그인 이름이 표시됩니다. 이것은 관리자가 여러분을 위한 PostgreSQL 사용자 계정을 생성하지 않은 경우에 발생합니다. (PostgreSQL 사용자 계정은 운영 체제 사용자 계정과 별개입니다.) 여러분이 관리자라면 계정 생성에 관한 도움말을 [21장](user-manag.md)에서 참고하세요. 첫 번째 사용자 계정을 생성하려면 PostgreSQL을 설치한 운영 체제 사용자(보통 `postgres`)가 되어야 합니다. 운영 체제 사용자 이름과 다른 PostgreSQL 사용자 이름을 배정받았을 수도 있습니다. 그런 경우 `-U` 스위치를 사용하거나 `PGUSER` 환경 변수를 설정하여 PostgreSQL 사용자 이름을 지정해야 합니다.

사용자 계정은 있지만 데이터베이스를 생성하는 데 필요한 권한이 없다면 다음과 같이 표시됩니다.

```text
createdb: error: database creation failed: ERROR:  permission denied to create database
```

모든 사용자에게 새 데이터베이스를 생성할 권한이 있는 것은 아닙니다. PostgreSQL이 데이터베이스 생성을 거부한다면 사이트 관리자가 데이터베이스 생성 권한을 부여해야 합니다. 이런 일이 발생하면 사이트 관리자에게 문의하세요. PostgreSQL을 직접 설치했다면 이 자습서를 진행하는 동안에는 서버를 시작한 사용자 계정으로 로그인해야 합니다. [^1]

다른 이름으로 데이터베이스를 생성할 수도 있습니다. PostgreSQL에서는 한 사이트에 데이터베이스를 원하는 수만큼 생성할 수 있습니다. 데이터베이스 이름은 첫 문자가 알파벳이어야 하며 길이는 63바이트로 제한됩니다. 현재 사용자 이름과 같은 이름으로 데이터베이스를 생성하는 것이 편리합니다. 많은 도구가 그 데이터베이스 이름을 기본값으로 가정하므로 입력을 줄일 수 있습니다. 그 데이터베이스를 생성하려면 다음과 같이 입력하기만 하면 됩니다.

```bash
$ createdb
```

데이터베이스를 더 이상 사용하지 않으려면 제거할 수 있습니다. 예를 들어 `mydb` 데이터베이스의 소유자(생성자)라면 다음 명령으로 삭제할 수 있습니다.

```bash
$ dropdb mydb
```

(이 명령에서는 데이터베이스 이름이 사용자 계정 이름을 기본값으로 사용하지 않습니다. 항상 지정해야 합니다.) 이 작업은 데이터베이스와 관련된 모든 파일을 물리적으로 제거하며 되돌릴 수 없으므로, 매우 신중하게 생각한 뒤에만 수행해야 합니다.

`createdb`와 `dropdb`에 관한 자세한 내용은 각각 [createdb](app-createdb.md)와 [dropdb](app-dropdb.md)에서 볼 수 있습니다.

[^1]: 이것이 작동하는 이유를 설명하면 다음과 같습니다. PostgreSQL 사용자 이름은 운영 체제 사용자 계정과 별개입니다. 데이터베이스에 접속할 때 어떤 PostgreSQL 사용자 이름으로 접속할지 선택할 수 있습니다. 선택하지 않으면 현재 운영 체제 계정과 같은 이름이 기본값이 됩니다. 마침 서버를 시작한 운영 체제 사용자와 같은 이름의 PostgreSQL 사용자 계정이 항상 존재하며, 그 사용자는 항상 데이터베이스를 생성할 권한을 가지고 있습니다. 그 사용자로 로그인하는 대신 모든 곳에서 `-U` 옵션을 지정하여 접속할 PostgreSQL 사용자 이름을 선택할 수도 있습니다.
