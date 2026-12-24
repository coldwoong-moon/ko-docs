<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/git-sync-setup/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Git Sync 설정하기

!!! note

    Git Sync 기능은 계속 발전하고 있습니다. 지원이 필요하거나 문제를 발견하면 [Grafana에 문의](https://grafana.com/help/)하여 이 기능을 개선하는 데 도움을 주세요.

Git Sync를 설정하고 Grafana 대시보드와 폴더를 GitHub 저장소와 동기화하려면 다음 단계를 따르세요.

1. [시작하기 전에](set-up-before.md)를 주의 깊게 읽습니다.
1. [UI](#set-up-git-sync-using-the-ui), [Terraform](set-up-terraform.md) 또는 [코드](set-up-code.md)로 Git Sync를 설정합니다.
1. 설정 후 [대시보드가 올바르게 동기화되었는지 확인](#check-your-dashboards-in-grafana)합니다.
1. 선택적으로 [웹훅과 이미지 렌더링으로 Git Sync를 확장](set-up-extend.md)할 수도 있습니다.

또는 Grafana의 온프레미스 파일 프로비저닝을 사용하여 폴더와 대시보드 JSON 파일을 포함해 로컬 파일 시스템에 저장된 리소스를 포함할 수 있습니다. 자세한 내용은 [온프레미스에서 리소스 프로비저닝하기](../../provision-resources/index.md)를 참고하세요.

## UI로 Git Sync 설정하기

Grafana UI에서 Git Sync를 설정하려면 다음 단계를 따르세요.

1. Grafana Admin 플래그가 설정된 계정으로 Grafana 서버에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration > General > Provisioning**을 선택하여 Git Sync 설정 화면에 접근합니다. 이미 활성 Git Sync 연결이 있으면 **Get started** 탭으로 이동합니다.
1. [제공업체를 선택](#select-your-provider)하여 새 Git Sync 설정을 시작합니다. GitHub, GitLab, Bitbucket 또는 Pure Git 중에서 선택할 수 있습니다.
1. [프로비저닝 저장소를 설정합니다](#configure-the-provisioning-repository).
1. [Grafana와 동기화할 콘텐츠를 선택합니다](#choose-what-to-synchronize).
1. [외부 스토리지와 동기화합니다](#synchronize-with-external-storage).
1. [추가 설정을 선택합니다](#choose-additional-settings).

## 제공업체 선택하기

Git Sync는 Pure Git 저장소 유형을 통해 모든 Git 제공업체에서 사용할 수 있으며, GitHub, GitHub Enterprise, GitLab, Bitbucket에는 전용 향상된 통합을 제공합니다. 자세한 내용은 [호환되는 제공업체](../usage-limits.md#compatible-providers)를 참고하세요.

계속하려면 다음 옵션 중 하나를 선택하세요.

- [GitHub](#configure-with-github)
- [GitHub Enterprise(Server 및 Cloud)](#configure-with-github-enterprise)
- [GitLab](#configure-with-gitlab)
- [Bitbucket](#configure-with-bitbucket)
- [Pure Git](#configure-with-pure-git)

### GitHub로 설정하기

퍼블릭 클라우드 GitHub용 Git Sync를 설정하려면 **개인 액세스 토큰**, **GitHub App** 또는 [**OAuth 앱**](#connect-with-an-oauth-app)으로 연결할 수 있습니다. 어떤 방법을 선택하든 다음 권한이 있는지 확인하세요.

- **Administration**: 읽기 전용 권한
    - 사용자가 설정된 브랜치에 직접 푸시할 수 있을 때 해당 브랜치의 브랜치 보호 규칙을 검증할 수 있게 합니다.
    - 향후 다른 저장소 설정을 확인하고 설정 과정을 더 원활하게 만드는 데 사용될 수 있습니다.
- **Contents**: 읽기 및 쓰기 권한
- **Metadata**: 읽기 전용 권한
- **Pull requests**: 읽기 및 쓰기 권한
- **Webhooks**: 읽기 및 쓰기 권한

각 방법을 설정하는 방법은 다음을 참고하세요.

- [새 세분화된 개인 액세스 토큰 생성하기](https://github.com/settings/personal-access-tokens/new). 저장소를 설정하려면 **Admin** 역할의 개인 액세스 토큰이 필요합니다. GitHub는 저장소 관리자에게만 **Webhooks: Read and write** 권한을 부여하므로, 관리자가 아닌 사용자가 생성한 토큰은 Git Sync가 즉시 업데이트와 풀 리퀘스트 미리 보기에 사용하는 웹훅을 관리할 수 없습니다.
- [GitHub App 생성하기](set-up-before.md#create-a-github-app)
- [OAuth 앱 생성하기](set-up-before.md#create-an-oauth-app)

#### GitHub 개인 액세스 토큰으로 연결하기

다음 필드를 입력합니다.

1. GitHub 저장소의 **Repository URL**을 텍스트 상자에 붙여 넣습니다.
1. **Personal Access Token**을 붙여 넣습니다.

**Configure repository**를 선택하여 프로비저닝 폴더를 설정합니다.

#### GitHub App으로 연결하기

GitHub용 Git Sync를 설정하고 GitHub App으로 인증하는 방법은 다음과 같습니다.

- 이미 연결된 기존 GitHub App이 있으면 **Choose an existing app**을 선택합니다.
    1. 드롭다운 메뉴에서 사용할 연결을 선택합니다.
    1. GitHub 저장소의 **Repository URL**을 텍스트 상자에 붙여 넣습니다.

- 새 GitHub App으로 연결하려면 **Connect to a new app**을 선택합니다.
    1. 다음 필드를 입력합니다.
        - 사용할 GitHub App의 ID
        - GitHub 설치 ID
        - 비공개 키
    1. GitHub 저장소의 **Repository URL**을 텍스트 상자에 붙여 넣습니다.

**Configure repository**를 선택하여 프로비저닝 폴더를 설정합니다.

### GitHub Enterprise로 설정하기

마찬가지로 **개인 액세스 토큰**, **GitHub App** 또는 [**OAuth 앱**](#connect-with-an-oauth-app)으로 GitHub Enterprise Server 또는 GitHub Enterprise Cloud에 연결할 수 있습니다. 필요한 권한에 대한 자세한 내용은 [GitHub로 설정하기](#configure-with-github)를 참고하세요.

#### GitHub 개인 액세스 토큰으로 연결하기

다음 필드를 입력합니다.

1. GitHub 저장소의 **Repository URL**을 텍스트 상자에 붙여 넣습니다.
1. **Personal Access Token**을 붙여 넣습니다.

**Configure repository**를 선택하여 프로비저닝 폴더를 설정합니다.

#### GitHub App으로 연결하기

GitHub Enterprise용 Git Sync를 설정하고 GitHub App으로 인증하는 방법은 다음과 같습니다.

- 이미 연결된 기존 GitHub App이 있으면 **Choose an existing app**을 선택합니다.
    1. 드롭다운 메뉴에서 사용할 연결을 선택합니다.
    1. GitHub 저장소의 **Repository URL**을 텍스트 상자에 붙여 넣습니다.

- 새 GitHub App으로 연결하려면 **Connect to a new app**을 선택합니다.
    1. 다음 필드를 입력합니다.
        - 사용할 GitHub App의 ID
        - GitHub 설치 ID
        - 비공개 키
        - GitHub Enterprise 인스턴스의 URL
            - GitHub Enterprise Cloud의 경우 `https://<enterprise-slug>.ghe.com`과 같은 형식입니다.
            - GitHub Enterprise Server의 경우 사용자 지정 URL입니다.
    1. GitHub 저장소의 **Repository URL**을 텍스트 상자에 붙여 넣습니다.

**Configure repository**를 선택하여 프로비저닝 폴더를 설정합니다.

### GitLab으로 설정하기

GitLab용 Git Sync를 설정하려면 GitLab 개인 액세스 토큰 또는 [OAuth 앱](#connect-with-an-oauth-app)이 필요합니다. 토큰을 생성하려면 [GitLab에 로그인](https://gitlab.com/users/sign_in)하여 다음 권한이 있는 토큰을 생성합니다.

- **Repository**: 읽기 및 쓰기 권한
- **User**: 읽기 전용 권한
- **API**: 읽기 및 쓰기 권한

**서비스 계정**의 토큰을 사용하는 경우 인증 문제를 피하려면 서비스 계정을 GitLab 프로젝트에 구성원으로 추가해야 합니다.

토큰은 연결하는 특정 프로젝트에 접근할 수 있어야 합니다. Git Sync는 동기화하기 전에 저장소의 숫자 프로젝트 ID를 확인하며, 토큰의 범위에 프로젝트가 포함되지 않으면 이 확인이 실패합니다.

토큰을 생성한 후 Grafana로 돌아가 다음 필드를 입력합니다.

1. 토큰을 **Project Access Token** 텍스트 상자에 붙여 넣습니다.
1. GitLab 저장소의 **Repository URL**을 텍스트 상자에 붙여 넣습니다.

!!! note

    토큰이 프로젝트에 대한 접근 권한을 잃거나 토큰의 범위에 프로젝트가 포함된 적이 없으면 Git Sync가 프로젝트 ID를 확인할 수 없으며 연결이 권한 거부 오류로 실패합니다. 토큰에 프로젝트 수준 접근 권한이 있는지 확인한 다음 저장소를 다시 연결하세요.

**Configure repository**를 선택하여 프로비저닝 폴더를 설정합니다.

### Bitbucket으로 설정하기

Bitbucket용 Git Sync를 설정하려면 범위가 있는 Bitbucket API 토큰 또는 [OAuth 앱](#connect-with-an-oauth-app)이 필요합니다. 토큰을 생성하려면 [Bitbucket에 로그인](https://id.atlassian.com/login?application=bitbucket)하여 다음 권한이 있는 API 토큰을 생성합니다.

- **Repositories**: 읽기 및 쓰기 권한
- **Pull requests**: 읽기 및 쓰기 권한
- **Webhooks**: 읽기, 쓰기, 삭제 권한

Grafana로 돌아가 다음 필드를 입력합니다.

1. 토큰을 **API Token** 텍스트 상자에 붙여 넣습니다.
1. Bitbucket 저장소의 **Repository URL**을 텍스트 상자에 붙여 넣습니다.

    저장소를 볼 때 브라우저 주소 표시줄에 나타나는 URL이 아니라 저장소의 Git 복제 URL을 사용하세요. 이 URL을 찾으려면 Bitbucket에서 **Clone**을 선택하고 HTTPS URL을 복사합니다. 복제 URL은 `.git`으로 끝나며 형식은 Bitbucket 배포에 따라 다릅니다.

    - Bitbucket Cloud: `https://bitbucket.org/<workspace>/<repository>.git`
    - Bitbucket Data Center 및 Server: `https://<bitbucket-host>/scm/<PROJECT>/<repository>.git`

    !!! tip

        Grafana가 저장소에 연결할 때 `ls-refs` 오류를 반환하면 브라우저 URL이 아니라 복제 URL을 입력했는지 확인하세요.

**Configure repository**를 선택하여 프로비저닝 폴더를 설정합니다.

### Pure Git으로 설정하기

다른 Git 제공업체를 사용하는 경우 Pure Git 옵션을 사용하여 개인 액세스 토큰 또는 [OAuth 앱](#connect-with-an-oauth-app)으로 연결을 설정해야 합니다.

1. 동기화할 Git 저장소의 액세스 토큰 또는 비밀번호를 **Access Token**에 붙여 넣습니다.
1. **Username**을 입력합니다. Git Sync는 이 이름을 사용하여 Git 저장소에 접근합니다.
1. Git 저장소의 **Repository URL**을 텍스트 상자에 붙여 넣습니다.

**Configure repository**를 선택하여 프로비저닝 폴더를 설정합니다.

### OAuth 앱으로 연결하기

OAuth 앱으로 GitHub, GitHub Enterprise, GitLab, Bitbucket, Pure Git 저장소를 연결할 수 있습니다. Grafana는 앱에 한 번 권한을 부여하고 그 결과로 받은 토큰을 해당 연결을 사용하는 모든 저장소에 사용합니다.

시작하기 전에 제공업체의 [OAuth 연결 유형이 활성화](set-up-before.md#enable-oauth-connection-types)되어 있는지 확인하고 [OAuth 앱을 생성](set-up-before.md#create-an-oauth-app)하세요.

OAuth 앱으로 연결하려면 인증 방법으로 **Connect with OAuth App**을 선택합니다.

- 이미 OAuth 앱 연결이 있으면 **Choose an existing app**을 선택하고 **Connection** 드롭다운 메뉴에서 연결을 선택합니다.
- 새 OAuth 앱으로 연결하려면 **Connect to a new app**을 선택합니다.
    1. 연결의 **Title**을 입력합니다.
    1. 제공업체에 맞는 필드를 입력합니다.
        - GitHub: **Client ID**와 **Client secret**
        - GitHub Enterprise: **Custom server URL**, **Client ID**, **Client secret**
        - GitLab: **Application ID**와 **Client secret**
        - Bitbucket: **Client ID**, **Workspace**, **Client secret**
        - Pure Git: **Client ID**, **Client secret**, **Authorization URL**, **Token URL**, **Scopes**. **Repository URL**도 입력합니다. 제공업체가 OAuth 토큰과 함께 특정 사용자 이름을 요구하는 경우 **Username**에 입력합니다(예: Bitbucket의 경우 `x-token-auth`).
    1. **Create and authorize**를 클릭합니다. Grafana가 새 탭에서 제공업체의 동의 페이지를 엽니다.
    1. 접근을 승인합니다.

다음으로 **Configure repository**를 선택하여 프로비저닝 폴더를 설정합니다.

토큰이 만료되거나 취소된 경우처럼 나중에 연결이 **Disconnected**로 표시되면 **Connections** 탭으로 이동하여 연결을 선택하고 **Reauthorize**를 클릭합니다.

## 프로비저닝 저장소 설정하기

연결 인증을 설정한 후 프로비저닝에 사용할 저장소의 세부 정보를 계속 입력합니다.

1. 프로비저닝에 사용할 **Branch**를 입력합니다. 기본값은 `main`입니다.
1. 선택적으로 대시보드가 저장된 하위 디렉터리의 **Path**를 추가할 수 있습니다.

**Choose what to synchronize**를 선택하여 저장소 연결을 확인하고 설정을 계속합니다.

## 동기화할 항목 선택하기

다음으로 이전 단계에서 지정한 외부 리소스를 Grafana 인스턴스와 동기화합니다. 이렇게 프로비저닝된 리소스는 인스턴스의 나머지 부분에 영향을 주지 않고 Grafana에서 프로비저닝된 폴더의 루트 또는 새 폴더에 저장할 수 있습니다.

동기화를 설정하는 방법은 다음과 같습니다.

1. 동기화된 리소스를 Grafana의 **새 폴더에 저장할지 루트 수준에 저장할지** 선택합니다. 이러한 옵션에 대한 자세한 내용은 [동기화 대상](../key-concepts.md#sync-targets)을 참고하세요. UI에는 동기화할 수 있는 사용 가능한 리소스에 대한 정보가 표시됩니다.
1. 저장소 연결의 **Display name**을 입력합니다. 이 Git Sync 연결에서 동기화된 모든 리소스는 Grafana UI에서 이 이름 아래에 나타납니다.
1. **Synchronize with external storage**를 클릭하여 계속합니다.
1. 최대 10개의 연결에 대해 이 과정을 반복할 수 있습니다.

선택적으로 관리되지 않는 리소스를 프로비저닝된 폴더로 내보낼 수 있습니다. 방법은 [외부 스토리지와 동기화하기](#synchronize-with-external-storage)를 참고하세요.

**Choose additional settings**를 선택하여 설정을 계속합니다.

## 외부 스토리지와 동기화하기

동기화를 진행하는 방법은 다음과 같습니다.

1. 알려진 제한 사항을 검토합니다.
1. 관리되지 않는 대시보드를 프로비저닝된 폴더로 마이그레이션할 수 있는 실험적 확인란 **Migrate existing resources**가 표시될 수 있습니다. 표시되지 않으면 [Grafana에서 프로비저닝되지 않은 리소스 내보내기](../add-resources/index.md)를 참고하여 기존 리소스를 마이그레이션하는 방법을 알아보세요.
1. **Begin synchronization**을 클릭하여 Git Sync 연결을 생성합니다. 프로세스가 완료되면 동기화된 리소스의 요약이 표시됩니다.

최종 설정 단계를 진행하려면 **Choose additional settings**를 클릭합니다.

## 추가 설정 선택하기

이 마지막 단계에서는 Git Sync의 추가 옵션을 설정할 수 있습니다. 완료되면 **Finish**를 클릭하여 설정을 마칩니다.

### 동기화 간격

**Sync interval (seconds)** 설정을 사용하여 Grafana 인스턴스가 Git Sync로 관리되는 폴더에서 업데이트를 자동으로 가져오는 빈도를 지정합니다. 기본값은 Grafana Cloud에서 300초, Grafana OSS/Enterprise에서 60초입니다.

### 선택적 설정

다음 선택적 설정을 선택할 수도 있습니다.

- Grafana에서 리소스를 수정할 수 없게 하려면 **Read only**를 선택합니다.
- 변경 사항을 저장할 때 풀 리퀘스트를 열지 선택하려면 **Enable pull request option when saving**을 선택합니다. 저장소가 메인 브랜치의 직접 변경을 허용하지 않으면 여전히 풀 리퀘스트가 필요할 수 있습니다.
- 설정된 브랜치에 직접 커밋을 허용하려면 **Enable push to configured branch**를 선택합니다.
- 풀 리퀘스트의 미리 보기 링크를 생성하려면 **Generate dashboards previews**를 선택합니다. 이 옵션을 사용하려면 이미지 렌더링을 사용하고 공개 접근을 활성화해야 합니다.

이러한 옵션을 결정한 후 **Webhooks**를 설정하거나 **Commit options**로 확인된 계정을 설정할 수 있습니다. 또는 커밋을 서명되지 않은 상태로 두려면 **Save**를 클릭하여 계속합니다.

### 웹훅 옵션

**Webhook options** 메뉴에서 웹훅 등록에 사용되는 자동 감지된 URL을 재정의하는 URL을 입력할 수 있습니다. 웹훅을 설정하고 관리할 적절한 권한이 있는지 확인하세요.

**Disable webhook integration**을 선택할 수도 있습니다. 선택하면 Grafana는 웹훅 이벤트를 등록하거나 수신하지 않고 대신 일정 간격으로 저장소를 폴링합니다. 공용 인터넷에서 Grafana 인스턴스에 접근할 수 없는 경우 이 옵션을 사용하세요.

Git 제공업체는 저장소에서 허용하는 웹훅 수를 제한합니다. 자세한 내용과 이러한 제한에 도달했을 때의 조치 방법은 [웹훅 제한](set-up-extend.md#webhook-limits)을 참고하세요.

### 서명된 커밋 옵션

Grafana 13.1.0부터 서명 키로 **확인된 계정을 설정**할 수 있습니다. 이를 통해 사용자가 커밋에 서명하도록 강제하여 Git 제공업체가 커밋을 *Verified*로 표시할 수 있게 합니다. Git Sync는 GPG, SSH, S/MIME 키를 지원합니다.

Grafana 13.2.0부터 기본적으로 모든 커밋은 로그인한 Grafana 사용자를 커밋 작성자로 사용합니다. 자세한 내용은 [작성자 옵션](#authoring-options)을 참고하세요.

현재 Git Sync는 다음을 지원하지 않습니다.

- 암호 구문으로 보호된 키
- 개별 계정의 확인

UI 마법사에 따라 이러한 옵션을 설정하는 데 필요한 필드를 입력하고, 자세한 내용은 아래 섹션을 참고하세요.

#### 사전 요구 사항

서명된 커밋을 구현하려면 Git 제공업체에서 전용 확인 계정을 설정해야 합니다. 확인을 설정하려면 계정의 서명 키, 이름, 이메일이 필요합니다.

Git 인증용 키를 생성하는 방법에 대한 자세한 내용은 공식 문서를 참고하세요.

- GitHub: [커밋 서명 확인 관리하기](https://docs.github.com/en/authentication/managing-commit-signature-verification)
- GitLab: [서명된 커밋](https://docs.gitlab.com/user/project/repository/signed_commits/)
- Bitbucket: [코드 접근 제어하기](https://confluence.atlassian.com/bitbucketserver/controlling-access-to-code-776639770.html)

#### 예제: SSH 키로 커밋에 서명하기

SSH 키를 사용하여 서명된 커밋을 강제하려면 다음 단계를 따르세요.

1. **Commit options (advanced)** 메뉴를 엽니다.
1. **Commit signing** 아래에서 **SSH**를 선택합니다.
1. 다음 필드를 입력합니다.
    - 확인할 계정의 **비공개 키**
    - Git 제공업체에 표시할 서명자의 **이름**
    - 서명 키의 이메일 주소와 일치해야 하는 서명자의 **이메일 주소**
1. **Save**를 클릭합니다.

키 설정을 완료하면 사용자가 프로비저닝된 폴더에 만드는 모든 커밋이 **Verified**로 나타납니다.

### 작성자 옵션

Grafana 13.2.0부터 커밋에 **작성자 정보를 포함**할 수 있습니다.

#### 서명되지 않은 커밋의 작성자

커밋 서명을 활성화하지 않는 경우 다음과 같습니다.

- 작성자 재정의를 추가하면 모든 커밋의 `author`는 설정된 재정의 값이 됩니다.
- 작성자 재정의를 선택하지 않으면 로그인한 Grafana 사용자의 이름과 이메일이 커밋 작성자로 사용됩니다.

#### 서명된 커밋의 작성자

커밋 서명을 활성화하는 경우 다음과 같습니다.

- 서명자를 커밋 작성자로 활성화하면 Git Sync는 모든 커밋의 작성자로 서명자의 이름과 이메일을 사용합니다.
- 서명자를 커밋 작성자로 활성화하지 않으면 로그인한 Grafana 사용자의 이름과 이메일이 커밋 `author`로 사용되고, `committer`는 설정된 서명자가 됩니다.

## Grafana에서 대시보드 확인하기

동기화된 대시보드를 지정한 위치에서 사용할 수 있는지 확인합니다.

1. **Dashboards**로 이동합니다.
1. **Name** 열에서 대시보드 이름을 찾습니다.

이제 리소스가 동기화되었으므로 이름을 사용자 지정하고, 브랜치를 변경하고, 풀 리퀘스트(PR)를 생성할 수 있습니다. 자세한 내용은 [Git Sync로 프로비저닝된 저장소 관리하기](../use-git-sync.md)를 참고하세요.

## 동기화된 리소스 업데이트 또는 삭제하기

설정을 완료한 후 저장소 설정을 업데이트하거나 삭제하는 방법은 다음과 같습니다.

1. Grafana Admin 플래그가 설정된 계정으로 Grafana 서버에 로그인합니다.
1. **Administration > General > Provisioning**을 선택합니다.
1. **Repositories** 탭으로 이동하여 수정할 저장소를 찾습니다.
1. **Settings**를 선택하여 **Configure repository** 화면에 접근합니다.

- 설정을 수정하려면 원하는 설정을 업데이트하고 **Save**를 선택합니다.
- 저장소를 삭제하려면 **Delete**를 클릭합니다. 동기화된 리소스를 유지하거나 삭제할 수 있습니다.

## 다음 단계

버전 관리를 통해 Grafana 대시보드를 관리하도록 Git Sync를 성공적으로 설정했습니다. 이제 대시보드가 GitHub 저장소와 동기화되어 협업 개발과 변경 추적이 가능합니다.

Git Sync 사용에 대해 더 알아보려면 다음 문서를 참고하세요.

- [즉시 가져오기와 풀 리퀘스트의 대시보드 미리 보기 설정하기](set-up-extend.md)
- [Git Sync로 프로비저닝된 저장소 다루기](../use-git-sync.md)
- [프로비저닝된 대시보드 다루기](../provisioned-dashboards.md)
- [동기화된 폴더에 기존 리소스 추가하기](../add-resources/index.md)
- [Git Sync 배포 시나리오](../scenarios/index.md)
