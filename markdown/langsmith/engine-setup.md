<!-- 원문: https://docs.langchain.com/langsmith/engine-setup | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Engine 설정하기

조직에 LangSmith Engine을 활성화하고, 에이전트 환경에서 켜고, 분석 대상을 구성합니다.

[LangSmith Engine](engine.md)은 두 단계로 설정합니다. 먼저 [조직 관리자](rbac.md#organization-admin)가 조직에 Engine을 활성화합니다. 그런 다음 [워크스페이스 관리자나 워크스페이스 편집자](rbac.md#workspace-roles), 또는 워크스페이스에서 `issues:read`와 `issues:create`를 부여하는 사용자 지정 역할을 가진 사용자가 각 에이전트 환경에 Engine을 켭니다. Engine이 실행되면 워크스페이스 관리자, 워크스페이스 편집자, `issues:update`를 포함하는 사용자 지정 역할이 특정 트레이스에 집중하도록 [Engine을 구성](#configure-engine)할 수 있습니다.

!!! note

    LangSmith 클라우드가 아닌 환경의 사전 요구 사항은 [셀프 호스팅 LangSmith](engine-self-hosted.md)나 [BYOC](engine-byoc.md) 설정 가이드를 따르세요.

## 조직에 Engine 활성화하기

이 절차는 LangSmith 클라우드에 적용됩니다. 다른 배포에서는 [셀프 호스팅 LangSmith](engine-self-hosted.md#turn-on-engine-in-langsmith)나 [BYOC](engine-byoc.md) 설정 단계를 따르세요.

!!! note

    Engine을 활성화하려면 [**조직 관리자**](rbac.md#organization-admin)여야 합니다. 관리자를 찾으려면 **Settings**를 열고 **Access and Security** 아래의 **Members**를 선택한 다음 **Organization Admin** 역할이 있는 구성원을 찾으세요.

1. **Engine 설정 열기**

    [LangSmith 콘솔](https://smith.langchain.com)에서 왼쪽 아래의 **Settings**를 클릭한 다음 **Engine** 아래의 **Engine**을 선택합니다.

2. **Enable Engine 켜기**

    **Enable Engine**을 켜고 AI 기능 이용 약관에 동의합니다. 대화 상자에는 다음 제품 내 고지가 그대로 표시됩니다.

    > LangSmith AI 기능은 LangChain이 관리하는 추론을 바탕으로 관측 가능성 워크플로에 지능을 더합니다. LangSmith AI를 활성화하면 팀이 이슈를 더 빨리 발견하고, 더 똑똑한 평가를 실행하고, 더 안정적인 LLM 애플리케이션을 만들 수 있습니다. 이 기능을 활성화하면 조직의 트레이스 데이터가 LangChain이 관리하는 LLM 키로 처리됩니다. 서비스 약관이 적용됩니다.

Engine이 활성화되면 워크스페이스 관리자나 워크스페이스 편집자, 또는 워크스페이스에서 `issues:read`와 `issues:create`를 부여하는 사용자 지정 역할을 가진 사용자가 에이전트 환경에 Engine을 설정할 수 있습니다. 이후 설정을 변경하려면 `issues:update`가 필요하며, 워크스페이스 관리자와 워크스페이스 편집자에게도 이 권한이 있습니다. 워크스페이스 뷰어는 둘 다 할 수 없습니다.

## 에이전트 환경에 Engine 켜기

1. **Engine 열기**

    LangSmith 워크스페이스에서 에이전트를 선택하고 **Engine**으로 이동합니다. 페이지 상단의 환경 전환기에서 [에이전트 환경](agent-environments.md)을 선택한 다음 **Set up Engine**을 클릭합니다.

2. **Engine이 집중할 대상 지정하기(선택 사항)**

    집중 대상 단계가 나타나면 범주를 선택하거나 Engine에 지침을 주어 분석 방향을 안내합니다.

3. **저장소 추가하기(선택 사항)**

    저장소 연결은 선택 사항이지만 권장합니다. Engine이 소스 코드를 읽을 수 있으면 더 나은 권장 사항을 제시하기 때문입니다. [저장소를 연결하는 이유](engine.md#why-connect-a-repository)를 참고하세요. 워크스페이스에 아직 저장소 연결이 없으면 **Connect GitHub**나 **Connect GitLab**을 클릭합니다. 그런 다음 **Select GitHub Repository**나 **Select GitLab Repository**에서 Engine이 사용할 저장소를 검색해 선택하고, 필요하면 저장소마다 하위 폴더와 브랜치를 설정합니다. GitHub App이 접근할 수 있는 저장소만 표시됩니다. 권한을 업데이트하려면 **Manage app access**를 클릭합니다. GitHub App 설정, GitLab, 조직 승인은 [저장소에 Engine 연결하기](engine-repositories.md)를 참고하세요. 저장소 없이 계속하려면 **Skip connecting for now**를 선택합니다. 다른 설정 단계가 있으면 **Next**를 클릭합니다.

    Engine이 각 트레이스를 그 트레이스를 만든 커밋과 짝지을 수 있도록 트레이스에 `revision_id`도 설정하세요. 그러면 Engine은 실제로 실행된 코드를 바탕으로 추론합니다. 예를 들어 지표가 나빠졌을 때 두 릴리스 사이에 출시된 커밋을 비교합니다. [트레이스에 코드 버전 기록하기](add-metadata-tags.md#record-the-code-version-on-traces)를 참고하세요.

4. **Slack 알림 설정하기(선택 사항)**

    Slack 단계가 나타나면 Slack 워크스페이스를 선택합니다. 연결된 워크스페이스가 없으면 **Connect Slack**을 클릭하고 Slack을 승인합니다. **Select a channel**에서 채널을 선택합니다. **Notify when**에서 보낼 이벤트를 선택합니다. **Recommendation created**(심각도로 제한 가능), **New traces linked to recommendation**, **Fix PR ready**가 있습니다. **Add channel**을 클릭하고, 다른 채널을 추가하려면 다시 클릭합니다. Slack 없이 계속하려면 **Skip connecting for now**를 선택합니다. 다른 대상은 [Engine 알림](engine-notifications.md)을 참고하세요.

5. **분석 시작하기**

    마지막 단계에서 **Start analyzing**을 클릭합니다. 각 설정 단계에는 **Back** 옆에 환경의 트레이스 양을 기준으로 한 예상 월 비용 범위가 표시됩니다. Engine은 **Standard** [분석 수준](engine.md#set-the-analysis-level)으로 분석하며 나중에 바꿀 수 있습니다. 첫 분석은 최대 30분이 걸릴 수 있습니다. 그동안 Engine은 이후 모든 분석에서 컨텍스트로 사용하는 에이전트 개요 문서를 생성합니다.

LangSmith 클라우드에서는 첫 분석이 실행되는 동안 [목표를 설정](engine-goals.md)할 수 있습니다.

이러한 선택은 나중에 [Engine 구성하기](#configure-engine)에서 모두 바꿀 수 있습니다. 에이전트 개요 문서를 검토하고 고치려면 [에이전트에 대한 컨텍스트 제공하기](#give-context-on-your-agent)를 참고하세요.

<a id="turn-on-engine-on-self-hosted-langsmith"></a>

## 셀프 호스팅 LangSmith나 BYOC에서 Engine 켜기

[셀프 호스팅 LangSmith](engine-self-hosted.md#turn-on-engine-in-langsmith)나 [BYOC](engine-byoc.md)의 사전 요구 사항을 완료한 다음 [에이전트 환경에 Engine 켜기](#turn-on-engine-for-an-agent-environment)를 따르세요. 첫 분석에 소스 코드를 포함하려면 **Start analyzing**을 클릭하기 전에 저장소를 연결하세요.

## Engine 구성하기

에이전트의 **Engine** 페이지에서 상단의 환경 전환기로 환경을 선택한 다음 **Configure Engine** 아이콘을 클릭해 **Engine settings** 패널을 엽니다. 이 패널에서 에이전트에 대한 컨텍스트를 Engine에 제공하고 Linear를 연결합니다. 패널에는 다른 곳에서 다루는 설정도 있습니다.

- **Code repository**와 **Context repository**: Engine이 이슈를 진단할 때 읽는 GitHub 저장소와 GitLab 프로젝트를 연결하거나 업데이트합니다. 저장소나 프로젝트마다 자체 **Subfolder**와 **Branch**(기본값은 저장소의 기본 브랜치)를 지정할 수 있습니다. Context Hub 저장소를 연결하면 Engine이 지침, 문서, 연결된 스킬에 대한 수정을 제안할 수 있습니다. [저장소에 Engine 연결하기](engine-repositories.md)를 참고하세요.
- **Notifications**: [Engine 알림](engine-notifications.md)을 참고하세요.
- **Agent Server**: Engine이 이슈 트레이스를 재생할 기준 Agent Server를 설정합니다. 조건을 충족하는 LangSmith 클라우드 배포에서 Engine이 제안한 수정을 자동으로 검증하려면 **Verify fixes with preview Agent Servers**를 선택합니다. [수정 자동 검증하기](engine-fix-validation.md)를 참고하세요.
- **Analysis level**: [분석 수준 설정하기](engine.md#set-the-analysis-level)를 참고하세요.
- **Spend limit**: 환경의 지출 한도를 바꾸려면 [조직 관리자](rbac.md#organization-admin)여야 합니다. [지출 한도 설정과 사용량 모니터링](engine.md#set-spend-limits-and-monitor-usage)을 참고하세요.
- **Pause**와 **Delete all issues**: [Engine 일시 중지 또는 권장 사항 삭제하기](#pause-engine-or-delete-its-recommendations)를 참고하세요.

### 에이전트에 대한 컨텍스트 제공하기

첫 분석 중에 Engine은 에이전트의 목적, 아키텍처, 핵심 지표를 설명하는 에이전트 개요 문서를 생성합니다. Engine은 모든 분석에서 이를 컨텍스트로 사용하므로 문서의 정확성이 권장 사항의 품질에 영향을 줍니다. **Agent overview**에서 문서를 편집해 Engine이 트레이스에서 추론할 수 없는 관련 컨텍스트를 추가하고 내용이 정확한지 확인하세요. 문서의 **User Preferences** 섹션에는 Engine이 [권장 사항에 대한 사용자의 조치에서 학습한](engine.md#how-engine-learns-from-your-actions-on-recommendations) 내용도 모이므로 여기에서 그 보정 내용을 검토하고 고칠 수 있습니다.

### Engine이 집중할 대상 지정하기

LangSmith 클라우드에서는 개선하려는 결과에 Engine이 집중하도록 [목표를 설정](engine-goals.md)하세요. 우선시하거나 무시할 영역처럼 다른 지침을 주려면 [에이전트 개요](#give-context-on-your-agent)의 **User Preferences** 섹션을 편집합니다. 셀프 호스팅 LangSmith에서는 대신 **Engine settings** 패널의 **Preferences**에서 범주를 선택합니다.

### Engine이 집중할 트레이스 지정하기

Engine이 중요한 트레이스에 집중하게 하면 분석이 정밀해지고 LSU 낭비가 줄어듭니다. 환경의 트레이스에 여러 종류의 실행이 섞여 있고 그중 일부만 분석하게 하려면 트레이스 범위(**Focus on specific traces** 컨트롤)를 사용하세요. 예를 들어 에이전트의 Production 환경이 사용자 대화와 예약된 상태 검사를 모두 받는다면 범위를 `Run Name is chat`으로 지정해 Engine이 상태 검사를 무시하게 합니다. 기본적으로 Engine은 환경의 모든 트레이스를 분석합니다.

[**Engine settings**](#configure-engine) 패널의 **Trace filters** 섹션에서 범위를 설정합니다. 편집 내용은 자동으로 저장됩니다.

필터 편집기로 범위 조건을 추가합니다. 종류마다 조건을 하나씩, **최대 두 개**까지 추가할 수 있습니다.

- **Run Name**: 실행 이름이나 에이전트 이름을 고릅니다. 값 필드는 환경의 최근 트레이스에 있는 실행 이름으로 자동 완성됩니다.
- **Metadata**: 메타데이터 키를 고른 다음 값을 고릅니다. 둘 다 환경의 최근 실행에 있는 메타데이터로 자동 완성됩니다.

조건을 추가하려면 필드 선택기에서 종류를 선택하고 값을 채운 다음 **Add**를 클릭합니다. 각 조건은 `Run Name is chat`이나 `env is prod` 같은 칩으로 나타납니다. 조건을 제거하려면 칩의 **×**를 클릭합니다.

!!! note

    **범위 제한 사항:** 범위 필터는 실행 이름 조건과 메타데이터 조건만 받습니다. 피드백 키, 평가자 이름, 점수 임계값으로 Engine의 검사 범위를 지정할 수는 없습니다. 특정 평가자의 점수가 낮은 트레이스에 Engine이 집중하게 하려면 [에이전트 개요](#give-context-on-your-agent)에 설명하거나, LangSmith 클라우드에서는 그 피드백을 읽는 지표로 [목표](engine-goals.md)를 설정하세요. Engine은 이미 모든 피드백 신호를 자동으로 반영합니다. [Engine이 트레이스를 선택하는 방식](engine.md#how-engine-selects-traces)을 참고하세요.

범위는 Engine이 권장 사항을 만들고 에이전트 개요 문서를 작성하기 위해 분석하는 트레이스를 결정합니다. 범위를 바꿔도 Engine이 즉시 다시 실행되지는 않습니다. 다음 분석부터 적용됩니다.

### Linear에 연결하기

**Linear**에서 **Connect**를 클릭하고 팀을 선택한 다음, 필요하면 새 이슈를 넣을 프로젝트를 선택하고 **Save changes**를 클릭합니다. Engine은 자신이 만든 Linear 이슈에 대한 링크를 계속 유지하지만, 이후 Linear에서 편집한 내용을 동기화하지는 않습니다. Engine의 권장 사항을 모두 삭제해도 기존 Linear 티켓은 삭제되지 않습니다. [Linear 이슈 만들기](engine-recommendations.md#create-a-linear-issue)를 참고하세요.

## Engine 일시 중지 또는 권장 사항 삭제하기

Engine은 비용과 성능의 균형을 맞추도록 조정된 동적 일정에 따라 트레이스를 검사합니다. 기존 권장 사항을 삭제하지 않고 환경 검사를 멈추려면 [**Engine settings**](#configure-engine) 패널에서 **Pause**를 클릭합니다. 검사를 다시 시작하려면 **Resume**을 클릭합니다.

환경의 권장 사항과 Engine 설정을 영구적으로 제거하려면 같은 패널에서 **Delete all issues**를 클릭합니다. 되돌릴 수 없습니다.

조직 전체에서 Engine을 끄려면 조직 관리자가 **Settings** > **Engine**에서 **Enable Engine**을 끕니다. 그러면 조직의 모든 자동 Engine 실행과 이후 Engine 청구가 중단됩니다.

## 함께 보기

- [LangSmith Engine](engine.md): Engine의 동작 방식, 학습 방식, 비용.
- [목표 설정하기](engine-goals.md): Engine에 개선할 대상을 알려 주고 지표로 진행 상황을 추적합니다.
- [권장 사항 검토하기](engine-recommendations.md): Engine의 권장 사항을 검토하고 조치합니다.
- [저장소에 Engine 연결하기](engine-repositories.md): Engine이 코드를 읽고 풀 리퀘스트를 열 수 있도록 저장소를 연결합니다.
- [Engine 알림](engine-notifications.md): Engine이 권장 사항을 제시하면 Slack, Jira, 웹훅으로 알림을 받습니다.
