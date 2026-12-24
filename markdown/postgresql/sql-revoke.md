<!-- 원문: https://www.postgresql.org/docs/19/sql-revoke.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# REVOKE {#SQL-REVOKE}

REVOKE: 접근 권한을 제거합니다

## 개요

```text
REVOKE [ GRANT OPTION FOR ]
    { { SELECT | INSERT | UPDATE | DELETE | TRUNCATE | REFERENCES | TRIGGER | MAINTAIN }
    [, ...] | ALL [ PRIVILEGES ] }
    ON { [ TABLE ] table_name [, ...]
         | ALL TABLES IN SCHEMA schema_name [, ...] }
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { { SELECT | INSERT | UPDATE | REFERENCES } ( column_name [, ...] )
    [, ...] | ALL [ PRIVILEGES ] ( column_name [, ...] ) }
    ON [ TABLE ] table_name [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { { USAGE | SELECT | UPDATE }
    [, ...] | ALL [ PRIVILEGES ] }
    ON { SEQUENCE sequence_name [, ...]
         | ALL SEQUENCES IN SCHEMA schema_name [, ...] }
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { { CREATE | CONNECT | TEMPORARY | TEMP } [, ...] | ALL [ PRIVILEGES ] }
    ON DATABASE database_name [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { USAGE | ALL [ PRIVILEGES ] }
    ON DOMAIN domain_name [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { USAGE | ALL [ PRIVILEGES ] }
    ON FOREIGN DATA WRAPPER fdw_name [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { USAGE | ALL [ PRIVILEGES ] }
    ON FOREIGN SERVER server_name [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { EXECUTE | ALL [ PRIVILEGES ] }
    ON { { FUNCTION | PROCEDURE | ROUTINE } function_name [ ( [ [ argmode ] [ arg_name ] arg_type [, ...] ] ) ] [, ...]
         | ALL { FUNCTIONS | PROCEDURES | ROUTINES } IN SCHEMA schema_name [, ...] }
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { USAGE | ALL [ PRIVILEGES ] }
    ON LANGUAGE lang_name [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { { SELECT | UPDATE } [, ...] | ALL [ PRIVILEGES ] }
    ON LARGE OBJECT loid [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { { SET | ALTER SYSTEM } [, ...] | ALL [ PRIVILEGES ] }
    ON PARAMETER configuration_parameter [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { { CREATE | USAGE } [, ...] | ALL [ PRIVILEGES ] }
    ON SCHEMA schema_name [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { CREATE | ALL [ PRIVILEGES ] }
    ON TABLESPACE tablespace_name [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { USAGE | ALL [ PRIVILEGES ] }
    ON TYPE type_name [, ...]
    FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

REVOKE [ { ADMIN | INHERIT | SET } OPTION FOR ]
    role_name [, ...] FROM role_specification [, ...]
    [ GRANTED BY role_specification ]
    [ CASCADE | RESTRICT ]

where role_specification can be:

    [ GROUP ] role_name
  | PUBLIC
  | CURRENT_ROLE
  | CURRENT_USER
  | SESSION_USER
```

## 설명 {#SQL-REVOKE-DESCRIPTION}

`REVOKE` 명령은 이전에 부여한 권한을 하나 이상의 역할에서 취소합니다. 키워드 `PUBLIC`은 모든 역할로 이루어진 암시적으로 정의된 그룹을 가리킵니다.

권한 유형의 의미는 [`GRANT`](sql-grant.md) 명령의 설명을 참고하세요.

특정 역할은 직접 부여된 권한, 현재 자신이 멤버인 역할에 부여된 권한, `PUBLIC`에 부여된 권한을 모두 합한 권한을 갖는다는 점에 유의하세요. 따라서 예를 들어 `PUBLIC`에서 `SELECT` 권한을 취소한다고 해서 반드시 모든 역할이 객체에 대한 `SELECT` 권한을 잃는 것은 아닙니다. 직접 부여받았거나 다른 역할을 통해 부여받은 역할은 여전히 그 권한을 갖습니다. 마찬가지로 사용자에게서 `SELECT`를 취소하더라도 `PUBLIC`이나 다른 멤버십 역할이 여전히 `SELECT` 권리를 가지고 있으면 그 사용자가 `SELECT`를 사용하는 것을 막지 못할 수 있습니다.

`GRANT OPTION FOR`를 지정하면 권한 자체가 아니라 권한에 대한 부여 옵션만 취소됩니다. 그러지 않으면 권한과 부여 옵션이 모두 취소됩니다.

`GRANTED BY`를 지정하면 지정한 역할이 부여한 권한만 취소됩니다. 역할은 다른 역할의 권한을 상속하는 경우에만 그 역할이 한 부여를 취소할 수 있습니다.

사용자가 부여 옵션과 함께 권한을 가지고 있고 이를 다른 사용자에게 부여했으면, 그 다른 사용자가 가진 권한을 종속 권한이라고 합니다. 첫 번째 사용자가 가진 권한이나 부여 옵션을 취소하려고 하는데 종속 권한이 존재하면, `CASCADE`를 지정한 경우 그 종속 권한도 취소되고, 지정하지 않은 경우 취소 동작이 실패합니다. 이 재귀적 취소는 이 `REVOKE` 명령의 대상인 사용자까지 추적할 수 있는 사용자의 사슬을 통해 부여된 권한에만 영향을 줍니다. 따라서 권한이 다른 사용자를 통해서도 부여되었으면, 영향을 받는 사용자는 사실상 그 권한을 유지할 수도 있습니다.

테이블에 대한 권한을 취소하면 테이블의 각 열에 대한 해당 열 권한(있는 경우)도 자동으로 취소됩니다. 반면 역할이 테이블에 대한 권한을 부여받았으면, 개별 열에서 같은 권한을 취소해도 아무런 효과가 없습니다.

역할의 멤버십을 취소할 때는 `GRANT OPTION` 대신 `ADMIN OPTION`이라고 하지만 동작은 비슷합니다. PostgreSQL 16 이전 릴리스에서는 역할 멤버십의 부여에 대해 종속 권한을 추적하지 않았으므로 역할 멤버십에는 `CASCADE`가 아무런 효과가 없었다는 점에 유의하세요. 이제는 그렇지 않습니다. 또한 이 형식의 명령은 `role_specification`에 의미 없는 단어 `GROUP`을 허용하지 않는다는 점에 유의하세요.

기존 역할 부여에서 `ADMIN OPTION`을 제거할 수 있는 것과 마찬가지로 `INHERIT OPTION`이나 `SET OPTION`을 취소할 수도 있습니다. 이는 해당 옵션의 값을 `FALSE`로 설정하는 것과 동등합니다.

## 참고 {#SQL-REVOKE-NOTES}

사용자는 자신이 직접 부여한 권한만 취소할 수 있습니다. 예를 들어 사용자 A가 사용자 B에게 부여 옵션과 함께 권한을 부여하고, 사용자 B가 다시 사용자 C에게 권한을 부여했으면, 사용자 A는 C에게서 직접 권한을 취소할 수 없습니다. 대신 사용자 A는 사용자 B에게서 부여 옵션을 취소하고 `CASCADE` 옵션을 사용하여 권한이 다시 사용자 C에게서 취소되게 할 수 있습니다. 또 다른 예로, A와 B가 모두 C에게 같은 권한을 부여했으면 A는 자신의 부여는 취소할 수 있지만 B의 부여는 취소할 수 없으므로 C는 사실상 여전히 그 권한을 갖습니다.

객체의 소유자가 아닌 사용자가 객체에 대한 권한을 `REVOKE`하려고 할 때, 그 사용자에게 객체에 대한 권한이 전혀 없으면 명령은 바로 실패합니다. 어떤 권한이든 있으면 명령은 진행되지만, 사용자가 부여 옵션을 가진 권한만 취소합니다. `REVOKE ALL PRIVILEGES` 형식은 가지고 있는 부여 옵션이 없으면 경고 메시지를 발생시키고, 다른 형식은 명령에 구체적으로 이름을 지정한 권한 가운데 하나라도 부여 옵션을 가지고 있지 않으면 경고를 발생시킵니다. (원칙적으로 이 내용은 객체 소유자에게도 적용되지만, 소유자는 항상 모든 부여 옵션을 가진 것으로 취급되므로 이러한 경우는 절대 발생할 수 없습니다.)

슈퍼유저가 `GRANT`나 `REVOKE` 명령을 실행하면, 명령은 영향을 받는 객체의 소유자가 실행한 것처럼 수행됩니다. (역할에는 소유자가 없으므로, 역할 멤버십의 `GRANT`의 경우 명령은 부트스트랩 슈퍼유저가 실행한 것처럼 수행됩니다.) 모든 권한은 궁극적으로 (부여 옵션의 사슬을 통해 간접적으로일 수도 있지만) 객체 소유자에게서 나오므로, 슈퍼유저는 모든 권한을 취소할 수 있습니다. 하지만 이를 위해 위에서 설명한 것처럼 `CASCADE`를 사용해야 할 수도 있습니다.

영향을 받는 객체의 소유자는 아니지만 객체를 소유한 역할의 멤버이거나, 객체에 대한 권한을 `WITH GRANT OPTION`으로 가진 역할의 멤버인 역할도 `REVOKE`를 할 수 있습니다. 이 경우 명령은 실제로 객체를 소유하거나 `WITH GRANT OPTION`으로 권한을 가진, 그 멤버가 속한 역할이 실행한 것처럼 수행됩니다. 예를 들어 테이블 `t1`을 역할 `g1`이 소유하고 역할 `u1`이 `g1`의 멤버이면, `u1`은 `g1`이 부여한 것으로 기록된 `t1`에 대한 권한을 취소할 수 있습니다. 여기에는 `u1`이 한 부여뿐 아니라 역할 `g1`의 다른 멤버가 한 부여도 포함됩니다.

`REVOKE`를 실행하는 역할이 둘 이상의 역할 멤버십 경로를 통해 권한을 간접적으로 가지고 있으면, 그 권한을 포함하는 어느 역할이 명령을 수행하는 데 사용될지는 정해져 있지 않습니다. 그러한 경우에는 `GRANTED BY`를 사용하여 어느 역할로 `REVOKE`를 수행할지 지정하는 것이 가장 좋은 방법입니다. 그렇게 하지 않으면 의도한 것과 다른 권한이 취소되거나 아무것도 취소되지 않을 수 있습니다.

특정 권한 유형과 객체의 권한을 살펴보는 방법에 관한 자세한 정보는 [5.9절](ddl-priv.md)을 참고하세요.

## 예제 {#SQL-REVOKE-EXAMPLES}

테이블 `films`에 대한 공개 삽입 권한을 취소하려면 다음과 같이 합니다.

```sql
REVOKE INSERT ON films FROM PUBLIC;
```

뷰 `kinds`에 대한 모든 권한을 사용자 `manuel`에게서 취소하려면 다음과 같이 합니다.

```sql
REVOKE ALL PRIVILEGES ON kinds FROM manuel;
```

이는 실제로는 "내가 부여한 모든 권한을 취소"한다는 의미라는 점에 유의하세요.

역할 `admins`의 멤버십을 사용자 `joe`에게서 취소하려면 다음과 같이 합니다.

```sql
REVOKE admins FROM joe;
```

## 호환성 {#SQL-REVOKE-COMPATIBILITY}

[`GRANT`](sql-grant.md) 명령의 호환성에 관한 내용은 `REVOKE`에도 비슷하게 적용됩니다. 표준에 따르면 키워드 `RESTRICT`나 `CASCADE`가 필수이지만, PostgreSQL은 기본적으로 `RESTRICT`를 가정합니다.

## 함께 보기

-   [GRANT](sql-grant.md)
-   [ALTER DEFAULT PRIVILEGES](sql-alterdefaultprivileges.md)
