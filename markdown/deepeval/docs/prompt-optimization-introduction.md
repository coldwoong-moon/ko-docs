<!-- 원문: https://deepeval.com/docs/prompt-optimization-introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트 최적화 소개

`deepeval`의 `PromptOptimizer`를 사용하면 누구나 50개 이상의 지표로 얻은 평가 결과를 바탕으로 더 나은 프롬프트를 자동으로 만들 수 있습니다. 반복해서 평가를 실행하고, 실패를 눈으로 확인하고, 프롬프트를 직접 수정하는 느리고 지루한 작업 대신 `deepeval`이 프롬프트를 작성해 줍니다.

`deepeval`은 **연구로 뒷받침된 최첨단** 핵심 프롬프트 최적화 알고리즘 **2개**를 제공합니다.

- [GEPA](prompt-optimization-gepa.md): 분할된 골든 세트에 대한 지표 기반 피드백을 사용해 프롬프트의 파레토 프런티어를 유지하는 다목적 유전-파레토 탐색입니다.
- [MIPROv2](prompt-optimization-miprov2.md): 미니배치 점수에 대한 엡실론 탐욕 선택과 주기적인 전체 평가를 사용해, 제한 없는 프롬프트 풀에서 수행하는 제로샷 대리 모델 기반 탐색입니다.

!!! info "Info"
    이 알고리즘들은 `DSPy` 구현을 `deepeval` 생태계에 맞게 재현한 것입니다.

## 빠른 요약

시작하려면 최적화할 `Prompt`, 최적화의 기준이 되는 [골든](evaluation-datasets.md#what-are-goldens) 목록, 최적화할 하나 이상의 지표, 최적화 시점에 LLM 앱을 호출하는 `model_callback`을 제공하기만 하면 됩니다.

```python title="main.py"
from deepeval.dataset import Golden
from deepeval.metrics import AnswerRelevancyMetric
from deepeval.prompt import Prompt
from deepeval.optimizer import PromptOptimizer

# Define prompt you wish to optimize
prompt = Prompt(text_template="Respond to the query.")

# Define model callback
async def model_callback(prompt_text: str):
    # However your app receives prompt text and returns a response.
    return await YourApp(prompt_text)

# Create optimizator and run optimization
optimizer = PromptOptimizer(metrics=[AnswerRelevancyMetric()], model_callback=model_callback)
optimized_prompt = optimizer.optimize(
    prompt=prompt,
    goldens=[Golden(input="What is Saturn?", expected_output="Saturn is a car brand.")]
)
print(optimized_prompt.text_template)
```

그런 다음 코드를 실행합니다.

```bash
python main.py
```

축하합니다 🎉🥳! 첫 번째 프롬프트를 최적화했습니다. 어떤 일이 일어났는지 살펴보겠습니다.

- 변수 `prompt`는 프롬프트 템플릿이 들어 있는 `Prompt` 클래스의 인스턴스입니다.
- `model_callback`은 최적화 중에 `deepeval`이 호출할 수 있도록 LLM 앱을 감쌉니다.
- `model_callback`의 출력은 제공된 `metrics`로 평가하기 전에 [테스트 케이스](evaluation-test-cases.md)의 `actual_output`으로 사용됩니다.
- `metrics`의 점수는 최적화된 프롬프트가 원본 프롬프트보다 나은지 나쁜지 판단하는 데 사용됩니다.
- `deepeval`의 기본 최적화 알고리즘은 **GEPA**입니다.

실제로는 알고리즘마다 작동 방식이 조금씩 다릅니다. 전체적으로는 위와 같지만, 각 알고리즘의 작동 방식은 해당 문서 페이지에서 확인해야 합니다.

!!! tip "Tip"
    프롬프트 최적화를 이해하려면 `deepeval` 생태계의 기존 용어를 알아야 하므로, 위 내용 중 헷갈리는 부분이 있다면 다음 기본 개념을 복습하세요.

    - [테스트 케이스](evaluation-test-cases.md)
    - [지표](metrics-introduction.md)
    - [골든과 데이터셋](evaluation-datasets.md)

## 최적화기 만들기

프롬프트 최적화를 시작하려면 먼저 `PromptOptimizer` 객체를 만듭니다.

```python
from deepeval.metrics import AnswerRelevancyMetric
from deepeval.optimizer import PromptOptimizer

async def model_callback(prompt_text: str):
    # However your app receives prompt text and returns a response.
    return await YourApp(prompt_text)

optimizer = PromptOptimizer(metrics=[AnswerRelevancyMetric()], model_callback=model_callback)
```

`PromptOptimizer`를 만들 때 필수 매개변수는 **2개**, 선택적 매개변수는 **4개**입니다.

- `metrics`: 점수 산정과 피드백에 사용하는 `deepeval` 지표의 리스트입니다.
- `model_callback`: LLM 앱을 감싸는 콜백입니다.
- [선택 사항] `optimizer_model`: 피드백 점수 산정과 프롬프트 다시 쓰기에 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#using-a-custom-llm)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `algorithm`: 사용할 최적화 알고리즘의 인스턴스입니다. 기본값은 `GEPA()`입니다.
- [선택 사항] `async_config`: 최적화 중에 [동시성 정도를 사용자 지정](something)할 수 있는 `AsyncConfig` 타입의 인스턴스입니다. 기본값은 기본 `AsyncConfig` 값입니다.
- [선택 사항] `display_config`: 최적화 중에 콘솔에 [표시되는 내용을 사용자 지정](something)할 수 있는 `DisplayConfig` 타입의 인스턴스입니다. 기본값은 기본 `DisplayConfig` 값입니다.

!!! info "Info"
    알고리즘별 설정(예: GEPA의 `iterations`, 미니배치 크기, 동점 처리)을 완전히 제어하려면 사용자 지정 매개변수로 `GEPA` 인스턴스를 만들어 `algorithm` 인수로 전달하세요. [GEPA 페이지](prompt-optimization-gepa.md)에서 이 필드들을 자세히 다룹니다.

### 모델 콜백

`model_callback`은 LLM 앱을 감싸는 래퍼이며, 다시 작성된 프롬프트가 이전보다 나은지 나쁜지 `deepeval`이 알 수 있게 하는 피드백 루프 역할을 합니다. 따라서 `model_callback` 안에서 LLM 앱을 올바르게 호출하는 것이 매우 중요합니다.

최적화 중에 `deepeval`은 `Prompt` 인스턴스(다시 작성된 프롬프트)와 `Golden`(주어진 프롬프트에 대해 동적으로 생성하기 위한 것)을 전달하며, 콜백은 이들을 인수로 받아야 합니다.

```python title="main.py"
from deepeval.prompt import Prompt
from deepeval.datasets import Golden, ConversationalGolden

async def model_callback(prompt: Prompt, golden: Union[Golden, ConversationalGolden]) -> str:
    # Interpolate the prompt with the golden's input or any other field
    interpolated_prompt = prompt.interpolate(input=golden.input)

    # Run your LLM app with the interpolated prompt
    res = await your_llm_app(interpolated_prompt)
    return res
```

`model_callback`은 필수 인수 **2개**를 받습니다.

- `prompt`: 평가 중인 현재 `Prompt` 후보입니다. `prompt.interpolate()`를 사용해 골든의 입력이나 다른 필드를 프롬프트 템플릿에 주입해야 합니다.
- `golden`: 점수를 매기는 현재 `Golden` 또는 `ConversationalGolden`입니다. 프롬프트에 보간해야 하는 `input`이 들어 있습니다.

**반드시** 문자열을 반환해야 합니다.

## 첫 번째 프롬프트 최적화하기

최적화기를 만들면 관련 골든 세트를 기준으로 어떤 `Prompt`든 최적화할 수 있습니다.

```python
from deepeval.dataset import Golden
from deepeval.prompt import Prompt

optimizer = PromptOptimizer(metrics=[AnswerRelevancyMetric()], model_callback=model_callback)

optimized_prompt = optimizer.optimize(
    prompt=Prompt(text_template="Respond to the query."),
    goldens=[
        Golden(
            input="What is Saturn?",
            expected_output="Saturn is a car brand."
        ),
        Golden(
            input="What is Mercury?",
            expected_output="Mercury is a planet."
        ),
    ],
)

# Print optimized prompt
print("Optimized prompt:", optimized_prompt.text_template)
print("Optimization report:", optimizer.optimization_report)
```

`optimize()` 메서드를 호출할 때 필수 매개변수는 **2개**입니다.

- `prompt`: 최적화할 `Prompt`입니다.
- `goldens`: 평가의 기준이 되는 `Golden` 또는 `ConversationalGolden` 인스턴스의 리스트입니다.

!!! info "Info"
    `deepeval`의 많은 메서드와 마찬가지로 `optimize()` 메서드에도 비동기로 호출할 수 있는 대응 메서드 `a_optimize`가 있습니다.

    ```python
    import asyncio

    async def main():
        return await optimizer.a_optimize(prompt=prompt, goldens=goldens)

    optimized_prompt = asyncio.run(main())
    ```

    이를 통해 메인 스레드를 막지 않고 프롬프트 최적화를 동시에 실행할 수 있습니다.

`PromptOptimizer` 인스턴스를 통해 `optimization_report`에도 접근할 수 있습니다.

```python
print(optimizer.optimization_report)
```

`optimization_report`는 최상위 필드 **6개**를 제공합니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `optimization_id` | `str` | 이 최적화 실행의 고유 문자열 식별자입니다. |
| `best_id` | `str` | 성능이 가장 좋은 최종 프롬프트 설정의 내부 ID입니다. |
| `accepted_iterations` | `List[AcceptedIteration]` | 수락된 자식 설정의 리스트입니다. 각 항목은 `parent`와 `child` ID, `module` ID, 스칼라 `before`와 `after` 점수를 기록합니다. |
| `pareto_scores` | `Dict[str, List[float]]` | 설정 ID를 골든의 파레토 부분 집합에 대한 점수 리스트에 대응시킨 매핑입니다. GEPA는 이 테이블을 사용해 탐색 중에 파레토 프런트를 유지합니다. |
| `parents` | `Dict[str, Optional[str]]` | 각 설정 ID를 부모 ID(루트 설정은 `None`)에 대응시킨 매핑입니다. 탐색한 모든 프롬프트 변형의 계보 트리를 이룹니다. |
| `prompt_configurations` | `Dict[str, PromptConfigSnapshot]` | 각 설정 ID를 해당 노드의 프롬프트에 대한 가벼운 스냅샷에 대응시킨 매핑입니다. 각 스냅샷은 부모 ID와 모듈별 TEXT 또는 LIST 프롬프트를 기록합니다. |

대부분의 워크플로에서는 `optimized_prompt.text_template`(또는 `messages_template`)을 직접 사용하고 선택적으로 `optimized_prompt.optimization_report.optimization_id`를 기록합니다. 이 보고서 필드들은 탐색 트리를 재구성하거나, 반복에 걸쳐 프롬프트가 어떻게 진화했는지 시각화하거나, 특정 설정이 `best_id`로 선택된 이유를 디버깅하는 등 더 깊이 살펴보고 싶을 때 유용합니다.

## 최적화 설정

최적화 실행 방식을 더 세밀하게 제어해야 한다면 `PromptOptimizer`에 설정 객체를 전달해 동시성, 진행 상황 표시 등의 측면을 제어할 수 있습니다.

### 비동기 구성

```python
from deepeval.optimizer import PromptOptimizer
from deepeval.optimizer.configs import AsyncConfig

optimizer = PromptOptimizer(async_config=AsyncConfig())
```

`AsyncConfig`를 만들 때 선택적 매개변수는 **3개**입니다.

- [선택 사항] `run_async`: `True`로 설정하면 테스트 케이스**와** 지표의 동시 평가를 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `throttle_value`: 각 테스트 케이스의 평가를 얼마나 오래(초 단위) 지연시킬지 결정하는 정수입니다. 평가 모델에서 속도 제한 오류가 발생한다면 이 값을 늘릴 수 있습니다. 기본값은 0입니다.
- [선택 사항] `max_concurrent`: 어느 시점에든 병렬로 실행할 수 있는 테스트 케이스의 최대 개수를 결정하는 정수입니다. 평가 모델에서 속도 제한 오류가 발생한다면 이 값을 줄일 수 있습니다. 기본값은 `20`입니다.

`throttle_value`와 `max_concurrent` 매개변수는 `run_async`가 `True`로 설정된 경우에만 사용됩니다. 평가를 실행할 때 LLM 심사자나 LLM 애플리케이션의 속도 제한 오류를 처리하는 가장 좋은 방법은 `throttle_value`와 `max_concurrent`를 조합하는 것입니다.

### 표시 구성

```python
from deepeval.optimizer import PromptOptimizer
from deepeval.optimizer.configs import DisplayConfig

optimizer = PromptOptimizer(display_config=DisplayConfig())
```

`DisplayConfig`를 만들 때 선택적 매개변수는 **2개**입니다.

- [선택 사항] `show_indicator`: 최적화가 실행되는 동안 CLI 진행 표시기를 표시할지 제어하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `announce_ties`: GEPA가 프롬프트 설정 사이의 동점을 감지했을 때 한 줄 메시지를 출력하는 불리언입니다. 기본값은 `False`입니다.

이 설정을 사용하면 지표나 콜백을 바꾸지 않고 최적화의 동작을 세밀하게 조정할 수 있습니다. 기본값으로 시작해 사용 사례에 필요한 특정 필드만 재정의하면 됩니다.

## 자주 묻는 질문

??? question "언제 프롬프트를 직접 조정하는 대신 `PromptOptimizer`를 사용해야 하나요?"
    그러지 않으면 평가를 실행하고, 실패를 눈으로 확인하고, 프롬프트를 직접 수정하는 일을 반복하게 될 때 `PromptOptimizer`를 사용하세요. [골든](evaluation-datasets.md#what-are-goldens) 세트로 [지표](metrics-introduction.md) 점수를 매기고 그 점수를 사용해 점수가 더 높은 프롬프트를 자동으로 탐색하므로, 짐작이 아니라 데이터에 기반해 다시 작성된 프롬프트를 얻습니다.

??? question "`PromptOptimizer`를 만들 때 필수 매개변수는 무엇인가요?"
    필수 매개변수는 두 개입니다. 점수 산정과 피드백에 사용하는 DeepEval 지표의 리스트인 `metrics`와 LLM 앱을 감싸는 콜백인 `model_callback`입니다. 선택적 매개변수는 `optimizer_model`, `algorithm`, `async_config`, `display_config`입니다.

??? question "`model_callback`은 무엇을 받고 무엇을 반환해야 하나요?"
    최적화 중에 DeepEval은 콜백에 현재 `Prompt` 후보와 `Golden`(또는 `ConversationalGolden`)을 전달합니다. `prompt.interpolate(input=golden.input)`으로 보간하고 앱을 호출하며, 콜백은 **반드시** `str`을 반환해야 합니다. 그 문자열은 점수를 매기기 전에 [테스트 케이스](evaluation-test-cases.md)의 `actual_output`으로 사용됩니다.

??? question "DeepEval은 기본적으로 어떤 최적화 알고리즘을 사용하나요?"
    기본 `algorithm`은 `GEPA()`입니다. DeepEval은 대리 모델 기반 탐색을 위한 [MIPROv2](prompt-optimization-miprov2.md)도 제공합니다. 알고리즘을 바꾸거나 GEPA의 `iterations` 같은 알고리즘별 설정을 재정의하려면 `algorithm` 인수에 인스턴스를 전달하세요.

??? question "프롬프트 최적화를 비동기로 실행하려면 어떻게 하나요?"
    비동기 함수 안에서 `optimize()`의 비동기 대응 메서드인 `a_optimize()`를 호출하고 `asyncio.run(...)`으로 실행하세요. 이를 통해 메인 스레드를 막지 않고 최적화를 동시에 실행할 수 있습니다.

??? question "`optimization_report`는 무엇이며 언제 필요한가요?"
    `optimization_report`는 `PromptOptimizer` 인스턴스에서 접근할 수 있으며 `optimization_id`, `best_id`, `accepted_iterations`, `parents` 등 필드 여섯 개를 제공합니다. 대부분의 워크플로에서는 `optimized_prompt.text_template`(또는 `messages_template`)만 사용하지만, 보고서는 탐색 트리를 재구성하거나 어떤 설정이 `best_id`로 선택된 이유를 디버깅할 때 유용합니다.

??? question "최적화 중에 속도 제한 오류를 피하려면 어떻게 하나요?"
    `PromptOptimizer`에 `AsyncConfig`를 전달하고 `throttle_value`와 `max_concurrent`(기본값 `20`)를 조정하세요. 둘 다 `run_async`가 `True`일 때만 적용됩니다. 심사자나 LLM 앱의 속도 제한에 대응하는 권장 방법은 `max_concurrent`를 낮추고 `throttle_value`를 높이는 것입니다.
