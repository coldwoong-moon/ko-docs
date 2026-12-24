<!-- 원문: https://docs.langchain.com/langsmith/improve-judge-evaluator-feedback | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사람의 피드백으로 LLM-as-judge 평가자 개선하기

!!! note

    이 페이지를 진행하기 전에 다음 문서를 읽으면 도움이 될 수 있습니다.

    * [평가 개념](evaluation-concepts.md#evaluators)
    * [LLM-as-a-judge 평가자 만들기](llm-as-judge.md)

신뢰할 수 있는 [*LLM-as-a-judge 평가자*](evaluation-concepts.md#llm-as-judge)는 AI 애플리케이션에 관해(예: 프롬프트, 모델, 아키텍처 변경) 충분한 정보를 바탕으로 결정을 내리는 데 매우 중요합니다. 평가자 프롬프트를 올바르게 정의하기는 어려울 수 있지만, 이는 평가의 신뢰성에 직접 영향을 줍니다.

이 안내에서는 사람의 피드백을 사용해 LLM-as-a-judge 평가자를 정렬함으로써 평가자의 품질을 개선하고 신뢰할 수 있는 AI 애플리케이션을 만드는 방법을 설명합니다.

!!! tip

    [`langchain-agent-experiments`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-experiments) 스킬은 코딩 에이전트가 LLM-as-a-judge 평가자를 사람이 붙인 레이블에 맞추도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 동작 방식

LangSmith의 **Align Evaluator** 기능은 LLM-as-a-judge 평가자를 전문가의 피드백에 맞추는 데 도움이 되는 일련의 단계로 이루어져 있습니다. 이 기능을 사용해 [오프라인 평가](evaluation-concepts.md#offline-evaluations)를 위해 데이터셋에서 실행되는 평가자나 [온라인 평가](evaluation-concepts.md#online-evaluations)용 평가자를 정렬할 수 있습니다. 어느 경우든 단계는 비슷합니다.

1. 애플리케이션의 출력이 담긴 **실험이나 실행을 선택합니다**.
2. 선택한 실험이나 실행을 전문가가 데이터에 레이블을 붙일 수 있는 **주석 대기열**에 추가합니다.
3. 레이블이 붙은 예제로 **LLM-as-a-judge 평가자 프롬프트를 테스트합니다**. 평가자 결과가 레이블이 붙은 데이터와 맞지 않는 경우를 확인하세요. 이는 평가자 프롬프트에서 개선이 필요한 부분을 나타냅니다.
4. **다듬고 반복해** 평가자 정렬을 개선합니다. LLM-as-a-judge 평가자 프롬프트를 업데이트하고 다시 테스트합니다.

## 사전 준비 사항

[오프라인 평가](#offline-evaluations)나 [온라인 평가](#online-evaluations)에 대해 이 안내를 시작하기 전에 다음이 필요합니다.

### 오프라인 평가

- [실험](evaluation-concepts.md#experiment)이 하나 이상 있는 [데이터셋](evaluation-concepts.md#datasets).
- [SDK](manage-datasets-programmatically.md#create-a-dataset) 또는 [UI](manage-datasets-in-application.md#create-a-dataset-and-add-examples)로 데이터셋을 업로드하거나 만들고, [SDK](evaluate-llm-application.md#run-the-evaluation) 또는 [플레이그라운드](run-evaluation-from-playground.md)로 실험을 실행해야 합니다.

### 온라인 평가

- 이미 LangSmith에 트레이스를 보내고 있는 애플리케이션.
- 시작하려면 [추적 통합](observability-concepts.md) 중 하나로 구성하세요.

## 시작하기

데이터셋과 에이전트 환경의 새 평가자와 기존 평가자 모두에서 정렬 흐름을 시작할 수 있습니다.

|                                              | 데이터셋 평가자 | 에이전트 환경 평가자 |
| -------------------------------------------- | ------------- | ------------- |
| **정렬된 평가자를 처음부터 만들기** | 1. **Datasets & Experiments**에서 데이터셋을 선택합니다.<br></br>2. **+ Evaluator** > **Create from labeled data**를 클릭합니다.<br></br>3. 내용을 잘 나타내는 피드백 키 이름을 입력합니다(예: `correctness`, `hallucination`). | 1. 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다.<br></br>2. **Online Evaluators** 탭에서 **+ Evaluator** > **Create from labeled data**를 클릭합니다.<br></br>3. 내용을 잘 나타내는 피드백 키 이름을 입력합니다(예: `correctness`, `hallucination`). |
| **기존 평가자 정렬하기** | 1. **Datasets & Experiments** > 데이터셋 선택 > **Evaluators** 탭으로 이동해 평가자를 클릭합니다.<br></br>2. **Align Evaluator** 배너에서 **Add To Queue**를 클릭합니다. 평가자가 둘 이상의 환경이나 데이터셋에 연결되어 있으면 데이터셋을 선택합니다.<br></br>3. 데이터셋의 **Experiments** 탭에서 대기열로 보낼 실험을 선택합니다. 데이터셋에는 실험이 하나 이상 있어야 합니다. | 1. 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택한 다음, **Online Evaluators** 탭을 열고 평가자를 클릭합니다.<br></br>2. **Align Evaluator** 배너에서 **Add To Queue**를 클릭합니다. 평가자가 둘 이상의 환경이나 데이터셋에 연결되어 있으면 환경을 선택합니다.<br></br>3. 환경의 **Tracing** 페이지에서 대기열로 보낼 실행을 선택합니다. |

## 1. 실험 또는 실행 선택하기

사람이 레이블을 붙이도록 보낼 실험(또는 실행)을 하나 이상 선택합니다. 그러면 실행이 [주석 대기열](annotation-queues.md)에 추가됩니다.

![평가자 대기열에 추가](../../langsmith/img/add-to-evaluator-queue.gif.webp)

새 실험이나 실행을 기존 주석 대기열에 추가하려면 **Evaluators** 탭으로 이동해 정렬 중인 평가자를 선택하고 **Add to Queue**를 클릭합니다.

!!! note

    데이터셋은 프로덕션에서 볼 것으로 예상되는 입력과 출력을 대표해야 합니다.

    가능한 모든 시나리오를 다룰 필요는 없지만, 예상되는 사용 사례의 전체 범위에 걸쳐 예제를 포함하는 것이 중요합니다. 예를 들어 야구, 농구, 미식축구에 관한 질문에 답하는 스포츠 봇을 만든다면 데이터셋에는 각 스포츠에서 레이블이 붙은 예제가 적어도 하나씩 있어야 합니다.

## 2. 예제에 레이블 붙이기

주석 대기열에서 피드백 점수를 추가해 예제에 레이블을 붙입니다. 예제에 레이블을 붙였으면 **Add to Reference Dataset**을 클릭합니다.

!!! note

    실험에 예제가 많더라도 시작하기 위해 모든 예제에 레이블을 붙일 필요는 없습니다. 최소 20개의 예제로 시작하는 것을 권장하며, 나중에 언제든지 더 추가할 수 있습니다. 균형 잡힌 평가자 프롬프트를 만들 수 있도록 레이블을 붙이는 예제를 다양하게(0과 1 레이블의 균형을 맞춰) 구성하는 것을 권장합니다.

## 3. 레이블이 붙은 예제로 평가자 프롬프트 테스트하기

레이블이 붙은 예제가 준비되면, 다음 단계는 레이블이 붙은 데이터를 가능한 한 잘 재현하도록 평가자 프롬프트를 반복해 개선하는 것입니다. 이 반복 작업은 **Evaluator Playground**에서 합니다.

평가자 플레이그라운드로 이동하려면 평가자 대기열의 오른쪽 위에 있는 **View evaluator** 버튼을 클릭합니다. 그러면 정렬 중인 평가자의 세부 정보 페이지로 이동합니다. **Evaluator Playground** 버튼을 클릭해 플레이그라운드에 접근합니다.

![평가자 플레이그라운드](../../langsmith/img/evaluator-pg.gif.webp)

평가자 플레이그라운드에서 평가자 프롬프트를 만들거나 편집하고, **Start Alignment**를 클릭해 2단계에서 만든 레이블이 붙은 예제 집합에 대해 실행할 수 있습니다. 평가자를 실행하고 나면 생성된 점수가 사람이 붙인 레이블과 어떻게 비교되는지 볼 수 있습니다. 정렬 점수는 평가자의 판단이 전문가의 판단과 일치하는 예제의 비율입니다.

## 4. 반복해 평가자 정렬 개선하기

프롬프트를 업데이트하고 다시 테스트하는 과정을 반복해 평가자 정렬을 개선합니다.

!!! note

    평가자 프롬프트에 대한 업데이트는 **기본적으로 저장되지 않습니다**. 평가자 프롬프트를 정기적으로 저장하고, 특히 정렬 점수가 개선된 것을 확인한 뒤에는 꼭 저장하는 것을 권장합니다.

    프롬프트를 반복 개선할 때 비교할 수 있도록, 평가자 플레이그라운드에는 가장 최근에 저장된 평가자 프롬프트 버전의 정렬 점수가 표시됩니다.

평가자의 정렬 점수를 개선하는 일에 정해진 공식은 없지만, 정렬 점수를 높이는 데 도움이 되는 전략이 몇 가지 있습니다.

### 평가자 정렬 개선 요령

**1. 정렬되지 않은 예제 조사하기**

정렬되지 않은 예제를 자세히 살펴보고 공통된 실패 양상으로 묶어 보는 것은 평가자 정렬을 개선하는 좋은 첫 단계입니다.

공통된 실패 양상을 파악했다면 LLM이 이를 알 수 있도록 평가자 프롬프트에 지침을 추가합니다. 예를 들어 특정 약어를 이해하지 못하는 것을 발견했다면 "MFA는 'multi-factor authentication'의 약자입니다"라고 설명할 수 있습니다. 또는 평가자의 맥락에서 좋고 나쁨이 무엇을 의미하는지 혼동한다면 "좋은 응답에는 항상 예약할 수 있는 호텔 후보가 3개 이상 들어 있습니다"라고 알려 줄 수 있습니다.

**2. LLM 점수의 근거 살펴보기**

LLM이 예제에 왜 그런 점수를 매겼는지 이해하려면 LLM-as-a-judge 평가자에 추론을 활성화할 수 있습니다. 추론은 LLM의 사고 과정을 이해하는 데 유용하며, 평가자 프롬프트에 반영할 공통된 실패 양상을 파악하는 데에도 도움이 될 수 있습니다.

평가자 플레이그라운드에서 추론을 보려면 LLM 점수 위에 마우스를 올립니다.

![추론 활성화](../../langsmith/img/enable-reasoning.gif.webp)

그러면 평가자 플레이그라운드에 LLM 점수의 근거가 되는 추론이 표시됩니다.

**3. 레이블이 붙은 예제를 더 추가하고 성능 검증하기**

레이블이 붙은 예제에 과적합하지 않으려면, 특히 적은 수의 예제로 시작한 경우 레이블이 붙은 예제를 더 추가하고 성능을 테스트하는 것이 중요합니다.

## 동영상 안내

<iframe src="https://www.youtube.com/embed/-9o94oj4x0A?si=wfv9cN3L4DalMD2e" title="YouTube video player"></iframe>
