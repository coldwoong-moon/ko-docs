<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-largeobject-metadata.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.31. `pg_largeobject_metadata` {#CATALOG-PG-LARGEOBJECT-METADATA}

`pg_largeobject_metadata` 카탈로그는 대형 객체와 연결된 메타데이터를 담습니다. 실제 대형 객체 데이터는 [`pg_largeobject`](catalog-pg-largeobject.md)에 저장됩니다.

**표 52.31. `pg_largeobject_metadata` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `lomowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>대형 객체의 소유자입니다 |
| `lomacl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |
