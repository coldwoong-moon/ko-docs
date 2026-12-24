<!-- 원문: https://docs.langchain.com/langsmith/llm-as-judge | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM-as-a-judge 평가자를 정의하는 방법

LLM 애플리케이션은 하나의 정답이 없는 대화형 텍스트를 생성하는 경우가 많아 평가하기 어려울 수 있습니다.

이 안내는 [LangSmith UI](https://smith.langchain.com)를 사용해 [오프라인 평가](evaluation-concepts.md#offline-evaluations)용 [LLM-as-a-judge 평가자](evaluation-concepts.md#llm-as-judge)를 정의하는 방법을 보여 줍니다.

!!! note

    이 안내는 LangSmith UI를 사용합니다. SDK를 사용해 프로그램으로 LLM-as-a-judge 평가자를 만들 수도 있으며, 그렇게 만든 평가자는 이 안내를 따라 만든 것과 똑같이 LangSmith UI에 나타납니다. [SDK로 평가자 관리하기](manage-evaluators-sdk.md)를 참고하세요.

    프로덕션 트레이스에서 실시간으로 평가를 실행하려면 [온라인 평가 설정하기](online-evaluations-llm-as-judge.md)를 참고하세요.

!!! tip

    데이터셋 예제를 [주석 대기열에서 작성한 어서션](assertions.md)으로 만들었다면, LLM-as-a-judge 평가자가 `example.outputs["assertions"]`를 읽고 각각을 애플리케이션의 출력과 대조해 채점할 수 있습니다.

## 1단계. 평가자 만들기

1. [LangSmith UI](https://smith.langchain.com)의 [Evaluators](evaluators.md) 페이지, **Datasets & Experiments**에 있는 데이터셋의 **Evaluators** 탭, 또는 **Tracing** 페이지에 있는 에이전트 환경의 **Online Evaluators** 탭에서 **+ Evaluator**를 클릭합니다.
1. **Add Evaluator** 패널의 **Create from scratch** 아래에서 **LLM-as-a-Judge Evaluator**를 선택합니다. 또는 **Create from a template**을 선택해 미리 준비된 평가자로 시작하고 편집합니다.

### 평가자 템플릿

평가자 템플릿은 평가를 설정할 때 유용한 출발점입니다. **Add Evaluator** 패널에서 **Create from a template**을 선택하면 Security, Safety, Quality 같은 범주별로 정리된 템플릿을 살펴볼 수 있습니다.

LLM-as-a-Judge 평가자는 다음에서 설정할 수 있습니다.

- [Evaluators](evaluators.md) 페이지
- [실험에서 평가를 자동으로 실행](bind-evaluator-to-dataset.md)하기 위한 데이터셋의 일부
- [온라인 평가](online-evaluations-llm-as-judge.md)를 실행할 때

### LLM-as-a-judge 평가자 사용자 지정하기

LLM-as-a-judge 평가자 프롬프트에 구체적인 지침을 추가하고, 입력/출력/참조 출력 중 어느 부분을 평가자에 전달할지 설정합니다.

## 2단계. 평가자 설정하기

### 프롬프트

평가자의 사용자 지정 프롬프트를 그 자리에서 작성합니다.

### 모델

제공되는 옵션에서 원하는 모델을 선택합니다.

결정 모델을 심사자로 사용하려면 [결정 모델 평가자를 정의하는 방법](decision-model-evaluator.md)을 참고하세요.

#### OpenAI flex 서비스 등급 사용하기

[OpenAI의 flex 서비스 등급](https://developers.openai.com/api/docs/guides/flex-processing)은 응답이 느린 대신 더 낮은 비용으로 모델 호출을 실행합니다. 온라인 평가자나 데이터셋에 연결된 평가자처럼 점수가 몇 분 뒤에 도착해도 되는 평가자에 사용하세요.

flex 등급은 OpenAI GPT-5 및 GPT-6 모델, `o3`, `o4-mini`에서 사용할 수 있습니다. 사용하려면 **Prompt & Model** 아래의 모델 이름을 클릭해 **Model Configuration** 대화 상자를 연 다음 **Service Tier**를 **Flex**로 설정합니다. 새 OpenAI 평가자는 **auto** 등급으로 시작하며, 이 등급은 API 키가 속한 OpenAI 프로젝트의 기본 등급을 사용합니다. **Flex** 옵션은 flex를 지원하는 모델에만 나타납니다.

flex 호출은 표준 호출과 다르게 동작합니다.

- **더 긴 대기**: LangSmith는 각 flex 호출이 점수를 반환할 때까지 최대 10분 동안 기다립니다.
- **한 번만 시도**: LangSmith는 타임아웃된 flex 호출을 재시도하지 않으므로 느린 응답에 두 번 비용을 내지 않습니다. 타임아웃된 호출의 각 실행에는 점수 대신 오류가 기록됩니다.
- **시간 제한**: LangSmith가 평가자를 실행 묶음에 적용할 때마다 정해진 시간 제한이 있습니다. 그 시간을 거의 다 쓰면 LangSmith는 남은 flex 호출을 건너뛰고 이미 받은 점수를 유지합니다. 건너뛴 호출은 `Skipped: this rule run used up its time on slower OpenAI flex calls` 오류를 반환합니다.
- **테스트 실행**: **Test**를 클릭하면 LangSmith는 대신 최대 4분 동안 기다립니다. 느린 flex 호출이 테스트에서는 타임아웃되더라도 평가자를 저장한 뒤에는 성공할 수 있습니다.

[평가자 지출 한도](evaluator-spend.md)는 [모델 요금](cost-tracking.md#create-a-new-or-modify-an-existing-model-price-entry)의 해당 모델 항목에 flex 요금이 포함되어 있으면 flex 호출을 flex 요금으로 계산합니다. flex 요금이 없는 사용자 지정 요금 항목은 flex 호출을 표준 요금으로 계산합니다.

### 변수 매핑

변수 매핑을 사용해 실행이나 예제에서 평가자 프롬프트로 전달할 변수를 지정합니다. 변수 매핑을 돕기 위해 예제(또는 실행)가 참고용으로 제공됩니다. 프롬프트의 변수를 클릭하고 드롭다운을 사용해 입력, 출력, 참조 출력의 관련 부분에 매핑하세요.

프롬프트 변수를 추가하려면 mustache 형식(기본값)에서는 이중 중괄호 `{{prompt_var}}`로, f-문자열 형식에서는 단일 중괄호 `{prompt_var}`로 변수를 입력합니다.

필요에 따라 변수를 제거해도 됩니다. 예를 들어 간결성 같은 지표를 평가한다면 보통 참조 출력이 필요 없으므로 해당 변수를 제거할 수 있습니다.

### 미리보기

프롬프트를 미리 보면 오른쪽에 표시된 참고 실행과 데이터셋 예제를 사용해 서식이 적용된 프롬프트가 어떤 모습일지 볼 수 있습니다.

### 퓨샷 예제로 평가자 개선하기

LLM-as-a-judge 평가자를 사람의 선호에 더 잘 맞추기 위해, LangSmith에서는 평가자 점수에 대한 [사람의 수정](create-few-shot-evaluators.md#make-corrections)을 수집할 수 있습니다. 이 옵션을 켜면 수정 사항이 자동으로 프롬프트에 퓨샷 예제로 삽입됩니다.

[퓨샷 예제를 설정하고 수정하는 방법](create-few-shot-evaluators.md)을 알아보세요.

### 피드백 설정

피드백 설정은 LLM-as-a-judge 평가자가 사용할 채점 기준입니다. 평가자가 채점에 사용할 루브릭이라고 생각하면 됩니다. 점수는 실행이나 예제에 [피드백](observability-concepts.md#feedback)으로 추가됩니다. 평가자의 피드백은 다음과 같이 정의합니다.

1. **피드백 키 이름 정하기**: 평가 결과를 볼 때 나타나는 이름입니다. 이름은 실험 사이에서 고유해야 합니다.

2. **설명 추가하기**: 피드백이 무엇을 나타내는지 설명합니다.

3. **피드백 유형 고르기**:

    * **Boolean**: 참/거짓 피드백.
    * **Categorical**: 미리 정의된 범주에서 선택.
    * **Continuous**: 지정한 범위 안의 수치 점수.

내부적으로 피드백 설정은 LLM-as-a-judge 프롬프트에 [구조화된 출력](https://docs.langchain.com/oss/python/langchain/structured-output)으로 추가됩니다. 출력 스키마의 각 최상위 키는 별도의 피드백으로 처리됩니다.

## 3단계. 평가자 저장하기

설정을 마치면 변경 사항을 저장합니다.
