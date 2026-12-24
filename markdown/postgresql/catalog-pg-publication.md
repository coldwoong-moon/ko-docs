<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-publication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.40. `pg_publication` {#CATALOG-PG-PUBLICATION}

`pg_publication` 카탈로그에는 데이터베이스에 생성된 모든 발행이 들어 있습니다. 발행에 대한 자세한 내용은 [29.1절](logical-replication-publication.md)을 참고하세요.

**표 52.40. `pg_publication` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `pubname name`<br>발행의 이름입니다 |
| `pubowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>발행의 소유자입니다 |
| `puballtables bool`<br>true이면 이 발행은 앞으로 생성될 테이블을 포함하여 데이터베이스의 모든 테이블을 자동으로 포함합니다. |
| `puballsequences bool`<br>true이면 이 발행은 앞으로 생성될 시퀀스를 포함하여 데이터베이스의 모든 시퀀스를 자동으로 포함합니다. |
| `pubinsert bool`<br>true이면 발행에 있는 테이블의 [INSERT](sql-insert.md) 작업이 복제됩니다. |
| `pubupdate bool`<br>true이면 발행에 있는 테이블의 [UPDATE](sql-update.md) 작업이 복제됩니다. |
| `pubdelete bool`<br>true이면 발행에 있는 테이블의 [DELETE](sql-delete.md) 작업이 복제됩니다. |
| `pubtruncate bool`<br>true이면 발행에 있는 테이블의 [TRUNCATE](sql-truncate.md) 작업이 복제됩니다. |
| `pubviaroot bool`<br>true이면 리프 파티션에 대한 작업이 자신의 식별 정보와 스키마 대신, 발행에 언급된 최상위 파티션된 조상의 식별 정보와 스키마를 사용하여 복제됩니다. |
| `pubgencols char`<br>발행 열 목록이 없을 때 생성 열 복제를 처리하는 방법을 제어합니다. `n` = 발행과 연결된 테이블의 생성 열을 복제하지 않아야 함, `s` = 발행과 연결된 테이블의 저장된 생성 열을 복제해야 함입니다. |
