<!-- 원문: https://www.postgresql.org/docs/19/pgvisibility.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.38. pg_visibility: 가시성 맵 정보와 유틸리티 {#PGVISIBILITY}

`pg_visibility` 모듈은 테이블의 가시성 맵(VM)과 페이지 수준 가시성 정보를 검사하는 수단을 제공합니다. 또한 가시성 맵의 무결성을 검사하고 강제로 다시 빌드하게 하는 함수도 제공합니다.

페이지 수준 가시성에 관한 정보를 저장하는 데는 서로 다른 세 비트가 사용됩니다. 가시성 맵의 all-visible 비트는 릴레이션의 해당 페이지에 있는 모든 튜플이 현재와 미래의 모든 트랜잭션에 보임을 나타냅니다. 가시성 맵의 all-frozen 비트는 페이지의 모든 튜플이 동결되었음을 나타냅니다. 즉 그 페이지에서 튜플이 삽입, 업데이트, 삭제되거나 잠길 때까지 앞으로의 어떤 vacuum도 페이지를 수정할 필요가 없습니다. 페이지 헤더의 `PD_ALL_VISIBLE` 비트는 가시성 맵의 all-visible 비트와 같은 의미이지만, 별도의 자료 구조가 아니라 데이터 페이지 자체에 저장됩니다. 이 두 비트는 보통 일치하지만, 크래시 복구 후에 페이지의 all-visible 비트는 설정되어 있는데 가시성 맵 비트는 지워져 있는 경우가 가끔 있을 수 있습니다. `pg_visibility`가 가시성 맵을 검사한 후 데이터 페이지를 검사하기 전에 발생한 변경 때문에 보고되는 값이 일치하지 않을 수도 있습니다. 데이터 손상을 일으키는 어떤 사건도 이 비트들이 일치하지 않게 할 수 있습니다.

`PD_ALL_VISIBLE` 비트에 관한 정보를 표시하는 함수는 가시성 맵만 참조하는 함수보다 비용이 훨씬 많이 듭니다. (훨씬 작은) 가시성 맵만이 아니라 릴레이션의 데이터 블록을 읽어야 하기 때문입니다. 릴레이션의 데이터 블록을 검사하는 함수도 마찬가지로 비용이 많이 듭니다.

## F.38.1. 함수 {#PGVISIBILITY-FUNCS}

`pg_visibility_map(relation regclass, blkno bigint, all_visible OUT boolean, all_frozen OUT boolean) returns record`
:   주어진 릴레이션의 주어진 블록에 대해 가시성 맵의 all-visible 비트와 all-frozen 비트를 반환합니다.

`pg_visibility(relation regclass, blkno bigint, all_visible OUT boolean, all_frozen OUT boolean, pd_all_visible OUT boolean) returns record`
:   주어진 릴레이션의 주어진 블록에 대해 가시성 맵의 all-visible 비트와 all-frozen 비트, 그리고 그 블록의 `PD_ALL_VISIBLE` 비트를 반환합니다.

`pg_visibility_map(relation regclass, blkno OUT bigint, all_visible OUT boolean, all_frozen OUT boolean) returns setof record`
:   주어진 릴레이션의 각 블록에 대해 가시성 맵의 all-visible 비트와 all-frozen 비트를 반환합니다.

`pg_visibility(relation regclass, blkno OUT bigint, all_visible OUT boolean, all_frozen OUT boolean, pd_all_visible OUT boolean) returns setof record`
:   주어진 릴레이션의 각 블록에 대해 가시성 맵의 all-visible 비트와 all-frozen 비트, 그리고 각 블록의 `PD_ALL_VISIBLE` 비트를 반환합니다.

`pg_visibility_map_summary(relation regclass, all_visible OUT bigint, all_frozen OUT bigint) returns record`
:   가시성 맵에 따른 릴레이션의 all-visible 페이지 수와 all-frozen 페이지 수를 반환합니다.

`pg_check_frozen(relation regclass, t_ctid OUT tid) returns setof tid`
:   가시성 맵에서 all-frozen으로 표시된 페이지에 저장된 동결되지 않은 튜플의 TID를 반환합니다. 이 함수가 비어 있지 않은 TID 집합을 반환하면 가시성 맵이 손상된 것입니다.

`pg_check_visible(relation regclass, t_ctid OUT tid) returns setof tid`
:   가시성 맵에서 all-visible로 표시된 페이지에 저장된 all-visible이 아닌 튜플의 TID를 반환합니다. 이 함수가 비어 있지 않은 TID 집합을 반환하면 가시성 맵이 손상된 것입니다.

`pg_truncate_visibility_map(relation regclass) returns void`
:   주어진 릴레이션의 가시성 맵을 잘라 냅니다(truncate). 이 함수는 릴레이션의 가시성 맵이 손상되었다고 생각하여 강제로 다시 빌드하려는 경우에 유용합니다. 이 함수를 실행한 후 주어진 릴레이션에 대해 처음 실행되는 `VACUUM`은 릴레이션의 모든 페이지를 스캔하고 가시성 맵을 다시 빌드합니다. (그때까지 쿼리는 가시성 맵이 모두 0으로 채워진 것처럼 취급합니다.)

기본적으로 이 함수들은 슈퍼유저와 `pg_stat_scan_tables` 역할의 권한을 가진 역할만 실행할 수 있습니다. 다만 `pg_truncate_visibility_map(relation regclass)`는 예외로 슈퍼유저만 실행할 수 있습니다.

## F.38.2. 저자 {#PGVISIBILITY-AUTHOR}

Robert Haas [rhaas@postgresql.org](mailto:rhaas@postgresql.org)
