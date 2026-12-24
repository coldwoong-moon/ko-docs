<!-- 원문: https://www.postgresql.org/docs/19/sql-set.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SET {#SQL-SET}

SET: 런타임 매개변수를 변경합니다

## 개요

```text
SET [ SESSION | LOCAL ] configuration_parameter { TO | = } { value [, ...] | DEFAULT }
SET [ SESSION | LOCAL ] TIME ZONE { value | LOCAL | DEFAULT }
```

## 설명

`SET` 명령은 런타임 구성 매개변수를 변경합니다. [19장](runtime-config.md)에 나열된 런타임 매개변수 가운데 많은 것을 `SET`으로 즉시 변경할 수 있습니다. (일부 매개변수는 슈퍼유저와 그 매개변수에 대한 `SET` 권한을 부여받은 사용자만 변경할 수 있습니다. 서버나 세션이 시작된 후에는 변경할 수 없는 매개변수도 있습니다.) `SET`은 현재 세션이 사용하는 값에만 영향을 줍니다.

나중에 중단되는 트랜잭션 안에서 `SET`(또는 이와 동등한 `SET SESSION`)을 실행하면, 트랜잭션이 롤백될 때 `SET` 명령의 효과가 사라집니다. 이를 둘러싼 트랜잭션이 커밋되면, 다른 `SET`으로 재정의하지 않는 한 효과는 세션이 끝날 때까지 지속됩니다.

`SET LOCAL`의 효과는 커밋 여부와 관계없이 현재 트랜잭션이 끝날 때까지만 지속됩니다. 특별한 경우는 단일 트랜잭션 안에서 `SET` 다음에 `SET LOCAL`을 실행하는 것입니다. 트랜잭션이 끝날 때까지는 `SET LOCAL` 값이 보이지만, 그 후에는(트랜잭션이 커밋되면) `SET` 값이 효력을 갖습니다.

`SET`이나 `SET LOCAL`의 효과는 명령보다 앞선 세이브포인트로 롤백하는 경우에도 취소됩니다.

같은 변수에 대한 `SET` 옵션이 있는 함수 안에서 `SET LOCAL`을 사용하면([CREATE FUNCTION](sql-createfunction.md) 참고), `SET LOCAL` 명령의 효과는 함수를 종료할 때 사라집니다. 즉, 함수가 호출될 때 유효했던 값이 어쨌든 복원됩니다. 따라서 `SET` 옵션을 사용하여 호출자의 값을 저장하고 복원하는 편리함을 유지하면서, 함수 안에서 매개변수를 동적으로 또는 반복적으로 변경하는 데 `SET LOCAL`을 사용할 수 있습니다. 하지만 일반 `SET` 명령은 둘러싼 모든 함수의 `SET` 옵션을 재정의하며, 롤백되지 않는 한 그 효과가 지속됩니다.

!!! note "Note"

    PostgreSQL 버전 8.0부터 8.2까지는 앞선 세이브포인트를 해제하거나 PL/pgSQL 예외 블록에서 성공적으로 빠져나오면 `SET LOCAL`의 효과가 취소되었습니다. 이 동작은 직관적이지 않다고 여겨져 변경되었습니다.

## 매개변수

`SESSION`
:   명령이 현재 세션에 대해 효력을 갖도록 지정합니다. (`SESSION`이나 `LOCAL` 가운데 아무것도 나타나지 않으면 이것이 기본값입니다.)

`LOCAL`
:   명령이 현재 트랜잭션에 대해서만 효력을 갖도록 지정합니다. `COMMIT`이나 `ROLLBACK` 후에는 세션 수준 설정이 다시 효력을 갖습니다. 트랜잭션 블록 밖에서 이 명령을 실행하면 경고가 발생하며 그 외에는 아무런 효과가 없습니다.

`configuration_parameter`
:   설정할 수 있는 구성 매개변수의 이름입니다. 사용할 수 있는 매개변수는 [19장](runtime-config.md)과 아래에 설명되어 있습니다.

`value`
:   매개변수의 새 값입니다. 값은 해당 매개변수에 맞게 문자열 상수, 식별자, 숫자 또는 쉼표로 구분된 이들의 목록으로 지정할 수 있습니다. 숫자도 유효한 식별자도 아닌 값은 따옴표로 묶어야 합니다. 매개변수가 값의 목록을 받으면 `NULL`을 써서 빈 목록을 지정할 수 있습니다. `DEFAULT`를 써서 매개변수를 기본값(즉, 현재 세션에서 `SET`을 실행하지 않았으면 가졌을 값)으로 재설정하도록 지정할 수 있습니다.

[19장](runtime-config.md)에 설명된 구성 매개변수 외에, `SET` 명령으로만 조정할 수 있거나 특별한 구문이 있는 것이 몇 가지 있습니다.

`SCHEMA`
:   `SET SCHEMA 'value'`는 `SET search_path TO value`의 별칭입니다. 이 구문으로는 스키마를 하나만 지정할 수 있습니다.

`NAMES`
:   `SET NAMES 'value'`는 `SET client_encoding TO value`의 별칭입니다.

`SEED`
:   난수 생성기(함수 `random`)의 내부 시드를 설정합니다. 허용되는 값은 -1에서 1까지(양 끝 포함)의 부동 소수점 숫자입니다.

    함수 `setseed`를 호출하여 시드를 설정할 수도 있습니다.

    ```sql
    SELECT setseed(value);
    ```

`TIME ZONE`
:   `SET TIME ZONE 'value'`는 `SET timezone TO 'value'`의 별칭입니다. `SET TIME ZONE` 구문에서는 시간대를 지정하는 데 특별한 구문을 사용할 수 있습니다. 유효한 값의 예는 다음과 같습니다.

    `'America/Los_Angeles'`
    :   캘리포니아주 버클리의 시간대입니다.

    `'Europe/Rome'`
    :   이탈리아의 시간대입니다.

    `-7`
    :   UTC에서 서쪽으로 7시간인 시간대입니다(PDT와 동등). 양수 값은 UTC의 동쪽입니다.

    `INTERVAL '-08:00' HOUR TO MINUTE`
    :   UTC에서 서쪽으로 8시간인 시간대입니다(PST와 동등).

    `LOCAL`
    `DEFAULT`
    :   시간대를 로컬 시간대(즉, 서버의 `timezone` 기본값)로 설정합니다.

    숫자나 간격으로 지정한 시간대 설정은 내부적으로 POSIX 시간대 구문으로 변환됩니다. 예를 들어 `SET TIME ZONE -7`을 실행한 후 `SHOW TIME ZONE`은 `<-07>+07`을 보고합니다.

    시간대 약어는 `SET`에서 지원되지 않습니다. 시간대에 관한 자세한 정보는 [8.5.3절](datatype-datetime.md#DATATYPE-TIMEZONES)을 참고하세요.

## 참고

함수 `set_config`는 동등한 기능을 제공합니다. [9.29.1절](functions-admin.md#FUNCTIONS-ADMIN-SET)을 참고하세요. 또한 [`pg_settings`](https://www.postgresql.org/docs/19/view-pg-settings.html) 시스템 뷰를 UPDATE하여 `SET`과 동등한 작업을 수행할 수 있습니다.

## 예제

스키마 검색 경로를 설정하려면 다음과 같이 합니다.

```sql
SET search_path TO my_schema, public;
```

이는 다음과 같지 않다는 점에 유의하세요.

```sql
SET search_path TO 'my_schema, public';
```

이 명령은 아마도 존재하지 않을 단일 스키마 이름이 들어 있도록 `search_path`를 설정하는 효과가 있습니다.

임시 테이블스페이스 이름의 목록을 비어 있도록 설정하려면 다음과 같이 합니다.

```sql
SET temp_tablespaces TO NULL;
```

날짜 스타일을 "월 앞에 일" 입력 규칙을 사용하는 전통적인 POSTGRES 방식으로 설정하려면 다음과 같이 합니다.

```text
SET datestyle TO postgres, dmy;
```

시간대를 캘리포니아주 버클리로 설정하려면 다음과 같이 합니다.

```text
SET TIME ZONE 'America/Los_Angeles';
```

시간대를 이탈리아로 설정하려면 다음과 같이 합니다.

```text
SET TIME ZONE 'Europe/Rome';
```

## 호환성

`SET TIME ZONE`은 SQL 표준에 정의된 구문을 확장합니다. 표준은 숫자 시간대 오프셋만 허용하지만 PostgreSQL은 더 유연한 시간대 지정을 허용합니다. 다른 모든 `SET` 기능은 PostgreSQL 확장입니다.

## 함께 보기

-   [RESET](sql-reset.md)
-   [SHOW](sql-show.md)
