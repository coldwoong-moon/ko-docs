<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/prometheus/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Prometheus 데이터 소스 설정하기

이 문서에서는 Prometheus 데이터 소스를 설정하는 방법과 사용 가능한 설정 옵션을 설명합니다. Prometheus 데이터 소스는 Grafana에 미리 설치되어 있으므로 수동으로 설치할 필요가 없습니다. Grafana에 데이터 소스를 추가하는 일반적인 방법은 [데이터 소스 추가하기](../../index.md#add-a-data-source)를 참고하세요.

## 시작하기 전에

- 데이터 소스를 설정하려면 `Organization administrator` 역할이 필요합니다. Grafana 프로비저닝을 사용하여 [YAML로 설정](#provision-the-data-source)하거나 [Terraform을 사용](#terraform)할 수도 있습니다.

- 설정 옵션이 유형에 따라 다르므로 연결할 Prometheus 호환 데이터베이스의 유형(Prometheus, Mimir, Cortex 또는 Thanos)을 파악합니다.

- Prometheus 서버 URL을 준비합니다. TLS/SSL을 사용하는 경우 필요한 보안 인증서와 클라이언트 키를 모아 둡니다.

- 기본 인증(Basic authentication)을 사용하는 경우 사용자 이름과 비밀번호를 준비합니다.

## 데이터 소스 추가하기

Prometheus 데이터 소스를 추가하려면 다음 단계를 완료합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Connections** 아래에서 **Add new connection**을 클릭합니다.
1. 검색 창에 `Prometheus`를 입력합니다.
1. **Prometheus data source**를 클릭합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

Grafana가 Prometheus 설정을 구성하는 **Settings** 탭으로 이동합니다.

## 설정 옵션

다음 절에서는 Settings 탭에서 사용할 수 있는 설정 옵션을 설명합니다. 절의 순서는 UI에 나타나는 순서를 따릅니다.

### 이름과 기본값

- **Name** - 데이터 소스 이름. 패널과 쿼리에서 데이터 소스를 참조하는 데 사용하는 이름을 설정합니다. 예: `prometheus-1`, `prom-metrics`.
- **Default** - 토글하여 대시보드 패널의 기본 데이터 소스로 선택합니다.

### 연결

- **Prometheus server URL** - Prometheus 서버의 URL.
    Prometheus가 로컬에서 실행 중이면 `http://localhost:9090`을 사용합니다. 네트워크로 연결된 서버에서 호스팅되면 Prometheus가 실행 중인 포트와 함께 서버의 URL을 제공합니다. 예: `http://prometheus.example.orgname:9090`.

!!! note

    Grafana와 Prometheus를 별도의 컨테이너에서 실행하는 경우 localhost는 각 컨테이너의 자체 네트워크 네임스페이스를 가리킵니다. 즉 `localhost:9090`은 호스트 머신이 아니라 Grafana 컨테이너 안의 포트 9090을 가리킵니다.

    Prometheus 컨테이너의 IP 주소를 사용하거나, Docker Compose를 사용하는 경우 호스트 이름을 사용하세요. 또는 `http://host.docker.internal:9090`을 사용하여 호스트 머신을 참조할 수 있습니다.

### 인증

Prometheus 데이터 소스에는 세 가지 인증 옵션이 있습니다.

- **Basic authentication** - 가장 일반적인 인증 방법입니다.
    - **User** - 데이터 소스에 연결하는 데 사용하는 사용자 이름.
    - **Password** - 데이터 소스에 연결하는 데 사용하는 비밀번호.

- **Forward OAuth identity** - 데이터 소스를 쿼리하는 사용자의 OAuth 접근 토큰(사용 가능한 경우 OIDC ID 토큰도)을 전달합니다.

- **No authentication** - 인증 없이 데이터 소스에 접근할 수 있게 합니다.

배포 환경에 따라 추가 인증 방법(Azure AD, AWS SigV4)을 사용할 수 있습니다.

!!! warning

    핵심 Prometheus 데이터 소스의 Azure AD 및 SigV4 인증은 Grafana 13에서 **사용 중단**되었습니다. 이러한 방법을 사용하는 기존 데이터 소스는 시작 시 전용 플러그인으로 자동 마이그레이션됩니다. 새로 설정하는 경우 대신 [Azure Monitor Managed Service for Prometheus](https://grafana.com/grafana/plugins/grafana-azureprometheus-datasource/) 또는 [Amazon Managed Service for Prometheus](https://grafana.com/grafana/plugins/grafana-amazonprometheus-datasource/) 플러그인을 사용하세요. 마이그레이션에 대한 자세한 내용은 [Azure 인증(사용 중단)](azure-authentication.md) 또는 [AWS 인증(사용 중단)](aws-authentication.md)을 참고하세요.

- **Azure AD authentication** - Grafana Enterprise와 `azure_auth_enabled = true`가 설정된 자체 관리형 인스턴스에서 사용할 수 있습니다. Grafana Cloud에서 이 옵션을 사용하려면 기본적으로 활성화되어 있지 않은 서버 측 기능 플래그가 필요합니다. 스택에서 활성화하도록 요청하려면 [Grafana 지원팀](https://grafana.com/profile/org#support)에 문의하세요. 설정에 대한 자세한 내용은 [Azure 인증 설정](#azure-authentication-settings-deprecated)을 참고하세요.

- **AWS SigV4 authentication** - `sigv4_auth_enabled = true`가 설정된 자체 관리형 Grafana 인스턴스에서 사용할 수 있습니다. Grafana Cloud에서는 기본적으로 이 옵션을 사용할 수 없습니다. 스택에서 활성화하도록 요청하려면 [Grafana 지원팀](https://grafana.com/profile/org#support)에 문의하세요.

!!! note

    인증 드롭다운에 Azure AD 또는 SigV4 옵션이 나타나지 않으면 인스턴스에 필요한 기능 플래그가 활성화되어 있지 않은 것입니다. Grafana Cloud의 경우 지원 요청을 제출하세요. 자체 관리형 인스턴스의 경우 Grafana 설정 파일을 업데이트하세요.

### TLS 설정

!!! note

    Prometheus로 작업할 때 추가 보안 계층으로 TLS(전송 계층 보안)를 사용하세요. Prometheus에서 TLS 암호화를 설정하는 방법은 [TLS 암호화로 Prometheus API와 UI 엔드포인트 보호하기](https://prometheus.io/docs/guides/tls-encryption/)를 참고하세요. Grafana에서 이러한 옵션을 설정하기 **전에** Prometheus 설정 파일에 TLS 설정을 추가해야 합니다.

- **Add self-signed certificate** - CA 인증서로 인증하려면 확인란을 선택합니다. CA(인증 기관)의 지침에 따라 인증서 파일을 다운로드합니다. 자체 서명 TLS 인증서를 검증하는 데 필요합니다.
    - **CA certificate** - 인증서를 추가합니다.
- **TLS client authentication** - TLS 클라이언트 인증을 활성화하려면 확인란을 선택합니다.
    - **Server name** - 반환된 인증서의 호스트 이름을 검증하는 데 사용되는 서버 이름을 추가합니다.
    - **Client certificate** - 클라이언트 인증서는 인증 기관에서 생성되거나 자체 서명됩니다. CA의 지침에 따라 인증서 파일을 다운로드합니다.
    - **Client key** - 클라이언트 키를 추가합니다. 클라이언트 키도 CA에서 생성되거나 자체 서명될 수 있습니다. 클라이언트 키는 클라이언트와 서버 간의 데이터를 암호화합니다.
- **Skip TLS verify** - 토글을 켜면 TLS 인증서 검증을 우회합니다. 꼭 필요하거나 테스트 목적이 아니라면 TLS 인증서 검증을 건너뛰는 것은 권장되지 않습니다.

### HTTP 헤더

요청이나 응답에 대한 추가 정보와 메타데이터를 전달합니다.

- **Header** - 사용자 지정 헤더를 추가합니다. Prometheus 인스턴스의 필요에 따라 사용자 지정 헤더를 전달할 수 있습니다.
- **Value** - 헤더의 값.

### 고급 HTTP 설정

- **Allowed cookies** - 데이터 소스로 전달해야 하는 쿠키를 이름으로 지정합니다. Grafana 프록시는 기본적으로 전달된 모든 쿠키를 삭제합니다.
- **Timeout** - 초 단위의 HTTP 요청 타임아웃.

### 경보

- **Manage alerts via Alerting UI** - 기본적으로 켜져 있습니다. 이 데이터 소스에 대해 [Grafana Alerting의 데이터 소스 관리형 규칙](../../../alerting/fundamentals/alert-rules/index.md)을 활성화합니다. `Mimir`의 경우 데이터 소스 관리형 규칙과 경보를 관리할 수 있게 합니다. `Prometheus`의 경우 데이터 소스 관리형으로 표시되는 기존 규칙과 경보를 보는 것만 지원합니다. `grafana.ini` 설정 파일에서 [`default_manage_alerts_ui_toggle`](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#default_manage_alerts_ui_toggle) 옵션을 설정하여 변경합니다.

- **Allow as recording rules target** - 기본적으로 켜져 있습니다. 이 데이터 소스를 [Grafana 관리형 기록 규칙](../../../alerting/alerting-rules/create-recording-rules/create-grafana-managed-recording-rules.md)을 쓰는 대상으로 선택할 수 있게 합니다. 활성화하면 기록 규칙을 만들거나 가져올 때 대상 데이터 소스 목록에 이 데이터 소스가 나타납니다. `grafana.ini` 설정 파일에서 [`default_allow_recording_rules_target_alerts_ui_toggle`](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#default_allow_recording_rules_target_alerts_ui_toggle) 옵션을 설정하여 변경합니다.

### 간격 동작

- **Scrape interval** - Prometheus의 표준 스크레이프 및 평가 간격을 설정합니다. 기본값은 `15s`입니다. Prometheus 설정 파일의 일반적인 스크레이프 및 평가 간격과 일치하도록 설정하세요. Prometheus 설정보다 높은 값을 설정하면 Grafana가 이 간격으로 데이터를 평가하므로 데이터 포인트가 줄어듭니다.
- **Query timeout** - Prometheus 쿼리 타임아웃을 설정합니다. 기본값은 `60s`입니다. 타임아웃이 없으면 복잡하거나 비효율적인 쿼리가 무기한 실행되어 CPU와 메모리 리소스를 소비할 수 있습니다.

### 쿼리 편집기

- **Default editor** - 기본 쿼리 편집기를 설정합니다. 옵션은 `Builder` 또는 `Code`입니다. `Builder` 모드는 시각적 인터페이스를 사용하여 쿼리를 작성하도록 도와줍니다. `Code` 모드는 PromQL에 대한 사전 지식이 있는 숙련된 Prometheus 사용자에게 적합합니다. 편집기 유형에 대한 자세한 내용은 [Prometheus 쿼리 편집기](../query-editor/index.md)를 참고하세요. 쿼리 편집기 UI에서 편집기를 전환할 수 있습니다.
- **Disable metrics lookup** - 토글을 켜면 메트릭 선택기와 쿼리 필드 자동 완성의 메트릭 및 레이블 지원이 비활성화됩니다. 대규모 Prometheus 인스턴스의 성능을 개선할 수 있습니다.

### 성능

- **Prometheus type** - Prometheus 호환 데이터베이스의 유형을 선택합니다. 잘못 설정하면 메트릭과 레이블을 쿼리할 때 예기치 않은 동작이 발생할 수 있습니다. Cortex는 수명이 종료되었습니다. Cortex를 실행 중이라면 [Mimir](https://grafana.com/oss/mimir/)로 마이그레이션하는 것을 고려하세요.

    | 기능                                   | Prometheus  | Mimir           | Thanos    | Cortex     |
    | -------------------------------------------- | ----------- | --------------- | --------- | ---------- |
    | 변수 쿼리의 정규 표현식 레이블 매칭     | 아니요          | 예             | 아니요        | 예        |
    | 메타데이터 API(메트릭 유형/도움말)              | 예 (2.4+)  | 예             | 아니요        | 예        |
    | 예시(exemplar)                                    | 예 (2.26+) | 예             | 아니요        | 아니요         |
    | 데이터 소스 관리형 경보 규칙(읽기/쓰기) | 읽기 전용   | 읽기/쓰기      | 읽기 전용 | 읽기/쓰기 |
    | 기록 규칙 대상(다시 쓰기)          | 예         | 예             | 아니요        | 예        |
    | LBAC(팀 기반 접근 제어)             | 아니요          | 예 (Cloud/GEM) | 아니요        | 아니요         |
    | 네이티브 히스토그램                            | 예 (2.40+) | 예             | 아니요        | 아니요         |

    Grafana는 이 설정을 사용하여 어떤 API 엔드포인트와 기능을 활성화할지 결정합니다. 예를 들어 Mimir로 설정하면 Grafana는 정규 표현식에 최적화된 레이블 쿼리를 사용하며, 이는 대규모 메트릭 집합에서 자동 완성과 변수 로드 성능을 크게 개선합니다.

!!! note

    Prometheus 데이터 소스에 팀 기반 레이블 기반 접근 제어(LBAC)를 사용하려면 백엔드가 **Grafana Cloud Metrics(Mimir)** 또는 **Grafana Enterprise Metrics(GEM)**여야 합니다. LBAC는 Google Managed Prometheus, 자체 관리형 Prometheus, Thanos 같은 외부 Prometheus 호환 엔드포인트에서는 동작하지 않습니다. LBAC 적용은 다른 백엔드가 지원하지 않는 Mimir 전용 HTTP 헤더에 의존합니다.

- **Cache level** - 편집기 쿼리의 브라우저 캐싱 수준을 설정합니다. 옵션: `Low`, `Medium`, `High` 또는 `None`. 카디널리티가 높은 데이터 소스에는 더 높은 캐시 설정을 권장합니다.
- **Incremental querying (beta)** - 토글을 켜면 증분 쿼리가 활성화됩니다. Grafana는 항상 Prometheus 인스턴스에 새 데이터를 요청하는 대신 쿼리 결과를 캐시하고 새 레코드만 가져옵니다. 데이터베이스와 네트워크 부하를 줄이는 데 도움이 됩니다.
    - **Query overlap window** - 기간을 지정합니다(예: `10m`, `120s` 또는 `0s`). 기본값은 `10m`입니다. 지연된 데이터 수집을 고려하여 이 버퍼가 각 증분 요청에 추가됩니다.
- **Disable recording rules (beta)** - 토글을 켜면 기록 규칙이 비활성화됩니다. 비활성화하면 Grafana가 Prometheus에서 기록 규칙을 가져와 파싱하지 않으므로 처리 오버헤드가 줄어 대시보드 성능이 개선됩니다.

### 기타

- **Custom query parameters** - 쿼리 실행을 더 잘 제어하기 위해 Prometheus 쿼리 URL에 사용자 지정 매개변수를 추가합니다. 예: `timeout`, `partial_response`, `dedup` 또는 `max_source_resolution`. 여러 매개변수는 `&`로 연결합니다.
- **HTTP method** - 데이터 소스를 쿼리할 HTTP 메서드로 `POST` 또는 `GET`을 선택합니다. 더 큰 쿼리를 지원하는 `POST`가 권장되며 기본적으로 선택됩니다. 네트워크가 `POST` 요청을 제한하는 경우 `GET`을 선택합니다.
- **Series limit** - 반환되는 시리즈의 최대 개수. 이 제한은 두 엔드포인트(series와 labels)의 모든 리소스(메트릭, 레이블, 값)에 적용됩니다. 기본 제한(40000)을 사용하려면 비워 둡니다. 제한을 비활성화하려면 `0`으로 설정하며, 이 경우 성능 문제가 발생할 수 있습니다.
- **Use series endpoint** - 토글을 켜면 레이블 값 엔드포인트(`/api/v1/label/<label_name>/values`) 대신 `match[]` 매개변수와 함께 series 엔드포인트(`/api/v1/series`)를 사용합니다. 일반적으로 레이블 값 엔드포인트의 성능이 더 좋지만, series 엔드포인트는 `POST` 메서드를 지원합니다.

### 예시(exemplar)

Exemplar는 Prometheus 데이터 소스에서만 지원됩니다. Exemplar는 주어진 시간 간격 내에서 수행된 특정 측정을 나타내는 트레이스입니다. 자세한 내용은 [예시(exemplar) 소개](../../../fundamentals/exemplars/index.md)를 참고하세요.

Exemplar를 추가하려면 **+ 기호**를 클릭합니다.

- **Internal link** - 토글을 켜면 내부 링크가 활성화됩니다. 그러면 exemplar 데이터를 위한 백엔드 트레이싱 데이터 저장소를 선택할 수 있는 데이터 소스 선택기가 표시됩니다.
- **URL** - *(`Internal link`를 비활성화한 경우 표시됨)* 외부 링크의 URL 트레이스 백엔드를 정의합니다. [`${__value.raw}` 매크로](../../../visualizations/panels-visualizations/configure-data-links/index.md#value-variables)를 사용하여 필드의 값을 보간할 수 있습니다.
- **Data source** - *(`Internal link`를 활성화한 경우 표시됨)* exemplar가 연결되는 트레이싱 데이터 소스를 선택합니다.
- **URL label** - `Label name` 필드의 값을 재정의하는 사용자 지정 표시 레이블을 추가합니다.
- **Label name** - traceID 프로퍼티를 가져오는 데 사용되는 `labels` 객체의 필드 이름.
- **Remove exemplar link** - 기존 링크를 제거하려면 **X**를 클릭합니다.

여러 exemplar 설정을 추가할 수 있습니다.

### Private data source connect

!!! note

    PDC(Private data source connect)는 Grafana Cloud 사용자만 사용할 수 있습니다.

PDC를 사용하면 네트워크를 인바운드 트래픽에 개방하지 않고 Grafana Cloud 인스턴스와 사설 네트워크 안의 데이터 소스 사이에 비공개 보안 연결을 설정할 수 있습니다.

- **Private data source connect network** - 데이터 소스를 사용할 수 있는 PDC 네트워크를 선택합니다.

PDC는 Prometheus 호환 데이터 소스에 대한 쿼리와 쓰기를 모두 지원합니다. 즉 [Grafana 관리형 기록 규칙](../../../alerting/alerting-rules/create-recording-rules/create-grafana-managed-recording-rules.md)이 PDC 연결 뒤에 있는 Prometheus 또는 Mimir 인스턴스에 결과를 쓸 수 있습니다.

PDC를 SigV4(AWS Signature Version 4 Authentication)와 함께 사용하는 경우 PDC 에이전트가 `sts.<region>.amazonaws.com:443`으로 나가는 인터넷 트래픽을 허용해야 합니다.

PDC 설정 세부 정보를 보려면 **Manage private data source connect networks**를 클릭합니다.

자세한 내용은 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)와 [PDC 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-grafana-private-data-source-connect-pdc)를 참고하세요.

PDC 연결 문제(DNS 확인, "host unreachable" 오류 또는 병렬 연결 조정) 해결은 [PDC 연결 오류](../troubleshooting/index.md#pdc-connectivity-errors)를 참고하세요.

## 저장 및 테스트

Prometheus 데이터 소스 옵션을 설정한 후 아래쪽의 **Save & test**를 클릭하여 데이터 소스 연결을 테스트합니다.

다음과 같은 확인 메시지가 표시됩니다.

**Successfully queried the Prometheus API.**

**Delete**를 클릭하여 연결을 제거할 수도 있습니다.

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 데이터 소스를 정의하고 설정하거나, Grafana 프로바이더와 함께 Terraform을 사용할 수 있습니다.

!!! note

    데이터 소스를 프로비저닝한 후에는 UI에서 편집할 수 없습니다.

### YAML로 프로비저닝하기

프로비저닝과 사용 가능한 설정 옵션에 대한 자세한 내용은 [Grafana 프로비저닝하기](../../../administration/provisioning/index.md)를 참고하세요.

**Prometheus 데이터 소스 설정 예제:**

```yaml
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://localhost:9090
    jsonData:
      httpMethod: POST
      manageAlerts: true
      allowAsRecordingRulesTarget: true
      prometheusType: Prometheus
      prometheusVersion: 3.3.0
      cacheLevel: 'High'
      disableRecordingRules: false
      seriesEndpoint: false
      timeInterval: 10s
      incrementalQueryOverlapWindow: 10m
      exemplarTraceIdDestinations:
        - datasourceUid: my_jaeger_uid
          name: traceID
        - name: traceID
          url: 'http://localhost:3000/explore?orgId=1&left=%5B%22now-1h%22,%22now%22,%22Jaeger%22,%7B%22query%22:%22$${__value.raw}%22%7D%5D'
```

### Terraform으로 프로비저닝하기

[Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 Prometheus 데이터 소스를 설정할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/)를 참고하세요.

다음 예제는 일반적인 설정으로 Prometheus 데이터 소스를 만듭니다.

```hcl
resource "grafana_data_source" "prometheus" {
  name = "Prometheus"
  type = "prometheus"
  url  = "http://localhost:9090"

  json_data_encoded = jsonencode({
    httpMethod                    = "POST"
    manageAlerts                  = true
    prometheusType                = "Prometheus"
    prometheusVersion             = "3.3.0"
    cacheLevel                    = "High"
    disableRecordingRules         = false
    incrementalQuerying           = true
    incrementalQueryOverlapWindow = "10m"
    timeInterval                  = "15s"
    exemplarTraceIdDestinations = [{
      datasourceUid = "my_tempo_uid"
      name          = "traceID"
    }]
  })
}
```

다음 예제는 기본 인증으로 Prometheus 데이터 소스를 만듭니다.

```hcl
resource "grafana_data_source" "prometheus_auth" {
  name = "Prometheus (authenticated)"
  type = "prometheus"
  url  = "https://prometheus.example.com:9090"

  basic_auth_enabled  = true
  basic_auth_username = "grafana"

  json_data_encoded = jsonencode({
    httpMethod     = "POST"
    prometheusType = "Mimir"
    timeInterval   = "15s"
  })

  secure_json_data_encoded = jsonencode({
    basicAuthPassword = var.prometheus_password
  })
}
```

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.

## Azure 인증 설정(사용 중단)

!!! warning

    핵심 Prometheus 데이터 소스의 Azure AD 인증은 Grafana 13에서 **사용 중단**되었습니다. 이 방법을 사용하는 데이터 소스는 시작 시 전용 [Azure Monitor Managed Service for Prometheus](https://grafana.com/grafana/plugins/grafana-azureprometheus-datasource/) 플러그인으로 자동 마이그레이션됩니다. 마이그레이션에 대한 자세한 내용은 [Azure 인증(사용 중단)](azure-authentication.md)을 참고하세요.

핵심 Prometheus 데이터 소스에서 여전히 Azure AD 인증을 설정해야 하는 경우(예: 이전 Grafana 버전) [Azure Active Directory(AD) 인증 설정하기](https://grafana.com/docs/grafana/latest/datasources/azure-monitor/#configure-azure-active-directory-ad-authentication)를 참고하세요.

Grafana Enterprise 또는 자체 관리형 OSS에서는 `.ini` 설정 파일을 업데이트합니다. `.ini` 파일의 위치를 찾으려면 [설정 파일 위치](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#configuration-file-location)를 참고하세요.

**[auth]** 섹션에 다음 설정을 추가합니다.

```bash
[auth]
azure_auth_enabled = true
```

!!! note

    Azure 인증을 사용하는 경우 `Forward OAuth identity`를 활성화하지 마세요. 두 방법 모두 같은 HTTP 인증 헤더를 사용하므로 OAuth 토큰이 Azure 자격 증명을 재정의합니다.

## 문제 해결

Prometheus 데이터 소스를 설정한 후 문제가 발생하면 [Prometheus 데이터 소스 문제 해결하기](../troubleshooting/index.md)를 참고하세요.
