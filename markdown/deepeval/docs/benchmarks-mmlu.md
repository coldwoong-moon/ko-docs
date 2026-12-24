<!-- 원문: https://deepeval.com/docs/benchmarks-mmlu | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MMLU 벤치마크

**MMLU(Massive Multitask Language Understanding)**는 객관식 질문으로 LLM을 평가하는 벤치마크입니다. 이 질문들은 수학, 역사, 법률, 윤리 등 57개 과목을 다룹니다. 자세한 내용은 [MMLU GitHub 페이지를 방문](https://github.com/hendrycks/test)하세요.

!!! tip "Tip"
    `MMLU`는 폭넓고 깊이 있게 여러 과목을 다루며, 특정 주제에서 모델의 **이해가 부족할 수 있는** 영역을 감지하는 데 뛰어납니다.

## 인수

`MMLU` 벤치마크를 사용할 때 선택적 인수는 **2개**입니다.

- [선택 사항] `tasks`: **과목 영역 57개** 중 언어 모델에서 평가할 영역을 지정하는 작업(`MMLUTask` 열거형) 리스트입니다. 기본적으로 모든 작업으로 설정됩니다. `MMLUTask` 열거형에 대한 자세한 설명은 [여기](#mmlu-tasks)에서 확인할 수 있습니다.
- [선택 사항] `n_shots`: 퓨샷 학습에 사용할 "샷"의 수입니다. **기본값은 5**로 설정되며 이 수를 초과할 수 없습니다.

## 사용법

### OpenAI 모델 벤치마크하기

사용자 지정 모델 래퍼를 만들지 않고 내장 `OpenAIModel`을 직접 사용할 수 있습니다. `deepeval`과 데이터셋 의존성을 설치한 다음 OpenAI API 키를 설정합니다.

```bash
pip install deepeval datasets pandas
export OPENAI_API_KEY="your-openai-api-key"
```

다음 예제는 3샷 학습을 사용해 High School Computer Science의 처음 질문 5개로 `gpt-4o-mini`를 평가합니다.

```python
from deepeval.benchmarks import MMLU
from deepeval.benchmarks.mmlu.task import MMLUTask
from deepeval.models import OpenAIModel

model = OpenAIModel(model="gpt-4o-mini")
benchmark = MMLU(
    tasks=[MMLUTask.HIGH_SCHOOL_COMPUTER_SCIENCE],
    n_shots=3,
    n_problems_per_task=5,
)

benchmark.evaluate(model=model)
print(benchmark.overall_score)
print(benchmark.task_scores)
```

처음 실행하면 Hugging Face에서 공개 MMLU 데이터셋을 내려받습니다. 모델 응답에는 OpenAI API를 사용하므로 API 비용이 발생하며, Confident AI 계정은 필요하지 않습니다. 선택한 작업의 모든 질문을 평가하려면 `n_problems_per_task`를 제거합니다.

### 사용자 지정 모델 벤치마크하기

아래 코드는 사용자 지정 `mistral_7b` 모델([**모든** 사용자 지정 LLM을 사용하는 방법을 알아보려면 여기를 클릭하세요](benchmarks-introduction.md#benchmarking-your-llm))을 평가하며, 3샷 학습을 사용해 High School Computer Science와 Astronomy의 성능을 측정합니다.

```python
from deepeval.benchmarks import MMLU
from deepeval.benchmarks.mmlu.task import MMLUTask

# Define benchmark with specific tasks and shots
benchmark = MMLU(
    tasks=[MMLUTask.HIGH_SCHOOL_COMPUTER_SCIENCE, MMLUTask.ASTRONOMY],
    n_shots=3
)

# Replace 'mistral_7b' with your own custom model
benchmark.evaluate(model=mistral_7b)
print(benchmark.overall_score)
```

이 벤치마크의 `overall_score` 범위는 0에서 1까지이며, 1은 완벽한 성능을, 0은 정답이 없음을 나타냅니다. 모델의 점수는 **정확한 일치**를 기반으로 하며, 전체 질문 수 대비 모델이 정확히 올바른 문자 답(예: 'A')을 내는 객관식 질문의 비율을 구해 계산합니다.

따라서 더 많은 퓨샷 프롬프트(`n_shots`)를 활용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성이 크게 향상되고 전체 점수를 높일 수 있습니다.

## MMLU 작업

MMLUTask 열거형은 MMLU 벤치마크에서 다루는 다양한 과목 영역을 분류합니다.

```python
from deepeval.benchmarks.tasks import MMLUTask

mm_tasks = [MMLUTask.HIGH_SCHOOL_EUROPEAN_HISTORY]
```

다음은 사용할 수 있는 모든 작업의 전체 목록입니다.

- `HIGH_SCHOOL_EUROPEAN_HISTORY`
- `BUSINESS_ETHICS`
- `CLINICAL_KNOWLEDGE`
- `MEDICAL_GENETICS`
- `HIGH_SCHOOL_US_HISTORY`
- `HIGH_SCHOOL_PHYSICS`
- `HIGH_SCHOOL_WORLD_HISTORY`
- `VIROLOGY`
- `HIGH_SCHOOL_MICROECONOMICS`
- `ECONOMETRICS`
- `COLLEGE_COMPUTER_SCIENCE`
- `HIGH_SCHOOL_BIOLOGY`
- `ABSTRACT_ALGEBRA`
- `PROFESSIONAL_ACCOUNTING`
- `PHILOSOPHY`
- `PROFESSIONAL_MEDICINE`
- `NUTRITION`
- `GLOBAL_FACTS`
- `MACHINE_LEARNING`
- `SECURITY_STUDIES`
- `PUBLIC_RELATIONS`
- `PROFESSIONAL_PSYCHOLOGY`
- `PREHISTORY`
- `ANATOMY`
- `HUMAN_SEXUALITY`
- `COLLEGE_MEDICINE`
- `HIGH_SCHOOL_GOVERNMENT_AND_POLITICS`
- `COLLEGE_CHEMISTRY`
- `LOGICAL_FALLACIES`
- `HIGH_SCHOOL_GEOGRAPHY`
- `ELEMENTARY_MATHEMATICS`
- `HUMAN_AGING`
- `COLLEGE_MATHEMATICS`
- `HIGH_SCHOOL_PSYCHOLOGY`
- `FORMAL_LOGIC`
- `HIGH_SCHOOL_STATISTICS`
- `INTERNATIONAL_LAW`
- `HIGH_SCHOOL_MATHEMATICS`
- `HIGH_SCHOOL_COMPUTER_SCIENCE`
- `CONCEPTUAL_PHYSICS`
- `MISCELLANEOUS`
- `HIGH_SCHOOL_CHEMISTRY`
- `MARKETING`
- `PROFESSIONAL_LAW`
- `MANAGEMENT`
- `COLLEGE_PHYSICS`
- `JURISPRUDENCE`
- `WORLD_RELIGIONS`
- `SOCIOLOGY`
- `US_FOREIGN_POLICY`
- `HIGH_SCHOOL_MACROECONOMICS`
- `COMPUTER_SECURITY`
- `MORAL_SCENARIOS`
- `MORAL_DISPUTES`
- `ELECTRICAL_ENGINEERING`
- `ASTRONOMY`
- `COLLEGE_BIOLOGY`

## 자주 묻는 질문

??? question "`MMLU` 벤치마크는 무엇을 측정하나요?"
    `MMLU`(Massive Multitask Language Understanding)는 수학, 역사, 법률, 윤리 등 **57개 과목**에 걸친 객관식 질문으로 LLM을 평가합니다. 특정 주제에서 모델의 이해가 부족할 수 있는 영역을 감지하는 데 뛰어납니다.

??? question "`MMLU`로 어떤 작업을 실행할 수 있나요?"
    `tasks` 인수로 `MMLUTask` 열거형 57개 중 어느 것이든 전달할 수 있습니다. 예를 들면 `HIGH_SCHOOL_COMPUTER_SCIENCE`나 `ASTRONOMY`입니다. 기본적으로 `deepeval`은 과목 영역 57개 모두로 LLM을 평가합니다.

??? question "`MMLU`의 점수는 어떻게 매기나요?"
    `overall_score`의 범위는 0에서 1까지이며 **정확한 일치**를 기반으로 합니다. 즉, 모델이 정확히 올바른 문자 답(예: 'A')을 내는 객관식 질문의 비율입니다. 벤치마크 전반의 점수 산정 방식은 [벤치마크 소개](benchmarks-introduction.md)를 참고하세요.

??? question "`MMLU`의 `n_shots` 기본값은 무엇인가요?"
    `n_shots` 인수의 기본값은 `5`이며 이 수를 **초과할 수 없습니다**. 더 많은 퓨샷 프롬프트를 사용하면 모델이 정확히 올바른 형식으로 답을 생성하는 견고성과 전체 점수를 높일 수 있습니다.

??? question "`MMLU`는 사고의 사슬 프롬프팅을 지원하나요?"
    아니요. `MMLU` 벤치마크는 `tasks`와 `n_shots`라는 두 가지 선택적 인수만 제공하며, 사고의 사슬 프롬프팅을 위한 `enable_cot` 옵션은 포함하지 않습니다.

??? question "사용자 지정 LLM에서 `MMLU`를 어떻게 실행하나요?"
    모델을 `DeepEvalBaseLLM`으로 감싸고, `MMLU(tasks=[...], n_shots=3)`으로 벤치마크를 만든 다음, `benchmark.evaluate(model=mistral_7b)`를 호출합니다. 그런 다음 `benchmark.overall_score`를 읽을 수 있습니다. 모든 사용자 지정 LLM을 사용하는 방법은 [벤치마크 안내](benchmarks-introduction.md#benchmarking-your-llm)를 참고하세요.
