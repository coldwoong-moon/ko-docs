<!-- 원문: https://docs.langchain.com/langsmith/monitor-agent-server | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server 모니터링하기

LangSmith Cloud에서 Agent Server의 빌드 로그, 서버 로그, 지표를 보고 알림을 Slack으로 보냅니다.

빌드 로그, Agent Server 로그, 런타임 지표, Slack 알림으로 LangSmith Cloud의 Agent Server를 모니터링합니다. 로그로 특정 리비전을 조사하고, 지표로 시간에 따른 Agent Server의 성능을 추적하고, 알림으로 문제가 시작될 때 바로 파악하세요.

## Agent Server 로그 보기

각 리비전에는 빌드 로그와 서버 로그가 있습니다.

=== "LangSmith UI"

    **Agent Servers** 화면에서 다음과 같이 합니다.

    1. Agent Server를 선택합니다.
    1. **Revisions** 표에서 리비전을 선택합니다. **Build** 탭이 선택된 상태로 세부 정보 패널이 열립니다.
    1. 빌드 로그를 검토합니다.
    1. **Server** 탭을 선택해 서버 로그를 봅니다. 서버 로그는 LangSmith가 리비전을 배포한 뒤에 볼 수 있습니다.
    1. 필요에 따라 날짜와 시간 범위를 조정합니다. 기본 범위는 **Last 7 days**입니다.

=== "LangGraph CLI"

    서버 로그를 보려면 다음을 실행합니다.

    ```shell
    langgraph deploy logs
    ```

    빌드 로그를 보려면 다음을 실행합니다.

    ```shell
    langgraph deploy logs --type build
    ```

    새 로그를 스트리밍하려면 다음을 실행합니다.

    ```shell
    langgraph deploy logs --follow
    ```

    시간 범위, 로그 수준, 검색 문자열로 로그를 필터링합니다.

    ```shell
    langgraph deploy logs --start-time 2026-03-01T00:00:00Z --level ERROR
    ```

    Agent Server를 선택하려면 이름이나 ID를 전달합니다.

    ```shell
    langgraph deploy logs --name my-agent
    langgraph deploy logs --agent-server-id <AGENT_SERVER_ID>
    ```

    모든 옵션은 [`deploy logs` CLI 레퍼런스](cli.md#deploy-logs)를 참고하세요.

## 서버 로그를 Datadog으로 전달하기

Agent Server 로그를 Datadog으로 전달하려면 Agent Server에 다음 환경 변수나 비밀을 구성합니다.

- **`DD_API_KEY`**: [Datadog API 키](https://docs.datadoghq.com/account_management/api-app-keys/)입니다.
- **`DD_LOGS_ENABLED=true`**: 로그 전달을 활성화합니다.

로그를 트레이스와 연관 지으려면 `DD_LOGS_INJECTION=true`도 설정합니다. 지원되는 모든 Datadog 변수는 [지원되는 Datadog 환경 변수](https://docs.langchain.com/langsmith/env-var-cloud)를 참고하세요.

[`LS_APM_DATADOG_USE_EXTERNAL_AGENT`](https://docs.langchain.com/langsmith/env-var-self-hosted#ls_apm_datadog_use_external_agent)를 사용한다면 대신 자체 Datadog Agent로 로그를 수집하세요.

## Agent Server 지표 보기

Agent Server 지표를 보려면 다음과 같이 합니다.

1. [LangSmith UI](https://smith.langchain.com)에서 **Agent Servers**를 선택합니다.
1. Agent Server를 선택합니다.
1. **Monitoring** 탭을 선택합니다. 지표 정의는 [컨트롤 플레인 모니터링](control-plane.md#monitoring)을 참고하세요.
1. 필요에 따라 날짜와 시간 범위를 조정합니다. 기본 범위는 **Last 15 minutes**입니다.

## Slack으로 알림 보내기

알림은 Agent Server가 비정상일 때, 또는 새 [리비전](agent-server-revisions.md)이 실패하거나 배포를 마쳤을 때 Slack 메시지를 보냅니다. 각 Agent Server에는 자체 알림 설정이 있습니다.

!!! note

    알림은 LangSmith Cloud의 GCP US, GCP EU, GCP APAC [리전](https://docs.langchain.com/langsmith/cloud-regions)에 있는 Agent Server에서 사용할 수 있습니다.

알림을 설정하려면 다음과 같이 합니다.

1. [LangSmith UI](https://smith.langchain.com)에서 **Agent Servers**를 선택합니다.
1. Agent Server를 선택합니다.
1. **Alerts** 섹션을 찾습니다. **Overview** 탭의 **Revisions** 아래에 있습니다. Agent Server에 **Monitoring** 탭이 있으면 **Alerts** 섹션은 대신 그 탭의 맨 위에 있습니다.
1. **Send alerts to Slack**을 선택합니다.
1. Slack 채널을 선택합니다. 조직에 연결된 Slack 워크스페이스가 없으면 먼저 **Connect Slack**을 선택합니다.
1. 보낼 알림을 고릅니다. 새로 설정하면 다섯 가지 알림이 모두 선택되어 있습니다.
1. **Save**를 선택합니다.
1. 메시지가 채널에 도착하는지 확인하려면 **Send test alert**를 선택합니다.

알림 설정을 변경하려면 Agent Server를 업데이트할 권한이 필요합니다. LangSmith는 메시지를 게시하기 전에 공개 채널에 참여합니다. 비공개 채널에는 먼저 LangSmith Slack 앱을 초대하세요.

### 각 알림의 트리거 조건 확인하기

- **5xx responses are elevated**: 10분 동안 요청의 5% 넘게 5xx 상태를 반환합니다. Agent Server가 분당 3개를 초과하는 요청을 받는 동안에만 적용됩니다.
- **Runs are waiting too long**: 실행이 시작되기까지 15분 넘게 기다리고, 그런 대기가 15분 동안 지속됩니다.
- **Agent Server has no available replicas**: 15분 동안 트래픽을 처리하는 레플리카가 없습니다. 진행 중인 롤아웃이나 0으로 축소된 Agent Server는 이 알림을 트리거하지 않습니다.
- **Latest revision failed**: 새 리비전의 빌드나 배포가 실패합니다.
- **Revision deployed**: 새 리비전이 성공적으로 빌드되고 배포됩니다.

앞의 세 가지 알림 중 하나가 해소되면 LangSmith가 복구 메시지를 보냅니다. 알림이 활성 상태로 유지되는 동안에는 LangSmith가 12시간마다 알림을 반복합니다.

5xx 알림은 FastAPI로 만든 [사용자 지정 라우트](custom-routes.md)에 대한 요청을 집계합니다. 일반 Starlette 라우트에 대한 요청은 집계하지 않습니다.

## 함께 보기

- [리비전](agent-server-revisions.md)
- [Agent Server 관리하기](manage-agent-server.md)
