<!-- 원문: https://www.postgresql.org/docs/19/sql-altersequence.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER SEQUENCE {#SQL-ALTERSEQUENCE}

ALTER SEQUENCE: 시퀀스 생성기의 정의를 변경합니다

## 개요

```text
ALTER SEQUENCE [ IF EXISTS ] name
    [ AS data_type ]
    [ INCREMENT [ BY ] increment ]
    [ MINVALUE minvalue | NO MINVALUE ] [ MAXVALUE maxvalue | NO MAXVALUE ]
    [ [ NO ] CYCLE ]
    [ START [ WITH ] start ]
    [ RESTART [ [ WITH ] restart ] ]
    [ CACHE cache ]
    [ OWNED BY { table_name.column_name | NONE } ]
ALTER SEQUENCE [ IF EXISTS ] name SET { LOGGED | UNLOGGED }
ALTER SEQUENCE [ IF EXISTS ] name OWNER TO { new_owner | CURRENT_ROLE | CURRENT_USER | SESSION_USER }
ALTER SEQUENCE [ IF EXISTS ] name RENAME TO new_name
ALTER SEQUENCE [ IF EXISTS ] name SET SCHEMA new_schema
```

## 설명

`ALTER SEQUENCE`는 기존 시퀀스 생성기의 매개변수를 변경합니다. `ALTER SEQUENCE` 명령에서 명시적으로 설정하지 않은 매개변수는 이전 설정을 유지합니다.

`ALTER SEQUENCE`를 사용하려면 시퀀스를 소유해야 합니다. 시퀀스의 스키마를 변경하려면 새 스키마에 대한 `CREATE` 권한도 있어야 합니다. 소유자를 변경하려면 새 소유 역할로 `SET ROLE`을 할 수 있어야 하며, 그 역할은 시퀀스의 스키마에 대한 `CREATE` 권한을 가지고 있어야 합니다. (이러한 제한은 소유자를 변경하더라도 시퀀스를 삭제하고 다시 만들어서 할 수 없는 일은 아무것도 할 수 없도록 합니다. 하지만 슈퍼유저는 어쨌든 모든 시퀀스의 소유권을 변경할 수 있습니다.)

## 매개변수

`name`
:   변경할 시퀀스의 이름(선택적으로 스키마로 한정)입니다.

`IF EXISTS`
:   시퀀스가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`data_type`
:   선택적 절 `AS data_type`은 시퀀스의 데이터 타입을 변경합니다. 유효한 타입은 `smallint`, `integer`, `bigint`입니다.

    데이터 타입을 변경하면, 이전 최솟값과 최댓값이 이전 데이터 타입의 최솟값이나 최댓값이었던 경우(다시 말해 시퀀스를 암시적으로든 명시적으로든 `NO MINVALUE`나 `NO MAXVALUE`를 사용하여 만든 경우)에만 시퀀스의 최솟값과 최댓값이 자동으로 변경됩니다. 그러지 않으면 같은 명령의 일부로 새 값을 지정하지 않는 한 최솟값과 최댓값이 유지됩니다. 최솟값과 최댓값이 새 데이터 타입에 맞지 않으면 오류가 발생합니다.

`increment`
:   `INCREMENT BY increment` 절은 선택 사항입니다. 양수 값은 오름차순 시퀀스를, 음수 값은 내림차순 시퀀스를 만듭니다. 지정하지 않으면 이전 증분 값이 유지됩니다.

`minvalue`
`NO MINVALUE`
:   선택적 절 `MINVALUE minvalue`는 시퀀스가 생성할 수 있는 최솟값을 결정합니다. `NO MINVALUE`를 지정하면 오름차순 시퀀스에는 기본값 1이, 내림차순 시퀀스에는 데이터 타입의 최솟값이 사용됩니다. 두 옵션 가운데 어느 것도 지정하지 않으면 현재 최솟값이 유지됩니다.

`maxvalue`
`NO MAXVALUE`
:   선택적 절 `MAXVALUE maxvalue`는 시퀀스의 최댓값을 결정합니다. `NO MAXVALUE`를 지정하면 오름차순 시퀀스에는 데이터 타입의 최댓값이, 내림차순 시퀀스에는 기본값 -1이 사용됩니다. 두 옵션 가운데 어느 것도 지정하지 않으면 현재 최댓값이 유지됩니다.

`CYCLE`
:   선택적 `CYCLE` 키워드를 사용하면 오름차순 시퀀스가 `maxvalue`에, 또는 내림차순 시퀀스가 `minvalue`에 도달했을 때 시퀀스가 되돌아가 순환할 수 있습니다. 한계에 도달하면 다음에 생성되는 숫자는 각각 `minvalue` 또는 `maxvalue`가 됩니다.

`NO CYCLE`
:   선택적 `NO CYCLE` 키워드를 지정하면 시퀀스가 최댓값에 도달한 후 `nextval`을 호출할 때마다 오류가 반환됩니다. `CYCLE`이나 `NO CYCLE` 가운데 어느 것도 지정하지 않으면 이전 순환 동작이 유지됩니다.

`start`
:   선택적 절 `START WITH start`는 시퀀스에 기록된 시작 값을 변경합니다. 이는 *현재* 시퀀스 값에는 영향을 주지 않으며, 이후의 `ALTER SEQUENCE RESTART` 명령이 사용할 값을 설정할 뿐입니다.

`restart`
:   선택적 절 `RESTART [ WITH restart ]`는 시퀀스의 현재 값을 변경합니다. 이는 `is_called` = `false`로 `setval` 함수를 호출하는 것과 비슷합니다. 즉, `nextval`의 *다음* 호출이 지정한 값을 반환합니다. `restart` 값 없이 `RESTART`를 쓰면 `CREATE SEQUENCE`가 기록했거나 `ALTER SEQUENCE START WITH`로 마지막에 설정한 시작 값을 제공하는 것과 동등합니다.

    `setval` 호출과 달리 시퀀스에 대한 `RESTART` 작업은 트랜잭션에 따르며, 동시 트랜잭션이 같은 시퀀스에서 숫자를 얻는 것을 차단합니다. 그것이 원하는 동작 방식이 아니면 `setval`을 사용해야 합니다.

`cache`
:   `CACHE cache` 절을 사용하면 더 빠르게 접근할 수 있도록 시퀀스 번호를 미리 할당하여 메모리에 저장할 수 있습니다. 최솟값은 1입니다(한 번에 하나의 값만 생성할 수 있습니다. 즉, 캐시하지 않습니다). 지정하지 않으면 이전 캐시 값이 유지됩니다.

`SET { LOGGED | UNLOGGED }`
:   이 형식은 시퀀스를 로그를 남기지 않는 시퀀스에서 로그를 남기는 시퀀스로, 또는 그 반대로 변경합니다([CREATE SEQUENCE](sql-createsequence.md) 참고). 임시 시퀀스에는 적용할 수 없습니다.

`OWNED BY table_name.column_name`
`OWNED BY NONE`
:   `OWNED BY` 옵션은 시퀀스를 특정 테이블 열과 연결하여, 그 열(또는 그 테이블 전체)이 삭제되면 시퀀스도 자동으로 삭제되게 합니다. 지정하면 이 연결은 시퀀스에 이전에 지정된 연결을 대체합니다. 지정한 테이블은 시퀀스와 소유자가 같고 같은 스키마에 있어야 합니다. `OWNED BY NONE`을 지정하면 기존 연결이 제거되어 시퀀스가 "독립적"이 됩니다.

`new_owner`
:   시퀀스의 새 소유자의 사용자 이름입니다.

`new_name`
:   시퀀스의 새 이름입니다.

`new_schema`
:   시퀀스의 새 스키마입니다.

## 참고

`ALTER SEQUENCE`는 현재 백엔드를 제외하고, 시퀀스 값을 미리 할당한(캐시한) 백엔드의 `nextval` 결과에는 즉시 영향을 주지 않습니다. 그러한 백엔드는 변경된 시퀀스 생성 매개변수를 알아차리기 전에 캐시된 값을 모두 사용합니다. 현재 백엔드는 즉시 영향을 받습니다.

`ALTER SEQUENCE`는 시퀀스의 `currval` 상태에 영향을 주지 않습니다. (PostgreSQL 8.3 이전에는 때때로 영향을 주었습니다.)

`ALTER SEQUENCE`는 동시에 실행되는 `nextval`, `currval`, `lastval`, `setval` 호출을 차단합니다.

역사적인 이유로 `ALTER TABLE`을 시퀀스에도 사용할 수 있습니다. 하지만 시퀀스에 허용되는 `ALTER TABLE`의 변형은 위에 나온 형식과 동등한 것뿐입니다.

## 예제

`serial`이라는 시퀀스를 105에서 다시 시작하려면 다음과 같이 합니다.

```sql
ALTER SEQUENCE serial RESTART WITH 105;
```

## 호환성

`ALTER SEQUENCE`는 PostgreSQL 확장인 `AS`, `START WITH`, `OWNED BY`, `OWNER TO`, `RENAME TO`, `SET SCHEMA` 절을 제외하고 SQL 표준을 따릅니다.

## 함께 보기

-   [CREATE SEQUENCE](sql-createsequence.md)
-   [DROP SEQUENCE](sql-dropsequence.md)
