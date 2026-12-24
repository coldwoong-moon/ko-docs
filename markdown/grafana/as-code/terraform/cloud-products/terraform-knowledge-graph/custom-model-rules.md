<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-knowledge-graph/custom-model-rules/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 사용자 지정 모델 규칙 생성하기

[Knowledge Graph](https://grafana.com/docs/grafana-cloud/knowledge-graph/)의 사용자 지정 모델 규칙을 사용하면 Prometheus 쿼리를 기반으로 엔터티를 발견하고 모델링하는 방법을 정의할 수 있습니다. 이러한 규칙으로 사용자 지정 엔터티 유형을 생성하고, 관계를 정의하고, 추가 데이터로 보강하는 방법을 지정할 수 있습니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

Knowledge Graph UI에서 엔터티와 관계를 관리하는 방법은 [엔터티 및 관계 관리하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/manage-entities-relations/)를 참고하세요.

## 기본 사용자 지정 모델 규칙

`custom-model-rules.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
# Basic custom model rule for services
resource "grafana_asserts_custom_model_rules" "basic_service" {
  provider = grafana.asserts

  name = "basic-service-model"

  rules {
    entity {
      type = "Service"
      name = "service"

      defined_by {
        query = "up{job!=''}"
        label_values = {
          service = "job"
        }
        literals = {
          _source = "up_query"
        }
      }
    }
  }
}
```

## 범위와 조회가 있는 고급 서비스 모델

환경 범위 지정과 관계 매핑이 있는 서비스 엔터티를 정의합니다.

```terraform
# Advanced service model with environment scoping
resource "grafana_asserts_custom_model_rules" "advanced_service" {
  provider = grafana.asserts

  name = "advanced-service-model"

  rules {
    entity {
      type = "Service"
      name = "workload | service | job"

      scope = {
        namespace = "namespace"
        env       = "asserts_env"
        site      = "asserts_site"
      }

      lookup = {
        workload  = "workload | deployment | statefulset | daemonset | replicaset"
        service   = "service"
        job       = "job"
        proxy_job = "job"
      }

      defined_by {
        query = "up{job!='', asserts_env!=''}"
        label_values = {
          service     = "service"
          job         = "job"
          workload    = "workload"
          namespace   = "namespace"
        }
        literals = {
          _source = "up_with_workload"
        }
      }

      defined_by {
        query    = "up{job='maintenance'}"
        disabled = true
      }
    }
  }
}
```

## 다중 엔터티 모델 설정

단일 설정에서 여러 엔터티 유형을 정의합니다.

```terraform
# Multiple entity types in a single model
resource "grafana_asserts_custom_model_rules" "multi_entity" {
  provider = grafana.asserts

  name = "kubernetes-entities"

  rules {
    # Service entity
    entity {
      type = "Service"
      name = "service"

      scope = {
        namespace = "namespace"
        cluster   = "cluster"
      }

      defined_by {
        query = "up{service!=''}"
        label_values = {
          service   = "service"
          namespace = "namespace"
          cluster   = "cluster"
        }
      }
    }

    # Pod entity
    entity {
      type = "Pod"
      name = "Pod"

      scope = {
        namespace = "namespace"
        cluster   = "cluster"
      }

      lookup = {
        service   = "service"
        workload  = "workload"
      }

      defined_by {
        query = "kube_pod_info{pod!=''}"
        label_values = {
          Pod       = "pod"
          namespace = "namespace"
          cluster   = "cluster"
          service   = "service"
        }
        literals = {
          _entity_type = "Pod"
        }
      }
    }

    # Namespace entity
    entity {
      type = "Namespace"
      name = "namespace"

      scope = {
        cluster = "cluster"
      }

      defined_by {
        query = "kube_namespace_status_phase{namespace!=''}"
        label_values = {
          namespace = "namespace"
          cluster   = "cluster"
        }
      }
    }
  }
}
```

## 보강이 있는 복잡한 엔터티

여러 데이터 소스와 보강이 있는 서비스 엔터티를 생성합니다.

```terraform
# Service entity with enrichment from multiple sources
resource "grafana_asserts_custom_model_rules" "enriched_service" {
  provider = grafana.asserts

  name = "enriched-service-model"

  rules {
    entity {
      type = "Service"
      name = "service"

      enriched_by = [
        "prometheus_metrics",
        "kubernetes_metadata",
        "application_logs"
      ]

      scope = {
        environment = "asserts_env"
        region      = "asserts_site"
        team        = "team"
      }

      lookup = {
        deployment = "workload"
        Pod        = "pod"
        container  = "container"
      }

      # Primary definition from service up metrics
      defined_by {
        query = "up{service!='', asserts_env!=''}"
        label_values = {
          service     = "service"
          environment = "asserts_env"
          region      = "asserts_site"
          team        = "team"
        }
        literals = {
          _primary_source = "service_up"
        }
      }

      # Secondary definition from application metrics
      defined_by {
        query = "http_requests_total{service!=''}"
        label_values = {
          service     = "service"
          environment = "environment"
          version     = "version"
        }
        literals = {
          _secondary_source = "http_metrics"
        }
      }

      # Disabled definition for testing
      defined_by {
        query    = "test_metric{service!=''}"
        disabled = true
      }
    }
  }
}
```

## 데이터베이스 및 인프라 엔터티

데이터베이스와 인프라 엔터티 모델을 정의합니다.

```terraform
# Database and infrastructure entity models
resource "grafana_asserts_custom_model_rules" "infrastructure" {
  provider = grafana.asserts

  name = "infrastructure-entities"

  rules {
    # Database entity
    entity {
      type = "Database"
      name = "database_instance"

      scope = {
        environment = "env"
        region      = "region"
      }

      lookup = {
        host     = "instance"
        port     = "port"
        db_name  = "database"
      }

      defined_by {
        query = "mysql_up{instance!=''}"
        label_values = {
          database_instance = "instance"
          database         = "database"
          env             = "environment"
          region          = "region"
        }
        literals = {
          _db_type = "mysql"
        }
        metric_value = "1"
      }

      defined_by {
        query = "postgres_up{instance!=''}"
        label_values = {
          database_instance = "instance"
          database         = "datname"
          env             = "environment"
        }
        literals = {
          _db_type = "postgresql"
        }
      }
    }

    # Load balancer entity
    entity {
      type = "LoadBalancer"
      name = "lb_instance"

      scope = {
        environment = "env"
      }

      defined_by {
        query = "haproxy_up{proxy!=''}"
        label_values = {
          lb_instance = "instance"
          proxy      = "proxy"
          env        = "environment"
        }
        literals = {
          _lb_type = "haproxy"
        }
      }
    }
  }
}
```

## 리소스 레퍼런스

### `grafana_asserts_custom_model_rules`

Grafana API를 통해 Knowledge Graph 사용자 지정 모델 규칙을 관리합니다. 이 리소스를 사용하면 고급 매핑 및 보강 기능을 갖춘 Prometheus 쿼리를 기반으로 사용자 지정 엔터티 모델을 정의할 수 있습니다.

#### 인수

| 이름 | 유형 | 필수 | 설명 |
| ------- | -------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `name` | `string` | 예 | 사용자 지정 모델 규칙의 이름입니다. 이 필드는 변경할 수 없으며 변경하면 강제로 다시 생성됩니다. |
| `rules` | `list(object)` | 예 | 엔터티 정의가 포함된 규칙 설정입니다. 자세한 내용은 [rules 블록](#rules-block)을 참고하세요. |

#### rules 블록

각 `rules` 블록은 다음을 지원합니다.

| 이름 | 유형 | 필수 | 설명 |
| -------- | -------------- | -------- | ------------------------------------------------------------------------------- |
| `entity` | `list(object)` | 예 | 엔터티 정의 목록입니다. 자세한 내용은 [entity 블록](#entity-block)을 참고하세요. |

#### entity 블록

각 `entity` 블록은 다음을 지원합니다.

| 이름 | 유형 | 필수 | 설명 |
| ------------- | -------------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `type` | `string` | 예 | 엔터티의 유형입니다(예: Service, Pod, Namespace). |
| `name` | `string` | 예 | 엔터티의 이름 패턴입니다. 파이프로 구분된 대안을 포함할 수 있습니다. |
| `defined_by` | `list(object)` | 예 | 이 엔터티를 정의하는 쿼리 목록입니다. 자세한 내용은 [`defined_by` 블록](#defined_by-block)을 참고하세요. |
| `disabled` | `bool` | 아니요 | 이 엔터티를 비활성화할지 여부입니다. 기본값은 `false`입니다. |
| `enriched_by` | `list(string)` | 아니요 | 엔터티의 보강 소스 목록입니다. |
| `lookup` | `map(string)` | 아니요 | 서로 다른 레이블 이름을 연관시키는 엔터티의 조회 매핑입니다. |
| `scope` | `map(string)` | 아니요 | 이 엔터티 유형의 경계를 정의하는 범위 레이블입니다. |

#### `defined_by` 블록

각 `defined_by` 블록은 다음을 지원합니다.

| 이름 | 유형 | 필수 | 설명 |
| -------------- | ------------- | -------- | ------------------------------------------------------------------------- |
| `query` | `string` | 예 | 이 엔터티를 정의하는 Prometheus 쿼리입니다. |
| `disabled` | `bool` | 아니요 | 이 쿼리를 비활성화할지 여부입니다. 기본값은 `false`입니다. |
| `label_values` | `map(string)` | 아니요 | 쿼리 결과에서 엔터티 어트리뷰트를 추출하기 위한 레이블 값 매핑입니다. |
| `literals` | `map(string)` | 아니요 | 엔터티에 정적 어트리뷰트를 추가하기 위한 리터럴 값 매핑입니다. |
| `metric_value` | `string` | 아니요 | 쿼리 결과에서 사용할 메트릭 값입니다. |

!!! note

    `defined_by` 쿼리에 `disabled = true`를 설정하면 `query` 필드만 일치에 사용됩니다. 블록의 다른 모든 필드는 무시됩니다.

## 모범 사례

Terraform으로 사용자 지정 모델 규칙을 생성할 때는 다음 모범 사례를 고려하세요.

### 엔터티 모델

- 실제 인프라와 애플리케이션 아키텍처를 반영하도록 엔터티 모델을 설계하세요.
- 사용자 지정 모델 규칙에는 목적과 범위를 나타내는 설명적인 이름을 사용하세요.
- 기본 엔터티 정의로 시작하여 필요에 따라 점차 복잡성을 더하세요.
- `scope` 매개변수로 명확한 엔터티 범위를 정의하여 환경, 리전, 팀별로 엔터티를 구성하세요.

### 쿼리 설계 및 성능

- 모니터링 시스템에 과부하를 주지 않는 효율적인 Prometheus 쿼리를 작성하세요.
- 모델 규칙에 사용하기 전에 Prometheus 쿼리를 독립적으로 테스트하세요.
- 가능하면 구체적인 레이블 필터를 사용하여 쿼리 범위를 줄이세요.
- 엔터티 정의가 카디널리티에 미치는 영향을 고려하세요.
- 디버깅 중에 문제가 있는 쿼리를 일시적으로 비활성화하려면 `disabled` 플래그를 사용하세요.

### 관계 및 보강

- `lookup` 매핑을 사용하여 서로 다른 엔터티 유형 간의 관계를 설정하세요.
- `enriched_by`를 활용하여 엔터티 보강을 위한 추가 데이터 소스를 지정하세요.
- 명확하고 설명적인 이름을 사용하여 Prometheus 레이블을 엔터티 어트리뷰트에 매핑하세요.
- 의미 있는 `literals`를 사용하여 엔터티 식별에 도움이 되는 정적 메타데이터를 추가하세요.

### 레이블 및 어트리뷰트 관리

- 인프라 전체에서 일관된 레이블 지정 규칙을 수립하세요.
- `label_values`를 사용하여 메트릭에서 동적 어트리뷰트를 추출하세요.
- 사용자 지정 리터럴의 의미와 예상 값을 문서화하세요.
- 관계를 제대로 발견할 수 있도록 서로 다른 엔터티 정의에서 레이블 이름이 일치하는지 확인하세요.

## 검증

Terraform 설정을 적용한 후 다음을 확인합니다.

- 사용자 지정 모델 규칙이 Knowledge Graph 인스턴스에 적용됨
- 정의된 쿼리에 따라 엔터티가 발견됨
- 엔터티 관계와 보강이 예상대로 작동함
- 엔터티 그래프에 올바른 엔터티 유형과 연결이 표시됨
- 쿼리가 과도한 부하를 일으키지 않고 잘 실행됨

## 관련 문서

- [Knowledge Graph에서 엔터티 및 관계 관리하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/manage-entities-relations/)
- [Knowledge Graph용 Terraform 시작하기](getting-started.md)
- [Knowledge Graph 기본 사항](https://grafana.com/docs/grafana-cloud/knowledge-graph/knowledge-graph-basics/)
