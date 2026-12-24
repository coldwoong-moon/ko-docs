<!-- 원문: https://www.postgresql.org/docs/19/sql-createschema.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE SCHEMA {#SQL-CREATESCHEMA}

CREATE SCHEMA: 새 스키마를 정의합니다

## 개요

```text
CREATE SCHEMA schema_name [ AUTHORIZATION role_specification ] [ schema_element [ ... ] ]
CREATE SCHEMA AUTHORIZATION role_specification [ schema_element [ ... ] ]
CREATE SCHEMA IF NOT EXISTS schema_name [ AUTHORIZATION role_specification ]
CREATE SCHEMA IF NOT EXISTS AUTHORIZATION role_specification

where role_specification can be:

    user_name
  | CURRENT_ROLE
  | CURRENT_USER
  | SESSION_USER
```

## 설명

`CREATE SCHEMA`는 현재 데이터베이스에 새 스키마를 추가합니다. 스키마 이름은 현재 데이터베이스에 있는 기존의 모든 스키마 이름과 달라야 합니다.

스키마는 본질적으로 네임스페이스입니다. 이름이 있는 객체(테이블, 데이터 타입, 함수, 연산자)가 들어 있으며, 그 이름은 다른 스키마에 있는 다른 객체의 이름과 중복될 수 있습니다. 이름이 있는 객체에 접근하려면 스키마 이름을 접두사로 붙여 이름을 "한정"하거나, 원하는 스키마가 포함된 검색 경로를 설정합니다. 한정되지 않은 객체 이름을 지정하는 `CREATE` 명령은 현재 스키마(검색 경로의 맨 앞에 있는 스키마이며 함수 `current_schema`로 확인할 수 있음)에 객체를 만듭니다.

선택적으로 `CREATE SCHEMA`에는 새 스키마 안에 객체를 만드는 하위 명령을 포함할 수 있습니다. 하위 명령은 `AUTHORIZATION` 절을 사용하면 만들어진 모든 객체를 그 사용자가 소유한다는 점을 제외하면, 스키마를 만든 후 실행하는 별도의 명령과 본질적으로 똑같이 취급됩니다.

## 매개변수

`schema_name`
:   만들 스키마의 이름입니다. 생략하면 `user_name`이 스키마 이름으로 사용됩니다. 이름은 `pg_`로 시작할 수 없습니다. 그러한 이름은 시스템 스키마용으로 예약되어 있기 때문입니다.

`user_name`
:   새 스키마를 소유할 사용자의 역할 이름입니다. 생략하면 명령을 실행하는 사용자가 기본값입니다. 다른 역할이 소유하는 스키마를 만들려면 그 역할로 `SET ROLE`을 할 수 있어야 합니다.

`schema_element`
:   스키마 안에 만들 객체를 정의하는 SQL 문입니다. 현재 `CREATE SCHEMA` 안의 절로는 `CREATE TABLE`, `CREATE VIEW`, `CREATE INDEX`, `CREATE SEQUENCE`, `CREATE TRIGGER`, `GRANT`만 허용됩니다. 다른 종류의 객체는 스키마를 만든 후 별도의 명령으로 만들 수 있습니다.

`IF NOT EXISTS`
:   같은 이름의 스키마가 이미 존재하면 (알림을 발생시키는 것 외에는) 아무것도 하지 않습니다. 이 옵션을 사용할 때는 `schema_element` 하위 명령을 포함할 수 없습니다.

## 참고

스키마를 만들려면 호출하는 사용자에게 현재 데이터베이스에 대한 `CREATE` 권한이 있어야 합니다. (물론 슈퍼유저는 이 검사를 우회합니다.)

## 예제

스키마를 만들려면 다음과 같이 합니다.

```sql
CREATE SCHEMA myschema;
```

사용자 `joe`를 위한 스키마를 만들려면 다음과 같이 합니다. 스키마의 이름도 `joe`가 됩니다.

```sql
CREATE SCHEMA AUTHORIZATION joe;
```

`test`라는 이름의 스키마가 이미 있지 않은 한, 사용자 `joe`가 소유할 `test`라는 이름의 스키마를 만들려면 다음과 같이 합니다. (기존 스키마를 `joe`가 소유하는지는 중요하지 않습니다.)

```sql
CREATE SCHEMA IF NOT EXISTS test AUTHORIZATION joe;
```

스키마를 만들고 그 안에 테이블과 뷰를 만들려면 다음과 같이 합니다.

```sql
CREATE SCHEMA hollywood
    CREATE TABLE films (title text, release date, awards text[])
    CREATE VIEW winners AS
        SELECT title, release FROM films WHERE awards IS NOT NULL;
```

개별 하위 명령이 세미콜론으로 끝나지 않는다는 점에 주목하세요.

다음은 같은 결과를 얻는 동등한 방법입니다.

```sql
CREATE SCHEMA hollywood;
CREATE TABLE hollywood.films (title text, release date, awards text[]);
CREATE VIEW hollywood.winners AS
    SELECT title, release FROM hollywood.films WHERE awards IS NOT NULL;
```

## 호환성

SQL 표준은 `CREATE SCHEMA`에 `DEFAULT CHARACTER SET` 절을 허용하며, 현재 PostgreSQL이 허용하는 것보다 많은 하위 명령 유형도 허용합니다.

SQL 표준은 분명하게 말하지는 않지만 `CREATE SCHEMA`의 하위 명령이 어떤 순서로든 나타날 수 있음을 시사합니다. 하지만 표준이 제시하는 유일한 실제 요구 사항은, `CREATE SCHEMA`에서 뒤에 나오는 하위 명령에 있는 테이블 정의를 참조하는 외래 키가 허용되어야 한다는 것입니다. 현재 PostgreSQL 구현은 그 경우는 처리하지만, 하위 명령의 다른 모든 전방 참조 경우를 처리하지는 않습니다. 전방 참조를 피하려면 때때로 하위 명령의 순서를 바꿔야 할 수도 있습니다.

SQL 표준에 따르면 스키마의 소유자는 항상 그 안의 모든 객체를 소유합니다. PostgreSQL에서는 스키마 소유자가 아닌 다른 사용자가 소유한 객체가 스키마에 들어 있을 수 있습니다. 이는 스키마 소유자가 자신의 스키마에 대한 `CREATE` 권한을 다른 누군가에게 부여하거나, 슈퍼유저가 그 안에 객체를 만들기로 한 경우에만 일어날 수 있습니다.

`IF NOT EXISTS` 옵션은 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER SCHEMA](sql-alterschema.md)
-   [DROP SCHEMA](sql-dropschema.md)
