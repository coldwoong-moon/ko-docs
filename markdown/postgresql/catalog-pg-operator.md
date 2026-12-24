<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-operator.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.34. `pg_operator` {#CATALOG-PG-OPERATOR}

`pg_operator` 카탈로그는 연산자에 대한 정보를 저장합니다. 자세한 내용은 [CREATE OPERATOR](sql-createoperator.md)와 [36.14절](xoper.md)을 참고하세요.

**표 52.34. `pg_operator` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `oprname name`<br>연산자의 이름입니다 |
| `oprnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 연산자가 들어 있는 네임스페이스의 OID입니다 |
| `oprowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>연산자의 소유자입니다 |
| `oprkind char`<br>`b` = 중위 연산자("both"), `l` = 전위 연산자("left")입니다 |
| `oprcanmerge bool`<br>이 연산자는 병합 조인을 지원합니다 |
| `oprcanhash bool`<br>이 연산자는 해시 조인을 지원합니다 |
| `oprleft oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>왼쪽 피연산자의 타입입니다(전위 연산자이면 0) |
| `oprright oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>오른쪽 피연산자의 타입입니다 |
| `oprresult oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>결과의 타입입니다(아직 정의되지 않은 "셸" 연산자이면 0) |
| `oprcom oid` ([`pg_operator`](#).`oid` 참조)<br>이 연산자의 교환자입니다(없으면 0) |
| `oprnegate oid` ([`pg_operator`](#).`oid` 참조)<br>이 연산자의 부정자입니다(없으면 0) |
| `oprcode regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>이 연산자를 구현하는 함수입니다(아직 정의되지 않은 "셸" 연산자이면 0) |
| `oprrest regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>이 연산자의 제한 선택도 추정 함수입니다(없으면 0) |
| `oprjoin regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>이 연산자의 조인 선택도 추정 함수입니다(없으면 0) |
