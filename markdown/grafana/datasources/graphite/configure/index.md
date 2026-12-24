<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/graphite/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Graphite 데이터 소스 설정하기

이 문서에서는 Graphite 데이터 소스를 설정하는 방법과 사용 가능한 설정 옵션을 설명합니다. 데이터 소스 관리에 대한 일반적인 정보는 [데이터 소스 관리](../../../administration/data-source-management/index.md)를 참고하세요.

## 시작하기 전에

- Graphite 데이터 소스를 설정하려면 `Organization administrator` 역할이 있어야 합니다.
    조직 관리자는 Grafana 프로비저닝 시스템으로 [YAML을 통해 데이터 소스를 설정](#provision-the-data-source)할 수도 있습니다.

- Grafana에는 Graphite 데이터 소스 플러그인이 내장되어 있으므로 플러그인을 설치할 필요가 없습니다.

- Graphite 보안 설정을 숙지하고 필요한 보안 인증서와 클라이언트 키를 준비합니다.

## Graphite 데이터 소스 추가하기

데이터 소스의 기본 설정을 구성하려면 다음 단계를 완료합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `Graphite`를 입력합니다.
1. **Graphite data source**를 선택합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

그러면 Graphite를 설정하는 **Settings** 탭으로 이동합니다.

## UI의 설정 옵션

다음은 Graphite의 설정 옵션 목록입니다.

| 설정 | 설명 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Name** | 데이터 소스의 표시 이름입니다. 패널과 쿼리에서 데이터 소스를 참조할 때 사용합니다. 예: `graphite-1` 또는 `graphite-metrics`. |
| **Default** | 활성화하면 이 데이터 소스를 대시보드 패널의 기본값으로 설정합니다. 새 패널을 만들 때 Grafana가 자동으로 선택합니다. |

**HTTP:**

| 설정 | 설명 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **URL** | `graphite-web` 또는 `graphite-api` 설치의 HTTP 프로토콜, IP, 포트를 설정합니다. 접근 방법이 *Server*로 설정되므로 Grafana 백엔드에서 URL에 접근할 수 있어야 합니다. |
| **Allowed cookies** | 기본적으로 Grafana는 전달되는 쿠키를 제거합니다. 데이터 소스로 전달하도록 허용할 쿠키 이름을 여기에 지정합니다. |
| **Timeout** | HTTP 요청 타임아웃을 초 단위로 설정합니다. |

**인증:**

| **설정** | **설명** |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Basic Auth** | 데이터 소스에 대한 기본 인증을 활성화하려면 켭니다. |
| &nbsp;&nbsp;**User** | 기본 인증에 사용되는 사용자 이름을 설정합니다. |
| &nbsp;&nbsp;**Password** | 기본 인증에 사용되는 비밀번호를 입력합니다. |
| **With Credentials** | 교차 출처 요청에 쿠키와 인증 헤더를 포함하려면 켭니다. |
| **TLS Client Auth** | TLS 클라이언트 인증을 활성화하려면 켭니다(서버와 클라이언트를 모두 확인). |
| &nbsp;&nbsp;**ServerName** | 서버가 반환한 인증서의 호스트 이름을 확인하는 데 사용되는 서버 이름입니다. |
| &nbsp;&nbsp;**Client Cert** | 인증 기관(CA)에서 생성하거나 자체 서명한 클라이언트 인증서입니다. |
| &nbsp;&nbsp;**Client Key** | 클라이언트와 서버 간 통신을 암호화하는 데 사용되는 비공개 키입니다. 마찬가지로 CA에서 생성하거나 자체 서명한 것입니다. |
| **With CA Cert** | CA 인증서로 인증하려면 켭니다. |
| &nbsp;&nbsp;**CA Cert** | 서버 인증서의 유효성을 검사하는 데 사용되는 CA 인증서입니다. |
| **Skip TLS Verify** | TLS 인증서 유효성 검사를 우회하려면 켭니다. 꼭 필요하거나 테스트 목적이 아니면 권장하지 않습니다. |
| **Forward OAuth Identity** | 사용자의 업스트림 OAuth ID를 데이터 소스로 전달하려면 켭니다. Grafana는 요청에 액세스 토큰을 포함합니다. |

**사용자 지정 HTTP 헤더:**

요청이나 응답에 대한 추가 정보와 메타데이터를 전달합니다.

| **설정** | **설명** |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| **Header** | 사용자 지정 헤더를 추가합니다. 이를 통해 Graphite 인스턴스의 필요에 따라 사용자 지정 헤더를 전달할 수 있습니다. |
| **Value** | 헤더의 값입니다. |

**Graphite 세부 정보:**

| **설정** | **설명** |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Version** | 드롭다운에서 Graphite 버전을 선택합니다. 이는 Graphite 쿼리 편집기에서 사용할 수 있는 함수를 제어합니다. Grafana Cloud Graphite에는 `1.1.x`를 사용합니다. |
| **Graphite backend type** | Graphite 백엔드 유형을 선택합니다. `Metrictank`를 선택하면 쿼리 처리 메타데이터 같은 추가 기능이 활성화됩니다. (`Metrictank`는 Graphite와 호환되는 멀티 테넌트 시계열 엔진입니다.) Grafana Cloud Graphite에는 `Default`를 사용합니다. |
| **Rollup indicator** | 데이터 집계가 발생할 때 패널 헤더에 정보 아이콘을 표시하려면 켭니다. `Metrictank`가 선택된 경우에만 사용할 수 있습니다. |

**레이블 매핑:**

레이블 매핑은 데이터 소스를 전환할 때 Graphite 메트릭 경로의 일부를 Loki 레이블로 가져오는 방법을 Grafana에 알려 주기 위해 정의하는 규칙입니다. 현재 Graphite 쿼리와 Loki 쿼리 사이에서만 지원됩니다.

데이터 소스를 Graphite에서 Loki로 변경하면 정의한 규칙에 따라 쿼리가 자동으로 매핑됩니다. 매핑을 만들려면 메트릭의 전체 경로를 지정하고, 매핑하려는 노드를 괄호를 사용하여 레이블 이름으로 바꿉니다. 데이터 소스를 전환하는 동안 Graphite 쿼리에서 해당 레이블 값이 추출됩니다.

Grafana는 명시적 매핑을 정의하지 않은 경우에도 모든 Graphite 태그를 레이블에 자동으로 매핑합니다. `{}`가 있는 일치 패턴(예: `metric.{a,b}.value`)을 사용하면 Grafana는 이를 Loki 정규 표현식 일치 구문으로 변환합니다. 쿼리에 함수가 포함되어 있으면 Graphite는 관련 메트릭과 태그를 추출한 다음 매핑과 일치시킵니다.

예를 들어 매핑 `servers.(cluster).(server).*`가 있으면 다음과 같습니다.

| **Graphite 쿼리** | **매핑된 Loki 쿼리** |
| -------------------------------------------------------- | -------------------------------- |
| `alias(servers.west.001.cpu,1,2)` | `{cluster="west", server="001"}` |
| `alias(servers.*.{001,002}.*,1,2)` | `{server=~"(001\|002)"}` |
| `interpolate(seriesByTag('foo=bar', 'server=002'), inf)` | `{foo="bar", server="002"}` |

| **설정** | **설명** |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Private data source connect** | *Grafana Cloud 사용자 전용입니다.* Grafana Cloud 스택과 비공개 네트워크 내 데이터 소스 사이에 비공개 보안 연결을 설정합니다. 드롭다운을 사용하여 PDC URL을 찾습니다. 설정 방법은 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)와 [PDC 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-grafana-private-data-source-connect-pdc)를 참고하세요. **Manage private data source connect**를 클릭하면 PDC 연결 페이지가 열리고 설정 세부 정보를 볼 수 있습니다. |

Graphite 데이터 소스 옵션을 설정한 후 하단의 **Save & test**를 클릭하여 연결을 테스트합니다. 다음과 같은 확인 대화 상자가 표시됩니다.

**Data source is working**

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 데이터 소스를 정의하고 설정할 수 있습니다.
프로비저닝에 대한 자세한 내용과 일반 설정 옵션 및 JSON 데이터 옵션 목록은 [데이터 소스 프로비저닝](../../../administration/provisioning/index.md#data-sources)을 참고하세요.

### YAML 예제

다음 예제는 Graphite 데이터 소스를 프로비저닝합니다.

```yaml
apiVersion: 1

datasources:
  - name: Graphite
    type: graphite
    access: proxy
    url: http://localhost:8080
    jsonData:
      graphiteVersion: '1.1'
      graphiteType: default
```

다음 `jsonData` 옵션이 지원됩니다.

| 옵션 | 유형 | 설명 |
| ------------------------ | ------- | --------------------------------------------------------------------------------------------- |
| `graphiteVersion` | string | Graphite 버전입니다. 지원되는 값은 `0.9`, `1.0`, `1.1`입니다. 기본값은 `1.1`입니다. |
| `graphiteType` | string | Graphite 백엔드 유형입니다. 지원되는 값은 `default`와 `metrictank`입니다. |
| `rollupIndicatorEnabled` | boolean | 데이터가 집계될 때 패널 헤더에 정보 아이콘을 표시합니다. `metrictank`에만 적용됩니다. |

## Terraform으로 프로비저닝하기

[Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 Graphite 데이터 소스를 프로비저닝할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/) 문서를 참고하세요.

### Terraform 예제

다음 예제는 Graphite 데이터 소스를 프로비저닝합니다.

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

resource "grafana_data_source" "graphite" {
  type = "graphite"
  name = "Graphite"
  url  = "http://localhost:8080"

  json_data_encoded = jsonencode({
    # Graphite version: 0.9, 1.0, or 1.1
    graphiteVersion = "1.1"
    # Backend type: default or metrictank
    graphiteType = "default"
  })
}
```

### 기본 인증을 사용하는 Terraform 예제

다음 예제는 기본 인증을 사용하는 Graphite 데이터 소스를 프로비저닝합니다.

```hcl
resource "grafana_data_source" "graphite_auth" {
  type                = "graphite"
  name                = "Graphite"
  url                 = "http://localhost:8080"
  basic_auth_enabled  = true
  basic_auth_username = "<USERNAME>"

  json_data_encoded = jsonencode({
    graphiteVersion = "1.1"
    graphiteType    = "default"
  })

  secure_json_data_encoded = jsonencode({
    basicAuthPassword = "<PASSWORD>"
  })
}
```

다음 자리 표시자를 바꿉니다.

- *`<YOUR_GRAFANA_URL>`*: Grafana 인스턴스 URL(예: Grafana Cloud의 경우 `https://your-org.grafana.net`)
- *`<YOUR_SERVICE_ACCOUNT_TOKEN>`*: 데이터 소스 권한이 있는 서비스 계정 토큰
- *`<USERNAME>`*: 기본 인증의 사용자 이름
- *`<PASSWORD>`*: 기본 인증의 비밀번호
