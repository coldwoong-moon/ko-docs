<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/grafana-resources/terraform-cross-dashboard-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 대시보드 간 변수 프로비저닝하기

[Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 사용하여 [대시보드 간 변수](../../../visualizations/dashboards/variables/cross-dashboard-variables.md)를 코드로 관리합니다.
대시보드 간 변수는 조직 전체에서 전역으로 또는 단일 폴더의 대시보드에서, 여러 대시보드가 사용할 수 있는 변수입니다.
코드로 관리하면 변수의 버전을 관리하고 여러 Grafana 인스턴스에서 일관되게 유지할 수 있습니다.

이 가이드에서는 Terraform으로 대시보드 간 변수를 프로비저닝하는 단계를 설명합니다.

1. Grafana Terraform 프로바이더를 설정합니다.
1. Terraform에서 전역 변수와 폴더 범위 변수를 정의합니다.
1. `terraform apply`를 실행하여 변수를 프로비저닝합니다.
1. Grafana UI 또는 Terraform에서 대시보드가 변수를 사용하도록 옵트인합니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- **Grafana 인스턴스**: Grafana 인스턴스 또는 Grafana Cloud 스택입니다.
- **권한**: 전역 변수를 생성하려면 **Admin** 역할이, 폴더 범위 변수를 생성하려면 폴더에 대한 **Edit** 권한이 있는 **Editor** 역할이 필요합니다.
- **Terraform**: 컴퓨터에 설치된 Terraform 1.9 이상입니다. 자세한 내용은 [Terraform 설치 문서](https://developer.hashicorp.com/terraform/install)를 참고하세요.
- **Grafana Terraform 프로바이더**: 이 가이드에서 사용하는 `grafana_apps_generic_resource` 리소스가 추가된 `grafana/grafana` 버전 4.30.0 이상입니다.

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## Grafana 프로바이더 설정하기

Terraform은 사용자 이름과 비밀번호 또는 서비스 계정 토큰으로 Grafana에 인증합니다.
Grafana Cloud에서는 서비스 계정 토큰을 사용하세요.

### 서비스 계정 토큰 생성하기

서비스 계정 토큰을 생성하려면 다음 단계를 따르세요.

1. 서비스 계정을 생성하고 전역 변수 생성에 필요한 **Admin** 역할을 할당합니다.
    서비스 계정을 생성하려면 [서비스 계정 생성하기](../../../administration/service-accounts/index.md#create-a-service-account-in-grafana)를 참고하세요.
1. 서비스 계정에 토큰을 추가합니다.
    토큰을 추가하려면 [서비스 계정에 토큰 추가하기](../../../administration/service-accounts/index.md#add-a-token-to-a-service-account-in-grafana)를 참고하세요.
1. 페이지를 떠난 후에는 토큰을 다시 볼 수 없으므로 토큰을 복사하여 안전하게 보관합니다.

### 프로바이더 설정 생성하기

`main.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
terraform {
  required_version = ">= 1.9.0"

  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = ">= 4.30.0"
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

  # Required for Grafana OSS and Grafana Enterprise. Remove for Grafana Cloud.
  org_id = 1
}
```

*`<GRAFANA_URL>`* 값을 뒤에 경로가 붙지 않은 Grafana 인스턴스의 루트 URL로 바꿉니다(예: `http://localhost:3000` 또는 `https://my-stack.grafana.net`).

`grafana_auth` 변수에는 서비스 계정 토큰이 들어 있으며, 자체 관리형 인스턴스의 경우 `<USERNAME>:<PASSWORD>`가 들어 있습니다. 자격 증명이 설정 파일에 포함되지 않도록 하려면 설정을 적용할 때 `TF_VAR_grafana_auth` 환경 변수로 변수를 설정하세요.
프로바이더 블록을 재정의하는 `GRAFANA_URL`과 `GRAFANA_AUTH` 환경 변수를 설정할 수도 있습니다.

`org_id` 인수는 조직 `1`을 `default` API 네임스페이스에 매핑합니다. Grafana Cloud에서는 `grafana_apps_generic_resource` 리소스가 스택 네임스페이스를 자동으로 발견하므로 `org_id`를 생략하세요.

## 대시보드 간 변수 정의하기

프로바이더에는 변수용으로 타입이 지정된 리소스가 없습니다. 대신 범용 App Platform 리소스인 [`grafana_apps_generic_resource`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_generic_resource)를 사용하여 Grafana가 저장하는 것과 같은 Kubernetes 스타일 매니페스트를 보냅니다. 이때 `apiVersion`은 `dashboard.grafana.app/v2beta1`로, `kind`는 `Variable`로 설정합니다.

이 섹션의 예제는 다음 변수를 생성합니다.

- 전역 상수 변수 `$env`
- 전역 사용자 지정 변수 `$region`
- 폴더 범위 사용자 지정 변수 `$cluster`

`variables.tf` 파일을 생성하고 다음 섹션의 예제를 추가합니다.

### 전역 변수 정의하기

전역 변수는 조직 또는 스택에서 옵트인한 모든 대시보드에서 사용할 수 있습니다.
전역 변수의 경우 `metadata.name`은 `spec.spec.name`과 같아야 합니다.

다음 예제는 `env`라는 상수 변수를 생성합니다.

```terraform
resource "grafana_apps_generic_resource" "env" {
  manifest = {
    apiVersion = "dashboard.grafana.app/v2beta1"
    kind       = "Variable"
    metadata = {
      name = "env"
    }
    spec = {
      kind = "ConstantVariable"
      spec = {
        name  = "env"
        query = "prod"
      }
    }
  }
}
```

다음 예제는 세 개의 값이 있는 `region`이라는 사용자 지정 변수를 생성합니다.

```terraform
resource "grafana_apps_generic_resource" "region" {
  manifest = {
    apiVersion = "dashboard.grafana.app/v2beta1"
    kind       = "Variable"
    metadata = {
      name = "region"
    }
    spec = {
      kind = "CustomVariable"
      spec = {
        name             = "region"
        query            = "us-east-1,us-west-2,eu-west-1"
        current          = { text = "us-east-1", value = "us-east-1" }
        options          = []
        multi            = false
        includeAll       = false
        hide             = "dontHide"
        skipUrlSync      = false
        allowCustomValue = true
      }
    }
  }
}
```

### 폴더 범위 변수 정의하기

폴더 범위 변수는 같은 폴더에 있는 대시보드에서만 사용할 수 있습니다.
폴더 범위 변수의 경우 다음과 같습니다.

- `metadata.name`은 `<VARIABLE_NAME>--<FOLDER_UID>`여야 합니다.
- `grafana.app/folder` 어노테이션은 폴더의 UID로 설정해야 합니다.
- 폴더가 이미 존재해야 합니다.

다음 예제는 [`grafana_folder`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/folder) 리소스로 폴더를 생성하고 해당 폴더에 `cluster`라는 사용자 지정 변수를 생성합니다.

```terraform
resource "grafana_folder" "shared" {
  title = "Shared variables demo"
  uid   = "tf-cross-dash-vars"
}

resource "grafana_apps_generic_resource" "cluster" {
  manifest = {
    apiVersion = "dashboard.grafana.app/v2beta1"
    kind       = "Variable"
    metadata = {
      name = "cluster--tf-cross-dash-vars"
      annotations = {
        "grafana.app/folder" = grafana_folder.shared.uid
      }
    }
    spec = {
      kind = "CustomVariable"
      spec = {
        name             = "cluster"
        query            = "prod,staging"
        current          = { text = "prod", value = "prod" }
        options          = []
        multi            = false
        includeAll       = false
        hide             = "dontHide"
        skipUrlSync      = false
        allowCustomValue = true
      }
    }
  }

  depends_on = [grafana_folder.shared]
}
```

매니페스트에 `metadata.namespace`를 설정하지 마세요. 프로바이더는 네임스페이스를 조직 `1`의 경우 `default`로, Grafana Cloud의 경우 `stacks-<STACK_ID>`로 설정합니다.

### YAML 파일에서 매니페스트 로드하기

매니페스트를 HCL로 작성하는 대신 YAML 파일에 보관하고 `yamldecode()` 함수로 로드할 수 있습니다.

다음 `env.yaml` 파일은 [전역 변수 정의하기](#define-a-global-variable)의 `env` 리소스와 같은 변수를 정의합니다.

```yaml
apiVersion: dashboard.grafana.app/v2beta1
kind: Variable
metadata:
  name: env
spec:
  kind: ConstantVariable
  spec:
    name: env
    query: prod
```

리소스에서 파일을 참조합니다.

```terraform
resource "grafana_apps_generic_resource" "env" {
  manifest = yamldecode(file("${path.module}/env.yaml"))
}
```

### Grafana UI에서 변경 허용하기

기본적으로 Terraform으로 관리되는 변수는 Grafana UI에서 편집할 수 없습니다. UI 편집을 허용하려면 리소스에서 `allow_ui_updates`를 `true`로 설정합니다.

```terraform
resource "grafana_apps_generic_resource" "env" {
  allow_ui_updates = true
  manifest         = { /* ... */ }
}
```

## 변수 프로비저닝하기

터미널에서 모든 설정 파일이 있는 디렉터리로 이동하여 다음 명령을 실행합니다.

1. 작업 디렉터리를 초기화합니다. 이때 Grafana 프로바이더가 다운로드됩니다.

    ```sh
    terraform init
    ```

1. 자격 증명을 설정한 다음 Terraform이 수행할 변경 사항을 미리 봅니다.

    ```sh
    export TF_VAR_grafana_auth='<TOKEN>'
    terraform plan
    ```

    *`<TOKEN>`* 값을 [서비스 계정 토큰 생성하기](#create-a-service-account-token)에서 생성한 서비스 계정 토큰으로 바꿉니다.

1. 설정 파일을 적용합니다.

    ```sh
    terraform apply
    ```

    변경 사항을 적용하기 전에 Terraform은 실행 계획을 표시하고 승인을 요청합니다.

    ```console
    Plan: 4 to add, 0 to change, 0 to destroy.

    Do you want to perform these actions?
      Terraform will perform the actions described above.
      Only 'yes' will be accepted to approve.

      Enter a value:
    ```

    `yes`를 입력하면 Terraform이 폴더와 세 개의 변수를 생성합니다.

    ```console
    Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
    ```

결과를 확인하려면 Grafana에서 **Dashboards > Variables**로 이동합니다.
`env`와 `region` 변수는 전역 변수로 나열되고, `cluster` 변수는 **Shared variables demo** 폴더에 나열됩니다.

## 대시보드에서 변수를 사용하도록 옵트인하기

대시보드는 대시보드 간 변수를 자동으로 사용하지 않습니다. 변수를 생성한 후 각 대시보드에서 옵트인하세요.

동적 대시보드(v2 스키마)만 대시보드 간 변수를 사용할 수 있습니다. 폴더 범위 변수는 같은 폴더에 있는 대시보드에서만 사용할 수 있습니다.

Grafana UI 또는 Terraform에서 대시보드를 옵트인할 수 있습니다.

### Grafana UI에서 옵트인하기

Grafana UI에서 대시보드를 옵트인하려면 [대시보드에 대시보드 간 변수 추가하기](../../../visualizations/dashboards/variables/cross-dashboard-variables.md#add-cross-dashboard-variables-to-a-dashboard)를 참고하세요.

### Terraform으로 옵트인하기

대시보드는 `grafana.app/useCrossDashboardVariables` 어노테이션을 통해 대시보드 간 변수를 옵트인합니다.
어노테이션의 값은 각 범위에 대한 선택이 들어 있는 JSON 객체입니다.

```text
{
  "global": "all" | "none" | ["env", "region"],
  "folder": "all" | "none" | ["cluster"]
}
```

다음 표에서는 가능한 값을 설명합니다.

| 값 | 효과 |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `"all"` | 해당 범위의 모든 변수를 추가합니다. 해당 범위의 새 변수가 자동으로 나타납니다. |
| `"none"` | 해당 범위에서 변수를 추가하지 않습니다. |
| 변수 이름 배열 | 나열된 변수만 추가합니다. 해당 범위의 새 변수는 추가할 때까지 나타나지 않습니다. |
| 빈 배열 `[]` | `"none"`과 같습니다. |
| 범위 생략 | 해당 범위에 `"none"`을 지정한 것과 같습니다. |
| 어노테이션이 없거나, 비어 있거나, 잘못된 JSON인 경우 | 대시보드가 옵트인되지 않으며 대시보드 간 변수를 사용하지 않습니다. |

두 범위를 모두 `"none"`으로 설정하는 것은 어노테이션을 생략하는 것과 같습니다.

타입이 지정된 `grafana_apps_dashboard_dashboard_v2` 리소스는 어노테이션을 읽기 전용으로 노출하므로 이 어노테이션을 설정할 수 없습니다. 대신 `grafana_apps_generic_resource` 리소스를 사용하세요.

다음 예제는 `env`, `region`, `cluster` 변수를 사용하는 대시보드를 **Shared variables demo** 폴더에 생성합니다.

```terraform
resource "grafana_apps_generic_resource" "demo_dashboard" {
  manifest = {
    apiVersion = "dashboard.grafana.app/v2"
    kind       = "Dashboard"
    metadata = {
      name = "tf-cross-dash-vars-demo"
      annotations = {
        "grafana.app/folder" = grafana_folder.shared.uid
        "grafana.app/useCrossDashboardVariables" = jsonencode({
          global = ["env", "region"]
          folder = ["cluster"]
        })
      }
    }
    spec = {
      title      = "Cross-dashboard variables demo"
      cursorSync = "Off"
      preload    = false
      elements   = {}
      layout     = { kind = "GridLayout", spec = { items = [] } }
      timeSettings = {
        timezone = "browser"
        from     = "now-6h"
        to       = "now"
      }
    }
  }

  depends_on = [
    grafana_apps_generic_resource.env,
    grafana_apps_generic_resource.region,
    grafana_apps_generic_resource.cluster,
  ]
}
```

`dashboard.grafana.app/v2` API 버전에는 Grafana 13 이상이 필요합니다. Grafana 12에서는 대시보드 `apiVersion`을 `dashboard.grafana.app/v2beta1`로 설정하세요. 변수는 항상 `dashboard.grafana.app/v2beta1`을 사용합니다.

설정을 적용하면 `$env`, `$region`, `$cluster` 변수가 대시보드에 나타납니다.
대시보드 간 변수는 런타임에 추가됩니다. 쿼리에서 사용할 수 있지만 대시보드를 저장할 때 Grafana가 대시보드 JSON에 쓰지 않습니다.
대시보드에 대시보드 간 변수와 이름이 같은 로컬 변수가 있으면 로컬 변수가 우선합니다.

## 변수 업데이트 및 삭제하기

변수를 업데이트하려면 설정을 변경하고 `terraform apply`를 다시 실행합니다. 예를 들어 `env` 변수의 `query`를 `prod`에서 `staging`으로 변경하면 Terraform이 변수를 그 자리에서 업데이트합니다.

기존 변수의 이름(`spec.spec.name`)이나 폴더 범위는 변경할 수 없습니다.
변수의 이름을 바꾸거나 다른 폴더로 옮기려면 설정에서 리소스를 제거하고 `terraform apply`를 실행하여 변수를 삭제합니다. 그런 다음 새 이름이나 범위로 리소스를 추가하고 `terraform apply`를 다시 실행합니다.

이 디렉터리에서 Terraform이 관리하는 모든 리소스를 삭제하려면 다음 명령을 실행하고 `yes`를 입력하여 확인합니다.

```sh
terraform destroy
```

이 명령은 이 디렉터리의 Terraform 상태에 있는 객체만 제거합니다. 이 예제에서는 폴더와 세 개의 변수입니다.

## 기존 변수 가져오기

기존 대시보드 간 변수를 Terraform 관리 아래에 두려면 일치하는 리소스 블록을 설정에 추가하고 변수를 가져옵니다.

```sh
terraform import grafana_apps_generic_resource.env \
  dashboard.grafana.app/v2beta1/Variable/env
```

## 문제 해결

다음 표에는 일반적인 오류와 가능한 원인이 나열되어 있습니다.

| 증상 | 가능한 원인 |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `Failed to resolve namespace` | 자체 관리형 인스턴스의 프로바이더에 `org_id = 1`이 없습니다. |
| 전역 변수를 생성할 때 `403 Forbidden` | 사용자 또는 서비스 계정에 **Admin** 역할이 없습니다. 편집자는 전역 변수를 생성할 수 없습니다. |
| `400` 이름 불일치 | `metadata.name`이 전역 변수의 경우 `<VARIABLE_NAME>`과, 폴더 범위 변수의 경우 `<VARIABLE_NAME>--<FOLDER_UID>`와 일치하지 않습니다. |
| `400` 폴더 오류 | 폴더 UID가 없거나 잘못되었거나 폴더가 존재하지 않습니다. |
| `409` 이미 존재함 | 해당 범위에 이름이 같은 변수가 이미 존재합니다. 변수를 가져오거나 새 이름을 선택하세요. |
| `dashboard.grafana.app/v2`로 변수를 생성할 때 `400` | 변수는 `dashboard.grafana.app/v2beta1`에서만 사용할 수 있습니다. |
| 변수가 존재하지만 대시보드에 나타나지 않음 | 대시보드가 옵트인되지 않았거나 동적 대시보드(v2 스키마)가 아닙니다. |
| 전역 변수는 나타나지만 폴더 범위 변수는 나타나지 않음 | 대시보드가 변수와 같은 폴더에 있지 않습니다. |
| 변수에 예상과 다른 값이 표시됨 | 이름이 같은 로컬 대시보드 변수가 대시보드 간 변수보다 우선합니다. |

## Crossplane 사용하기

[Crossplane](https://github.com/grafana/crossplane-provider-grafana)을 사용하는 경우 Grafana Crossplane 프로바이더가 같은 Terraform 리소스를 래핑합니다.
`Resource` 종류(`oss.grafana.m.crossplane.io/v1alpha1`)를 사용하고 `forProvider.manifest`를 Terraform 예제와 같은 `dashboard.grafana.app/v2beta1` 변수 매니페스트로 설정하세요.

## 다음 단계

- 대시보드 간 변수에 대해 더 알아보려면 [대시보드 간 변수](../../../visualizations/dashboards/variables/cross-dashboard-variables.md)를 참고하세요.
- Grafana Cloud의 App Platform 리소스에 대해 더 알아보려면 [Grafana Cloud의 App Platform 리소스를 위한 Grafana 프로바이더 설정하기](terraform-app-platform-resources.md)를 참고하세요.
- 범용 리소스의 모든 옵션은 [`grafana_apps_generic_resource` 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_generic_resource)를 참고하세요.
