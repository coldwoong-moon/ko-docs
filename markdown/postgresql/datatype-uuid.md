<!-- 원문: https://www.postgresql.org/docs/19/datatype-uuid.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.12. UUID 타입 {#DATATYPE-UUID}

`uuid` 데이터 타입은 [RFC 9562](https://datatracker.ietf.org/doc/html/rfc9562), ISO/IEC 9834-8:2005 및 관련 표준에서 정의하는 범용 고유 식별자(Universally Unique Identifier, UUID)를 저장합니다. (일부 시스템에서는 이 데이터 타입을 대신 전역 고유 식별자, 즉 GUID라고 합니다.) 이 식별자는 128비트 크기이며, 알려진 우주에서 같은 알고리즘을 사용하는 다른 누군가가 같은 식별자를 생성할 가능성이 매우 낮도록 선택된 알고리즘으로 생성됩니다. 따라서 분산 시스템에서는 단일 데이터베이스 안에서만 고유한 시퀀스 생성기보다 이 식별자가 더 나은 고유성을 보장합니다.

RFC 9562는 8가지 UUID 버전을 정의합니다. 각 버전에는 새 UUID 값을 생성하기 위한 고유한 요구 사항이 있으며, 저마다 다른 장단점이 있습니다. PostgreSQL은 UUIDv4와 UUIDv7 알고리즘을 사용한 UUID 생성을 기본으로 지원합니다. 또는 어떤 알고리즘이든 사용하여 데이터베이스 외부에서 UUID 값을 생성할 수 있습니다. `uuid` 데이터 타입은 출처와 UUID 버전에 관계없이 모든 UUID를 저장하는 데 사용할 수 있습니다.

UUID는 하이픈으로 구분된 여러 그룹의 소문자 16진수 숫자 시퀀스로 씁니다. 구체적으로 8자리 그룹 하나, 4자리 그룹 세 개, 12자리 그룹 하나가 차례로 오며, 총 32자리가 128비트를 나타냅니다. 이 표준 형식의 UUID 예는 다음과 같습니다.

```text
a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11
```

PostgreSQL은 입력에서 다음과 같은 대체 형식도 받아들입니다. 대문자 숫자를 사용한 형식, 표준 형식을 중괄호로 묶은 형식, 하이픈의 일부나 전부를 생략한 형식, 네 자리 그룹 뒤에 하이픈을 추가한 형식입니다. 예를 들면 다음과 같습니다.

```text
A0EEBC99-9C0B-4EF8-BB6D-6BB9BD380A11
{a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11}
a0eebc999c0b4ef8bb6d6bb9bd380a11
a0ee-bc99-9c0b-4ef8-bb6d-6bb9-bd38-0a11
{a0eebc99-9c0b4ef8-bb6d6bb9-bd380a11}
```

출력은 항상 표준 형식입니다.

`uuid` 값을 `bytea` 타입으로, 또는 그 반대로 캐스트할 수 있습니다. 이는 UUID 값에 `encode()`와 `decode()` 같은 함수를 사용할 때 유용합니다. 예를 들면 다음과 같습니다.

```text
encode('1ea3d64c-bc40-4cc3-84bb-6b11ee31e5c2'::uuid::bytea, 'base64')
decode('HqPWTLxATMOEu2sR7jHlwg==', 'base64')::uuid
```

PostgreSQL에서 UUID를 생성하는 방법은 [9.15절](functions-uuid.md)을 참고하세요.
