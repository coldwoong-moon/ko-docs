<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/jaeger/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Jaeger 데이터 소스 설정하기

이 문서에서는 연결 설정, 인증, 트레이스 상관관계, 프로비저닝을 포함하여 Grafana에서 Jaeger 데이터 소스를 설정하는 방법을 설명합니다.

## 시작하기 전에

데이터 소스를 설정하기 전에 다음이 있는지 확인합니다.

- **Grafana 권한:** 조직 관리자 역할
- **Jaeger 인스턴스:** 쿼리 엔드포인트에 접근할 수 있는 실행 중인 Jaeger 인스턴스(기본값: `http://localhost:16686`)

## 데이터 소스 추가하기

Jaeger 데이터 소스를 추가하려면 다음을 수행합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `Jaeger`를 입력합니다.
1. **Jaeger**를 선택합니다.
1. **Add new data source**를 클릭합니다.

## 연결 설정

데이터 소스의 기본 연결 옵션을 설정합니다.

| 설정 | 설명 |
| ----------- | ------------------------------------------------------------------ |
| **Name** | 패널과 쿼리에서 데이터 소스를 참조하는 데 사용되는 이름입니다. |
| **Default** | 켜면 이 데이터 소스가 새 패널의 기본 데이터 소스가 됩니다. |
| **URL** | `http://localhost:16686` 같은 Jaeger 인스턴스의 URL입니다. |

## 인증

Jaeger 데이터 소스는 다음 인증 방법을 지원합니다.

### 기본 인증

기본 인증을 사용하려면 다음을 수행합니다.

1. 드롭다운에서 **Basic auth**를 선택합니다.
1. **User** 이름을 입력합니다.
1. **Password**를 입력합니다.

### OAuth ID 전달

드롭다운에서 **Forward OAuth identity**를 선택하면 사용자의 업스트림 OAuth ID를 데이터 소스로 전달합니다. Jaeger가 인증 프록시 뒤에 있을 때 유용합니다.

### 사용자 지정 헤더

Jaeger 인스턴스로 보내는 요청에 사용자 지정 HTTP 헤더를 추가할 수 있습니다. 권한 부여 토큰이나 기타 필수 헤더를 전달하는 데 사용합니다.

사용자 지정 헤더를 추가하려면 **Additional settings** 섹션을 펼치고 **Custom HTTP headers** 아래에서 설정합니다.

### TLS 설정

연결에 TLS/mTLS를 설정하려면 **Additional settings** 섹션을 펼치고 다음 옵션을 설정합니다.

| 설정 | 설명 |
| ------------------- | ----------------------------------------------------------- |
| **TLS client auth** | 켜면 클라이언트 인증서 인증이 활성화됩니다. |
| **With CA cert** | 켜면 사용자 지정 CA 인증서를 제공할 수 있습니다. |
| **Skip TLS verify** | 켜면 TLS 인증서 검증을 건너뜁니다(테스트 전용). |
| **Server name** | TLS 인증서 유효성 검사에 사용할 서버 이름입니다. |

### Private data source connect

**Private data source connect** - _Grafana Cloud 사용자 전용._

!!! note

    이 섹션은 Grafana 인스턴스에 보안 SOCKS 프록시 기능이 활성화된 경우에만 표시됩니다.

Private data source connect(PDC)를 사용하면 Grafana Cloud 인스턴스(스택)와 프라이빗 네트워크 내에서 보호되는 데이터 소스 간에 비공개 보안 연결을 설정할 수 있습니다. 드롭다운을 클릭하여 PDC의 URL을 찾습니다. Grafana PDC에 대한 자세한 내용은 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를, PDC 연결을 설정하는 지침은 [Grafana Private data source connect(PDC) 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-grafana-private-data-source-connect-pdc)를 참고하세요.

**Manage private data source connect**를 클릭하여 PDC 연결 페이지를 열고 설정 세부 정보를 확인합니다.

## 트레이스에서 로그로

[Image: 트레이스에서 로그로 구성 설정](https://grafana.com/media/docs/tempo/tempo-trace-to-logs-9-4.png)

**Trace to logs** 설정은 트레이스 스팬을 관련 로그 항목에 연결하는 [트레이스에서 로그로 기능](../../../visualizations/explore/trace-integration.md)을 설정합니다.

!!! note

    Grafana Cloud를 사용하는 경우 이 기능에 접근하려면 [Cloud Portal에서 지원 티켓](https://grafana.com/profile/org#support)을 여세요.

트레이스에서 로그로 기능을 설정하는 방법은 두 가지입니다.

- **간단한 설정:** 태그 기반 필터링이 있는 기본 쿼리를 사용합니다.
- **사용자 지정 쿼리:** [템플릿 변수 구문](../../../visualizations/dashboards/variables/variable-syntax.md)을 사용하여 트레이스나 스팬의 값을 보간하는 쿼리를 작성합니다.

### 간단한 설정 사용하기

1. 드롭다운 목록에서 대상 데이터 소스를 선택합니다.
1. 로그 타임스탬프가 스팬 타임스탬프와 정확히 일치하지 않는 경우 **Span start time shift**와 **Span end time shift**를 설정하여 시간 범위를 넓히거나 이동합니다.
1. 로그 쿼리에 사용할 **Tags**를 설정합니다. 링크가 나타나려면 태그가 스팬 속성이나 리소스에 있어야 합니다. 대상 데이터 소스가 레이블에 점을 허용하지 않으면 태그 이름을 다시 매핑할 수 있습니다(예: `http.status`를 `http_status`로 다시 매핑).
1. 선택적으로 **Filter by trace ID** 또는 **Filter by span ID**를 켜서 로그를 추가로 필터링합니다.

### 사용자 지정 쿼리 설정하기

1. 드롭다운 목록에서 대상 데이터 소스를 선택합니다.
1. **Span start time shift**와 **Span end time shift**를 설정합니다.
1. 선택적으로 매핑할 **Tags**를 설정합니다. 매핑된 태그를 보간하려면 사용자 지정 쿼리에서 `${__tags}` 변수를 사용합니다. 태그를 매핑하지 않아도 `method="${__span.tags.method}"`처럼 모든 스팬 태그를 직접 참조할 수 있습니다.
1. **Use custom query**를 켭니다.
1. 이 표에 나열된 변수를 사용하여 사용자 지정 쿼리를 작성합니다. 모든 변수가 비어 있지 않은 값으로 해석될 때만 링크가 나타납니다.

### 사용자 지정 쿼리용 변수

변수를 사용하려면 `${}`로 감쌉니다. 예: `${__span.name}`.

| 변수 | 설명 |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **\_\_tags** | 매핑된 태그를 대상 데이터 소스 구문의 레이블 매처 문자열로 보간합니다. 스팬에 있는 태그만 포함합니다. |
| **\_\_span.spanId** | 스팬의 ID입니다. |
| **\_\_span.traceId** | 트레이스의 ID입니다. |
| **\_\_span.duration** | 스팬의 기간입니다. |
| **\_\_span.name** | 스팬의 이름입니다. |
| **\_\_span.tags** | 스팬 태그의 네임스페이스입니다. `${__span.tags.version}`으로 특정 태그에 접근합니다. 점이 있는 태그에는 `${__span.tags["http.status"]}`를 사용합니다. |
| **\_\_trace.traceId** | 트레이스의 ID입니다. |
| **\_\_trace.duration** | 트레이스의 기간입니다. |
| **\_\_trace.name** | 트레이스의 이름입니다. |

### 트레이스에서 로그로 설정

| 설정 | 설명 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Data source** | 대상 로그 데이터 소스입니다. Loki 또는 Splunk 로그 데이터 소스를 선택할 수 있습니다. |
| **Span start time shift** | 스팬의 시작 시간을 기준으로 로그 쿼리의 시작 시간을 이동합니다. `5s`, `1m`, `3h` 같은 시간 단위를 사용합니다. 과거로 확장하려면 음수 값을 사용합니다. 기본값: `0`. |
| **Span end time shift** | 스팬의 종료 시간을 기준으로 로그 쿼리의 종료 시간을 이동합니다. 기본값: `0`. |
| **Tags** | 로그 쿼리에 사용할 태그입니다. 기본값: `cluster`, `hostname`, `namespace`, `pod`, `service.name`, `service.namespace`. |
| **Filter by trace ID** | 로그 쿼리에 트레이스 ID를 추가할지 여부를 전환합니다. |
| **Filter by span ID** | 로그 쿼리에 스팬 ID를 추가할지 여부를 전환합니다. |
| **Use custom query** | 변수 보간을 사용하는 사용자 지정 쿼리의 사용 여부를 전환합니다. |
| **Query** | 사용자 지정 쿼리입니다. 변수 보간을 사용하여 스팬의 값으로 사용자 지정합니다. |

## 트레이스에서 메트릭으로

**Trace to metrics** 설정을 사용하면 트레이스 스팬을 관련 메트릭 쿼리에 연결할 수 있습니다.

트레이스에서 메트릭으로 기능을 설정하려면 다음을 수행합니다.

1. 드롭다운 목록에서 대상 메트릭 데이터 소스를 선택합니다.
1. 스팬 속성을 메트릭 레이블 이름에 매핑하도록 **Tags**를 설정합니다. 예를 들어 `k8s.pod`를 `pod`에 매핑합니다.
1. `$__tags` 키워드로 매핑된 태그를 보간하는 연결된 쿼리를 만듭니다.

| 설정 | 설명 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Data source** | 대상 메트릭 데이터 소스입니다. |
| **Tags** | 스팬 속성 이름을 메트릭 레이블 이름에 매핑합니다. 예를 들어 `k8s.pod`를 `pod`에 매핑합니다. 쿼리에서 태그를 보간하려면 `$__tags` 키워드를 사용합니다. |

연결된 각 쿼리는 다음으로 구성됩니다.

- **Link Label:** _(선택 사항)_ 연결된 쿼리를 설명하는 레이블입니다.
- **Query:** 트레이스에서 메트릭 데이터 소스로 이동할 때 실행할 쿼리입니다. 태그를 보간하려면 `$__tags`를 사용합니다. 예를 들어 태그 `k8s.pod=pod`와 `cluster`가 있는 `requests_total{$__tags}` 쿼리는 `requests_total{pod="nginx-554b9", cluster="us-east-1"}`를 생성합니다.

## 노드 그래프

**Node graph** 설정은 기본적으로 접혀 있는 **Additional settings** 아래에 있습니다. 접근하려면 데이터 소스 설정 페이지에서 **Additional settings** 섹션을 펼칩니다.

**Node graph** 설정은 기본적으로 비활성화되어 있는 [노드 그래프 시각화](../../../visualizations/panels-visualizations/visualizations/node-graph/index.md)를 활성화합니다.

활성화하면 Grafana는 트레이스 뷰 위에 노드 그래프를 표시하여 트레이스에 있는 서비스 간의 관계를 보여 줍니다.

## Span bar

**Span bar** 설정은 기본적으로 접혀 있는 **Additional settings** 아래에 있습니다. 접근하려면 데이터 소스 설정 페이지에서 **Additional settings** 섹션을 펼칩니다.

**Span bar** 설정은 트레이스 뷰의 스팬 막대 행에 나타나는 추가 정보를 제어합니다.

| 옵션 | 설명 |
| ------------ | ----------------------------------------------------------------------------------------------- |
| **None** | 스팬 막대 행에 아무것도 추가하지 않습니다. |
| **Duration** | *(기본값)* 스팬 막대 행에 스팬 기간을 표시합니다. |
| **Tag** | 스팬 막대 행에 스팬 태그 값을 표시합니다. `component`처럼 사용할 태그 키를 지정합니다. |

## 트레이스 ID 시간 매개변수

**Query Trace by ID with Time Params** 설정은 기본적으로 접혀 있는 **Additional settings** 아래에 있습니다. 접근하려면 데이터 소스 설정 페이지에서 **Additional settings** 섹션을 펼칩니다.

**Enable Time Parameters** 토글은 ID로 트레이스를 쿼리할 때 Grafana가 `start`와 `end` 시간 매개변수를 보낼지 여부를 제어합니다. Jaeger 인스턴스에서 시간이 제한된 트레이스 조회가 도움이 된다면 활성화하세요.

## 연결 확인하기

**Save & test**를 클릭하여 데이터 소스 연결을 확인합니다. 테스트가 성공하면 **Data source is working** 메시지가 표시됩니다.

테스트가 실패하면 일반적인 오류를 해결하는 데 도움이 되는 [Jaeger 데이터 소스 문제 해결하기](../troubleshooting/index.md)를 참고하세요.

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에 데이터 소스를 정의하고 설정할 수 있습니다. 프로비저닝에 대한 자세한 내용은 [Grafana 프로비저닝](../../../administration/provisioning/index.md#data-sources)을 참고하세요.

### 프로비저닝 예제

```yaml
apiVersion: 1

datasources:
  - name: Jaeger
    type: jaeger
    uid: jaeger-ds
    url: http://localhost:16686
    access: proxy
    basicAuth: true
    basicAuthUser: <USERNAME>
    isDefault: false
    jsonData:
      tracesToLogsV2:
        datasourceUid: 'loki'
        spanStartTimeShift: '-1h'
        spanEndTimeShift: '1h'
        tags:
          - key: 'job'
          - key: 'instance'
          - key: 'pod'
          - key: 'namespace'
        filterByTraceID: false
        filterBySpanID: false
        customQuery: true
        query: 'method="$${__span.tags.method}"'
      tracesToMetrics:
        datasourceUid: 'prom'
        spanStartTimeShift: '-2m'
        spanEndTimeShift: '2m'
        tags:
          - key: 'service.name'
            value: 'service'
          - key: 'job'
        queries:
          - name: 'Sample query'
            query: 'sum(rate(traces_spanmetrics_latency_bucket{$$__tags}[5m]))'
      nodeGraph:
        enabled: true
      traceIdTimeParams:
        enabled: true
      spanBar:
        type: 'Duration'
    secureJsonData:
      basicAuthPassword: <PASSWORD>
```

`<USERNAME>`과 `<PASSWORD>`를 Jaeger 자격 증명으로 바꾸세요.

## Terraform으로 프로비저닝하기

[Grafana Terraform 제공자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 Jaeger 데이터 소스를 프로비저닝할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/) 문서를 참고하세요.

### Terraform 예제

다음 예제는 Jaeger 데이터 소스를 프로비저닝합니다.

```hcl
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = ">= 2.0.0"
    }
  }
}

provider "grafana" {
  url  = "<YOUR_GRAFANA_URL>"
  auth = "<YOUR_SERVICE_ACCOUNT_TOKEN>"
}

resource "grafana_data_source" "jaeger" {
  type = "jaeger"
  name = "Jaeger"
  url  = "http://localhost:16686"

  json_data_encoded = jsonencode({
    nodeGraph = {
      enabled = true
    }
    traceIdTimeParams = {
      enabled = true
    }
    tracesToLogsV2 = {
      datasourceUid    = "loki"
      filterByTraceID  = true
      filterBySpanID   = false
      tags = [
        { key = "service.name", value = "service" },
        { key = "job" }
      ]
    }
  })
}
```

### 기본 인증을 사용하는 Terraform 예제

다음 예제는 기본 인증을 사용하는 Jaeger 데이터 소스를 프로비저닝합니다.

```hcl
resource "grafana_data_source" "jaeger_auth" {
  type                = "jaeger"
  name                = "Jaeger"
  url                 = "http://localhost:16686"
  basic_auth_enabled  = true
  basic_auth_username = "<USERNAME>"

  json_data_encoded = jsonencode({
    nodeGraph = {
      enabled = true
    }
    traceIdTimeParams = {
      enabled = true
    }
  })

  secure_json_data_encoded = jsonencode({
    basicAuthPassword = "<PASSWORD>"
  })
}
```

다음 자리 표시자를 바꾸세요.

- *`<YOUR_GRAFANA_URL>`*: Grafana 인스턴스 URL(예: Grafana Cloud의 경우 `https://your-org.grafana.net`)
- *`<YOUR_SERVICE_ACCOUNT_TOKEN>`*: 데이터 소스 권한이 있는 서비스 계정 토큰
- *`<USERNAME>`*: 기본 인증의 사용자 이름
- *`<PASSWORD>`*: 기본 인증의 비밀번호

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.
