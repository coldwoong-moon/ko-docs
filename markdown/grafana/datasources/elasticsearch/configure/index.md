<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/elasticsearch/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Elasticsearch 데이터 소스 설정하기

Grafana에는 Elasticsearch 데이터 소스가 사전 설치되어 제공됩니다. 다양한 쿼리를 만들어 Elasticsearch에 저장된 로그나 메트릭을 시각화하고, Elasticsearch에 저장된 로그 이벤트로 그래프에 어노테이션을 달 수 있습니다. 독립형 플러그인 업데이트에 대한 자세한 내용은 [플러그인 업데이트](../index.md#plugin-updates)를 참고하세요.

Grafana에 데이터 소스를 추가하는 방법은 [관리 문서](../../../administration/data-source-management/index.md)를 참고하세요.
관리자는 Grafana 프로비저닝 시스템으로 [YAML을 통해 데이터 소스를 설정](#provision-the-data-source)할 수도 있습니다.

## 시작하기 전에

Elasticsearch 데이터 소스를 설정하려면 다음이 필요합니다.

- **Grafana 관리자 권한:** 조직 `administrator` 역할이 있는 사용자만 데이터 소스를 추가할 수 있습니다.
- **지원되는 Elasticsearch 버전:** v7.17 이상, v8.x, v9.x 또는 Elastic Cloud Serverless.
- **Elasticsearch 서버 URL:** 포트(기본값: `9200`)를 포함한 Elasticsearch 인스턴스의 HTTP 또는 HTTPS 엔드포인트.
- **인증 자격 증명:** Elasticsearch 보안 설정에 따라 다음 중 하나가 필요합니다.
    - 기본 인증을 위한 사용자 이름과 비밀번호
    - API 키
    - 자격 증명 없음(Elasticsearch 보안이 비활성화된 경우)
- **네트워크 접근:** Grafana가 Elasticsearch 서버에 연결할 수 있어야 합니다. Grafana Cloud의 경우 Elasticsearch 인스턴스가 비공개 네트워크에 있다면 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/) 사용을 고려하세요.

## Elasticsearch 권한

Elasticsearch 보안 기능이 활성화되어 있으면 Grafana가 연결에 사용하는 사용자나 API 키에 대해 다음 클러스터 권한을 설정해야 합니다.

- **monitor** - 연결 상태 확인에 필요합니다. `_cluster/health` 엔드포인트에 대한 접근 권한을 부여하고 연결된 Elasticsearch 인스턴스의 버전 정보를 가져옵니다.
- **view_index_metadata** - 인덱스의 매핑 정의에 접근하는 데 필요합니다.
- **read** - 인덱스에 대한 검색 및 조회 작업을 수행할 수 있는 권한을 부여합니다. 클러스터에서 데이터를 쿼리하고 추출하는 데 필수적입니다.

## 데이터 소스 추가하기

Elasticsearch 데이터 소스를 추가하려면 다음 단계를 완료합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Connections** 아래에서 **Add new connection**을 클릭합니다.
1. 검색창에 `Elasticsearch`를 입력합니다.
1. **Data source** 섹션에서 **Elasticsearch**를 클릭합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

Elasticsearch를 설정하는 **Settings** 탭으로 이동합니다.

## 설정 옵션

Elasticsearch 데이터 소스에 대해 다음 기본 설정을 구성합니다.

- **Name** - 데이터 소스 이름입니다. 패널과 쿼리에서 데이터 소스를 가리킬 때 사용합니다. 예: `elastic-1`, `elasticsearch_metrics`.

- **Default** - 이를 기본 데이터 소스로 만들려면 켭니다. 새 패널과 Explore 쿼리는 기본 데이터 소스를 사용합니다.

## 연결

Grafana가 Elasticsearch 클러스터에 연결하는 데 사용하는 HTTP 엔드포인트를 설정합니다.

- **URL** - 포트를 포함한 Elasticsearch 서버의 URL입니다. 예: `http://localhost:9200`, `http://elasticsearch.example.com:9200`.

## 인증

Grafana가 Elasticsearch에 인증하는 방법을 선택합니다. 드롭다운 메뉴에서 인증 방법을 선택합니다.

- **Basic authentication** - Elasticsearch 사용자의 사용자 이름과 비밀번호를 입력합니다.

- **Forward OAuth identity** - 데이터 소스를 쿼리하는 사용자의 OAuth 액세스 토큰(및 사용 가능한 경우 OIDC ID 토큰)을 전달합니다.

- **No authentication** - 자격 증명 없이 연결합니다. Elasticsearch 인스턴스에 인증이 필요하지 않은 경우에만 이 옵션을 사용하세요.

- **Serverless API Key** - Elastic 서버리스 인스턴스에 연결할 API 키를 입력합니다. API 키를 찾거나 생성하는 방법은 [Elastic Cloud API 키](https://www.elastic.co/docs/deploy-manage/api-keys/elastic-cloud-api-keys)를 참고하세요.

### API 키 인증

Elasticsearch API 키로 인증하려면 **No authentication**을 선택하고 HTTP 헤더를 사용하여 API 키를 설정합니다.

1. **HTTP headers** 섹션에서 **+ Add header**를 클릭합니다.
1. **Header**를 `Authorization`으로 설정합니다.
1. **Value**를 `ApiKey <your-api-key>`로 설정하고 `<your-api-key>`를 base64로 인코딩된 Elasticsearch API 키로 바꿉니다.

API 키를 만드는 방법에 대한 자세한 내용은 [Elasticsearch API 키 문서](https://www.elastic.co/guide/en/elasticsearch/reference/current/security-api-create-api-key.html)를 참고하세요.

### Amazon OpenSearch Service와 SigV4

Amazon OpenSearch Service는 Amazon Elasticsearch Service의 후속 서비스입니다. Amazon OpenSearch Service에는 이 Elasticsearch 데이터 소스 대신 [OpenSearch 데이터 소스](https://grafana.com/docs/plugins/grafana-opensearch-datasource/latest/)를 사용하세요.

AWS Signature Version 4(AWS SigV4)가 필요한 도메인, 예를 들어 레거시 Amazon Elasticsearch Service 도메인이나 SigV4로 보호되는 다른 OpenSearch 호환 엔드포인트에 여전히 Grafana Elasticsearch 데이터 소스를 연결한다면 모든 요청에 SigV4로 서명해야 합니다.

AWS SigV4에 대한 자세한 내용은 [AWS 문서](https://docs.aws.amazon.com/general/latest/gr/signature-version-4.html)를 참고하세요.

요청에 서명하려면 Grafana [설정](../../../setup-grafana/configure-grafana/index.md#sigv4_auth_enabled)에서 SigV4를 활성화합니다. SigV4를 활성화한 후 Elasticsearch 데이터 소스 설정 페이지에서 설정합니다. AWS 인증 옵션에 대한 자세한 내용은 [AWS 인증](../../aws-cloudwatch/aws-authentication/index.md)을 참고하세요.

[그림: AWS에서 호스팅되는 Elasticsearch 호환 도메인의 SigV4 설정](https://grafana.com/static/img/docs/v73/elasticsearch-sigv4-config-editor.png)

### TLS 설정

!!! note

    Elasticsearch로 작업할 때 추가 보안 계층으로 TLS(전송 계층 보안)를 사용합니다. Elasticsearch에서 TLS 암호화를 설정하는 방법은 [TLS 설정하기](https://www.elastic.co/guide/en/elasticsearch/reference/8.8/configuring-tls.html#configuring-tls)를 참고하세요. Grafana에서 이러한 옵션을 설정하기 **전에** Elasticsearch 설정 파일에 TLS 설정을 추가해야 합니다.

- **Add self-signed certificate** - CA 인증서로 인증하려면 확인란을 선택합니다. CA(인증 기관)의 지침에 따라 인증서 파일을 다운로드합니다. 자체 서명 TLS 인증서를 검증하는 데 필요합니다.

- **TLS client authentication** - 서버가 클라이언트를 인증하는 TLS 클라이언트로 인증하려면 상자를 선택합니다. `Server name`, `Client certificate`, `Client key`를 추가합니다. **ServerName**은 반환된 인증서의 호스트 이름을 확인하는 데 사용됩니다. **Client certificate**는 인증 기관(CA)에서 생성하거나 자체 서명할 수 있습니다. **Client key**도 인증 기관(CA)에서 생성하거나 자체 서명할 수 있습니다. 클라이언트 키는 클라이언트와 서버 간의 데이터를 암호화합니다.

- **Skip TLS certificate validation** - TLS 인증서 유효성 검사를 우회하려면 상자를 선택합니다. 절대적으로 필요하거나 테스트 목적이 아니면 TLS 인증서 유효성 검사를 건너뛰는 것은 권장하지 않습니다.

### HTTP 헤더

**+ Add header**를 클릭하여 HTTP 헤더를 하나 이상 추가합니다. HTTP 헤더는 요청/응답에 대한 추가 컨텍스트와 메타데이터를 전달합니다.

- **Header** - 사용자 지정 헤더를 추가합니다. 이를 통해 Elasticsearch 인스턴스의 필요에 따라 사용자 지정 헤더를 전달할 수 있습니다.

- **Value** - 헤더의 값.

## 추가 설정

추가 설정은 데이터 소스를 더 세밀하게 제어하기 위해 구성할 수 있는 선택적 설정입니다.

### 고급 HTTP 설정

- **Allowed cookies** - 데이터 소스로 전달해야 하는 쿠키를 이름으로 지정합니다. Grafana 프록시는 기본적으로 전달된 모든 쿠키를 삭제합니다.

- **Timeout** - HTTP 요청 타임아웃입니다. 초 단위여야 합니다. 기본값이 없으므로 직접 정하면 됩니다.

### Elasticsearch 세부 정보

다음 설정은 Elasticsearch 데이터 소스에만 해당합니다.

- **Index name** - Elasticsearch 인덱스의 이름입니다. 다음 형식을 사용할 수 있습니다.
    - **와일드카드 패턴** - `*`를 사용하여 여러 인덱스와 일치시킵니다. 예: `logs-*`, `metrics-*`, `filebeat-*`.
    - **시간 패턴** - 시간 기반 인덱스에 날짜 자리 표시자를 사용합니다. 고정된 부분은 대괄호로 감쌉니다. 예: `[logstash-]YYYY.MM.DD`, `[metrics-]YYYY.MM`.
    - **특정 인덱스** - 정확한 인덱스 이름을 입력합니다. 예: `application-logs`.
    - **클러스터 간 검색** - `cluster:index` 패턴을 사용하여 Elasticsearch에 설정된 원격 클러스터를 쿼리합니다. 예: `logs-cluster:logs-*`. 클러스터 간 검색은 항상 사용할 수 있습니다. 기능 토글이 필요하지 않습니다.

- **Pattern** - 인덱스 이름에 시간 패턴을 사용하는 경우 일치하는 패턴을 선택합니다. 옵션은 다음과 같습니다.
    - 패턴 없음
    - 시간별
    - 일별
    - 주별
    - 월별
    - 연도별

Index name 필드에 시간 패턴을 지정한 경우에만 패턴 옵션을 선택하세요.

- **Time field name** - 시간 필드의 이름입니다. 기본값은 `@timestamp`입니다. 다른 이름을 입력할 수 있습니다.

- **Max concurrent shard requests** - 동시에 쿼리되는 샤드 수를 설정합니다. 기본값은 `5`입니다. 샤드에 대한 자세한 내용은 [Elasticsearch 문서](https://www.elastic.co/guide/en/elasticsearch/reference/8.9/scalability.html#scalability)를 참고하세요.

- **Min time interval** - 자동 시간별 그룹화 간격의 하한을 정의합니다. 이 값은 **반드시** 숫자 뒤에 유효한 시간 식별자가 오는 형식이어야 합니다.

    | 식별자 | 설명 |
    | ---------- | ----------- |
    | `y` | 년 |
    | `M` | 월 |
    | `w` | 주 |
    | `d` | 일 |
    | `h` | 시간 |
    | `m` | 분 |
    | `s` | 초 |
    | `ms` | 밀리초 |

이 값을 Elasticsearch 쓰기 빈도와 일치하도록 설정하는 것을 권장합니다.
예를 들어 Elasticsearch가 1분마다 데이터를 쓰면 `1m`으로 설정합니다.

대시보드 패널의 데이터 소스 옵션에서 이 설정을 재정의할 수도 있습니다. 기본값은 `10s`입니다.

- **X-Pack enabled** - `X-Pack` 관련 기능과 옵션을 활성화하는 토글로, [쿼리 편집기](../query-editor/index.md)에 `Rate`와 `Top Metrics` 같은 추가 집계를 제공합니다.

- **Include frozen indices** - `X-Pack enabled` 설정이 활성화된 경우 켭니다. 검색에 고정된 인덱스를 포함합니다. 검색 요청을 수행할 때 [고정된 인덱스](https://www.elastic.co/guide/en/elasticsearch/reference/7.13/frozen-indices.html)를 포함하도록 Grafana를 설정할 수 있습니다.

!!! note

    고정된 인덱스는 v7.14부터 [Elasticsearch에서 사용 중단](https://www.elastic.co/guide/en/elasticsearch/reference/7.17/frozen-indices.html)되었습니다.

### 로그

데이터 소스가 로그 메시지와 로그 수준에 사용할 필드를 설정합니다.

- **Message field name** - 로그 메시지 내용이 들어 있는 필드입니다.

- **Level field name** - 로그 수준 또는 심각도 정보가 들어 있는 필드입니다. 지정하면 Grafana는 이 필드를 사용하여 로그 수준을 결정하고 각 로그 줄을 색상으로 구분합니다. 로그에 수준 필드가 없으면 Grafana는 내용을 [지원되는 표현식](../../../visualizations/explore/logs-integration.md#log-level)과 일치시키려고 합니다. Grafana가 로그 수준을 결정할 수 없으면 알 수 없음으로 표시됩니다.

### Data links

데이터 링크는 지정한 필드에서 Explore 로그 보기로 접근할 수 있는 링크를 만듭니다. **+ Add**를 클릭하여 여러 데이터 링크를 추가할 수 있습니다.

각 데이터 링크 설정은 다음으로 구성됩니다.

- **Field** - 데이터 링크가 사용하는 필드의 이름을 설정합니다.

- **URL/query** - 외부 링크인 경우 전체 링크 URL을 설정합니다. 내부 링크인 경우 이 입력은 대상 데이터 소스에 대한 쿼리 역할을 합니다. 두 경우 모두 `${__value.raw }` 매크로로 필드의 값을 보간할 수 있습니다.

- **URL Label**(선택 사항) - 링크의 사용자 지정 표시 레이블을 설정합니다. 링크 레이블은 기본적으로 전체 외부 URL 또는 연결된 내부 데이터 소스의 이름이며 이 설정으로 재정의됩니다.

- **Internal link** - 내부 링크를 설정하려면 켭니다. 내부 링크의 경우 데이터 소스 선택기로 대상 데이터 소스를 선택할 수 있습니다. 트레이싱 데이터 소스만 지원합니다.

## Private data source connect(PDC)와 Elasticsearch

Private data source connect(PDC)를 사용하면 Grafana Cloud의 인바운드 트래픽에 네트워크를 개방하지 않고도 보안 네트워크 내의 데이터에 연결하고 쿼리할 수 있습니다. PDC의 작동 방식에 대한 자세한 내용은 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를, PDC 연결을 설정하는 단계는 [Grafana Private data source connect(PDC) 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-grafana-private-data-source-connect-pdc)를 참고하세요.

PDC를 SigV4(AWS Signature Version 4 Authentication)와 함께 사용하는 경우 PDC 에이전트가 `sts.<region>.amazonaws.com:443`으로 나가는 인터넷 트래픽을 허용해야 합니다.

- **Private data source connect** - 상자를 클릭하여 드롭다운 메뉴에서 기본 PDC 연결을 설정하거나 새 연결을 만듭니다.

Elasticsearch 데이터 소스 옵션을 설정한 후 **Save & test**를 클릭하여 연결을 테스트합니다. 연결에 성공하면 다음 메시지가 표시됩니다.

`Elasticsearch data source is healthy.`

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 데이터 소스를 정의하고 설정할 수 있습니다. 프로비저닝에 대한 자세한 내용과 사용할 수 있는 설정 옵션은 [Grafana 프로비저닝하기](../../../administration/provisioning/index.md)를 참고하세요.

!!! note

    이전에 사용되던 `database` 필드는 이제 [사용 중단](https://github.com/grafana/grafana/pull/58647)되었습니다.
    인덱스 이름을 저장하려면 `jsonData`의 `index` 필드를 사용합니다.
    아래 예제를 참고하세요.

### 기본 프로비저닝

```yaml
apiVersion: 1

datasources:
  - name: Elastic
    type: elasticsearch
    access: proxy
    url: http://localhost:9200
    jsonData:
      index: '[metrics-]YYYY.MM.DD'
      interval: Daily
      timeField: '@timestamp'
```

### 로그용으로 프로비저닝하기

```yaml
apiVersion: 1

datasources:
  - name: elasticsearch-v7-filebeat
    type: elasticsearch
    access: proxy
    url: http://localhost:9200
    jsonData:
      index: '[filebeat-]YYYY.MM.DD'
      interval: Daily
      timeField: '@timestamp'
      logMessageField: message
      logLevelField: fields.level
      dataLinks:
        - datasourceUid: my_jaeger_uid # Target UID needs to be known
          field: traceID
          url: '$${__value.raw}' # Careful about the double "$$" because of env var expansion
```

## Terraform을 사용하여 데이터 소스 프로비저닝하기

[Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 Elasticsearch 데이터 소스를 프로비저닝할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/) 문서를 참고하세요.

### 기본 Terraform 예제

다음 예제는 메트릭용 기본 Elasticsearch 데이터 소스를 만듭니다.

```hcl
resource "grafana_data_source" "elasticsearch" {
  name = "Elasticsearch"
  type = "elasticsearch"
  url  = "http://localhost:9200"

  json_data_encoded = jsonencode({
    index     = "[metrics-]YYYY.MM.DD"
    interval  = "Daily"
    timeField = "@timestamp"
  })
}
```

### 로그용 Terraform 예제

다음 예제는 Jaeger로 연결되는 데이터 링크가 있는, 로그용으로 설정된 Elasticsearch 데이터 소스를 만듭니다.

```hcl
resource "grafana_data_source" "elasticsearch_logs" {
  name = "Elasticsearch Logs"
  type = "elasticsearch"
  url  = "http://localhost:9200"

  json_data_encoded = jsonencode({
    index           = "[filebeat-]YYYY.MM.DD"
    interval        = "Daily"
    timeField       = "@timestamp"
    logMessageField = "message"
    logLevelField   = "fields.level"
    dataLinks = [
      {
        datasourceUid = grafana_data_source.jaeger.uid
        field         = "traceID"
        url           = "$${__value.raw}"
      }
    ]
  })
}
```

### 기본 인증을 사용하는 Terraform 예제

다음 예제에는 기본 인증이 포함되어 있습니다.

```hcl
resource "grafana_data_source" "elasticsearch_auth" {
  name = "Elasticsearch"
  type = "elasticsearch"
  url  = "http://localhost:9200"

  basic_auth_enabled  = true
  basic_auth_username = "elastic_user"

  secure_json_data_encoded = jsonencode({
    basicAuthPassword = var.elasticsearch_password
  })

  json_data_encoded = jsonencode({
    index     = "[metrics-]YYYY.MM.DD"
    interval  = "Daily"
    timeField = "@timestamp"
  })
}
```

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.
