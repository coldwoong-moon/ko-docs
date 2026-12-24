<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-sequences.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.7. 시퀀스 복제 {#LOGICAL-REPLICATION-SEQUENCES}

발행자에서 구독자로 시퀀스를 동기화하려면, 먼저 [`CREATE PUBLICATION ... FOR ALL SEQUENCES`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-ALL-SEQUENCES)를 사용하여 시퀀스를 발행한 다음 구독자에서 다음을 수행합니다.

-   [`copy_data = true`](sql-createsubscription.md#SQL-CREATESUBSCRIPTION-PARAMS-WITH-COPY-DATA)(기본값)와 함께 [`CREATE SUBSCRIPTION`](sql-createsubscription.md)을 사용하여 발행자에서 초기 시퀀스 값을 복사합니다.

-   [`ALTER SUBSCRIPTION ... REFRESH PUBLICATION`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-PUBLICATION)을 사용하여 새로 추가된 시퀀스만 동기화합니다.

-   [`ALTER SUBSCRIPTION ... REFRESH SEQUENCES`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-SEQUENCES)를 사용하여 현재 구독에 알려진 모든 시퀀스를 다시 동기화합니다.

위의 구독자 명령을 실행하면 *시퀀스 동기화 워커*가 시작되며, 시퀀스가 동기화되면 종료됩니다.

시퀀스 동기화 워커를 시작하는 능력은 [`max_sync_workers_per_subscription`](runtime-config-replication.md#GUC-MAX-SYNC-WORKERS-PER-SUBSCRIPTION) 구성에 의해 제한됩니다.

!!! note "Note"

    시퀀스 동기화를 사용하려면 발행자가 PostgreSQL 19 이상을 실행하고 있어야 합니다.

## 29.7.1. 시퀀스 정의 불일치 {#SEQUENCE-DEFINITION-MISMATCHES}

시퀀스 동기화 워커는 발행자와 구독자 사이에 시퀀스 정의가 일치하는지 검증합니다. 불일치가 있으면 워커는 불일치를 식별하는 오류를 로그에 남기고 종료됩니다. 적용 워커는 동기화가 성공할 때까지 시퀀스 동기화 워커를 계속 다시 생성합니다. [`wal_retrieve_retry_interval`](runtime-config-replication.md#GUC-WAL-RETRIEVE-RETRY-INTERVAL)도 참고하세요.

이를 해결하려면 [`ALTER SEQUENCE`](sql-altersequence.md)를 사용하여 구독자의 시퀀스 매개변수를 발행자의 매개변수와 일치시킵니다.

## 29.7.2. 동기화되지 않은 시퀀스 새로 고침 {#SEQUENCES-OUT-OF-SYNC}

발행자가 시퀀스를 증가시키면 구독자의 시퀀스 값은 동기화되지 않은 상태가 됩니다.

이를 감지하려면 구독자의 [pg_subscription_rel](https://www.postgresql.org/docs/19/catalog-pg-subscription-rel.html).`srsublsn`을 발행자의 시퀀스에 대해 [`pg_get_sequence_data`](functions-sequence.md#FUNC-PG-GET-SEQUENCE-DATA) 함수로 얻은 `page_lsn`과 비교합니다. 그런 다음 필요하면 [`ALTER SUBSCRIPTION ... REFRESH SEQUENCES`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-SEQUENCES)를 실행하여 다시 동기화합니다.

!!! warning "Warning"

    각 시퀀스는 새 WAL 레코드를 생성하기 전에 값의 블록(일반적으로 32개)을 메모리에 캐시하므로, 캐시된 묶음 전체가 소비된 후에만 LSN이 증가합니다. 따라서 시퀀스 증가가 같은 캐시 블록(일반적으로 32개 값) 안에서 일어나면 LSN 비교로 시퀀스 값의 차이를 감지할 수 없습니다.

## 29.7.3. 예제 {#LOGICAL-REPLICATION-SEQUENCES-EXAMPLES}

발행자에 시퀀스를 몇 개 생성합니다.

```text
/* pub # */ CREATE SEQUENCE s1 START WITH 10 INCREMENT BY 1;
/* pub # */ CREATE SEQUENCE s2 START WITH 100 INCREMENT BY 10;
```

구독자에 같은 시퀀스를 생성합니다.

```text
/* sub # */ CREATE SEQUENCE s1 START WITH 10 INCREMENT BY 1;
/* sub # */ CREATE SEQUENCE s2 START WITH 100 INCREMENT BY 10;
```

발행자의 시퀀스를 몇 번 증가시킵니다.

```text
/* pub # */ SELECT nextval('s1');
 nextval
---------
      10
(1 row)
/* pub # */ SELECT nextval('s1');
 nextval
---------
      11
(1 row)
/* pub # */ SELECT nextval('s2');
 nextval
---------
     100
(1 row)
/* pub # */ SELECT nextval('s2');
 nextval
---------
     110
(1 row)
```

발행자에서 시퀀스 페이지 LSN을 확인합니다.

```text
/* pub # */ SELECT * FROM pg_get_sequence_data('s1');
 last_value | is_called |  page_lsn
------------+-----------+------------
         11 | t         | 0/0178F9E0
(1 row)
/* pub # */ SELECT * FROM pg_get_sequence_data('s2');
 last_value | is_called |  page_lsn
------------+-----------+------------
        110 | t         | 0/0178FAB0
(1 row)
```

시퀀스의 발행물을 생성합니다.

```text
/* pub # */ CREATE PUBLICATION pub1 FOR ALL SEQUENCES;
```

발행물을 구독합니다.

```text
/* sub # */ CREATE SUBSCRIPTION sub1
/* sub - */ CONNECTION 'host=localhost dbname=test_pub application_name=sub1'
/* sub - */ PUBLICATION pub1;
```

초기 시퀀스 값이 동기화되었는지 확인합니다.

```text
/* sub # */ SELECT last_value, is_called FROM s1;
 last_value | is_called
------------+-----------
         11 | t
(1 row)

/* sub # */ SELECT last_value, is_called FROM s2;
 last_value | is_called
------------+-----------
        110 | t
(1 row)
```

발행자의 시퀀스 페이지 LSN이 구독자에 기록되었는지 확인합니다.

```text
/* sub # */ SELECT srrelid::regclass, srsublsn FROM pg_subscription_rel;
 srrelid |  srsublsn
---------+------------
 s1      | 0/0178F9E0
 s2      | 0/0178FAB0
(2 rows)
```

발행자의 시퀀스를 50번 더 증가시킵니다.

```text
/* pub # */  SELECT nextval('s1') FROM generate_series(1,50);
/* pub # */  SELECT nextval('s2') FROM generate_series(1,50);
```

발행자에서 시퀀스 페이지 LSN을 확인합니다.

```text
/* pub # */ SELECT * FROM pg_get_sequence_data('s1');
 last_value | is_called |  page_lsn
------------+-----------+------------
         61 | t         | 0/017CED28
(1 row)

/* pub # */ SELECT * FROM pg_get_sequence_data('s2');
 last_value | is_called |  page_lsn
------------+-----------+------------
        610 | t         | 0/017CEDF8
(1 row)
```

발행자의 시퀀스 페이지 LSN과 구독자의 시퀀스 페이지 LSN이 다르면 시퀀스가 동기화되지 않았음을 나타냅니다. [`ALTER SUBSCRIPTION ... REFRESH SEQUENCES`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-REFRESH-SEQUENCES)를 사용하여 구독자에 알려진 모든 시퀀스를 다시 동기화합니다.

```text
/* sub # */ ALTER SUBSCRIPTION sub1 REFRESH SEQUENCES;
```

구독자의 시퀀스를 다시 확인합니다.

```text
/* sub # */ SELECT last_value, is_called FROM s1;
 last_value | is_called
------------+-----------
         61 | t
(1 row)

/* sub # */ SELECT last_value, is_called FROM s2;
 last_value | is_called
------------+-----------
        610 | t
(1 row)
```
