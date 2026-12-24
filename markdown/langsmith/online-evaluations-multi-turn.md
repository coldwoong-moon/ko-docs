<!-- 원문: https://docs.langchain.com/langsmith/online-evaluations-multi-turn | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 멀티턴 온라인 평가자 설정하기

멀티턴 온라인 평가자를 사용하면 개별 주고받기만이 아니라 사람과 에이전트 사이의 전체 대화를 평가할 수 있습니다. 이 평가자는 스레드의 모든 턴에 걸쳐 처음부터 끝까지의 상호작용 품질을 측정합니다.

!!! tip

    모델, API 키, 프롬프트를 설정하지 않고 LangChain이 관리하는 스레드 수준 판정자를 사용하려면 [LangChain Tuned Evaluators](tuned-evaluators.md)를 참고하세요.

LLM 대신 직접 작성한 Python 또는 JavaScript 코드로 스레드에 점수를 매기려면 고급 코드 평가자를 사용하세요. 자세한 내용은 [스레드 평가하기](advanced-code-evaluators.md#evaluate-threads)를 참고하세요.

멀티턴 평가로 다음을 측정할 수 있습니다.

1. 의미적 의도: 사용자가 하려던 일.
2. 의미적 결과: 실제로 일어난 일과 작업의 성공 여부.
3. 궤적: 도구 호출의 궤적을 포함해 대화가 전개된 방식.

!!! note

    온라인 평가자는 기본적으로 트레이스 보존을 연장합니다. 에이전트 환경이 기본 보존을 사용한다면 [개별 평가자에 대해 제외](evaluators.md#manage-evaluator-trace-retention)할 수 있습니다. 다른 작업이 여전히 해당 트레이스를 연장할 수 있습니다. [조직이나 워크스페이스에 대해 확장 보존이 비활성화](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention)되어 있으면, 저장된 환경 기본값과 관계없이 새로운 보존 업그레이드 없이 평가가 계속됩니다.

## 동작 방식

멀티턴 온라인 평가자는 다음과 같은 평가 수명 주기를 따릅니다.

1. **트레이스 수집**: 대화의 각 턴이 별도의 실행으로 추적되고 공유 스레드 ID로 스레드에 연결됩니다.
2. **유휴 시간 감지**: 스레드의 마지막 트레이스가 수집된 뒤 LangSmith는 설정된 유휴 시간이 지나기를 기다립니다. 이 유휴 기간은 대화가 완료되어 평가할 준비가 되었음을 나타냅니다.
3. **메시지 조립**: LangSmith는 스레드의 각 트레이스에서 `messages`를 모아 하나의 대화 기록으로 조립합니다. 각 트레이스에 최신 메시지만 있으면 LangSmith가 여러 턴의 메시지를 이어 붙입니다. 각 트레이스에 전체 기록이 있으면 LangSmith가 그것을 그대로 사용합니다. 스레드의 연속된 트레이스는 이전 기록을 다시 보내는 경우가 많으므로, LangSmith는 겹치는 메시지의 중복을 제거해 각 메시지가 한 번만 나타나게 합니다. 결과는 OpenAI 채팅 형식(`{"role": ..., "content": ...}`)의 단일 메시지 리스트이며, 프롬프트의 `all_messages` 변수가 이 값으로 해석됩니다.
4. **LLM-as-a-judge 평가**: 조립된 대화가 설정한 LLM-as-a-judge 프롬프트에 전달됩니다. 평가자는 의미적 의도, 결과, 궤적 등 설정한 기준에 따라 전체 스레드에 점수를 매깁니다.
5. **피드백 기록**: 평가자가 설정한 피드백 키를 사용해 스레드에 연결된 피드백을 LangSmith에 기록합니다.

이러한 수명 주기에 따라 멀티턴 평가자는 트레이스마다가 아니라 완료된 스레드마다 한 번 실행됩니다. 트레이스별 평가를 원하면 [실행 수준 온라인 평가자](online-evaluations-llm-as-judge.md)를 사용하세요.

## 사전 준비

- 에이전트 환경에서 [스레드](threads.md)를 사용하고 있어야 합니다.
- 스레드에 있는 각 트레이스의 최상위 입력과 출력에는 메시지 리스트가 들어 있는 `messages` 키가 있어야 합니다. [LangChain](log-llm-trace.md#messages-format), [OpenAI Chat Completions](https://platform.openai.com/docs/api-reference/chat/create), [Anthropic Messages](https://platform.claude.com/docs/en/api/messages) 형식의 메시지를 지원합니다.

    - 각 트레이스의 최상위 입력과 출력에 대화의 최신 메시지만 있으면 LangSmith가 여러 턴의 메시지를 자동으로 결합해 스레드로 만듭니다.
    - 각 트레이스의 최상위 입력과 출력에 전체 대화 기록이 있으면 LangSmith가 그것을 그대로 사용합니다.

!!! note

    트레이스가 위 형식을 따르지 않으면 스레드 수준 평가자가 동작하지 않습니다. 각 트레이스의 최상위 입력과 출력에 `messages` 리스트가 포함되도록 LangSmith로 추적하는 방식을 업데이트해야 합니다.

    자세한 내용은 [문제 해결](#troubleshooting) 절을 참고하세요.

## 설정

멀티턴 온라인 평가자를 만들려면 다음을 수행합니다.

1. 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다.
2. **Online Evaluators** 탭을 클릭한 다음 **+ Evaluator**를 클릭하고, **Create from scratch** 아래에서 **LLM-as-a-Judge Evaluator**를 선택합니다.
3. 평가자의 이름을 지정합니다.
4. **Trigger On** 아래에서 **Threads**를 선택합니다. 패널에 검색 창 대신 필터 빌더가 표시되면 **Source** 아래에서 선택합니다.
5. **Filters** 또는 **Sampling Rate**를 적용합니다.

    필터나 샘플링을 사용해 평가자 비용을 제어하세요. 예를 들어 턴 수가 *N* 미만인 스레드만 평가하거나 전체 스레드의 10%를 샘플링합니다.

    필터 컨트롤은 패널에 표시되는 환경에 따라 다릅니다.

    - **검색 창**(**Trigger On**): [궤적 평가자](#evaluate-trajectories)를 사용할 수 있거나 평가자가 `trajectory` 변수를 사용하면, **Threads**에는 **Is Trace**, **Run Name**, **Run Type**, **Metadata** 필드만 있는 필터 빌더가 표시됩니다. 그렇지 않으면 **Threads**에 검색 창이 표시됩니다. [검색 창으로 스레드 필터링하기](#filter-threads-with-the-search-bar)를 참고하세요.
    - **필터 빌더**(**Source**): **Trace Count**로 필터링해 스레드 길이를 제한합니다. 평가자가 `trajectory` 변수를 사용하면 빌더는 **Is Trace**, **Run Name**, **Run Type**, **Metadata** 필드만 제공합니다.

6. 나머지 설정을 구성합니다.

    - [유휴 시간 확인하기](#check-the-idle-time)
    - [모델 선택하기](#configure-your-model)
    - [LLM-as-a-judge 프롬프트 작성하기](#configure-your-llm-as-a-judge-prompt)
    - [피드백 설정하기](#set-up-your-feedback-configuration)

7. **Create**를 클릭합니다. 평가자가 **Online Evaluators** 탭에 표시됩니다. 그 이후에 만들어진 새 스레드에서 유휴 시간이 지나면 평가자를 테스트할 수 있습니다.

### 유휴 시간 확인하기

**Advanced** 아래의 **Thread Idle Time**에는 환경의 유휴 시간이 표시됩니다. 유휴 시간은 스레드의 마지막 트레이스 이후 스레드가 완료되어 평가할 준비가 되었다고 간주하기까지의 시간입니다. 이 값에는 앱에서 예상되는 사용자 상호작용의 길이를 반영해야 합니다. 유휴 시간의 기본값은 10분이며 2분 미만으로 설정할 수 없습니다.

!!! note

    유휴 시간은 에이전트 환경에 설정됩니다. 이 값은 해당 환경의 모든 스레드 수준 평가자와 항목 유형이 **Threads**인 모든 [자동화 규칙](rules.md#set-the-thread-idle-time)에 적용됩니다. 변경하려면 값 옆이나 환경의 **Tracing** 페이지에서 **Edit tracing settings** 아이콘을 클릭하세요.

!!! tip

    평가자를 처음 테스트할 때는 최솟값 2분을 지키는 범위에서 유휴 시간을 짧게 설정해 결과를 빠르게 확인하세요. 검증이 끝나면 예상되는 사용자 상호작용의 길이에 맞게 늘립니다.

### 모델 설정하기

평가자의 제공자와 모델을 선택합니다. 스레드는 길어지기 쉬우므로 한도에 걸리지 않도록 컨텍스트 윈도우가 큰 모델을 사용하세요. 예를 들어 OpenAI의 GPT-5.4 mini와 Gemini 2.5 Flash는 모두 1M 토큰이 넘는 컨텍스트 윈도우를 갖추고 있습니다.

### LLM-as-a-judge 프롬프트 설정하기

평가할 내용을 정의합니다. 평가자는 이 프롬프트를 스레드에 적용합니다. `all_messages` 변수가 조립된 대화의 어느 부분을 평가자에 전달할지도 설정할 수 있습니다.

- All messages: 전체 대화를 OpenAI 채팅 형식(`{"role": ..., "content": ...}`)의 JSON 메시지 객체 리스트로 보냅니다. 각 메시지는 들여쓰기한 JSON으로 렌더링되고 빈 줄로 구분됩니다.
- Human and AI pairs: 사용자와 어시스턴트 메시지만 `<user>...</user>`와 `<assistant>...</assistant>` 형식으로 보내며 시스템 메시지, 도구 호출, 기타 역할은 제외합니다.
- First human and last AI: 첫 번째 사용자 메시지와 마지막 어시스턴트 답변만 보냅니다.

### 피드백 설정하기

피드백 키의 이름과 수집할 피드백의 형식을 설정하고, 필요하면 피드백에 대한 추론을 활성화합니다.

!!! warning

    스레드 수준 평가자와 실행 수준 평가자에 같은 피드백 키를 사용하면 둘을 구별하기 어려울 수 있으므로 **권장하지 않습니다**.

### 검색 창으로 스레드 필터링하기

**Threads**에 검색 창이 표시되면 각 필터 조건은 범위 선택기에서 고른 [범위](filter-traces.md#choose-what-a-filter-matches)에 적용됩니다. 궤적 평가자를 사용할 수 없는 곳과 [LangChain Tuned Evaluators](tuned-evaluators.md)에서 이렇게 동작합니다. 검색 창은 세 가지 범위를 제공합니다.

- **Thread**: `turn_count`, `total_tokens`, `total_cost`, `thread_duration`, `num_errored_turns`처럼 스레드 전체의 어트리뷰트와 일치시킵니다. 전체 목록은 [스레드 필드](filter-traces.md#thread-fields)를 참고하세요.
- **Root run**: 스레드에 있는 각 트레이스의 진입 실행과 일치시킵니다.
- **Any run**: 스레드의 모든 실행과 일치시킵니다.

예를 들어 턴이 10개 미만인 스레드만 평가하려면 **+ Filter**를 클릭하고 **Thread** 범위에 `turn_count:<10`을 추가합니다. 실패한 도구 호출도 있어야 한다는 조건을 더하려면 검색 창 오른쪽의 **Add filter scope** 아이콘을 클릭하고 **Any run** 범위에 `run_type:tool AND status:error`를 추가합니다. 행은 `AND`로 결합됩니다. 구문은 [쿼리 구문](filter-traces.md#query-syntax)을 참고하세요.

**Thread** 범위의 필터를 사용하면 평가자의 백필이 꺼지므로 평가자는 새 스레드에만 적용됩니다.

[필터 빌더 구문](trace-query-syntax.md#filter-query-language)을 사용하는 필터가 있는 스레드 수준 평가자를 열면, LangSmith가 **Trace Count** 조건은 **Thread** 범위의 `turn_count` 절로, 나머지 조건은 **Any run** 범위로 변환합니다. 이 변환은 조건이 `AND`로 연결된 경우에 동작합니다. `OR`나 `NOT`을 사용해 **Trace Count**와 다른 조건을 섞은 필터는 변환되지 않으며, 평가자는 원래 필터를 그대로 둔 채 필터 빌더를 유지합니다.

## 궤적 평가하기

`trajectory`는 `all_messages`, `human_ai_pairs`, `first_human_last_ai`와 함께 스레드 평가자가 사용할 수 있는 변수 중 하나입니다. 이 변수는 대화의 [궤적](observability-concepts.md#trajectories), 즉 도구 호출과 그 결과를 포함해 처음부터 끝까지의 메시지를 순서대로 담은 평탄한 리스트로 해석됩니다. 에이전트가 올바른 도구를 선택했는지, 계획을 따랐는지, 불필요한 단계 없이 목표에 도달했는지처럼 에이전트가 택한 경로에 점수를 매길 때 사용하세요.

!!! note

    [LangSmith Cloud](https://docs.langchain.com/langsmith/cloud)에서 `trajectory` 변수는 GCP US, GCP EU, GCP APAC, AWS US 리전에서 사용할 수 있습니다.

    [BYOC](https://docs.langchain.com/langsmith/byoc)에서 `trajectory` 변수는 SmithDB에 트레이스를 저장하고 쿼리하는 데이터 플레인에서 사용할 수 있습니다.

    [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) 설치에서는 [쿼리를 SmithDB로 전환](https://docs.langchain.com/langsmith/self-host-smithdb-install#step-6-switch-queries-to-smithdb)한 뒤 LangSmith v0.17 이상에서 `trajectory` 변수를 지원합니다. [SmithDB 기능 제공 현황](https://docs.langchain.com/langsmith/self-host-smithdb-features)을 참고하세요.

변수에 따라 판정자가 받는 내용이 다릅니다.

- **`all_messages`, `human_ai_pairs`, `first_human_last_ai`**는 스레드에 있는 각 루트 실행의 입력과 출력으로 조립한 대화로 해석됩니다. 중간 모델 호출, 도구 호출, 도구 결과처럼 자식 실행에서 일어나는 작업은 루트 실행 자체의 입력이나 출력에 들어 있지 않으면 포함되지 않습니다. human_ai_pairs와 first_human_last_ai는 사용자와 어시스턴트 메시지만으로 범위를 더 좁힙니다.
- **`trajectory`**는 각 트레이스 안의 모델 및 도구 호출로 만든 궤적으로 해석됩니다. 다른 보기에서 생략되는 도구 호출과 도구 결과가 보존됩니다.

각 변수가 해석되는 메시지 형태는 [스레드 메시지 변수](prompt-template-format.md#thread-message-variables)를 참고하세요.

!!! warning

    궤적은 루트 실행과 자식 실행을 모두 포함하므로 일반적으로 다른 보기보다 큽니다. [모델 설정하기](#configure-your-model)에서 설명한 대로 컨텍스트 윈도우가 큰 모델을 선택하고, 평가당 토큰 사용량이 더 많을 것으로 예상하세요.

### trajectory 변수 사용하기

위의 [설정](#configuration) 단계를 따릅니다. 다음 두 가지가 달라집니다.

1. **Trigger On** 아래에서 **Threads**를 선택합니다. 이 변수는 데이터셋이 아니라 에이전트 환경에서 실행되는 평가자에서만 사용할 수 있습니다.
2. 프롬프트에서 `{{trajectory}}`를 참조하고 이 변수를 `trajectory` 소스에 매핑합니다. 변수 이름은 반드시 `trajectory`여야 합니다. 이름이 다른 변수가 이 소스를 가리키면 거부됩니다. 미리 채워진 기본 프롬프트와 매핑에는 이미 이렇게 되어 있으므로 새 평가자에서는 변경할 필요가 없습니다.

**Trigger On**을 **Runs**와 **Threads** 사이에서 전환하면 기본 프롬프트가 다시 채워지지만, 이는 프롬프트를 편집하지 않은 동안에만 해당합니다. 프롬프트를 편집한 뒤에는 편집한 버전이 유지되며 변수를 직접 매핑해야 합니다.

`{{trajectory}}`는 `{{all_messages}}`, `{{human_ai_pairs}}`, `{{first_human_last_ai}}`와 함께 나타날 수 없습니다. trajectory 소스를 매핑하면 변수 소스 드롭다운에서 다른 소스가 비활성화되고, 다른 소스 중 하나를 매핑하면 trajectory 소스가 비활성화됩니다. 어느 경우든 드롭다운에 trajectory 변수와 trajectory가 아닌 변수를 함께 사용할 수 없다는 설명이 표시됩니다. 둘을 섞은 평가자를 저장하려고 해도 같은 방식으로 실패합니다.

평가자가 완료되면 LangSmith는 설정한 피드백 키 아래에 스레드의 가장 최근 루트 실행에 대한 피드백을 기록하고, 그 피드백을 스레드에 연결합니다. 나중에 찾으려면 [피드백 보기](threads.md#view-feedback)를 참고하세요.

수정해서 쓸 수 있는 완전한 프롬프트는 [궤적 컨텍스트를 사용한 예제](prompt-template-format.md#example-with-trajectory-context)를 참고하세요.

!!! warning

    이 선택은 평가자를 만들 때 고정됩니다. 기존 평가자를 `trajectory`와 다른 스레드 변수 사이에서 옮기려면 평가자를 삭제하고 새로 만드세요.

### 설정과 제약 조건

`trajectory`를 사용하는 평가자는 다음 설정을 지원합니다.

- **필터**: 필터 빌더를 사용해 평가자를 실행할 스레드를 제한합니다.
- **샘플링 비율**: 필터와 일치하는 스레드 중 일정 비율을 평가합니다.
- **유휴 시간**: 에이전트 환경의 스레드 유휴 시간으로, 해당 환경의 모든 스레드 수준 평가자에 적용됩니다.

다음 옵션은 사용할 수 없으며, 이 중 하나라도 포함한 설정은 거부됩니다.

- 데이터셋과 실험을 소스로 사용하기.
- 기존 스레드에 대한 백필.
- 퓨샷 예제, 확장 통계, 데이터셋 교정.
- 같은 자동화 규칙의 코드 평가자, 그리고 스레드를 주석 대기열에 추가하는 것과 같은 평가자가 아닌 작업.

궤적은 실행이 아니므로 실행 수준 필드를 읽는 옵션은 사용할 수 없습니다.

## 제한

현재 스레드 수준 처리에 적용되는 제한은 다음과 같습니다(변경될 수 있음). 이 제한은 멀티턴 온라인 평가자와 항목 유형이 **Threads**인 [자동화 규칙](rules.md#set-the-item-type-to-runs-or-threads)에 적용됩니다. 제한에 걸린다면 문의해 주세요.

- **실행은 1주 이내의 것이어야 함**: 스레드가 유휴 상태가 되면 지난 7일 안의 실행만 평가 대상이 됩니다.
- **한 번에 최대 500개의 스레드 처리**: 한 번의 실행에서 일치하는 스레드를 가장 최근에 활동한 순서로 최대 500개까지 처리합니다.

## 문제 해결

**평가자의 상태 확인하기**

평가자가 마지막으로 실행된 시점을 확인하려면 **Tracing** 페이지에서 에이전트 환경의 **Online Evaluators** 탭을 열고, 평가자 행의 **Logs**를 클릭해 실행 이력을 봅니다.

**평가자에 전송된 데이터 살펴보기**

평가자에 전송된 데이터를 살펴보려면 **Tracing** 페이지에서 에이전트 환경의 **Online Evaluators** 탭을 열고 평가자를 클릭한 다음 **Traces** 탭을 클릭합니다. 이 탭에는 [평가자의 추적을 켠](evaluators.md#trace-evaluator-runs) 경우에만 트레이스가 표시됩니다. 새 평가자는 추적이 꺼진 상태로 시작합니다.

이 탭에서 LLM-as-a-judge 평가자에 전달된 입력을 볼 수 있습니다. 메시지가 올바르게 전달되지 않으면 입력에 빈 값이 표시됩니다. 메시지가 [예상 형식](#prerequisites) 중 하나로 되어 있지 않을 때 이런 일이 발생할 수 있습니다.
