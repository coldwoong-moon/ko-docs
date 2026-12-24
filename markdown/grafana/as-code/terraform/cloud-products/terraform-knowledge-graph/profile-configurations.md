<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-knowledge-graph/profile-configurations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 프로파일 상관관계 설정하기

[Knowledge Graph](https://grafana.com/docs/grafana-cloud/knowledge-graph/)의 프로파일 설정을 사용하면 지속적 프로파일링 데이터를 쿼리하고 엔터티와 연관시키는 방법을 정의할 수 있습니다. 성능 프로파일링을 위한 데이터 소스, 엔터티 일치 규칙, 레이블 매핑을 지정할 수 있습니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

Knowledge Graph UI에서 프로파일 상관관계를 설정하는 방법은 [프로파일 상관관계 설정하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/profiles-correlation/)를 참고하세요.

## 기본 프로파일 설정

`profile-configs.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
# Basic profile configuration for services
resource "grafana_asserts_profile_config" "production" {
  provider = grafana.asserts

  name            = "production"
  priority        = 1000
  default_config  = false
  data_source_uid = "grafanacloud-profiles"

  match {
    property = "asserts_entity_type"
    op       = "="
    values   = ["Service"]
  }

  match {
    property = "deployment_environment"
    op       = "="
    values   = ["production", "staging"]
  }

  entity_property_to_profile_label_mapping = {
    "cluster"        = "k8s_cluster_name"
    "namespace"      = "k8s_namespace_name"
    "container"      = "k8s_container_name"
    "otel_service"   = "service_name"
    "otel_namespace" = "service_namespace"
  }
}
```

## 여러 일치 규칙이 있는 프로파일 설정

여러 엔터티 일치 기준으로 프로파일 상관관계를 설정합니다.

```terraform
# Development environment profile configuration
resource "grafana_asserts_profile_config" "development" {
  provider = grafana.asserts

  name            = "development"
  priority        = 2000
  default_config  = false
  data_source_uid = "pyroscope-dev"

  match {
    property = "asserts_entity_type"
    op       = "="
    values   = ["Service"]
  }

  match {
    property = "deployment_environment"
    op       = "="
    values   = ["development", "testing"]
  }

  match {
    property = "asserts_site"
    op       = "="
    values   = ["us-east-1"]
  }

  match {
    property = "service"
    op       = "="
    values   = ["api"]
  }

  entity_property_to_profile_label_mapping = {
    "cluster"        = "k8s_cluster_name"
    "namespace"      = "k8s_namespace_name"
    "container"      = "k8s_container_name"
    "otel_service"   = "service_name"
    "otel_namespace" = "service_namespace"
    "pod"            = "k8s_pod_name"
  }
}
```

## 최소 프로파일 설정

모든 엔터티에 대한 최소 설정을 생성합니다.

```terraform
# Minimal configuration for all entities
resource "grafana_asserts_profile_config" "minimal" {
  provider = grafana.asserts

  name            = "minimal"
  priority        = 3000
  default_config  = false
  data_source_uid = "pyroscope-minimal"

  match {
    property = "asserts_entity_type"
    op       = "IS NOT NULL"
    values   = []
  }

  entity_property_to_profile_label_mapping = {
    "cluster"        = "k8s_cluster_name"
    "otel_service"   = "service_name"
    "otel_namespace" = "service_namespace"
  }
}
```

## 복잡한 일치 규칙이 있는 고급 프로파일 설정

여러 연산과 고급 일치 규칙으로 프로파일을 설정합니다.

```terraform
# Advanced configuration with multiple operations
resource "grafana_asserts_profile_config" "advanced" {
  provider = grafana.asserts

  name            = "advanced"
  priority        = 1500
  default_config  = false
  data_source_uid = "pyroscope-advanced"

  match {
    property = "service_type"
    op       = "CONTAINS"
    values   = ["web", "api"]
  }

  match {
    property = "deployment_environment"
    op       = "<>"
    values   = ["test"]
  }

  match {
    property = "team"
    op       = "IS NOT NULL"
    values   = []
  }

  match {
    property = "cpu_threshold"
    op       = ">="
    values   = ["80"]
  }

  entity_property_to_profile_label_mapping = {
    "service_type"   = "service_type"
    "team"           = "team_owner"
    "environment"    = "deployment_env"
    "version"        = "app_version"
    "region"         = "cloud_region"
    "node"           = "k8s_node_name"
  }
}
```

## 리소스 레퍼런스

### `grafana_asserts_profile_config`

Grafana API를 통해 Knowledge Graph 프로파일 설정을 관리합니다.

#### 인수

| 이름 | 유형 | 필수 | 설명 |
| ------------------------------------------ | -------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `name` | `string` | 예 | 프로파일 설정의 이름입니다. 이 필드는 변경할 수 없으며 변경하면 강제로 다시 생성됩니다. |
| `priority` | `number` | 예 | 프로파일 설정의 우선순위입니다. 숫자가 낮을수록 우선순위가 높습니다. |
| `default_config` | `bool` | 예 | 기본 설정인지 여부입니다. 기본 설정은 삭제할 수 없습니다. |
| `data_source_uid` | `string` | 예 | 쿼리할 데이터 소스의 UID입니다(예: Pyroscope 인스턴스). |
| `match` | `list(object)` | 아니요 | 엔터티 프로퍼티에 대한 일치 규칙 목록입니다. 자세한 내용은 [match 블록](#match-block)을 참고하세요. |
| `entity_property_to_profile_label_mapping` | `map(string)` | 아니요 | 상관관계를 위한 엔터티 프로퍼티와 프로파일 레이블의 매핑입니다. |

#### match 블록

각 `match` 블록은 다음을 지원합니다.

| 이름 | 유형 | 필수 | 설명 |
| ---------- | -------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `property` | `string` | 예 | 일치시킬 엔터티 프로퍼티입니다. |
| `op` | `string` | 예 | 일치에 사용할 연산입니다. `=`, `<>`, `<`, `>`, `<=`, `>=`, `IS NULL`, `IS NOT NULL`, `STARTS WITH`, `CONTAINS` 중 하나입니다. |
| `values` | `list(string)` | 예 | 일치시킬 값입니다. `IS NULL`과 `IS NOT NULL` 연산에서는 비워 둘 수 있습니다. |

#### 예제

```terraform
resource "grafana_asserts_profile_config" "example" {
  provider = grafana.asserts

  name            = "example-profiles"
  priority        = 1000
  default_config  = false
  data_source_uid = "pyroscope-prod"

  match {
    property = "asserts_entity_type"
    op       = "="
    values   = ["Service", "Pod"]
  }

  match {
    property = "deployment_environment"
    op       = "STARTS WITH"
    values   = ["prod"]
  }

  entity_property_to_profile_label_mapping = {
    "service"     = "service_name"
    "namespace"   = "k8s_namespace_name"
    "environment" = "deployment_env"
    "cluster"     = "k8s_cluster_name"
    "container"   = "k8s_container_name"
  }
}
```

## 모범 사례

Terraform으로 프로파일 상관관계를 설정할 때는 다음 모범 사례를 고려하세요.

### 우선순위 관리

- 더 구체적인 설정에 더 낮은 우선순위 번호를 할당하세요.
- 우선순위 번호가 낮을수록 우선순위가 높습니다(설정은 우선순위 오름차순으로 평가됩니다).
- 설정 유형별로 일관된 우선순위 범위를 사용하세요.
- 우선순위를 할당한 이유를 기록하세요.

### 데이터 소스 설정

- 데이터 소스 UID가 실제 Pyroscope 또는 프로파일링 시스템과 일치하는지 확인하세요.
- 설정을 적용하기 전에 데이터 소스 연결을 테스트하세요.
- 프로파일 설정에는 목적을 나타내는 설명적인 이름을 사용하세요.
- 환경마다 별도의 데이터 소스를 사용하는 것을 고려하세요.

### 레이블 매핑 전략

- 모든 프로파일 설정에서 엔터티 프로퍼티를 일관되게 매핑하세요.
- 프로파일링 표준에 맞는 의미 있는 프로파일 레이블 이름을 사용하세요.
- 매핑 관계를 설정 주석에 기록하세요.
- 매핑된 레이블이 프로파일 데이터에 존재하는지 확인하세요.
- 레이블 이름을 지속적 프로파일링 구성(Pyroscope, Grafana Agent 등)에 맞추세요.

### 일치 규칙 설계

- 넓은 범위의 일치 규칙으로 시작하여 필요에 따라 다듬으세요.
- 엔터티 모델에 존재하는 구체적인 프로퍼티 이름을 사용하세요.
- 배포하기 전에 샘플 데이터로 일치 규칙을 테스트하세요.
- 엔터티를 정확하게 대상으로 지정하려면 여러 일치 규칙을 조합하세요.
- 숫자 임곗값 또는 성능 기반 필터링에는 비교 연산자(`<`, `>`, `<=`, `>=`)를 활용하세요.

### 지속적 프로파일링 통합

- 프로파일링 에이전트가 적절한 레이블로 설정되어 있는지 확인하세요.
- 프로파일링 인프라 전체에서 일관된 레이블 이름을 사용하세요.
- 포괄적인 상관관계를 위해 서비스 수준과 인프라 수준의 프로퍼티를 모두 매핑하세요.
- Kubernetes 배포에서는 파드, 노드, 컨테이너 정보를 포함하는 것을 고려하세요.
- 프로파일 상관관계를 테스트하여 예상대로 작동하는지 확인하세요.

## 검증

Terraform 설정을 적용한 후 다음을 확인합니다.

- 프로파일 설정이 Knowledge Graph 인스턴스에 생성됨
- 설정이 Knowledge Graph UI의 **Observability > Configuration > Profiles** 아래에 나타남
- 엔터티에서 드릴다운할 때 프로파일 상관관계가 작동함
- 레이블 매핑이 엔터티 프로퍼티를 프로파일 레이블로 올바르게 변환함
- 일치 규칙이 엔터티를 제대로 필터링함
- 프로파일 쿼리가 Knowledge Graph UI에서 예상한 결과를 반환함
- Knowledge Graph를 통해 접근할 때 플레임 그래프와 프로파일링 데이터가 올바르게 표시됨

## 관련 문서

- [Knowledge Graph에서 프로파일 상관관계 설정하기](https://grafana.com/docs/grafana-cloud/knowledge-graph/configure/profiles-correlation/)
- [Knowledge Graph용 Terraform 시작하기](getting-started.md)
- [Pyroscope 문서](https://grafana.com/docs/pyroscope/latest/)
- [Grafana Agent 프로파일링](https://grafana.com/docs/agent/latest/flow/reference/components/pyroscope.scrape/)
