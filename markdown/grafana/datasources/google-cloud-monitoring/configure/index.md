<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/google-cloud-monitoring/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Google Cloud Monitoring 데이터 소스 설정하기

이 문서에서는 Grafana에서 Google Cloud Monitoring 데이터 소스를 설정하는 방법을 설명합니다.

## 시작하기 전에

시작하기 전에 다음을 갖추고 있는지 확인하세요.

- **Grafana 권한:** 데이터 소스를 설정하려면 `Organization administrator` 역할이 있어야 합니다.
- **GCP 프로젝트:** Google Cloud Platform 프로젝트.
- **GCP 권한:** GCP 프로젝트에서 서비스 계정을 만들거나 GCE 기본 서비스 계정 설정을 구성할 수 있는 권한.

Grafana OSS와 Grafana Enterprise 모두에 Google Cloud Monitoring 데이터 소스가 사전 설치되어 제공되므로 따로 설치할 것이 없습니다. 독립형 플러그인이 업데이트되는 방식에 대한 자세한 내용은 [플러그인 업데이트](../index.md#plugin-updates)를 참고하세요.

## GCP 인증 설정하기

Google Cloud Monitoring에서 데이터를 요청하려면 먼저 인증을 설정해야 합니다.
Google API에 대한 모든 요청은 서버 측에서 Grafana 백엔드가 수행합니다.

인증 옵션과 자세한 설정은 [Google 인증](../google-authentication/index.md)을 참고하세요.

Google 인증을 설정할 때 Google Cloud Monitoring에만 해당하는 다음 요구 사항에 유의하세요.

### GCP 서비스 계정 설정하기

[Google Cloud Platform(GCP) 서비스 계정과 키 파일을 만들](../google-authentication/index.md#create-a-gcp-service-account-and-key-file) 때 서비스 계정에는 **Monitoring Viewer** 역할(**Role > Select a role > Monitoring > Monitoring Viewer**)이 있어야 합니다.

[그림: 역할 선택](https://grafana.com/static/img/docs/v71/cloudmonitoring_service_account_choose_role.png)

### GCE 기본 서비스 계정에 범위 부여하기

Grafana가 Google Compute Engine(GCE) 가상 머신에서 실행되는 경우 [GCE 기본 서비스 계정을 설정](../google-authentication/index.md#use-gce-default-service-account)할 때 해당 서비스 계정에 "Cloud Monitoring API" 범위에 대한 접근 권한도 부여해야 합니다.

## Google Cloud Platform API 활성화하기

Google Cloud Monitoring에서 데이터를 요청하려면 먼저 GCP 프로젝트에서 필요한 API를 활성화해야 합니다.

1. Monitoring API와 Cloud Resource Manager API 페이지를 엽니다.
    - [Monitoring API](https://console.cloud.google.com/apis/library/monitoring.googleapis.com)
    - [Cloud Resource Manager API](https://console.cloud.google.com/apis/library/cloudresourcemanager.googleapis.com)

1. 각 페이지에서 **Enable**을 클릭합니다.

    [그림: GCP API 활성화](https://grafana.com/static/img/docs/v71/cloudmonitoring_enable_api.png)

## 데이터 소스 추가하기

Google Cloud Monitoring 데이터 소스를 추가하려면 다음을 수행합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `Google Cloud Monitoring`을 입력합니다.
1. **Google Cloud Monitoring**을 선택합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

데이터 소스를 설정하는 **Settings** 탭으로 이동합니다.

## UI에서 데이터 소스 설정하기

다음은 Google Cloud Monitoring 데이터 소스의 설정 옵션입니다.

| 설정 | 설명 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Name** | 패널과 쿼리에서 데이터 소스를 참조할 때 사용하는 이름을 설정합니다. |
| **Default** | 새 패널에 이 데이터 소스가 미리 선택되는지 설정합니다. |
| **Universe Domain** | 연결할 유니버스 도메인입니다. 자세한 내용은 [Google Cloud 유니버스 도메인 문서](https://cloud.google.com/docs/overview#universe_domains)를 참고하세요. 기본값은 `googleapis.com`입니다. |

### 인증

Grafana가 Google Cloud에 인증하는 방법을 설정합니다.

| 설정 | 설명 |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Authentication type** | 인증 방법을 선택합니다. 서비스 계정 키 파일을 사용하려면 **Google JWT File**, Grafana가 GCE 가상 머신에서 실행되면 **GCE Default Service Account**, Google로 로그인한 Grafana 사용자로 인증하려면 **Forward OAuth Identity**, 외부 OIDC ID 공급자를 통해 인증하려면 **Workload Identity Federation**(Grafana Cloud 전용)을 선택합니다. 방법의 비교는 [지원되는 인증 방법](../google-authentication/index.md#supported-authentication-methods)을 참고하세요. |

### Google JWT File 인증 설정하기

이 설정은 인증 유형으로 **Google JWT File**을 선택하면 나타납니다.

| 설정 | 설명 |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **JWT token** | Google JWT 토큰을 업로드하거나 붙여넣습니다. `.json` 키 파일을 끌어서 놓거나, **Click to browse files**를 클릭하여 업로드하거나, **Paste JWT Token** 또는 **Fill In JWT Token manually**를 사용할 수 있습니다. |

### Forward OAuth Identity 설정하기

이 설정은 인증 유형으로 **Forward OAuth Identity**를 선택하면 나타납니다.

| 설정 | 설명 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Default project** | 쿼리할 GCP 프로젝트 ID를 입력합니다. 사용자의 OAuth 토큰에는 프로젝트 컨텍스트가 없으므로 이 필드는 필수입니다. 로그인한 사용자에게 이 프로젝트에 대한 **Monitoring Viewer** 역할이 있어야 합니다. |

전달된 토큰이 Cloud Monitoring 데이터를 읽을 수 있도록 Grafana Google 인증이 다음 범위를 요청해야 합니다. `grafana.ini` 또는 `custom.ini`의 `[auth.google]`이나 SSO Settings UI의 **Scopes**에 전체 목록을 설정합니다.

```ini
[auth.google]
scopes = openid email profile https://www.googleapis.com/auth/monitoring.read
```

- `openid`, `email`, `profile`: 기본 Grafana 로그인 범위입니다. 사용자가 로그인하는 데 필요합니다.
- `https://www.googleapis.com/auth/monitoring.read`: 전달된 토큰이 Cloud Monitoring API를 호출하는 데 필요합니다.

범위를 변경한 후 각 사용자는 로그아웃하고, [https://myaccount.google.com/permissions](https://myaccount.google.com/permissions)에서 기존 권한 부여를 취소한 다음, 다시 로그인해야 합니다. Google은 권한 부여가 취소될 때까지 이전 동의를 재사용하므로 기존 세션은 이전 범위 집합으로 발급된 토큰을 계속 보유합니다.

### 워크로드 아이덴티티 페더레이션 설정하기

*Grafana Cloud에서만 사용할 수 있습니다.*

이 설정은 인증 유형으로 **Workload Identity Federation**을 선택하면 나타납니다. 이 방법은 서비스 계정 키 대신 Okta 같은 외부 OIDC ID 공급자를 통해 인증하여 각 쿼리를 로그인한 사용자로 실행할 수 있게 합니다. 설정은 Google Cloud, Grafana Cloud 스택, 데이터 소스에 걸쳐 이루어집니다. 전체 절차는 [워크로드 아이덴티티 페더레이션 사용하기](../google-authentication/index.md#use-workload-identity-federation)를 참고하세요.

| 설정 | 설명 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Workload Identity Pool Provider** | 공급자의 전체 리소스 경로를 `projects/<project-number>/locations/global/workloadIdentityPools/<pool-id>/providers/<provider-id>` 형식으로 입력합니다. 프로젝트 ID가 아니라 프로젝트 번호를 사용합니다. |
| **Service account email** | *(선택 사항)* 가장할 서비스 계정을 입력합니다. 워크로드 아이덴티티 풀 주체에 **Monitoring Viewer** 역할을 직접 부여했다면 비워 둡니다. |
| **Default project** | Cloud Monitoring 쿼리가 실행되는 GCP 프로젝트 ID를 입력합니다. |

!!! note

    워크로드 아이덴티티 페더레이션의 자격 증명은 로그인한 사용자의 세션에 연결되므로 사용자가 없는 상태에서 실행되는 기능은 작동하지 않습니다. 여기에는 경보, 예약 보고서, 공개 대시보드가 포함됩니다. 이러한 기능에 의존한다면 대신 서비스 계정 키(Google JWT File)를 사용하세요.

### 서비스 계정 가장 설정하기

서비스 계정 가장을 사용하면 Grafana가 JWT 토큰에 제공된 서비스 계정과 다른 서비스 계정으로 인증하게 할 수 있습니다.

| 설정 | 설명 |
| ---------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Enable** | 서비스 계정 가장을 활성화하려면 켭니다. |
| **Service account to impersonate** | Google Cloud에 요청할 때 가장할 서비스 계정의 이메일 주소를 입력합니다. |

### Private data source connect

*Grafana Cloud에서만 사용할 수 있습니다.*

Private data source connect(PDC)를 사용하면 Grafana Cloud의 인바운드 트래픽에 네트워크를 개방하지 않고도 보안 네트워크 내의 데이터에 연결하고 쿼리할 수 있습니다. PDC의 작동 방식에 대한 자세한 내용은 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 참고하세요. PDC 연결을 설정하는 단계는 [Grafana Private data source connect(PDC) 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-grafana-private-data-source-connect-pdc)를 참고하세요.

| 설정 | 설명 |
| ------------------------------- | --------------------------------------------------------------------------- |
| **Private data source connect** | 드롭다운 메뉴에서 PDC 연결을 선택하거나 새 연결을 만듭니다. |

### 저장 및 테스트

**Save & test**를 클릭하여 연결을 테스트합니다. 연결에 성공하면 다음 메시지가 표시됩니다.

`Successfully queried the Google Cloud Monitoring API.`

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 데이터 소스를 정의하고 설정할 수 있습니다. 프로비저닝에 대한 자세한 내용과 사용할 수 있는 설정 옵션은 [Grafana 프로비저닝하기](../../../administration/provisioning/index.md#data-sources)를 참고하세요.

### 프로비저닝 예제

**JWT(서비스 계정 키 파일) 인증 유형 사용:**

```yaml
apiVersion: 1

datasources:
  - name: Google Cloud Monitoring
    type: stackdriver
    access: proxy
    jsonData:
      tokenUri: https://oauth2.googleapis.com/token
      clientEmail: stackdriver@myproject.iam.gserviceaccount.com
      authenticationType: jwt
      defaultProject: my-project-name
      universeDomain: googleapis.com
    secureJsonData:
      privateKey: |
        -----BEGIN PRIVATE KEY-----
        POSEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCb1u1Srw8ICYHS
        ...
        yA+23427282348234=
        -----END PRIVATE KEY-----
```

**JWT(서비스 계정 비공개 키 경로) 인증 유형 사용:**

```yaml
apiVersion: 1

datasources:
  - name: Google Cloud Monitoring
    type: stackdriver
    access: proxy
    jsonData:
      tokenUri: https://oauth2.googleapis.com/token
      clientEmail: stackdriver@myproject.iam.gserviceaccount.com
      authenticationType: jwt
      defaultProject: my-project-name
      universeDomain: googleapis.com
      privateKeyPath: /etc/secrets/gce.pem
```

**GCE 기본 서비스 계정 인증 사용:**

```yaml
apiVersion: 1

datasources:
  - name: Google Cloud Monitoring
    type: stackdriver
    access: proxy
    jsonData:
      authenticationType: gce
      universeDomain: googleapis.com
```

## Terraform을 사용하여 데이터 소스 프로비저닝하기

[Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 Google Cloud Monitoring 데이터 소스를 프로비저닝할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/) 문서를 참고하세요.

### Terraform 사전 요구 사항

시작하기 전에 다음을 갖추고 있는지 확인하세요.

- [Terraform](https://www.terraform.io/downloads)이 설치되어 있어야 합니다.
- Grafana Terraform 공급자가 적절한 자격 증명으로 설정되어 있어야 합니다.
- Grafana Cloud의 경우 데이터 소스 권한이 있는 [Cloud Access Policy 토큰](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/)이 필요합니다.

### 공급자 설정

Grafana 인스턴스에 연결하도록 Grafana 공급자를 설정합니다.

```hcl
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = ">= 2.0.0"
    }
  }
}

# For Grafana Cloud
provider "grafana" {
  url  = "<YOUR_GRAFANA_CLOUD_STACK_URL>"
  auth = "<YOUR_SERVICE_ACCOUNT_TOKEN>"
}

# For self-managed Grafana
# provider "grafana" {
#   url  = "http://localhost:3000"
#   auth = "<API_KEY_OR_SERVICE_ACCOUNT_TOKEN>"
# }
```

### Terraform 예제

다음 예제는 각 인증 방법에 대해 Google Cloud Monitoring 데이터 소스를 설정하는 방법을 보여 줍니다.

**JWT(서비스 계정 키 파일) 인증 유형 사용:**

```hcl
resource "grafana_data_source" "google_cloud_monitoring" {
  type = "stackdriver"
  name = "Google Cloud Monitoring"

  json_data_encoded = jsonencode({
    tokenUri           = "https://oauth2.googleapis.com/token"
    clientEmail        = "<SERVICE_ACCOUNT_EMAIL>"
    authenticationType = "jwt"
    defaultProject     = "<GCP_PROJECT_ID>"
    universeDomain     = "googleapis.com"
  })

  secure_json_data_encoded = jsonencode({
    privateKey = "<PRIVATE_KEY_CONTENT>"
  })
}
```

**JWT(서비스 계정 비공개 키 경로) 인증 유형 사용:**

```hcl
resource "grafana_data_source" "google_cloud_monitoring" {
  type = "stackdriver"
  name = "Google Cloud Monitoring"

  json_data_encoded = jsonencode({
    tokenUri           = "https://oauth2.googleapis.com/token"
    clientEmail        = "<SERVICE_ACCOUNT_EMAIL>"
    authenticationType = "jwt"
    defaultProject     = "<GCP_PROJECT_ID>"
    universeDomain     = "googleapis.com"
    privateKeyPath     = "/etc/secrets/gce.pem"
  })
}
```

**GCE 기본 서비스 계정 인증 사용:**

```hcl
resource "grafana_data_source" "google_cloud_monitoring" {
  type = "stackdriver"
  name = "Google Cloud Monitoring"

  json_data_encoded = jsonencode({
    authenticationType = "gce"
    universeDomain     = "googleapis.com"
  })
}
```

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.

## 다음 단계

Google Cloud Monitoring 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- 시각적 Builder, MQL, SLO, PromQL 쿼리 유형을 사용하여 [GCP 메트릭을 쿼리합니다](../query-editor/index.md).
- 동적이고 재사용 가능한 대시보드를 위해 [템플릿 변수를 만듭니다](../template-variables/index.md).
- [어노테이션을 추가](../annotations/index.md)하여 그래프 위에 GCP 이벤트를 겹쳐 표시합니다.
- [경보를 설정](../alerting/index.md)하여 GCP 메트릭과 SLO를 기반으로 알림을 받습니다.
- [데이터를 탐색](../../../visualizations/explore/index.md)하여 대시보드를 만들지 않고 메트릭을 조사합니다.
- 커뮤니티 및 Grafana 제작 대시보드를 사용하여 [GCP 서비스용 대시보드를 만듭니다](../index.md#import-dashboards-for-gcp-services).
