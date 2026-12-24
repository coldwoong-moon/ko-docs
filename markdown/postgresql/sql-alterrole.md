<!-- 원문: https://www.postgresql.org/docs/19/sql-alterrole.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER ROLE {#SQL-ALTERROLE}

ALTER ROLE: 데이터베이스 역할을 변경합니다

## 개요

```text
ALTER ROLE role_specification [ WITH ] option [ ... ]

where option can be:

      SUPERUSER | NOSUPERUSER
    | CREATEDB | NOCREATEDB
    | CREATEROLE | NOCREATEROLE
    | INHERIT | NOINHERIT
    | LOGIN | NOLOGIN
    | REPLICATION | NOREPLICATION
    | BYPASSRLS | NOBYPASSRLS
    | CONNECTION LIMIT connlimit
    | [ ENCRYPTED ] PASSWORD 'password' | PASSWORD NULL
    | VALID UNTIL 'timestamp'

ALTER ROLE name RENAME TO new_name

ALTER ROLE { role_specification | ALL } [ IN DATABASE database_name ] SET configuration_parameter { TO | = } { value | DEFAULT }
ALTER ROLE { role_specification | ALL } [ IN DATABASE database_name ] SET configuration_parameter FROM CURRENT
ALTER ROLE { role_specification | ALL } [ IN DATABASE database_name ] RESET configuration_parameter
ALTER ROLE { role_specification | ALL } [ IN DATABASE database_name ] RESET ALL

where role_specification can be:

    role_name
  | CURRENT_ROLE
  | CURRENT_USER
  | SESSION_USER
```

## 설명 {#SQL-ALTERROLE-DESC}

`ALTER ROLE`은 PostgreSQL 역할의 속성을 변경합니다.

개요에 나열된 이 명령의 첫 번째 변형은 [`CREATE ROLE`](sql-createrole.md)에서 지정할 수 있는 역할 속성 가운데 많은 것을 변경할 수 있습니다. (가능한 모든 속성을 다루지만, 멤버십을 추가하거나 제거하는 옵션은 없습니다. 그 작업에는 [`GRANT`](sql-grant.md)와 [`REVOKE`](sql-revoke.md)를 사용하세요.) 명령에 언급하지 않은 속성은 이전 설정을 유지합니다. 데이터베이스 슈퍼유저는 *부트스트랩 슈퍼유저*의 `SUPERUSER` 속성을 변경하는 것을 제외하고 모든 역할의 이 설정들을 변경할 수 있습니다. `CREATEROLE` 권한이 있는 슈퍼유저가 아닌 역할은 이 속성의 대부분을 변경할 수 있지만, 슈퍼유저도 복제 역할도 아니면서 자신이 `ADMIN OPTION`을 부여받은 역할에 대해서만 변경할 수 있습니다. 슈퍼유저가 아닌 사용자는 `SUPERUSER` 속성을 변경할 수 없으며, `CREATEDB`, `REPLICATION`, `BYPASSRLS` 속성은 자신이 해당 속성을 가지고 있는 경우에만 변경할 수 있습니다. 일반 역할은 자신의 비밀번호만 변경할 수 있습니다.

두 번째 변형은 역할의 이름을 변경합니다. 데이터베이스 슈퍼유저는 모든 역할의 이름을 바꿀 수 있습니다. `CREATEROLE` 권한이 있는 역할은 자신이 `ADMIN OPTION`을 부여받은 슈퍼유저가 아닌 역할의 이름을 바꿀 수 있습니다. 현재 세션 사용자의 이름은 바꿀 수 없습니다. (그렇게 해야 하면 다른 사용자로 연결하세요.) `MD5`로 암호화된 비밀번호는 역할 이름을 암호화 솔트로 사용하므로, 비밀번호가 `MD5`로 암호화되어 있으면 역할의 이름을 바꿀 때 비밀번호가 지워집니다.

나머지 변형은 구성 변수에 대한 역할의 세션 기본값을 변경합니다. 모든 데이터베이스에 대해 변경하거나, `IN DATABASE` 절을 지정하면 이름을 지정한 데이터베이스의 세션에 대해서만 변경합니다. 역할 이름 대신 `ALL`을 지정하면 모든 역할의 설정을 변경합니다. `IN DATABASE`와 함께 `ALL`을 사용하는 것은 `ALTER DATABASE ... SET ...` 명령을 사용하는 것과 사실상 같습니다.

이후 역할이 새 세션을 시작할 때마다 지정한 값이 세션 기본값이 되며, `postgresql.conf`에 있거나 `postgres` 명령줄에서 받은 설정을 재정의합니다. 이는 로그인할 때만 일어납니다. [`SET ROLE`](sql-set-role.md)이나 [`SET SESSION AUTHORIZATION`](sql-set-session-authorization.md)을 실행해도 새 구성 값이 설정되지 않습니다. 모든 데이터베이스에 대한 설정은 역할에 연결된 데이터베이스별 설정으로 재정의됩니다. 특정 데이터베이스나 특정 역할에 대한 설정은 모든 역할에 대한 설정을 재정의합니다.

슈퍼유저는 누구의 세션 기본값이든 변경할 수 있습니다. `CREATEROLE` 권한이 있는 역할은 자신이 `ADMIN OPTION`을 부여받은 슈퍼유저가 아닌 역할의 기본값을 변경할 수 있습니다. 일반 역할은 자신의 기본값만 설정할 수 있습니다. 일부 구성 변수는 이 방법으로 설정할 수 없거나 슈퍼유저가 명령을 실행하는 경우에만 설정할 수 있습니다. 모든 데이터베이스의 모든 역할에 대한 설정은 슈퍼유저만 변경할 수 있습니다.

## 매개변수 {#SQL-ALTERROLE-PARAMS}

<a id="SQL-ALTERROLE-PARAMS-NAME"></a>`name`
:   속성을 변경할 역할의 이름입니다.

<a id="SQL-ALTERROLE-PARAMS-CURRENT-ROLE"></a>`CURRENT_ROLE`
`CURRENT_USER`
:   명시적으로 식별한 역할 대신 현재 사용자를 변경합니다.

<a id="SQL-ALTERROLE-PARAMS-SESSION-USER"></a>`SESSION_USER`
:   명시적으로 식별한 역할 대신 현재 세션 사용자를 변경합니다.

<a id="SQL-ALTERROLE-PARAMS-SUPERUSER"></a>`SUPERUSER`
`NOSUPERUSER`
`CREATEDB`
`NOCREATEDB`
`CREATEROLE`
`NOCREATEROLE`
`INHERIT`
`NOINHERIT`
`LOGIN`
`NOLOGIN`
`REPLICATION`
`NOREPLICATION`
`BYPASSRLS`
`NOBYPASSRLS`
`CONNECTION LIMIT connlimit`
[ `ENCRYPTED` ] `PASSWORD` '`password`'
`PASSWORD NULL`
`VALID UNTIL` '`timestamp`'
:   이 절들은 원래 [`CREATE ROLE`](sql-createrole.md)로 설정한 속성을 변경합니다. 자세한 정보는 `CREATE ROLE` 레퍼런스 페이지를 참고하세요.

<a id="SQL-ALTERROLE-PARAMS-NEW-NAME"></a>`new_name`
:   역할의 새 이름입니다.

<a id="SQL-ALTERROLE-PARAMS-DATABASE-NAME"></a>`database_name`
:   구성 변수를 설정할 데이터베이스의 이름입니다.

<a id="SQL-ALTERROLE-PARAMS-CONFIGURATION-PARAMETER"></a>`configuration_parameter`
`value`
:   지정한 구성 매개변수에 대한 이 역할의 세션 기본값을 주어진 값으로 설정합니다. `value`가 `DEFAULT`이거나 이와 동등하게 `RESET`을 사용하면 역할별 변수 설정이 제거되므로, 역할은 새 세션에서 시스템 전체의 기본 설정을 상속합니다. 모든 역할별 설정을 지우려면 `RESET ALL`을 사용하세요. `SET FROM CURRENT`는 매개변수의 현재 세션 값을 역할별 값으로 저장합니다. `IN DATABASE`를 지정하면 주어진 역할과 데이터베이스에 대해서만 구성 매개변수가 설정되거나 제거됩니다.

    역할별 변수 설정은 로그인할 때만 효력이 생깁니다. [`SET ROLE`](sql-set-role.md)과 [`SET SESSION AUTHORIZATION`](sql-set-session-authorization.md)은 역할별 변수 설정을 처리하지 않습니다.

    허용되는 매개변수 이름과 값에 관한 자세한 정보는 [SET](sql-set.md)과 [19장](runtime-config.md)을 참고하세요.

## 참고 {#SQL-ALTERROLE-NOTES}

새 역할을 추가하려면 [`CREATE ROLE`](sql-createrole.md)을, 역할을 제거하려면 [`DROP ROLE`](sql-droprole.md)을 사용하세요.

`ALTER ROLE`은 역할의 멤버십을 변경할 수 없습니다. 그렇게 하려면 [`GRANT`](sql-grant.md)와 [`REVOKE`](sql-revoke.md)를 사용하세요.

이 명령으로 암호화되지 않은 비밀번호를 지정할 때는 주의해야 합니다. 비밀번호가 평문으로 서버에 전송되며, 클라이언트의 명령 기록이나 서버 로그에 기록될 수도 있습니다. [psql](app-psql.md)에는 평문 비밀번호를 노출하지 않고 역할의 비밀번호를 변경하는 데 사용할 수 있는 `\password` 명령이 있습니다.

세션 기본값을 역할이 아니라 특정 데이터베이스에 연결할 수도 있습니다. [ALTER DATABASE](sql-alterdatabase.md)를 참고하세요. 충돌이 있으면 데이터베이스와 역할을 함께 지정한 설정이 역할별 설정을 재정의하고, 역할별 설정은 다시 데이터베이스별 설정을 재정의합니다.

## 예제 {#SQL-ALTERROLE-EXAMPLES}

역할의 비밀번호를 변경하려면 다음과 같이 합니다.

```sql
ALTER ROLE davide WITH PASSWORD 'hu8jmn3';
```

역할의 비밀번호를 제거하려면 다음과 같이 합니다.

```sql
ALTER ROLE davide WITH PASSWORD NULL;
```

비밀번호 만료 날짜를 변경하여, UTC보다 한 시간 빠른 시간대를 사용하는 2015년 5월 4일 정오에 비밀번호가 만료되도록 지정하려면 다음과 같이 합니다.

```sql
ALTER ROLE chris VALID UNTIL 'May 4 12:00:00 2015 +1';
```

비밀번호를 영원히 유효하게 하려면 다음과 같이 합니다.

```sql
ALTER ROLE fred VALID UNTIL 'infinity';
```

역할에 다른 역할을 관리하고 새 데이터베이스를 만드는 기능을 주려면 다음과 같이 합니다.

```sql
ALTER ROLE miriam CREATEROLE CREATEDB;
```

역할에 기본값이 아닌 [maintenance_work_mem](runtime-config-resource.md#GUC-MAINTENANCE-WORK-MEM) 매개변수 설정을 주려면 다음과 같이 합니다.

```sql
ALTER ROLE worker_bee SET maintenance_work_mem = 100000;
```

역할에 기본값이 아닌 데이터베이스별 [client_min_messages](runtime-config-client.md#GUC-CLIENT-MIN-MESSAGES) 매개변수 설정을 주려면 다음과 같이 합니다.

```sql
ALTER ROLE fred IN DATABASE devel SET client_min_messages = DEBUG;
```

## 호환성 {#SQL-ALTERROLE-COMPAT}

`ALTER ROLE` 문은 PostgreSQL 확장입니다.

## 함께 보기 {#SQL-ALTERROLE-SEE}

-   [CREATE ROLE](sql-createrole.md)
-   [DROP ROLE](sql-droprole.md)
-   [ALTER DATABASE](sql-alterdatabase.md)
-   [SET](sql-set.md)
