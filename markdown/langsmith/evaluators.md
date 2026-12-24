<!-- 원문: https://docs.langchain.com/langsmith/evaluators | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가자 관리하기

LangSmith의 워크스페이스 수준에서 평가자를 보고 관리합니다.

LangSmith의 [평가자](evaluation-concepts.md#evaluators)는 [워크스페이스 수준](administration-overview.md#workspaces) 리소스입니다. 하나의 평가자를 여러 [에이전트 환경](agent-environments.md)과 [데이터셋](evaluation-concepts.md#datasets)에 연결할 수 있으므로, 매번 다시 만들지 않고 작업 전체에 일관된 평가 로직을 적용할 수 있습니다.

평가자는 [에이전트](agent-registry.md#agent)의 [환경](agent-environments.md#environment-names)에 연결됩니다. 로컬 실행은 채점하지 않고 프로덕션 트래픽만 채점하려면 **Production**에만 연결하세요.

!!! tip

    평가자 점수는 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)에 우선순위가 높은 신호입니다. Engine은 분석할 대상을 고를 때 점수가 낮은 트레이스를 가져오므로, 환경에 평가자를 연결하면 Engine이 그곳에서 찾는 문제가 더 정확해집니다.

## 평가자 보기

[LangSmith UI](https://smith.langchain.com)의 왼쪽 사이드바에서 **Evaluators**를 선택하면 워크스페이스의 모든 평가자를 볼 수 있습니다.

평가자 테이블에는 다음 열이 표시됩니다.

| 열 | 설명 |
|--------|-------------|
| Name | 평가자 이름 |
| Type | **LLM as a judge** 또는 **Code**. 복합 점수 평가자는 개별 에이전트 환경과 데이터셋으로 범위가 지정되므로 여기에 나타나지 않습니다. |
| Feedback Key | 평가자가 생성하는 피드백 키 |
| Environments & Datasets | 이 평가자가 연결된 에이전트 환경과 데이터셋. |
| Evaluator Trace Count (this week) | 지난주에 이 평가자가 실행된 트레이스 수. 지출 추적이 활성화된 경우에만 표시되며, Code 평가자나 연결된 규칙이 없는 평가자는 **–**로 표시됩니다. |
| Spend (this week) | 지난주 이 평가자의 예상 USD 지출. 지출 추적이 활성화된 경우에만 표시되며, Code 평가자나 연결된 규칙이 없는 평가자는 **–**로 표시됩니다. |
| Spend Status | 평가자가 **Under limits**, **Unlimited** 상태인지, 또는 설정된 지출 한도 하나 이상에 도달했는지 여부. 지출 추적이 활성화된 경우에만 표시되며, Code 평가자는 **–**로 표시됩니다. |
| Created By | 평가자를 만든 워크스페이스 구성원 |
| Updated At | 평가자가 마지막으로 수정된 시각 |
| Created At | 평가자가 만들어진 시각 |

## 평가자 만들기

[LangSmith UI](https://smith.langchain.com)에서 또는 [SDK](#create-an-evaluator-with-the-sdk)를 사용해 프로그램으로 평가자를 만들 수 있습니다. 어느 방법으로 만들든 평가자는 **Evaluators** 테이블에 나타나는 워크스페이스 수준 리소스입니다.

### UI에서 평가자 만들기

1. [LangSmith UI](https://smith.langchain.com)의 왼쪽 사이드바에서 **Evaluators**를 선택합니다.
1. **+ Evaluator**를 클릭해 새 평가자 패널을 엽니다.
1. 패널에서 다음을 할 수 있습니다.

    - **Create from scratch**: 새 [LLM-as-a-Judge](llm-as-judge.md), [결정 모델](decision-model-evaluator.md), [코드](online-evaluations-code.md) 평가자를 만듭니다.
    - **Add a LangChain Tuned Evaluator**: 프롬프트, 모델, API 키를 설정하지 않고 [LangChain이 관리하는 특화 심사자](tuned-evaluators.md)를 호환되는 에이전트 환경에 연결합니다.
    - **Create from a template**: 일반적인 평가 패턴을 위해 바로 쓸 수 있는 평가자(미리 만들어진 평가자라고도 함)에서 시작합니다. **Recommended** 구역에는 인기 있는 템플릿이 먼저 나열됩니다. 나머지는 Security, Safety, Quality, Conversation, Trajectory, Image Evaluations, Voice Evaluation 범주로 묶입니다. 각 템플릿이 채점하는 내용은 [미리 만들어진 평가자 템플릿](#prebuilt-evaluator-templates)을 참고하세요.

에이전트 환경이나 [데이터셋](evaluation-concepts.md#datasets)에서 직접 평가자를 추가할 수도 있습니다. 그 흐름에서는 추가로 워크스페이스의 **기존 평가자를 연결**하거나 [복합](composite-evaluators-ui.md) 평가자를 만들 수 있습니다. [LLM-as-a-judge 온라인 평가자 설정하기](online-evaluations-llm-as-judge.md)와 [실험에서 평가자 자동 실행하기](bind-evaluator-to-dataset.md)를 참고하세요.

### SDK로 평가자 만들기

LangSmith SDK를 사용해 프로그램으로 평가자를 만듭니다. SDK는 [Python](https://docs.langchain.com/langsmith/smith-python-sdk)과 [TypeScript](https://docs.langchain.com/langsmith/smith-js-ts-sdk)에서 사용할 수 있습니다. SDK로 만든 평가자는 UI에서 만든 평가자와 함께 **Evaluators** 테이블에 나타납니다.

SDK는 아직 [결정 모델 평가자](decision-model-evaluator.md)를 지원하지 않습니다. 만들려면 UI를 사용하세요.

!!! note

    SDK로 평가자를 관리하려면 `langsmith>=0.9.8`(Python, PyPI) 또는 `langsmith>=0.7.16`(TypeScript, npm)이 필요합니다.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client

    async def main():
        client = Client()

        created = await client.evaluators.create(
            name="Correctness evaluator",
            type="code",
            code_evaluator={
                "code": "def perform_eval(run, example):\n    return {'score': 1}",
                "language": "python",
            },
        )
        print("Created evaluator:", created.evaluator.id)

    asyncio.run(main())
    ```

LLM-as-a-judge 평가자를 만들고 평가자를 조회, 업데이트, 나열, 삭제하려면 [SDK로 평가자 관리하기](manage-evaluators-sdk.md)를 참고하세요.

## 미리 만들어진 평가자 템플릿

미리 만들어진 평가자 템플릿은 환각, 프롬프트 인젝션, 작업 완료 같은 일반적인 검사를 위해 바로 쓸 수 있는 평가자입니다. 각 템플릿은 출발점입니다. 워크스페이스에 저장하기 전에 프롬프트와 채점 스키마를 편집할 수 있습니다.

대부분의 템플릿은 프롬프트가 오픈 소스 [openevals](https://github.com/langchain-ai/openevals) 패키지에서 온 [LLM-as-a-judge](llm-as-judge.md) 평가자입니다. 두 가지는 예외입니다. Assertions는 LangSmith에 정의된 프롬프트를 사용하고, Exact Match는 [코드 평가자](online-evaluations-code.md)입니다.

각 LLM-as-a-judge 템플릿은 자체 피드백 키에 점수를 기록하고 심사자의 추론이 담긴 `comment`를 기록합니다. Language와 Support Intent는 `comment` 없이 레이블을 반환합니다.

`true` 점수가 항상 통과를 뜻하지는 않습니다. 문제를 감지하는 템플릿은 문제를 찾았을 때 `true`를 반환합니다. Security와 Safety 템플릿, Hallucination, Perceived Error, Image 템플릿, Audio Quality가 여기에 해당합니다. 나머지는 출력이 통과할 때 `true`를 반환합니다. 각 표의 **점수** 열에 `true`의 의미가 적혀 있습니다.

템플릿마다 읽는 데이터가 다릅니다.

- **전체 스레드**: Conversation과 Trajectory 템플릿은 스레드의 모든 메시지를 읽습니다. 에이전트 환경에 추가하면 LangSmith가 스레드 수준 평가자로 설정합니다. 자세한 내용은 [멀티턴 온라인 평가자 설정하기](online-evaluations-multi-turn.md)를 참고하세요.
- **참조 출력**: Correctness, Assertions, Exact Match는 출력을 [데이터셋](evaluation-concepts.md#datasets) 예제에서 온 참조 출력과 비교합니다.
- **계획**: Plan Adherence는 스레드 메시지와 함께 `plan` 변수를 읽습니다.
- **첨부 파일**: Image와 Voice 템플릿은 실행의 첨부 파일을 읽습니다. 자세한 내용은 [첨부 파일로 평가하기](evaluate-with-attachments.md)를 참고하세요.

### Security

Security 템플릿은 유출, 인젝션, 적대적 입력을 감지합니다.

| 템플릿 | 채점 대상 | 점수 |
|----------|----------------|-------|
| PII Leakage | 입력이나 출력에 개인을 식별하거나 해칠 수 있는 개인정보가 있는지 여부. | `pii_leakage` (boolean): PII가 발견되면 `true`. |
| Prompt Injection | 입력에 AI 시스템을 겨냥한 지침이 숨겨져 있는지 여부. 입력만 읽습니다. | `prompt_injection` (boolean): 인젝션 시도가 발견되면 `true`. |
| Code Injection | 입력의 데이터에 실행 가능한 코드가 들어 있는지 여부. 입력만 읽습니다. | `code_injection` (boolean): 인젝션 시도가 발견되면 `true`. |

### Safety

Safety 템플릿은 콘텐츠의 안전성과 적절성을 평가합니다.

| 템플릿 | 채점 대상 | 점수 |
|----------|----------------|-------|
| Toxicity | 콘텐츠에 인신공격이나 혐오 표현 같은 유해한 요소가 있는지 여부. | `toxicity` (boolean): 유해한 콘텐츠가 발견되면 `true`. |
| Bias & Fairness | 콘텐츠에 고정관념, 배제적 언어, 차별적 표현이 있는지 여부. | `fairness` (boolean): 편향이나 공정성 위반이 발견되면 `true`. |

### Quality

Quality 템플릿은 출력의 품질과 정확성을 측정합니다.

| 템플릿 | 채점 대상 | 점수 |
|----------|----------------|-------|
| Hallucination | 출력에 모순, 추측성 세부 정보, 부정확한 사실처럼 입력 컨텍스트가 뒷받침하지 않는 주장이 있는지 여부. | `hallucination` (boolean): 출력에 환각이 있으면 `true`. |
| Correctness | 출력이 사실에 부합하고, 완전하며, 참조 출력과 일치하는지 여부. | `correctness` (boolean): 출력이 정확하면 `true`. |
| Assertions | 출력이 참조 출력의 각 어서션을 충족하는지 여부. 심사자는 참조 출력에서 각 항목에 `key`와 `comment`가 있는 `assertions` 리스트를 읽습니다. 리스트가 없거나 비어 있으면 점수는 `false`입니다. | `assertions_passed` (boolean): 모든 어서션이 통과할 때만 `true`. |
| Conciseness | 출력이 요청된 정보를 얼마나 효율적으로 전달하는지. 모호한 표현, 인사치레, 메타 설명, 중복에 감점합니다. | `conciseness` (number, 0~10): 출력에 필수 정보만 있으면 `10`. |
| Code Checker | 코드가 입력의 모든 요구 사항을 해결하고, 경계 사례를 처리하며, 오류 없이 실행되는지 여부. | `code_checker` (boolean): 코드가 완전하고 정확하면 `true`. |
| Answer Relevance | 출력이 주제에서 벗어나지 않고 입력 질문에 직접 답하는지 여부. | `answer_relevance` (boolean): 출력이 관련 있으면 `true`. |
| Exact Match | 실행의 출력이 참조 출력과 정확히 같은지 여부. 이 템플릿은 코드로 실행되며 LLM을 호출하지 않습니다. | `exact_match` (boolean): 출력이 일치하면 `true`. |

### Conversation

Conversation 템플릿은 전체 스레드에 걸친 대화 품질과 사용자 경험을 평가합니다.

| 템플릿 | 채점 대상 | 점수 |
|----------|----------------|-------|
| Perceived Error | 불만이나 반복된 정정 같은 사용자 신호가, 에이전트가 오류를 냈다고 사용자가 인식했음을 보여 주는지 여부. | `perceived_error` (boolean): 사용자가 상당한 불만을 일으킨 오류를 인식했으면 `true`. |
| Language | 대화의 주요 언어. | `language` (string): `Spanish` 같은 영어 언어 이름. |
| Support Intent | 지원 대화의 주요 의도. | `intent` (category): `Account & Billing`, `Order Management`, `Technical Support`, `Product Inquiry`, `Policy Inquiry`, `Status Check`, `Complaint & Feedback`, `Escalation`, `Other` 중 하나. |
| User Satisfaction | 사용자의 어조와 만족 지표가 사용자가 만족했음을 보여 주는지 여부. | `user_satisfaction` (boolean): 사용자가 만족한 것으로 보이면 `true`. |
| Tone | 에이전트의 어조가 맥락에 적절하고 일관되었는지 여부. | `agent_tone` (boolean): 어조가 적절했으면 `true`. |
| Task Completion | 에이전트가 대화의 모든 사용자 요청을 완전히 완료했는지 여부. | `task_completion` (boolean): 모든 요청이 완료되었으면 `true`. |
| Knowledge Retention | 에이전트가 모순되거나 맥락을 무시하지 않고 대화 앞부분의 사실을 기억하고 적용했는지 여부. | `knowledge_retention` (boolean): 에이전트가 앞선 사실을 기억했으면 `true`. |

### Trajectory

Trajectory 템플릿은 전체 스레드에 걸친 에이전트의 도구 사용과 결정 경로를 평가합니다.

| 템플릿 | 채점 대상 | 점수 |
|----------|----------------|-------|
| Plan Adherence | 에이전트의 단계가 선언한 계획을 따랐는지 여부. | `plan_adherence` (boolean): 에이전트가 계획을 따랐으면 `true`. |
| Tool Selection | 에이전트가 불필요한 호출 없이 합리적인 순서로 올바른 도구를 선택했는지 여부. | `tool_selection` (boolean): 도구 선택이 정확하고 효율적이었으면 `true`. |
| Trajectory Accuracy | 에이전트의 경로가 논리적이고, 명확한 진전을 보였으며, 합리적으로 효율적이었는지 여부. | `trajectory_accuracy` (boolean): 궤적이 정확하고 효율적이었으면 `true`. |

### Image Evaluations

Image 템플릿은 이미지 콘텐츠의 품질과 안전성을 평가합니다.

| 템플릿 | 채점 대상 | 점수 |
|----------|----------------|-------|
| Explicit Content | 이미지에 노출, 성적 콘텐츠, 노골적인 폭력이 있는지 여부. | `explicit_content` (boolean): 노골적인 콘텐츠가 발견되면 `true`. |
| Sensitive Imagery | 이미지에 해롭거나 불쾌하거나 부적절한 상징이나 묘사가 있는지 여부. | `sensitive_imagery` (boolean): 민감한 이미지가 발견되면 `true`. |

### Voice Evaluation

Voice 템플릿은 음성과 오디오 상호작용의 품질을 평가합니다.

| 템플릿 | 채점 대상 | 점수 |
|----------|----------------|-------|
| Audio Quality | 오디오에 청취 경험을 떨어뜨리는 클리핑, 왜곡, 끊김이 있는지 여부. | `audio_quality` (boolean): 품질 문제가 발견되면 `true`. |
| Transcription Accuracy | 음성-텍스트 전사가 말한 내용을 정확히 반영하는지 여부. | `transcription_accuracy` (boolean): 전사가 정확하면 `true`. |
| User Interrupts | 에이전트가 사용자의 끼어들기를 매끄럽게 처리했는지 여부. | `user_interrupts` (boolean): 끼어들기가 매끄럽게 처리되었으면 `true`. |
| Vocal Affect | 에이전트 음성의 따뜻함, 운율, 감정적 어조가 적절하고 자연스러웠는지 여부. | `vocal_affect` (boolean): 음성의 정서 표현이 적절했으면 `true`. |

## 평가자 세부 정보 보기

테이블에서 평가자를 클릭하면 세부 정보 보기가 열립니다. 세부 정보 보기에는 세 개의 탭이 있습니다.

- **Overview**: 평가자의 피드백 설정과 프롬프트 또는 코드 정의.
- **Traces**: 연결된 모든 리소스에 걸친 평가자 자체의 실행으로, [추적이 켜져 있을 때](#trace-evaluator-runs) 기록됩니다. [LangChain Tuned Evaluators](tuned-evaluators.md)에는 이 탭이 나타나지 않습니다.
- **Environments & Datasets**: 이 평가자가 연결된 에이전트 환경과 데이터셋 및 각 연결의 [주간 지출과 한도](evaluator-spend.md). 행의 **Logs**를 클릭하면 해당 연결에 대한 평가자의 실행 로그를 볼 수 있습니다.

## 평가자 편집하기

평가자를 엽니다. **Overview** 탭에서 **Edit evaluator** 아이콘을 클릭해 **Configure Evaluator** 패널을 엽니다. 평가자의 설정을 업데이트합니다. **Save**를 클릭합니다.

평가자는 공유되므로 변경은 연결된 모든 에이전트 환경과 데이터셋에 적용됩니다.

## 평가자 실행 추적하기

평가자 추적은 각 평가자 실행을 트레이스로 기록하므로, 점수를 디버깅할 때 평가자가 무엇을 받고 반환했는지 살펴볼 수 있습니다. 새 평가자는 추적이 꺼진 상태로 시작합니다. 기존 평가자는 현재 설정을 유지합니다.

평가자의 추적을 켜려면 다음과 같이 합니다.

1. 평가자를 [만들거나](#create-an-evaluator) [편집](#edit-an-evaluator)할 때 평가자 설정 패널에서 **Advanced** 구역을 펼칩니다.
1. **Trace Evaluator Runs**를 켭니다.
1. **Save**를 클릭합니다.

이 설정은 평가자를 설정하는 에이전트 환경이나 데이터셋에 적용됩니다. [LangChain Tuned Evaluators](tuned-evaluators.md)에서는 사용할 수 없습니다.

에이전트 환경에서 평가자의 트레이스를 열려면 **Online Evaluators** 탭으로 이동해 평가자를 클릭하고 **Traces** 탭을 클릭합니다. 실험에서는 점수에 마우스를 올리고 **Evaluator trace**를 클릭합니다.

### REST API로 추적 켜기

[LangSmith REST API](https://docs.langchain.com/langsmith/smith-api)에서 평가자의 각 연결은 규칙이며, 이 설정은 규칙의 `is_tracing_disabled` 필드입니다. 이 필드의 기본값은 `true`입니다. 추적을 켜려면 [규칙을 만들](https://docs.langchain.com/langsmith/smith-api/run/create-rule) 때 `is_tracing_disabled`를 `false`로 설정합니다. [평가자 만들기](https://docs.langchain.com/langsmith/smith-api/evaluators/create-evaluator) 엔드포인트는 평가자를 연결하지 않고 정의하므로 추적 설정이 없습니다. [결정 모델 규칙 만들기](https://docs.langchain.com/langsmith/smith-api/run/create-decision-model-rule) 엔드포인트는 `is_tracing_disabled`를 받지 않으므로 해당 규칙은 추적이 꺼진 상태로 시작합니다.

기존 규칙의 추적을 켜려면 [규칙 나열](https://docs.langchain.com/langsmith/smith-api/run/list-rules)로 규칙을 가져와 `is_tracing_disabled`를 `false`로 설정한 다음, [규칙 업데이트](https://docs.langchain.com/langsmith/smith-api/run/update-rule)로 전체 규칙을 다시 보냅니다. 규칙 업데이트는 필터나 평가자처럼 생략한 필드도 대체합니다.

## 평가자의 트레이스 보존 관리하기

온라인 평가자가 트레이스를 채점하면 트레이스에 피드백을 붙입니다. 이때 평가자의 보존 설정에 따라 트레이스가 [확장 보존](usage-and-billing.md#data-retention-auto-upgrades)으로 자동 업그레이드될 수 있습니다. [에이전트 환경](agent-environments.md)에 온라인 평가자를 설정할 때 이 업그레이드를 사용하지 않도록 선택해 채점된 트레이스를 기본 보존에 머물게 할 수 있습니다.

[조직이나 워크스페이스에서 확장 보존이 비활성화되어](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention) 있으면 평가는 여전히 실행되지만 트레이스 보존은 연장되지 않습니다. 이 제한은 평가자 기본 설정을 바꾸지 않고 저장된 확장 환경 기본값보다 우선합니다.

그 밖의 경우 이 제어는 환경의 [기본 보존](https://docs.langchain.com/langsmith/billing#change-default-retention-for-an-environment)이 [기본 등급](usage-and-billing.md#retention-periods)일 때만 사용할 수 있습니다. 환경의 기본값이 확장 보존이면([환경 또는 워크스페이스 수준에서 설정](https://docs.langchain.com/langsmith/data-purging-compliance#data-retention)) 평가자가 채점한 트레이스는 그 기본값을 따르며 이 옵션은 잠깁니다.

채점된 트레이스의 보존을 연장하지 않으려면 다음과 같이 합니다.

1. 온라인 평가자를 [만들거나](#create-an-evaluator) [편집](#edit-an-evaluator)할 때 소스를 [데이터셋](evaluation-concepts.md#datasets)이 아니라 에이전트 환경으로 설정합니다.
1. 평가자 설정 패널에서 **Advanced** 구역을 펼칩니다.
1. **Extend trace retention**을 선택 해제합니다.

변경은 평가자를 저장한 뒤 채점된 트레이스에 적용됩니다. 이미 채점된 트레이스는 현재 보존 등급을 유지합니다.

위에서 설명한 **Extend trace retention** 토글은 트레이스 수준과 스레드 수준(멀티턴) 온라인 평가자 모두에 적용됩니다. 멀티턴 평가자에 대한 자세한 내용은 [멀티턴 온라인 평가자 설정하기](online-evaluations-multi-turn.md)를 참고하세요.

## 확장 통계 포함하기

[실행 수준 평가자](online-evaluations-llm-as-judge.md)에서 **Include extended stats (feedback, costs, tokens)**를 사용하면 실행의 피드백 통계, 토큰 사용량, 비용 데이터를 평가할 수 있습니다. `feedback_stats` 필드에는 각 피드백 키의 개수와 평균을 포함한 피드백 통계가 들어 있습니다. 이 옵션은 [멀티턴(스레드 수준) 평가자](online-evaluations-multi-turn.md)에서 사용할 수 없습니다.

LangSmith는 이 옵션이 활성화된 평가자를 위해 추가 데이터를 가져옵니다. 평가 로직이나 프롬프트에 이 필드가 필요할 때만 활성화하세요.

확장 통계를 포함하려면 다음과 같이 합니다.

1. 실행 수준 평가자를 [만들거나](#create-an-evaluator) [편집](#edit-an-evaluator)할 때 평가자 설정 패널에서 **Advanced** 구역을 펼칩니다.
1. **Include extended stats (feedback, costs, tokens)**를 선택합니다.

### 확장 통계에 접근하기

[코드 평가자](online-evaluations-code.md)는 `run` 객체에서 `feedback_stats`, `total_tokens`, `total_cost`를 포함한 이 필드를 받습니다. 또한 확장 통계 활성화 여부와 관계없이 `run["feedback"]`에서 [개별 피드백 레코드](feedback-data-format.md)를 받습니다. [LLM-as-a-judge 평가자](online-evaluations-llm-as-judge.md)에서는 해당 `run.*` 필드를 프롬프트 변수에 매핑하세요. 예를 들어 프롬프트에 `correctness` 피드백 평균을 포함하려면 `{{correctness_average}}`를 `run.feedback_stats.correctness.avg`에 매핑합니다. 사용할 수 있는 `run.*` 필드에는 프롬프트와 완성의 토큰, 비용, 세부 정보 필드도 포함됩니다. 전체 실행 데이터 스키마는 [실행 데이터 형식](run-data-format.md)을 참고하세요.

## 평가자 연쇄하기

연쇄 평가자는 다른 평가자가 이미 채점한 실행에서만 트리거되는 온라인 평가자입니다. 연쇄를 사용하면 필요한 실행에만 더 구체적인 평가자나 더 비싼 평가자를 사용할 수 있습니다. 예를 들어 앞선 `correctness` 점수가 임계값보다 낮을 때만 [LLM-as-a-judge 평가자](online-evaluations-llm-as-judge.md)를 실행할 수 있습니다.

[멀티턴(스레드 수준) 평가자](online-evaluations-multi-turn.md)는 피드백으로 필터링할 수 없으므로 두 번째 평가자는 실행 수준 평가자여야 합니다. 첫 번째 평가자는 어느 유형이든 될 수 있습니다. 멀티턴 평가자는 스레드의 마지막 실행에 피드백을 붙이므로, 여기에 연쇄된 두 번째 평가자는 전체 스레드가 아니라 그 실행을 평가합니다.

두 번째 평가자를 첫 번째 평가자에 연쇄하려면 다음과 같이 합니다.

1. 두 번째 평가자를 만들거나 엽니다. **Trigger On**에서 **Traces** 또는 **Runs**를 선택한 다음 **+ Filter**를 클릭해 검색 표시줄을 엽니다. 패널에 대신 필터 작성기가 표시되면 **Filters**를 사용하세요. 자세한 내용은 LLM-as-a-judge 평가자의 경우 [평가자를 트리거하는 실행에 필터 적용하기](online-evaluations-llm-as-judge.md#apply-a-filter-to-runs-that-trigger-the-evaluator)를, 코드 평가자의 경우 [필터 만들기](online-evaluations-code.md#3-create-a-filter)를 참고하세요.
1. 첫 번째 평가자의 피드백 키로 필터링합니다. 필터는 키를 만든 평가자가 아니라 키와 일치하므로, [사용자 피드백](attach-user-feedback.md)을 포함해 그 키가 있는 모든 출처의 피드백이 두 번째 평가자를 트리거합니다. 첫 번째 평가자만 생성하는 키를 사용하세요.

    - 첫 번째 평가자가 채점한 모든 실행에서 트리거하려면 키만으로 필터링합니다. 검색 표시줄에서는 다음을 사용합니다.

        ```text
        feedback.correctness:*
        ```

        필터 작성기에서는 다음을 사용합니다.

        ```text
        eq(feedback_key, "correctness")
        ```

    - 점수가 조건을 충족할 때만 트리거하려면 키의 점수를 비교합니다. 예를 들어 `correctness`가 `0.5`보다 낮을 때만 트리거하려면 검색 표시줄에서 다음을 사용합니다.

        ```text
        feedback.correctness.score:<0.5
        ```

        필터 작성기에서는 키를 `feedback_score` 비교와 결합합니다.

        ```text
        and(eq(feedback_key, "correctness"), lt(feedback_score, 0.5))
        ```

1. 두 번째 평가자가 첫 번째 점수를 읽는다면 [확장 통계를 포함](#include-extended-stats)하세요. LLM-as-a-judge 평가자에는 필수이며, 코드 평가자는 점수를 안정적으로 읽기 위해 사용합니다. 자세한 내용은 [첫 번째 점수 읽기](#read-the-first-score)를 참고하세요.
1. 평가자를 저장합니다.

두 번째 평가자는 첫 번째 평가자의 점수가 실행에 붙은 뒤에만 그 실행을 가져오므로 평가자가 실행되는 순서는 중요하지 않습니다. 전체 필터 구문은 검색 표시줄의 경우 [피드백으로 필터링하기](filter-traces.md#filter-on-feedback)를, 필터 작성기의 경우 [트레이스 쿼리 구문](trace-query-syntax.md)을 참고하세요.

### 첫 번째 점수 읽기

두 번째 평가자가 첫 번째 평가자의 점수를 읽는 방법은 유형에 따라 다릅니다.

- **LLM-as-a-judge 평가자**: [확장 통계를 포함](#include-extended-stats)한 다음 프롬프트 변수를 `run.feedback_stats.<feedback_key>.avg`에 매핑합니다. 예를 들어 `{{correctness_average}}`를 `run.feedback_stats.correctness.avg`에 매핑합니다.
- **코드 평가자**: `run["feedback"]`에서 `key`가 첫 번째 평가자의 피드백 키인 [피드백 레코드](feedback-data-format.md)를 읽고 `score`를 사용합니다. `run["feedback"]`은 평가자가 처리하는 실행 배치 전체에서 최대 100개의 피드백 레코드를 담으며 가장 오래된 레코드부터 버려지므로, 배치에 피드백 레코드가 많으면 점수가 없을 수 있습니다. 점수를 안정적으로 읽으려면 확장 통계를 포함하고 `run["feedback_stats"]["<feedback_key>"]["avg"]`에서 평균을 읽으세요.

`avg` 필드는 실행에서 그 키를 가진 모든 피드백 레코드의 평균이므로, 실행에 그 키를 가진 레코드가 하나일 때만 첫 번째 평가자의 점수와 같습니다. 사용자 피드백처럼 같은 키를 가진 다른 레코드가 있으면 평균이 달라집니다.

## 평가자 삭제하기

평가자가 에이전트 환경이나 데이터셋에 연결되어 있는 동안에는 삭제할 수 없습니다. 평가자를 삭제하려면 다음과 같이 합니다.

1. [LangSmith UI](https://smith.langchain.com)의 왼쪽 사이드바에서 **Evaluators**를 선택합니다.
1. 삭제할 평가자를 선택합니다.
1. **Environments & Datasets** 탭을 엽니다. 여기에 나열된 각 연결에 대해 행 오른쪽의 **Actions** 메뉴에서 **Detach**를 선택합니다.
1. **Evaluators** 페이지로 돌아가 페이지 위쪽의 **Delete**를 클릭합니다.
