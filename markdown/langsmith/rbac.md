<!-- 원문: https://docs.langchain.com/langsmith/rbac | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 역할 기반 접근 제어

LangSmith 조직 및 워크스페이스 역할, 각 역할이 부여하는 권한, 사용자 지정 역할을 만들고 제한하는 방법에 대한 레퍼런스입니다.

역할 기반 접근 제어(RBAC)는 LangSmith 조직과 [워크스페이스](administration-overview.md#workspaces)에 누가 접근할 수 있는지, 그리고 각각에서 무엇을 할 수 있는지를 결정합니다.

각 사용자에게는 다음 역할이 있습니다.

- 전체 조직에 적용되는 하나의 [조직 역할](#organization-roles).
- 속한 워크스페이스마다 하나의 [워크스페이스 역할](#workspace-roles).

사용자는 [사용자 그룹](https://docs.langchain.com/langsmith/user-groups)을 통해 워크스페이스 역할을 추가로 받을 수도 있습니다. 그러면 사용자는 해당 워크스페이스에서 할당된 역할의 권한과 각 사용자 그룹 역할의 권한을 모두 갖습니다.

할당할 수 있는 역할은 [요금제](https://langchain.com/pricing)에 따라 다릅니다.

- **Developer**: 모든 사용자에게 Organization Admin과 Workspace Admin 역할이 있습니다.
- **Plus**: 모든 조직 역할을 사용할 수 있습니다. 모든 워크스페이스 구성원에게 Workspace Admin 역할이 있습니다.
- **Enterprise**: 모든 조직 역할과 워크스페이스 역할을 사용할 수 있으며 [사용자 지정 역할](#custom-roles)을 만들 수 있습니다. 업그레이드하려면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

!!! note

    RBAC를 설정하고 역할을 할당하려면 [사용자 관리 안내](https://docs.langchain.com/langsmith/user-management#set-up-access-control)를 참고하세요. ID 제공자가 [SCIM 그룹](https://docs.langchain.com/langsmith/user-management#set-up-scim-for-your-organization)이나 [SSO Groups Sync](https://docs.langchain.com/langsmith/user-management#sso-groups-sync-alternative)를 통해 역할을 자동으로 할당할 수도 있습니다. 각 작업에 필요한 권한은 [조직 및 워크스페이스 작업 레퍼런스](https://docs.langchain.com/langsmith/organization-workspace-operations)를 참고하세요.

## 조직 역할

조직 역할은 청구, 구성원, 워크스페이스 관리처럼 사용자가 조직 전체에서 할 수 있는 일을 제어합니다. 워크스페이스 안의 리소스에 대한 접근을 제어하는 [워크스페이스 역할](#workspace-roles)과는 별개입니다. 내장 조직 역할은 수정할 수 없습니다. Enterprise 요금제에서는 [사용자 지정 조직 역할](#custom-roles)을 정의할 수도 있습니다.

| 역할 | 설명 | 사용 가능 여부 |
|------|-------------|--------------|
| [Organization Admin](#organization-admin) | 조직 설정, 사용자, 청구, 워크스페이스를 관리하는 전체 권한 | 모든 요금제 |
| [Organization Operator](#organization-operator) | 일상 운영을 위한 워크스페이스와 사용자 관리 권한(관리자 수준의 권한 제외) | [Plus 및 Enterprise](https://langchain.com/pricing) |
| [Organization User](#organization-user) | 조직 정보에 대한 읽기 권한과 개인 액세스 토큰을 만들 수 있는 권한 | [Plus 및 Enterprise](https://langchain.com/pricing) |
| [Organization Viewer](#organization-viewer) | 조직 정보에 대한 읽기 전용 권한 | [Plus 및 Enterprise](https://langchain.com/pricing) |
| [Organization Restricted](#organization-restricted) | 조직 전체 읽기 권한이 없는 워크스페이스 접근 권한 | [Plus 및 Enterprise](https://langchain.com/pricing) |

### Organization Admin

Organization Admin 역할에는 모든 조직 설정, 사용자, 청구, 워크스페이스를 관리하는 전체 권한이 있습니다.

**주요 권한**:

| 권한 | 부여하는 내용 |
|------------|--------|
| `organization:manage` | 이전 서비스와의 호환을 위해 유지되는 레거시의 넓은 조직 관리 권한 |
| `organization:settings:manage` | 조직 이름과 보안 연락처 변경 |
| `organization:members:manage` | 역할 할당 규칙에 따라 초대와 조직 구성원 관리 |
| `organization:access-control:manage` | 역할, 제한, 접근 정책, 역할 할당 관리 |
| `organization:authentication:manage` | SSO, 로그인 방법, 프로비저닝 설정 관리 |
| `organization:scim-tokens:manage` | SCIM 프로비저닝 토큰 생성, 업데이트, 삭제 |
| `organization:security-policy:manage` | 공유, 키 만료, IP, 모델 제공자 정책 관리 |
| `organization:billing:read` 및 `organization:billing:manage` | 각각 보호된 청구 세부 정보 읽기와 청구 관리 |
| `organization:workspaces:manage` | 워크스페이스 만들기 |
| `organization:retention:manage` | 조직 수준의 보존 제어 관리 |
| `organization:usage-controls:manage` | 사용량 한도, Engine 지출 한도, 평가자 지출 기본값 관리 |
| `organization:audit-logs:read` | 감사 로그 보기 |
| `organization:charts:read` 및 `organization:charts:manage` | 각각 대시보드 정의 읽기와 조직 대시보드 관리 |
| `organization:integrations:read` 및 `organization:integrations:manage` | 각각 보호된 통합 설정 읽기와 조직 통합 관리 |
| `organization:infrastructure:read` 및 `organization:infrastructure:manage` | 각각 데이터 플레인 설정 읽기와 데이터 플레인 및 프라이빗 네트워킹 관리 |
| `organization:engine:read` 및 `organization:engine:manage` | 각각 조직 Engine 설정 읽기와 Engine 활성화 관리 |
| `organization:gateway:manage` | LLM Gateway 정책 관리 |
| `organization:model-price-map:read` 및 `organization:model-price-map:manage` | 각각 사용자 지정 모델 가격 읽기와 관리 |
| `organization:installation-operations:read` 및 `organization:installation-operations:manage` | 각각 설치 진단 정보 읽기와 설치 작업 수행(설치 제한 적용) |
| `organization:installation-usage:manage` | 설치 사용량 보고 관리(설치 제한 적용) |
| `organization:service-key:manage` | 서비스 계정 관리와 조직 전체 서비스 키 삭제. 키 생성과 역할 할당에는 추가 요구 사항이 있습니다 |
| `organization:read` | 일반 조직 정보 읽기. 보호된 청구, 감사, 통합, 인프라 세부 정보에는 별도의 권한이 필요합니다 |
| `organization:pats:create` | 조직 수준의 [개인 액세스 토큰](administration-overview.md#personal-access-tokens-pats) 만들기 |
| `organization:pats:read` | 모든 조직 구성원의 개인 액세스 토큰 보기 |
| `organization:pats:manage` | 모든 조직 구성원의 개인 액세스 토큰 비활성화, 재활성화, 삭제 |

**주요 기능**:

- [조직 설정](https://docs.langchain.com/langsmith/set-up-hierarchy#set-up-an-organization)과 브랜딩을 관리합니다.
- [SSO와 인증 방법](https://docs.langchain.com/langsmith/user-management#set-up-saml-sso-for-your-organization)을 설정합니다.
- [청구](https://docs.langchain.com/langsmith/billing)와 구독 요금제를 관리합니다.
- 워크스페이스를 만들고 삭제합니다.
- 조직 구성원을 초대하고 제거합니다.
- 모든 구성원의 개인 액세스 토큰을 보고, 비활성화하고, 재활성화하고, 삭제합니다.
- 구성원에게 조직 역할과 워크스페이스 역할을 할당합니다.
- [사용자 지정 역할](#custom-roles)을 만들고 관리합니다.
- RBAC와 [어트리뷰트 기반 접근 제어(ABAC)](https://docs.langchain.com/langsmith/abac) 정책을 설정합니다.
- 조직의 [사용량](usage-and-billing.md#usage-limits)과 분석을 봅니다.
- [감사 로그](https://docs.langchain.com/langsmith/audit-logs)를 봅니다(Enterprise).

조직 설정과 관리에 대한 자세한 내용은 [관리 개요](administration-overview.md#organizations)를 참고하세요.

### Organization Operator

Organization Operator 역할에는 워크스페이스와 사용자 관리를 포함한 일상 운영 관리 권한이 있지만, Organization Admin을 관리하거나 조직 전체 서비스 키를 만들 수는 없습니다.

**주요 권한**:

| 권한 | 부여하는 내용 |
|------------|--------|
| `organization:manage` | 이전 서비스와의 호환을 위해 유지되는 레거시의 넓은 조직 관리 권한 |
| 작업별 관리 권한 | Organization Admin과 같은 세분화된 조직 관리 권한(아래 제한 적용) |
| `organization:read` | 일반 조직 정보 읽기. 보호된 청구, 감사, 통합, 인프라 세부 정보에는 별도의 권한이 필요합니다 |
| `organization:pats:create` | 개인 액세스 토큰 만들기 |
| `organization:pats:read` | 모든 조직 구성원의 개인 액세스 토큰 보기 |
| `organization:pats:manage` | 모든 조직 구성원의 개인 액세스 토큰 비활성화, 재활성화, 삭제 |

**주요 기능**:

- [워크스페이스](https://docs.langchain.com/langsmith/set-up-hierarchy#set-up-a-workspace)를 만들고 관리합니다.
- Organization Admin을 제외한 모든 역할로 조직 구성원을 초대합니다.
- Organization User, Viewer, Operator를 수정하고 제거합니다.
- 모든 구성원의 개인 액세스 토큰을 보고, 비활성화하고, 재활성화하고, 삭제합니다.
- 구성원에게 워크스페이스 역할을 할당합니다.
- 워크스페이스 범위의 서비스 키와 서비스 계정을 만듭니다.
- 조직의 청구와 구독 요금제를 관리합니다.
- 사용자 지정 역할을 만들고, 편집하고, 삭제합니다.
- SSO와 인증 방법을 설정합니다.
- 조직의 사용량과 분석을 봅니다.
- 감사 로그를 봅니다(Enterprise).

**제한 사항**:

- Organization Admin을 초대하거나 수정하거나 제거할 수 없습니다.
- 사용자에게 Organization Admin 역할을 할당할 수 없습니다.
- 조직 전체(특정 워크스페이스에 한정되지 않은) 서비스 키를 만들 수 없습니다.
- 기존 워크스페이스에 자동으로 추가되지 않습니다. Organization Operator는 직접 만들거나 명시적으로 초대받은 워크스페이스에만 참여합니다.

### Organization User

Organization User 역할에는 조직 정보에 대한 읽기 권한이 있으며 개인 액세스 토큰을 만들 수 있습니다.

**주요 권한**:

| 권한 | 부여하는 내용 |
|------------|--------|
| `organization:read` | 조직 정보에 대한 읽기 권한 |
| `organization:pats:create` | 개인 액세스 토큰 만들기 |

**주요 기능**:

- 조직 구성원과 워크스페이스를 봅니다.
- 조직 설정을 봅니다.
- API 접근을 위한 개인 액세스 토큰을 만듭니다.
- 초대받은 워크스페이스에 참여합니다.

**제한 사항**:

- 조직 설정을 수정할 수 없습니다.
- 청구나 구독을 관리할 수 없습니다.
- 워크스페이스를 만들거나 삭제할 수 없습니다.
- 조직 구성원을 초대하거나 제거할 수 없습니다.
- 역할이나 권한을 관리할 수 없습니다.

Organization User는 일부 워크스페이스에만 속할 수 있으며, 각 워크스페이스의 워크스페이스 역할이 그곳에서의 권한을 결정합니다.

### Organization Viewer

Organization Viewer 역할에는 조직 정보에 대한 읽기 전용 권한이 있습니다.

**주요 권한**:

| 권한 | 부여하는 내용 |
|------------|--------|
| `organization:read` | 조직 정보에 대한 읽기 권한 |

**주요 기능**:

- 조직 구성원과 워크스페이스를 봅니다.
- 조직 설정을 봅니다.

**제한 사항**:

- 조직 수준에서는 아무것도 수정할 수 없습니다.
- 개인 액세스 토큰을 만들 수 없습니다.
- 청구, 워크스페이스, 구성원을 관리할 수 없습니다.

### Organization Restricted

Organization Restricted 역할은 조직 전체 읽기 권한 없이 할당된 워크스페이스에 대한 접근 권한을 부여합니다. 다른 조직 구성원이나 조직 수준의 세부 정보를 보지 않고 자신의 워크스페이스에서 작업해야 하는 사용자에게 할당하세요.

**주요 권한**:

| 권한 | 부여하는 내용 |
|------------|--------|
| `organization:read-metadata` | 조직 역할을 포함한 조직 메타데이터에 대한 읽기 권한 |
| `organization:charts:read` | 조직 대시보드 정의 읽기. 렌더링하려면 소스 워크스페이스 리소스에 접근할 수 있어야 합니다 |

**주요 기능**:

- 조직 메타데이터, 역할 정의, 대시보드 정의를 봅니다.
- 할당된 워크스페이스에서 각 워크스페이스 역할이 정한 권한으로 작업합니다.

**제한 사항**:

- `organization:read`가 포함되지 않으므로 조직 구성원이나 서비스 키를 나열할 수 없습니다.

Organization Restricted는 구성원 초대, [SCIM 그룹](https://docs.langchain.com/langsmith/user-management#group-naming-convention), [SSO Groups Sync](https://docs.langchain.com/langsmith/user-management#sso-groups-sync-alternative) 그룹 일치를 통해 할당합니다. [JIT 프로비저닝의 기본 조직 역할](https://docs.langchain.com/langsmith/jit-invite-sso#configure-default-sso-settings)로 설정할 수도 있습니다.

워크스페이스 범위의 [서비스 키](administration-overview.md#service-keys)에도 이 역할을 지정할 수 있습니다. **Specific Workspaces**로 범위를 지정한 서비스 키를 만들거나 편집할 때 Organization Viewer(기본값) 또는 Organization Restricted를 선택하세요. 이 선택은 서비스 키를 만들거나 편집할 수 있는 사람을 바꾸지 않습니다.

## 워크스페이스 역할

워크스페이스 역할은 사용자와 API 키가 워크스페이스 안의 리소스로 할 수 있는 일을 제어합니다.

| 역할 | 설명 |
|------|-------------|
| [Workspace Admin](#workspace-admin) | 워크스페이스 설정과 구성원 관리를 포함한 모든 리소스에 대한 전체 권한 |
| [Workspace Editor](#workspace-editor) | 대부분의 리소스에 대한 전체 권한. 워크스페이스 설정을 관리하거나 특정 리소스를 삭제할 수 없음 |
| [Workspace Viewer](#workspace-viewer) | 모든 워크스페이스 리소스에 대한 읽기 전용 권한 |
| [Fleet User](#fleet-roles) | 공유받은 Fleet 에이전트를 사용하고 평점을 매기는 권한. 트레이스에는 접근할 수 없음 |
| [Fleet Builder](#fleet-roles) | Fleet User 권한에 더해 Fleet 에이전트와 스킬을 만들고, 편집하고, 삭제하는 권한 |
| [Fleet Admin](#fleet-roles) | Fleet Builder 권한에 더해 Fleet 관리, 워크스페이스 통합과 비밀, 배포, 트레이스 읽기, 워크스페이스 관리 권한 |
| [Workspace Member Only](#workspace-member-only) | 자체 권한이 없는 워크스페이스 구성원 자격 |

!!! note

    LangSmith는 [LangSmith가 만드는 키](#roles-for-keys-that-langsmith-creates)를 위한 워크스페이스 역할도 정의합니다. 이 역할은 서비스 키의 역할 선택기 같은 역할 목록에 나타나지만 사용자를 위한 것이 아닙니다.

### Workspace Admin

Workspace Admin 역할에는 워크스페이스의 모든 리소스에 대한 전체 권한이 있으며 워크스페이스 자체를 관리할 수 있습니다.

**주요 권한**:

- 모든 리소스 유형에 대한 생성, 읽기, 업데이트, 삭제, 공유 권한 전체.
- 모든 작업별 관리 권한, 넓은 `workspaces:manage` 권한, 독립적인 구성원, 키, 비밀, 모델 설정 권한을 포함한 워크스페이스 관리.

### Workspace Editor

Workspace Editor 역할에는 워크스페이스의 대부분의 리소스에 대한 전체 권한이 있지만, 워크스페이스 설정을 관리하거나 일부 중요한 리소스를 삭제할 수는 없습니다.

**제한 사항**:

- [실행](observability-concepts.md#runs)을 삭제할 수 없습니다.
- 워크스페이스 이름 같은 워크스페이스 설정을 관리할 수 없습니다.
- 워크스페이스 구성원을 관리(추가, 제거, 구성원 역할 업데이트)할 수 없습니다.

### Workspace Viewer

Workspace Viewer 역할에는 워크스페이스의 모든 리소스에 대한 읽기 전용 권한이 있습니다.

**주요 권한**:

- 모든 리소스 유형에 대한 읽기 전용 권한.

### Fleet 역할

Fleet 역할은 Workspace Editor나 Workspace Admin 역할의 더 넓은 권한 없이 [Fleet](https://docs.langchain.com/langsmith/fleet/index)에 대한 접근 권한을 부여합니다. 각 역할에는 이 표에서 바로 위에 있는 역할의 권한이 포함됩니다.

| 역할 | 권한 |
|------|-------------|
| Fleet User | `fleet-agents:read`, `fleet-agents:invoke`, `fleet-skills:read`, `mcp-servers:read`, `mcp-servers:invoke`, `deployments:read`, `prompts:read`, `workspaces:read`, `feedback:read`, `feedback:update`, `feedback:delete`. 트레이스에는 접근할 수 없습니다. |
| Fleet Builder | Fleet User 권한에 `fleet-agents:create`, `fleet-agents:update`, `fleet-agents:delete`, `fleet-skills:create`, `fleet-skills:update`, `fleet-skills:delete`가 추가됩니다. |
| Fleet Admin | Fleet Builder 권한에 다음이 추가됩니다.<br/>• Fleet 관리: `fleet:read-admin-config`, `fleet:write-admin-config`, `workspaces:fleet-feedback:read-all`<br/>• MCP 서버와 통합: `mcp-servers:create`, `mcp-servers:update`, `mcp-servers:delete`, `workspaces:integrations:manage`<br/>• 배포, 샌드박스, 스냅숏: `deployments:create`, `deployments:update`, `deployments:delete`, `sandboxes:read`, `snapshots:create`, `snapshots:delete`<br/>• 트레이스: `projects:read`, `runs:read`<br/>• 워크스페이스 관리: `workspaces:manage`, `workspaces:manage-secrets` |

Fleet Admin에는 `workspaces:manage`가 포함되며, 이 권한은 Fleet 외부의 워크스페이스 설정도 포괄합니다. `workspaces:manage-members`는 포함되지 않습니다. 각 Fleet 권한이 허용하는 내용은 [Fleet 접근과 감독](https://docs.langchain.com/langsmith/fleet/access-and-oversight#configure-a-fleet-role)을 참고하세요.

### Workspace Member Only

Workspace Member Only 역할은 아무 권한도 부여하지 않고 사용자를 워크스페이스의 구성원으로 만듭니다. 해당 워크스페이스에서 사용자의 접근 권한은 [사용자 그룹](https://docs.langchain.com/langsmith/user-groups)의 역할에서 나옵니다.

### LangSmith가 만드는 키의 역할

다음 워크스페이스 역할은 배포, [Engine](https://docs.langchain.com/langsmith/engine), 태스크셋 실행 같은 자체 기능을 위해 LangSmith가 만드는 API 키에 속합니다. LangSmith UI에서 이 역할의 설명은 `(System)`으로 시작합니다.

| 역할 | 용도 | 권한 |
|------|----------|-------------|
| Deployment Runtime | LangSmith가 배포의 런타임을 위해 만드는 키 | Workspace Editor 권한에서 `simulations:create`, `tasksets:run`, `workspaces:tracing-keys:create`를 제외하고 `gateway:invoke`, `sandboxes:exec`, `snapshots:update`, `functions:update`, `agent-auth-credentials:use`를 추가 |
| Gateway Invoker | LangSmith가 [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway)를 호출하기 위해 만드는 키 | `gateway:invoke`, `workspaces:read` |
| Taskset Agent | 태스크셋 시도의 Agent Server에 대한 트레이스를 기록하는 키 | `projects:create`, `projects:read`, `runs:create`, `prompts:read`, `workspaces:read` |
| Issues Agent | Engine이 트레이스를 분석하고 이슈를 기록하기 위해 만드는 단기 키 | 트레이스, 피드백, 이슈, 프롬프트, 규칙, 차트, 모델 가격에 대한 읽기 권한과 `issues:create`, `issues:update`, `gateway:invoke` |
| Issues Agent (Replica) | Engine용 단기 키 | Issues Agent 권한에서 `gateway:invoke` 제외 |
| Issues Agent Data Tenant Reader | Engine용 단기 키 | 트레이스, 피드백, 이슈, 프롬프트, 규칙, 차트, 모델 가격에 대한 읽기 전용 권한 |
| Issues Agent Trace Writer | Engine 자체의 트레이스를 기록하는 단기 키 | `projects:read`, `workspaces:read`, `runs:create`, `feedback:create`, `feedback:update`, `agent-auth-connections:read` |

이 역할을 사용자에게 할당하지 마세요. Gateway Invoker는 LLM Gateway만 호출하는 서비스 키에 할당할 수 있습니다. 자세한 내용은 [LLM 게이트웨이 호출 권한 부여하기](https://docs.langchain.com/langsmith/llm-gateway-authentication#grant-permission-to-call-the-gateway)를 참고하세요.

## 사용자 지정 역할

!!! note

    사용자 지정 역할을 만들려면 Enterprise 요금제가 필요합니다. 셀프 호스팅 LangSmith에서 사용자 지정 조직 역할을 사용하려면 Helm 차트 버전 0.18.0 이상이 필요합니다.

사용자 지정 역할은 선택한 조직 또는 워크스페이스 권한 집합을 부여합니다. [Organization Admin](#organization-admin)과 [Organization Operator](#organization-operator)는 두 범위의 역할을 모두 만들고 관리할 수 있습니다.

| 범위 | 권한 | 할당 |
|-------|-------------|------------|
| 조직 | 조직 수준 권한(아래 제한 적용) | 워크스페이스 역할과 독립적인 사용자의 조직 역할 |
| 워크스페이스 | 워크스페이스 수준 권한 | 특정 워크스페이스에서 사용자의 역할 |

두 범위의 역할은 모두 역할을 만든 조직에 속합니다. 사용자 지정 조직 역할은 워크스페이스 구성원 자격이나 워크스페이스 리소스에 대한 접근 권한을 부여하지 않습니다. 워크스페이스 역할은 별도로 할당하세요. 사용자 지정 워크스페이스 역할은 같은 조직의 모든 워크스페이스에서 재사용할 수 있습니다.

### 사용자 지정 역할 만들기

사용자 지정 역할을 만들려면 다음을 수행합니다.

1. **Settings** > **Organization** > **Roles (RBAC)**로 이동합니다.
2. **Create role**을 클릭합니다.
3. **Scope** 아래에서 **Organization** 또는 **Workspace**를 선택합니다. 역할을 만든 뒤에는 범위를 변경할 수 없습니다.
4. **Role Name**과 **Description**을 입력합니다.
5. **Permissions** 아래에서 역할에 포함할 권한을 선택합니다.
6. **Create**를 클릭합니다.

조직 역할의 경우 양식에서 `organization:read-metadata`가 필수이며 `organization:read`가 미리 선택되어 있습니다. 접근 범위를 더 좁히려면 `organization:read`를 제거할 수 있습니다. 새 사용자 지정 조직 역할은 [제한된](#restrict-roles) 상태로 시작합니다.

역할을 만든 뒤 해당하는 범위에서 [사용자에게 할당](https://docs.langchain.com/langsmith/user-management#assign-a-role-to-a-user)합니다. 사용자 지정 조직 역할은 [Full Organization 서비스 키](create-account-api-key.md)에도 할당할 수 있습니다. 워크스페이스 범위의 서비스 키는 여전히 Organization Viewer나 Organization Restricted를 조직 역할로 사용합니다.

각 작업에 필요한 권한에 대한 자세한 내용은 [조직 및 워크스페이스 작업 레퍼런스](https://docs.langchain.com/langsmith/organization-workspace-operations)를 참고하세요.

### 조직 권한 선택하기

사용자 지정 조직 역할은 세분화된 조직 권한을 지원하지만 다음은 포함할 수 없습니다.

- **`organization:manage`**: 넓은 조직 관리 권한.
- **`organization:access-control:manage`**: 역할과 접근 정책 관리.
- **`organization:authentication:manage`**: SSO, 로그인, 프로비저닝 설정.
- **사용자 그룹 관리 권한**: `organization:user-groups:read`를 제외한 모든 `organization:user-groups:*` 권한.

이러한 제외는 사용자 지정 역할이 역할 정의, 인증 설정, 사용자 그룹을 통해 접근 권한을 위임하지 못하게 합니다. 사용자 지정 역할을 만들고 관리하는 일은 계속 Organization Admin이나 Organization Operator의 책임입니다.

조직 구성원 관리에는 추가 보호 장치가 있습니다.

- Organization Admin만 Organization Admin을 할당하거나 관리할 수 있습니다.
- Organization Admin과 Organization Operator만 Organization Operator를 할당하거나 관리하고, 다른 사용자의 기본 인증 비밀번호를 재설정할 수 있습니다.
- 구성원 관리 권한이 있는 사용자 지정 역할은 제한된 조직 역할을 가진 구성원을 할당하거나 관리할 수 없습니다.

### 권한 동작 이해하기

작업별 권한을 사용하면 넓은 관리 권한을 부여하지 않고도 관리 업무를 위임할 수 있습니다. 내장 Organization Admin과 Operator 역할에는 세분화된 조직 관리 권한이 포함됩니다. 내장 Workspace Admin에는 세분화된 워크스페이스 관리 권한이 포함됩니다.

!!! note

    셀프 호스팅 LangSmith에서 작업별 관리 권한을 사용하려면 Helm 차트 버전 0.18.0 이상이 필요합니다. 이전 릴리스에서는 대신 넓은 `organization:manage`와 `workspaces:manage` 권한이 필요합니다.

작업별 조직 권한은 `organization:manage`와 독립적입니다. 넓은 권한만으로는 세분화된 검사를 통과할 수 없습니다. 내장 Organization Admin과 Operator 역할은 이전 서비스와 아직 이 권한이 필요한 통합 설정과의 호환을 위해 넓은 권한을 유지합니다. 일반적인 `organization:read`에는 보호된 청구, 감사, 통합, 인프라 읽기가 포함되지 않습니다.

다음 표의 각 워크스페이스 권한에 대해서는 해당 권한이나 `workspaces:manage` 중 하나가 있으면 됩니다. 기존 역할은 이전의 접근 권한을 유지하므로 넓은 권한을 제거하거나 교체할 필요가 없습니다. 이 대체 동작은 관련 없는 권한을 부여하거나 추가 요구 사항을 우회하지 않습니다. 워크스페이스의 데이터 플레인이 아직 작업별 권한을 지원하지 않으면 UI에는 여전히 `workspaces:manage`가 필요합니다.

일부 워크스페이스 관리 작업에는 작업별 권한이 없어 여전히 `workspaces:manage`가 필요합니다. Fleet 접근 프로필, Fleet 에이전트 잠금과 잠금 해제, 에이전트 환경의 활성화와 비활성화, GitLab 연결이 여기에 포함됩니다.

| 워크스페이스 권한 | 부여하는 내용 |
|----------------------|--------|
| `workspaces:settings:manage` | 워크스페이스 이름, 핸들, 환경(experience), 기능 기본 모델, 에이전트 유형 변경 |
| `workspaces:retention:manage` | `organization:retention:manage`와 함께 워크스페이스 데이터 보존 설정 변경 |
| `workspaces:usage-controls:manage` | `organization:usage-controls:manage`와 함께 워크스페이스 사용량 한도 관리 |
| `workspaces:security-policy:manage` | 공개 공유 취소, 기능별 모델과 제공자 제한 관리, Agent Server [인바운드 IP 허용 목록](https://docs.langchain.com/langsmith/deployment-ip-allowlist) 설정 |
| `workspaces:resource-tags:manage` | 리소스 태그 정의, 값, 할당 관리 |
| `workspaces:integrations:manage` | 워크스페이스 통합 제어, 에이전트 인가 OAuth 제공자, 통합 대상 관리. Fleet OAuth 제공자는 대신 `deployments:*` 권한을 사용합니다 |
| `workspaces:integrations:read` | 보호된 통합 ID 제공자 메타데이터 읽기 |
| `workspaces:sandbox-proxy-profiles:manage` | 기존 소유권 한도 안에서 샌드박스 프록시 프로필 관리 |
| `workspaces:credentials:read-metadata` | 자격 증명을 가져오지 않고 보호된 연결, 자격 증명, 인가 세션 메타데이터 읽기 |
| `workspaces:credentials:manage` | 자격 증명 관리, 자격 증명 자료 가져오기, 자격 증명 갱신 |
| `workspaces:credentials:use` | Managed Tools를 통해 저장된 자격 증명 사용 |
| `workspaces:access-control:assign-restricted` | 구성원 또는 키 관리 권한과 함께 제한된 워크스페이스 역할 할당 |
| `workspaces:delete` | 기존 수명 주기 제한에 따라 워크스페이스 삭제 |
| `workspaces:fleet-feedback:read-all` | 워크스페이스의 모든 Fleet 피드백 읽기 |
| `agent-auth-connections:create`, `agent-auth-connections:update`, `agent-auth-connections:delete` | 에이전트 인가 연결 관리. 취소는 별도의 권한으로 유지됩니다 |

다음과 같은 독립적인 권한과 복합 요구 사항을 염두에 두세요.

- **워크스페이스 구성원**: 구성원을 추가, 제거, 업데이트하려면 `workspaces:manage-members`를 부여합니다. `workspaces:manage`도, 제한된 역할을 할당할 수 있는 권한도 이를 대신하지 않습니다.
- **모델 설정**: [OAuth 클라이언트 자격 증명](https://docs.langchain.com/langsmith/model-configurations#oauth-client-credentials)을 포함한 워크스페이스 범위의 [모델 설정](https://docs.langchain.com/langsmith/model-configurations)을 만들고, 편집하고, 삭제하고, 그 설정을 사용할 수 있는 기능을 변경하려면 `workspaces:manage-model-configs`를 부여합니다. 조직 범위 설정의 기능별 사용 가능 여부를 변경하려면 `organization:manage-model-configs`도 필요합니다. 기능 기본 모델에는 설정 관리 권한이 필요합니다. 워크스페이스 모델과 제공자 제한에는 보안 정책 권한이 필요합니다. UI에서 현재 기본값을 비활성화하려면 이를 지울 권한도 필요합니다.
- **워크스페이스 API 키**: 워크스페이스 범위의 서비스 키를 만들거나 삭제하려면 `workspaces:manage-keys`를 부여합니다. 호출자에게는 대상 워크스페이스 모두에서 선택한 역할을 할당할 권한도 있어야 합니다. 제한된 역할에는 `workspaces:access-control:assign-restricted`, `workspaces:manage` 또는 조직 접근 제어 권한이 필요합니다. 이 권한이 없으면 제한되지 않은 역할만 할당할 수 있습니다. 이 권한이 없는 상태에서 단일 워크스페이스 키의 역할을 생략하면 키에는 자신의 역할이 기본으로 지정되며, 그 역할은 제한되지 않은 것이어야 합니다. 대상 워크스페이스 중 하나라도 이 권한이 없으면 다중 워크스페이스 키에는 역할을 명시해야 합니다. 모든 대상 워크스페이스에 이 권한이 있으면, 생략한 역할의 기본값은 Workspace Admin이고 읽기 전용 키의 경우 Workspace Viewer입니다. 조직 전체 서비스 키에는 조직 역할에 대한 추가 요구 사항이 있습니다. [역할 제한 규칙](#restrict-roles)을 참고하세요.
- **워크스페이스 비밀**: `workspaces:manage-secrets`를 명시적으로 부여합니다. 자격 증명 관리 권한도 `workspaces:manage`도 이를 대신하지 않습니다.
- **사용자 그룹**: 관련된 조직 또는 워크스페이스 `user-groups:*` 권한을 명시적으로 부여합니다. 넓은 관리 권한에는 포함되지 않습니다.

다음 리소스 권한도 독립적으로 유지됩니다.

- `bulk-exports:read`와 `bulk-exports:manage`는 대량 내보내기 엔드포인트(내보내기 나열, 생성, 취소와 대상 관리)를 포괄합니다. 사용자 지정 역할에 사용하면 `workspaces:manage` 없이 최소 권한으로 대량 내보내기 접근을 부여할 수 있습니다. 내장 Workspace Admin 역할에는 `bulk-exports:manage`가, 읽기가 가능한 모든 역할에는 `bulk-exports:read`가 자동으로 포함됩니다.
- `projects:increase-trace-tier`와 `projects:decrease-trace-tier`는 독립적이며 따로 부여할 수 있습니다. 예를 들어 어떤 역할이 보존 기간을 늘리지는 못하고 줄이기만 하도록 허용할 수 있습니다. 사용자에게 두 권한이 모두 없으면 보존 설정 UI가 완전히 숨겨집니다. 하나만 있으면 UI가 부분적으로 활성화됩니다(허용되지 않는 방향은 비활성화됩니다).
- `runs:read-inputs`와 `runs:read-outputs`는 역할이 실행 입력과 출력을 볼 수 있는지 제어하며 `runs:read`와는 별개입니다. `runs:read`는 있지만 이 권한 중 하나가 없는 역할은 여전히 실행을 나열하고 열 수 있지만, 응답에서 거부된 필드와 그 미리 보기가 제외됩니다. 메시지 보기와 궤적 보기에는 두 권한이 모두 필요합니다. 특정 프로젝트에서만 입력이나 출력을 숨기려면 [접근 정책](https://docs.langchain.com/langsmith/abac#control-access-to-run-inputs-and-outputs)을 사용하세요.
- `projects:update`는 메타데이터 업데이트(이름, 설명, 태그)만 포괄하며 트레이스 보존을 변경할 수 있는 권한은 부여하지 **않습니다**. 사용자 지정 역할이 트레이스 등급을 수정하도록 허용하려면 `projects:increase-trace-tier`, `projects:decrease-trace-tier` 또는 둘 다를 명시적으로 부여해야 합니다.

## 역할 제한하기

!!! info

    역할 제한은 [Enterprise](https://docs.langchain.com/langsmith/pricing-plans) 요금제를 사용하는 조직에서 사용할 수 있습니다.

[Organization Admin](#organization-admin)과 [Organization Operator](#organization-operator)는 내장 역할이나 사용자 지정 역할을 **제한됨(restricted)**으로 표시할 수 있습니다. 제한은 작업에 필요한 권한에 더해, 위임받은 관리자가 할당할 수 있는 역할을 한정합니다.

| 역할 범위 | 제한된 역할을 할당하기 위한 요구 사항 |
|------------|----------------------------------------|
| 조직 | Organization Admin과 Organization Operator가 가진 `organization:access-control:manage`. Organization Admin만 Organization Admin을 할당하거나 관리할 수 있습니다. |
| 워크스페이스 | 구성원 또는 키를 관리하는 권한과 함께 `workspaces:access-control:assign-restricted` 또는 지원되는 넓은 `workspaces:manage` 권한. |

내장 Workspace Admin 역할에는 `workspaces:access-control:assign-restricted`가 포함됩니다. `workspaces:manage-members` 권한만으로는 제한된 워크스페이스 역할을 할당할 수 없습니다. 조직 초대에 첨부된 워크스페이스 권한의 경우 Workspace Admin이나 제한된 워크스페이스 역할을 할당하려면 `organization:access-control:manage`가 필요합니다.

Organization Admin과 Organization Operator는 항상 제한됩니다. 이 제한은 제거할 수 없습니다. 새 사용자 지정 조직 역할은 제한된 상태로 시작하지만 Organization Admin과 Organization Operator가 그 제한을 제거할 수 있습니다. 워크스페이스 역할은 기본적으로 제한되지 않습니다.

역할을 제한하려면 [LangSmith UI](https://smith.langchain.com)에서 다음을 수행합니다.

1. **Settings** > **Organization** > **Roles (RBAC)**로 이동합니다.
2. Roles 테이블에서 역할을 찾습니다. **Scope**를 확인해 조직 역할과 워크스페이스 역할을 구별합니다.
3. 해당 역할의 **Restricted** 체크박스를 선택합니다.

제한을 제거하려면 같은 체크박스의 선택을 해제합니다. 조직 역할을 제한하면 이미 그 역할을 가진 구성원과 서비스 계정도 위임받은 구성원 관리자나 키 관리자가 변경하지 못하도록 보호됩니다.

구성원 초대, 구성원 편집, API 키 흐름에서 역할 선택기는 호출자가 할당할 수 없는 제한된 역할을 제외합니다. API도 권한이 없는 할당을 거부합니다. 제한된 워크스페이스 역할을 할당할 권한이 없는 호출자는 자신의 제한된 역할을 API 키의 기본 역할로 사용할 수 없습니다.

## 함께 보기

- [조직 및 워크스페이스 작업 레퍼런스](https://docs.langchain.com/langsmith/organization-workspace-operations)
- [사용자 관리](https://docs.langchain.com/langsmith/user-management)
- [사용자 그룹](https://docs.langchain.com/langsmith/user-groups)
- [어트리뷰트 기반 접근 제어](https://docs.langchain.com/langsmith/abac)
- [관리 개요](administration-overview.md)
