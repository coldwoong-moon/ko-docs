<!-- 원문: https://www.postgresql.org/docs/19/pageinspect.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.23. pageinspect: 데이터베이스 페이지의 저수준 검사 {#PAGEINSPECT}

`pageinspect` 모듈은 데이터베이스 페이지의 내용을 저수준에서 검사할 수 있는 함수를 제공하며, 이는 디버깅에 유용합니다. 이 함수들은 모두 슈퍼유저만 사용할 수 있습니다.

## F.23.1. 일반 함수 {#PAGEINSPECT-GENERAL-FUNCS}

`get_raw_page(relname text, fork text, blkno bigint) returns bytea`
:   `get_raw_page`는 이름을 지정한 릴레이션의 지정된 블록을 읽고 그 사본을 `bytea` 값으로 반환합니다. 이렇게 하면 시간상 일관된 블록의 사본 하나를 얻을 수 있습니다. `fork`는 주 데이터 포크의 경우 `'main'`, [여유 공간 맵](https://www.postgresql.org/docs/19/storage-fsm.html)의 경우 `'fsm'`, [가시성 맵](https://www.postgresql.org/docs/19/storage-vm.html)의 경우 `'vm'`, 초기화 포크의 경우 `'init'`이어야 합니다.

`get_raw_page(relname text, blkno bigint) returns bytea`
:   주 포크에서 읽기 위한 `get_raw_page`의 축약 버전입니다. `get_raw_page(relname, 'main', blkno)`와 동등합니다

`page_header(page bytea) returns record`
:   `page_header`는 모든 PostgreSQL 힙 페이지와 인덱스 페이지에 공통인 필드를 보여 줍니다.

    `get_raw_page`로 얻은 페이지 이미지를 인수로 전달해야 합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM page_header(get_raw_page('pg_class', 0));
        lsn     | checksum | flags  | lower | upper | special | pagesize | version | prune_xid
    ------------+----------+--------+-------+-------+---------+----------+---------+-----------
     0/024A1B50 |        0 |      1 |   232 |   368 |    8192 |     8192 |       4 |         0
    ```

    반환되는 열은 `PageHeaderData` 구조체의 필드에 해당합니다. 자세한 내용은 `src/include/storage/bufpage.h`를 참고하세요.

    `checksum` 필드는 페이지에 저장된 체크섬이며, 페이지가 어떤 식으로든 손상되었으면 올바르지 않을 수 있습니다. 이 인스턴스에서 데이터 체크섬이 비활성화되어 있으면 저장된 값은 의미가 없습니다.

`page_checksum(page bytea, blkno bigint) returns smallint`
:   `page_checksum`은 페이지가 주어진 블록에 있는 것처럼 가정하고 페이지의 체크섬을 계산합니다.

    `get_raw_page`로 얻은 페이지 이미지를 인수로 전달해야 합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT page_checksum(get_raw_page('pg_class', 0), 0);
     page_checksum
    ---------------
             13443
    ```

    체크섬은 블록 번호에 따라 달라지므로, (특수한 디버깅을 하는 경우를 제외하고) 일치하는 블록 번호를 전달해야 한다는 점에 유의하세요.

    이 함수로 계산한 체크섬은 `page_header` 함수의 결과 필드 `checksum`과 비교할 수 있습니다. 이 인스턴스에서 데이터 체크섬이 활성화되어 있으면 두 값이 같아야 합니다.

`fsm_page_contents(page bytea) returns text`
:   `fsm_page_contents`는 FSM 페이지의 내부 노드 구조를 보여 줍니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT fsm_page_contents(get_raw_page('pg_class', 'fsm', 0));
    ```

    출력은 여러 줄로 된 문자열이며, 페이지 안의 이진 트리에 있는 노드마다 한 줄씩 표시됩니다. 0이 아닌 노드만 출력됩니다. 페이지에서 다음에 반환할 슬롯을 가리키는 이른바 "next" 포인터도 출력됩니다.

    FSM 페이지의 구조에 관한 자세한 정보는 `src/backend/storage/freespace/README`를 참고하세요.

## F.23.2. 힙 함수 {#PAGEINSPECT-HEAP-FUNCS}

`heap_page_items(page bytea) returns setof record`
:   `heap_page_items`는 힙 페이지에 있는 모든 라인 포인터를 보여 줍니다. 사용 중인 라인 포인터의 경우 튜플 헤더와 튜플 원시 데이터도 보여 줍니다. 원시 페이지를 복사한 시점에 튜플이 MVCC 스냅샷에 보였는지와 관계없이 모든 튜플을 보여 줍니다.

    `get_raw_page`로 얻은 힙 페이지 이미지를 인수로 전달해야 합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM heap_page_items(get_raw_page('pg_class', 0));
    ```

    반환되는 필드에 관한 설명은 `src/include/storage/itemid.h`와 `src/include/access/htup_details.h`를 참고하세요.

    `heap_tuple_infomask_flags` 함수를 사용하면 힙 튜플의 `t_infomask`와 `t_infomask2`에 있는 플래그 비트를 풀 수 있습니다.

`tuple_data_split(rel_oid oid, t_data bytea, t_infomask integer, t_infomask2 integer, t_bits text [, do_detoast bool]) returns bytea[]`
:   `tuple_data_split`은 백엔드 내부와 같은 방식으로 튜플 데이터를 어트리뷰트로 나눕니다.

    ```text
    test=# SELECT tuple_data_split('pg_class'::regclass, t_data, t_infomask, t_infomask2, t_bits) FROM heap_page_items(get_raw_page('pg_class', 0));
    ```

    이 함수는 `heap_page_items`의 반환 어트리뷰트와 같은 인수로 호출해야 합니다.

    `do_detoast`가 `true`이면 필요에 따라 어트리뷰트의 TOAST를 해제합니다. 기본값은 `false`입니다.

`heap_page_item_attrs(page bytea, rel_oid regclass [, do_detoast bool]) returns setof record`
:   `heap_page_item_attrs`는 튜플 원시 데이터를 어트리뷰트의 배열로 반환한다는 점을 제외하면 `heap_page_items`와 동등합니다. 이 어트리뷰트는 선택적으로 `do_detoast`(기본값은 `false`)를 통해 TOAST를 해제할 수 있습니다.

    `get_raw_page`로 얻은 힙 페이지 이미지를 인수로 전달해야 합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM heap_page_item_attrs(get_raw_page('pg_class', 0), 'pg_class'::regclass);
    ```

`heap_tuple_infomask_flags(t_infomask integer, t_infomask2 integer) returns record`
:   `heap_tuple_infomask_flags`는 `heap_page_items`가 반환한 `t_infomask`와 `t_infomask2`를 플래그 이름으로 이루어진, 사람이 읽을 수 있는 배열 집합으로 디코딩합니다. 모든 플래그를 위한 열 하나와 결합된 플래그를 위한 열 하나가 있습니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT t_ctid, raw_flags, combined_flags
             FROM heap_page_items(get_raw_page('pg_class', 0)),
               LATERAL heap_tuple_infomask_flags(t_infomask, t_infomask2)
             WHERE t_infomask IS NOT NULL OR t_infomask2 IS NOT NULL;
    ```

    이 함수는 `heap_page_items`의 반환 어트리뷰트와 같은 인수로 호출해야 합니다.

    결합된 플래그는 `HEAP_XMIN_FROZEN`처럼 둘 이상의 원시 비트 값을 고려하는 소스 수준 매크로에 대해 표시됩니다.

    반환되는 플래그 이름에 관한 설명은 `src/include/access/htup_details.h`를 참고하세요.

## F.23.3. B-Tree 함수 {#PAGEINSPECT-B-TREE-FUNCS}

`bt_metap(relname text) returns record`
:   `bt_metap`은 B-tree 인덱스의 메타페이지에 관한 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM bt_metap('pg_cast_oid_index');
    -[ RECORD 1 ]-------------+-------
    magic                     | 340322
    version                   | 4
    root                      | 1
    level                     | 0
    fastroot                  | 1
    fastlevel                 | 0
    last_cleanup_num_delpages | 0
    last_cleanup_num_tuples   | 230
    allequalimage             | f
    ```

`bt_page_stats(relname text, blkno bigint) returns record`
:   `bt_page_stats`는 B-tree 인덱스의 데이터 페이지에 관한 요약 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM bt_page_stats('pg_cast_oid_index', 1);
    -[ RECORD 1 ]-+-----
    blkno         | 1
    type          | l
    live_items    | 224
    dead_items    | 0
    avg_item_size | 16
    page_size     | 8192
    free_size     | 3668
    btpo_prev     | 0
    btpo_next     | 0
    btpo_level    | 0
    btpo_flags    | 3
    ```

`bt_multi_page_stats(relname text, blkno bigint, blk_count bigint) returns setof record`
:   `bt_multi_page_stats`는 `bt_page_stats`와 같은 정보를 반환하지만, `blkno`에서 시작하여 `blk_count`개 페이지에 걸친 페이지 범위의 각 페이지에 대해 반환합니다. `blk_count`가 음수이면 `blkno`부터 인덱스 끝까지의 모든 페이지를 보고합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM bt_multi_page_stats('pg_proc_oid_index', 5, 2);
    -[ RECORD 1 ]-+-----
    blkno         | 5
    type          | l
    live_items    | 367
    dead_items    | 0
    avg_item_size | 16
    page_size     | 8192
    free_size     | 808
    btpo_prev     | 4
    btpo_next     | 6
    btpo_level    | 0
    btpo_flags    | 1
    -[ RECORD 2 ]-+-----
    blkno         | 6
    type          | l
    live_items    | 367
    dead_items    | 0
    avg_item_size | 16
    page_size     | 8192
    free_size     | 808
    btpo_prev     | 5
    btpo_next     | 7
    btpo_level    | 0
    btpo_flags    | 1
    ```

`bt_page_items(relname text, blkno bigint) returns setof record`
:   `bt_page_items`는 B-tree 인덱스 페이지에 있는 모든 항목에 관한 자세한 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT itemoffset, ctid, itemlen, nulls, vars, data, dead, htid, tids[0:2] AS some_tids
            FROM bt_page_items('tenk2_hundred', 5);
     itemoffset |   ctid    | itemlen | nulls | vars |          data           | dead |  htid  |      some_tids
    ------------+-----------+---------+-------+------+-------------------------+------+--------+---------------------
              1 | (16,1)    |      16 | f     | f    | 30 00 00 00 00 00 00 00 |      |        |
              2 | (16,8292) |     616 | f     | f    | 24 00 00 00 00 00 00 00 | f    | (1,6)  | {"(1,6)","(10,22)"}
              3 | (16,8292) |     616 | f     | f    | 25 00 00 00 00 00 00 00 | f    | (1,18) | {"(1,18)","(4,22)"}
              4 | (16,8292) |     616 | f     | f    | 26 00 00 00 00 00 00 00 | f    | (4,18) | {"(4,18)","(6,17)"}
              5 | (16,8292) |     616 | f     | f    | 27 00 00 00 00 00 00 00 | f    | (1,2)  | {"(1,2)","(1,19)"}
              6 | (16,8292) |     616 | f     | f    | 28 00 00 00 00 00 00 00 | f    | (2,24) | {"(2,24)","(4,11)"}
              7 | (16,8292) |     616 | f     | f    | 29 00 00 00 00 00 00 00 | f    | (2,17) | {"(2,17)","(11,2)"}
              8 | (16,8292) |     616 | f     | f    | 2a 00 00 00 00 00 00 00 | f    | (0,25) | {"(0,25)","(3,20)"}
              9 | (16,8292) |     616 | f     | f    | 2b 00 00 00 00 00 00 00 | f    | (0,10) | {"(0,10)","(0,14)"}
             10 | (16,8292) |     616 | f     | f    | 2c 00 00 00 00 00 00 00 | f    | (1,3)  | {"(1,3)","(3,9)"}
             11 | (16,8292) |     616 | f     | f    | 2d 00 00 00 00 00 00 00 | f    | (6,28) | {"(6,28)","(11,1)"}
             12 | (16,8292) |     616 | f     | f    | 2e 00 00 00 00 00 00 00 | f    | (0,27) | {"(0,27)","(1,13)"}
             13 | (16,8292) |     616 | f     | f    | 2f 00 00 00 00 00 00 00 | f    | (4,17) | {"(4,17)","(4,21)"}
    (13 rows)
    ```

    이는 B-tree 리프 페이지입니다. 테이블을 가리키는 모든 튜플이 포스팅 목록 튜플입니다(모두 6바이트 TID를 총 100개 저장합니다). `itemoffset` 번호 1에는 "하이 키" 튜플도 있습니다. 이 예제에서 `ctid`는 각 튜플에 관한 인코딩된 정보를 저장하는 데 사용되지만, 리프 페이지 튜플은 대신 `ctid` 필드에 힙 TID를 직접 저장하는 경우가 많습니다. `tids`는 포스팅 목록으로 저장된 TID의 목록입니다.

    내부 페이지(표시하지 않음)에서 `ctid`의 블록 번호 부분은 "다운링크"로, 인덱스 자체에 있는 다른 페이지의 블록 번호입니다. `ctid`의 오프셋 부분(두 번째 숫자)은 존재하는 열의 수와 같은 튜플에 관한 인코딩된 정보를 저장합니다(접미사 잘라내기로 불필요한 접미사 열이 제거되었을 수 있습니다). 잘린 열은 "음의 무한대" 값을 가진 것으로 취급됩니다.

    `htid`는 기반 튜플 표현과 관계없이 튜플의 힙 TID를 보여 줍니다. 이 값은 `ctid`와 일치할 수도 있고, 포스팅 목록 튜플과 내부 페이지의 튜플이 사용하는 다른 표현에서 디코딩한 것일 수도 있습니다. 내부 페이지의 튜플은 보통 구현 수준의 힙 TID 열이 잘려 있으며, 이는 NULL `htid` 값으로 표시됩니다.

    가장 오른쪽이 아닌 모든 페이지(`btpo_next` 필드의 값이 0이 아닌 모든 페이지)의 첫 번째 항목은 페이지의 "하이 키"라는 점에 유의하세요. 이는 그 `data`가 페이지에 나타나는 모든 항목의 상한 역할을 하며, `ctid` 필드는 다른 블록을 가리키지 않는다는 뜻입니다. 또한 내부 페이지에서 첫 번째 실제 데이터 항목(하이 키가 아닌 첫 번째 항목)은 확실히 모든 열이 잘려 있어 `data` 필드에 실제 값이 남아 있지 않습니다. 하지만 그런 항목의 `ctid` 필드에는 유효한 다운링크가 있습니다.

    B-tree 인덱스의 구조에 관한 자세한 내용은 [65.1.4.1절](btree.md#BTREE-STRUCTURE)을 참고하세요. 중복 제거와 포스팅 목록에 관한 자세한 내용은 [65.1.4.3절](btree.md#BTREE-DEDUPLICATION)을 참고하세요.

`bt_page_items(page bytea) returns setof record`
:   페이지를 `bytea` 값으로 `bt_page_items`에 전달할 수도 있습니다. `get_raw_page`로 얻은 페이지 이미지를 인수로 전달해야 합니다. 따라서 마지막 예제는 다음과 같이 다시 쓸 수도 있습니다.

    ```text
    test=# SELECT itemoffset, ctid, itemlen, nulls, vars, data, dead, htid, tids[0:2] AS some_tids
            FROM bt_page_items(get_raw_page('tenk2_hundred', 5));
     itemoffset |   ctid    | itemlen | nulls | vars |          data           | dead |  htid  |      some_tids
    ------------+-----------+---------+-------+------+-------------------------+------+--------+---------------------
              1 | (16,1)    |      16 | f     | f    | 30 00 00 00 00 00 00 00 |      |        |
              2 | (16,8292) |     616 | f     | f    | 24 00 00 00 00 00 00 00 | f    | (1,6)  | {"(1,6)","(10,22)"}
              3 | (16,8292) |     616 | f     | f    | 25 00 00 00 00 00 00 00 | f    | (1,18) | {"(1,18)","(4,22)"}
              4 | (16,8292) |     616 | f     | f    | 26 00 00 00 00 00 00 00 | f    | (4,18) | {"(4,18)","(6,17)"}
              5 | (16,8292) |     616 | f     | f    | 27 00 00 00 00 00 00 00 | f    | (1,2)  | {"(1,2)","(1,19)"}
              6 | (16,8292) |     616 | f     | f    | 28 00 00 00 00 00 00 00 | f    | (2,24) | {"(2,24)","(4,11)"}
              7 | (16,8292) |     616 | f     | f    | 29 00 00 00 00 00 00 00 | f    | (2,17) | {"(2,17)","(11,2)"}
              8 | (16,8292) |     616 | f     | f    | 2a 00 00 00 00 00 00 00 | f    | (0,25) | {"(0,25)","(3,20)"}
              9 | (16,8292) |     616 | f     | f    | 2b 00 00 00 00 00 00 00 | f    | (0,10) | {"(0,10)","(0,14)"}
             10 | (16,8292) |     616 | f     | f    | 2c 00 00 00 00 00 00 00 | f    | (1,3)  | {"(1,3)","(3,9)"}
             11 | (16,8292) |     616 | f     | f    | 2d 00 00 00 00 00 00 00 | f    | (6,28) | {"(6,28)","(11,1)"}
             12 | (16,8292) |     616 | f     | f    | 2e 00 00 00 00 00 00 00 | f    | (0,27) | {"(0,27)","(1,13)"}
             13 | (16,8292) |     616 | f     | f    | 2f 00 00 00 00 00 00 00 | f    | (4,17) | {"(4,17)","(4,21)"}
    (13 rows)
    ```

    그 밖의 모든 세부 사항은 앞 항목에서 설명한 것과 같습니다.

## F.23.4. BRIN 함수 {#PAGEINSPECT-BRIN-FUNCS}

`brin_page_type(page bytea) returns text`
:   `brin_page_type`은 주어진 BRIN 인덱스 페이지의 페이지 유형을 반환하거나, 페이지가 유효한 BRIN 페이지가 아니면 오류를 발생시킵니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT brin_page_type(get_raw_page('brinidx', 0));
     brin_page_type
    ----------------
     meta
    ```

`brin_metapage_info(page bytea) returns record`
:   `brin_metapage_info`는 BRIN 인덱스 메타페이지에 관한 여러 가지 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM brin_metapage_info(get_raw_page('brinidx', 0));
       magic    | version | pagesperrange | lastrevmappage
    ------------+---------+---------------+----------------
     0xA8109CFA |       1 |             4 |              2
    ```

`brin_revmap_data(page bytea) returns setof tid`
:   `brin_revmap_data`는 BRIN 인덱스 범위 맵 페이지에 있는 튜플 식별자의 목록을 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM brin_revmap_data(get_raw_page('brinidx', 2)) LIMIT 5;
      pages
    ---------
     (6,137)
     (6,138)
     (6,139)
     (6,140)
     (6,141)
    ```

`brin_page_items(page bytea, index oid) returns setof record`
:   `brin_page_items`는 BRIN 데이터 페이지에 저장된 데이터를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM brin_page_items(get_raw_page('brinidx', 5),
                                         'brinidx')
           ORDER BY blknum, attnum LIMIT 6;
     itemoffset | blknum | attnum | allnulls | hasnulls | placeholder | empty |    value
    ------------+--------+--------+----------+----------+-------------+-------+--------------
            137 |      0 |      1 | t        | f        | f           | f     |
            137 |      0 |      2 | f        | f        | f           | f     | {1 .. 88}
            138 |      4 |      1 | t        | f        | f           | f     |
            138 |      4 |      2 | f        | f        | f           | f     | {89 .. 176}
            139 |      8 |      1 | t        | f        | f           | f     |
            139 |      8 |      2 | f        | f        | f           | f     | {177 .. 264}
    ```

    반환되는 열은 `BrinMemTuple`과 `BrinValues` 구조체의 필드에 해당합니다. 자세한 내용은 `src/include/access/brin_tuple.h`를 참고하세요.

## F.23.5. GIN 함수 {#PAGEINSPECT-GIN-FUNCS}

`gin_metapage_info(page bytea) returns record`
:   `gin_metapage_info`는 GIN 인덱스 메타페이지에 관한 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM gin_metapage_info(get_raw_page('gin_index', 0));
    -[ RECORD 1 ]----+-----------
    pending_head     | 4294967295
    pending_tail     | 4294967295
    tail_free_size   | 0
    n_pending_pages  | 0
    n_pending_tuples | 0
    n_total_pages    | 7
    n_entry_pages    | 6
    n_data_pages     | 0
    n_entries        | 693
    version          | 2
    ```

`gin_page_opaque_info(page bytea) returns record`
:   `gin_page_opaque_info`는 페이지 유형과 같은 GIN 인덱스 불투명 영역에 관한 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM gin_page_opaque_info(get_raw_page('gin_index', 2));
     rightlink | maxoff |         flags
    -----------+--------+------------------------
             5 |      0 | {data,leaf,compressed}
    (1 row)
    ```

`gin_leafpage_items(page bytea) returns setof record`
:   `gin_leafpage_items`는 압축된 GIN 리프 페이지에 저장된 데이터에 관한 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT first_tid, nbytes, tids[0:5] AS some_tids
            FROM gin_leafpage_items(get_raw_page('gin_test_idx', 2));
     first_tid | nbytes |                        some_tids
    -----------+--------+----------------------------------------------------------
     (8,41)    |    244 | {"(8,41)","(8,43)","(8,44)","(8,45)","(8,46)"}
     (10,45)   |    248 | {"(10,45)","(10,46)","(10,47)","(10,48)","(10,49)"}
     (12,52)   |    248 | {"(12,52)","(12,53)","(12,54)","(12,55)","(12,56)"}
     (14,59)   |    320 | {"(14,59)","(14,60)","(14,61)","(14,62)","(14,63)"}
     (167,16)  |    376 | {"(167,16)","(167,17)","(167,18)","(167,19)","(167,20)"}
     (170,30)  |    376 | {"(170,30)","(170,31)","(170,32)","(170,33)","(170,34)"}
     (173,44)  |    197 | {"(173,44)","(173,45)","(173,46)","(173,47)","(173,48)"}
    (7 rows)
    ```

## F.23.6. GiST 함수 {#PAGEINSPECT-GIST-FUNCS}

`gist_page_opaque_info(page bytea) returns record`
:   `gist_page_opaque_info`는 NSN, 오른쪽 링크, 페이지 유형과 같은 GiST 인덱스 페이지의 불투명 영역에 있는 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM gist_page_opaque_info(get_raw_page('test_gist_idx', 2));
        lsn     |    nsn     | rightlink | flags
    ------------+------------+-----------+--------
     0/0B5FE088 | 0/00000000 |         1 | {leaf}
    (1 row)
    ```

`gist_page_items(page bytea, index_oid regclass) returns setof record`
:   `gist_page_items`는 GiST 인덱스의 페이지에 저장된 데이터에 관한 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM gist_page_items(get_raw_page('test_gist_idx', 0), 'test_gist_idx');
     itemoffset |   ctid    | itemlen | dead |             keys
    ------------+-----------+---------+------+-------------------------------
              1 | (1,65535) |      40 | f    | (p)=("(185,185),(1,1)")
              2 | (2,65535) |      40 | f    | (p)=("(370,370),(186,186)")
              3 | (3,65535) |      40 | f    | (p)=("(555,555),(371,371)")
              4 | (4,65535) |      40 | f    | (p)=("(740,740),(556,556)")
              5 | (5,65535) |      40 | f    | (p)=("(870,870),(741,741)")
              6 | (6,65535) |      40 | f    | (p)=("(1000,1000),(871,871)")
    (6 rows)
    ```

`gist_page_items_bytea(page bytea) returns setof record`
:   `gist_page_items`와 같지만, 키 데이터를 원시 `bytea` 덩어리로 반환합니다. 키를 디코딩하려고 하지 않으므로 어떤 인덱스가 관련되어 있는지 알 필요가 없습니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM gist_page_items_bytea(get_raw_page('test_gist_idx', 0));
     itemoffset |   ctid    | itemlen | dead |                                      key_data
    ------------+-----------+---------+------+-----------------------------------------​-------------------------------------------
              1 | (1,65535) |      40 | f    | \x00000100ffff28000000000000c0644000000000​00c06440000000000000f03f000000000000f03f
              2 | (2,65535) |      40 | f    | \x00000200ffff28000000000000c0744000000000​00c074400000000000e064400000000000e06440
              3 | (3,65535) |      40 | f    | \x00000300ffff28000000000000207f4000000000​00207f400000000000d074400000000000d07440
              4 | (4,65535) |      40 | f    | \x00000400ffff28000000000000c0844000000000​00c084400000000000307f400000000000307f40
              5 | (5,65535) |      40 | f    | \x00000500ffff28000000000000f0894000000000​00f089400000000000c884400000000000c88440
              6 | (6,65535) |      40 | f    | \x00000600ffff28000000000000208f4000000000​00208f400000000000f889400000000000f88940
              7 | (7,65535) |      40 | f    | \x00000700ffff28000000000000408f4000000000​00408f400000000000288f400000000000288f40
    (7 rows)
    ```

## F.23.7. 해시 함수 {#PAGEINSPECT-HASH-FUNCS}

`hash_page_type(page bytea) returns text`
:   `hash_page_type`은 주어진 HASH 인덱스 페이지의 페이지 유형을 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT hash_page_type(get_raw_page('con_hash_index', 0));
     hash_page_type
    ----------------
     metapage
    ```

`hash_page_stats(page bytea) returns setof record`
:   `hash_page_stats`는 HASH 인덱스의 버킷 페이지나 오버플로 페이지에 관한 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM hash_page_stats(get_raw_page('con_hash_index', 1));
    -[ RECORD 1 ]---+-----------
    live_items      | 407
    dead_items      | 0
    page_size       | 8192
    free_size       | 8
    hasho_prevblkno | 4096
    hasho_nextblkno | 8474
    hasho_bucket    | 0
    hasho_flag      | 66
    hasho_page_id   | 65408
    ```

`hash_page_items(page bytea) returns setof record`
:   `hash_page_items`는 HASH 인덱스 페이지의 버킷 페이지나 오버플로 페이지에 저장된 데이터에 관한 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM hash_page_items(get_raw_page('con_hash_index', 1)) LIMIT 5;
     itemoffset |   ctid    |    data
    ------------+-----------+------------
              1 | (899,77)  | 1053474816
              2 | (897,29)  | 1053474816
              3 | (894,207) | 1053474816
              4 | (892,159) | 1053474816
              5 | (890,111) | 1053474816
    ```

`hash_bitmap_info(index oid, blkno bigint) returns record`
:   `hash_bitmap_info`는 HASH 인덱스의 특정 오버플로 페이지에 대한 비트맵 페이지의 비트 상태를 보여 줍니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT * FROM hash_bitmap_info('con_hash_index', 2052);
     bitmapblkno | bitmapbit | bitstatus
    -------------+-----------+-----------
              65 |         3 | t
    ```

`hash_metapage_info(page bytea) returns record`
:   `hash_metapage_info`는 HASH 인덱스의 메타 페이지에 저장된 정보를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    test=# SELECT magic, version, ntuples, ffactor, bsize, bmsize, bmshift,
    test-#     maxbucket, highmask, lowmask, ovflpoint, firstfree, nmaps, procid,
    test-#     regexp_replace(spares::text, '(,0)*}', '}') AS spares,
    test-#     regexp_replace(mapp::text, '(,0)*}', '}') AS mapp
    test-# FROM hash_metapage_info(get_raw_page('con_hash_index', 0));
    -[ RECORD 1 ]-------------------------------------------------​------------------------------
    magic     | 105121344
    version   | 4
    ntuples   | 500500
    ffactor   | 40
    bsize     | 8152
    bmsize    | 4096
    bmshift   | 15
    maxbucket | 12512
    highmask  | 16383
    lowmask   | 8191
    ovflpoint | 28
    firstfree | 1204
    nmaps     | 1
    procid    | 450
    spares    | {0,0,0,0,0,0,1,1,1,1,1,1,1,1,3,4,4,4,45,55,58,59,​508,567,628,704,1193,1202,1204}
    mapp      | {65}
    ```
