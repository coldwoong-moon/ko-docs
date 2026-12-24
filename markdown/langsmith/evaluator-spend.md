<!-- 원문: https://docs.langchain.com/langsmith/evaluator-spend | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가자 지출 추적하고 제한하기

조직 전체 기본값이나 평가자별 재정의로 평가자의 주간 LLM 지출 상한을 설정해 평가자 비용을 예측 가능하게 유지합니다.

평가자별로 주간 LLM 지출 상한을 설정하면 한 평가자가 예산을 초과하는 것을 막을 수 있습니다. LangSmith는 이번 주 들어 지금까지의 평가자 지출을 추적하며, 월요일 오전 12시(UTC)에 초기화합니다. [조직 관리자](rbac.md#organization-admin)는 각 평가자가 [연결된 에이전트 환경과 데이터셋](evaluation-concepts.md#attach-an-evaluator-to-an-agent-environment-or-dataset)에 주간 상한을 설정할 수 있습니다. 상한은 조직 전체에 적용되는 단일 기본값일 수도 있고, 연결된 특정 에이전트 환경이나 데이터셋에 대한 사용자 지정 재정의일 수도 있습니다.

이 안내에서는 주간 평가자 지출 상한을 확인하고 구성하는 방법을 보여 줍니다.

!!! tip

    LangSmith는 비용 관리를 위해 [트레이스별, 모델별 비용 추적](cost-tracking.md)과 [추적 사용량 한도](usage-and-billing.md#usage-limits)도 제공합니다.

!!! warning

    지출 한도 설정은 OpenAI, Anthropic, Gemini 모델에 사용할 수 있습니다. 지출 한도는 LangSmith에 [가격이 구성된](cost-tracking.md#create-a-new-or-modify-an-existing-model-price-entry) 지원 모델의 실행에 대해서만 적용됩니다. 한도에 의존하기 전에 모델 가격을 확인하세요. 한도가 설정되면 지원되지 않는 모델은 평가자에서 사용할 수 없습니다.

!!! note

    UI에서는 이번 주 들어 지금까지의 기간을 **this week**로 표시합니다.

## 한도가 적용되는 방식

LangSmith는 각 평가자 실행이 완료된 뒤 지출을 기록한 다음, 월요일 오전 12시(UTC)부터 현재까지의 지출을 합산합니다. 합계가 유효 한도에 도달하면 LangSmith는 연결된 그 에이전트 환경이나 데이터셋에서 평가자를 일시 중지합니다. 진행 중인 실행이 완료되면서 합계가 상한을 약간 넘을 수 있으므로 지출이 잠시 소폭 초과될 수 있습니다.

에이전트와 트레이스에는 영향이 없습니다. 지출 한도가 초기화되거나 한도를 [수동으로 올릴](#override-the-default-for-an-attached-environment-or-dataset) 때까지 평가자만 점수 생성을 멈춥니다.

## 지출 보기와 제어

| 보기 | 위치 | 보거나 변경할 수 있는 사람 |
|------|------------------|--------------------------|
| [Evaluators 페이지 대시보드](#evaluators-page-dashboard) | 왼쪽 사이드바의 **Evaluators** | 모든 워크스페이스 멤버 |
| [Evaluators 테이블](#evaluators-table)(Spend, Spend Status) | 왼쪽 사이드바의 **Evaluators** | 모든 워크스페이스 멤버 |
| [Environments & Datasets 탭](#environments-datasets-tab-on-an-evaluator) | 평가자를 열고 **Environments & Datasets** | 모든 워크스페이스 멤버 |
| [조직 기본 지출 한도](#set-an-organization-default-spend-limit) | **Settings** > **Organization** > **Usage Limits** > **Organization**(Enterprise 전용) | 보기에는 `organization:read`, 편집에는 `organization:usage-controls:manage` |
| [평가자별 재정의](#override-the-default-for-an-attached-environment-or-dataset) | 평가자 편집 > **Advanced** > **Spend limit** | 모든 멤버가 볼 수 있으며, 편집에는 `organization:usage-controls:manage` 필요 |

- **[첫 한도 설정하기](#set-an-organization-default-spend-limit)**

    조직 **Settings**를 열어 조직의 모든 워크스페이스에 걸쳐 모든 에이전트 환경과 데이터셋에 대한 모든 평가자 연결에 적용되는 단일 주간 상한을 정의합니다.

- **[환경이나 데이터셋 하나에 대해 재정의하기](#override-the-default-for-an-attached-environment-or-dataset)**

    평가자에 연결된 특정 에이전트 환경이나 데이터셋의 한도를 사용자 지정합니다.

## 평가자 지출 보기

다음 UI 위치에서 지출을 확인할 수 있습니다.

### Evaluators 페이지 대시보드

왼쪽 사이드바에서 **Evaluators** 페이지로 이동합니다. 페이지 위쪽에 워크스페이스 전체의 주간 보기가 표시됩니다.

- **Daily evaluator spend**: 일별 지출을 평가자별로 나누어 보여 주는 누적 막대 차트입니다.
- **Evaluator spend this week**: 모든 평가자의 총 USD 지출과 지난주 대비 변화입니다.
- **Evaluator traces this week**: 모든 평가자의 총 트레이스 수와 지난주 대비 변화입니다.
- **Weekly evaluator spend limits**: 지출이 많은 순으로 정렬한 목록입니다. 각 행에는 평가자, 연결된 에이전트 환경이나 데이터셋, `$ spent / $ limit` 대비 진행률 표시줄이 표시됩니다. 머리글에는 한도에 도달했거나(**Limit hit**) **On pace to hit limit** 상태인 연결의 수가 표시됩니다.

페이지 머리글의 **Prev week**와 **Next week** 컨트롤을 사용해 주간 보기를 이동합니다.

같은 위젯이 데이터셋 하나 또는 환경 하나로 범위가 한정되어 두 개의 탭에도 나타납니다. 하나는 **Datasets & Experiments**에 있는 데이터셋의 **Evaluators** 탭이고, 다른 하나는 **Tracing** 페이지에 있는 에이전트 환경의 **Online Evaluators** 탭입니다.

### Evaluators 테이블

같은 페이지의 Evaluators 테이블에는 다음 항목이 있습니다.

- **Spend (this week)**: 월요일 오전 12시(UTC) 이후 연결된 모든 에이전트 환경과 데이터셋에서 평가자가 사용한 총 LLM 비용입니다. LLM을 호출하지 않는 평가자(예: 코드 평가자), 비활성화된 평가자, 연결된 에이전트 환경이나 데이터셋이 없는 평가자에는 값이 표시되지 않습니다.
- **Spend Status**: 다음 중 하나입니다.

    - **Under limits**: 연결된 에이전트 환경이나 데이터셋 중 적어도 하나에 한도가 있으며, 상한에 도달한 것은 없습니다.
    - **N limit hit**: 평가자가 연결된 하나 이상의 에이전트 환경이나 데이터셋에서 한도에 도달했습니다. 숫자는 일시 중지된 개수를 나타냅니다.
    - **Unlimited**: 설정된 한도가 없습니다.
    - LLM을 호출하지 않는 평가자(예: 코드 평가자)와 연결된 에이전트 환경이나 데이터셋이 없는 평가자에는 값이 표시되지 않습니다.

### 평가자의 Environments & Datasets 탭

평가자를 열고 **Environments & Datasets** 탭을 선택하면 환경별 또는 데이터셋별 지출과 한도를 볼 수 있습니다.

- **Spend (this week)**: 월요일 오전 12시(UTC) 이후 그 환경이나 데이터셋에서 평가자가 사용한 총 LLM 비용입니다.
- **Percent of Spend Limit**: 월요일 오전 12시(UTC) 이후의 지출을 한도 대비로 보여 주는 진행률 표시줄입니다.
- **Weekly Limit**: 그 환경이나 데이터셋의 유효 주간 한도로, 조직 기본값 또는 사용자 지정 재정의입니다.

연결 관리에 대해서는 [평가자 관리하기](evaluators.md)를 참고하세요.

## 조직 기본 지출 한도 설정하기

조직 관리자는 조직의 모든 워크스페이스에 걸쳐 모든 평가자의 연결된 에이전트 환경과 데이터셋에 적용되는 단일 주간 상한을 설정합니다. 기본값은 워크스페이스마다 하나가 아니라 조직마다 하나입니다.

!!! note

    조직 기본값은 [Enterprise 플랜](https://docs.langchain.com/langsmith/pricing-plans)에서 사용할 수 있습니다. 설정하고 편집하려면 `organization:usage-controls:manage` [권한](rbac.md)이 필요합니다.

1. **Settings** > **Organization** > **Usage Limits**로 이동해 **Organization** 탭을 선택합니다.
1. **Evaluator spend limit**에 USD 금액을 입력합니다. 단위는 `/ week`입니다. 한도를 두지 않으려면 비워 둡니다.
1. **Save**를 클릭합니다.

조직 기본값이 설정되어 있지 않으면 사용자 지정 재정의가 구성되지 않은 한 연결된 에이전트 환경과 데이터셋에는 제한이 없습니다. 기본값을 지우면 현재 그 값을 상속하는 모든 연결된 에이전트 환경과 데이터셋에서 상한이 제거됩니다.

기본값을 변경하면 이를 상속하는 연결된 에이전트 환경과 데이터셋만 업데이트됩니다. 사용자 지정 재정의는 유지됩니다.

## 연결된 환경이나 데이터셋의 기본값 재정의하기

조직 관리자는 평가자에 연결된 특정 에이전트 환경이나 데이터셋의 기본값을 재정의할 수 있습니다.

1. 왼쪽 사이드바에서 **Evaluators**로 이동해 평가자를 엽니다.
1. 오른쪽 위의 **Edit evaluator** 아이콘을 클릭합니다.
1. **Source**에서 특정 에이전트 환경이나 데이터셋을 선택합니다.
1. **Filters**와 **Sampling Rate**를 지나 스크롤한 다음 **Advanced**를 펼칩니다.
1. **Spend limit** 필드에 사용자 지정 USD 금액을 설정합니다. 단위는 `/ week`입니다.
1. 평가자 구성을 **저장**합니다.

필드 아래의 힌트 텍스트는 현재 값이 조직 기본값인지 사용자 지정 한도인지 보여 줍니다. 재정의를 조직 기본값으로 되돌리려면 **Reset to organization default**를 클릭합니다.

`organization:usage-controls:manage` 권한이 없는 멤버는 한도를 볼 수 있지만 변경할 수는 없습니다. 읽기 전용 보기에는 다음 중 하나가 표시됩니다.

- `Unlimited / week (organization default)`
- `$<amount> / week (organization default)`
- `$<amount> / week (custom limit)`

## 한도에 도달했을 때

연결된 에이전트 환경이나 데이터셋의 주간 지출이 유효 한도에 도달하면 다음과 같이 됩니다.

- LangSmith가 그 환경이나 데이터셋의 새 실행에 대해 평가자 실행을 중지합니다.
- Evaluators 테이블의 **Spend Status** 열에 **N limit hit**가 표시되고, **Weekly evaluator spend limits** 위젯에 해당 에이전트 환경이나 데이터셋이 나타납니다.
- 건너뛴 실행은 나중에 채워지지 않습니다. 지출 한도가 초기화되거나 한도를 [수동으로 올리면](#override-the-default-for-an-attached-environment-or-dataset) 새 실행에 대한 평가가 자동으로 재개됩니다.

## 모델 가격 구성하기

지출 한도가 설정되면 평가자는 지원되는 모델(OpenAI, Anthropic, Gemini)에서만 실행할 수 있으며, 그 모델에 가격이 구성되어 있어야 합니다. 가격이 구성되지 않은 모델은 평가자에서 사용할 수 없습니다.

평가자가 사용하는 모델의 가격은 [모델 가격](cost-tracking.md#create-a-new-or-modify-an-existing-model-price-entry)에서 구성합니다.

## 문제 해결

**평가자를 만들 때 문제가 생기는 경우**: 한도가 설정되어 있으면 평가자는 [모델 가격](cost-tracking.md#create-a-new-or-modify-an-existing-model-price-entry)에 가격 항목이 있는 지원 모델(OpenAI, Anthropic, Gemini)을 사용해야 합니다.

**LangSmith 지출이 LLM 제공자의 청구서와 일치하지 않는 경우**: LangSmith는 제공자의 청구가 아니라 [모델 가격](cost-tracking.md#create-a-new-or-modify-an-existing-model-price-entry)에 구성된 모델별 요율로 지출을 계산합니다. 제공자가 할인을 적용하거나, 맞춤 계약이 있거나, LangSmith에 추가하지 않은 모델 변형을 사용하면 차이가 생길 수 있습니다.

## 관련 리소스

- [평가자 관리하기](evaluators.md)
- [LLM-as-a-judge 온라인 평가자 설정하기](online-evaluations-llm-as-judge.md)
- [비용 추적](cost-tracking.md)
- [모델 가격](cost-tracking.md#create-a-new-or-modify-an-existing-model-price-entry)
- [청구](https://docs.langchain.com/langsmith/billing)
