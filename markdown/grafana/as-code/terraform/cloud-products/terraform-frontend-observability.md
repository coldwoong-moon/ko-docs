<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-frontend-observability/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Grafana Cloud의 Frontend Observability 관리하기

Terraform을 사용하여 애플리케이션 같은 [Grafana Frontend Observability](https://grafana.com/docs/grafana-cloud/frontend-observability/) 리소스를 관리하는 방법을 알아봅니다.
이 가이드는 Frontend Observability API용 액세스 정책과 토큰을 생성하는 방법과 이를 사용하여 Frontend Observability 앱을 생성하는 방법을 보여 줍니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Cloud 계정([시작하기](https://grafana.com/docs/grafana-cloud/get-started/) 참고)
- 컴퓨터에 설치된 [Terraform](https://www.terraform.io/downloads)
- Grafana 인스턴스의 관리자 권한

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## Grafana Cloud용 프로바이더 설정하기

이 Terraform 설정은 Cloud API와 상호 작용할 때 필요한 인증을 제공하는 [Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설정합니다.
[`grafana_cloud_stack`(데이터 소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/cloud_stack)은 인스턴스의 세부 정보를 가져오는 데 사용됩니다.

1. Grafana Cloud 액세스 정책과 토큰을 생성합니다.
    새로 생성하려면 [Grafana Cloud 액세스 정책](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-policies/)을 참고하세요.
    스택을 영역(realm) 목록에 추가합니다.
    이 가이드의 예제에 필요한 범위(scope)는 다음과 같습니다.
    - `accesspolicies:read`
    - `accesspolicies:write`
    - `accesspolicies:delete`
    - `dashboards:read`
    - `dashboards:write`
    - `dashboards:delete`
    - `orgs:read`
    - `orgs:write`
    - `stacks:read`
    - `stacks:write`
    - `stacks:delete`
    - `stack-dashboards:read`
    - `stack-dashboards:write`
    - `stack-dashboards:delete`
    - `stack-service-accounts:write`

1. `cloud-provider.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    terraform {
      required_providers {
        grafana = {
          source  = "grafana/grafana"
          version = ">= 3.22.1"
        }
      }
    }

    provider "grafana" {
      alias = "cloud"

      cloud_access_policy_token = "<CLOUD_ACCESS_POLICY_TOKEN>"
    }

    data "grafana_cloud_stack" "stack" {
      provider = grafana.cloud

      slug = "<STACK_SLUG>"
    }
    ```

1. 다음 필드 값을 바꿉니다.
    - `<CLOUD_ACCESS_POLICY_TOKEN>`: 첫 번째 단계에서 생성한 액세스 정책 토큰
    - `<STACK_SLUG>`: Grafana Cloud 인스턴스를 사용할 수 있는 하위 도메인인 스택 슬러그: `https://<STACK_SLUG>.grafana.net`

## Frontend Observability용 액세스 정책과 토큰 생성하기

Frontend Observability API에는 자체 액세스 토큰이 필요합니다. [`grafana_cloud_access_policy`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_access_policy)를 사용하여 `frontend-observability:read`, `frontend-observability:write`, `frontend-observability:delete` 범위가 있는 액세스 정책을 생성하고, [`grafana_cloud_access_policy_token`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_access_policy_token)을 사용하여 해당 정책의 토큰을 생성합니다.

`frontend-o11y-token.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
resource "grafana_cloud_access_policy" "frontend_o11y" {
  provider = grafana.cloud

  name   = "frontend-o11y-policy"
  region = data.grafana_cloud_stack.stack.region_slug

  scopes = [
    "frontend-observability:read",
    "frontend-observability:write",
    "frontend-observability:delete",
    "stacks:read",
  ]

  realm {
    type       = "stack"
    identifier = data.grafana_cloud_stack.stack.id
  }
}

resource "grafana_cloud_access_policy_token" "frontend_o11y" {
  provider = grafana.cloud

  name             = "frontend-o11y-token"
  region           = grafana_cloud_access_policy.frontend_o11y.region
  access_policy_id = grafana_cloud_access_policy.frontend_o11y.policy_id
}
```

## Frontend Observability API를 사용하도록 프로바이더 설정하기

토큰을 사용하여 Frontend Observability API에 연결하는 두 번째 프로바이더 블록을 추가합니다. `cloud-provider.tf`에 다음을 추가합니다.

```terraform
provider "grafana" {
  alias = "frontend_o11y"

  frontend_o11y_api_access_token = grafana_cloud_access_policy_token.frontend_o11y.token
}
```

## Frontend Observability 앱 생성하기

[`grafana_frontend_o11y_app`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/frontend_o11y_app)을 사용하여 Frontend Observability에 앱을 생성합니다.

`frontend-o11y-app.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
resource "grafana_frontend_o11y_app" "my_app" {
  provider = grafana.frontend_o11y

  stack_id        = data.grafana_cloud_stack.stack.id
  name            = "<APP_NAME>"
  allowed_origins = ["<ALLOWED_ORIGIN>"]

  extra_log_attributes = {
    team = "<TEAM_NAME>"
  }

  settings = {
    "geolocation.enabled" = "1"
  }
}

output "frontend_o11y_collector_endpoint" {
  value = grafana_frontend_o11y_app.my_app.collector_endpoint
}
```

다음 자리 표시자를 바꿉니다.

- _`<APP_NAME>`_: 프런트엔드 앱의 이름입니다.
- _`<ALLOWED_ORIGIN>`_: Frontend Observability로 텔레메트리를 보내는 출처입니다(예: `https://example.com`).
- _`<TEAM_NAME>`_: 앱의 모든 신호에 추가되는 `team` 어트리뷰트의 값입니다.

`allowed_origins`, `extra_log_attributes`, `settings` 인수는 필수입니다. 사용 가능한 설정은 [`grafana_frontend_o11y_app` 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/frontend_o11y_app)를 참고하세요.

`terraform apply`를 실행한 후 `frontend_o11y_collector_endpoint` 출력에 앱의 Faro Web SDK 설정에서 사용할 수집기 URL이 표시됩니다.

기존 앱을 Terraform 관리 아래에 두려면 스택 ID와 이름으로 가져옵니다.

```sh
terraform import grafana_frontend_o11y_app.my_app "<STACK_ID>:<APP_NAME>"
```

다음 자리 표시자를 바꿉니다.

- _`<STACK_ID>`_: Grafana Cloud 스택의 ID입니다.
- _`<APP_NAME>`_: 기존 Frontend Observability 앱의 이름입니다.

## 기존 Frontend Observability 앱 읽기

Terraform에서 관리하지 않고 기존 Frontend Observability 앱을 참조하려면 [`grafana_frontend_o11y_app` 데이터 소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/frontend_o11y_app)를 사용합니다.

```terraform
data "grafana_frontend_o11y_app" "existing" {
  provider = grafana.frontend_o11y

  stack_id = data.grafana_cloud_stack.stack.id
  name     = "<APP_NAME>"
}
```

## 요약

이 가이드에서는 Terraform으로 Frontend Observability용 액세스 정책과 토큰을 생성하고, 이를 사용하여 Frontend Observability 앱을 생성했습니다.

Terraform으로 Grafana Cloud를 관리하는 방법을 더 알아보려면 [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.
