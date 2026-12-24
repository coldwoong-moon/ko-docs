<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-subscription.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.2. 구독 {#LOGICAL-REPLICATION-SUBSCRIPTION}

*구독*은 논리적 복제의 다운스트림 쪽입니다. 구독이 정의된 노드를 *구독자*라고 합니다. 구독은 다른 데이터베이스에 대한 연결과 구독하려는 (하나 이상의) 발행물 집합을 정의합니다.

구독자 데이터베이스는 다른 PostgreSQL 인스턴스와 똑같이 동작하며, 자체 발행물을 정의하여 다른 데이터베이스의 발행자로 사용할 수 있습니다.

원한다면 구독자 노드에 여러 구독을 둘 수 있습니다. 하나의 발행자-구독자 쌍 사이에 여러 구독을 정의할 수도 있으며, 이 경우 구독하는 발행물의 객체가 겹치지 않도록 주의해야 합니다.

기본적으로 새 구독은 발행자에 논리적 복제 슬롯을 만든 다음, 이 슬롯을 사용하여 관련 트랜잭션 활동을 추적하고 필요한 WAL을 보존합니다([26.2.6절](warm-standby.md#STREAMING-REPLICATION-SLOTS) 참고). 기존 테이블 데이터의 초기 데이터 동기화에는 추가 복제 슬롯이 필요할 수 있으며, 데이터 동기화가 끝나면 삭제됩니다.

논리적 복제 구독은 동기 복제의 대기 서버가 될 수 있습니다([26.2.8절](warm-standby.md#SYNCHRONOUS-REPLICATION) 참고). 대기 서버 이름은 기본적으로 구독 이름입니다. 구독의 연결 정보에서 `application_name`으로 다른 이름을 지정할 수 있습니다.

현재 사용자가 슈퍼유저이면 `pg_dump`가 구독을 덤프합니다. 그렇지 않으면 슈퍼유저가 아닌 사용자는 `pg_subscription` 카탈로그의 모든 구독 정보를 읽을 수 없으므로, 경고를 기록하고 구독을 건너뜁니다.

구독은 [`CREATE SUBSCRIPTION`](sql-createsubscription.md)을 사용하여 추가하고, [`ALTER SUBSCRIPTION`](sql-altersubscription.md) 명령을 사용하여 언제든지 중지하거나 재개할 수 있으며, [`DROP SUBSCRIPTION`](sql-dropsubscription.md)을 사용하여 제거합니다.

구독을 삭제하고 다시 생성하면 동기화 정보가 사라집니다. 즉 나중에 데이터를 다시 동기화해야 합니다.

스키마 정의는 복제되지 않으며, 발행된 테이블이 구독자에 존재해야 합니다. 일반 테이블만 복제의 대상이 될 수 있습니다. 예를 들어 뷰로 복제할 수 없습니다.

발행자와 구독자 사이의 테이블은 정규화된 전체 테이블 이름을 사용하여 대응시킵니다. 구독자에서 이름이 다른 테이블로 복제하는 것은 지원되지 않습니다.

테이블의 열도 이름으로 대응시킵니다. 구독자 테이블의 열 순서는 발행자의 열 순서와 일치할 필요가 없습니다. 데이터의 텍스트 표현을 대상 타입으로 변환할 수 있는 한, 열의 데이터 타입도 일치할 필요가 없습니다. 예를 들어 `integer` 타입의 열에서 `bigint` 타입의 열로 복제할 수 있습니다. 대상 테이블에는 발행된 테이블이 제공하지 않는 추가 열이 있을 수도 있습니다. 이런 열은 대상 테이블의 정의에 지정된 기본값으로 채워집니다. 하지만 바이너리 형식의 논리적 복제는 더 제한적입니다. 자세한 내용은 `CREATE SUBSCRIPTION`의 [`binary`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-BINARY) 옵션을 참고하세요.

## 29.2.1. 논리적 복제 슬롯 관리 {#LOGICAL-REPLICATION-SUBSCRIPTION-SLOT}

앞서 언급했듯이 각 (활성) 구독은 원격(발행) 쪽의 논리적 복제 슬롯을 사용합니다.

추가 테이블 동기화 슬롯은 일반적으로 일시적이며, 초기 테이블 동기화를 수행하기 위해 내부적으로 생성되고 더 이상 필요하지 않으면 자동으로 삭제됩니다. 이 테이블 동기화 슬롯에는 "`pg_%u_sync_%u_%llu`" 형식으로 생성된 이름이 있습니다(매개변수: 구독 `oid`, 테이블 `relid`, 시스템 식별자 `sysid`).

일반적으로 원격 논리적 복제 슬롯은 [`CREATE SUBSCRIPTION`](sql-createsubscription.md)을 사용하여 구독을 생성할 때 자동으로 생성되고, [`DROP SUBSCRIPTION`](sql-dropsubscription.md)을 사용하여 구독을 삭제할 때 자동으로 삭제됩니다. 하지만 경우에 따라 구독과 기반 복제 슬롯을 따로 조작하는 것이 유용하거나 필요할 수 있습니다. 몇 가지 시나리오는 다음과 같습니다.

-   구독을 생성할 때 복제 슬롯이 이미 존재합니다. 이 경우 `create_slot = false` 옵션을 사용하여 구독을 생성하고 기존 슬롯과 연결할 수 있습니다.

-   구독을 생성할 때 원격 호스트에 연결할 수 없거나 상태가 불분명합니다. 이 경우 `connect = false` 옵션을 사용하여 구독을 생성할 수 있습니다. 그러면 원격 호스트에 전혀 접속하지 않습니다. pg_dump가 이 방법을 사용합니다. 그런 다음 구독을 활성화하기 전에 원격 복제 슬롯을 수동으로 생성해야 합니다.

-   구독을 삭제할 때 복제 슬롯을 유지해야 합니다. 이는 구독자 데이터베이스를 다른 호스트로 옮기고 그곳에서 활성화하려는 경우에 유용할 수 있습니다. 이 경우 구독을 삭제하기 전에 [`ALTER SUBSCRIPTION`](sql-altersubscription.md)을 사용하여 슬롯과 구독의 연결을 끊습니다.

-   구독을 삭제할 때 원격 호스트에 연결할 수 없습니다. 이 경우 구독을 삭제하기 전에 `ALTER SUBSCRIPTION`을 사용하여 슬롯과 구독의 연결을 끊습니다. 원격 데이터베이스 인스턴스가 더 이상 존재하지 않으면 추가 조치가 필요 없습니다. 하지만 원격 데이터베이스 인스턴스에 연결할 수 없을 뿐이라면, 복제 슬롯(과 아직 남아 있는 테이블 동기화 슬롯)을 수동으로 삭제해야 합니다. 그렇지 않으면 계속 WAL을 예약하여 결국 디스크가 가득 찰 수 있습니다. 이런 경우는 주의 깊게 조사해야 합니다.

## 29.2.2. 예: 논리적 복제 설정 {#LOGICAL-REPLICATION-SUBSCRIPTION-EXAMPLES}

발행자에 테스트 테이블을 몇 개 생성합니다.

```text
/* pub # */ CREATE TABLE t1(a int, b text, PRIMARY KEY(a));
/* pub # */ CREATE TABLE t2(c int, d text, PRIMARY KEY(c));
/* pub # */ CREATE TABLE t3(e int, f text, PRIMARY KEY(e));
```

구독자에 같은 테이블을 생성합니다.

```text
/* sub # */ CREATE TABLE t1(a int, b text, PRIMARY KEY(a));
/* sub # */ CREATE TABLE t2(c int, d text, PRIMARY KEY(c));
/* sub # */ CREATE TABLE t3(e int, f text, PRIMARY KEY(e));
```

발행자 쪽 테이블에 데이터를 삽입합니다.

```text
/* pub # */ INSERT INTO t1 VALUES (1, 'one'), (2, 'two'), (3, 'three');
/* pub # */ INSERT INTO t2 VALUES (1, 'A'), (2, 'B'), (3, 'C');
/* pub # */ INSERT INTO t3 VALUES (1, 'i'), (2, 'ii'), (3, 'iii');
```

테이블의 발행물을 생성합니다. 발행물 `pub2`와 `pub3a`는 일부 [`publish`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-WITH-PUBLISH) 작업을 허용하지 않습니다. 발행물 `pub3b`에는 행 필터가 있습니다([29.4절](logical-replication-row-filter.md) 참고).

```text
/* pub # */ CREATE PUBLICATION pub1 FOR TABLE t1;
/* pub # */ CREATE PUBLICATION pub2 FOR TABLE t2 WITH (publish = 'truncate');
/* pub # */ CREATE PUBLICATION pub3a FOR TABLE t3 WITH (publish = 'truncate');
/* pub # */ CREATE PUBLICATION pub3b FOR TABLE t3 WHERE (e > 5);
```

발행물의 구독을 생성합니다. 구독 `sub3`은 `pub3a`와 `pub3b`를 모두 구독합니다. 모든 구독은 기본적으로 초기 데이터를 복사합니다.

```text
/* sub # */ CREATE SUBSCRIPTION sub1
/* sub - */ CONNECTION 'host=localhost dbname=test_pub application_name=sub1'
/* sub - */ PUBLICATION pub1;
/* sub # */ CREATE SUBSCRIPTION sub2
/* sub - */ CONNECTION 'host=localhost dbname=test_pub application_name=sub2'
/* sub - */ PUBLICATION pub2;
/* sub # */ CREATE SUBSCRIPTION sub3
/* sub - */ CONNECTION 'host=localhost dbname=test_pub application_name=sub3'
/* sub - */ PUBLICATION pub3a, pub3b;
```

발행물의 `publish` 작업과 관계없이 초기 테이블 데이터가 복사되는 것을 확인하세요.

```text
/* sub # */ SELECT * FROM t1;
 a |   b
---+-------
 1 | one
 2 | two
 3 | three
(3 rows)

/* sub # */ SELECT * FROM t2;
 c | d
---+---
 1 | A
 2 | B
 3 | C
(3 rows)
```

또한 초기 데이터 복사는 `publish` 작업을 무시하고 발행물 `pub3a`에는 행 필터가 없으므로, 복사된 테이블 `t3`에는 발행물 `pub3b`의 행 필터와 일치하지 않는 행까지 모든 행이 들어 있습니다.

```text
/* sub # */ SELECT * FROM t3;
 e |  f
---+-----
 1 | i
 2 | ii
 3 | iii
(3 rows)
```

발행자 쪽 테이블에 데이터를 더 삽입합니다.

```text
/* pub # */ INSERT INTO t1 VALUES (4, 'four'), (5, 'five'), (6, 'six');
/* pub # */ INSERT INTO t2 VALUES (4, 'D'), (5, 'E'), (6, 'F');
/* pub # */ INSERT INTO t3 VALUES (4, 'iv'), (5, 'v'), (6, 'vi');
```

이제 발행자 쪽 데이터는 다음과 같습니다.

```text
/* pub # */ SELECT * FROM t1;
 a |   b
---+-------
 1 | one
 2 | two
 3 | three
 4 | four
 5 | five
 6 | six
(6 rows)

/* pub # */ SELECT * FROM t2;
 c | d
---+---
 1 | A
 2 | B
 3 | C
 4 | D
 5 | E
 6 | F
(6 rows)

/* pub # */ SELECT * FROM t3;
 e |  f
---+-----
 1 | i
 2 | ii
 3 | iii
 4 | iv
 5 | v
 6 | vi
(6 rows)
```

일반 복제 중에는 적절한 `publish` 작업이 사용되는 것을 확인하세요. 즉 발행물 `pub2`와 `pub3a`는 `INSERT`를 복제하지 않습니다. 또한 발행물 `pub3b`는 `pub3b`의 행 필터와 일치하는 데이터만 복제합니다. 이제 구독자 쪽 데이터는 다음과 같습니다.

```text
/* sub # */ SELECT * FROM t1;
 a |   b
---+-------
 1 | one
 2 | two
 3 | three
 4 | four
 5 | five
 6 | six
(6 rows)

/* sub # */ SELECT * FROM t2;
 c | d
---+---
 1 | A
 2 | B
 3 | C
(3 rows)

/* sub # */ SELECT * FROM t3;
 e |  f
---+-----
 1 | i
 2 | ii
 3 | iii
 6 | vi
(4 rows)
```

## 29.2.3. 예: 논리적 복제 슬롯의 지연된 생성 {#LOGICAL-REPLICATION-SUBSCRIPTION-EXAMPLES-DEFERRED-SLOT}

원격 논리적 복제 슬롯이 자동으로 생성되지 않은 경우(예: [29.2.1절](#LOGICAL-REPLICATION-SUBSCRIPTION-SLOT)), 구독을 활성화하기 전에 사용자가 수동으로 생성해야 할 때가 있습니다. 다음 예에서 슬롯을 생성하고 구독을 활성화하는 단계를 보여 줍니다. 이 예들은 내장 논리적 복제가 사용하는 표준 논리적 디코딩 출력 플러그인([pgoutput](logicaldecoding-output-plugin.md#LOGICALDECODING-PGOUTPUT))을 지정합니다.

먼저 예에서 사용할 발행물을 생성합니다.

```text
/* pub # */ CREATE PUBLICATION pub1 FOR ALL TABLES;
```

예 1: 구독이 `connect = false`를 지정하는 경우

-   구독을 생성합니다.

    ```text
    /* sub # */ CREATE SUBSCRIPTION sub1
    /* sub - */ CONNECTION 'host=localhost dbname=test_pub'
    /* sub - */ PUBLICATION pub1
    /* sub - */ WITH (connect=false);
    WARNING:  subscription was created, but is not connected
    HINT:  To initiate replication, you must manually create the replication slot, enable the subscription, and refresh the subscription.
    ```

-   발행자에서 슬롯을 수동으로 생성합니다. `CREATE SUBSCRIPTION` 중에 이름을 지정하지 않았으므로, 생성할 슬롯의 이름은 구독 이름과 같습니다(예: "sub1").

    ```text
    /* pub # */ SELECT * FROM pg_create_logical_replication_slot('sub1', 'pgoutput');
     slot_name |    lsn
    -----------+------------
     sub1      | 0/019404D0
    (1 row)
    ```

-   구독자에서 구독의 활성화를 완료합니다. 그 후 `pub1`의 테이블이 복제되기 시작합니다.

    ```text
    /* sub # */ ALTER SUBSCRIPTION sub1 ENABLE;
    /* sub # */ ALTER SUBSCRIPTION sub1 REFRESH PUBLICATION;
    ```

예 2: 구독이 `connect = false`를 지정하면서 [`slot_name`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-SLOT-NAME) 옵션도 지정하는 경우

-   구독을 생성합니다.

    ```text
    /* sub # */ CREATE SUBSCRIPTION sub1
    /* sub - */ CONNECTION 'host=localhost dbname=test_pub'
    /* sub - */ PUBLICATION pub1
    /* sub - */ WITH (connect=false, slot_name='myslot');
    WARNING:  subscription was created, but is not connected
    HINT:  To initiate replication, you must manually create the replication slot, enable the subscription, and refresh the subscription.
    ```

-   발행자에서 `CREATE SUBSCRIPTION` 중에 지정한 것과 같은 이름(예: "myslot")을 사용하여 슬롯을 수동으로 생성합니다.

    ```text
    /* pub # */ SELECT * FROM pg_create_logical_replication_slot('myslot', 'pgoutput');
     slot_name |    lsn
    -----------+------------
     myslot    | 0/019059A0
    (1 row)
    ```

-   구독자에서 나머지 구독 활성화 단계는 이전과 같습니다.

    ```text
    /* sub # */ ALTER SUBSCRIPTION sub1 ENABLE;
    /* sub # */ ALTER SUBSCRIPTION sub1 REFRESH PUBLICATION;
    ```

예 3: 구독이 `slot_name = NONE`을 지정하는 경우

-   구독을 생성합니다. `slot_name = NONE`이면 `enabled = false`와 `create_slot = false`도 필요합니다.

    ```text
    /* sub # */ CREATE SUBSCRIPTION sub1
    /* sub - */ CONNECTION 'host=localhost dbname=test_pub'
    /* sub - */ PUBLICATION pub1
    /* sub - */ WITH (slot_name=NONE, enabled=false, create_slot=false);
    ```

-   발행자에서 임의의 이름(예: "myslot")을 사용하여 슬롯을 수동으로 생성합니다.

    ```text
    /* pub # */ SELECT * FROM pg_create_logical_replication_slot('myslot', 'pgoutput');
     slot_name |    lsn
    -----------+------------
     myslot    | 0/01905930
    (1 row)
    ```

-   구독자에서 구독을 방금 생성한 슬롯 이름과 연결합니다.

    ```text
    /* sub # */ ALTER SUBSCRIPTION sub1 SET (slot_name='myslot');
    ```

-   나머지 구독 활성화 단계는 이전과 같습니다.

    ```text
    /* sub # */ ALTER SUBSCRIPTION sub1 ENABLE;
    /* sub # */ ALTER SUBSCRIPTION sub1 REFRESH PUBLICATION;
    ```
