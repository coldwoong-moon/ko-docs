<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-language.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.29. `pg_language` {#CATALOG-PG-LANGUAGE}

`pg_language` 카탈로그는 함수나 저장 프로시저를 작성할 수 있는 언어를 등록합니다. 언어 핸들러에 대한 자세한 내용은 [CREATE LANGUAGE](sql-createlanguage.md)와 [40장](xplang.md)을 참고하세요.

**표 52.29. `pg_language` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `lanname name`<br>언어의 이름입니다 |
| `lanowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>언어의 소유자입니다 |
| `lanispl bool`<br>(SQL 같은) 내부 언어에서는 false이고 사용자 정의 언어에서는 true입니다. 현재 pg_dump는 여전히 이를 사용하여 어떤 언어를 덤프해야 하는지 판단하지만, 앞으로 다른 메커니즘으로 대체될 수 있습니다. |
| `lanpltrusted bool`<br>신뢰할 수 있는 언어이면 true입니다. 이는 일반적인 SQL 실행 환경 밖의 어떤 것에도 접근 권한을 주지 않는 것으로 여겨진다는 뜻입니다. 신뢰할 수 없는 언어로는 슈퍼유저만 함수를 생성할 수 있습니다. |
| `lanplcallfoid oid` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>내부 언어가 아닌 언어에서는 언어 핸들러를 참조합니다. 언어 핸들러는 그 언어로 작성된 모든 함수를 실행하는 특수 함수입니다. 내부 언어에서는 0입니다. |
| `laninline oid` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>"인라인" 익명 코드 블록([DO](sql-do.md) 블록)을 실행하는 함수를 참조합니다. 인라인 블록을 지원하지 않으면 0입니다. |
| `lanvalidator oid` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>새 함수를 생성할 때 그 구문과 유효성을 검사하는 언어 검증 함수를 참조합니다. 검증 함수를 제공하지 않으면 0입니다. |
| `lanacl aclitem[]`<br>접근 권한입니다. 자세한 내용은 [5.9절](ddl-priv.md)을 참고하세요 |
