<!-- 원문: https://www.postgresql.org/docs/19/sql-alterprocedure.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER PROCEDURE {#SQL-ALTERPROCEDURE}

ALTER PROCEDURE: 프로시저의 정의를 변경합니다

## 개요

```text
ALTER PROCEDURE name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ]
    action [ ... ] [ RESTRICT ]
ALTER PROCEDURE name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ]
    RENAME TO new_name
ALTER PROCEDURE name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ]
    OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER PROCEDURE name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ]
    SET SCHEMA new_schema
ALTER PROCEDURE name [ ( [ [ argmode ] [ argname ] argtype [, ...] ] ) ]
    [ NO ] DEPENDS ON EXTENSION extension_name

where action is one of:

    [ EXTERNAL ] SECURITY INVOKER | [ EXTERNAL ] SECURITY DEFINER
    SET configuration_parameter { TO | = } { value | DEFAULT }
    SET configuration_parameter FROM CURRENT
    RESET configuration_parameter
    RESET ALL
```

## 설명

`ALTER PROCEDURE`는 프로시저의 정의를 변경합니다.

`ALTER PROCEDURE`를 사용하려면 프로시저를 소유해야 합니다. 프로시저의 스키마를 변경하려면 새 스키마에 대한 `CREATE` 권한도 있어야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 프로시저의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 프로시저를 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 프로시저의 소유권을 변경할 수 있습니다.)

## 매개변수

`name`
:   기존 프로시저의 이름(선택적으로 스키마로 한정)입니다. 인수 목록을 지정하지 않으면 이름이 그 스키마에서 고유해야 합니다.

`argmode`
:   인수의 모드로 `IN`, `OUT`, `INOUT`, `VARIADIC` 가운데 하나입니다. 생략하면 기본값은 `IN`입니다.

`argname`
:   인수의 이름입니다. 프로시저를 식별하는 데는 인수 데이터 타입만 사용되므로 `ALTER PROCEDURE`는 실제로 인수 이름에 주의를 기울이지 않는다는 점에 유의하세요.

`argtype`
:   프로시저에 인수가 있으면 그 인수의 데이터 타입(선택적으로 스키마로 한정)입니다. 인수 데이터 타입을 사용하여 프로시저를 찾는 방법에 관한 자세한 내용은 [DROP PROCEDURE](sql-dropprocedure.md)를 참고하세요.

`new_name`
:   프로시저의 새 이름입니다.

`new_owner`
:   프로시저의 새 소유자입니다. 프로시저가 `SECURITY DEFINER`로 표시되어 있으면 이후 새 소유자로 실행된다는 점에 유의하세요.

`new_schema`
:   프로시저의 새 스키마입니다.

`extension_name`
:   이 형식은 프로시저를 확장에 의존하는 것으로 표시하거나, `NO`를 지정하면 그 확장에 더 이상 의존하지 않는 것으로 표시합니다. 확장에 의존하는 것으로 표시된 프로시저는 cascade를 지정하지 않더라도 확장을 삭제할 때 삭제됩니다. 프로시저는 여러 확장에 의존할 수 있으며, 그 확장 가운데 어느 하나라도 삭제되면 삭제됩니다.

`[ EXTERNAL ] SECURITY INVOKER`
`[ EXTERNAL ] SECURITY DEFINER`
:   프로시저가 보안 정의자인지 여부를 변경합니다. 키워드 `EXTERNAL`은 SQL 표준 준수를 위해 무시됩니다. 이 기능에 관한 자세한 정보는 [CREATE PROCEDURE](sql-createprocedure.md)를 참고하세요.

`configuration_parameter`
`value`
:   프로시저가 호출될 때 구성 매개변수에 수행할 할당을 추가하거나 변경합니다. `value`가 `DEFAULT`이거나 이와 동등하게 `RESET`을 사용하면 프로시저 로컬 설정이 제거되므로, 프로시저는 그 환경에 있는 값으로 실행됩니다. 모든 프로시저 로컬 설정을 지우려면 `RESET ALL`을 사용하세요. `SET FROM CURRENT`는 `ALTER PROCEDURE`가 실행될 때 현재인 매개변수 값을, 프로시저에 진입할 때 적용할 값으로 저장합니다.

    허용되는 매개변수 이름과 값에 관한 자세한 정보는 [SET](sql-set.md)과 [19장](runtime-config.md)을 참고하세요.

`RESTRICT`
:   SQL 표준을 준수하기 위해 무시됩니다.

## 예제

타입 `integer`의 인수 두 개를 가진 프로시저 `insert_data`의 이름을 `insert_record`로 바꾸려면 다음과 같이 합니다.

```sql
ALTER PROCEDURE insert_data(integer, integer) RENAME TO insert_record;
```

타입 `integer`의 인수 두 개를 가진 프로시저 `insert_data`의 소유자를 `joe`로 변경하려면 다음과 같이 합니다.

```sql
ALTER PROCEDURE insert_data(integer, integer) OWNER TO joe;
```

타입 `integer`의 인수 두 개를 가진 프로시저 `insert_data`의 스키마를 `accounting`으로 변경하려면 다음과 같이 합니다.

```sql
ALTER PROCEDURE insert_data(integer, integer) SET SCHEMA accounting;
```

프로시저 `insert_data(integer, integer)`를 확장 `myext`에 의존하는 것으로 표시하려면 다음과 같이 합니다.

```sql
ALTER PROCEDURE insert_data(integer, integer) DEPENDS ON EXTENSION myext;
```

프로시저에 대해 자동으로 설정되는 검색 경로를 조정하려면 다음과 같이 합니다.

```sql
ALTER PROCEDURE check_password(text) SET search_path = admin, pg_temp;
```

프로시저에 대한 `search_path`의 자동 설정을 비활성화하려면 다음과 같이 합니다.

```sql
ALTER PROCEDURE check_password(text) RESET search_path;
```

이제 프로시저는 호출자가 사용하는 검색 경로가 무엇이든 그 경로로 실행됩니다.

## 호환성

이 문은 SQL 표준의 `ALTER PROCEDURE` 문과 부분적으로 호환됩니다. 표준은 프로시저의 더 많은 속성을 수정할 수 있게 하지만, 프로시저의 이름을 바꾸거나, 프로시저를 보안 정의자로 만들거나, 프로시저에 구성 매개변수 값을 연결하거나, 프로시저의 소유자, 스키마, 변동성을 변경하는 기능은 제공하지 않습니다. 표준은 또한 PostgreSQL에서는 선택 사항인 `RESTRICT` 키워드를 요구합니다.

## 함께 보기

-   [CREATE PROCEDURE](sql-createprocedure.md)
-   [DROP PROCEDURE](sql-dropprocedure.md)
-   [ALTER FUNCTION](sql-alterfunction.md)
-   [ALTER ROUTINE](sql-alterroutine.md)
