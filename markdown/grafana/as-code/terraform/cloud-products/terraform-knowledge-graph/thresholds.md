<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-knowledge-graph/thresholds/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 임곗값 설정하기

[Knowledge Graph](https://grafana.com/docs/grafana-cloud/knowledge-graph/)의 임곗값 설정을 사용하면 요청, 리소스, 상태 어설션의 사용자 지정 임곗값을 정의할 수 있습니다. 이러한 설정은 서비스와 인프라를 모니터링하기 위한 구체적인 한도와 조건을 지정하는 데 도움이 됩니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

Knowledge Graph UI에서 임곗값을 관리하는 방법은 [임곗값 관리하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/manage-thresholds/)를 참고하세요.

## 기본 임곗값 설정

`thresholds.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
# Basic threshold configuration with all three types
resource "grafana_asserts_thresholds" "basic" {
  provider = grafana.asserts

  request_thresholds {
    entity_name     = "payment-service"
    assertion_name  = "ErrorRatioBreach"
    request_type    = "inbound"
    request_context = "/charge"
    value           = 0.01
  }

  resource_thresholds {
    assertion_name = "Saturation"
    resource_type  = "container"
    container_name = "worker"
    source         = "metrics"
    severity       = "warning"
    value          = 75
  }

  health_thresholds {
    assertion_name = "ServiceDown"
    expression     = "up < 1"
    entity_type    = "Service"
  }
}
```

## 요청 임곗값 설정

다양한 서비스 요청 유형과 컨텍스트에 대한 임곗값을 설정합니다.

```terraform
# Multiple request thresholds for different services
resource "grafana_asserts_thresholds" "request_thresholds" {
  provider = grafana.asserts

  request_thresholds {
    entity_name     = "api-service"
    assertion_name  = "ErrorRatioBreach"
    request_type    = "inbound"
    request_context = "/api/v1/users"
    value           = 0.02
  }

  request_thresholds {
    entity_name     = "api-service"
    assertion_name  = "LatencyP99ErrorBuildup"
    request_type    = "inbound"
    request_context = "/api/v1/orders"
    value           = 500
  }

  request_thresholds {
    entity_name     = "payment-gateway"
    assertion_name  = "RequestRateAnomaly"
    request_type    = "outbound"
    request_context = "/payment/process"
    value           = 1000
  }
}
```

## 리소스 임곗값 설정

다양한 심각도 수준에 대한 리소스 임곗값을 정의합니다.

```terraform
# Resource thresholds for different severity levels
resource "grafana_asserts_thresholds" "resource_thresholds" {
  provider = grafana.asserts

  resource_thresholds {
    assertion_name = "Saturation"
    resource_type  = "container"
    container_name = "web-server"
    source         = "metrics"
    severity       = "warning"
    value          = 75
  }

  resource_thresholds {
    assertion_name = "Saturation"
    resource_type  = "container"
    container_name = "web-server"
    source         = "metrics"
    severity       = "critical"
    value          = 90
  }

  resource_thresholds {
    assertion_name = "ResourceRateBreach"
    resource_type  = "Pod"
    container_name = "database"
    source         = "logs"
    severity       = "warning"
    value          = 80
  }
}
```

## 상태 임곗값 설정

Prometheus 표현식으로 상태 확인을 설정합니다.

```terraform
# Health thresholds with Prometheus expressions
resource "grafana_asserts_thresholds" "health_thresholds" {
  provider = grafana.asserts

  health_thresholds {
    assertion_name = "ServiceDown"
    expression     = "up{job=\"api-service\"} < 1"
    entity_type    = "Service"
  }

  health_thresholds {
    assertion_name = "HighMemoryUsage"
    expression     = "memory_usage_percent > 85"
    entity_type    = "Service"
  }

  health_thresholds {
    assertion_name = "DatabaseConnectivity"
    expression     = "db_connection_pool_active / db_connection_pool_max > 0.9"
    entity_type    = "Service"
  }
}
```

## 포괄적인 임곗값 설정

프로덕션 환경을 위한 포괄적인 임곗값을 정의합니다.

```terraform
# Production environment with comprehensive thresholds
resource "grafana_asserts_thresholds" "production" {
  provider = grafana.asserts

  request_thresholds {
    entity_name     = "frontend"
    assertion_name  = "ErrorRatioBreach"
    request_type    = "inbound"
    request_context = "/"
    value           = 0.005
  }

  request_thresholds {
    entity_name     = "backend-api"
    assertion_name  = "LatencyP99ErrorBuildup"
    request_type    = "inbound"
    request_context = "/api"
    value           = 200
  }

  resource_thresholds {
    assertion_name = "Saturation"
    resource_type  = "container"
    container_name = "frontend"
    source         = "metrics"
    severity       = "warning"
    value          = 70
  }

  resource_thresholds {
    assertion_name = "Saturation"
    resource_type  = "container"
    container_name = "backend-api"
    source         = "metrics"
    severity       = "critical"
    value          = 85
  }

  health_thresholds {
    assertion_name = "ServiceDown"
    expression     = "up < 1"
    entity_type    = "Service"
  }

  health_thresholds {
    assertion_name = "NodeDown"
    expression     = "up{job=\"node-exporter\"} < 1"
    entity_type    = "Service"
  }
}
```

## 리소스 레퍼런스

### `grafana_asserts_thresholds`

Grafana API를 통해 Knowledge Graph 임곗값 설정을 관리합니다. 이 리소스를 사용하면 요청, 리소스, 상태 어설션의 사용자 지정 임곗값을 정의할 수 있습니다.

#### 인수

| 이름 | 유형 | 필수 | 설명 |
| --------------------- | ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| `request_thresholds` | `block list` | 아니요 | 요청 임곗값 설정 목록입니다. 자세한 내용은 [요청 임곗값 블록](#request-thresholds-block)을 참고하세요. |
| `resource_thresholds` | `block list` | 아니요 | 리소스 임곗값 설정 목록입니다. 자세한 내용은 [리소스 임곗값 블록](#resource-thresholds-block)을 참고하세요. |
| `health_thresholds` | `block list` | 아니요 | 상태 임곗값 설정 목록입니다. 자세한 내용은 [상태 임곗값 블록](#health-thresholds-block)을 참고하세요. |

#### 요청 임곗값 블록

각 `request_thresholds` 블록은 다음을 지원합니다.

| 이름 | 유형 | 필수 | 설명 |
| ----------------- | -------- | -------- | ------------------------------------------------------ |
| `entity_name` | `string` | 예 | 임곗값을 적용할 엔터티의 이름입니다. |
| `assertion_name` | `string` | 예 | 설정할 어설션의 이름입니다. |
| `request_type` | `string` | 예 | 요청 유형입니다(inbound, outbound). |
| `request_context` | `string` | 예 | 임곗값을 적용할 요청 컨텍스트 또는 경로입니다. |
| `value` | `number` | 예 | 임곗값입니다. |

#### 리소스 임곗값 블록

각 `resource_thresholds` 블록은 다음을 지원합니다.

| 이름 | 유형 | 필수 | 설명 |
| ---------------- | -------- | -------- | ---------------------------------------------------- |
| `assertion_name` | `string` | 예 | 설정할 어설션의 이름입니다. |
| `resource_type` | `string` | 예 | 리소스 유형입니다(container, Pod, node). |
| `container_name` | `string` | 예 | 임곗값을 적용할 컨테이너의 이름입니다. |
| `source` | `string` | 예 | 메트릭의 소스입니다(metrics, logs). |
| `severity` | `string` | 예 | 심각도 수준입니다(warning, critical). |
| `value` | `number` | 예 | 임곗값입니다. |

#### 상태 임곗값 블록

각 `health_thresholds` 블록은 다음을 지원합니다.

| 이름 | 유형 | 필수 | 설명 |
| ---------------- | -------- | -------- | ------------------------------------------------------------------------------------ |
| `assertion_name` | `string` | 예 | 설정할 어설션의 이름입니다. |
| `expression` | `string` | 예 | 상태 확인을 위한 Prometheus 표현식입니다. |
| `entity_type` | `string` | 예 | 상태 임곗값의 엔터티 유형입니다(예: Service, Pod, Namespace, Volume). |
| `alert_category` | `string` | 아니요 | 상태 임곗값의 선택적 알림 범주 레이블입니다. |

#### 예제

```terraform
resource "grafana_asserts_thresholds" "example" {
  provider = grafana.asserts

  request_thresholds {
    entity_name     = "api-service"
    assertion_name  = "ErrorRatioBreach"
    request_type    = "inbound"
    request_context = "/api/v1/users"
    value           = 0.02
  }

  resource_thresholds {
    assertion_name = "Saturation"
    resource_type  = "container"
    container_name = "web-server"
    source         = "metrics"
    severity       = "warning"
    value          = 75
  }

  health_thresholds {
    assertion_name = "ServiceDown"
    expression     = "up{job=\"api-service\"} < 1"
    entity_type    = "Service"
  }
}
```

## 모범 사례

Terraform으로 임곗값을 설정할 때는 다음 모범 사례를 고려하세요.

### 임곗값 설정 관리

- 서비스 수준 목표(SLO)에 따라 적절한 임곗값을 설정하세요.
- 서로 다른 심각도 수준(warning, critical)을 사용하여 에스컬레이션 경로를 만드세요.
- 먼저 비프로덕션 환경에서 임곗값 설정을 테스트하세요.
- 임곗값의 효과를 모니터링하고 실제 성능 데이터에 따라 값을 조정하세요.

### 요청 임곗값 모범 사례

- 중요한 사용자 대상 엔드포인트에 요청 임곗값을 설정하세요.
- 요청 유형(inbound와 outbound)별로 다른 임곗값을 설정하세요.
- 특정 API 경로에 임곗값을 설정할 때 요청 컨텍스트를 고려하세요.
- 오류 비율 임곗값을 사용하여 서비스 성능 저하를 일찍 포착하세요.
- 과거 성능 데이터를 검토하여 현실적인 임곗값을 설정하세요.

### 리소스 임곗값 모범 사례

- 인프라 용량에 따라 리소스 임곗값을 설정하세요.
- 마이크로서비스 아키텍처에는 컨테이너별 임곗값을 사용하세요.
- 단계적인 에스컬레이션을 위해 warning 임곗값과 critical 임곗값을 모두 설정하세요.
- 리소스 사용률 패턴을 모니터링하여 현실적인 임곗값을 설정하세요.
- 리소스 사용량의 계절적 또는 주기적 패턴을 고려하세요.

### 상태 임곗값 모범 사례

- 서비스 상태를 정확하게 반영하는 Prometheus 표현식을 사용하세요.
- 상태 확인 표현식을 적용하기 전에 독립적으로 테스트하세요.
- 중요한 종속성과 외부 서비스에 상태 임곗값을 설정하세요.
- 복잡한 상태 확인에는 복합 표현식을 사용하세요.
- 표현식이 과도한 부하를 일으키지 않고 효율적으로 실행되도록 하세요.

### 값 선택 지침

- 보수적으로 시작하고 실제 성능에 따라 조정하세요.
- 비율 기반 메트릭에는 백분율(0~1 범위)을 사용하세요.
- 지연 시간 임곗값에는 밀리초를 사용하세요.
- 특정 임곗값을 선택한 이유를 기록하세요.
- 시스템의 변화에 따라 임곗값을 정기적으로 검토하고 업데이트하세요.

## 검증

Terraform 설정을 적용한 후 다음을 확인합니다.

- 임곗값 설정이 Knowledge Graph 인스턴스에 적용됨
- 설정이 Knowledge Graph UI의 **Observability > Rules > Thresholds** 아래에 나타남
- 요청 임곗값이 지정된 서비스의 위반을 올바르게 식별함
- 리소스 임곗값이 적절한 심각도 수준에서 트리거됨
- 상태 임곗값이 서비스 상태를 정확하게 반영함
- 임곗값이 SLO 약정과 일치함

## 관련 문서

- [Knowledge Graph에서 임곗값 관리하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/manage-thresholds/)
- [Knowledge Graph용 Terraform 시작하기](getting-started.md)
- [Knowledge Graph에서 알림 설정하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/alerts/)
