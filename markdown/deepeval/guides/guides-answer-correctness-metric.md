<!-- 원문: https://deepeval.com/guides/guides-answer-correctness-metric | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 답변 정확성 지표

**답변 정확성**(또는 정확성)은 LLM 애플리케이션에서 가장 중요하고 흔히 사용되는 평가 지표 중 하나입니다. 정확성은 일반적으로 0에서 1까지 점수를 매기며, 1은 정확한 답변을, 0은 부정확한 답변을 나타냅니다.

!!! info "Info"
    범용 정확성 지표가 많이 있지만, 사용자들은 자신의 LLM 애플리케이션을 위한 **사용자 지정 정확성 지표** 를 만드는 것이 가장 유용하다고 말합니다. `deepeval`에서는 **[G-Eval](../docs/metrics-llm-evals.md)** 을 통해 이를 할 수 있습니다.

정확성을 평가하는 일은 LLM의 실제 출력을 정답과 비교하는 것이지만, 그 과정은 보기보다 간단하지 않습니다. 다음과 같이 고려해야 할 중요한 사항이 있습니다.

- 무엇을 정답으로 볼지 결정하기(**평가 매개변수** 선택)
- 정답에 비추어 실제 출력을 평가할 **평가 단계/기준** 정의하기
- 정확성 점수의 척도가 되는 적절한 **임곗값** 이 무엇인지 정하기

## 정확성 지표를 만드는 방법

### 1. `GEval` 객체의 인스턴스 만들기

`GEval` 객체의 인스턴스를 만들고, 평가 LLM을 선택하고, 지표에 알맞은 이름을 붙여 정확성 지표를 만들기 시작하세요.

```python
from deepeval.metrics import GEval
correctness_metric = GEval(
    name="Correctness",
    model="gpt-4.1",
    ...
)
```

!!! tip "Tip"
    G-Eval은 특히 정확성을 평가할 때 **GPT-4 모델 계열** 의 모델을 평가 LLM으로 사용하면 가장 효과적입니다.

### 2. 평가 매개변수 선택하기

G-Eval에서는 `SingleTurnParams`의 리스트를 제공해 평가와 관련된 매개변수를 선택할 수 있으며, 다음이 포함됩니다.

- `SingleTurnParams.INPUT`
- `SingleTurnParams.ACTUAL_OUTPUT`
- `SingleTurnParams.EXPECTED_OUTPUT`
- `SingleTurnParams.CONTEXT`
- `SingleTurnParams.RETRIEVAL_CONTEXT`

`ACTUAL_OUTPUT`은 모든 정확성 지표가 직접 평가하는 대상이므로 **항상** `evaluation_params`에 포함해야 합니다. 앞서 언급했듯이 정확성은 실제 출력이 정답과 얼마나 잘 부합하는지로 결정되며, 정답은 일반적으로 더 가변적입니다. 정답을 가장 잘 나타내는 것은 `EXPECTED_OUTPUT`입니다. 여기서 기대 출력은 실제 출력의 **이상적인 참조** 역할을 하며, 정확히 일치하면 1점을 받습니다.

```python
from deepeval.metrics import GEval
correctness_metric = GEval(
    name="Correctness",
    model="gpt-4.1",
    evaluation_params=[
        SingleTurnParams.EXPECTED_OUTPUT,
        SingleTurnParams.ACTUAL_OUTPUT],
    ...
)
```

기대 출력을 사용할 수 없으면 대신 실제 출력을 RAG 애플리케이션의 **이상적인 검색 컨텍스트** 역할을 하는 `CONTEXT`와 비교할 수 있습니다. 하지만 이 비교에는 고유한 평가 기준이 따르며, 다음 단계에서 살펴보겠습니다.

```python
from deepeval.metrics import GEval
correctness_metric = GEval(
    name="Correctness",
    model="gpt-4.1",
    evaluation_params=[
        SingleTurnParams.CONTEXT,
        SingleTurnParams.ACTUAL_OUTPUT],
    ...
)
```

### 3. 평가 기준 정의하기

`G-Eval`에서는 `evaluation_parameters`를 평가하는 평가 단계를 생성할 기준을 제공하거나, 평가 단계를 직접 입력할 수 있습니다. 사용자 지정 정확성 지표를 만들 때는 **정확성을 정의하는 방식을 더 세밀하게 제어할** 수 있으므로 **항상** 자체 `evaluation_steps`를 제공하는 것이 좋습니다.

다음은 기본적인 정확성 지표를 정의하는 간단한 예제입니다.

```python
from deepeval.metrics import GEval
correctness_metric = GEval(
    name="Correctness",
    model="gpt-4.1",
    evaluation_params=[
        SingleTurnParams.CONTEXT,
        SingleTurnParams.ACTUAL_OUTPUT],
    evaluation_steps=[
        "Determine whether the actual output is factually correct based on the expected output."
    ],
)
```

다음은 정확성을 보장하는 데 세부 사항이 매우 중요한, 더 복잡한 `evaluation_steps` 집합입니다.

```python
correctness_metric = GEval(
    name="Correctness",
    model="gpt-4.1",
    evaluation_params=[
        SingleTurnParams.CONTEXT,
        SingleTurnParams.ACTUAL_OUTPUT],
    evaluation_steps=[
       'Compare the actual output directly with the expected output to verify factual accuracy.',
       'Check if all elements mentioned in the expected output are present and correctly represented in the actual output.',
       'Assess if there are any discrepancies in details, values, or information between the actual and expected outputs.'
    ],
)
```

다음은 사소한 세부 사항보다 전반적인 사실 정확성을 우선하는 또 다른 예제 지표입니다.

```python
correctness_metric = GEval(
    name="Correctness",
    model="gpt-4.1",
    evaluation_params=[
        SingleTurnParams.CONTEXT,
        SingleTurnParams.ACTUAL_OUTPUT],
    evaluation_steps=[
        "Check whether the facts in 'actual output' contradicts any facts in 'expected output'",
        "You should also lightly penalize omission of detail, and focus on the main idea",
        "Vague language, or contradicting OPINIONS, are OK"
    ],
)
```

평가 데이터셋은 저마다 고유하므로, 정확성 지표가 기대에 맞는 점수를 낼 때까지 반복해서 **`evaluation_steps`를 조정하는** 것이 중요합니다. 세부 사항, 수치, 구조를 더 중요하게 여기는 것이든, 기대 출력 대신 컨텍스트를 기준으로 새로운 평가 단계 집합을 정의하는 것이든 실험하기 나름입니다. 핵심은 **원하는 점수를 낼 때까지 지표를 계속 다듬는 것** 입니다.

!!! note "Note"
    LLM 응답의 변동성에도 불구하고 G-Eval 지표는 여러 번의 평가에 걸쳐 비교적 안정적입니다. 따라서 만족스러운 `evaluation_steps` 집합을 마련하면 정확성 지표는 **비교적 견고할** 것입니다.

**축하합니다 🎉!** 사용자 지정 LLM 애플리케이션을 위한 정확성 지표를 만드는 방법을 배웠습니다. 다음 섹션에서는 정확성 지표에 적절한 임곗값을 선택하는 방법을 살펴보겠습니다.

## `evaluations_steps` 반복해서 개선하기

기대에 맞을 때까지 **정확성 지표를 반복해서 개선한다** 는 것이 무슨 뜻인지 궁금할 수 있습니다. 답은 기대를 갖는 것입니다! 평가 데이터셋을 마련하고 테스트 케이스의 정확성을 평가하기로 했다면, LLM 애플리케이션의 요구에 따라 어떤 케이스가 높은 점수를 받아야 하고 어떤 케이스가 그렇지 않아야 하는지 먼저 파악하여 **기준선 벤치마크** 를 세우는 것이 필수입니다.

다음은 세부 사항을 중시하는 정확성 지표를 바탕으로 한 예입니다.

```python
from deepeval.test_case import LLMTestCase
from deepeval.dataset import EvaluationDataset

# Test Case with a correctness score of 1 (complete alignment with expected output)
first_test_case = LLMTestCase(input="Summarize the benefits of daily exercise.",
                              actual_output="Daily exercise improves cardiovascular health, boosts mood, and enhances overall fitness.",
                              expected_output="Daily exercise improves cardiovascular health, boosts mood, and enhances overall fitness.")

# Test Case with a correctness score of 0.5 (partial alignment with expected output)
second_test_case = LLMTestCase(input="Explain the process of photosynthesis.",
                               actual_output="Photosynthesis is how plants make their food using sunlight.",
                               expected_output="Photosynthesis is the process by which green plants and some other organisms use sunlight to synthesize nutrients from carbon dioxide and water. It involves the green pigment chlorophyll and generates oxygen as a byproduct.")

# Test Case with a correctness score of 0 (no meaningful alignment with expected output)
third_test_case = LLMTestCase(input="Describe the effects of global warming.",
                              actual_output="Global warming leads to colder winters.",
                              expected_output="Global warming causes more extreme weather, including hotter summers, rising sea levels, and increased frequency of extreme weather events.")

test_cases = [first_test_test_case, second_test_case, third_test_case]

dataset = EvaluationDataset(test_cases=test_cases)
```

벤치마크가 있으면 지표 개발의 방향을 잡는 데 도움이 되며, 평가를 이 기준선에 맞추는 주된 방법은 위의 3단계에서 자세히 설명한 대로 `evaluation_steps`를 조정하는 것입니다.

# 알맞은 임곗값 찾기

처음에는 `evaluation_steps`를 조정하는 것만으로 기대와 80%, 심지어 90% 넘게 부합할 수 있습니다. 하지만 이 단계에서 **정체기에 부딪히는 일이 매우 흔합니다**. 이 시점에서는 올바른 임곗값을 찾는 것이 필수가 됩니다. 사용자 지정 지표를 기대에 완전히 부합하도록 다듬는 결정적인 단계이며, 생각보다 훨씬 간단합니다!

### 1단계: 정확성 평가 수행하기

먼저 데이터셋에 대해 정확성 평가를 수행하세요.

```python
correctness_metric = GEval(
    name="Correctness",
    model="gpt-4.1",
    evaluation_params=[
        SingleTurnParams.CONTEXT,
        SingleTurnParams.ACTUAL_OUTPUT],
    evaluation_steps=[
        "Check whether the facts in 'actual output' contradict any facts in 'expected output'",
        "Lightly penalize omissions of detail, focusing on the main idea",
        "Vague language or contradicting opinions are permissible"
    ],
)

deepeval.login("your_api_key_here")
dataset = EvaluationDataset()
dataset.pull(alias="dataset_for_correctness")

evaluation_output = dataset.evaluate([correctness_metric])
```

### 2단계: 임곗값 결정하기

다음으로, 정확할 것으로 기대하는 테스트 케이스의 비율을 정하고, 모든 테스트 점수를 추출하고, 그에 따라 임곗값을 계산하세요.

```python
# Extract scores from the evaluation output
scores = [output.metrics[0].score for output in evaluation_output]

def calculate_threshold(scores, percentile):
    # Sort scores in ascending is order
    sorted_scores = sorted(scores)
    # Calculate index for the desired percentile
    index = int(len(sorted_scores) * (1 - percentile / 100))
    # Return the score at that index
    return sorted_scores[index]

# Set the desired percentile threshold
percentile = 75  # Targeting the top 25%
threshold = calculate_threshold(scores, percentile)
```

이 단계를 따르면 임곗값을 미세 조정하여 평가 지표가 기대에 가깝게 부합하도록 하고, 특정 요구에 필요한 수준의 정밀도를 달성할 수 있습니다.
