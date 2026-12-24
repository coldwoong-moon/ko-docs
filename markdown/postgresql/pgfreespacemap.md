<!-- 원문: https://www.postgresql.org/docs/19/pgfreespacemap.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.27. pg_freespacemap: 여유 공간 맵 검사 {#PGFREESPACEMAP}

`pg_freespacemap` 모듈은 [여유 공간 맵](https://www.postgresql.org/docs/19/storage-fsm.html)(FSM)을 검사하는 수단을 제공합니다. `pg_freespace`라는 함수, 정확히 말하면 오버로드된 두 함수를 제공합니다. 이 함수들은 주어진 페이지 또는 릴레이션의 모든 페이지에 대해 여유 공간 맵에 기록된 값을 보여 줍니다.

기본적으로 사용은 슈퍼유저와 `pg_stat_scan_tables` 역할의 권한을 가진 역할로 제한됩니다. `GRANT`를 사용하여 다른 사용자에게 접근을 부여할 수 있습니다.

## F.27.1. 함수 {#PGFREESPACEMAP-FUNCS}

`pg_freespace(rel regclass IN, blkno bigint IN) returns int2`
:   FSM에 따라, `blkno`로 지정한 릴레이션 페이지의 여유 공간의 양을 반환합니다.

`pg_freespace(rel regclass IN, blkno OUT bigint, avail OUT int2)`
:   FSM에 따라, 릴레이션의 각 페이지의 여유 공간의 양을 표시합니다. 릴레이션의 각 페이지마다 튜플 하나씩, `(blkno bigint, avail int2)` 튜플의 집합이 반환됩니다.

여유 공간 맵에 저장된 값은 정확하지 않습니다. `BLCKSZ`의 1/256(기본 `BLCKSZ`에서는 32바이트) 정밀도로 반올림되며, 튜플이 삽입되고 업데이트될 때 완전히 최신 상태로 유지되지 않습니다.

인덱스의 경우 추적하는 것은 페이지 안의 여유 공간이 아니라 완전히 사용되지 않는 페이지입니다. 따라서 값 자체는 의미가 없으며 페이지가 사용 중인지 비어 있는지만 나타냅니다.

## F.27.2. 출력 예 {#PGFREESPACEMAP-SAMPLE-OUTPUT}

```text
postgres=# SELECT * FROM pg_freespace('foo');
 blkno | avail
-------+-------
     0 |     0
     1 |     0
     2 |     0
     3 |    32
     4 |   704
     5 |   704
     6 |   704
     7 |  1216
     8 |   704
     9 |   704
    10 |   704
    11 |   704
    12 |   704
    13 |   704
    14 |   704
    15 |   704
    16 |   704
    17 |   704
    18 |   704
    19 |  3648
(20 rows)

postgres=# SELECT * FROM pg_freespace('foo', 7);
 pg_freespace
--------------
         1216
(1 row)
```

## F.27.3. 저자 {#PGFREESPACEMAP-AUTHOR}

원래 버전은 Mark Kirkwood [markir@paradise.net.nz](mailto:markir@paradise.net.nz)가 작성했습니다. 버전 8.4에서 새로운 FSM 구현에 맞게 Heikki Linnakangas [heikki@enterprisedb.com](mailto:heikki@enterprisedb.com)가 다시 작성했습니다.
