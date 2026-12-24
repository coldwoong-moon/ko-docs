<!-- 원문: https://docs.docker.com/ai-governance/reference/audit-records/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 감사 레코드 레퍼런스

Docker AI Governance 감사 레코드는 모든 전달 모드에서 하나의 스키마를 사용합니다. 로컬 JSON Lines 파일과 클라우드로 전달된 레코드에는 동일한 메타데이터 필드가 포함됩니다.

레코드는 메타데이터만 기록합니다. 프롬프트 내용, 에이전트 출력, 매개변수 값은 포함하지 않습니다. 작업을 식별하는 데 도움이 되는 경우 매개변수 키가 나타날 수 있습니다.

## 공통 필드

| 필드 | 설명 |
| --- | --- |
| `audit_event_id` | 감사 이벤트의 고유 ID. |
| `timestamp` | Docker가 이벤트를 기록한 UTC 시각. |
| `schema_version` | 레코드 스키마의 버전. SIEM 필드 매핑을 이 값에 고정하세요. |
| `category` | `AUDIT_CATEGORY_MANAGEMENT`, `AUDIT_CATEGORY_EVALUATION`, `AUDIT_CATEGORY_EXECUTION` 같은 이벤트 범주. |
| `decision` | 평가 레코드의 거버넌스 결정. |
| `username` | 로그인한 Docker 사용자의 Docker Hub 사용자 이름. |
| `user_email` | 로그인한 Docker 사용자의 이메일 주소. |
| `org_id` | 정책이 적용 중인 조직의 ID. |
| `org_name` | 정책이 적용 중인 조직의 표시 이름. |
| `audit_session_id` | 레코드를 생성한 데몬 세션을 식별합니다. |
| `resource_id` | 호스트와 포트, 파일 경로, 도구 같은 평가 대상. |
| `os` | 레코드를 생성한 운영 체제. |
| `app_version` | 레코드를 생성한 Docker 구성 요소의 버전. |
| `client_name` | Docker Sandboxes를 나타내는 `sbx` 같은 소스 구성 요소. |
| `hostname` | 레코드를 생성한 머신의 호스트 이름. |
| `sandbox_id` | 샌드박스의 고정 ID. 같은 샌드박스를 다시 시작해도 유지됩니다. |
| `deny_reason` | 거부된 요청이 차단된 이유. 거부 결정에 존재합니다. |
| `policy_rule` | 일치한 정책 규칙의 이름. 일치하는 규칙이 없으면 `default-deny`. |
| `policy_id` | 결정을 내린 정책의 ID. |
| `policy_type` | `AllowList:V0` 같은 정책의 스키마 유형. |
| `policy_source` | 정책의 출처: `remote`, `local` 또는 `system`. |
| `policy_denial_code` | 요청이 거부된 이유. 거부 결정에만 존재합니다. 자세한 내용은 [거부 코드](#denial-codes)를 참고하세요. |
| `enforcement_mode` | Docker가 요청을 평가할 때 적용 중이던 거버넌스 모드. 자세한 내용은 [강제 적용 모드](#enforcement-modes)를 참고하세요. |
| `approval` | 승인 세부 정보. 결정에 승인이 관련된 경우 존재합니다. 자세한 내용은 [승인 필드](#approval-fields)를 참고하세요. |
| `action_type` | 레코드에서 작업별 객체를 식별하는 페이로드 구분자. |
| `agent` | 이벤트와 연결된 AI 에이전트(Docker가 아는 경우). |

### 거부 코드

`policy_denial_code`는 요청이 거부된 이유를 분류합니다.

| 코드 | 의미 |
| --- | --- |
| `POLICY_DENIAL_CODE_POLICY_DENY` | 거부 규칙이 일치했습니다. `policy_id`와 `policy_rule`이 해당 규칙을 식별합니다. |
| `POLICY_DENIAL_CODE_DEFAULT_DENY` | 요청을 허용하는 규칙이 없어 기본 거부가 적용되었습니다. |
| `POLICY_DENIAL_CODE_POLICY_SNAPSHOT_STALE` | 캐시된 정책이 만료되어 평가가 거부로 처리되었습니다(fail closed). |
| `POLICY_DENIAL_CODE_POLICY_EVALUATION_FAILED` | 정책을 로드하거나 평가하지 못해 평가가 거부로 처리되었습니다(fail closed). |
| `POLICY_DENIAL_CODE_GOVERNANCE_BLOCKED` | 여러 조직에 속해 있는 등의 이유로 사용자의 거버넌스를 확인할 수 없어, 로컬 규칙을 참조하지 않고 요청이 거부되었습니다. |
| `POLICY_DENIAL_CODE_INVALID_REQUEST` | 요청 형식이 잘못되어 평가가 거부로 처리되었습니다(fail closed). |

## 범주

| 범주                        | 설명                                                             |
| --------------------------- | ---------------------------------------------------------------- |
| `AUDIT_CATEGORY_MANAGEMENT` | 세션 수명 주기, 정책 동기화, 구성 이벤트.                        |
| `AUDIT_CATEGORY_EVALUATION` | 허용, 거부, 동의 같은 개별 요청에 대한 정책 결정.                |
| `AUDIT_CATEGORY_EXECUTION`  | 평가된 작업이 실행된 후의 결과.                                  |

세션 수명 주기 레코드는 각 데몬 실행의 시작과 끝을 표시합니다. 평가 레코드는 해당 실행의 `audit_session_id`를 공유하므로 모든 결정을 데몬 세션과 연관시킬 수 있습니다.

## 결정

| 결정                               | 설명                                              |
| ---------------------------------- | ------------------------------------------------- |
| `AUDIT_DECISION_ALLOW`             | Docker가 작업을 허용했습니다.                     |
| `AUDIT_DECISION_DENY`              | Docker가 작업을 거부했습니다.                     |
| `AUDIT_DECISION_APPROVAL_REQUIRED` | 정책이 사용자에게 작업 승인을 요구합니다.         |
| `AUDIT_DECISION_APPROVAL_ALLOW`    | 사용자가 대기 중인 요청을 승인했습니다.           |
| `AUDIT_DECISION_APPROVAL_DENY`     | 사용자가 대기 중인 요청을 거부했습니다.           |

## 강제 적용 모드

`enforcement_mode` 필드는 Docker가 요청을 평가할 때 거버넌스가 요청에 어떻게 적용되었는지 보여 줍니다. Docker Home에서 감사 이벤트의 **Enforcement mode** 열은 이 값을 Enforced, Audited, Off로 표시합니다.

| 모드      | 설명                                                                            |
| --------- | ------------------------------------------------------------------------------- |
| `enforce` | 조직 정책이 강제됩니다.                                                         |
| `audit`   | Docker가 관찰 가능성을 위해 결정을 기록하지만 정책을 강제하지 않습니다.         |
| `off`     | 거버넌스가 활성화되어 있지 않습니다. Docker는 로컬 감사 로그에 레코드를 계속 씁니다. |

네트워크 승인을 해결하는 레코드에는 `enforcement_mode`가 포함되지 않으며, 거절된 MCP 승인의 레코드도 마찬가지입니다. 승인된 MCP 요청은 다시 평가되므로 해당 레코드에는 `enforcement_mode`가 포함됩니다.

## 승인 필드

네트워크 접근에 승인이 필요하면 Docker는 요청을 차단하고 `AUDIT_DECISION_APPROVAL_REQUIRED` 레코드를 씁니다. 사용자가 승인하면 Docker는 `AUDIT_DECISION_APPROVAL_ALLOW`가 있는 두 번째 레코드를 씁니다. 두 레코드는 동일한 `approval.approval_request_id`를 가지므로, 이를 조인해 전체 승인 과정을 재구성할 수 있습니다. 승인은 샌드박스의 이후 요청에 적용됩니다. 차단된 요청을 재시도하지는 않습니다. 사용자가 요청을 닫으면 요청이 해결되지 않으므로 두 번째 레코드가 쓰이지 않으며, 다음에 샌드박스가 그 목적지에 접근할 때 다시 요청됩니다. 승인이 동작하는 방식은 [승인이 필요한 접근](../organization/policies/network.md#approval-required-access)을 참고하세요.

MCP 승인의 경우, 승인된 요청은 다시 평가되어 `AUDIT_DECISION_APPROVAL_ALLOW`로 기록되고, 거절된 요청은 `AUDIT_DECISION_APPROVAL_DENY`로 기록됩니다. 두 레코드 모두 `approval.approval_request_id`나 `approval.grant_scope`를 포함하지 않습니다.

| 필드 | 설명 |
| --- | --- |
| `approval.reason_codes` | 승인을 요구하는 정책상의 이유. 정책이 이유를 제공하는 경우 `AUDIT_DECISION_APPROVAL_REQUIRED` 레코드에 존재하고, 이유를 사용할 수 있는 경우 거절된 MCP 승인에 존재합니다. |
| `approval.approval_request_id` | 승인 필요 레코드를 이를 해결하는 레코드에 연결하는 ID. |
| `approval.grant_scope` | 사용자가 수락한 범위. `AUDIT_DECISION_APPROVAL_ALLOW` 레코드에만 존재합니다. |
| `approval.context_digest` | 해결된 요청의 SHA-256 다이제스트로, 보류된 요청과 일치함을 보여 줍니다. 거절된 MCP 승인에만 존재합니다. |

네트워크 승인의 경우 Docker Sandboxes는 `approval.grant_scope`를 `AUDIT_APPROVAL_GRANT_SCOPE_PERSISTENT`로 기록하며, 이는 승인이 이후 요청에 적용됨을 의미합니다.

사용자가 요청을 승인했지만 Docker가 권한 부여를 적용할 수 없으면, 레코드의 결정은 `AUDIT_DECISION_DENY`가 되고 `approval` 객체가 포함됩니다.

## 작업 유형

`action_type` 필드는 레코드에서 작업별 페이로드를 식별합니다.

| 작업 유형                    | 설명                                                                                          |
| ---------------------------- | --------------------------------------------------------------------------------------------- |
| `session`                    | 샌드박스 데몬 세션 수명 주기 이벤트.                                                          |
| `network_egress`             | 네트워크 접근 평가.                                                                           |
| `http_request`               | HTTP 요청 평가. 자세한 내용은 [HTTP 요청 페이로드](#http-request-payload)를 참고하세요.       |
| `filesystem_mount`           | 파일 시스템 마운트 또는 경로 접근 평가.                                                       |
| `tool_invocation`            | 도구 호출 평가.                                                                               |
| `resource_read`              | 리소스 읽기 평가.                                                                             |
| `server_registration`        | 서버 등록 이벤트.                                                                             |
| `prompt`                     | 프롬프트 관련 메타데이터 이벤트.                                                              |
| `network_egress_execution`   | 네트워크 작업의 결과.                                                                         |
| `filesystem_mount_execution` | 파일 시스템 작업의 결과.                                                                      |
| `tool_execution`             | 도구 호출의 결과.                                                                             |
| `resource_read_execution`    | 리소스 읽기의 결과.                                                                           |
| `prompt_execution`           | 프롬프트 요청의 결과.                                                                         |
| `policy_sync`                | 정책 동기화 이벤트.                                                                           |
| `pii_detection`              | 데이터 탐지 결과에 대한 메타데이터 이벤트.                                                    |
| `c_score_report`             | C-score 보고서에 대한 메타데이터 이벤트.                                                      |
| `policy_action`              | 정책 구성 또는 정책 작업 이벤트.                                                              |

## HTTP 요청 페이로드

네트워크 정책이 각 HTTP 요청의 권한 부여를 요구하면, Docker는 네트워크 연결에 더해 요청 메서드와 경로를 평가합니다. 이러한 평가는 연결에 대한 `network_egress` 레코드와 별도로 `action_type`이 `http_request`인 레코드를 생성합니다.

| 필드                  | 설명                                                                        |
| --------------------- | --------------------------------------------------------------------------- |
| `http_request.method` | `HTTP_METHOD_GET`이나 `HTTP_METHOD_POST` 같은 HTTP 메서드.                  |
| `http_request.host`   | 목적지 호스트 이름 또는 IP 주소. IPv6 주소는 대괄호 없이 표시됩니다.        |
| `http_request.port`   | 목적지 포트.                                                                |
| `http_request.path`   | 쿼리 문자열이나 프래그먼트를 제외한 URL 경로.                               |

## 샘플 레코드

다음 샘플은 거부 규칙이 차단한 요청을 보여 줍니다.

```json
{
  "audit_event_id": "032d5bf2-6be0-484c-9fd1-296680bb9af4",
  "timestamp": "2026-10-22T21:15:32.674118Z",
  "schema_version": "1.228.0",
  "category": "AUDIT_CATEGORY_EVALUATION",
  "decision": "AUDIT_DECISION_DENY",
  "username": "jordandoe",
  "user_email": "jordandoe@example.com",
  "audit_session_id": "d038717d-e86d-48c5-abbb-19b7f14c37c8",
  "agent": "shell",
  "sandbox_id": "my-sandbox",
  "resource_id": "example.com:443",
  "policy_rule": "local:fa56f4d3-7f16-4144-af84-caa7917b2387",
  "policy_id": "f588126a-8323-47d5-b099-b3d184055733",
  "policy_type": "AllowList:V0",
  "policy_source": "local",
  "policy_denial_code": "POLICY_DENIAL_CODE_POLICY_DENY",
  "org_id": "9f8e7d6c-5b4a-3210-fedc-ba9876543210",
  "org_name": "Acme Inc",
  "os": "windows",
  "app_version": "v0.48.0",
  "client_name": "sbx",
  "hostname": "host-machine",
  "deny_reason": [
    "denied: rule \"local:fa56f4d3-7f16-4144-af84-caa7917b2387\" matched op(action=net:connect:tcp, resource=net:domain:example.com:443)"
  ],
  "enforcement_mode": "audit",
  "action_type": "network_egress",
  "network_egress": { "destination_port": "443", "protocol": "tcp" }
}
```

다음 샘플은 승인이 필요한 HTTP 요청을 사용자가 승인하는 것을 보여 줍니다.

```json
{
  "audit_event_id": "3c1f6a2e-8b47-4d0a-9e55-2f7b1d6c9a04",
  "timestamp": "2026-09-25T17:42:08.114502Z",
  "schema_version": "1.216.0",
  "category": "AUDIT_CATEGORY_EVALUATION",
  "decision": "AUDIT_DECISION_APPROVAL_ALLOW",
  "username": "jordandoe",
  "user_email": "jordandoe@example.com",
  "org_id": "9f8e7d6c-5b4a-3210-fedc-ba9876543210",
  "org_name": "Acme Inc",
  "audit_session_id": "8a3bc076-79d0-4502-baf3-cc6ad35fb578",
  "resource_id": "api.example.com:443",
  "os": "macos",
  "app_version": "v0.46.0",
  "client_name": "sbx",
  "hostname": "host-machine",
  "approval": {
    "approval_request_id": "b7e2c9d1-4f60-4a8e-93c2-5d1e8f7a6b30",
    "grant_scope": "AUDIT_APPROVAL_GRANT_SCOPE_PERSISTENT"
  },
  "action_type": "http_request",
  "http_request": {
    "method": "HTTP_METHOD_POST",
    "host": "api.example.com",
    "port": "443",
    "path": "/v1/items"
  },
  "agent": "claude"
}
```
