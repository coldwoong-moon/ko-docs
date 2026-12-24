<!-- 원문: https://www.postgresql.org/docs/19/sql-createrole.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE ROLE {#SQL-CREATEROLE}

CREATE ROLE: 새 데이터베이스 역할을 정의합니다

## 개요

```text
CREATE ROLE name [ [ WITH ] option [ ... ] ]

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
    | IN ROLE role_name [, ...]
    | ROLE role_name [, ...]
    | ADMIN role_name [, ...]
    | SYSID uid
```

## 설명

`CREATE ROLE`은 PostgreSQL 데이터베이스 클러스터에 새 역할을 추가합니다. 역할은 데이터베이스 객체를 소유하고 데이터베이스 권한을 가질 수 있는 엔터티입니다. 역할은 사용 방식에 따라 "사용자"나 "그룹", 또는 둘 다로 간주할 수 있습니다. 사용자 관리와 인증에 관한 정보는 [21장](user-manag.md)과 [20장](client-authentication.md)을 참고하세요. 이 명령을 사용하려면 `CREATEROLE` 권한이 있거나 데이터베이스 슈퍼유저여야 합니다.

역할은 데이터베이스 클러스터 수준에서 정의되므로 클러스터의 모든 데이터베이스에서 유효하다는 점에 유의하세요.

역할을 만들 때 새로 만든 역할을 즉시 기존 역할의 멤버로 지정하고, 기존 역할을 새로 만든 역할의 멤버로 지정할 수도 있습니다. 어떤 초기 역할 멤버십 옵션이 활성화되는지에 관한 규칙은 아래의 `IN ROLE`, `ROLE`, `ADMIN` 절에서 설명합니다. [GRANT](sql-grant.md) 명령은 멤버십을 만들 때 옵션을 세밀하게 제어하고, 새 역할이 만들어진 후 이 옵션들을 수정하는 기능을 제공합니다.

## 매개변수

`name`
:   새 역할의 이름입니다.

`SUPERUSER`
`NOSUPERUSER`
:   이 절들은 새 역할이 데이터베이스 안의 모든 접근 제한을 무시할 수 있는 "슈퍼유저"인지 여부를 결정합니다. 슈퍼유저 상태는 위험하므로 정말로 필요할 때만 사용해야 합니다. 새 슈퍼유저를 만들려면 자신이 슈퍼유저여야 합니다. 지정하지 않으면 `NOSUPERUSER`가 기본값입니다.

`CREATEDB`
`NOCREATEDB`
:   이 절들은 역할이 데이터베이스를 만들 수 있는지를 정의합니다. `CREATEDB`를 지정하면 정의되는 역할이 새 데이터베이스를 만들 수 있습니다. `NOCREATEDB`를 지정하면 역할이 데이터베이스를 만들 수 없습니다. 지정하지 않으면 `NOCREATEDB`가 기본값입니다. 슈퍼유저 역할이나 `CREATEDB`가 있는 역할만 `CREATEDB`를 지정할 수 있습니다.

`CREATEROLE`
`NOCREATEROLE`
:   이 절들은 역할이 다른 역할을 만들고, 변경하고, 삭제하고, 주석을 달고, 보안 레이블을 변경할 수 있는지를 결정합니다. 이 권한이 부여하는 기능에 관한 자세한 내용은 [role creation](role-attributes.md#ROLE-CREATION)을 참고하세요. 지정하지 않으면 `NOCREATEROLE`이 기본값입니다.

`INHERIT`
`NOINHERIT`
:   이것은 이 명령과 이후의 명령에서 이 역할이 다른 역할의 멤버로 추가될 때의 멤버십 상속 상태에 영향을 줍니다. 구체적으로 이 명령에서 `IN ROLE` 절을 사용하여 추가된 멤버십과, 이후의 명령에서 `ROLE` 절을 사용하여 추가된 멤버십의 상속 상태를 제어합니다. `GRANT` 명령을 사용하여 이 역할을 멤버로 추가할 때의 기본 상속 상태로도 사용됩니다. 지정하지 않으면 `INHERIT`가 기본값입니다.

    PostgreSQL 16 이전 버전에서 상속은 그 역할의 모든 런타임 멤버십 검사를 제어하는 역할 수준 속성이었습니다.

`LOGIN`
`NOLOGIN`
:   이 절들은 역할이 로그인할 수 있는지, 즉 클라이언트 연결 중에 역할을 초기 세션 권한 부여 이름으로 지정할 수 있는지를 결정합니다. `LOGIN` 속성이 있는 역할은 사용자로 생각할 수 있습니다. 이 속성이 없는 역할은 데이터베이스 권한을 관리하는 데 유용하지만, 일반적인 의미의 사용자는 아닙니다. 지정하지 않으면 `NOLOGIN`이 기본값입니다. 단, `CREATE ROLE`을 다른 표기인 [`CREATE USER`](sql-createuser.md)로 호출하는 경우는 예외입니다.

`REPLICATION`
`NOREPLICATION`
:   이 절들은 역할이 복제 역할인지 여부를 결정합니다. 역할이 복제 모드(물리적 복제 또는 논리적 복제)로 서버에 연결하고 복제 슬롯을 만들거나 삭제하려면 이 속성이 있어야 합니다(또는 슈퍼유저여야 합니다). `REPLICATION` 속성이 있는 역할은 권한이 매우 높은 역할이므로 실제로 복제에 사용되는 역할에만 사용해야 합니다. 지정하지 않으면 `NOREPLICATION`이 기본값입니다. 슈퍼유저 역할이나 `REPLICATION`이 있는 역할만 `REPLICATION`을 지정할 수 있습니다.

`BYPASSRLS`
`NOBYPASSRLS`
:   이 절들은 역할이 모든 행 수준 보안(RLS) 정책을 우회하는지 여부를 결정합니다. `NOBYPASSRLS`가 기본값입니다. 슈퍼유저 역할이나 `BYPASSRLS`가 있는 역할만 `BYPASSRLS`를 지정할 수 있습니다.

    pg_dump는 테이블의 모든 내용이 덤프되도록 기본적으로 `row_security`를 `OFF`로 설정한다는 점에 유의하세요. pg_dump를 실행하는 사용자에게 적절한 권한이 없으면 오류가 반환됩니다. 하지만 슈퍼유저와 덤프되는 테이블의 소유자는 항상 RLS를 우회합니다.

`CONNECTION LIMIT connlimit`
:   역할이 로그인할 수 있으면, 역할이 동시에 만들 수 있는 연결의 수를 지정합니다. -1(기본값)은 제한이 없음을 의미합니다. 일반 연결만 이 제한에 포함된다는 점에 유의하세요. 준비된 트랜잭션과 백그라운드 워커 연결은 이 제한에 포함되지 않습니다.

[ `ENCRYPTED` ] `PASSWORD` '`password`'
`PASSWORD NULL`
:   역할의 비밀번호를 설정합니다. (비밀번호는 `LOGIN` 속성이 있는 역할에만 쓸모가 있지만, 이 속성이 없는 역할에도 정의할 수 있습니다.) 비밀번호 인증을 사용할 계획이 없으면 이 옵션을 생략할 수 있습니다. 비밀번호를 지정하지 않으면 비밀번호는 null로 설정되고 그 사용자의 비밀번호 인증은 항상 실패합니다. 선택적으로 null 비밀번호를 `PASSWORD NULL`로 명시적으로 쓸 수 있습니다.

    !!! note "Note"

        빈 문자열을 지정해도 비밀번호가 null로 설정되지만, PostgreSQL 버전 10 이전에는 그렇지 않았습니다. 이전 버전에서는 인증 방법과 정확한 버전에 따라 빈 문자열을 사용할 수 있거나 사용할 수 없었으며, 어느 경우든 libpq는 빈 문자열의 사용을 거부했습니다. 모호함을 피하려면 빈 문자열을 지정하지 않아야 합니다.

    비밀번호는 항상 암호화되어 시스템 카탈로그에 저장됩니다. `ENCRYPTED` 키워드는 아무런 효과가 없지만 하위 호환성을 위해 허용됩니다. 암호화 방법은 구성 매개변수 [password_encryption](runtime-config-connection.md#GUC-PASSWORD-ENCRYPTION)으로 결정됩니다. 제시된 비밀번호 문자열이 이미 MD5로 암호화된 형식이나 SCRAM으로 암호화된 형식이면 `password_encryption`과 관계없이 그대로 저장됩니다(시스템이 지정된 암호화된 비밀번호 문자열을 복호화하여 다른 형식으로 암호화할 수 없기 때문입니다). 이렇게 하면 덤프/복원 중에 암호화된 비밀번호를 다시 로드할 수 있습니다.

    !!! warning "Warning"

        MD5로 암호화된 비밀번호 지원은 더 이상 사용되지 않으며(deprecated) 향후 PostgreSQL 릴리스에서 제거될 예정입니다. 다른 비밀번호 타입으로 이전하는 방법에 대한 자세한 내용은 [20.5절](auth-password.md)을 참고하세요.

`VALID UNTIL` '`timestamp`'
:   `VALID UNTIL` 절은 역할의 비밀번호가 더 이상 유효하지 않게 되는 날짜와 시각을 설정합니다. 이 절을 생략하면 비밀번호는 언제까지나 유효합니다.

`IN ROLE role_name`
:   `IN ROLE` 절은 새 역할이 지정한 기존 역할의 멤버로 자동으로 추가되게 합니다. 새 멤버십은 `SET` 옵션이 활성화되고 `ADMIN` 옵션이 비활성화됩니다. `NOINHERIT` 옵션을 지정하지 않는 한 `INHERIT` 옵션이 활성화됩니다.

`ROLE role_name`
:   `ROLE` 절은 지정한 하나 이상의 기존 역할이 `SET` 옵션이 활성화된 상태로 자동으로 멤버로 추가되게 합니다. 이는 사실상 새 역할을 "그룹"으로 만듭니다. 이 절에 이름을 지정한 역할 가운데 역할 수준의 `INHERIT` 속성이 있는 역할은 새 멤버십에서 `INHERIT` 옵션이 활성화됩니다. 새 멤버십은 `ADMIN` 옵션이 비활성화됩니다.

`ADMIN role_name`
:   `ADMIN` 절은 `ROLE`과 같은 효과가 있지만, 이름을 지정한 역할이 `ADMIN`이 활성화된 상태로 새 역할의 멤버로 추가되어, 새 역할의 멤버십을 다른 역할에 부여할 권리를 갖습니다.

`SYSID uid`
:   `SYSID` 절은 무시되지만 하위 호환성을 위해 허용됩니다.

## 참고

역할의 속성을 변경하려면 [`ALTER ROLE`](sql-alterrole.md)을, 역할을 제거하려면 [`DROP ROLE`](sql-droprole.md)을 사용하세요. `CREATE ROLE`에서 지정한 모든 속성은 이후의 `ALTER ROLE` 명령으로 수정할 수 있습니다.

그룹으로 사용되는 역할의 멤버를 추가하고 제거하는 권장 방법은 [`GRANT`](sql-grant.md)와 [`REVOKE`](sql-revoke.md)를 사용하는 것입니다.

`VALID UNTIL` 절은 역할 자체가 아니라 비밀번호의 만료 시각만 정의합니다. 특히 비밀번호를 사용하지 않는 인증 방법으로 로그인할 때는 만료 시각이 적용되지 않습니다.

여기에 정의된 역할 속성은 상속되지 않습니다. 즉, 예를 들어 `CREATEDB`가 있는 역할의 멤버라고 해서, 멤버십 부여에 `INHERIT` 옵션이 있더라도 새 데이터베이스를 만들 수 있는 것은 아닙니다. 물론 멤버십 부여에 `SET` 옵션이 있으면 멤버 역할은 createdb 역할로 [`SET ROLE`](sql-set-role.md)을 한 다음 새 데이터베이스를 만들 수 있습니다.

`IN ROLE`, `ROLE`, `ADMIN` 절로 만들어지는 멤버십 부여의 부여자는 이 명령을 실행하는 역할입니다.

`INHERIT` 속성은 하위 호환성을 위해 기본값입니다. PostgreSQL의 이전 릴리스에서 사용자는 항상 자신이 멤버인 그룹의 모든 권한에 접근할 수 있었습니다. 하지만 `NOINHERIT`는 SQL 표준에 지정된 의미에 더 가깝습니다.

PostgreSQL에는 `CREATE ROLE`과 같은 기능을 하지만(사실 이 명령을 호출합니다) 명령 셸에서 실행할 수 있는 프로그램 [createuser](app-createuser.md)가 포함되어 있습니다.

`CONNECTION LIMIT` 옵션은 대략적으로만 적용됩니다. 역할에 연결 "슬롯"이 하나만 남아 있을 때 거의 동시에 두 개의 새 세션이 시작되면 둘 다 실패할 수 있습니다. 또한 이 제한은 슈퍼유저에게는 절대 적용되지 않습니다.

이 명령으로 암호화되지 않은 비밀번호를 지정할 때는 주의해야 합니다. 비밀번호가 평문으로 서버에 전송되며, 클라이언트의 명령 기록이나 서버 로그에 기록될 수도 있습니다. 하지만 명령 [createuser](app-createuser.md)는 비밀번호를 암호화하여 전송합니다. 또한 [psql](app-psql.md)에는 나중에 비밀번호를 안전하게 변경하는 데 사용할 수 있는 `\password` 명령이 있습니다.

## 예제

로그인할 수 있지만 비밀번호는 없는 역할을 만들려면 다음과 같이 합니다.

```sql
CREATE ROLE jonathan LOGIN;
```

비밀번호가 있는 역할을 만들려면 다음과 같이 합니다.

```sql
CREATE USER davide WITH PASSWORD 'jw8s0F4';
```

(`CREATE USER`는 `LOGIN`을 암시한다는 점을 제외하면 `CREATE ROLE`과 같습니다.)

비밀번호가 2004년 말까지 유효한 역할을 만들려면 다음과 같이 합니다. 2005년이 되어 1초가 지나면 비밀번호는 더 이상 유효하지 않습니다.

```sql
CREATE ROLE miriam WITH LOGIN PASSWORD 'jw8s0F4' VALID UNTIL '2005-01-01';
```

데이터베이스를 만들고 역할을 관리할 수 있는 역할을 만들려면 다음과 같이 합니다.

```sql
CREATE ROLE admin WITH CREATEDB CREATEROLE;
```

## 호환성

`CREATE ROLE` 문은 SQL 표준에 있지만, 표준은 다음 구문만 요구합니다.

```text
CREATE ROLE name [ WITH ADMIN role_name ]
```

여러 초기 관리자와 `CREATE ROLE`의 다른 모든 옵션은 PostgreSQL 확장입니다.

SQL 표준은 사용자와 역할의 개념을 정의하지만, 이를 별개의 개념으로 간주하고 사용자를 정의하는 모든 명령을 각 데이터베이스 구현이 지정하도록 남겨 둡니다. PostgreSQL에서는 사용자와 역할을 한 종류의 엔터티로 통합하기로 했습니다. 따라서 역할에는 표준보다 훨씬 많은 선택적 속성이 있습니다.

SQL 표준이 지정하는 동작에 가장 가깝게 하려면 SQL 표준의 사용자를 `NOINHERIT` 옵션이 있는 PostgreSQL 역할로, SQL 표준의 역할을 `INHERIT` 옵션이 있는 PostgreSQL 역할로 만들면 됩니다.

`USER` 절은 `ROLE`과 같은 동작을 하지만 더 이상 사용되지 않습니다.

```text
USER role_name [, ...]
```

`IN GROUP` 절은 `IN ROLE`과 같은 동작을 하지만 더 이상 사용되지 않습니다.

```text
IN GROUP role_name [, ...]
```

## 함께 보기

-   [SET ROLE](sql-set-role.md)
-   [ALTER ROLE](sql-alterrole.md)
-   [DROP ROLE](sql-droprole.md)
-   [GRANT](sql-grant.md)
-   [REVOKE](sql-revoke.md)
-   [createuser](app-createuser.md)
-   [createrole_self_grant](runtime-config-client.md#GUC-CREATEROLE-SELF-GRANT)
