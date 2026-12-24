<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-knowledge-graph/prometheus-rules/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Prometheus 규칙 관리하기

[Knowledge Graph](https://grafana.com/docs/grafana-cloud/knowledge-graph/)의 Prometheus 규칙을 사용하면 메트릭 데이터에 대해 평가되는 사용자 지정 기록 규칙과 알림 규칙을 정의할 수 있습니다. 기록 규칙은 자주 사용되거나 계산 비용이 큰 표현식을 미리 계산하고 결과를 새 시계열로 저장합니다. 알림 규칙은 충족되면 알림을 트리거하는 조건을 정의합니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

`grafana_asserts_prom_rule_file` 리소스를 사용하면 이러한 규칙을 코드로 관리할 수 있으므로 버전 관리, 검토 프로세스, 환경 전반의 일관된 배포가 가능합니다.

## 시작하기 전에

Terraform으로 Prometheus 규칙을 관리하려면 다음이 필요합니다.

- Knowledge Graph가 활성화된 Grafana Cloud 스택
- [Knowledge Graph용으로 설정된 Terraform](getting-started.md)
- PromQL과 Prometheus 규칙 개념에 대한 이해

## 기본 기록 규칙 생성하기

기록 규칙을 사용하면 PromQL 표현식을 미리 계산하고 결과를 새 메트릭으로 저장할 수 있습니다. 이는 자주 실행하는 비용이 큰 쿼리에 유용합니다.

`prom-rules.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
# Basic recording rule for request rate
resource "grafana_asserts_prom_rule_file" "request_rates" {
  provider = grafana.asserts

  name   = "request-rates"
  active = true

  group {
    name     = "request_rate_rules"
    interval = "30s"

    rule {
      record = "job:http_requests_total:rate5m"
      expr   = "sum(rate(http_requests_total[5m])) by (job)"

      labels = {
        aggregation = "job"
        source      = "custom"
      }
    }
  }
}
```

## 알림 규칙 생성하기

알림 규칙은 충족되면 알림을 트리거하는 조건을 정의합니다. 알림 규칙을 정의하려면 `record` 대신 `alert` 필드를 사용하세요.

```terraform
# Alerting rules for service health
resource "grafana_asserts_prom_rule_file" "service_alerts" {
  provider = grafana.asserts

  name   = "service-health-alerts"
  active = true

  group {
    name     = "service_health"
    interval = "1m"

    rule {
      alert    = "HighErrorRate"
      expr     = "sum(rate(http_requests_total{code=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m])) > 0.05"
      duration = "5m"

      labels = {
        severity = "critical"
        team     = "platform"
      }

      annotations = {
        summary     = "High error rate detected"
        description = "Error rate is above 5% for the last 5 minutes"
        runbook_url = "https://docs.example.com/runbooks/high-error-rate"
      }
    }

    rule {
      alert    = "ServiceDown"
      expr     = "up == 0"
      duration = "2m"

      labels = {
        severity = "critical"
      }

      annotations = {
        summary     = "Service is down"
        description = "{{ $labels.job }} has been down for more than 2 minutes"
      }
    }
  }
}
```

## 여러 규칙 그룹 생성하기

관련 규칙을 자체 평가 간격이 있는 그룹으로 구성합니다.

```terraform
# Multiple rule groups for comprehensive monitoring
resource "grafana_asserts_prom_rule_file" "comprehensive_rules" {
  provider = grafana.asserts

  name   = "comprehensive-monitoring"
  active = true

  # Latency recording rules
  group {
    name     = "latency_recording"
    interval = "30s"

    rule {
      record = "job:http_request_duration_seconds:p99"
      expr   = "histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (job, le))"

      labels = {
        quantile = "0.99"
      }
    }

    rule {
      record = "job:http_request_duration_seconds:p95"
      expr   = "histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (job, le))"

      labels = {
        quantile = "0.95"
      }
    }

    rule {
      record = "job:http_request_duration_seconds:p50"
      expr   = "histogram_quantile(0.50, sum(rate(http_request_duration_seconds_bucket[5m])) by (job, le))"

      labels = {
        quantile = "0.50"
      }
    }
  }

  # Latency alerting rules
  group {
    name     = "latency_alerts"
    interval = "1m"

    rule {
      alert    = "HighP99Latency"
      expr     = "job:http_request_duration_seconds:p99 > 1"
      duration = "5m"

      labels = {
        severity = "warning"
      }

      annotations = {
        summary     = "High P99 latency detected"
        description = "P99 latency for {{ $labels.job }} is above 1 second"
      }
    }

    rule {
      alert    = "CriticalLatency"
      expr     = "job:http_request_duration_seconds:p99 > 5"
      duration = "2m"

      labels = {
        severity = "critical"
      }

      annotations = {
        summary     = "Critical latency detected"
        description = "P99 latency for {{ $labels.job }} is above 5 seconds"
      }
    }
  }

  # Throughput rules
  group {
    name     = "throughput_rules"
    interval = "1m"

    rule {
      record = "job:http_requests:rate1m"
      expr   = "sum(rate(http_requests_total[1m])) by (job)"
    }

    rule {
      alert    = "LowThroughput"
      expr     = "job:http_requests:rate1m < 10"
      duration = "10m"

      labels = {
        severity = "warning"
      }

      annotations = {
        summary     = "Low throughput detected"
        description = "Request rate for {{ $labels.job }} is below 10 requests per second"
      }
    }
  }
}
```

## 리소스 사용률 규칙 생성하기

인프라 전체의 리소스 사용률을 모니터링하는 규칙을 정의합니다.

```terraform
# Resource utilization monitoring rules
resource "grafana_asserts_prom_rule_file" "resource_utilization" {
  provider = grafana.asserts

  name   = "resource-utilization"
  active = true

  group {
    name     = "cpu_rules"
    interval = "30s"

    rule {
      record = "instance:cpu_utilization:avg5m"
      expr   = "1 - avg(rate(node_cpu_seconds_total{mode=\"idle\"}[5m])) by (instance)"
    }

    rule {
      alert    = "HighCPUUtilization"
      expr     = "instance:cpu_utilization:avg5m > 0.85"
      duration = "10m"

      labels = {
        severity = "warning"
        resource = "cpu"
      }

      annotations = {
        summary     = "High CPU utilization"
        description = "CPU utilization on {{ $labels.instance }} is above 85%"
      }
    }

    rule {
      alert    = "CriticalCPUUtilization"
      expr     = "instance:cpu_utilization:avg5m > 0.95"
      duration = "5m"

      labels = {
        severity = "critical"
        resource = "cpu"
      }

      annotations = {
        summary     = "Critical CPU utilization"
        description = "CPU utilization on {{ $labels.instance }} is above 95%"
      }
    }
  }

  group {
    name     = "memory_rules"
    interval = "30s"

    rule {
      record = "instance:memory_utilization:ratio"
      expr   = "1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)"
    }

    rule {
      alert    = "HighMemoryUtilization"
      expr     = "instance:memory_utilization:ratio > 0.85"
      duration = "10m"

      labels = {
        severity = "warning"
        resource = "memory"
      }

      annotations = {
        summary     = "High memory utilization"
        description = "Memory utilization on {{ $labels.instance }} is above 85%"
      }
    }
  }

  group {
    name     = "disk_rules"
    interval = "1m"

    rule {
      record = "instance:disk_utilization:ratio"
      expr   = "1 - (node_filesystem_avail_bytes{mountpoint=\"/\"} / node_filesystem_size_bytes{mountpoint=\"/\"})"
    }

    rule {
      alert    = "DiskSpaceLow"
      expr     = "instance:disk_utilization:ratio > 0.80"
      duration = "15m"

      labels = {
        severity = "warning"
        resource = "disk"
      }

      annotations = {
        summary     = "Disk space running low"
        description = "Disk utilization on {{ $labels.instance }} is above 80%"
      }
    }
  }
}
```

## Kubernetes 전용 규칙 생성하기

Kubernetes 워크로드를 모니터링하는 규칙을 정의합니다.

```terraform
# Kubernetes workload monitoring rules
resource "grafana_asserts_prom_rule_file" "kubernetes_rules" {
  provider = grafana.asserts

  name   = "kubernetes-workloads"
  active = true

  group {
    name     = "kubernetes_pod_rules"
    interval = "30s"

    rule {
      record = "namespace:pod_restarts:rate1h"
      expr   = "sum(increase(kube_pod_container_status_restarts_total[1h])) by (namespace)"
    }

    rule {
      alert    = "PodCrashLooping"
      expr     = "rate(kube_pod_container_status_restarts_total[15m]) * 60 * 15 > 3"
      duration = "5m"

      labels = {
        severity = "warning"
      }

      annotations = {
        summary     = "Pod is crash looping"
        description = "Pod {{ $labels.namespace }}/{{ $labels.pod }} is restarting frequently"
      }
    }

    rule {
      alert    = "PodNotReady"
      expr     = "kube_pod_status_ready{condition=\"true\"} == 0"
      duration = "10m"

      labels = {
        severity = "warning"
      }

      annotations = {
        summary     = "Pod not ready"
        description = "Pod {{ $labels.namespace }}/{{ $labels.pod }} has been in a non-ready state for more than 10 minutes"
      }
    }
  }

  group {
    name     = "kubernetes_deployment_rules"
    interval = "1m"

    rule {
      record = "deployment:replicas_unavailable:count"
      expr   = "kube_deployment_status_replicas_unavailable"
    }

    rule {
      alert    = "DeploymentReplicasMismatch"
      expr     = "kube_deployment_spec_replicas != kube_deployment_status_replicas_available"
      duration = "10m"

      labels = {
        severity = "warning"
      }

      annotations = {
        summary     = "Deployment replicas mismatch"
        description = "Deployment {{ $labels.namespace }}/{{ $labels.deployment }} has not matched the expected number of replicas for more than 10 minutes"
      }
    }
  }

  group {
    name     = "kubernetes_node_rules"
    interval = "1m"

    rule {
      alert    = "NodeNotReady"
      expr     = "kube_node_status_condition{condition=\"Ready\",status=\"true\"} == 0"
      duration = "5m"

      labels = {
        severity = "critical"
      }

      annotations = {
        summary     = "Kubernetes node not ready"
        description = "Node {{ $labels.node }} has been unready for more than 5 minutes"
      }
    }

    rule {
      alert    = "NodeMemoryPressure"
      expr     = "kube_node_status_condition{condition=\"MemoryPressure\",status=\"true\"} == 1"
      duration = "5m"

      labels = {
        severity = "warning"
      }

      annotations = {
        summary     = "Node under memory pressure"
        description = "Node {{ $labels.node }} is under memory pressure"
      }
    }
  }
}
```

## 조건부 규칙 비활성화 사용하기

`disable_in_groups` 필드를 사용하여 특정 그룹에서 특정 규칙을 비활성화합니다.

```terraform
# Rules with conditional disabling
resource "grafana_asserts_prom_rule_file" "conditional_rules" {
  provider = grafana.asserts

  name   = "conditional-alerting"
  active = true

  group {
    name     = "production_alerts"
    interval = "1m"

    rule {
      alert    = "HighErrorRate"
      expr     = "sum(rate(http_requests_total{code=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m])) > 0.01"
      duration = "5m"

      labels = {
        severity    = "critical"
        environment = "production"
      }

      annotations = {
        summary     = "High error rate in production"
        description = "Error rate is above 1% for the last 5 minutes"
      }

      # Disable this rule in staging group
      disable_in_groups = ["staging_alerts"]
    }
  }

  group {
    name     = "staging_alerts"
    interval = "1m"

    rule {
      alert    = "HighErrorRate"
      expr     = "sum(rate(http_requests_total{code=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m])) > 0.10"
      duration = "10m"

      labels = {
        severity    = "warning"
        environment = "staging"
      }

      annotations = {
        summary     = "High error rate in staging"
        description = "Error rate is above 10% for the last 10 minutes"
      }
    }
  }
}
```

## 비활성 규칙 파일 관리하기

규칙 파일을 삭제하지 않고 전체를 일시적으로 비활성화합니다.

```terraform
# Inactive rules file (not evaluated)
resource "grafana_asserts_prom_rule_file" "experimental_rules" {
  provider = grafana.asserts

  name   = "experimental-rules"
  active = false  # Rules are not evaluated

  group {
    name     = "experimental_alerts"
    interval = "1m"

    rule {
      alert    = "ExperimentalAlert"
      expr     = "some_experimental_metric > 100"
      duration = "5m"

      labels = {
        severity = "info"
      }

      annotations = {
        summary = "Experimental alert triggered"
      }
    }
  }
}
```

## 리소스 레퍼런스

### `grafana_asserts_prom_rule_file`

Knowledge Graph API를 통해 Prometheus 기록 규칙과 알림 규칙을 관리합니다. 이 리소스를 사용하면 메트릭 데이터에 대해 평가되는 사용자 지정 Prometheus 규칙을 생성하고 관리할 수 있습니다.

#### 인수

| 이름 | 유형 | 필수 | 설명 |
| -------- | -------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `name` | `string` | 예 | Prometheus 규칙 파일의 이름입니다. 이 필드는 변경할 수 없으며 변경하면 강제로 다시 생성됩니다. |
| `active` | `bool` | 아니요 | 규칙 파일이 활성 상태인지 여부입니다. 비활성 규칙은 평가되지 않습니다. 기본값은 `true`입니다. |
| `group` | `list(object)` | 예 | Prometheus 규칙 그룹 목록입니다. 자세한 내용은 [group 블록](#group-block)을 참고하세요. |

#### group 블록

각 `group` 블록에는 평가 간격을 공유하는 관련 규칙 집합이 들어 있습니다.

| 이름 | 유형 | 필수 | 설명 |
| ---------- | -------------- | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `name` | `string` | 예 | 규칙 그룹의 이름입니다(예: `latency_monitoring`). |
| `interval` | `string` | 아니요 | 이 그룹의 평가 간격입니다(예: `30s`, `1m`). 지정하지 않으면 전역 평가 간격을 사용합니다. |
| `rule` | `list(object)` | 예 | 이 그룹의 Prometheus 규칙 목록입니다. 자세한 내용은 [rule 블록](#rule-block)을 참고하세요. |

#### rule 블록

각 `rule` 블록은 기록 규칙 또는 알림 규칙을 정의합니다. `record`와 `alert` 중 하나를 지정해야 하며 둘 다 지정할 수는 없습니다.

| 이름 | 유형 | 필수 | 설명 |
| ------------------- | ------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `record` | `string` | 조건부 | 기록 규칙이 출력할 시계열의 이름입니다. `alert`를 지정하지 않으면 필수입니다. |
| `alert` | `string` | 조건부 | 알림 규칙의 알림 이름입니다. `record`를 지정하지 않으면 필수입니다. |
| `expr` | `string` | 예 | 평가할 PromQL 표현식입니다. |
| `duration` | `string` | 아니요 | 알림이 발생하기 전에 조건이 참이어야 하는 시간입니다(예: `5m`). 알림 규칙에만 사용합니다. Prometheus의 `for`에 매핑됩니다. |
| `labels` | `map(string)` | 아니요 | 결과 시계열 또는 알림에 연결할 레이블입니다. |
| `annotations` | `map(string)` | 아니요 | 알림에 추가할 어노테이션입니다(예: `summary`, `description`). 알림 규칙에만 적용됩니다. |
| `disable_in_groups` | `set(string)` | 아니요 | 이 규칙을 비활성화할 그룹 이름 목록입니다. 조건부 규칙 활성화에 유용합니다. |

#### 예제

```terraform
resource "grafana_asserts_prom_rule_file" "example" {
  provider = grafana.asserts

  name   = "example-rules"
  active = true

  group {
    name     = "example_group"
    interval = "1m"

    # Recording rule
    rule {
      record = "job:http_requests:rate5m"
      expr   = "sum(rate(http_requests_total[5m])) by (job)"
    }

    # Alerting rule
    rule {
      alert    = "HighErrorRate"
      expr     = "job:http_errors:rate5m > 0.05"
      duration = "5m"

      labels = {
        severity = "critical"
      }

      annotations = {
        summary     = "High error rate detected"
        description = "Error rate for {{ $labels.job }} is above 5%"
      }
    }
  }
}
```

## 모범 사례

Terraform으로 Prometheus 규칙을 관리할 때는 다음 모범 사례를 고려하세요.

### 규칙 구성

- 관련 규칙을 같은 규칙 그룹으로 묶으세요.
- 규칙에는 목적을 나타내는 설명적인 이름을 사용하세요.
- 평가 요구 사항이 다르면 기록 규칙과 알림 규칙을 서로 다른 그룹으로 분리하세요.
- 기록된 메트릭에는 `level:metric:operation` 같은 일관된 이름 규칙을 사용하세요.

### 기록 규칙

- 자주 실행되는 비용이 큰 쿼리에 기록 규칙을 사용하세요.
- 여러 대시보드나 알림에서 사용하는 집계를 미리 계산하세요.
- 데이터가 변경되는 빈도에 따라 적절한 평가 간격을 선택하세요.
- `job:metric:aggregation` 같은 Prometheus 이름 규칙을 따르세요.

### 알림 규칙

- 알림이 불안정하게 반복되지 않도록 적절한 `duration` 값을 설정하세요.
- 라우팅을 위해 `severity`, `team` 같은 의미 있는 레이블을 포함하세요.
- `summary`, `description`, `runbook_url`을 포함한 포괄적인 어노테이션을 제공하세요.
- 컨텍스트를 제공하려면 어노테이션에 `{{ $labels.job }}` 같은 템플릿 변수를 사용하세요.

### 성능 고려 사항

- 타임아웃이 발생할 수 있는 지나치게 복잡한 PromQL 표현식을 피하세요.
- 적절한 평가 간격을 사용하고 필요한 것보다 더 자주 평가하지 마세요.
- PromQL 쿼리를 Terraform에 추가하기 전에 Grafana에서 테스트하세요.
- 새 시계열을 생성하는 기록 규칙이 카디널리티에 미치는 영향을 고려하세요.

### 테스트 및 검증

- 프로덕션에 배포하기 전에 비프로덕션 환경에서 규칙을 테스트하세요.
- 규칙을 평가하지 않고 준비해 두려면 `active = false` 플래그를 사용하세요.
- 배포 후 새 규칙이 성능에 미치는 영향을 모니터링하세요.
- 사용하지 않는 규칙을 주기적으로 검토하고 정리하세요.

## 검증

Terraform 설정을 적용한 후 다음을 확인합니다.

- 규칙 파일이 생성되어 Knowledge Graph 규칙 설정에 표시됨
- 기록 규칙이 예상한 시계열을 생성함
- 알림 규칙이 올바르게 평가됨
- 알림 임곗값이 예상대로 통지를 트리거함
- 규칙 평가 시간이 허용 가능한 범위 안에 있음
- 규칙 평가 로그에 오류가 나타나지 않음

## 문제 해결

### 규칙이 평가되지 않는 경우

규칙이 평가되지 않으면 다음을 수행합니다.

1. 규칙 파일에 `active = true`가 설정되어 있는지 확인합니다.
2. 규칙 파일 이름이 이름 유효성 검사 규칙(영숫자, 하이픈, 밑줄)을 따르는지 확인합니다.
3. Grafana에서 테스트하여 PromQL 표현식이 유효한지 확인합니다.

### 기록 규칙이 데이터를 생성하지 않는 경우

기록 규칙이 데이터를 생성하지 않으면 다음을 수행합니다.

1. 소스 메트릭이 존재하고 데이터가 있는지 확인합니다.
2. PromQL 표현식이 결과를 반환하는지 확인합니다.
3. 평가 간격이 적절한지 확인합니다.
4. 규칙 평가 로그에서 오류를 검토합니다.

### 알림이 발생하지 않는 경우

알림 규칙이 발생하지 않으면 다음을 수행합니다.

1. 표현식을 수동으로 쿼리하여 조건이 실제로 충족되는지 확인합니다.
2. `duration` 기간이 지났는지 확인합니다.
3. 알림 시스템이 알림을 수신하도록 제대로 설정되어 있는지 확인합니다.
4. 어노테이션 템플릿에 구문 오류가 있는지 검토합니다.

### 규칙을 다시 생성할 때 가져오기 오류

규칙을 다시 생성할 때 오류가 발생하면 다음을 참고하세요.

- `name` 필드는 변경할 수 없으며 변경하면 강제로 다시 생성됩니다.
- 이름이 같은 충돌하는 규칙 파일이 존재하지 않는지 확인하세요.
- 필요한 경우 `terraform import`를 사용하여 기존 리소스를 가져오세요.

## 관련 문서

- [Knowledge Graph용 Terraform 시작하기](getting-started.md)
- [Terraform으로 사용자 지정 모델 규칙 생성하기](custom-model-rules.md)
- [Prometheus 기록 규칙](https://prometheus.io/docs/prometheus/latest/configuration/recording_rules/)
- [Prometheus 알림 규칙](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/)
