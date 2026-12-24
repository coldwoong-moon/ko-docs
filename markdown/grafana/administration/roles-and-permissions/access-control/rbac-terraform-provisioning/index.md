<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/rbac-terraform-provisioning/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 RBAC 프로비저닝하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

[Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 사용하여 [사용자 지정 역할](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/role)을 만들고 변경하고 제거할 수 있으며, [역할 할당](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/role_assignment)을 만들거나 제거할 수 있습니다.

역할과 할당을 프로비저닝하기 전에 어떤 역할을 만들고 이를 사용자와 팀에 어떻게 할당할지 결정하세요. 계획에 대한 안내는 [RBAC 도입 전략 계획하기](../plan-rbac-rollout-strategy/index.md)를 참고하세요.

## 시작하기 전에

- grafana/grafana [Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/) 1.29.0 이상이 있는지 확인합니다.

- Grafana 9.2 이상을 사용하고 있는지 확인합니다.

- 공급자를 인증하는 방법을 결정합니다. 자체 관리형 Grafana와 Grafana Cloud에는 [서비스 계정 토큰](../../../service-accounts/index.md)을 권장합니다. 자세한 내용은 [프로비저닝을 위한 서비스 계정 토큰 만들기](#create-a-service-account-token-for-provisioning)를 참고하세요.

## 프로비저닝을 위한 서비스 계정 토큰 만들기

프로비저닝에는 서비스 계정 토큰을 사용할 것을 권장합니다. [서비스 계정](../../../service-accounts/index.md)은 세분화된 권한을 지원하므로 쉽게 인증하고 RBAC 인프라를 프로비저닝하는 데 필요한 최소한의 권한 집합을 사용할 수 있습니다.

프로비저닝을 위한 서비스 계정 토큰을 만들려면 다음 단계를 완료하세요.

1. CI 파이프라인용 [새 서비스 계정을 만듭니다](../../../service-accounts/index.md#create-a-service-account-in-grafana).
1. [서비스 계정에 권한을 할당합니다](../../../service-accounts/index.md#assign-roles-to-a-service-account-in-grafana).
    - "Role reader", "Role writer" 역할과 프로비저닝할 모든 권한을 포함하는 역할이 필요합니다. 예를 들어 사용자를 만들 수 있는 역할을 만들거나 할당하려면 서비스 계정에 사용자를 만들 권한이 필요합니다.
    - 또는 서비스 계정에 "Admin" 기본 역할을 할당할 수 있습니다.
1. Terraform에서 사용할 [새 서비스 계정 토큰을 만듭니다](../../../service-accounts/index.md#add-a-token-to-a-service-account-in-grafana).

또는 기본 인증을 사용할 수 있습니다. 지원되는 모든 인증 형식을 보려면 [공급자 인증 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs#authentication)를 참고하세요.

## Terraform 공급자 설정하기

RBAC 지원은 [Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)에 포함되어 있습니다.

다음 예제는 공급자를 설정합니다. 서비스 계정 토큰이 소스 제어에 포함되지 않도록 설정에 자격 증명을 하드코딩하는 대신 `GRAFANA_URL` 및 `GRAFANA_AUTH` 환경 변수로 설정하세요.

```terraform
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = ">= 1.29.0"
    }
  }
}

# Reads credentials from the GRAFANA_URL and GRAFANA_AUTH environment variables
provider "grafana" {}
```

Terraform을 실행하기 전에 환경 변수를 내보냅니다.

```bash
export GRAFANA_URL="<GRAFANA_URL>"
export GRAFANA_AUTH="<SERVICE_ACCOUNT_TOKEN>"
```

다음 자리 표시자를 바꾸세요.

- *`<GRAFANA_URL>`*: Grafana 인스턴스의 기본 URL입니다. 예를 들어 Grafana Cloud에서는 `https://<YOUR_STACK_NAME>.grafana.net`, 로컬 인스턴스에서는 `http://localhost:3000`입니다.
- *`<SERVICE_ACCOUNT_TOKEN>`*: 프로비저닝할 역할과 할당을 관리할 권한이 있는 서비스 계정 토큰입니다. 예를 들면 `glsa_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`입니다.

또는 `provider` 블록에서 `url` 및 `auth` 어트리뷰트를 직접 설정합니다. 지원되는 모든 인증 형식을 보려면 [공급자 인증 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs#authentication)를 참고하세요.

## 기본 역할 프로비저닝하기

기본 역할(`None`, `Viewer`, `Editor`, `Admin`, `Grafana Admin`)은 사용자 또는 서비스 계정의 조직 역할에 해당합니다. 기본 역할의 권한은 조직 역할에서 파생되므로, RBAC 역할 할당을 만드는 것이 아니라 조직 역할을 설정하여 기본 역할을 관리합니다. `grafana_role_assignment` 리소스는 고정 역할과 사용자 지정 역할만 할당합니다.

누가 역할을 가지는지가 아니라 기본 역할이 부여하는 권한을 변경하려면 기본 역할의 권한을 편집하세요. 자세한 내용은 [RBAC 역할 관리하기](../manage-rbac-roles/index.md)를 참고하세요.

!!! note

    `grafana_role_assignment`로 `basic_admin` 같은 기본 역할을 할당하면 `this endpoint cannot be used to assign basic, managed or external services roles` 오류와 함께 실패합니다.

### 서비스 계정의 조직 역할 설정하기

[`grafana_service_account`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/service_account) 리소스에서 `role` 어트리뷰트를 설정합니다.

```terraform
resource "grafana_service_account" "admin_sa" {
  name = "terraform_admin_sa"
  role = "Admin"
}
```

### 사용자의 조직 역할 설정하기

사용자의 조직 역할을 설정하는 방법은 Grafana 배포에 따라 다릅니다.

**자체 관리형 Grafana:** [`grafana_organization`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/organization) 리소스를 사용하여 조직 역할별로 구성원을 관리합니다. 이 리소스는 Grafana의 관리자 API를 사용하므로 기본 인증이 필요하며 조직 멤버십을 전적으로 관리합니다.

```terraform
resource "grafana_organization" "org" {
  name    = "my_org"
  admins  = ["admin@example.com"]
  editors = ["editor@example.com"]
  viewers = ["viewer@example.com"]
}
```

**Grafana Cloud:** `grafana_organization` 리소스는 지원되지 않으며, 현재 개별 사용자의 조직 역할을 설정하는 Terraform 리소스는 없습니다. `PATCH /api/org/users/{user_id}` [조직 HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/org.md#updates-the-given-user) 엔드포인트를 사용하거나, SCIM 프로비저닝 또는 SAML이나 OIDC 역할 매핑을 통해 조직 역할을 관리하세요.

### 팀에 고정 역할 또는 사용자 지정 역할 할당하기

고정 역할 또는 사용자 지정 역할을 사용하여 팀에 권한을 부여합니다.

```terraform
resource "grafana_team" "writers_team" {
  name = "terraform_writers_team"
}

# Assign a fixed role to a team
resource "grafana_role_assignment" "writers_team_fixed_role" {
  role_uid = "fixed:dashboards:writer"
  teams    = [grafana_team.writers_team.id]
}
```

## 사용자 지정 역할 프로비저닝하기

다음 예제는 몇 가지 권한이 있는 사용자 지정 역할을 프로비저닝하는 방법을 보여 줍니다.

1. 이 코드 블록을 로컬 컴퓨터의 .tf 파일에 복사합니다.

```terraform
resource "grafana_role" "my_new_role" {
  name        = "custom:users:manager"
  description = "Manage organization users and teams"
  uid         = "customusersmanager"
  global      = false

  # Manage organization users
  permissions {
    action = "org.users:read"
    scope  = "users:*"
  }
  permissions {
    action = "org.users:add"
    scope  = "users:*"
  }
  permissions {
    action = "org.users:write"
    scope  = "users:*"
  }

  # Manage teams
  permissions {
    action = "teams:create"
  }
  permissions {
    action = "teams:read"
    scope  = "teams:*"
  }
  permissions {
    action = "teams:write"
    scope  = "teams:*"
  }
}
```

사용자 지정 역할에서 부여할 수 있는 작업과 범위는 [RBAC 작업과 범위](../custom-role-actions-scopes/index.md)를 참고하세요.

2. `terraform apply` 명령을 실행합니다.
3. Grafana UI로 이동하여 새 역할이 역할 선택기에 나타나는지 확인합니다.
    [그림: 역할 선택기](https://grafana.com/static/img/docs/enterprise/tf_custom_role.png)

## 역할 할당 프로비저닝하기

다음 예제는 역할 할당을 프로비저닝하는 방법을 보여 줍니다.
이 예제에서는 팀, 사용자, 서비스 계정을 프로비저닝하고 이전 예제의 사용자 지정 역할을 이들에게 할당합니다.

1. [이전 예제](#provision-custom-roles)의 설정 파일을 다음 내용으로 확장합니다.

```terraform
resource "grafana_team" "test_team" {
	name = "terraform_test_team"
}

resource "grafana_user" "test_user" {
	email = "terraform_user@test.com"
	login    = "terraform_test_user"
	password = <TEST_PASSWORD>
}

resource "grafana_service_account" "test_sa" {
  name = "terraform_test_sa"
  role = "Viewer"
}

resource "grafana_role_assignment" "my_new_role_assignment" {
  role_uid = grafana_role.my_new_role.uid
  users = [grafana_user.test_user.id]
  teams = [grafana_team.test_team.id]
  service_accounts = [grafana_service_account.test_sa.id]
}
```

1. `<TEST_PASSWORD>`를 테스트 사용자의 테스트 비밀번호로 바꿉니다.

1. `terraform apply` 명령을 실행합니다.

1. Grafana UI로 이동하여 사용자, 팀, 서비스 계정이 만들어졌고 역할이 할당되었는지 확인합니다.
    [그림: 사용자 역할 할당](https://grafana.com/static/img/docs/enterprise/tf_user_role_assignment.png)
    [그림: 팀 역할 할당](https://grafana.com/static/img/docs/enterprise/tf_team_role_assignment.png)
    [그림: 서비스 계정 역할 할당](https://grafana.com/static/img/docs/enterprise/tf_service_account_role_assignment.png)

프로비저닝된 역할을 사용하는 대신 이미 존재하는 고정 역할 또는 사용자 지정 역할의 `uid`를 조회하여 사용할 수도 있습니다.
[역할 목록 조회 API 엔드포인트](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#create-and-manage-custom-roles)를 사용하여 역할의 `uid`를 조회할 수 있습니다.
마찬가지로 프로비저닝되지 않은 사용자, 팀, 서비스 계정의 `id`를 조회하고 사용하여 역할을 할당할 수 있습니다.

## 유용한 링크

- [RBAC 도입 전략 계획하기](../plan-rbac-rollout-strategy/index.md)
- [RBAC 역할 관리하기](../manage-rbac-roles/index.md)
- [Grafana 프로비저닝을 사용한 RBAC 설정](../rbac-grafana-provisioning/index.md)
- [Grafana Cloud Terraform 프로비저닝](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/)
