<!-- 원문: https://docs.ragas.io/en/stable/concepts/components/prompt/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트 객체


Ragas의 프롬프트는 여러 지표와 합성 데이터 생성 작업 안에서 사용됩니다. Ragas는 이러한 각 작업에서 사용자가 기본 프롬프트를 수정하거나 사용자 지정 프롬프트로 바꿀 수 있는 방법도 제공합니다. 이 안내서는 Ragas의 프롬프트 객체를 개괄합니다.


## 프롬프트 객체의 구성 요소

Ragas에서 프롬프트 객체는 다음과 같은 핵심 구성 요소로 이루어집니다.

1. **지침(Instruction)**: 모든 프롬프트의 기본 요소인 지침은 언어 모델(LLM)이 수행해야 할 작업을 명확히 설명하는 자연어 지시입니다. 프롬프트 객체의 `instruction` 변수로 지정합니다.

2. **퓨샷 예시(Few-Shot Examples)**: LLM은 퓨샷 예시가 제공되면 더 나은 성능을 내는 것으로 알려져 있습니다. 예시는 모델이 작업의 맥락을 이해하고 더 정확한 응답을 생성하도록 돕기 때문입니다. 이 예시는 프롬프트 객체의 `examples` 변수로 지정합니다. 각 예시는 입력과 그에 대응하는 출력으로 이루어지며, LLM은 이를 사용해 작업을 학습합니다.

3. **입력 모델(Input Model)**: 모든 프롬프트는 출력을 만들어 내기 위해 입력을 기대합니다. Ragas에서는 이 입력의 기대 형식을 `input_model` 변수로 정의합니다. 이는 입력의 구조를 나타내는 Pydantic 모델로, 프롬프트에 제공되는 데이터를 검증하고 파싱할 수 있게 합니다.

4. **출력 모델(Output Model)**: 프롬프트는 실행되면 출력을 생성합니다. 이 출력의 형식은 프롬프트 객체의 `output_model` 변수로 지정합니다. 입력 모델과 마찬가지로 출력 모델은 출력의 구조를 정의하는 Pydantic 모델이며, LLM이 만들어 낸 데이터를 검증하고 파싱하는 것을 돕습니다.


## 예제

다음은 텍스트 생성 작업을 위한 프롬프트를 정의하는 프롬프트 객체의 예입니다.

```python
from ragas.prompt import PydanticPrompt
from pydantic import BaseModel, Field


class MyInput(BaseModel):
    question: str = Field(description="The question to answer")


class MyOutput(BaseModel):
    answer: str = Field(description="The answer to the question")


class MyPrompt(PydanticPrompt[MyInput, MyInput]):
    instruction = "Answer the given question"
    input_model = MyInput
    output_model = MyOutput
    examples = [
        (
            MyInput(
                question="Who's building the opensource standard for LLM app evals?"
            ),
            MyOutput(answer="Ragas"),
        )
    ]
```

## 효과적인 프롬프트 작성 지침

Ragas에서 프롬프트를 작성할 때는 프롬프트가 효과적이고 작업 요구 사항에 맞도록 다음 지침을 고려하세요.

1. **명확하고 간결한 지침**: LLM이 수행해야 할 작업을 분명히 정의하는 명확하고 간결한 지침을 제공하세요. 지침이 모호하면 부정확한 응답으로 이어질 수 있습니다.
2. **관련 있는 퓨샷 예시**: 작업과 관련된 다양한 시나리오를 다루는 관련 퓨샷 예시를 포함하세요(이상적으로는 3-5개). 이 예시들은 LLM이 맥락을 이해하고 정확한 응답을 생성하는 데 도움이 됩니다.
3. **단순한 입력 및 출력 모델**: LLM이 기대하는 데이터 형식과 LLM이 생성하는 출력을 정확히 나타내는 단순하고 직관적인 입력 및 출력 모델을 정의하세요. 모델이 복잡하다면 작업을 별도의 프롬프트가 있는 더 작은 하위 작업으로 나누어 보세요.
