<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/google-cloud-monitoring/google-authentication/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Google 인증

이 문서에서는 Grafana와 Google Cloud Platform(GCP) 간의 인증을 설정하는 방법을 설명합니다. Google Cloud Monitoring 데이터 소스를 사용하여 메트릭과 SLO를 쿼리하려면 먼저 인증을 설정해야 합니다.

Google API에 대한 모든 요청은 서버 측에서 Grafana 백엔드가 수행합니다.

## 시작하기 전에

인증을 설정하기 전에 다음이 준비되어 있는지 확인합니다.

- Monitoring API가 활성화된 Google Cloud Platform 프로젝트
- GCP 프로젝트에서 서비스 계정을 만들거나 GCE 인스턴스 설정을 구성할 수 있는 권한
- Grafana 데이터 소스 설정 페이지에 대한 접근 권한

## 지원되는 인증 방법

Google Cloud Monitoring 데이터 소스는 다음 인증 방법을 지원합니다.

| 방법 | 사용 사례 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Google JWT File** | Grafana가 GCP 외부에서 실행되거나 자격 증명을 명시적으로 제어해야 할 때 사용합니다. |
| **GCE Default Service Account** | 서비스 계정이 설정된 Google Compute Engine VM에서 Grafana가 실행될 때 사용합니다. |
| **Forward OAuth Identity** | Google로 Grafana에 로그인하고 각 쿼리를 로그인한 사용자로 실행하려는 경우 사용합니다. |
| **Workload Identity Federation** | Grafana Cloud에서 사용자가 서비스 계정 키 대신 외부 OIDC ID 공급자로 인증할 수 있게 하려는 경우 사용합니다. |
| **Service Account Impersonation** | Grafana가 인증에 사용하는 서비스 계정과 다른 서비스 계정으로 동작해야 할 때 사용합니다. |

## Google 서비스 계정 키 파일 사용하기

Grafana가 Google Cloud Platform 외부에서 실행되거나 사용되는 자격 증명을 명시적으로 제어해야 할 때 이 방법을 사용합니다.

각 Grafana 데이터 소스는 기본적으로 하나의 GCP 프로젝트에 연결됩니다. 여러 GCP 프로젝트의 데이터를 시각화하려면 프로젝트마다 데이터 소스를 하나씩 만들거나 서비스 계정 가장을 사용합니다.

### GCP 서비스 계정과 키 파일 만들기

서비스 계정을 만들고 키 파일을 다운로드하려면 다음을 수행합니다.

1. GCP Console에서 [APIs and Services Credentials 페이지](https://console.cloud.google.com/apis/credentials)로 이동합니다.
1. **Create credentials** 드롭다운을 클릭하고 **Service account**를 선택합니다.
1. **Service account name**에 계정 이름을 입력합니다.
1. **Create and continue**를 클릭합니다.
1. **Grant this service account access to project** 섹션의 **Role** 드롭다운에서 **Monitoring Viewer** 역할을 선택합니다.
1. **Continue**를 클릭한 다음 **Done**을 클릭합니다.
1. 서비스 계정 목록에서 만든 서비스 계정을 클릭합니다.
1. **Keys** 탭으로 이동하여 **Add key** > **Create new key**를 클릭합니다.
1. **JSON**을 선택하고 **Create**를 클릭합니다.

    JSON 키 파일이 컴퓨터에 다운로드됩니다.

1. 키 파일을 안전하게 보관합니다. 이 파일은 Google Cloud 데이터에 대한 접근 권한을 부여합니다.

### Grafana에 키 파일 업로드하기

1. Grafana에서 Google Cloud Monitoring 데이터 소스 설정 페이지로 이동합니다.
1. **Authentication type**에서 **Google JWT File**을 선택합니다.
1. 사용 가능한 방법(끌어서 놓기, 찾아보기, 붙여넣기) 중 하나로 JSON 키 파일을 업로드합니다.
1. **Save & test**를 클릭하여 연결을 확인합니다.

### 여러 프로젝트에 대한 접근 권한 부여하기

단일 서비스 계정이 여러 GCP 프로젝트에 접근하도록 설정할 수 있습니다.

1. 위의 단계에 따라 서비스 계정과 키 파일을 만듭니다.
1. 서비스 계정 이메일 주소를 기록해 둡니다(예: `grafana-monitoring@my-project.iam.gserviceaccount.com`).
1. 접근하려는 각 추가 프로젝트에서 다음을 수행합니다.
    1. **IAM & Admin** > **IAM**으로 이동합니다.
    1. **Grant access**를 클릭합니다.
    1. 서비스 계정 이메일 주소를 입력합니다.
    1. **Monitoring Viewer** 역할을 할당합니다.
    1. **Save**를 클릭합니다.
1. Grafana에서 원래 키 파일을 사용합니다. 이제 서비스 계정이 설정된 모든 프로젝트에 접근할 수 있습니다.

## GCE 기본 서비스 계정 사용하기

Grafana가 Google Compute Engine(GCE) 가상 머신에서 실행되면 GCE 메타데이터 서버에서 자격 증명을 자동으로 가져올 수 있습니다. 이 방법을 사용하면 키 파일을 만들거나 관리할 필요가 없습니다.

### GCE 인증의 사전 요구 사항

이 방법을 사용하기 전에 다음을 확인합니다.

- Grafana가 GCE 가상 머신에서 실행되고 있어야 합니다.
- VM에 **Monitoring Viewer** 역할이 있는 서비스 계정이 할당되어 있어야 합니다.
- VM에 **Cloud Monitoring API** 범위가 활성화되어 있어야 합니다.

### GCE 인스턴스 설정하기

1. GCP Console에서 **Compute Engine** > **VM instances**로 이동합니다.
1. VM이 실행 중이면 중지합니다(실행 중인 VM의 범위는 변경할 수 없습니다).
1. VM 이름을 클릭한 다음 **Edit**를 클릭합니다.
1. **Service account**에서 **Monitoring Viewer** 역할이 있는 서비스 계정을 선택합니다.
1. **Access scopes**에서 **Set access for each API**를 선택하고 **Cloud Monitoring API**(읽기 전용)를 활성화합니다.
1. **Save**를 클릭하고 VM을 재시작합니다.

### 데이터 소스 설정하기

1. Grafana에서 Google Cloud Monitoring 데이터 소스 설정 페이지로 이동합니다.
1. **Authentication type**에서 **GCE Default Service Account**를 선택합니다.
1. **Save & test**를 클릭하여 연결을 확인합니다.

GCE 서비스 계정에 대한 자세한 내용은 [인스턴스용 서비스 계정에 대한 Google 문서](https://cloud.google.com/compute/docs/access/create-enable-service-accounts-for-instances)를 참고하세요.

## Forward OAuth Identity 사용하기

Grafana 인스턴스가 Google OAuth로 사용자를 인증하고, 각 쿼리를 공유 서비스 계정이 아니라 로그인한 사용자로 실행하려는 경우 이 방법을 사용합니다. 이를 통해 사용자별 접근 제어가 가능해집니다. 프로젝트에 대한 Cloud Monitoring 권한이 없는 뷰어는 대시보드의 데이터 소스가 공유되어 있더라도 해당 프로젝트의 데이터를 볼 수 없습니다.

Grafana는 나가는 Cloud Monitoring API 요청에 사용자의 기존 Google OAuth 액세스 토큰을 베어러 토큰으로 전달합니다. 서비스 계정 키는 서버에 저장되지 않습니다.

### Forward OAuth Identity의 사전 요구 사항

이 방법을 사용하기 전에 다음을 확인합니다.

- Grafana 인스턴스가 [Google 인증](../../../setup-grafana/configure-access/configure-authentication/google/index.md)으로 사용자를 로그인시키도록 설정되어 있어야 합니다.
- Google OAuth 클라이언트가 기본 `openid email profile` 범위에 더해 `https://www.googleapis.com/auth/monitoring.read` 범위를 요청해야 합니다. 이 범위가 없으면 Cloud Monitoring API가 `403` 응답으로 사용자의 토큰을 거부합니다.
- 데이터 소스를 쿼리해야 하는 각 사용자에게 대상 GCP 프로젝트에 대한 **Monitoring Viewer** 역할(`roles/monitoring.viewer`)이 있어야 합니다.

### Google OAuth 범위 설정하기

`grafana.ini` 또는 `custom.ini`의 Google 인증 설정에 Cloud Monitoring 읽기 범위를 추가합니다.

```ini
[auth.google]
scopes = openid email profile https://www.googleapis.com/auth/monitoring.read
```

Grafana SSO 설정 UI를 통해 Google 인증을 설정하는 경우 **Scopes** 필드에 같은 범위 값을 추가합니다.

범위를 변경한 후에도 기존 사용자 세션은 이전 범위 집합으로 발급된 토큰을 계속 보유합니다. 영향을 받는 각 사용자는 로그아웃하고, [https://myaccount.google.com/permissions](https://myaccount.google.com/permissions)에서 기존 권한 부여를 취소한 다음, 다시 로그인하여 새 범위에 동의해야 합니다. 그렇지 않으면 쿼리가 계속 `403`으로 실패합니다.

### 데이터 소스 설정하기

1. Grafana에서 Google Cloud Monitoring 데이터 소스 설정 페이지로 이동합니다.
1. **Authentication type**에서 **Forward OAuth Identity**를 선택합니다.
1. **Default project**에 쿼리할 GCP 프로젝트 ID를 입력합니다. 사용자의 OAuth 토큰에는 프로젝트 컨텍스트가 없으므로 이 필드는 필수입니다.
1. **Save & test**를 클릭하여 연결을 확인합니다.

!!! note

    서비스 계정 가장은 Forward OAuth Identity와 호환되지 않습니다. 데이터 소스가 로그인한 사용자로 인증하므로 가장할 서비스 계정이 없습니다.

## 워크로드 아이덴티티 페더레이션 사용하기

[Google Cloud Workload Identity Federation](https://cloud.google.com/iam/docs/workload-identity-federation)(WIF)을 사용하면 Grafana 사용자가 서비스 계정 키 대신 외부 ID 공급자(Okta 또는 다른 OIDC 공급자 등)로 Cloud Monitoring에 인증할 수 있습니다.

!!! note

    이 인증 방법은 **Grafana Cloud**에서만 사용할 수 있습니다. Grafana Cloud는 요청이 플러그인에 도달하기 전에 로그인한 사용자의 외부 OIDC 토큰을 단기 Google Cloud 액세스 토큰으로 교환합니다.

워크로드 아이덴티티 페더레이션 설정에는 Google Cloud, Grafana Cloud 스택, 데이터 소스 자체의 세 가지 시스템이 관련됩니다.

### Google Cloud 설정하기

1. OIDC ID 공급자를 신뢰하는 [워크로드 아이덴티티 풀과 공급자](https://cloud.google.com/iam/docs/workload-identity-federation-with-other-providers)를 만듭니다. 공급자를 설정할 때 `google.subject`가 `assertion.sub` 같은 ID 공급자의 관련 클레임에 매핑되도록 어트리뷰트 매핑을 설정합니다. 정확한 매핑은 공급자의 클레임 형식에 따라 다릅니다.
1. 쿼리를 실행하는 데 필요한 Cloud Monitoring 권한을 부여합니다. 부여하는 방법은 서비스 계정 가장을 사용하는지에 따라 다릅니다.
    - **가장을 사용하지 않는 경우:** WIF 풀 주체에 **Monitoring Viewer** 역할(`roles/monitoring.viewer`)을 직접 부여합니다.
    - **가장을 사용하는 경우:** 서비스 계정을 만들고 **Monitoring Viewer** 역할을 부여한 다음, 해당 서비스 계정에 대한 **Service Account Token Creator** 역할(`roles/iam.serviceAccountTokenCreator`)을 WIF 풀 주체에 부여합니다.

### Grafana Cloud 설정하기

1. 요청이 플러그인에 도달하기 전에 Grafana Cloud가 로그인한 사용자의 ID를 Google Cloud 액세스 토큰으로 교환할 수 있도록 Grafana Cloud 스택의 SSO 통합을 같은 OIDC 공급자로 설정합니다. 자세한 설정 방법은 [OAuth2 인증 설정하기](../../../setup-grafana/configure-access/configure-authentication/generic-oauth/index.md)를 참고하세요.

### 데이터 소스 설정하기

1. Grafana에서 Google Cloud Monitoring 데이터 소스 설정 페이지로 이동합니다.
1. **Authentication type**에서 **Workload Identity Federation**을 선택합니다.
1. **Workload Identity Pool Provider** 필드에 공급자의 전체 리소스 경로를 입력합니다.

    `projects/<project-number>/locations/global/workloadIdentityPools/<pool-id>/providers/<provider-id>`

    !!! note

        프로젝트 ID(예: `my-project`)가 아니라 **프로젝트 번호**(`123456789` 같은 숫자 ID)를 사용합니다. 프로젝트 번호는 Google Cloud Console 홈 페이지에서 찾을 수 있습니다.

1. 서비스 계정 가장을 설정했다면 **Service account email** 필드에 서비스 계정 이메일을 입력합니다. WIF 풀에 직접 권한을 부여했다면 비워 둡니다.
1. **Default project**에 Cloud Monitoring 쿼리가 실행되는 GCP 프로젝트 ID를 입력합니다.
1. **Save & test**를 클릭하여 연결을 확인합니다.

!!! note

    워크로드 아이덴티티 페더레이션의 자격 증명은 로그인한 사용자의 활성 세션에 연결되므로 Grafana 백엔드가 사용할 수 있는 장기 자격 증명이 없습니다. 경보, 예약 보고서, 공개 대시보드를 포함하여 사용자가 없는 상태에서 실행되는 기능은 작동하지 않습니다. 이러한 기능에 의존한다면 대신 서비스 계정 키(Google JWT File)를 사용하세요.

## 서비스 계정 가장 설정하기

서비스 계정 가장을 사용하면 Grafana가 한 서비스 계정으로 인증하되 API 요청을 할 때는 다른 서비스 계정으로 동작할 수 있습니다. 이는 다음과 같은 경우에 유용합니다.

- 단일 설정으로 여러 프로젝트의 리소스에 접근하는 경우
- 인증과 권한 부여를 분리하여 최소 권한 원칙을 따르는 경우
- 어떤 서비스 계정이 특정 리소스에 접근했는지 감사하고 추적하는 경우

### 가장의 사전 요구 사항

Grafana가 사용하는 서비스 계정("호출자")에는 다음이 있어야 합니다.

- 대상 서비스 계정에 대한 `iam.serviceAccounts.getAccessToken` 권한.
- 이 권한은 **Service Account Token Creator** 역할(`roles/iam.serviceAccountTokenCreator`)에 포함되어 있습니다.

가장되는 서비스 계정("대상")에는 다음이 있어야 합니다.

- 접근하려는 프로젝트에 대한 **Monitoring Viewer** 역할.

### 가장 설정하기

1. GCP Console에서 호출자 서비스 계정에 대상 서비스 계정에 대한 **Service Account Token Creator** 역할을 부여합니다.
1. 대상 서비스 계정에 관련 프로젝트에 대한 **Monitoring Viewer** 역할을 부여합니다.
1. Grafana에서 Google Cloud Monitoring 데이터 소스 설정 페이지로 이동합니다.
1. **Google JWT File** 또는 **GCE Default Service Account**를 사용하여 인증을 설정합니다.
1. **Service Account Impersonation**을 활성화합니다.
1. 대상 서비스 계정의 이메일 주소를 입력합니다.
1. **Save & test**를 클릭하여 연결을 확인합니다.

자세한 내용은 [서비스 계정 가장에 대한 Google 문서](https://cloud.google.com/iam/docs/service-account-impersonation)를 참고하세요.
