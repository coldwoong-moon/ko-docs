<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-knowledge-graph/suppressed-assertions/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 억제된 어설션 설정하기

억제된 어설션 설정을 사용하면 [Knowledge Graph](https://grafana.com/docs/grafana-cloud/knowledge-graph/)에서 레이블 일치를 기반으로 특정 알림이나 어설션을 비활성화할 수 있습니다. 이는 유지 관리 기간, 테스트 환경, 또는 특정 유형의 알림을 일시적으로 억제하려는 경우에 유용합니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

Knowledge Graph UI에서 인사이트를 억제하는 방법은 [인사이트 억제하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/troubleshoot-infra-apps/suppress-insights/)를 참고하세요.

## 기본 억제된 어설션 설정

`suppressed-assertions.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
# Basic suppressed alert configuration for maintenance
resource "grafana_asserts_suppressed_assertions_config" "maintenance_window" {
  provider = grafana.asserts

  name = "MaintenanceWindow"

  match_labels = {
    service     = "api-service"
    maintenance = "true"
  }
}

# Suppress specific alertname during deployment
resource "grafana_asserts_suppressed_assertions_config" "deployment_suppression" {
  provider = grafana.asserts

  name = "DeploymentSuppression"

  match_labels = {
    alertname = "HighLatency"
    job       = "web-service"
    env       = "staging"
  }
}

# Suppress alerts for specific test environment
resource "grafana_asserts_suppressed_assertions_config" "test_environment_suppression" {
  provider = grafana.asserts

  name = "TestEnvironmentSuppression"

  match_labels = {
    alertgroup  = "test.alerts"
    environment = "test"
  }
}
```

## 서비스별 억제 설정

유지 관리 또는 운영 활동 중에 특정 서비스의 알림을 억제합니다.

```terraform
# Suppress alerts for specific services during maintenance
resource "grafana_asserts_suppressed_assertions_config" "api_service_maintenance" {
  provider = grafana.asserts

  name = "APIServiceMaintenance"

  match_labels = {
    service     = "api-gateway"
    job         = "api-gateway"
    maintenance = "scheduled"
  }
}

# Suppress database alerts during backup operations
resource "grafana_asserts_suppressed_assertions_config" "database_backup" {
  provider = grafana.asserts

  name = "DatabaseBackupSuppression"

  match_labels = {
    service     = "postgresql"
    job         = "postgres-exporter"
    backup_mode = "active"
  }
}

# Suppress monitoring system alerts during updates
resource "grafana_asserts_suppressed_assertions_config" "monitoring_update" {
  provider = grafana.asserts

  name = "MonitoringSystemUpdate"

  match_labels = {
    service = "prometheus"
    job     = "prometheus"
    update  = "in_progress"
  }
}
```

## 환경 및 팀 기반 억제

환경이나 팀을 기반으로 억제 규칙을 생성합니다.

```terraform
# Suppress all alerts for development environment
resource "grafana_asserts_suppressed_assertions_config" "dev_environment" {
  provider = grafana.asserts

  name = "DevelopmentEnvironmentSuppression"

  match_labels = {
    environment = "development"
    team        = "platform"
  }
}

# Suppress alerts for specific team during their maintenance window
resource "grafana_asserts_suppressed_assertions_config" "team_maintenance" {
  provider = grafana.asserts

  name = "TeamMaintenanceWindow"

  match_labels = {
    team        = "backend"
    maintenance = "team_scheduled"
    timezone    = "UTC"
  }
}

# Suppress alerts for staging environment during testing
resource "grafana_asserts_suppressed_assertions_config" "staging_testing" {
  provider = grafana.asserts

  name = "StagingTestingSuppression"

  match_labels = {
    environment = "staging"
    testing     = "automated"
    job         = "integration-tests"
  }
}
```

## 알림 유형 및 심각도 기반 억제

유형이나 심각도를 기반으로 알림을 억제합니다.

```terraform
# Suppress low severity alerts during business hours
resource "grafana_asserts_suppressed_assertions_config" "low_severity_business_hours" {
  provider = grafana.asserts

  name = "LowSeverityBusinessHours"

  match_labels = {
    severity = "warning"
    timezone = "business_hours"
  }
}

# Suppress specific alert types during known issues
resource "grafana_asserts_suppressed_assertions_config" "known_issue_suppression" {
  provider = grafana.asserts

  name = "KnownIssueSuppression"

  match_labels = {
    alertname = "HighMemoryUsage"
    service   = "legacy-service"
    issue_id  = "LEG-123"
  }
}

# Suppress infrastructure alerts during planned maintenance
resource "grafana_asserts_suppressed_assertions_config" "infrastructure_maintenance" {
  provider = grafana.asserts

  name = "InfrastructureMaintenance"

  match_labels = {
    alertgroup = "infrastructure.alerts"
    maintenance_type = "planned"
    affected_services = "all"
  }
}
```

## 복잡한 다중 레이블 억제

여러 레이블로 복잡한 억제 규칙을 정의합니다.

```terraform
# Complex suppression for multi-service deployments
resource "grafana_asserts_suppressed_assertions_config" "multi_service_deployment" {
  provider = grafana.asserts

  name = "MultiServiceDeploymentSuppression"

  match_labels = {
    deployment_id = "deploy-2024-01-15"
    services      = "api,worker,frontend"
    environment   = "production"
    deployment_type = "blue_green"
  }
}

# Suppress alerts for specific cluster during maintenance
resource "grafana_asserts_suppressed_assertions_config" "cluster_maintenance" {
  provider = grafana.asserts

  name = "ClusterMaintenanceSuppression"

  match_labels = {
    cluster     = "production-cluster-1"
    maintenance = "cluster_upgrade"
    affected_nodes = "all"
    estimated_duration = "2h"
  }
}

# Suppress alerts for specific region during network issues
resource "grafana_asserts_suppressed_assertions_config" "regional_network_issue" {
  provider = grafana.asserts

  name = "RegionalNetworkIssueSuppression"

  match_labels = {
    region      = "us-west-2"
    issue_type  = "network"
    affected_services = "external_dependencies"
    incident_id = "NET-456"
  }
}
```

## 리소스 레퍼런스

### `grafana_asserts_suppressed_assertions_config`

Grafana API를 통해 Knowledge Graph 억제된 어설션 설정을 관리합니다.

#### 인수

| 이름 | 유형 | 필수 | 설명 |
| -------------- | ------------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `name` | `string` | 예 | 억제된 어설션 설정의 이름입니다. 이 필드는 변경할 수 없으며 변경하면 강제로 다시 생성됩니다. |
| `match_labels` | `map(string)` | 아니요 | 이 억제된 어설션 설정에서 일치시킬 레이블입니다. 억제할 알림을 결정하는 데 사용합니다. |

#### 예제

```terraform
resource "grafana_asserts_suppressed_assertions_config" "example" {
  provider = grafana.asserts

  name = "ExampleSuppression"

  match_labels = {
    alertname = "TestAlert"
    env       = "development"
  }
}
```

## 모범 사례

Terraform으로 억제된 어설션을 관리할 때는 다음 모범 사례를 고려하세요.

### 억제 전략

- 억제 규칙은 영구적인 해결책이 아니라 일시적인 상황에 사용하세요.
- 억제하는 이유를 Terraform 설정 주석에 기록하세요.
- 억제 규칙을 검토할 만료 날짜나 미리 알림을 설정하세요.
- 반복되는 오탐을 억제하기보다 알림 임곗값을 수정하는 것이 좋습니다.

### 레이블 일치 규칙

- 의도하지 않은 알림이 억제되지 않도록 일치 레이블을 구체적으로 지정하세요.
- 먼저 비프로덕션 환경에서 억제 규칙을 테스트하세요.
- 억제의 목적과 범위를 나타내는 설명적인 이름을 사용하세요.
- 레이블에 관련 컨텍스트를 포함하세요(예: 인시던트 ID, 유지 관리 기간).

### 수명 주기 관리

- 활성 억제 규칙이 여전히 필요한지 정기적으로 검토하세요.
- 유지 관리 기간이나 배포 후에는 억제 규칙을 제거하거나 업데이트하세요.
- 버전 관리를 사용하여 억제 규칙이 언제, 왜 추가되었는지 추적하세요.
- 억제 규칙을 활성화하거나 비활성화하는 시간 기반 자동화 사용을 고려하세요.

## 검증

Terraform 설정을 적용한 후 다음을 확인합니다.

- 억제된 어설션 설정이 Knowledge Graph 인스턴스에서 활성 상태임
- 설정이 Knowledge Graph UI의 **Observability > Rules > Suppress** 아래에 나타남
- 일치하는 알림이 제대로 억제됨
- 억제 규칙이 의도하지 않은 알림에 영향을 주지 않음

## 관련 문서

- [Knowledge Graph에서 인사이트 억제하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/troubleshoot-infra-apps/suppress-insights/)
- [Knowledge Graph용 Terraform 시작하기](getting-started.md)
- [알림 설정하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/notifications/)
