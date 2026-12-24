<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-amop.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.4. `pg_amop` {#CATALOG-PG-AMOP}

`pg_amop` 카탈로그는 접근 메서드 연산자 패밀리와 연결된 연산자에 대한 정보를 저장합니다. 연산자 패밀리의 멤버인 연산자마다 행이 하나씩 있습니다. 패밀리 멤버는 *검색* 연산자이거나 *순서* 연산자일 수 있습니다. 연산자는 둘 이상의 패밀리에 나타날 수 있지만, 한 패밀리 안에서 둘 이상의 검색 위치나 둘 이상의 순서 위치에 나타날 수는 없습니다. (드물기는 하지만 한 연산자를 검색과 순서 용도로 모두 사용하는 것은 허용됩니다.)

**표 52.4. `pg_amop` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `amopfamily oid` ([`pg_opfamily`](catalog-pg-opfamily.md).`oid` 참조)<br>이 항목이 속한 연산자 패밀리입니다 |
| `amoplefttype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>연산자의 왼쪽 입력 데이터 타입입니다 |
| `amoprighttype oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>연산자의 오른쪽 입력 데이터 타입입니다 |
| `amopstrategy int2`<br>연산자 전략 번호입니다 |
| `amoppurpose char`<br>연산자 용도이며, 검색이면 `s`, 순서이면 `o`입니다 |
| `amopopr oid` ([`pg_operator`](catalog-pg-operator.md).`oid` 참조)<br>연산자의 OID입니다 |
| `amopmethod oid` ([`pg_am`](catalog-pg-am.md).`oid` 참조)<br>연산자 패밀리가 속한 인덱스 접근 메서드입니다 |
| `amopsortfamily oid` ([`pg_opfamily`](catalog-pg-opfamily.md).`oid` 참조)<br>순서 연산자이면 이 항목이 정렬 기준으로 삼는 B-tree 연산자 패밀리이고, 검색 연산자이면 0입니다 |

"검색" 연산자 항목은 이 연산자 패밀리의 인덱스를 검색하여 `WHERE indexed_column operator constant`를 충족하는 모든 행을 찾을 수 있음을 나타냅니다. 당연히 그러한 연산자는 `boolean`을 반환해야 하며, 왼쪽 입력 타입은 인덱스의 열 데이터 타입과 일치해야 합니다.

"순서" 연산자 항목은 이 연산자 패밀리의 인덱스를 스캔하여 `ORDER BY indexed_column operator constant`가 나타내는 순서로 행을 반환할 수 있음을 나타냅니다. 그러한 연산자는 정렬 가능한 어떤 데이터 타입이든 반환할 수 있지만, 역시 왼쪽 입력 타입은 인덱스의 열 데이터 타입과 일치해야 합니다. `ORDER BY`의 정확한 의미론은 `amopsortfamily` 열이 지정하며, 이 열은 연산자의 결과 타입에 대한 B-tree 연산자 패밀리를 참조해야 합니다.

!!! note "Note"

    현재 순서 연산자의 정렬 순서는 참조된 연산자 패밀리의 기본값, 즉 `ASC NULLS LAST`라고 가정합니다. 언젠가 정렬 옵션을 명시적으로 지정하는 추가 열을 넣어 이를 완화할 수도 있습니다.

항목의 `amopmethod`는 그것이 속한 연산자 패밀리의 `opfmethod`와 일치해야 합니다(여기에 `amopmethod`를 포함한 것은 성능상의 이유로 카탈로그 구조를 의도적으로 비정규화한 것입니다). 또한 `amoplefttype`과 `amoprighttype`은 참조된 [`pg_operator`](catalog-pg-operator.md) 항목의 `oprleft` 및 `oprright` 필드와 일치해야 합니다.
