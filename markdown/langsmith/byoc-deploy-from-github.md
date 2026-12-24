<!-- 원문: https://docs.langchain.com/langsmith/byoc-deploy-from-github | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC에서 GitHub로 배포하기

BYOC 데이터 플레인에서 GitHub 저장소로부터 Agent Server를 빌드하고 배포합니다.

GitHub 배포는 데이터 플레인 안에서 애플리케이션 이미지를 빌드합니다. BYOIAM을 사용한다면 먼저 `deployment_builds = true`를 적용합니다. Azure에서는 활성 데이터 플레인의 `data_planes` 항목 아래에 설정하고, 빌드가 준비될 때까지 `reduced_access = false`를 유지합니다. `Microsoft.ContainerRegistry` 리소스 제공자가 등록되어 있는지 확인합니다. 아웃바운드 접근을 제한한다면 데이터 플레인이 GitHub와 빌드에서 사용하는 패키지 레지스트리에 연결할 수 있도록 허용합니다.

LangChain이 GitHub 빌드를 활성화한 뒤에는 데이터 플레인을 소유한 조직의 관리자가 Deployments GitHub App을 구성합니다. 이 앱은 그 데이터 플레인의 모든 워크스페이스가 공유합니다. 앱을 설정하고 배포하려면 다음을 수행합니다.

1. 배포를 시작하고 **Source** > **GitHub repository**를 선택합니다. **Configure GitHub App**을 선택합니다.
2. **Set up Deployments GitHub App**에서 **Create app on GitHub**를 선택합니다. 앱에 고유한 이름을 지정하고 아래 설정으로 구성합니다. 올바른 호스트를 사용하도록 LangSmith 대화 상자에서 URL을 복사하세요.

    | GitHub App 설정 | 값 |
    | --- | --- |
    | **Homepage URL** | 대화 상자에 표시된 LangSmith UI 오리진입니다. |
    | **Callback URL** | `https://<data-plane-host>/api-host/v1/integrations/github/callback` |
    | **Webhook URL** | `https://<data-plane-host>/api-host/v1/integrations/github/webhook` |
    | **Repository permissions** | **Contents**와 **Metadata**: **Read-only**. **Checks**와 **Pull requests**: **Read and write**. |
    | **Account and organization permissions** | 없음. |
    | **Subscribe to events** | **Push**와 **Pull request**. |
    | 설치 옵션 | **Request user authorization (OAuth) during installation**과 **Redirect on update**를 켭니다. **Setup URL**은 비워 둡니다. |
    | 웹훅 옵션 | **Active**를 선택하고, SSL 검증을 켜 두고, 웹훅 시크릿을 설정합니다. |

3. 앱의 GitHub 설정에서 클라이언트 시크릿과 개인 키를 생성합니다. LangSmith에서 **App ID**, **GitHub App Name**(앱의 GitHub URL에 있는 이름), **Client ID**, **Client secret**, **Private key (PEM)**를 입력합니다. GitHub에서 설정한 것과 같은 **Webhook secret**을 입력한 다음 **Save configuration**을 선택합니다.
4. 저장소를 소유한 GitHub 계정이나 조직에 앱을 설치하고 그 저장소에 대한 접근 권한을 부여합니다. LangSmith로 돌아와 저장소를 선택합니다.
5. **Git Ref (Branch or Tag)**에 브랜치나 태그를, **LangGraph API config file**에 저장소 기준 상대 경로로 [구성 파일 경로](cli.md#configuration-file)를 입력합니다. 브랜치라면 **Automatically update deployment on push to branch**를 선택할 수도 있습니다. 배포를 제출합니다.

푸시할 때 자동으로 업데이트하려면 GitHub가 웹훅 URL에 연결할 수 있어야 합니다. 브라우저에서 VPN으로 접근할 수 있다고 해서 GitHub가 그 URL에 연결할 수 있는 것은 아닙니다. GitHub가 연결할 수 없다면 리비전을 직접 만들거나 Docker 이미지를 배포하세요.

GitHub 빌드는 요청을 받으면 LangChain이 활성화합니다. 요청 절차와 BYOIAM 설정은 [BYOC 선택 기능](byoc-optional-features.md)을 참고하세요.
