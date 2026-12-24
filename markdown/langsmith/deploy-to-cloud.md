<!-- 원문: https://docs.langchain.com/langsmith/deploy-to-cloud | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server 만들기

LangSmith UI나 LangGraph CLI에서 LangSmith Cloud에 Agent Server를 만듭니다.

연결된 GitHub 저장소나 로컬 프로젝트에서 직접 LangSmith Cloud에 Agent Server를 만듭니다. LangSmith UI는 GitHub에서 배포합니다. `langgraph deploy` CLI는 로컬에서 빌드하거나 원격 빌드를 트리거합니다.

!!! info

    더 짧은 안내는 [배포 빠른 시작](deployment-quickstart.md)을 참고하세요.

## 사전 준비 사항

- [Plus 이상의 요금제](https://www.langchain.com/pricing)를 사용하는 LangSmith 계정.
- `langgraph dev`로 로컬에서 실행되는 애플리케이션. 자세한 내용은 [로컬 개발과 테스트](local-dev-testing.md)를 참고하세요.

## Agent Server 만들기

=== "LangSmith UI"

    GitHub 조직의 소유자나 관리자가 워크스페이스에서 LangChain의 `hosted-langserve` GitHub 앱을 한 번 승인해야 합니다. 승인한 뒤에는 배포 권한이 있는 모든 사용자가 앱이 접근할 수 있는 저장소에서 Agent Server를 만들 수 있습니다.

    Agent Server를 만들려면 다음과 같이 합니다.

    1. [LangSmith UI](https://smith.langchain.com)에서 **Agent Servers**를 선택합니다.
    1. 오른쪽 위에서 **+ Agent Server**를 선택합니다.
    1. **Source** 선택기가 나타나면 **Docker image**가 아니라 **GitHub repository**를 선택합니다. 메시지가 표시되면 GitHub 승인 절차를 완료합니다.
    1. 저장소를 선택합니다.
    1. Agent Server의 이름을 입력합니다.
    1. **Git Ref (Branch or Tag)**에 브랜치 이름이나 `refs/tags/v1.0.0` 같은 전체 태그 참조를 입력합니다.
    1. 파일 이름을 포함해 [LangGraph API 구성 파일](cli.md#configuration-file)의 전체 경로를 입력합니다. 예를 들어 파일이 저장소 루트에 있으면 `langgraph.json`을 입력합니다.
    1. 브랜치의 경우 **Automatically update Agent Server on push to branch**를 활성화할지 선택합니다. 이 옵션은 태그에는 사용할 수 없습니다. 나중에 [Agent Server 설정](manage-agent-server.md)에서 바꿀 수 있습니다.
    1. [Agent Server 유형](cloud-platform-features.md#deployment-types)에서 워크로드가 콜드 스타트를 허용할 수 있는지, 아니면 상시 용량이 필요한지에 따라 **Serverless** 또는 **Dedicated**를 선택합니다.
    1. [Studio](studio.md)를 통해 Agent Server를 공유할 수 있게 할지 선택합니다.
    1. 환경 변수와 비밀을 추가합니다. 자세한 내용은 [환경 변수](https://docs.langchain.com/langsmith/env-var-cloud)를 참고하세요.
    1. **Submit**을 선택합니다. LangSmith가 Agent Server를 프로비저닝 대기열에 넣습니다. 또한 LangSmith는 Agent Server를 [에이전트](agent-registry.md#agent)에 바인딩하며, Agent Server는 그 에이전트의 [환경](agent-environments.md) 중 하나로 보고합니다.

    !!! note

        `hosted-langserve` 앱을 승인하는 GitHub 사용자는 GitHub 조직이나 계정의 소유자여야 합니다. 배포 권한이 있는 다른 사용자는 최초 승인 이후 GitHub 관리자 권한이 필요하지 않습니다.

=== "LangGraph CLI"

    !!! note

        `langgraph deploy` 명령은 [베타](https://docs.langchain.com/langsmith/release-stages) 단계입니다. 로컬 빌드에는 Docker가 필요합니다. Apple 실리콘에서 로컬 빌드를 하려면 `linux/amd64`용으로 크로스 컴파일하기 위해 Docker Buildx도 필요합니다. Docker를 사용할 수 없으면 CLI가 LangSmith Cloud에서 원격 빌드를 트리거합니다.

    Agent Server를 만들려면 다음과 같이 합니다.

    1. [LangGraph CLI](cli.md)를 설치합니다.

        ```shell
        uv tool install langgraph-cli
        ```

    1. 프로젝트 루트의 `.env` 파일에 LangSmith API 키를 추가합니다.

        ```shell
        LANGSMITH_API_KEY=lsv2_...
        ```

    1. 다음을 실행합니다.

        ```shell
        langgraph deploy
        ```

        이 명령은 프로젝트 디렉터리의 이름을 딴 Serverless Agent Server를 만듭니다. 다른 이름을 설정하거나 Dedicated [Agent Server](cloud-platform-features.md#deployment-types)를 만들려면 다음과 같이 합니다.

        ```shell
        langgraph deploy --name my-agent --agent-server-type dedicated
        ```

    LangSmith가 Agent Server를 프로비저닝 대기열에 넣습니다. 환경 변수는 LangSmith UI나 [`langgraph.json`의 `env` 필드](cli.md#configuration-file)로 관리합니다.

## GitHub 저장소 접근 관리하기

`hosted-langserve` GitHub 앱을 승인한 뒤 앱이 접근할 수 있는 저장소를 구성합니다.

1. GitHub에서 **Settings** > **Applications**로 이동합니다.
1. `hosted-langserve`를 찾아 **Configure**를 선택합니다.
1. **Repository access**에서 **All repositories** 또는 **Only select repositories**를 선택합니다.
1. **Only select repositories**를 선택했다면 필요에 따라 저장소를 추가하거나 제거합니다.
1. **Save**를 선택합니다.

**Create Agent Server** 창의 저장소 목록에 업데이트된 접근 권한이 반영됩니다.

Agent Server가 사용하는 저장소의 이름을 바꾸거나 저장소를 이전했다면 [Agent Server의 저장소를 변경](manage-agent-server.md#change-the-repository)하세요.

## 함께 보기

- [리비전](agent-server-revisions.md)
- [미리 보기 빌드](https://docs.langchain.com/langsmith/preview-builds)
- [Agent Server 관리하기](manage-agent-server.md)
