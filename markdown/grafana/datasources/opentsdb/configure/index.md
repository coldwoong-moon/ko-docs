<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/opentsdb/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# OpenTSDB 데이터 소스 설정하기

이 문서에서는 Grafana에서 OpenTSDB 데이터 소스를 설정하는 방법을 설명합니다.

## 시작하기 전에

OpenTSDB 데이터 소스를 설정하기 전에 다음이 준비되어 있는지 확인합니다.

- **Grafana 권한:** 데이터 소스를 추가하기 위한 조직 관리자 역할
- **OpenTSDB 인스턴스:** 실행 중인 OpenTSDB 서버(버전 2.1 이상 권장)
- **네트워크 접근:** Grafana 서버가 OpenTSDB HTTP API 엔드포인트(기본 포트 4242)에 연결할 수 있어야 합니다.
- **OpenTSDB의 메트릭:** 자동 완성이 작동하려면 OpenTSDB 데이터베이스에 메트릭이 존재해야 합니다.

## 데이터 소스 추가하기

OpenTSDB 데이터 소스를 추가하고 설정하려면 다음을 수행합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `OpenTSDB`를 입력합니다.
1. **OpenTSDB**를 선택합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.
1. 다음 섹션에서 설명하는 대로 데이터 소스 설정을 구성합니다.

## 설정 옵션

다음 표는 사용 가능한 설정 옵션을 설명합니다.

| 설정 | 설명 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Name** | 데이터 소스 이름입니다. 패널과 쿼리에서 데이터 소스를 가리킬 때 사용합니다. |
| **Default** | 켜면 새 패널의 기본 데이터 소스가 됩니다. |
| **URL** | OpenTSDB 서버의 HTTP 프로토콜, IP 주소, 포트입니다. 기본 포트는 `4242`입니다. 예: `http://localhost:4242`. |
| **Allowed cookies** | 데이터 소스로 전달할 쿠키입니다. OpenTSDB 서버의 인증에 특정 쿠키가 필요한 경우 사용합니다. |
| **Timeout** | HTTP 요청 타임아웃(초)입니다. 네트워크가 느리거나 쿼리가 복잡하면 이 값을 늘립니다. |

## 인증 설정

OpenTSDB 서버에 인증이 필요하면 인증을 설정합니다.

| 설정 | 설명 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Basic auth** | 사용자 이름과 비밀번호로 인증하려면 활성화합니다. 활성화하면 나타나는 필드에 사용자 이름과 비밀번호를 입력합니다. |
| **With Credentials** | 교차 사이트 요청에 쿠키나 인증 헤더를 보내려면 활성화합니다. OpenTSDB가 다른 도메인에 있고 자격 증명이 필요한 경우 사용합니다. |
| **TLS Client Authentication** | 인증에 클라이언트 인증서를 사용하려면 활성화합니다. 클라이언트 인증서와 키를 설정해야 합니다. |
| **Skip TLS Verify** | OpenTSDB 서버의 TLS 인증서 확인을 건너뛰려면 활성화합니다. 개발 환경에서만 사용하세요. |
| **Forward OAuth Identity** | 사용자의 OAuth 토큰을 데이터 소스로 전달하려면 활성화합니다. OpenTSDB가 OAuth로 보호되는 프록시 뒤에 있을 때 유용합니다. |
| **Custom HTTP Headers** | OpenTSDB로 보내는 모든 요청에 사용자 지정 헤더를 추가합니다. API 키나 사용자 지정 인증 방식에 유용합니다. |

## OpenTSDB 설정

OpenTSDB 서버 버전과 설정에 따라 다음 설정을 구성합니다.

| 설정 | 설명 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Version** | OpenTSDB 버전을 선택합니다. 이는 사용 가능한 쿼리 기능에 영향을 줍니다. 버전별 기능은 다음 섹션을 참고하세요. |
| **Resolution** | 메트릭 데이터의 해상도입니다. 초 단위 정밀도 타임스탬프에는 `second`를, 밀리초 단위 정밀도 타임스탬프에는 `millisecond`를 선택합니다. |
| **Lookup limit** | 추천 및 조회 API 호출이 반환하는 최대 결과 수입니다. 기본값은 `1000`입니다. 메트릭이나 태그 값이 많으면 이 값을 늘립니다. |

### 버전별 기능

버전 설정에 따라 Grafana에서 활성화되는 쿼리 기능이 다릅니다.

| 버전 | 사용 가능한 기능 |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **<=2.1** | 태그를 사용하는 기본 쿼리입니다. 레거시 태그 기반 필터링을 사용합니다. |
| **==2.2** | 필터 지원을 추가합니다(`literal_or`, `wildcard`, `regexp` 등). 더 유연한 쿼리를 위해 필터가 태그를 대체합니다. |
| **==2.3** | 변화율 계산을 위한 명시적 태그 지원과 추가 필터 유형을 추가합니다. |
| **==2.4** | 다운샘플링을 위한 채우기 정책 지원을 추가합니다(`none`, `null`, `zero`, `nan`). 경보 호환성을 위해 `arrays=true`를 활성화합니다. |

OpenTSDB 서버와 일치하는 버전을 선택합니다. 확실하지 않으면 `/api/version` 엔드포인트로 OpenTSDB 버전을 확인합니다.

## 보안 SOCKS 프록시

OpenTSDB 데이터 소스는 보안 SOCKS5 프록시를 통한 연결을 지원합니다. 이를 사용하면 Grafana와 다른 네트워크에 호스팅된 OpenTSDB 서버를 공용 인터넷에 노출하지 않고 연결할 수 있습니다. 프록시는 Grafana 인스턴스 수준에서 설정합니다. 설정 방법은 [데이터 소스 SOCKS5 연결 프록시 설정하기](../../../setup-grafana/configure-grafana/proxy/index.md)를 참고하세요.

## 연결 확인하기

**Save & test**를 클릭하여 Grafana가 OpenTSDB 서버에 연결할 수 있는지 확인합니다. 테스트에 성공하면 URL이 올바르고 서버가 응답하고 있음이 확인됩니다.

테스트가 실패하면 [문제 해결](../troubleshooting/index.md)에서 일반적인 문제와 해결 방법을 참고하세요.

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 데이터 소스를 정의하고 설정할 수 있습니다. 프로비저닝에 대한 자세한 내용과 사용할 수 있는 설정 옵션은 [Grafana 프로비저닝하기](../../../administration/provisioning/index.md#data-sources)를 참고하세요.

### YAML 예제

다음 예제는 OpenTSDB 데이터 소스를 프로비저닝합니다.

```yaml
apiVersion: 1

datasources:
  - name: OpenTSDB
    type: opentsdb
    access: proxy
    url: http://localhost:4242
    jsonData:
      # OpenTSDB version: 1 = <=2.1, 2 = 2.2, 3 = 2.3, 4 = 2.4
      tsdbVersion: 3
      # Resolution: 1 = second, 2 = millisecond
      tsdbResolution: 1
      # Maximum results for suggest/lookup API calls
      lookupLimit: 1000
```

### 기본 인증을 사용하는 YAML 예제

다음 예제는 기본 인증을 사용하는 OpenTSDB 데이터 소스를 프로비저닝합니다.

```yaml
apiVersion: 1

datasources:
  - name: OpenTSDB
    type: opentsdb
    access: proxy
    url: http://localhost:4242
    basicAuth: true
    basicAuthUser: <USERNAME>
    jsonData:
      tsdbVersion: 3
      tsdbResolution: 1
      lookupLimit: 1000
    secureJsonData:
      basicAuthPassword: <PASSWORD>
```

### 사용자 지정 헤더를 사용하는 YAML 예제

다음 예제는 사용자 지정 HTTP 헤더를 사용하는 OpenTSDB 데이터 소스를 프로비저닝합니다.

```yaml
apiVersion: 1

datasources:
  - name: OpenTSDB
    type: opentsdb
    access: proxy
    url: http://localhost:4242
    jsonData:
      tsdbVersion: 3
      tsdbResolution: 1
      lookupLimit: 1000
      httpHeaderName1: X-Custom-Header
    secureJsonData:
      httpHeaderValue1: <HEADER_VALUE>
```

다음 표는 사용 가능한 필드를 설명합니다.

| 필드 | 유형 | 설명 |
| ---------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `basicAuth` | boolean | 기본 인증을 활성화합니다. |
| `basicAuthUser` | string | 기본 인증의 사용자 이름입니다. |
| `jsonData.tsdbVersion` | number | OpenTSDB 버전: `1`(<=2.1), `2`(2.2), `3`(2.3), `4`(2.4). |
| `jsonData.tsdbResolution` | number | 타임스탬프 해상도: `1`(초), `2`(밀리초). |
| `jsonData.lookupLimit` | number | 추천 및 조회 API 호출의 최대 결과 수입니다. 기본값: `1000`. |
| `jsonData.httpHeaderName1` | string | 사용자 지정 HTTP 헤더의 이름입니다. 헤더가 여러 개이면 증가하는 번호를 사용합니다. |
| `secureJsonData.basicAuthPassword` | string | 기본 인증의 비밀번호입니다. |
| `secureJsonData.httpHeaderValue1` | string | 사용자 지정 HTTP 헤더의 값입니다. |

## Terraform으로 프로비저닝하기

[Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 OpenTSDB 데이터 소스를 프로비저닝할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/) 문서를 참고하세요.

### Terraform 예제

다음 예제는 OpenTSDB 데이터 소스를 프로비저닝합니다.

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

resource "grafana_data_source" "opentsdb" {
  type = "opentsdb"
  name = "OpenTSDB"
  url  = "http://localhost:4242"

  json_data_encoded = jsonencode({
    # OpenTSDB version: 1 = <=2.1, 2 = 2.2, 3 = 2.3, 4 = 2.4
    tsdbVersion = 3
    # Resolution: 1 = second, 2 = millisecond
    tsdbResolution = 1
    # Maximum results for suggest/lookup API calls
    lookupLimit = 1000
  })
}
```

### 기본 인증을 사용하는 Terraform 예제

다음 예제는 기본 인증을 사용하는 OpenTSDB 데이터 소스를 프로비저닝합니다.

```hcl
resource "grafana_data_source" "opentsdb_auth" {
  type                = "opentsdb"
  name                = "OpenTSDB"
  url                 = "http://localhost:4242"
  basic_auth_enabled  = true
  basic_auth_username = "<USERNAME>"

  json_data_encoded = jsonencode({
    tsdbVersion    = 3
    tsdbResolution = 1
    lookupLimit    = 1000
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

## 다음 단계

이제 OpenTSDB를 설정했으므로 다음을 수행할 수 있습니다.

- [OpenTSDB 데이터를 쿼리](../query-editor/index.md)하여 대시보드와 시각화 만들기
- [템플릿 변수를 사용](../template-variables/index.md)하여 동적이고 재사용 가능한 대시보드 만들기
- [어노테이션을 추가](../annotations/index.md)하여 그래프 위에 이벤트를 겹쳐 표시하기
- [경보를 설정](../alerting/index.md)하여 메트릭이 임계값을 넘을 때 알림 받기
- 문제가 발생하면 [문제 해결하기](../troubleshooting/index.md)
