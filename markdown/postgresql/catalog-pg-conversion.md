<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-conversion.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.14. `pg_conversion` {#CATALOG-PG-CONVERSION}

`pg_conversion` 카탈로그는 인코딩 변환 함수를 설명합니다. 자세한 내용은 [CREATE CONVERSION](sql-createconversion.md)을 참고하세요.

**표 52.14. `pg_conversion` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `conname name`<br>변환 이름입니다(네임스페이스 안에서 고유) |
| `connamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 변환이 들어 있는 네임스페이스의 OID입니다 |
| `conowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>변환의 소유자입니다 |
| `conforencoding int4`<br>원본 인코딩 ID입니다([`pg_encoding_to_char()`](functions-info.md#PG-ENCODING-TO-CHAR)로 이 번호를 인코딩 이름으로 변환할 수 있습니다) |
| `contoencoding int4`<br>대상 인코딩 ID입니다([`pg_encoding_to_char()`](functions-info.md#PG-ENCODING-TO-CHAR)로 이 번호를 인코딩 이름으로 변환할 수 있습니다) |
| `conproc regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>변환 함수입니다 |
| `condefault bool`<br>기본 변환이면 true입니다 |
