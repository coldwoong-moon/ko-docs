<!-- 원문: https://www.postgresql.org/docs/19/sql-alterdefaultprivileges.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER DEFAULT PRIVILEGES {#SQL-ALTERDEFAULTPRIVILEGES}

ALTER DEFAULT PRIVILEGES: 기본 접근 권한을 정의합니다

## 개요

```text
ALTER DEFAULT PRIVILEGES
    [ FOR { ROLE | USER } target_role [, ...] ]
    [ IN SCHEMA schema_name [, ...] ]
    abbreviated_grant_or_revoke

where abbreviated_grant_or_revoke is one of:

GRANT { { SELECT | INSERT | UPDATE | DELETE | TRUNCATE | REFERENCES | TRIGGER | MAINTAIN }
    [, ...] | ALL [ PRIVILEGES ] }
    ON TABLES
    TO { [ GROUP ] role_name | PUBLIC } [, ...] [ WITH GRANT OPTION ]

GRANT { { USAGE | SELECT | UPDATE }
    [, ...] | ALL [ PRIVILEGES ] }
    ON SEQUENCES
    TO { [ GROUP ] role_name | PUBLIC } [, ...] [ WITH GRANT OPTION ]

GRANT { EXECUTE | ALL [ PRIVILEGES ] }
    ON { FUNCTIONS | ROUTINES }
    TO { [ GROUP ] role_name | PUBLIC } [, ...] [ WITH GRANT OPTION ]

GRANT { USAGE | ALL [ PRIVILEGES ] }
    ON TYPES
    TO { [ GROUP ] role_name | PUBLIC } [, ...] [ WITH GRANT OPTION ]

GRANT { { USAGE | CREATE }
    [, ...] | ALL [ PRIVILEGES ] }
    ON SCHEMAS
    TO { [ GROUP ] role_name | PUBLIC } [, ...] [ WITH GRANT OPTION ]

GRANT { { SELECT | UPDATE }
    [, ...] | ALL [ PRIVILEGES ] }
    ON LARGE OBJECTS
    TO { [ GROUP ] role_name | PUBLIC } [, ...] [ WITH GRANT OPTION ]

REVOKE [ GRANT OPTION FOR ]
    { { SELECT | INSERT | UPDATE | DELETE | TRUNCATE | REFERENCES | TRIGGER | MAINTAIN }
    [, ...] | ALL [ PRIVILEGES ] }
    ON TABLES
    FROM { [ GROUP ] role_name | PUBLIC } [, ...]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { { USAGE | SELECT | UPDATE }
    [, ...] | ALL [ PRIVILEGES ] }
    ON SEQUENCES
    FROM { [ GROUP ] role_name | PUBLIC } [, ...]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { EXECUTE | ALL [ PRIVILEGES ] }
    ON { FUNCTIONS | ROUTINES }
    FROM { [ GROUP ] role_name | PUBLIC } [, ...]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { USAGE | ALL [ PRIVILEGES ] }
    ON TYPES
    FROM { [ GROUP ] role_name | PUBLIC } [, ...]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { { USAGE | CREATE }
    [, ...] | ALL [ PRIVILEGES ] }
    ON SCHEMAS
    FROM { [ GROUP ] role_name | PUBLIC } [, ...]
    [ CASCADE | RESTRICT ]

REVOKE [ GRANT OPTION FOR ]
    { { SELECT | UPDATE }
    [, ...] | ALL [ PRIVILEGES ] }
    ON LARGE OBJECTS
    FROM { [ GROUP ] role_name | PUBLIC } [, ...]
    [ CASCADE | RESTRICT ]
```

## 설명 {#SQL-ALTERDEFAULTPRIVILEGES-DESCRIPTION}

`ALTER DEFAULT PRIVILEGES`를 사용하면 앞으로 만들어질 객체에 적용할 권한을 설정할 수 있습니다. (이미 존재하는 객체에 할당된 권한에는 영향을 주지 않습니다.) 권한은 전역으로(즉, 현재 데이터베이스에서 만들어지는 모든 객체에 대해) 설정하거나, 지정한 스키마에서 만들어지는 객체에 대해서만 설정할 수 있습니다.

자신의 기본 권한과 자신이 멤버인 역할의 기본값을 변경할 수 있지만, 객체를 만들 때 새 객체의 권한은 현재 역할의 기본 권한에만 영향을 받으며, 현재 역할이 멤버인 역할에서 상속되지 않습니다.

[5.9절](ddl-priv.md)에서 설명한 것처럼, 모든 객체 유형의 기본 권한은 보통 부여할 수 있는 모든 권한을 객체 소유자에게 부여하며, `PUBLIC`에도 일부 권한을 부여할 수 있습니다. 하지만 `ALTER DEFAULT PRIVILEGES`로 전역 기본 권한을 변경하여 이 동작을 바꿀 수 있습니다.

현재는 스키마, 테이블(뷰와 외부 테이블 포함), 시퀀스, 함수, 타입(도메인 포함), 대형 객체에 대한 권한만 변경할 수 있습니다. 이 명령에서 함수에는 집계와 프로시저가 포함됩니다. 이 명령에서 단어 `FUNCTIONS`와 `ROUTINES`는 동등합니다. (앞으로는 함수와 프로시저를 함께 가리키는 표준 용어로 `ROUTINES`가 선호됩니다. 이전 PostgreSQL 릴리스에서는 단어 `FUNCTIONS`만 허용되었습니다. 함수와 프로시저의 기본 권한을 따로 설정할 수는 없습니다.)

스키마별로 지정한 기본 권한은 해당 객체 유형의 전역 기본 권한에 추가됩니다. 즉, 권한이 전역으로 부여되어 있으면(기본적으로 부여되었든, 스키마를 지정하지 않은 이전의 `ALTER DEFAULT PRIVILEGES` 명령에 따라 부여되었든) 스키마별로 권한을 취소할 수 없습니다. 스키마별 `REVOKE`는 이전의 스키마별 `GRANT`의 효과를 되돌리는 데만 유용합니다.

### 매개변수

`target_role`
:   `target_role`이 만드는 객체의 기본 권한을 변경합니다. 지정하지 않으면 현재 역할이 만드는 객체의 기본 권한을 변경합니다.

`schema_name`
:   기존 스키마의 이름입니다. 지정하면 나중에 그 스키마에 만들어지는 객체의 기본 권한이 변경됩니다. `IN SCHEMA`를 생략하면 전역 기본 권한이 변경됩니다. 스키마와 대형 객체에 대한 권한을 설정할 때는 `IN SCHEMA`가 허용되지 않습니다. 스키마는 중첩할 수 없고 대형 객체는 스키마에 속하지 않기 때문입니다.

`role_name`
:   권한을 부여하거나 취소할 기존 역할의 이름입니다. 이 매개변수와 `abbreviated_grant_or_revoke`의 다른 모든 매개변수는 특정한 이름의 객체가 아니라 객체의 부류 전체에 대한 권한을 설정한다는 점을 제외하면 [GRANT](sql-grant.md)나 [REVOKE](sql-revoke.md)에서 설명한 대로 동작합니다.

## 참고 {#SQL-ALTERDEFAULTPRIVILEGES-NOTES}

기존의 기본 권한 할당에 관한 정보를 얻으려면 [psql](app-psql.md)의 `\ddp` 명령을 사용하세요. 권한 표시의 의미는 [5.9절](ddl-priv.md)에서 `\dp`에 대해 설명한 것과 같습니다.

기본 권한이 변경된 역할을 삭제하려면, 그 기본 권한의 변경 사항을 되돌리거나 `DROP OWNED BY`를 사용하여 그 역할의 기본 권한 항목을 없애야 합니다.

## 예제 {#SQL-ALTERDEFAULTPRIVILEGES-EXAMPLES}

이후 스키마 `myschema`에 만드는 모든 테이블(및 뷰)에 대해 모든 사람에게 SELECT 권한을 부여하고, 역할 `webuser`가 거기에 INSERT도 할 수 있게 하려면 다음과 같이 합니다.

```sql
ALTER DEFAULT PRIVILEGES IN SCHEMA myschema GRANT SELECT ON TABLES TO PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA myschema GRANT INSERT ON TABLES TO webuser;
```

위의 작업을 취소하여, 이후에 만들어지는 테이블이 보통보다 많은 권한을 갖지 않게 하려면 다음과 같이 합니다.

```sql
ALTER DEFAULT PRIVILEGES IN SCHEMA myschema REVOKE SELECT ON TABLES FROM PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA myschema REVOKE INSERT ON TABLES FROM webuser;
```

이후 역할 `admin`이 만드는 모든 함수에 대해, 보통 함수에 부여되는 공개 EXECUTE 권한을 제거하려면 다음과 같이 합니다.

```sql
ALTER DEFAULT PRIVILEGES FOR ROLE admin REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
```

하지만 단일 스키마로 제한된 명령으로는 이 효과를 얻을 수 *없다*는 점에 유의하세요. 다음 명령은 일치하는 `GRANT`를 취소하는 경우가 아니면 아무런 효과가 없습니다.

```sql
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
```

스키마별 기본 권한은 전역 설정에 권한을 추가할 수만 있고, 전역 설정이 부여한 권한을 제거할 수는 없기 때문입니다.

## 호환성

SQL 표준에는 `ALTER DEFAULT PRIVILEGES` 문이 없습니다.

## 함께 보기

-   [GRANT](sql-grant.md)
-   [REVOKE](sql-revoke.md)
