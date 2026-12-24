<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-init-privs.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.28. `pg_init_privs` {#CATALOG-PG-INIT-PRIVS}

`pg_init_privs` 카탈로그는 시스템에 있는 객체의 초기 권한에 대한 정보를 기록합니다. 기본값이 아닌(NULL이 아닌) 초기 권한 집합을 가진 데이터베이스의 객체마다 항목이 하나씩 있습니다.

객체는 시스템이 (initdb에 의해) 초기화될 때 권한이 설정되거나, [`CREATE EXTENSION`](sql-createextension.md) 중에 객체가 생성되고 확장 스크립트가 [`GRANT`](sql-grant.md) 시스템을 사용하여 초기 권한을 설정하는 방식으로 초기 권한을 가질 수 있습니다. 시스템은 확장 스크립트가 실행되는 동안 권한 기록을 자동으로 처리하며, 확장 작성자는 권한이 기록되도록 스크립트에서 `GRANT`와 `REVOKE` 문을 사용하기만 하면 된다는 점에 유의하세요. `privtype` 열은 초기 권한이 initdb에 의해 설정되었는지 `CREATE EXTENSION` 명령 중에 설정되었는지를 나타냅니다.

initdb가 초기 권한을 설정한 객체에는 `privtype`이 `'i'`인 항목이 있고, `CREATE EXTENSION`이 초기 권한을 설정한 객체에는 `privtype`이 `'e'`인 항목이 있습니다.

**표 52.28. `pg_init_privs` 열**

| 열 타입<br>설명 |
| --- |
| `objoid oid` (모든 OID 열 참조)<br>특정 객체의 OID입니다 |
| `classoid oid` ([`pg_class`](catalog-pg-class.md).`oid` 참조)<br>객체가 있는 시스템 카탈로그의 OID입니다 |
| `objsubid int4`<br>테이블 열이면 열 번호입니다(`objoid`와 `classoid`는 테이블 자체를 참조합니다). 다른 모든 객체 유형에서 이 열은 0입니다. |
| `privtype char`<br>이 객체의 초기 권한 유형을 정의하는 코드입니다. 본문을 참고하세요 |
| `initprivs aclitem[]`<br>초기 접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |
