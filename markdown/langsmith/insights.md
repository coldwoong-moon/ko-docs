<!-- 원문: https://docs.langchain.com/langsmith/insights | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Insights로 사용 패턴과 실패 모드 발견하기

LangSmith Insights를 사용해 에이전트의 트레이스를 지속적으로 카테고리로 분류하고, 사용 패턴과 실패 모드가 시간에 따라 어떻게 변하는지 추적하고, 결과를 공유합니다.

Insights는 에이전트의 트레이스를 지속적으로 카테고리와 하위 카테고리로 분류하므로, 트레이스를 하나씩 검토하지 않아도 사용자가 무엇을 요청하는지, 에이전트가 어떻게 동작하는지, 어디에서 실패하는지 볼 수 있습니다. 트래픽에 대해 질문하는 것으로 인사이트를 시작합니다. Insights는 최근 트레이스에서 카테고리를 만든 다음 새 대화가 도착할 때마다 카테고리에 할당하므로, 차트와 지표가 항상 최신 상태로 유지됩니다.

에이전트의 Insights 페이지에는 에이전트의 모든 인사이트가 속한 [환경](agent-environments.md) 레이블과 함께 나열됩니다. UI에서 만든 인사이트는 **Production**에 속합니다.

!!! note

    Insights는 LangSmith Plus 및 Enterprise [플랜](https://docs.langchain.com/langsmith/pricing-plans)에서 사용할 수 있습니다. 셀프 호스팅 LangSmith에서 연속 Insights를 사용하려면 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb)가 있는 v0.18 이상이 필요합니다. 그 밖의 셀프 호스팅 설치에서는 대신 [배치 보고서](insights-batch-reports.md)를 생성합니다. 설치가 어떤 모드를 사용하는지 확인하려면 [Insights가 연속으로 실행되는지 확인하기](https://docs.langchain.com/langsmith/self-host-insights-chat#check-whether-insights-runs-continuously)를 참고하세요.

## Insights의 동작 방식

각 인사이트는 두 단계로 동작합니다.

1. **카테고리 만들기**: Insights는 최근 트레이스의 샘플(기본적으로 지난 7일의 트레이스 최대 500개)을 요약하고 요약을 최상위 카테고리와 하위 카테고리로 그룹화합니다. 첫 빌드는 인사이트를 만들 때 시작되며 최대 30분이 걸릴 수 있습니다.
1. **새 대화 분류하기**: Insights는 도착하는 대화를 샘플링합니다. 샘플링한 대화마다 요약을 작성하고, [어트리뷰트](#add-attributes)가 있으면 추출하고, 가장 잘 맞는 카테고리와 하위 카테고리를 할당합니다. 대화는 [스레드](threads.md)이거나 스레드에 속하지 않은 트레이스입니다. Insights는 스레드가 환경의 [스레드 유휴 시간](rules.md#set-the-thread-idle-time)(기본값 10분) 동안 유휴 상태였을 때 분석합니다.

카테고리는 저절로 바뀌지 않습니다. [카테고리를 새로 고치면](#refresh-categories) 이미 카테고리가 있는 트레이스는 이를 유지하고, 새 대화는 새로 고친 카테고리를 사용합니다.

각 인사이트는 Insights가 만들고 관리하는 세 개의 [자동화 규칙](rules.md)으로 실행됩니다. 이 규칙은 환경의 **Online Evaluators** 탭에 나타나지 않습니다. LangSmith Cloud에서는 워크스페이스에서 켤 수 있는 자동화 규칙의 최대 개수에 포함되며, 규칙이 한도를 초과하는 인사이트는 [일시 정지](#check-the-status-of-an-insight)됩니다.

## 사전 준비

- Insights용 모델 접근 권한: Insights가 사용하는 각 모델 제공자의 API 키가 워크스페이스에 저장되어 있어야 합니다. 키를 확인하거나 추가하려면 인사이트를 만들 때 **Configure**를 클릭하거나 기존 인사이트에서 **Edit**을 클릭한 다음, [모델 선택하기](#select-models) 절에서 **API keys**를 클릭합니다. 워크스페이스 전체의 모델 설정은 [모델 설정](https://docs.langchain.com/langsmith/model-configurations)을 참고하세요.
- 에이전트 환경을 볼 수 있는 [권한](https://docs.langchain.com/langsmith/organization-workspace-operations#projects). 접근 정책이 환경에서 볼 수 있는 트레이스를 제한하면 Insights는 그 환경의 인사이트를 표시하지 않습니다.
- 인사이트를 만들고 카테고리를 새로 고치는 `rules:create` 권한, 편집하는 `rules:update` 권한, 삭제하는 `rules:delete` 권한.

## 인사이트 만들기

=== "UI"

    인사이트를 만들려면 다음과 같이 합니다.

    1. [에이전트 전환기](https://docs.langchain.com/langsmith/navigate-agents)에서 에이전트를 선택하고 왼쪽 메뉴에서 **Insights**를 클릭합니다.
    1. Insights에 이미 인사이트가 나열되어 있으면 **New insight**를 클릭합니다.
    1. **What do you want to know about your users?** 아래에 질문을 입력합니다. 예: "What do users ask for most?"
    1. (선택 사항) 첫 빌드 전에 설정을 바꾸려면 **Configure**를 클릭합니다. [인사이트 설정하기](#configure-an-insight)를 참고하세요.
    1. **Run analysis**를 클릭합니다.

    Insights는 질문을 바탕으로 인사이트의 이름을 정하고 요약 지침을 작성한 다음 카테고리를 만들기 시작합니다. 빌드가 실행되는 동안 Insights는 트레이스 수집, 트레이스 요약, 트레이스를 카테고리로 그룹화, 카테고리 저장 단계를 표시합니다. 빌드가 끝나면 인사이트가 새 대화를 분류하기 시작합니다.

=== "SDK"

    [Python SDK](https://docs.langchain.com/langsmith/smith-python-sdk)를 사용해 프로덕션 로그처럼 LangSmith 외부에 저장된 채팅 기록으로 인사이트를 만들 수 있습니다.

    `generate_insights()`를 호출하면 SDK는 다음을 수행합니다.

    1. 채팅 기록을 LangSmith에 트레이스로 업로드합니다.
    1. 그 트레이스에 대한 인사이트를 만들고 카테고리를 만들기 시작합니다.
    1. `link`가 [LangSmith UI](https://smith.langchain.com)에서 인사이트를 여는 객체를 반환합니다. 빌드가 끝날 때까지 링크에는 진행 상황이 표시됩니다.

    !!! note

        워크스페이스에 제공자의 키가 없으면 `generate_insights()`는 전달한 키를 워크스페이스 시크릿으로 저장합니다. SDK는 호출당 최대 1,000개의 채팅 기록을 업로드합니다.

    === "Python"

        ```python
        import os
        from langsmith import Client

        client = Client()

        chat_histories = [
            [
                {"role": "user", "content": "how are you"},
                {"role": "assistant", "content": "good!"},
            ],
            [
                {"role": "user", "content": "do you like art"},
                {"role": "assistant", "content": "only Tarkovsky"},
            ],
        ]

        report = client.generate_insights(
            chat_histories=chat_histories,
            name="Customer Support Topics - March 2024",
            instructions="What are the main topics and questions users are asking about?",
            openai_api_key=os.environ["OPENAI_API_KEY"],  # optional if already set as workspace secret
        )

        # client.poll_insights(report=report)
        ```

    빌드가 끝날 때까지 기다리려면 보고서를 `poll_insights()`에 전달하세요.

=== "CLI"

    [LangSmith CLI](langsmith-cli.md)는 JSON 설정 파일로 인사이트를 만들고 카테고리를 만들기 시작합니다.

    ```bash
    langsmith insights create --project "<environment-tracer-session-name>" --config insights.json --wait
    ```

    `<environment-tracer-session-name>`을 인사이트가 분석할 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 바꾸세요.

    파일 형식과 인사이트를 새로 고치고, 나열하고, 업데이트하는 명령은 [인사이트 관리하기](langsmith-cli.md#manage-insights)를 참고하세요.

## 인사이트 읽기

Insights에는 인사이트마다 지난 14일의 상위 카테고리가 있는 카드가 표시됩니다. 카드를 클릭하면 인사이트가 열립니다.

열린 인사이트에는 [상태](#check-the-status-of-an-insight), 마지막으로 트레이스를 분류한 시각, 선택한 시간 범위에 대한 다음 보기가 표시됩니다.

- **Top categories**: 각 카테고리에서 분류된 트레이스 수입니다. 카테고리를 클릭하면 차트와 테이블이 그 카테고리에 집중됩니다.
- **Categories over time**: UTC 기준 카테고리별 일간 개수입니다. **Trends**는 카테고리마다 선을 그리고, **Volume**은 카테고리를 쌓아 분류된 총합을 보여 줍니다. **Categories updated** 표시는 인사이트의 카테고리가 마지막으로 바뀐 시점을 나타냅니다.
- **Breakdown table**: 각 카테고리의 설명, 트레이스 수, Number 및 Boolean [어트리뷰트](#add-attributes) 값, 피드백 점수, 오류율, P50 및 P99 지연 시간, P50 토큰, P50 비용입니다. Boolean 어트리뷰트는 어트리뷰트가 참인 트레이스의 비율을 표시합니다. String 어트리뷰트는 테이블에 나타나지 않습니다. 카테고리를 펼치면 하위 카테고리가 표시됩니다. 하위 카테고리나 하위 카테고리가 없는 카테고리를 클릭하면 새 탭에서 해당 트레이스가 열립니다.

시간 범위를 바꾸려면 **Share** 옆의 범위 메뉴를 사용합니다. 지난 7일, 14일, 30일을 표시하며 기본값은 14일입니다.

개수에는 Insights가 분류한 트레이스만 포함됩니다. 예를 들어 샘플링 비율이 10%이면 트래픽의 약 10분의 1을 포괄합니다. 총량을 측정하는 데 쓰지 말고 카테고리를 비교하고 추세를 따라가는 데 사용하세요.

### 인사이트의 상태 확인하기

인사이트 이름 아래의 상태 줄은 새 대화를 분류하고 있는지, 그렇지 않다면 무엇을 해야 하는지 알려 줍니다.

- **Building categories**: 첫 빌드가 실행 중입니다. 상태에 현재 단계가 표시됩니다.
- **Continuously analyzing**: 인사이트가 활성 상태입니다. 상태에 샘플링 비율이 표시됩니다.
- **Paused**: [샘플링 비율](#choose-runs)이 0%이거나 인사이트의 자동화 규칙 일부가 없습니다. 비율이 0%이면 더 높은 비율을 설정하세요. 규칙이 없다면 워크스페이스가 규칙 한도에 도달한 것입니다. 사용하지 않는 규칙을 끄거나 삭제한 다음 **Refresh categories**를 클릭해 다시 만드세요.
- **Off**: 인사이트가 새 대화를 분석하지 않습니다. 예를 들어 일회성 배치 보고서에서 저장된 설정이 그렇습니다. 시작하려면 샘플링 비율을 설정하세요.
- **Not live**: 인사이트를 시작하려면 먼저 빌드가 필요합니다. **Build categories**나 **Refresh categories**를 클릭하세요. 마지막 빌드에서 분류할 트레이스를 찾지 못했다면 인사이트의 [필터](#choose-runs)를 확인하세요.

첫 빌드가 실패하면 Insights는 인사이트 자리에 모델 API 키가 없거나 유효하지 않다는 등의 오류를 표시합니다. 설정을 고치려면 **Review**를, 실패한 빌드를 제거하려면 **Dismiss**를 클릭하세요.

### 이전 배치 보고서의 인사이트

연속 분석 이전에 만든 배치 보고서의 저장된 설정은 인사이트로 나타납니다. 일정에 따라 실행되던 것은 새 대화를 분류합니다. 나머지는 샘플링 비율을 설정할 때까지 **Off** 상태입니다. 일정은 더 이상 보고서를 시작하지 않습니다.

과거 보고서는 더 이상 보고서 페이지로 열리지 않습니다. 각 보고서가 분류한 대화는 보고서가 포괄한 날짜에 대해 해당 인사이트의 차트에 나타납니다. 과거 보고서의 핵심 요약과 카테고리 통계를 읽으려면 [`langsmith insights get`](langsmith-cli.md#manage-insights)을 사용하세요.

## 인사이트 설정하기

기존 인사이트를 변경하려면 인사이트를 열고 **Edit**을 클릭합니다. 첫 빌드 전에 이 옵션을 설정하려면 [인사이트를 만들 때](#create-an-insight) **Configure**를 클릭하세요.

편집 내용은 저장한 뒤 분석되는 대화에 적용되며, 이미 카테고리가 있는 트레이스는 이를 유지합니다. 인사이트의 카테고리를 변경하면 인사이트가 저장되고 빌드가 시작되므로 버튼이 **Save and run**으로 표시됩니다.

### 실행 선택하기

- **Add filters (optional)**: 특정 실행만 포함하는 조건을 선택합니다. Insights는 항상 루트 실행을 분석합니다. 필터 아래에는 지난주에 일치한 대화 수가 표시됩니다.
- **Choose sampling rate**: 들어오는 대화 중 Insights가 분석하는 비율입니다. 비율이 높을수록 결과의 대표성이 높아지고 비용도 늘어납니다. 0%이면 인사이트가 일시 정지됩니다.

비율을 설정하지 않으면 Insights는 지난주에 일치한 대화를 바탕으로 주당 약 1,000개의 대화를 목표로 비율을 선택합니다. 일치한 대화가 1,000개 미만이면 비율은 100%입니다. Insights는 이 비율을 한 번만 설정하며 트래픽이 변해도 조정하지 않습니다.

### 모델 선택하기

Insights는 두 가지 모델을 사용합니다.

- **요약 모델**: 각 트레이스를 요약하고 어트리뷰트를 추출합니다. 컨텍스트 윈도가 큰 빠른 모델이 적합합니다.
- **분류 모델**: 트레이스를 카테고리로 그룹화하고 새 트레이스를 카테고리에 할당합니다. 추론 능력이 뛰어난 모델이 적합합니다.

워크스페이스의 기본 Insights 모델을 사용하려면 **Recommended**를, 각 모델을 직접 고르려면 **Custom**을 선택합니다.

기본값을 보려면 **Settings** > **Workspace** > **Models** > **Feature Access**로 이동합니다. **Insights (Summarization)** 행과 **Insights (Thinking)** 행을 찾으세요. 행에 기본 모델이 없으면 Insights는 그 행에서 사용할 수 있는 첫 번째 모델을 사용합니다. 사용할 수 있는 모델이 없으면 Insights는 OpenAI 모델을 사용하며, 이 경우 워크스페이스에 OpenAI API 키가 필요합니다. 자세한 내용은 [Feature Access](https://docs.langchain.com/langsmith/model-configurations#feature-access)를 참고하세요.

**API keys**를 클릭해 워크스페이스에 각 모델 제공자의 키가 있는지 확인하세요.

### 카테고리 만들기

기본적으로 **AI Suggested**를 사용하면 Insights가 첫 빌드에서 카테고리와 하위 카테고리를 찾습니다. 최상위 카테고리를 직접 설정하려면 **Custom**을 선택하고 각각 이름과 설명이 있는 카테고리를 최대 10개까지 추가하세요. 이 경우에도 Insights는 빌드마다 그 안의 하위 카테고리를 찾습니다.

인사이트를 편집할 때 카테고리를 추가하거나, 제거하거나, 이름을 바꿀 수 있습니다. 저장하면 새 카테고리로 빌드가 시작됩니다.

### 어트리뷰트 추가하기

어트리뷰트는 감성이나 사용자 만족도처럼 각 트레이스의 속성을 담으며, 분석 테이블이 카테고리별로 보고합니다. 어트리뷰트를 추가하려면 **Add Attribute**를 클릭하고 다음을 설정합니다.

- **Name**: 어트리뷰트의 이름입니다. Number 및 Boolean 어트리뷰트에서는 분석 테이블의 열 이름이 됩니다.
- **Type**: **Boolean**, **Number** 또는 **String**.
- **What should Insights look for?**: 요약 모델이 속성을 추출할 때 사용하는 설명입니다.
- **Filter**: Boolean 어트리뷰트에만 해당합니다. 선택하면 Insights는 어트리뷰트가 참인 트레이스만 분류하고 집계합니다. 예를 들어 에이전트가 실수한 대화에 인사이트를 집중시킬 때 사용합니다.

### 인사이트 삭제하기

인사이트를 삭제하려면 인사이트를 열고 **Edit**을 클릭한 다음 설정 맨 아래의 **Delete**를 클릭합니다. 인사이트를 삭제하면 새 트레이스 분류가 중지됩니다. 이미 분류한 트레이스는 카테고리를 유지합니다.

## 카테고리 새로 고치기

카테고리는 자동으로 새로 고쳐지지 않습니다. 최근 트레이스의 새 샘플로 인사이트의 카테고리를 다시 만들려면 인사이트를 열고 **Refresh categories**를 클릭합니다.

빌드가 끝날 때까지 새 대화는 현재 카테고리를 계속 사용합니다. 실행되는 동안 인사이트에는 **Refreshing categories**가 표시됩니다. 빌드가 실패하면 **Refresh failed**가 표시되고 현재 카테고리가 유지됩니다. 빌드에서 사용할 수 있는 카테고리를 찾지 못하면 **Categories not updated**가 표시됩니다.

## 인사이트 공유하기

인사이트를 공유하려면 인사이트를 열고 **Share**를 클릭합니다.

- **Copy link**: 시간 범위와 선택한 카테고리를 포함해 보이는 그대로의 인사이트 링크를 복사합니다.
- **Download CSV**: 테이블에 표시된 내용과 관계없이 모든 카테고리와 하위 카테고리를 전체 통계와 함께 다운로드합니다.
- **Download PDF**: 차트와 전체 분석을 다운로드합니다. 이 옵션은 차트 데이터를 모두 불러온 뒤에 사용할 수 있습니다.

## Slack으로 업데이트 보내기

Insights는 인사이트에 대한 업데이트를 Slack 채널에 게시할 수 있습니다. LangSmith 조직에 Slack 워크스페이스가 연결되어 있어야 합니다. 연결되어 있지 않으면 인사이트 설정의 **Slack notifications** 절에 **Connect Slack** 버튼이 표시됩니다. 셀프 호스팅 LangSmith에서는 먼저 운영자가 [Slack 앱을 설정](https://docs.langchain.com/langsmith/self-host-slack)해야 합니다.

Slack으로 업데이트를 보내려면 다음과 같이 합니다.

1. 인사이트 설정에서 **Slack notifications**로 이동해 채널을 선택합니다.
1. 원하는 업데이트를 켭니다.

    - **Categories ready**: 인사이트의 카테고리가 처음 만들어졌을 때와 새로 고쳐질 때마다 게시합니다.
    - **Digest**: 상위 카테고리와 그 변화를 일정에 따라 게시합니다. **Daily**나 **Weekly**를 선택한 다음 요일과 시각을 선택하세요. 일정은 처음 설정한 브라우저의 시간대를 사용합니다.

1. **Save**를 클릭합니다.

각 업데이트에는 인사이트의 이름, 포괄하는 기간, Insights가 분류한 트레이스 수, 샘플링 비율이 표시됩니다. 상위 다섯 개 카테고리가 트레이스 수와 함께 나열되고, 주요 변화가 최대 세 개 표시됩니다. 새로 나타난 카테고리나 이전 기간 이후 트레이스 비중이 5퍼센트포인트 이상 움직인 카테고리입니다. **Open in LangSmith**를 클릭하면 업데이트가 포괄하는 날짜의 인사이트가 열립니다.

업데이트를 중지하려면 두 옵션을 모두 끄고 저장하세요.

## 비용 관리하기

Insights는 분석하는 대화마다 모델을 호출하므로 비용은 다음에 따라 달라집니다.

- **샘플링 비율과 트래픽**: 샘플링된 대화마다 요약 모델을 한 번, 분류 모델을 한 번 호출합니다. 샘플링 비율은 트래픽에 맞춰 조정되지 않으므로 트래픽이 급증하면 비용이 늘어납니다.
- **대화 크기**: 대화가 길수록 요약 모델에 더 많은 토큰을 보냅니다.
- **카테고리 빌드**: 빌드마다 최대 500개의 트레이스를 요약하고 분류 모델로 그룹화합니다.

비용을 줄이려면 [샘플링 비율](#choose-runs)을 낮추거나, 필터를 추가하거나, 더 작은 모델을 [선택](#select-models)하세요.

## 제한 사항

- Insights는 정확히 일치하는 카테고리가 없더라도 각 트레이스에 가장 잘 맞는 카테고리 하나를 할당합니다.
- Insights는 트레이스의 입력, 출력, 오류, 피드백, 스레드 메시지를 읽습니다. 트레이스 메타데이터는 읽지 않습니다.
- 에이전트 환경에는 최대 100개의 인사이트를 둘 수 있습니다.
- 워크스페이스는 한 번에 최대 세 개의 인사이트에 대해 카테고리를 만들 수 있습니다.

## 함께 보기

- [셀프 호스팅 LangSmith에서 배치 Insights 보고서 생성하기](insights-batch-reports.md)
- [LangSmith CLI로 인사이트 관리하기](langsmith-cli.md#manage-insights)
- [Engine과 Insights의 차이](https://docs.langchain.com/langsmith/engine#how-engine-differs-from-insights)
- [모델 접근 설정하기](https://docs.langchain.com/langsmith/model-configurations)
- [스레드 수준 온라인 평가자 설정하기](online-evaluations-multi-turn.md)
