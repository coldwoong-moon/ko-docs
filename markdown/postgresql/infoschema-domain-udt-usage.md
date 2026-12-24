<!-- 원문: https://www.postgresql.org/docs/19/infoschema-domain-udt-usage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 35.22. `domain_udt_usage` {#INFOSCHEMA-DOMAIN-UDT-USAGE}

`domain_udt_usage` 뷰는 현재 활성화된 역할이 소유한 데이터 타입에 기반하는 모든 도메인을 식별합니다. PostgreSQL에서는 내장 데이터 타입이 사용자 정의 타입처럼 동작하므로 여기에도 포함된다는 점에 유의하세요.

**표 35.20. `domain_udt_usage` 열**

| 열 타입<br>설명 |
| --- |
| `udt_catalog sql_identifier`<br>도메인 데이터 타입이 정의된 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `udt_schema sql_identifier`<br>도메인 데이터 타입이 정의된 스키마의 이름입니다 |
| `udt_name sql_identifier`<br>도메인 데이터 타입의 이름입니다 |
| `domain_catalog sql_identifier`<br>도메인이 들어 있는 데이터베이스의 이름입니다(항상 현재 데이터베이스) |
| `domain_schema sql_identifier`<br>도메인이 들어 있는 스키마의 이름입니다 |
| `domain_name sql_identifier`<br>도메인의 이름입니다 |
