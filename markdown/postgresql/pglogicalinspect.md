<!-- 원문: https://www.postgresql.org/docs/19/pglogicalinspect.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.28. pg_logicalinspect: 논리적 디코딩 구성 요소 검사 {#PGLOGICALINSPECT}

`pg_logicalinspect` 모듈은 논리 디코딩 구성 요소의 내용을 검사할 수 있는 SQL 함수를 제공합니다. 실행 중인 PostgreSQL 데이터베이스 클러스터의 직렬화된 논리 스냅샷을 검사할 수 있으며, 이는 디버깅이나 교육 목적에 유용합니다.

기본적으로 이 함수들의 사용은 슈퍼유저와 `pg_read_server_files` 역할의 멤버로 제한됩니다. 슈퍼유저는 `GRANT`를 사용하여 다른 사용자에게 접근 권한을 부여할 수 있습니다.

## F.28.1. 함수 {#PGLOGICALINSPECT-FUNCS}

<a id="PGLOGICALINSPECT-FUNCS-PG-GET-LOGICAL-SNAPSHOT-META"></a>`pg_get_logical_snapshot_meta(filename text) returns record`
:   서버의 `pg_logical/snapshots` 디렉터리에 있는 스냅샷 파일에 관한 논리 스냅샷 메타데이터를 가져옵니다. `filename` 인수는 스냅샷 파일 이름을 나타냅니다. 예를 들면 다음과 같습니다.

    ```text
    postgres=# SELECT * FROM pg_ls_logicalsnapdir();
    -[ RECORD 1 ]+-----------------------
    name         | 0-40796E18.snap
    size         | 152
    modification | 2024-08-14 16:36:32+00

    postgres=# SELECT * FROM pg_get_logical_snapshot_meta('0-40796E18.snap');
    -[ RECORD 1 ]--------
    magic    | 1369563137
    checksum | 1028045905
    version  | 6

    postgres=# SELECT ss.name, meta.* FROM pg_ls_logicalsnapdir() AS ss,
    pg_get_logical_snapshot_meta(ss.name) AS meta;
    -[ RECORD 1 ]-------------
    name     | 0-40796E18.snap
    magic    | 1369563137
    checksum | 1028045905
    version  | 6
    ```

    `filename`과 일치하는 스냅샷 파일이 없으면 함수가 오류를 발생시킵니다.

<a id="PGLOGICALINSPECT-FUNCS-PG-GET-LOGICAL-SNAPSHOT-INFO"></a>`pg_get_logical_snapshot_info(filename text) returns record`
:   서버의 `pg_logical/snapshots` 디렉터리에 있는 스냅샷 파일에 관한 논리 스냅샷 정보를 가져옵니다. `filename` 인수는 스냅샷 파일 이름을 나타냅니다. 예를 들면 다음과 같습니다.

    ```text
    postgres=# SELECT * FROM pg_ls_logicalsnapdir();
    -[ RECORD 1 ]+-----------------------
    name         | 0-40796E18.snap
    size         | 152
    modification | 2024-08-14 16:36:32+00

    postgres=# SELECT * FROM pg_get_logical_snapshot_info('0-40796E18.snap');
    -[ RECORD 1 ]------------+-----------
    state                    | consistent
    xmin                     | 751
    xmax                     | 751
    start_decoding_at        | 0/40796AF8
    two_phase_at             | 0/40796AF8
    initial_xmin_horizon     | 0
    building_full_snapshot   | f
    in_slot_creation         | f
    last_serialized_snapshot | 0/00000000
    next_phase_at            | 0
    committed_count          | 0
    committed_xip            |
    catchange_count          | 2
    catchange_xip            | {751,752}

    postgres=# SELECT ss.name, info.* FROM pg_ls_logicalsnapdir() AS ss,
    pg_get_logical_snapshot_info(ss.name) AS info;
    -[ RECORD 1 ]------------+----------------
    name                     | 0-40796E18.snap
    state                    | consistent
    xmin                     | 751
    xmax                     | 751
    start_decoding_at        | 0/40796AF8
    two_phase_at             | 0/40796AF8
    initial_xmin_horizon     | 0
    building_full_snapshot   | f
    in_slot_creation         | f
    last_serialized_snapshot | 0/00000000
    next_phase_at            | 0
    committed_count          | 0
    committed_xip            |
    catchange_count          | 2
    catchange_xip            | {751,752}
    ```

    `filename`과 일치하는 스냅샷 파일이 없으면 함수가 오류를 발생시킵니다.

## F.28.2. 저자 {#PGLOGICALINSPECT-AUTHOR}

Bertrand Drouvot [bertranddrouvot.pg@gmail.com](mailto:bertranddrouvot.pg@gmail.com)
