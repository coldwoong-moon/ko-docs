<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/terraform-self-managed/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 자체 관리형 Grafana 인스턴스 관리하기

자체 관리형 Grafana OSS 또는 Grafana Enterprise 인스턴스에 맞게 Grafana Terraform 프로바이더를 설정하고 데이터 소스, 폴더, 대시보드를 추가하는 방법을 알아봅니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- 실행 중인 Grafana OSS 또는 Grafana Enterprise 인스턴스와 그 안에서 Admin 조직 역할을 가진 사용자
- 컴퓨터에 설치된 [Terraform](https://developer.hashicorp.com/terraform/install)
- 프로비저닝하려는 대시보드의 JSON 모델. Grafana에서 내보내려면 [대시보드를 코드로 내보내기](../../visualizations/dashboards/share-dashboards-panels/index.md#export-a-dashboard-as-code)를 참고하세요.

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## 서비스 계정 토큰 생성하기

Terraform은 서비스 계정 토큰으로 Grafana에 인증합니다. 토큰을 생성하려면 다음 단계를 완료하세요.

1. [서비스 계정을 생성합니다](../../administration/service-accounts/index.md#create-a-service-account-in-grafana).
1. 데이터 소스, 폴더, 대시보드를 생성할 수 있도록 서비스 계정에 Admin 역할을 할당합니다.

    프로덕션에서는 관리하는 리소스에 필요한 역할만 할당하세요. [역할 및 권한](../../administration/roles-and-permissions/index.md)을 참고하세요.

1. [서비스 계정에 토큰을 추가](../../administration/service-accounts/index.md#add-a-token-to-a-service-account-in-grafana)하고 다음 단계를 위해 토큰을 저장합니다.

## 프로바이더 설정하기

`provider.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = "~> 4.0"
    }
  }
}

# Reads credentials from the GRAFANA_URL and GRAFANA_AUTH environment variables
provider "grafana" {}
```

토큰이 소스 관리에 포함되지 않도록 하려면 자격 증명을 설정에 추가하는 대신 환경 변수로 설정합니다.

```sh
export GRAFANA_URL="<GRAFANA_URL>"
export GRAFANA_AUTH="<SERVICE_ACCOUNT_TOKEN>"
```

다음 자리 표시자를 바꿉니다.

- _`<GRAFANA_URL>`_: Grafana 인스턴스의 기본 URL입니다(예: `http://localhost:3000`).
- _`<SERVICE_ACCOUNT_TOKEN>`_: 생성한 서비스 계정 토큰입니다.

다른 인증 옵션은 [프로바이더 인증 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs#authentication)를 참고하세요.

## 데이터 소스 추가하기

이 가이드에서는 Prometheus 데이터 소스를 사용합니다. [`grafana_data_source`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)의 필수 인수는 데이터 소스 유형에 따라 다릅니다.

`datasource.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
resource "grafana_data_source" "prometheus" {
  type = "prometheus"
  name = "<DATA_SOURCE_NAME>"
  url  = "<PROMETHEUS_URL>"
}
```

다음 자리 표시자를 바꿉니다.

- _`<DATA_SOURCE_NAME>`_: Grafana에서 사용하는 데이터 소스의 이름입니다.
- _`<PROMETHEUS_URL>`_: Prometheus 서버의 URL입니다(예: `http://prometheus:9090`).

## 폴더 추가하기

`folder.tf` 파일을 생성하고 다음 [`grafana_folder`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/folder) 리소스를 추가합니다.

```terraform
resource "grafana_folder" "my_folder" {
  title = "<FOLDER_TITLE>"
}
```

*`<FOLDER_TITLE>`* 값을 폴더 이름으로 바꿉니다.

## 폴더에 대시보드 추가하기

`dashboard.tf` 파일을 생성하고 다음 [`grafana_dashboard`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/dashboard) 리소스를 추가합니다.

```terraform
resource "grafana_dashboard" "my_dashboard" {
  config_json = file("<DASHBOARD_FILE>.json")
  folder      = grafana_folder.my_folder.uid
}
```

*`<DASHBOARD_FILE>`* 값을 대시보드 모델이 들어 있는 JSON 파일의 이름으로 바꿉니다.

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

Terraform이 설정을 적용한 후 Grafana에서 다음을 확인합니다.

- 데이터 소스가 **Connections** > **Data sources**에 나타납니다.
- 폴더가 **Dashboards**에 나타납니다.
- 대시보드가 폴더 안에 나타납니다.

## 다음 단계

Terraform으로 자체 관리형 Grafana 인스턴스에 데이터 소스, 폴더, 대시보드를 생성했습니다. 계속하려면 다음을 살펴보세요.

- CI/CD를 사용하여 Git 저장소에서 대시보드를 관리합니다. [Terraform과 GitHub Actions로 대시보드 생성 및 관리하기](grafana-resources/dashboards-github-action.md)를 참고하세요.
- 알림 리소스를 프로비저닝합니다. [Terraform으로 알림 리소스 프로비저닝하기](../../alerting/set-up/provision-alerting-resources/terraform-provisioning/index.md)를 참고하세요.
- [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)에서 사용 가능한 모든 리소스를 살펴봅니다.
