<!-- 원문: https://docs.langchain.com/langsmith/set-up-hierarchy | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 계층 구조 설정하기

이 페이지는 LangSmith [*조직*](administration-overview.md#organizations)과 [*워크스페이스*](administration-overview.md#workspaces)를 설정하고 관리하는 방법을 설명합니다.

- [조직 설정하기](#set-up-an-organization): 사용자 관리와 역할 배정을 포함해 사용자 협업을 위한 조직을 만들고 관리합니다.
- [워크스페이스 설정하기](#set-up-a-workspace): LangSmith 리소스를 정리하고, 워크스페이스 구성원을 관리하고, 협업 설정을 정의하도록 워크스페이스를 구성합니다.
- [에이전트 설정하기](#set-up-agents): 워크스페이스 안의 리소스를 에이전트별로 묶습니다.

!!! note

    이 설정 페이지를 읽기 전에 [LangSmith 리소스 계층 구조 개요](administration-overview.md)를 참고하면 도움이 될 수 있습니다.

## 조직 설정하기

!!! note

    프로그래밍 방식으로 조직과 워크스페이스를 관리하려면 [API로 조직 관리하기](https://docs.langchain.com/langsmith/manage-organization-by-api)를 참고하세요.

### 조직 만들기

[UI](https://smith.langchain.com)에 처음 로그인하면 LangSmith가 개인 조직을 자동으로 만듭니다. 다른 사람과 협업하려면 별도의 조직을 만들고 동료를 초대할 수 있습니다.

1. LangSmith 헤더에서 워크스페이스 전환기를 엽니다. 헤더에 없으면 사이드바에서 조직 및 워크스페이스 메뉴를 여세요.
1. 공유 조직에서는 조직 이름을 선택해 조직 목록을 엽니다.
1. **Create organization**을 선택합니다.

공유 조직을 사용하려면 먼저 신용카드를 등록해야 합니다. 계속하려면 [청구를 설정](https://docs.langchain.com/langsmith/billing#set-up-billing-for-your-account)해야 합니다.

### 보안 연락처 관리하기

보안 연락처는 조직에 대한 보안 및 규정 준수 공지를 받습니다. 연락처를 관리하려면 `organization:settings:manage` 권한이 필요합니다.

!!! note

    셀프 호스팅 설치에서 보안 연락처를 사용하려면 LangSmith v0.18 이상이 필요합니다.

보안 연락처를 업데이트하려면 다음과 같이 하세요.

1. **Settings** > **Organization** > **Security Policies**로 이동합니다.
1. **Security Contacts**에서 이메일 주소를 추가하거나 제거합니다. 고유하고 유효한 주소를 최대 10개까지 저장할 수 있습니다. LangSmith는 앞뒤 공백을 무시하며, 대소문자와 관계없이 같은 주소를 중복으로 취급합니다.
1. **Save contacts**를 클릭합니다. 목록을 비우려면 모든 주소를 제거하고 저장하세요.

셀프 호스팅 인스턴스에서 연락처가 LangChain으로 전송되는 시점과 보고를 비활성화하는 방법은 [사용량 텔레메트리](self-host-egress.md#usage-telemetry)를 참고하세요.

### 워크스페이스 관리하고 이동하기

조직당 여러 사용자를 지원하는 [플랜](https://docs.langchain.com/langsmith/pricing-plans)에서는 [워크스페이스](administration-overview.md#workspaces)를 사용해 각 그룹의 LangSmith 리소스를 분리하세요.

워크스페이스를 전환하려면 [LangSmith 헤더](navigate-agents.md#find-controls-in-the-header)에서 현재 워크스페이스 이름을 선택한 다음 워크스페이스를 검색해 선택하세요. 전환기가 헤더에 없으면 사이드바에서 조직 및 워크스페이스 메뉴를 찾으세요.

### 사용자 관리하기

[조직 설정](https://smith.langchain.com/settings)의 **Members** 페이지에서 공유 조직의 구성원을 관리하세요. 여기서 다음을 할 수 있습니다.

- 새 사용자를 조직에 초대하면서 워크스페이스 구성원 자격과 ([RBAC](rbac.md)가 활성화된 경우) 워크스페이스 역할을 선택합니다.
- 사용자의 조직 역할을 편집합니다.
- 조직에서 사용자를 제거합니다.

[Enterprise 플랜](https://docs.langchain.com/langsmith/pricing-plans)의 조직은 **Settings** > **Organization** > **Roles (RBAC)**에서 사용자 지정 워크스페이스 역할을 만들 수 있습니다. 자세한 내용은 [접근 제어 설정 가이드](user-management.md)를 참고하세요.

#### 조직 역할

조직 범위 역할은 조직 설정에 대한 접근을 결정하는 데 사용됩니다. 선택한 역할은 워크스페이스 구성원 자격에도 영향을 줍니다.

- **Organization Admin**은 모든 조직 구성, 사용자, 청구, 워크스페이스를 관리할 수 있는 전체 접근 권한을 부여합니다. 모든 Organization Admin은 조직의 모든 워크스페이스에 대해 `Admin` 접근 권한을 가집니다.
- **Organization User**는 조직 정보를 읽을 수 있지만 조직 수준에서 쓰기 작업을 실행할 수 없습니다. Organization User를 일부 워크스페이스에 추가하고 평소처럼 워크스페이스 역할을 배정할 수 있으며([RBAC](rbac.md)가 활성화된 경우), 이 역할이 워크스페이스 수준의 권한을 지정합니다.

!!! info

    [Organization User](rbac.md#organization-user)와 [Organization Viewer](rbac.md#organization-viewer) 역할은 [Plus 및 Enterprise 플랜](https://langchain.com/pricing)의 조직에서만 사용할 수 있습니다. Developer 조직(단일 워크스페이스)에서는 모든 사용자에게 기본적으로 [Organization Admin](rbac.md#organization-admin) 역할이 배정됩니다. 사용자 지정 조직 범위 역할은 사용할 수 없습니다.

각 역할과 연결된 권한의 전체 목록은 [관리 개요](administration-overview.md#organization-roles) 페이지를 참고하세요.

## 워크스페이스 설정하기

처음 로그인하면 LangSmith가 개인 조직에 기본 [워크스페이스](administration-overview.md#workspaces)를 만듭니다. 워크스페이스를 사용해 서로 다른 사업부의 리소스를 분리하고 그 사이에 명확한 신뢰 경계를 세울 수 있습니다. 각 워크스페이스 안에서는 [역할 기반 접근 제어(RBAC)](rbac.md)가 권한과 접근 수준을 관리하여, 사용자가 자신의 역할에 필요한 리소스와 설정에만 접근하도록 합니다. 대부분의 LangSmith 활동은 워크스페이스의 컨텍스트에서 이루어지며, 각 워크스페이스에는 고유한 설정과 접근 제어가 있습니다.

적절한 워크스페이스 구성 모델을 선택하는 지침은 [워크로드 격리](workload-isolation.md)를 참고하세요.

### 워크스페이스 만들기

새 워크스페이스를 만들려면 공유 조직의 [**Settings** 페이지](https://smith.langchain.com/settings) **Workspaces** 탭으로 이동해 **Add Workspace**를 클릭하세요.

워크스페이스를 만든 뒤에는 **Settings** 페이지에서 워크스페이스를 선택해 구성원과 그 밖의 구성을 관리할 수 있습니다.

!!! note

    플랜마다 조직에서 사용할 수 있는 워크스페이스 수의 제한이 다릅니다. 자세한 내용은 [요금 페이지](https://www.langchain.com/pricing-langsmith)를 참고하세요.

### 사용자 관리하기

!!! info

    [워크스페이스 관리자](rbac.md#workspace-admin)만 워크스페이스 구성원을 관리할 수 있고, RBAC가 활성화된 경우 사용자의 워크스페이스 역할을 변경할 수 있습니다.

이미 조직의 구성원인 사용자는 워크스페이스 관리자가 [**Workspaces 설정** 페이지](https://smith.langchain.com/settings/workspaces)의 **Workspace members** 탭에서 워크스페이스에 추가할 수 있습니다. 사용자를 조직에 초대할 때 하나 이상의 워크스페이스에 직접 초대할 수도 있습니다.

워크스페이스에 접근할 수 있는 [사용자 그룹](user-groups.md)을 통해 사용자가 워크스페이스 역할을 받을 수도 있습니다.

### 워크스페이스 설정 구성하기

워크스페이스 설정은 선택한 워크스페이스의 [**Settings** 페이지](https://smith.langchain.com/settings/workspaces)에 있습니다. 구성원, [모델 설정](model-configurations.md), [공유 URL](manage-trace.md), [리소스 묶기](#set-up-agents)를 위한 리소스 태그를 구성할 수 있습니다.

워크스페이스 시크릿은 LangSmith가 모델 제공자와 도구를 호출할 때 사용하는 API 키를 저장합니다. 추가하려면 [워크스페이스 시크릿](workspace-secrets.md)을 참고하세요.

### 워크스페이스 삭제하기

!!! warning

    워크스페이스를 삭제하면 워크스페이스와 관련된 모든 데이터가 영구적으로 삭제됩니다. 이 작업은 되돌릴 수 없습니다.

[LangSmith UI](https://smith.langchain.com)나 [API](https://docs.langchain.com/langsmith/smith-api/workspaces/delete-workspace)로 워크스페이스를 삭제할 수 있습니다. 워크스페이스를 삭제하려면 [워크스페이스 관리자](rbac.md#workspace-admin)여야 합니다.

LangSmith UI에서는 다음과 같이 하세요.

1. **Settings**로 이동합니다.
1. 삭제할 워크스페이스를 선택합니다.
1. 화면 오른쪽 위의 삭제 아이콘을 클릭합니다.

## 에이전트 설정하기

워크스페이스 안에서 [에이전트](agent-registry.md#agent)는 리소스를 한 단계 더 묶습니다. 에이전트는 환경별로 트레이스를 정리하고 데이터셋과 프롬프트 같은, 사용자가 다루는 리소스를 묶습니다. 워크스페이스에는 에이전트가 없거나 하나 이상 있을 수 있습니다.

상단 바의 에이전트 선택기에서 에이전트를 선택하세요. 한 에이전트의 리소스가 아니라 워크스페이스의 모든 리소스를 보려면 에이전트 선택기에서 **All agents**를 선택하세요.
