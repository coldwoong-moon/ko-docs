<!-- 원문: https://www.postgresql.org/docs/19/pgsurgery.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.36. pg_surgery: 릴레이션 데이터에 저수준 수술 수행 {#PGSURGERY}

`pg_surgery` 모듈은 손상된 릴레이션에 수술을 하는 다양한 함수를 제공합니다. 이 함수들은 설계상 안전하지 않으며, 사용하면 데이터베이스가 손상되거나 더 손상될 수 있습니다. 예를 들어 이 함수들은 테이블을 자체 인덱스와 일관되지 않게 만들거나, `UNIQUE` 또는 `FOREIGN KEY` 제약 조건 위반을 일으키거나, 심지어 읽으면 데이터베이스 서버 크래시를 일으키는 튜플을 보이게 만들기 쉽습니다. 매우 주의하여 최후의 수단으로만 사용해야 합니다.

## F.36.1. 함수 {#PGSURGERY-FUNCS}

`heap_force_kill(regclass, tid[]) returns void`
:   `heap_force_kill`은 튜플을 살펴보지 않고 "사용된" 줄 포인터를 "죽은" 것으로 표시합니다. 이 함수의 용도는 달리 접근할 수 없는 튜플을 강제로 제거하는 것입니다. 예를 들면 다음과 같습니다.

    ```text
    test=> SELECT * FROM t1 WHERE ctid = '(0, 1)';
    ERROR:  could not access status of transaction 4007513275
    DETAIL:  Could not open file "pg_xact/0EED": No such file or directory.

    test=# SELECT heap_force_kill('t1'::regclass, ARRAY['(0, 1)']::tid[]);
     heap_force_kill
    -----------------

    (1 row)

    test=# SELECT * FROM t1 WHERE ctid = '(0, 1)';
    (0 rows)
    ```

`heap_force_freeze(regclass, tid[]) returns void`
:   `heap_force_freeze`는 튜플 데이터를 살펴보지 않고 튜플을 동결된 것으로 표시합니다. 이 함수의 용도는 손상된 가시성 정보 때문에 접근할 수 없거나, 손상된 가시성 정보 때문에 테이블을 성공적으로 vacuum하지 못하게 하는 튜플에 접근할 수 있게 만드는 것입니다. 예를 들면 다음과 같습니다.

    ```text
    test=> vacuum t1;
    ERROR:  found xmin 507 from before relfrozenxid 515
    CONTEXT:  while scanning block 0 of relation "public.t1"

    test=# SELECT ctid FROM t1 WHERE xmin = 507;
     ctid
    -------
     (0,3)
    (1 row)

    test=# SELECT heap_force_freeze('t1'::regclass, ARRAY['(0, 3)']::tid[]);
     heap_force_freeze
    -------------------

    (1 row)

    test=# SELECT ctid FROM t1 WHERE xmin = 2;
     ctid
    -------
     (0,3)
    (1 row)
    ```

## F.36.2. 저자 {#PGSURGERY-AUTHORS}

Ashutosh Sharma [ashu.coek88@gmail.com](mailto:ashu.coek88@gmail.com)
