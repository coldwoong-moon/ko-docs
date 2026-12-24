<!-- 원문: https://www.postgresql.org/docs/19/sql-grant.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# GRANT {#SQL-GRANT}

GRANT: 접근 권한을 정의합니다

## 개요

```text
GRANT { { SELECT | INSERT | UPDATE | DELETE | TRUNCATE | REFERENCES | TRIGGER | MAINTAIN }
    [, ...] | ALL [ PRIVILEGES ] }
    ON { [ TABLE ] table_name [, ...]
         | ALL TABLES IN SCHEMA schema_name [, ...] }
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { { SELECT | INSERT | UPDATE | REFERENCES } ( column_name [, ...] )
    [, ...] | ALL [ PRIVILEGES ] ( column_name [, ...] ) }
    ON [ TABLE ] table_name [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { { USAGE | SELECT | UPDATE }
    [, ...] | ALL [ PRIVILEGES ] }
    ON { SEQUENCE sequence_name [, ...]
         | ALL SEQUENCES IN SCHEMA schema_name [, ...] }
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { { CREATE | CONNECT | TEMPORARY | TEMP } [, ...] | ALL [ PRIVILEGES ] }
    ON DATABASE database_name [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { USAGE | ALL [ PRIVILEGES ] }
    ON DOMAIN domain_name [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { USAGE | ALL [ PRIVILEGES ] }
    ON FOREIGN DATA WRAPPER fdw_name [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { USAGE | ALL [ PRIVILEGES ] }
    ON FOREIGN SERVER server_name [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { EXECUTE | ALL [ PRIVILEGES ] }
    ON { { FUNCTION | PROCEDURE | ROUTINE } routine_name [ ( [ [ argmode ] [ arg_name ] arg_type [, ...] ] ) ] [, ...]
         | ALL { FUNCTIONS | PROCEDURES | ROUTINES } IN SCHEMA schema_name [, ...] }
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { USAGE | ALL [ PRIVILEGES ] }
    ON LANGUAGE lang_name [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { { SELECT | UPDATE } [, ...] | ALL [ PRIVILEGES ] }
    ON LARGE OBJECT loid [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { { SET | ALTER SYSTEM } [, ... ] | ALL [ PRIVILEGES ] }
    ON PARAMETER configuration_parameter [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { { CREATE | USAGE } [, ...] | ALL [ PRIVILEGES ] }
    ON SCHEMA schema_name [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { CREATE | ALL [ PRIVILEGES ] }
    ON TABLESPACE tablespace_name [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT { USAGE | ALL [ PRIVILEGES ] }
    ON TYPE type_name [, ...]
    TO role_specification [, ...] [ WITH GRANT OPTION ]
    [ GRANTED BY role_specification ]

GRANT role_name [, ...] TO role_specification [, ...]
    [ WITH { ADMIN | INHERIT | SET } { OPTION | TRUE | FALSE } ]
    [ GRANTED BY role_specification ]

where role_specification can be:

    [ GROUP ] role_name
  | PUBLIC
  | CURRENT_ROLE
  | CURRENT_USER
  | SESSION_USER
```

## 설명 {#SQL-GRANT-DESCRIPTION}

`GRANT` 명령에는 두 가지 기본 변형이 있습니다. 하나는 데이터베이스 객체(테이블, 열, 뷰, 외부 테이블, 시퀀스, 데이터베이스, 외부 데이터 래퍼, 외부 서버, 함수, 프로시저, 절차적 언어, 대형 객체, 구성 매개변수, 스키마, 테이블스페이스, 타입)에 대한 권한을 부여하고, 다른 하나는 역할의 멤버십을 부여합니다. 이 변형들은 여러 면에서 비슷하지만, 따로 설명해야 할 만큼 다릅니다.

### 데이터베이스 객체에 대한 GRANT {#SQL-GRANT-DESCRIPTION-OBJECTS}

`GRANT` 명령의 이 변형은 데이터베이스 객체에 대한 특정 권한을 하나 이상의 역할에 부여합니다. 이 권한은 이미 부여된 권한이 있으면 거기에 추가됩니다.

키워드 `PUBLIC`은 나중에 만들어질 수 있는 역할을 포함하여 모든 역할에 권한을 부여함을 나타냅니다. `PUBLIC`은 항상 모든 역할을 포함하는 암시적으로 정의된 그룹이라고 생각할 수 있습니다. 특정 역할은 직접 부여된 권한, 현재 자신이 멤버인 역할에 부여된 권한, `PUBLIC`에 부여된 권한을 모두 합한 권한을 갖습니다.

`WITH GRANT OPTION`을 지정하면 권한을 받은 쪽이 다시 그 권한을 다른 역할에 부여할 수 있습니다. 부여 옵션이 없으면 받은 쪽은 그렇게 할 수 없습니다. 부여 옵션은 `PUBLIC`에 부여할 수 없습니다.

`GRANTED BY`를 지정하면 지정한 역할이 권한을 부여한 것으로 기록됩니다. 역할은 다른 역할의 권한을 상속하는 경우에만 권한 부여를 그 역할이 한 것으로 돌릴 수 있습니다.

객체의 소유자(보통 객체를 만든 사용자)는 기본적으로 모든 권한을 가지므로 소유자에게 권한을 부여할 필요는 없습니다. (하지만 소유자는 안전을 위해 자신의 권한 일부를 취소할 수 있습니다.)

객체를 삭제하거나 어떤 식으로든 객체의 정의를 변경할 권리는 부여할 수 있는 권한으로 취급되지 않습니다. 이 권리는 소유자에게 고유하며 부여하거나 취소할 수 없습니다. (하지만 객체를 소유한 역할의 멤버십을 부여하거나 취소하여 비슷한 효과를 얻을 수 있습니다. 아래를 참고하세요.) 소유자는 또한 객체에 대한 모든 부여 옵션을 암시적으로 갖습니다.

가능한 권한은 다음과 같습니다.

`SELECT`
`INSERT`
`UPDATE`
`DELETE`
`TRUNCATE`
`REFERENCES`
`TRIGGER`
`CREATE`
`CONNECT`
`TEMPORARY`
`EXECUTE`
`USAGE`
`SET`
`ALTER SYSTEM`
`MAINTAIN`
:   [5.9절](ddl-priv.md)에 정의된 특정 유형의 권한입니다.

`TEMP`
:   `TEMPORARY`의 다른 표기입니다.

`ALL PRIVILEGES`
:   객체 유형에 사용할 수 있는 모든 권한을 부여합니다. `PRIVILEGES` 키워드는 엄격한 SQL에서는 필수이지만 PostgreSQL에서는 선택 사항입니다.

`FUNCTION` 구문은 일반 함수, 집계 함수, 윈도 함수에 사용할 수 있지만 프로시저에는 사용할 수 없습니다. 프로시저에는 `PROCEDURE`를 사용하세요. 또는 `ROUTINE`을 사용하여 정확한 유형에 관계없이 함수, 집계 함수, 윈도 함수, 프로시저를 가리킬 수 있습니다.

하나 이상의 스키마 안에 있는 같은 유형의 모든 객체에 대한 권한을 부여하는 옵션도 있습니다. 이 기능은 현재 테이블, 시퀀스, 함수, 프로시저에 대해서만 지원됩니다. `ALL TABLES`는 특정 객체에 대한 `GRANT` 명령과 마찬가지로 뷰와 외부 테이블에도 영향을 줍니다. `ALL FUNCTIONS`도 특정 객체에 대한 `GRANT` 명령과 마찬가지로 집계 함수와 윈도 함수에는 영향을 주지만 프로시저에는 영향을 주지 않습니다. 프로시저를 포함하려면 `ALL ROUTINES`를 사용하세요.

### 역할에 대한 GRANT {#SQL-GRANT-DESCRIPTION-ROLES}

`GRANT` 명령의 이 변형은 역할의 멤버십을 하나 이상의 다른 역할에 부여하고, 멤버십 옵션 `SET`, `INHERIT`, `ADMIN`을 수정합니다. 자세한 내용은 [21.3절](role-membership.md)을 참고하세요. 역할의 멤버십은 역할에 부여된 권한을 각 멤버가 사용할 수 있게 하고, 경우에 따라서는 역할 자체를 변경할 수 있게도 하므로 중요합니다. 하지만 실제로 부여되는 권한은 부여와 관련된 옵션에 따라 달라집니다. 기존 멤버십의 옵션을 수정하려면 갱신된 옵션 값으로 멤버십을 지정하기만 하면 됩니다.

아래에서 설명하는 각 옵션은 `TRUE`나 `FALSE`로 설정할 수 있습니다. 키워드 `OPTION`은 `TRUE`의 동의어로 허용되므로, `WITH ADMIN OPTION`은 `WITH ADMIN TRUE`의 동의어입니다. 기존 멤버십을 변경할 때 옵션을 생략하면 현재 값이 유지됩니다.

`ADMIN` 옵션을 사용하면 멤버가 다시 그 역할의 멤버십을 다른 역할에 부여하고 역할의 멤버십을 취소할 수도 있습니다. admin 옵션이 없으면 일반 사용자는 그렇게 할 수 없습니다. 역할은 자기 자신에 대해 `WITH ADMIN OPTION`을 가진 것으로 간주되지 않습니다. 데이터베이스 슈퍼유저는 누구에게나 모든 역할의 멤버십을 부여하거나 취소할 수 있습니다. 이 옵션의 기본값은 `FALSE`입니다.

`INHERIT` 옵션은 새 멤버십의 상속 상태를 제어합니다. 상속에 관한 자세한 내용은 [21.3절](role-membership.md)을 참고하세요. `TRUE`로 설정하면 새 멤버가 부여된 역할에서 상속합니다. `FALSE`로 설정하면 새 멤버는 상속하지 않습니다. 새 역할 멤버십을 만들 때 지정하지 않으면 새 멤버의 상속 속성이 기본값이 됩니다.

`SET` 옵션을 `TRUE`로 설정하면 멤버가 [`SET ROLE`](sql-set-role.md) 명령을 사용하여 부여된 역할로 변경할 수 있습니다. 역할이 다른 역할의 간접 멤버이면, 각각 `SET TRUE`를 가진 부여의 사슬이 있는 경우에만 `SET ROLE`을 사용하여 그 역할로 변경할 수 있습니다. 이 옵션의 기본값은 `TRUE`입니다.

다른 역할이 소유하는 객체를 만들거나 기존 객체의 소유권을 다른 역할에 주려면 그 역할로 `SET ROLE`을 할 수 있어야 합니다. 그러지 않으면 `ALTER ... OWNER TO`나 `CREATE DATABASE ... OWNER`와 같은 명령이 실패합니다. 하지만 역할의 권한을 상속하지만 그 역할로 `SET ROLE`을 할 수 없는 사용자는, 그 역할이 소유한 기존 객체를 조작하여(예를 들어 기존 함수를 트로이 목마로 동작하도록 다시 정의하여) 역할에 대한 완전한 접근 권한을 얻을 수도 있습니다. 따라서 역할의 권한은 상속되지만 `SET ROLE`을 통해 접근할 수는 없어야 하면, 그 역할은 SQL 객체를 소유하지 않아야 합니다.

`GRANTED BY`를 지정하면 지정한 역할이 권한을 부여한 것으로 기록됩니다. 사용자는 다른 역할의 권한을 상속하는 경우에만 권한 부여를 그 역할이 한 것으로 돌릴 수 있습니다. 부여자로 기록되는 역할은 부트스트랩 슈퍼유저가 아닌 한 대상 역할에 대한 `ADMIN OPTION`이 있어야 합니다. 부트스트랩 슈퍼유저가 아닌 부여자가 있는 것으로 기록된 부여는 그 부여자가 역할에 대한 `ADMIN OPTION`을 계속 가지고 있는지에 의존합니다. 따라서 `ADMIN OPTION`을 취소하면 종속된 부여도 취소해야 합니다.

권한의 경우와 달리 역할의 멤버십은 `PUBLIC`에 부여할 수 없습니다. 또한 이 형식의 명령은 `role_specification`에 의미 없는 단어 `GROUP`을 허용하지 않는다는 점에 유의하세요.

## 참고 {#SQL-GRANT-NOTES}

[`REVOKE`](sql-revoke.md) 명령은 접근 권한을 취소하는 데 사용됩니다.

PostgreSQL 8.1부터 사용자와 그룹의 개념은 역할이라는 한 종류의 엔터티로 통합되었습니다. 따라서 권한을 받는 대상이 사용자인지 그룹인지 식별하기 위해 키워드 `GROUP`을 사용할 필요가 더 이상 없습니다. `GROUP`은 명령에서 여전히 허용되지만 의미 없는 단어입니다.

사용자는 특정 열이나 그 테이블 전체에 대해 `SELECT`, `INSERT` 등의 권한을 가지고 있으면 그 열에 해당 작업을 수행할 수 있습니다. 테이블 수준에서 권한을 부여한 다음 한 열에 대해 취소해도 원하는 결과를 얻을 수 없습니다. 테이블 수준의 부여는 열 수준의 작업에 영향을 받지 않습니다.

객체의 소유자가 아닌 사용자가 객체에 대한 권한을 `GRANT`하려고 할 때, 그 사용자에게 객체에 대한 권한이 전혀 없으면 명령은 바로 실패합니다. 어떤 권한이든 있으면 명령은 진행되지만, 사용자가 부여 옵션을 가진 권한만 부여합니다. `GRANT ALL PRIVILEGES` 형식은 가지고 있는 부여 옵션이 없으면 경고 메시지를 발생시키고, 다른 형식은 명령에 구체적으로 이름을 지정한 권한 가운데 하나라도 부여 옵션을 가지고 있지 않으면 경고를 발생시킵니다. (원칙적으로 이 내용은 객체 소유자에게도 적용되지만, 소유자는 항상 모든 부여 옵션을 가진 것으로 취급되므로 이러한 경우는 절대 발생할 수 없습니다.)

데이터베이스 슈퍼유저는 객체 권한 설정과 관계없이 모든 객체에 접근할 수 있다는 점에 유의해야 합니다. 이는 Unix 시스템에서 `root`의 권한과 비슷합니다. `root`와 마찬가지로, 꼭 필요한 경우가 아니면 슈퍼유저로 작업하는 것은 현명하지 않습니다.

슈퍼유저가 `GRANT`나 `REVOKE` 명령을 실행하면, 명령은 영향을 받는 객체의 소유자가 실행한 것처럼 수행됩니다. 특히 그러한 명령을 통해 부여된 권한은 객체 소유자가 부여한 것으로 나타납니다. (역할 멤버십의 경우 부트스트랩 슈퍼유저가 멤버십을 부여한 것으로 나타납니다.)

영향을 받는 객체의 소유자는 아니지만 객체를 소유한 역할의 멤버이거나, 객체에 대한 권한을 `WITH GRANT OPTION`으로 가진 역할의 멤버인 역할도 `GRANT`와 `REVOKE`를 할 수 있습니다. 이 경우 실제로 객체를 소유하거나 `WITH GRANT OPTION`으로 권한을 가진 역할이 권한을 부여한 것으로 기록됩니다. 예를 들어 테이블 `t1`을 역할 `g1`이 소유하고 역할 `u1`이 `g1`의 멤버이면, `u1`은 `t1`에 대한 권한을 `u2`에 부여할 수 있지만 그 권한은 `g1`이 직접 부여한 것으로 나타납니다. 역할 `g1`의 다른 어떤 멤버라도 나중에 그 권한을 취소할 수 있습니다.

`GRANT`를 실행하는 역할이 둘 이상의 역할 멤버십 경로를 통해 필요한 권한을 간접적으로 가지고 있으면, 그 권한을 포함하는 어느 역할이 부여를 한 것으로 기록될지는 정해져 있지 않습니다. 그러한 경우에는 `SET ROLE`을 사용하여 `GRANT`를 수행할 특정 역할이 되는 것이 가장 좋은 방법입니다.

테이블에 대한 권한을 부여해도 `SERIAL` 열에 연결된 시퀀스를 포함하여 테이블이 사용하는 시퀀스로 권한이 자동으로 확장되지 않습니다. 시퀀스에 대한 권한은 따로 설정해야 합니다.

특정 권한 유형과 객체의 권한을 살펴보는 방법에 관한 자세한 정보는 [5.9절](ddl-priv.md)을 참고하세요.

## 예제 {#SQL-GRANT-EXAMPLES}

테이블 `films`에 대한 삽입 권한을 모든 사용자에게 부여하려면 다음과 같이 합니다.

```sql
GRANT INSERT ON films TO PUBLIC;
```

뷰 `kinds`에 대해 사용할 수 있는 모든 권한을 사용자 `manuel`에게 부여하려면 다음과 같이 합니다.

```sql
GRANT ALL PRIVILEGES ON kinds TO manuel;
```

위의 명령은 슈퍼유저나 `kinds`의 소유자가 실행하면 실제로 모든 권한을 부여하지만, 다른 누군가가 실행하면 그 사람이 부여 옵션을 가진 권한만 부여한다는 점에 유의하세요.

역할 `admins`의 멤버십을 사용자 `joe`에게 부여하려면 다음과 같이 합니다.

```sql
GRANT admins TO joe;
```

## 호환성 {#SQL-GRANT-COMPATIBILITY}

SQL 표준에 따르면 `ALL PRIVILEGES`의 `PRIVILEGES` 키워드는 필수입니다. SQL 표준은 명령 하나에서 둘 이상의 객체에 대한 권한을 설정하는 것을 지원하지 않습니다.

PostgreSQL에서는 객체 소유자가 자신의 일반 권한을 취소할 수 있습니다. 예를 들어 테이블 소유자는 자신의 `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE` 권한을 취소하여 테이블을 자신에게 읽기 전용으로 만들 수 있습니다. SQL 표준에 따르면 이는 불가능합니다. 그 이유는 PostgreSQL이 소유자의 권한을 소유자가 자기 자신에게 부여한 것으로 취급하기 때문이며, 따라서 소유자는 그 권한을 취소할 수도 있습니다. SQL 표준에서는 소유자의 권한을 가상의 엔터티 "\_SYSTEM"이 부여한 것으로 봅니다. 소유자는 "\_SYSTEM"이 아니므로 이 권리를 취소할 수 없습니다.

SQL 표준에 따르면 부여 옵션을 `PUBLIC`에 부여할 수 있습니다. PostgreSQL은 역할에 부여 옵션을 부여하는 것만 지원합니다.

SQL 표준에서는 `GRANTED BY` 옵션에 `CURRENT_USER`나 `CURRENT_ROLE`만 지정할 수 있습니다. 다른 변형은 PostgreSQL 확장입니다.

SQL 표준은 다른 종류의 객체, 즉 문자 집합, 콜레이션, 변환(translation)에 대한 `USAGE` 권한을 제공합니다.

SQL 표준에서 시퀀스에는 `USAGE` 권한만 있으며, 이 권한은 PostgreSQL의 함수 `nextval`과 동등한 `NEXT VALUE FOR` 표현식의 사용을 제어합니다. 시퀀스 권한 `SELECT`와 `UPDATE`는 PostgreSQL 확장입니다. 시퀀스 `USAGE` 권한을 `currval` 함수에 적용하는 것도 (함수 자체와 마찬가지로) PostgreSQL 확장입니다.

데이터베이스, 테이블스페이스, 스키마, 언어, 구성 매개변수에 대한 권한은 PostgreSQL 확장입니다.

## 함께 보기

-   [REVOKE](sql-revoke.md)
-   [ALTER DEFAULT PRIVILEGES](sql-alterdefaultprivileges.md)
