<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/git-sync-setup/set-up-code/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 코드로 Git Sync 설정하기

Grafana CLI인 `gcx`를 사용하여 Git Sync를 설정할 수도 있습니다. Git Sync 설정은 사용자 지정 리소스 정의(CRD)를 사용하여 코드로 관리되므로 필요한 리소스를 YAML 파일로 생성하고 `gcx`로 Grafana에 푸시할 수 있습니다. 이 방식을 사용하면 Grafana UI를 사용하는 대신 자동화된 GitOps 스타일 워크플로로 Git Sync 설정을 관리할 수 있습니다.

자세한 내용은 다음 문서를 참고하세요.

- [Repository 리소스](../key-concepts.md#git-sync-repository-resource) 및 [Connection 리소스](../key-concepts.md#git-sync-repository-resource) 개요
- [대시보드 CRD 형식](../add-resources/dashboards-migrate.md)
- [Grafana CLI 문서](../../../ai-tools/grafana-cli/index.md)

Git 저장소 대신 로컬 파일 시스템에서 리소스를 코드로 프로비저닝하려면 [코드로 파일 프로비저닝 설정하기](../../provision-resources/file-path-setup.md#set-up-file-provisioning-as-code)를 참고하세요.

## Grafana CLI를 사용하여 코드로 Git Sync 설정하기

`gcx`를 사용하여 코드로 Git Sync를 설정하려면 다음 단계를 따르세요.

1. [시작하기 전에](#before-you-begin)를 읽습니다.
1. [연결 리소스를 생성합니다](#create-the-connection-resource).
1. [저장소 리소스를 생성합니다](#create-the-repository-resource).
1. [리소스를 Grafana에 푸시합니다](#push-the-resources-to-grafana).
1. [저장소 리소스를 관리합니다](#manage-repository-resources).
1. [설정을 확인합니다](#verify-setup).

## 시작하기 전에

다음 내용을 이해하세요.

- Git Sync [사용량 및 성능 제한](../usage-limits.md)
- Git Sync를 사용하는 데 [필요한 리소스(연결 및 저장소)](../key-concepts.md)

## 연결 리소스 생성하기

연결은 Grafana와 외부 Git 제공업체 간의 인증 구성으로, 개인 액세스 토큰이나 정적 토큰으로 인증하지 않는 경우에 필요합니다.

### GitHub App 연결 리소스 생성하기

GitHub App으로 Git Sync를 연결하는 경우 Git Sync 연결 설정을 정의하는 `connection.yaml` 파일을 생성합니다.

```yaml
apiVersion: provisioning.grafana.app/v0alpha1
kind: Connection
metadata:
  name: '<GITHUB_CONNECTION_NAME>'
  namespace: default
spec:
  title: '<REPOSITORY_TITLE>'
  type: github
  url: https://github.com
  github:
    appID: '<GITHUB_APP_ID>'
    installationID: '<GITHUB_INSTALL_ID>'
secure:
  privateKey:
    create: '<GITHUB_PRIVATE_KEY>'
```

GitHub App이 GitHub Enterprise Server에 설치되어 있으면 유형을 `githubEnterprise`로 설정하고 대신 `githubEnterprise` 블록을 사용합니다.

```yaml
apiVersion: provisioning.grafana.app/v0alpha1
kind: Connection
metadata:
  name: '<GITHUB_CONNECTION_NAME>'
  namespace: default
spec:
  title: '<REPOSITORY_TITLE>'
  type: githubEnterprise
  githubEnterprise:
    appID: '<GITHUB_APP_ID>'
    installationID: '<GITHUB_INSTALL_ID>'
    serverUrl: '<GITHUB_ENTERPRISE_SERVER_URL>'
secure:
  privateKey:
    create: '<GITHUB_PRIVATE_KEY>'
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<GITHUB_CONNECTION_NAME>`_: GitHub 연결의 이름입니다.
- _`<REPOSITORY_TITLE>`_: Grafana UI에 표시되는 사람이 읽을 수 있는 이름입니다.
- _`<GITHUB_APP_ID>`_: GitHub App 고유 식별자입니다.
- _`<GITHUB_INSTALL_ID>`_: GitHub App 설치 ID입니다.
- _`<GITHUB_PRIVATE_KEY>`_: base64로 인코딩된 GitHub App 비공개 키입니다.
- _`<GITHUB_ENTERPRISE_SERVER_URL>`_: GitHub Enterprise Server 인스턴스의 URL입니다(예: `https://ghes.example.com`).

### OAuth 앱 연결 리소스 생성하기

[OAuth 앱](set-up-before.md#create-an-oauth-app)으로 Git Sync를 연결하는 경우 앱의 클라이언트 ID와 시크릿, 제공업체에 맞는 필드가 있는 `connection.yaml` 파일을 생성합니다.

```yaml
apiVersion: provisioning.grafana.app/v0alpha1
kind: Connection
metadata:
  name: '<OAUTH_CONNECTION_NAME>'
  namespace: default
spec:
  title: '<CONNECTION_TITLE>'
  type: '<CONNECTION_TYPE>' # githubOAuth, githubEnterpriseOAuth, gitlabOAuth, bitbucketOAuth, or gitOAuth
  oauth:
    clientID: '<CLIENT_ID>'
  # GitHub Enterprise only:
  githubEnterpriseOAuth:
    serverUrl: '<GITHUB_ENTERPRISE_SERVER_URL>'
  # Bitbucket only:
  bitbucket:
    workspace: '<BITBUCKET_WORKSPACE>'
  # Pure Git only:
  gitOAuth:
    authURL: '<AUTHORIZATION_URL>'
    tokenURL: '<TOKEN_URL>'
    scopes:
      - '<SCOPE>'
secure:
  clientSecret:
    create: '<CLIENT_SECRET>'
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<OAUTH_CONNECTION_NAME>`_: OAuth 앱 연결의 이름입니다.
- _`<CONNECTION_TITLE>`_: Grafana UI에 표시되는 사람이 읽을 수 있는 이름입니다.
- _`<CONNECTION_TYPE>`_: 제공업체의 OAuth 연결 유형입니다.
- _`<CLIENT_ID>`_: OAuth 앱의 클라이언트 ID입니다.
- _`<CLIENT_SECRET>`_: OAuth 앱의 클라이언트 시크릿입니다.
- _`<GITHUB_ENTERPRISE_SERVER_URL>`_: GitHub Enterprise 인스턴스의 URL입니다.
- _`<BITBUCKET_WORKSPACE>`_: OAuth 컨슈머가 속한 워크스페이스입니다.
- _`<AUTHORIZATION_URL>`_, _`<TOKEN_URL>`_, _`<SCOPE>`_: Git 제공업체의 OAuth 엔드포인트와 저장소에 대한 읽기 및 쓰기 권한을 부여하는 범위입니다.

OAuth 앱 연결에는 사용자가 브라우저에서 접근을 승인해야 합니다. 연결을 푸시한 후 권한을 부여할 때까지 **Disconnected**로 표시됩니다.

1. **Administration > General > Provisioning**을 선택하고 **Connections** 탭으로 이동합니다.
1. 연결을 선택하고 **Reauthorize**를 클릭합니다.
1. 열리는 제공업체 탭에서 접근을 승인합니다.

## 저장소 리소스 생성하기

저장소 리소스는 Git Sync를 통한 저장소 그룹과 Grafana 인스턴스 간의 연결을 정의하는 Grafana 설정 객체입니다. Git 제공업체와 인증 방법에 따라 개인 액세스 토큰 정보 또는 연결 이름을 추가하세요.

Git Sync 설정을 정의하는 `repository.yaml` 파일을 생성합니다.

```yaml
apiVersion: provisioning.grafana.app/v0alpha1
kind: Repository
metadata:
  name: '<REPOSITORY_NAME>'
spec:
  sync:
    enabled: true
    intervalSeconds: 60
    target: '<YOUR_TARGET'>
  workflows:
    - write
    - branch
  title: '<REPOSITORY_TITLE>'

# Git Sync for GitHub:
spec:
  type: github
  github:
    url: '<GIT_REPO_URL>'
    branch: '<BRANCH>'
    path: grafana/
  # GitHub App or OAuth App connection only:
  connection:
    name: '<GITHUB_CONNECTION_NAME>'
# GitHub Personal Access Token only:
secure:
  token: { create: 'GIT_PAT' }

# Git Sync for GitHub Enterprise:
spec:
  type: githubEnterprise
  githubEnterprise:
    url: '<GIT_REPO_URL>'
    branch: '<BRANCH>'
    path: grafana/
  # GitHub Enterprise App connection only:
  connection:
    name: '<GITHUB_ENTERPRISE_CONNECTION_NAME>'
# GitHub Personal Access Token only:
secure:
  token: { create: 'GIT_PAT' }

# GitLab Personal Access Token only:
spec:
  type: gitlab
  gitlab:
    url: '<GIT_REPO_URL>'
    branch: '<BRANCH>'
secure:
  token: { create: 'GIT_PAT' }

# Bitbucket Personal Access Token only:
spec:
  type: bitbucket
  bitbucket:
    url: '<GIT_REPO_URL>'
    branch: '<BRANCH>'
    tokenUser: tokenuser
secure:
  token: { create: 'GIT_PAT' }

# Pure Git only:
spec:
  type: git
  git:
    url: '<GIT_REPO_URL>'
    branch: '<BRANCH>'
    path: 'grafana/'
    tokenUser: tokenuser
secure:
  token: { create: 'GIT_PAT' }
```

OAuth 앱 연결을 사용하려면 `secure.token` 대신 `spec.connection.name`을 설정하세요. 저장소 유형은 연결 유형과 일치해야 합니다. `github`에는 `githubOAuth`, `githubEnterprise`에는 `githubEnterpriseOAuth`, `gitlab`에는 `gitlabOAuth`, `bitbucket`에는 `bitbucketOAuth`, `git`에는 `gitOAuth`를 사용합니다.

자리 표시자를 자신의 값으로 바꿉니다.

- _`<YOUR_TARGET>`_: Git Sync는 두 가지 동기화 대상을 지원합니다. `folder`(기본값)는 저장소 이름을 딴 폴더를 생성하고 동기화된 리소스를 그 안에 배치하며, `folderless`는 래퍼 폴더를 생성하지 않고 동기화된 리소스를 최상위 수준에 배치합니다. 자세한 내용은 [동기화 대상](../key-concepts.md#sync-targets)을 참고하세요.
- _`<REPOSITORY_NAME>`_: 이 저장소 리소스의 고유 식별자입니다.
- _`<REPOSITORY_TITLE>`_: Grafana UI에 표시되는 사람이 읽을 수 있는 이름입니다.
- _`<GIT_REPO_URL>`_: GitHub 저장소 URL입니다.
- _`<BRANCH>`_: 동기화할 브랜치입니다.
- _`<GITHUB_CONNECTION_NAME>`_: GitHub 연결의 이름입니다.
- _`<GITHUB_ENTERPRISE_CONNECTION_NAME>`_: GitHub Enterprise 연결의 이름입니다.
- _`<GIT_PAT>`_: Git 제공업체의 개인 액세스 토큰입니다.

## 설정 매개변수

연결 및 저장소 리소스에 다음 설정 매개변수를 사용할 수 있습니다.

`secure` 아래의 값은 암호화되어 저장되며 생성한 후에는 다시 읽을 수 없습니다.

### 연결 매개변수

| 필드 | 설명 |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metadata.name` | 이 연결 리소스의 고유 식별자. 저장소는 이 이름으로 연결을 참조함 |
| `spec.title` | Grafana UI에 표시되는 사람이 읽을 수 있는 이름 |
| `spec.description` | 연결의 설명 |
| `spec.type` | 연결 유형: `github`, `githubEnterprise`, `githubOAuth`, `githubEnterpriseOAuth`, `gitlabOAuth`, `bitbucketOAuth` 또는 `gitOAuth` |
| `spec.url` | Git 제공업체의 URL(예: `https://github.com`) |
| `spec.github.appID` | GitHub App ID. `github` 유형에만 사용 |
| `spec.github.installationID` | GitHub App 설치 ID. `github` 유형에만 사용 |
| `spec.githubEnterprise.appID` | GitHub App ID. `githubEnterprise` 유형에만 사용 |
| `spec.githubEnterprise.installationID` | GitHub App 설치 ID. `githubEnterprise` 유형에만 사용 |
| `spec.githubEnterprise.serverUrl` | GitHub Enterprise Server 인스턴스의 URL(예: `https://ghes.example.com`). `githubEnterprise` 유형에만 사용 |
| `spec.oauth.clientID` | OAuth 앱의 클라이언트 ID. 모든 OAuth 연결 유형에 필수 |
| `spec.githubEnterpriseOAuth.serverUrl` | GitHub Enterprise Server 인스턴스의 URL. `githubEnterpriseOAuth` 유형에만 사용 |
| `spec.bitbucket.workspace` | OAuth 컨슈머가 속한 워크스페이스. `bitbucketOAuth` 유형에만 사용 |
| `spec.gitOAuth.authURL` | Git 제공업체의 OAuth 권한 부여 엔드포인트(예: `https://gitlab.example.com/oauth/authorize`). `gitOAuth` 유형에만 사용 |
| `spec.gitOAuth.tokenURL` | Git 제공업체의 OAuth 토큰 엔드포인트(예: `https://gitlab.example.com/oauth/token`). `gitOAuth` 유형에만 사용 |
| `spec.gitOAuth.scopes` | 요청할 OAuth 범위. 범위는 저장소에 대한 읽기 및 쓰기 권한을 부여해야 함. `gitOAuth` 유형에만 사용 |
| `spec.webhook.disabled` | 이 연결의 웹훅 비활성화(true/false). `true`이면 GitHub App에 `webhooks:write` 권한이 필요하지 않으며 Grafana가 웹훅 이벤트를 등록하거나 수신하지 않음. 공용 인터넷에서 Grafana에 접근할 수 없는 경우 사용 |
| `secure.privateKey.create` | base64로 인코딩된 GitHub App의 비공개 키. `github` 및 `githubEnterprise` 유형에만 사용 |
| `secure.clientSecret.create` | OAuth 앱의 클라이언트 시크릿. 모든 OAuth 연결 유형에 필수 |

### 저장소 매개변수

다음 표에서 `<TYPE>`을 `spec.type`에 설정된 저장소 유형으로 바꿉니다. 예를 들어 GitLab 저장소에는 `spec.gitlab.url`을 사용합니다.

| 필드 | 설명 |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metadata.name` | 이 저장소 리소스의 고유 식별자 |
| `spec.title` | Grafana UI에 표시되는 사람이 읽을 수 있는 이름 |
| `spec.description` | 저장소의 설명 |
| `spec.type` | 저장소 유형: `github`, `githubEnterprise`, `gitlab`, `bitbucket` 또는 `git` |
| `spec.<TYPE>.url` | 저장소 URL(예: `https://github.com/example/test`) |
| `spec.<TYPE>.branch` | 동기화할 브랜치 |
| `spec.<TYPE>.path` | 저장소에서 Grafana 리소스가 있는 디렉터리 경로(예: `grafana/`). Grafana는 이 경로 밖의 모든 항목을 무시함 |
| `spec.githubEnterprise.serverUrl` | GitHub Enterprise Server 인스턴스의 URL(예: `https://ghes.example.com`) |
| `spec.bitbucket.tokenUser` | 개인 액세스 토큰을 소유한 사용자 |
| `spec.bitbucket.email` | Bitbucket REST API에 인증하는 데 사용하는 Atlassian 계정 이메일. 웹훅을 활성화하는 데 필수 |
| `spec.git.tokenUser` | 개인 액세스 토큰을 소유한 사용자 |
| `spec.github.generateDashboardPreviews` | 풀 리퀘스트에 대시보드 미리 보기 이미지 생성(true/false). `github` 유형에만 사용. 다른 유형에는 `spec.pullRequest.generateDashboardPreviews`를 사용 |
| `spec.connection.name` | 인증에 사용하는 연결 리소스의 이름. GitHub App 또는 OAuth 앱으로 연결할 때 `secure.token` 대신 사용 |
| `spec.sync.enabled` | 동기화 활성화(true/false) |
| `spec.sync.intervalSeconds` | 초 단위 동기화 간격. 값이 시스템 최솟값보다 작으면 Grafana는 대신 시스템 최솟값을 사용함 |
| `spec.sync.target` | 동기화된 리소스를 배치할 위치(`folder` 또는 `folderless`) |
| `spec.workflows` | 활성화된 워크플로: `write`(직접 커밋), `branch`(PR). 순서에 따라 우선하는 워크플로가 정해짐. 비어 있으면 저장소는 읽기 전용 |
| `spec.commit.singleResourceMessageTemplate` | 대시보드 저장, 이동, 삭제 같은 Grafana UI의 단일 리소스 작업에 대한 커밋 메시지 템플릿. `{{action}}`, `{{resourceKind}}`, `{{resourceID}}`, `{{title}}`, `{{userName}}`, `{{userLogin}}`, `{{userEmail}}`을 지원함. 비어 있으면 Grafana는 `Save dashboard: <TITLE>` 같은 기본 메시지를 사용함 |
| `spec.commit.enforceTemplate` | 저장 서랍의 주석 필드를 커밋 메시지 템플릿으로 미리 채우고 읽기 전용으로 설정(true/false) |
| `spec.commit.authorName` | 변경한 사용자 대신 커밋 작성자로 사용할 이름. `spec.commit.signingMethod`가 설정되지 않은 경우에만 유효함 |
| `spec.commit.authorEmail` | 변경한 사용자 대신 커밋 작성자로 사용할 이메일. `spec.commit.signingMethod`가 설정되지 않은 경우에만 유효함 |
| `spec.commit.signingMethod` | `secure.commitSigningKey`의 키로 커밋에 서명하는 데 사용하는 방법: `gpg`, `ssh` 또는 `smime`. 비어 있으면 커밋에 서명하지 않음 |
| `spec.commit.signerName` | 커밋 서명자의 이름. Git 제공업체가 커밋을 확인된 것으로 표시하려면 서명 키의 ID와 일치해야 함. 기본값은 `Grafana` |
| `spec.commit.signerEmail` | 커밋 서명자의 이메일. 서명 키의 ID와 일치해야 하며, 해당 공개 키가 등록된 계정의 확인된 이메일이어야 함. 기본값은 `noreply@grafana.com` |
| `spec.commit.signerIsAuthor` | 서명자 ID(`signerName` 및 `signerEmail`)를 커밋 작성자로 사용(true/false) |
| `spec.commit.smimeCertificate` | 서명 키와 쌍을 이루는 PEM으로 인코딩된 X.509 인증서. `spec.commit.signingMethod`가 `smime`인 경우에만 사용됨 |
| `spec.branch.nameTemplate` | `branch` 워크플로로 생성되는 브랜치 이름의 템플릿. `{{action}}`, `{{resourceKind}}`, `{{title}}`, `{{userLogin}}`, 그리고 임의의 6자 문자열인 `{{random}}`을 지원함. Grafana는 결과를 최대 100자의 유효한 브랜치 이름으로 변환함 |
| `spec.branch.enforceTemplate` | 저장 서랍의 브랜치 이름 필드를 읽기 전용으로 설정(true/false) |
| `spec.pullRequest.titleTemplate` | 풀 리퀘스트 제목의 템플릿. `spec.branch.nameTemplate`과 같은 변수를 지원함. 비어 있으면 Grafana는 커밋 메시지의 첫 번째 줄을 사용함 |
| `spec.pullRequest.enforceTemplate` | 저장 서랍의 풀 리퀘스트 제목 필드를 읽기 전용으로 설정(true/false) |
| `spec.pullRequest.generateDashboardPreviews` | 풀 리퀘스트에 대시보드 미리 보기 이미지 생성(true/false). `github`를 제외한 모든 유형에 사용 |
| `spec.webhook.baseUrl` | Git 제공업체에 웹훅을 등록하는 데 사용하는 Grafana 인스턴스의 기본 URL(예: `https://grafana.example.com`). 자동 감지된 Grafana 공개 URL을 재정의함 |
| `spec.webhook.disabled` | 이 저장소의 웹훅 비활성화(true/false). `true`이면 Grafana는 대신 동기화 간격으로 저장소를 폴링함. 공용 인터넷에서 Grafana에 접근할 수 없는 경우 사용 |
| `secure.token.create` | Git 제공업체의 개인 액세스 토큰. `spec.connection.name`을 사용하는 경우 필요하지 않음 |
| `secure.commitSigningKey.create` | Grafana가 저장소에 쓰는 커밋에 서명하는 데 사용하는 비공개 키. 형식은 `spec.commit.signingMethod`에 따라 다름 |

## 리소스를 Grafana에 푸시하기

리소스를 푸시하기 전에 Grafana 인스턴스 세부 정보로 `gcx`를 설정합니다. 설정 지침은 [Grafana CLI 문서](../../../ai-tools/grafana-cli/index.md)를 참고하세요.

다음으로 (필요한 경우) 연결 설정 파일과 저장소 설정 파일을 푸시합니다.

```sh
gcx resources push --path <DIRECTORY>
```

`--path` 매개변수는 `repository.yaml` 파일과 `connection.yaml` 파일이 있는 디렉터리를 가리켜야 합니다.

푸시한 후 Grafana는 다음을 수행합니다.

1. 필요한 리소스(저장소, 그리고 GitHub App 또는 OAuth의 경우 연결)를 생성합니다.
1. GitHub 저장소에 연결합니다.
1. 지정된 경로에서 대시보드를 가져옵니다.
1. 설정된 간격으로 동기화를 시작합니다.

## 저장소 리소스 관리하기

### 저장소 나열하기

모든 저장소를 나열하려면 다음을 실행합니다.

```sh
gcx resources get repositories
```

### 저장소 세부 정보 가져오기

특정 저장소의 세부 정보를 가져오려면 다음을 실행합니다.

```sh
gcx resources get repository/<REPOSITORY_NAME>
gcx resources get repository/<REPOSITORY_NAME> -o json
gcx resources get repository/<REPOSITORY_NAME> -o yaml
```

### 저장소 업데이트하기

저장소를 업데이트하려면 다음을 실행합니다.

```sh
gcx resources edit repository/<REPOSITORY_NAME>
```

### 저장소 삭제하기

저장소를 삭제하려면 다음을 실행합니다.

```sh
gcx resources delete repository/<REPOSITORY_NAME>
```

## 설정 확인하기

Git Sync가 작동하는지 확인합니다.

```sh
# List repositories
gcx resources get repositories

# Check Grafana UI
# Navigate to: Administration → Provisioning → Git Sync
```
