<!-- 원문: https://docs.langchain.com/langsmith/fleet/access-and-oversight | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 접근 및 감독

에이전트에 접근할 수 있는 사람과 에이전트의 인증 방식을 제어하고, 에이전트가 수행하는 모든 작업을 감사합니다.

Fleet은 조직 전체로 에이전트를 확장하기 위한 제어 계층을 제공합니다. 단계별 권한, 자격 증명 관리, 휴먼 인 더 루프 감독, 에이전트 작업에 대한 감사 추적이 포함됩니다.

## 권한과 공유

Fleet은 워크스페이스 역할 권한과 에이전트 공유를 결합합니다. 역할은 수행할 수 있는 작업을 결정합니다. 에이전트 소유권과 공유는 접근할 수 있는 에이전트를 결정합니다.

!!! note

    Fleet 역할과 사용자 지정 역할은 Enterprise 기능입니다. 셀프 호스팅 LangSmith는 v0.18 이상에 Fleet 역할을 포함합니다. 아래 권한은 워크스페이스에 Fleet RBAC가 활성화된 경우 적용됩니다. 셀프 호스팅 v0.17에서 Fleet RBAC를 사용하려면 LangSmith 0.17.44 또는 이후 v0.17 패치와 [배포 플래그](#enable-fleet-rbac-on-self-hosted)가 필요합니다.

### 기본 제공 Fleet 역할 할당하기

LangSmith에는 세 가지 기본 제공 Fleet 역할이 있습니다. 각 역할은 앞선 역할의 모든 권한을 포함합니다.

- **Fleet User**: 공유된 에이전트와 채팅합니다. 에이전트를 만들거나 트레이스를 볼 수 없습니다.
- **Fleet Builder**: 에이전트와 스킬을 만들고, 편집하고, 공유하고, 삭제하는 것도 가능합니다. 트레이스는 볼 수 없습니다.
- **Fleet Admin**: 사용량 한도, 통합, MCP 서버, OAuth 제공자, 워크스페이스 시크릿 관리도 가능합니다. 모든 트레이스를 읽고 워크스페이스 설정을 변경할 수 있습니다.

각 역할의 정확한 권한을 보려면 **Settings > Organization > Roles (RBAC)**로 이동하거나 [Fleet 역할](../rbac.md#fleet-roles)을 참고하세요. 직접 역할을 만들려면 [Fleet 역할 구성하기](#configure-a-fleet-role)를 참고하세요.

### Fleet 역할 구성하기

다른 권한 조합으로 Fleet 접근 권한을 부여하려면 다음 권한이 있는 [사용자 지정 워크스페이스 역할](../rbac.md#custom-roles)을 만드세요.

| 영역 | 권한 | 필요한 작업 |
| --- | --- | --- |
| 워크스페이스 | `workspaces:read` | 워크스페이스에 접근합니다. |
| 에이전트 | `fleet-agents:read`<br />`fleet-agents:invoke`<br />`fleet-agents:create`<br />`fleet-agents:update`<br />`fleet-agents:delete` | 에이전트를 보고, 실행하고, 만들고, 편집하고, 복제하고, 삭제합니다. 에이전트 연결을 관리합니다. |
| 스킬 | `fleet-skills:read`<br />`fleet-skills:create`<br />`fleet-skills:update`<br />`fleet-skills:delete` | 워크스페이스 스킬을 탐색하고, 만들고, 편집하고, 삭제합니다. |
| MCP 서버 | `mcp-servers:read`<br />`mcp-servers:invoke`<br />`mcp-servers:create`<br />`mcp-servers:update`<br />`mcp-servers:delete` | 도구를 사용하고 워크스페이스 통합을 설치, 업데이트, 제거합니다. |
| 배포 | `deployments:read`<br />`deployments:create`<br />`deployments:update`<br />`deployments:delete` | 현재 Fleet UI에서 OAuth 제공자를 구성하고 연결된 계정을 관리합니다. |

각 권한을 명시적으로 부여하세요. 만들기, 업데이트, 삭제, 호출 권한에는 읽기 권한이 포함되지 않습니다. 기존의 에이전트 및 스킬 소유권과 공유 확인은 그대로 적용됩니다.

`deployments:*` 권한은 Fleet 외부의 배포 리소스에 대한 접근 권한도 부여합니다.

### 선택적 관리 권한

- **Fleet 사용량과 한도 보기**: 사용량 보고서와 사용량 한도를 보려면 `fleet:read-admin-config`를 추가합니다.
- **Fleet 한도 관리하기**: 사용량 한도를 만들고, 업데이트하고, 삭제하려면 `fleet:write-admin-config`를 추가합니다. 한도를 보고 관리하려면 두 Fleet 관리 권한을 모두 부여하세요.
- **워크스페이스 설정 관리하기**: 워크스페이스 설정에는 `workspaces:settings:manage`를 추가합니다. 통합 접근 제어에는 `workspaces:integrations:manage`를 추가합니다. 포괄적인 `workspaces:manage` 권한도 이 작업에 계속 지원됩니다.

자세한 내용은 [워크스페이스 관리](workspace-admin.md)를 참고하세요.

### 에이전트 공유하기

Fleet은 모든 에이전트에 대해 **누가 접근 권한을 받는지**와 **무엇을 할 수 있는지**의 두 차원으로 세분화된 제어를 제공합니다.

- **누가**: 개별 사용자 또는 전체 워크스페이스와 공유합니다.
- **무엇을**: 세 가지 권한 수준이 있습니다.

    - **Clone**: 에이전트를 복사하여 사용자 지정합니다
    - **Run**: 수정하지 않고 사용합니다
    - **Edit**: 지침, 도구, 설정을 변경할 수 있는 전체 접근 권한입니다

이 권한은 겹쳐서 적용할 수 있습니다. 핵심 팀에는 편집 권한을 주고, 더 넓은 조직에는 실행 전용으로 공유하고, 언제든지 취소할 수 있습니다.

설정 방법은 [에이전트에 대한 접근 변경하기](manage-agent-settings.md#change-access-to-the-agent)를 참고하세요.

### 셀프 호스팅에서 Fleet RBAC 활성화하기

완전히 셀프 호스팅하는 LangSmith v0.17 설치 환경에서는 배포 플래그로 Fleet 역할 기반 접근 제어(RBAC)를 활성화합니다. Cloud 및 하이브리드(BYOC) 배포에는 이 단계가 필요하지 않습니다.

v0.18 이상에서는 Fleet RBAC가 항상 켜져 있으므로 이 단계가 필요하지 않습니다. v0.18로 업그레이드하면 사용자 지정 역할은 이미 가진 Prompts 권한에 맞는 Fleet 에이전트 및 스킬 권한을 받습니다. Fleet 사용자가 가진 사용자 지정 역할에 [Fleet 역할 구성하기](#configure-a-fleet-role)의 다른 권한도 있는지 확인하세요.

!!! note

    셀프 호스팅에서 Fleet RBAC를 사용하려면 LangSmith 0.17.44 또는 이후 v0.17 패치가 필요합니다.

Fleet RBAC를 활성화하는 방법은 다음과 같습니다.

1. 모든 서비스를 필요한 LangSmith 버전으로 업그레이드합니다.
2. Fleet 권한이 있는 [사용자 지정 역할](#configure-a-fleet-role)을 만들거나 업데이트하고 사용자에게 할당합니다. 업그레이드해도 기존 역할에 Fleet 권한이 추가되지 않습니다.
3. 기존 `extraEnv` 항목을 유지하면서 Helm 값에 플래그를 추가합니다.

    ```yaml
    platformBackend:
      deployment:
        extraEnv:
          - name: FLEET_RBAC_PERMISSIONS_ENABLED
            value: "true"
    ```

    플래그의 기본값은 `false`입니다. `true`로 설정하면 배포의 모든 워크스페이스에서 Fleet RBAC가 활성화됩니다.

4. 평소의 Helm 업그레이드 절차로 값을 적용합니다.
5. API 키와 워크스페이스 ID로 `GET /v1/fleet/config`를 호출합니다. 응답에 `"rbac_permissions_enabled": true`가 포함되어 있는지 확인합니다.

## 에이전트 ID와 자격 증명

Fleet은 에이전트가 외부 도구에 인증하는 방식을 제어하는 두 가지 자격 증명 모델을 제공합니다.

- **고정 자격 증명("Claws")**: 누가 실행하는지와 관계없이 에이전트가 하나의 자격 증명 집합을 사용합니다. 모두가 같은 계정으로 상호작용하는 팀 Slack 봇처럼 리소스를 공유하는 에이전트에 사용하세요.
- **사용자 자격 증명("Assistants")**: 에이전트가 호출한 개별 사용자를 대신하여 동작합니다. 각 사용자는 OAuth를 통해 자신의 계정으로 인증합니다. 개인 이메일 어시스턴트처럼 사용자마다 접근 수준이 다른 도구에 사용하세요.

에이전트별로 구성할 수 있으므로 각 사용 사례에 맞는 모델을 선택할 수 있습니다.

설정 방법은 [에이전트 ID](agent-identity.md)를 참고하세요.

## 도구 접근 제어

Fleet은 도구에 대해 계층화된 접근 제어를 제공하며, **사용자 지정 MCP 서버**(사용자가 추가하고 범위가 워크스페이스임)와 **기본 제공 통합**(Gmail, Slack, GitHub처럼 플랫폼이 제공함)을 모두 다룹니다.

- **[역할 기반 접근 제어(RBAC)](#role-based-permissions)**: 역할 수준에서 접근을 제어합니다.
- **[속성 기반 접근 제어(ABAC)](#attribute-based-access-control)**: RBAC 위에 리소스별 세분성을 더합니다.
- **[워크스페이스 통합 정책](#workspace-integration-policy)**: 관리자가 제어하는 기본 제공 통합의 활성화/비활성화 관문을 제공합니다.

!!! note

    도구 접근 제어는 Enterprise 기능입니다. 이 기능에 관심이 있다면 [영업 팀에 문의하세요](https://www.langchain.com/contact-sales).

### 역할 기반 권한

역할 기반 접근 제어(RBAC)는 사용자의 역할에 따라 워크스페이스의 모든 MCP 서버와 통합에 대한 접근을 허용하거나 거부합니다. **Settings > Organization > Roles (RBAC)**에서 역할을 구성하세요.

MCP 서버와 통합에는 다음 권한을 사용할 수 있습니다.

| 권한 | 설명 |
|------------|-------------|
| `mcp-servers:read` | MCP 서버와 통합을 검색하고 나열함 |
| `mcp-servers:invoke` | MCP 서버와 통합의 도구를 실행함 |
| `mcp-servers:create` | 새 MCP 서버 구성을 만듦 |
| `mcp-servers:update` | MCP 서버 구성을 수정함 |
| `mcp-servers:delete` | MCP 서버 구성을 제거함 |

!!! note

    `mcp-servers:read`와 `mcp-servers:invoke`가 있는 역할은 워크스페이스의 모든 MCP 서버와 통합을 보고 사용할 수 있습니다.

RBAC에 대한 자세한 내용은 [역할 기반 접근 제어](../rbac.md)를 참고하세요.

#### 도구 권한이 있는 역할 만들기

1. **역할 설정 열기**

    **Settings > Organization > Roles (RBAC)**로 이동하여 **Create role**을 클릭합니다.

2. **MCP Servers 권한 구성하기**

    **MCP Servers** 섹션을 펼치고 포함할 권한을 선택합니다. 예를 들어 도구를 사용해야 하지만 서버 구성은 관리하지 않는 사용자에게는 `Read`와 `Invoke`를 부여합니다.

3. **역할 할당하기**

    **Settings > Members**에서 워크스페이스의 사용자에게 역할을 할당합니다.

### 속성 기반 접근 제어

속성 기반 접근 제어(ABAC)는 RBAC 위에 리소스 수준의 세분성을 더합니다. 관리자는 개별 MCP 서버나 통합에 태그를 지정하고, 해당 태그에 따라 접근을 부여하거나 제한하는 정책을 만들 수 있습니다.

ABAC는 도구에 대해 두 가지 리소스 유형을 다룹니다.

| 리소스 유형 | 적용 대상 |
|---------------|-----------|
| `mcp_server` | 워크스페이스에 추가된 사용자 지정 MCP 서버 |
| `fleet_integration` | 기본 제공 통합(Gmail, Slack, GitHub 등) |

!!! note

    `mcp-servers:*` RBAC 권한이 없는 역할에도 ABAC 허용 정책을 통해 태그가 지정된 특정 리소스(예: Notion과 Gmail만)에 대한 접근 권한을 부여할 수 있습니다. 반대로 RBAC 접근 권한이 넓은 역할도 ABAC 거부 정책을 통해 특정 리소스에 대한 접근을 제한할 수 있습니다.

정책 구조, 연산자, API를 통한 정책 관리에 대한 자세한 내용은 [속성 기반 접근 제어](https://docs.langchain.com/langsmith/abac)를 참고하세요.

### 워크스페이스 통합 정책

기본 제공 통합에는 추가 제어 계층이 있습니다. **Settings > Integrations > Access control**에서 관리하는 워크스페이스 수준의 활성화/비활성화 토글입니다. 이는 사용자별 RBAC와 ABAC보다 먼저 실행되는, 관리자가 제어하는 기준선 역할을 합니다.

워크스페이스 수준에서 통합이 비활성화되면 역할이나 ABAC 정책과 관계없이 어떤 사용자도 접근할 수 없습니다.

!!! note

    Access control 페이지에는 `workspaces:integrations:manage` 또는 `workspaces:manage`가 필요합니다.

### 정책 평가 순서

세 계층은 순서대로 평가됩니다. 평가 순서는 사용자 지정 MCP 서버와 기본 제공 통합 사이에 약간 차이가 있습니다.

**사용자 지정 MCP 서버:**

```
ABAC deny → RBAC → ABAC allow
```

**기본 제공 통합:**

```
Workspace policy gate → ABAC deny → RBAC → ABAC allow
```

각 단계에서는 다음과 같이 처리됩니다.

1. **워크스페이스 정책 관문**(통합만 해당): 통합이 비활성화되어 있으면 접근이 거부됩니다. 더 이상 평가하지 않습니다.
2. **ABAC 거부**: 거부 정책이 일치하면 접근이 거부됩니다. 거부가 항상 우선합니다.
3. **RBAC**: 사용자의 역할이 필요한 권한을 부여하면 접근이 허용됩니다(4단계가 필요한 경우 제외).
4. **ABAC 허용**: RBAC가 접근 권한을 부여하지 않더라도 허용 정책이 태그가 지정된 특정 리소스에 대한 접근 권한을 부여할 수 있습니다.

## 관측 가능성과 감사 추적

Fleet의 에이전트 작업은 도구 호출, 결정, 출력을 포함하여 구조화된 [LangSmith 트레이스](../observability.md)에 기록됩니다. 트레이스를 살펴보고, 검색하고, 내보낼 수 있습니다.

에이전트 ID 및 권한과 함께 추적을 사용하면 어떤 에이전트가, 누구를 대신하여, 어떤 자격 증명으로 작업했고, 각 단계에서 무엇을 했는지 알 수 있습니다.

## 휴먼 인 더 루프 감독

Fleet은 모든 에이전트의 작업을 검토할 수 있는 [중앙 받은편지함](https://smith.langchain.com/agents/inbox)을 제공합니다. 특정 작업을 수행하기 전에 일시 중지하고 승인을 요청하도록 에이전트를 구성한 다음, 한곳에서 검토, 승인, 편집 또는 거부할 수 있습니다.

설정 방법은 [휴먼 인 더 루프](https://docs.langchain.com/langsmith/fleet/essentials#human-in-the-loop)를 참고하세요.
