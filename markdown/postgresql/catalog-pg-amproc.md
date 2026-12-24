<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-amproc.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.5. `pg_amproc` {#CATALOG-PG-AMPROC}

`pg_amproc` 카탈로그는 접근 메서드 연산자 패밀리와 연결된 지원 함수에 대한 정보를 저장합니다. 연산자 패밀리에 속한 지원 함수마다 행이 하나씩 있습니다.

**표 52.5. `pg_amproc` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `amprocfamily oid` ([`pg_opfamily`](catalog-pg-opfamily.md).`oid` 참조)<br>이 항목이 속한 연산자 패밀리입니다 |
| `amproclefttype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>연결된 연산자의 왼쪽 입력 데이터 타입입니다 |
| `amprocrighttype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>연결된 연산자의 오른쪽 입력 데이터 타입입니다 |
| `amprocnum int2`<br>지원 함수 번호입니다 |
| `amproc regproc` ([`pg_proc`](catalog-pg-proc.md).`oid` 참조)<br>함수의 OID입니다 |

`amproclefttype`과 `amprocrighttype` 필드는 보통 특정 지원 함수가 지원하는 연산자의 왼쪽 및 오른쪽 입력 타입을 식별하는 것으로 해석합니다. 어떤 접근 메서드에서는 이것이 지원 함수 자체의 입력 데이터 타입과 일치하고, 다른 접근 메서드에서는 그렇지 않습니다. 인덱스에는 "기본" 지원 함수라는 개념이 있으며, 이는 `amproclefttype`과 `amprocrighttype`이 모두 인덱스 연산자 클래스의 `opcintype`과 같은 것입니다.
