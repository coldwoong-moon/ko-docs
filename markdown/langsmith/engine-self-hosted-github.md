<!-- 원문: https://docs.langchain.com/langsmith/engine-self-hosted-github | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅과 BYOC의 Engine용 GitHub 구성하기

GitHub.com, 데이터 상주를 사용하는 Enterprise Cloud, Enterprise Server에서 LangSmith Engine이 저장소를 읽고 풀 리퀘스트를 열 수 있도록 GitHub App을 등록하고 셀프 호스팅 LangSmith나 BYOC 데이터 플레인을 구성합니다.

[LangSmith Engine](https://docs.langchain.com/langsmith/engine)은 직접 등록한 GitHub App을 통해 저장소를 읽고 풀 리퀘스트를 엽니다. LangSmith 설치 또는 BYOC 데이터 플레인마다 이 설정을 한 번 완료하세요. 그러면 워크스페이스 사용자가 해당 App으로 [저장소를 연결](https://docs.langchain.com/langsmith/engine-repositories#connect-repositories)합니다.

- **BYOC**: Organization Admin이 LangSmith UI에서 App의 자격 증명을 저장합니다. [BYOC에서 App 구성하기](#configure-the-app-on-byoc)를 참고하세요.
- **셀프 호스팅**: 운영자가 Helm 값에서 App의 자격 증명을 구성합니다. [셀프 호스팅에서 App 구성하기](#configure-the-app-on-self-hosted)를 참고하세요.

이 구성은 Agent Server 빌드와 미리 보기를 위한 GitHub 설정과 별개입니다.

같은 App이 [코딩 에이전트의 풀 리퀘스트 추적](coding-agents.md#connect-github-or-gitlab)에도 사용됩니다. BYOC와 셀프 호스팅 LangSmith에서 코딩 에이전트는 이 App의 설치를 통해 GitHub에 연결하므로, Engine을 사용하지 않더라도 코딩 에이전트에 GitHub를 연결하기 전에 이 설정을 완료하세요.

<a id="byoc"></a>

## BYOC에서 App 구성하기

[BYOC](https://docs.langchain.com/langsmith/byoc) 데이터 플레인에서는 자체 GitHub App을 등록하고 LangSmith UI에 있는 에이전트의 **Engine** 설정에서 자격 증명을 저장합니다. 환경 변수나 Helm 값은 설정하지 않습니다. 데이터 플레인마다 이 설정을 한 번 완료하세요. 데이터 플레인의 모든 워크스페이스가 App을 공유합니다.

App을 구성하려면 데이터 플레인을 소유한 조직에서 `organization:manage` 권한이 필요합니다. 다른 사용자에게는 **An installation administrator must configure the GitHub App.**이 표시됩니다.

App을 구성하려면 다음과 같이 하세요.

1. **GitHub App 설정 열기**

    에이전트를 선택하고 **Engine**으로 이동하세요. 페이지 상단의 환경 전환기에서 환경을 선택한 다음 **Configure Engine** 아이콘을 클릭하세요. **Code repository** 아래에 **GitHub is not configured** 알림이 나타납니다. **Configure GitHub App**을 클릭하세요.

    에이전트 환경에 Engine을 처음 설정하는 동안 App을 구성할 수도 있습니다.

2. **GitHub에 App 등록하기**

    **Set up Engine GitHub App** 대화 상자에서 **Create App on GitHub**을 클릭하세요. 대화 상자에 데이터 플레인의 **Homepage URL**, **Redirect URI**, **Webhook URL**이 나열됩니다. 이 값을 GitHub 등록 양식에 복사하세요.

    나머지 설정, 권한, 이벤트 구독은 [등록 양식 작성하기](#complete-the-registration-form)의 설명대로 구성하세요. 셀프 호스팅 예제가 아니라 대화 상자의 URL을 사용하세요. App의 소유자와 공개 범위를 선택하려면 [App 소유자 선택하기](#choose-who-owns-the-app)를 참고하세요.

3. **App 자격 증명 생성하기**

    GitHub의 App 설정에서 클라이언트 시크릿과 개인 키를 생성하세요. 등록할 때 입력한 웹훅 시크릿을 사용하세요. 자세한 내용은 [App 값 저장하기](#save-the-app-values)를 참고하세요. BYOC에서는 OAuth 상태 시크릿이 필요하지 않습니다.

4. **LangSmith에 자격 증명 저장하기**

    대화 상자에 다음을 입력하세요.

    - **App ID**: Client ID나 설치 ID가 아닌 숫자 App ID.
    - **GitHub App Name**: App 공개 URL의 이름. 예: `my-engine-app`.
    - **Client ID**: App의 Client ID.
    - **Client secret**: 생성한 클라이언트 시크릿.
    - **Private key (PEM)**: 줄바꿈을 포함한 다운로드한 PEM 파일의 전체 내용.
    - **Webhook secret**: GitHub에 입력한 것과 같은 웹훅 시크릿.

    **Save configuration**을 클릭하세요. LangSmith는 시크릿을 암호화해 저장하며 다시 표시하지 않습니다.

5. **저장소 연결하기**

    [저장소를 연결](https://docs.langchain.com/langsmith/engine-repositories#connect-repositories)하고 [연결을 확인](https://docs.langchain.com/langsmith/engine-repositories#verify-the-connection)하세요. 테스트하는 동안 [웹훅 전달 확인하기](#verify-webhook-delivery)의 설명대로 GitHub가 웹훅을 전달하는지 확인하세요.

GitHub는 데이터 플레인의 **Webhook URL**로 풀 리퀘스트 웹훅을 보냅니다. GitHub가 이 URL에 연결할 수 없어도 Engine은 코드를 읽고, 수정을 생성하고, 풀 리퀘스트를 열 수 있습니다. 풀 리퀘스트 연결과 병합 후 자동 이슈 완료는 동작하지 않습니다.

나중에 App을 변경하려면 **Manage GitHub App**을 클릭한 다음 **Edit or replace App**을 클릭하세요. 제거하려면 **Delete configuration**을 클릭하세요. App을 교체하면 저장소를 다시 연결해야 합니다. 교체 안내는 [구성 변경 또는 교체하기](#change-or-rotate-configuration)를 참고하세요.

<a id="self-hosted"></a>

## 셀프 호스팅에서 App 구성하기

셀프 호스팅 LangSmith에서는 운영자가 App을 등록하고, LangSmith를 구성하고, 연결을 확인합니다.

!!! note

    셀프 호스팅에서 Engine용 GitHub를 구성하려면 LangSmith Helm 차트 버전 0.17.2 이상이 필요합니다. 이전 차트는 Agent Server 호스팅이 활성화된 경우(`config.deployment.enabled`)에만 GitHub 인가와 웹훅이 사용하는 `/api-host` 라우트를 노출합니다.

Helm 차트 릴리스와 함께 제공되는 LangSmith 애플리케이션 이미지를 사용하세요.

### 시작하기 전에

다음이 필요합니다.

- **Engine과 샌드박스**: 동작하는 [셀프 호스팅 Engine 배포](engine-self-hosted.md)와 해당 Helm 값, 시크릿, 워크로드를 업데이트할 권한.
- **GitHub 관리**: 대상 저장소에 App을 등록하고 설치할 권한. 엔터프라이즈나 조직 정책에 따라 승인이 필요할 수 있습니다.
- **네트워크 접근**: 브라우저, 서비스, 샌드박스의 연결과 GitHub에서 연결할 수 있는 웹훅 경로. [네트워크 접근 허용하기](#allow-network-access)를 참고하세요.

### GitHub 환경 선택하기

LangSmith 설치마다 GitHub 인스턴스 하나와 App 하나를 구성하세요.

`ENGINE_GITHUB_WEB_BASE_URL`을 GitHub 인스턴스의 웹 주소로 설정하세요.

| GitHub 환경 | 웹 주소 예 |
| --- | --- |
| Enterprise Cloud를 포함한 GitHub.com | `https://github.com` |
| 데이터 상주를 사용하는 Enterprise Cloud | `https://example.ghe.com` |
| GitHub Enterprise Server(GHES) | `https://<ghes-hostname>` |

예시 엔터프라이즈 주소나 GHES 호스트 이름 자리표시자를 자신의 값으로 바꾸세요. GHES는 클라우드 인프라와 온프레미스에서 같은 구성을 사용합니다.

포트 443의 HTTPS와 정규화된 호스트 이름을 사용하고, `/api/v3` 같은 경로나 조직 이름은 넣지 마세요. LangSmith가 API 엔드포인트를 자동으로 결정합니다. SSH Git URL과 사용자 지정 GitHub 포트는 지원되지 않습니다.

#### 네트워크 접근 허용하기

모든 연결은 HTTPS를 사용합니다. 각 출발지에 대해 DNS, 라우팅, 인증서 신뢰를 구성하세요.

| 출발지 | 대상 | 용도 |
| --- | --- | --- |
| 사용자의 브라우저 | GitHub 웹 호스트와 LangSmith 인가 콜백 URL | 로그인, App 인가, 설치. |
| LangSmith 서비스와 Engine 워커 | GitHub 웹 및 API 호스트 | 인가, 저장소 정보, 브랜치와 diff 작업, PR 생성/상태, App ID. |
| 샌드박스 호스트 | GitHub 웹 호스트 | 저장소 복제와 수정 브랜치 푸시. |
| GitHub | LangSmith 웹훅 URL | PR을 이슈에 연결하고 병합 후 이슈 완료. |

API 접근을 위해 GitHub 환경에 맞는 호스트를 허용하세요.

- **GitHub.com**: `api.github.com`.
- **데이터 상주를 사용하는 Enterprise Cloud**: 웹 주소가 `https://example.ghe.com`이면 `api.example.ghe.com`.
- **GHES**: 웹 주소와 같은 호스트인 `<ghes-hostname>`.

GitHub.com과 `ghe.com`은 고객 네트워크 외부에서 웹훅을 보내고, GHES는 GHES 환경에서 웹훅을 보냅니다. 해당 출발지에서 웹훅 URL에 연결할 수 있어야 합니다. VPN을 통한 브라우저 접근으로 웹훅 접근이 보장되지는 않습니다.

GitHub IP 허용 목록에는 NAT 게이트웨이 주소를 포함해 LangSmith 서비스와 샌드박스 호스트의 아웃바운드 주소를 넣으세요.

샌드박스 Git 트래픽은 GitHub로 직접 라우팅되어야 합니다. 필수 업스트림 HTTP/HTTPS 정방향 프록시는 지원되지 않습니다. LangSmith API 파드의 `HTTPS_PROXY`는 샌드박스 Git 접근을 구성하지 않습니다.

사설 IP 주소나 사설 CA를 사용한다면 아래에서 LangSmith를 구성할 때 [사설 GHES 설정](#private-ghes-deployments)을 포함하세요.

<a id="create-a-github-app"></a>

### GitHub App 등록하기

저장소를 호스팅하는 GitHub 인스턴스에 App을 등록하세요. GitHub.com에 등록한 App은 GHES나 `ghe.com` 엔터프라이즈에서 재사용할 수 없습니다.

`ghe.com`에서는 엔터프라이즈의 ID 제공자를 통해 로그인하세요. 등록과 설치 전 과정에서 이 사이트를 사용하세요. 개인 GitHub.com 계정과 그 App은 별개입니다.

#### App 소유자 선택하기

App의 **소유자**는 등록 정보와 자격 증명을 관리합니다. **설치**는 조직이나 계정에서 선택한 저장소에 대한 접근 권한을 부여합니다.

Engine에 필요한 저장소에 따라 소유권과 공개 범위를 선택하세요.

| 연결할 저장소 | App 구성 |
| --- | --- |
| 한 조직의 저장소 | 해당 조직에 App을 만드세요. 다른 곳에 설치할 필요가 없다면 **Only on this account**를 선택하세요. |
| 한 엔터프라이즈 안의 여러 조직에 있는 저장소 | 엔터프라이즈 소유 App을 만들고 각 조직에 설치하세요. 그러면 설치가 엔터프라이즈로 제한됩니다. |
| 관리형 사용자가 없는 여러 조직의 저장소, 또는 조직과 개인 계정이 섞인 저장소 | **Any account**로 조직 소유 App을 만든 다음 각 대상 계정에 설치하세요. GHES에서 **Any account**는 해당 서버 안에서만 적용됩니다. |
| 관리형 사용자가 아닌 개인 계정 하나가 소유한 저장소 | 개인 계정에 App을 만들고 **Only on this account**를 선택하세요. |

공개로 설정하면 다른 계정이 App을 설치할 수 있습니다. 저장소가 공개되거나 설치 없이 접근 권한이 부여되는 것은 아닙니다.

엔터프라이즈 소유 App은 내부 공개 범위를 가지며 개인 계정에 설치할 수 없습니다. 각 조직에 설치하세요. 엔터프라이즈 계정에 설치해도 저장소 접근 권한은 부여되지 않습니다.

<a id="enterprise-managed-users"></a>

??? note "엔터프라이즈 공개 범위와 관리형 사용자"

    엔터프라이즈 구성원만 엔터프라이즈 소유 App을 인가할 수 있습니다. 외부 협력자가 저장소를 연결해야 한다면 해당 소유 유형을 선택하기 전에 이들의 엔터프라이즈 접근 권한을 검토하세요. GitHub의 [App 공개 범위 규칙](https://docs.github.com/en/enterprise-cloud@latest/apps/creating-github-apps/registering-a-github-app/making-a-github-app-public-or-private)이나 [GHES의 해당 문서](https://docs.github.com/en/enterprise-server@3.20/apps/creating-github-apps/registering-a-github-app/making-a-github-app-public-or-private)를 참고하고, 서버에 맞는 문서 버전을 선택하세요.

    [데이터 상주를 사용하는 GitHub Enterprise Cloud](https://docs.github.com/en/enterprise-cloud@latest/admin/data-residency/about-github-enterprise-cloud-with-data-residency)는 Enterprise Managed Users(EMU)를 사용합니다. GitHub.com의 Enterprise Cloud도 EMU를 사용할 수 있습니다. SSO만으로는 엔터프라이즈가 EMU를 사용한다고 볼 수 없습니다.

    EMU에서는 조직 소유 저장소를 연결하세요. 관리형 사용자는 App을 등록할 수 있지만, 이 Engine App은 관리형 사용자의 개인 계정에 설치할 수 없습니다. GitHub의 [관리형 사용자 제한](https://docs.github.com/en/enterprise-cloud@latest/admin/managing-iam/understanding-iam-for-enterprises/abilities-and-restrictions-of-managed-user-accounts#github-apps)을 참고하세요.

    EMU 엔터프라이즈에서 GitHub는 **Any account** 대신 **This enterprise**를 표시할 수 있습니다. **Only on this account**는 조직 소유 App을 해당 조직으로 제한합니다. 대상 조직마다 별도로 설치해야 합니다.

    조직 소유자는 App을 설치할 수 있습니다. EMU 엔터프라이즈의 저장소 관리자는 App이 조직 권한을 요청하지 않고 엔터프라이즈 정책이 설치를 허용하는 경우에만 설치할 수 있습니다.

#### 등록 양식 열기

App을 소유할 계정에 해당하는 탭을 선택하세요. 이 경로는 위에서 선택한 GitHub 인스턴스에 적용됩니다.

=== "Organization"

    조직 소유자이거나 조직의 App을 관리할 권한이 있어야 합니다.

    등록 양식을 열려면 다음과 같이 하세요.

    1. 프로필 메뉴를 열고 **Your organizations**를 선택합니다.
    2. App을 소유할 조직 옆에서 **Settings**를 선택합니다.
    3. **Developer settings** > **GitHub Apps** > **New GitHub App**을 엽니다.

=== "Enterprise"

    엔터프라이즈 소유자가 이 단계를 완료합니다. GHES에서 엔터프라이즈 소유 App에는 버전 3.17 이상이 필요합니다. 이전 버전에서는 저장소에 필요한 공개 범위를 가진 조직 소유 App을 사용하세요.

    등록 양식을 열려면 다음과 같이 하세요.

    1. 프로필 메뉴를 엽니다. 관리형 사용자를 사용한다면 **Your enterprise**를 선택합니다. 개인 계정을 사용한다면 **Your enterprises**를 선택한 다음 엔터프라이즈의 **Settings**를 엽니다.
    2. 엔터프라이즈 사이드바의 **Settings** 아래에서 **GitHub Apps**를 선택합니다.
    3. **New GitHub App**을 선택합니다.

    GitHub의 안내는 [엔터프라이즈용 App 만들기](https://docs.github.com/en/enterprise-cloud@latest/admin/managing-github-apps-for-your-enterprise/creating-github-apps-for-your-enterprise)를 참고하세요.

=== "Personal account"

    관리형 사용자가 아닌 개인 계정에 이 옵션을 사용하세요.

    프로필 메뉴를 열고 **Settings** > **Developer settings** > **GitHub Apps** > **New GitHub App**을 선택하세요.

#### 등록 양식 작성하기

모든 GitHub 환경과 App 소유자에 이 설정을 사용하세요. 필드 정의는 [GitHub App 등록하기](https://docs.github.com/en/enterprise-cloud@latest/apps/creating-github-apps/registering-a-github-app/registering-a-github-app)를 참고하세요. `https://langsmith.example.com`을 브라우저에서 접속하는 LangSmith 배포의 URL로 바꾸세요.

GitHub는 인가 콜백 필드를 **Callback URL** 또는 **Redirect URI**로 표시합니다. 두 이름 모두 인가 후 GitHub가 사용자를 돌려보내는 URL을 가리킵니다.

LangSmith가 기본 경로를 사용한다면 포함하세요. 예를 들어 `https://langsmith.example.com/langsmith`의 배포는 `https://langsmith.example.com/langsmith/api-host/v1/integrations/forge/github/callback`을 인가 콜백 URL로 사용합니다.

| GitHub 설정 | 값 |
| --- | --- |
| **GitHub App name** | `acme-langsmith-engine`처럼 배포에 고유한 이름. |
| **Homepage URL** | `https://langsmith.example.com` 같은 LangSmith URL. |
| **Callback URL** / **Redirect URI** | `https://langsmith.example.com/api-host/v1/integrations/forge/github/callback` |
| **Allow wildcard matching** | 표시되면 비활성화 상태로 둡니다. |
| **Request user authorization (OAuth) during installation** | 활성화. Engine이 설치 연결을 마치려면 인가 콜백이 필요합니다. |
| **Expire user authorization tokens** | 표시되면 활성화 상태로 둡니다. |
| **Enable Device Flow** | 비활성화 상태로 둡니다. |
| **Setup URL** | 설정하지 않습니다. 설치 중 OAuth가 활성화되어 있으면 GitHub는 인가 콜백 URL을 사용하며 이 필드를 비활성화할 수 있습니다. |
| **Redirect on update** | 활성화. 사용자가 설치를 업데이트한 뒤 LangSmith로 돌려보냅니다. |
| **Webhook: Active** | 활성화. |
| **Webhook URL** | `https://langsmith.example.com/api-host/v1/integrations/forge/github/webhook` |
| **Webhook secret** | 별도로 생성한 무작위 시크릿. LangSmith에도 구성합니다. |
| **SSL verification** | 활성화. |
| **Where can this GitHub App be installed?** | [App 소유자 선택하기](#choose-who-owns-the-app)에서 선택한 공개 범위. 엔터프라이즈 소유 App에는 이 필드가 나타나지 않습니다. |

기존 App에서는 **Optional Features** > **User-to-server token expiration**에서 토큰 만료를 관리하세요. [GitHub의 토큰 만료 설정](https://docs.github.com/en/enterprise-cloud@latest/apps/creating-github-apps/authenticating-with-a-github-app/refreshing-user-access-tokens#configuring-your-app-to-use-user-access-tokens-that-expire)을 참고하세요.

웹훅 시크릿은 암호학적으로 안전한 생성기나 시크릿 관리자로 무작위 32바이트 이상을 사용해 생성하세요. LangSmith 구성에 사용할 수 있도록 저장하세요.

**Permissions** > **Repository permissions**에서 다음을 구성하세요.

| 권한 | 접근 수준 | 용도 |
| --- | --- | --- |
| **Contents** | Read and write | 코드를 읽고 Engine의 수정 브랜치를 푸시합니다. |
| **Pull requests** | Read and write | 초안 PR을 만들고 상태를 읽습니다. |
| **Metadata** | Read-only, 자동으로 선택됨 | 저장소를 식별합니다. |

조직, 계정, 엔터프라이즈 권한은 설정하지 마세요. Engine의 표준 조사 및 수정 워크플로에는 관리, 워크플로, Checks 권한이 필요하지 않습니다.

**Subscribe to events**에서 **Pull request**를 선택하세요. Engine은 이 이벤트로 Engine의 이슈 참조가 포함된 외부 생성 PR을 연결하고 병합 후 이슈를 완료로 표시합니다.

**Create GitHub App**을 선택하세요.

#### App 값 저장하기

App을 만든 뒤 설정을 열고 자격 증명을 준비하세요.

1. **Client secrets**에서 **Generate a new client secret**을 선택하고 즉시 저장합니다.
2. **Private keys**에서 **Generate a private key**를 선택합니다. 다운로드한 PEM 파일을 보관하세요. LangSmith에는 줄바꿈을 포함한 전체 내용이 필요합니다.
3. 시크릿 관리자나 암호학적으로 안전한 생성기로 무작위 32바이트 이상의 별도 **OAuth 상태 시크릿**을 생성합니다. LangSmith에서만 사용하세요. GitHub에 입력하거나 웹훅 시크릿을 재사용하지 마세요.

LangSmith를 구성할 때 다음 매핑을 사용하세요.

| 값 | LangSmith 환경 변수 |
| --- | --- |
| GitHub 인스턴스의 웹 주소 | `ENGINE_GITHUB_WEB_BASE_URL` |
| **App ID**(숫자) | `ENGINE_GITHUB_APP_ID` |
| **Public link**(전체 URL) | `ENGINE_GITHUB_APP_PUBLIC_LINK` |
| **Client ID** | `ENGINE_GITHUB_APP_CLIENT_ID` |
| **Client secret** | `ENGINE_GITHUB_APP_CLIENT_SECRET` |
| **Private key**(PEM 내용) | `ENGINE_GITHUB_APP_PRIVATE_KEY` |
| **Callback URL** / **Redirect URI** | `ENGINE_GITHUB_OAUTH_REDIRECT_URI` |
| **Webhook secret** | `ENGINE_GITHUB_APP_WEBHOOK_SECRET` |
| **OAuth 상태 시크릿** | `ENGINE_GITHUB_OAUTH_STATE_SECRET` |

Client ID나 설치 ID가 아니라 숫자 **App ID**를 복사하세요. **Public link**는 전체 경로를 포함해 그대로 복사하세요. 개발자 설정 URL이나 `/installations/new`로 끝나는 설치 URL은 사용하지 마세요.

GitHub에 입력한 인가 콜백 URL과 웹훅 시크릿을 정확히 그대로 사용하세요. LangSmith 기본 경로가 있으면 콜백 URL에 포함하세요. GitHub 웹 주소는 [GitHub 환경 선택하기](#choose-your-github-environment)에서 선택한 주소입니다.

### LangSmith 구성하기

#### 자격 증명 저장하기

[기존 시크릿 관리 워크플로](self-host-using-an-existing-secret.md)를 사용해 LangSmith 네임스페이스에 클라이언트 시크릿, 개인 키, 웹훅 시크릿, OAuth 상태 시크릿을 담은 Kubernetes Secret을 만드세요. Helm 예제는 `langsmith-engine-github`라는 Secret을 참조합니다. 다른 Secret 이름과 키를 선택할 수 있으며, 이 경우 `secretKeyRef` 항목을 일치하도록 업데이트하세요.

자격 증명은 커밋되는 Helm 값이나 명령줄 인수가 아니라 Secret에 저장하세요. App ID, Client ID, URL은 Helm 값에 포함할 수 있습니다.

<a id="enable-the-github-integration-routes"></a>

#### Helm 값 설정하기

`hostBackend`를 활성화하고 모든 `ENGINE_GITHUB_*` 설정을 `commonEnv`에 넣으세요. 관련 없는 항목은 유지하면서 다음을 기존 Helm 값과 병합하세요. 자리표시자와 예시 URL을 바꾸세요.

```yaml
commonEnv:
  - name: ENGINE_GITHUB_WEB_BASE_URL
    value: "https://<ghes-hostname>"
  - name: ENGINE_GITHUB_APP_ID
    value: "<app-id>"
  - name: ENGINE_GITHUB_APP_PUBLIC_LINK
    value: "<public-link-copied-from-github>"
  - name: ENGINE_GITHUB_APP_CLIENT_ID
    value: "<client-id>"
  - name: ENGINE_GITHUB_OAUTH_REDIRECT_URI
    value: "https://langsmith.example.com/api-host/v1/integrations/forge/github/callback"
  - name: ENGINE_GITHUB_APP_CLIENT_SECRET
    valueFrom:
      secretKeyRef:
        name: langsmith-engine-github
        key: client_secret
  - name: ENGINE_GITHUB_APP_PRIVATE_KEY
    valueFrom:
      secretKeyRef:
        name: langsmith-engine-github
        key: private_key
  - name: ENGINE_GITHUB_OAUTH_STATE_SECRET
    valueFrom:
      secretKeyRef:
        name: langsmith-engine-github
        key: oauth_state_secret
  - name: ENGINE_GITHUB_APP_WEBHOOK_SECRET
    valueFrom:
      secretKeyRef:
        name: langsmith-engine-github
        key: webhook_secret

hostBackend:
  enabled: true
```

정의가 중복되지 않도록 `hostBackend.deployment.extraEnv`를 포함한 구성 요소별 `extraEnv` 목록에서 이 변수들을 제거하세요. 공유 구성은 API와 백그라운드 워크로드에 같은 값을 제공합니다.

개인 키와 웹훅 시크릿은 `hostBackend`에만 두지 말고 `commonEnv`에 두세요. 플랫폼 백엔드(`platformBackend`)도 코딩 에이전트를 GitHub에 연결하고 host-backend가 전달하는 풀 리퀘스트 웹훅을 확인하기 위해 `ENGINE_GITHUB_APP_ID`, `ENGINE_GITHUB_APP_PRIVATE_KEY`, `ENGINE_GITHUB_APP_WEBHOOK_SECRET`을 읽습니다. 대신 이 설정을 개별 구성 요소로 한정한다면 개인 키와 웹훅 시크릿을 `platformBackend.deployment.extraEnv`에도 추가하세요.

```yaml
platformBackend:
  deployment:
    extraEnv:
      - name: ENGINE_GITHUB_APP_PRIVATE_KEY
        valueFrom:
          secretKeyRef:
            name: langsmith-engine-github
            key: private_key
      - name: ENGINE_GITHUB_APP_WEBHOOK_SECRET
        valueFrom:
          secretKeyRef:
            name: langsmith-engine-github
            key: webhook_secret
```

이 값이 없으면 Engine의 GitHub 연결은 동작하지만, 코딩 에이전트에 GitHub를 연결할 때 **GitHub App is not configured**와 함께 실패하고 풀 리퀘스트가 코딩 에이전트 스레드에 연결되지 않습니다.

차트의 `config.hostname`, 사용하는 경우 `config.frontendHostname`, `config.basePath`도 사용자가 브라우저에서 여는 URL과 맞아야 합니다.

#### 사설 GHES 배포

GHES가 사설 IP 주소나 사설 CA를 사용한다면 값 파일을 적용하기 전에 아래에서 해당하는 설정을 포함하세요.

<a id="ghes-on-a-private-network"></a>

**사설 네트워크의 GHES**

사설 IP 주소로 확인되는 GHES 호스트 이름에는 LangSmith와 샌드박스 호스트에서의 사설 DNS와 네트워크 라우팅을 구성하세요. 또한 나열된 Helm 값을 통해 다음 환경 변수를 설정하세요.

| Helm 환경 목록 | 변수 | 값 |
| --- | --- | --- |
| `platformBackend.deployment.extraEnv` | `SSRF_ALLOW_PRIVATE_IPS_ENGINE` | `"true"` |
| `ingestQueue.deployment.extraEnv` | `SSRF_ALLOW_PRIVATE_IPS_ENGINE` | `"true"` |
| `sandboxes.sandboxHost.deployment.extraEnv` | `SSRF_ALLOW_PRIVATE_IPS_EGRESS` | `"true"` |

이 설정은 각 구성 요소가 사설 주소에 연결하도록 허용할 뿐, DNS 레코드나 네트워크 경로를 만들지는 않습니다. 영향은 이 GitHub 호스트 이름에만 그치지 않습니다. 배포에 실제로 필요한 대상에 대한 네트워크 제한을 유지하고, 메타데이터, 루프백, Kubernetes 내부 주소에 대한 보호를 활성화된 상태로 유지하세요.

<a id="ghes-with-a-private-certificate-authority"></a>

**사설 인증 기관을 사용하는 GHES**

LangSmith 서비스와 샌드박스 호스트는 GHES 인증서에 서명한 CA를 신뢰해야 합니다. 브라우저나 샌드박스 안에서만 신뢰를 구성하는 것으로는 충분하지 않습니다.

[TLS용 내부 CA 마운트하기](self-host-custom-tls-certificates.md#mount-internal-cas-for-tls)를 따라 `config.customCa.secretName`과 `config.customCa.secretKey`를 구성하세요. 번들에는 사설 CA와 다른 아웃바운드 연결에 필요한 공개 루트를 포함하세요.

또한 `hostBackend.deployment.extraEnv`에서 `REQUESTS_CA_BUNDLE`을 차트가 해당 번들을 마운트하는 경로인 `/etc/ssl/certs/custom-ca-certificates.crt`로 설정하세요. GitHub 통합에는 차트의 TLS 구성에 더해 이 설정이 필요합니다.

번들이 GitHub 통합, 플랫폼 API와 워커, Engine 실행 워커, 샌드박스 호스트에 전달되는지 확인하세요. TLS 확인을 활성화된 상태로 유지하세요. 샌드박스 프록시 자체의 CA는 GHES를 확인하는 데 사용하는 CA와 별개입니다.

#### 구성 적용하기

서로 맞는 LangSmith 이미지와 차트 릴리스를 사용해 일반 배포 절차로 전체 값 파일을 적용하세요. Helm 업그레이드는 [셀프 호스팅 배포 업그레이드하기](self-host-upgrades.md)를 참고하세요.

저장소를 연결하기 전에 영향을 받는 API와 워커 롤아웃이 끝날 때까지 기다리세요. Secret을 그 자리에서 업데이트해도 실행 중인 컨테이너의 환경 변수는 다시 로드되지 않습니다. 자격 증명을 변경한 뒤에는 영향을 받는 워크로드를 다시 시작하세요.

<a id="verify-the-integration"></a>

### 웹훅 전달 확인하기

롤아웃 후 [테스트 저장소를 연결하고 연결을 확인](https://docs.langchain.com/langsmith/engine-repositories#verify-the-connection)하세요. 테스트 PR을 만들고 병합하는 동안 App의 웹훅 전달을 확인하세요.

1. GitHub App의 설정에서 **Advanced** > **Recent deliveries**를 엽니다.
2. **pull_request** 전달이 LangSmith에 성공적으로 도달하는지 확인합니다. LangSmith는 유효하게 서명된 전달을 수락하면 HTTP 202를 반환합니다.

웹훅 응답이 성공했다는 것만으로 이벤트가 Engine 이슈와 일치했음이 입증되지는 않습니다. [연결 확인하기](https://docs.langchain.com/langsmith/engine-repositories#verify-the-connection)의 병합 확인을 완료하세요.

### 설정 문제 해결하기

| 증상 | 확인할 사항 |
| --- | --- |
| **GitHub is not configured** | App ID, Client ID, 클라이언트 시크릿, 개인 키, 상태 시크릿, App의 공개 링크가 설정되어 있는지 확인하세요. GitHub URL 형식을 확인하고 롤아웃을 완료하세요. 이 알림은 누락된 구성을 식별할 뿐 자격 증명이 유효한지는 테스트하지 않습니다. |
| 인가 후 GitHub를 일시적으로 사용할 수 없음 | 클라이언트 시크릿과 개인 키가 구성된 App ID 및 Client ID에 속하는지 확인하세요. GitHub 연결과 인증서 신뢰를 확인한 다음 **Connect GitHub**을 다시 시작하세요. |
| GitHub 인가가 잘못된 인스턴스에서 열림 | 공유 구성의 `ENGINE_GITHUB_WEB_BASE_URL`을 확인하고 충돌하는 구성 요소 재정의를 제거하세요. |
| 콜백이 HTML이나 404를 반환함 | `/api-host` 라우트, LangSmith 기본 경로, 정확한 인가 콜백 URL을 확인하세요. |
| 설치 후 LangSmith로 돌아오지 않음 | **Request user authorization (OAuth) during installation**을 활성화하세요. 정확한 인가 콜백 URL을 확인하고 Client ID와 클라이언트 시크릿이 이 App에 속하는지 확인하세요. 그런 다음 LangSmith에서 **Connect GitHub**을 다시 시작하세요. |
| 저장소는 나타나지만 복제나 푸시가 실패함 | 샌드박스 호스트의 DNS, 라우팅, 사설 IP 설정, 인증서 신뢰, GitHub IP/푸시 정책을 확인하세요. |
| 푸시에 성공한 뒤 PR 생성이 실패함 | **Pull requests: Read and write**, 초안 PR 사용 가능 여부, 선택한 기본 브랜치를 확인하세요. |
| 코딩 에이전트에 GitHub를 연결할 때 **GitHub App is not configured**와 함께 실패함 | `platformBackend`가 `commonEnv`나 `platformBackend.deployment.extraEnv`를 통해 `ENGINE_GITHUB_APP_ID`, `ENGINE_GITHUB_APP_PRIVATE_KEY`, `ENGINE_GITHUB_APP_WEBHOOK_SECRET`을 받는지 확인하세요. [Helm 값 설정하기](#set-helm-values)를 참고하세요. 플랫폼 백엔드에 이 값이 없어도 Engine은 동작할 수 있습니다. |
| 병합해도 이슈가 완료되지 않음 | **Pull request** 이벤트 구독, 웹훅 연결 가능 여부, 일치하는 웹훅 시크릿, **Recent deliveries**를 확인하세요. 원인을 바로잡은 뒤 실패한 이벤트를 다시 전달하세요. |

GitHub가 웹훅을 전달할 수 없어도 저장소 읽기, 수정, PR 생성은 동작할 수 있습니다. 웹훅 기반 PR 연결과 병합 후 자동 이슈 완료는 동작하지 않습니다. 전달을 복구하고 GitHub의 App 설정에서 놓친 이벤트를 다시 전달하세요.

외부 코딩 어시스턴트로 만든 PR에서는 PR 설명에 **Copy Fix Context**의 이슈 참조를 유지하세요. Engine은 이 참조로 PR을 이슈에 연결합니다.

조직이나 저장소가 보이지 않으면 [저장소 선택 문제 해결하기](https://docs.langchain.com/langsmith/engine-repositories#troubleshoot-repository-selection)를 참고하세요.

도움을 요청할 때는 LangSmith와 Helm 차트 버전, GitHub 환경과 해당하는 경우 GHES 버전, App 소유 유형, 실패하는 단계를 포함하세요. 개인 키, 클라이언트 시크릿, 웹훅 시크릿, 액세스 토큰은 포함하지 마세요.

### 구성 변경 또는 교체하기

개인 키를 교체하려면 GitHub에서 새 키를 추가하고, 배포 Secret을 업데이트하고, 영향을 받는 워크로드를 다시 시작하세요. 이전 키를 제거하기 전에 연결을 검증하세요. GitHub가 여러 클라이언트 시크릿을 지원하는 경우에도 같은 중첩 방식을 따르세요.

웹훅 시크릿을 교체할 때는 GitHub와 LangSmith의 값을 맞춰 변경하세요. 값이 일치하지 않는 동안의 전달은 서명 확인에 실패합니다. 양쪽이 새 시크릿을 사용하게 된 뒤 **Recent deliveries**를 검토하고 실패한 이벤트를 다시 전달하세요.

App을 교체하려면 새 App을 설치하고 영향을 받는 LangSmith 워크스페이스를 다시 연결해야 합니다. 저장소 접근이 복구될 때까지의 중단을 계획하세요. App 소유권을 이전하면 설치할 수 있는 위치와 공개 링크도 바뀔 수 있으므로 변경하기 전에 GitHub의 이전 동작을 검토하세요.

이미 연결된 배포에서 마이그레이션 절차로 `ENGINE_GITHUB_WEB_BASE_URL`을 변경하지 마세요. URL을 변경해도 저장소 연결이나 기존 PR 참조는 마이그레이션되지 않습니다. GitHub 인스턴스를 전환하기 전에 LangChain 지원팀과 함께 마이그레이션을 계획하세요.

## 함께 보기

- [Engine을 저장소에 연결하기](https://docs.langchain.com/langsmith/engine-repositories): GitHub App을 구성한 뒤 저장소를 연결합니다.
- [셀프 호스팅 LangSmith의 Engine](engine-self-hosted.md): Engine을 설치하고 모델 실행 방식을 선택합니다.
- [BYOC의 Engine](https://docs.langchain.com/langsmith/engine-byoc): 데이터 플레인에 Engine을 설정합니다.
- [Engine 보안](https://docs.langchain.com/langsmith/engine-security): Engine이 데이터와 저장소 접근을 처리하는 방식.
