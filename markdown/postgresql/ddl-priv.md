<!-- 원문: https://www.postgresql.org/docs/19/ddl-priv.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 5.9. 권한 {#DDL-PRIV}

객체가 생성되면 소유자가 할당됩니다. 소유자는 보통 생성 문을 실행한 역할입니다. 대부분의 객체 종류에서 초기 상태에는 소유자(또는 슈퍼유저)만 객체로 무엇이든 할 수 있습니다. 다른 역할이 객체를 사용할 수 있게 하려면 *권한*을 부여해야 합니다.

권한에는 `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER`, `CREATE`, `CONNECT`, `TEMPORARY`, `EXECUTE`, `USAGE`, `SET`, `ALTER SYSTEM`, `MAINTAIN`과 같은 여러 종류가 있습니다. 특정 객체에 적용할 수 있는 권한은 객체의 타입(테이블, 함수 등)에 따라 다릅니다. 이러한 권한의 의미에 관한 자세한 내용은 아래에 나옵니다. 이후의 절과 장에서도 이러한 권한을 어떻게 사용하는지 보여 줍니다.

객체를 수정하거나 삭제할 권리는 객체의 소유자라는 지위에 내재된 것이며, 그 자체를 부여하거나 회수할 수 없습니다. (하지만 모든 권한과 마찬가지로 이 권리도 소유 역할의 구성원이 상속할 수 있습니다. [21.3절](role-membership.md)을 참고하세요.)

객체의 종류에 맞는 `ALTER` 명령을 사용하여 객체에 새 소유자를 할당할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
ALTER TABLE table_name OWNER TO new_owner;
```

슈퍼유저는 언제나 이 작업을 할 수 있습니다. 일반 역할은 객체의 현재 소유자이면서(또는 소유 역할의 권한을 상속하면서) 새 소유 역할로 `SET ROLE`할 수 있는 경우에만 할 수 있습니다. 이전 소유자의 모든 객체 권한은 소유권과 함께 새 소유자에게 이전됩니다.

권한을 할당하려면 [GRANT](sql-grant.md) 명령을 사용합니다. 예를 들어 `joe`가 기존 역할이고 `accounts`가 기존 테이블이라면, 다음과 같이 테이블을 갱신할 권한을 부여할 수 있습니다.

```sql
GRANT UPDATE ON accounts TO joe;
```

특정 권한 대신 `ALL`을 쓰면 해당 객체 타입과 관련된 모든 권한을 부여합니다.

특별한 "역할" 이름인 `PUBLIC`을 사용하여 시스템의 모든 역할에 권한을 부여할 수 있습니다. 또한 데이터베이스의 사용자가 많을 때 권한 관리를 돕기 위해 "그룹" 역할을 설정할 수 있습니다. 자세한 내용은 [21장](user-manag.md)을 참고하세요.

이전에 부여한 권한을 회수하려면 이름도 알맞은 [REVOKE](sql-revoke.md) 명령을 사용합니다.

```sql
REVOKE ALL ON accounts FROM PUBLIC;
```

보통은 객체의 소유자(또는 슈퍼유저)만 객체에 대한 권한을 부여하거나 회수할 수 있습니다. 하지만 "권한 부여 옵션과 함께(with grant option)" 권한을 부여할 수도 있으며, 이 경우 권한을 받은 쪽이 다른 역할에 다시 그 권한을 부여할 수 있습니다. 이후 권한 부여 옵션이 회수되면, 그 수혜자로부터 (직접 또는 부여의 연쇄를 통해) 권한을 받은 모든 역할이 권한을 잃습니다. 자세한 내용은 [GRANT](sql-grant.md)와 [REVOKE](sql-revoke.md) 레퍼런스 페이지를 참고하세요.

객체의 소유자는 자신의 일반 권한을 회수하도록 선택할 수 있습니다. 예를 들어 다른 사람들뿐만 아니라 자기 자신에게도 테이블을 읽기 전용으로 만들 수 있습니다. 하지만 소유자는 항상 모든 권한 부여 옵션을 가진 것으로 취급되므로 언제든지 자신의 권한을 다시 부여할 수 있습니다.

사용할 수 있는 권한은 다음과 같습니다.

<a id="DDL-PRIV-SELECT"></a>`SELECT`
:   테이블, 뷰, 구체화된 뷰 또는 그 밖의 테이블과 비슷한 객체의 모든 열이나 특정 열에 대한 `SELECT`를 허용합니다. `COPY TO`의 사용도 허용합니다. 이 권한은 `UPDATE`, `DELETE`, `MERGE`에서 기존 열 값을 참조하는 데에도 필요합니다. 시퀀스의 경우 이 권한은 `currval` 함수의 사용도 허용합니다. 대형 객체의 경우 이 권한은 객체를 읽을 수 있게 합니다.

<a id="DDL-PRIV-INSERT"></a>`INSERT`
:   테이블, 뷰 등에 새 행을 `INSERT`하는 것을 허용합니다. 특정 열에 부여할 수 있으며, 이 경우 `INSERT` 명령에서 해당 열에만 값을 대입할 수 있습니다(따라서 다른 열은 기본값을 받습니다). `COPY FROM`의 사용도 허용합니다.

<a id="DDL-PRIV-UPDATE"></a>`UPDATE`
:   테이블, 뷰 등의 모든 열이나 특정 열에 대한 `UPDATE`를 허용합니다. (실제로 단순하지 않은 `UPDATE` 명령에는 `SELECT` 권한도 필요합니다. 어떤 행을 갱신할지 결정하거나 열의 새 값을 계산하려면 테이블 열을 참조해야 하기 때문입니다.) `SELECT ... FOR UPDATE`와 `SELECT ... FOR SHARE`에도 `SELECT` 권한 외에 적어도 하나의 열에 대한 이 권한이 필요합니다. 시퀀스의 경우 이 권한은 `nextval`과 `setval` 함수의 사용을 허용합니다. 대형 객체의 경우 이 권한은 객체에 쓰거나 객체를 자르는 것을 허용합니다.

<a id="DDL-PRIV-DELETE"></a>`DELETE`
:   테이블, 뷰 등에서 행을 `DELETE`하는 것을 허용합니다. (실제로 단순하지 않은 `DELETE` 명령에는 `SELECT` 권한도 필요합니다. 어떤 행을 삭제할지 결정하려면 테이블 열을 참조해야 하기 때문입니다.)

<a id="DDL-PRIV-TRUNCATE"></a>`TRUNCATE`
:   테이블에 대한 `TRUNCATE`를 허용합니다.

<a id="DDL-PRIV-REFERENCES"></a>`REFERENCES`
:   테이블이나 테이블의 특정 열을 참조하는 외래 키 제약 조건의 생성을 허용합니다. 이 권한을 부여할 때는 매우 주의해야 합니다. 외래 키를 생성하는 사용자는 그 외래 키를 강제할 때 캐스트 함수 같은 임의의 함수가 호출되도록 만들 수 있으며, 그런 함수는 테이블 소유자의 권한으로 호출되기 때문입니다.

<a id="DDL-PRIV-TRIGGER"></a>`TRIGGER`
:   테이블, 뷰 등에 대한 트리거 생성을 허용합니다. 테이블이나 뷰에 추가된 모든 트리거는 그것을 수정하는 사용자의 권한으로 실행되므로, 이 권한을 부여할 때는 매우 주의해야 합니다.

<a id="DDL-PRIV-CREATE"></a>`CREATE`
:   데이터베이스의 경우 데이터베이스 안에 새 스키마와 퍼블리케이션을 생성하고, 신뢰할 수 있는 확장을 설치하는 것을 허용합니다.

    스키마의 경우 스키마 안에 새 객체를 생성하는 것을 허용합니다. 기존 객체의 이름을 바꾸려면 객체를 소유하면서 *동시에* 그 객체가 들어 있는 스키마에 대한 이 권한이 있어야 합니다.

    테이블스페이스의 경우 테이블스페이스 안에 테이블, 인덱스, 임시 파일을 생성하고, 그 테이블스페이스를 기본 테이블스페이스로 하는 데이터베이스를 생성하는 것을 허용합니다.

    이 권한을 회수해도 기존 객체의 존재나 위치는 바뀌지 않는다는 점에 유의하세요.

<a id="DDL-PRIV-CONNECT"></a>`CONNECT`
:   권한을 받은 역할이 데이터베이스에 접속하는 것을 허용합니다. 이 권한은 (`pg_hba.conf`가 부과한 제한을 검사하는 것에 더해) 연결을 시작할 때 검사됩니다.

<a id="DDL-PRIV-TEMPORARY"></a>`TEMPORARY`
:   데이터베이스를 사용하는 동안 임시 테이블을 생성하는 것을 허용합니다.

<a id="DDL-PRIV-EXECUTE"></a>`EXECUTE`
:   함수나 프로시저를 호출하는 것을 허용하며, 함수를 기반으로 구현된 연산자의 사용도 포함합니다. 이것은 함수와 프로시저에 적용할 수 있는 유일한 권한 유형입니다.

<a id="DDL-PRIV-USAGE"></a>`USAGE`
:   절차적 언어의 경우 해당 언어로 함수를 생성하는 데 그 언어를 사용하는 것을 허용합니다. 이것은 절차적 언어에 적용할 수 있는 유일한 권한 유형입니다.

    스키마의 경우 스키마에 들어 있는 객체에 대한 접근을 허용합니다(객체 자체의 권한 요구 사항도 충족된다고 가정합니다). 본질적으로 권한을 받은 역할이 스키마 안의 객체를 "조회"할 수 있게 합니다. 이 권한이 없어도 예를 들어 시스템 카탈로그를 쿼리하여 객체 이름을 볼 수는 있습니다. 또한 이 권한을 회수한 뒤에도 기존 세션에는 이전에 이 조회를 수행한 문이 있을 수 있으므로, 객체 접근을 막는 완전히 안전한 방법은 아닙니다.

    시퀀스의 경우 `currval`과 `nextval` 함수의 사용을 허용합니다.

    타입과 도메인의 경우 테이블, 함수 및 그 밖의 스키마 객체를 생성할 때 해당 타입이나 도메인을 사용하는 것을 허용합니다. (이 권한이 쿼리에 나타나는 해당 타입의 값처럼 타입의 모든 "사용"을 제어하는 것은 아닙니다. 타입에 의존하는 객체가 생성되는 것만 막습니다. 이 권한의 주된 목적은 어떤 사용자가 타입에 대한 의존성을 만들 수 있는지 제어하는 것입니다. 의존성이 생기면 소유자가 나중에 타입을 변경하지 못할 수 있습니다.)

    외부 데이터 래퍼의 경우 외부 데이터 래퍼를 사용하는 새 서버의 생성을 허용합니다.

    외부 서버의 경우 서버를 사용하는 외부 테이블의 생성을 허용합니다. 권한을 받은 역할은 해당 서버와 연결된 자신의 사용자 매핑을 생성, 변경, 삭제할 수도 있습니다.

<a id="DDL-PRIV-SET"></a>`SET`
:   현재 세션 안에서 서버 구성 매개변수를 새 값으로 설정하는 것을 허용합니다. (이 권한은 모든 매개변수에 부여할 수 있지만, 보통 설정하는 데 슈퍼유저 권한이 필요한 매개변수가 아니면 의미가 없습니다.)

<a id="DDL-PRIV-ALTER-SYSTEM"></a>`ALTER SYSTEM`
:   [ALTER SYSTEM](sql-altersystem.md) 명령을 사용하여 서버 구성 매개변수를 새 값으로 구성하는 것을 허용합니다.

<a id="DDL-PRIV-MAINTAIN"></a>`MAINTAIN`
:   릴레이션에 대해 `VACUUM`, `ANALYZE`, `CLUSTER`, `REPACK`, `REFRESH MATERIALIZED VIEW`, `REINDEX`, `LOCK TABLE`과 데이터베이스 객체 통계 조작 함수([표 9.106](functions-admin.md#FUNCTIONS-ADMIN-STATSMOD) 참고)를 허용합니다.

다른 명령에 필요한 권한은 해당 명령의 레퍼런스 페이지에 나열되어 있습니다.

<a id="DDL-PRIV-DEFAULT"></a>PostgreSQL은 일부 타입의 객체를 생성할 때 기본적으로 `PUBLIC`에 권한을 부여합니다. 테이블, 테이블 열, 시퀀스, 외부 데이터 래퍼, 외부 서버, 대형 객체, 스키마, 테이블스페이스, 구성 매개변수에 대해서는 기본적으로 `PUBLIC`에 권한을 부여하지 않습니다. 다른 타입의 객체에 대해 `PUBLIC`에 부여되는 기본 권한은 다음과 같습니다. 데이터베이스에는 `CONNECT`와 `TEMPORARY`(임시 테이블 생성) 권한, 함수와 프로시저에는 `EXECUTE` 권한, 언어와 데이터 타입(도메인 포함)에는 `USAGE` 권한입니다. 물론 객체 소유자는 기본 권한과 명시적으로 부여된 권한을 모두 `REVOKE`할 수 있습니다. (보안을 최대화하려면 객체를 생성하는 트랜잭션에서 `REVOKE`를 실행하세요. 그러면 다른 사용자가 객체를 사용할 수 있는 틈이 없습니다.) 또한 이러한 기본 권한 설정은 [ALTER DEFAULT PRIVILEGES](sql-alterdefaultprivileges.md) 명령을 사용하여 재정의할 수 있습니다.

[표 5.1](#PRIVILEGE-ABBREVS-TABLE)은 *ACL* 값에서 이러한 권한 유형에 사용하는 한 글자 약어를 보여 줍니다. 이 글자들은 아래에 나열된 [psql](app-psql.md) 명령의 출력이나 시스템 카탈로그의 ACL 열에서 볼 수 있습니다.

<a id="PRIVILEGE-ABBREVS-TABLE"></a>**표 5.1. ACL 권한 약어**

| 권한 | 약어 | 적용 가능한 객체 타입 |
| --- | --- | --- |
| `SELECT` | `r` ("읽기(read)") | `LARGE OBJECT`, `SEQUENCE`, `TABLE`(및 테이블과 비슷한 객체), 테이블 열 |
| `INSERT` | `a` ("추가(append)") | `TABLE`, 테이블 열 |
| `UPDATE` | `w` ("쓰기(write)") | `LARGE OBJECT`, `SEQUENCE`, `TABLE`, 테이블 열 |
| `DELETE` | `d` | `TABLE` |
| `TRUNCATE` | `D` | `TABLE` |
| `REFERENCES` | `x` | `TABLE`, 테이블 열 |
| `TRIGGER` | `t` | `TABLE` |
| `CREATE` | `C` | `DATABASE`, `SCHEMA`, `TABLESPACE` |
| `CONNECT` | `c` | `DATABASE` |
| `TEMPORARY` | `T` | `DATABASE` |
| `EXECUTE` | `X` | `FUNCTION`, `PROCEDURE` |
| `USAGE` | `U` | `DOMAIN`, `FOREIGN DATA WRAPPER`, `FOREIGN SERVER`, `LANGUAGE`, `SCHEMA`, `SEQUENCE`, `TYPE` |
| `SET` | `s` | `PARAMETER` |
| `ALTER SYSTEM` | `A` | `PARAMETER` |
| `MAINTAIN` | `m` | `TABLE` |

[표 5.2](#PRIVILEGES-SUMMARY-TABLE)는 위에 나온 약어를 사용하여 각 타입의 SQL 객체에서 사용할 수 있는 권한을 요약합니다. 각 객체 타입의 권한 설정을 살펴보는 데 사용할 수 있는 psql 명령도 보여 줍니다.

<a id="PRIVILEGES-SUMMARY-TABLE"></a>**표 5.2. 접근 권한 요약**

| 객체 타입 | 모든 권한 | 기본 `PUBLIC` 권한 | psql 명령 |
| --- | --- | --- | --- |
| `DATABASE` | `CTc` | `Tc` | `\l` |
| `DOMAIN` | `U` | `U` | `\dD+` |
| `FUNCTION` 또는 `PROCEDURE` | `X` | `X` | `\df+` |
| `FOREIGN DATA WRAPPER` | `U` | 없음 | `\dew+` |
| `FOREIGN SERVER` | `U` | 없음 | `\des+` |
| `LANGUAGE` | `U` | `U` | `\dL+` |
| `LARGE OBJECT` | `rw` | 없음 | `\dl+` |
| `PARAMETER` | `sA` | 없음 | `\dconfig+` |
| `SCHEMA` | `UC` | 없음 | `\dn+` |
| `SEQUENCE` | `rwU` | 없음 | `\dp` |
| `TABLE` (및 테이블과 비슷한 객체) | `arwdDxtm` | 없음 | `\dp` |
| 테이블 열 | `arwx` | 없음 | `\dp` |
| `TABLESPACE` | `C` | 없음 | `\db+` |
| `TYPE` | `U` | `U` | `\dT+` |

특정 객체에 부여된 권한은 `aclitem` 항목의 목록으로 표시되며, 각 항목의 형식은 다음과 같습니다.

```text
grantee=privilege-abbreviation[*].../grantor
```

각 `aclitem`은 특정 부여자가 한 수혜자에게 부여한 모든 권한을 나열합니다. 특정 권한은 [표 5.1](#PRIVILEGE-ABBREVS-TABLE)의 한 글자 약어로 나타내며, 권한 부여 옵션과 함께 부여된 경우 `*`를 덧붙입니다. 예를 들어 `calvin=r*w/hobbes`는 `calvin` 역할이 권한 부여 옵션(`*`)이 있는 `SELECT`(`r`) 권한과 부여할 수 없는 `UPDATE`(`w`) 권한을 가지고 있으며, 둘 다 `hobbes` 역할이 부여했음을 나타냅니다. `calvin`이 같은 객체에 대해 다른 부여자가 부여한 권한도 가지고 있다면 별도의 `aclitem` 항목으로 나타납니다. `aclitem`에서 비어 있는 수혜자 필드는 `PUBLIC`을 뜻합니다.

예를 들어 사용자 `miriam`이 `mytable` 테이블을 생성하고 다음과 같이 한다고 가정해 보겠습니다.

```sql
GRANT SELECT ON mytable TO PUBLIC;
GRANT SELECT, UPDATE, INSERT ON mytable TO admin;
GRANT SELECT (col1), UPDATE (col1) ON mytable TO miriam_rw;
```

그러면 psql의 `\dp` 명령은 다음과 같이 표시합니다.

```text
=> \dp mytable
                                  Access privileges
 Schema |  Name   | Type  |   Access privileges    |   Column privileges   | Policies
--------+---------+-------+------------------------+-----------------------+----------
 public | mytable | table | miriam=arwdDxtm/miriam+| col1:                +|
        |         |       | =r/miriam             +|   miriam_rw=rw/miriam |
        |         |       | admin=arw/miriam       |                       |
(1 row)
```

주어진 객체의 "Access privileges" 열이 비어 있으면 객체에 기본 권한이 있다는 뜻입니다(즉 관련 시스템 카탈로그의 권한 항목이 null입니다). 기본 권한에는 항상 소유자의 모든 권한이 포함되며, 위에서 설명한 대로 객체 타입에 따라 `PUBLIC`에 대한 일부 권한이 포함될 수 있습니다. 객체에 대한 첫 번째 `GRANT`나 `REVOKE`는 기본 권한을 실체화한 다음(예를 들어 `miriam=arwdDxt/miriam`을 생성) 지정한 요청에 따라 수정합니다. 마찬가지로 "Column privileges"에는 기본값이 아닌 권한을 가진 열의 항목만 표시됩니다. (참고: 여기에서 "기본 권한"은 항상 객체 타입의 내장된 기본 권한을 뜻합니다. `ALTER DEFAULT PRIVILEGES` 명령으로 권한이 영향을 받은 객체는 항상 `ALTER`의 효과가 포함된 명시적인 권한 항목과 함께 표시됩니다.)

소유자의 암시적 권한 부여 옵션은 접근 권한 표시에 나타나지 않는다는 점에 주목하세요. `*`는 권한 부여 옵션이 누군가에게 명시적으로 부여된 경우에만 나타납니다.

객체의 권한 항목이 null은 아니지만 비어 있으면 "Access privileges" 열에 `(none)`이 표시됩니다. 이것은 객체의 소유자에게조차 권한이 전혀 부여되지 않았다는 뜻이며, 드문 상황입니다. (이 경우에도 소유자는 암시적 권한 부여 옵션을 가지고 있으므로 자신에게 권한을 다시 부여할 수 있지만, 지금은 아무 권한도 없습니다.)
