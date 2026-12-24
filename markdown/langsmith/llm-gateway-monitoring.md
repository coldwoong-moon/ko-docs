<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-monitoring | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM Gateway 활동 모니터링하기

LLM Gateway 지출을 추적하고 게이트웨이 트래픽, 지연 시간, 오류, 비용, 토큰을 시각화합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

LLM Gateway는 라우팅하는 모든 요청을 기록하므로 에이전트의 지출과 시간에 따른 게이트웨이 트래픽의 동작을 모니터링할 수 있습니다. LLM Gateway에서는 세 가지 탭이 이를 다룹니다.

- **Usage**: [워크스페이스](administration-overview.md#workspaces)가 게이트웨이를 통해 누적한 LLM 비용을 확인하고, 그 배경이 되는 사용자, 키, 모델 및 기타 차원을 자세히 살펴봅니다.
- **Monitoring**: 요청 볼륨, 지연 시간, 오류율, 비용, 토큰 같은 게이트웨이 메트릭 차트로 구성된 대시보드를 보고 편집합니다.
- **Alerts**: 오류 급증이나 비용 증가처럼 게이트웨이 트래픽이 설정한 임계값을 넘으면 알림을 받습니다.

세 탭 모두 다음이 필요합니다.

- 워크스페이스의 `runs:read-stats` 및 `projects:read` [권한](rbac.md).
- Plus 또는 Enterprise [플랜](https://docs.langchain.com/langsmith/pricing-plans).

또한 **Monitoring** 탭에는 `charts:read`가 필요합니다. **Alerts** 탭에는 `gateway` 프로젝트에 대한 `runs:read`가 필요합니다.

## LLM 지출 추적하기

**Usage** 탭에는 워크스페이스가 게이트웨이를 통해 누적한 LLM 비용이 표시됩니다. 이를 사용하여 다음을 할 수 있습니다.

- 시간에 따른 지출을 비교합니다.
- 해당 지출을 차지하는 사용자 그룹, 사용자, API 키, 모델, 제공자, 요청 헤더 값을 파악합니다.
- [비용 청구](#attribute-spend-for-chargebacks)를 위해 지출을 귀속시킵니다.

### LLM 지출 그룹화 및 필터링하기

Usage 탭에서 **Breakdown by**를 선택하여 다음 차원 중 하나로 지출을 그룹화합니다.

- **User Group**: 게이트웨이를 호출한 [개인 액세스 토큰](llm-gateway-authentication.md#choose-a-key-type)과 연결된 사용자의 [사용자 그룹](user-groups.md)에 지출을 귀속시킵니다. 여러 그룹에 속한 사용자는 각 그룹에 집계되므로 사용자 그룹 합계가 총지출보다 클 수 있습니다.
- **User**: 게이트웨이를 호출한 개인 액세스 토큰과 연결된 사용자에게 지출을 귀속시킵니다. [서비스 키](llm-gateway-authentication.md#choose-a-key-type)로 보낸 요청은 **Unaffiliated with any user**로 나타납니다.
- **API key**: 게이트웨이를 호출한 LangSmith API 키에 지출을 귀속시킵니다.
- **Model**: 요청에 사용된 모델에 지출을 귀속시킵니다.
- **Model Provider**: OpenAI나 Anthropic처럼 요청을 처리한 제공자에 지출을 귀속시킵니다.
- **Custom Dimension**: 애플리케이션이 보내는 `X-Gateway-*` 요청 헤더의 값에 지출을 귀속시킵니다.

**Custom Dimension**을 선택하면 나타나는 필드에 헤더 이름을 입력합니다. 필드의 기본값은 `X-Gateway-Service`이며 `X-Gateway-` 접두사는 선택 사항입니다. 헤더가 없는 요청은 **No value** 아래에 나타납니다. 이 헤더를 보내는 방법은 [헤더 기반 정책](https://docs.langchain.com/langsmith/llm-gateway-header-policies)을 참고하세요.

차원을 선택한 후 옆의 필터를 사용하여 선택한 항목만 표시할 수 있습니다.

### 시간 범위와 세분성 설정하기

차트 오른쪽 위의 컨트롤을 사용하여 페이지의 모든 요약, 차트, 표가 다루는 기간을 정의합니다.

- **Time range**: 하루에서 1년까지의 미리 설정된 범위를 선택하거나 사용자 지정 날짜를 선택합니다. 날짜와 시간 버킷은 UTC를 사용합니다.
- **Aggregation granularity**: 지출을 시간별, 일별 또는 주별 버킷으로 그룹화합니다. 사용 가능한 옵션은 선택한 시간 범위의 길이에 따라 다릅니다.

### 지출 요약 해석하기

차트 위의 카드는 선택한 워크스페이스, 시간 범위, 차원, 필터에 대한 지출과 토큰을 요약합니다.

- **Total Spend**: 선택한 시간 범위 동안의 게이트웨이 지출 합계입니다.
- **Hourly, Daily, or Weekly Avg**: 총지출을 선택한 범위의 시간 버킷 수로 나눈 값입니다.
- **Hourly, Daily, or Weekly Avg / dimension**: 각 시간 버킷에서 선택한 항목당 평균 지출입니다. 항목 필터를 적용하지 않으면 이 메트릭은 지출 상위 10개 항목을 사용합니다.
- **Total Tokens**: 선택한 시간 범위 동안 게이트웨이를 통해 라우팅된 요청의 토큰 수입니다.

### 차트와 표 분석하기

누적 막대 차트는 각 항목이 모든 시간 버킷의 지출에 얼마나 기여했는지 보여 줍니다. 막대 위에 마우스를 올리면 버킷 합계와 표시된 각 항목의 기여도를 볼 수 있습니다.

표는 같은 선택 내용을 표시된 항목마다 한 행으로 요약합니다. 이를 사용하여 다음을 비교하세요.

- **Hourly, Daily, or Weekly Avg**: 항목의 총지출을 시간 버킷 수로 나눈 값입니다.
- **Spend Share**: 항목에 귀속된 지출의 비율입니다.
- **Total Spend**: 선택한 시간 범위 동안 항목의 총지출입니다.

표를 다운로드하려면 시간 범위 옆의 **Export CSV** 아이콘을 클릭합니다. 파일에는 표에 아직 로드되지 않은 행을 포함하여 현재 분류, 필터, 시간 범위에 해당하는 모든 항목이 최대 100개까지 담깁니다. 그 이상의 항목에서 발생한 지출은 **Other** 행에 나타나므로 파일의 합계는 요약 카드와 일치합니다.

자세히 살펴보려면 행을 선택하여 해당 항목의 상세 보기를 여세요. **Group by**에서 차원을 선택하여 지출을 더 세분화할 수 있습니다. 예를 들어 API 키의 지출을 사용자별 또는 사용자 지정 헤더별로 나눌 수 있습니다. 상세 보기에는 자체 필터, 시간 범위, 세분성 컨트롤이 있으며, 이는 기본 보기의 컨트롤을 변경하지 않습니다.

!!! tip

    사용자, API 키 또는 사용자 지정 헤더 값의 상세 보기에서 **View traces**를 클릭하면, 상세 보기의 시간 범위 동안 해당 항목의 요청으로 필터링된 **Traces** 탭이 열립니다. 각 트레이스에 기록되는 내용은 [LLM Gateway 트레이스 보기](llm-gateway-traces.md)를 참고하세요.

### 비용 청구를 위해 지출 귀속시키기

비용 청구(chargeback)는 LLM 비용을 이를 발생시킨 고객, 테넌트 또는 비용 센터에 다시 청구하는 것입니다. 모든 요청이 게이트웨이를 통해 라우팅되므로 **Usage** 탭에서 청구 기준과 같은 방식으로 지출을 나눌 수 있습니다. 청구 대상에 맞는 차원을 선택하세요.

- **부서, 내부 그룹 또는 제품 같은 비용 센터**: 각 그룹에 자체 서비스 키를 제공한 다음 **API key**로 분류합니다. 또는 각 그룹의 애플리케이션이 `X-Gateway-Cost-Center` 같은 헤더를 보내게 한 다음 **Custom Dimension**으로 분류합니다. 비용 센터가 [사용자 그룹](user-groups.md)과 일치하고 각 사용자가 하나의 그룹에만 속한다면 **User Group**으로 분류하세요.
- **애플리케이션의 최종 고객**: 백엔드가 고객을 위해 보내는 각 요청에 `X-Gateway-Customer-Id` 같은 헤더를 보내게 한 다음 **Custom Dimension**으로 분류합니다. 각 고객의 지출도 제한하려면 [최종 고객별 지출 제한하기](https://docs.langchain.com/langsmith/llm-gateway-header-policies#cap-spend-per-end-customer)를 참고하세요.
- **개별 사용자**: 각 사용자가 자신의 개인 액세스 토큰으로 게이트웨이를 호출하게 한 다음 **User**로 분류합니다.
- **사용자 지정 차원**: 환경 같은 다른 속성을 기준으로 청구하려면 애플리케이션이 `X-Gateway-*` 헤더로 해당 값을 보내게 한 다음 **Custom Dimension**으로 분류합니다.

## 게이트웨이 메트릭 시각화하기

LLM Gateway의 **Monitoring** 탭은 게이트웨이가 [모든 요청을 추적하는](llm-gateway-traces.md#find-gateway-traces) 워크스페이스의 `gateway` 추적 프로젝트를 기반으로 한 [사용자 지정 대시보드](dashboards.md#custom-dashboards)입니다. 이를 사용하여 모든 게이트웨이 트래픽의 요청 볼륨, 지연 시간, 오류, 비용, 토큰 사용량을 관찰하고 팀이 추적하는 메트릭의 차트를 추가하세요.

워크스페이스에는 게이트웨이 대시보드가 하나 있으며, `charts:create` 권한이 있는 사용자가 탭을 처음 열 때 LangSmith가 만듭니다. 그 전까지 다른 사용자에게는 **Gateway monitoring isn't set up yet**이 표시됩니다. 대시보드는 [미리 빌드된 대시보드](dashboards.md#dashboard-sections)와 같은 섹션의 차트로 시작합니다.

- **Traces**: 트레이스 수, 지연 시간, 오류율.
- **LLM Calls**: LLM 호출 수와 지연 시간.
- **Cost & Tokens**: 총비용, 트레이스당 비용, 입력 및 출력 토큰.

`charts:create` 권한이 필요한 차트 추가 방법은 다음과 같습니다.

1. LLM Gateway에서 **Monitoring** 탭을 선택합니다.
1. **+ Chart**를 클릭하여 차트 생성 창을 열거나, **Chart**를 대시보드의 원하는 위치로 끌어다 놓습니다.
1. 차트의 메트릭, 필터, 그룹화, 시각화를 구성합니다. 이 대시보드의 차트는 `gateway` 프로젝트에서 읽습니다. 각 옵션은 [차트 구성](dashboards.md#chart-configuration)을 참고하세요.
1. **Create**를 클릭합니다.

차트 사이에 메모를 추가하려면 대신 **+ Text**를 클릭하거나 끌어다 놓으세요. 차트 순서를 바꾸거나 대시보드의 시간 범위를 설정하려면 [대시보드 정리하기](dashboards.md#arrange-your-dashboard)를 참고하세요.

## 게이트웨이 트래픽에 알림 설정하기

LLM Gateway의 **Alerts** 탭에는 워크스페이스의 `gateway` 추적 프로젝트에 대한 [알림](alerts.md)이 있으므로, 모든 게이트웨이 트래픽의 오류 급증, 느린 응답, 비용 증가를 알 수 있습니다. `gateway` 프로젝트에 대한 `runs:read`가 없으면 탭에 **Gateway alerts are unavailable**이 표시됩니다.

게이트웨이 프로젝트는 게이트웨이가 첫 요청을 추적한 후에만 존재합니다. 그 전까지 탭에는 **No Gateway traffic yet**이 표시됩니다.

게이트웨이 알림을 만드는 방법은 다음과 같습니다.

1. LLM Gateway에서 **Alerts** 탭을 선택합니다.
1. **+ Alert**를 클릭합니다. `gateway` 프로젝트가 이미 대상으로 지정된 상태로 알림 빌더가 열립니다.
1. 메트릭으로 **Run Count**, **Cost**, **Errors**, **Latency** 중 하나를 선택합니다. 게이트웨이 실행은 피드백을 받지 않으므로 **Feedback Score**는 사용할 수 없습니다. 실패한 요청은 오류가 발생한 실행으로 집계됩니다.
1. 조건과 알림 채널을 정의합니다. 다른 알림과 똑같이 동작합니다. 각 옵션은 [3단계: 알림 조건 정의하기](alerts.md#step-3-define-alert-conditions)와 [4단계: 알림 채널 구성하기](alerts.md#step-4-configure-notification-channel)를 참고하세요.
1. **Create Alert**를 클릭합니다.

## 함께 보기

- [지출 정책](https://docs.langchain.com/langsmith/llm-gateway-spend-policies): 조직, 워크스페이스 또는 API 키 같은 범위의 지출을 제한합니다.
- [헤더 기반 정책](https://docs.langchain.com/langsmith/llm-gateway-header-policies): **Custom Dimension**이 그룹화에 사용하는 요청 헤더를 보내고 헤더 값별로 지출을 제한합니다.
- [LLM Gateway 트레이스 보기](llm-gateway-traces.md): 지출과 차트의 배경이 되는 개별 요청을 살펴봅니다.
- [대시보드로 에이전트 모니터링하기](dashboards.md): 사용자 지정 대시보드를 만들고 구성합니다.
- [사용량 보기](view-usage.md): LLM Gateway 지출과 별개인 LangSmith 트레이스 사용량과 청구를 봅니다.
