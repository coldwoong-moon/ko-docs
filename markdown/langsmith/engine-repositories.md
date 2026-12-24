<!-- 원문: https://docs.langchain.com/langsmith/engine-repositories | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Engine을 저장소에 연결하기

에이전트의 GitHub 저장소나 GitLab 프로젝트를 LangSmith Engine에 연결해, Engine이 이슈를 조사할 때 소스 코드를 읽고 수정을 풀 리퀘스트나 머지 리퀘스트로 제안할 수 있게 합니다.

에이전트의 코드 저장소를 연결하면 [LangSmith Engine](engine.md)이 트레이스를 조사할 때 소스 코드를 읽고, GitHub에서는 풀 리퀘스트로, GitLab에서는 머지 리퀘스트로 수정을 제안할 수 있습니다. 트레이스 분석에는 연결이 선택 사항입니다. 소스 접근으로 Engine이 얻는 이점과 사용하는 권한은 [저장소를 연결하는 이유](engine.md#why-connect-a-repository)를 참고하세요.

Engine은 GitHub의 저장소와 GitLab의 프로젝트에 연결됩니다. 같은 에이전트 환경에서 둘 다 사용할 수 있습니다.

GitHub의 경우:

- **LangSmith 클라우드**: GitHub.com에서 LangChain이 관리하는 GitHub App을 사용합니다. [GitHub 저장소 연결하기](#connect-repositories)부터 시작하세요.
- **셀프 호스팅 LangSmith**: 먼저 운영자가 GitHub 인스턴스에 대한 [셀프 호스팅용 GitHub 구성](engine-self-hosted-github.md)을 완료합니다. 그런 다음 워크스페이스 사용자가 아래의 같은 저장소 연결 단계를 따릅니다.
- **BYOC**: 먼저 조직 관리자가 GitHub App을 등록하고 LangSmith UI에 저장합니다. [BYOC에서 App 구성하기](engine-self-hosted-github.md#configure-the-app-on-byoc)를 참고하세요. 그런 다음 워크스페이스 사용자가 아래의 같은 저장소 연결 단계를 따릅니다.

GitLab의 경우 워크스페이스 관리자가 워크스페이스 설정에서 GitLab 계정의 액세스 토큰을 연결합니다. GitLab은 LangSmith 클라우드, 셀프 호스팅 LangSmith, BYOC에서 사용할 수 있으며 연결 단계는 모두 같습니다. [GitLab 연결하기](#connect-gitlab)부터 시작하세요.

## GitHub

<a id="langsmith-cloud"></a>

### 저장소 연결하기

이 단계는 [LangSmith 클라우드](cloud.md)와, GitHub App이 구성된 [셀프 호스팅](self-hosted.md) 및 [BYOC](byoc.md) 배포에 적용됩니다.

에이전트 환경에서 [Engine](engine.md)을 활성화하세요. 그 환경에서 Engine을 구성하고 LangSmith 워크스페이스에 GitHub 통합을 연결할 권한이 필요합니다. 이러한 작업을 할 수 없으면 워크스페이스 관리자에게 요청하세요.

GitHub에서는 연결하려는 저장소에 App을 설치할 권한이나 기존 설치에 대한 접근 권한이 필요합니다. GitHub 조직이나 엔터프라이즈에서 관리자가 설치를 승인하도록 요구할 수 있습니다. 메시지가 표시되면 조직의 SSO 로그인을 완료하세요.

!!! note

    Enterprise Managed Users의 경우 조직 소유 저장소를 연결하세요. GitHub는 관리형 사용자의 개인 계정에 이 App을 설치하는 것을 허용하지 않습니다. GitHub.com과 `ghe.com`의 요구 사항은 [Enterprise Managed Users](engine-self-hosted-github.md#enterprise-managed-users)를 참고하세요.

수정을 사용하려면 저장소가 Engine의 브랜치와 PR을 허용해야 합니다. 수정을 테스트하기 전에 [저장소 정책](#repository-policies)을 검토하세요.

GitHub 저장소를 연결하려면 다음을 수행합니다.

1. 에이전트를 선택하고 **Engine**으로 이동합니다. 페이지 상단의 환경 전환기에서 환경을 선택한 다음 **Configure Engine** 아이콘을 클릭합니다.
2. **Code repository**에서 **Connect GitHub**를 선택합니다. 워크스페이스에 이미 연결이 있으면 대신 저장소 선택기가 나타납니다.
3. GitHub에서 LangSmith 배포에 구성된 App을 승인합니다. 코드를 소유한 조직이나 계정에 App을 설치하고 접근할 수 있는 저장소를 선택합니다. App이 이미 설치되어 있으면 LangSmith가 기존 설치를 선택하도록 요청할 수 있습니다.
4. GitHub 승인 메시지를 모두 완료하고 LangSmith로 돌아옵니다. App 승인과 설치는 별개의 단계입니다. 승인은 GitHub 계정을 식별하고, 설치는 App에 저장소 접근 권한을 부여합니다.
5. 저장소 선택기에서 계정이나 저장소 이름으로 검색해 저장소를 선택하고 **Connect repository**를 클릭합니다.
6. 저장소를 더 추가하려면 반복합니다. 저장소마다 브랜치와 하위 폴더를 따로 지정할 수 있습니다.

Engine을 처음 설정할 때 **Connect your agent's code repository**에서 저장소를 연결할 수도 있습니다.

#### 브랜치와 하위 폴더 선택하기

연결된 저장소마다 다음을 설정합니다.

- **Branch**: Engine이 읽고 수정의 기준으로 사용할 브랜치를 선택합니다. 저장소의 기본 브랜치를 사용하려면 비워 둡니다.
- **Subfolder**: 선택적으로 Engine이 저장소에서 에이전트가 들어 있는 부분에 집중하게 합니다. 이 설정은 GitHub App의 저장소 접근을 제한하지 않습니다.

Engine은 연결된 저장소에 수정 브랜치를 만들고 선택한 기준 브랜치를 대상으로 풀 리퀘스트를 엽니다. LangSmith v0.17에서는 풀 리퀘스트가 초안으로 열립니다. 평소의 GitHub 절차에 따라 풀 리퀘스트를 검토하고 병합하세요. Engine이 대신 병합하지는 않습니다.

#### 다른 조직이나 계정 연결하기

하나의 GitHub App은 여러 조직이나 계정에 각각 설치될 수 있습니다. 이러한 설치의 저장소를 같은 에이전트 환경에 연결할 수 있습니다.

저장소 선택기에서 **Install on another GitHub organization or repository...**를 선택합니다. GitHub 흐름을 완료하고 LangSmith로 돌아와 추가 저장소를 연결합니다. 셀프 호스팅 LangSmith에서는 App의 [소유권과 공개 범위](engine-self-hosted-github.md#choose-who-owns-the-app)에 따라 GitHub가 설치 대상으로 제시하는 계정이 결정됩니다.

셀프 호스팅 LangSmith에서는 연결된 모든 저장소가 같은 GitHub 인스턴스에 속해야 합니다. 다른 LangSmith 워크스페이스에 연결하려면 그 워크스페이스에서도 해당 설치를 연결해야 합니다.

#### 저장소 접근 관리하기

**Only select repositories**로 App을 설치하면 나중에 만든 저장소가 자동으로 포함되지 않습니다. 선택기에서 **Missing a repo? Manage repo access for ...** 또는 **Manage app access →**를 선택합니다. GitHub에서 저장소를 추가하고 설치 설정을 저장한 다음 선택기를 새로 고칩니다.

저장소를 제거하면 Engine이 그 에이전트 환경에서 해당 저장소를 더 이상 사용하지 않습니다. GitHub App이 제거되거나 다른 에이전트 환경에서의 접근이 없어지지는 않습니다. 저장소 접근을 취소하려면 GitHub에서 App 설치를 관리하세요.

#### 연결 확인하기

테스트 저장소와 대표적인 트레이스가 있는 에이전트 환경을 사용하세요. 셀프 호스팅 LangSmith에서는 이 테스트 중에 [웹훅 전달을 확인](engine-self-hosted-github.md#verify-webhook-delivery)하도록 운영자에게 요청하세요.

연결을 확인하려면 다음을 수행합니다.

1. Engine 분석을 실행하고 저장소의 소스 코드를 사용할 수 있는지 확인합니다.
2. 이슈에 대한 수정을 생성하고 diff를 살펴본 다음 **Open PR**을 클릭합니다. **View PR**이 예상한 GitHub 인스턴스, 저장소, 기준 브랜치의 PR을 여는지 확인합니다.
3. 테스트 PR을 검토하고 병합합니다. 해당 Engine 이슈가 완료 상태가 되는지 확인합니다.

PR을 자동으로 만들려면 **Code repository** 설정에서 **Open a pull request for every fix**를 활성화합니다. LangSmith v0.17에서는 이 설정의 이름이 **Open a draft pull request for every fix**입니다.

#### 저장소 정책

저장소는 Engine이 수정 브랜치를 푸시하도록 허용해야 합니다. LangSmith v0.17에서는 초안 PR도 지원해야 합니다. Engine은 포크 기반 기여 워크플로를 사용하지 않습니다.

Engine의 Git 커밋에는 서명이 없습니다. 수정 브랜치에 서명된 커밋을 요구하는 규칙은 푸시를 거부할 수 있습니다. 브랜치 이름 규칙, 푸시 제한, GHES pre-receive 훅도 수정을 거부할 수 있습니다. LangSmith v0.17에서 수정 브랜치는 `issues-agent/` 접두사를 사용합니다.

이러한 브랜치와 App ID에 적용되는 정책을 검토하세요. 대상 브랜치에는 평소의 검토 및 병합 요구 사항을 유지하세요. 사람이 병합할 때 대상 브랜치의 요구 사항을 충족해야 할 수도 있습니다. App을 구성한다고 해서 저장소 정책을 우회하지는 않습니다.

Engine은 Git LFS 파일 내용을 가져오거나 Git 서브모듈을 초기화하지 않습니다.

#### 저장소 선택 문제 해결하기

| 증상 | 확인할 사항 |
| --- | --- |
| GitHub가 구성되지 않았거나 GitHub가 열리기 전에 연결이 실패함 | 셀프 호스팅 LangSmith에서는 [배포 구성](engine-self-hosted-github.md#configure-langsmith)을 확인하도록 운영자에게 요청합니다. |
| 조직이 설치 대상에 없음 | GitHub 역할, 조직 승인 정책, App의 공개 범위를 확인합니다. 비공개 App은 소유 계정에만 설치할 수 있습니다. |
| 관리형 사용자 계정이 설치 대상에 없음 | 조직 소유 저장소를 사용합니다. 관리형 사용자의 개인 저장소에서는 이 통합을 사용할 수 없습니다. |
| App은 설치되었지만 LangSmith에 연결이 없음 | 관리자가 설치를 승인한 뒤이거나 GitHub에서 직접 설치한 경우에도 LangSmith에서 **Connect GitHub**를 시작합니다. 셀프 호스팅 LangSmith에서 승인이 완료되지 않으면 [설정을 확인](engine-self-hosted-github.md#troubleshoot-setup)하도록 운영자에게 요청합니다. |
| 설치나 저장소가 보이지 않음 | 승인한 GitHub 계정, App에 선택된 저장소, 설치가 이 LangSmith 워크스페이스에 연결되었는지를 확인합니다. 메시지가 표시되면 조직의 SSO 승인을 완료합니다. |
| 승인은 성공했지만 저장소를 읽을 수 없음 | App의 저장소 접근 권한을 확인합니다. 셀프 호스팅 LangSmith에서는 [GitHub API 및 샌드박스 네트워크 접근](engine-self-hosted-github.md#allow-network-access)도 확인하도록 운영자에게 요청합니다. 브라우저 로그인은 이러한 연결을 테스트하지 않습니다. |
| 수정을 푸시할 수 없음 | 서명된 커밋 요구 사항, 브랜치 제한, pre-receive 훅 등 새 수정 브랜치에 적용되는 규칙을 확인합니다. [저장소 정책](#repository-policies)을 참고하세요. |

## GitLab

Engine은 워크스페이스마다 하나의 액세스 토큰으로 GitLab에 연결됩니다. 토큰은 GitLab 계정, 보통 서비스 계정에 속하며, 그 계정의 그룹 및 프로젝트 멤버십에 따라 Engine이 읽고, 수정 브랜치를 푸시하고, 머지 리퀘스트를 열 수 있는 프로젝트가 결정됩니다. GitHub와 달리 GitLab에는 설치할 앱이 없습니다. GitLab에서 계정을 준비한 다음 그 토큰을 LangSmith에 저장합니다.

!!! note

    GitLab은 [LangSmith 클라우드](cloud.md), [셀프 호스팅 LangSmith](self-hosted.md), [BYOC](byoc.md)에서 사용할 수 있습니다. 셀프 호스팅 LangSmith에서 GitLab을 사용하려면 LangSmith Helm 차트 버전 0.18.0-rc.45 이상이 필요합니다.

### GitLab 연결하기

GitLab을 연결하려면 [워크스페이스 관리자](rbac.md#workspace-admin) 역할이나 `workspaces:manage` 권한이 있는 사용자 지정 역할이 필요합니다. 다른 워크스페이스 구성원은 연결을 보고, 연결이 접근할 수 있는 프로젝트를 Engine에 추가할 수 있습니다.

GitLab 인스턴스는 다음 요구 사항을 충족해야 합니다.

- **버전**: GitLab.com, 또는 GitLab 16.10 이상을 실행하는 자체 관리형 인스턴스. LangSmith는 GitLab의 토큰 자체 교체 API로 토큰을 갱신하는데, 이전 버전에는 이 API가 없습니다.
- **URL**: 443 포트의 HTTPS이며 경로가 없어야 합니다. `https://example.com/gitlab`처럼 상대 URL 루트 아래에 설치된 GitLab은 지원되지 않습니다.
- **네트워크 접근**: LangSmith는 인터넷으로 GitLab에 연결하며, 비공개 IP 주소로 확인되는 GitLab URL을 거부합니다. 인스턴스도 LangSmith에 웹훅을 전달할 수 있어야 합니다. BYOC에서는 이러한 요청이 고객의 데이터 플레인에서 나가고, 웹훅은 데이터 플레인의 LangSmith URL로 전달됩니다. 셀프 호스팅 LangSmith에서는 [셀프 호스팅 네트워크 접근](#self-hosted-network-access)을 참고하세요.

#### 셀프 호스팅 네트워크 접근

셀프 호스팅 LangSmith에서는 운영자가 다음 HTTPS 연결을 허용합니다.

| 소스 | 대상 | 용도 |
| --- | --- | --- |
| LangSmith 서비스와 Engine 워커 | GitLab 인스턴스 | 토큰 교체, 프로젝트 정보, 브랜치 및 diff 작업, 머지 리퀘스트 생성과 상태. |
| 샌드박스 호스트 | GitLab 인스턴스 | 프로젝트 복제와 수정 브랜치 푸시. |
| GitLab 인스턴스 | LangSmith 호스트 이름 | 머지 리퀘스트 웹훅 전달. |

자체 관리형 GitLab 인스턴스는 GitLab 관리자가 로컬 네트워크로의 요청을 허용하지 않는 한 비공개 IP 주소로 가는 웹훅을 거부합니다. GitLab 호스트 이름이 비공개 IP 주소로 확인된다면 [비공개 네트워크의 GHES](engine-self-hosted-github.md#ghes-on-a-private-network)에 나열된 환경 변수도 설정하세요. 이 변수는 GitHub뿐 아니라 모든 비공개 Git 호스트에 적용됩니다.

#### 서비스 계정 준비하기

Engine이 사용할 계정을 준비하려면 다음을 수행합니다.

1. LangSmith용 [GitLab 서비스 계정](https://docs.gitlab.com/user/profile/service_accounts/)을 만듭니다. GitLab.com에서는 최상위 그룹의 Owner가 그룹의 **Settings** > **Service accounts**에서 만듭니다. GitLab Self-Managed에서는 기본적으로 관리자가 만듭니다. 서비스 계정은 GitLab 18.11 이상의 모든 GitLab 티어에서 사용할 수 있습니다. 그 이전의 Free 티어 인스턴스에서는 대신 전용 사용자 계정을 사용하세요.
2. Engine이 작업할 그룹이나 프로젝트에 **Maintainer** 역할로 계정을 추가합니다. 최소 역할은 **Developer**이지만, 이 역할로는 LangSmith가 [머지 리퀘스트 웹훅](#complete-issues-on-merge)을 등록할 수 없으므로 수정을 병합해도 이슈가 완료되지 않습니다. 역할을 선택하기 전에 [프로젝트 정책](#project-policies)을 검토하세요.
3. 계정에 `api` 범위의 개인 액세스 토큰을 만듭니다. 서비스 계정의 경우 그룹 Owner나 관리자가 **Service accounts** 페이지에서 토큰을 만듭니다.

이 토큰은 LangSmith에만 사용하세요. 토큰을 저장하면 LangSmith가 토큰을 교체하므로, 붙여 넣은 값은 더 이상 동작하지 않고 동작하는 유일한 사본은 LangSmith가 보관합니다.

#### 연결 저장하기

GitLab을 연결하려면 다음을 수행합니다.

1. LangSmith에서 **Settings** > **Integrations** > **GitLab**으로 이동합니다.
2. **GitLab URL**에 `https://gitlab.com` 또는 인스턴스의 HTTPS URL을 입력합니다.
3. **Access token**에 토큰을 붙여 넣습니다.
4. **Connect GitLab**을 클릭합니다.

LangSmith는 GitLab에서 토큰을 확인하고 교체합니다. 페이지에는 인스턴스와 토큰이 갱신되는 시점이 표시됩니다. **Connection health**에는 다음을 비롯한 세부 정보가 표시됩니다.

- **Instance**: GitLab URL과 버전.
- **Token status**: GitLab이 토큰을 받아들이는지 여부. 예: **Accepted by GitLab**.
- **Scopes**: 토큰의 범위.
- **Expires**: 현재 토큰이 만료되는 시점.
- **Webhook URL**: GitLab이 머지 리퀘스트 웹훅을 전달하는 URL.
- **Last webhook delivery**: LangSmith가 GitLab에서 마지막으로 웹훅을 받은 시점.

워크스페이스마다 하나의 GitLab 인스턴스에 대한 GitLab 연결이 하나씩 있습니다.

#### 액세스 토큰 관리하기

LangSmith는 토큰을 암호화해 저장하고 수명을 관리합니다.

- **갱신**: LangSmith는 토큰 수명의 절반이 지나면 토큰을 교체합니다. 교체할 때마다 1년짜리 토큰을 요청합니다. 인스턴스에 더 짧은 최대 수명이 설정되어 있으면 LangSmith는 180, 90, 60, 30, 14, 7, 2일 중 인스턴스가 허용하는 가장 긴 기간을 사용합니다. 토큰을 하루로 제한하는 인스턴스는 연결할 수 없습니다.
- **Edit connection**: 토큰을 교체하거나 인스턴스를 바꾸려면 **Edit connection**을 클릭하고 새 값을 입력한 다음 **Save connection**을 클릭합니다. LangSmith는 교체된 토큰을 취소합니다. 인스턴스를 바꾸면 Engine이 추적하는 GitLab 프로젝트 경로는 새 인스턴스의 프로젝트를 가리키며, 이전 인스턴스에서 열린 수정은 다시 되돌릴 때까지 숨겨집니다.
- **Disconnect**: 토큰을 취소하려면 **Disconnect**를 클릭합니다. Engine은 진행 중인 실행을 포함해 즉시 GitLab 프로젝트에 접근할 수 없게 됩니다. LangSmith의 웹훅은 프로젝트에 남아 있다가 다시 연결하면 다시 동작하지만, 그사이에 병합된 머지 리퀘스트는 이슈를 완료하지 않습니다.

워크스페이스를 삭제하면 토큰을 취소하지 않은 채 GitLab 연결이 삭제됩니다. 토큰은 자동으로 만료되며, GitLab에서 직접 취소할 수도 있습니다.

### GitLab 프로젝트 추가하기

워크스페이스 관리자가 GitLab을 연결하면, 에이전트 환경에서 Engine을 구성할 수 있는 사용자는 누구나 GitLab 계정이 접근할 수 있는 프로젝트를 추가할 수 있습니다.

GitLab 프로젝트를 추가하려면 다음을 수행합니다.

1. 에이전트를 선택하고 **Engine**으로 이동합니다. 페이지 상단의 환경 전환기에서 환경을 선택한 다음 **Configure Engine** 아이콘을 클릭합니다.
2. **Code repository**에서 프로젝트 이름이나 경로로 저장소 선택기를 검색합니다. 결과는 호스트별로 묶이며, GitHub 저장소가 먼저 나오고 GitLab 프로젝트는 **GitLab** 제목 아래에 나옵니다. 선택기에는 일치하는 GitLab 프로젝트가 처음 20개까지 표시되므로, 다른 프로젝트를 찾으려면 검색어를 구체화하세요.
3. 추가할 프로젝트를 선택합니다.
4. (선택 사항) 프로젝트의 **Branch**와 **Subfolder**를 설정합니다. [브랜치와 하위 폴더 선택하기](#choose-the-branch-and-subfolder)를 참고하세요.
5. 프로젝트를 더 추가하려면 반복합니다.

Engine을 처음 설정할 때 **Connect your agent's code repository**에서 프로젝트를 추가할 수도 있습니다.

선택기에 프로젝트가 보이지 않으면 GitLab 계정을 최소 **Developer** 역할로 그 프로젝트에 추가하세요. 워크스페이스 관리자가 GitLab을 연결하기 전까지 선택기는 워크스페이스 관리자에게는 **Connect GitLab**을, 다른 사용자에게는 **Ask a workspace admin to connect GitLab.**을 표시합니다.

Engine은 같은 에이전트 환경에서 GitHub 저장소와 GitLab 프로젝트를 함께 추적할 수 있습니다. 에이전트 환경마다 각 경로는 하나의 호스트에서만 추적할 수 있습니다. 추적 중인 GitHub 저장소와 경로가 같은 GitLab 프로젝트를 추적하려면 먼저 GitHub 저장소를 제거하세요.

#### 머지 리퀘스트 열기

GitLab에서 Engine은 풀 리퀘스트 대신 머지 리퀘스트를 사용할 뿐 GitHub에서와 같은 방식으로 수정을 처리합니다. **Open PR**과 **View PR** 같은 수정 컨트롤의 이름은 그대로입니다.

- **수정 브랜치**: Engine은 각 수정을 프로젝트의 새 `langsmith-engine/<id>` 브랜치에 푸시합니다.
- **작성자**: 연결된 GitLab 계정이 GitLab noreply 이메일 주소를 사용해 커밋과 머지 리퀘스트를 작성합니다.
- **머지 리퀘스트**: 이슈에서 **Open PR**을 클릭하면 프로젝트에서 선택한 브랜치나 기본 브랜치를 대상으로 머지 리퀘스트가 열립니다. 머지 리퀘스트는 검토 준비 상태로 열리므로 초안 머지 리퀘스트를 건너뛰는 파이프라인도 실행됩니다.
- **자동 머지 리퀘스트**: **Code repository** 설정의 **Open a pull request for every fix**는 GitLab 프로젝트에도 적용됩니다.

평소의 GitLab 절차에 따라 Engine의 머지 리퀘스트를 검토하고 병합하세요. Engine이 대신 병합하지는 않습니다.

#### 병합할 때 이슈 완료하기

LangSmith는 Engine이 추적하는 GitLab 프로젝트마다 머지 리퀘스트 웹훅을 하나씩 등록합니다. Engine 수정이 담긴 머지 리퀘스트가 병합되면 웹훅이 그 수정의 이슈를 완료합니다. 병합되지 않고 닫히면 Engine이 닫힌 사실을 기록합니다. 웹훅을 등록하려면 프로젝트에 대한 **Maintainer** 역할이 필요합니다.

LangSmith는 GitLab을 연결한 뒤, 프로젝트를 추가할 때, 그리고 Engine이 머지 리퀘스트를 열 때마다 웹훅을 만들거나 복구합니다.

웹훅이 동작할 수 없으면 **Code repository**의 프로젝트 행에 경고 아이콘과 **GitLab settings** 링크가 표시됩니다. 아이콘 위에 마우스를 올리면 이유를 볼 수 있습니다. 등록을 막는 원인을 고치고 나면 다른 단계는 필요하지 않습니다. 이 상태에서도 Engine은 프로젝트의 코드를 읽고 머지 리퀘스트를 엽니다.

GitLab은 **Connection health**에 표시된 **Webhook URL**로 웹훅을 전달하므로, 인스턴스가 그 URL에 연결할 수 있어야 합니다.

#### GitLab 연결 확인하기

테스트 GitLab 프로젝트와 대표적인 트레이스가 있는 에이전트 환경을 사용하세요.

연결을 확인하려면 다음을 수행합니다.

1. **Settings** > **Integrations** > **GitLab**에서 **Token status**에 **Accepted by GitLab**이 표시되는지 확인합니다.
2. 테스트 프로젝트를 추가하고 **Code repository**의 행에 경고가 없는지 확인합니다.
3. Engine 분석을 실행하고 프로젝트의 소스 코드를 사용할 수 있는지 확인합니다.
4. 이슈에 대한 수정을 생성하고 diff를 살펴본 다음 **Open PR**을 클릭합니다. **View PR**이 예상한 GitLab 인스턴스, 프로젝트, 대상 브랜치의 머지 리퀘스트를 여는지 확인합니다.
5. 테스트 머지 리퀘스트를 검토하고 병합합니다. Engine 이슈가 완료 상태가 되고 **Last webhook delivery**가 업데이트되는지 확인합니다.

#### 프로젝트 정책

Engine은 자신의 수정 브랜치만 푸시하지만, GitLab이 토큰을 그 브랜치로 제한하지는 않습니다. 토큰이 무엇을 변경할 수 있는지는 계정의 역할과 브랜치 보호가 결정합니다.

- **Developer**: GitLab의 기본 브랜치 보호는 Developer가 기본 브랜치에 푸시하거나 병합하지 못하게 합니다. LangSmith는 머지 리퀘스트 웹훅을 등록할 수 없습니다.
- **Maintainer**: LangSmith가 머지 리퀘스트 웹훅을 등록할 수 있습니다. Maintainer는 Maintainer를 허용하는 보호된 브랜치에 푸시하고 병합할 수 있으며, GitLab의 기본 보호 설정에서는 기본 브랜치도 여기에 포함됩니다.

Engine에 필요한 프로젝트에만 계정을 추가하고, Engine이 변경해서는 안 되는 브랜치를 보호하세요. 대상 브랜치에는 평소의 검토 및 병합 요구 사항을 유지하세요.

서명된 커밋을 요구하거나, 브랜치 이름을 제한하거나, 커밋 작성자 이메일 주소를 확인하는 규칙 같은 푸시 규칙은 Engine의 푸시를 거부할 수 있습니다. GitHub에서와 마찬가지로 Engine의 커밋에는 서명이 없으며, Engine은 포크를 사용하거나 Git LFS 파일 내용을 가져오거나 Git 서브모듈을 초기화하지 않습니다.

#### GitLab 제한 사항

다음 Engine 기능은 GitLab 프로젝트에서 사용할 수 없습니다.

- **수정 검증**: [프리뷰 배포로 수정 검증하기](engine-fix-validation.md)에는 GitHub 저장소가 필요합니다.
- **레드팀 테스트**: [레드팀 테스트](engine-red-teaming.md) 실행은 읽기 전용 자격 증명으로 GitHub 저장소만 사용합니다. GitLab 액세스 토큰은 읽기 접근으로 제한할 수 없으므로 레드팀 테스트에는 절대 전달되지 않습니다.
- **다른 도구가 연 머지 리퀘스트**: Engine은 [Slack에서 멘션한 코딩 에이전트](engine-notifications.md#mention-a-coding-agent)가 연 것을 포함해 Engine 밖에서 열린 머지 리퀘스트를 연결하지 않습니다.
- **Linear**: Engine은 [Linear 이슈](engine-recommendations.md#create-a-linear-issue)에 연결된 머지 리퀘스트를 추적하지 않습니다.

#### GitLab 문제 해결하기

| 증상 | 확인할 사항 |
| --- | --- |
| **Settings** > **Integrations**에 **GitLab**이 나타나지 않음 | 개인 조직은 Engine을 사용할 수 없습니다. 다른 조직에서는 `workspaces:read`가 있는지 확인합니다. BYOC에서는 선택한 워크스페이스가 GitLab 연결을 지원하는 데이터 플레인에 있는지 확인합니다. |
| "GitLab rejected the access token"으로 연결이 실패함 | 토큰이 잘못되었거나 만료되었거나 취소되었습니다. 새 토큰을 만듭니다. |
| "the access token needs the api scope"로 연결이 실패함 | `api` 범위로 토큰을 만듭니다. |
| "LangSmith needs GitLab 16.10 or later"로 연결이 실패함 | GitLab 인스턴스를 업그레이드합니다. |
| "Could not reach GitLab"으로 연결이 실패함 | URL을 확인합니다. 인스턴스는 공개 IP 주소에서 443 포트의 HTTPS로 인터넷에서 연결할 수 있어야 합니다. |
| "the GitLab connection could not be saved"로 연결이 실패함 | GitLab은 토큰을 교체했지만 LangSmith가 새 토큰을 저장하지 못했으므로 붙여 넣은 토큰은 더 이상 동작하지 않습니다. 새 토큰을 만들어 다시 연결합니다. |
| GitLab 설정 페이지에 **GitLab rejected the access token**이 표시됨 | 토큰이 취소되었거나 만료되었거나, 갱신이 완료되지 않았습니다. 새 토큰을 만들고 **Edit connection**을 클릭해 저장합니다. |
| GitLab 설정 페이지에 **Token renewal failed**가 표시됨 | GitLab이 예약된 갱신을 거부했습니다. 배너에 GitLab이 제시한 이유가 표시됩니다. 현재 토큰은 만료될 때까지 계속 동작하며 LangSmith가 갱신을 다시 시도합니다. |
| 선택기에 프로젝트가 보이지 않음 | GitLab 계정이 프로젝트에 최소 **Developer** 역할을 갖고 있는지 확인하고, 선택기에 처음 20개의 일치 항목이 표시된다면 검색어를 구체화합니다. |
| 프로젝트 행에 경고 아이콘이 표시되고 툴팁이 **Developer** 역할을 요구함 | GitLab 계정에 프로젝트의 **Developer** 이상 역할을 부여합니다. 그때까지 Engine 실행은 이 프로젝트를 건너뜁니다. |
| 프로젝트 행에 경고 아이콘이 표시되고 툴팁에 병합된 수정이 이슈를 해결하지 않는다고 나옴 | 툴팁에 **Maintainer** 역할 누락, 꺼져 있는 머지 리퀘스트 이벤트, GitLab이 **Webhook URL**에 연결할 수 없음 같은 이유가 표시됩니다. 전달 실패 후 GitLab이 웹훅을 비활성화했다면 프로젝트의 웹훅 설정에서 다시 활성화합니다. [병합할 때 이슈 완료하기](#complete-issues-on-merge)를 참고하세요. |
| Engine 설정에 **Engine can't access GitLab**이 표시됨 | 워크스페이스의 GitLab 연결에 문제가 있습니다. **Open GitLab settings**를 클릭해 확인합니다. |
| 수정을 푸시할 수 없음 | 새 수정 브랜치에 대한 브랜치 보호와 푸시 규칙을 확인합니다. [프로젝트 정책](#project-policies)을 참고하세요. |

<a id="self-hosted"></a>
<a id="self-hosted-configuration"></a>

## 셀프 호스팅 LangSmith

셀프 호스팅 LangSmith에서는 누군가 저장소를 연결하기 전에 운영자가 GitHub App을 등록하고 LangSmith를 구성합니다. [셀프 호스팅에서 Engine용 GitHub 구성하기](engine-self-hosted-github.md)를 참고하세요.

<a id="byoc"></a>

## BYOC

BYOC 데이터 플레인에서는 누군가 저장소를 연결하기 전에 조직 관리자가 GitHub App을 등록하고 LangSmith UI의 **Configure Engine**에서 자격 증명을 저장합니다. [BYOC에서 App 구성하기](engine-self-hosted-github.md#configure-the-app-on-byoc)를 참고하세요.

## 함께 보기

- [Engine 설정하기](engine-setup.md): 에이전트 환경에서 Engine을 켜고 저장소를 선택합니다.
- [저장소를 연결하는 이유](engine.md#why-connect-a-repository): 소스 접근으로 Engine이 얻는 이점과 사용하는 권한입니다.
- [셀프 호스팅과 BYOC에서 Engine용 GitHub 구성하기](engine-self-hosted-github.md): 셀프 호스팅 LangSmith나 BYOC 데이터 플레인에서 GitHub App을 등록하고 구성합니다.
- [Engine 보안](engine-security.md): Engine이 데이터와 저장소 접근을 처리하는 방식입니다.
