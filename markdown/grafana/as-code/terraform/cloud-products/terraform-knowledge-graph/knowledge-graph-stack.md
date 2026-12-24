<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-knowledge-graph/knowledge-graph-stack/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Knowledge Graph 스택 설정하기

Knowledge Graph 스택 리소스는 Grafana Cloud 스택의 전체 온보딩 흐름을 관리합니다. API 토큰을 프로비저닝하고, 사용 가능한 메트릭을 기반으로 데이터 세트를 설정하고, 스택을 활성화합니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

기본적으로 데이터 세트는 감지된 메트릭을 기반으로 자동 설정됩니다. 메트릭이 비표준 레이블 이름을 사용하는 경우처럼 데이터 세트를 수동으로 설정하려면 `dataset` 블록을 사용하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Cloud 계정([시작하기](https://grafana.com/docs/grafana-cloud/get-started/) 참고)
- 컴퓨터에 설치된 [Terraform](https://www.terraform.io/downloads)
- 설정된 Grafana Terraform 프로바이더([Knowledge Graph용 Terraform 시작하기](getting-started.md) 참고)
- 다음 섹션에서 Terraform으로 필요한 스택 토큰을 생성하는 경우 `accesspolicies:read`, `accesspolicies:write`, `accesspolicies:delete`, `stacks:read`, `stack-service-accounts:write` 범위가 있는 Grafana Cloud 액세스 정책 토큰

## 데이터 세트 유형

다음 데이터 세트 유형을 사용할 수 있습니다.

- **`kubernetes`**: Kubernetes 메트릭입니다. 스택에서 [Kubernetes Monitoring](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/kubernetes-monitoring/)이 활성화되어 있어야 합니다.
- **`otel`**: Application Observability 메트릭입니다. 스택에서 [Application Observability](https://grafana.com/docs/grafana-cloud/monitor-applications/application-observability/)가 활성화되어 있어야 합니다.
- **`prometheus`**: 표준 Prometheus 메트릭입니다.
- **`aws`**: Amazon Web Services 메트릭입니다.

## 필요한 토큰 생성하기

Knowledge Graph 스택을 설정하기 전에 리소스에 필요한 Cloud 액세스 정책 토큰과 Grafana 서비스 계정 토큰을 생성합니다.
`grafana_cloud_access_policy`와 `grafana_cloud_stack_service_account`는 Grafana Cloud API를 호출하므로, [시작하기](getting-started.md)의 `grafana.asserts` 프로바이더와 함께 `cloud_access_policy_token`이 있는 `grafana.cloud` 프로바이더 별칭을 설정합니다.

`knowledge-graph-stack.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
provider "grafana" {
  alias                     = "cloud"
  cloud_access_policy_token = var.cloud_access_policy_token
}

# Create a Cloud Access Policy with required scopes
resource "grafana_cloud_access_policy" "knowledge_graph" {
  provider = grafana.cloud

  name         = "knowledge-graph-stack-policy"
  display_name = "Knowledge Graph Stack Policy"
  region       = var.stack_region

  scopes = [
    "stacks:read",
    "metrics:read",
    "metrics:write",
  ]

  realm {
    type       = "stack"
    identifier = var.stack_id
  }
}

# Create a token from the Cloud Access Policy
resource "grafana_cloud_access_policy_token" "knowledge_graph" {
  provider = grafana.cloud

  name             = "knowledge-graph-stack-token"
  access_policy_id = grafana_cloud_access_policy.knowledge_graph.policy_id
  region           = grafana_cloud_access_policy.knowledge_graph.region
}

# Create a Grafana Service Account for dashboards and Grafana Managed Alerts
resource "grafana_cloud_stack_service_account" "knowledge_graph" {
  provider = grafana.cloud

  stack_slug  = var.stack_slug
  name        = "knowledge-graph-managed-alerts-sa"
  role        = "Admin"
  is_disabled = false
}

resource "grafana_cloud_stack_service_account_token" "knowledge_graph" {
  provider = grafana.cloud

  stack_slug         = var.stack_slug
  service_account_id = grafana_cloud_stack_service_account.knowledge_graph.id
  name               = "knowledge-graph-managed-alerts-token"
}

variable "cloud_access_policy_token" {
  description = "A Grafana Cloud Access Policy token for managing access policies and stack service accounts"
  type        = string
  sensitive   = true
}

variable "stack_id" {
  description = "The Grafana Cloud stack ID"
  type        = string
}

variable "stack_slug" {
  description = "The Grafana Cloud stack slug"
  type        = string
}

variable "stack_region" {
  description = "The region of the Grafana Cloud stack, for example prod-us-east-0"
  type        = string
}
```

`terraform.tfvars` 파일 등에서 다음 변수를 설정합니다.

- `cloud_access_policy_token`: Grafana Cloud 액세스 정책 토큰
- `stack_id`: Grafana Cloud 스택 ID
- `stack_slug`: Grafana Cloud 스택 슬러그
- `stack_region`: Grafana Cloud 스택의 리전(예: `prod-us-east-0`)

## 자동 감지된 데이터 세트를 사용하는 기본 스택 설정

가장 간단한 설정은 토큰을 프로비저닝하고 사용 가능한 메트릭을 기반으로 데이터 세트를 자동 감지합니다. 메트릭이 표준 레이블 이름을 사용하는 경우 권장되는 방식입니다.

`knowledge-graph-stack.tf`에 다음을 추가합니다.

```terraform
resource "grafana_asserts_stack" "main" {
  provider = grafana.asserts

  cloud_access_policy_token = grafana_cloud_access_policy_token.knowledge_graph.token
  grafana_token             = grafana_cloud_stack_service_account_token.knowledge_graph.key
}
```

이 설정을 적용하면 리소스가 다음을 수행합니다.

1. Grafana Cloud, Mimir, 어설션 감지기용 API 토큰을 프로비저닝합니다.
1. 스택의 메트릭을 기반으로 사용 가능한 데이터 세트를 자동 감지합니다.
1. 감지된 데이터 세트로 스택을 활성화합니다.

## 데이터 세트 수동으로 설정하기

사용자 지정 환경 레이블처럼 메트릭이 비표준 레이블 이름을 사용하는 경우 수동 설정을 사용합니다. 각 `dataset` 블록은 하나의 데이터 세트 유형을 설정합니다.

```terraform
resource "grafana_asserts_stack" "manual" {
  provider = grafana.asserts

  cloud_access_policy_token = grafana_cloud_access_policy_token.knowledge_graph.token
  grafana_token             = grafana_cloud_stack_service_account_token.knowledge_graph.key

  dataset {
    type = "kubernetes"

    filter_group {
      env_label  = "deployment_environment"
      site_label = "cluster"

      env_label_values  = ["production", "staging"]
      site_label_values = ["us-east-1", "eu-west-1"]
    }
  }
}
```

!!! note

    하나 이상의 `dataset` 블록을 지정하면 자동 감지를 건너뜁니다. 설정하려는 모든 데이터 세트를 정의해야 합니다.

## 필터가 있는 여러 데이터 세트 설정하기

사용자 지정 레이블 매핑과 메트릭 필터가 있는 여러 데이터 세트 유형을 설정합니다.

```terraform
resource "grafana_asserts_stack" "multi_dataset" {
  provider = grafana.asserts

  cloud_access_policy_token = grafana_cloud_access_policy_token.knowledge_graph.token
  grafana_token             = grafana_cloud_stack_service_account_token.knowledge_graph.key

  dataset {
    type = "kubernetes"

    filter_group {
      env_label  = "deployment_environment"
      site_label = "cluster"

      env_label_values  = ["production", "staging"]
      site_label_values = ["us-east-1", "eu-west-1"]
    }
  }

  dataset {
    type = "prometheus"

    filter_group {
      env_label = "environment"
      env_name  = "prod"

      filter {
        name     = "region"
        operator = "=~"
        values   = ["us-.*", "eu-.*"]
      }
    }
  }
}
```

## 리소스 레퍼런스

### `grafana_asserts_stack`

Grafana API를 통해 Knowledge Graph 스택 설정을 관리합니다. 이 리소스는 토큰 프로비저닝, 데이터 세트 설정, 스택 활성화를 포함한 전체 온보딩 흐름을 처리합니다.

#### 인수

| 이름 | 유형 | 필수 | 설명 |
| --------------------------- | -------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cloud_access_policy_token` | `string` | 예 | `stacks:read`, `metrics:read`, `metrics:write` 범위가 있는 Grafana Cloud 액세스 정책 토큰입니다. Grafana Cloud API 접근, Mimir 인증, 어설션 감지기 웹훅 인증에 사용합니다. 민감한 값입니다. |
| `grafana_token` | `string` | 아니요 | 대시보드와 Grafana 관리형 알림을 설치하기 위한 Grafana 서비스 계정 토큰입니다. `grafana_cloud_stack_service_account_token`을 사용하여 생성합니다. 민감한 값입니다. |
| `dataset` | `list(object)` | 아니요 | 수동 데이터 세트 설정입니다. 지정하면 자동 감지를 건너뜁니다. 자세한 내용은 [dataset 블록](#dataset-block)을 참고하세요. |

#### 어트리뷰트

| 이름 | 유형 | 설명 |
| --------- | -------- | --------------------------------------- |
| `enabled` | `bool` | 스택이 현재 활성화되어 있는지 여부입니다. |
| `status` | `string` | 스택의 현재 온보딩 상태입니다. |
| `version` | `int` | 설정 버전 번호입니다. |

#### dataset 블록

각 `dataset` 블록은 다음을 지원합니다.

| 이름 | 유형 | 필수 | 설명 |
| ------------------ | -------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `type` | `string` | 예 | 데이터 세트 유형입니다. `kubernetes`, `otel`, `prometheus`, `aws` 중 하나입니다. |
| `disabled_vendors` | `list(string)` | 아니요 | 이 데이터 세트에서 비활성화할 벤더 목록입니다. |
| `filter_group` | `list(object)` | 아니요 | 사용자 지정 레이블 매핑을 위한 필터 그룹입니다. 자세한 내용은 [filter group 블록](#filter-group-block)을 참고하세요. |

#### filter group 블록

각 `filter_group` 블록은 다음을 지원합니다.

| 이름 | 유형 | 필수 | 설명 |
| ------------------- | -------------- | -------- | --------------------------------------------------------------------------------------------------------- |
| `env_label` | `string` | 아니요 | 환경에 사용하는 메트릭 레이블 이름입니다(예: `env`, `environment`, `deployment_environment`). |
| `env_name` | `string` | 아니요 | 환경의 알아보기 쉬운 이름입니다. |
| `site_label` | `string` | 아니요 | 사이트 또는 클러스터에 사용하는 메트릭 레이블 이름입니다. |
| `env_label_values` | `list(string)` | 아니요 | 일치시킬 환경 레이블의 특정 값입니다. |
| `site_label_values` | `list(string)` | 아니요 | 일치시킬 사이트 레이블의 특정 값입니다. |
| `filter` | `list(object)` | 아니요 | 추가 메트릭 필터입니다. 자세한 내용은 [filter 블록](#filter-block)을 참고하세요. |

#### filter 블록

각 `filter` 블록은 다음을 지원합니다.

| 이름 | 유형 | 필수 | 설명 |
| ---------- | -------------- | -------- | ---------------------------------------------- |
| `name` | `string` | 예 | 필터링할 레이블 이름입니다. |
| `operator` | `string` | 예 | 필터 연산자입니다. `=`, `!=`, `=~`, `!~` 중 하나입니다. |
| `values` | `list(string)` | 예 | 일치시킬 값입니다. |

#### 예제

```terraform
resource "grafana_asserts_stack" "example" {
  provider = grafana.asserts

  cloud_access_policy_token = grafana_cloud_access_policy_token.knowledge_graph.token
  grafana_token             = grafana_cloud_stack_service_account_token.knowledge_graph.key

  dataset {
    type = "kubernetes"

    filter_group {
      env_label         = "deployment_environment"
      site_label        = "cluster"
      env_label_values  = ["production"]
      site_label_values = ["us-east-1"]
    }
  }
}
```

## 모범 사례

Terraform으로 Knowledge Graph 스택을 설정할 때는 다음 모범 사례를 고려하세요.

### 토큰 관리

- 필요한 범위만 있는 Knowledge Graph 스택 전용 Cloud 액세스 정책을 생성하세요.
- 단일 관리자 토큰을 공유하는 대신 용도별로 별도의 서비스 계정을 사용하세요.
- 토큰을 정기적으로 교체하고 Terraform의 민감한 변수 처리를 사용하여 로그에 토큰이 노출되지 않도록 하세요.
- 토큰을 시크릿 관리 시스템에 저장하고 Terraform 변수를 통해 참조하세요.

### 데이터 세트 설정

- 자동 감지된 데이터 세트로 시작하고 필요한 경우에만 수동 설정으로 전환하세요.
- 수동 설정을 사용할 때는 모니터링하려는 모든 데이터 세트를 정의하세요.
- 구체적인 `env_label_values`와 `site_label_values`를 사용하여 모니터링 범위를 제한하세요.
- 먼저 비프로덕션 스택에서 데이터 세트 설정을 테스트하세요.

### 필터 그룹

- 메트릭이 비표준 레이블 이름을 사용하는 경우 필터 그룹을 사용하세요.
- `env_label`과 `site_label` 값을 Prometheus 메트릭의 실제 레이블 이름과 일치시키세요.
- 여러 리전이나 환경에서 값을 유연하게 일치시키려면 필터에 정규식 연산자(`=~`, `!~`)를 사용하세요.
- 예측 가능한 동작을 위해 데이터 세트 간에 필터 설정을 일관되게 유지하세요.

## 검증

Terraform 설정을 적용한 후 다음을 확인합니다.

- `enabled` 출력 어트리뷰트를 확인했을 때 스택 상태가 활성화된 것으로 표시됨
- `status` 어트리뷰트가 온보딩 성공을 나타냄
- 데이터 세트가 Knowledge Graph UI에서 올바르게 설정됨
- `grafana_token`을 제공한 경우 대시보드와 알림 규칙이 설치됨

Terraform 출력을 사용하여 스택 상태를 검사할 수 있습니다.

```terraform
output "stack_enabled" {
  value       = grafana_asserts_stack.main.enabled
  description = "Whether the Knowledge Graph stack is enabled"
}

output "stack_status" {
  value       = grafana_asserts_stack.main.status
  description = "Current onboarding status of the stack"
}

output "stack_version" {
  value       = grafana_asserts_stack.main.version
  description = "Configuration version number"
}
```

## 관련 문서

- [Knowledge Graph 문서](https://grafana.com/docs/grafana-cloud/knowledge-graph/)
- [Knowledge Graph용 Terraform 시작하기](getting-started.md)
- [Grafana Terraform 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)
- [Cloud 액세스 정책](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/)
- [서비스 계정](../../../../administration/service-accounts/index.md)
