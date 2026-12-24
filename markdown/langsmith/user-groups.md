<!-- 원문: https://docs.langchain.com/langsmith/user-groups | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 그룹

조직 구성원을 사용자 그룹에 넣은 다음, 각 사용자 그룹이 접근할 수 있는 워크스페이스에서 역할과 접근 정책을 부여합니다.

사용자 그룹은 팀처럼 함께 관리하는 조직 구성원의 집합입니다. 사용자 그룹에 여러 워크스페이스에 대한 접근 권한을 부여하고, 워크스페이스마다 특정 역할을 지정할 수 있습니다. 해당 워크스페이스에 속한 사용자 그룹 구성원은 그곳에서 사용자 그룹의 역할을 받습니다. 사용자 그룹은 [역할 기반 접근 제어(RBAC)](rbac.md)와 [속성 기반 접근 제어(ABAC)](https://docs.langchain.com/langsmith/abac)를 기반으로 합니다.

!!! note

    사용자 그룹은 [Enterprise 플랜](https://www.langchain.com/pricing)의 조직과 [셀프 호스팅](self-hosted.md) 배포에서 사용할 수 있습니다. 자세한 내용은 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

## 접근 규칙

워크스페이스에서 사용자의 권한은 사용자 자신의 [워크스페이스 역할](rbac.md#workspace-roles)과 사용자가 속한 각 사용자 그룹의 역할을 합한 것입니다. [접근 정책](https://docs.langchain.com/langsmith/abac)은 이러한 역할과 사용자 그룹 자체에서 올 수 있습니다. 일치하는 거부 정책이 먼저 적용되며, 역할이 무엇을 허용하든 접근을 차단합니다. 평가 순서는 [ABAC가 RBAC와 함께 동작하는 방식](https://docs.langchain.com/langsmith/abac#how-abac-works-with-rbac)을 참고하세요.

사용자 그룹의 역할은 워크스페이스에 속한 구성원에게만 적용됩니다. 사용자 그룹에 접근 권한을 부여해도 워크스페이스에 누구도 추가되지 않습니다. 사용자 그룹 구성원에게 접근 권한을 주려면 [워크스페이스에 사용자를 추가](set-up-hierarchy.md#set-up-a-workspace)하거나 [ID 제공자에서 사용자 그룹을 동기화](#sync-user-group-members-from-your-identity-provider)하세요.

## 시작하기 전에

- 조직에 [RBAC](rbac.md)와 [ABAC](https://docs.langchain.com/langsmith/abac)가 활성화되어 있는지 확인하세요. ABAC가 없으면 사용자 그룹 접근 정책은 효과가 없습니다.
- 셀프 호스팅 배포는 아래를 참고하세요.

## 셀프 호스팅 배포에서 사용자 그룹 활성화하기

!!! note

    [셀프 호스팅](self-hosted.md) 배포에서 사용자 그룹을 사용하려면 LangSmith 0.18 이상이 필요합니다.

다음 옵션 중 하나로 사용자 그룹을 활성화하세요.

- **특정 조직에 활성화하기**: `<organization_id>`를 UI의 조직 설정 페이지에서 복사한 ID로 바꾸고 LangSmith PostgreSQL 데이터베이스에 다음을 실행하세요.

    ```sql
    UPDATE organizations SET config = config || '{"can_use_teams": true}' WHERE id = '<organization_id>' AND NOT is_personal;
    ```

- **모든 조직에 활성화하기**: `values.yaml`에 다음 환경 변수를 추가하세요.

    ```yaml
    commonEnv:
      - name: DEFAULT_ORG_FEATURE_CAN_USE_TEAMS
        value: "true"
    ```

UI에서 사용자 그룹을 관리하려면 조직에 [ABAC가 활성화](https://docs.langchain.com/langsmith/abac#enable-abac-on-a-self-hosted-deployment)되어 있어야 합니다.

## 사용자 그룹 만들기

사용자 그룹을 만들려면 다음과 같이 하세요.

1. Organization **Settings** > **User Groups**로 이동합니다.
1. **Create user group**을 클릭합니다.
1. **Name**을 입력하고, 필요하면 **Description**을 입력합니다.
1. (선택 사항) 구성원, 워크스페이스 접근 권한, 접근 정책을 추가합니다. [사용자 그룹 편집하기](#edit-a-user-group)를 참고하세요.
1. **Create user group**을 클릭합니다.

사용자 그룹 이름은 조직 전체에서 고유해야 합니다.

## 사용자 그룹 편집하기

사용자 그룹을 편집하려면 다음과 같이 하세요.

1. Organization **Settings** > **User Groups**로 이동해 사용자 그룹을 클릭합니다.
1. **Members**, **Workspaces**, **Access policies**에서 변경합니다.
1. **Update user group**을 클릭합니다.

LangSmith는 변경 사항을 함께 저장합니다. 하나가 실패하면 다시 시도할 수 있도록 저장되지 않은 변경 사항을 유지합니다.

### 구성원

조직 구성원을 추가하려면 **+ Add member**를 클릭하세요. 구성원을 제거하려면 해당 행의 제거 아이콘을 클릭하세요. 제거된 구성원은 사용자 그룹이 부여한 접근 권한을 잃습니다.

이 섹션에는 사용자 그룹의 [워크스페이스 전용 구성원](#add-workspace-only-members-and-policies)도 추가된 워크스페이스로 가는 링크와 함께 나열됩니다.

### 워크스페이스

**+ Grant workspace**를 클릭하고 워크스페이스를 선택해 사용자 그룹 구성원에게 그곳에서의 역할을 부여하세요. 역할의 기본값은 [Workspace Viewer](rbac.md#workspace-viewer)입니다. 대신 기본 제공 역할이나 [사용자 지정 워크스페이스 역할](rbac.md#custom-roles)을 선택할 수 있으며, 나중에 워크스페이스 행에서 변경할 수 있습니다.

접근 권한을 제거하려면 워크스페이스 행의 제거 아이콘을 클릭하고 워크스페이스 이름을 입력해 확인하세요. 접근 권한을 제거하면 그 워크스페이스에 있는 사용자 그룹의 워크스페이스 전용 구성원과 접근 정책도 제거됩니다.

### 접근 정책

[접근 정책](https://docs.langchain.com/langsmith/abac#access-policy-structure)을 연결하려면 **+ Attach policy**를 클릭하세요. 사용자 그룹의 접근 정책은 사용자 그룹이 접근할 수 있는 모든 워크스페이스에서 구성원에게 적용되고, [워크스페이스 전용 구성원](#add-workspace-only-members-and-policies)에게는 추가된 워크스페이스에서 적용됩니다.

사용자 그룹의 정책을 하나의 워크스페이스로 제한하려면 `workspace_id`를 설정해 [API](#manage-user-groups-with-the-api)로 연결하세요. 사용자 그룹에 그 워크스페이스에 대한 접근 권한이 있어야 하고, 본인이 그 워크스페이스의 구성원이어야 합니다. 사용자 그룹 대화 상자에는 이러한 정책이 적용되는 워크스페이스가 표시됩니다.

## 워크스페이스 전용 구성원과 정책 추가하기

사용자 그룹이 접근할 수 있는 워크스페이스에서 [Workspace Admin](rbac.md#workspace-admin)은 그 워크스페이스에 한해 사용자 그룹에 구성원과 접근 정책을 추가할 수 있습니다. 이렇게 하면 워크스페이스 관리자가 조직 수준의 권한 없이 자신의 워크스페이스에서 접근을 관리할 수 있습니다.

워크스페이스 전용 구성원은 사용자 그룹의 역할을 받지 않습니다. 그 워크스페이스에서는 사용자 그룹의 접근 정책과 워크스페이스 전용 접근 정책이 조직 구성원과 워크스페이스 전용 구성원 모두에게 적용됩니다. 워크스페이스 전용 접근 정책은 다른 워크스페이스에는 적용되지 않습니다.

예를 들어 `Support` 사용자 그룹이 `Production`에서 [Workspace Editor](rbac.md#workspace-editor) 역할을 가지고 있다고 합시다. `Production`의 Workspace Admin은 그 워크스페이스에 한해 `Support`에 사용자를 더 추가하고, `Environment=Development` 태그가 지정된 프로젝트를 읽을 수 있게 하는 정책을 연결할 수 있습니다.

워크스페이스 전용 구성원이나 정책을 추가하려면 다음과 같이 하세요.

1. 워크스페이스의 **Settings** > **User Groups**로 이동합니다. 이 페이지에는 워크스페이스에 접근할 수 있는 각 사용자 그룹이 나열됩니다.
1. 사용자 그룹을 클릭합니다.
1. 구성원을 추가하거나 제거하고, 접근 정책을 연결하거나 분리합니다.
1. **Update user group**을 클릭합니다.

워크스페이스의 구성원인 사용자만 추가할 수 있습니다. 사용자 그룹의 이름, 설명, 구성원, 접근 정책은 읽기 전용으로 표시됩니다.

## 사용자 그룹 삭제하기

사용자 그룹을 삭제하려면 Organization **Settings** > **User Groups**로 이동해 사용자 그룹 행의 삭제 아이콘을 클릭하고 사용자 그룹 이름을 입력해 확인하세요.

사용자 그룹을 삭제하면 워크스페이스 전용 구성원과 정책을 포함해 구성원, 워크스페이스 접근 권한, 접근 정책이 제거됩니다.

사용자 그룹이 워크스페이스에서 사용하는 역할은 삭제할 수 없습니다. 먼저 사용자 그룹의 역할을 변경하거나 워크스페이스 접근 권한을 제거하세요.

## ID 제공자에서 사용자 그룹 구성원 동기화하기

사용자 그룹을 ID 제공자(IdP)의 그룹에 연결하면 LangSmith가 그 그룹을 기준으로 사용자 그룹의 구성원을 설정합니다. 동기화는 [SCIM](user-management.md#set-up-scim-for-your-organization)과 [SSO Groups Sync](user-management.md#sso-groups-sync-alternative)에서 동작합니다. 워크스페이스 전용 구성원은 동기화되지 않습니다. 기존 이름 규칙 그룹을 사용자 그룹으로 옮기려면 [사용자 그룹으로 마이그레이션하기](https://docs.langchain.com/langsmith/migrate-to-user-groups)를 참고하세요.

사용자 그룹을 동기화하려면 다음과 같이 하세요.

1. Organization **Settings** > **User Groups**로 이동해 사용자 그룹을 클릭합니다.
1. **General**의 **IdP group**에 그룹의 이름을 입력합니다. SCIM의 경우 SCIM 그룹의 이름을 입력하세요. SSO Groups Sync의 경우 [그룹 클레임](user-management.md#sso-groups-sync-alternative)의 값을 입력하세요.
1. **Sync members from the IdP group**을 선택합니다.
1. **Update user group**을 클릭합니다.

### 동기화 동작

- **일치**: 그룹의 이름이 앞뒤 공백을 무시하고 사용자 그룹의 IdP 그룹과 같으면 일치합니다. 일치 여부는 대소문자를 구분합니다. 각 IdP 그룹은 하나의 사용자 그룹에만 연결할 수 있습니다.
- **시점**: SSO Groups Sync는 로그인할 때마다 사용자의 구성원 자격을 업데이트하며 **Sync workspace/role assignments**가 필요합니다. SCIM은 사용자의 SCIM 그룹이 바뀔 때 업데이트합니다.
- **구성원 자격**: 동기화된 사용자 그룹의 구성원은 IdP 그룹의 사용자입니다. LangSmith에서 변경한 내용은 그 사용자의 다음 동기화까지만 유지됩니다.
- **조직 역할**: 사용자의 조직 역할을 설정하는 `LS:` 그룹이 없으면 사용자 그룹 일치가 역할을 설정합니다.

    - SSO Groups Sync를 통하면 새 사용자는 [Organization Viewer](rbac.md#organization-viewer)로 조직에 참여합니다. SSO Groups Sync가 구성원 자격을 관리하는 사용자는 Organization Viewer로 설정됩니다. 초대 등을 통한 그 밖의 구성원 자격은 역할을 유지합니다.
    - SCIM을 통하면 SCIM이 구성원 자격을 관리하지 않는 사용자는 [Organization User](rbac.md#organization-user)로 설정되고, 그 뒤에는 SCIM이 구성원 자격을 관리합니다. 여기에는 Organization Admin처럼 더 높은 역할을 가진 사용자도 포함됩니다.

- **워크스페이스 구성원 자격**: 동기화는 사용자 그룹이 접근할 수 있는 각 워크스페이스에 사용자를 추가합니다. 이 구성원 자격에는 자체 역할이 없습니다. 사용자의 접근 권한은 사용자 그룹의 역할에서 나옵니다. 사용자의 다음 동기화 때 그 워크스페이스에 접근할 수 있는 사용자 그룹이 없으면 LangSmith가 구성원 자격을 제거합니다.
- **로그인 게이트**: **Require matching group to sign in**이 활성화되어 있으면 동기화된 사용자 그룹과 일치하는 그룹이 일치하는 그룹으로 간주됩니다. SSO Groups Sync에서는 **Sync workspace/role assignments**도 필요합니다.
- **동기화 비활성화**: 사용자 그룹은 구성원을 유지하며, LangSmith에서 구성원을 관리합니다.

## 권한

각 작업에 필요한 최소 기본 제공 역할은 다음과 같습니다.

| 작업 | 최소 기본 제공 역할 |
|--------|----------------------|
| 사용자 그룹, 구성원, 접근 정책 보기 | [Organization Viewer](rbac.md#organization-viewer) |
| 사용자 그룹 만들기, 이름 변경, 삭제 | [Organization Operator](rbac.md#organization-operator) |
| 구성원 추가 또는 제거 | Organization Operator |
| 워크스페이스 접근 권한 부여, 변경, 제거 | Organization Operator |
| 접근 정책 연결 또는 분리 | Organization Operator |
| 워크스페이스 전용 구성원과 정책 보기 | [Workspace Viewer](rbac.md#workspace-viewer) |
| 워크스페이스 전용 구성원과 정책 추가 또는 제거 | [Workspace Admin](rbac.md#workspace-admin) |

[사용자 지정 역할](rbac.md#custom-roles)은 `workspaces:user-groups:*` 권한을 가질 수 있습니다. 각 작업이 확인하는 권한은 [작업 레퍼런스](https://docs.langchain.com/langsmith/organization-workspace-operations#workspace-user-groups)를 참고하세요.

## API로 사용자 그룹 관리하기

사용자 그룹 엔드포인트는 `/api/v1/platform/orgs/current/user-groups` 아래에 있습니다. [감사 로그](https://docs.langchain.com/langsmith/audit-logs#tracked-operations-reference)는 사용자 그룹의 각 변경을 기록합니다.

## 함께 보기

- LLM Gateway 정책: 공유 [지출](https://docs.langchain.com/langsmith/llm-gateway-spend-policies) 및 [속도 제한](llm-gateway-rate-limit-policies.md)을 설정하고, [모델 접근](llm-gateway-model-access-policies.md)을 제어하고, 그룹 구성원에게 [데이터 정책](llm-gateway-data-policy.md)을 적용합니다.
- [역할 기반 접근 제어](rbac.md)
- [속성 기반 접근 제어](https://docs.langchain.com/langsmith/abac)
- [사용자 관리](user-management.md)
- [조직 및 워크스페이스 작업 레퍼런스](https://docs.langchain.com/langsmith/organization-workspace-operations)
- [감사 로그](https://docs.langchain.com/langsmith/audit-logs)
