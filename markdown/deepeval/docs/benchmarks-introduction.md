<!-- 원문: https://deepeval.com/docs/benchmarks-introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 벤치마크 소개

## 빠른 요약

LLM 벤치마킹은 다양한 작업에서 LLM의 성능을 정량화하는 표준화된 방법을 제공합니다. `deepeval`은 원하는 **모든** 사용자 지정 LLM을 빠르게 평가할 수 있도록 연구로 뒷받침된 최첨단 벤치마크를 여러 개 제공합니다. 이러한 벤치마크는 다음과 같습니다.

- BIG-Bench Hard
- HellaSwag
- MMLU (Massive Multitask Language Understanding)
- DROP
- TruthfulQA
- HumanEval
- GSM8K

LLM을 벤치마크하려면 LLM 구현(OpenAI에 대한 간단한 API 호출이나 Hugging Face transformers 모델 등 무엇이든 가능)을 `deepeval`의 `DeepEvalBaseLLM` 클래스로 감싸야 합니다. 사용자 지정 모델 객체를 만드는 방법에 대한 자세한 안내는 [사용자 지정 모델 섹션](metrics-introduction.md#configure-llm-judges)을 참고하세요.

!!! info "Info"
    `deepeval`에서는 누구나 코드 몇 줄만으로 원하는 **모든** LLM을 벤치마크할 수 있습니다. `deepeval`이 제공하는 모든 벤치마크는 원본 연구 논문의 구현을 따릅니다.

## LLM 벤치마크란?

LLM 벤치마크는 추론과 이해 같은 다양한 능력에서 LLM의 성능을 평가하도록 설계된 표준화된 테스트 모음입니다. 벤치마크는 다음으로 구성됩니다.

- 하나 이상의 **작업**. 각 작업은 목표 레이블(또는 `expected_outputs`)이 있는 자체 평가 데이터셋입니다.
- (목표 레이블을 참조로 사용해) LLM의 예측이 올바른지 판단하는 **채점기**
- 퓨샷 학습이나 CoT 프롬프팅을 포함할 수 있는 여러 **프롬프팅 기법**

평가할 LLM은 정해진 프롬프팅 기법의 도움을 받아 벤치마크의 각 작업에 대한 "예측"을 생성하고, 채점기는 목표 레이블을 참조로 사용해 이 예측의 점수를 매깁니다. 여러 벤치마크에 공통되는 표준 채점 방식은 없지만, 대부분은 평가에 단순히 **정확한 일치 채점기**를 사용합니다.

!!! tip "Tip"
    벤치마크 데이터셋의 목표 레이블은 `deepeval` 용어로는 단순히 `expected_output`입니다.

## LLM 벤치마크하기

다음은 [Mistral 7B 모델](https://huggingface.co/docs/transformers/model_doc/mistral)(Hugging Face의 `transformers` 라이브러리로 제공)을 `MMLU` 벤치마크로 평가하는 예제입니다.

!!! danger "Danger"
    벤치마크하려는 LLM이 이러한 공개 벤치마크가 작동하는 데 필요한 올바른 구조의 출력을 생성하지 못하는 경우가 자주 있습니다. 나중에 알게 되겠지만, 이러한 공개 벤치마크는 객관식(MCQ) 형식으로 제시되는 경우가 많아 대부분 한 글자 형태의 출력을 요구합니다. 한 글자가 아닌 다른 것을 생성하면 벤치마크가 잘못된 결과를 낼 수 있습니다. 벤치마크 점수가 터무니없이 낮은 문제가 생기면 LLM이 유효한 출력을 생성하지 않고 있을 가능성이 큽니다.

    이를 해결하는 방법은 몇 가지 있습니다. 예를 들어 목표 작업(예: MCQ)과 매우 비슷한 특정 작업이나 데이터셋으로 모델을 미세 조정할 수 있습니다. 그러나 이 방법은 복잡하며, 다행히 `deepeval`에서는 그럴 필요가 없습니다.

    **[이 빠른 안내서](../guides/guides-using-custom-llms.md#json-confinement-for-custom-llms)를 따라 사용자 지정 LLM 구현에서 올바른 출력을 생성하는 방법을 배우고 사용자 지정 LLM을 벤치마크하기만 하면 됩니다.**

### 사용자 지정 LLM 만들기

먼저 `DeepEvalBaseLLM` 클래스를 상속해 **벤치마크할** 사용자 지정 모델을 만듭니다(사용자 지정 모델을 만드는 전체 안내는 [사용자 지정 모델 섹션](metrics-introduction.md#configure-llm-judges)을 참고하세요).

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
from deepeval.models.base_model import DeepEvalBaseLLM

class Mistral7B(DeepEvalBaseLLM):
    def __init__(
        self,
        model,
        tokenizer
    ):
        self.model = model
        self.tokenizer = tokenizer

    def load_model(self):
        return self.model

    def generate(self, prompt: str) -> str:
        model = self.load_model()

        device = "cuda" # the device to load the model onto

        model_inputs = self.tokenizer([prompt], return_tensors="pt").to(device)
        model.to(device)

        generated_ids = model.generate(**model_inputs, max_new_tokens=100, do_sample=True)
        return self.tokenizer.batch_decode(generated_ids)[0]

    async def a_generate(self, prompt: str) -> str:
        return self.generate(prompt)

    # This is optional.
    def batch_generate(self, prompts: List[str]) -> List[str]:
        model = self.load_model()
        device = "cuda" # the device to load the model onto

        model_inputs = self.tokenizer(prompts, return_tensors="pt").to(device)
        model.to(device)

        generated_ids = model.generate(**model_inputs, max_new_tokens=100, do_sample=True)
        return self.tokenizer.batch_decode(generated_ids)

    def get_model_name(self):
        return "Mistral 7B"

model = AutoModelForCausalLM.from_pretrained("mistralai/Mistral-7B-v0.1")
tokenizer = AutoTokenizer.from_pretrained("mistralai/Mistral-7B-v0.1")

mistral_7b = Mistral7B(model=model, tokenizer=tokenizer)
print(mistral_7b("Write me a joke"))
```

!!! tip "Tip"
    LLM이 출력을 배치로 생성하는 API를 제공한다면 `batch_generate()` 메서드를 **선택적으로** 정의할 수도 있습니다.

다음으로 `MMLU` 클래스를 사용해 MMLU 벤치마크를 정의합니다.

```python
from deepeval.benchmarks import MMLU
...

benchmark = MMLU()
```

마지막으로 `evaluate()` 메서드를 호출해 사용자 지정 LLM을 벤치마크합니다.

```python
...

# When you set batch_size, outputs for benchmarks will be generated in batches
# if `batch_generate()` is implemented for your custom LLM
results = benchmark.evaluate(model=mistral_7b, batch_size=5)
print("Overall Score: ", results)
```

✅ **축하합니다! 이제 `deepeval`이 제공하는 모든 LLM 벤치마크에서 원하는 모든 사용자 지정 LLM을 평가할 수 있습니다.**

!!! tip "Tip"
    `batch_size`를 설정하면, 사용자 지정 LLM에 `batch_generate()`가 구현되어 있는 경우 벤치마크의 출력이 배치로 생성됩니다. 이렇게 하면 벤치마킹 속도를 크게 높일 수 있습니다.

    `batch_size` 매개변수는 `HumanEval`과 `GSM8K`를 **제외한** 모든 벤치마크에서 사용할 수 있습니다.

평가를 실행한 뒤에는 여러 방법으로 결과에 접근해 모델의 성능을 분석할 수 있습니다. 여기에는 전체 점수, 작업별 점수, 각 예측에 대한 세부 정보가 포함됩니다.

### 전체 점수

지정한 모든 작업에 걸친 모델의 성능을 나타내는 `overall_score`는 `overall_score` 어트리뷰트로 접근할 수 있습니다.

```python
...

print("Overall Score:", benchmark.overall_score)
```

### 작업 점수

개별 작업 점수는 `task_scores` 어트리뷰트로 접근할 수 있습니다.

```python
...

print("Task-specific Scores: ", benchmark.task_scores)
```

`task_scores` 어트리뷰트는 여러 작업에서 얻은 점수 정보를 담은 pandas DataFrame을 출력합니다. 다음은 DataFrame의 예입니다.

| 작업                         | 점수 |
| ---------------------------- | ----- |
| high_school_computer_science | 0.75  |
| astronomy                    | 0.93  |

### 예측 세부 정보

`predictions` 어트리뷰트로 여러 작업에 걸친 모델 예측의 종합적인 내역에도 접근할 수 있습니다.

```python
...

print("Detailed Predictions: ", benchmark.predictions)
```

benchmark.predictions 어트리뷰트도 모델의 예측에 대한 자세한 정보를 담은 pandas DataFrame을 제공합니다. 다음은 DataFrame의 예입니다.

| 작업                         | 입력                                                                              | 예측 | 정답 여부 |
| ---------------------------- | ---------------------------------------------------------------------------------- | ---------- | ------- |
| high_school_computer_science | In Python 3, which of the following function convert a string to an int in python? | A          | 0       |
| high_school_computer_science | Let x = 1. What is `x << 3` in Python 3?                                           | B          | 1       |
| ...                          | ...                                                                                | ...        | ...     |

## LLM 벤치마크 설정하기

모든 벤치마크는 어떤 식으로든 설정할 수 있으며, `deepeval`은 이를 위한 쉬운 인터페이스를 제공합니다.

!!! note "Note"
    작업과 프롬프팅 기법은 설정할 수 있지만 채점기는 설정할 수 없다는 점을 알 수 있습니다. 채점기의 유형은 모든 LLM 벤치마크 안에서 보편적인 표준이기 때문입니다.

### 작업

LLM 벤치마크의 작업은 특정 초점 영역에서 LLM의 능력을 평가하도록 설계된 과제 또는 문제입니다. 예를 들어 `MMLUTASK`의 리스트를 제공해 `MMLU` 벤치마크의 어떤 **부분 집합**으로 LLM을 평가할지 지정할 수 있습니다.

```python
from deepeval.benchmarks import MMLU
from deepeval.benchmarks.task import MMLUTask

tasks = [MMLUTask.HIGH_SCHOOL_COMPUTER_SCIENCE, MMLUTask.ASTRONOMY]
benchmark = MMLU(tasks=tasks)
```

이 예제에서는 Mistral 7B 모델을 MMLU의 `HIGH_SCHOOL_COMPUTER_SCIENCE`와 `ASTRONOMY` 작업으로만 평가합니다.

!!! info "Info"
    각 벤치마크는 고유한 **Task** 열거형과 연결되어 있으며, 각 벤치마크의 개별 문서 페이지에서 확인할 수 있습니다. 이 작업들은 100% 각 벤치마크의 원본 연구 논문에서 가져왔으며, Hugging Face에서 제공하는 벤치마크 데이터셋과 일대일로 대응합니다.

    기본적으로 `deepeval`은 특정 벤치마크에서 사용할 수 있는 모든 작업으로 LLM을 평가합니다.

### 퓨샷 학습

맥락 내 학습(in-context learning)이라고도 하는 퓨샷 학습은 LLM의 생성을 돕기 위해 프롬프트 템플릿의 일부로 몇 가지 예제를 제공하는 프롬프팅 기법입니다. 이 예제들은 정확도나 동작을 이끄는 데 도움이 됩니다. 제공할 예제의 수는 `n_shots` 매개변수로 지정할 수 있습니다.

```python
from deepeval.benchmarks import HellaSwag

benchmark = HellaSwag(n_shots=3)
```

!!! note "Note"
    벤치마크마다 허용되는 `n_shots` 값의 범위가 있습니다. `deepeval`은 각 벤치마크의 원본 연구 논문에 따라 `n_shots` 값과 관련된 모든 로직을 처리합니다.

### CoT 프롬프팅

사고의 사슬 프롬프팅은 모델이 답에 도달하기까지의 추론 과정을 말로 표현하도록 프롬프트를 주는 접근 방식입니다. 이렇게 하면 대개 예측 정확도가 높아집니다.

```python
from deepeval.benchmarks import BigBenchHard

benchmark = BigBenchHard(enable_cot=True)
```

!!! note "Note"
    모든 벤치마크가 프롬프팅 기법으로 CoT를 제공하는 것은 아니지만, [BIG-Bench Hard의 원본 논문](https://arxiv.org/abs/2210.09261)은 벤치마킹에 CoT 프롬프팅을 사용했을 때 크게 개선된다는 것을 발견했습니다.

## 자주 묻는 질문

??? question "`deepeval`은 어떤 LLM 벤치마크를 제공하나요?"
    `deepeval`은 [BIG-Bench Hard](benchmarks-big-bench-hard.md), [HellaSwag](benchmarks-hellaswag.md), [MMLU](benchmarks-mmlu.md), [DROP](benchmarks-drop.md), [TruthfulQA](benchmarks-truthful-qa.md), [HumanEval](benchmarks-human-eval.md), [GSM8K](benchmarks-gsm8k.md)를 비롯해 연구로 뒷받침된 여러 벤치마크를 제공합니다. 각 벤치마크는 원본 연구 논문의 구현을 따릅니다.

??? question "`deepeval`로 사용자 지정 LLM을 어떻게 벤치마크하나요?"
    모델을 `DeepEvalBaseLLM` 클래스로 감싸고, 벤치마크(예: `MMLU()`)의 인스턴스를 만든 다음, 모델과 함께 `evaluate()` 메서드를 호출합니다. OpenAI에 대한 API 호출이든 Hugging Face `transformers` 모델이든 모든 LLM에서 작동합니다.

??? question "벤치마크는 무엇으로 구성되나요?"
    벤치마크는 하나 이상의 **작업**(각각 목표 레이블이 있는 자체 데이터셋), 그 레이블을 기준으로 예측을 판정하는 **채점기**, 퓨샷 학습이나 CoT 프롬프팅 같은 여러 **프롬프팅 기법**으로 구성됩니다. 대부분의 벤치마크는 **정확한 일치** 채점기를 사용합니다.

??? question "벤치마크 결과에는 어떻게 접근하나요?"
    `evaluate()`를 호출한 뒤, 모든 작업에 걸친 성능은 `overall_score`로, 작업별 pandas DataFrame은 `task_scores`로, 모델이 한 모든 예측의 자세한 내역은 `predictions`로 읽을 수 있습니다.

??? question "`batch_size` 인수는 어떤 역할을 하나요?"
    `batch_size`를 설정하면, 사용자 지정 LLM에 `batch_generate()`를 구현한 경우 출력이 배치로 생성되어 벤치마킹 속도를 크게 높일 수 있습니다. `batch_size` 매개변수는 `HumanEval`과 `GSM8K`를 **제외한** 모든 벤치마크에서 사용할 수 있습니다.

??? question "작업, 퓨샷 프롬프팅, CoT를 설정할 수 있나요?"
    네. `tasks` 인수로 벤치마크 작업의 부분 집합을 선택하고(기본적으로 모든 작업을 실행), `n_shots`로 퓨샷 예제의 수를 설정하며, 사고의 사슬 프롬프팅을 지원하는 벤치마크에는 `enable_cot`을 사용합니다. 그러나 채점기는 각 벤치마크 안에서 보편적인 표준이므로 설정할 수 **없습니다**.
