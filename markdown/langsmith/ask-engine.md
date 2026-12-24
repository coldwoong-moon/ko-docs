<!-- 원문: https://docs.langchain.com/langsmith/ask-engine | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Engine에 질문하기

LangSmith와 Slack에서 LangSmith Engine에 질문해 트레이스를 조사하고, 자산을 만들고, 알림과 예약 검사를 구성합니다.

[LangSmith](https://smith.langchain.com)나 Slack에서 [LangSmith Engine](engine.md)에 질문하세요. Engine은 트레이스를 조사하고, 데이터셋과 평가자를 만들고, 알림을 구성하고, 후속 확인이나 반복 보고서를 예약합니다. Engine의 답변에는 근거가 되는 트레이스와 [Engine 권장 사항](engine-recommendations.md)으로 가는 링크가 포함됩니다.

## Engine에 질문할 수 있는 곳

다음 두 곳에서 Engine에 질문할 수 있습니다.

- **LangSmith**: [워크스페이스](administration-overview.md#workspaces) 어디에서나 오른쪽 위 헤더의 **Ask Engine**을 선택합니다. 셀프 호스팅 LangSmith와 BYOC에서는 버튼과 패널의 이름이 **Chat**입니다. 패널을 열고 닫으려면 `Cmd+I`(Mac) 또는 `Ctrl+I`(Windows/Linux)를 누르고, 새 대화를 시작하려면 `Cmd+Shift+O` 또는 `Ctrl+Shift+O`를 누릅니다.
- **Slack**: LangSmith Slack 앱이 설치된 채널에서 `@LangSmith Engine`을 멘션하거나 다이렉트 메시지를 보냅니다.

## 시작하기

LangSmith Cloud에서는 조직에서 사용할 수 있는 경우 청구 관리자가 LangChain이 제공하는 추론을 활성화할 수 있습니다. 그렇지 않으면 워크스페이스 관리자가 [모델 제공자](model-configurations.md)를 구성하고 Engine과의 대화에 사용하도록 활성화해야 합니다. 셀프 호스팅과 BYOC 배포에는 자체 모델 제공자가 필요합니다.

=== "LangSmith"

    LangSmith에서 Engine에 질문하는 방법은 다음과 같습니다.

    1. [LangSmith](https://smith.langchain.com)에서 [에이전트 환경](agent-environments.md), 데이터셋 또는 실험을 엽니다.
    2. 오른쪽 위 헤더에서 **Ask Engine**을 선택합니다.
    3. 트레이스, 오류 또는 평가에 대해 질문합니다.

=== "Slack"

    조직 구성원이라면 누구나 조직을 위해 Slack을 한 번 연결할 수 있습니다. Engine은 [Engine 알림](engine-notifications.md#notify-a-slack-channel)과 [알림](alerts.md#step-4-configure-notification-channel)에 쓰는 것과 동일한 LangSmith Slack 앱을 사용합니다.

    Slack에서 Engine에 질문하는 방법은 다음과 같습니다.

    1. **LangSmith 조직에 Slack 연결하기**

        `smith.langchain.com`을 사용한다면 [Connect Slack](https://smith.langchain.com/slack-install?skipOnboarding=true)을 엽니다. 페이지에 올바른 LangSmith 조직이 표시되는지 확인한 다음 **Continue to Slack**을 선택합니다.

        또는 LangSmith에서 **Settings** > **Organization Integrations**로 이동해 **Connect Slack**을 선택합니다.

    2. **LangSmith Slack 앱 승인하기**

        Slack 워크스페이스를 선택하고 앱을 승인합니다. 질문에 답하려면 Engine에 앱을 멘션한 메시지를 읽고 Slack 이메일 주소에 접근할 권한이 필요합니다.

        앱을 사용하려는 비공개 채널이 있다면 그 채널에 앱을 초대합니다.

    3. **채널이나 DM에서 @LangSmith Engine 멘션하기**

        아무 채널에서나 `@LangSmith Engine <request>`로 요청을 시작하거나 LangSmith Engine에 다이렉트 메시지를 보냅니다.

    4. **LangSmith 계정 연결하기**

        계정을 연결하지 않았거나 로그인이 만료된 경우 Engine이 본인에게만 보이는 로그인 링크를 보냅니다. 링크는 10분 뒤에 만료됩니다. Slack 이메일을 사용하는 LangSmith 계정으로 로그인하고 조직을 선택하세요. 그러면 Engine이 스레드에서 원래 요청에 답합니다.

## 요청할 수 있는 내용

요청의 범위를 좁히려면 에이전트 이름이나 LangSmith 링크를 포함하세요. 현재 열어 둔 페이지나 대화를 가리켜 요청할 수도 있습니다.

<a id="observability"></a>

### 트레이스, 스레드, 권장 사항 조사하기

Engine은 [에이전트와 환경](observability-concepts.md#agents-and-environments), 개별 [트레이스](observability-concepts.md#traces), 대화 [스레드](observability-concepts.md#threads), [Engine 권장 사항](engine-recommendations.md)을 분석합니다. 권장 사항의 경우 인용된 트레이스가 그 권장 사항을 뒷받침하는지도 확인할 수 있습니다.

<a id="engine"></a>

**프롬프트 예시:**

- `"What is the error rate on this agent today?"`
- `"Why did latency spike yesterday?"`
- `"Which open recommendations for the support bot matter most?"`
- `"Do the traces on this recommendation actually support it?"`
- `"Did the user seem frustrated in this thread, and did they get what they needed?"`
- `"Summarize what happened in this trace and show where time was spent"`

<a id="evaluation"></a>

### 자산과 시각화 만들기

Engine은 필터링한 트레이스로 [데이터셋](manage-datasets.md)을 만들고, LLM 판정자(LLM-as-judge) [평가자](evaluators.md)를 구축하고, [실험](analyze-an-experiment.md)을 비교하고, 점수를 매기기 전에 [주석 대기열](annotation-queues.md)의 실행이 대기열의 루브릭을 어디에서 충족하거나 충족하지 못하는지 설명할 수 있습니다. LLM 판정자 평가자가 사람 검토자와 얼마나 자주 일치하는지 확인하고 평가자를 개선하도록 도울 수도 있습니다.

일별 오류율이나 모델별 비용처럼 수치를 그림으로 보는 편이 더 쉬울 때, Engine은 LangSmith에서 답변 아래에 차트를 그립니다. Slack에서는 답글에 차트나 표를 첨부합니다. 다시 사용할 수 있는 것이 필요하면 워크스페이스 데이터를 다루는 [사용자 지정 앱](custom-apps.md)을 만들어 달라고 Engine에 요청하세요. 주석 대기열이 검토자에게 실행을 보여 주는 방식을 바꾸려면 [사용자 지정 보기](annotation-queue-custom-views.md)를 작성해 달라고 Engine에 요청하세요.

**프롬프트 예시:**

- `"Make a dataset from this week's thumbs-down traces"`
- `"Add an LLM-as-judge helpfulness evaluator to this agent"`
- `"How often does my helpfulness evaluator agree with human reviewers?"`
- `"Which experiment performed best, and what patterns appear in the failures?"`
- `"Show examples with errors in this dataset"`

### 이후 작업 준비하기

Engine은 시간이 지나는 동안 에이전트를 지켜볼 수 있습니다. 알림은 Slack에서 설정할 수 있으며, 워크스페이스에서 사용할 수 있는 경우 LangSmith에서도 설정할 수 있습니다. 일회성 후속 확인과 반복 보고서는 Slack에서만 동작합니다. 더 넓은 목적이 있다면 Engine이 추적하도록 [목표를 맡길](#hand-off-long-term-goals) 수도 있습니다.

| 요청 유형 | 예시 | 결과가 표시되는 곳 | 소유자와 실행 기간 |
| --- | --- | --- | --- |
| **알림** | `"Tell me if thumbs-down goes above 10%"` | Slack 채널에서 설정한 경우: 발생할 때마다 해당 채널에 새 메시지로 표시됩니다. LangSmith에서 설정한 경우: 웹훅처럼 직접 선택한 대상에 표시됩니다. | 에이전트 환경에서 공유됩니다. 필요한 권한이 있는 사람이 삭제할 때까지 실행됩니다. |
| **일회성 후속 확인**(Slack 전용) | `"Check again after tomorrow's deploy"` | 같은 Slack 스레드 | 개인용입니다. 확정한 시각에 한 번 실행되고, 결과를 게시한 뒤 종료됩니다. |
| **반복 보고서 또는 검사**(Slack 전용) | `"Every Monday, summarize feedback on the support bot"` | 새로운 내용이 있을 때만 같은 Slack 스레드 | 개인용입니다. 직접 중지하거나, 종료일이 지나거나, 중지 조건이 충족될 때까지 실행됩니다. |

<a id="set-up-alerts-follow-ups-and-scheduled-reports"></a>

#### 알림 만들기 및 관리하기

Engine은 일상적인 언어로 된 요청을 받아 [LangSmith 알림 규칙](alerts.md)을 만들고, 나열하고, 업데이트하고, 삭제하고, 테스트할 수 있습니다. `"Keep an eye on feedback"`처럼 요청에 수치가 없으면 Engine이 최근 7일을 살펴보고 승인할 임곗값을 제안합니다.

알림은 최근 1~60분 동안 에이전트 환경 하나의 수치 하나를 감시합니다. 실행 수, 오류 수 또는 오류율, 평균 지연 시간, 비용, 피드백 점수를 감시할 수 있습니다. p95 지연 시간, 토큰 수, 일일 예산, 둘 이상의 에이전트는 감시할 수 없습니다. 이 중 하나를 요청하면 Engine이 제한을 설명하고 만들 수 있는 가장 비슷한 알림을 제안합니다.

에이전트의 알림을 나열하려면 `"What alerts are on the support bot?"`라고 질문하세요. 필요한 권한이 있는 사용자는 알림을 업데이트하거나 삭제할 수 있습니다.

#### 후속 확인과 반복 보고서 예약하기

후속 확인과 반복 보고서는 Slack에서 동작합니다. 각 검사는 요청한 사람의 LangSmith 권한으로 실행되며 요청한 스레드에 결과를 게시합니다.

- **일회성 후속 확인**: 예를 들어 `"Check again after tomorrow's deploy"`라고 요청하면 Engine이 시각을 함께 확정합니다. 확정한 시각에 Engine이 검사를 실행하고, 같은 스레드에 결과를 게시한 뒤 종료합니다.
- **반복 보고서와 검사**: Engine이 첫 검사를 실행할 시점, 반복 주기, 종료 시점을 확정합니다. Slack의 시간대를 사용합니다. `"Every day until Friday, report on the checkout-v2 rollout"`처럼 종료일을 설정하거나 `"Check every 30 minutes until the deploy reaches production"`처럼 중지 조건을 설정하세요. 각 검사 후 Engine은 새로운 내용이 있을 때만 게시합니다.
- **나열 또는 중지**: `"What are you watching for me?"`라고 질문해 후속 확인과 반복 보고서를 나열한 다음, 중지할 항목을 Engine에 알려 주세요. 자신의 항목은 본인만 보거나 중지할 수 있으며, 한 번에 최대 3개까지 둘 수 있습니다.

#### 장기 목표 맡기기

일회성 답변이 아니라 지속적인 작업이 필요한 요청도 있습니다. Slack에서 `"Reduce agent cost by 30% this quarter"`처럼 더 넓은 목적을 공유하세요. Engine이 에이전트의 목표를 설정하겠다고 제안하고 지표를 함께 정합니다. LangSmith에서는 [목표 채팅](engine-goals.md#create-a-goal)에서 목표를 만드세요. 그러면 Engine이 시간이 지나는 동안 목표를 추적하고 권장 사항을 목표 아래에 등록합니다. 목표는 LangSmith Cloud에서만 사용할 수 있습니다.

### LangSmith 도움 받기

LangSmith 기능이 어떻게 동작하는지, 무언가를 어디에서 찾을 수 있는지 Engine에 질문하세요. Engine은 에이전트, 데이터셋, 평가자처럼 워크스페이스에 이미 있는 항목을 바탕으로 다음에 설정할 것을 제안할 수도 있습니다.

**프롬프트 예시:**

- `"How do I do this in LangSmith?"`
- `"What should I set up next?"`

<a id="prompt-engineering"></a>
<a id="playground"></a>

### 프롬프트 작업하기

[Playground](prompt-engineering-concepts.md#playground)와 [Prompt Hub](prompt-context-hub.md#prompts)에서 Engine은 프롬프트가 하는 일을 설명하고 변경을 제안할 수 있습니다.

Playground에서 **Optimize my prompt**를 선택하거나, 다시 작성하기, 새 도구, 출력 스키마를 Engine에 요청하세요. 워크스페이스에 따라 Engine은 열려 있는 프롬프트에 변경을 적용해 검토할 수 있게 하거나, 새 텍스트를 작성하고 어떤 메시지를 대체하는지 알려 주어 붙여 넣을 수 있게 합니다. 에이전트의 프롬프트를 개선하려면 에이전트의 트레이스를 살펴보고 바꿀 부분을 제안해 달라고 Engine에 요청하세요.

## 승인과 권한

모든 요청은 요청을 보낸 사람의 LangSmith 권한으로 실행되며, 각 작업에는 해당하는 접근 권한이 필요합니다. 검토 단계는 작업에 따라 다릅니다.

- **알림**: Engine은 알림을 만들거나 업데이트하거나 삭제하기 전에 제안하는 변경을 설명하고 승인을 요청합니다.
- **평가자**: LangSmith에서는 Engine이 평가자 초안을 작성하고 사용자가 검토해 만듭니다. Slack에서는 Engine이 평가자를 만들 수 있으며, 에이전트에 연결하기 전에 확인을 요청합니다.
- **목표**: Engine은 제안을 수락한 뒤에만 목표를 설정합니다.
- **기타 자산**: 실행으로 데이터셋을 만드는 것처럼 요청한 일부 작업은 별도의 확인 단계 없이 바로 적용됩니다.
- **Slack의 요청자 전용 답변**: 스레드의 모든 사람이 답변 버튼을 볼 수 있지만 요청한 사람만 선택할 수 있습니다. 다른 사람이 버튼을 선택하면 Engine이 그 사람에게만 보이게 알리고 아무것도 변경하지 않습니다.

## Slack에서 Engine에 질문하기

Slack에서 Engine은 조사 결과와 링크를 담아 스레드에 답글을 남깁니다.

- **스레드의 답글**: 조직에서 사용할 수 있는 경우, LangSmith 계정을 연결한 사용자는 `@LangSmith Engine`을 다시 멘션하지 않고 공개 스레드에 답글을 달 수 있습니다. Engine은 자신에게 보낸 답글에 응답하고 사람들이 서로 이야기할 때는 조용히 있습니다. 비공개 채널과 그룹 DM에서는 답글마다 `@LangSmith Engine`을 멘션하세요.
- **팀원의 후속 질문**: 팀원이 스레드에서 `@LangSmith Engine`을 멘션하면 Engine은 그 팀원 본인의 LangSmith 권한으로 실행됩니다. 팀원이 계정을 연결하지 않았다면 Engine이 먼저 본인에게만 보이는 로그인 안내를 보냅니다. Engine은 팀원의 계정이 접근할 수 있는 것만 읽을 수 있습니다. 채널에 이미 게시된 메시지는 채널 구성원에게 계속 보입니다.
- **채널의 트레이스 데이터**: 채널의 모든 사람이 Engine의 답글을 읽을 수 있으므로, Engine은 트레이스 입력, 출력, 개인 데이터를 채널에 붙여 넣지 않습니다. 대신 내용을 설명하고 링크를 제공합니다. 일대일 다이렉트 메시지에서는 본인만 답글을 볼 수 있으므로 Engine이 그 데이터를 포함할 수 있습니다.
- **Slack Connect 채널**: 다른 조직과 공유하는 채널에서도 Engine은 평소처럼 질문에 답합니다. 그 채널에서는 알림을 만들거나 후속 확인과 반복 보고서를 예약할 수 없습니다.

## 사용량과 청구

### LangSmith Cloud

사용할 수 있는 추론 옵션과 사용량 한도는 조직의 구성에 따라 다릅니다. 요금제에 대한 자세한 내용은 [LangChain 요금](https://www.langchain.com/pricing)을 참고하세요. 사용량과 청구 설정은 [청구 관리하기](billing.md)를 참고하세요.

#### 요청당 사용량 추정하기

LangChain이 제공하는 추론을 사용하면 Engine에 보내는 각 요청이 LSU를 소비합니다. 다음 추정치는 새 대화에서 보낸 새 요청을 기준으로 합니다. 실제 사용량은 Engine이 살펴보는 데이터의 양과 수행하는 단계에 따라 달라집니다.

| 작업 | 예상 LSU |
| --- | --- |
| 에이전트의 오류율을 확인하거나 메타데이터로 트레이스 필터링하기 | ~0.15 |
| 어제 배포로 오류율이 바뀌었는지 확인하기 | ~0.15 |
| 실패 유형에 대한 온라인 평가자 초안 작성하기 | ~0.15 |
| 오류율 알림 설정하기 | ~0.20 |
| 한 달 치 실행을 분석해 도구 재시도에 쓴 토큰 추정하기 | ~0.20 |
| 여러 턴으로 이루어진 스레드나 트레이스 요약하기 | ~0.25 |
| 스레드에서 환각이나 사용자의 불만 찾기 | ~0.25 |
| 이번 주에 실패가 가장 많은 도구의 순위 매기기 | ~0.25 |
| 실패한 트레이스에서 프롬프트나 도구 수정 제안하기 | ~0.30 |
| 에이전트를 위해 만들 평가자 추천하기 | ~0.35 |
| 주석 대기열의 사용자 지정 보기 작성하기 | ~0.35 |
| 두 실험을 비교하고 차이 요약하기 | ~0.65 |

후속 질문은 대화 앞부분의 컨텍스트를 바탕으로 하면 LSU를 더 적게 사용할 수 있습니다.

!!! note

    자체 모델 제공자 자격 증명을 사용하면 Engine은 LangSmith 이그레스 IP 주소에서 모델 제공자를 호출합니다. 모델 제공자나 프록시가 IP로 트래픽을 제한한다면 [IP 주소 허용 목록에 추가하기](cloud-platform-features.md#allowlist-ip-addresses)에 나열된 주소를 허용 목록에 추가하세요.

### 셀프 호스팅과 BYOC 배포

셀프 호스팅과 [BYOC](byoc.md) 배포에서 Engine은 직접 구성한 [모델 제공자](model-configurations.md)를 사용합니다. Engine에 질문해도 LSU를 소비하지 않습니다. 암호화 키, 제공자 구성, Helm 설정은 [셀프 호스팅 LangSmith에서 Insights와 Engine 채팅 구성하기](self-host-insights-chat.md)를 참고하세요.

## 문제 해결

- **Engine이 권한이 없다고 답하는 경우**: Engine은 LangSmith 워크스페이스 역할을 적용합니다. 데이터셋, 평가자, 알림을 만들려면 워크스페이스 관리자에게 필요한 역할이나 권한을 요청하세요.
- **LangSmith Cloud에서 Engine이 답하지 않게 된 경우**: LangChain이 제공하는 추론이 활성화되어 있고 사용량이 남아 있는지, 또는 구성한 모델 제공자를 사용할 수 있는지 확인하세요. 청구 관리자에게 사용량 한도 검토를, 워크스페이스 관리자에게 모델 구성 검토를 요청하세요.
- **패널 이름이 Chat인 경우**: 셀프 호스팅 LangSmith와 BYOC에서는 **Chat**을 선택해 Engine에 질문합니다.
- **LangSmith에서 Engine이 알림을 만들지 않는 경우**: LangSmith의 대화형 알림은 모든 워크스페이스에서 사용할 수 있는 것은 아닙니다. Slack에서 알림을 만들거나 [UI에서 구성](alerts.md)하세요.
- **Slack에서 `@LangSmith Engine`을 멘션해도 응답이 없는 경우**: 조직의 누군가가 **Settings** > **Organization Integrations**에서 Slack을 연결하고 채널에 LangSmith 앱을 초대했는지 확인하세요.
- **후속 확인이나 반복 보고서가 중지된 경우**: LangSmith 접근 권한을 잃으면 Engine이 후속 확인과 반복 보고서를 중지하고 스레드에 안내를 게시합니다. 관리자가 접근 권한을 복원한 뒤 다시 설정하세요. 알림은 만든 사람이 접근 권한을 잃어도 계속 실행됩니다.

## 함께 보기

- [LangSmith Engine](engine.md): 에이전트를 위한 권장 사항, 목표, 제안된 수정.
- [Engine 설정하기](engine-setup.md): 조직과 에이전트 환경에서 Engine을 활성화합니다.
- [Engine 알림](engine-notifications.md): Slack, Jira, 웹훅 알림을 구성합니다.
- [LangSmith의 알림](alerts.md): UI에서 임곗값 기반 알림 규칙을 구성합니다.
- [청구 관리하기](billing.md): 요금제, 지출 한도, 사용량을 관리합니다.
- [셀프 호스팅 LangSmith에서 Insights와 Engine 채팅 구성하기](self-host-insights-chat.md): 셀프 호스팅의 암호화 키와 모델 제공자 설정.
