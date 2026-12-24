<!-- 원문: https://docs.docker.com/ai-governance/organization/audit/api/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# API로 감사 이벤트 가져오기

**구독:** AI Governance<br>
**대상:** 관리자

Audit Logs API는 자동화, 조사, 보고를 위해 클라우드로 전달된 Docker AI Governance 이벤트를 가져옵니다. 이 API는 호스팅된 감사 로그 보기에 표시되는 것과 동일한 이벤트 데이터를 반환합니다.

## 사전 요구 사항

API를 사용하기 전에 다음이 필요합니다.

- Docker [AI Governance 요금제](../../../subscription-billing/plans/ai-governance.md)
- [감사 전달 설정](configure.md)에서 켜진 클라우드 전달
- **View audit logs** 권한이 있는 조직 액세스 토큰(OAT)

개인 액세스 토큰과 Docker 계정 세션 토큰은 지원되지 않습니다.

## 액세스 토큰 만들기

이벤트를 가져올 조직의 OAT를 만듭니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **Access tokens**를 선택합니다.
1. **Generate access token**을 선택합니다.
1. AI Governance 조직 권한에서 **View audit logs**를 선택합니다.
1. **Generate token**을 선택한 다음 토큰을 자격 증명 관리자에 저장합니다.

토큰 만료, 교체, 관리 방법은 [조직 액세스 토큰](../../../security/access-tokens/organization-access-tokens.md)을 참고하세요.

## OAT를 베어러 토큰으로 교환하기

IAM [Create access token](https://docs.docker.com/reference/api/hub/latest/operations/AuthCreateAccessToken/) 엔드포인트를 사용해 OAT를 수명이 짧은 JSON Web Token(JWT)으로 교환합니다. 조직 이름을 `identifier`로, OAT를 `secret`으로 보냅니다.

```bash
ORG="<YOUR_ORGANIZATION_NAME>"
OAT="<YOUR_ORGANIZATION_ACCESS_TOKEN>"

JWT=$(curl --fail --silent --show-error https://hub.docker.com/v2/auth/token \
  --header "Content-Type: application/json" \
  --data "{\"identifier\":\"$ORG\",\"secret\":\"$OAT\"}" | jq -er '.access_token')
```

각 Audit Logs API 요청의 `Authorization: Bearer` 헤더에 반환된 `access_token`을 사용합니다. JWT는 10분 후에 만료됩니다. 새 JWT를 받으려면 OAT를 다시 교환하세요.

## 감사 이벤트 나열하기

조직의 처음 25개 이벤트를 요청합니다.

```console
$ curl --get "https://api.docker.com/v2/auditlogs/governance/$ORG" \
  --header "Authorization: Bearer $JWT" \
  --data-urlencode "page_size=25" | jq .
```

이벤트는 시간 역순으로 반환됩니다. 응답에는 이벤트 배열과 다음 페이지를 위한 불투명 커서가 포함됩니다.

```json
{
  "events": [
    {
      "audit_event_id": "95e7257f-93c9-4f29-bde7-88830e2dae80",
      "org_id": "9f8e7d6c-5b4a-3210-fedc-ba9876543210",
      "event_type": "docker.marlin.audit.event.v1.AuditRecord",
      "category": "AUDIT_CATEGORY_EVALUATION",
      "decision": "AUDIT_DECISION_DENY",
      "action_type": "network_egress",
      "enforcement_mode": "enforce",
      "audit_session_id": "8a3bc076-79d0-4502-baf3-cc6ad35fb578",
      "username": "jordandoe",
      "created_at": "2026-08-25T18:42:31.123Z",
      "ingested_at": "2026-08-25T18:42:31.456Z",
      "payload": {
        "resource_id": "example.com:443",
        "agent": "claude",
        "network_egress": { "protocol": "tcp" }
      }
    }
  ],
  "next_page_token": "eyJ0cyI6IjIwMjYtMDgtMjVUMTg6NDI6MzEuMTIzWiIsImVpZCI6Ijk1ZTcyNTdmLTkzYzktNGYyOS1iZGU3LTg4ODMwZTJkYWU4MCIsImZyb20iOiIyMDI2LTA4LTAxVDAwOjAwOjAwWiIsInRvIjoiMjAyNi0wOC0yNVQyMzo1OTo1OVoifQ"
}
```

범주, 결정, 작업, 페이로드 필드는 [감사 레코드 레퍼런스](../../reference/audit-records.md)를 참고하세요.

## 이벤트 필터링하기

쿼리 매개변수를 사용해 결과 집합의 범위를 좁힙니다.

| 매개변수 | 일치 동작 |
| --- | --- |
| `from`, `to` | 양 끝을 포함하는 RFC 3339 시간 범위 내의 이벤트 |
| `audit_session_id` | 정확한 세션 ID |
| `username` | 정확한 Docker 사용자 이름 |
| `decision` | 정확한 감사 결정 |
| `enforcement_mode` | 정확한 `audit`, `warn` 또는 `enforce` 모드 |
| `action_type` | 정확한 작업 유형 |
| `query` | 사용자 이름, 작업 유형, 결정, 이벤트 유형 전체에서 대소문자를 구분하지 않는 텍스트 검색 |
| `resource_id` | 대소문자를 구분하지 않는 리소스 ID 접두사 |
| `agent` | 정확한 에이전트 값 |

예를 들어 특정 시간 범위에서 거부된 네트워크 이벤트를 가져옵니다.

```console
$ curl --get "https://api.docker.com/v2/auditlogs/governance/$ORG" \
  --header "Authorization: Bearer $JWT" \
  --data-urlencode "decision=AUDIT_DECISION_DENY" \
  --data-urlencode "action_type=network_egress" \
  --data-urlencode "from=2026-08-01T00:00:00Z" \
  --data-urlencode "to=2026-08-25T23:59:59Z" | jq .
```

모든 요청은 30일 이하의 시간 범위를 다룹니다. `to`를 생략하면 기본값은 요청 시각입니다. `from`을 생략하면 기본값은 `to`의 30일 전입니다. `from` 타임스탬프는 `to`보다 앞서야 합니다. 더 긴 기록을 가져오려면 각각 최대 30일인 시간 범위로 나누어 별도로 요청하세요.

`query` 검색에는 동일한 시간 범위 기본값이 사용됩니다. 공백을 잘라낸 후 검색어는 3바이트 이상 256바이트 이하여야 합니다. `resource_id`와 `agent` 값은 각각 공백을 잘라낸 후 256바이트 이하여야 합니다.

## 다음 페이지 가져오기

API는 기본적으로 최대 25개의 이벤트를 반환하며 `page_size`를 100으로 제한합니다. `page_size`가 `0`이면 기본값이 사용되고, 음수 값은 거부됩니다. 100을 넘는 값은 최대 100개의 이벤트를 반환합니다.

`next_page_token`이 비어 있지 않으면 변경하지 않고 `page_token`으로 전달합니다.

```console
$ curl --get "https://api.docker.com/v2/auditlogs/governance/$ORG" \
  --header "Authorization: Bearer $JWT" \
  --data-urlencode "page_size=25" \
  --data-urlencode "page_token=$NEXT_PAGE_TOKEN" | jq .
```

하나의 결과 집합을 페이지 단위로 가져오는 동안에는 동일한 필터를 유지하세요. 커서는 기본 타임스탬프를 포함해 첫 요청의 시간 범위를 유지합니다. 이후 페이지에서는 `from`과 `to`를 생략할 수 있으며, 제공하는 경우 커서의 시간 범위와 일치해야 합니다. `next_page_token`이 비어 있으면 중지하세요.

## 요청 제한

API와 게이트웨이는 각각 조직당 초당 5개 요청의 제한을 적용합니다. 조직의 모든 클라이언트와 토큰이 이 제한을 공유합니다. 각 페이지네이션 요청도 집계됩니다. 게이트웨이는 또한 소스 IP 주소당 분당 600개로 요청을 제한합니다. 게이트웨이 플랫폼 제한도 적용됩니다.

제한을 초과한 요청은 `429 Too Many Requests`를 받습니다. 애플리케이션 속도 제한 응답에는 다음 필드가 포함됩니다.

| 필드 | 의미 |
| --- | --- |
| `code` | `rate_limit_exceeded` |
| `policy` | `audit_governance` |
| `scope` | `organization` |
| `limit` | 구성된 요청 할당량 |
| `window_seconds` | 할당량 기간의 길이(초) |
| `retry_after_seconds` | 재시도하기 전에 기다려야 하는 시간(초). 재설정 시각을 아는 경우 |

애플리케이션 속도 제한을 처리할 때는 사람이 읽을 수 있는 `error` 메시지를 비교하지 말고 `code`와 구조화된 필드를 사용하세요. 재설정 시각을 아는 경우, 응답에는 동일한 지연 시간을 초 단위로 올림한 `Retry-After` 헤더가 포함됩니다. 거부된 요청은 할당량 기간을 연장하지 않습니다.

게이트웨이 속도 제한 응답은 본문이 다를 수 있고 `Retry-After`가 없을 수 있습니다. `Retry-After`가 있으면 그 지연 시간만큼 기다리세요. 없으면 요청을 즉시 반복해서 보내지 말고 지수 백오프로 재시도하세요.

## 쿼리 오류 처리하기

`400 Bad Request` 응답은 매개변수가 잘못되었거나 페이지 토큰이 제공된 시간 범위와 일치하지 않음을 나타냅니다. 재시도하기 전에 요청을 수정하세요.

`503 Service Unavailable`의 경우 지수 백오프로 재시도하세요. 응답이 검색 타임아웃을 보고하면 더 좁은 시간 범위나 더 단순한 쿼리를 사용하세요. `408 Request Timeout` 응답은 요청 기한이 초과되었음을 나타냅니다.

## API 레퍼런스

전체 요청 및 응답 스키마는 [Audit Logs API 레퍼런스](https://docs.docker.com/reference/api/ai-governance-audit-logs/latest/)를 참고하세요.
