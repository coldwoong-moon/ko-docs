<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/grafana-resources/manage-saved-queries/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 저장된 쿼리 관리하기

이 가이드는 [Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 사용하여 쿼리 라이브러리라고도 하는 [저장된 쿼리](../../../visualizations/panels-visualizations/query-transform-data/index.md#saved-queries)를 관리하는 방법을 보여 줍니다. 저장된 쿼리를 코드로 관리하면 쿼리 라이브러리의 버전을 관리하고 여러 Grafana 인스턴스에서 일관되게 유지할 수 있습니다.

!!! note

    저장된 쿼리는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Enterprise 또는 Grafana Cloud 인스턴스. Grafana Cloud 계정 설정에 대한 자세한 내용은 [시작하기](https://grafana.com/docs/grafana-cloud/get-started/)를 참고하세요.
- 컴퓨터에 설치된 Terraform. Terraform 설치 방법에 대한 자세한 내용은 [Terraform 설치 문서](https://developer.hashicorp.com/terraform/install)를 참고하세요.
- 저장된 쿼리에 대한 **Writer** 역할이 있는 서비스 계정 토큰. 자세한 내용은 [역할, 권한, RBAC](../../../visualizations/panels-visualizations/query-transform-data/index.md#roles-permissions-and-rbac) 및 [서비스 계정 토큰](../../../administration/service-accounts/index.md#service-account-tokens)을 참고하세요.

## Grafana 프로바이더 설정하기

`main.tf` 파일을 생성하고 다음을 추가하여 저장된 쿼리 관리에 필요한 인증으로 [Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설정합니다.

```terraform
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = ">= 4.44.0"
    }
  }
}

provider "grafana" {
  url  = "<GRAFANA_URL>"
  auth = "<SERVICE_ACCOUNT_TOKEN>"

  # Required in Grafana Cloud. Remove for Grafana Enterprise.
  stack_id = <STACK_ID>
}
```

다음 자리 표시자를 바꿉니다.

- _`<GRAFANA_URL>`_: Grafana 인스턴스의 URL입니다(예: `https://my-stack.grafana.net/`).
- _`<SERVICE_ACCOUNT_TOKEN>`_: 생성한 서비스 계정 토큰입니다.
- _`<STACK_ID>`_: 숫자로 된 Grafana Cloud 스택 ID입니다(예: `123456`).

저장된 쿼리는 App Platform 리소스입니다. Grafana Cloud에서 프로바이더가 스택에 요청을 보내려면 `stack_id`가 필요합니다. 그렇지 않으면 Terraform이 `HTTP 403 - Forbidden` 오류로 실패합니다. 자세한 내용은 [Grafana Cloud의 App Platform 리소스를 위한 Grafana 프로바이더 설정하기](terraform-app-platform-resources.md)를 참고하세요.

## 저장된 쿼리 리소스 생성하기

`saved-queries.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
resource "grafana_apps_queries_query_v1" "example" {
  metadata {
    uid = "example-saved-query"
  }

  spec {
    title       = "Requests per second"
    description = "Prometheus rate of HTTP requests"
    is_visible  = true
    tags        = ["http", "prometheus"]

    targets {
      properties_json = jsonencode({
        refId = "A"
        expr  = "rate(http_requests_total[$__rate_interval])"
        datasource = {
          type = "prometheus"
          uid  = "my-prometheus-uid"
        }
      })
    }
  }
}
```

데이터 소스 쿼리의 형태는 데이터 소스에 따라 다르므로 각 대상에 저장된 쿼리(`properties_json`), 대상의 변수 대체(`variables_json`), 변수의 값 목록(`value_list_definition_json`)은 원시 JSON 문자열로 전달됩니다. 이를 구성하려면 `jsonencode()`를 사용하세요.

`spec` 블록은 다음 필드를 지원합니다.

| 필드 | 설명 |
| ------------- | --------------------------------------------------------------------------------------------------------------- |
| `title` | 저장된 쿼리의 표시 이름입니다. 필수입니다. |
| `description` | 저장된 쿼리에 대한 더 긴 설명입니다. |
| `is_visible` | 저장된 쿼리가 쿼리 라이브러리에 표시되는지 여부입니다. |
| `is_locked` | 저장된 쿼리가 잠겨 있어 UI에서 편집할 수 없는지 여부입니다. 이는 UI 표시용일 뿐 보안을 위한 것이 아닙니다. |
| `tags` | 저장된 쿼리를 필터링하는 데 사용하는 태그입니다. |
| `targets` | 저장된 쿼리를 구성하는 쿼리 대상입니다. 하나 이상의 대상이 필요합니다. |
| `vars` | 쿼리 대상에 보간할 수 있는 템플릿 변수입니다. |

전체 스키마는 [`grafana_apps_queries_query_v1` 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_queries_query_v1)를 참고하세요.

## 기존 저장된 쿼리 가져오기

기존 저장된 쿼리를 Terraform 관리 아래에 두려면 해당 UID를 사용하여 가져옵니다.

```shell
terraform import grafana_apps_queries_query_v1.example example-saved-query
```

## 요약

이 가이드에서는 Terraform으로 저장된 쿼리를 생성하고 가져오는 방법을 배웠습니다.

저장된 쿼리에 대해 더 알아보려면 [저장된 쿼리](../../../visualizations/panels-visualizations/query-transform-data/index.md#saved-queries)를 참고하세요.
