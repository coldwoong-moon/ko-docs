<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-channels | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents를 채널에 연결하기

실행을 시작하고 응답을 받을 수 있는 외부 메시징 서비스에 LangSmith Managed Agents를 연결합니다.

채널은 외부 메시징 서비스에서 관리형 에이전트를 사용할 수 있게 합니다. 서비스에서 온 메시지가 에이전트 실행을 시작할 수 있고, 에이전트의 최종 응답은 같은 서비스를 통해 돌아갑니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 프로젝트 구조

채널 선언은 프로젝트 수준의 `channels/` 디렉터리에 둡니다.

```text
my-agent/
  agent.py
  channels/
    slack.py
```

## 채널 이해하기

채널은 외부 메시징 통합의 세 부분을 결합합니다.

- **수신 이벤트**: 제공업체 이벤트를 검증하고 정규화한 다음 에이전트 실행을 시작합니다.
- **발신 메시징**: 에이전트의 응답을 원래 대화로 다시 보냅니다.
- **프로비저닝**: 서비스를 배포된 에이전트에 연결하는 제공업체 리소스를 만들고 구성합니다.

LangSmith Managed Agents에서 채널은 배포된 에이전트를 메시징 제공업체에 연결합니다.

관리형 런타임이 채널 수명 주기를 처리합니다.

```mermaid
flowchart LR
    Provider["Messaging provider"] --> Verify["Verify and normalize event"]
    Verify --> Thread["Resolve identity and thread"]
    Thread --> Run["Run agent"]
    Run --> Reply["Post response"]
    Reply --> Provider

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900;
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710;
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33;
    class Provider trigger;
    class Verify,Thread,Run process;
    class Reply output;
```

제공업체 어댑터는 어떤 이벤트를 받아들일지, 제공업체의 대화를 Managed Agents 스레드에 어떻게 대응시킬지, 응답을 어떻게 전달할지 결정합니다. 채널 선언은 해당 제공업체에서 지원되는 구성을 노출합니다.

### 실행 중인 에이전트에 메시지 보내기

스티어링(steering)을 사용하면 사용자가 이미 진행 중인 실행에 내용을 추가할 수 있습니다. 에이전트가 어떤 스레드에서 실행되는 동안 같은 사용자가 메시지를 보내면, 그 메시지는 다음 모델 호출 때 활성 실행에 합류합니다. 새 실행을 시작하지 않습니다.

!!! note

    스티어링은 베타이며 `managed-deepagents` 0.10.2 이상이 필요합니다.

예를 들어 사용자가 에이전트에게 공급업체를 비교해 달라고 요청한 다음, 에이전트가 검색하는 동안 "Only include SOC 2 compliant vendors"라고 보냅니다. 검색이 끝나면 모델은 지금까지의 결과와 함께 새 메시지를 읽습니다. 같은 실행이 범위가 좁아진 요청으로 계속됩니다.

![사용자가 에이전트에게 공급업체 비교를 요청한 다음, 도구 호출 중에 Only include SOC 2 compliant vendors를 보냅니다. 메시지는 큐에 있는 실행으로 대기하고, 이 실행은 taken으로 취소되며, 메시지는 다음 모델 호출에 합류합니다. 최종 답변 후 에이전트는 늦게 도착한 메시지가 있는지 다시 확인합니다.](../../langsmith/img/managed-agents-steering-light.svg)

#### 메시지가 실행에 합류하는 방식

실행 중에 보낸 메시지는 먼저 큐에 있는 실행으로서 스레드에서 대기합니다. 모델을 호출하기 전마다 에이전트는 자신이 가져올 수 있는 큐의 실행이 스레드에 있는지 확인합니다. 메시지를 보낸 순서대로 각 실행에 대해 에이전트는 다음을 수행합니다.

1. 메시지가 나중에 자체 실행을 다시 시작하지 않도록 `taken`이라는 이유로 큐에 있는 실행을 취소합니다.
2. 그 실행의 메시지를 활성 실행의 대화에 추가합니다.

스티어링은 단계와 단계 사이에 작용합니다. 이미 진행 중인 도구 호출이나 모델 호출은 먼저 끝납니다.

모델이 최종 답변을 작성한 뒤 에이전트는 스레드를 한 번 더 확인합니다. 마지막 모델 호출 중에 메시지가 도착했다면 실행은 끝나지 않고 그 메시지를 가지고 모델로 돌아갑니다.

#### 별도로 실행되는 메시지

큐에 있는 실행은 같은 사용자의 사용자 메시지만 담고 있을 때만 활성 실행에 합류합니다. 다음과 같은 큐의 실행은 대기했다가 활성 실행이 끝난 뒤 시작됩니다.

- 승인처럼 인터럽트에 대한 응답.
- 다른 사용자가 보낸 메시지.
- 웹훅을 설정하거나, 이전 체크포인트에서 포크하거나, 메시지가 아닌 입력을 설정하는 실행.

주 에이전트만 메시지를 가져옵니다. 서브에이전트가 실행되는 동안 새 메시지는 주 에이전트의 다음 모델 호출까지 기다립니다.

에이전트가 큐에 있는 실행을 읽거나 취소할 수 없으면 메시지는 순서대로 큐에 남습니다. 에이전트는 다음 모델 호출 때 다시 시도하며, 가져오지 못한 메시지는 활성 실행이 끝난 뒤 별도로 실행됩니다.

## 프로젝트에 채널 선언하기

각 채널을 `channels/` 아래의 별도 모듈에 둡니다.

각 파일에서 모듈 수준의 `channel`을 내보냅니다.

파일 이름은 구성된 채널 이름이 되며 배포 안에서 채널을 식별합니다.

선언 파일의 이름을 `channels/channel.py`로 짓지 마세요.

채널 이름은 프로젝트 안에서 고유해야 합니다.

제공업체 팩토리가 선언을 만듭니다.

예를 들어 `channels.slack()`은 Slack 채널을 만듭니다.

선언, 앱 구성, 배포 절차는 제공업체 가이드를 참고하세요.

## 채널과 커넥터 구분하기

채널은 에이전트 실행을 시작하는 메시지를 받고 응답을 전달합니다. [MCP 커넥터](managed-agents-mcp-connectors.md)는 원격 MCP 서버의 도구를 에이전트에 제공합니다. 프로젝트는 둘 중 하나 또는 둘 다 사용할 수 있습니다.

## 지원되는 채널

- **[Slack](managed-agents-channels-slack.md)**

    Slack 멘션, 다이렉트 메시지, 스레드 답글에서 실행을 시작합니다.

- **[사용자 지정(HTTP)](managed-agents-channels-http.md)**

    JSON 웹훅을 보낼 수 있는 모든 서비스에서 실행을 시작합니다.

HTTP 어댑터는 커뮤니티가 유지 관리하는 패키지에 둘 수도 있습니다. 사용자가 채널 선언으로 임포트할 수 있는 재사용 가능한 제공업체 코드를 게시하려면 [채널 어댑터를 패키지로 공유하기](managed-agents-channels-http.md#share-a-channel-adapter-as-a-package)를 참고하세요.

## 함께 보기

- [신원](managed-agents-identity.md): 호출자를 인증하고 채널 실행의 범위를 확인된 사용자로 한정합니다.
- [스케줄](managed-agents-schedules.md): 구성된 채널로 예약된 결과를 전달합니다.
- [에이전트 배포하기](managed-agents-deploy.md): 프로젝트 변경 사항을 배포하고 시크릿을 구성합니다.
- [CLI 레퍼런스](managed-agents-cli.md): 채널 프로젝트 파일 규칙을 살펴봅니다.
