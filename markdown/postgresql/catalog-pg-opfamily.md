<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-opfamily.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.35. `pg_opfamily` {#CATALOG-PG-OPFAMILY}

`pg_opfamily` 카탈로그는 연산자 패밀리를 정의합니다. 각 연산자 패밀리는 특정 인덱스 접근 메서드에 지정된 의미론을 구현하는 연산자와 관련 지원 루틴의 모음입니다. 또한 패밀리의 연산자들은 접근 메서드가 지정하는 방식으로 모두 "호환"됩니다. 연산자 패밀리 개념을 통해 데이터 타입 간 연산자를 인덱스에 사용할 수 있으며, 접근 메서드 의미론에 대한 지식을 사용하여 그 연산자에 대해 추론할 수 있습니다.

연산자 패밀리는 [36.16절](xindex.md)에서 자세히 설명합니다.

**표 52.35. `pg_opfamily` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `opfmethod oid` ([`pg_am`](catalog-pg-am.md).`oid` 참조)<br>연산자 패밀리가 속한 인덱스 접근 메서드입니다 |
| `opfname name`<br>이 연산자 패밀리의 이름입니다 |
| `opfnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 연산자 패밀리의 네임스페이스입니다 |
| `opfowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>연산자 패밀리의 소유자입니다 |

연산자 패밀리를 정의하는 정보의 대부분은 `pg_opfamily` 행이 아니라 [`pg_amop`](catalog-pg-amop.md), [`pg_amproc`](catalog-pg-amproc.md), [`pg_opclass`](catalog-pg-opclass.md)에 있는 연결된 행에 있습니다.
