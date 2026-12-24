<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/zipkin/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Zipkin 데이터 소스 설정하기

이 문서에서는 연결 설정, 인증, 트레이스에서 로그로 및 트레이스에서 메트릭으로 통합, YAML 또는 Terraform을 사용한 프로비저닝을 포함하여 Grafana에서 Zipkin 데이터 소스를 설정하는 방법을 설명합니다.

## 시작하기 전에

데이터 소스를 설정하기 전에 다음이 준비되어 있는지 확인합니다.

- **Grafana 권한:** 조직 관리자 역할
- **Zipkin 인스턴스:** Grafana 서버에서 접근할 수 있는 실행 중인 Zipkin 인스턴스

## 데이터 소스 추가하기

Zipkin 데이터 소스를 추가하려면 다음을 수행합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `Zipkin`을 입력합니다.
1. **Zipkin**을 선택합니다.
1. **Add new data source**를 클릭합니다.

## 설정 구성하기

다음 표는 Zipkin 데이터 소스의 기본 설정을 설명합니다.

| 설정 | 설명 |
| ----------- | ---------------------------------------------------------------- |
| **Name** | 패널과 쿼리에서 데이터 소스를 가리키는 데 사용되는 이름입니다. |
| **Default** | 켜면 이 데이터 소스가 새 패널의 기본 데이터 소스가 됩니다. |
| **URL** | `http://localhost:9411` 같은 Zipkin 인스턴스의 URL입니다. |

## 인증

Zipkin 데이터 소스는 다음 인증 방법을 지원합니다.

- **기본 인증:** Zipkin 인스턴스에 인증할 사용자 이름과 비밀번호를 제공합니다.
- **TLS 클라이언트 인증:** 상호 TLS를 위한 클라이언트 인증서를 설정합니다.
- **OAuth ID 전달:** 사용자의 OAuth 토큰을 Zipkin 인스턴스로 전달합니다.
- **자격 증명 포함:** 교차 사이트 요청에 자격 증명(쿠키, TLS 클라이언트 인증서)을 보냅니다.

**Additional settings** 안에 있는 **Advanced HTTP settings** 섹션에서 사용자 지정 헤더와 TLS 설정을 구성할 수도 있습니다.

## 트레이스에서 로그로

[그림: Trace to logs 설정](https://grafana.com/media/docs/tempo/tempo-trace-to-logs-9-4.png)

!!! note

    Grafana Cloud를 사용하는 경우 이 기능에 접근하려면 [Cloud Portal에서 지원 티켓](https://grafana.com/profile/org#support)을 엽니다.

**Trace to logs** 설정은 Grafana를 Zipkin과 통합할 때 사용할 수 있는 [트레이스에서 로그로 기능](../../../visualizations/explore/trace-integration.md)을 설정합니다. 이 기능을 사용하면 트레이스 뷰의 스팬에서 관련 로그로 바로 이동할 수 있습니다.

트레이스에서 로그로 기능을 설정하는 방법은 두 가지입니다.

- 기본 쿼리가 있는 간소화된 설정을 사용하거나
- [템플릿 언어](../../../visualizations/dashboards/variables/variable-syntax.md)를 사용하여 트레이스나 스팬의 변수를 보간할 수 있는 사용자 지정 쿼리를 설정합니다.

### 간단한 설정 사용하기

1. 드롭다운 목록에서 대상 데이터 소스를 선택합니다.

    **Open advanced data source picker**를 클릭하여 데이터 소스 추가를 포함한 더 많은 옵션을 볼 수도 있습니다.

1. 시작 및 종료 시간 이동을 설정합니다. 로그 타임스탬프가 트레이스에 있는 스팬의 타임스탬프와 정확히 일치하지 않을 수 있으므로 원하는 로그를 찾으려면 시간 범위를 넓히거나 이동해야 할 수 있습니다.
1. 로그 쿼리에 사용할 태그를 선택합니다. 트레이스에서 로그로 스팬 링크가 나타나려면 설정한 태그가 스팬 어트리뷰트나 리소스에 있어야 합니다. 필요에 따라 태그의 새 이름을 설정할 수 있습니다. 태그 이름에 점이 있고 대상 데이터 소스가 레이블에 점을 허용하지 않는 경우에 유용합니다. 예를 들어 `http.status`를 `http_status`로 다시 매핑할 수 있습니다.
1. 로그에 트레이스 ID나 스팬 ID가 일관되게 포함되어 있으면 필요에 따라 **Filter by trace ID** 및/또는 **Filter by span ID** 설정을 켜서 로그를 추가로 필터링합니다.

### 사용자 지정 쿼리 설정하기

1. 드롭다운 목록에서 대상 데이터 소스를 선택합니다.

    **Open advanced data source picker**를 클릭하여 데이터 소스 추가를 포함한 더 많은 옵션을 볼 수도 있습니다.

1. 시작 및 종료 시간 이동을 설정합니다. 로그 타임스탬프가 트레이스에 있는 스팬의 타임스탬프와 정확히 일치하지 않을 수 있으므로 원하는 로그를 찾으려면 시간 범위를 넓히거나 이동해야 할 수 있습니다.
1. 필요에 따라 매핑할 태그를 선택합니다. 이러한 태그는 사용자 지정 쿼리에서 `${__tags}` 변수로 사용할 수 있습니다. 이 변수는 매핑된 태그를 데이터 소스에 적합한 구문의 목록으로 보간하며 스팬에 있는 태그만 포함합니다. 필요에 따라 태그의 새 이름을 설정할 수 있습니다. 태그 이름에 점이 있고 대상 데이터 소스가 레이블에 점을 허용하지 않는 경우에 유용합니다. 예를 들어 `http.status`를 `http_status`로 다시 매핑할 수 있습니다. 여기에서 태그를 매핑하지 않아도 `method="${__span.tags.method}"`처럼 쿼리에서 모든 태그를 사용할 수 있습니다.
1. **Filter by trace ID**와 **Filter by span ID** 설정은 사용자 지정 쿼리와 함께 사용할 수 없으므로 건너뜁니다.
1. **Use custom query**를 켭니다.
1. 로그를 쿼리하는 데 사용할 사용자 지정 쿼리를 지정합니다. 다양한 변수를 사용하여 쿼리를 현재 스팬과 관련되게 만들 수 있습니다. 유효하지 않은 쿼리가 만들어지는 것을 방지하기 위해 모든 변수가 비어 있지 않은 값으로 보간된 경우에만 링크가 나타납니다.

### 사용자 지정 쿼리의 변수

변수를 사용하려면 `${}`로 감쌉니다. 예: `${__span.name}`.

| 변수 이름 | 설명 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **\_\_tags** | 이 변수는 UI의 태그 매핑을 사용하여 특정 데이터 소스 구문의 레이블 매처 문자열을 만듭니다. 이 변수는 스팬에 있는 태그만 사용합니다. 스팬에 해당 태그 중 하나만 있어도 링크가 만들어집니다. 쿼리가 유용하기 위해 모든 태그가 필요하지는 않은 경우 사용할 수 있습니다. |
| **\_\_span.spanId** | 스팬의 ID입니다. |
| **\_\_span.traceId** | 트레이스의 ID입니다. |
| **\_\_span.duration** | 스팬의 기간입니다. |
| **\_\_span.name** | 스팬의 이름입니다. |
| **\_\_span.tags** | 스팬에 있는 태그의 네임스페이스입니다. `version`이라는 특정 태그에 접근하려면 `${__span.tags.version}`을 사용합니다. 태그에 점이 포함되어 있으면 `${__span.tags["http.status"]}`로 접근합니다. |
| **\_\_trace.traceId** | 트레이스의 ID입니다. |
| **\_\_trace.duration** | 트레이스의 기간입니다. |
| **\_\_trace.name** | 트레이스의 이름입니다. |

### 트레이스에서 로그로 설정

다음 표는 트레이스에서 로그로 설정 옵션을 설명합니다.

| 설정 이름 | 설명 |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Data source** | 대상 데이터 소스를 정의합니다. Loki, Elasticsearch, Splunk, OpenSearch, FalconLogScale, Google Cloud Logging, VictoriaMetrics Logs 데이터 소스를 선택할 수 있습니다. |
| **Span start time shift** | 스팬의 시작 시간을 기준으로 로그 쿼리의 시작 시간을 이동합니다. `5s`, `1m`, `3h` 같은 시간 단위를 사용할 수 있습니다. 시간을 과거로 확장하려면 음수 값을 사용합니다. 기본값: `0`. |
| **Span end time shift** | 스팬의 종료 시간을 기준으로 로그 쿼리의 종료 시간을 이동합니다. 시간 단위를 사용할 수 있습니다. 기본값: `0`. |
| **Tags** | 로그 쿼리에 사용할 태그를 정의합니다. 기본값: `cluster`, `hostname`, `namespace`, `pod`, `service.name`, `service.namespace`. 대상 데이터 소스에서 점이 허용되지 않으면 태그 이름을 변경하여 점을 제거할 수 있습니다. 예를 들어 `http.status`를 `http_status`로 매핑합니다. |
| **Filter by trace ID** | 로그 쿼리에 트레이스 ID를 덧붙일지 전환합니다. |
| **Filter by span ID** | 로그 쿼리에 스팬 ID를 덧붙일지 전환합니다. |
| **Use custom query** | 보간을 사용하는 사용자 지정 쿼리의 사용 여부를 전환합니다. |
| **Query** | 사용자 지정 쿼리를 작성하는 입력입니다. 변수 보간을 사용하여 스팬의 변수로 쿼리를 사용자 지정합니다. |

## 트레이스에서 메트릭으로

**Trace to metrics** 설정을 사용하면 트레이스 뷰의 스팬에서 설정된 메트릭 데이터 소스의 메트릭 쿼리로 이동할 수 있습니다.

트레이스에서 메트릭으로를 설정하려면 다음을 수행합니다.

1. 드롭다운 목록에서 대상 데이터 소스를 선택합니다.

    **Open advanced data source picker**를 클릭하여 데이터 소스 추가를 포함한 더 많은 옵션을 볼 수도 있습니다.

1. 원하는 연결된 쿼리를 만듭니다.

| 설정 이름 | 설명 |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Data source** | 대상 데이터 소스를 정의합니다. |
| **Tags** | 연결된 쿼리에서 사용되는 태그를 정의합니다. 키는 스팬 어트리뷰트 이름을 설정하고, 선택적 값은 해당하는 메트릭 레이블 이름을 설정합니다. 예를 들어 `k8s.pod`를 `pod`에 매핑할 수 있습니다. 이 태그를 쿼리에 보간하려면 `$__tags` 키워드를 사용합니다. |

연결된 각 쿼리는 다음으로 구성됩니다.

- **Link Label:** *(선택 사항)* 연결된 쿼리를 설명하는 레이블입니다.
- **Query:** 트레이스에서 메트릭 데이터 소스로 이동할 때 실행되는 쿼리입니다. `$__tags` 키워드를 사용하여 태그를 보간합니다. 예를 들어 태그 `k8s.pod=pod`와 `cluster`로 `requests_total{$__tags}` 쿼리를 설정하면 결과는 `requests_total{pod="nginx-554b9", cluster="us-east-1"}`과 같습니다.

## 추가 설정

**Additional settings** 섹션은 접을 수 있으며 노드 그래프, 스팬 막대, 고급 HTTP 설정, 보안 SOCKS 프록시(Grafana 설정에서 활성화된 경우)에 대한 선택적 설정이 들어 있습니다.

### 노드 그래프

**Enable node graph** 토글은 기본적으로 비활성화되어 있는 [노드 그래프 시각화](../../../visualizations/panels-visualizations/visualizations/node-graph/index.md)를 활성화합니다.

활성화하면 Grafana는 트레이스 뷰 위에 노드 그래프를 표시합니다.

### 스팬 막대

**Span bar** 설정을 사용하면 스팬 막대 행에 추가 정보를 표시할 수 있습니다.

**Label** 드롭다운에는 세 가지 옵션이 있습니다.

| 레이블 | 설명 |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| **None** | 스팬 막대 행에 아무것도 추가하지 않습니다. |
| **Duration** | *(기본값)* 스팬 막대 행에 스팬 기간을 표시합니다. |
| **Tag** | 스팬 막대 행에 스팬 태그를 표시합니다. **Tag key**를 입력하여 표시할 태그 값을 지정합니다(예: `component`). |

## 연결 확인하기

**Save & test**를 클릭하여 연결을 확인합니다. 연결에 성공하면 **Data source is working** 메시지가 표시됩니다.

오류가 발생하면 [Zipkin 데이터 소스 문제 해결](../troubleshooting/index.md)을 참고하세요.

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 데이터 소스를 정의하고 설정할 수 있습니다.
프로비저닝과 사용 가능한 설정 옵션에 대한 자세한 내용은 [Grafana 프로비저닝](../../../administration/provisioning/index.md#data-sources)을 참고하세요.

### 프로비저닝 예제

```yaml
apiVersion: 1

datasources:
  - name: Zipkin
    type: zipkin
    uid: zipkin-ds
    url: http://localhost:9411
    access: proxy
    basicAuth: true
    basicAuthUser: my_user
    readOnly: false
    isDefault: false
    jsonData:
      tracesToLogsV2:
        datasourceUid: 'loki'
        spanStartTimeShift: '-1h'
        spanEndTimeShift: '1h'
        tags: [{ key: 'job' }, { key: 'instance' }, { key: 'pod' }, { key: 'namespace' }]
        filterByTraceID: false
        filterBySpanID: false
        customQuery: true
        query: 'method="$${__span.tags.method}"'
      tracesToMetrics:
        datasourceUid: 'prom'
        spanStartTimeShift: '-1h'
        spanEndTimeShift: '1h'
        tags: [{ key: 'service.name', value: 'service' }, { key: 'job' }]
        queries:
          - name: 'Sample query'
            query: 'sum(rate(traces_spanmetrics_latency_bucket{$$__tags}[5m]))'
      nodeGraph:
        enabled: true
      spanBar:
        type: 'None'
    secureJsonData:
      basicAuthPassword: my_password
```

## Terraform으로 설정하기

[Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 Zipkin 데이터 소스를 설정할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/) 문서를 참고하세요.

### 기본 Terraform 예제

다음 예제는 기본 Zipkin 데이터 소스를 만듭니다.

```hcl
resource "grafana_data_source" "zipkin" {
  name = "Zipkin"
  type = "zipkin"
  url  = "http://localhost:9411"
}
```

### 트레이스에서 로그로를 사용하는 Terraform 예제

다음 예제에는 트레이스를 Loki 데이터 소스에 연결하는 트레이스에서 로그로 설정이 포함되어 있습니다.

```hcl
resource "grafana_data_source" "zipkin" {
  name = "Zipkin"
  type = "zipkin"
  url  = "http://localhost:9411"

  json_data_encoded = jsonencode({
    tracesToLogsV2 = {
      datasourceUid    = grafana_data_source.loki.uid
      spanStartTimeShift = "-1h"
      spanEndTimeShift   = "1h"
      filterByTraceID  = true
      filterBySpanID   = false
      tags = [
        { key = "service.name", value = "service" },
        { key = "namespace" }
      ]
    }
    nodeGraph = {
      enabled = true
    }
  })
}
```

### 기본 인증을 사용하는 Terraform 예제

다음 예제에는 기본 인증이 포함되어 있습니다.

```hcl
resource "grafana_data_source" "zipkin" {
  name = "Zipkin"
  type = "zipkin"
  url  = "http://localhost:9411"

  basic_auth_enabled  = true
  basic_auth_username = "zipkin_user"

  secure_json_data_encoded = jsonencode({
    basicAuthPassword = var.zipkin_password
  })

  json_data_encoded = jsonencode({
    nodeGraph = {
      enabled = true
    }
  })
}
```

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.
