<!-- 원문: https://docs.langchain.com/langsmith/manage-agent-server | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server 관리하기

LangSmith Cloud에서 Agent Server의 저장소, 브랜치, 자동 업데이트를 구성하거나 Agent Server를 삭제합니다.

LangSmith Cloud에서 Agent Server의 저장소, 브랜치, 자동 업데이트 설정을 관리합니다. 더 이상 필요하지 않은 Agent Server를 삭제할 수도 있습니다.

## Agent Server 설정 구성하기

Agent Server 설정을 구성하려면 다음과 같이 합니다.

1. **Agent Servers** 화면에서 Agent Server를 선택합니다.
1. 오른쪽 위에서 톱니바퀴 아이콘(**Agent Server Settings**)을 선택합니다.
1. (선택) 다른 GitHub 저장소에서 빌드하려면 **Change repository**를 선택하고 저장소를 고릅니다. 자세한 내용은 [저장소 변경하기](#change-the-repository)를 참고하세요.
1. 필요에 따라 **Git Ref (Branch or Tag)**를 업데이트합니다. 브랜치 이름이나 `refs/tags/v1.0.0` 같은 전체 태그 참조를 입력합니다.
1. 브랜치의 경우 **Deploy on push**를 활성화하거나 비활성화합니다. 이 옵션은 태그에는 사용할 수 없습니다.
1. (선택) Agent Server에 접근할 수 있는 IP 주소를 제한하려면 **Network Access**에 주소를 추가합니다. 이 설정은 LangSmith Cloud의 GCP 리전에 있는 Agent Server에서만 사용할 수 있습니다. 자세한 내용은 [Agent Server에 대한 인바운드 접근 제한하기](https://docs.langchain.com/langsmith/deployment-ip-allowlist)를 참고하세요.
1. (선택) 소유한 하위 도메인을 사용하려면 [사용자 지정 도메인을 설정](https://docs.langchain.com/langsmith/agent-server-custom-domain)합니다.

브랜치와 태그의 생성 또는 삭제 이벤트는 리비전을 트리거하지 않습니다. 기존 브랜치에 대한 푸시만 업데이트를 트리거합니다.

짧은 시간에 푸시가 여러 번 발생하면 LangSmith가 업데이트를 큐에 넣습니다. 현재 빌드가 완료되면 LangSmith는 가장 최근 커밋을 빌드하고 큐에 있는 다른 커밋은 건너뜁니다.

업데이트는 이전 리비전을 종료하기 전에 활성 백그라운드 실행을 드레인하거나 끝나기를 기다립니다. 재개 동작과 롤아웃 안내는 [활성 실행이 있는 Agent Server 업데이트하기](agent-server-revisions.md#update-an-agent-server-with-active-runs)를 참고하세요.

### 저장소 변경하기

저장소 이름을 바꾸거나, 다른 GitHub 계정으로 이전하거나, 에이전트를 다른 저장소로 옮긴 뒤에는 저장소를 변경하세요. LangSmith는 `hosted-langserve` GitHub 앱이 저장소에 접근할 수 있는지, 그리고 저장소의 Git 브랜치에 Agent Server의 구성 파일이 있는지 확인합니다. 저장해도 리비전이 만들어지지는 않으며, 다음 리비전이 새 저장소에서 빌드됩니다.

저장소를 다른 GitHub 계정으로 이전했다면 먼저 [앱에 저장소 접근 권한을 부여](deploy-to-cloud.md#manage-github-repository-access)하세요.

API로 저장소를 변경하려면 `PATCH /v2/deployments/{deployment_id}` 요청에 `source_config.repo_url`을 보냅니다. 자세한 내용은 [컨트롤 플레인 API 레퍼런스](https://docs.langchain.com/langsmith/api-ref-control-plane)를 참고하세요.

## Agent Server 삭제하기

=== "LangSmith UI"

    Agent Server를 삭제하려면 다음과 같이 합니다.

    1. [LangSmith UI](https://smith.langchain.com)에서 **Agent Servers**를 선택합니다.
    1. 해당 Agent Server의 메뉴 아이콘을 선택한 다음 **Delete**를 선택합니다.
    1. 확인 모달에서 **Delete**를 선택합니다.

=== "LangGraph CLI"

    Agent Server ID를 찾으려면 다음을 실행합니다.

    ```shell
    langgraph deploy list
    ```

    ID로 Agent Server를 삭제합니다.

    ```shell
    langgraph deploy delete <AGENT_SERVER_ID>
    ```

    확인 메시지를 건너뛰려면 `--force`를 전달합니다.

    ```shell
    langgraph deploy delete --force <AGENT_SERVER_ID>
    ```

!!! note

    삭제는 비동기로 진행됩니다. Agent Server는 **Agent Servers** 화면에서 즉시 사라지지만, LangSmith는 인프라와 메타데이터를 단계적으로 제거합니다. 삭제가 끝날 때까지 Agent Server 이름을 사용하지 못할 수 있습니다.

## 함께 보기

- [Agent Server 만들기](deploy-to-cloud.md)
- [미리 보기 빌드](https://docs.langchain.com/langsmith/preview-builds)
