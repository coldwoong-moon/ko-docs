<!-- 원문: https://www.postgresql.org/docs/19/non-durability.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 14.5. 비내구성 설정 {#NON-DURABILITY}

지속성은 서버가 충돌하거나 전원이 끊기더라도 커밋된 트랜잭션의 기록을 보장하는 데이터베이스 기능입니다. 하지만 지속성은 상당한 데이터베이스 오버헤드를 추가하므로, 사이트에 그런 보장이 필요하지 않으면 PostgreSQL을 훨씬 빠르게 실행되도록 구성할 수 있습니다. 다음은 이런 경우에 성능을 향상시키기 위해 할 수 있는 구성 변경입니다. 아래에 언급한 경우를 제외하면 데이터베이스 소프트웨어가 충돌하는 경우에도 지속성은 여전히 보장됩니다. 이 설정들을 사용할 때는 운영 체제가 갑자기 충돌하는 경우에만 데이터 손실이나 손상의 위험이 생깁니다.

-   데이터베이스 클러스터의 데이터 디렉터리를 메모리 기반 파일 시스템(즉, RAM 디스크)에 두세요. 이렇게 하면 모든 데이터베이스 디스크 I/O가 제거되지만, 데이터 저장소가 사용할 수 있는 메모리(그리고 아마 스왑)의 양으로 제한됩니다.

-   [fsync](runtime-config-wal.md#GUC-FSYNC)를 끄세요. 데이터를 디스크로 플러시할 필요가 없습니다.

-   [synchronous_commit](runtime-config-wal.md#GUC-SYNCHRONOUS-COMMIT)을 끄세요. 커밋할 때마다 WAL 쓰기를 디스크에 강제할 필요가 없을 수 있습니다. 이 설정은 *데이터베이스*가 충돌하는 경우 트랜잭션을 잃을 위험이 있습니다(데이터 손상의 위험은 없음).

-   [full_page_writes](runtime-config-wal.md#GUC-FULL-PAGE-WRITES)를 끄세요. 부분적인 페이지 쓰기에 대비할 필요가 없습니다.

-   [max_wal_size](runtime-config-wal.md#GUC-MAX-WAL-SIZE)와 [checkpoint_timeout](runtime-config-wal.md#GUC-CHECKPOINT-TIMEOUT)을 늘리세요. 이렇게 하면 체크포인트의 빈도가 줄지만 `/pg_wal`의 저장소 요구량이 늘어납니다.

-   WAL 쓰기를 피하기 위해 [로그되지 않는 테이블](sql-createtable.md#SQL-CREATETABLE-UNLOGGED)을 만드세요. 하지만 이렇게 하면 테이블이 충돌에 안전하지 않게 됩니다.
