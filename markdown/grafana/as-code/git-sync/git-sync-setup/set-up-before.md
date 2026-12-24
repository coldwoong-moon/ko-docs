<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/git-sync-setup/set-up-before/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 시작하기 전에

Git Sync 설정을 시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana 인스턴스(Cloud, OSS 또는 Enterprise)
- Grafana 조직의 관리 권한
- [Git 제공업체](../usage-limits.md#compatible-providers)
- [웹훅 또는 이미지 렌더링을 사용](set-up-extend.md)하는 경우 외부에서 접근할 수 있는 공개 인스턴스
- 선택 사항: PR에 이미지 미리 보기를 저장하기 위한 [Image Renderer 서비스](https://github.com/grafana/grafana-image-renderer)

## 필요한 기능 토글 활성화하기

`provisioning` 기능 토글은 Grafana Cloud에서 기본적으로 활성화되어 있으며, Grafana v13부터는 OSS와 Enterprise에서도 활성화되어 있습니다. 수동으로 설정할 필요가 없습니다.

기능 토글에 대한 자세한 내용은 [기능 토글 설정하기](../../../setup-grafana/configure-grafana/feature-toggles/index.md)를 참고하세요.

## Git 제공업체 활성화하기

Grafana Enterprise v12.4.0을 사용하면서 순수 Git, GitLab 또는 Bitbucket으로 Git Sync를 설정하려는 경우, 또는 Grafana OSS v12.4.0을 사용하면서 순수 Git으로 Git Sync를 설정하려는 경우 설정 파일에 이를 추가합니다.

1. Grafana 설정 파일인 `grafana.ini` 또는 `custom.ini`를 엽니다.
1. 사용 가능한 제공업체를 추가합니다.

    ```ini
    [provisioning]
    repository_types = "git|github|bitbucket|gitlab|local"
    ```

1. 파일의 변경 사항을 저장하고 Grafana를 다시 시작합니다.

## OAuth 연결 유형 활성화하기

Grafana는 기본적으로 OAuth 앱 연결 유형을 활성화합니다. 설정 파일에서 `connection_types`를 설정하는 경우 제공업체의 OAuth 앱 연결 유형을 목록에 추가합니다.

1. Grafana 설정 파일인 `grafana.ini` 또는 `custom.ini`를 엽니다.
1. 연결 유형을 추가합니다.

    ```ini
    [provisioning]
    connection_types = "github|githubOAuth|gitOAuth"
    ```

1. 파일의 변경 사항을 저장하고 Grafana를 다시 시작합니다.

사용 가능한 OAuth 연결 유형은 다음과 같습니다.

| **연결 유형** | **제공업체** | **사용 가능한 에디션** |
| ----------------------- | ----------------- | ---------------- |
| `githubOAuth` | GitHub | OSS, Enterprise |
| `gitOAuth` | Pure Git | OSS, Enterprise |
| `githubEnterpriseOAuth` | GitHub Enterprise | Enterprise |
| `gitlabOAuth` | GitLab | Enterprise |
| `bitbucketOAuth` | Bitbucket | Enterprise |

## 네트워크 연결 및 IP 허용 목록

Git Sync에는 Grafana 인스턴스와 Git 서버 간의 네트워크 연결이 필요합니다. 트래픽 패턴을 이해하면 방화벽 규칙과 허용 목록을 올바르게 설정하는 데 도움이 됩니다.

### 트래픽 유형

Git Sync는 두 가지 유형의 네트워크 트래픽을 사용합니다.

- **동기화 작업(가져오기 및 푸시)**: Grafana에서 Git 서버로
    - Hosted Grafana IP 주소에서 나가는 송신 트래픽입니다.
    - Git 서버가 이러한 IP 주소에서 들어오는 인바운드 트래픽을 허용해야 합니다.
    - Git 서버의 허용 목록에 추가할 IP 주소 목록은 [Hosted Grafana 소스 IP](https://grafana.com/docs/grafana-cloud/security-and-account-management/allow-list/#hosted-grafana)를 참고하세요.
- **웹훅(즉시 동기화)**: Git 서버에서 Grafana 스택으로
    - 스택의 공개 엔드포인트로 들어오는 인바운드 트래픽입니다.
    - Git 서버가 `*.grafana.net`에 접근할 수 있어야 합니다.
    - [웹훅을 사용](set-up-extend.md)하는 경우에만 필요합니다.

### AWS PrivateLink 및 Private Data Source Connect

Git Sync는 AWS PrivateLink 또는 Private Data Source Connect(PDC)를 통해 라우팅되지 않습니다. 대신 Git Sync는 PrivateLink 및 PDC와 독립적인 Hosted Grafana IP의 일반 공개 경로를 사용합니다. AWS PrivateLink와 PDC는 Grafana에서 비공개 데이터베이스나 데이터 소스로 가는 데이터 소스 쿼리 트래픽을 위한 별도의 터널을 제공합니다.

**데이터 소스에 AWS PrivateLink 또는 PDC를 사용하더라도 Git Sync를 사용할 수 있습니다**. 두 기능은 서로 간섭하지도 의존하지도 않습니다.

## 내부 또는 비공개 Git 서버 허용하기

!!! note

    이 설정은 Grafana v13.0.4와 Grafana v13.1.1 이상에서 사용할 수 있습니다. 자체 관리형 Grafana(OSS 및 Enterprise)에만 적용되며 Grafana Cloud에서는 설정할 수 없습니다.

`github.com`, `gitlab.com`, `bitbucket.org` 같은 공개 Git 서버는 공개 주소로 확인되므로 항상 허용됩니다. 하지만 기본적으로 Git Sync는 호스트가 루프백, 사설(RFC 1918), 링크 로컬 또는 지정되지 않은 주소로 확인되는 저장소 URL을 거부합니다. 이는 서버 측 요청 위조(SSRF)로부터 Grafana 인스턴스를 보호합니다.

내부 주소로만 접근할 수 있는 자체 호스팅 GitHub Enterprise, GitLab, Bitbucket 인스턴스처럼 비공개 네트워크의 Git 서버에 Git Sync를 연결하는 경우 해당 호스트를 `allowed_git_urls` 허용 목록에 추가합니다.

1. Grafana 설정 파일인 `grafana.ini` 또는 `custom.ini`를 엽니다.
1. 각 내부 Git 호스트를 쉼표로 구분된 목록으로 `allowed_git_urls`에 추가합니다.

    ```ini
    [provisioning]
    allowed_git_urls = git.internal.example.com, ghe.example.com:8443
    ```

1. 파일의 변경 사항을 저장하고 Grafana를 다시 시작합니다.

각 항목은 호스트 이름, `host:port`, 전체 URL(호스트만 사용됨), 리터럴 IP 주소 또는 CIDR 범위일 수 있습니다. `10.0.0.0/8` 같은 넓은 CIDR은 SSRF 보호가 차단하는 전체 사설 범위를 다시 노출하므로 가능하면 특정 호스트나 좁은 범위를 사용하세요.

허용 목록에 있는 호스트는 동기화, 가져오기(fetch), 푸시할 때마다 설정된 Git 토큰을 받으므로 **신뢰하는 호스트만 추가하세요**.

## 리소스 및 역할 권한

기본적으로 Git Sync로 프로비저닝된 폴더에는 다음 역할이 있습니다.

- Admin = Admin
- Editor = Editor
- Viewer = Viewer.

Git Sync에서 권한을 설정하는 방법에 대한 자세한 내용은 [Git Sync 권한](../permissions-grafana.md)을 참고하세요. 권한을 수정하려면 [폴더 권한 관리하기](../use-git-sync.md#manage-folder-permissions)를 참고하세요.

Grafana 역할에 대한 자세한 내용은 [역할 및 권한](../../../administration/roles-and-permissions/index.md)을 참고하세요.

## GitHub App 생성하기

GitHub App은 GitHub 기능을 확장하는 도구입니다. 세분화된 권한과 수명이 짧은 토큰을 사용하므로 접근하는 저장소를 더 잘 제어할 수 있습니다. 자세한 내용은 [GitHub Apps 공식 문서](https://docs.github.com/en/apps/overview)에서 확인하세요.

새로 생성한 GitHub App으로 인증하기로 선택했다면 다음 매개변수가 필요합니다.

- GitHub App ID
- GitHub App 비공개 키
- GitHub App 설치 ID

GitHub App을 생성하는 방법은 여러 가지가 있습니다. 다음 지침은 참고용일 뿐이므로 자세한 내용은 항상 공식 GitHub 문서를 참고하세요.

GitHub App을 생성하려면 다음 단계를 따르세요.

1. https://github.com/settings/apps 로 이동하여 **New Github App**을 클릭하거나 https://github.com/settings/apps/new 로 직접 이동합니다.
1. 다음 필드를 입력합니다.
    - Name: 고유해야 합니다.
    - Homepage URL: 예를 들어 Grafana Cloud 인스턴스 URL을 입력합니다.
1. **Webhook** 섹션까지 아래로 스크롤하여 **Active** 상자의 선택을 해제합니다.
1. **Permissions** 섹션에서 **Repository permissions**로 이동하여 다음 매개변수를 설정합니다.
    - **Administration**: 읽기 전용 권한(사용자가 설정된 브랜치에 직접 푸시할 수 있을 때 해당 브랜치의 브랜치 보호 규칙을 검증할 수 있게 하며, 향후 다른 저장소 설정을 확인하고 설정 과정을 더 원활하게 만드는 데 사용될 수 있음)
    - **Contents**: 읽기 및 쓰기 권한
    - **Metadata**: 읽기 전용 권한
    - **Pull requests**: 읽기 및 쓰기 권한
    - **Webhooks**: 읽기 및 쓰기 권한
1. 마지막으로 **Where can this GitHub App be installed?** 아래에서 **Only on this account**를 선택합니다.
1. **Create Github App**을 클릭하여 과정을 완료합니다.

앱 페이지에서 다음을 수행합니다.

1. **About** 섹션에서 **AppID**를 복사합니다.
1. 배너에서 **Generate private key**를 선택하거나 **Private Keys** 섹션까지 아래로 스크롤하여 키를 생성합니다.
1. 비공개 키가 들어 있는 PEM 파일이 컴퓨터에 다운로드됩니다.

마지막으로 앱을 설치합니다.

1. 앱 페이지의 왼쪽 위에서 **Install App**을 클릭합니다.
1. 앱을 설치할 사용자를 선택하면 저장소 선택 화면으로 이동합니다.
1. 앱을 설치할 저장소를 선택합니다.
1. **Install**을 클릭합니다.
1. 설치 페이지에서 페이지 URL https://github.com/settings/installations/installationID 의 **`installationID`**를 복사합니다.

이제 [Git Sync 설정하기](index.md)로 진행할 수 있습니다!

## OAuth 앱 생성하기

OAuth 앱을 사용하면 Grafana가 Git 제공업체에서 사용자를 대신하여 작업할 수 있습니다. 제공업체에서 앱을 생성한 다음 Grafana에서 한 번 권한을 부여합니다. Grafana는 액세스 토큰을 저장하고, 제공업체가 새로 고침 토큰을 지원하는 경우 토큰을 갱신합니다.

!!! caution

    OAuth 앱 연결은 권한을 부여한 사용자로 작동합니다. 연결을 사용하는 모든 저장소와 해당 동기화 작업을 실행할 수 있는 모든 사용자는 연결에 권한을 부여한 사용자의 액세스 토큰을 사용하게 됩니다. 토큰은 Grafana에 연결된 저장소뿐만 아니라 해당 사용자가 접근할 수 있는 모든 저장소에 접근할 수 있습니다. Grafana에서 사용자를 제거해도 토큰은 취소되지 않습니다. Git 제공업체에서 토큰을 취소하세요.

    접근을 제한하려면 동기화하는 저장소에만 접근할 수 있는 전용 계정으로 앱에 권한을 부여하세요. GitHub의 경우 설치된 저장소로 범위가 제한되는 GitHub App을 고려하세요.

OAuth 앱으로 인증하기로 선택했다면 다음 매개변수가 필요합니다.

- 앱의 클라이언트 ID
- 앱의 클라이언트 시크릿

모든 OAuth 앱에는 Grafana 콜백 URL이 필요합니다. Grafana는 설정 마법사에 이 URL을 표시하며 형식은 다음과 같습니다.

```text
<GRAFANA_URL>/admin/provisioning/connections/oauth-callback
```

*`<GRAFANA_URL>`* 값을 하위 경로를 포함한 Grafana 인스턴스의 루트 URL로 바꿉니다.

다음 지침은 참고용일 뿐입니다. 자세한 내용은 항상 Git 제공업체의 공식 문서를 참고하세요.

### GitHub 및 GitHub Enterprise

GitHub OAuth 앱을 생성하려면 다음 단계를 따르세요.

1. GitHub에서 **Settings > Developer settings > OAuth apps**로 이동하여 **New OAuth App**을 클릭합니다. GitHub Enterprise의 경우 엔터프라이즈 인스턴스에서 같은 메뉴를 사용합니다.
1. **Application name**과 **Homepage URL**을 입력합니다(예: Grafana 인스턴스 URL).
1. **Authorization callback URL**에 Grafana 콜백 URL을 붙여 넣습니다.
1. **Register application**을 클릭합니다.
1. **Client ID**를 복사한 다음 **Generate a new client secret**을 클릭하고 시크릿을 복사합니다.

앱에 권한을 부여할 때 Grafana는 `repo` 범위를 요청합니다. 자세한 내용은 [OAuth 앱 생성하기](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)를 참고하세요.

### GitLab

GitLab OAuth 애플리케이션을 생성하려면 다음 단계를 따르세요.

1. GitLab에서 사용자 또는 그룹용 애플리케이션을 생성합니다.
    - 사용자의 경우 아바타를 선택한 다음 **Edit profile > Access > Applications > Add new application**을 선택합니다.
    - 그룹의 경우 그룹으로 이동하여 **Settings > Applications**를 선택합니다.
1. **Name**을 입력하고 **Redirect URI**에 Grafana 콜백 URL을 붙여 넣습니다.
1. **Confidential**을 선택된 상태로 유지하고 `api` 범위를 선택합니다.
1. **Save application**을 클릭합니다.
1. **Application ID**와 **Secret**을 복사합니다.

자세한 내용은 [GitLab을 OAuth 2.0 인증 ID 제공업체로 설정하기](https://docs.gitlab.com/integration/oauth_provider/)를 참고하세요.

### Bitbucket

Bitbucket OAuth 컨슈머를 생성하려면 다음 단계를 따르세요.

1. Bitbucket에서 **Workspace settings > Apps and features > OAuth consumers**로 이동하여 **Add consumer**를 클릭합니다.
1. **Name**을 입력하고 **Callback URL**에 Grafana 콜백 URL을 붙여 넣습니다.
1. 다음 권한을 설정합니다.
    - **Repositories**: 읽기 및 쓰기 권한
    - **Pull requests**: 읽기 및 쓰기 권한
    - **Webhooks**: 읽기 및 쓰기 권한
1. **Save**를 클릭합니다.
1. 컨슈머 이름을 선택하여 **Key**와 **Secret**을 표시하고, 이를 복사한 다음 워크스페이스의 이름을 적어 둡니다.

자세한 내용은 [Bitbucket Cloud에서 OAuth 사용하기](https://support.atlassian.com/bitbucket-cloud/docs/use-oauth-on-bitbucket-cloud/)를 참고하세요.

### 기타 Git 제공업체

OAuth 2.0 인증 코드 흐름을 지원하는 다른 Git 제공업체의 경우 Grafana 콜백 URL을 리디렉션 URI로 사용하여 OAuth 애플리케이션을 생성합니다. 클라이언트 ID와 시크릿 외에 다음이 필요합니다.

- 제공업체의 **Authorization URL**(예: `https://git.example.com/oauth/authorize`)
- 제공업체의 **Token URL**(예: `https://git.example.com/oauth/token`)
- 저장소에 대한 읽기 및 쓰기 권한을 부여하는 **Scopes**. 제공업체의 문서를 참고하세요.

설정 파일의 `[provisioning]` 섹션에서 `allow_insecure`를 설정하지 않는 한 두 URL 모두 `https://`를 사용해야 합니다.

## 다음 단계

Git Sync의 작동 방식에 대한 자세한 내용은 다음을 참고하세요.

- [Git Sync 핵심 개념](../key-concepts.md)
- [Git Sync 지원 리소스](../index.md#supported-resources)
- [Git Sync 사용량 및 성능 제한](../usage-limits.md)
