<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-knowledge-graph/notification-alerts/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 통지 알림 설정하기

[Knowledge Graph](https://grafana.com/docs/grafana-cloud/knowledge-graph/)의 통지 알림 설정을 사용하면 알림이 처리되고 라우팅되는 방식을 관리할 수 있습니다. 알림을 필터링할 일치 레이블을 지정하고, 사용자 지정 레이블을 추가하고, 지속 시간 요구 사항을 설정하고, 음소거를 제어할 수 있습니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

Knowledge Graph UI에서 통지 알림을 설정하는 방법은 [통지 설정하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/notifications/)를 참고하세요.

## 기본 통지 알림 설정

`alert-configs.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
# Basic alert configuration with silencing
resource "grafana_asserts_notification_alerts_config" "prometheus_remote_storage_failures" {
  provider = grafana.asserts

  name = "PrometheusRemoteStorageFailures"

  match_labels = {
    alertname   = "PrometheusRemoteStorageFailures"
    alertgroup  = "prometheus.alerts"
    asserts_env = "prod"
  }

  silenced = true
}

# High severity alert with specific job and context matching
resource "grafana_asserts_notification_alerts_config" "error_buildup_notify" {
  provider = grafana.asserts

  name = "ErrorBuildupNotify"

  match_labels = {
    alertname               = "ErrorBuildup"
    job                     = "acai"
    asserts_request_type    = "inbound"
    asserts_request_context = "/auth"
  }

  silenced = false
}
```

## 추가 레이블과 지속 시간이 있는 통지 알림

사용자 지정 레이블과 시간 요구 사항이 있는 알림을 설정합니다.

```terraform
# Alert with additional labels and custom duration
resource "grafana_asserts_notification_alerts_config" "payment_test_alert" {
  provider = grafana.asserts

  name = "PaymentTestAlert"

  match_labels = {
    alertname         = "PaymentTestAlert"
    additional_labels = "asserts_severity=~\"critical\""
    alertgroup        = "alex-k8s-integration-test.alerts"
  }

  alert_labels = {
    testing = "onetwothree"
  }

  duration = "5m"
  silenced = false
}
```

## 지연 시간 및 성능 통지 알림

지연 시간 및 성능 문제를 모니터링하고 알림을 보냅니다.

```terraform
# Latency alert for shipping service
resource "grafana_asserts_notification_alerts_config" "high_shipping_latency" {
  provider = grafana.asserts

  name = "high shipping latency"

  match_labels = {
    alertname            = "LatencyP99ErrorBuildup"
    job                  = "shipping"
    asserts_request_type = "inbound"
  }

  silenced = false
}

# CPU throttling alert with warning severity
resource "grafana_asserts_notification_alerts_config" "cpu_throttling_sustained" {
  provider = grafana.asserts

  name = "CPUThrottlingSustained"

  match_labels = {
    alertname         = "CPUThrottlingSustained"
    additional_labels = "asserts_severity=~\"warning\""
  }

  silenced = true
}
```

## 인프라 및 서비스 통지 알림

인프라 구성 요소와 서비스에 대한 알림을 설정합니다.

```terraform
# Ingress error rate alert
resource "grafana_asserts_notification_alerts_config" "ingress_error" {
  provider = grafana.asserts

  name = "ingress error"

  match_labels = {
    alertname            = "ErrorRatioBreach"
    job                  = "ingress-nginx-controller-metrics"
    asserts_request_type = "inbound"
  }

  silenced = false
}

# MySQL Galera cluster alert
resource "grafana_asserts_notification_alerts_config" "mysql_galera_not_ready" {
  provider = grafana.asserts

  name = "MySQLGaleraNotReady"

  match_labels = {
    alertname = "MySQLGaleraNotReady"
  }

  silenced = false
}
```

## 리소스 레퍼런스

### `grafana_asserts_notification_alerts_config`

Grafana API를 통해 Knowledge Graph 통지 알림 설정을 관리합니다.

#### 인수

| 이름 | 유형 | 필수 | 설명 |
| -------------- | ------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `name` | `string` | 예 | 통지 알림 설정의 이름입니다. 이 필드는 변경할 수 없으며 변경하면 강제로 다시 생성됩니다. |
| `match_labels` | `map(string)` | 아니요 | 이 통지 알림 설정에서 일치시킬 레이블입니다. 이 설정이 적용되는 알림을 필터링하는 데 사용합니다. |
| `alert_labels` | `map(string)` | 아니요 | 이 통지 알림 설정에서 생성되는 알림에 추가할 레이블입니다. |
| `duration` | `string` | 아니요 | 발생하기 전에 조건이 참이어야 하는 지속 시간입니다(예: '5m', '30s'). Knowledge Graph API의 'for'에 매핑됩니다. |
| `silenced` | `bool` | 아니요 | 이 통지 알림 설정을 음소거할지 여부입니다. 기본값은 `false`입니다. |

#### 예제

```terraform
resource "grafana_asserts_notification_alerts_config" "example" {
  provider = grafana.asserts

  name = "ExampleAlert"

  match_labels = {
    alertname = "HighCPUUsage"
    job       = "monitoring"
  }

  alert_labels = {
    severity = "warning"
    team     = "platform"
  }

  duration = "5m"
  silenced = false
}
```

## 모범 사례

Terraform으로 통지 알림을 관리할 때는 다음 모범 사례를 고려하세요.

### 레이블 관리

- 알림을 정확하게 필터링하려면 `match_labels`에 구체적이고 의미 있는 레이블을 사용하세요.
- 모니터링 구성의 기존 레이블 규칙을 활용하세요.
- 여러 환경 구성에서는 `asserts_env`와 `asserts_site` 레이블 사용을 고려하세요.

### 음소거 전략

- 일시적으로 억제하려면 통지 알림 설정을 삭제하는 대신 `silenced` 매개변수를 사용하세요.
- 음소거한 이유를 Terraform 설정 주석에 기록하세요.
- 음소거된 설정이 여전히 필요한지 정기적으로 검토하세요.

### 지속 시간 설정

- 알림 요구 사항에 따라 적절한 지속 시간 값을 설정하세요.
- 지속 시간을 선택할 때 모니터링되는 조건의 특성을 고려하세요.
- 비슷한 알림 유형에는 일관된 지속 시간 형식을 사용하세요.

## 검증

Terraform 설정을 적용한 후 다음을 확인합니다.

- 통지 알림 설정이 Knowledge Graph 인스턴스에 생성됨
- 설정이 Knowledge Graph UI의 **Observability > Rules > Notify** 아래에 나타남
- 일치 레이블이 의도한 알림을 올바르게 필터링함
- 사용자 지정 레이블이 생성된 알림에 제대로 적용됨

## 관련 문서

- [Knowledge Graph에서 통지 설정하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/notifications/)
- [Knowledge Graph용 Terraform 시작하기](getting-started.md)
- [Knowledge Graph에서 알림 설정하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/alerts/)
