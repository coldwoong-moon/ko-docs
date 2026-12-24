<!-- 원문: https://docs.langchain.com/langsmith/tool-gateway-self-hosted | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Tool Gateway 활성화하기

Helm 차트를 사용해 셀프 호스팅 LangSmith 설치에서 Tool Gateway를 활성화하고, MCP 서버를 연결하고, 원하면 내장 도구를 활성화합니다.

Tool Gateway를 사용하면 에이전트가 LangSmith를 통해 MCP 도구를 호출할 수 있습니다. LangSmith는 이러한 도구에 대한 각 사용자의 자격 증명을 저장하고 모든 호출에 에이전트 정책을 적용합니다.

이 가이드는 Helm 차트를 사용해 셀프 호스팅 Kubernetes 설치에서 이를 활성화합니다. SaaS에서 이에 해당하는 것은 [Tool Gateway](tool-gateway.md)를 참고하세요.

!!! note

    Tool Gateway를 활성화하려면 Helm 차트 버전 0.18.0-rc.87 이상이 필요합니다.

## 게이트웨이 활성화하기

1. **호스트 이름 설정하기**

    Tool Gateway는 `platform-backend` 서비스 안에서 실행됩니다. 차트는 설치의 모든 조직에 이를 켭니다. UI에서 따로 활성화하는 단계는 없습니다.

    `config.hostname`을 설치의 HTTPS 호스트 이름으로 설정하세요. 차트가 이 값으로 OAuth 콜백 URL을 만듭니다.

    ```yaml
    config:
      hostname: "langsmith.example.com"
    ```

    차트는 기존 프런트엔드를 통해 `/api/v1/agent-auth/`, `/api/v1/managed-tools/`, `/api/v1/agent-policies`를 `platform-backend`로 라우팅합니다. 별도의 Ingress는 필요하지 않습니다.

2. **(선택 사항) 네트워크의 MCP 서버 허용하기**

    기본적으로 `platform-backend`는 프라이빗 IP 주소로 확인되는 MCP 서버 URL을 차단합니다. 네트워크 안에서 실행되는 MCP 서버를 연결하려면 Helm 값에 다음을 추가하세요.

    ```yaml
    platformBackend:
      deployment:
        extraEnv:
          - name: SSRF_ALLOW_PRIVATE_IPS_MCP_SERVERS
            value: "true"
    ```

    LangSmith는 여전히 HTTPS URL을 요구하며, 클라우드 메타데이터 엔드포인트, localhost, `*.svc.cluster.local` 호스트 이름도 여전히 차단합니다.

3. **적용하고 확인하기**

    차트 버전 0.18.0-rc.87 이상으로 차트를 적용합니다. 추가 안내는 [설치 업그레이드하기](self-host-upgrades.md)를 참고하세요.

    ```bash
    helm upgrade --install langsmith langchain/langsmith \
      --version <chart-version> \
      -f values.yaml --timeout=20m
    ```

    LangSmith UI에서 **Tools**로 이동해 MCP 서버를 추가하고 연결하세요.

## 콜백 URL 찾기

사용자가 OAuth를 사용하는 MCP 서버에 계정을 연결하면 제공자가 브라우저를 이 URL로 돌려보냅니다. Tool Gateway용으로 등록하는 모든 OAuth 앱에 이를 리디렉션 URL로 추가하세요.

```text
https://<your-hostname>/api/v1/agent-auth/oauth/callback
```

`config.basePath`를 설정하면 URL이 `https://<your-hostname>/<basePath>/api/v1/agent-auth/oauth/callback`이 됩니다.

## 내장 도구 활성화하기(선택 사항)

Gmail, Outlook, Slack 같은 내장 도구는 내장 도구 서버에서 실행됩니다. 차트가 기본으로 이를 배포하므로 Fleet을 활성화할 필요가 없습니다. 활성화하는 제공자마다 OAuth 앱이 하나씩 필요합니다.

### 시작하기 전에

- **도구 서버 활성화**: 기본값인 `fleetToolServer.enabled: true`를 유지하세요. `false`로 설정하면 **Tools** 페이지에 내장 도구가 나열되지 않습니다.
- **제공자 접근 권한**: 각 제공자에서 OAuth 앱을 만들 권한과, 제공자가 요구하는 경우 관리자 승인.

각 앱은 설치에 대해 한 번 구성합니다. 모든 조직과 워크스페이스는 제공자마다 같은 앱을 사용합니다. 각 사용자의 연결과 토큰은 자신의 워크스페이스에 남습니다.

Tavily나 Exa처럼 API 키를 사용하는 내장 도구에는 배포 구성이 필요하지 않습니다. 각 워크스페이스가 **Settings** > **Workspace secrets**에서 키를 추가합니다.

!!! warning

    Fleet도 실행한다면, Tool Gateway 콜백 URL은 Fleet OAuth 콜백인 `/host-oauth-callback/<provider-id>`와 다릅니다. Fleet OAuth 제공자를 이미 구성했다면 각 앱에 [Tool Gateway 콜백 URL](#find-your-callback-url)을 추가 리디렉션 URL로 추가하세요.

### OAuth 앱 만들기

활성화하는 제공자에 대해서만 앱을 만드세요. 각 앱은 Tool Gateway가 요청하는 스코프를 허용해야 합니다. 앱이 요청된 스코프를 허용하지 않으면 제공자가 동의 요청을 거부합니다.

=== "Google"

    Google OAuth 앱 하나로 Gmail, Calendar, Drive, Docs, Sheets, Slides, Meet, BigQuery 도구를 활성화합니다.

    1. Google Cloud 콘솔에서 **APIs & Services** > **Credentials**를 열고 **Web application** 유형의 **OAuth client ID**를 만듭니다.
    2. **Authorized redirect URIs**에 [콜백 URL](#find-your-callback-url)을 추가합니다.
    3. **Enabled APIs & services**에서 사용하는 도구의 API를 활성화합니다.
    4. OAuth 동의 화면에서 다음 스코프를 추가합니다.

        `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`, `.../auth/gmail.modify`, `.../auth/calendar.events`, `.../auth/calendar.freebusy`, `.../auth/calendar.calendarlist.readonly`, `.../auth/drive`, `.../auth/drive.file`, `.../auth/documents`, `.../auth/spreadsheets`, `.../auth/presentations`, `.../auth/meetings.space.created`, `.../auth/meetings.space.readonly`, `.../auth/bigquery`

    5. Google Workspace 조직 하나만 사용한다면 동의 화면을 **Internal**로 설정하고, 그렇지 않으면 게시합니다. **Testing** 모드에서는 나열된 테스트 사용자만 연결할 수 있으며 7일이 지나면 접근이 중지됩니다.
    6. **Client ID**와 **Client secret**을 복사합니다.

    7일 뒤에 접근이 중지된다면 동의 화면이 **Testing** 모드인 것입니다. **Internal**로 설정하거나 게시한 다음 다시 연결하세요.

=== "Microsoft"

    Microsoft Entra 앱 등록 하나로 Outlook, Teams, SharePoint, OneDrive, Word, Excel, PowerPoint 도구를 활성화합니다.

    1. Microsoft Entra 관리 센터에서 **App registrations**를 열고 **New registration**을 선택합니다.
    2. **Supported account types**에서 단일 테넌트 또는 다중 테넌트 옵션을 선택합니다. 단일 테넌트 앱의 경우 [OAuth 엔드포인트 재정의하기](#override-oauth-endpoints)의 설명대로 테넌트별 OAuth 엔드포인트를 둘 다 구성하세요. 재정의하지 않으면 Tool Gateway는 `common` 엔드포인트를 사용하며, 단일 테넌트 앱은 이를 거부합니다.
    3. **Redirect URI**에서 **Web**을 선택하고 [콜백 URL](#find-your-callback-url)을 입력합니다.
    4. **API permissions**를 열고 다음 Microsoft Graph **위임된(delegated)** 권한을 추가합니다.

        `User.Read`, `Mail.ReadWrite`, `Mail.Send`, `Mail.ReadWrite.Shared`, `Mail.Send.Shared`, `Calendars.ReadBasic`, `Calendars.ReadWrite`, `Calendars.ReadWrite.Shared`, `Files.ReadWrite`, `Files.ReadWrite.All`, `Sites.ReadWrite.All`, `Team.ReadBasic.All`, `Channel.Create`, `Channel.ReadBasic.All`, `ChannelMessage.Read.All`, `ChannelMessage.Send`, `Chat.Create`, `Chat.ReadWrite`

        Tool Gateway는 `openid`, `profile`, `email`, `offline_access`도 요청합니다.

    5. 테넌트에서 요구하면 **Grant admin consent**를 선택합니다.
    6. **Certificates & secrets**를 열고 클라이언트 자격 증명을 구성합니다.

        - **클라이언트 시크릿**: 클라이언트 시크릿을 만들고 시크릿의 **Value**(**Secret ID**가 아님)와 **Application (client) ID**를 복사합니다.
        - **인증서**: **Certificates**에서 공개 X.509 인증서를 업로드하고 **Application (client) ID**를 복사합니다. 클라이언트 시크릿은 비워 둡니다. [인증서로 Microsoft 인증하기](#authenticate-microsoft-with-a-certificate)를 참고하세요.

    `AADSTS50194`로 로그인이 실패하면 단일 테넌트 앱에 테넌트별 엔드포인트를 구성하거나 **Supported account types**를 다중 테넌트 옵션으로 바꾸세요. `AADSTS700016`의 경우 두 엔드포인트의 테넌트 ID가 앱을 등록한 테넌트와 일치하는지 확인하세요. `AADSTS700027`은 Entra가 클라이언트 어설션 서명을 검증하지 못했다는 뜻입니다. `MICROSOFT_OAUTH_CLIENT_CERTIFICATE`의 SHA-256 지문이, 구성한 클라이언트 ID의 앱에 등록된 인증서와 일치하는지, 그리고 인증서가 만료되지 않았는지 확인하세요.

=== "Slack"

    1. [Your Apps](https://api.slack.com/apps)를 열고 **Create New App** > **From scratch**를 선택합니다.
    2. **OAuth & Permissions**를 열고 **Redirect URLs**에 [콜백 URL](#find-your-callback-url)을 추가합니다.
    3. **Bot Token Scopes**에 다음을 추가합니다.

        `channels:history`, `channels:read`, `chat:write`, `files:write`, `groups:history`, `groups:read`, `im:history`, `im:read`, `im:write`, `mpim:history`, `mpim:read`, `users:read`, `users:read.email`

    4. 토큰 순환은 비활성화된 상태로 유지합니다.
    5. **Basic Information** > **App Credentials**를 열고 **Client ID**와 **Client Secret**을 복사합니다. App ID가 아니라 Client ID를 사용하세요.

=== "Linear"

    1. Linear에서 **Settings** > **API** > **Applications**를 열고 OAuth 애플리케이션을 만듭니다.
    2. [콜백 URL](#find-your-callback-url)을 콜백 URL로 추가합니다.
    3. **Client ID**와 **Client secret**을 복사합니다. Tool Gateway는 `read`와 `write` 스코프를 요청합니다.

=== "LinkedIn"

    1. [LinkedIn Developer Portal](https://www.linkedin.com/developers/apps)에서 앱을 만듭니다.
    2. **Auth** 탭의 **Authorized redirect URLs**에 [콜백 URL](#find-your-callback-url)을 추가합니다.
    3. **Products** 탭에서 `openid`, `profile`, `email`, `w_member_social`을 부여하는 제품을 추가합니다.
    4. **Client ID**와 **Client Secret**을 복사합니다.

=== "Salesforce"

    1. Salesforce Setup에서 OAuth를 활성화한 **External Client App**을 만듭니다.
    2. [콜백 URL](#find-your-callback-url)을 콜백 URL로 추가합니다.
    3. OAuth 스코프 **Manage user data via APIs (api)**와 **Perform requests at any time (refresh_token, offline_access)**를 추가합니다.
    4. **Require Secret for Web Server Flow**를 활성화된 상태로 유지합니다.
    5. **Consumer Key**와 **Consumer Secret**을 복사합니다. 새 앱을 사용할 수 있게 되기까지 최대 30분이 걸릴 수 있습니다.

    기본적으로 Tool Gateway는 `login.salesforce.com`을 통해 사용자를 로그인시킵니다. 인가 및 토큰 엔드포인트를 바꾸려면 [OAuth 엔드포인트 재정의하기](#override-oauth-endpoints)를 참고하세요.

    `test.salesforce.com`이 필요한 샌드박스 조직은 지원되지 않습니다.

=== "GitHub"

    GitHub는 OAuth 앱이 아니라 GitHub App을 사용합니다.

    1. 조직의 **Developer settings**에서 GitHub App을 만듭니다.
    2. **Callback URL**에 [콜백 URL](#find-your-callback-url)을 추가합니다.
    3. **Repository permissions**에서 **Contents**, **Issues**, **Pull requests**에 읽기 및 쓰기를, **Metadata**에 읽기를 부여합니다. **Account permissions**에서 **Email addresses**에 읽기를 부여합니다.
    4. **Client ID**를 복사하고 **Client secret**을 생성합니다.
    5. 예를 들어 `openssl rand -hex 32`로 임의의 상태 서명 시크릿을 생성합니다.

### Helm 값에 자격 증명 추가하기

`platform-backend`는 다음 환경 변수에서 각 앱의 자격 증명을 읽습니다. 활성화하는 제공자마다 두 변수를 모두 설정하세요. Microsoft의 경우 `MICROSOFT_OAUTH_CLIENT_SECRET`을 설정하는 대신 [인증서 인증](#authenticate-microsoft-with-a-certificate)을 구성할 수 있습니다. 필수 변수가 비어 있으면 제공자를 계속 사용할 수 없으며 **Connect**에 구성되지 않았다고 표시됩니다.

| 제공자 | 클라이언트 ID 변수 | 클라이언트 시크릿 변수 |
| --- | --- | --- |
| Google | `GOOGLE_OAUTH_CLIENT_ID` | `GOOGLE_OAUTH_CLIENT_SECRET` |
| Microsoft | `MICROSOFT_OAUTH_CLIENT_ID` | `MICROSOFT_OAUTH_CLIENT_SECRET` |
| Slack | `SLACK_OAUTH_CLIENT_ID` | `SLACK_OAUTH_CLIENT_SECRET` |
| Linear | `LINEAR_OAUTH_CLIENT_ID` | `LINEAR_OAUTH_CLIENT_SECRET` |
| LinkedIn | `LINKEDIN_OAUTH_CLIENT_ID` | `LINKEDIN_OAUTH_CLIENT_SECRET` |
| Salesforce | `SALESFORCE_OAUTH_CLIENT_ID` | `SALESFORCE_OAUTH_CLIENT_SECRET` |
| GitHub | `FLEET_GITHUB_APP_CLIENT_ID` | `FLEET_GITHUB_APP_CLIENT_SECRET` |

GitHub에는 `FLEET_GITHUB_APP_STATE_JWT_SECRET`도 필요합니다. 이 값이 없으면 `platform-backend`가 오류를 기록하고 GitHub App 콜백 및 웹훅 라우트를 등록하지 않습니다.

1. LangSmith 네임스페이스에 Kubernetes Secret을 만듭니다. 활성화하는 제공자만 포함하고, 파일을 버전 관리에 넣지 마세요.

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: tool-gateway-oauth-apps
      namespace: "<your-langsmith-namespace>"
    type: Opaque
    stringData:
      google-client-id: "<your-google-client-id>"
      google-client-secret: "<your-google-client-secret>"
      slack-client-id: "<your-slack-client-id>"
      slack-client-secret: "<your-slack-client-secret>"
    ```

    ```bash
    kubectl apply -f tool-gateway-oauth-apps.yaml
    ```

2. 제공자마다 항목 한 쌍을 `platformBackend.deployment.extraEnv`에 추가합니다. 기존 항목은 유지하세요.

    ```yaml
    platformBackend:
      deployment:
        extraEnv:
          - name: GOOGLE_OAUTH_CLIENT_ID
            valueFrom:
              secretKeyRef:
                name: tool-gateway-oauth-apps
                key: google-client-id
          - name: GOOGLE_OAUTH_CLIENT_SECRET
            valueFrom:
              secretKeyRef:
                name: tool-gateway-oauth-apps
                key: google-client-secret
          # Repeat for each provider that you enable.
    ```

    `extraEnv`로 `MANAGED_TOOLS_EMBEDDED`, `LANGSMITH_SIGNING_JWKS`, `API_KEY_SALT`, `AGENT_BUILDER_ENCRYPTION_KEY`를 추가하지 마세요. 차트가 이미 설정하며, 이름이 중복되면 Helm 렌더링이 실패합니다.

3. 차트를 적용합니다. 나중에 Secret만 변경한다면 `platform-backend`를 다시 시작하고 롤아웃이 끝날 때까지 기다리세요. 명령은 기본 Deployment 이름인 `langsmith-platform-backend`를 사용합니다. 자신의 이름을 찾으려면 `kubectl get deployments -n "<your-langsmith-namespace>"`를 실행하세요.

    ```bash
    kubectl rollout restart deployment/langsmith-platform-backend -n "<your-langsmith-namespace>"
    kubectl rollout status deployment/langsmith-platform-backend -n "<your-langsmith-namespace>"
    ```

4. LangSmith UI에서 **Tools**로 이동해 내장 도구를 선택하고, **Connect**를 클릭하고, 동의 화면을 완료합니다.

### 인증서로 Microsoft 인증하기

정적 클라이언트 시크릿 없이 내장 도구용 Microsoft 앱을 인증하려면 RFC 7523 `private_key_jwt` 인증을 구성하세요. 이 변수는 해당 앱만 구성합니다. [Fleet OAuth 제공자](enable-self-hosted-fleet.md), [SSO를 사용한 LangSmith 로그인](self-host-sso.md), [수동 OAuth](tool-gateway-servers.md#choose-what-credentials-the-server-needs)로 자체 OAuth 앱을 사용하는 MCP 서버에는 적용되지 않습니다.

`platform-backend`는 RSA 개인 키로 5분짜리 `client_assertion` JWT에 서명하고 JWT 헤더에 인증서의 SHA-256 지문(`x5t#S256`)을 포함합니다.

!!! note

    내장 Microsoft 제공자의 인증서 인증에는 LangSmith v0.18.2026120900 이상(Helm 차트 버전 0.18.23 이상)이 필요합니다. 이전 릴리스는 이 변수를 무시합니다.

`platformBackend.deployment.extraEnv`에 `MICROSOFT_OAUTH_CLIENT_ID`와 함께 다음 변수를 설정하고 `MICROSOFT_OAUTH_CLIENT_SECRET`은 제거하세요.

| 변수 | 필수 | 설명 |
| --- | --- | --- |
| `MICROSOFT_OAUTH_CLIENT_PRIVATE_KEY` | 예 | PEM 형식(PKCS#1 또는 PKCS#8)의 암호화되지 않은 2048비트 이상 RSA 개인 키. |
| `MICROSOFT_OAUTH_CLIENT_CERTIFICATE` | 예 | 유효 기간(`NotBefore`부터 `NotAfter`까지) 안에 있는, 키와 짝이 맞는 PEM 형식의 X.509 리프 인증서. |
| `MICROSOFT_OAUTH_CLIENT_ASSERTION_SIGNING_ALG` | 아니요 | JWT 서명 알고리즘: `PS256`(기본값) 또는 `RS256`. |

검증 및 우선순위 규칙은 다음과 같습니다.

- **인증서 변수가 모두 설정되지 않음**: `MICROSOFT_OAUTH_CLIENT_PRIVATE_KEY`와 `MICROSOFT_OAUTH_CLIENT_CERTIFICATE`가 모두 설정되지 않았거나 비어 있으면, `platform-backend`는 `MICROSOFT_OAUTH_CLIENT_SECRET`이 설정된 경우 이를 사용합니다.
- **실패 시 닫힘(fail-closed) 검증**: 두 인증서 변수 중 하나라도 설정되면 `platform-backend`가 시작할 때 개인 키와 인증서를 검증합니다. 그중 하나가 없거나, 형식이 잘못되었거나, 암호화되었거나, RSA가 아니거나, 2048비트보다 작거나, 짝이 맞지 않거나, 유효 기간을 벗어났거나, `MICROSOFT_OAUTH_CLIENT_ASSERTION_SIGNING_ALG`가 `PS256` 또는 `RS256`이 아닌 값으로 설정되면, 시작 시 오류를 기록하고 `MICROSOFT_OAUTH_CLIENT_SECRET`으로 대체하지 않은 채 Microsoft를 비활성화합니다.
- **서명 알고리즘이 비어 있음**: 인증서 모드에서 `MICROSOFT_OAUTH_CLIENT_ASSERTION_SIGNING_ALG`가 설정되지 않았거나 비어 있으면 기본값은 `PS256`입니다.
- **두 자격 증명이 모두 설정됨**: 인증서 자격 증명과 `MICROSOFT_OAUTH_CLIENT_SECRET`이 모두 설정되면 `platform-backend`는 `private_key_jwt`를 사용하고, 클라이언트 시크릿을 무시하고, 경고를 기록합니다.
- **서명 알고리즘만 설정됨**: `MICROSOFT_OAUTH_CLIENT_SECRET`과 함께 `MICROSOFT_OAUTH_CLIENT_ASSERTION_SIGNING_ALG`만 설정되면 `platform-backend`는 경고를 기록하고 클라이언트 시크릿 인증을 활성 상태로 유지합니다.

인증서 인증을 구성하려면 다음과 같이 합니다.

1. PEM의 줄바꿈이 유지되도록 `--from-file`을 사용해 Kubernetes Secret을 만듭니다.

    ```bash
    kubectl create secret generic tool-gateway-microsoft-oauth \
      -n "<your-langsmith-namespace>" \
      --from-literal=client-id="<your-microsoft-client-id>" \
      --from-file=client-private-key=./ms-oauth-key.pem \
      --from-file=client-certificate=./ms-oauth-cert.pem
    ```

2. 다음 항목을 `platformBackend.deployment.extraEnv`에 추가합니다. `tool-gateway-oauth-apps`를 참조하는 Microsoft 항목을 이미 구성했다면 `MICROSOFT_OAUTH_CLIENT_ID`가 두 번 정의되지 않도록 이 항목으로 교체하세요.

    ```yaml
    platformBackend:
      deployment:
        extraEnv:
          - name: MICROSOFT_OAUTH_CLIENT_ID
            valueFrom:
              secretKeyRef:
                name: tool-gateway-microsoft-oauth
                key: client-id
          - name: MICROSOFT_OAUTH_CLIENT_PRIVATE_KEY
            valueFrom:
              secretKeyRef:
                name: tool-gateway-microsoft-oauth
                key: client-private-key
          - name: MICROSOFT_OAUTH_CLIENT_CERTIFICATE
            valueFrom:
              secretKeyRef:
                name: tool-gateway-microsoft-oauth
                key: client-certificate
          # Optional: defaults to PS256. Allowed values: PS256, RS256.
          - name: MICROSOFT_OAUTH_CLIENT_ASSERTION_SIGNING_ALG
            value: "PS256"
    ```

3. 차트를 적용합니다. Secret만 변경했다면 [`platform-backend`를 다시 시작](#add-the-credentials-to-your-helm-values)하고 롤아웃이 끝날 때까지 기다리세요.

인증서를 순환하려면 다음과 같이 합니다.

1. 이전 인증서를 활성 상태로 유지하면서 Microsoft Entra의 **Certificates & secrets** > **Certificates**에서 새 공개 인증서를 업로드합니다.
2. 새 개인 키와 인증서로 기존 Kubernetes Secret을 업데이트합니다. 예를 들어 `--dry-run=client -o yaml | kubectl apply -f -`를 붙여 `kubectl create secret` 명령을 다시 실행합니다.
3. [Helm 값에 자격 증명 추가하기](#add-the-credentials-to-your-helm-values)에서처럼 `platform-backend`를 다시 시작하고 `kubectl rollout status`가 롤아웃이 끝났다고 보고할 때까지 기다립니다.
4. 내장 도구에서 Microsoft 계정을 연결합니다. 토큰 교환은 새 키로 서명하므로, 연결에 성공하면 Entra가 새 인증서를 받아들인다는 것이 확인됩니다. 그런 다음 Entra에서 이전 인증서를 삭제합니다.

### OAuth 엔드포인트 재정의하기

기본적으로 Tool Gateway는 각 사용자를 제공자의 공개 인가 URL로 보내고 제공자의 공개 토큰 URL에서 코드를 교환합니다. 단일 테넌트 Microsoft Entra 앱에 필요한 테넌트별 URL처럼 다른 URL을 사용하려면 이 섹션의 변수를 설정하세요.

!!! note

    사용자 지정 OAuth 엔드포인트에는 LangSmith v0.18.2026120100 이상(Helm 차트 버전 0.18.8 이상)이 필요합니다. 이전 릴리스는 이 변수를 무시합니다.

`platformBackend.deployment.extraEnv`에 선택 변수를 설정하세요. 이전 섹션에서 구성한 클라이언트 ID와 자격 증명 항목은 유지하세요.

| 제공자 | 인가 URL 변수 | 토큰 URL 변수 |
| --- | --- | --- |
| Google | `GOOGLE_OAUTH_AUTHORIZATION_URL` | `GOOGLE_OAUTH_TOKEN_URL` |
| Microsoft | `MICROSOFT_OAUTH_AUTHORIZATION_URL` | `MICROSOFT_OAUTH_TOKEN_URL` |
| Slack | `SLACK_OAUTH_AUTHORIZATION_URL` | `SLACK_OAUTH_TOKEN_URL` |
| Linear | `LINEAR_OAUTH_AUTHORIZATION_URL` | `LINEAR_OAUTH_TOKEN_URL` |
| LinkedIn | `LINKEDIN_OAUTH_AUTHORIZATION_URL` | `LINKEDIN_OAUTH_TOKEN_URL` |
| Salesforce | `SALESFORCE_OAUTH_AUTHORIZATION_URL` | `SALESFORCE_OAUTH_TOKEN_URL` |
| Arcade | `ARCADE_OAUTH_AUTHORIZATION_URL` | `ARCADE_OAUTH_TOKEN_URL` |
| GitHub | `FLEET_GITHUB_APP_AUTHORIZATION_URL` | `FLEET_GITHUB_APP_TOKEN_URL` |

각 재정의 값은 절대 HTTPS URL이어야 합니다. 설정하지 않거나 비워 둔 변수는 해당 엔드포인트의 기본값을 유지합니다. 값이 유효하지 않으면 `platform-backend`가 시작할 때 오류를 기록하고 대신 기본 엔드포인트를 사용합니다.

단일 테넌트 Microsoft Entra 앱의 경우 두 엔드포인트를 모두 Helm 값에 추가하세요. `<tenant-id>`를 앱을 등록한 테넌트의 **Directory (tenant) ID**로 바꾸세요.

```yaml
platformBackend:
  deployment:
    extraEnv:
      - name: MICROSOFT_OAUTH_AUTHORIZATION_URL
        value: "https://login.microsoftonline.com/<tenant-id>/oauth2/v2.0/authorize"
      - name: MICROSOFT_OAUTH_TOKEN_URL
        value: "https://login.microsoftonline.com/<tenant-id>/oauth2/v2.0/token"
```

이 항목을 기존 `extraEnv` 항목과 병합한 다음 차트를 적용하세요. 재정의하지 않으면 Microsoft는 `https://login.microsoftonline.com/common/oauth2/v2.0/authorize`와 `https://login.microsoftonline.com/common/oauth2/v2.0/token`을 사용합니다.

이 설정은 인가 및 토큰 엔드포인트만 바꿉니다. 스코프, API 호스트, 취소 URL은 바꾸지 않습니다. GitHub 재정의는 사용자 로그인에만 영향을 주며, GitHub App 설치 요청은 여전히 GitHub.com을 사용합니다. 이 재정의로 GitHub Enterprise 지원이 활성화되지는 않습니다.

### 네트워크 접근 허용하기

- **`platform-backend`**: `oauth2.googleapis.com`, `login.microsoftonline.com`, `slack.com`, `api.linear.app`, `www.linkedin.com`, `login.salesforce.com`, `github.com` 같은 각 제공자의 토큰 엔드포인트로의 아웃바운드 HTTPS. 토큰 URL을 재정의하면 구성한 토큰 호스트로의 아웃바운드 HTTPS도 허용하세요.
- **내장 도구 서버**: `gmail.googleapis.com`, `graph.microsoft.com`, `slack.com`처럼 도구가 호출하는 제공자 API로의 아웃바운드 HTTPS.
- **브라우저**: 각 제공자의 로그인 페이지와 콜백 URL에 대한 접근. 인가 URL을 재정의하면 브라우저가 구성한 인가 호스트에 접근하는 것도 허용하세요.

클러스터가 프록시를 통해 이그레스를 라우팅한다면 내장 도구 서버에 `fleet.egressProxy.url`을 설정하세요. `platform-backend`의 경우 `platformBackend.deployment.extraEnv`에 `HTTPS_PROXY`와 `NO_PROXY`를 추가하고, 클러스터의 내부 도메인과 Postgres, Redis, ClickHouse 호스트를 `NO_PROXY`에 포함하세요. [이그레스 구성하기](self-host-egress.md)를 참고하세요.

## 문제 해결

- **Tools 페이지에 내장 도구가 나열되지 않음**: `fleetToolServer.enabled`가 `true`인지, `langsmith-fleet-tool-server` 파드가 `Running`인지, 차트 버전이 0.18.0-rc.87 이상인지 확인하세요.
- **내부 URL로 MCP 서버를 추가하면 실패함**: `*.svc.cluster.local` 호스트 이름이 아닌 HTTPS URL을 사용하고 `platform-backend`에 `SSRF_ALLOW_PRIVATE_IPS_MCP_SERVERS`를 설정하세요. [게이트웨이 활성화하기](#enable-the-gateway)를 참고하세요.
- **Connect에 제공자가 구성되지 않았다고 표시됨**: 해당 제공자의 필수 변수를 모두 설정하세요. Microsoft 인증서 인증의 경우 `platform-backend` 시작 로그에서 PEM, 키 크기, 유효 기간, 인증서 불일치 오류를 확인하세요. Secret 키와 네임스페이스를 확인한 다음 `platform-backend`를 다시 시작하세요.
- **제공자가 리디렉션 불일치를 보고함**: 앱의 리디렉션 URL은 스킴, 호스트, 기본 경로, 경로를 포함해 [콜백 URL](#find-your-callback-url)과 정확히 일치해야 합니다.
- **업그레이드 후 `platform-backend`가 시작되지 않음**: Secret이 존재하고 `extraEnv`가 참조하는 모든 키를 포함하는지 확인하세요.

## 보안 참고 사항

- LangSmith는 저장된 사용자 토큰을 `API_KEY_SALT`로 암호화합니다. 사용자가 계정을 연결한 뒤에는 이 값을 바꾸지 마세요. [기존 시크릿 사용하기](self-host-using-an-existing-secret.md)를 참고하세요.
- OAuth 앱 시크릿은 Kubernetes Secret에 저장하고 `secretKeyRef`로 참조하세요. 시크릿 값을 Helm 값 파일에 직접 넣지 마세요.
- `SSRF_ALLOW_PRIVATE_IPS_MCP_SERVERS`를 사용하면 워크스페이스 관리자가 프라이빗 IP 주소의 MCP 서버를 추가할 수 있습니다. 사용자에게 내부 MCP 서버가 필요한 경우에만 켜세요.

## 다음 단계

- [Tool Gateway](tool-gateway.md): 에이전트가 게이트웨이를 통해 도구를 호출하는 방식을 알아봅니다.
- [Fleet 활성화하기](enable-self-hosted-fleet.md): Tool Gateway를 사용하는 에이전트를 만들고 실행합니다.
- [환경 변수 구성하기](self-host-environment-variables.md): 차트가 설정하는 모든 변수를 확인합니다.
