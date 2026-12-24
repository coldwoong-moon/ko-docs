<!-- 원문: https://docs.langchain.com/langsmith/user-management | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 관리

LangSmith 조직의 역할 기반 접근 제어, SAML 또는 OIDC SSO, SCIM 사용자 프로비저닝을 구성합니다.

Organization Admin은 누가 LangSmith 조직에 로그인할 수 있는지, 각 사용자가 조직의 워크스페이스에서 무엇을 할 수 있는지 제어합니다. 이 페이지는 모두 Enterprise 플랜에서 사용할 수 있는 세 가지 독립적인 기능을 다룹니다.

- [접근 제어](#set-up-access-control): 사용자 지정 조직 및 워크스페이스 역할을 만들고 구성원에게 역할을 배정합니다.
- [SAML SSO](#set-up-saml-sso-for-your-organization) 또는 [OIDC SSO](#set-up-oidc-sso-for-your-organization): 사용자가 LangSmith Cloud에서 ID 제공자(IdP)를 통해 로그인할 수 있게 합니다. 셀프 호스팅 배포는 대신 [OAuth2.0과 OIDC](self-host-sso.md)를 사용합니다.
- [SCIM 프로비저닝](#set-up-scim-for-your-organization): IdP에서 사용자와 역할을 자동으로 추가, 업데이트, 제거합니다.

세 가지를 모두 사용하려면 나열된 순서대로 설정하세요. SCIM 그룹 이름은 역할 이름을 참조합니다. Cloud에서 SCIM을 사용하려면 SAML 또는 OIDC SSO가 필요합니다.

## 접근 제어 설정하기

!!! note

    LangSmith Cloud에서 구성 가능한 워크스페이스 역할, 사용자 그룹, 접근 정책을 사용하려면 Enterprise 플랜이 필요합니다. Plus에서는 모든 기본 제공 조직 역할을 사용할 수 있습니다. [플랜별 역할 제공 여부](rbac.md)를 참고하세요.

### 접근을 제한할 위치 선택하기

비공개로 유지해야 하는 것부터 시작하세요. 그 데이터를 별도의 워크스페이스에 둘 수 있다면 프로젝트나 트레이스마다 규칙을 만들 필요가 없습니다.

| 제한해야 하는 대상 | 설정할 항목 |
| --- | --- |
| 워크스페이스의 모든 것 | [별도의 워크스페이스](set-up-hierarchy.md#set-up-a-workspace). 민감한 데이터를 그곳으로 보내고, 승인된 구성원을 추가하고, 워크스페이스 역할을 부여하세요. 이것이 역할 기반 접근 제어(RBAC)입니다. |
| 공유 워크스페이스에 있어야 하는 선택된 프로젝트나 트레이스 | 워크스페이스 역할에 더해 [접근 정책](https://docs.langchain.com/langsmith/abac). 전체 프로젝트에는 프로젝트 태그를, 개별 트레이스에는 루트 실행 메타데이터를 일치 조건으로 사용하세요. 이것이 속성 기반 접근 제어(ABAC)입니다. |

두 설정의 다이어그램은 [워크로드 격리](workload-isolation.md)를 참고하세요.

### 접근 권한 부여 방법 선택하기

역할은 사람들이 할 수 있는 일을 정의합니다. 사용자 그룹을 사용하면 여러 사람에게 같은 접근 권한을 부여할 수 있습니다. 역할과 그룹을 함께 사용하세요.

| 해야 하는 일 | 사용할 항목 |
| --- | --- |
| 청구 관리나 구성원 초대처럼 조직 전체의 업무 부여하기 | [조직 역할](rbac.md#organization-roles). 팀의 트레이스에 대한 접근 권한을 부여하려고 이 역할을 변경하지 마세요. |
| 트레이스 보기나 프로젝트 편집처럼 워크스페이스 안의 권한 부여하기 | [워크스페이스 역할](rbac.md#workspace-roles). 필요한 것만 부여하는 기존 역할부터 시작하세요. |
| 같은 팀에 워크스페이스 역할이나 접근 정책 부여하기 | [사용자 그룹](user-groups.md). 그룹 구성원은 여전히 워크스페이스에 속해야 합니다. |

### 승인된 팀 리드로 트레이스 접근 제한하기

예를 들어 People 팀이 다른 팀 구성원이 아닌 승인된 리드만 에이전트의 트레이스를 읽게 하려고 합니다. 트레이스를 보내야 하는 위치에 맞는 설정을 선택하세요.

- **트레이스를 별도의 워크스페이스에 둘 수 있는 경우**: 그곳으로 트레이스를 보내세요. 승인된 리드를 추가하고 읽기 전용 워크스페이스 역할을 배정하세요. 모든 워크스페이스에 대한 관리자 접근 권한이 있는 [Organization Admin](set-up-hierarchy.md#organization-roles)을 포함해 이미 접근 권한이 있는 사람을 확인하세요.
- **트레이스가 공유 워크스페이스에 있어야 하는 경우**: 그 워크스페이스의 별도 추적 프로젝트로 트레이스를 보내세요. 아래에 설명된 대로 [프로젝트에 태그를 지정](set-up-resource-tags.md)하고 접근 정책을 사용하세요.

공유 워크스페이스에서는 전용 사용자 그룹을 사용하세요. 이 워크스페이스에만 [그룹의 접근 권한을 부여](user-groups.md#workspaces)하세요. 정책은 그룹이 접근할 수 있는 워크스페이스에서만 적용됩니다. 이 워크스페이스에서는 그룹의 조직 구성원과 [워크스페이스 전용 구성원](user-groups.md#add-workspace-only-members-and-policies) 모두에게 적용되므로 정책을 연결하기 전에 두 목록을 모두 확인하세요.

그룹을 저장하기 전에 기본 **Workspace Viewer** 역할을 바꾸세요. 현재 트레이스를 읽을 수 있는 사람에 따라 역할과 정책 효과를 선택하세요.

- **다른 구성원이 이 트레이스를 읽을 수 없는 경우**: 승인된 리드만 그룹에 넣고 **Allow**를 사용하세요. 그룹에 `workspaces:read`와 `projects:read`만 있는 [사용자 지정 워크스페이스 역할](rbac.md#custom-roles)을 부여하세요. 각 리드의 직접 역할, 그룹 역할, 정책을 확인하세요. 허용 규칙은 기존 `runs:read` 부여를 좁힐 수 없습니다.
- **다른 구성원이 이미 이 트레이스를 읽을 수 있는 경우**: 승인된 리드를 제외하고 읽을 수 있는 모든 사람을 그룹에 넣으세요. **Deny**를 사용해 일치하는 트레이스만 차단하세요. 새로운 읽기 권한이 부여되지 않도록 그룹에 **Workspace Member Only**를 부여하세요. 리드에게 여전히 트레이스를 읽을 권한이 있는지 확인하세요. 일치하는 거부는 모든 허용보다 우선합니다.

프로젝트 태그와 일치하는 `runs:read`에 대한 **Project** 규칙으로 [정책을 만드세요](https://docs.langchain.com/langsmith/abac#create-an-access-policy-in-the-ui).

- 트레이스가 프로젝트까지 공유해야 한다면 같은 규칙에 [루트 실행 메타데이터 조건](https://docs.langchain.com/langsmith/abac#control-trace-access-with-root-run-metadata)을 추가하세요. 트레이스를 보내기 전에 메타데이터를 설정하세요. 예상 메타데이터가 없는 트레이스는 거부 규칙과 일치하지 않습니다. 그 레이블이 있다고 보장할 수 없다면 대신 별도의 프로젝트나 워크스페이스를 사용하세요. 이 방식을 사용하기 전에 [트레이스 조건이 스레드, 공유, 실험 비교에 미치는 영향](https://docs.langchain.com/langsmith/abac#responses-under-metadata-conditions)을 확인하세요.
- 리드가 허용 정책을 통해 트레이스 콘텐츠를 봐야 한다면 `runs:read-inputs`와 `runs:read-outputs`에 대한 **Project** 규칙 두 개를 추가하세요. `runs:read`와 같은 조건을 사용하세요. [실행 입력과 출력에 대한 접근 제어하기](https://docs.langchain.com/langsmith/abac#control-access-to-run-inputs-and-outputs)를 참고하세요.

정책을 만들 때 **Roles**는 비워 두세요. 그런 다음 [정책을 그룹에 연결](user-groups.md#access-policies)하세요.

민감한 데이터를 보내기 전에 테스트 트레이스로 접근을 확인하세요. 정책과 사용자 그룹 변경이 적용되는 데 약 2분이 걸릴 수 있으므로 테스트하기 전에 기다리세요.

1. 승인된 리드와 일반 워크스페이스 구성원으로 각각 로그인합니다. 거부 정책의 경우 변경 전에 트레이스를 읽을 수 있었던 구성원을 선택하세요.
2. 일치하는 트레이스와 일치하지 않는 트레이스에 대해 트레이스 목록과 직접 링크를 확인합니다. 메타데이터를 사용한다면 레이블이 없는 트레이스도 테스트하세요.
3. 리드만 보호된 트레이스와 의도한 콘텐츠를 읽을 수 있는지 확인합니다. 두 사용자 모두 필요한 다른 트레이스에 계속 접근할 수 있는지 검증하세요.
4. 서비스 자격 증명을 별도로 확인합니다. 필요하면 [기존 공개 링크의 공유를 해제](manage-trace.md#share-a-trace)하세요. 정책은 공개 링크를 취소하지 않습니다.

역할 권한에 대한 자세한 내용은 [조직 및 워크스페이스 작업](https://docs.langchain.com/langsmith/organization-workspace-operations)을 참고하세요.

### 역할 만들기

기본적으로 LangSmith에는 다음 시스템 역할이 있습니다.

- `Admin`: 워크스페이스 안의 모든 리소스에 대한 전체 접근 권한이 있습니다.
- `Viewer`: 워크스페이스 안의 모든 리소스에 대한 읽기 전용 접근 권한이 있습니다.
- `Editor`: 워크스페이스 관리(사용자 추가/제거, 역할 변경, 서비스 키 구성)를 제외한 전체 권한이 있습니다.

[Organization Admin과 Organization Operator](rbac.md#organization-roles)는 조직 또는 워크스페이스 범위의 사용자 지정 역할을 만들 수 있습니다. 조직 역할은 조직 수준의 권한을 부여합니다. 워크스페이스 역할은 워크스페이스 안의 리소스를 제어합니다. 사용자 지정 조직 역할은 워크스페이스 접근 권한을 부여하지 않습니다.

역할을 만들려면 **Settings** > **Organization** > **Roles (RBAC)**로 이동해 **Create role**을 클릭하고 **Scope**를 선택하세요. 역할 이름과 설명을 입력하고, 권한을 선택하고, **Create**를 클릭하세요. 만든 뒤에는 범위를 변경할 수 없습니다.

권한 제외와 기본값은 [사용자 지정 역할](rbac.md#custom-roles)을 참고하세요.

### 사용자에게 역할 배정하기

구성원을 초대하거나 기존 구성원을 편집할 때 Organization **Settings** > **Members**에서 조직 역할을 배정하세요. 새 사용자 지정 조직 역할은 제한된 상태로 시작하므로, 관리자가 제한을 해제할 때까지 Organization Admin과 Organization Operator만 배정할 수 있습니다.

조직 역할과 워크스페이스 역할은 별도로 배정합니다. 워크스페이스 역할을 배정하려면 [조직 설정 페이지](https://smith.langchain.com/settings)의 `Workspaces` 섹션에서 `Workspace members` 탭으로 이동하세요.

각 사용자에는 역할을 배정하는 데 사용할 수 있는 **Role** 드롭다운이 있습니다.

![역할 배정](../../langsmith/img/assign-role.png.webp)

지정한 역할로 새 사용자를 초대할 수도 있습니다.

![사용자 초대](../../langsmith/img/invite-user.png.webp)

## 조직의 SAML SSO 설정하기

싱글 사인온(SSO) 기능을 사용하면 **Enterprise Cloud** 고객이 단일 인증 소스를 통해 LangSmith에 접근할 수 있습니다. 관리자가 사용자 접근을 중앙에서 관리하고 정보를 더 안전하게 보호할 수 있습니다.

LangSmith의 SSO 구성은 SAML(Security Assertion Markup Language) 2.0 표준을 사용합니다. SAML 2.0을 사용하면 ID 제공자(IdP)를 조직에 연결해 더 쉽고 안전하게 로그인할 수 있습니다.

SSO 서비스를 사용하면 사용자가 하나의 자격 증명 집합(예: 이름 또는 이메일 주소와 비밀번호)으로 여러 애플리케이션에 접근할 수 있습니다. 이 서비스는 사용자에게 권한이 부여된 모든 애플리케이션에 대해 최종 사용자를 한 번만 인증하며, 같은 세션에서 애플리케이션을 전환할 때 추가 요청이 표시되지 않습니다. SSO의 장점은 다음과 같습니다.

- 조직 소유자가 여러 시스템의 사용자를 간편하게 관리할 수 있습니다.
- 조직이 자체 보안 정책(예: MFA)을 적용할 수 있습니다.
- 최종 사용자가 여러 비밀번호를 기억하고 관리할 필요가 없습니다. 여러 애플리케이션에서 하나의 접근 지점으로 로그인할 수 있어 최종 사용자 경험이 간단해집니다.

### JIT(Just-in-time) 프로비저닝

LangSmith는 SAML SSO를 사용할 때 JIT 프로비저닝을 지원합니다. 이를 통해 SAML SSO로 로그인하는 사람이 자동으로 조직과 선택한 워크스페이스에 구성원으로 참여할 수 있습니다. JIT 프로비저닝과 사용자 초대를 관리하는 자세한 방법은 [SSO 조직의 사용자 접근 관리하기](jit-invite-sso.md)를 참고하세요.

!!! note

    JIT 프로비저닝은 새 사용자, 즉 [다른 로그인 방법](authentication-methods.md#cloud)을 통해 같은 이메일 주소로 조직에 이미 접근할 수 있는 상태가 아닌 사용자에 대해서만 실행됩니다.

### 로그인 방법과 접근

조직의 SAML SSO 구성을 완료하면 사용자는 사용자 이름/비밀번호나 Google 인증 같은 [다른 로그인 방법](authentication-methods.md#cloud)에 더해 SAML SSO로 로그인할 수 있습니다.

- SAML SSO로 로그인하면 사용자는 SAML SSO가 구성된 해당 조직에만 접근할 수 있습니다.
- SAML SSO가 유일한 로그인 방법인 사용자에게는 [개인 조직](administration-overview.md#organizations)이 없습니다.
- 다른 방법으로 로그인하면 사용자는 SAML SSO가 구성된 조직과 함께 자신이 속한 다른 조직에도 접근할 수 있습니다.

### SAML SSO만 사용하도록 강제하기

!!! note

    SAML SSO만 사용하도록 강제하는 조직에서는 [초대가 활성화](jit-invite-sso.md#invites)된 경우에만 사용자 초대가 지원됩니다. 초대받은 사용자는 SAML SSO로 로그인해 초대를 수락합니다.
    자동화된 사용자 관리에 더 많은 유연성을 제공하기 위해 LangSmith는 SCIM을 지원합니다.

사용자가 다른 방법이 아닌 SAML SSO로 로그인했을 때만 조직에 접근할 수 있게 하려면 **Settings** > **Login & Provisioning** > **SSO**에서 **SSO-Only Login**을 켜세요. 그러면 SSO가 아닌 로그인 방법으로 로그인해 조직에 접근하는 사용자는 SAML SSO로 다시 로그인해야 합니다. 이 설정을 끄면 모든 로그인 방법을 다시 허용할 수 있습니다.

!!! note

    **SSO-Only Login**을 켜려면 SAML SSO로 로그인되어 있어야 합니다. 이는 SAML 설정이 유효한지 확인하고 사용자가 조직에 접근하지 못하게 되는 상황을 방지하기 위한 것입니다.

문제 해결은 [SSO FAQ](https://docs.langchain.com/langsmith/faq#sso-faqs)를 참고하세요. SAML SSO를 설정하는 데 문제가 있으면 [support.langchain.com](https://support.langchain.com)을 통해 LangChain 지원팀에 문의하세요.

### 사전 준비 사항

!!! note

    SAML SSO는 [Enterprise 플랜](https://www.langchain.com/pricing-langsmith)의 조직에서 사용할 수 있습니다. 자세한 내용은 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

- ID 제공자(IdP)가 SAML 2.0 표준을 지원해야 합니다.
- [`Organization Admins`](https://docs.langchain.com/langsmith/organization-workspace-operations#sso-and-authentication)만 SAML SSO를 구성할 수 있습니다.

사용자 프로비저닝과 프로비저닝 해제를 위해 SCIM을 SAML과 함께 사용하는 방법은 [SCIM 설정](#set-up-scim-for-your-organization)을 참고하세요.

### 초기 구성

!!! note

    IdP별 구성 단계는 다음 중 하나를 참고하세요.

    - [Entra ID](#entra-id-azure)
    - [Google](#google)
    - [Okta](#okta)

1. IdP에서: 다음 세부 정보로 SAML 애플리케이션을 구성한 다음, 3단계를 위해 메타데이터 URL이나 XML을 복사합니다.

    !!! note

        다음 URL은 IdP가 실행되는 클라우드가 아니라 LangSmith 조직의 리전에 따라 달라집니다. 리전을 찾으려면 LangSmith를 여는 주소를 [리전 URL 표](cloud-regions.md#region-urls)와 대조하세요. 예를 들어 Entra ID를 사용하고 `smith.langchain.com`에서 LangSmith를 여는 조직은 GCP US URL을 사용합니다.

    1. 싱글 사인온 URL(또는 ACS URL):

        | LangSmith 리전 | URL |
        | --- | --- |
        | GCP US | `https://auth.langchain.com/auth/v1/sso/saml/acs` |
        | GCP EU | `https://eu.auth.langchain.com/auth/v1/sso/saml/acs` |
        | GCP APAC | `https://apac.auth.langchain.com/auth/v1/sso/saml/acs` |
        | AWS US | `https://aws.auth.langchain.com/auth/v1/sso/saml/acs` |
        | Azure US | `https://azure.auth.langchain.com/auth/v1/sso/saml/acs` |

    2. 대상 URI(또는 SP Entity ID):

        | LangSmith 리전 | URL |
        | --- | --- |
        | GCP US | `https://auth.langchain.com/auth/v1/sso/saml/metadata` |
        | GCP EU | `https://eu.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | GCP APAC | `https://apac.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | AWS US | `https://aws.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | Azure US | `https://azure.auth.langchain.com/auth/v1/sso/saml/metadata` |

    3. Name ID 형식: 이메일 주소.
    4. 애플리케이션 사용자 이름: 이메일 주소.
    5. 필수 클레임: `sub`와 `email`.

2. LangSmith에서: **Settings** > **Login & Provisioning** > **SSO**로 이동해 **SAML** 옆의 **Set up**을 클릭합니다. 필요한 정보를 입력하고 제출해 SSO 로그인을 활성화합니다.

    1. `SAML metadata URL`이나 `SAML metadata XML` 중 하나를 입력합니다.
    2. `Default workspace role`과 `Default workspaces`를 선택합니다. SSO로 로그인하는 새 사용자는 선택한 역할로 지정된 워크스페이스에 추가됩니다.

        - [JIT 프로비저닝](#just-in-time-jit-provisioning)이 켜져 있으면 SSO로 로그인하는 모든 새 사용자가 이 역할을 받습니다. `Viewer`나 `Editor`처럼 대부분의 사용자에게 필요한 역할을 선택하세요.
        - 특정 사용자에게 다른 역할을 부여하려면 [SCIM](#set-up-scim-for-your-organization)이나 [SSO Groups Sync](#sso-groups-sync-alternative)로 IdP 그룹에서 역할을 배정하세요. 둘 다 [그룹 이름 규칙](#group-naming-convention)을 따르는 그룹 이름에서 역할을 읽습니다.
        - 설정한 뒤에 새 구성원의 [기본 조직 역할, 워크스페이스 역할, 워크스페이스를 변경](jit-invite-sso.md#configure-default-sso-settings)할 수 있습니다.
        - `SAML metadata URL`과 `SAML metadata XML`은 SSO 구성을 삭제하고 다시 만들지 않고도 편집할 수 있습니다. 새 메타데이터의 엔터티 ID는 현재 구성과 같아야 합니다. 암호화 키가 교체되거나 만료될 때, 또는 IdP는 그대로인데 메타데이터 URL이 바뀔 때 편집하세요.

### 처음 로그인하기

사용자가 처음 로그인하는 방법은 조직에 추가된 방식에 따라 달라집니다.

- **SCIM으로 프로비저닝되지 않은 경우**(예: JIT 프로비저닝으로 추가됨): 첫 로그인에서는 로그인 페이지의 이메일 조회로 사용자의 조직을 찾을 수 없습니다. IdP에서 LangSmith를 열거나 **Settings** > **Login & Provisioning** > **SSO**의 고유한 로그인 URL을 사용하세요.
- **SCIM으로 프로비저닝된 경우**: IdP에서 LangSmith 열기, 로그인 페이지의 이메일 조회, 고유한 로그인 URL 등 어떤 로그인 방법이든 동작합니다.

메시지가 표시되면 사용자는 LangSmith가 이메일로 보낸 링크로 이메일 주소를 확인합니다. [DNS로 확인된 도메인](#verify-email-domains-through-dns)의 사용자는 이 단계를 건너뜁니다.

### SAML 속성 매핑

!!! note

    SAML 속성 매핑은 [Cloud 전용](cloud.md) 기능입니다. [셀프 호스팅](self-hosted.md) 배포는 IdP에서 직접 SAML/OIDC 속성을 구성합니다. [OAuth2.0과 OIDC로 SSO 설정하기](self-host-sso.md)를 참고하세요.

LangSmith Cloud는 소수의 표준 SAML 속성(`email`과 `sub` 등)을 사용자의 JWT에 자동으로 전달합니다. IdP가 내보내는 그 밖의 비표준 SAML 속성(예: [SSO Groups Sync](#sso-groups-sync-alternative)용 `groups`)은 LangSmith가 읽을 수 있으려면 SAML 속성 매핑 표에 명시적으로 나열해야 합니다.

**속성 흐름(1:1):**

1. **IdP**: 구성된 이름(예: `groups`)으로 SAML 속성을 내보냅니다.
2. **SAML 속성 매핑**: SSO 제공자의 **SAML Attribute Mapping** 표에 속성 이름이 있는 경우에만 속성을 사용자의 JWT로 전달합니다. 표준 속성은 자동으로 전달되며, 비표준 속성은 명시적으로 나열하지 않으면 버려집니다.
3. **LangSmith**: 이름으로 JWT 클레임을 읽습니다(예: [SSO Groups Sync](#sso-groups-sync-alternative)의 **Groups claim field** 값).

속성 이름은 처음부터 끝까지 유지됩니다. IdP 속성 이름, SAML 속성 매핑 항목, 이를 사용하는 LangSmith 설정이 모두 같은 문자열을 사용합니다.

#### 구성

**Settings** > **Login & Provisioning** > **SSO**에서 **SAML Attribute Mapping** 섹션으로 스크롤하고, 전달할 비표준 속성마다 행을 하나씩 추가하세요.

| 열 | 설명 |
| --- | --- |
| **Attribute name** | IdP가 내보내는 SAML 속성 이름. LangSmith가 이후 단계에서 기대하는 JWT 클레임 이름과 일치해야 합니다(SSO Groups Sync의 경우 **Groups claim field** 값과 일치). |
| **Array** | 속성이 다중 값(문자열 리스트)이면 선택하세요. 스칼라(단일 값) 속성이면 선택하지 마세요. 예: `groups`는 선택하고 `full_name`은 선택하지 않습니다. |

추가 속성마다 **Add row**를 클릭한 다음 **Save**를 클릭하세요. 매핑 표가 비어 있으면 비표준 속성이 JWT로 전달되지 않습니다.

### Entra ID(Azure)

추가 정보는 Microsoft의 [문서](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/add-application-portal-setup-sso)를 참고하세요.

**1단계: 새 Entra ID 애플리케이션 통합 만들기**

1. 권한 있는 역할(예: `Global Administrator`)로 [Azure 포털](https://portal.azure.com/#home)에 로그인합니다. 왼쪽 탐색 창에서 `Entra ID` 서비스를 선택합니다.

2. **Enterprise Applications**로 이동한 다음 **All Applications**를 선택합니다.

3. **Create your own application**을 클릭합니다.

4. **Create your own application** 창에서 다음과 같이 합니다.

    1. 애플리케이션 이름(예: `LangSmith`)을 입력합니다.
    2. **Integrate any other application you don't find in the gallery (Non-gallery)**를 선택합니다.

5. **Create**를 클릭합니다.

**2단계: Entra ID 애플리케이션을 구성하고 SAML 메타데이터 얻기**

1. 만든 엔터프라이즈 애플리케이션을 엽니다.

2. 왼쪽 탐색 메뉴에서 **Manage** > **Single sign-on**을 선택합니다.

3. Single sign-on 페이지에서 **SAML**을 클릭합니다.

4. **Basic SAML Configuration**을 업데이트합니다.

    !!! note

        LangSmith 조직의 리전에 해당하는 행을 사용하세요. Entra ID를 사용한다고 해서 조직이 반드시 Azure US 리전에 있는 것은 아닙니다. Azure US URL은 `azure.smith.langchain.com`에서 LangSmith를 여는 경우에만 적용됩니다. 리전을 찾으려면 [초기 구성](#initial-configuration)을 참고하세요.

    1. `Identifier (Entity ID)`:

        | LangSmith 리전 | URL |
        | --- | --- |
        | GCP US | `https://auth.langchain.com/auth/v1/sso/saml/metadata` |
        | GCP EU | `https://eu.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | GCP APAC | `https://apac.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | AWS US | `https://aws.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | Azure US | `https://azure.auth.langchain.com/auth/v1/sso/saml/metadata` |

    2. `Reply URL (Assertion Consumer Service URL)`:

        | LangSmith 리전 | URL |
        | --- | --- |
        | GCP US | `https://auth.langchain.com/auth/v1/sso/saml/acs` |
        | GCP EU | `https://eu.auth.langchain.com/auth/v1/sso/saml/acs` |
        | GCP APAC | `https://apac.auth.langchain.com/auth/v1/sso/saml/acs` |
        | AWS US | `https://aws.auth.langchain.com/auth/v1/sso/saml/acs` |
        | Azure US | `https://azure.auth.langchain.com/auth/v1/sso/saml/acs` |

    3. `Relay State`, `Logout Url`, `Sign on URL`은 비워 둡니다.
    4. **Save**를 클릭합니다.

5. **Attributes & Claims**에서 `Unique User Identifier (Name ID)` 클레임을 `user.objectid`로, `Name identifier format`을 `Persistent`로 설정합니다. [SCIM](#set-up-scim-for-your-organization)을 설정하면 SCIM `externalId`가 이 값과 일치해야 합니다. 요구 사항은 [NameID 형식](#nameid-format)을 참고하세요.

6. **Namespace**가 `http://schemas.xmlsoap.org/ws/2005/05/identity/claims`인 다음 클레임이 있는지 확인합니다.

    1. `sub`: `user.objectid`.
    2. `emailaddress`: `user.userprincipalname` 또는 `user.mail`(후자를 사용한다면 모든 사용자의 `Contact Information` 아래 `Email` 필드가 채워져 있는지 확인하세요).

7. SAML-based Sign-on 페이지의 **SAML Certificates**에서 **App Federation Metadata URL**을 복사합니다.

**3단계: LangSmith SSO 구성 설정하기**

[초기 구성](#initial-configuration)의 `Fill in required information` 단계 안내를 따르고, 이전 단계의 메타데이터 URL을 사용하세요.

**4단계: SSO 설정 확인하기**

1. Entra ID에서 사용자/그룹에 애플리케이션을 할당합니다.

    1. **Manage** > **Users and groups**를 선택합니다.

    2. **Add user/group**을 클릭합니다.

    3. **Add Assignment** 창에서 다음과 같이 합니다.

        1. **Users** 아래에서 **None Selected**를 클릭합니다.
        2. 엔터프라이즈 애플리케이션에 할당할 사용자를 검색한 다음 **Select**를 클릭합니다.
        3. 사용자가 선택되었는지 확인하고 **Assign**을 클릭합니다.

2. 사용자가 **Settings** > **Login & Provisioning** > **SSO**의 고유한 로그인 URL로 로그인하게 하거나, **Manage** > **Single sign-on**으로 이동해 **Test single sign-on with (application name)**을 선택합니다.

### Google

추가 정보는 Google의 [문서](https://support.google.com/a/answer/6087519)를 참고하세요.

**1단계: Google Workspace SAML 애플리케이션을 만들고 구성하기**

1. 적절한 권한이 있는 관리자 계정으로 로그인되어 있는지 확인합니다.

2. 관리 콘솔에서 **Menu** -> **Apps** -> **Web and mobile apps**로 이동합니다.

3. **Add App**을 클릭한 다음 **Add custom SAML app**을 클릭합니다.

4. 앱 이름을 입력하고, 필요하면 아이콘을 업로드합니다. **Continue**를 클릭합니다.

5. Google Identity Provider 세부 정보 페이지에서 **IDP metadata**를 내려받아 2단계를 위해 저장합니다. **Continue**를 클릭합니다.

6. `Service Provider Details` 창에서 다음을 입력합니다.

    1. `ACS URL`:

        | LangSmith 리전 | URL |
        | --- | --- |
        | GCP US | `https://auth.langchain.com/auth/v1/sso/saml/acs` |
        | GCP EU | `https://eu.auth.langchain.com/auth/v1/sso/saml/acs` |
        | GCP APAC | `https://apac.auth.langchain.com/auth/v1/sso/saml/acs` |
        | AWS US | `https://aws.auth.langchain.com/auth/v1/sso/saml/acs` |
        | Azure US | `https://azure.auth.langchain.com/auth/v1/sso/saml/acs` |

    2. `Entity ID`:

        | LangSmith 리전 | URL |
        | --- | --- |
        | GCP US | `https://auth.langchain.com/auth/v1/sso/saml/metadata` |
        | GCP EU | `https://eu.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | GCP APAC | `https://apac.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | AWS US | `https://aws.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | Azure US | `https://azure.auth.langchain.com/auth/v1/sso/saml/metadata` |

    3. `Start URL`과 `Signed response` 상자는 비워 둡니다.
    4. `Name ID` 형식을 `EMAIL`로 설정하고 `Name ID`는 기본값(`Basic Information > Primary email`)으로 둡니다.
    5. `Continue`를 클릭합니다.

7. `Add mapping`을 사용해 필수 클레임이 있는지 확인합니다.

    1. `Basic Information > Primary email` -> `email`

**2단계: LangSmith SSO 구성 설정하기**

[초기 구성](#initial-configuration)의 `Fill in required information` 단계 안내를 따르고, 이전 단계의 `IDP metadata`를 메타데이터 XML로 사용하세요.

**3단계: Google에서 SAML 앱 켜기**

1. `Menu -> Apps -> Web and mobile apps`에서 SAML 앱을 선택합니다.

2. `User access`를 클릭합니다.

3. 서비스를 켭니다.

    1. 조직의 모든 사람에게 서비스를 켜려면 `On for everyone`을 클릭한 다음 `Save`를 클릭합니다.

    2. 조직 단위에 서비스를 켜려면 다음과 같이 합니다.

        1. 왼쪽에서 조직 단위를 선택한 다음 `On`을 선택합니다.
        2. Service status가 `Inherited`로 설정되어 있고 상위 설정이 바뀌더라도 업데이트한 설정을 유지하려면 `Override`를 클릭합니다.
        3. Service status가 `Overridden`으로 설정되어 있으면, 상위 항목과 같은 설정으로 되돌리려면 `Inherit`를 클릭하고, 상위 설정이 바뀌더라도 새 설정을 유지하려면 `Save`를 클릭합니다.

    3. 조직 단위 전체 또는 일부에 걸친 사용자 집합에 서비스를 켜려면 액세스 그룹을 선택합니다. 자세한 내용은 [그룹을 사용해 서비스 접근 사용자 지정하기](https://support.google.com/a/answer/9050643)를 참고하세요.

4. 사용자가 LangSmith에 로그인할 때 사용하는 이메일 주소가 Google 도메인에 로그인할 때 사용하는 이메일 주소와 일치하는지 확인합니다.

**4단계: SSO 설정 확인하기**

접근 권한이 있는 사용자가 **Settings** > **Login & Provisioning** > **SSO**의 고유한 로그인 URL로 로그인하게 하거나, Google의 SAML 애플리케이션 페이지로 이동해 **TEST SAML LOGIN**을 클릭하세요.

### Okta

#### 지원 기능

- IdP에서 시작하는 SSO(싱글 사인온)
- SP에서 시작하는 SSO
- JIT(Just-In-Time) 프로비저닝
- SSO만 사용하도록 강제

#### 구성 단계

추가 정보는 Okta의 [문서](https://help.okta.com/en-us/content/topics/apps/apps_app_integration_wizard_saml.htm)를 참고하세요.

**1단계: Okta SAML 애플리케이션을 만들고 구성하기**

!!! note

    LangSmith 조직의 리전에 해당하는 URL을 사용하세요. 리전을 찾으려면 [초기 구성](#initial-configuration)을 참고하세요.

**Okta Integration Network 사용(권장)**

1. [Okta](https://login.okta.com/)에 로그인합니다.
1. 오른쪽 위 모서리에서 Admin을 선택합니다. Admin 영역에서는 이 버튼이 보이지 않습니다.
1. `Browse App Integration Catalog`를 선택합니다.
1. LangSmith 애플리케이션을 찾아 선택합니다.
1. 애플리케이션 개요 페이지에서 Add Integration을 선택합니다.
1. `ApiUrlBase`는 비워 둡니다.
1. `AuthHost`를 입력합니다.

    | LangSmith 리전 | 호스트 |
    | --- | --- |
    | GCP US | `auth.langchain.com` |
    | GCP EU | `eu.auth.langchain.com` |
    | GCP APAC | `apac.auth.langchain.com` |
    | AWS US | `aws.auth.langchain.com` |
    | Azure US | `azure.auth.langchain.com` |

1. (선택 사항, [SCIM](#set-up-scim-for-your-organization)도 사용할 계획인 경우) `LangSmithUrl`을 입력합니다.

    | LangSmith 리전 | 호스트 |
    | --- | --- |
    | GCP US | `api.smith.langchain.com` |
    | GCP EU | `eu.api.smith.langchain.com` |
    | GCP APAC | `apac.api.smith.langchain.com` |
    | AWS US | `aws.api.smith.langchain.com` |
    | Azure US | `azure.api.smith.langchain.com` |

1. Application Visibility에서 상자를 선택하지 않은 상태로 둡니다.
1. Next를 선택합니다.
1. `SAML 2.0`을 선택합니다.
1. `Sign-On Options`를 입력합니다.

    - `Application username format`: `Email`
    - `Update application username on`: `Create and update`

1. 다음 단계에서 사용할 **Metadata URL**을 **Sign On Options** 페이지에서 복사합니다.

**사용자 지정 앱 통합 사용**

!!! note

    SCIM은 사용자 지정 앱 통합에서도 동작하지만 [Okta Integration Network 앱](#user-management)을 권장합니다. SCIM 설정은 [사용자 지정 SAML 앱으로 SCIM 구성하기](#user-management)를 참고하세요.

1. 관리자로 Okta에 로그인하고 **Okta Admin console**로 이동합니다.

2. **Applications** > **Applications**에서 **Create App Integration**을 클릭합니다.

3. **SAML 2.0**을 선택합니다.

4. `App name`(예: `LangSmith`)을 입력하고, 필요하면 **App logo**를 추가한 다음 **Next**를 클릭합니다.

5. **Configure SAML** 페이지에 다음 정보를 입력합니다.

    1. `Single sign-on URL`(`ACS URL`). `Use this for Recipient URL and Destination URL`은 선택한 상태로 둡니다.

        | LangSmith 리전 | URL |
        | --- | --- |
        | GCP US | `https://auth.langchain.com/auth/v1/sso/saml/acs` |
        | GCP EU | `https://eu.auth.langchain.com/auth/v1/sso/saml/acs` |
        | GCP APAC | `https://apac.auth.langchain.com/auth/v1/sso/saml/acs` |
        | AWS US | `https://aws.auth.langchain.com/auth/v1/sso/saml/acs` |
        | Azure US | `https://azure.auth.langchain.com/auth/v1/sso/saml/acs` |

    2. `Audience URI (SP Entity ID)`:

        | LangSmith 리전 | URL |
        | --- | --- |
        | GCP US | `https://auth.langchain.com/auth/v1/sso/saml/metadata` |
        | GCP EU | `https://eu.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | GCP APAC | `https://apac.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | AWS US | `https://aws.auth.langchain.com/auth/v1/sso/saml/metadata` |
        | Azure US | `https://azure.auth.langchain.com/auth/v1/sso/saml/metadata` |

    3. `Name ID format`: **Persistent**.
    4. `Application username`: `email`.
    5. 나머지 필드는 비워 두거나 기본값으로 둡니다.
    6. **Next**를 클릭합니다.

6. **Finish**를 클릭합니다.

7. 다음 단계에서 사용할 **Metadata URL**을 **Sign On** 페이지에서 복사합니다.

**2단계: LangSmith SSO 구성 설정하기**

[초기 구성](#initial-configuration)의 **Fill in required information** 단계 안내를 따르고, 이전 단계의 메타데이터 URL을 사용하세요.

**3단계: Okta에서 LangSmith에 사용자 할당하기**

1. **Applications** > **Applications**에서 1단계에서 만든 SAML 애플리케이션을 선택합니다.
2. **Assignments** 탭에서 **Assign**을 클릭한 다음 **Assign to People** 또는 **Assign to Groups**를 클릭합니다.
3. 원하는 항목을 선택한 다음 **Assign**과 **Done**을 클릭합니다.

**4단계: SSO 설정 확인하기**

접근 권한이 있는 사용자가 **Settings** > **Login & Provisioning** > **SSO**의 고유한 로그인 URL로 로그인하게 하거나, 사용자가 Okta 대시보드에서 애플리케이션을 선택하게 하세요.

#### SP 시작 SSO

서비스 제공자에서 시작하는 SSO가 구성되면 사용자는 고유한 로그인 URL로 로그인할 수 있습니다. 이 URL은 LangSmith UI의 **Settings** > **Login & Provisioning** > **SSO**에서 찾을 수 있습니다.

로그인 후 사용자를 특정 페이지로 보내려면 로그인 URL에 URL 인코딩된 `redirect_to` 경로를 추가하세요.

```text
https://smith.langchain.com/sso/login/<slug>?redirect_to=%2Fo%2F<organization-id>%2Fprojects%2Fp%2F<project-id>%2Fr%2F<run-id>
```

값은 `/`로 시작하는, 같은 호스트의 경로로 디코딩되어야 합니다. 위 예제에서는 `/o/<organization-id>/projects/p/<project-id>/r/<run-id>`로 디코딩되므로 사용자가 그 실행으로 이동합니다. 다른 호스트를 가리키는 값은 거부되며, 사용자는 대신 LangSmith 홈 페이지로 이동합니다.

경로를 인코딩하세요. 자체 쿼리 문자열이나 프래그먼트가 포함된 인코딩되지 않은 경로는 첫 `&`나 `#`에서 잘려 사용자가 불완전한 목적지로 이동하게 됩니다.

!!! note

    대부분의 링크에는 이 매개변수가 필요하지 않습니다. LangSmith URL을 직접 열고 회사 이메일로 **SSO**를 통해 로그인하면 이미 그 페이지로 돌아갑니다. 스크립트로 생성한 링크나 모두 같은 ID 제공자로 로그인하는 사용자와 공유하는 링크처럼, 링크 자체가 SAML 로그인을 시작해야 할 때 `redirect_to`를 사용하세요.

## 조직의 OIDC SSO 설정하기

[BYOC](byoc.md) 조직을 포함한 LangSmith Cloud는 [SAML SSO](#set-up-saml-sso-for-your-organization)의 대안으로 OpenID Connect(OIDC)를 사용한 싱글 사인온을 지원합니다. 각 조직은 Okta나 Microsoft Entra ID 같은 자체 OIDC ID 제공자(IdP)를 연결합니다. 조직은 OIDC 구성 하나와 SAML 구성 하나를 동시에 가질 수 있습니다. 구성원의 접근을 막지 않고 [둘 사이를 전환](#switch-between-saml-and-oidc-sso)할 수 있습니다.

!!! note

    OIDC SSO는 [Enterprise 플랜](https://www.langchain.com/pricing-langsmith)의 조직이 요청하면 사용할 수 있습니다. 요청하려면 [LangChain 지원팀](https://support.langchain.com)에 문의하세요.

### 사전 준비 사항

- IdP가 클라이언트 시크릿을 사용하는 OIDC 인가 코드 흐름을 지원하고, 디스커버리 문서와 서명 키를 게시하고, 각 사용자의 이메일 주소를 반환해야 합니다.
- [`Organization Admins`](https://docs.langchain.com/langsmith/organization-workspace-operations#sso-and-authentication)와 [`Organization Operators`](rbac.md#organization-operator)만 OIDC SSO를 구성할 수 있습니다.

### OIDC SSO 요청하기

조직 ID와 사용자가 로그인할 때 사용하는 이메일 도메인(예: `example.com`)을 준비해 [LangChain 지원팀](https://support.langchain.com)에 문의하세요. LangSmith는 정확히 일치하는 신뢰할 수 있는 이메일 도메인에서만 OIDC 로그인을 허용합니다. 지원팀이 조직에 도메인을 추가하거나 직접 [DNS로 도메인을 확인](#verify-email-domains-through-dns)하면 도메인이 신뢰됩니다. 지원팀이 OIDC SSO를 활성화하면 **Settings** > **Login & Provisioning** > **SSO**에 OIDC 양식이 표시되고 신뢰할 수 있는 이메일 도메인이 나열됩니다.

### 초기 구성

1. IdP에서: 인가 코드 흐름을 사용하는 OIDC 웹 애플리케이션으로 LangSmith를 등록합니다. 스코프는 `openid`와 `email`로, 리디렉션 URI는 해당 리전의 값으로 지정합니다.

    | LangSmith 리전 | URL |
    | --- | --- |
    | GCP US | `https://api.smith.langchain.com/oauth/oidc-sso/callback` |
    | GCP EU | `https://eu.api.smith.langchain.com/oauth/oidc-sso/callback` |
    | GCP APAC | `https://apac.api.smith.langchain.com/oauth/oidc-sso/callback` |
    | AWS US | `https://aws.api.smith.langchain.com/oauth/oidc-sso/callback` |
    | Azure US | `https://azure.api.smith.langchain.com/oauth/oidc-sso/callback` |

    LangSmith는 로그아웃 리디렉션 URI를 사용하지 않습니다.

2. LangSmith에서: **Settings** > **Login & Provisioning** > **SSO**로 이동합니다. 조직에 이미 SAML SSO가 있으면 **OIDC** 탭을 선택하세요. IdP의 `Issuer URL`, `Client ID`, `Client secret`을 입력합니다. 새 사용자의 `Default workspace role`과 `Default workspaces`를 선택한 다음 저장합니다.

    - `Scopes`는 선택 사항이며 기본값은 `openid email`입니다. LangSmith는 항상 `openid`를 추가합니다. IdP가 사용자의 이메일을 반환하지 않으면 로그인이 실패합니다.
    - LangSmith는 클라이언트 시크릿을 다시 표시하지 않습니다. 교체하려면 새 시크릿을 입력하고 저장하세요.
    - 발급자 URL과 클라이언트 ID는 저장한 뒤에 변경할 수 없습니다. 다른 IdP 애플리케이션을 사용하려면 구성을 삭제하고 새로 설정하세요.
    - 설정한 뒤에 새 구성원의 [기본 조직 역할, 워크스페이스 역할, 워크스페이스를 변경](jit-invite-sso.md#configure-default-sso-settings)할 수 있습니다.

3. 페이지에 표시된 `Redirect URI`가 IdP에 등록한 것과 일치하는지 확인합니다.

### 기존 계정 연결하기

**Link to Existing Accounts**는 OIDC SSO 설정의 **Access** 섹션에 있는 토글입니다. 이메일과 비밀번호, Google, SAML SSO 등으로 이미 LangSmith 계정이 있는 이메일로 누군가 처음 OIDC 로그인을 할 때 어떻게 처리할지 제어합니다.

- **켜짐**: OIDC 로그인이 그 계정에 연결되고 LangSmith가 계정 소유자에게 알립니다.
- **꺼짐**(기본값): 로그인이 실패합니다.

신뢰할 수 있는 이메일 도메인의 모든 이메일에 대해 IdP가 권한 있는 출처인 경우에만 켜세요. SAML SSO에서 전환하려면 이 설정이 필요합니다.

### DNS로 이메일 도메인 확인하기

DNS 도메인 확인을 사용하면 DNS TXT 레코드를 게시해 조직이 이메일 도메인을 소유하고 있음을 증명할 수 있습니다. 그러면 지원팀에 요청하지 않아도 OIDC SSO가 그 도메인을 신뢰합니다. 같은 설정이 [SAML SSO](#set-up-saml-sso-for-your-organization)에도 적용되며, 확인된 도메인의 사용자는 이메일 확인 단계를 건너뜁니다.

도메인을 확인하려면 다음과 같이 하세요.

1. **Settings** > **Login & Provisioning** > **SSO**로 이동해 **OIDC** 또는 **SAML** 탭을 선택합니다.
2. **DNS Domain Verification**에서 **Edit**를 선택합니다.
3. **Trust Verified Domains**를 켜고 각 이메일 도메인을 추가한 다음 **Save**를 선택합니다. LangSmith가 새 도메인마다 TXT 레코드를 생성합니다.
4. DNS 제공자에서 각 도메인에 표시된 **TXT name**과 **TXT value**로 TXT 레코드를 게시합니다. 확인된 뒤에도 레코드를 계속 게시해 두세요.

LangSmith는 그 도메인의 사용자가 로그인할 때 레코드를 확인하고, 성공한 확인을 하루 동안 유지합니다. 그 뒤에는 다음 로그인에서 레코드를 다시 확인합니다. 레코드가 없거나 조회가 실패하면 LangSmith는 OIDC 로그인을 거부하고, SAML 사용자는 대신 이메일 주소를 확인해야 합니다. 확인된 도메인은 **OIDC** 탭에 **DNS-verified domains**로 표시됩니다.

- 각 도메인은 정확히 일치해야 합니다. 상위 도메인을 확인해도 하위 도메인은 포함되지 않습니다.
- **Trust Verified Domains**를 끄거나 도메인을 제거하면 LangSmith가 곧바로 그 도메인을 신뢰하지 않습니다. 지원팀이 추가한 도메인이 아니라면 이후 그 도메인의 OIDC 로그인을 거부합니다. 조직에서 구성원을 제거하거나 이미 완료된 SAML 이메일 확인을 취소하지는 않습니다.
- 지원팀이 조직에 추가한 도메인은 DNS 확인 없이 계속 신뢰됩니다.

### 로그인하기

사용자는 **SSO** 설정 페이지에 표시된 `https://smith.langchain.com/sso/login/<slug>` 형식의 SSO 로그인 URL로 로그인합니다. 첫 OIDC 로그인 이후에는 로그인 페이지에서 **SSO**를 선택하고 회사 이메일을 입력할 수도 있습니다.

### 사용자 추가하기

OIDC SSO는 SAML SSO와 같은 방식으로 JIT 프로비저닝, 초대, [SSO Groups Sync](#sso-groups-sync-alternative), [SCIM](#set-up-scim-for-your-organization)을 지원합니다. [SSO 조직의 사용자 접근 관리하기](jit-invite-sso.md)를 참고하세요.

조직에 SSO를 필수로 지정하려면 테스트 사용자가 성공적으로 로그인한 뒤 **SSO-Only Login**을 켜세요. 켜려면 SSO로 로그인되어 있어야 합니다.

### SAML SSO와 OIDC SSO 사이에서 전환하기

SAML SSO를 사용하는 조직은 구성원이 접근 권한을 잃지 않고 OIDC SSO로 옮길 수 있습니다. SAML 구성을 삭제할 때까지 SAML 로그인이 계속 동작합니다.

SAML에서 OIDC로 전환하려면 다음과 같이 하세요.

1. [OIDC SSO를 요청](#request-oidc-sso)한 다음, [**Link to Existing Accounts**](#link-existing-accounts) 토글을 켠 상태로 **OIDC** 탭에서 설정합니다.
2. **Sign-in protocol**에서 OIDC 테스트 로그인 URL을 시크릿 창에서 열고 로그인합니다.
3. **OIDC**를 선택한 다음 **Switch to OIDC**를 선택합니다. 이제 SSO 로그인 URL, 로그인 페이지의 **SSO** 옵션, 새 초대가 OIDC를 사용합니다. 전환하려면 신뢰할 수 있는 이메일 도메인이 하나 이상 필요합니다. 지원팀이 추가한 도메인이거나, 전환할 때 TXT 레코드가 게시되어 있는 [DNS로 확인된 도메인](#verify-email-domains-through-dns)이어야 합니다.
4. 구성원에게 OIDC로 한 번 로그인하도록 요청합니다. **SAML** 탭에는 아직 로그인하지 않은 구성원이 나열됩니다.
5. SAML 구성을 삭제합니다. OIDC로 로그인하지 않은 활성 구성원이 있으면 LangSmith가 삭제를 차단합니다. 그 구성원이 로그인하게 하거나, 더 이상 접근이 필요 없는 구성원을 제거하세요.

두 구성이 모두 있는 동안에는 같은 방법으로 SAML로 다시 전환할 수 있습니다. 조직이 OIDC를 사용하면서 아직 SAML 구성을 가지고 있는 동안에는 **Link to Existing Accounts**를 끌 수 없습니다.

조직이 SCIM을 사용한다면, 전환할 때 각 구성원의 SSO 로그인이 새 프로토콜로 복사되므로 SCIM이 같은 사용자를 계속 관리합니다.

### OIDC 구성 삭제하기

구성을 삭제하면 구성원의 OIDC 로그인이 제거됩니다. 구성원은 조직에 대한 접근 권한을 유지하며 다른 방법으로 로그인할 수 있습니다. SSO로 로그인한 상태에서는 SSO 구성을 삭제할 수 없고, **SSO-Only Login**이 켜져 있는 동안에는 마지막 구성을 삭제할 수 없습니다.

### OIDC 로그인 문제 해결하기

| 메시지 또는 증상 | 확인할 사항 |
| --- | --- |
| IdP가 리디렉션을 거부함 | IdP의 리디렉션 URI가 **SSO** 설정 페이지의 값과 일치하는지 확인하세요. |
| "Your email domain isn't allowed for this organization's SSO." | 지원팀이 사용자의 이메일 도메인을 추가했는지, 또는 도메인이 [DNS로 확인](#verify-email-domains-through-dns)되었고 TXT 레코드가 여전히 게시되어 있는지 확인하세요. |
| "An account with your email already exists, and this organization's SSO isn't set up to link to it." | **Link to Existing Accounts**가 켜져 있는지 확인하세요. |
| "You aren't an active member of this organization." | JIT 프로비저닝이 켜져 있는지, 또는 사용자에게 초대가 있는지 확인하세요. |
| "You are not a member of any authorized groups for this organization." | 사용자의 그룹이 [이름 규칙](#group-naming-convention)을 따르는지, 또는 SSO Groups Sync [로그인 게이트](#behavior)가 꺼져 있는지 확인하세요. |

다른 문제는 [LangChain 지원팀](https://support.langchain.com)에 문의하세요.

## 도메인 로그인 정책

LangSmith Cloud에서 도메인 로그인 정책은 정책이 적용되는 [DNS로 확인된 도메인](#verify-email-domains-through-dns)의 이메일 주소를 사용하는 비SSO 로그인을 제어합니다. **SSO-Only Login**과 달리 단일 조직에 대한 접근이 아니라 이메일 도메인에 적용됩니다. 하위 도메인이 아니라 정확한 도메인과 일치합니다.

- **`require_sso`**: LangSmith가 비밀번호, Google, GitHub 로그인을 거부하고 사용자를 조직의 SSO 로그인으로 안내합니다. 이 정책에는 SSO 로그인 URL과 LangSmith의 적격 SSO 제공자가 필요합니다. 그 구성이 없으면 정책은 비SSO 로그인을 거부하지 않습니다. ID 제공자의 장애로는 이 대체 동작이 일어나지 않습니다.
- **`block`**: LangSmith가 같은 로그인 방법을 거부하고 조직이 구성한 메시지를 표시합니다. 이 정책에는 차단 메시지가 필요합니다.

정책은 정책이 적용되었을 때나 도메인 목록이 마지막으로 저장되었을 때 DNS로 확인된 상태였던 도메인에 적용됩니다. 적용 범위는 이후의 DNS 변경을 따르지 않습니다.

- 나중에 TXT 레코드를 게시한 도메인은 정책을 다시 적용할 때까지 포함되지 않습니다.
- 포함된 도메인은 TXT 레코드를 제거해도 계속 포함됩니다.

**DNS Domain Verification** 편집기에서는 정책을 선택할 수 없지만, 여기서 변경한 내용은 적용 범위에 영향을 줍니다. 그곳에서 도메인을 제거하면 그 도메인에 대한 정책이 종료됩니다. TXT 레코드가 이미 확인되는 도메인을 추가하면 정책이 적용됩니다.

두 정책 모두 SSO 로그인을 차단하거나 API 키 또는 개인 액세스 토큰(PAT) 인증을 변경하지 않습니다. **Trust Verified Domains**를 꺼도 도메인 로그인 정책은 꺼지지 않습니다. `require_sso`를 적용하기 전에 별도의 브라우저 세션에서 SSO 로그인을 테스트하세요. 도메인 로그인 정책을 구성하거나 제거하는 데 도움이 필요하면 [LangChain 지원팀](https://support.langchain.com)에 문의하세요.

## 조직의 SCIM 설정하기

!!! note

    [SSO Groups Sync](#sso-groups-sync-alternative)는 IdP가 그룹을 푸시할 필요가 없는 SCIM의 대안입니다. 로그인할 때마다 SSO 토큰에서 그룹 구성원 자격을 읽으며 같은 그룹 이름 규칙을 사용합니다.

SCIM(System for Cross-domain Identity Management)은 사용자 프로비저닝을 자동화할 수 있는 개방형 표준입니다. SCIM을 사용하면 LangSmith [조직과 워크스페이스](administration-overview.md)에서 사용자를 자동으로 프로비저닝하고 프로비저닝을 해제해, 사용자 접근을 조직의 ID 제공자와 동기화된 상태로 유지할 수 있습니다.

!!! note

    SCIM은 [Enterprise 플랜](https://www.langchain.com/pricing)의 조직에서 사용할 수 있습니다. 자세한 내용은 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

    SCIM은 Helm 차트 버전 0.10.41(애플리케이션 버전 0.10.108) 이상에서 사용할 수 있습니다.

    SCIM 지원은 API 전용입니다(아래 안내 참고).

SCIM을 사용하면 사용자를 수동으로 관리할 필요가 없고 사용자 접근이 항상 조직의 ID 시스템과 맞게 최신 상태로 유지됩니다. 이를 통해 다음이 가능합니다.

- **자동화된 사용자 관리**: IdP에서의 상태에 따라 사용자가 LangSmith에 자동으로 추가, 업데이트, 제거됩니다.
- **관리 부담 감소**: 여러 시스템에서 사용자 접근을 수동으로 관리할 필요가 없습니다.
- **보안 향상**: 조직을 떠나는 사용자는 LangSmith에서 자동으로 프로비저닝이 해제됩니다.
- **일관된 접근 제어**: 사용자 속성과 그룹 구성원 자격이 시스템 사이에 동기화됩니다.
- **팀 접근 제어 확장**: 워크스페이스와 사용자 지정 역할이 많은 대규모 팀을 효율적으로 관리합니다.
- **역할 배정**: 사용자 그룹에 특정 [조직 역할](rbac.md#organization-roles)과 [워크스페이스 역할](rbac.md#workspace-roles)을 선택합니다.

### 사전 준비 사항

- 조직이 Enterprise 플랜이어야 합니다.
- ID 제공자(IdP)가 SCIM 2.0을 지원해야 합니다.
- [Organization Admin](administration-overview.md#organization-roles)만 SCIM을 구성할 수 있습니다.
- Cloud 고객: 조직에서 [SAML SSO](#set-up-saml-sso-for-your-organization)나 [OIDC SSO](#set-up-oidc-sso-for-your-organization)를 구성할 수 있어야 합니다.
- 셀프 호스팅 고객: [클라이언트 시크릿을 사용하는 OAuth](self-host-sso.md) 인증 모드가 활성화되어 있어야 합니다.
- 셀프 호스팅 고객은 ID 제공자에서 LangSmith로 가는 네트워크 트래픽을 허용해야 합니다.

    - Microsoft Entra ID는 연결을 제공하기 위해 IP 범위 허용 목록이나 에이전트 기반 솔루션을 지원합니다.
        ([자세한 내용](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/use-scim-to-provision-users-and-groups#ip-ranges)).
    - Okta는 연결을 제공하기 위해 IP나 도메인 허용 목록([자세한 내용](https://help.okta.com/en-us/content/topics/security/ip-address-allow-listing.htm))
        또는 에이전트 기반 솔루션([자세한 내용](https://help.okta.com/en-us/content/topics/provisioning/opp/opp-main.htm))을 지원합니다.

!!! note

    SCIM 연결에는 일반적으로 HTTP/1.1 이상이 필요합니다. 클라이언트가 HTTP/1.0을 사용하면 `426 Upgrade Required` 오류가 발생할 수 있습니다.

### 속성과 매핑

LangSmith는 이름을 기준으로 그룹을 접근 권한에 매핑합니다.

- **이름 규칙**: 그룹 이름에 조직 역할과, 선택적으로 워크스페이스 및 워크스페이스 역할을 담습니다. [그룹 이름 규칙](#group-naming-convention)을 참고하세요.
- **사용자 그룹**: 그룹 이름이 [사용자 그룹](user-groups.md#sync-user-group-members-from-your-identity-provider)의 **IdP group** 필드와 일치하며, 이름 규칙을 따를 필요가 없습니다. LangSmith가 그 그룹에서 사용자 그룹의 구성원을 동기화합니다. [동기화 동작](user-groups.md#sync-behavior)을 참고하세요.

#### 그룹 이름 규칙

!!! warning

    SCIM을 통한 그룹 이름 변경은 지원되지 **않습니다**. 그룹 이름은 LangSmith의 역할 이름 및/또는 워크스페이스 이름과 일치해야 하므로 영구적입니다.

셀프 호스팅 LangSmith에서 [사용자 지정 조직 역할의 버전 요구 사항](rbac.md#custom-roles)은 SCIM과 SSO 그룹 동기화 모두에 적용됩니다.

그룹 이름은 LangSmith에 어떤 조직 역할을 부여할지, 그리고 선택적으로 어느 워크스페이스에 어떤 워크스페이스 역할을 부여할지 알려 줍니다. 그룹 이름은 다음 형식을 사용합니다.

| 그룹 유형 | 형식 | 부여 내용 |
| --- | --- | --- |
| Organization Admin | `<prefix>Organization Admin` 또는 `<prefix>Organization Admins` | `Organization Admin`과 모든 워크스페이스의 `Admin` |
| 워크스페이스 | `<prefix><org_role><separator><workspace><separator><workspace_role>` | 조직 역할과 지정된 워크스페이스의 워크스페이스 역할 |
| 사용자 지정 조직 역할 | `LS<separator><custom_org_role>` | 워크스페이스 접근 권한이 없는 사용자 지정 조직 역할 |
| 사용자 지정 조직 역할과 워크스페이스 | `LS<separator><custom_org_role><separator><workspace><separator><workspace_role>` | 사용자 지정 조직 역할과 지정된 워크스페이스의 워크스페이스 역할 |

형식의 각 부분은 다음과 같이 동작합니다.

- **`<prefix>`**(기본 제공 역할에서는 선택 사항): `LS:`나 `Groups-`처럼 기본 제공 조직 역할 이름 앞에 오는 임의의 텍스트입니다. 사용자 지정 조직 역할은 대신 `LS` 뒤에 구분자를 사용합니다.
- **`<org_role>`**: `Organization User` 같은 기본 제공 조직 역할 이름입니다. 기본 제공 이름에서는 공백을 생략할 수 있으므로 `OrganizationUser`는 `Organization User`와 일치합니다.
- **`<custom_org_role>`**: 기존 사용자 지정 조직 역할의 표시 이름입니다. 사용자 지정 이름은 대소문자를 구분하지 않고 일치하며, 앞뒤 공백은 무시하고 내부 공백은 유지합니다. 기본 제공 조직 역할과 달리 사용자 지정 조직 역할에는 구성된 구분자가 뒤따르는 `LS` 접두사가 필요합니다. 그룹을 프로비저닝하기 전에 LangSmith에서 역할을 만드세요.
- **`<separator>`**: 기본값은 콜론(`:`)입니다. 조직에 [사용자 지정 구분자를 구성](#configure-custom-separator)할 수 있습니다.
- **`<workspace>`**: LangSmith에 표시되는 워크스페이스 이름입니다. 여기서 공백은 리터럴 문자이므로 `ProdTeam`은 `Prod Team`과 일치하지 않습니다. 구분자가 `-`인데 이름이 `my-team`인 경우처럼 워크스페이스 이름에 구분자가 포함되어 있으면, LangSmith는 유효한 워크스페이스와 역할을 찾기 위해 가능한 모든 분할을 시도합니다.
- **`<workspace_role>`**: 워크스페이스 역할 이름으로, `Admin`, `Editor`, `Viewer` 또는 [사용자 지정 역할](rbac.md#custom-roles)의 이름입니다. 일치 여부는 대소문자를 무시하지만 여기서도 공백은 리터럴 문자입니다. `Workspace Editor` 같은 전체 UI 레이블은 일치하지 않습니다. SCIM에서는 역할 이름이 일치하지 않는 그룹을 LangSmith가 거부하고, IdP가 그 그룹의 프로비저닝 오류를 보고합니다. [SSO Groups Sync](#sso-groups-sync-alternative)에서는 LangSmith가 그 그룹을 건너뛰고 오류를 보고하지 않습니다.

!!! tip

    [그룹 이름 생성기](https://enterprise-hub.langchain.com/tools/role-provisioning)를 사용해 워크스페이스와 역할에 맞는 올바른 형식의 그룹 이름을 만드세요.

이름 규칙 없이 IdP 그룹에서 워크스페이스 역할을 부여하려면 [사용자 그룹으로 마이그레이션하기](https://docs.langchain.com/langsmith/migrate-to-user-groups)를 참고하세요.

다음 예제는 별도로 언급하지 않는 한 기본 콜론 구분자를 사용합니다.

| 그룹 이름 | 결과 |
| --- | --- |
| `LS:Organization Admins` | Organization Admin |
| `LS:OrganizationAdmins` | Organization Admin, 공백 생략 |
| `Groups-Organization Admins` | Organization Admin, `Groups-` 접두사 사용 |
| `Organization Admin` | Organization Admin, 접두사 없음 |
| `LS:Organization User:Production:Admin` | `Production` 워크스페이스의 `Admin` |
| `LS:OrganizationUser:Production:Editor` | `Production`의 `Editor`, 조직 역할에서 공백 생략 |
| `LS:Organization User:Engineering:Viewer` | `Engineering` 워크스페이스의 `Viewer` |
| `LS:Organization User:Production:Annotators` | `Production`의 사용자 지정 역할 `Annotators` |
| `LS-Organization User-Production-Admin` | `Production`의 `Admin`, 구분자를 `-`로 설정 |
| `Organization User-Engineering-Viewer` | `Engineering`의 `Viewer`, 구분자를 `-`로 설정하고 접두사 없음 |

#### 사용자 지정 구분자 구성하기

SSO Groups Sync도 사용하는 SCIM 그룹 이름 구분자는 LangSmith UI에 설정이 없습니다. 조직의 구분자를 변경하려면 `PATCH /api/v1/orgs/current/info` [엔드포인트](https://docs.langchain.com/langsmith/smith-api/orgs/update-current-organization-info)를 사용하세요. 리전별 SaaS 배포에서는 리전 호스트(`eu.api.smith.langchain.com`, `apac.api.smith.langchain.com`, `aws.api.smith.langchain.com`)의 같은 경로로 요청을 보내세요.

```bash
curl -X PATCH $LANGCHAIN_ENDPOINT/api/v1/orgs/current/info \
  -H "X-Api-Key: $LANGCHAIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"scim_group_name_separator": "-"}'
```

구분자는 단일 문자여야 하며 `:`(콜론), `-`(하이픈), `_`(밑줄), ` `(공백), `&`(앰퍼샌드) 중 하나여야 합니다. 기본값은 `:`(콜론)입니다.

!!! note

    구분자를 변경해도 기존 SCIM 그룹의 이름은 바뀌지 않습니다. 구분자를 변경하면 새 구분자를 사용하도록 ID 제공자의 그룹 이름도 업데이트해야 합니다.

### 매핑

구체적인 방법은 ID 제공자에 따라 다를 수 있지만, 다음 매핑은 LangSmith SCIM 통합이 지원하는 항목을 보여 줍니다.

#### 사용자 속성

| **LangSmith 앱 속성**    | **ID 제공자 속성**                       | **일치 우선순위** |
| ------------------------------ | ----------------------------------------------------- | ----------------------- |
| `userName`<sup>1</sup>         | 이메일 주소                                         |                         |
| `active`                       | `!deactivated`                                        |                         |
| `emails[type eq "work"].value` | 이메일 주소<sup>2</sup>                             |                         |
| `name.formatted`               | `displayName` 또는 `givenName + familyName`<sup>3</sup> |                         |
| `givenName`                    | `givenName`                                           |                         |
| `familyName`                   | `familyName`                                          |                         |
| `externalId`                   | `sub`<sup>4</sup>                                     | 1                       |

1. `userName`은 LangSmith에서 필수가 아닙니다.
1. 이메일 주소는 필수입니다.
1. `displayName`이 `Firstname Lastname` 형식과 일치하지 않으면 계산된 표현식을 사용하세요.
1. 불일치를 피하려면 Cloud 고객의 경우 SAML `NameID` 어설션과, 셀프 호스팅의 경우 `sub` OAuth2.0 클레임과 일치해야 합니다.

#### 그룹 속성

| **LangSmith 앱 속성** | **ID 제공자 속성** | **일치 우선순위** |
| --------------------------- | ------------------------------- | ----------------------- |
| `displayName`               | `displayName`<sup>1</sup>       | 1                       |
| `externalId`                | `objectId`                      |                         |
| `members`                   | `members`                       |                         |

1. 그룹은 [그룹 이름 규칙](#group-naming-convention) 절에 설명된 이름 규칙을 따라야 합니다.
    회사에 그룹 이름 정책이 있다면 대신 `description` ID 제공자 속성에서 매핑하고
    [그룹 이름 규칙](#group-naming-convention) 절에 따라 설명을 설정하세요.

### 프로비저닝 동작

SCIM이 실행되면 LangSmith는 다음 규칙을 적용합니다. 역할 우선순위는 그룹이 충돌할 때 사용자가 어떤 역할을 갖는지 결정합니다. 이메일 확인은 Cloud에서 새 사용자가 계정을 활성화하는 방법을 다룹니다.

#### 역할 우선순위

SCIM과 SSO Groups Sync는 조직 역할과 워크스페이스 역할을 독립적으로 결정합니다. 각 사용자는 일치하는 모든 역할의 권한을 합친 것이 아니라, 조직 역할 하나와 워크스페이스당 직접 역할 하나를 받습니다.

| 범위 | 우선순위(높은 순) |
|-------|---------------------------|
| 조직 | Organization Admin, Organization Operator, 사용자 지정 조직 역할, Organization User, Organization Viewer, Organization Restricted |
| 워크스페이스 | Workspace Admin, 사용자 지정 워크스페이스 역할, Workspace Editor, Workspace Viewer |

같은 범위에 사용자 지정 역할이 여러 개면 대소문자를 구분하지 않는 표시 이름을 A–Z 순으로 정렬하며, 동률이면 가장 낮은 역할 ID가 우선합니다. 그룹을 만든 시각은 우선순위에 영향을 주지 않습니다. Organization Admin은 여전히 모든 워크스페이스에서 Workspace Admin을 부여합니다.

사용자 지정 역할의 이름을 변경하면 다음 동기화에서 우선하는 역할이 바뀔 수 있습니다. 기존 SCIM 그룹은 역할 이름이 바뀐 뒤에도 저장된 역할 매핑을 유지합니다. SSO Groups Sync의 경우 새 역할 이름과 일치하도록 IdP 그룹 이름을 업데이트하세요.

v0.18 이전의 셀프 호스팅 LangSmith 버전에서는 대신 SCIM이 가장 최근에 만든 그룹의 사용자 지정 역할을 선택했고, SSO Groups Sync는 토큰 클레임의 그룹 순서를 사용했습니다.

!!! note

    그룹이 삭제되거나 사용자가 그룹에서 제거되면, 우선순위 규칙에 따라 남아 있는 그룹 구성원 자격을 기준으로 접근 권한이 업데이트됩니다.

    SCIM 그룹 구성원 자격은 수동으로 배정한 역할이나 JIT(Just-in-time) 프로비저닝으로 배정된 역할을 재정의합니다. 충돌을 피하려면 JIT 프로비저닝을 비활성화하는 것이 좋습니다. 자세한 내용은 [SSO 조직의 사용자 접근 관리하기](jit-invite-sso.md#scim-integration)를 참고하세요.

#### 이메일 확인

Cloud에서만, SCIM으로 새 사용자를 만들면 사용자에게 이메일이 전송됩니다.
사용자는 이 이메일의 링크를 클릭해 이메일 주소를 확인해야 합니다.
링크는 24시간 후에 만료되며, 필요하면 SCIM으로 사용자를 제거했다가 다시 추가해 재전송할 수 있습니다.

### 1단계 - SAML SSO 구성하기(Cloud 전용)

조직이 대신 [OIDC SSO](#set-up-oidc-sso-for-your-organization)를 사용한다면 먼저 OIDC SSO를 설정한 다음 [2단계](#step-2-disable-jit-provisioning)로 진행하세요. 아래의 NameID 요구 사항은 SAML에만 적용됩니다.

[SAML SSO](#set-up-saml-sso-for-your-organization) 구성에는 두 가지 시나리오가 있습니다.

1. 조직에 SAML SSO가 이미 구성되어 있다면, 이미 구성된 애플리케이션이 있고 프로비저닝만 활성화하면 되므로 애플리케이션을 처음 추가하는 단계([Okta Integration Network에서 애플리케이션 추가하기](#user-management) 또는 [새 Entra ID 애플리케이션 통합 만들기](#user-management))를 건너뛰세요.
1. SCIM과 함께 SAML SSO를 처음 구성한다면 먼저 [SAML SSO 설정하기](#set-up-saml-sso-for-your-organization)의 안내를 따른 *다음* 여기의 안내에 따라 SCIM을 활성화하세요.

#### NameID 형식

LangSmith는 SAML NameID로 사용자를 식별합니다. NameID는 SAML 응답의 필수 필드이며 대소문자를 구분하지 않습니다.

NameID는 다음 조건을 충족해야 합니다.

1. 사용자마다 고유해야 합니다.
2. 무작위로 생성한 고유 사용자 ID처럼 절대 바뀌지 않는 영구적인 값이어야 합니다.
3. 로그인을 시도할 때마다 정확히 일치해야 합니다. 사용자 입력에 의존해서는 안 됩니다.

이메일 주소와 사용자 이름은 시간이 지나면서 바뀔 가능성이 더 높고 대소문자를 구분할 수 있으므로 NameID는 이메일 주소나 사용자 이름이 아니어야 합니다.

이메일처럼 다른 형식이 필요한 필드를 사용하지 않는 한 NameID 형식은 `Persistent`여야 합니다.

### 2단계 - JIT 프로비저닝 비활성화하기

SCIM을 활성화하기 전에 자동 사용자 프로비저닝과 수동 사용자 프로비저닝이 충돌하지 않도록 [JIT(Just-in-time) 프로비저닝](jit-invite-sso.md#jit-provisioning)을 비활성화하세요.

#### Cloud에서 JIT 비활성화하기

`PATCH /orgs/current/info` [엔드포인트](https://docs.langchain.com/langsmith/smith-api/orgs/update-current-organization-info)를 사용하세요. 리전별 SaaS 배포에서는 리전 호스트(`eu.api.smith.langchain.com`, `apac.api.smith.langchain.com`, `aws.api.smith.langchain.com`)의 같은 경로로 요청을 보내세요.

```bash
curl -X PATCH $LANGCHAIN_ENDPOINT/orgs/current/info \
  -H "X-Api-Key: $LANGCHAIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"jit_provisioning_enabled": false}'
```

#### 셀프 호스팅에서 JIT 비활성화하기

LangSmith 차트 버전 **0.11.14**부터 SSO를 사용하는 셀프 호스팅 조직의 JIT 프로비저닝을 비활성화할 수 있습니다. 비활성화하려면 다음 값을 설정하세요.

```yaml
commonEnv:
  - name: SELF_HOSTED_JIT_PROVISIONING_ENABLED
    value: "false"
```

### 3단계 - SCIM 베어러 토큰 생성하기

!!! note

    셀프 호스팅 환경에서 아래의 전체 URL은 `https://langsmith.yourdomain.com/api/v1/platform/orgs/current/scim/tokens`(하위 도메인이 없는 경우, `/api/v1` 경로 접두사에 유의)나 `https://langsmith.yourdomain.com/subdomain/api/v1/platform/orgs/current/scim/tokens`(하위 도메인이 있는 경우)와 같은 형태일 수 있습니다. 자세한 내용은 [인그레스 문서](self-host-ingress.md)를 참고하세요.

조직의 SCIM 베어러 토큰을 생성하세요. IdP는 이 토큰으로 SCIM API 요청을 인증합니다. 환경 변수가 적절하게 설정되어 있는지 확인하세요. 예를 들면 다음과 같습니다.

```bash
curl -X POST $LANGCHAIN_ENDPOINT/v1/platform/orgs/current/scim/tokens \
  -H "X-Api-Key: $LANGCHAIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"description": "Your description here"}'
```

SCIM 베어러 토큰 값은 이 요청의 응답 외에서는 확인할 수 없습니다. 다음과 같은 추가 엔드포인트가 있습니다.

- `GET /v1/platform/orgs/current/scim/tokens`
- `GET /v1/platform/orgs/current/scim/tokens/{scim_token_id}`
- `PATCH /v1/platform/orgs/current/scim/tokens/{scim_token_id}`(`description` 필드만 지원됨)
- `DELETE /v1/platform/orgs/current/scim/tokens/{scim_token_id}`

### 4단계 - ID 제공자 구성하기

!!! note

    Azure Entra ID(이전 이름 Azure AD)나 Okta를 사용한다면 ID 제공자 설정에 대한 전용 안내가 있습니다([Azure Entra ID](#azure-entra-id-configuration-steps), [Okta](#okta) 참고). 위의 요구 사항과 단계는 모든 ID 제공자에 적용됩니다.

#### Azure Entra ID 구성 단계

추가 정보는 Microsoft의 [문서](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/user-provisioning)를 참고하세요.

!!! note

    셀프 호스팅 설치에서는 `oid` JWT 클레임이 `sub`로 사용됩니다.
    자세한 내용은 [이 Microsoft Learn 링크](https://learn.microsoft.com/en-us/answers/questions/5546297/how-to-link-oidc-users-with-scim)와
    [관련 구성 안내](self-host-sso.md#override-sub-claim)를 참고하세요.

**1단계: 엔터프라이즈 애플리케이션에서 SCIM 구성하기**

1. 권한 있는 역할(예: `Global Administrator`)로 [Azure 포털](https://portal.azure.com/#home)에 로그인합니다.
2. 기존 LangSmith 엔터프라이즈 애플리케이션으로 이동합니다.
3. 왼쪽 탐색 메뉴에서 **Manage** > **Provisioning**을 선택합니다.
4. **Get started**를 클릭합니다.

**2단계: 관리자 자격 증명 구성하기**

1. **Admin Credentials**에서 다음을 입력합니다.

    - **Tenant URL**:

        | LangSmith 리전 | URL |
        | --- | --- |
        | GCP US | `https://api.smith.langchain.com/scim/v2` |
        | GCP EU | `https://eu.api.smith.langchain.com/scim/v2` |
        | GCP APAC | `https://apac.api.smith.langchain.com/scim/v2` |
        | AWS US | `https://aws.api.smith.langchain.com/scim/v2` |
        | Azure US | `https://azure.api.smith.langchain.com/scim/v2` |

        - 셀프 호스팅: `<langsmith_url>/scim/v2`

    - **Secret Token**: 3단계에서 생성한 SCIM 베어러 토큰을 입력합니다.

2. **Test Connection**을 클릭해 구성을 확인합니다.

3. **Save**를 클릭합니다.

**3단계: 속성 매핑 구성하기**

`Mappings`에서 다음 속성 매핑을 구성합니다.

**사용자 속성**

**Target Object Actions**를 `Create`와 `Update`로 설정합니다(안전을 위해 처음에는 `Delete`를 비활성화한 상태로 시작).

| **LangSmith 앱 속성**    | **Microsoft Entra ID 속성**                      | **일치 우선순위** |
| :-----------------------------: | :----------------------------------------------------: | :----------------------: |
| `userName`                     | `userPrincipalName`                                   |                         |
| `active`                       | `Not([IsSoftDeleted])`                                |                         |
| `emails[type eq "work"].value` | `mail`1                                               |                         |
| `name.formatted`               | `displayName` 또는 `Join(" ", [givenName], [surname])`2 |                         |
| `externalId`                   | `objectId`3                                           | 1                       |

1. 사용자의 이메일 주소가 Entra ID에 있어야 합니다.
2. `displayName`이 `Firstname Lastname` 형식과 일치하지 않으면 `Join` 표현식을 사용하세요.
3. 불일치를 피하려면 SAML NameID 어설션 및 `sub` OAuth2.0 클레임과 일치해야 합니다. Cloud의 SAML SSO에서는 필수 클레임 `Unique User Identifier (Name ID)`가 `user.objectID`여야 하고 `Name identifier format`이 `persistent`여야 합니다.

**그룹 속성**

**Target Object Actions**를 `Create`와 `Update`로만 설정합니다(안전을 위해 처음에는 `Delete`를 비활성화한 상태로 시작).

| **LangSmith 앱 속성** | **Microsoft Entra ID 속성** | **일치 우선순위** |
| :-------------------------: | :-------------------------------: | :----------------------: |
| `displayName`               | `displayName`1                   | 1                       |
| `externalId`                | `objectId`                       |                         |
| `members`                   | `members`                        |                         |

1. 그룹은 [그룹 이름 규칙](#group-naming-convention) 절에 설명된 이름 규칙을 따라야 합니다.
    회사에 그룹 이름 정책이 있다면 대신 `description` Microsoft Entra ID 속성에서 매핑하고
    [그룹 이름 규칙](#group-naming-convention) 절에 따라 설명을 설정하세요.

**4단계: 사용자와 그룹 할당하기**

1. **Applications** > **Applications**에서 LangSmith 엔터프라이즈 애플리케이션을 선택합니다.
2. **Assignments** 탭에서 **Assign**을 클릭한 다음 **Assign to People** 또는 **Assign to Groups**를 클릭합니다.
3. 원하는 항목을 선택한 다음 **Assign**과 **Done**을 클릭합니다.

**5단계: 프로비저닝 활성화하기**

1. **Provisioning**에서 **Provisioning Status**를 `On`으로 설정합니다.
2. 초기 동기화를 모니터링해 사용자와 그룹이 올바르게 프로비저닝되는지 확인합니다.
3. 확인이 끝나면 사용자와 그룹 매핑 모두에 `Delete` 작업을 활성화합니다.

문제 해결은 [SSO FAQ](https://docs.langchain.com/langsmith/faq#sso-faqs)를 참고하세요. SCIM을 설정하는 데 문제가 있으면 [support.langchain.com](https://support.langchain.com)을 통해 LangChain 지원팀에 문의하세요.

#### Okta 구성 단계

!!! note

    [Okta Lifecycle Management](https://www.okta.com/products/lifecycle-management/) 제품을 사용해야 합니다. Okta에서 SCIM을 사용하려면 이 제품 등급이 필요합니다.

**지원되는 기능**

- 사용자 만들기
- 사용자 속성 업데이트하기
- 사용자 비활성화하기
- 그룹 푸시(**그룹 이름 변경 제외**)
- 사용자 가져오기
- 그룹 가져오기

**1단계: Okta Integration Network에서 애플리케이션 추가하기**

!!! note

    SAML(Cloud)이나 OIDC를 사용하는 OAuth2.0(셀프 호스팅)으로 SSO 로그인을 이미 구성했다면 이 단계를 건너뛰세요.

Cloud는 [SAML SSO 설정](#okta)을, 셀프 호스팅은 [OAuth2.0 설정](self-host-sso.md#okta-idp-setup)을 참고하세요.

**2단계: API 통합 구성하기**

1. General 탭에서 [1단계](#user-management)의 안내에 따라 `LangSmithUrl`이 입력되어 있는지 확인합니다.
1. Provisioning 탭에서 `Integration`을 선택합니다.
1. `Edit`를 선택한 다음 `Enable API integration`을 선택합니다.
1. API Token에 [위에서 생성한](#step-3-generate-scim-bearer-token) SCIM 토큰을 붙여 넣습니다.
1. `Import Groups`는 선택한 상태로 둡니다.
1. 구성을 확인하려면 Test API Credentials를 선택합니다.
1. Save를 선택합니다.
1. API 통합 세부 정보를 저장하면 왼쪽에 새 설정 탭이 나타납니다. `To App`을 선택합니다.
1. Edit를 선택합니다.
1. Create Users, Update Users, Deactivate Users의 Enable 확인란을 선택합니다.
1. Save를 선택합니다.
1. Assignments 탭에서 사용자 및/또는 그룹을 할당합니다. 할당된 사용자는 LangSmith 그룹에서 만들어지고 관리됩니다.

**3단계: 사용자 프로비저닝 설정 구성하기**

1. 프로비저닝을 구성합니다. `Provisioning > To App > Provisioning to App`에서 `Edit`를 클릭한 다음 `Create Users`, `Update User Attributes`, `Deactivate Users`를 선택합니다.
1. `<application_name> Attribute Mappings`에서 사용자 속성 매핑을 아래와 같이 설정하고 나머지는 삭제합니다.

![SCIM Okta 사용자 속성 매핑](../../langsmith/img/scim_okta_user_attributes.png.webp)

**4단계: 그룹 푸시하기**

!!! note

    Okta는 그룹 이름 자체 외에 그룹 속성을 지원하지 않으므로, 그룹 이름은 *반드시* [그룹 이름 규칙](#group-naming-convention) 절에 설명된 이름 규칙을 따라야 합니다.

Okta의 [그룹 푸시 활성화하기](https://help.okta.com/en-us/content/topics/users-groups-profiles/usgp-enable-group-push.htm) 안내에 따라 이름이나 규칙으로 푸시할 그룹을 구성하세요.

**사용자 지정 SAML 앱으로 SCIM 구성하기**

이미 사용자 지정 SAML 앱으로 로그인하고 있다면 두 가지 옵션이 있습니다.

**SCIM 전용으로 Okta Integration Network 앱 추가하기(권장).** Okta Integration Network에서 LangSmith 앱을 추가한 다음 위의 2~4단계를 따르세요. 1단계에서는 SSO가 구성되어 있으면 건너뛰라고 하지만, SCIM에는 이 앱이 필요하므로 그래도 추가하세요. SAML 설정은 그대로 두세요. 사용자 지정 앱이 계속 로그인을 처리합니다. 로그인할 수 없는 타일이 사용자에게 표시되지 않도록 **Application Visibility**에서 **Do not display application icon to users**를 선택하세요.

**사용자 지정 앱에서 SCIM 활성화하기.** **General** > **App Settings**에서 **Provisioning**을 `SCIM`으로 설정하세요. 그런 다음 **Provisioning** > **Integration**에서 다음을 구성하세요.

- **SCIM connector base URL**:

    | LangSmith 리전 | URL |
    | --- | --- |
    | GCP US | `https://api.smith.langchain.com/scim/v2` |
    | GCP EU | `https://eu.api.smith.langchain.com/scim/v2` |
    | GCP APAC | `https://apac.api.smith.langchain.com/scim/v2` |
    | AWS US | `https://aws.api.smith.langchain.com/scim/v2` |
    | Azure US | `https://azure.api.smith.langchain.com/scim/v2` |

- **Unique identifier field for users**: `userName`
- **Supported provisioning actions**: `Push New Users`, `Push Profile Updates`, `Push Groups`, `Import Groups`
- **Authentication Mode**: `HTTP Header`, [위에서 생성한](#step-3-generate-scim-bearer-token) SCIM 토큰 사용

이 설정은 2단계의 API 통합을 대체합니다. 그 단계의 **To App** 설정부터 계속하세요. Create Users, Update Users, Deactivate Users를 활성화한 다음 사용자와 그룹을 할당하세요. 3단계와 4단계에서 속성 매핑과 그룹 푸시를 다룹니다.

!!! note

    앱 설정에 **Provisioning**이 나타나지 않으면 조직에 Okta가 SCIM 프로비저닝에 요구하는 Okta Lifecycle Management가 있는지 확인하세요. 있는데도 옵션이 없다면 Okta에 문의해 활성화하세요.

#### 다른 ID 제공자

다른 ID 제공자는 테스트되지 않았지만 SCIM 구현에 따라 동작할 수 있습니다.

### SSO Groups Sync(대안)

!!! note

    SSO Groups Sync는 SAML 또는 OIDC SSO(Cloud)나 OIDC(셀프 호스팅)가 구성된 [Enterprise 플랜](https://docs.langchain.com/langsmith/pricing-plans)의 조직에서 사용할 수 있습니다. 자세한 내용은 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

SSO Groups Sync는 SCIM 그룹 푸시를 구성할 수 없거나 구성하지 않으려는 조직을 위한, [SCIM](#set-up-scim-for-your-organization)보다 간단한 대안입니다. 별도의 동기화 간격으로 IdP에서 LangSmith로 그룹을 푸시하는 대신, LangSmith가 로그인 시점에 SSO 토큰의 구성 가능한 클레임에서 그룹 구성원 자격을 직접 읽고 SCIM과 같은 [이름 규칙](#group-naming-convention)으로 조직 수준과 워크스페이스 수준의 역할을 배정합니다.

#### SSO Groups Sync와 SCIM 중 선택하기

SSO Groups Sync와 SCIM은 기술적으로 함께 사용할 수 있지만, 어느 쪽도 자신이 만든 배정으로만 제한되지 않습니다. SCIM은 SSO Groups Sync가 관리하는 것을 포함해 모든 배정을 넘겨받을 수 있습니다. SSO Groups Sync는 SCIM이 관리하는 배정을 변경하지 않습니다. 우선순위 동작이 혼란스러워지지 않도록 둘 다가 아니라 **조직당 하나의 방식**을 선택하는 것이 좋습니다.

| | SSO Groups Sync | SCIM |
| --- | --- | --- |
| **동기화 트리거** | SSO 로그인할 때마다 | IdP에서 선제적으로 푸시(약 1시간 주기) |
| **IdP 관리자 참여** | 최소. SSO 토큰에 그룹만 포함하면 됨 | 필요. SCIM 프로비저닝 앱 구성 |
| **프로비저닝 해제** | 다음 로그인까지 지연 | IdP 푸시로 거의 실시간 |
| **이름 규칙** | [SCIM 규칙](#group-naming-convention) 재사용 | [SCIM 규칙](#group-naming-convention) |
| **사용자 지정 구분자** | 조직 수준의 [`scim_group_name_separator`](#configure-custom-separator) 재사용, API로만 설정 | [`scim_group_name_separator`](#configure-custom-separator), API로만 설정 |

IdP 관리자의 참여를 최소화하고 사후(로그인 시점) 동기화가 허용되는 경우 **SSO Groups Sync**를 선택하세요. 선제적인 프로비저닝/프로비저닝 해제와 거의 실시간의 그룹 구성원 자격 업데이트가 필요한 경우 **SCIM**을 선택하세요.

#### 구성

1. IdP에서: 사용자의 그룹 구성원 자격을 SSO 토큰 클레임에 추가합니다(기본 클레임 이름: `groups`). 그룹 이름은 [SCIM 이름 규칙](#group-naming-convention)을 따라야 합니다.
2. LangSmith에서: **Settings** > **Login & Provisioning** > **SSO**로 이동해 **SSO Groups Sync** 섹션으로 스크롤하고 다음을 구성합니다.

    | 설정 | 설명 |
    | --- | --- |
    | **Enable SSO Groups Sync** | SSO 토큰의 그룹 구성원 자격을 기준으로 워크스페이스 역할을 자동으로 배정합니다. |
    | **Groups claim field**(기본값 `groups`) | 그룹 구성원 자격이 들어 있는 SSO 토큰의 클레임 이름. |
    | **Sync workspace/role assignments** | SSO 로그인할 때마다 그룹 이름에서 워크스페이스 구성원 자격과 역할을 업데이트합니다. |
    | **Require matching group to sign in** | SSO 토큰에 이름 규칙과 일치하는 그룹이 없으면 로그인을 차단합니다. |

3. Cloud의 SAML SSO: 같은 설정 페이지에서 **Attribute name**이 **Groups claim field** 값과 일치하는 행을 [SAML 속성 매핑](#saml-attribute-mapping)에 추가하고 **Array**를 선택합니다. 이 행이 없으면 LangSmith가 로그인할 때 그룹 속성을 버리므로 그룹 배정이 동기화되지 않고 오류도 나타나지 않습니다.

SAML SSO 구성의 경우 SSO 설정 엔드포인트로 `PATCH`를 보내 API로 이 설정을 구성할 수도 있습니다.

```bash
curl -X PATCH $LANGCHAIN_ENDPOINT/api/v1/orgs/current/sso-settings/$SSO_PROVIDER_ID \
  -H "X-Api-Key: $LANGCHAIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "sso_groups_enabled": true,
    "sso_groups_claim_field": "groups",
    "sso_groups_role_sync_enabled": true,
    "sso_groups_required": false
  }'
```

!!! warning

    SSO Groups Sync를 비활성화해도 기존 접근 권한은 제거되지 않습니다. SSO 그룹으로 프로비저닝된 사용자는 다음 로그인까지 현재 접근 권한을 유지합니다.

#### 그룹 SAML 속성을 내보내도록 IdP 구성하기(Cloud)

!!! note

    이 절은 **Enterprise Cloud**의 SAML SSO에만 적용됩니다. Cloud에서 [OIDC SSO](#set-up-oidc-sso-for-your-organization)를 사용한다면 대신 IdP의 OIDC 애플리케이션에 그룹 클레임을 추가하세요. 셀프 호스팅 고객은 OIDC IdP에서 직접 그룹을 구성합니다. [셀프 호스팅의 SSO Groups Sync](self-host-sso.md#sso-groups-sync)를 참고하세요.

로그인할 때 사용자의 그룹 구성원 자격이 LangSmith에 보이게 하려면 두 가지 작업이 필요합니다.

1. IdP의 SAML 애플리케이션이 다중 값 그룹 속성을 내보내도록 구성합니다.
2. 속성이 JWT로 전달되도록 [SAML 속성 매핑](#saml-attribute-mapping)에 일치하는 항목을 추가합니다(**Array** 선택).

**요구 사항:**

- IdP 속성 이름(예: `groups`)은 **SAML Attribute Mapping** 항목과 **Groups claim field** 값(기본값 `groups`) 모두와 일치해야 합니다.
- 속성은 구분자로 나눈 단일 문자열이 아니라 **다중 값**(문자열 리스트)이어야 합니다. IdP가 단일 값 속성만 지원한다면 그룹마다 속성 문을 하나씩 내보내야 합니다.
- 각 값은 [SCIM 이름 규칙](#group-naming-convention)을 따르는 그룹 이름이어야 합니다.
- 이름이 규칙과 일치하는 그룹만 처리됩니다. LangSmith는 조직 전체 디렉터리 그룹이나 앱 할당 그룹처럼 이름 규칙과 일치하지 않는 그룹을 무시합니다. IdP 쪽에서 이를 걸러 낼 필요는 없습니다. 모든 그룹을 내보내면 LangSmith가 관련 없는 그룹을 건너뜁니다.

**IdP별 설정:**

=== "Okta"

    LangSmith SAML 애플리케이션에서 다음과 같이 하세요.

    1. **Directory** > **Profile Editor**로 이동한 다음 LangSmith 애플리케이션의 사용자 프로필을 선택합니다.
    2. **Type**이 `string array`인 `groups`라는 사용자 지정 속성을 추가합니다.
    3. **Sign On**에서 SAML 설정을 편집하고 속성 문을 추가합니다.

        - **Name**: `groups`
        - **Name format**: `Unspecified`(또는 `Basic`)
        - **Filter**: 모든 그룹을 보내려면 `.*`를 사용한 `Matches regex`, LangSmith 접두사가 붙은 그룹으로 제한하려면 더 제한적인 정규식(예: `^LS:.*`)을 사용하세요.

=== "Entra ID (Azure)"

    LangSmith 엔터프라이즈 애플리케이션에서 다음과 같이 하세요.

    1. **Single sign-on** > **Attributes & Claims** > **Add a group claim**으로 이동합니다.
    2. 내보낼 그룹을 선택합니다. `Cloud-only group display names`에 필요한 **Groups assigned to the application**을 선택하세요. 이 옵션에는 중첩된 그룹이 포함되지 않습니다.
    3. Entra ID가 객체 ID가 아니라 그룹 이름([이름 규칙](#group-naming-convention)과 일치해야 함)을 보내도록 **Source attribute**를 설정합니다.

        - **Entra ID에서 만든 그룹**: `Cloud-only group display names`를 선택합니다.
        - **온프레미스 Active Directory에서 동기화된 그룹**: `sAMAccountName`을 선택합니다. `Cloud-only group display names`는 동기화된 그룹의 이름을 내보내지 않습니다.
        - **둘 다**: `sAMAccountName`을 선택하고 **Emit group name for cloud-only groups**를 선택합니다.

        자세한 내용은 Microsoft의 [그룹 클레임 문서](https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-fed-group-claims)를 참고하세요.

    4. 네임스페이스 없이 클레임 **Name**을 `groups`(또는 구성한 **Groups claim field** 값)로 설정합니다.

=== "Google Workspace"

    Google의 SAML SSO는 Google 그룹 구성원 자격을 SAML 속성으로 내보내는 기능을 기본으로 제공하지 않습니다. Google Workspace에서 SSO Groups Sync를 사용하려면 다음 중 하나를 해야 합니다.

    - 그룹을 SAML 속성으로 노출하는 디렉터리 동기화 도구로 그룹 구성원 자격을 관리합니다.
    - 대신 Google Workspace의 그룹 푸시를 지원하는 [SCIM](#set-up-scim-for-your-organization)을 사용합니다.

#### 그룹 이름 예제

그룹 이름은 필수 `LS` 접두사를 사용하는 사용자 지정 조직 역할을 포함해 [SCIM 이름 규칙](#group-naming-convention)을 따릅니다. `<workspace_role>` 부분에는 기본 제공 워크스페이스 역할과 [사용자 지정 워크스페이스 역할](rbac.md#custom-roles)의 이름을 모두 사용할 수 있습니다.

| 목적 | 그룹 이름 예 |
| --- | --- |
| 조직 관리자(모든 워크스페이스의 워크스페이스 관리자 부여) | `LS:Organization Admins` |
| `Production`의 워크스페이스 관리자 | `LS:Organization User:Production:Admin` |
| `Engineering`의 워크스페이스 편집자 | `LS:Organization User:Engineering:Editor` |
| `Marketing`의 워크스페이스 뷰어 | `LS:Organization User:Marketing:Viewer` |
| `Production`의 사용자 지정 역할 `Annotators` | `LS:Organization User:Production:Annotators` |

#### 동작

- **이름 규칙**: 그룹 이름은 SCIM과 같은 형식을 따릅니다(예: 조직 관리자는 `LS:Organization Admins`, 워크스페이스 범위는 `LS:Organization User:Production:Editor`). 전체 형식은 [그룹 이름 규칙](#group-naming-convention)을 참고하세요. 구분자는 API로만 설정할 수 있는 [`scim_group_name_separator`](#configure-custom-separator)로 조직별로 구성되며 SCIM과 공유됩니다.
- **형식이 잘못된 그룹 이름**: 규칙과 일치하지 않는 그룹 이름은 조용히 건너뛰며(로그에 기록됨) 유효한 그룹의 로그인을 차단하지 않습니다. [동기화된 사용자 그룹](user-groups.md#sync-user-group-members-from-your-identity-provider)과 일치하는 그룹은 건너뛰지 않고 사용자를 그 사용자 그룹에 추가합니다.
- **로그인 게이트**: **Require matching group to sign in**이 활성화되어 있고 SSO 토큰에 일치하는 그룹이 하나도 없으면 로그인이 차단되고 사용자에게 Forbidden 페이지가 표시됩니다. 모든 사용자가 차단된다면 그룹 속성이 LangSmith에 도달하는지 확인하세요(Cloud의 SAML은 [SAML 속성 매핑](#saml-attribute-mapping) 참고). 동기화된 사용자 그룹과 일치하는 그룹은 일치하는 그룹으로 간주됩니다.
- **우선순위**: SSO Groups Sync는 SCIM이 관리하는 배정을 변경하지 않습니다. 로그인할 때 일치하는 IdP 역할 그룹은 수동이나 JIT 프로비저닝으로 배정된 조직 또는 워크스페이스 역할을 대체할 수 있습니다. 그러면 SSO Groups Sync가 그 배정을 관리하며, 사용자가 더 이상 역할을 부여하는 그룹과 일치하지 않으면 배정을 취소할 수 있습니다. 조직 구성원 자격을 취소하면 그 조직에 있는 사용자의 워크스페이스 구성원 자격과 개인 액세스 토큰도 제거됩니다.
- **역할 충돌**: 조직과 워크스페이스 역할은 사용자 지정 역할을 포함해 SCIM과 같은 [역할 우선순위](#role-precedence)를 사용합니다.
- **조직 관리자 전파**: 사용자가 그룹을 통해 조직 관리자 역할을 받으면 모든 워크스페이스에서 워크스페이스 관리자가 부여됩니다(SCIM 동작과 동일).

#### 참고할 사항

- **프로비저닝 해제 지연**: SCIM(선제적 푸시)과 달리 SSO Groups Sync는 로그인할 때만 업데이트합니다. IdP의 그룹에서 제거된 사용자는 다음 LangSmith 로그인까지 기존 워크스페이스 접근 권한을 유지합니다. **Require matching group to sign in** 게이트는 다음 로그인에서 사용자를 완전히 차단해 이를 완화합니다.
- **소급 동기화 없음**: 역할 매핑을 변경하거나 기능을 활성화해도 기존 사용자는 다시 로그인할 때까지 업데이트되지 않습니다.
- **이름 규칙 필수**: 고객은 SCIM 규칙에 따라 IdP 그룹의 이름을 지정해야 합니다. IdP 그룹이 다른 이름 정책을 따른다면 `description` 기반 매핑을 사용하는 SCIM([그룹 속성](#group-attributes) 참고)이 더 적합할 수 있습니다.
