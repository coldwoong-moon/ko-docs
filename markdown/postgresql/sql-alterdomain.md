<!-- 원문: https://www.postgresql.org/docs/19/sql-alterdomain.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER DOMAIN {#SQL-ALTERDOMAIN}

ALTER DOMAIN: 도메인의 정의를 변경합니다

## 개요

```text
ALTER DOMAIN name
    { SET DEFAULT expression | DROP DEFAULT }
ALTER DOMAIN name
    { SET | DROP } NOT NULL
ALTER DOMAIN name
    ADD domain_constraint [ NOT VALID ]
ALTER DOMAIN name
    DROP CONSTRAINT [ IF EXISTS ] constraint_name [ RESTRICT | CASCADE ]
ALTER DOMAIN name
     RENAME CONSTRAINT constraint_name TO new_constraint_name
ALTER DOMAIN name
    VALIDATE CONSTRAINT constraint_name
ALTER DOMAIN name
    OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER DOMAIN name
    RENAME TO new_name
ALTER DOMAIN name
    SET SCHEMA new_schema

where domain_constraint is:

[ CONSTRAINT constraint_name ]
{ NOT NULL | CHECK (expression) }
```

## 설명

`ALTER DOMAIN`은 기존 도메인의 정의를 변경합니다. 여러 하위 형식이 있습니다.

`SET`/`DROP DEFAULT`
:   이 형식들은 도메인의 기본값을 설정하거나 제거합니다. 기본값은 이후의 `INSERT` 명령에만 적용되며, 도메인을 사용하는 테이블에 이미 있는 행에는 영향을 주지 않는다는 점에 유의하세요.

`SET`/`DROP NOT NULL`
:   이 형식들은 도메인이 NULL 값을 허용하도록 표시되는지 거부하도록 표시되는지를 변경합니다. 도메인을 사용하는 열에 null 값이 들어 있지 않은 경우에만 `SET NOT NULL`을 할 수 있습니다.

`ADD domain_constraint [ NOT VALID ]`
:   이 형식은 도메인에 새 제약 조건을 추가합니다. 도메인에 새 제약 조건을 추가하면 그 도메인을 사용하는 모든 열을 새로 추가된 제약 조건에 대해 검사합니다. 새 제약 조건을 추가할 때 `NOT VALID` 옵션을 사용하면 이 검사를 하지 않을 수 있으며, 나중에 `ALTER DOMAIN ... VALIDATE CONSTRAINT`를 사용하여 제약 조건을 유효하게 만들 수 있습니다. 새로 삽입되거나 갱신되는 행은 `NOT VALID`로 표시된 제약 조건을 포함하여 항상 모든 제약 조건에 대해 검사합니다. `NOT VALID`는 `CHECK` 제약 조건에만 허용됩니다.

`DROP CONSTRAINT [ IF EXISTS ]`
:   이 형식은 도메인의 제약 조건을 삭제합니다. `IF EXISTS`를 지정하고 제약 조건이 존재하지 않으면 오류가 발생하지 않습니다. 이 경우 대신 알림이 발생합니다.

`RENAME CONSTRAINT`
:   이 형식은 도메인의 제약 조건 이름을 변경합니다.

`VALIDATE CONSTRAINT`
:   이 형식은 이전에 `NOT VALID`로 추가한 제약 조건을 검증합니다. 즉, 도메인 타입인 테이블 열의 모든 값이 지정한 제약 조건을 만족하는지 확인합니다.

`OWNER`
:   이 형식은 도메인의 소유자를 지정한 사용자로 변경합니다.

`RENAME`
:   이 형식은 도메인의 이름을 변경합니다.

`SET SCHEMA`
:   이 형식은 도메인의 스키마를 변경합니다. 도메인과 관련된 제약 조건도 새 스키마로 함께 이동합니다.

`ALTER DOMAIN`을 사용하려면 도메인을 소유해야 합니다. 도메인의 스키마를 변경하려면 새 스키마에 대한 `CREATE` 권한도 있어야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 도메인의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 도메인을 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 도메인의 소유권을 변경할 수 있습니다.)

## 매개변수

`name`
:   변경할 기존 도메인의 이름(스키마로 한정할 수 있음)입니다.

`domain_constraint`
:   도메인의 새 도메인 제약 조건입니다.

`constraint_name`
:   삭제하거나 이름을 바꿀 기존 제약 조건의 이름입니다.

`NOT VALID`
:   제약 조건이 유효한지 확인하기 위해 저장된 기존 데이터를 검증하지 않습니다.

`CASCADE`
:   제약 조건에 의존하는 객체와, 다시 그 객체에 의존하는 모든 객체를 자동으로 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   종속된 객체가 있으면 제약 조건의 삭제를 거부합니다. 이것이 기본 동작입니다.

`new_name`
:   도메인의 새 이름입니다.

`new_constraint_name`
:   제약 조건의 새 이름입니다.

`new_owner`
:   도메인의 새 소유자의 사용자 이름입니다.

`new_schema`
:   도메인의 새 스키마입니다.

## 참고

`ALTER DOMAIN ADD CONSTRAINT`는 저장된 기존 데이터가 새 제약 조건을 만족하는지 확인하려고 하지만, 이 명령은 새로 삽입되거나 갱신되었지만 아직 커밋되지 않은 테이블 행을 "볼" 수 없으므로 이 검사는 완벽하지 않습니다. 동시 작업이 잘못된 데이터를 삽입할 위험이 있으면, `NOT VALID` 옵션을 사용하여 제약 조건을 추가하고 그 명령을 커밋한 다음, 그 커밋 전에 시작된 모든 트랜잭션이 끝날 때까지 기다렸다가 `ALTER DOMAIN VALIDATE CONSTRAINT`를 실행하여 제약 조건을 위반하는 데이터를 찾는 방법으로 진행합니다. 제약 조건이 일단 커밋되면 모든 새 트랜잭션이 도메인 타입의 새 값에 제약 조건을 적용하도록 보장되므로 이 방법은 신뢰할 수 있습니다.

현재 `ALTER DOMAIN ADD CONSTRAINT`, `ALTER DOMAIN VALIDATE CONSTRAINT`, `ALTER DOMAIN SET NOT NULL`은 지정한 도메인이나 파생된 도메인이 데이터베이스의 어느 테이블에서든 컨테이너 타입 열(복합, 배열, 범위 열)에 사용되고 있으면 실패합니다. 이 명령들은 언젠가 그러한 중첩된 값에 대해서도 새 제약 조건을 확인할 수 있도록 개선되어야 합니다.

## 예제

도메인에 `NOT NULL` 제약 조건을 추가하려면 다음과 같이 합니다.

```sql
ALTER DOMAIN zipcode SET NOT NULL;
```

도메인에서 `NOT NULL` 제약 조건을 제거하려면 다음과 같이 합니다.

```sql
ALTER DOMAIN zipcode DROP NOT NULL;
```

도메인에 체크 제약 조건을 추가하려면 다음과 같이 합니다.

```sql
ALTER DOMAIN zipcode ADD CONSTRAINT zipchk CHECK (char_length(VALUE) = 5);
```

도메인에서 체크 제약 조건을 제거하려면 다음과 같이 합니다.

```sql
ALTER DOMAIN zipcode DROP CONSTRAINT zipchk;
```

도메인의 체크 제약 조건 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER DOMAIN zipcode RENAME CONSTRAINT zipchk TO zip_check;
```

도메인을 다른 스키마로 이동하려면 다음과 같이 합니다.

```sql
ALTER DOMAIN zipcode SET SCHEMA customers;
```

## 호환성 {#SQL-ALTERDOMAIN-COMPATIBILITY}

`ALTER DOMAIN`은 PostgreSQL 확장인 `OWNER`, `RENAME`, `SET SCHEMA`, `VALIDATE CONSTRAINT` 변형을 제외하고 SQL 표준을 따릅니다. `ADD CONSTRAINT` 변형의 `NOT VALID` 절도 PostgreSQL 확장입니다.

## 함께 보기 {#SQL-ALTERDOMAIN-SEE-ALSO}

-   [CREATE DOMAIN](sql-createdomain.md)
-   [DROP DOMAIN](sql-dropdomain.md)
