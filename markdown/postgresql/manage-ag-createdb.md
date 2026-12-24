<!-- 원문: https://www.postgresql.org/docs/19/manage-ag-createdb.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 22.2. 데이터베이스 생성하기 {#MANAGE-AG-CREATEDB}

데이터베이스를 생성하려면 PostgreSQL 서버가 실행 중이어야 합니다([18.3절](server-start.md) 참고).

데이터베이스는 SQL 명령 [CREATE DATABASE](sql-createdatabase.md)로 생성합니다.

```text
CREATE DATABASE name;
```

여기서 `name`은 SQL 식별자의 일반적인 규칙을 따릅니다. 현재 역할이 자동으로 새 데이터베이스의 소유자가 됩니다. 나중에 데이터베이스를 제거하는 것은 데이터베이스 소유자의 권한입니다(제거하면 소유자가 다른 객체를 포함하여 그 안의 모든 객체도 제거됩니다).

데이터베이스 생성은 제한된 작업입니다. 권한을 부여하는 방법은 [21.2절](role-attributes.md)을 참고하세요.

`CREATE DATABASE` 명령을 실행하려면 데이터베이스 서버에 연결되어 있어야 하므로, 각 사이트에서 *첫 번째* 데이터베이스를 어떻게 생성할 수 있는지에 대한 의문이 남습니다. 첫 번째 데이터베이스는 데이터 저장 영역이 초기화될 때 항상 `initdb` 명령이 생성합니다. ([18.2절](creating-cluster.md)을 참고하세요.) 이 데이터베이스의 이름은 `postgres`입니다. 따라서 첫 번째 "일반" 데이터베이스를 생성하려면 `postgres`에 연결하면 됩니다.

데이터베이스 클러스터를 초기화하는 동안 두 개의 추가 데이터베이스 `template1`과 `template0`도 생성됩니다. 클러스터 안에 새 데이터베이스가 생성될 때마다 사실상 `template1`이 복제됩니다. 따라서 `template1`에 가한 모든 변경은 이후에 생성되는 모든 데이터베이스에 전파됩니다. 이 때문에 새로 생성되는 모든 데이터베이스에 전파되기를 원하지 않는 한 `template1`에 객체를 생성하지 마세요. `template0`은 `template1`의 원래 내용을 손대지 않은 상태로 보관하는 사본입니다. 이런 사이트별 추가 사항이 없는 데이터베이스를 만드는 것이 중요할 때는 `template1` 대신 이것을 복제할 수 있습니다. 자세한 내용은 [22.3절](manage-ag-templatedbs.md)에 나옵니다.

편의를 위해 셸에서 실행하여 새 데이터베이스를 생성할 수 있는 프로그램인 `createdb`가 있습니다.

```text
createdb dbname
```

`createdb`는 마법을 부리지 않습니다. `postgres` 데이터베이스에 연결하여 위에서 설명한 그대로 `CREATE DATABASE` 명령을 실행할 뿐입니다. [createdb](app-createdb.md) 레퍼런스 페이지에 호출 방법에 대한 자세한 내용이 있습니다. 인수 없이 `createdb`를 실행하면 현재 사용자 이름으로 된 데이터베이스가 생성된다는 점에 유의하세요.

!!! note "Note"

    [20장](client-authentication.md)에는 주어진 데이터베이스에 연결할 수 있는 사람을 제한하는 방법에 대한 정보가 있습니다.

때로는 다른 사람을 위해 데이터베이스를 생성하고, 그 사람이 새 데이터베이스의 소유자가 되어 직접 구성하고 관리할 수 있게 하고 싶을 수 있습니다. 그렇게 하려면 다음 명령 중 하나를 사용합니다.

```sql
CREATE DATABASE dbname OWNER rolename;
```

위는 SQL 환경에서 실행하는 방법이고, 다음은

```text
createdb -O rolename dbname
```

셸에서 실행하는 방법입니다. 슈퍼유저만 다른 사람을 위해(즉, 자신이 멤버가 아닌 역할을 위해) 데이터베이스를 생성할 수 있습니다.
