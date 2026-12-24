<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/grafana-resources/terraform-app-platform-resources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Cloud의 App Platform 리소스를 위한 Grafana 프로바이더 설정하기

Grafana Cloud 스택에서 App Platform 리소스를 관리하도록 [Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설정하는 방법을 알아봅니다. App Platform 리소스에는 Grafana Kubernetes 스타일 API를 사용하는 여러 기능과 제품(Service Center 서비스, 알림 규칙, 대시보드 등)이 포함됩니다. 자세한 내용은 [Grafana의 API 구조](../../../developer-resources/api-reference/http-api/apis.md)를 참고하세요.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

이 가이드에서는 프로바이더의 `stack_id`를 설정하고 [`grafana_apps_servicemodel_component_v1alpha1`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_servicemodel_component_v1alpha1) 리소스로 Service Center 서비스를 생성합니다. 다른 모든 App Platform 리소스에도 같은 프로바이더 설정을 사용할 수 있습니다.

## App Platform 리소스에 스택 ID가 필요한 이유

App Platform 리소스 HTTP API는 모든 리소스가 네임스페이스에 속하도록 요구합니다. Grafana Cloud에서 스택의 네임스페이스는 `stacks-<STACK_ID>`입니다. Grafana Cloud에서 이러한 리소스를 관리하려면 프로바이더 설정에 `url`과 `auth` 외에 `stack_id` 인수도 설정해야 합니다.
`stack_id`를 생략하면 `url`이 이미 스택을 가리키고 있더라도 Terraform이 `HTTP 403 - Forbidden` 오류로 실패합니다.

프로바이더는 스택 URL이 아니라 자체 설정에서 네임스페이스를 만듭니다.

- **`stack_id`를 설정한 경우:** 프로바이더가 스택의 `stacks-<STACK_ID>` 네임스페이스로 요청을 보냅니다.
- **`stack_id`를 설정하지 않은 경우:** 프로바이더가 기본값이 `1`인 `org_id`로 대체하고 `default` 네임스페이스로 요청을 보냅니다.
    Grafana Cloud는 이 네임스페이스에 대한 요청을 `HTTP 403 - Forbidden`으로 거부합니다.

### 영향을 받는 리소스

Terraform 레지스트리에서 Grafana App Platform 리소스 이름은 `grafana_apps_`로 시작합니다. `stack_id` 요구 사항은 다음 리소스에 적용됩니다.

| 영역 | 리소스 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Alerting** | `grafana_apps_rules_*`, `grafana_apps_notifications_*`, `grafana_apps_alertenrichment_alertenrichment_v1beta1` |
| **대시보드** | `grafana_apps_dashboard_dashboard_v1beta1`, `grafana_apps_dashboard_dashboard_v2beta1`, `grafana_apps_dashboard_dashboard_v2` |
| **Git Sync** | `grafana_apps_provisioning_connection_v0alpha1`, `grafana_apps_provisioning_repository_v0alpha1` |
| **재생 목록** | `grafana_apps_playlist_*` |
| **제품 활성화** | `grafana_apps_productactivation_*` |
| **저장된 쿼리** | `grafana_apps_queries_query_v1` |
| **시크릿 관리** | `grafana_apps_secret_*` |
| **Service Center** | `grafana_apps_servicemodel_component_v1alpha1` |

전체 목록은 [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

타입이 지정된 `grafana_apps_*` 리소스와 달리 `grafana_apps_generic_resource`는 스택 네임스페이스를 자동으로 발견하며, `stack_id`는 대체 수단으로만 사용하거나 설정된 스택이 인스턴스와 일치하는지 확인하는 데만 사용합니다.

`grafana_folder`, `grafana_dashboard`, `grafana_rule_group` 같은 다른 리소스는 레거시 Grafana HTTP API를 사용하며 `stack_id`가 필요하지 않습니다.
두 종류의 리소스를 모두 관리하는 프로바이더에 `stack_id`를 설정해도 됩니다.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- **Grafana Cloud 스택:** 리소스를 프로비저닝할 Grafana Cloud 스택이 필요합니다. 스택을 생성하려면 [Terraform으로 Grafana Cloud 스택 생성 및 관리하기](../terraform-cloud-stack.md)를 참고하세요.
- **Terraform CLI:** 컴퓨터에 [Terraform](https://developer.hashicorp.com/terraform/install)을 설치합니다.
- **Grafana Terraform 프로바이더:** 이 가이드에서 사용하는 `grafana_apps_servicemodel_component_v1alpha1` 리소스가 추가된 `grafana/grafana` 버전 4.44.0 이상을 사용합니다.

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## 스택 ID 찾기

스택 ID는 Grafana Cloud 스택의 숫자 ID입니다(예: `123456`).

스택 ID를 찾으려면 다음 단계를 따르세요.

1. [Grafana Cloud Portal](https://grafana.com/profile/org)을 엽니다.
1. 스택을 선택합니다.
1. 스택 세부 정보에서 숫자로 된 **Instance ID**를 복사합니다. 이 값이 `stack_id`입니다.

## 서비스 계정 토큰 생성하기

Terraform은 서비스 계정 토큰으로 Grafana Cloud 스택에 인증합니다.

서비스 계정과 토큰을 생성하려면 다음 단계를 따르세요.

1. Grafana Cloud 스택에서 서비스 계정을 생성하고 **Admin** 역할을 할당합니다.
    서비스 계정을 생성하려면 [서비스 계정 생성하기](../../../administration/service-accounts/index.md#create-a-service-account-in-grafana)를 참고하세요.

    **Admin** 역할을 부여하지 않으려면 관리하는 리소스에 필요한 역할 또는 역할 기반 접근 제어(RBAC) 권한을 할당하세요.

1. 서비스 계정에 토큰을 추가합니다.
    토큰을 추가하려면 [서비스 계정에 토큰 추가하기](../../../administration/service-accounts/index.md#add-a-token-to-a-service-account-in-grafana)를 참고하세요.

1. 페이지를 떠난 후에는 토큰을 다시 볼 수 없으므로 토큰을 복사하여 안전하게 보관합니다.

## Grafana 프로바이더 설정하기

`main.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = ">= 4.44.0"
    }
  }
}

variable "grafana_auth" {
  type      = string
  sensitive = true
}

provider "grafana" {
  url  = "<GRAFANA_URL>"
  auth = var.grafana_auth

  # Required for App Platform resources in Grafana Cloud.
  stack_id = <STACK_ID>
}
```

다음 자리 표시자를 바꿉니다.

- _`<GRAFANA_URL>`_: Grafana Cloud 스택의 URL입니다(예: `https://my-stack.grafana.net/`).
- _`<STACK_ID>`_: [스택 ID 찾기](#find-your-stack-id)에서 확인한 스택 ID입니다(예: `123456`).

`grafana_auth` 변수에는 서비스 계정 토큰이 들어 있습니다. 토큰이 설정 파일에 포함되지 않도록 하려면 설정을 적용할 때 `TF_VAR_grafana_auth` 환경 변수로 설정하세요.

`stack_id` 인수 대신 `GRAFANA_STACK_ID` 환경 변수로 스택 ID를 설정할 수도 있습니다.

같은 Terraform 설정에서 스택을 생성하는 경우 스택 ID를 하드코딩하는 대신 `grafana_cloud_stack` 리소스에서 참조합니다.

```terraform
provider "grafana" {
  alias = "my_stack"

  url      = grafana_cloud_stack.my_stack.url
  auth     = grafana_cloud_stack_service_account_token.cloud_sa.key
  stack_id = grafana_cloud_stack.my_stack.id
}
```

## App Platform 리소스 정의하기

다음 예제는 [Service Center](https://grafana.com/docs/grafana-cloud/alerting-and-irm/service-center/)에 서비스를 생성합니다.

`service.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
resource "grafana_apps_servicemodel_component_v1alpha1" "<RESOURCE_NAME>" {
  metadata {
    uid = "<SERVICE_UID>"
  }

  spec {
    title = "<SERVICE_TITLE>"
  }
}
```

다음 자리 표시자를 바꿉니다.

- _`<RESOURCE_NAME>`_: Terraform에서 사용하는 리소스의 이름입니다(예: `payments`).
- _`<SERVICE_UID>`_: 서비스의 식별자입니다(예: `payments-api`).
    식별자에는 소문자, 숫자, 대시만 포함할 수 있으며 길이는 2~63자여야 합니다.
- _`<SERVICE_TITLE>`_: Service Center에 표시되는 서비스 이름입니다(예: `Payments API`).

설정에서 둘 이상의 Grafana 프로바이더를 사용하는 경우 `stack_id`가 있는 프로바이더를 참조하는 `provider` 인수를 리소스에 추가하세요(예: `provider = grafana.my_stack`).

소유자, 종속성, 링크를 포함한 전체 스키마는 [`grafana_apps_servicemodel_component_v1alpha1` 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_servicemodel_component_v1alpha1)를 참고하세요.

## Terraform 설정 적용하기

터미널에서 모든 설정 파일이 있는 디렉터리로 이동하여 다음 명령을 실행합니다.

1. Terraform 설정 파일이 있는 작업 디렉터리를 초기화합니다.

    ```sh
    terraform init
    ```

1. 서비스 계정 토큰을 설정한 다음 Terraform이 수행할 변경 사항을 미리 봅니다.

    ```sh
    export TF_VAR_grafana_auth='<TOKEN>'
    terraform plan
    ```

    *`<TOKEN>`* 값을 [서비스 계정 토큰 생성하기](#create-a-service-account-token)에서 생성한 서비스 계정 토큰으로 바꿉니다.

1. 설정 파일을 적용합니다.

    ```sh
    terraform apply
    ```

    확인하면 Terraform이 서비스를 생성합니다.

    ```console
    Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
    ```

결과를 확인하려면 Grafana Cloud 스택에서 **Service Center**를 열고 서비스가 목록에 있는지 확인합니다.

## HTTP 403 오류 문제 해결하기

App Platform 리소스에 대해 `terraform plan` 또는 `terraform apply`가 `HTTP 403 - Forbidden`으로 실패하면 오류 메시지에 리소스의 API 그룹이 포함됩니다(예: `components.servicemodel.ext.grafana.com`).

오류를 해결하려면 다음을 확인하세요.

- **프로바이더가 `stack_id`를 설정하는지 여부:** 리소스가 사용하는 `provider "grafana"` 블록에 `stack_id`가 포함되어 있거나 `GRAFANA_STACK_ID` 환경 변수가 설정되어 있는지 확인하세요.
    설정에 둘 이상의 Grafana 프로바이더가 있는 경우 리소스가 `provider` 인수에서 `stack_id`가 있는 프로바이더를 참조하는지 확인하세요.
- **스택 ID가 스택 URL과 일치하는지 여부:** `stack_id`가 `url`에 있는 스택의 ID인지 확인하세요.
    ID가 일치하지 않으면 프로바이더가 토큰이 접근할 수 없는 네임스페이스로 요청을 보냅니다.
- **서비스 계정에 필요한 권한이 있는지 여부:** `stack_id`를 설정한 후에도 오류가 계속되면 `auth`의 서비스 계정 토큰이 **Admin** 역할 또는 리소스에 필요한 권한이 있는 서비스 계정에 속하는지 확인하세요.

## 요약

이 가이드에서는 `stack_id`로 Grafana 프로바이더를 설정하고 Grafana Cloud 스택에 App Platform 리소스인 Service Center 서비스를 생성했습니다.
또한 `stack_id` 누락으로 발생하는 `HTTP 403 - Forbidden` 오류를 해결하는 방법도 배웠습니다.

Terraform으로 Grafana Cloud를 관리하는 방법을 더 알아보려면 [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 다음 단계

- 알림 리소스를 관리하려면 [Terraform으로 알림 리소스 프로비저닝하기](../../../alerting/set-up/provision-alerting-resources/terraform-provisioning/index.md)를 참고하세요.
- 저장된 쿼리를 관리하려면 [Terraform으로 저장된 쿼리 관리하기](manage-saved-queries.md)를 참고하세요.
- 보안 값을 관리하려면 [Terraform으로 Grafana Cloud의 시크릿 관리하기](../cloud-products/terraform-secrets-management.md)를 참고하세요.
- Git 저장소를 Grafana와 동기화하려면 [Terraform으로 Git Sync 설정하기](../../git-sync/git-sync-setup/set-up-terraform.md)를 참고하세요.
