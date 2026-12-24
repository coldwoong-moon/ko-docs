<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-example.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.1. 논리적 디코딩 예제 {#LOGICALDECODING-EXAMPLE}

다음 예는 SQL 인터페이스를 사용하여 논리적 디코딩을 제어하는 방법을 보여 줍니다.

논리적 디코딩을 사용하려면 먼저 [wal_level](runtime-config-wal.md#GUC-WAL-LEVEL)을 `replica` 이상으로, [max_replication_slots](runtime-config-replication.md#GUC-MAX-REPLICATION-SLOTS)를 1 이상으로 설정해야 합니다. 그런 다음 대상 데이터베이스(아래 예에서는 `postgres`)에 슈퍼유저로 접속해야 합니다.

```text
postgres=# -- Create a slot named 'regression_slot' using the output plugin 'test_decoding'
postgres=# SELECT * FROM pg_create_logical_replication_slot('regression_slot', 'test_decoding', false, true);
    slot_name    |    lsn
-----------------+------------
 regression_slot | 0/016B1970
(1 row)

postgres=# SELECT slot_name, plugin, slot_type, database, active, restart_lsn, confirmed_flush_lsn FROM pg_replication_slots;
    slot_name    |    plugin     | slot_type | database | active | restart_lsn | confirmed_flush_lsn
-----------------+---------------+-----------+----------+--------+-------------+---------------------
 regression_slot | test_decoding | logical   | postgres | f      | 0/016A4408  | 0/016A4440
(1 row)

postgres=# -- There are no changes to see yet
postgres=# SELECT * FROM pg_logical_slot_get_changes('regression_slot', NULL, NULL);
 lsn | xid | data
-----+-----+------
(0 rows)

postgres=# CREATE TABLE data(id serial PRIMARY KEY, data text);
CREATE TABLE

postgres=# -- DDL isn't replicated, so all you'll see is the transaction
postgres=# SELECT * FROM pg_logical_slot_get_changes('regression_slot', NULL, NULL);
    lsn     |  xid  |     data
------------+-------+--------------
 0/0BA2DA58 | 10297 | BEGIN 10297
 0/0BA5A5A0 | 10297 | COMMIT 10297
(2 rows)

postgres=# -- Once changes are read, they're consumed and not emitted
postgres=# -- in a subsequent call:
postgres=# SELECT * FROM pg_logical_slot_get_changes('regression_slot', NULL, NULL);
 lsn | xid | data
-----+-----+------
(0 rows)

postgres=# BEGIN;
postgres=*# INSERT INTO data(data) VALUES('1');
postgres=*# INSERT INTO data(data) VALUES('2');
postgres=*# COMMIT;

postgres=# SELECT * FROM pg_logical_slot_get_changes('regression_slot', NULL, NULL);
    lsn     |  xid  |                          data
------------+-------+---------------------------------------------------------
 0/0BA5A688 | 10298 | BEGIN 10298
 0/0BA5A6F0 | 10298 | table public.data: INSERT: id[integer]:1 data[text]:'1'
 0/0BA5A7F8 | 10298 | table public.data: INSERT: id[integer]:2 data[text]:'2'
 0/0BA5A8A8 | 10298 | COMMIT 10298
(4 rows)

postgres=# INSERT INTO data(data) VALUES('3');

postgres=# -- You can also peek ahead in the change stream without consuming changes
postgres=# SELECT * FROM pg_logical_slot_peek_changes('regression_slot', NULL, NULL);
    lsn     |  xid  |                          data
------------+-------+---------------------------------------------------------
 0/0BA5A8E0 | 10299 | BEGIN 10299
 0/0BA5A8E0 | 10299 | table public.data: INSERT: id[integer]:3 data[text]:'3'
 0/0BA5A990 | 10299 | COMMIT 10299
(3 rows)

postgres=# -- The next call to pg_logical_slot_peek_changes() returns the same changes again
postgres=# SELECT * FROM pg_logical_slot_peek_changes('regression_slot', NULL, NULL);
    lsn     |  xid  |                          data
------------+-------+---------------------------------------------------------
 0/0BA5A8E0 | 10299 | BEGIN 10299
 0/0BA5A8E0 | 10299 | table public.data: INSERT: id[integer]:3 data[text]:'3'
 0/0BA5A990 | 10299 | COMMIT 10299
(3 rows)

postgres=# -- options can be passed to output plugin, to influence the formatting
postgres=# SELECT * FROM pg_logical_slot_peek_changes('regression_slot', NULL, NULL, 'include-timestamp', 'on');
    lsn     |  xid  |                          data
------------+-------+---------------------------------------------------------
 0/0BA5A8E0 | 10299 | BEGIN 10299
 0/0BA5A8E0 | 10299 | table public.data: INSERT: id[integer]:3 data[text]:'3'
 0/0BA5A990 | 10299 | COMMIT 10299 (at 2017-05-10 12:07:21.272494-04)
(3 rows)

postgres=# -- Remember to destroy a slot you no longer need to stop it consuming
postgres=# -- server resources:
postgres=# SELECT pg_drop_replication_slot('regression_slot');
 pg_drop_replication_slot
-----------------------

(1 row)
```

다음 예는 PostgreSQL 배포판에 포함된 프로그램 [pg_recvlogical](app-pgrecvlogical.md)을 사용하여 스트리밍 복제 프로토콜을 통해 논리적 디코딩을 제어하는 방법을 보여 줍니다. 이를 위해서는 클라이언트 인증이 복제 접속을 허용하도록 설정되어 있고([26.2.5.1절](warm-standby.md#STREAMING-REPLICATION-AUTHENTICATION) 참고) `max_wal_senders`가 추가 접속을 허용할 만큼 충분히 높게 설정되어 있어야 합니다. 두 번째 예는 2단계 트랜잭션을 스트리밍하는 방법을 보여 줍니다. 2단계 명령을 사용하려면 먼저 [max_prepared_transactions](runtime-config-resource.md#GUC-MAX-PREPARED-TRANSACTIONS)를 1 이상으로 설정해야 합니다.

```text
Example 1:
$ pg_recvlogical -d postgres --slot=test --create-slot
$ pg_recvlogical -d postgres --slot=test --start -f -
ControlZ
$ psql -d postgres -c "INSERT INTO data(data) VALUES('4');"
$ fg
BEGIN 693
table public.data: INSERT: id[integer]:4 data[text]:'4'
COMMIT 693
ControlC
$ pg_recvlogical -d postgres --slot=test --drop-slot

Example 2:
$ pg_recvlogical -d postgres --slot=test --create-slot --enable-two-phase
$ pg_recvlogical -d postgres --slot=test --start -f -
ControlZ
$ psql -d postgres -c "BEGIN;INSERT INTO data(data) VALUES('5');PREPARE TRANSACTION 'test';"
$ fg
BEGIN 694
table public.data: INSERT: id[integer]:5 data[text]:'5'
PREPARE TRANSACTION 'test', txid 694
ControlZ
$ psql -d postgres -c "COMMIT PREPARED 'test';"
$ fg
COMMIT PREPARED 'test', txid 694
ControlC
$ pg_recvlogical -d postgres --slot=test --drop-slot
```

다음 예는 준비된 트랜잭션을 디코딩하는 데 사용할 수 있는 SQL 인터페이스를 보여 줍니다. 2단계 커밋 명령을 사용하려면 먼저 `max_prepared_transactions`를 1 이상으로 설정해야 합니다. 또한 `pg_create_logical_replication_slot`을 사용하여 슬롯을 만들 때 two-phase 매개변수를 'true'로 설정했어야 합니다. 트랜잭션이 아직 디코딩되지 않았으면 커밋 후에 전체 트랜잭션을 스트리밍한다는 점에 유의하세요.

```text
postgres=# BEGIN;
postgres=*# INSERT INTO data(data) VALUES('5');
postgres=*# PREPARE TRANSACTION 'test_prepared1';

postgres=# SELECT * FROM pg_logical_slot_get_changes('regression_slot', NULL, NULL);
    lsn     | xid |                          data
------------+-----+---------------------------------------------------------
 0/01689DC0 | 529 | BEGIN 529
 0/01689DC0 | 529 | table public.data: INSERT: id[integer]:3 data[text]:'5'
 0/01689FC0 | 529 | PREPARE TRANSACTION 'test_prepared1', txid 529
(3 rows)

postgres=# COMMIT PREPARED 'test_prepared1';
postgres=# SELECT * from pg_logical_slot_get_changes('regression_slot', NULL, NULL);
    lsn     | xid |                    data
------------+-----+--------------------------------------------
 0/0168A060 | 529 | COMMIT PREPARED 'test_prepared1', txid 529
(4 row)

postgres=#-- you can also rollback a prepared transaction
postgres=# BEGIN;
postgres=*# INSERT INTO data(data) VALUES('6');
postgres=*# PREPARE TRANSACTION 'test_prepared2';
postgres=# SELECT * from pg_logical_slot_get_changes('regression_slot', NULL, NULL);
    lsn     | xid |                          data
------------+-----+---------------------------------------------------------
 0/0168A180 | 530 | BEGIN 530
 0/0168A1E8 | 530 | table public.data: INSERT: id[integer]:4 data[text]:'6'
 0/0168A430 | 530 | PREPARE TRANSACTION 'test_prepared2', txid 530
(3 rows)

postgres=# ROLLBACK PREPARED 'test_prepared2';
postgres=# SELECT * from pg_logical_slot_get_changes('regression_slot', NULL, NULL);
    lsn     | xid |                     data
------------+-----+----------------------------------------------
 0/0168A4B8 | 530 | ROLLBACK PREPARED 'test_prepared2', txid 530
(1 row)
```
