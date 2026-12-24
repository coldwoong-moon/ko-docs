<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/terraform-cloud-stack/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Grafana Cloud 스택 생성 및 관리하기

Terraform으로 Grafana Cloud 스택을 생성하고 데이터 소스, 폴더, 대시보드를 추가하는 방법을 알아봅니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Cloud 계정([시작하기](https://grafana.com/docs/grafana-cloud/get-started/) 참고)
- 컴퓨터에 설치된 [Terraform](https://developer.hashicorp.com/terraform/install)

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## Cloud 스택 생성하기

1. Terraform 설정 파일을 생성합니다.

    이 Terraform 설정은 Grafana Cloud 스택과 Terraform이 스택의 리소스를 관리하는 데 사용하는 서비스 계정 및 토큰을 생성합니다.

    `cloud-stack.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
    terraform {
      required_providers {
        grafana = {
          source  = "grafana/grafana"
          version = ">= 2.13.0"
        }
      }
    }
    // Step 1: Create a stack
    provider "grafana" {
      alias = "cloud"
      cloud_access_policy_token = "<CLOUD_ACCESS_POLICY_TOKEN>"
    }


    resource "grafana_cloud_stack" "my_stack" {
      provider = grafana.cloud

      name               = "<STACK_NAME>"
      slug               = "<STACK_NAME>"
      region_slug        = "<REGION>"
      delete_protection  = true
    }

    // Step 2: Create a service account and key for the stack
    resource "grafana_cloud_stack_service_account" "cloud_sa" {
      provider   = grafana.cloud
      stack_slug = grafana_cloud_stack.my_stack.slug

      name        = "<SERVICE_ACCOUNT_NAME>"
      role        = "Admin"
      is_disabled = false
    }

    resource "grafana_cloud_stack_service_account_token" "cloud_sa" {
      provider   = grafana.cloud
      stack_slug = grafana_cloud_stack.my_stack.slug

      name               = "terraform serviceaccount key"
      service_account_id = grafana_cloud_stack_service_account.cloud_sa.id
    }

    // Step 3: Create resources within the stack
    provider "grafana" {
      alias = "my_stack"

      url  = grafana_cloud_stack.my_stack.url
      auth = grafana_cloud_stack_service_account_token.cloud_sa.key
    }
    resource "grafana_folder" "my_folder" {
      provider = grafana.my_stack

      title = "Test Folder"
    }
    ```

1. 다음 자리 표시자를 바꿉니다.
    - _`<CLOUD_ACCESS_POLICY_TOKEN>`_: Grafana Cloud 액세스 정책 토큰입니다.
        토큰을 생성하려면 [Grafana Cloud 액세스 정책](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/)을 참고하세요.
        모든 스택을 영역(realm) 목록에 추가합니다.
        이 예제에는 다음 범위(scope)가 필요합니다.
        - `dashboards:read`
        - `orgs:read`
        - `stack-dashboards:read`
        - `stacks:read`
        - `dashboards:write`
        - `orgs:write`
        - `stack-dashboards:write`
        - `stacks:write`
        - `stack-service-accounts:write`
        - `dashboards:delete`
        - `stack-dashboards:delete`
        - `stacks:delete`
    - _`<STACK_NAME>`_: 스택의 이름입니다.
    - _`<REGION>`_: 스택을 생성할 리전입니다(예: `us` 또는 `eu`).
    - _`<SERVICE_ACCOUNT_NAME>`_: Terraform이 스택의 리소스를 관리하는 데 사용하는 서비스 계정의 이름입니다.

첫 번째 프로바이더 블록 `grafana.cloud`는 액세스 정책 토큰을 사용하여 Grafana Cloud API에 인증합니다. Terraform은 이를 사용하여 스택, 서비스 계정, 토큰을 생성합니다.

두 번째 프로바이더 블록 `grafana.my_stack`은 서비스 계정 토큰을 사용하여 새 스택에 인증합니다. Terraform은 이를 사용하여 스택 안에 리소스를 생성합니다.

## 데이터 소스 추가하기

이 가이드에서는 InfluxDB 데이터 소스를 사용합니다. [`grafana_data_source`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)의 필수 인수는 데이터 소스 유형에 따라 다릅니다.

1. `datasource.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
    resource "grafana_data_source" "influxdb" {
      provider = grafana.my_stack

      type          = "influxdb"
      name          = "<DATA_SOURCE_NAME>"
      url           = "<DATA_SOURCE_URL>"
      username      = "<USERNAME>"
      database_name = "<DATABASE_NAME>"

      secure_json_data_encoded = jsonencode({
        password = "<PASSWORD>"
      })
    }
    ```

1. 다음 자리 표시자를 바꿉니다.
    - _`<DATA_SOURCE_NAME>`_: Grafana에서 사용하는 데이터 소스의 이름입니다.
    - _`<DATA_SOURCE_URL>`_: InfluxDB 인스턴스의 URL입니다.
    - _`<USERNAME>`_: 데이터 소스에 인증할 사용자 이름입니다.
    - _`<PASSWORD>`_: 데이터 소스에 인증할 비밀번호입니다.
    - _`<DATABASE_NAME>`_: 데이터베이스의 이름입니다.

## 폴더 추가하기

이 Terraform 설정은 [`grafana_folder`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/folder)를 사용하여 Grafana 인스턴스에 폴더를 생성합니다.

1. `folder.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
    resource "grafana_folder" "my_folder" {
      provider = grafana.my_stack

      title = "<FOLDER_TITLE>"
    }
    ```

1. *`<FOLDER_TITLE>`* 값을 폴더 이름으로 바꿉니다.

## 폴더에 대시보드 추가하기

이 Terraform 설정은 [`grafana_dashboard`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/dashboard)를 사용하여 이전 섹션의 폴더 안에 대시보드를 생성합니다.

1. `dashboard.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
    resource "grafana_dashboard" "my_dashboard" {
      provider = grafana.my_stack

      config_json = file("<DASHBOARD_FILE>.json")
      folder      = grafana_folder.my_folder.uid
    }
    ```

1. *`<DASHBOARD_FILE>`* 값을 대시보드 모델이 들어 있는 JSON 파일의 이름으로 바꿉니다.

    `config_json` 인수는 JSON 모델에서 대시보드를 읽습니다.

## Terraform 설정 적용하기

터미널에서 설정 파일이 있는 디렉터리로 이동하여 다음 명령을 실행합니다.

1. 작업 디렉터리를 초기화하고 Grafana 프로바이더를 설치합니다.

    ```sh
    terraform init
    ```

1. Terraform이 수행할 변경 사항을 미리 봅니다.

    ```sh
    terraform plan
    ```

1. 설정을 적용합니다.

    ```sh
    terraform apply
    ```

## 리소스 확인하기

Terraform이 설정을 적용한 후 다음을 확인합니다.

- 새 Grafana Cloud 스택이 Cloud Portal에 나타납니다.

    [Image: 새 Grafana Cloud 스택을 보여 주는 Cloud Portal](https://grafana.com/static/img/docs/grafana-cloud/terraform/cloud_portal_tf.png)

- 서비스 계정 토큰이 Grafana 인스턴스에 나타납니다. 다음 이미지에서는 [`grafana_cloud_stack_service_account_token`](#create-a-cloud-stack) 리소스가 "terraform serviceaccount key"라는 토큰을 추가했습니다.

    [Image: Terraform이 생성한 서비스 계정 토큰](https://grafana.com/media/docs/grafana-cloud/screenshot-api_key_tf.png)

- 데이터 소스(이 예제에서는 InfluxDB)가 Grafana 인스턴스의 **Connections** > **Data sources**에 나타납니다.

    [Image: Terraform이 생성한 InfluxDB 데이터 소스](https://grafana.com/media/docs/grafana-cloud/screenshot-influxdb_datasource_tf.png)

- 폴더가 **Dashboards**에 나타납니다. 다음 이미지에서는 [`grafana_folder`](#add-a-folder) 리소스가 "Demos"라는 폴더를 추가했습니다.

    [Image: Terraform이 생성한 Demos 폴더](https://grafana.com/media/docs/grafana-cloud/screenshot-folder_tf.png)

- 대시보드가 폴더 안에 나타납니다. 다음 이미지에서는 Terraform이 "Demos" 폴더 안에 "InfluxDB Cloud Demos"라는 대시보드를 생성했습니다.

    [Image: Terraform이 생성한 InfluxDB Cloud Demos 대시보드](https://grafana.com/static/img/docs/grafana-cloud/terraform/influxdb_dashboard_tf.png)

## 다음 단계

Terraform으로 Grafana Cloud 스택을 생성하고 데이터 소스, 폴더, 대시보드를 추가했습니다. 계속하려면 다음을 살펴보세요.

- CI/CD를 사용하여 Git 저장소에서 대시보드를 관리합니다. [Terraform과 GitHub Actions로 대시보드 생성 및 관리하기](grafana-resources/dashboards-github-action.md)를 참고하세요.
- 다른 Grafana Cloud 제품을 설정합니다. [Terraform으로 기타 Grafana Cloud 제품 관리하기](cloud-products/index.md)를 참고하세요.
- [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)에서 사용 가능한 모든 리소스를 살펴봅니다.
