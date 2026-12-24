<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-export-from-fleet | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Studio 에이전트 내보내기

노코드 Studio 또는 Fleet 에이전트를 Python 또는 TypeScript LangSmith Managed Agents 프로젝트로 내보냅니다.

[LangSmith Studio에서 만든](build-an-agent.md) 에이전트를 Python 또는 TypeScript [LangSmith Managed Agents](managed-agents-overview.md) 프로젝트로 내보냅니다. 원래 에이전트는 바뀌지 않습니다.

사용자 지정 도구나 미들웨어를 추가하거나, Git으로 변경 사항을 추적하거나, 배포 전에 로컬에서 테스트해야 할 때 내보내세요.

이 워크플로는 [Fleet 에이전트](fleet/index.md)도 지원합니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 사전 준비 사항

- 저장된 에이전트와 해당 LangSmith 워크스페이스에 대한 접근 권한.
- [LangSmith Managed Agents CLI](managed-agents-cli.md#install).
- 모델 제공업체 및 도구 자격 증명.

!!! note

    내보내기에는 Managed Agents CLI v0.10.7 이상이 필요합니다.

## 에이전트 내보내기

=== "Start from LangSmith"

    Studio에서 내보내려면 다음과 같이 합니다.

    1. LangSmith Studio에서 저장된 에이전트를 엽니다.
    1. **Edit** 옆의 **Continue in code**를 선택합니다. **Continue in code**는 에이전트에 대한 **Edit** 권한이 있을 때만 나타납니다.
    1. **For you**를 선택합니다. **Create Project** 아래의 명령을 복사해 터미널에서 실행합니다.

        ![Create Project와 Deploy 명령을 보여 주는 Continue in code 팝오버의 For you 탭.](../../langsmith/img/managed-agents-studio-export-pane.png.webp)

=== "Export from CLI"

    프로젝트 언어에 맞는 명령을 실행합니다.

    ```bash
    uvx --from managed-deepagents mda init my-agent \
      --from '<AGENT_ID>' --workspace-id '<WORKSPACE_ID>'
    ```

    Studio 명령에 있는 값을 사용하거나 다음에서 찾으세요.

    - **에이전트 ID**: 에이전트의 [코드 스니펫](https://docs.langchain.com/langsmith/fleet/code#1-get-the-agent-id-and-url).
    - **워크스페이스 ID**: **Settings** > **General**.

    !!! note

        워크스페이스가 GCP US에 있지 않으면 명령을 실행하기 전에 `LANGSMITH_ENDPOINT`를 해당 리전의 API URL로 설정하세요. [SaaS 리전 선택하기](managed-agents-deploy.md#select-a-saas-region)를 참고하세요.

    메시지가 표시되면 로그인하거나 `LANGSMITH_API_KEY`를 설정합니다.

## 생성된 프로젝트 검토하기

프로젝트를 실행하기 전에 `FLEET_EXPORT.md`를 읽으세요. 이 파일에는 누락된 항목, 경고, 필요한 연결, 배포 후 단계가 나열되어 있습니다.

| Fleet 구성 | 내보내기 결과 |
| --- | --- |
| 지침과 에이전트 정의 | `instructions.md`와 `agent.py` 또는 `agent.ts`. |
| 스킬과 서브에이전트 | 로컬 파일과 정의. 연결된 워크스페이스 스킬은 정적 사본이 되고, 기본 제공 런타임 스킬은 제외됩니다. |
| 도구와 연결 | 대응되는 선언. 보고서에 따라 연결을 구성하세요. Fleet 기본 제공 도구는 제외됩니다. |
| 미들웨어와 가드레일 | 내보내지 않습니다. 실행하기 전에 가드레일을 대체하세요. |
| 채널 | 새로운 사용자 지정 Slack 앱. 공유 Fleet Slack, Gmail, Outlook, Teams 채널은 제외됩니다. |
| 샌드박스 | 지원되는 경우 선언만 포함되고 실제 파일은 포함되지 않습니다. 접근 프로필과 런타임 경고를 검토하세요. |
| 스케줄 | 내보내지 않습니다. 보고서에 내 계정에서 볼 수 있는 스케줄이 나열됩니다. |
| 메모리 | 선언과 `fleet_export_files/memories/` 아래의 저장된 파일. 배포한 뒤 보고서의 안내에 따라 파일을 업로드하세요. |

Fleet의 기본 제공 스킬은 에이전트의 핵심 기능이 아니라 프레젠테이션이나 다이어그램 같은 작업에 대한 안내를 제공합니다. 내보낸 에이전트도 적절한 도구가 있으면 이런 작업을 수행할 수 있지만, Fleet의 워크플로와 서식 안내는 없습니다.

새 배포는 빈 메모리로 시작합니다. `mda deploy`는 메모리 내용을 업로드하지 않습니다. `fleet_export_files/`에는 비공개 데이터가 들어 있을 수 있으므로 Git에서 제외됩니다.

내보내기는 실시간 동기화가 아니라 스냅샷입니다. 배포하기 전에 모델 대체, 도구, 그 밖에 보고된 차이점을 테스트하세요.

## 프로젝트 환경 구성하기

내보내기는 원본 워크스페이스와 엔드포인트를 새 프로젝트의 `.env`에 저장하지 않습니다. 계속 사용하려면 다음을 추가하세요.

```bash title=".env"
LANGSMITH_ENDPOINT="<LANGSMITH_ENDPOINT>"
LANGSMITH_WORKSPACE_ID="<WORKSPACE_ID>"
```

제공업체에 직접 연결하는 자격 증명이 있으면 `.env`에 추가합니다. 게이트웨이 모델은 [워크스페이스 제공업체 시크릿](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key)을 사용합니다. 브라우저 로그인, API 키, 자격 증명 우선순위는 [CLI 인증](managed-agents-cli.md#authentication)을 참고하세요.

Managed Agents CLI v0.11.3 이상에서는 브라우저 로그인이나 사용자 소유 API 키로 LangSmith 관리형 Slack 앱을 설정합니다. 기존 Slack 채널을 다시 배포할 때는 서비스 키를 사용할 수 있습니다. [에이전트를 Slack에 배포하기](managed-agents-channels-slack.md#deploy-the-agent)를 참고하세요.

!!! warning

    `.env`를 커밋하지 마세요.

## 실행하고 배포하기

[로컬에서 개발하기](managed-agents-cli.md#develop-locally)에 따라 의존성을 설치하고 프로젝트를 테스트한 다음 [배포하세요](managed-agents-deploy.md). `FLEET_EXPORT.md`에 있는 연결 및 메모리 업로드 단계를 안내된 시점에 완료하세요.

내보낸 프로젝트를 배포하면 원래 에이전트와 별개로 자체 [Agent Server](agent-server.md)를 관리할 수 있습니다. 첫 배포에는 사용하지 않는 에이전트 이름을 쓰세요. 기존 이름으로 배포하면 해당 Agent Server가 업데이트됩니다. 대화, 트레이스, 공유 권한, 저장된 도구 로그인은 이전되지 않습니다.

!!! warning

    원래 에이전트와 그 자동화는 계속 활성 상태입니다. 중복 작업을 피하려면 스케줄과 채널을 검토하세요. 내보낸 사용자 지정 Slack 앱은 Fleet의 앱과 별개이며, 일시 중지된 원본 Slack 채널은 활성 상태로 내보내집니다. Fleet의 응답을 멈출 준비가 되면 원래 채널을 제거하세요.

## 함께 보기

- [코드에서 Fleet 에이전트 사용하기](https://docs.langchain.com/langsmith/fleet/code): 기존 에이전트를 원격으로 호출하거나 ZIP 기반 Python 내보내기를 사용합니다.
- [LangSmith Managed Agents CLI 레퍼런스](managed-agents-cli.md): 프로젝트를 초기화하고 개발하고 배포합니다.
- [연결](managed-agents-connections.md): 도구 자격 증명을 구성합니다.
