<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/multi-team-access/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 단일 Grafana 인스턴스에서 여러 팀의 접근 관리하기

조직에 Grafana를 사용하는 팀이 여러 개 있는 경우 단일 Grafana Enterprise 배포나 단일 Grafana Cloud 스택을 사용하여 역할과 폴더로 팀 전체의 접근을 관리할 수 있습니다. 이 접근 방식은 복잡성을 줄이고, ID 및 접근 관리를 단순하게 하며, 팀 간 협업을 촉진합니다.

## 장점

단일 Grafana 인스턴스를 사용하여 접근을 관리하면 다음을 할 수 있습니다.

- 통합 SSO를 구현하고 명확한 권한을 수립합니다.
- 여러 스택의 복잡성을 피하여 설정 및 유지 관리 작업을 줄입니다.
- 플러그인 설정과 관리를 중앙화합니다.
- 팀이 올바른 대시보드와 데이터에 접근할 수 있게 하고 서로의 작업을 방해하거나 덮어쓰지 않게 합니다.
- 팀 간 협업을 가능하게 합니다. 팀이 사일로에 고립되지 않고 서로의 작업을 발견하고 협업할 수 있습니다.
- 리소스 관리를 최적화합니다. “Everyone” 폴더 같은 공유 공간을 사용하면 스택마다 복제하지 않고도 모든 그룹이 활용할 수 있는 임원용 대시보드나 팀 간 메트릭을 게시할 수 있습니다.

## 예제: 세 개의 팀, 하나의 스택

다음과 같은 세 팀의 구성을 생각해 보겠습니다.

- 팀 A는 제품 기능을 개발하며 자체 대시보드와 데이터 소스에 대한 자율성이 필요합니다.
- 팀 B는 데이터 엔지니어링을 담당하며 자체 대시보드에 대한 자율성이 필요합니다.
- 팀 C는 관측 가능성 팀이며 Grafana 스택의 관리자입니다.

다음 권장 단계를 따라 Grafana 인스턴스를 구성하고 설정하며 데이터 접근 권한을 지정합니다.

1. [시작하기 전에](#before-you-begin)
1. [팀 만들기와 사용자 접근 설정하기](#create-teams-and-configure-user-access)
1. [접근 요구에 맞는 폴더 구조 설계하기](#design-a-folder-structure-to-match-your-access-needs)
1. [각 팀의 요구 사항에 따라 데이터 접근 설정하기](#configure-data-access-based-on-team-requirements)
1. [Terraform과 SSO로 접근 관리 확장하기](#scale-access-management-with-terraform-and-sso)

### 시작하기 전에

Grafana 인스턴스를 설치하는 방법에 대한 자세한 내용은 다음을 참고하세요.

- 자체 관리형 Grafana Enterprise를 사용하는 경우 [Grafana 설정하기](../configure-grafana/index.md)를 참고하세요.
- Grafana Cloud를 사용하는 경우 [Grafana Cloud 스택](https://grafana.com/docs/grafana-cloud/security-and-account-management/cloud-stacks)을 참고하세요.

!!! note

    언제 하나의 스택을 사용하고 언제 여러 스택을 사용할지에 대한 지침은 [스택 아키텍처 지침](https://grafana.com/docs/grafana-cloud/security-and-account-management/cloud-stacks/stack-architecture-guidance/)을 참고하세요.

### 팀 만들기와 사용자 접근 설정하기

Grafana 인스턴스를 배포한 후 다음을 수행합니다.

- 이 문서의 예제를 따라 하려면 세 개의 [Grafana 팀](../../administration/team-management/configure-grafana-teams.md#create-a-grafana-team)을 만들어 Grafana 인스턴스에 추가합니다.
- 조직의 [RBAC](../../administration/roles-and-permissions/access-control/index.md) 전략을 결정합니다. RBAC는 기본 Grafana 역할을 확장하고, 더 세분화된 접근 권한을 제공하며, 사용자와 보고서 같은 Grafana 리소스에 대한 사용자 접근을 부여, 수정, 취소하는 방법을 단순하게 합니다.
- 각 사용자를 [해당 팀](../../administration/user-management/manage-org-users/index.md)에 할당합니다. 기본적으로 [새 사용자](../configure-grafana/index.md#auto_assign_org)에게는 **Viewer** 역할이 부여됩니다.
- 팀 C가 인스턴스의 모든 리소스를 관리할 수 있도록 [**Admin** 역할](../../administration/roles-and-permissions/access-control/assign-rbac-roles/index.md)을 할당합니다.

### 접근 요구에 맞는 폴더 구조 설계하기

사용자가 어디로 가야 하는지, 무엇에 접근할 수 있는지, 무엇을 관리할 수 있는지 빠르게 이해하는 데 도움이 되는 [폴더](../../visualizations/dashboards/manage-dashboards/index.md#create-a-dashboard-folder) 구성을 설계하려면 다음을 수행합니다.

- 모든 팀이 관리할 수 있는 공유 항목을 위한 “Everyone” 폴더를 만들고 팀에 해당 폴더의 Admin 접근 권한을 부여합니다.
- 각 팀이 관리할 수 있는 폴더를 만들고 팀에 `fixed:teams:read` [고정 역할](../../administration/roles-and-permissions/access-control/assign-rbac-roles/index.md)을 부여합니다. 이렇게 하면 팀 폴더의 항목을 다른 팀과 공유하여 협업과 상호 학습을 장려할 수 있습니다.
- 팀 C를 위해 관리자만 접근할 수 있는 민감한 콘텐츠용 “Admins” 폴더를 만듭니다.
- 선택적으로 각 팀 구성원을 위한 개인 폴더를 만들어, 준비가 되면 팀 폴더로 옮기기 전에 초안 콘텐츠를 작업할 수 있게 합니다.

[그림: 스택의 팀과 폴더, 그리고 팀 A와 팀 B에 부여된 관련 관리자 권한](https://grafana.com/media/docs/grafana/oac/AccessTeams01.png)

### 팀 요구 사항에 따라 데이터 접근 설정하기

다음으로 팀이 데이터와 상호 작용하는 방식에 초점을 맞추어 추가 접근 요구를 결정합니다.

#### 공유 기본 데이터 접근

팀이 데이터 소스를 쉽게 탐색할 수 있는 [Drilldown 앱](../../visualizations/simplified-exploration/index.md)을 사용할 수 있도록 모든 팀에 `datasources:explorer` 고정 역할을 부여합니다.

하지만 공유 리소스의 데이터를 보호해야 할 수도 있습니다. 예를 들어 모든 팀이 공유 [데이터 소스](../../datasources/index.md#add-a-data-source)로 메트릭을 전달할 수 있지만 모두가 모든 데이터를 볼 필요는 없습니다. 이 경우 [팀별 레이블 기반 접근 제어(LBAC)](../../administration/data-source-management/teamlbac/index.md)에 따라 각 팀에 관련된 데이터에 대한 쿼리 접근 권한을 부여합니다. 이렇게 하면 중앙 관측 가능성 파이프라인을 유지하면서도 데이터 분리를 보존할 수 있습니다.

#### 자율적인 팀 데이터 관리

예를 들어 팀 A처럼 제품별 사용 사례를 위해 자체 데이터 소스를 구축하고 관리해야 하는 팀이 있으면, 독립적으로 자체 데이터 소스를 만들고 관리할 수 있도록 `datasources:creator` 고정 역할을 부여합니다.

[그림: 스택의 팀과 데이터 소스, 그리고 팀 A와 팀 B에 부여된 관련 권한](https://grafana.com/media/docs/grafana/oac/AccessTeams02.png)

#### 인스턴스 수준의 리소스

서비스 계정, 알림 연락 지점, [Fleet Management 수집기](https://grafana.com/docs/grafana-cloud/send-data/fleet-management/) 및 기타 기능 리소스 같은 일부 Grafana 리소스는 팀에 연결되지 않고 스택 수준에서 관리됩니다. 이러한 유형의 리소스에 대해서는 팀에 고정 역할을 신중하게 할당하세요.

예를 들어 [Frontend Observability](https://grafana.com/docs/grafana-cloud/monitor-applications/frontend-observability/)에서 작업하는 사용자가 서비스를 만들고 관리하려면 writer 고정 역할이 필요합니다.

[그림: 스택의 Grafana Cloud Frontend Observability 리소스와 팀 A에 부여된 관련 권한](https://grafana.com/media/docs/grafana/oac/AccessTeams03.png)

### Terraform과 SSO로 접근 관리 확장하기

모델이 작동하는 것을 확인한 후에는 이를 코드로 만들 수 있습니다.

[SCIM](configure-scim-provisioning/index.md)을 통해 ID 공급자로 Grafana 인스턴스에 새 사용자를 추가할 수 있습니다. [역할 동기화](configure-authentication/saml/configure-saml-team-role-mapping/index.md#configure-role-sync-for-saml)를 사용하면 IdP에서 매핑된 어트리뷰트에 따라 사용자에게 올바른 기본 역할(Viewer, Editor 또는 Admin)을 자동으로 할당할 수 있습니다.

Terraform을 사용하여 팀에 폴더, 고정 역할, 공유 데이터 소스 LBAC 규칙을 프로비저닝할 수도 있습니다. 예를 들어 새 팀(팀 D)을 추가해야 하는 경우 Grafana에 새 팀을 추가하고 Terraform 스크립트를 실행하기만 하면 자동으로 Grafana를 사용할 수 있도록 설정됩니다.

[그림: Okta에서 새 팀 D를 추가하고 나머지 IAM 설정을 Terraform으로 자동화하기](https://grafana.com/media/docs/grafana/oac/AccessTeams04.png)

## 기타 리소스

접근 관리에 대해 더 알아보려면 다음을 읽어 보세요.

- [Grafana Cloud의 접근 관리 계획하기](https://grafana.com/docs/grafana-cloud/platform/security-and-account-management/security-and-access/authentication-and-permissions/plan-access-management/)에서는 Grafana Cloud의 접근 제어가 어떻게 맞물려 작동하는지 설명합니다. 이 페이지의 시나리오는 [하나의 스택을 공유하는 여러 팀](https://grafana.com/docs/grafana-cloud/platform/security-and-account-management/security-and-access/authentication-and-permissions/plan-access-management/choose-your-access-management-setup/#several-teams-sharing-one-stack)을 참고하세요.
- [최소 권한 사용자 정의 역할 해설](https://grafana.com/blog/2024/09/10/grafana-access-management-how-to-use-teams-for-seamless-user-and-permission-management/) 블로그에서는 사용자가 필요한 만큼의 접근 권한만 갖도록 단순하고 안전한 역할을 설계하는 방법을 안내합니다.
- 공유 파이프라인의 이점을 누리면서도 모든 팀에 자체 데이터에 대한 명확한 뷰를 제공하는 방법을 알아보려면 [메트릭 데이터 소스용 LBAC](https://www.youtube.com/watch?v=gj27qKPSVsM) 데모를 참고하세요.
- [SCIM 소개](https://grafana.com/blog/2025/05/14/introducing-scim-provisioning-in-grafana-enterprise-grade-user-management-made-simple/) 게시물에서는 Grafana를 ID 공급자에 연결하여 새 사용자를 쉽게 참여시키고 조직이 성장해도 권한을 동기화된 상태로 유지하는 방법을 다룹니다.
