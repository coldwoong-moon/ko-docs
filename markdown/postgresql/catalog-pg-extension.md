<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-extension.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.22. `pg_extension` {#CATALOG-PG-EXTENSION}

`pg_extension` 카탈로그는 설치된 확장에 대한 정보를 저장합니다. 확장에 대한 자세한 내용은 [36.17절](extend-extensions.md)을 참고하세요.

**표 52.22. `pg_extension` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `extname name`<br>확장의 이름입니다 |
| `extowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>확장의 소유자입니다 |
| `extnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>확장이 내보낸 객체가 들어 있는 스키마입니다 |
| `extrelocatable bool`<br>확장을 다른 스키마로 옮길 수 있으면 참입니다 |
| `extversion text`<br>확장의 버전 이름입니다 |
| `extconfig oid[]` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>확장의 구성 테이블에 대한 `regclass` OID의 배열이며, 없으면 `NULL`입니다 |
| `extcondition text[]`<br>확장의 구성 테이블에 대한 `WHERE` 절 필터 조건의 배열이며, 없으면 `NULL`입니다 |

"네임스페이스" 열이 있는 대부분의 카탈로그와 달리, `extnamespace`는 확장이 그 스키마에 속함을 의미하지 않는다는 점에 유의하세요. 확장 이름은 결코 스키마로 한정되지 않습니다. 그보다 `extnamespace`는 확장의 객체 대부분 또는 전부가 들어 있는 스키마를 나타냅니다. `extrelocatable`이 true이면 이 스키마에는 실제로 확장에 속한, 스키마로 한정할 수 있는 모든 객체가 들어 있어야 합니다.
