<!-- 원문: https://www.postgresql.org/docs/19/role-attributes.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 21.2. 역할 속성 {#ROLE-ATTRIBUTES}

데이터베이스 역할에는 권한을 정의하고 클라이언트 인증 시스템과 상호 작용하는 여러 속성이 있을 수 있습니다.

로그인 권한
:   `LOGIN` 속성이 있는 역할만 데이터베이스 연결의 초기 역할 이름으로 사용할 수 있습니다. `LOGIN` 속성이 있는 역할은 "데이터베이스 사용자"와 같은 것으로 볼 수 있습니다. 로그인 권한이 있는 역할을 생성하려면 다음 중 하나를 사용합니다.

    ```sql
    CREATE ROLE name LOGIN;
    CREATE USER name;
    ```

    (`CREATE USER`는 `CREATE ROLE`과 같지만, `CREATE USER`에는 기본적으로 `LOGIN`이 포함되고 `CREATE ROLE`에는 포함되지 않습니다.)

슈퍼유저 상태
:   데이터베이스 슈퍼유저는 로그인할 권리를 제외한 모든 권한 검사를 우회합니다. 이는 위험한 권한이므로 부주의하게 사용해서는 안 됩니다. 대부분의 작업은 슈퍼유저가 아닌 역할로 하는 것이 가장 좋습니다. 새 데이터베이스 슈퍼유저를 생성하려면 `CREATE ROLE name SUPERUSER`를 사용합니다. 이미 슈퍼유저인 역할로 실행해야 합니다.

데이터베이스 생성
:   데이터베이스를 생성하려면 역할에 명시적으로 권한을 부여해야 합니다(모든 권한 검사를 우회하는 슈퍼유저는 제외). 이런 역할을 생성하려면 `CREATE ROLE name CREATEDB`를 사용합니다.

역할 생성<a id="ROLE-CREATION"></a>
:   더 많은 역할을 생성하려면 역할에 명시적으로 권한을 부여해야 합니다(모든 권한 검사를 우회하는 슈퍼유저는 제외). 이런 역할을 생성하려면 `CREATE ROLE name CREATEROLE`을 사용합니다. `CREATEROLE` 권한이 있는 역할은 `ADMIN` 옵션과 함께 `CREATEROLE` 사용자에게 부여된 역할을 변경하고 삭제할 수 있습니다. 슈퍼유저가 아닌 `CREATEROLE` 사용자가 새 역할을 생성하면 이런 부여가 자동으로 이루어지므로, 기본적으로 `CREATEROLE` 사용자는 자신이 생성한 역할을 변경하고 삭제할 수 있습니다. 역할 변경에는 예를 들어 비밀번호 변경을 포함하여 `ALTER ROLE`로 할 수 있는 대부분의 변경이 포함됩니다. `COMMENT`와 `SECURITY LABEL` 명령으로 할 수 있는 역할 수정도 포함됩니다.

    하지만 `CREATEROLE`은 `SUPERUSER` 역할을 생성할 능력을 주지 않으며, 이미 존재하는 `SUPERUSER` 역할에 대한 어떤 권한도 주지 않습니다. 또한 `CREATEROLE`은 `REPLICATION` 사용자를 생성할 권한도, `REPLICATION` 권한을 부여하거나 취소할 능력도, 그런 사용자의 역할 속성을 수정할 능력도 주지 않습니다. 하지만 `REPLICATION` 역할에 `ALTER ROLE ... SET`과 `ALTER ROLE ... RENAME`을 사용하는 것과 `COMMENT ON ROLE`, `SECURITY LABEL ON ROLE`, `DROP ROLE`을 사용하는 것은 허용됩니다. 마지막으로 `CREATEROLE`은 `BYPASSRLS` 권한을 부여하거나 취소할 능력을 주지 않습니다.

복제 시작
:   스트리밍 복제를 시작하려면 역할에 명시적으로 권한을 부여해야 합니다(모든 권한 검사를 우회하는 슈퍼유저는 제외). 스트리밍 복제에 사용하는 역할에는 `LOGIN` 권한도 있어야 합니다. 이런 역할을 생성하려면 `CREATE ROLE name REPLICATION LOGIN`을 사용합니다.

비밀번호
:   비밀번호는 클라이언트 인증 방법이 데이터베이스에 연결할 때 사용자에게 비밀번호를 제공하도록 요구하는 경우에만 의미가 있습니다. `password`와 `md5` 인증 방법은 비밀번호를 사용합니다. 데이터베이스 비밀번호는 운영 체제 비밀번호와 별개입니다. 역할을 생성할 때 `CREATE ROLE name PASSWORD 'string'`으로 비밀번호를 지정합니다.

권한 상속
:   역할은 기본적으로 자신이 멤버로 속한 역할의 권한을 상속합니다. 하지만 기본적으로 권한을 상속하지 않는 역할을 생성하려면 `CREATE ROLE name NOINHERIT`을 사용합니다. 또는 `WITH INHERIT TRUE`나 `WITH INHERIT FALSE`를 사용하여 개별 부여에 대해 상속을 재정의할 수 있습니다.

행 수준 보안 우회
:   모든 행 수준 보안(RLS) 정책을 우회하려면 역할에 명시적으로 권한을 부여해야 합니다(모든 권한 검사를 우회하는 슈퍼유저는 제외). 이런 역할을 생성하려면 슈퍼유저로 `CREATE ROLE name BYPASSRLS`를 사용합니다.

연결 제한
:   연결 제한은 역할이 동시에 맺을 수 있는 연결의 수를 지정할 수 있습니다. -1(기본값)은 제한이 없음을 의미합니다. 역할을 생성할 때 `CREATE ROLE name CONNECTION LIMIT 'integer'`로 연결 제한을 지정합니다.

역할의 속성은 생성한 후 `ALTER ROLE`로 수정할 수 있습니다. 자세한 내용은 [CREATE ROLE](sql-createrole.md)과 [ALTER ROLE](sql-alterrole.md) 명령의 레퍼런스 페이지를 참고하세요.

역할에는 [19장](runtime-config.md)에서 설명하는 많은 런타임 구성 설정에 대한 역할별 기본값도 있을 수 있습니다. 예를 들어 어떤 이유로 연결할 때마다 인덱스 스캔을 비활성화하고 싶다면(힌트: 좋은 생각이 아닙니다) 다음을 사용할 수 있습니다.

```sql
ALTER ROLE myname SET enable_indexscan TO off;
```

이렇게 하면 설정이 저장됩니다(하지만 즉시 설정되지는 않습니다). 이 역할의 이후 연결에서는 세션이 시작되기 직전에 `SET enable_indexscan TO off`가 실행된 것처럼 보입니다. 이는 기본값일 뿐이므로 세션 중에 여전히 이 설정을 변경할 수 있습니다. 역할별 기본 설정을 제거하려면 `ALTER ROLE rolename RESET varname`을 사용합니다. `LOGIN` 권한이 없는 역할에 연결된 역할별 기본값은 절대 적용되지 않으므로 별 쓸모가 없다는 점에 유의하세요.

슈퍼유저가 아닌 사용자가 `CREATEROLE` 권한을 사용하여 역할을 생성하면, 마치 부트스트랩 슈퍼유저가 `GRANT created_user TO creating_user WITH ADMIN TRUE, SET FALSE, INHERIT FALSE` 명령을 실행한 것처럼 생성된 역할이 생성한 사용자에게 자동으로 다시 부여됩니다. `CREATEROLE` 사용자는 기존 역할에 대해 `ADMIN OPTION`이 있을 때만 그 역할에 관한 특별한 권한을 행사할 수 있으므로, 이 부여는 `CREATEROLE` 사용자가 자신이 생성한 역할을 관리할 수 있게 하는 데 딱 충분합니다. 하지만 `INHERIT FALSE, SET FALSE`로 만들어지므로 `CREATEROLE` 사용자는 생성된 역할의 권한을 상속하지 않으며, `SET ROLE`을 사용하여 그 역할의 권한에 접근할 수도 없습니다. 하지만 역할에 대한 `ADMIN OPTION`이 있는 사용자는 그 역할의 멤버십을 다른 어떤 사용자에게든 부여할 수 있으므로, `CREATEROLE` 사용자는 `INHERIT`나 `SET` 옵션과 함께 그 역할을 자신에게 다시 부여하기만 하면 생성된 역할에 접근할 수 있습니다. 따라서 권한이 기본적으로 상속되지 않고 `SET ROLE`도 기본적으로 부여되지 않는다는 사실은 사고를 막기 위한 안전장치일 뿐 보안 기능이 아닙니다. 또한 이 자동 부여는 부트스트랩 슈퍼유저가 부여한 것이므로 `CREATEROLE` 사용자가 제거하거나 변경할 수 없다는 점에 유의하세요. 하지만 어떤 슈퍼유저든 이를 취소하거나 수정할 수 있고, 다른 `CREATEROLE` 사용자에게 이런 부여를 추가로 할 수도 있습니다. 주어진 시점에 역할에 대한 `ADMIN OPTION`이 있는 `CREATEROLE` 사용자는 누구든지 그 역할을 관리할 수 있습니다.
