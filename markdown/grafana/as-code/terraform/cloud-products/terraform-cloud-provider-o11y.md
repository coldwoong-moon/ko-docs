<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-cloud-provider-o11y/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Grafana Cloud의 Cloud Provider Observability 관리하기

Terraform을 사용하여 Grafana Cloud에서 Amazon CloudWatch 및 Microsoft Azure 리소스를 포함한 Cloud Provider Observability를 관리합니다.
Cloud Provider Observability에 대한 자세한 내용은 [Cloud Provider Observability](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/monitor-cloud-provider/) 문서를 참고하세요.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Cloud 계정
    - Grafana Cloud 계정 설정에 대한 자세한 내용은 [시작하기](https://grafana.com/docs/grafana-cloud/get-started/)를 참고하세요.
- 컴퓨터에 설치된 Terraform
    - Terraform 설치 방법에 대한 자세한 내용은 [Terraform 설치 문서](https://developer.hashicorp.com/terraform/install)를 참고하세요.
- Grafana 인스턴스의 관리자 권한
    - Grafana RBAC 역할 할당에 대한 자세한 내용은 [RBAC 역할 할당하기](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-control/assign-rbac-roles/)를 참고하세요.

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## Grafana 프로바이더 인증 설정하기

Grafana 프로바이더는 Grafana Cloud 리소스와 상호 작용하는 데 사용할 수 있는 업스트림 API의 논리적 추상화입니다.
다음 정보로 프로바이더를 설정해야 합니다.

- 프로바이더가 Grafana Cloud Provider API에 접근하는 데 필요한 권한이 포함된 Grafana Cloud 액세스 정책 토큰
- 접근하는 Grafana Cloud 스택을 지정하는 리전별 Cloud Provider API 엔드포인트

Grafana 프로바이더의 인증을 설정하는 방법은 다음과 같습니다.

1. Grafana Cloud 액세스 정책과 토큰을 생성합니다.
    - 조직의 액세스 정책을 생성하려면 [스택의 액세스 정책 생성 단계](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-policies/create-access-policies/#create-an-access-policy-for-a-stack)를 참고하고, 지원되는 Amazon CloudWatch 또는 Microsoft Azure 리소스에 대해 나열된 다음 범위(scope)를 사용하세요.
        - Amazon CloudWatch
            - 메트릭 스크레이프 또는 리소스 메타데이터 스크레이프
                - `integration-management:read`
                - `integration-management:write`
                - `stacks:read`
            - 메트릭 스트림
                - `metrics:write`
            - ALB 액세스 로그, Lambda를 사용하는 로그, Amazon Data Firehose를 사용하는 로그
                - `logs:write`
    - Microsoft Azure
        - 서버리스 메트릭
            - `integration-management:read`
            - `integration-management:write`
            - `stacks:read`
        - Azure 함수를 사용하는 로그
            - `logs:write`

1. 리전별 Cloud Provider API 엔드포인트를 얻습니다.
    - 리전별 Cloud Provider API 엔드포인트를 얻으려면 액세스 정책 토큰과 다음 명령을 사용하여 소유한 모든 Grafana 스택의 목록과 각각의 Cloud Provider API 호스트 이름을 반환받습니다.

    ```bash
    curl -sH "Authorization: Bearer <GRAFANA_CLOUD_ACCESS_POLICY_TOKEN>" "https://grafana.com/api/instances" | \
    jq '[.items[]|{stackName: .slug, clusterName:.clusterSlug, cloudProviderAPIURL: "https://cloud-provider-api-\(.clusterSlug).grafana.net"}]'
    ```

    !!! note

        이 엔드포인트가 작동하지 않으면 Grafana Cloud Provider API 엔드포인트가 새 URL 형식을 사용하고 있을 수 있습니다.
        Grafana Cloud URL에 대한 자세한 내용은 [리전에 따른 Grafana Cloud URL 확인하기](https://grafana.com/docs/grafana-cloud/security-and-account-management/region-url-formats/)를 참고하세요.

1. `cloud-provider.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    terraform {
      required_providers {
        grafana = {
          source = "grafana/grafana"
        }
      }
    }

    provider "grafana" {
      cloud_provider_url          = "<CLOUD_PROVIDER_URL>"
      cloud_provider_access_token = "<CLOUD_PROVIDER_ACCESS_TOKEN>"
    }
    ```

1. 다음 자리 표시자를 바꿉니다.
    - _`<CLOUD_PROVIDER_URL>`_: 이전 단계에서 얻은 리전별 Cloud Provider API 엔드포인트입니다.
    - _`<CLOUD_PROVIDER_ACCESS_TOKEN>`_: 1단계에서 생성한 Grafana Cloud 액세스 정책 토큰입니다.

    또는 `cloud-provider.tf`에 하드코딩하는 대신 `GRAFANA_CLOUD_PROVIDER_URL`과 `GRAFANA_CLOUD_PROVIDER_ACCESS_TOKEN` 환경 변수를 설정하세요.

1. 리소스 정의를 추가한 후 Terraform 설정을 초기화하고 적용합니다.

    ```bash
    terraform init
    terraform apply
    ```

## 리소스 설정하기

Terraform으로 Cloud Provider Observability의 특정 Amazon CloudWatch 및 Microsoft Azure 리소스를 설정하는 지침은 다음 문서를 참고하세요.

- Amazon CloudWatch
    - [메트릭 스크레이프](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/monitor-cloud-provider/aws/cloudwatch-metrics/config-cw-metric-scrape/): Grafana Alloy를 설치하지 않고 AWS 계정의 여러 리전에서 CloudWatch 메트릭을 가져옵니다.
    - [메트릭 스트림](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/monitor-cloud-provider/aws/cloudwatch-metrics/config-cw-metric-streams/#configure-metric-streams-with-terraform): Amazon Data Firehose를 사용하는 CloudWatch 메트릭 스트림으로 메트릭을 푸시하여 실시간 인사이트와 확장성을 제공하는 동시에 설정을 단순화하고 비용과 수작업을 줄입니다.
    - [ALB 액세스 로그](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/monitor-cloud-provider/aws/logs/cloudwatch-logs/config-alb-access-logs-lambda/#configure-with-terraform): Lambda 함수를 사용하여 AWS의 애플리케이션 로드 밸런서 액세스 로그를 Grafana Cloud로 보냅니다.
    - [Lambda를 사용하는 로그](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/monitor-cloud-provider/aws/logs/cloudwatch-logs/config-cw-logs-lambda/#configure-with-terraform): lambda-promtail 함수를 사용하여 여러 AWS 서비스의 로그를 Grafana Cloud로 보냅니다.
    - [Amazon Data Firehose를 사용하는 로그](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/monitor-cloud-provider/aws/logs/firehose-logs/config-firehose-logs/#configure-with-terraform): Amazon Data Firehose와 최소한의 인프라로 AWS의 로그를 Grafana Cloud로 보냅니다.
- Microsoft Azure
    - [서버리스 메트릭](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/monitor-cloud-provider/azure/collect-azure-serverless/config-azure-metrics-serverless/): Cloud Provider Observability를 사용하여 수집기를 설정하거나 배포할 필요 없이 Azure 리소스를 모니터링합니다.
    - [Azure 함수를 사용하는 로그](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/monitor-cloud-provider/azure/config-azure-logs-azure-function/): Azure 이벤트 허브를 구독하는 Azure 함수를 사용하여 Azure 이벤트 로그를 Loki 엔드포인트로 보냅니다.

## Grafana 클라우드 제공업체 리소스

Terraform을 사용하여 다음 Cloud Provider Observability 리소스와 데이터 소스를 정의할 수 있습니다.

| 리소스 이름 | 설명 |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `grafana_cloud_provider_aws_account` | Grafana Cloud가 일련의 리전에서 Amazon CloudWatch 메트릭을 가져올 수 있도록 권한을 부여하는 AWS IAM 역할을 나타냅니다. 일반적으로 설정된 AWS 계정마다 이 리소스가 하나씩 있습니다. 이 리소스의 전체 레퍼런스는 [Terraform Grafana 프로바이더 레퍼런스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_provider_aws_account)를 참고하세요. |
| `grafana_cloud_provider_aws_cloudwatch_scrape_job` | Grafana AWS 스크레이프 작업을 나타냅니다. 이는 주어진 `grafana_cloud_provider_aws_account`에 대해 하나 또는 여러 AWS 서비스의 메트릭과 통계 목록을 가져오도록 Grafana를 설정합니다. 이 리소스의 전체 레퍼런스는 [Terraform Grafana 프로바이더 레퍼런스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_provider_aws_cloudwatch_scrape_job)를 참고하세요. |
| `grafana_cloud_provider_aws_resource_metadata_scrape_job` | Grafana AWS 리소스 메타데이터 스크레이프 작업을 나타냅니다. 이 리소스는 주어진 `grafana_cloud_provider_aws_account`에 대해 하나 또는 여러 AWS 서비스의 리소스 메타데이터를 가져오도록 Grafana를 설정합니다. 이 리소스의 전체 레퍼런스는 [Terraform Grafana 프로바이더 레퍼런스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_provider_aws_resource_metadata_scrape_job)를 참고하세요. |
| `grafana_cloud_provider_azure_credential` | Grafana Cloud가 하나 이상의 구독에서 Azure Monitor 메트릭을 가져오는 데 사용하는 Azure 서비스 주체 자격 증명을 나타내는 리소스입니다. 이 리소스의 전체 레퍼런스는 [Terraform Grafana 프로바이더 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_provider_azure_credential)를 참고하세요. |

다음 데이터 소스로 기존 Cloud Provider Observability 설정을 읽을 수도 있습니다.

| 데이터 소스 이름 | 설명 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [`grafana_cloud_provider_aws_account`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/cloud_provider_aws_account) | Grafana Cloud에 연결된 AWS 계정을 읽습니다. |
| [`grafana_cloud_provider_aws_cloudwatch_scrape_job`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/cloud_provider_aws_cloudwatch_scrape_job) | 단일 Amazon CloudWatch 스크레이프 작업을 읽습니다. |
| [`grafana_cloud_provider_aws_cloudwatch_scrape_jobs`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/cloud_provider_aws_cloudwatch_scrape_jobs) | 스택의 모든 Amazon CloudWatch 스크레이프 작업을 나열합니다. |
| [`grafana_cloud_provider_azure_credential`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/cloud_provider_azure_credential) | Grafana Cloud에 연결된 Microsoft Azure 자격 증명을 읽습니다. |
