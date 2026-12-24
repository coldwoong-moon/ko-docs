<!-- 원문: https://www.postgresql.org/docs/19/sql-createsequence.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE SEQUENCE {#SQL-CREATESEQUENCE}

CREATE SEQUENCE: 새 시퀀스 생성기를 정의합니다

## 개요

```text
CREATE [ { TEMPORARY | TEMP } | UNLOGGED ] SEQUENCE [ IF NOT EXISTS ] name
    [ AS data_type ]
    [ INCREMENT [ BY ] increment ]
    [ MINVALUE minvalue | NO MINVALUE ] [ MAXVALUE maxvalue | NO MAXVALUE ]
    [ [ NO ] CYCLE ]
    [ START [ WITH ] start ]
    [ CACHE cache ]
    [ OWNED BY { table_name.column_name | NONE } ]
```

## 설명

`CREATE SEQUENCE`는 새 시퀀스 번호 생성기를 만듭니다. 이 작업에는 이름이 `name`인 새로운 특별한 단일 행 테이블을 만들고 초기화하는 것이 포함됩니다. 생성기는 명령을 실행하는 사용자가 소유합니다.

스키마 이름을 지정하면 시퀀스는 지정한 스키마에 만들어집니다. 그러지 않으면 현재 스키마에 만들어집니다. 임시 시퀀스는 특별한 스키마에 존재하므로 임시 시퀀스를 만들 때는 스키마 이름을 지정할 수 없습니다. 시퀀스 이름은 같은 스키마에 있는 다른 모든 릴레이션(테이블, 시퀀스, 인덱스, 뷰, 구체화된 뷰, 외부 테이블)의 이름과 달라야 합니다.

시퀀스를 만든 후에는 함수 `nextval`, `currval`, `setval`을 사용하여 시퀀스를 조작합니다. 이 함수들은 [9.18절](functions-sequence.md)에 설명되어 있습니다.

시퀀스를 직접 갱신할 수는 없지만, 다음과 같은 쿼리를 사용하여

```sql
SELECT * FROM name;
```

시퀀스의 매개변수와 현재 상태를 살펴볼 수 있습니다. 특히 시퀀스의 `last_value` 필드는 어느 세션이든 마지막으로 할당한 값을 보여 줍니다. (물론 다른 세션이 활발하게 `nextval`을 호출하고 있으면 이 값은 출력될 때쯤 이미 오래된 값일 수 있습니다.)

## 매개변수

`TEMPORARY` 또는 `TEMP`
:   지정하면 시퀀스 객체는 이 세션에 대해서만 만들어지며 세션이 끝날 때 자동으로 삭제됩니다. 임시 시퀀스가 존재하는 동안 같은 이름의 기존 영구 시퀀스는 스키마로 한정한 이름으로 참조하지 않는 한 (이 세션에서) 보이지 않습니다.

`UNLOGGED`
:   지정하면 시퀀스가 로그를 남기지 않는 시퀀스로 만들어집니다. 로그를 남기지 않는 시퀀스에 대한 변경은 미리 쓰기 로그에 기록되지 않습니다. 이 시퀀스는 충돌에 안전하지 않습니다. 로그를 남기지 않는 시퀀스는 충돌이나 비정상 종료 후 자동으로 초기 상태로 재설정됩니다. 로그를 남기지 않는 시퀀스는 대기 서버로 복제되지도 않습니다.

    로그를 남기지 않는 테이블과 달리, 로그를 남기지 않는 시퀀스는 큰 성능상의 이점을 제공하지 않습니다. 이 옵션은 주로 식별 열이나 serial 열을 통해 로그를 남기지 않는 테이블과 연결된 시퀀스를 위한 것입니다. 그러한 경우 연결된 테이블은 그대로 두고 시퀀스만 WAL에 기록하고 복제하는 것은 보통 의미가 없습니다.

`IF NOT EXISTS`
:   같은 이름의 릴레이션이 이미 존재해도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다. 기존 릴레이션이 만들어졌을 시퀀스와 비슷하다는 보장은 없으며, 시퀀스가 아닐 수도 있다는 점에 유의하세요.

`name`
:   만들 시퀀스의 이름(선택적으로 스키마로 한정)입니다.

`data_type`
:   선택적 절 `AS data_type`은 시퀀스의 데이터 타입을 지정합니다. 유효한 타입은 `smallint`, `integer`, `bigint`입니다. `bigint`가 기본값입니다. 데이터 타입은 시퀀스의 기본 최솟값과 최댓값을 결정합니다.

`increment`
:   선택적 절 `INCREMENT BY increment`는 새 값을 만들기 위해 현재 시퀀스 값에 더할 값을 지정합니다. 양수 값은 오름차순 시퀀스를, 음수 값은 내림차순 시퀀스를 만듭니다. 기본값은 1입니다.

`minvalue`
`NO MINVALUE`
:   선택적 절 `MINVALUE minvalue`는 시퀀스가 생성할 수 있는 최솟값을 결정합니다. 이 절을 제공하지 않거나 `NO MINVALUE`를 지정하면 기본값이 사용됩니다. 오름차순 시퀀스의 기본값은 1입니다. 내림차순 시퀀스의 기본값은 데이터 타입의 최솟값입니다.

`maxvalue`
`NO MAXVALUE`
:   선택적 절 `MAXVALUE maxvalue`는 시퀀스의 최댓값을 결정합니다. 이 절을 제공하지 않거나 `NO MAXVALUE`를 지정하면 기본값이 사용됩니다. 오름차순 시퀀스의 기본값은 데이터 타입의 최댓값입니다. 내림차순 시퀀스의 기본값은 -1입니다.

`CYCLE`
`NO CYCLE`
:   `CYCLE` 옵션을 사용하면 오름차순 시퀀스가 `maxvalue`에, 또는 내림차순 시퀀스가 `minvalue`에 도달했을 때 시퀀스가 되돌아가 순환할 수 있습니다. 한계에 도달하면 다음에 생성되는 숫자는 각각 `minvalue` 또는 `maxvalue`가 됩니다.

    `NO CYCLE`을 지정하면 시퀀스가 최댓값에 도달한 후 `nextval`을 호출할 때마다 오류가 반환됩니다. `CYCLE`이나 `NO CYCLE` 가운데 어느 것도 지정하지 않으면 `NO CYCLE`이 기본값입니다.

`start`
:   선택적 절 `START WITH start`를 사용하면 시퀀스를 어디에서든 시작할 수 있습니다. 기본 시작 값은 오름차순 시퀀스의 경우 `minvalue`이고 내림차순 시퀀스의 경우 `maxvalue`입니다.

`cache`
:   선택적 절 `CACHE cache`는 더 빠르게 접근할 수 있도록 미리 할당하여 메모리에 저장할 시퀀스 번호의 수를 지정합니다. 최솟값은 1이며(한 번에 하나의 값만 생성할 수 있습니다. 즉, 캐시하지 않습니다), 이것이 기본값이기도 합니다.

`OWNED BY table_name.column_name`
`OWNED BY NONE`
:   `OWNED BY` 옵션은 시퀀스를 특정 테이블 열과 연결하여, 그 열(또는 그 테이블 전체)이 삭제되면 시퀀스도 자동으로 삭제되게 합니다. 지정한 테이블은 시퀀스와 소유자가 같고 같은 스키마에 있어야 합니다. 기본값인 `OWNED BY NONE`은 그러한 연결이 없음을 지정합니다.

## 참고

시퀀스를 제거하려면 `DROP SEQUENCE`를 사용하세요.

시퀀스는 `bigint` 산술에 기반하므로 범위는 8바이트 정수의 범위(-9223372036854775808에서 9223372036854775807까지)를 초과할 수 없습니다.

`nextval`과 `setval` 호출은 절대 롤백되지 않으므로, 시퀀스 번호를 "빈틈없이" 할당해야 하면 시퀀스 객체를 사용할 수 없습니다. 카운터가 들어 있는 테이블의 배타적 잠금을 사용하여 빈틈없는 할당을 구축할 수 있습니다. 하지만 이 해결책은 시퀀스 객체보다 비용이 훨씬 크며, 많은 트랜잭션이 동시에 시퀀스 번호를 필요로 하면 특히 그렇습니다.

여러 세션이 동시에 사용할 시퀀스 객체에 1보다 큰 `cache` 설정을 사용하면 예상치 못한 결과를 얻을 수 있습니다. 각 세션은 시퀀스 객체에 한 번 접근하는 동안 연속된 시퀀스 값을 할당하고 캐시하며, 그에 따라 시퀀스 객체의 `last_value`를 증가시킵니다. 그런 다음 그 세션에서 `nextval`을 다음 `cache`-1번 사용할 때는 시퀀스 객체를 건드리지 않고 미리 할당된 값을 단순히 반환합니다. 따라서 세션에서 할당되었지만 사용되지 않은 숫자는 그 세션이 끝날 때 손실되어 시퀀스에 "구멍"이 생깁니다.

게다가 여러 세션이 서로 다른 시퀀스 값을 할당하는 것은 보장되지만, 모든 세션을 고려하면 값이 순서대로 생성되지 않을 수 있습니다. 예를 들어 `cache` 설정이 10이면, 세션 A가 값 1..10을 예약하고 `nextval`=1을 반환한 다음, 세션 A가 `nextval`=2를 생성하기 전에 세션 B가 값 11..20을 예약하고 `nextval`=11을 반환할 수 있습니다. 따라서 `cache` 설정이 1이면 `nextval` 값이 순차적으로 생성된다고 가정해도 안전합니다. `cache` 설정이 1보다 크면 `nextval` 값이 모두 서로 다르다고만 가정해야 하며, 순전히 순차적으로 생성된다고 가정하면 안 됩니다. 또한 `last_value`는 `nextval`이 이미 반환했는지 여부와 관계없이 어느 세션이든 예약한 가장 최근 값을 반영합니다.

또 다른 고려 사항은, 그러한 시퀀스에 `setval`을 실행해도 다른 세션은 캐시해 둔 미리 할당된 값을 모두 사용할 때까지 이를 알아차리지 못한다는 것입니다.

## 예제

101에서 시작하는 `serial`이라는 오름차순 시퀀스를 만들려면 다음과 같이 합니다.

```sql
CREATE SEQUENCE serial START 101;
```

이 시퀀스에서 다음 번호를 선택하려면 다음과 같이 합니다.

```text
SELECT nextval('serial');

 nextval
---------
     101
```

이 시퀀스에서 다음 번호를 선택하려면 다음과 같이 합니다.

```text
SELECT nextval('serial');

 nextval
---------
     102
```

이 시퀀스를 `INSERT` 명령에 사용하려면 다음과 같이 합니다.

```sql
INSERT INTO distributors VALUES (nextval('serial'), 'nothing');
```

`COPY FROM` 후 시퀀스 값을 갱신하려면 다음과 같이 합니다.

```sql
BEGIN;
COPY distributors FROM 'input_file';
SELECT setval('serial', max(id)) FROM distributors;
END;
```

## 호환성

`CREATE SEQUENCE`는 다음 예외를 제외하고 SQL 표준을 따릅니다.

-   다음 값은 표준의 `NEXT VALUE FOR` 표현식 대신 `nextval()` 함수를 사용하여 얻습니다.

-   `OWNED BY` 절은 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER SEQUENCE](sql-altersequence.md)
-   [DROP SEQUENCE](sql-dropsequence.md)
