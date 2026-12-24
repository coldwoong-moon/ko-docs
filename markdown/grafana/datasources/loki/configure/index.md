<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/loki/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Loki 데이터 소스 설정하기

이 문서에서는 Loki 데이터 소스를 설정하는 방법과 사용할 수 있는 설정 옵션을 설명합니다. 데이터 소스 추가와 관리에 대한 일반적인 정보는 [데이터 소스 관리](../../../administration/data-source-management/index.md)를 참고하세요.

Grafana는 Loki를 기본적으로 지원하므로 플러그인을 설치할 필요가 없습니다.

## 시작하기 전에

데이터 소스를 설정하기 전에 다음이 있는지 확인합니다.

- **Grafana 권한:** 데이터 소스를 추가하고 설정하려면 `Organization administrator` 역할이 필요합니다. 관리자는 [YAML 프로비저닝](#provision-the-data-source)으로도 데이터 소스를 설정할 수 있습니다.
- **Loki 서버 URL:** 포트를 포함한 Loki 서버의 주소입니다. Loki는 기본적으로 `3100` 포트에서 수신 대기합니다.
- **인증 세부 정보:** 기본 인증 사용자와 비밀번호 또는 TLS 인증서처럼 Loki 서버가 요구하는 자격 증명이나 인증서입니다.

!!! note

    Loki로 작업할 때 추가 보안 계층으로 TLS(Transport Layer Security)를 사용하세요. Loki에서 TLS 암호화를 설정하는 방법은 [Grafana Loki 설정 매개변수](https://grafana.com/docs/loki/latest/configure/)를 참고하세요.

## Loki 데이터 소스 추가하기

Loki 데이터 소스를 추가하려면 다음을 수행합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `Loki`를 입력합니다.
1. **Loki** 데이터 소스를 선택합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

Loki 설정을 구성하는 **Settings** 탭으로 이동합니다.

## UI에서 데이터 소스 설정하기

다음 섹션에서는 Loki 데이터 소스에 사용할 수 있는 설정 옵션을 설명합니다.

첫 번째 옵션은 연결의 이름을 설정합니다.

| 설정 | 설명 |
| ----------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Name** | 데이터 소스 이름입니다. 패널과 쿼리에서 데이터 소스를 참조할 때 사용하는 이름입니다. 예: `loki-1`, `loki_logs`. |
| **Default** | 이 데이터 소스를 기본 데이터 소스로 만들려면 전환합니다. Grafana는 새 패널과 쿼리에서 이를 기본으로 선택합니다. |

### 연결

Grafana가 Loki 서버에 연결하는 방식을 설정합니다.

| 설정 | 설명 |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **URL** | Loki 서버의 기본 URL입니다. Loki가 로컬에서 실행되면 `http://localhost:3100`을 사용합니다. Loki가 네트워크 서버에서 실행되면 해당 URL과 포트를 사용합니다(예: `http://loki.example.com:3100`). |

!!! note

    기본 URL만 입력하세요. `/loki/api/v1/push` 같은 API 경로를 덧붙이지 마세요. 해당 엔드포인트는 Grafana Alloy 같은 에이전트로 Loki에 로그를 보내는 데 사용되며, 데이터 소스에서 Loki를 쿼리하는 데는 사용되지 않습니다.

    Grafana 인스턴스가 Grafana Cloud에서 실행되면 `localhost`나 사설 네트워크 주소는 사용자의 네트워크가 아니라 Grafana 서버를 가리키므로 자체 호스팅 Loki에 도달할 수 없습니다. 사설 네트워크의 Loki를 쿼리하려면 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 사용하세요.

### 인증

Grafana가 Loki 서버에 인증하는 방식을 설정합니다. 인증 방법을 선택하고 필요한 자격 증명을 제공합니다.

| 설정 | 설명 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Basic authentication** | 가장 일반적인 인증 방법입니다. Loki 서버의 사용자 이름과 비밀번호를 입력합니다. |
| **Forward OAuth Identity** | 켜면 데이터 소스를 쿼리하는 사용자의 OAuth 액세스 토큰과, 사용할 수 있는 경우 OIDC ID 토큰을 전달합니다. |
| **With credentials** | 켜면 교차 사이트 요청에 쿠키나 인증 헤더 같은 자격 증명을 함께 보냅니다. |
| **TLS Client Auth** | 켜면 클라이언트 인증서로 인증합니다. **Server name**, **Client cert**, **Client key**를 제공합니다. |
| **With CA cert** | 켜면 자체 서명 TLS 인증서를 검증합니다. 인증서 파일을 얻으려면 인증 기관(CA)의 지침을 따르세요. |
| **Skip TLS verify** | 켜면 TLS 인증서 검증을 건너뜁니다. 꼭 필요하거나 테스트하는 경우가 아니면 검증을 건너뛰지 않는 것이 좋습니다. |

!!! note

    Grafana Cloud에서 호스팅되는 Loki의 경우 Grafana Cloud 사용자 ID를 사용자 이름으로, Cloud Access Policy 토큰을 비밀번호로 하여 **Basic authentication**을 사용합니다. 토큰의 [액세스 정책](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/)에는 `logs:read` 범위가 포함되어 있어야 합니다. 토큰은 Grafana Cloud Portal에서 만듭니다. 토큰의 값은 한 번만 표시되므로 만들 때 복사해 두세요.

#### Custom HTTP headers

Loki 인스턴스가 요구하는 값을 전달하려면 사용자 지정 HTTP 헤더를 추가합니다.

| 설정 | 설명 |
| ---------- | ------------------------------ |
| **Header** | 사용자 지정 헤더의 이름입니다. |
| **Value** | 헤더의 값입니다. |

`auth_enabled: true`로 설정된 멀티 테넌트 Loki의 경우, Loki가 쿼리할 테넌트를 알 수 있도록 테넌트 ID가 있는 `X-Scope-OrgID` 헤더를 추가합니다. 이 헤더가 없으면 멀티 테넌트 Loki에 대한 쿼리는 인증 오류로 실패하거나 데이터를 반환하지 않습니다.

### Additional settings

**Additional settings** 섹션은 접을 수 있으며 데이터 소스를 더 세밀하게 제어하는 선택적 설정이 포함되어 있습니다. 기본적으로 열려 있으며 고급 HTTP 설정, 경보, 쿼리, 파생 필드 옵션이 포함됩니다.

#### Advanced HTTP settings

Loki에 대한 요청의 추가 HTTP 동작을 설정합니다.

| 설정 | 설명 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Allowed cookies** | 데이터 소스에 전달해야 하는 쿠키를 이름으로 지정합니다. 기본적으로 Grafana 프록시는 전달된 쿠키를 삭제합니다. |
| **Timeout** | HTTP 요청 타임아웃(초)입니다. 기본값이 없으므로 쿼리에 맞는 값을 설정하세요. |

#### Secure Socks Proxy

**Secure Socks Proxy** 설정은 Grafana 설정 파일에서 보안 SOCKS 데이터 소스 프록시가 활성화된 경우에만 나타납니다. 활성화하면 보안 SOCKS 프록시를 통해 데이터 소스 요청을 라우팅할 수 있습니다. 자세한 내용은 [데이터 소스 연결 프록시 설정하기](../../../setup-grafana/configure-grafana/proxy/index.md)를 참고하세요.

#### Alerting

데이터 소스가 [Grafana 경보](../../../alerting/index.md)와 함께 작동하는 방식을 설정합니다.

| 설정 | 설명 |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Manage alert rules in Alerting UI** | 켜면 Grafana 경보 UI에서 Loki 데이터 소스의 데이터 소스 관리형 경보 규칙을 관리합니다. 이러한 규칙은 Loki 룰러가 저장하고 평가합니다. 기본값은 Grafana 설정을 따릅니다. |

이러한 규칙이 생성하는 경보 같은 다른 경보 리소스를 관리하려면 [Alertmanager 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/alertmanager/)를 추가합니다. Loki 경보에 대한 자세한 내용은 [Loki 경보](../alerting/index.md)를 참고하세요.

#### Queries

데이터 소스의 쿼리 동작을 설정합니다.

| 설정 | 설명 |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Maximum lines** | Loki가 반환하는 로그 줄의 최대 개수를 설정합니다. 임시 분석을 위해 더 큰 결과 집합이 필요하면 제한을 늘립니다. 로그 결과를 표시할 때 브라우저가 느리면 제한을 줄입니다. 기본값은 `1000`입니다. |

#### Derived fields

파생 필드를 사용하여 로그에서 새 필드를 추출하고 필드 값에서 링크를 만듭니다.

예를 들어 로그에서 트레이싱 백엔드로 직접 연결하거나, 로그 줄에 해당하는 `userId`가 포함되어 있으면 사용자 프로필 페이지로 연결할 수 있습니다. 이러한 링크는 [로그 세부 정보](../../../visualizations/explore/logs-integration.md#labels-and-detected-fields)에 나타납니다.

파생 필드를 여러 개 추가할 수 있습니다.

!!! note

    Grafana Cloud를 사용하는 경우 Grafana Cloud Portal에서 지원 티켓을 열어 이 기능의 수정을 요청할 수 있습니다.

각 파생 필드에는 다음 옵션이 있습니다.

| 설정 | 설명 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Name** | 필드 이름입니다. 로그 세부 정보에 레이블로 표시됩니다. |
| **Type** | 파생 필드의 유형입니다. 로그 내용에서 값을 파싱하려면 **Regex in log line**을, 레이블 키와 일치시키려면 **Label**을 선택합니다. |
| **Regex** | 유형이 **Regex in log line**일 때 로그 메시지의 일부를 파싱하는 정규 표현식입니다. 캡처 그룹을 포함하세요. Grafana는 첫 번째로 캡처된 그룹을 필드 값으로 사용합니다. |
| **Label** | 유형이 **Label**이면 입력값이 레이블 키에 대한 정규 표현식으로 일치하므로, `trace[_]?id` 같은 패턴은 `traceid`와 `trace_id` 같은 변형과 일치합니다. 인덱싱된 레이블, 파싱된 레이블, 구조화된 메타데이터 등 모든 레이블과 일치합니다. |
| **URL/query** | 외부 링크의 전체 링크 URL 또는 내부 링크의 대상 데이터 소스에 대한 쿼리입니다. `${__value.raw}` 매크로로 필드 값을 보간합니다. |
| **URL Label** | *선택 사항입니다.* 링크의 사용자 지정 표시 레이블입니다. 전체 외부 URL 또는 연결된 내부 데이터 소스의 이름인 기본 레이블을 재정의합니다. |
| **Internal link** | 켜면 트레이싱 데이터 소스로 가는 내부 링크를 정의합니다. 선택기에서 대상 데이터 소스를 선택합니다. |
| **Open in new tab** | 켜면 링크를 새 탭이나 창에서 엽니다. |
| **Show example log message** | 파생 필드의 정규 표현식을 테스트할 예제 로그 줄을 붙여 넣습니다. |

!!! caution

    두 유형 모두 복잡한 정규 표현식을 사용하면 많은 양의 로그를 처리할 때 브라우저 성능에 영향을 줄 수 있습니다. 가능하면 더 단순한 패턴을 사용하세요.

!!! note

    파생 필드는 로그 줄마다 단일 값을 생성하므로 여러 레이블이나 캡처 그룹을 하나의 필드나 링크로 결합할 수 없습니다.

    내부 링크의 경우 파생 필드는 추출된 값을 사용하여 대상 데이터 소스로 가는 링크만 만듭니다. 링크가 제대로 연결되려면 트레이스가 Tempo 같은 대상 데이터 소스에 이미 수집되어 있어야 합니다. 일치하는 트레이스가 없으면 링크는 대상 데이터 소스를 열지만 트레이스를 반환하지 않습니다.

##### 보간 문제 해결하기

디버그 섹션을 사용하여 필드가 추출하는 내용과 URL이 보간되는 방식을 확인합니다. **Show example log message**를 클릭하면 로그 메시지를 입력할 수 있는 텍스트 영역이 표시됩니다.

[그림: 파생 필드 디버그 섹션의 스크린샷](https://grafana.com/static/img/docs/v75/loki_derived_fields_settings.png)

링크가 있는 새 필드가 로그 세부 정보에 나타납니다.

[그림: Explore의 데이터 링크](https://grafana.com/static/img/docs/explore/data-link-9-4.png)

## 연결 확인하기

설정 하단에서 **Save & test**를 클릭합니다. Grafana가 Loki 서버에 연결하고 레이블을 쿼리하려고 시도합니다. 테스트가 성공하면 Grafana가 데이터 소스가 작동한다는 성공 메시지를 표시합니다. 테스트가 실패하면 오류 메시지를 검토하고 [Loki 문제 해결하기](../troubleshooting/index.md)를 참고하세요.

!!! note

    설정 및 기타 문제를 해결하려면 로그 파일을 확인하세요. 로그 파일은 Unix 시스템에서는 `/var/log/grafana/grafana.log`에, 다른 플랫폼과 수동 설치에서는 `<grafana_install_dir>/data/log`에 있습니다.

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 데이터 소스를 정의하고 설정할 수 있습니다. 프로비저닝에 대한 자세한 내용과 사용할 수 있는 설정 옵션은 [Grafana 프로비저닝하기](../../../administration/provisioning/index.md#data-sources)를 참고하세요.

### 프로비저닝 예제

다음 예제는 기본 Loki 데이터 소스를 프로비저닝합니다.

```yaml
apiVersion: 1

datasources:
  - name: Loki
    type: loki
    access: proxy
    url: http://localhost:3100
    jsonData:
      timeout: 60
      maxLines: 1000
```

**기본 인증과 파생 필드 사용하기:**

달러(`$`) 문자는 환경 변수를 보간하는 데 사용될 수 있으므로 YAML 값에서 이스케이프해야 합니다.

```yaml
apiVersion: 1

datasources:
  - name: Loki
    type: loki
    access: proxy
    url: http://localhost:3100
    basicAuth: true
    basicAuthUser: my_user
    jsonData:
      maxLines: 1000
      derivedFields:
        # Field with internal link pointing to data source in Grafana.
        # datasourceUid value can be anything, but it should be unique across all defined data source uids.
        - datasourceUid: my_jaeger_uid
          matcherRegex: "traceID=(\\w+)"
          name: TraceID
          # url will be interpreted as query for the datasource
          url: '$${__value.raw}'
          # optional for URL Label to set a custom display label for the link.
          urlDisplayLabel: 'View Trace'

        # Field with external link.
        - matcherRegex: "traceID=(\\w+)"
          name: TraceID
          url: 'http://localhost:16686/trace/$${__value.raw}'
    secureJsonData:
      basicAuthPassword: test_password
```

**Jaeger 데이터 소스 사용하기:**

이 예제에서 Jaeger 데이터 소스의 `uid` 값은 Loki 데이터 소스의 `datasourceUid` 값과 일치해야 합니다.

```yaml
datasources:
  - name: Jaeger
    type: jaeger
    url: http://jaeger-tracing-query:16686/
    access: proxy
    # UID should match the datasourceUid in derivedFields.
    uid: my_jaeger_uid
```

## Terraform으로 설정하기

[Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 Loki 데이터 소스를 설정할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/)를 참고하세요.

다음 예제는 최대 줄 제한이 있는 Loki 데이터 소스를 프로비저닝합니다.

```hcl
resource "grafana_data_source" "loki" {
  name = "Loki"
  type = "loki"
  url  = "http://localhost:3100"

  json_data_encoded = jsonencode({
    maxLines = 1000
  })
}
```

다음 예제는 기본 인증을 사용하고 Jaeger 데이터 소스로 연결하는 파생 필드를 정의합니다.

```hcl
resource "grafana_data_source" "loki" {
  name           = "Loki"
  type           = "loki"
  url            = "http://localhost:3100"
  basic_auth_enabled  = true
  basic_auth_username = "my_user"

  json_data_encoded = jsonencode({
    maxLines = 1000
    derivedFields = [
      {
        datasourceUid   = "my_jaeger_uid"
        matcherRegex    = "traceID=(\\w+)"
        name            = "TraceID"
        url             = "$${__value.raw}"
        urlDisplayLabel = "View Trace"
      }
    ]
  })

  secure_json_data_encoded = jsonencode({
    basicAuthPassword = "<LOKI_PASSWORD>"
  })
}
```

자리 표시자를 사용자의 값으로 바꾸세요.

- `<LOKI_PASSWORD>`: 기본 인증 사용자의 비밀번호입니다.

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.
