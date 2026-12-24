<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/intent-router/limits/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 서비스 제한과 오류

Router, 콘텐츠, 일치 제한과 오류 유형, 재시도 지침을 확인합니다.

Intent Router의 제한은 만들 수 있는 Router, 인텐트, 예시의 수, 텍스트의 길이, 일치나 목록이 반환하는 결과 수를 정합니다. 이 페이지는 이러한 제한과 각 API가 반환하는 오류를 각 오류의 의미 및 복구 방법과 함께 나열합니다. 작성할 인텐트와 예시의 수를 계획하거나 요청이 실패했을 때 사용하세요.

표시된 값은 기본값입니다. 자체 관리형 배포에서는 관리자가 일부를 변경할 수 있으므로 재정의한 값이 있는지 관리자에게 확인하세요.

[API 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/api-reference/)는 필드 형식과 작업별 스키마를 정의합니다.

## Router 제한

| 제한 | 기본값 |
|:------|:--------|
| 테넌트당 Router 수 | 128 |
| 배포당 임베딩 모델 수 | 1 |
| 새 Router가 실패로 처리되기 전에 `READY`가 되어야 하는 시간 | 10분 |

## 콘텐츠 제한

배포는 Router당 인텐트 수와 일괄 요청 상한을 변경할 수 있습니다. 예시 256개 상한은 고정되어 있습니다.

| 콘텐츠 | 기본 상한 |
|:--------|:----------------|
| Router당 인텐트 수 | 1,000 |
| 인텐트당 예시 수 | 256 |
| 일괄 추가 요청당 인텐트 수 | 100 |
| 일괄 추가 요청 하나의 전체 예시 수 | 5,000 |
| 예시 추가 요청당 예시 수 | 256 |
| 인텐트 이름 | 128자. 문자, 숫자, `.`, `_`, `-`를 쓸 수 있고 문자나 숫자로 시작 |
| 예시 텍스트 또는 쿼리 | 2,048자 |
| 설명 | 1,024자 |
| `target.type` | 32자, 공백 없음 |
| `target.ref` | 512자 |
| `target.args` | 최상위 키 32개 |
| `metadata` | 최대 64자인 키 32개, 각 값은 최대 512자 |

## 일치 및 목록 제한

| 설정 | 기본값 | 참고 |
|:--------|:--------|:------|
| 일치가 반환하는 인텐트 수 | 5 | `limit`으로 설정합니다. |
| 일치의 최대 `limit` | 50 | 더 큰 값은 제한되는 것이 아니라 `400`으로 거부됩니다. |
| 최소 점수 | 0.7 | 따로 설정하지 않으면 Router의 `minScore`입니다. |
| 목록의 페이지 크기 | 50 | `limit`으로 1~200 사이에서 설정합니다. `nextCursor`를 `cursor`로 다시 전달하세요. |

## 요청 오류 처리하기 {#handle-request-errors}

API는 실패를 [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problem 문서로 보고합니다. 메시지가 아니라 `type` 값을 기준으로 처리하세요.

### 데이터 플레인

| 상태 | 유형 | 의미와 복구 |
|:-------|:-----|:---------------------|
| `400` | `/errors/invalid-data` | 필드가 유효하지 않거나, `limit`이 상한을 초과하거나, `If-Match`와 `expectedRevision`이 일치하지 않습니다. `fields` 목록에 각 필드와 위반한 규칙이 표시됩니다. 요청을 수정하세요. |
| `400` | `/errors/invalid-cursor` | `cursor`를 읽을 수 없습니다. 커서 없이 다시 시작하세요. |
| `401` | `/errors/authentication-failed` | 에이전트 키가 없거나, 유효하지 않거나, 만료되었거나, 폐기되었습니다. |
| `403` | `/errors/insufficient-permissions` | 키에 이 Router에 대한 권한이 없거나, 작성에 필요한 `write`와 같이 작업에 필요한 동작 권한이 없습니다. |
| `404` | `/errors/resource-not-found` | Router, 인텐트 또는 예시가 존재하지 않거나, Router가 삭제되는 중입니다. 없는 인텐트를 삭제하거나 인텐트에 없는 예시를 삭제하는 것은 오류가 아니라 성공합니다. |
| `408` | `/errors/timeout` | 요청 시간이 초과되었습니다. 백오프를 적용하여 재시도하세요. |
| `409` | `/errors/router-not-serving` | Router가 프로비저닝 중이거나, 실패했거나, 데이터 플레인이 최신 구성을 아직 적용하지 않았습니다. 잠시 기다린 후 재시도하고, 계속되면 Router의 상태를 확인하세요. |
| `409` | `/errors/intent-limit-exceeded` | Router에 이미 최대 개수의 인텐트가 있습니다. 인텐트를 삭제하거나 관리자에게 제한을 올려 달라고 요청하세요. |
| `412` | `/errors/revision-conflict` | 보낸 리비전 이후 인텐트가 변경되었습니다. 인텐트를 읽고, 변경 사항을 다시 적용하고, 재시도하세요. |
| `423` | `/errors/router-suspended` | 관리자가 Router를 일시 중단했습니다. 재개될 때까지는 재시도해도 소용이 없습니다. |
| `424` | `/errors/dependency-unavailable` | 임베딩 공급자를 사용할 수 없습니다. 백오프를 적용하여 재시도하세요. |
| `424` | `/errors/database-out-of-memory` | Router의 데이터베이스에 메모리가 부족합니다. 관리자에게 메모리를 추가해 달라고 요청하세요. |
| `500` | `/errors/unexpected-error` | 예기치 않은 내부 오류입니다. 한 번 재시도한 다음 요청 세부 정보와 함께 지원 팀에 문의하세요. |
| `503` | `/errors/service-unavailable` | Router의 검색 인덱스가 재구축 중이거나 데이터베이스가 응답하지 않습니다. `Retry-After` 간격만큼 기다린 다음 재시도하세요. |

### 컨트롤 플레인

| 상태 | 유형 | 의미와 복구 |
|:-------|:-----|:---------------------|
| `400` | `/errors/invalid-data` | 필드가 유효하지 않거나, `vectorSpace` 또는 `databaseId`가 배포에서 제공하는 것이 아니거나, 배포에 `databaseId`가 필요하거나, `Idempotency-Key`의 형식이 잘못되었거나, 요청한 상태가 `READY` 또는 `SUSPENDED`가 아니거나, 업데이트가 비어 있습니다. |
| `401` | `/errors/authentication-failed` | 관리자 토큰이 없거나 잘못되었습니다. 여기서는 에이전트 키가 거부됩니다. |
| `404` | `/errors/resource-not-found` | Router가 존재하지 않습니다. 이미 없어진 Router를 삭제하는 것은 오류가 아니라 성공합니다. |
| `409` | `/errors/conflict` | 테넌트가 Router 제한에 도달했거나, 업데이트하려는 Router가 `READY` 또는 `SUSPENDED`가 아니거나, 같은 `Idempotency-Key`를 사용한 요청이 아직 실행 중입니다. |
| `412` | `/errors/revision-conflict` | 보낸 리비전 이후 Router가 변경되었습니다. 읽고 나서 재시도하세요. |
| `422` | `/errors/idempotency-key-reused` | `Idempotency-Key`가 이미 다른 요청 본문에 사용되었습니다. 새 키를 사용하세요. |
| `503` | `/errors/service-unavailable` | 컨트롤 플레인의 스토리지가 응답하지 않습니다. 백오프를 적용하여 재시도하세요. |

## 불확실한 작업 재시도하기

대부분의 쓰기는 안전하게 재시도할 수 있습니다.

- 인텐트를 업서트하면 같은 인텐트가 만들어지지만, 쓸 때마다 새 `revision`이 반환됩니다. 이미 성공한 조건부 쓰기를 재시도하면 `412`로 실패하므로 재시도하기 전에 인텐트를 읽으세요.
- 존재하는 표현을 추가해도 중복되지 않으며, 없는 인텐트나 예시를 삭제해도 성공합니다.
- 일괄 추가는 같은 이름의 인텐트를 교체하므로 반복하면 같은 인텐트가 만들어집니다.
- `Idempotency-Key`로 Router를 만들면 24시간 동안 재시도 시 처음 성공한 응답이 반환됩니다. 이 키가 없으면 재시도하기 전에 Router를 나열하세요. 그렇지 않으면 두 번째 Router가 만들어질 수 있습니다.
