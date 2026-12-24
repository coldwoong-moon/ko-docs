<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/pyroscope/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Pyroscope 데이터 소스 설정하기

Pyroscope 데이터 소스는 Grafana가 Pyroscope 백엔드에 연결하는 방식을 설정합니다.

Grafana의 데이터 소스 인터페이스나 설정 파일을 사용하여 데이터 소스를 설정할 수 있습니다.
이 페이지에서는 Grafana를 사용하여 데이터 소스 기능을 설정하고 활성화하는 방법을 설명합니다.

변경한 경우 **Save & test**를 선택하여 변경 사항을 저장합니다.

자체 설치한 Grafana를 사용하는 경우 YAML 설정 파일을 사용하여 Pyroscope 데이터 소스를 프로비저닝할 수 있습니다.
프로비저닝과 사용 가능한 설정 옵션에 대한 자세한 내용은 [Grafana 프로비저닝](../../../administration/provisioning/index.md#data-sources)을 참고하세요.

## 시작하기 전에

Pyroscope 데이터 소스를 설정하려면 Grafana 인스턴스에 대한 관리자 권한과 프로파일링 데이터를 수신하는 실행 중인 Pyroscope 백엔드가 필요합니다.

Pyroscope 데이터 소스를 프로비저닝하는 경우 Grafana 인스턴스를 호스팅하는 서버에 대한 관리자 권한도 필요합니다.

## 데이터 소스 추가 또는 수정하기

다음 절차를 사용하여 새 Pyroscope 데이터 소스를 설정하거나 기존 데이터 소스를 편집할 수 있습니다.

### 새 데이터 소스 만들기

데이터 소스의 기본 설정을 구성하려면 다음 단계를 완료합니다.

1. 기본 메뉴에서 **Connections**를 선택합니다.
1. 검색창에 `Grafana Pyroscope`를 입력합니다.
1. **Grafana Pyroscope**를 선택합니다.
1. 페이지의 오른쪽 위 모서리에서 **Add new data source**를 선택합니다.
1. **Settings** 탭에서 **Name**, **Connection**, **Authentication** 섹션을 작성합니다.
    - **Name** 필드를 사용하여 패널, 쿼리, Explore에서 데이터 소스에 사용할 이름을 지정합니다. 새 패널에서 이 데이터 소스가 미리 선택되도록 하려면 **Default** 스위치를 전환합니다.
    - **Connection** 아래에 Pyroscope 인스턴스의 **URL**을 입력합니다. 예를 들어 `https://example.com:4040`입니다. 자세한 내용은 [연결 URL](#connection-url)을 참고하세요.
    - [**Authentication** 섹션](#authentication)을 작성합니다.

1. 선택 사항: **Additional settings**를 사용하여 다른 옵션을 설정합니다.
1. **Save & test**를 선택합니다.

### 기존 데이터 소스 업데이트하기

기존 Pyroscope 데이터 소스를 수정하려면 다음을 수행합니다.

1. 기본 메뉴에서 **Connections**를 선택합니다.
1. **Data sources**를 선택하여 설정된 데이터 소스 목록을 봅니다.
1. 수정하려는 Pyroscope 데이터 소스를 선택합니다.
1. 선택 사항: **Additional settings**를 사용하여 다른 옵션을 설정하거나 수정합니다.
1. 업데이트를 완료한 후 **Save & test**를 선택합니다.

### 연결 URL

데이터 소스 연결 URL은 실행 중인 Pyroscope 백엔드의 위치를 가리켜야 합니다.

**Grafana Cloud Profiles**

Grafana Cloud 인스턴스에는 완전히 프로비저닝된 데이터 소스가 자동으로 포함됩니다.

자체 관리형 Grafana 인스턴스를 실행하거나 Grafana Cloud Profiles를 가리키는 추가 Pyroscope 데이터 소스를 설정해야 하는 경우, 조직의 **Manage your stack** 섹션에서 Pyroscope URL을 찾을 수 있습니다.

Grafana Cloud Profiles에 인증하려면 **Basic auth**를 활성화하고 숫자로 된 인스턴스 ID를 사용자 이름으로, 액세스 정책 토큰을 비밀번호로 입력합니다. 토큰은 `profiles:read` 범위를 포함하고 올바른 스택을 대상으로 하는 액세스 정책에 속해야 합니다. 자세한 내용은 [Grafana Cloud 액세스 정책](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-policies/)을 참고하세요.

**자체 관리형 Pyroscope 백엔드**

자체 관리형 Pyroscope 백엔드의 연결 URL은 Pyroscope가 배포된 방식에 따라 다릅니다.
데이터 소스를 설정하는 방법에 대한 자세한 내용은 [Grafana에서 프로파일 쿼리하기](https://grafana.com/docs/pyroscope/latest/deploy-kubernetes/helm/#query-profiles-in-grafana)의 단계를 참고하세요.

[Profiles Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/profiles/) 애플리케이션을 사용할 계획이고 마이크로서비스 모드로 자체 관리형 Pyroscope 백엔드를 실행하는 경우, 데이터 소스 연결 URL은 요청을 해당 Pyroscope 서비스로 라우팅하는 게이트웨이나 프록시를 가리켜야 합니다.
구체적인 라우팅 요구 사항은 [Helm 인그레스 설정](https://github.com/grafana/pyroscope/blob/main/operations/pyroscope/helm/pyroscope/templates/ingress.yaml)을 참고하세요.

## 인증

이 섹션을 사용하여 데이터 소스에 접근할 인증 방법을 선택합니다.

!!! note

    Pyroscope를 사용할 때 추가 보안 계층으로 전송 계층 보안(TLS)을 사용합니다.
    Pyroscope에서 TLS 암호화를 설정하는 방법에 대한 추가 정보는 [Pyroscope 설정](https://grafana.com/docs/pyroscope/latest/configure-server/reference-configuration-parameters/)을 참고하세요.

인증을 설정하는 방법은 다음과 같습니다.

1. 드롭다운 목록에서 인증 방법을 선택합니다.
    - **Basic authentication**: 사용자 이름과 비밀번호를 사용하여 데이터 소스를 인증합니다
    - **Forward OAuth identity**: 쿼리하는 사용자의 OAuth 액세스 토큰과, 사용 가능한 경우 OIDC ID 토큰을 데이터 소스로 전달합니다
    - **No authentication**: 데이터 소스에 접근하는 데 인증이 필요하지 않습니다

1. **Basic authentication**에만 해당: **User** 및 **Password**를 입력합니다.
1. 선택 사항: 추가 보안 방법을 위해 **TLS settings**를 작성합니다.

    **TLS Client Authentication**
    : 켜면 클라이언트 인증을 사용합니다. 활성화하면 **Server name**, **Client cert**, **Client key** 필드가 추가됩니다. 클라이언트는 서버가 검증하는 인증서를 제공하여 클라이언트의 신뢰할 수 있는 신원을 확립합니다. 클라이언트 키는 클라이언트와 서버 간의 데이터를 암호화합니다. 이러한 세부 정보는 암호화되어 Grafana 데이터베이스에 저장됩니다.

    **Add self-signed certificate**
    : 자체 서명된 TLS 인증서를 사용하려면 이 옵션을 활성화합니다. 추가 보안 조치로 인증 기관에서 생성한 인증서 외에 자체 인증 기관(CA) 인증서를 추가할 수 있습니다.

    **Skip TLS certification validation**
    : 활성화하면 TLS 인증서 검증을 건너뜁니다. 테스트에 꼭 필요한 경우가 아니면 권장하지 않습니다.
    [그림: TLS 클라이언트 인증서 옵션을 보여 주는 인증 섹션](https://grafana.com/media/docs/grafana/data-sources/tempo/tempo-data-source-authentication.png)

1. 선택 사항: **HTTP Headers**를 추가합니다. 요청과 응답에 대한 추가 컨텍스트와 메타데이터를 전달할 수 있습니다. **Add header**를 선택하여 **Header** 및 **Value** 필드를 추가합니다.

1. **Save & test**를 선택하여 변경 사항을 저장합니다.

## 추가 설정

**Additional settings**는 데이터 소스를 더 세밀하게 제어할 수 있는 선택적 설정입니다. **Additional settings** 섹션을 선택하여 펼치고 이러한 옵션을 설정합니다.

### 고급 HTTP 설정

Grafana 프록시는 전달된 쿠키를 삭제합니다. **Allowed cookies** 필드를 사용하여 데이터 소스로 전달할 쿠키를 이름으로 지정합니다.

**Timeout** 필드는 HTTP 요청 타임아웃을 초 단위로 설정합니다.

### Private data source connect

!!! note

    이 기능은 Grafana Cloud에서만 사용할 수 있습니다.

프라이빗 데이터 소스 연결(PDC)을 사용하면 Grafana Cloud의 인바운드 트래픽에 네트워크를 개방하지 않고도 보안 네트워크 안의 데이터에 연결하고 쿼리할 수 있습니다.

PDC의 작동 방식에 대한 자세한 내용은 [프라이빗 데이터 소스 연결](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)을, PDC 연결을 설정하는 단계는 [Grafana 프라이빗 데이터 소스 연결(PDC) 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-grafana-private-data-source-connect-pdc)를 참고하세요.

드롭다운 목록을 사용하여 설정된 프라이빗 데이터 소스를 선택합니다. 변경한 경우 **Test & save**를 선택하여 변경 사항을 저장합니다.

**Manage private data source connect**를 사용하여 설정한 프라이빗 데이터 소스를 설정하고 관리합니다.

### 쿼리

**Minimal step** 필드를 사용하여 시계열 데이터를 반환하는 메트릭 쿼리에 사용되는 최소 단계를 설정합니다. 기본값은 15초입니다.
`15s`, `1m`, `1h`처럼 숫자와 시간 단위 지정자를 사용하여 Grafana 기간 형식으로 값을 입력합니다. Pyroscope 데이터베이스에 설정된 스크레이프 간격과 같거나 더 큰 값으로 설정하세요.

이 옵션을 조정하면 프로파일링 데이터를 확대할 때 공백이 생기는 것을 방지할 수 있습니다.

## 연결 확인하기

데이터 소스를 설정한 후 **Save & test**를 선택하여 연결을 확인합니다.
연결에 성공하면 Grafana는 **Data source is working** 메시지를 표시합니다.
테스트가 실패하면 Grafana는 Pyroscope 백엔드가 반환한 오류를 표시합니다. 연결 오류를 해결하는 데 도움이 필요하면 [Pyroscope 데이터 소스 문제 해결하기](../troubleshooting/index.md)를 참고하세요.

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 설정 파일이나 Terraform을 사용하여 Pyroscope 데이터 소스를 프로비저닝할 수 있습니다.
프로비저닝과 사용 가능한 설정 옵션에 대한 자세한 내용은 [Grafana 프로비저닝](../../../administration/provisioning/index.md#data-sources)을 참고하세요.

### YAML 프로비저닝 예제

다음 예제는 Pyroscope 데이터 소스를 프로비저닝합니다.

```yaml
apiVersion: 1

datasources:
  - name: Grafana Pyroscope
    type: grafana-pyroscope-datasource
    url: http://localhost:4040
    jsonData:
      minStep: '15s'
```

Grafana Cloud Profiles에 연결하는 경우처럼 기본 인증으로 프로비저닝하려면 다음을 사용합니다.

```yaml
apiVersion: 1

datasources:
  - name: Grafana Pyroscope
    type: grafana-pyroscope-datasource
    url: https://example.grafana.net
    basicAuth: true
    basicAuthUser: '<INSTANCE_ID>'
    jsonData:
      minStep: '15s'
    secureJsonData:
      basicAuthPassword: <ACCESS_POLICY_TOKEN>
```

다음을 바꾸세요.

- `<INSTANCE_ID>`: 숫자로 된 인스턴스 ID로, **Manage your stack**에서 찾을 수 있습니다.
- `<ACCESS_POLICY_TOKEN>`: `profiles:read` 범위가 있는 액세스 정책 토큰.

### Terraform 예제

Terraform으로 데이터 소스를 프로비저닝하려면 [`grafana_data_source` 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 사용합니다.

```hcl
resource "grafana_data_source" "pyroscope" {
  type = "grafana-pyroscope-datasource"
  name = "Grafana Pyroscope"
  url  = "http://localhost:4040"

  json_data_encoded = jsonencode({
    minStep = "15s"
  })
}
```

기본 인증으로 프로비저닝하려면 다음을 사용합니다.

```hcl
resource "grafana_data_source" "pyroscope" {
  type                = "grafana-pyroscope-datasource"
  name                = "Grafana Pyroscope"
  url                 = "http://localhost:4040"
  basic_auth_enabled  = true
  basic_auth_username = "<USERNAME>"

  secure_json_data_encoded = jsonencode({
    basicAuthPassword = "<PASSWORD>"
  })
}
```

다음을 바꾸세요.

- `<USERNAME>`: Pyroscope 사용자 이름.
- `<PASSWORD>`: Pyroscope 비밀번호.
