<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-opclass.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.33. `pg_opclass` {#CATALOG-PG-OPCLASS}

`pg_opclass` 카탈로그는 인덱스 접근 메서드 연산자 클래스를 정의합니다. 각 연산자 클래스는 특정 데이터 타입과 특정 인덱스 접근 메서드의 인덱스 열에 대한 의미론을 정의합니다. 연산자 클래스는 본질적으로 특정 연산자 패밀리를 인덱싱 가능한 특정 열 데이터 타입에 적용할 수 있음을 지정합니다. 패밀리의 연산자 중 인덱싱된 열에 실제로 사용할 수 있는 것은 그 열의 데이터 타입을 왼쪽 입력으로 받는 연산자들입니다.

연산자 클래스는 [36.16절](xindex.md)에서 자세히 설명합니다.

**표 52.33. `pg_opclass` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `opcmethod oid` ([`pg_am`](catalog-pg-am.md).`oid` 참조)<br>연산자 클래스가 속한 인덱스 접근 메서드입니다 |
| `opcname name`<br>이 연산자 클래스의 이름입니다 |
| `opcnamespace oid` ([`pg_namespace`](catalog-pg-namespace.md).`oid` 참조)<br>이 연산자 클래스의 네임스페이스입니다 |
| `opcowner oid` ([`pg_authid`](catalog-pg-authid.md).`oid` 참조)<br>연산자 클래스의 소유자입니다 |
| `opcfamily oid` ([`pg_opfamily`](catalog-pg-opfamily.md).`oid` 참조)<br>연산자 클래스가 들어 있는 연산자 패밀리입니다 |
| `opcintype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>연산자 클래스가 인덱싱하는 데이터 타입입니다 |
| `opcdefault bool`<br>이 연산자 클래스가 `opcintype`의 기본값이면 true입니다 |
| `opckeytype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>인덱스에 저장되는 데이터의 타입이며, `opcintype`과 같으면 0입니다 |

연산자 클래스의 `opcmethod`는 그것이 속한 연산자 패밀리의 `opfmethod`와 일치해야 합니다. 또한 `opcmethod`와 `opcintype`의 주어진 조합에 대해 `opcdefault`가 true인 `pg_opclass` 행은 둘 이상 있어서는 안 됩니다.
