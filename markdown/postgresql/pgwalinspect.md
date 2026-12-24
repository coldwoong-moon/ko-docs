<!-- 원문: https://www.postgresql.org/docs/19/pgwalinspect.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.39. pg_walinspect: 저수준 WAL 검사 {#PGWALINSPECT}

`pg_walinspect` 모듈은 실행 중인 PostgreSQL 데이터베이스 클러스터의 미리 쓰기 로그 내용을 낮은 수준에서 검사할 수 있는 SQL 함수를 제공하며, 이는 디버깅, 분석, 보고, 교육 목적에 유용합니다. [pg_waldump](pgwaldump.md)와 비슷하지만 별도의 유틸리티가 아니라 SQL을 통해 접근할 수 있습니다.

이 모듈의 모든 함수는 서버의 현재 타임라인 ID를 사용하여 WAL 정보를 제공합니다.

!!! note "Note"

    `pg_walinspect` 함수는 관심 있는 알려진 WAL 레코드가 *시작하는* 위치를 지정하는 LSN 인수를 사용하여 호출하는 경우가 많습니다. 하지만 [`pg_logical_emit_message`](functions-admin.md#PG-LOGICAL-EMIT-MESSAGE) 같은 일부 함수는 방금 삽입된 레코드 *뒤의* LSN을 반환합니다.

!!! tip "Tip"

    특정 LSN 범위에 속하는 레코드에 관한 정보를 보여 주는 모든 `pg_walinspect` 함수는 서버의 현재 LSN보다 뒤에 있는 `end_lsn` 인수를 관대하게 받아들입니다. "미래의" `end_lsn`을 사용해도 오류가 발생하지 않습니다.

    `end_lsn` 인수로 `FFFFFFFF/FFFFFFFF` 값(유효한 최대 `pg_lsn` 값)을 제공하는 것이 편리할 수 있습니다. 이는 서버의 현재 LSN과 일치하는 `end_lsn` 인수를 제공하는 것과 같습니다.

기본적으로 이 함수들의 사용은 슈퍼유저와 `pg_read_server_files` 역할의 멤버로 제한됩니다. 슈퍼유저는 `GRANT`를 사용하여 다른 사용자에게 접근 권한을 부여할 수 있습니다.

## F.39.1. 일반 함수 {#PGWALINSPECT-FUNCS}

<a id="PGWALINSPECT-FUNCS-PG-GET-WAL-RECORD-INFO"></a>`pg_get_wal_record_info(in_lsn pg_lsn) returns record`
:   `in_lsn` 인수 위치나 그 뒤에 있는 레코드에 관한 WAL 레코드 정보를 가져옵니다. 예를 들면 다음과 같습니다.

    ```text
    postgres=# SELECT * FROM pg_get_wal_record_info('0/E419E28');
    -[ RECORD 1 ]----+-------------------------------------------------
    start_lsn        | 0/0E419E28
    end_lsn          | 0/0E419E68
    prev_lsn         | 0/0E419D78
    xid              | 0
    resource_manager | Heap2
    record_type      | VACUUM
    record_length    | 58
    main_data_length | 2
    fpi_length       | 0
    description      | nunused: 5, unused: [1, 2, 3, 4, 5]
    block_ref        | blkref #0: rel 1663/16385/1249 fork main blk 364
    ```

    `in_lsn`이 WAL 레코드의 시작 위치가 아니면 다음 유효한 WAL 레코드에 관한 정보를 대신 보여 줍니다. 다음 유효한 WAL 레코드가 없으면 함수가 오류를 발생시킵니다.

<a id="PGWALINSPECT-FUNCS-PG-GET-WAL-RECORDS-INFO"></a>`pg_get_wal_records_info(start_lsn pg_lsn, end_lsn pg_lsn) returns setof record`
:   `start_lsn`과 `end_lsn` 사이의 모든 유효한 WAL 레코드의 정보를 가져옵니다. WAL 레코드마다 한 행을 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    postgres=# SELECT * FROM pg_get_wal_records_info('0/1E913618', '0/1E913740') LIMIT 1;
    -[ RECORD 1 ]----+--------------------------------------------------------------
    start_lsn        | 0/1E913618
    end_lsn          | 0/1E913650
    prev_lsn         | 0/1E9135A0
    xid              | 0
    resource_manager | Standby
    record_type      | RUNNING_XACTS
    record_length    | 50
    main_data_length | 24
    fpi_length       | 0
    description      | nextXid 33775 latestCompletedXid 33774 oldestRunningXid 33775
    block_ref        |
    ```

    `start_lsn`을 사용할 수 없으면 함수가 오류를 발생시킵니다.

<a id="PGWALINSPECT-FUNCS-PG-GET-WAL-BLOCK-INFO"></a>`pg_get_wal_block_info(start_lsn pg_lsn, end_lsn pg_lsn, show_data boolean DEFAULT true) returns setof record`
:   `start_lsn`과 `end_lsn` 사이에서 하나 이상의 블록 참조가 있는 모든 유효한 WAL 레코드의 각 블록 참조에 관한 정보를 가져옵니다. WAL 레코드별 블록 참조마다 한 행을 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    postgres=# SELECT * FROM pg_get_wal_block_info('0/1230278', '0/12302B8');
    -[ RECORD 1 ]-----+-----------------------------------
    start_lsn         | 0/01230278
    end_lsn           | 0/012302B8
    prev_lsn          | 0/0122FD40
    block_id          | 0
    reltablespace     | 1663
    reldatabase       | 1
    relfilenode       | 2658
    relforknumber     | 0
    relblocknumber    | 11
    xid               | 341
    resource_manager  | Btree
    record_type       | INSERT_LEAF
    record_length     | 64
    main_data_length  | 2
    block_data_length | 16
    block_fpi_length  | 0
    block_fpi_info    |
    description       | off: 46
    block_data        | \x00002a00070010402630000070696400
    block_fpi_data    |
    ```

    이 예제에는 블록 참조가 하나만 들어 있는 WAL 레코드가 관련되지만, 많은 WAL 레코드에는 여러 블록 참조가 들어 있습니다. `pg_get_wal_block_info`가 출력하는 행은 `start_lsn`과 `block_id` 값의 조합이 고유한 것으로 보장됩니다.

    여기에 표시되는 정보의 상당 부분은 같은 인수가 주어졌을 때 `pg_get_wal_records_info`가 보여 주는 출력과 일치합니다. 하지만 `pg_get_wal_block_info`는 블록 참조마다 한 행을 출력하여 각 WAL 레코드의 정보를 펼친 형식으로 풀어 놓으므로, 특정 세부 정보는 전체 레코드 수준이 아니라 블록 참조 수준에서 추적됩니다. 이 구조는 개별 블록이 시간이 지나면서 어떻게 변경되었는지 추적하는 쿼리에 유용합니다. 블록 참조가 없는 레코드(예: `COMMIT` WAL 레코드)에 대해서는 행이 반환되지 않으므로, `pg_get_wal_block_info`가 실제로 `pg_get_wal_records_info`보다 *더 적은* 행을 반환할 수 있다는 점에 유의하세요.

    `reltablespace`, `reldatabase`, `relfilenode` 매개변수는 각각 [`pg_tablespace`](https://www.postgresql.org/docs/19/catalog-pg-tablespace.html).`oid`, [`pg_database`](https://www.postgresql.org/docs/19/catalog-pg-database.html).`oid`, [`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html).`relfilenode`를 참조합니다. `relforknumber` 필드는 블록 참조에 대한 릴레이션 안의 포크 번호입니다. 자세한 내용은 `common/relpath.h`를 참고하세요.

    !!! tip "Tip"

        `pg_filenode_relation` 함수([표 9.104](functions-admin.md#FUNCTIONS-ADMIN-DBLOCATION) 참고)는 원래 실행 중에 어떤 릴레이션이 수정되었는지 알아내는 데 도움이 될 수 있습니다.

    클라이언트는 블록 데이터를 구체화하는 오버헤드를 피할 수 있습니다. 이렇게 하면 함수 실행이 상당히 빨라질 수 있습니다. `show_data`를 `false`로 설정하면 `block_data`와 `block_fpi_data` 값이 생략됩니다(즉 반환되는 모든 행에서 `block_data`와 `block_fpi_data OUT` 인수가 `NULL`입니다). 물론 이 최적화는 블록 데이터가 실제로 필요하지 않은 쿼리에서만 가능합니다.

    `start_lsn`을 사용할 수 없으면 함수가 오류를 발생시킵니다.

<a id="PGWALINSPECT-FUNCS-PG-GET-WAL-STATS"></a>`pg_get_wal_stats(start_lsn pg_lsn, end_lsn pg_lsn, per_record boolean DEFAULT false) returns setof record`
:   `start_lsn`과 `end_lsn` 사이의 모든 유효한 WAL 레코드의 통계를 가져옵니다. 기본적으로 `resource_manager` 유형마다 한 행을 반환합니다. `per_record`를 `true`로 설정하면 `record_type`마다 한 행을 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    postgres=# SELECT * FROM pg_get_wal_stats('0/1E847D00', '0/1E84F500')
               WHERE count > 0 AND
                     "resource_manager/record_type" = 'Transaction'
               LIMIT 1;
    -[ RECORD 1 ]----------------+-------------------
    resource_manager/record_type | Transaction
    count                        | 2
    count_percentage             | 8
    record_size                  | 875
    record_size_percentage       | 41.23468426013195
    fpi_size                     | 0
    fpi_size_percentage          | 0
    combined_size                | 875
    combined_size_percentage     | 2.8634072910530795
    ```

    `start_lsn`을 사용할 수 없으면 함수가 오류를 발생시킵니다.

## F.39.2. 저자 {#PGWALINSPECT-AUTHOR}

Bharath Rupireddy [bharath.rupireddyforpostgres@gmail.com](mailto:bharath.rupireddyforpostgres@gmail.com)
