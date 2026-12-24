<!-- 원문: https://docs.langchain.com/langsmith/billing | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 계정의 청구 관리하기

이 페이지에서는 LangSmith 조직의 청구를 관리하는 방법을 설명합니다.

- [계정의 청구 설정하기](#set-up-billing-for-your-account): Developer와 Plus 요금제의 청구 설정 과정을 완료합니다. 레거시 계정을 위한 특별 안내도 포함합니다.
- [계약 사용량 추적하기](#track-contract-usage): 선불 계약 또는 Gateway Credit 소비량을 확인합니다.
- [정보 업데이트하기](#update-your-information-paid-plans-only): 조직의 청구서 이메일 주소, 사업자 정보, 세금 ID를 수정합니다.
- [지출 한도 적용하기](#enforce-spend-limits): 사용량 한도와 데이터 보존으로 지출을 관리하는 방법을 알아봅니다.
- [LangSmith Agent Server 청구](#manage-billing-in-your-account): 배포 요금을 이해하고, 크기와 시간당 비용을 비교하고, 배포 비용을 줄입니다.
- [요금제 취소하기](#cancel-your-plan): 요금제가 끝나기 전에 청구 대상 사용을 중지합니다.

## 계정의 청구 설정하기

!!! note

    이 안내를 사용하기 전에 다음 사항에 유의하세요.

    - [Enterprise](https://www.langchain.com/pricing) 요금제에 관심이 있다면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요. 이 안내는 셀프서비스 청구 요금제에만 해당합니다.

LangSmith 조직의 청구를 설정하려면 **Settings** > **Organization** > [Plans and Pricing](https://smith.langchain.com/settings/payments)으로 이동하세요. 조직의 설정에 따라 다음과 같이 설정 안내가 다릅니다.

- [Developer 요금제](#developer-plan-set-up-billing-on-your-personal-organization)
- [Plus 요금제](#plus-plan-set-up-billing-on-a-shared-organization)

### Developer 요금제: 개인 조직의 청구 설정하기

개인 조직은 신용카드를 추가하기 전까지 월 5,000개의 무료 트레이스로 제한됩니다. 카드를 추가하는 방법은 다음과 같습니다.

1. **Add card to remove trace limit**을 클릭합니다.
1. 신용카드 정보를 추가합니다.
1. 완료하면 더 이상 트레이스 5,000개로 제한되지 않으며, 초과한 트레이스에는 [요금](https://www.langchain.com/pricing) 페이지에 명시된 요율로 요금이 부과됩니다.

### Plus 요금제: 공유 조직의 청구 설정하기

팀 조직에는 처음에 월 10,000개의 무료 트레이스가 제공됩니다. 초과한 트레이스에는 [요금](https://www.langchain.com/pricing) 페이지에 명시된 요율로 요금이 부과됩니다.

!!! note

    직접 만드는 새 조직은 Plus 요금제를 사용해야 합니다. 이 조직을 사용하려면 Plus로 업그레이드해야 한다는 메시지가 표시되면 다음 단계를 따르세요.

1. **Upgrade to Plus**를 클릭합니다.
1. 원하는 대로 조직에 구성원을 초대합니다.
1. 신용카드 정보를 입력합니다. 그런 다음 사업자 정보, 청구서 이메일, 세금 ID를 입력합니다. 조직이 사업체에 속한다면 **This is a business** 체크박스를 선택하고 그에 맞게 정보를 입력하세요. 자세한 내용은 [정보 업데이트하기 절](#update-your-information-paid-plans-only)을 참고하세요.

## 계약 사용량 추적하기

계약 사용량 추적은 선불 약정이 있는 [Enterprise 요금제](https://docs.langchain.com/langsmith/pricing-plans) 고객과 선불 [Gateway Credits](llm-gateway-credits.md)를 구매한 셀프서비스 조직에서 사용할 수 있습니다. 셀프서비스 조직에는 **Credit Usage**로 표시됩니다. 이 기능에 접근하려면 [`organization:billing:read` 권한](organization-workspace-operations.md)이 있어야 합니다.

선불 소비량을 확인하는 자세한 방법은 [계약 사용량](view-usage.md#contract-usage)을 참고하세요.

!!! note

    Enterprise 요금제에 대한 자세한 내용은 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

## 정보 업데이트하기(유료 요금제만 해당)

LangSmith 조직의 사업자 정보를 업데이트하려면 **Settings** > **Organization** > [Plans and Pricing](https://smith.langchain.com/settings/payments)으로 이동하세요. 이 페이지는 셀프서비스 Cloud 요금제에서만 표시됩니다. Enterprise 요금제의 청구 정보를 변경하려면 영업 담당자나 [LangChain 지원팀](https://support.langchain.com)에 문의하세요.

### 청구서 이메일

청구서를 받을 이메일 주소를 업데이트하려면 다음 단계를 따르세요.

1. **Settings** > **Organization** > **Plans and Pricing**으로 이동합니다.
2. 결제 수단 아래에서 현재 청구서 이메일이 표시된 섹션을 찾습니다.
3. 제공된 필드에 청구서를 받을 새 이메일 주소를 입력합니다.
4. 새 이메일 주소가 자동으로 저장됩니다.

이후의 모든 청구서는 업데이트한 이메일 주소로 받게 됩니다.

### 사업자 정보와 세금 ID

!!! note

    일부 관할 지역에서 LangSmith는 판매세를 징수해야 합니다. 사업자라면 세금 ID를 제공해 판매세 면제를 받을 수도 있습니다.

조직의 사업자 정보를 업데이트하려면 다음 단계를 따르세요.

1. **Settings** > **Organization** > **Plans and Pricing**으로 이동합니다.
2. 청구서 이메일 섹션 아래에서 **This is a business** 체크박스를 찾습니다.
3. 조직이 사업체에 속한다면 **This is a business**를 선택합니다.
4. 사업자 정보 섹션이 나타나며, 여기에서 다음 정보를 입력하거나 업데이트할 수 있습니다.

    - 사업자 이름
    - 주소
    - 해당 관할 지역의 세금 ID

5. 국가를 선택하면 해당 관할 지역의 경우 세금 ID 필드가 나타납니다.
6. 필요한 정보를 입력한 뒤 **Save** 버튼을 클릭해 변경 사항을 저장합니다.

이렇게 하면 청구와 세금 처리를 위한 사업자 정보가 정확하게 최신 상태로 유지됩니다.

## 지출 한도 적용하기

이 절은 [데이터 보존](usage-and-billing.md#data-retention)과 [사용량 한도](usage-and-billing.md#usage-limits)의 동작 방식을 바탕으로 합니다. 익숙하지 않다면 먼저 해당 절을 읽으세요.

!!! note

    Enterprise 요금제는 청구 방식이 맞춤형이므로 이 안내에서 언급하는 기능 중 일부를 현재 사용할 수 없습니다. Enterprise 요금제를 사용하며 비용 최적화에 대해 궁금한 점이 있다면 영업 담당자에게 문의하거나 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의하세요.

### 현재 사용량 파악하기

모든 최적화 과정의 첫 단계는 현재 사용량을 파악하는 것입니다. 사용량 그래프, 세분화된 사용량, 청구서, 계약 사용량에 대한 자세한 내용은 [사용량 보기](view-usage.md)를 참고하세요.

### 워크스페이스 지출 한도 설정하기

LangSmith는 [워크스페이스](administration-overview.md#workspaces)별로 사용량을 측정합니다.

1. **Settings** > **Organization** > **Usage Limits**로 이동합니다. Enterprise 요금제에서는 **Workspaces** 탭을 선택합니다.
1. 선택한 워크스페이스의 지출 한도를 입력합니다. LangSmith가 그 지출에 맞는 적절한 기본 트레이스 한도와 확장 트레이스 한도를 결정합니다. 트레이스 한도에는 요금제에 포함된 무료 트레이스 할당량이 포함됩니다. 자세한 내용은 [요금 페이지](https://smith.langchain.com/settings/payments)를 참고하세요.

!!! note

    **워크스페이스가 여러 개인 조직에만 해당**: 단순화를 위해 LangSmith는 무료 트레이스를 **첫 번째 워크스페이스의** 비용 계산에만 반영합니다. 실제로는 어느 워크스페이스든 무료 트레이스를 "소비"할 수 있습니다. 따라서 워크스페이스가 여러 개인 조직에서 워크스페이스 수준의 지출 한도는 근사치이지만, 조직 수준의 지출 한도는 절대적입니다.

### 트레이스 등급 분포 설정하기

LangSmith에는 기본과 확장이라는 두 가지 트레이스 등급이 있습니다. 호스팅 옵션별 각 등급의 보존 기간은 [보존 기간](usage-and-billing.md#retention-periods)을 참고하세요.

**Default data retention** 레이블 아래의 옵션을 선택해 워크스페이스의 기본 트레이스 등급을 설정합니다. 워크스페이스의 새 에이전트 환경은 이 등급을 사용합니다. 워크스페이스의 모든 기존 환경에도 설정하려면 체크박스를 선택하세요. 두 경우 모두 변경은 저장한 뒤에 수집되는 트레이스에만 적용됩니다. 이미 수집된 트레이스는 기존 등급을 유지합니다.

기본 데이터 보존이 **Base**로 설정되어 있으면, 필요에 따라 슬라이더를 사용해 트레이스 한도를 기본 트레이스와 확장 트레이스에 배분할 수 있습니다. LangSmith가 이 배분을 자동으로 제안하지만 필요에 맞게 조정할 수 있습니다.

예를 들어 트레이스를 확장으로 업그레이드할 수 있는 자동화나 다른 기능을 많이 실행한다면 확장 트레이스 한도를 늘리는 것이 좋습니다. 트레이스를 업그레이드할 수 있는 기능의 전체 목록은 [데이터 보존 자동 업그레이드](usage-and-billing.md#data-retention-auto-upgrades)를 참고하세요.

!!! note

    확장 데이터 보존 한도에 도달하면 추적 외의 기능도 동작을 멈출 수 있습니다. 이 기능을 사용할 계획이라면 [기능과 부작용](usage-and-billing.md#side-effects-of-extended-data-retention-traces-limit)을 자세히 읽어 보세요.

### 트레이스를 관리하는 다른 방법

지출 한도 외에 다음 설정도 트레이스를 얼마나 오래 보관하고 비용이 얼마나 드는지를 제어합니다.

#### 확장 보존 기간 사용자 지정하기(Enterprise 전용)

[Enterprise](https://docs.langchain.com/langsmith/pricing-plans) 고객은 규정 준수 요구 사항을 충족하기 위해 워크스페이스 수준에서 확장 데이터 보존 기간을 사용자 지정할 수 있습니다. 호스팅 옵션에서 선택할 수 있는 기간은 [보존 기간](usage-and-billing.md#retention-periods)을 참고하세요. 기간을 변경하려면 [확장 보존 정책 사용자 지정하기](data-purging-compliance.md#customize-extended-retention-policy)를 참고하세요.

#### 환경의 기본 보존 변경하기

기본으로 적용되는 보존 등급은 [에이전트 환경](agent-environments.md)마다 따로 설정하며, 기본이나 확장을 선택합니다. 에이전트 전체의 등급을 설정하려면 각 환경에서 설정하세요. 확장 기간을 사용자 지정하려면 [워크스페이스 수준 구성](data-purging-compliance.md#customize-extended-retention-policy)을 사용하세요(Enterprise 전용).

[조직이나 워크스페이스에서 확장 보존이 비활성화](data-purging-compliance.md#disable-extended-trace-retention)되어 있으면 저장된 환경 기본값과 관계없이 새 트레이스는 기본 보존을 사용합니다. 이 제한이 적용되는 동안에는 환경의 기본값을 기본 등급에서 확장 등급으로 변경할 수 없습니다.

환경의 기본 보존을 변경하는 방법은 다음과 같습니다.

1. [에이전트 전환기](navigate-agents.md)에서 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다.
1. 상단 막대에서 **Retention**을 클릭합니다.
1. **Base** 또는 **Extended**를 선택합니다.

변경은 새 트레이스에만 적용됩니다. 기존 트레이스는 원래의 등급과 요금을 유지합니다.

#### 일정 비율의 트레이스에 확장 데이터 보존 적용하기

모든 트레이스가 기본 보존 기간이 끝날 때 만료되는 것을 원하지 않을 수도 있습니다. [자동화 규칙](rules.md)을 만들면 특정 기준과 일치하는 트레이스의 보존을 자동으로 연장할 수 있습니다. 다음과 같은 특정 유형의 트레이스에 확장 데이터 보존을 적용할 수 있습니다.

* 전체 트레이스의 10%: 일반적인 분석이나 장기 추세 분석에 사용합니다.
* 오류가 발생한 트레이스: 문제를 철저히 조사하고 디버깅하는 데 사용합니다.
* 특정 메타데이터가 있는 트레이스: 특정 기능이나 사용자 흐름을 장기적으로 살펴보는 데 사용합니다.

구성하는 방법은 다음과 같습니다.

1. 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 그런 다음 **+ New** > **New Automation**을 선택합니다.
2. 규칙의 이름을 지정하고 필요에 따라 필터나 샘플링 비율을 적용합니다. 필터 구성에 대한 자세한 내용은 [필터링 기법](filter-traces-in-application.md#filter-operators)을 참고하세요.

!!! note

    보존 연장이 활성화된 자동화 규칙이 [실행](observability-concepts.md#runs)과 일치하면 전체 [트레이스](observability-concepts.md#traces)를 [확장 데이터 보존](usage-and-billing.md#retention-periods)으로 업그레이드합니다. 이러한 업그레이드가 이루어지려면 워크스페이스에서 확장 보존을 허용해야 합니다.

예를 들어 전체 트레이스의 10%를 확장 데이터 보존으로 유지하기 위한 구성은 다음과 같습니다.

![P2sampletraces](../../langsmith/img/P2SampleTraces.png.webp)

데이터 수집 목적으로 트레이스의 일부를 확장 보존 기간보다 더 오래 보관하려면, 일부 실행을 원하는 데이터셋으로 보내는 또 다른 실행 규칙을 만들 수 있습니다. 데이터셋을 사용하면 트레이스의 입력과 출력을 저장할 수 있으며(예: 키-값 데이터셋), 트레이스가 삭제된 뒤에도 무기한 유지됩니다.

!!! tip

    지출을 더 관리하는 방법에 대해 궁금한 점이 있다면 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의하세요.

## LangSmith Agent Server 청구 {#langsmith-deployment-billing}

LangSmith는 트레이스 외에 LangSmith Agent Server를 통해 배포된 에이전트에도 요금을 부과합니다. 배포는 소비하는 리소스를 기준으로 청구됩니다.

- **컴퓨팅**: 실행 중인 레플리카별로 요청된 vCPU와 메모리이며, LangChain Standard Units(LSU)로 측정합니다. [오토스케일링](cloud-platform-features.md#scaling)은 청구 대상 레플리카를 추가합니다. [Serverless](cloud-platform-features.md#serverless) 컴퓨팅 요금은 트래픽이 멈출 때가 아니라 축소될 때 중지됩니다. [Dedicated](cloud-platform-features.md#dedicated)는 계속 실행됩니다.
- **데이터베이스**: 전용 데이터베이스 요금은 유휴 상태일 때를 포함해 구성된 vCPU와 메모리를 기준으로 합니다. 런타임 오토스케일링은 데이터베이스 요금을 바꾸지 않습니다. 데이터베이스 디스크 스토리지와 공유 Serverless 데이터베이스는 청구되지 않습니다.

관리형 Redis는 어떤 배포 유형이나 크기에서도 청구되지 않습니다.

다음 다이어그램은 배포 유형별로 청구되는 부분을 보여 줍니다. 파란색 부분은 청구되고 초록색 부분은 청구되지 않습니다.

```mermaid
%%{init: {"theme":"base","flowchart":{"htmlLabels":true,"nodeSpacing":24,"rankSpacing":16,"padding":14,"subGraphTitleMargin":{"top":6,"bottom":10}},"themeVariables":{"fontFamily":"Inter, system-ui, sans-serif","fontSize":"14px","lineColor":"#40668D","primaryColor":"#E5F4FF","primaryTextColor":"#030710","primaryBorderColor":"#006DDD","clusterBkg":"transparent","edgeLabelBackground":"#FFFFFF"}}}%%
flowchart LR
    subgraph serverless["<b>Serverless</b>"]
        direction TB
        SRuntime("<div style='width:210px;text-align:left;line-height:1.45'><b>Runtime</b><br/>1 replica<br/>API server and queue worker<br/><b>Billed</b> while running</div>")
        SDb("<div style='width:210px;text-align:left;line-height:1.45'><b>Shared Postgres database</b><br/>Not billed</div>")
        SRedis("<div style='width:210px;text-align:left;line-height:1.45'><b>Managed Redis</b><br/>Not billed</div>")
        SRuntime ~~~ SDb ~~~ SRedis
    end
    subgraph dedicated["<b>Dedicated</b>"]
        direction TB
        DRuntime("<div style='width:210px;text-align:left;line-height:1.45'><b>Runtime</b><br/>2 or more API servers<br/>1 or more queue workers<br/><b>Billed</b> at all times</div>")
        DDb("<div style='width:210px;text-align:left;line-height:1.45'><b>Dedicated Postgres database</b><br/>vCPU and memory <b>billed</b><br/>Disk storage not billed</div>")
        DRedis("<div style='width:210px;text-align:left;line-height:1.45'><b>Managed Redis</b><br/>Not billed</div>")
        DRuntime ~~~ DDb ~~~ DRedis
    end
    serverless ~~~ dedicated

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710,rx:10,ry:10
    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900,rx:10,ry:10

    class SRuntime,DRuntime,DDb process
    class SDb,SRedis,DRedis trigger

    style serverless fill:none,stroke:#40668D,stroke-width:1.5px,stroke-dasharray:5 4
    style dedicated fill:none,stroke:#40668D,stroke-width:1.5px,stroke-dasharray:5 4
```

사용량은 다음 요율로 LSU로 환산됩니다.

| 리소스 | 요율 |
|---|---|
| 런타임 vCPU | vCPU 시간당 0.0675 LSU |
| 런타임 메모리 | GiB 시간당 0.009 LSU |
| 데이터베이스 vCPU | vCPU 시간당 0.177 LSU |
| 데이터베이스 메모리 | GiB 시간당 0.025 LSU |

사용량은 5분마다 샘플링되고 시간 단위로 합산됩니다. 실행 중인 각 청구 대상 컨테이너에는 해당 간격 동안 실제 사용률이 아니라 요청된 리소스를 기준으로 요금이 부과됩니다.

### 크기와 시간당 비용 비교하기

다음 표는 GCP의 LangSmith Cloud에서 각 [크기](cloud-platform-features.md#sizes)의 시간당 비용을 보여 줍니다. 모든 비용은 시간당 LSU입니다.

Serverless 배포에는 실행되는 동안에만 요금이 부과됩니다. 축소된 Serverless 배포의 비용은 0 LSU입니다. Serverless 배포는 스케일 아웃되지 않으며, 공유 데이터베이스는 청구되지 않습니다.

| Serverless 크기 | 청구 대상 런타임 | 실행 중 비용 |
|---|---|---|
| Small | 0.8 vCPU / 2 GiB | 0.072 LSU |
| Medium | 4 vCPU / 4 GiB | 0.306 LSU |
| Large | 8 vCPU / 8 GiB | 0.612 LSU |

Dedicated 배포에는 최소 런타임과 데이터베이스 요금이 항상 부과됩니다. 이 표는 데이터베이스 크기가 컴퓨팅 크기와 같다고 가정합니다.

| Dedicated 크기 | 런타임 + 데이터베이스 | 최소 합계 |
|---|---|---|
| Small | 0.2565 + 0.277 | 0.5335 LSU |
| Medium | 0.513 + 0.554 | 1.067 LSU |
| Large | 1.026 + 1.108 | 2.134 LSU |

!!! note

    Dedicated의 최소 런타임은 API 서버 레플리카 2개와 큐 워커 1개입니다. [오토스케일링](cloud-platform-features.md#scaling)은 API 서버 레플리카나 큐 워커 레플리카를 추가합니다. 추가된 레플리카마다 해당 크기의 추가 레플리카 요율이 적용됩니다.

다음 표는 각 Dedicated 크기의 최소 런타임과 추가 레플리카 요율을 보여 줍니다.

| Dedicated 크기 | 최소 런타임 | 추가 레플리카당 |
|---|---|---|
| Small | 3 vCPU / 6 GiB | +0.0855 LSU |
| Medium | 6 vCPU / 12 GiB | +0.171 LSU |
| Large | 12 vCPU / 24 GiB | +0.342 LSU |

GCP의 LangSmith Cloud에서 Dedicated 데이터베이스 용량은 다음과 같습니다.

| 데이터베이스 크기 | 용량 | 시간당 데이터베이스 비용 |
|---|---|---|
| Small | 1 vCPU / 4 GiB | 0.277 LSU |
| Medium | 2 vCPU / 8 GiB | 0.554 LSU |
| Large | 4 vCPU / 16 GiB | 1.108 LSU |

데이터베이스 용량은 클라우드 제공자에 따라 다릅니다. 컴퓨팅 크기와 데이터베이스 크기는 [따로 설정](cloud-platform-features.md#sizes)할 수 있습니다.

추적과 그 밖의 제품 사용량에는 별도로 요금이 부과됩니다.

[무료 Serverless 배포](https://www.langchain.com/pricing)는 Small 크기에서만 사용할 수 있습니다. 무료 배포는 **Scale down after** 설정과 관계없이 어떤 컨테이너에도 요금이 청구되지 않습니다. Dedicated 배포는 무료로 제공되지 않습니다.

배포 비용을 추정하려면 [요금 페이지](https://www.langchain.com/pricing)의 배포 비용 계산기를 사용할 수도 있습니다.

!!! note

    2026년 10월 1일에 사용량 기반 요금제가 실행당 요금제와 가동 시간 요금제를 대체했습니다. 0으로 축소하는 기능을 사용하려면 새 요금제가 필요합니다. 전환에 대한 질문은 [지원팀](https://support.langchain.com)에 문의하세요.

배포 사용량이 많다면 [영업팀에 문의](https://www.langchain.com/contact-sales)해 맞춤 요금 옵션을 논의하세요.

### 배포 비용 줄이기

배포 요금은 각 배포가 요청하는 컴퓨팅과 데이터베이스 리소스를 기준으로 합니다. 배포 청구 금액을 줄이려면 배포를 더 적게 실행하고, 더 작은 크기를 사용하고, 유휴 배포가 축소되게 하세요.

- **축소 시간이 짧은 Serverless 사용하기**: Serverless 배포는 축소되면 컴퓨팅 요금이 중지됩니다. **Scale down after**를 기본값인 `1 week` 대신 `1 hour`로 설정하세요. 기본값에서는 적어도 일주일에 한 번 요청을 받는 배포가 절대 축소되지 않습니다. Serverless 배포에는 콜드 스타트가 있으며 레플리카 하나를 실행합니다. Serverless Agent Server 배포는 AWS와 Azure를 포함한 모든 LangSmith Cloud 리전에서 사용할 수 있고, BYOC 데이터 플레인에서는 [요청 시](byoc-serverless-dedicated.md) 사용할 수 있습니다. 셀프 호스팅과 하이브리드 배포는 Serverless를 지원하지 않습니다.
- **하나의 배포에서 여러 에이전트 실행하기**: 요금은 에이전트가 아니라 배포마다 적용됩니다. 에이전트들이 레플리카 한 세트와 데이터베이스 하나를 공유하도록 하나의 `langgraph.json`에 [여러 그래프를 정의](application-structure.md#define-multiple-graphs-in-one-deployment)하세요. 각 배포에 최소 API 서버 레플리카 2개, 큐 워커 1개, 자체 데이터베이스가 있는 Dedicated에서 가장 많이 절약됩니다.
- **충분히 동작하는 가장 작은 크기 사용하기**: 각 런타임 레플리카와 각 데이터베이스에는 크기에 따라 요금이 부과됩니다. Dedicated 배포에서는 컴퓨팅 크기와 데이터베이스 크기를 따로 설정할 수 있습니다. [크기](cloud-platform-features.md#sizes)를 참고하세요.
- **사용하지 않는 배포 삭제하기**: 유휴 Dedicated 배포에는 최소 레플리카와 데이터베이스 요금이 부과됩니다. 유휴 Serverless 배포에는 축소될 때까지 요금이 부과됩니다.
- **프리뷰 배포 제한하기**: 각 [프리뷰 배포](preview-builds.md)는 별도의 배포이며 일반 배포처럼 요금이 부과됩니다. **Idle TTL**과 **Max concurrent previews**를 낮춰 프리뷰 배포가 실행되는 수와 시간을 제한하세요.
- **불필요한 깨우기 없애기**: 축소된 Serverless 배포에 요청이 들어오면 자동 상태 검사를 포함해 배포가 다시 시작됩니다. 활성화된 [cron 작업](cron-jobs.md)과 예약된 실행은 예정 시각보다 최대 10분 먼저 배포를 시작합니다. 필요하지 않은 cron 작업과 상태 검사를 제거하세요.

다음 다이어그램은 Dedicated 배포 3개와 그래프 3개를 실행하는 Dedicated 배포 1개를 비교합니다.

```mermaid
%%{init: {"theme":"base","flowchart":{"htmlLabels":true,"nodeSpacing":24,"rankSpacing":36,"padding":14,"subGraphTitleMargin":{"top":6,"bottom":10}},"themeVariables":{"fontFamily":"Inter, system-ui, sans-serif","fontSize":"14px","lineColor":"#40668D","primaryColor":"#E5F4FF","primaryTextColor":"#030710","primaryBorderColor":"#006DDD","clusterBkg":"transparent","edgeLabelBackground":"#FFFFFF"}}}%%
flowchart TB
    subgraph separate["<b>Before: 3 Dedicated deployments, at least 1.6005 LSU per hour</b>"]
        direction LR
        A("<div style='width:130px;text-align:left;line-height:1.45'><b>Agent A</b><br/>2 API servers<br/>1 queue worker<br/>1 database</div>")
        B("<div style='width:130px;text-align:left;line-height:1.45'><b>Agent B</b><br/>2 API servers<br/>1 queue worker<br/>1 database</div>")
        C("<div style='width:130px;text-align:left;line-height:1.45'><b>Agent C</b><br/>2 API servers<br/>1 queue worker<br/>1 database</div>")
        A ~~~ B ~~~ C
    end
    subgraph shared["<b>After: 1 Dedicated deployment, at least 0.5335 LSU per hour</b>"]
        direction LR
        Config("<div style='width:130px;text-align:left;line-height:1.45'><b>langgraph.json</b><br/>agent_a<br/>agent_b<br/>agent_c</div>")
        Runtime("<div style='width:130px;text-align:left;line-height:1.45'><b>Shared runtime</b><br/>2 API servers<br/>1 queue worker</div>")
        Db("<div style='width:130px;text-align:left;line-height:1.45'><b>Shared database</b><br/>1 database</div>")
        Config --> Runtime --> Db
    end

    separate == "Define all graphs in one langgraph.json" ==> shared

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710,rx:10,ry:10
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68,rx:10,ry:10

    class A,B,C,Runtime,Db process
    class Config neutral

    style separate fill:none,stroke:#40668D,stroke-width:1.5px,stroke-dasharray:5 4
    style shared fill:none,stroke:#40668D,stroke-width:1.5px,stroke-dasharray:5 4
```

다음 표는 두 가지 변경의 효과를 보여 줍니다. 월간 비용은 720시간을 기준으로 합니다.

- **더 짧은 축소 시간**: Serverless Small 배포가 매월 22일, 평일마다 2시간 동안 요청을 받습니다.
- **여러 그래프**: 에이전트 3개가 GCP의 Dedicated Small 배포에서 실행됩니다.

| 변경 | 이전 | 이후 |
|---|---|---|
| 더 짧은 축소 시간 | `1 week`(기본값): 가동 시간 720시간, ~51.84 LSU 사용 | `1 hour`: 가동 시간 ~66시간, ~4.75 LSU 사용. ~47.09 LSU 절약. |
| 여러 그래프 | 배포 3개: ~1,152 LSU | 그래프 3개가 있는 배포 1개: ~384 LSU. ~768 LSU 절약. |

오토스케일링은 두 Dedicated 구성 모두에 런타임 비용을 추가합니다.

LangSmith는 배포를 만든 뒤 유형을 변경하는 것을 지원하지 않습니다. Serverless로 옮기려면 새 Serverless 배포를 만들고 [Agent Server API](server-api-ref.md)로 이전 배포의 데이터를 복사하세요. [지원팀](https://support.langchain.com)에 문의해 마이그레이션 도움을 받을 수도 있습니다.

## 요금제 취소하기

셀프서비스 Cloud 요금제에서 취소하면 현재 청구 기간이 끝날 때 유료 요금제가 종료되도록 예약됩니다. **취소한 뒤에도 사용량에 따라 요금이 발생할 수 있습니다.** 취소해도 API 키가 철회되거나, 워크로드가 중지되거나, 이미 발생한 요금이 면제되지 않습니다. 기간이 끝난 뒤 그 기간의 사용량에 대한 최종 청구서를 받을 수 있습니다.

요금제를 변경하려면 [`organization:billing:manage` 권한](organization-workspace-operations.md#billing-and-payments)이 필요합니다. Enterprise 요금제 변경은 영업 담당자나 [LangChain 지원팀](https://support.langchain.com)에 문의하세요.

요금제를 취소하는 방법은 다음과 같습니다.

1. **Settings** > **Organization** > **Plans and Pricing**으로 이동합니다.
1. **Cancel subscription**을 선택한 다음 **Proceed with cancellation**을 선택합니다. 유료 Developer 요금제에서는 **Remove payment method**를 선택한 다음 **Proceed with removal**을 선택합니다.
1. 설문을 완료하고 확인합니다. 확인 화면에 유료 요금제가 끝나는 시점이 표시됩니다.

유료 Developer 요금제에서 **Remove payment method**는 청구 기간이 끝날 때 무료 요금제로 다운그레이드되도록 예약합니다. 결제 수단은 그때까지 활성 상태로 유지됩니다.

### 요금제가 끝나기 전에 사용 중지하기

설정에 접근할 수 없게 되기 전에 모든 워크스페이스의 청구 대상 리소스를 검토하세요. 청구를 관리할 수 있지만 리소스를 변경할 수 없다면 조직 관리자나 워크스페이스 관리자에게 도움을 요청하세요. 리소스를 삭제하기 전에 필요한 데이터를 백업하세요.

- **추적과 평가**: 애플리케이션에서 추적을 끕니다. 트레이스를 보내는 [개인 액세스 토큰을 비활성화하거나 삭제하고 서비스 키를 삭제](create-account-api-key.md#manage-pats-and-service-keys)하고, 더 이상 필요하지 않은 [추적 키를 삭제](create-account-api-key.md#list-and-delete-tracing-keys)합니다. [자동화 규칙](rules.md#view-automation-rules)과 온라인 평가자도 검토하세요. 새 트레이스를 더 이상 보내지 않아도 기존 트레이스의 보존을 연장할 수 있습니다.
- **배포**: 더 이상 필요하지 않은 [배포를 삭제](manage-agent-server.md)합니다. Dedicated 배포는 유휴 상태일 때도 컴퓨팅과 데이터베이스 요금이 발생할 수 있습니다. Managed Agents 배포는 [CLI로 배포 삭제하기](managed-agents-cli.md#delete-deployments)를 참고하세요.
- **샌드박스**: [샌드박스를 중지](sandbox-snapshots.md#stopped-sandboxes)해 컴퓨팅 사용을 중지합니다. 새 요청이 들어오면 중지된 샌드박스가 다시 시작될 수 있습니다. 스토리지 사용을 중지하려면 사용하지 않는 영구 샌드박스와 [스냅샷](sandbox-snapshots.md#list-fetch-and-delete-snapshots)을 삭제합니다.
- **에이전트와 모델 사용량**: 사용하지 않는 [Fleet 채널](fleet/channels.md#pause-and-resume-channels)을 일시 중지하고, 불필요한 [일정](fleet/schedules.md)을 제거하고, 에이전트를 호출하는 클라이언트를 중지합니다. 자동 검사가 더 이상 필요하지 않다면 [Engine을 끕니다](engine-setup.md#pause-engine-or-delete-its-recommendations). [Gateway Credits](llm-gateway-credits.md#pricing)를 사용하는 클라이언트를 중지하고, 구성된 경우 예약된 검사를 포함해 Engine과의 청구 대상 대화를 중지합니다.

관련 제품에서 워크로드가 중지되거나 삭제되었는지 확인하세요. [청구서](view-usage.md#invoices)를 사용해 기록된 지출을 모니터링하세요. 최근 사용량은 바로 나타나지 않을 수 있으므로, 청구서가 바뀌지 않았다고 해서 사용이 중지되었다고 확인할 수는 없습니다.

사용을 중지하는 컨트롤에 접근할 수 없다면 [LangChain 지원팀](https://support.langchain.com)에 문의하세요.
