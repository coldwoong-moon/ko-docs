<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-fleet-management/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Grafana Cloud의 Fleet Management 관리하기

Terraform으로 Grafana Cloud에서 [Grafana Fleet Management](https://grafana.com/docs/grafana-cloud/send-data/fleet-management/) 수집기와 파이프라인을 생성하는 방법을 알아봅니다.
이 가이드는 Fleet Management용 액세스 정책과 토큰을 생성하고, 원격 어트리뷰트가 있는 수집기를 미리 등록하고, 설정 파이프라인을 생성하는 방법을 보여 줍니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

Fleet Management는 [Grafana Alloy](https://grafana.com/docs/alloy/latest/)와 [OpenTelemetry Collector](https://opentelemetry.io/docs/collector/)를 지원합니다.
두 수집기 유형은 Fleet Management에 연결하는 방식이 다르고 설정 구문도 다르므로 이 가이드에서는 두 경로를 나란히 보여 줍니다.
Alloy 단계나 OpenTelemetry Collector 단계를 따르고, 혼합된 플릿을 관리하는 경우 둘 다 따르세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Cloud 계정([시작하기](https://grafana.com/docs/grafana-cloud/get-started/) 참고)
- Grafana 인스턴스의 관리자 권한
- 컴퓨터에 설치된 [Terraform](https://www.terraform.io/downloads)
- 컴퓨터에 설치된 다음 수집기 중 하나
    - [Alloy](https://grafana.com/docs/alloy/latest/set-up/install/)
    - [OpAMP 확장](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/extension/opampextension)이 포함된 지원되는 OpenTelemetry Collector 배포판(예: `otelcol-contrib`)
        OpenTelemetry Collector를 사용하는 경우 [OpAMP Supervisor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/cmd/opampsupervisor)도 설치해야 합니다.

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## Grafana Cloud용 프로바이더 설정하기

이 Terraform 설정은 Cloud API와 상호 작용할 때 필요한 인증을 제공하는 [Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설정합니다.
[`grafana_cloud_stack`(데이터 소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/cloud_stack)은 인스턴스의 사용자 ID와 URL 세부 정보를 가져오는 데 사용됩니다.

1. Grafana Cloud 액세스 정책과 토큰을 생성합니다.
    새로 생성하려면 [Grafana Cloud 액세스 정책](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-policies/)을 참고하세요.
    스택을 영역(realm) 목록에 추가합니다.
    이 가이드의 예제에 필요한 범위(scope)는 다음과 같습니다.
    - `accesspolicies:read`
    - `accesspolicies:write`
    - `accesspolicies:delete`
    - `stacks:read`

1. `cloud-provider.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    terraform {
      required_providers {
        grafana = {
          source  = "grafana/grafana"
          version = ">= 3.19.0"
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

## Fleet Management용 액세스 정책과 토큰 생성하기

이 Terraform 설정은 다음을 생성합니다.

- [`grafana_cloud_access_policy`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_access_policy)를 사용하여 `fleet-management:read` 및 `fleet-management:write` 범위가 있는 `fleet-management-policy`라는 액세스 정책
- [`grafana_cloud_access_policy_token`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_access_policy_token)을 사용하여 `fleet-management-token`이라는 토큰

1. `fm-access-policy.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    resource "grafana_cloud_access_policy" "fm_policy" {
      provider = grafana.cloud

      name   = "fleet-management-policy"
      region = data.grafana_cloud_stack.stack.region_slug

      scopes = [
        "fleet-management:read",
        "fleet-management:write"
      ]

      realm {
        type       = "stack"
        identifier = data.grafana_cloud_stack.stack.id
      }
    }

    resource "grafana_cloud_access_policy_token" "fm_token" {
      provider = grafana.cloud

      name             = "fleet-management-token"
      region           = grafana_cloud_access_policy.fm_policy.region
      access_policy_id = grafana_cloud_access_policy.fm_policy.policy_id
    }
    ```

## Fleet Management용 프로바이더 설정하기

이 Terraform 설정은 Fleet Management API와 상호 작용할 때 필요한 인증을 제공하는 [Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설정합니다.

1. `fm-provider.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    locals {
      fm_id    = data.grafana_cloud_stack.stack.fleet_management_user_id
      fm_token = grafana_cloud_access_policy_token.fm_token.token
      fm_url   = data.grafana_cloud_stack.stack.fleet_management_url
    }

    provider "grafana" {
      alias = "fm"

      fleet_management_auth = "${local.fm_id}:${local.fm_token}"
      fleet_management_url  = local.fm_url
    }
    ```

## 수집기용 액세스 정책과 토큰 생성하기

Alloy와 OpenTelemetry Collector가 Fleet Management에서 원격 설정을 읽고 Grafana Cloud에 텔레메트리를 쓰려면 적절한 범위의 접근 권한이 필요합니다.

이 가이드의 뒷부분에서 `terraform apply`를 실행하면 Terraform 프로바이더가 `alloy_token`을 대신 생성합니다.

OpenTelemetry Collector는 Terraform 설정을 성공적으로 적용하기 *전에* 액세스 토큰이 필요합니다.
이 단계에서 `otel_token`을 수동으로 생성하지만 **가이드의 뒷부분까지는 필요하지 않습니다**.

### Alloy

이 Terraform 설정은 다음을 생성합니다.

- [`grafana_cloud_access_policy`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_access_policy)를 사용하여 `set:alloy-data-write` 범위가 있는 `alloy-policy`라는 액세스 정책
- [`grafana_cloud_access_policy_token`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_access_policy_token)을 사용하여 `alloy-token`이라는 토큰

1. `alloy-access-policy.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    resource "grafana_cloud_access_policy" "alloy_policy" {
      provider = grafana.cloud

      name   = "alloy-policy"
      region = data.grafana_cloud_stack.stack.region_slug

      scopes = [
        "set:alloy-data-write"
      ]

      realm {
        type       = "stack"
        identifier = data.grafana_cloud_stack.stack.id
      }
    }

    resource "grafana_cloud_access_policy_token" "alloy_token" {
      provider = grafana.cloud

      name             = "alloy-token"
      region           = grafana_cloud_access_policy.alloy_policy.region
      access_policy_id = grafana_cloud_access_policy.alloy_policy.policy_id
    }

    output "alloy_token" {
      value     = grafana_cloud_access_policy_token.alloy_token.token
      sensitive = true
    }
    ```

### OpenTelemetry Collector

이 Terraform 설정은 다음을 생성합니다.

- [`grafana_cloud_access_policy`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_access_policy)를 사용하여 `set:otel-data-write` 범위가 있는 `otel-policy`라는 액세스 정책
- [`grafana_cloud_access_policy_token`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_access_policy_token)을 사용하여 `otel-token`이라는 토큰

1. `otel-access-policy.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    resource "grafana_cloud_access_policy" "otel_policy" {
      provider = grafana.cloud

      name   = "otel-policy"
      region = data.grafana_cloud_stack.stack.region_slug

      scopes = [
        "set:otel-data-write"
      ]

      realm {
        type       = "stack"
        identifier = data.grafana_cloud_stack.stack.id
      }
    }

    resource "grafana_cloud_access_policy_token" "otel_token" {
      provider = grafana.cloud

      name             = "otel-token"
      region           = grafana_cloud_access_policy.otel_policy.region
      access_policy_id = grafana_cloud_access_policy.otel_policy.policy_id
    }
    ```

## 수집기 설정 파일 생성하기

이 단계에서는 Alloy 또는 OpAMP Supervisor용 로컬 설정 파일을 생성합니다.

### Alloy

이 Terraform 설정은 [`local_file`(리소스)](https://registry.terraform.io/providers/hashicorp/local/latest/docs/resources/file)을 사용하여 Fleet Management용 [`remotecfg` 블록](https://grafana.com/docs/grafana-cloud/send-data/alloy/reference/config-blocks/remotecfg/)이 있는 Alloy 설정 파일을 생성합니다.

1. `config.alloy.tftpl` 파일을 생성하고 다음 내용을 추가합니다.

    ```alloy
    remotecfg {
        id             = "${collector_id}"
        url            = "${fm_url}"
        poll_frequency = "60s"

        basic_auth {
            username = "${fm_id}"
            password = sys.env("GCLOUD_RW_API_KEY")
        }
    }
    ```

1. `alloy-config.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    resource "local_file" "alloy_config" {
      filename = "<ALLOY_CONFIG_PATH>"
      content = templatefile(
        "config.alloy.tftpl",
        {
          collector_id = "prod_alloy_collector",
          fm_id        = local.fm_id,
          fm_url       = local.fm_url,
        },
      )
      directory_permission = "0644"
      file_permission      = "0644"
    }
    ```

1. 다음 필드 값을 바꿉니다.
    - `<ALLOY_CONFIG_PATH>`: Alloy 설정 파일을 쓸 경로(예: `config.alloy`)

### OpenTelemetry Collector

이 Terraform 설정은 [`local_file`(리소스)](https://registry.terraform.io/providers/hashicorp/local/latest/docs/resources/file)을 사용하여 OpenTelemetry Collector를 [OpAMP](https://github.com/open-telemetry/opamp-spec)를 통해 Fleet Management에 연결하는 Supervisor 설정 파일을 생성합니다.

1. `supervisor.yaml.tftpl` 파일을 생성하고 다음 내용을 추가합니다.

    ```yaml
    server:
      endpoint: '${fm_url}/v1/opamp'
      headers:
        Authorization: 'Basic ${fm_auth_base64}'

    capabilities:
      reports_effective_config: true
      accepts_remote_config: true

    agent:
      executable: '<OTELCOL_EXECUTABLE_PATH>'
      instance_id: '${collector_id}'

    storage:
      directory: '<STORAGE_DIRECTORY>'
    ```

1. `otel-supervisor-config.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    resource "local_file" "otel_supervisor_config" {
      filename = "${path.module}/supervisor.yaml"
      content = templatefile(
        "supervisor.yaml.tftpl",
        {
          collector_id   = "<COLLECTOR_ID>"
          fm_auth_base64 = base64encode("${local.fm_id}:${grafana_cloud_access_policy_token.otel_token.token}"),
          fm_url         = local.fm_url,
        },
      )
      directory_permission = "0644"
      file_permission      = "0644"
    }
    ```

1. 다음 필드 값을 바꿉니다.
    - `<OTELCOL_EXECUTABLE_PATH>`: OpenTelemetry Collector 실행 파일의 경로
    - `<STORAGE_DIRECTORY>`: [영구 데이터 스토리지](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/cmd/opampsupervisor/README.md#persistent-data-storage)에 사용할 쓰기 가능한 디렉터리의 경로
    - `<COLLECTOR_ID>`: 수집기의 범용 고유 식별자(UUID)

## Fleet Management 수집기 생성하기

이 단계에서는 [`grafana_fleet_management_collector`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/fleet_management_collector)를 사용하여 원격 어트리뷰트가 있는 수집기를 등록합니다.
`collector_type` 인수는 수집기에 어떤 설정 구문과 유효성 검사를 적용할지 Fleet Management에 알려 줍니다. 값은 `ALLOY`(기본값) 또는 `OTEL`입니다.

다음 설정은 수집기를 미리 등록하기만 합니다.
수집기가 Fleet Management에 연결되고 원격 어트리뷰트를 할당받으려면 [수집기 실행하기](#run-the-collector) 단계를 완료해야 합니다.

### Alloy

1. `fm-collector-alloy.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    resource "grafana_fleet_management_collector" "fm_collector_alloy" {
      provider = grafana.fm

      id = "prod_alloy_collector"
      collector_type = "ALLOY"
      remote_attributes = {
        "env" = "PROD"
      }
      enabled = true
    }
    ```

### OpenTelemetry Collector

1. `fm-collector-otel.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    resource "grafana_fleet_management_collector" "fm_collector_otel" {
      provider = grafana.fm

      id = "<COLLECTOR_ID>"
      collector_type = "OTEL"
      remote_attributes = {
        "env" = "PROD"
      }
      enabled = true
    }
    ```

1. `<COLLECTOR_ID>`를 Supervisor 설정에서 사용한 것과 같은 고유 식별자로 바꿉니다.

## Fleet Management 파이프라인 생성하기

다음 Terraform 설정은 [`grafana_fleet_management_pipeline`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/fleet_management_pipeline)을 사용하여 이전 단계에서 선언한 수집기의 [매처](https://grafana.com/docs/grafana-cloud/send-data/fleet-management/introduction/glossary/#attribute-matching)가 있는 파이프라인을 생성합니다.
`config_type` 인수는 `contents` 인수를 파싱하고 검증하는 방법을 Fleet Management에 알려 줍니다. `ALLOY`(기본값)는 Alloy 설정 구문을, `OTEL`은 OpenTelemetry Collector YAML을 요구합니다.

Fleet Management는 일치하는 `collector_type`의 수집기에만 파이프라인을 전달하므로 `ALLOY` 파이프라인과 `OTEL` 파이프라인이 같은 매처를 안전하게 공유할 수 있습니다.

### Alloy 프로파일링 파이프라인

이 파이프라인은 Alloy 자체를 프로파일링하고 프로파일을 [Grafana Cloud Profiles](https://grafana.com/docs/grafana-cloud/monitor-applications/profiles/)에 씁니다.

1. `profiling.alloy.tftpl` 파일을 생성하고 다음 내용을 추가합니다.

    ```alloy
    // This pipeline scrapes pprof Go profiles from Alloy and sends them to Pyroscope.
    //
    // It requires the following environment variables to be set where Alloy is running:
    //   Required:
    //     * GCLOUD_RW_API_KEY: The Grafana Cloud API key with write access to Pyroscope.
    //   Optional:
    //     * ALLOY_ADDRESS: The address Alloy listens on. Defaults to 127.0.0.1:12345.
    pyroscope.scrape "alloy" {
        targets = [
            {
                "__address__" = coalesce(
                    sys.env("ALLOY_ADDRESS"),
                    "127.0.0.1:12345",
                ),
                "service_name" = "alloy",
            },
        ]
        forward_to = [pyroscope.write.grafana_cloud.receiver]

        profiling_config {
            profile.process_cpu {
                enabled = true
            }

            profile.memory {
                enabled = true
            }

            profile.mutex {
                enabled = true
            }

            profile.block {
                enabled = true
            }

            profile.goroutine {
                enabled = true
            }
        }
    }

    pyroscope.write "grafana_cloud" {
        endpoint {
            url = "${profiles_url}"

            basic_auth {
                username = "${profiles_id}"
                password = sys.env("GCLOUD_RW_API_KEY")
            }
        }
    }
    ```

1. `fm-pipeline-alloy-profiles.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    locals {
      profiles_id  = data.grafana_cloud_stack.stack.profiles_user_id
      profiles_url = data.grafana_cloud_stack.stack.profiles_url
    }

    resource "grafana_fleet_management_pipeline" "profiles" {
      provider = grafana.fm

      name        = "alloy_profiling"
      config_type = "ALLOY"
      contents = templatefile(
        "profiling.alloy.tftpl",
        {
          profiles_id  = local.profiles_id,
          profiles_url = local.profiles_url,
        },
      )
      matchers = [
        "env=\"PROD\""
      ]
      enabled = true
    }
    ```

### OpenTelemetry Collector 호스트 메트릭 파이프라인

이 파이프라인은 [`hostmetrics` 리시버](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/hostmetricsreceiver)로 호스트 메트릭을 수집하고 [OTLP](https://grafana.com/docs/grafana-cloud/send-data/otlp/send-data-otlp/)를 통해 Grafana Cloud에 씁니다.

1. `hostmetrics.otel.yaml.tftpl` 파일을 생성하고 다음 내용을 추가합니다.

    ```yaml
    # This pipeline collects host metrics and sends them to Grafana Cloud over OTLP.
    receivers:
      hostmetrics:
        scrapers:
          load:
          memory:

    processors:
      resourcedetection:
        detectors: ['env', 'system']
        override: false
      transform/add_host_metric_attributes:
        error_mode: ignore
        metric_statements:
          - context: datapoint
            statements:
              - set(attributes["host.name"], resource.attributes["host.name"])
              - set(attributes["os.type"], resource.attributes["os.type"])

    exporters:
      otlp_http/grafana_cloud:
        endpoint: '<OTLP_ENDPOINT>'
        headers:
          Authorization: 'Basic $${env:GCLOUD_BASIC_AUTH_BASE64}'
        sending_queue:
          enabled: true
          batch: {}

    service:
      pipelines:
        metrics/hostmetrics:
          receivers: [hostmetrics]
          processors: [resourcedetection, transform/add_host_metric_attributes]
          exporters: [otlp_http/grafana_cloud]
    ```

1. `<OTLP_ENDPOINT>`를 Grafana Cloud 포털에서 확인할 수 있는 스택의 OTLP 엔드포인트로 바꿉니다.

1. `fm-pipeline-otel-hostmetrics.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    resource "grafana_fleet_management_pipeline" "host_metrics" {
      provider = grafana.fm

      name        = "otel_host_metrics"
      config_type = "OTEL"
      contents = templatefile("hostmetrics.otel.yaml.tftpl", {})
      matchers = [
        "env=\"PROD\""
      ]
      enabled = true
    }
    ```

## Terraform 설정 적용하기

터미널에서 모든 설정 파일이 있는 디렉터리로 이동하여 다음 명령을 실행합니다.

1. Terraform 설정 파일이 있는 작업 디렉터리를 초기화합니다.

    ```shell
    terraform init
    ```

1. Terraform 변경 사항을 미리 봅니다.

    ```shell
    terraform plan
    ```

1. 설정을 적용합니다.

    ```shell
    terraform apply
    ```

## 수집기 실행하기

마지막 단계는 수집기를 시작하는 것입니다.
액세스 토큰이 들어 있는 환경 변수를 설정해야 합니다.
이 환경 변수가 없으면 이 가이드에서 사용하는 파이프라인이 작동하지 않습니다.

### Alloy

1. 다음 명령을 실행하여 Alloy 토큰을 확인합니다.

    ```shell
    terraform output -raw alloy_token
    ```

1. 환경 변수 `GCLOUD_RW_API_KEY`를 첫 번째 단계의 값으로 설정합니다.
1. Alloy를 실행합니다.
    Alloy를 시작하거나 다시 시작하는 방법은 [Grafana Alloy 실행하기](https://grafana.com/docs/alloy/latest/set-up/run/)를 참고하세요.

### OpenTelemetry Collector

1. 다음 명령을 실행하여 수집기가 Grafana Cloud로 텔레메트리를 보내는 데 사용하는 Base64로 인코딩된 자격 증명을 내보냅니다.
    `<INSTANCE_ID>`를 실제 인스턴스 ID로 바꿉니다. 이 ID는 Fleet Management 애플리케이션의 **API** 탭에서 확인할 수 있습니다.

    ```shell
    export GCLOUD_BASIC_AUTH_BASE64=$(printf '%s' "<INSTANCE_ID>:$(terraform output -raw otel_token)" | base64 | tr -d '\n')
    ```

1. Supervisor를 시작합니다.

    ```shell
    ./opampsupervisor --config=supervisor.yaml
    ```

## 검증

Terraform 설정의 변경 사항을 적용하고 수집기를 실행한 후 다음을 확인할 수 있어야 합니다.

- 수집기가 Fleet Management **Inventory 탭**에 추가되고, 설정한 `collector_type`(`ALLOY` 또는 `OTEL`)이 표시됩니다.

    [Image: `otelcol-contrib`라는 새 OpenTelemetry Collector가 `env=PROD` 어트리뷰트로 등록되어 있고, 정상 상태이며, 몇 분 전에 마지막으로 수정되었음을 보여 주는 Grafana Cloud의 Fleet Management 인터페이스 Inventory 화면.](https://grafana.com/media/docs/fleet-management/screenshot-fleet-management-terraform-validate-collector-otel.png)

- 파이프라인이 Fleet Management **Remote configuration 탭**에 추가됩니다.

    [Image: `otel_host_metrics`라는 새 OpenTelemetry 설정 파이프라인이 활성 상태임을 보여 주는 Grafana Cloud의 Fleet Management 인터페이스 Remote configuration 화면.](https://grafana.com/media/docs/fleet-management/screenshot-fleet-management-terraform-validate-pipeline-otel.png)

- 텔레메트리가 Grafana Cloud로 내보내집니다. 예를 들어 호스트 메트릭이 Grafana Cloud Metrics에 표시됩니다.

    [Image: 메모리 사용량 그래프를 포함한 OTLP 호스트 메트릭 데이터를 보여 주는 Grafana Cloud의 대시보드.](https://grafana.com/media/docs/fleet-management/screenshot-fleet-management-terraform-validate-host-metrics.png)

## 기타 데이터 소스

Grafana 프로바이더에는 이미 등록된 수집기를 읽는 데 사용할 수 있는 다음 Fleet Management 데이터 소스도 포함되어 있습니다.
이러한 데이터 소스에는 프로바이더 버전 3.22.3 이상이 필요합니다.

| 데이터 소스 | 설명 |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| [`grafana_fleet_management_collector`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/fleet_management_collector) | ID로 단일 수집기를 읽습니다. |
| [`grafana_fleet_management_collectors`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/fleet_management_collectors) | Fleet Management에 등록된 모든 수집기를 나열합니다. |

## 요약

이 가이드에서는 Terraform만으로 Fleet Management용 액세스 정책과 토큰을 생성하고, 원격 어트리뷰트가 있는 Alloy 인스턴스 또는 OpenTelemetry Collector를 등록하고, 수집기 유형에 맞는 설정 파이프라인을 생성했습니다.

Terraform으로 Grafana Cloud를 관리하는 방법을 더 알아보려면 [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.
