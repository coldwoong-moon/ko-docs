<!-- 원문: https://www.postgresql.org/docs/19/role-membership.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 21.3. 역할 멤버십 {#ROLE-MEMBERSHIP}

권한을 쉽게 관리하기 위해 사용자를 그룹으로 묶으면 편리한 경우가 많습니다. 그렇게 하면 그룹 전체에 권한을 부여하거나 그룹 전체에서 권한을 취소할 수 있습니다. PostgreSQL에서는 그룹을 나타내는 역할을 생성한 다음 그룹 역할의 *멤버십*을 개별 사용자 역할에 부여하여 이를 수행합니다.

그룹 역할을 설정하려면 먼저 역할을 생성합니다.

```text
CREATE ROLE name;
```

일반적으로 그룹으로 사용하는 역할에는 `LOGIN` 속성이 없지만, 원한다면 설정할 수 있습니다.

그룹 역할이 있으면 [`GRANT`](sql-grant.md)와 [`REVOKE`](sql-revoke.md) 명령을 사용하여 멤버를 추가하고 제거할 수 있습니다.

```text
GRANT group_role TO role1, ... ;
REVOKE group_role FROM role1, ... ;
```

다른 그룹 역할에도 멤버십을 부여할 수 있습니다(그룹 역할과 그룹이 아닌 역할이 실제로 구별되지 않기 때문입니다). 데이터베이스는 순환하는 멤버십 고리를 설정하지 못하게 합니다. 또한 역할의 멤버십을 `PUBLIC`에 부여할 수 없습니다.

그룹 역할의 멤버는 두 가지 방법으로 역할의 권한을 사용할 수 있습니다. 첫째, `SET` 옵션과 함께 멤버십을 부여받은 멤버 역할은 [`SET ROLE`](sql-set-role.md)을 실행하여 일시적으로 그룹 역할이 "될" 수 있습니다. 이 상태에서 데이터베이스 세션은 원래의 로그인 역할이 아니라 그룹 역할의 권한에 접근하며, 생성한 데이터베이스 객체는 로그인 역할이 아니라 그룹 역할이 소유한 것으로 간주됩니다. 둘째, `INHERIT` 옵션과 함께 멤버십을 부여받은 멤버 역할은 자신이 직접 또는 간접적으로 멤버인 역할의 권한을 자동으로 사용할 수 있습니다. 단, 이 연쇄는 상속 옵션이 없는 멤버십에서 멈춥니다. 예를 들어 다음을 실행했다고 가정해 보겠습니다.

```sql
CREATE ROLE joe LOGIN;
CREATE ROLE admin;
CREATE ROLE wheel;
CREATE ROLE island;
GRANT admin TO joe WITH INHERIT TRUE;
GRANT wheel TO admin WITH INHERIT FALSE;
GRANT island TO joe WITH INHERIT TRUE, SET FALSE;
```

역할 `joe`로 연결한 직후 데이터베이스 세션은 `joe`에게 직접 부여된 권한과 `admin`과 `island`에 부여된 권한을 사용할 수 있습니다. `joe`가 그 권한을 "상속"하기 때문입니다. 하지만 `wheel`에 부여된 권한은 사용할 수 없습니다. `joe`가 간접적으로 `wheel`의 멤버이기는 하지만, 그 멤버십은 `WITH INHERIT FALSE`를 사용하여 부여된 `admin`을 거치기 때문입니다. 다음을 실행한 후에는

```sql
SET ROLE admin;
```

세션은 `admin`에 부여된 권한만 사용할 수 있고, `joe`나 `island`에 부여된 권한은 사용할 수 없습니다. 다음을 실행한 후에는

```sql
SET ROLE wheel;
```

세션은 `wheel`에 부여된 권한만 사용할 수 있고, `joe`나 `admin`에 부여된 권한은 사용할 수 없습니다. 원래의 권한 상태는 다음 중 어느 것으로든 복원할 수 있습니다.

```sql
SET ROLE joe;
SET ROLE NONE;
RESET ROLE;
```

!!! note "Note"

    `SET ROLE` 명령을 사용하면 원래의 로그인 역할이 직접 또는 간접적으로 멤버인 모든 역할을 항상 선택할 수 있습니다. 단, 각각 `SET TRUE`(기본값)인 멤버십 부여의 연쇄가 있어야 합니다. 따라서 위의 예에서 `wheel`이 되기 전에 `admin`이 될 필요는 없습니다. 반면 `island`가 되는 것은 전혀 불가능합니다. `joe`는 상속을 통해서만 그 권한에 접근할 수 있습니다.

!!! note "Note"

    SQL 표준에서는 사용자와 역할이 명확히 구별되며, 사용자는 권한을 자동으로 상속하지 않지만 역할은 상속합니다. PostgreSQL에서 이 동작을 얻으려면 SQL 역할로 사용하는 역할에는 `INHERIT` 속성을, SQL 사용자로 사용하는 역할에는 `NOINHERIT` 속성을 주면 됩니다. 하지만 사용자가 자신이 멤버인 그룹에 부여된 권한을 항상 사용할 수 있었던 8.1 이전 릴리스와의 하위 호환성을 위해, PostgreSQL은 기본적으로 모든 역할에 `INHERIT` 속성을 줍니다.

역할 속성 `LOGIN`, `SUPERUSER`, `CREATEDB`, `CREATEROLE`은 특별한 권한으로 생각할 수 있지만, 데이터베이스 객체에 대한 일반적인 권한과 달리 절대 상속되지 않습니다. 이런 속성을 사용하려면 그 속성이 있는 특정 역할로 실제로 `SET ROLE`해야 합니다. 위의 예를 이어서, `admin` 역할에 `CREATEDB`와 `CREATEROLE`을 부여하기로 할 수 있습니다. 그러면 역할 `joe`로 연결한 세션은 이 권한을 즉시 가지지 않으며, `SET ROLE admin`을 실행한 후에만 가집니다.

그룹 역할을 없애려면 [`DROP ROLE`](sql-droprole.md)을 사용합니다.

```text
DROP ROLE name;
```

그룹 역할의 모든 멤버십은 자동으로 취소됩니다(하지만 멤버 역할은 그 외에는 영향을 받지 않습니다).
