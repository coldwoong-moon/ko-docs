<!-- 원문: https://docs.langchain.com/langsmith/jit-invite-sso | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SSO 조직에서 사용자 접근 관리하기

JIT 프로비저닝, 초대, 기본 조직 및 워크스페이스 역할을 사용하여 SSO를 사용하는 LangSmith 조직에 사용자가 참여하는 방식을 제어합니다.

LangSmith는 [싱글 사인온(SSO) 인증](authentication-methods.md)을 사용할 때 사용자가 [조직](administration-overview.md#organizations)에 참여하는 방식을 관리하는 유연한 제어 기능을 제공합니다. 조직의 보안 및 온보딩 요구 사항에 맞게 적시(JIT) 프로비저닝과 사용자 초대를 각각 독립적으로 활성화하거나 비활성화할 수 있습니다.

SSO가 활성화되면 두 가지 독립적인 설정이 있습니다. [JIT 프로비저닝](#jit-provisioning)은 사용자가 SSO로 로그인할 때 자동으로 추가하고, [초대](#invites)는 사용자가 조직에 접근하기 전에 관리자가 수동으로 초대할 수 있게 합니다. 사용자 온보딩 워크플로를 제어하려면 [이 설정을 구성](#configuration-scenarios)하여 원하는 대로 조합하세요.

이 페이지에서는 설정이 동작하는 방식과 구성하는 방법을 설명합니다.

## 설정

사용자가 조직에 참여하는 방식을 관리하기 위해 다음 두 설정을 독립적으로 제어할 수 있습니다.

### JIT 프로비저닝

`jit_provisioning_enabled` 설정은 자동 사용자 프로비저닝을 제어합니다. 활성화하면 SSO 제공자를 통해 인증하는 사용자가 기본 [조직 역할](rbac.md#organization-roles)로 [조직](administration-overview.md#organizations)에 자동으로 추가됩니다. 또한 각 기본 워크스페이스에서 기본 워크스페이스 역할을 받습니다. 자세한 내용은 [기본 SSO 설정 구성하기](#configure-default-sso-settings)를 참고하세요. 비활성화하면 사용자가 조직에 접근하기 전에 명시적으로 초대되거나 [SCIM](#scim-integration)을 통해 추가되어야 합니다.

### 초대

`invites_enabled` 설정은 수동 사용자 초대를 제어합니다. 활성화하면 [조직 관리자](administration-overview.md#organization-roles)가 로그인 전의 사용자에게 초대를 보낼 수 있습니다. 초대받은 사용자는 SSO로 로그인할 때 초대를 수락할 수 있습니다. 비활성화하면 수동 초대가 허용되지 않으며 사용자는 JIT 프로비저닝이나 [SCIM](#scim-integration)을 통해서만 참여할 수 있습니다.

### 설정 업데이트하기

LangSmith UI나 LangSmith API로 이 설정을 업데이트할 수 있습니다.

=== "UI"

    [LangSmith UI](https://smith.langchain.com)에서 다음을 수행합니다.

    1. **Settings** > **Organization** > **Access and Security** > **General**로 이동합니다.
    1. 필요에 따라 **Enable JIT provisioning**과 **Allow invites**를 켜거나 끕니다.
    1. **Settings** > **Login & Provisioning** > **SSO**에서 [SSO 기본 워크스페이스와 역할을 구성](#configure-default-sso-settings)합니다.

=== "API"

    [조직 정보 업데이트하기](https://docs.langchain.com/langsmith/smith-api/orgs/update-current-organization-info) 엔드포인트를 사용하여 프로그래밍 방식으로 조직 설정을 업데이트합니다.

    ```bash
    curl -X PATCH https://api.smith.langchain.com/api/v1/organizations/current/info \
      -H "Authorization: Bearer $LANGSMITH_API_KEY" \
      -H "Content-Type: application/json" \
      -d '{
        "jit_provisioning_enabled": true,
        "invites_enabled": true
      }'
    ```

    응답에는 업데이트된 현재 조직 구성이 포함됩니다.

    ```json
    {
      "id": "org-uuid",
      "display_name": "My Organization",
      "jit_provisioning_enabled": true,
      "invites_enabled": true,
      "sso_login_slug": "my-org",
      ...
    }
    ```

!!! note

    [LangSmith 셀프 호스팅](self-hosted.md)을 사용한다면 다음을 고려하세요.

    - JIT 프로비저닝과 초대 설정은 기본 조직(`default_sso_provision=true`로 식별됨)에만 적용됩니다. 셀프 호스팅에서 다른 조직은 초대를 사용해야 합니다.
    - 환경 변수 `SELF_HOSTED_JIT_PROVISIONING_ENABLED`는 JIT 프로비저닝 설정을 전역으로 재정의할 수 있습니다. `false`로 설정하면 개별 설정과 관계없이 모든 조직에서 JIT 프로비저닝이 비활성화됩니다.
    - 추가적인 셀프 호스팅 사용자 관리 사용자 지정은 [사용자 관리 사용자 지정하기](self-host-user-management.md)를 참고하세요.

## 사용자 접근 작동 방식

사용자가 SSO로 로그인하려고 하면 LangSmith는 다음 결정 흐름을 따릅니다.

1. 사용자가 SSO 제공자로 인증합니다.
1. LangSmith가 사용자에게 이미 조직 접근 권한이 있는지 확인합니다.

    ```
    ├─ YES → User is signed in
    └─ NO → Continue to step 3
    ```

1. 초대가 활성화되어 있고 **동시에** 대기 중인 초대가 있는지 확인합니다.

    ```
    ├─ YES → Provision into organization with invite's organization role; provision into workspaces if invite included workspaces
    └─ NO → Continue to step 4
    ```

1. JIT 프로비저닝이 활성화되어 있는지 확인합니다.

    ```
    ├─ YES → Automatically provision user with default SSO roles and workspaces
    └─ NO → Deny access (user must be added via SCIM or by administrator)
    ```

!!! note

    JIT 프로비저닝과 초대가 모두 활성화되면 **초대가 우선합니다**. 사용자에게 대기 중인 초대가 있으면 기본 SSO 설정이 아니라 초대의 내용으로 추가됩니다.

## 구성 시나리오

### 개방형 접근(둘 다 활성화)

**구성:**

- ✓ JIT 프로비저닝 활성화
- ✓ 초대 활성화

**동작:**

- 사용자는 SSO로 즉시 로그인할 수 있으며 자동으로 프로비저닝됩니다.
- 관리자는 특정 역할이나 워크스페이스를 할당하기 위해 초대를 보낼 수 있습니다.
- 초대받은 사용자는 초대 구성을 받고, 초대받지 않은 사용자는 기본 SSO 구성을 받습니다.

**예:**

```
User alex@company.com signs in via SSO:
  - No invite exists → Added to default workspaces with Viewer role

User billy@company.com signs in via SSO:
  - Invite exists for Editor role in "Production" workspace → Added only to "Production" workspace with Editor role (invite takes precedence)
```

### JIT 전용(초대 비활성화)

**구성:**

- ✓ JIT 프로비저닝 활성화
- ✗ 초대 비활성화

**동작:**

- SSO로 인증하는 모든 사용자가 자동으로 프로비저닝됩니다.
- 관리자는 초대를 보낼 수 없습니다.
- 새 구성원은 기본 조직 역할과 선택된 각 워크스페이스의 기본 워크스페이스 역할을 받습니다.

### 초대 전용(JIT 비활성화)

**구성:**

- ✗ JIT 프로비저닝 비활성화
- ✓ 초대 활성화

**동작:**

- 사용자는 조직에 접근하기 전에 초대를 받아야 합니다.
- 초대가 없는 사용자는 유효한 SSO 자격 증명이 있어도 접근이 거부됩니다.
- 조직에 접근할 수 있는 사람을 세밀하게 제어합니다.

**예:**

```
User alex@company.com signs in via SSO:
  - Has pending invite → Successfully joins organization

User billy@company.com signs in via SSO:
  - No invite → Access denied (must request invite from administrator)
```

### 폐쇄형 접근(둘 다 비활성화)

**구성:**

- ✗ JIT 프로비저닝 비활성화
- ✗ 초대 비활성화

**동작:**

- SSO 사용자가 조직에 자동으로 참여할 수 없습니다.
- 초대를 보낼 수 없습니다.
- 사용자는 SCIM을 통해 프로비저닝되거나, SCIM을 통해 이미 조직에 속한 후 관리자가 직접 프로비저닝해야 합니다.

## 사용자 접근 빠른 참조

| JIT 활성화 | 초대 활성화 | 대기 중인 초대 | 결과 |
|-------------|-----------------|----------------|---------|
| ✓ | ✓ | 예 | 초대 수락됨(초대 구성 사용) |
| ✓ | ✓ | 아니요 | 자동 프로비저닝됨(기본 SSO 구성) |
| ✓ | ✗ | 해당 없음 | 자동 프로비저닝됨(기본 SSO 구성) |
| ✗ | ✓ | 예 | 초대 수락됨 |
| ✗ | ✓ | 아니요 | **접근 거부됨** - 초대를 받아야 함 |
| ✗ | ✗ | 해당 없음 | **접근 거부됨** - [SCIM](#scim-integration) 또는 관리자를 이용해야 함 |

## 기본 SSO 설정 구성하기

SSO 기본값은 [JIT 프로비저닝](#jit-provisioning)을 통해 추가된 새 구성원의 초기 역할과 워크스페이스를 설정합니다. [대기 중인 초대가 우선합니다](#how-user-access-works).

기본값을 변경해도 기존 구성원의 조직 역할이나 이미 속한 워크스페이스에서의 역할은 바뀌지 않습니다. JIT 프로비저닝이 활성화되어 있는 동안 기존 구성원은 다음에 SSO로 로그인할 때 새로 추가된 기본 워크스페이스에 기본 워크스페이스 역할로 참여합니다.

기본값을 변경하려면 `organization:authentication:manage`와 `organization:access-control:manage`가 필요합니다. SSO 제공자를 설정한 후 기본값을 구성하는 방법은 다음과 같습니다.

1. **Settings** > **Login & Provisioning** > **SSO**로 이동하여 제공자의 설정을 엽니다.
1. **Default organization role**을 설정합니다. Organization Admin과 Organization Operator를 제외한 기본 제공 역할이나 [사용자 지정 조직 역할](rbac.md#custom-roles)을 선택합니다.
1. **Default workspace role**을 새 구성원이 선택된 각 워크스페이스에서 받을 [워크스페이스 역할](rbac.md#workspace-roles)로 설정합니다.
1. **Default workspaces**를 새 구성원이 자동으로 참여할 워크스페이스로 설정합니다.

기본 조직 역할을 구성하지 않으면 SSO를 통해 프로비저닝된 새 구성원은 [Organization User](rbac.md#organization-user)를 받습니다. 이 기본값을 복원하려면 **Organization User**를 선택하세요.

## SCIM 통합

조직이 [SCIM](user-management.md#set-up-scim-for-your-organization)(System for Cross-domain Identity Management)을 사용하면 ID 제공자를 통해 사용자를 자동으로 프로비저닝하고 관리할 수 있습니다. SCIM은 JIT 및 초대 설정과 함께 동작하는 추가적인 사용자 관리 메커니즘을 제공합니다.

!!! note

    SCIM 그룹 멤버십은 수동으로 할당된 역할이나 JIT 프로비저닝으로 할당된 역할을 재정의합니다. SCIM을 사용한다면 충돌을 피하기 위해 JIT 프로비저닝을 비활성화하는 것을 고려하세요.

## SSO Groups Sync

[SSO Groups Sync](user-management.md#sso-groups-sync-alternative)는 SCIM의 대안입니다. 로그인할 때 SSO 토큰에서 그룹 멤버십을 읽고 SCIM 명명 규칙을 사용하여 조직 및 워크스페이스 역할을 할당합니다.

**JIT, 초대, SCIM과의 우선순위:**

- **SCIM 관리 할당**: SSO Groups Sync는 이 할당을 변경하지 않습니다.
- **수동 또는 JIT 할당**: 일치하는 IdP 역할 그룹이 기존 조직 또는 워크스페이스 역할을 대체할 수 있습니다. 그 이후로는 SSO Groups Sync가 할당을 관리합니다.
- **SSO Groups Sync 할당**: LangSmith는 로그인할 때 이 할당을 다시 평가하며, 그룹이 더 이상 부여하지 않는 접근 권한을 취소할 수 있습니다.

우선순위 동작의 혼란을 피하려면 조직마다 SCIM과 SSO Groups Sync를 둘 다 사용하지 말고 하나를 선택하는 것이 좋습니다. 구성과 장단점은 [SSO Groups Sync](user-management.md#sso-groups-sync-alternative)를 참고하세요.

## 관련 문서

- [OAuth2.0 및 OIDC로 SSO 설정하기](self-host-sso.md)(셀프 호스팅)
- [SAML SSO 설정하기](user-management.md#set-up-saml-sso-for-your-organization)(Cloud)
- [OIDC SSO 설정하기](user-management.md#set-up-oidc-sso-for-your-organization)(Cloud)
- [SCIM 설정하기](user-management.md#set-up-scim-for-your-organization)
- [사용자 관리](user-management.md)
- [역할 기반 접근 제어](rbac.md)
