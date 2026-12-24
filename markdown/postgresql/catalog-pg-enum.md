<!-- 원문: https://www.postgresql.org/docs/19/catalog-pg-enum.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 52.20. `pg_enum` {#CATALOG-PG-ENUM}

`pg_enum` 카탈로그에는 각 열거형 타입의 값과 레이블을 보여 주는 항목이 들어 있습니다. 주어진 열거형 값의 내부 표현은 실제로 `pg_enum`에 있는 연결된 행의 OID입니다.

**표 52.20. `pg_enum` 열**

| 열 타입<br>설명 |
| --- |
| `oid oid`<br>행 식별자입니다 |
| `enumtypid oid` ([`pg_type`](catalog-pg-type.md).`oid` 참조)<br>이 열거형 값을 소유한 [`pg_type`](catalog-pg-type.md) 항목의 OID입니다 |
| `enumsortorder float4`<br>열거형 타입 안에서 이 열거형 값의 정렬 위치입니다 |
| `enumlabel name`<br>이 열거형 값의 텍스트 레이블입니다 |

`pg_enum` 행의 OID는 특별한 규칙을 따릅니다. 짝수 OID는 그 열거형 타입의 정렬 순서와 같은 방식으로 순서가 매겨지도록 보장됩니다. 즉 두 짝수 OID가 같은 열거형 타입에 속하면, 더 작은 OID는 더 작은 `enumsortorder` 값을 가져야 합니다. 홀수 OID 값은 정렬 순서와 아무 관계가 없어도 됩니다. 이 규칙 덕분에 열거형 비교 루틴은 많은 일반적인 경우에 카탈로그 조회를 피할 수 있습니다. 열거형 타입을 생성하고 변경하는 루틴은 가능하면 항상 열거형 값에 짝수 OID를 할당하려고 시도합니다.

열거형 타입을 생성하면 그 멤버에 정렬 순서 위치 1..`n`이 할당됩니다. 하지만 나중에 추가된 멤버에는 음수나 소수인 `enumsortorder` 값이 주어질 수 있습니다. 이 값들에 대한 유일한 요구 사항은 각 열거형 타입 안에서 올바르게 정렬되고 고유해야 한다는 것입니다.
