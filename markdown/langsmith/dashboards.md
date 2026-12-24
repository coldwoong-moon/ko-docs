<!-- 원문: https://docs.langchain.com/langsmith/dashboards | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 대시보드로 에이전트 모니터링하기

대시보드는 [트레이스](observability-concepts.md#traces) 데이터를 요약해 추세를 파악하고 에이전트의 상태를 모니터링할 수 있게 해 줍니다. [LangSmith UI](https://smith.langchain.com)에서 미리 만들어진 대시보드는 **Monitoring** 페이지의 **Analytics** 탭에, 사용자 지정 대시보드는 사이드바의 **Workspace** 아래 **Dashboards** 페이지에 있습니다.

LangSmith는 두 가지 대시보드 유형을 제공합니다.

- **미리 만들어진 대시보드**: 모든 [에이전트 환경](agent-environments.md)에 대해 자동으로 생성됩니다.
- **사용자 지정 대시보드**: 필요에 맞게 설정할 수 있는 차트 모음입니다. [플랫폼 설정](platform-setup.md)에 따라 두 가지 환경이 제공됩니다.

    - [**사용자 지정 대시보드**](#custom-dashboards): LangSmith Cloud US와 [SmithDB를 쿼리](https://docs.langchain.com/langsmith/self-host-smithdb-features)하는 LangSmith Self-hosted 설치에서 사용할 수 있습니다.
    - [**사용자 지정 대시보드(레거시)**](#custom-dashboards-legacy): LangSmith Cloud EU/APAC과 ClickHouse를 쿼리하는 LangSmith Self-hosted 설치에서 사용할 수 있습니다.

## 미리 만들어진 대시보드

미리 만들어진 대시보드는 트레이스 수, 오류율, 토큰 사용량 같은 필수 지표를 다룹니다. 환경의 미리 만들어진 대시보드를 열려면 **Tracing** 페이지 오른쪽 위의 **Dashboard**를 클릭하세요.

**Monitoring**의 **Analytics** 탭에는 에이전트가 필요하며, 대시보드 선택기는 두 유형을 탭으로 나눕니다. **Environments**에는 에이전트의 각 환경에 대한 미리 만들어진 대시보드가, **Custom**에는 그 에이전트의 [리소스 태그](https://docs.langchain.com/langsmith/set-up-resource-tags)가 붙은 사용자 지정 대시보드가 나열됩니다. 태그가 없는 사용자 지정 대시보드는 에이전트의 선택기에 나타나지 않습니다.

### 대시보드 구역

미리 만들어진 대시보드는 다음 구역으로 나뉩니다.

| 구역 | 표시 내용 |
| :------ | :------------ |
| Traces | 트레이스 수, 지연 시간, 오류율. [트레이스](observability-concepts.md#traces)는 하나의 작업과 관련된 [실행](observability-concepts.md#runs)의 모음입니다. 예를 들어 사용자 요청이 에이전트를 시작시키면 그 에이전트 호출의 모든 실행이 같은 트레이스에 속합니다. |
| LLM Calls | LLM 호출 수와 지연 시간. 실행 유형이 "llm"인 모든 실행을 포함합니다. |
| Cost & Tokens | 전체 및 트레이스별 토큰 수와 비용을 토큰 유형별로 나눠 보여 줍니다. 비용은 [LangSmith의 비용 추적](log-llm-trace.md#provide-token-and-cost-information)으로 측정합니다. |
| Tools | 도구 이름별로 나눈 도구 실행의 실행 수, 오류율, 지연 시간 통계. 실행 유형이 "tool"인 실행을 포함합니다. 가장 자주 나타나는 상위 5개 도구로 제한됩니다. |
| Run Types | 루트 실행의 바로 아래 하위 실행에 대한 실행 수, 오류율, 지연 시간 통계. 에이전트의 상위 수준 실행 경로를 이해하는 데 도움이 됩니다. 가장 자주 나타나는 상위 5개 실행 이름으로 제한됩니다. |
| Feedback Scores | 가장 자주 나타나는 상위 5개 피드백 유형의 집계 통계. 수치 피드백은 평균 점수를, 범주형 피드백은 범주별 개수를 차트로 보여 줍니다. |

### 그룹화

그룹화(group by)를 사용해 [사용자](users.md#group-charts-by-user)별로, 또는 에이전트에 중요한 [실행 태그나 메타데이터](add-metadata-tags.md) 키별로 데이터를 나눌 수 있습니다. 전역 그룹화 설정은 대시보드 오른쪽 위에 있으며, 이미 그룹화가 적용된 **Tool**과 **Run Type**을 제외한 모든 차트에 적용됩니다.

!!! note

    실행에 메타데이터를 추가할 때는 특정 실행(예: LLM 호출)뿐만 아니라 트레이스에도 같은 메타데이터를 두는 것이 좋습니다. 메타데이터와 태그는 상위 실행에서 하위 실행으로, 또는 그 반대로 전파되지 않습니다. 트레이스 차트와 LLM 호출 차트를 모두 메타데이터 키로 묶어 보려면 트레이스(루트 실행)와 LLM 실행 모두에 그 [메타데이터를 붙여야](add-metadata-tags.md) 합니다.

## 사용자 지정 대시보드

!!! note

    LangSmith [Cloud](https://docs.langchain.com/langsmith/cloud) US와 [SmithDB를 쿼리](https://docs.langchain.com/langsmith/self-host-smithdb-install#step-6-switch-queries-to-smithdb)하는 LangSmith [Self-hosted](https://docs.langchain.com/langsmith/self-hosted) 설치에서 사용할 수 있습니다.

에이전트에 가장 중요한 지표를 추적하는 맞춤형 차트 모음을 만듭니다.

### 새 대시보드 만들기

1. 사이드바의 **Workspace** 아래에서 **Dashboards**를 선택합니다.
1. **+ Dashboard**를 클릭합니다.
1. 대시보드의 이름과 설명을 입력합니다.
1. **Create**를 클릭합니다.

### 대시보드에 차트 추가하기

1. 대시보드에서 **+ Chart**를 클릭해 **Create Chart** 창을 엽니다.
1. **Choose chart name** 아래에 이름을 입력합니다. 비워 두면 **Sum of total tokens Chart**처럼 지표에서 이름을 가져옵니다.
1. (선택 사항) 창 제목 옆의 **+ Add description**을 클릭해 차트를 설명합니다.

창의 오른쪽에는 **Last 7 days**처럼 위쪽에 있는 시간 범위에 대한 차트가 미리보기로 표시되고, 그 아래에 일치하는 실행이 나열됩니다. 미리보기는 지표를 하나 이상 고르면 나타납니다.

### 차트 설정

#### 템플릿으로 시작하기(선택 사항)

템플릿으로 시작하려면 **Start from template** 아래에서 하나를 선택합니다. 템플릿은 다음과 같은 일반적인 관측 사용 사례를 다룹니다.

- 시간에 따른 오류율
- 모델별 평균 지연 시간
- 실행 수
- LLM 실행의 비율(%)
- 시간에 따른 토큰 사용량

또는 **Search templates**로 다른 템플릿을 찾을 수 있습니다.

#### 데이터 소스 고르기

**Choose agent or dataset** 아래에서 **+ Add**를 클릭해 소스를 찾습니다. 팝오버 위쪽의 **Tracing**과 **Datasets** 탭으로 두 소스 유형을 전환합니다.

- **Tracing**: 차트마다 하나 이상의 에이전트 환경을 추가합니다. 선택한 각 환경은 에이전트 이름과 환경(예: **Production**)을 보여 주는 칩으로 나타납니다. LangSmith는 선택한 환경을 각각 따로 표시하지 않고, 모든 환경의 실행을 하나의 집합으로 합칩니다. 환경별로 결과를 나누려면 [Group by](#filter-and-group)를 사용하세요.
- **Datasets**: 차트마다 데이터셋을 하나 고릅니다.

    - 두 번째 데이터셋을 선택하면 이전 데이터셋이 별도의 안내 없이 대체됩니다.
    - 차트는 환경 또는 데이터셋 중 한쪽에서만 데이터를 가져옵니다. 환경이 선택된 상태에서 데이터셋을 고르거나 그 반대로 하면 기존 선택이 지워집니다.

#### 지표 고르기

**Pick metric** 아래의 목록에서 지표를 고릅니다.

| 지표 | 설명 | 집계 |
| :----- | :---------- | :----------- |
| Count | 실행 수. | 없음 |
| Latency | `latency_seconds`에 대한 집계. | Average, Percentile(p50 또는 p99) |
| Time to first token | `first_token_seconds`에 대한 집계. | Percentile(p50 또는 p99), Average |
| Tokens | Total, Input, Output 토큰 중에서 고릅니다. | Sum, Average, Percentile |
| Cost | Total, Input, Output 비용 중에서 고릅니다. | Sum, Average, Percentile |
| Feedback | 피드백 키를 선택합니다. | Average, Minimum, Maximum |
| Ratio | 각각 자체 필터가 있는 지표로 분자와 분모를 정의합니다. 오류율, LLM 실행 비중 등에 유용합니다. | 없음 |

지표를 고르면 해당하는 경우 카드에 **Variant**와 **Aggregation** 드롭다운이 표시됩니다. 예를 들어 **Tokens** 지표의 기본값은 **Total** 변형과 **Sum** 집계입니다. 한 차트에서 지표를 비교하려면 **+ Add another metric**을 클릭하세요. 여러 지표로 필터링하는 방법은 다음의 [필터링하고 묶기](#filter-and-group) 절을 읽어 보세요.

#### 필터링하고 묶기

필터로 차트에 나타날 데이터를 좁히고, 그룹으로 여러 계열로 나눕니다.

!!! note

    LangSmith에는 두 가지 필터링 환경이 있으며, 페이지마다 다르게 보일 수 있습니다. 사용 중인 페이지의 필터 컨트롤을 확인해 어느 쪽이 적용되는지 알아보세요.

    - **쿼리를 입력하는 검색 표시줄(보통 왼쪽에 범위 선택기가 있음)**: [트레이스 필터링하기](filter-traces.md)를 참고하세요.
    - **필터 칩을 만드는 Add filter 버튼**: [트레이스 필터링하기(ClickHouse)](filter-traces-in-application.md)를 참고하세요.

차트 편집기의 검색 표시줄 환경에서는 각 지표 카드에 **Traces**와 **Runs** 탭이 표시됩니다. 지표에 필터가 생기기 전까지 검색 표시줄은 **+ Filter** 뒤에 숨겨져 있습니다. 차트별 단계는 [검색 표시줄로 필터링하기](#filter-with-the-search-bar) 또는 [필터 칩으로 필터링하기](#filter-with-filter-chips)를 참고하세요.

데이터셋 소스는 두 환경 모두에서 필터를 지원하지 않습니다. 데이터는 선택한 데이터셋으로 한정됩니다.

**그룹화**는 다음 두 가지 방법 중 하나로 같은 차트에 여러 계열을 만듭니다.

1. **Group by**: 어트리뷰트 하나를 기준으로 데이터를 자동으로 여러 계열로 나눕니다. 사용할 수 있는 어트리뷰트는 Run Name, Run Type, Tag, Environment, [Metadata](add-metadata-tags.md)(`metadata.ls_model_name` 같은 경로 사용), [User](users.md#group-charts-by-user)(`user_id` 메타데이터 키), Feedback Key(**Count** 지표에서만 사용 가능)입니다. 그룹은 빈도순으로 정렬되며 상위 20개로 제한됩니다.
1. **Data series**: **Add another metric** 버튼으로 지표를 직접 추가합니다. 각 계열은 자체 필터를 가질 수 있으므로, 예를 들어 같은 차트에서 "상태가 error인 개수"와 "상태가 success인 개수"를 비교할 수 있습니다.

!!! note

    하나의 차트에서 그룹화와 여러 지표는 함께 사용할 수 없습니다. 그룹화 어트리뷰트는 하나만 허용됩니다. 도넛, 순위 막대, 테이블 차트는 여러 데이터 계열을 지원하지 않습니다(추가 계열은 제외되거나 차단됩니다).

#### 검색 표시줄로 필터링하기

차트 필터는 에이전트 환경의 실행 테이블과 같은 검색 표시줄과 쿼리 구문을 사용합니다. 각 지표 카드가 자체 필터를 가지므로 **Pick metric** 아래의 구역은 **Group by**로 표시되고 **+ Add Group**만 있습니다. 테이블 차트에는 지표 카드가 없습니다. 테이블 차트에서는 **Pick metric** 대신 필터 하나와 그 뒤에 **grouped by** 및 **+ Add Group**이 있는 **Filter & group** 구역이 표시됩니다.

지표를 고르면 지표 카드에 필터가 나타납니다.

- **Traces**와 **Runs**: 지표가 무엇을 셀지 고릅니다. 새 지표의 기본값인 **Traces**는 루트 실행하고만 일치합니다. **Runs**는 하위 실행을 포함한 모든 실행과 일치합니다.
- **+ Filter**: 검색 표시줄을 엽니다. 범위 선택기는 쿼리가 일치할 실행을 정합니다. **Traces**는 **Root run**과 **Any run** 범위를 제공하고, **Runs**에는 **Single run** 범위가 추가됩니다. 쿼리 구문과 필터링할 수 있는 필드는 [쿼리 구문](filter-traces.md#query-syntax)과 [필드](filter-traces.md#fields)를, 각 범위가 무엇과 일치하는지는 [필터가 일치할 대상 고르기](filter-traces.md#choose-what-a-filter-matches)를 참고하세요.
- **Saved filters**: 선택한 각 에이전트 환경의 [저장된 필터](filter-traces.md#save-a-filter)를 환경별로 나열합니다. 하나를 선택하면 지표의 필터와 **Traces** 또는 **Runs** 선택이 대체됩니다. 차트에서 사용할 수 있는 실행 수준의 저장된 필터만 나열됩니다.
- **Clear**: 지표의 필터를 제거합니다.

비율 지표에서는 지표 카드의 필터가 분자와 분모 모두에 적용됩니다. **Numerator**와 **Denominator**는 각각 개별 실행과 일치하는 자체 필터도 받습니다.

[필터 작성기 구문](trace-query-syntax.md#filter-query-language)을 사용하는 필터가 있는 차트를 열면 편집기가 그 필터를 검색 표시줄 구문으로 변환합니다. 필터를 변환할 수 없으면 편집기가 오류를 표시하고 저장된 차트는 그대로 둡니다.

#### 필터 칩으로 필터링하기

필터가 나타나는 위치는 차트의 지표 수에 따라 다릅니다.

- **지표가 하나일 때**: **Filter & group** 구역에 **+ Add Filter**가 하나 있습니다. 그 지표에 적용됩니다.
- **지표가 여러 개일 때**: **Pick a metric** 아래의 각 지표 카드 안에 자체 **+ Add Filter**가 있습니다. 차트 전체에 적용되는 별도의 필터는 없습니다.
- **비율**: **Numerator**와 **Denominator**가 각각 자체 **+ Filter**도 받습니다.

새 필터는 [실행](observability-concepts.md#runs) 수준에서 일치합니다. 범위를 넓히려면 필터 선택기 아래쪽의 **Advanced** 하위 메뉴를 열고 [트레이스](observability-concepts.md#traces)(루트 실행) 수준에서 일치하는 **Trace**나, 트리 안의 실행이 하나라도 일치하면 전체 트레이스 트리를 포함하는 **Tree**를 고릅니다. 그러면 **Advanced** 항목에 **Advanced Tree Filter**처럼 활성 범위의 이름이 표시됩니다. 옆의 **X**를 클릭하면 실행 필터로 되돌아갑니다. 분자와 분모 필터에는 **Advanced** 하위 메뉴가 없으며 항상 실행 수준에서 일치합니다. 필터 구문은 [트레이스 필터링하기(ClickHouse)](filter-traces-in-application.md)를 참고하세요.

#### 시각화 고르기

**Choose visualization** 아래에서 유형을 고릅니다.

- 선
- 누적 막대
- KPI
- 순위 막대
- 도넛
- 테이블

### 차트 저장하고 관리하기

- **Create**를 클릭해 차트를 대시보드에 저장합니다.
- 차트 오른쪽 위의 점 세 개 버튼을 클릭해 차트를 편집하거나 삭제합니다.
- 차트 오른쪽 위의 선 세 개 버튼을 클릭하고 **+ Clone**을 선택해 차트를 복제합니다. 원본과 같은 설정으로 새 차트 생성 창이 열립니다.

### 대시보드 배치하기

- **차트 순서 바꾸기**: 차트의 머리글을 끌어 격자 안에서 옮깁니다.
- **대시보드 시간 범위**: 대시보드 위쪽에서 한 번 설정합니다. 자체 버킷 크기를 재정의하지 않는 한 모든 차트가 이 범위를 사용합니다.
- **대시보드 복제하기**: 대시보드 머리글의 복사 아이콘을 사용합니다. [미리 만들어진 대시보드](#prebuilt-dashboards)를 복제하면 차트가 완전히 편집할 수 있는 사용자 지정 차트로 변환됩니다.

## 사용자 지정 대시보드(레거시)

!!! note

    LangSmith [Cloud](https://docs.langchain.com/langsmith/cloud) EU/APAC 고객과 ClickHouse를 쿼리하는 LangSmith [Self-hosted](https://docs.langchain.com/langsmith/self-hosted) 설치에서 사용할 수 있습니다.

에이전트에 가장 중요한 지표를 추적하는 맞춤형 차트 모음을 만듭니다.

### 새 대시보드 만들기

1. 사이드바의 **Workspace** 아래에서 **Dashboards**를 선택합니다.
1. **+ Dashboard**를 클릭합니다.
1. 대시보드의 이름과 설명을 입력합니다.
1. **Create**를 클릭합니다.

### 대시보드에 차트 추가하기

1. 대시보드에서 **+ New Chart**를 클릭해 차트 생성 창을 엽니다.
1. 차트의 이름과 설명을 입력합니다.
1. 차트를 설정합니다.

### 차트 설정

#### 환경 선택하고 실행 필터링하기

- 지표를 추적할 에이전트 환경을 하나 이상 선택합니다.
- **Chart filters** 구역을 사용해 일치하는 실행을 좁힙니다. 이 필터는 차트의 모든 데이터 계열에 적용됩니다. 자세한 내용은 [트레이스 필터링하기(ClickHouse)](filter-traces-in-application.md) 안내를 참고하세요.

#### 지표 고르기

- 드롭다운 메뉴에서 지표를 골라 차트의 y축을 설정합니다. 환경과 지표를 선택하면 LangSmith가 차트의 미리보기와 일치하는 실행을 보여 줍니다.
- 지연 시간, 토큰 사용량, 비용 같은 일부 지표는 단위가 같은 여러 지표를 비교할 수 있습니다. 예를 들어 프롬프트 토큰과 완성 토큰을 한 차트에서 보고 싶을 수 있습니다. 각 지표는 별도의 선으로 나타납니다.

#### 데이터 나누기

차트에 여러 계열을 만드는(즉 차트에 여러 선을 그리는) 방법은 두 가지입니다.

1. **Group by**: [실행 태그나 메타데이터](add-metadata-tags.md), 실행 이름, 실행 유형으로 실행을 묶습니다. 선택한 필드에 따라 데이터를 자동으로 여러 계열로 나눕니다. 기본적으로 빈도 상위 5개 요소를 사용하며 최대 20개까지 설정할 수 있습니다.
1. **Data series**: 개별 필터로 여러 계열을 직접 정의합니다. 하나의 지표 안에서 세부 데이터를 비교할 때 유용합니다.

#### 차트 유형 고르기

- 시각화에 사용할 선 차트 또는 막대 차트를 고릅니다.

### 차트 저장하고 관리하기

- **Save**를 클릭해 차트를 대시보드에 저장합니다.
- 차트 오른쪽 위의 점 세 개 버튼을 클릭해 차트를 편집하거나 삭제합니다.
- 차트 오른쪽 위의 선 세 개 버튼을 클릭하고 **+ Clone**을 선택해 차트를 복제합니다. 원본과 같은 설정으로 새 차트 생성 창이 열립니다.

## 대시보드 연결하기

에이전트 환경에서 어떤 대시보드로든 직접 연결할 수 있습니다. 기본적으로 그 환경의 미리 만들어진 대시보드가 선택되어 있습니다. 대신 연결하고 싶은 사용자 지정 대시보드가 있다면 다음과 같이 합니다.

1. 에이전트 환경에서 **Dashboard** 버튼 옆의 점 세 개를 클릭합니다.
1. 새 기본값으로 설정할 대시보드를 고릅니다.

## 예제: 사용자 여정 모니터링

모니터링 차트를 사용해 특정 노드에서 에이전트가 내린 결정을 파악합니다.

이메일 어시스턴트 에이전트를 생각해 보겠습니다. 이 에이전트는 특정 노드에서 이메일에 대해 다음 중 하나를 결정합니다.

- 이메일로 답장하기.
- 사용자에게 알리기.
- 응답 불필요.

이러한 결정의 비율을 추적하고 시각화하는 차트를 만들 수 있습니다.

**차트 만들기**

1. **지표 선택**: `Run count` 지표를 선택합니다.
1. **차트 필터**: 이름이 `triage_input`인 모든 트레이스를 포함하도록 트리 필터를 추가합니다. 그러면 `triage_input` 노드에 도달한 트레이스만 포함됩니다. 또한 `Is Root`가 `true`인 차트 필터를 추가해 트레이스의 노드 수만큼 개수가 부풀려지지 않게 합니다.
1. **데이터 계열**: `triage_input` 노드에서 내린 각 결정에 대해 데이터 계열을 만듭니다. 결정의 출력은 출력 객체의 `triage.response` 필드에 저장되며, 결정의 값은 `no`, `email`, `notify` 중 하나입니다. 각 결정은 차트에서 별도의 데이터 계열이 됩니다.
    ![노드에서의 결정](../../langsmith/img/decision-at-node.png.webp)

이제 `triage_input` 노드에서 내린 결정을 시간에 따라 시각화할 수 있습니다.
