<!-- 원문: https://docs.langchain.com/langsmith/enable-self-hosted-fleet | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 LangSmith에서 Fleet 활성화하기

셀프 호스팅 LangSmith에 Fleet을 설치하고 원하면 도구와 트리거를 구성합니다.

[Fleet](fleet/index.md)을 사용하면 코드를 작성하지 않고 에이전트를 만들고 관리할 수 있습니다. 설치에 노코드 에이전트가 필요하면 활성화하세요.

## 사전 준비 사항

셀프 호스팅 LangSmith에서 Fleet을 실행하려면 [Enterprise](https://langchain.com/pricing) 요금제와 [LangSmith Self-Hosted v0.13](https://changelog.langchain.com/announcements/langsmith-self-hosted-v0-13) 이상이 필요합니다. 이 페이지의 독립형 배포 구성에는 v0.15 이상이 필요합니다. 먼저 [기본 LangSmith 플랫폼](kubernetes.md)을 설치하세요.

Fleet은 API 서버, 작업 큐, PostgreSQL, Redis, 도구 서버, 트리거 서버를 프로비저닝합니다. Agent Server 호스팅은 필요하지 않습니다.

## Fleet 활성화하기

Fleet용 Fernet 암호화 키를 생성하세요.

```bash
openssl rand -base64 32 | tr '+/' '-_'
```

이를 [기존 LangSmith 앱 시크릿](self-host-using-an-existing-secret.md#parameters)에 `agent_builder_encryption_key`로 저장하세요. [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에 다음을 추가하세요.

```yaml
config:
  existingSecretName: "<your-secret-name>"

fleet:
  enabled: true

fleetToolServer:
  enabled: true

fleetTriggerServer:
  enabled: true
```

또는 `fleet.encryptionKey`를 인라인으로 설정하세요. 암호화 키를 버전 관리에 커밋하지 마세요. `fleetToolServer`와 `fleetTriggerServer`는 둘 다 필요합니다.

!!! warning

    레거시 `agentBootstrap` 배포 모델에서 마이그레이션한다면 업그레이드하기 전에 [지원 포털](https://support.langchain.com)을 통해 기술 지원팀에 문의하세요. 현재 차트는 `backend.agentBootstrap`, `config.insights`, `config.polly`를 거부합니다. 이 레거시 설정을 `false`로 설정하지 말고 제거하세요. 레거시 `config.agentBuilder.enabled` 플래그를 비활성화하세요. 레거시 배포를 삭제하기 전에 기존 Fleet 데이터를 보존하세요.

Fleet은 기본적으로 전용 PostgreSQL 및 Redis 인스턴스를 사용합니다. 외부 데이터베이스를 사용하려면 `fleet.postgres.external`과 `fleet.redis.external`을 구성하세요.

```yaml
fleet:
  enabled: true
  postgres:
    external:
      enabled: true
      connectionUrl: "<fleet-postgres-connection-url>"
  redis:
    external:
      enabled: true
      connectionUrl: "<fleet-redis-connection-url>"
```

변경 사항을 적용하고 파드를 확인하세요.

```bash
helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
kubectl get pods -n <namespace>
```

### (선택 사항) 호출자 헤더를 MCP 서버로 전달하기

헤더 전달은 Fleet API 실행 요청의 `X-Fleet-Forward-*` 헤더를 도구 호출마다 에이전트의 사용자 지정 MCP 서버로 넘깁니다. 최종 사용자의 ID 같은 실행별 컨텍스트를 MCP 서버나 그 앞의 정책 게이트웨이에 제공하는 데 사용하세요.

헤더 전달에는 Helm 차트 버전 0.17.0 이상이 필요합니다. 기본적으로 비활성화되어 있습니다.

활성화하려면 플랫폼 백엔드와 두 Fleet 구성 요소 모두에 `FLEET_MCP_FORWARD_CALLER_HEADERS`를 설정한 다음 다시 배포하세요.

```yaml
platformBackend:
  deployment:
    extraEnv:
      - name: FLEET_MCP_FORWARD_CALLER_HEADERS
        value: "true"
fleet:
  apiServer:
    deployment:
      extraEnv:
        - name: FLEET_MCP_FORWARD_CALLER_HEADERS
          value: "true"
  queue:
    deployment:
      extraEnv:
        - name: FLEET_MCP_FORWARD_CALLER_HEADERS
          value: "true"
```

!!! warning

    세 구성 요소 모두에 변수를 설정하세요. 플랫폼 백엔드는 요청에서 헤더를 읽고, 호출자가 실행 본문에 넣은 전달 헤더를 모두 교체합니다. Fleet 구성 요소에서만 활성화하면 호출자가 실행 본문에서 전달 헤더 값을 직접 설정할 수 있습니다.

전달 헤더를 보내는 방법은 [호출자 헤더를 MCP 서버로 전달하기](https://docs.langchain.com/langsmith/fleet/code#forward-caller-headers-to-mcp-servers)를 참고하세요.

### (선택 사항) GKE 워크로드 ID로 Vertex AI 인증하기

GKE에서 Fleet은 저장된 서비스 계정 JSON 키 대신 워크로드 ID 페더레이션과 Application Default Credentials(ADC)를 통해 Vertex AI 모델을 호출할 수 있습니다. 키 없는 인증에는 Helm 차트 버전 0.18.0 이상이 필요합니다. 또한 플랫폼 백엔드와 두 Fleet 구성 요소 모두에 `FLEET_VERTEX_AI_ADC_ENABLED`가 필요합니다. 전체 설정은 [GKE 워크로드 ID로 Vertex AI 인증하기](self-host-gke-vertex-ai-workload-identity.md)를 참고하세요.

### (선택 사항) Fleet용 OAuth 도구와 트리거 활성화하기

Fleet에서 Gmail, Slack, Linear 같은 OAuth 기반 도구를 활성화하려면 `providerOrgId`를 구성하고 사용할 통합마다 제공자 ID를 추가하세요. 제공자를 원하는 조합으로 활성화할 수 있습니다.

#### 사용 가능한 제공자

| 제공자 | 활성화되는 도구 | 활성화되는 트리거 |
|----------|---------------|-----------------|
| `googleOAuthProvider`<br />[설정 가이드](#google-oauth-provider) | Gmail, Google Calendar,<br />Google Sheets, BigQuery | Gmail |
| `linearOAuthProvider`<br />[설정 가이드](#linear-oauth-provider) | Linear | - |
| `linkedinOAuthProvider`<br />[설정 가이드](#linkedin-oauth-provider) | LinkedIn | - |
| `microsoftOAuthProvider`<br />[설정 가이드](#microsoft-oauth-provider) | Outlook, Calendar, Teams, SharePoint,<br />Word, Excel, PowerPoint | Outlook |
| `salesforceOAuthProvider`<br />[설정 가이드](#salesforce-oauth-provider) | Salesforce | - |
| `slackOAuthProvider`<br />[설정 가이드](#slack-oauth-provider) | Slack | Slack |

#### 일반 구성

[`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에 다음을 추가하세요. 필요한 제공자만 포함하세요.

```yaml
fleet:
  oauth:
    # Organization ID where OAuth providers are configured
    providerOrgId: "<your-org-id>"
    # Add provider IDs for integrations you want to enable.
    slackOAuthProvider: "<provider-id>"
    googleOAuthProvider: "<provider-id>"
    linkedinOAuthProvider: "<provider-id>"
    linearOAuthProvider: "<provider-id>"
    microsoftOAuthProvider: "<provider-id>"
    salesforceOAuthProvider: "<provider-id>"
```

!!! warning

    제공자 ID는 고유해야 하며 `-agent-builder`나 `-oauth-provider`로 끝날 수 없습니다.

#### 제공자 설정 가이드

<a id="google-oauth-provider"></a>

??? note "Google OAuth 제공자"

    Fleet에서 Google OAuth를 활성화하려면 GCP에서 OAuth 클라이언트를 만들고 필요한 URL과 자격 증명으로 구성하세요.

    1. **GCP에서 OAuth 클라이언트 만들기**

        [Google Cloud 콘솔](https://console.cloud.google.com/apis/credentials)에서 새 OAuth 클라이언트 앱(웹 애플리케이션)을 만드세요.

    2. **GCP에 URL 추가하기**

        OAuth 클라이언트에 다음 URL을 추가하세요. `<hostname>`은 LangSmith 호스트 이름으로, `<provider-id>`는 사용할 제공자 ID(예: `google`)로 바꾸세요.

        **승인된 JavaScript 원본:**

        - `https://<hostname>`

        **승인된 리디렉션 URI:**

        - `https://<hostname>/api-host/v2/auth/callback/<provider-id>`
        - `https://<hostname>/host-oauth-callback/<provider-id>`

    3. **자격 증명 복사하기**

        GCP OAuth 앱에서 **Client ID**와 **Client Secret**을 복사하세요.

    4. **LangSmith에서 OAuth 제공자 구성하기**

        LangSmith에서 **Settings > OAuth Providers**로 이동해 새 제공자를 추가하세요.

        - **Client ID**: GCP에서 가져온 값
        - **Client Secret**: GCP에서 가져온 값
        - **Authorization URL**: `https://accounts.google.com/o/oauth2/auth`
        - **Token URL**: `https://oauth2.googleapis.com/token`
        - **Provider ID**: 고유한 문자열. 예: `google`

    5. **변경 사항 적용하기**

        LangSmith OAuth 제공자 ID를 [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에 추가하고 배포하세요.

        ```yaml
        fleet:
          oauth:
            providerOrgId: "<your-org-id>"
            googleOAuthProvider: "<provider-id>"
        ```

        ```bash
        helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
        ```

<a id="microsoft-oauth-provider"></a>

??? note "Microsoft OAuth 제공자"

    Fleet에서 Microsoft OAuth를 활성화하려면 Azure 앱 등록을 만들고, 필요한 Microsoft Graph 위임된 권한을 추가하고, LangSmith에서 Microsoft OAuth 제공자를 구성하세요.

    1. **Azure 앱 등록 만들기**

        [Microsoft Entra 관리 센터](https://entra.microsoft.com/)에서 **Applications > App registrations**로 이동해 새 등록을 만드세요.

    2. **지원되는 계정 유형 선택하기**

        배포에 맞는 계정 유형을 선택하세요. 여러 Microsoft Entra 테넌트의 사용자가 인증해야 한다면 다중 테넌트 옵션을 선택하세요. 배포가 한 테넌트로 제한된다면 단일 테넌트 앱 등록을 사용할 수 있습니다.

    3. **리디렉션 URI 추가하기**

        다음 웹 리디렉션 URI를 추가하세요. `<hostname>`은 LangSmith 호스트 이름으로, `<provider-id>`는 제공자 ID로 바꾸세요.

        ```
        https://<hostname>/host-oauth-callback/<provider-id>
        ```

    4. **클라이언트 시크릿 만들기**

        **Certificates & secrets**에서 새 클라이언트 시크릿을 만드세요. **Application (client) ID**와 생성된 클라이언트 시크릿 값을 복사하세요.

    5. **Microsoft Graph 위임된 권한 추가하기**

        **API permissions**에서 다음 Microsoft Graph 위임된 권한을 추가하세요.

        - `Mail.ReadWrite`
        - `Mail.Send`
        - `Calendars.ReadWrite`
        - `Team.ReadBasic.All`
        - `Channel.ReadBasic.All`
        - `Channel.Create`
        - `ChannelMessage.Send`
        - `ChannelMessage.Read.All`
        - `Chat.Create`
        - `Chat.ReadWrite`
        - `User.ReadBasic.All`
        - `Files.ReadWrite.All`
        - `Sites.ReadWrite.All`

        !!! note

            LangSmith는 사용자가 새로 고침 토큰을 받을 수 있도록 Microsoft 제공자에 대해 `offline_access`를 자동으로 요청합니다.

    6. **테넌트 동의 부여하기**

        Microsoft 365 정책에서 이러한 위임된 권한에 필요하다면 테넌트에 대한 관리자 동의를 부여하세요.

    7. **LangSmith에서 OAuth 제공자 구성하기**

        LangSmith에서 **Settings > OAuth Providers**로 이동해 새 제공자를 추가하세요.

        - **Name**: 예: `Microsoft`
        - **Provider ID**: 고유한 문자열. 예: `microsoft-oauth-provider`
        - **Client ID**: Azure의 Application (client) ID
        - **Client Secret**: Azure의 클라이언트 시크릿 값
        - **Authorization URL**: `https://login.microsoftonline.com/common/oauth2/v2.0/authorize`
        - **Token URL**: `https://login.microsoftonline.com/common/oauth2/v2.0/token`
        - **Provider Type**: `microsoft`
        - **Token endpoint auth method**: `client_secret_post`

        !!! note

            단일 테넌트 앱 등록을 만들었다면 인가 URL과 토큰 URL의 `common`을 테넌트 ID로 바꾸세요.

    8. **변경 사항 적용하기**

        [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에 다음을 추가하고 배포하세요.

        ```yaml
        fleet:
          oauth:
            providerOrgId: "<your-org-id>"
            microsoftOAuthProvider: "<provider-id>"
        ```

        ```bash
        helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
        ```

<a id="linear-oauth-provider"></a>

??? note "Linear OAuth 제공자"

    Fleet에서 Linear OAuth를 활성화하려면 Linear OAuth 앱을 만들고 필요한 자격 증명으로 구성하세요.

    1. **Linear OAuth 앱 만들기**

        [Linear Settings > API > Applications](https://linear.app/settings/api/applications/new)로 이동해 새 OAuth 애플리케이션을 만드세요.

    2. **콜백 URL 추가하기**

        콜백 URL을 설정하세요. `<hostname>`은 LangSmith 호스트 이름으로, `<provider-id>`는 제공자 ID로 바꾸세요.

        ```
        https://<hostname>/host-oauth-callback/<provider-id>
        ```

    3. **자격 증명 복사하기**

        앱을 만든 다음 **Client ID**와 **Client Secret**을 복사하세요.

    4. **LangSmith에서 OAuth 제공자 구성하기**

        LangSmith에서 **Settings > OAuth Providers**로 이동해 새 제공자를 추가하세요.

        - **Client ID**: Linear 앱에서 가져온 값
        - **Client Secret**: Linear 앱에서 가져온 값
        - **Authorization URL**: `https://linear.app/oauth/authorize`
        - **Token URL**: `https://api.linear.app/oauth/token`
        - **Provider ID**: 고유한 문자열. 예: `linear`

    5. **변경 사항 적용하기**

        [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에 다음을 추가하고 배포하세요.

        ```yaml
        fleet:
          oauth:
            providerOrgId: "<your-org-id>"
            linearOAuthProvider: "<provider-id>"
        ```

        ```bash
        helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
        ```

<a id="linkedin-oauth-provider"></a>

??? note "LinkedIn OAuth 제공자"

    Fleet에서 LinkedIn OAuth를 활성화하려면 LinkedIn OAuth 앱을 만들고 필요한 자격 증명으로 구성하세요.

    1. **LinkedIn OAuth 앱 만들기**

        [linkedin.com/developers/apps](https://www.linkedin.com/developers/apps/)로 이동해 새 앱을 만드세요.

    2. **리디렉션 URI 추가하기**

        앱 설정에서 **Auth** 탭으로 이동하세요. 다음 리디렉션 URI를 추가하세요. `<hostname>`은 LangSmith 호스트 이름으로, `<provider-id>`는 제공자 ID로 바꾸세요.

        ```
        https://<hostname>/host-oauth-callback/<provider-id>
        ```

    3. **자격 증명 복사하기**

        Auth 탭에서 **Client ID**와 **Client Secret**을 복사하세요.

    4. **LangSmith에서 OAuth 제공자 구성하기**

        LangSmith에서 **Settings > OAuth Providers**로 이동해 새 제공자를 추가하세요.

        - **Client ID**: LinkedIn 앱에서 가져온 값
        - **Client Secret**: LinkedIn 앱에서 가져온 값
        - **Authorization URL**: `https://www.linkedin.com/oauth/v2/authorization`
        - **Token URL**: `https://www.linkedin.com/oauth/v2/accessToken`
        - **Provider ID**: 고유한 문자열. 예: `linkedin`

    5. **변경 사항 적용하기**

        [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에 다음을 추가하고 배포하세요.

        ```yaml
        fleet:
          oauth:
            providerOrgId: "<your-org-id>"
            linkedinOAuthProvider: "<provider-id>"
        ```

        ```bash
        helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
        ```

<a id="salesforce-oauth-provider"></a>

??? note "Salesforce OAuth 제공자"

    Fleet에서 Salesforce OAuth를 활성화하려면 Salesforce External Client App을 만들고, OAuth 설정과 정책을 구성하고, 자격 증명을 가져온 다음 LangSmith에서 Salesforce OAuth 제공자를 구성하세요.

    1. **External Client App 만들기**

        Salesforce **Setup**에서 **Quick Find**를 사용해 **External Client App Manager**를 연 다음 **New External Client App**을 클릭하세요.

        **Basic Information**에서 다음을 설정하세요.

        - **External Client App Name**: 예: `LangSmith Fleet`
        - **Contact Email**: 관리자 이메일 주소
        - **Distribution State**: **Local**

        !!! note

            External Client App은 Salesforce가 OAuth 통합에 사용하는 현재 프레임워크입니다. **New External Client App**을 사용할 수 없다면 **Setup > External Client App Settings**에서 조직에 앱 생성이 활성화되어 있는지 확인하세요.

    2. **OAuth 활성화 및 OAuth 설정 구성하기**

        **API (Enable OAuth Settings)**를 펼치고 **Enable OAuth**를 선택하세요. 그런 다음 다음을 구성하세요.

        - **Callback URL**. `<hostname>`은 LangSmith 호스트 이름으로, `<provider-id>`는 제공자 ID로 바꾸세요.

        ```
        https://<hostname>/host-oauth-callback/<provider-id>
        ```

        - **Selected OAuth Scopes**: **Manage user data via APIs (api)**와 **Perform requests at any time (refresh_token, offline_access)**를 추가합니다.
        - **Require Secret for the Web Server Flow**를 선택된 상태로 유지합니다.
        - **Enable Authorization Code and Credentials Flow**와 **Enable Client Credentials Flow**는 선택하지 않은 상태로 둡니다. Fleet은 표준 웹 서버(인가 코드) 흐름을 사용합니다.

        **Create**를 클릭하세요.

    3. **OAuth 정책 설정하기**

        앱을 열고 **Policies** 탭을 선택한 다음 **Edit**을 클릭하세요.

        - **Refresh Token Policy**: **Refresh token is valid until revoked**를 선택합니다.
        - **Permitted Users**: **All users may self-authorize**를 유지합니다. 대신 **Admin approved users are pre-authorized**를 선택하면 먼저 앱을 권한 집합이나 프로필에 할당해야 하며, 그렇지 않으면 인가가 실패합니다.

        **Save**를 클릭하세요.

        !!! note

            External Client App은 **Settings**(이전 단계의 OAuth 정의)와 **Policies**(이 단계)의 두 곳에서 구성합니다. 둘 다 저장해야 합니다.

    4. **자격 증명 복사하기**

        **Settings** 탭의 **OAuth Settings**에서 **Consumer Key and Secret**을 선택하세요. **Consumer Key**가 클라이언트 ID이고 **Consumer Secret**이 클라이언트 시크릿입니다.

        !!! note

            앱을 만든 다음 첫 연결을 시도하기 전에 전파되도록 최대 30분을 기다리세요.

    5. **LangSmith에서 OAuth 제공자 구성하기**

        LangSmith에서 **Settings > OAuth Providers**로 이동해 **OAuth Provider**를 클릭하고 다음을 입력하세요.

        - **Provider ID**: 고유한 문자열. 예: `salesforce-oauth-provider`. 다음 단계의 `salesforceOAuthProvider`에 같은 값을 사용하세요.
        - **Display Name**: 예: `Salesforce`
        - **Client ID**: Salesforce의 Consumer Key
        - **Client Secret**: Salesforce의 Consumer Secret
        - **Authorization URL**: `https://<MyDomain>.my.salesforce.com/services/oauth2/authorize`
        - **Token URL**: `https://<MyDomain>.my.salesforce.com/services/oauth2/token`

        LangSmith는 Token URL로 Salesforce를 자동으로 인식하므로 설정할 제공자 유형이나 토큰 인증 방식 필드가 없습니다. 위에서 구성한 웹 서버 흐름과 맞도록 **Enable PKCE**는 꺼 두세요.

        !!! note

            `<MyDomain>`을 **Setup > My Domain**에서 확인할 수 있는 조직의 My Domain으로 바꾸세요. 샌드박스의 경우 `https://<MyDomain>--<SandboxName>.sandbox.my.salesforce.com/services/oauth2/authorize`와 이에 맞는 토큰 URL을 사용하세요.

    6. **변경 사항 적용하기**

        [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에 다음을 추가하고 배포하세요.

        ```yaml
        fleet:
          oauth:
            providerOrgId: "<your-langsmith-org-id>"
            salesforceOAuthProvider: "<provider-id>"
        ```

        ```bash
        helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
        ```

    !!! warning

        로그인이 실패하면 다음을 확인하세요. Salesforce의 **Callback URL**이 `https://<hostname>/host-oauth-callback/<provider-id>`와 정확히 일치하는지 확인합니다(HTTPS, 끝에 슬래시 없음). **Admin approved users are pre-authorized**를 선택했다면 권한 집합을 통해 앱을 할당합니다. 조직이 로그인 IP 범위를 강제한다면 사용자 프로필에서 Fleet 서버의 이그레스 IP를 허용 목록에 추가하거나 앱의 정책에서 **IP Relaxation**을 **Relax IP restrictions**로 설정합니다.

<a id="slack-oauth-provider"></a>

??? note "Slack OAuth 제공자"

    Slack OAuth 제공자 하나가 Slack 도구와 개별 에이전트에 추가하는 Slack 앱을 모두 지원하므로, Slack 설정은 나머지 Slack 통합 문서와 함께 있습니다.

    전체 과정은 [셀프 호스팅에서 Slack 설정하기](https://docs.langchain.com/langsmith/fleet/slack-app#set-up-slack-on-self-hosted)를 참고하세요. Slack 앱 만들기, 봇 스코프 추가, 제공자 등록, 리디렉션 URI 설정, Helm 값 구성을 다룹니다.

### (선택 사항) Fleet용 GitHub App 활성화하기

Fleet은 OAuth 앱이 아니라 전용 **GitHub App**을 통해 GitHub와 통합됩니다. GitHub App은 Fleet의 GitHub 도구에 저장소 접근을 제공하고, 비공개 저장소 접근에 필요한 사용자 인가 흐름을 지원합니다.

설정 과정은 GitHub App을 만들고, 자격 증명을 모으고, 이를 Kubernetes 시크릿으로 저장하고, [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에서 참조하는 것으로 이루어집니다.

1. **GitHub App 만들기**

    [GitHub Settings > Developer settings > GitHub Apps](https://github.com/settings/apps)로 이동해 **New GitHub App**을 클릭하세요.

    !!! note

        앱은 개인 계정이나 조직 아래에 만들 수 있습니다. 여러 사람이 통합을 관리한다면 조직 소유 앱을 권장합니다.

2. **기본 정보 입력하기**

    - **GitHub App name**: 고유한 이름. 예: `acme-langsmith-fleet`. GitHub가 생성하는 슬러그(이름을 소문자로 바꾸고 하이픈으로 연결한 형태)는 `FLEET_GITHUB_APP_SLUG`에 사용할 값이므로 적어 두세요.
    - **Homepage URL**: LangSmith 호스트 이름. 예: `https://langsmith.acme.com`.
    - 지금은 **Webhook**의 **Active** 선택을 해제하세요. 이후 단계에서 웹훅 시크릿을 생성한 다음 활성화합니다.

3. **콜백 URL 설정하기**

    **Identifying and authorizing users**에 다음 **Callback URL**을 추가하세요. `<hostname>`은 LangSmith 호스트 이름으로 바꾸세요.

    ```
    https://<hostname>/api/v1/platform/fleet/providers/github-app/auth/callback
    ```

    **Redirect on update**를 선택하세요.

    **Post installation**에 다음 **Setup URL**을 추가하세요.

    ```
    https://<hostname>/api/v1/platform/fleet/providers/github-app/callback
    ```

    **Redirect on update**를 선택하세요.

4. **웹훅 URL 설정 및 웹훅 시크릿 생성하기**

    임의의 웹훅 시크릿을 생성하세요.

    ```bash
    python3 -c "import secrets; print(secrets.token_urlsafe(48))"
    ```

    **Webhook**에서 다음과 같이 합니다.

    - **Active**를 선택합니다.
    - **Webhook URL**을 다음으로 설정합니다.

        ```
        https://<hostname>/api/v1/platform/fleet/providers/github-app/webhooks
        ```

    - 생성된 값을 **Webhook secret**에 붙여 넣습니다. 이후 단계에서 Kubernetes 시크릿을 만들 때 같은 값이 필요하므로 저장해 두세요.

5. **저장소 권한 설정하기**

    **Permissions > Repository permissions**에서 다음을 부여하세요.

    - **Contents**: 읽기 및 쓰기
    - **Issues**: 읽기 및 쓰기
    - **Pull requests**: 읽기 및 쓰기
    - **Metadata**: 읽기 전용(자동으로 선택됨)

    **Permissions > Account permissions**에서 **Email addresses: Read-only**를 부여하세요.

    !!! note

        이는 Fleet의 내장 GitHub 도구(이슈 관리, 풀 리퀘스트 생성, 저장소 콘텐츠 접근)에 필요한 최소 권한입니다. 도구 기능이 더 필요하면 조정하세요.

6. **설치 공개 범위 선택하기**

    **Where can this GitHub App be installed?**에서 배포 요구에 맞는 옵션을 선택하세요. 대부분의 셀프 호스팅 배포에는 **Only on this account**가 맞습니다.

7. **앱 만들기**

    **Create GitHub App**을 클릭하세요. 앱 설정 페이지에서 다음 값을 적어 두세요.

    | 값 | 찾는 위치 | 환경 변수 |
    |-------|-----------------|----------------------|
    | **App ID** | 페이지 상단의 숫자 | `FLEET_GITHUB_APP_ID` |
    | **Public link** | 예: `https://github.com/apps/acme-langsmith-fleet` | `FLEET_GITHUB_APP_PUBLIC_LINK` |
    | 앱 슬러그 | Public link의 마지막 경로 세그먼트 | `FLEET_GITHUB_APP_SLUG` |
    | **Client ID** | **About** 아래 | `FLEET_GITHUB_APP_CLIENT_ID` |

8. **클라이언트 시크릿 생성하기**

    **Client secrets**에서 **Generate a new client secret**을 클릭하고 값을 복사하세요. 이 값이 `FLEET_GITHUB_APP_CLIENT_SECRET`입니다. GitHub는 이 값을 한 번만 보여 줍니다.

9. **개인 키 생성하기**

    **Private keys**로 스크롤해 **Generate a private key**를 클릭하세요. GitHub가 `.pem` 파일을 다운로드합니다. 이 파일은 GitHub App에 대한 전체 접근 권한을 부여하므로 안전하게 보관하세요. PEM 내용이 `FLEET_GITHUB_APP_PRIVATE_KEY`입니다.

10. **상태 JWT 시크릿 생성하기**

    LangSmith는 수명이 짧은 OAuth 상태 토큰에 HMAC 키로 서명합니다. 키를 생성하세요.

    ```bash
    python3 -c "import secrets; print(secrets.token_urlsafe(48))"
    ```

    이 값이 `FLEET_GITHUB_APP_STATE_JWT_SECRET`입니다.

11. **Kubernetes 시크릿 만들기**

    민감한 값을 Kubernetes 시크릿에 저장하세요.

    ```bash
    kubectl create secret generic fleet-github-app \
      --namespace <your-langsmith-namespace> \
      --from-literal=client_secret="<client-secret>" \
      --from-literal=webhook_secret="<webhook-secret>" \
      --from-literal=state_jwt_secret="<state-jwt-secret>" \
      --from-file=private_key=/path/to/fleet-app.private-key.pem
    ```

    프로덕션 배포에서는 기존 시크릿 워크플로(예: [Sealed Secrets](https://github.com/bitnami-labs/sealed-secrets) 또는 [External Secrets Operator](https://external-secrets.io/))로 이 시크릿을 관리하세요. 자세한 내용은 [기존 시크릿 사용하기](self-host-using-an-existing-secret.md)를 참고하세요.

12. **langsmith_config.yaml에 구성 추가하기**

    다음을 추가하고 자리 표시자 값을 위에서 모은 민감하지 않은 값으로 바꾸세요.

    ```yaml
    commonEnv:
      - name: FLEET_GITHUB_APP_ID
        value: "<app-id>"
      - name: FLEET_GITHUB_APP_SLUG
        value: "<app-slug>"
      - name: FLEET_GITHUB_APP_PUBLIC_LINK
        value: "https://github.com/apps/<app-slug>"
      - name: FLEET_GITHUB_APP_CLIENT_ID
        value: "<client-id>"
      - name: FLEET_GITHUB_APP_CLIENT_SECRET
        valueFrom:
          secretKeyRef:
            name: fleet-github-app
            key: client_secret
      - name: FLEET_GITHUB_APP_PRIVATE_KEY
        valueFrom:
          secretKeyRef:
            name: fleet-github-app
            key: private_key
      - name: FLEET_GITHUB_APP_WEBHOOK_SECRET
        valueFrom:
          secretKeyRef:
            name: fleet-github-app
            key: webhook_secret
      - name: FLEET_GITHUB_APP_STATE_JWT_SECRET
        valueFrom:
          secretKeyRef:
            name: fleet-github-app
            key: state_jwt_secret

    fleetToolServer:
      deployment:
        extraEnv:
          - name: FLEET_GITHUB_APP_ENABLED
            value: "true"
    ```

    !!! note

        GitHub 도구가 등록되려면 도구 서버에 `FLEET_GITHUB_APP_ENABLED`를 설정해야 합니다. 나머지 `FLEET_GITHUB_APP_*` 변수는 플랫폼 백엔드가 사용하며 `commonEnv` 아래에 있습니다.

13. **배포하고 저장소에 앱 설치하기**

    다음 명령을 실행해 변경 사항을 적용하세요.

    ```bash
    helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
    ```

    파드가 정상 상태가 되면 다음과 같이 합니다.

    1. LangSmith에서 Fleet 에이전트를 열고 에이전트 편집기의 GitHub 통합으로 이동합니다.
    2. **Connect GitHub**를 클릭해 Fleet이 접근할 저장소에 앱을 설치합니다.
    3. 비공개 저장소의 경우 설치 중에 각 저장소를 명시적으로 선택해야 합니다.

    !!! note

        각 사용자는 LangSmith의 재인증 흐름을 사용해 자신의 GitHub 계정에 대해 GitHub App을 인가해야 합니다. 그래야 Fleet이 사용자를 대신해 동작하는 도구에 사용자별 토큰을 사용할 수 있습니다.

## Fleet 비활성화하기

Fleet을 비활성화하려면 다음 값을 설정하고 Helm 업그레이드를 적용하세요.

```yaml
fleet:
  enabled: false
fleetToolServer:
  enabled: false
fleetTriggerServer:
  enabled: false
```
