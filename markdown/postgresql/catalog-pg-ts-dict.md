<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-ts-dict.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.61. `pg_ts_dict` {#CATALOG-PG-TS-DICT}

`pg_ts_dict` 카탈로그에는 텍스트 검색 사전을 정의하는 항목이 들어 있습니다. 사전은 필요한 모든 구현 함수를 지정하는 텍스트 검색 템플릿에 의존합니다. 사전 자체는 템플릿이 지원하는, 사용자가 설정할 수 있는 매개변수의 값을 제공합니다. 이러한 역할 분담 덕분에 권한이 없는 사용자도 사전을 생성할 수 있습니다. 매개변수는 텍스트 문자열 `dictinitoption`으로 지정하며, 그 형식과 의미는 템플릿에 따라 다릅니다.

PostgreSQL의 텍스트 검색 기능은 [12장](textsearch.md)에서 자세히 설명합니다.

**표 52.61. `pg_ts_dict` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `dictname name`<br>텍스트 검색 사전 이름입니다 |
| `dictnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 사전이 들어 있는 네임스페이스의 OID입니다 |
| `dictowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>사전의 소유자입니다 |
| `dicttemplate oid` ([`pg_ts_template`](catalog-pg-ts-template.md).`oid` 참조)<br>이 사전의 텍스트 검색 템플릿의 OID입니다 |
| `dictinitoption text`<br>템플릿의 초기화 옵션 문자열입니다 |
