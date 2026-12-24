<!-- 원문: https://docs.langchain.com/langsmith/engine | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Engine

LangSmith Engine은 에이전트 엔지니어링을 위한 에이전트로, 개발 수명 주기 전반에서 프로덕션 트레이스를 권장 사항, 수정, 데이터셋으로 바꿉니다.

LangSmith Engine은 에이전트 엔지니어링을 위한 LangSmith 에이전트입니다. 프로덕션 트레이스를 바탕으로 이슈를 고치거나 에이전트를 최적화하는 권장 사항을 진단과 제안된 수정과 함께 제시하므로, 트레이스를 일일이 뒤지지 않고도 더 안정적인 에이전트를 출시할 수 있습니다. 비용이나 답변 품질처럼 중요하게 여기는 결과에 Engine이 집중하게 하고, Engine의 변경이 각 결과를 개선하는지 추적하려면 [목표](engine-goals.md)를 설정하세요. 시작하려면 [에이전트 환경](agent-environments.md)에 [Engine을 설정](engine-setup.md)하세요.

## 수명 주기 전반의 Engine

Engine은 권장 사항마다 원인이 된 트레이스를 드러내고, 수정을 제안하고, 같은 패턴을 보이는 새 트레이스를 붙여 권장 사항을 최신 상태로 유지하고, 프로덕션 트레이스 입력에서 정답 데이터셋 예제를 만듭니다.

- **[빌드: 풀 리퀘스트 열기](engine-recommendations.md#open-a-pull-request)**

    연결된 저장소에 풀 리퀘스트를 열어 제안된 수정을 적용합니다. Engine은 어떤 프레임워크나 SDK로 만든 에이전트에도 코드 변경을 제안할 수 있습니다.

- **[테스트: 데이터셋 생성하기](engine-recommendations.md#add-offline-examples)**

    프로덕션 트레이스에서 오프라인 평가용 정답 데이터셋 예제를 만들어, 출시하기 전에 수정을 확인합니다.

- **[모니터링: 권장 사항 추적하기](engine-recommendations.md#filter-and-sort-recommendations)**

    트레이스에서 권장 사항을 드러내 우선순위를 매기고, 일치하는 새 트레이스를 해당 권장 사항에 붙입니다.

## Engine과 Insights의 차이

Engine과 [Insights](insights.md)는 모두 트레이스를 분석하지만 서로 다른 질문에 답합니다.

- **Insights**는 분석 도구입니다. Insights는 자동으로 생성되거나 직접 정의한 범주로 트레이스를 묶습니다. 범주마다 지표를 보고하므로 사용 패턴이 시간에 따라 어떻게 바뀌는지 볼 수 있습니다.
- **Engine**은 에이전트에 대한 구체적인 변경을 권장합니다. 각 권장 사항에는 진단, 이를 뒷받침하는 트레이스, 제안된 수정이 함께 제공됩니다.

사람들이 에이전트를 어떻게 사용하는지 이해하려면 Insights를, 에이전트를 어떻게 개선할지 알아보려면 Engine을 사용하세요.

## Engine의 동작 방식

Engine은 대화당 비용 줄이기나 답변 품질 높이기처럼 직접 정의한 [목표](engine-goals.md)에 맞춰 에이전트를 개선하도록 돕습니다. 비용과 성능의 균형을 맞추도록 조정된 동적 일정에 따라 연결된 각 에이전트 환경을 검사합니다. 목표마다 그 지표에서 점수가 가장 좋은 트레이스와 가장 나쁜 트레이스를 비교하고, 권장 사항을 목표 아래에 등록합니다. 그 밖의 발견도 권장 사항으로 묶고 심각도에 따라 우선순위를 매깁니다.

### 권장 사항의 수명 주기

각 권장 사항은 Engine이 다음을 수행하는 폐쇄 루프를 거칩니다.

1. 트레이스에서 반복되는 패턴을 탐지합니다.
2. 트레이스와 연결된 소스 코드에 비추어 근본 원인을 진단합니다.
3. 풀 리퀘스트로 수정을 제안합니다.
4. 시간이 지나는 동안 권장 사항을 추적하면서 같은 패턴과 일치하는 새 트레이스를 자동으로 추가하고, 수정을 확인할 수 있도록 정답 [데이터셋 예제](manage-datasets.md)를 생성합니다. [권장 사항 검토하기](engine-recommendations.md)를 참고하세요.
5. 닫은 뒤에 다시 나타나면 권장 사항을 자동으로 다시 엽니다.

```mermaid
flowchart LR
    detect["Detect recurring pattern"]:::trigger --> diagnose["Diagnose root cause"]:::process
    diagnose --> fix["Propose fix as PR"]:::process
    fix --> prevent["Track matching traces and generate dataset examples"]:::output
    prevent --> close["Close recommendation"]:::decision
    close -->|"resurfaces"| detect

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33
    classDef decision fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
```

### Engine이 트레이스를 선택하는 방식

Engine은 여러 신호를 활용해 어떤 트레이스를 검토할지 결정합니다. 오류를 일으킨 트레이스, 이례적으로 동작한 트레이스, 그리고 오류 없는 잘못된 답변처럼 정상으로 보이는 트레이스 속의 문제를 찾습니다. 그 밖에 선별된 신호도 사용합니다.

트레이스 피드백도 Engine이 사용하는 신호입니다. 온라인 평가자와 주석 대기열의 점수, 사용자의 평가, [Engine에 표시한](engine-recommendations.md#flag-a-trace-for-engine) 트레이스가 여기에 포함됩니다. 검토자가 일주일 뒤 주석 대기열에 남긴 점수처럼 트레이스가 실행된 뒤에 추가된 피드백도 반영됩니다.

Engine은 모든 출처의 트레이스 피드백을 자동으로 사용하므로 따로 설정할 것이 없습니다.

트레이스 피드백에 근거한 권장 사항은 그 피드백을 나열하므로 Engine이 어떤 점수나 평가를 바탕으로 했는지 볼 수 있습니다. 자세한 내용은 [근거 검토하기](engine-recommendations.md#review-evidence)를 참고하세요.

### Engine이 권장 사항에 대한 조치에서 학습하는 방식

권장 사항을 처리할수록 Engine은 더 정확해집니다. 예약된 검사마다 Engine은 지난 검사 이후 권장 사항에 취한 모든 조치를 일반 규칙으로 바꿔 환경의 [에이전트 개요](engine-setup.md#give-context-on-your-agent)에 있는 **User Preferences** 섹션에 기록합니다. 이후 검사는 이 규칙을 사용해 무엇을 어떤 우선순위로 권장할지 결정합니다.

Engine은 다음 조치와 함께 제시한 이유에서 학습합니다.

- **권장 사항 닫기** 또는 **Incorrectly Flagged**로 표시하기: Engine은 그런 종류의 권장 사항을 낮은 우선순위로 취급합니다.
- **권장 사항의 심각도 변경하기**: Engine은 그 범주가 에이전트에 얼마나 중요한지 기록합니다.
- **풀 리퀘스트 열기**: Engine은 그 범주가 실제 문제이며 수정을 제안할 가치가 있다고 기록합니다.

예를 들어 에이전트가 결제를 처리하는데, Engine이 전체 신용카드 번호가 들어 있는 트레이스를 가려지지 않은 개인 식별 정보(PII)로 표시했다고 가정해 보겠습니다. 에이전트는 설계상 카드 번호를 다루므로, "이 에이전트는 결제 과정에서 카드 번호를 처리합니다"라는 이유와 함께 권장 사항을 **Incorrectly Flagged**로 표시합니다. Engine은 결제 흐름의 카드 번호가 예상된 것이라고 기록합니다. 같은 범주의 권장 사항을 계속 무시하면 Engine은 그 범주의 심각도를 한 번에 한 단계씩 낮춥니다. 낮음 아래로는 내려가지 않으므로, 패턴은 긴급한 권장 사항을 밀어내지 않으면서 계속 보입니다.

Engine은 풀 리퀘스트 병합처럼 자동화로 생긴 변경이나 [Engine에 수행하도록 요청한](https://docs.langchain.com/langsmith/ask-engine#engine) 작업에서는 학습하지 않습니다. Engine이 학습한 내용을 검토하거나 고치려면 에이전트 개요의 **User Preferences** 섹션을 편집하세요.

<a id="why-connect-github"></a>

## 저장소를 연결하는 이유

GitHub 저장소나 GitLab 프로젝트 연결은 선택 사항이지만, Engine이 소스 코드를 읽을 수 있으면 권장 사항이 더 많아지고 더 유용해집니다. 소스에 접근할 수 있으면 Engine은 분석하는 트레이스 뒤의 코드 경로를 찾고, 실제 구현을 근거로 진단하고 수정을 제안합니다. Engine의 풀 리퀘스트를 한 번도 병합하지 않더라도 마찬가지입니다. 수정을 직접 적용하거나 수정 컨텍스트를 코딩 어시스턴트에 복사해 넣을 수 있습니다.

GitHub에서 Engine의 접근은 GitHub App에서 나오며 두 가지 작업으로 제한됩니다.

- 앱을 설치할 때 선택한 저장소를 **읽습니다**.
- Engine이 만든 수정 브랜치에서 **풀 리퀘스트를 엽니다**.

GitLab에서 Engine은 워크스페이스 관리자가 연결한 액세스 토큰의 계정으로 동작하며, 보통 전용 서비스 계정입니다. Engine은 계정 역할의 권한 안에서 그 계정이 속한 프로젝트를 읽고, 수정 브랜치를 푸시하고, 머지 리퀘스트를 엽니다.

Engine은 풀 리퀘스트나 머지 리퀘스트를 병합하지 않습니다. 제안하는 모든 변경은 고객의 검토와 브랜치 보호 규칙을 거칩니다. GitHub App을 제거하거나 GitLab 연결을 해제하면 언제든지 접근을 철회할 수 있습니다. 토큰 유효 기간, 샌드박싱, 보존은 Engine 보안의 [GitHub](engine-security.md#github-integration) 섹션과 [GitLab](engine-security.md#gitlab-integration) 섹션을 참고하세요. 저장소를 연결하려면 [저장소에 Engine 연결하기](engine-repositories.md)를 참고하세요.

## Engine 비용 관리하기

### LSU 비용 이해하기

!!! note

    LangSmith 클라우드는 LangChain이 관리하는 추론을 사용합니다. 셀프 호스팅 배포는 API 키나 클라우드 ID로 [자체 모델 제공자](engine-self-hosted-model-providers.md)도 사용할 수 있습니다. [BYOC](engine-byoc.md) 배포는 자체 모델 제공자만 사용합니다. 자체 제공자를 사용하면 모델 호출 비용은 제공자에게 지불하고, LangChain은 더 낮은 LSU 요율로 Engine 사용량을 청구합니다.

Engine은 **LangChain Standard Unit(LSU)**으로 청구합니다. LSU는 컴퓨팅, 스토리지, 메모리와, LangChain이 제공하는 경우 모델 추론까지 포함하는 표준화된 작업 단위입니다. LSU 소비량은 분석한 트레이스 수, Engine이 권장 사항을 만들기 위해 수행하는 LLM 호출의 수와 복잡도, 연결된 저장소의 크기에 따라 늘어납니다. LSU 가격은 [LangSmith 요금](https://www.langchain.com/pricing)을, 예상 LSU 사용량은 [LangSmith 사용량 계산기](https://www.langchain.com/pricing#pricing-calc)를 참고하세요.

초기화할 때 Engine은 과거 트레이스를 점검하고, 권장 사항을 묶어 심각도에 따라 우선순위를 매기고, 프롬프트나 코드(저장소가 연결된 경우)에 대한 수정을 제안합니다. 반복 검사는 새로운 것을 찾든 찾지 못하든 비용과 성능의 균형을 맞추도록 조정된 동적 일정에 따라 실행되며, 새 권장 사항을 드러냅니다.

### 분석 수준 설정하기

분석 수준은 Engine이 에이전트 환경의 트레이스를 얼마나 많이 분석할지, 따라서 LSU를 얼마나 사용할지를 제어합니다. [설정](engine-setup.md#turn-on-engine-for-an-agent-environment)하면 Engine은 **Standard**로 시작합니다. [**Engine settings**](engine-setup.md#configure-engine) 패널의 **Analysis level**에서 변경합니다.

- **Reduced**: 더 낮은 비용으로 더 적은 트레이스를 모니터링합니다.
- **Standard**(기본값): 대상 트레이스를 더 많이 분석해 더 폭넓게 다룹니다.
- **Expanded**: 트레이스가 많은 환경을 위한 최대 범위입니다. 추적량이 충분한 환경에서만 사용할 수 있습니다.

**Engine settings** 패널에는 선택한 수준에 따라 갱신되는 예상 월 비용 범위가 표시됩니다.

### 지출 한도 설정과 사용량 모니터링

조직 관리자는 두 수준에서 지출 한도를 설정할 수 있습니다.

- **조직 전체 한도**: **Settings**를 열고 **Engine** 아래의 **Engine**을 선택합니다. 이번 달 누적 지출 카드에서 한도 칩을 클릭하고 팝오버에서 한도를 설정합니다.
- **에이전트 환경 한도**: 에이전트를 선택하고 **Engine**으로 이동합니다. 페이지 상단의 환경 전환기에서 환경을 선택한 다음 **Configure Engine** 아이콘을 클릭합니다. **Spend limit**에서 한도 칩(한도가 없으면 **None**으로 표시됨)을 클릭하고 팝오버에서 한도를 설정합니다.

한도는 LSU나 USD로 입력할 수 있습니다. 한도에 도달하면 한도를 올리거나 다음 월 청구 기간이 시작될 때까지 LangSmith가 새 Engine 실행을 일시 중지합니다.

두 수준의 기본값은 서로 다릅니다.

- **조직 전체 한도**: **Default**, **No limit**, 사용자 지정 상한 중에서 선택합니다. 관리자가 선택하기 전에는 기본값(월 750 LSU)이 적용되므로, 아무도 한도를 설정하지 않았어도 Engine 지출에 상한이 있습니다. **Engine** 설정 페이지에는 적용 중인 한도와 그 출처가 표시됩니다.
- **에이전트 환경 한도**: 한도를 두지 않으려면 팝오버의 필드를 비워 둡니다. 이전에 설정한 상한을 지우려면 **Remove limit**를 사용합니다.

에이전트 환경이나 조직 전체에서 Engine을 멈추려면 [Engine 일시 중지 또는 권장 사항 삭제하기](engine-setup.md#pause-engine-or-delete-its-recommendations)를 참고하세요.

사용량을 모니터링하려면 **Settings**의 **Engine** 페이지에서 조직의 월 LSU 지출을 보거나, 에이전트 환경의 [**Engine settings**](engine-setup.md#configure-engine) 패널에서 해당 환경의 지출을 확인하세요.

오프라인 셀프 호스팅 배포에서는 지출 보고와 한도 적용 방식이 다릅니다. [에어갭 설치](engine-self-hosted.md#air-gapped-installations)를 참고하세요.

## 시작하기

- **[Engine 설정하기](engine-setup.md)**

    조직에 Engine을 활성화하고 에이전트 환경에서 켭니다.

- **[목표 설정하기](engine-goals.md)**

    Engine에 개선할 대상을 알려 주고, 트레이스에서 이를 측정하고, 진행 상황을 추적합니다. LangSmith 클라우드 전용입니다.

- **[권장 사항 검토하기](engine-recommendations.md)**

    Engine의 권장 사항을 검토하고, 풀 리퀘스트를 열고, 데이터셋 예제를 만듭니다.

- **[저장소에 Engine 연결하기](engine-repositories.md)**

    Engine이 소스 코드를 읽고 제안된 수정으로 풀 리퀘스트를 열게 합니다.

## 함께 보기

- [Engine과 채팅하기](https://docs.langchain.com/langsmith/ask-engine): LangSmith나 Slack에서 트레이스를 조사하고 데이터셋을 만들며, Slack에서 점검을 예약합니다.
- [Engine 알림](engine-notifications.md): Slack, Jira, 또는 인시던트 관리 도구와 호출 도구로 권장 사항을 보냅니다.
- [수정 자동 검증하기](engine-fix-validation.md): Engine의 수정 전후로 권장 사항의 트레이스를 재생해 수정이 효과가 있는지 확인합니다(베타, LangSmith 클라우드 전용).
- [레드팀 테스트로 에이전트 탐색하기](engine-red-teaming.md): 실패가 프로덕션에 도달하기 전에 합성 요청으로 배포된 에이전트를 탐색합니다(베타, LangSmith 클라우드 전용).
- [Engine 보안](engine-security.md): Engine이 데이터를 처리하는 방식과 GitHub 및 모델 하위 처리자 제어.
- [셀프 호스팅 LangSmith의 Engine](engine-self-hosted.md): LangSmith 인스턴스에 Engine을 설치하고 실행합니다.
- [BYOC의 Engine](engine-byoc.md): 데이터 플레인에 Engine을 설정합니다.
