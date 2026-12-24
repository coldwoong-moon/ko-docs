<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/metrics/modifying-prompts-metrics/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 지표의 프롬프트 수정하기

LLM을 사용하는 Ragas의 모든 지표는 점수를 산출하는 데 쓰이는 중간 결과를 생성하기 위해 하나 이상의 프롬프트도 사용합니다. LLM 기반 지표를 사용할 때 프롬프트는 하이퍼파라미터처럼 다룰 수 있습니다. 도메인과 사용 사례에 맞게 최적화된 프롬프트는 LLM 기반 지표의 정확도를 10-20% 높일 수 있습니다. 최적의 프롬프트는 사용하는 LLM에 따라 달라지므로, 각 지표를 움직이는 프롬프트를 조정하고 싶을 수 있습니다.

**빠른 시작**: 간단한 사용자 지정 지표가 필요하면 사용자 지정 프롬프트를 직접 받는 [`DiscreteMetric`](https://docs.ragas.io/en/stable/references/metrics/#ragas.metrics.discrete.DiscreteMetric)이나 [`NumericMetric`](https://docs.ragas.io/en/stable/references/metrics/#ragas.metrics.numeric.NumericMetric) 사용을 고려하세요. 예제는 [이산 지표](../../../concepts/metrics/overview/index.md#1-discrete-metrics)를 참고하세요.

이 안내서는 [`BasePrompt`](https://docs.ragas.io/en/stable/references/prompt/#ragas.prompt.BasePrompt) 클래스를 사용하는 **기존 컬렉션 지표**(Faithfulness, FactualCorrectness 등)의 프롬프트를 수정하는 방법을 다룹니다. 더 진행하기 전에 [프롬프트 객체 문서](../../../concepts/components/prompt.md)를 이해하고 있는지 확인하세요.

## 지표의 프롬프트 이해하기

프롬프트 사용자 지정을 지원하는 지표의 경우, Ragas는 지표 인스턴스를 통해 내부 프롬프트 객체에 접근할 수 있게 해 줍니다. `Faithfulness` 지표의 프롬프트에 접근하는 방법을 살펴보겠습니다.

```python
from ragas.metrics.collections import Faithfulness
from openai import AsyncOpenAI
from ragas.llms import llm_factory

# Setup dependencies
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric instance
scorer = Faithfulness(llm=llm)

# Faithfulness has two prompts:
# 1. statement_generator_prompt - breaks response into atomic statements
# 2. nli_statement_prompt - evaluates each statement against context
print(scorer.statement_generator_prompt)
print(scorer.nli_statement_prompt)
```

## 프롬프트 문자열을 생성하고 보기

LLM에 전송될 프롬프트를 살펴보겠습니다.

```python
from ragas.metrics.collections.faithfulness.util import StatementGeneratorInput

# Create sample input
sample_input = StatementGeneratorInput(
    question="What is the Eiffel Tower?", answer="The Eiffel Tower is located in Paris."
)

# Generate the prompt string
prompt_string = scorer.statement_generator_prompt.to_string(sample_input)
print(prompt_string)
```

## 프롬프트 수정하기

Ragas의 최신 지표는 모듈식 BasePrompt 클래스를 사용합니다. 프롬프트를 사용자 지정하는 방법은 다음과 같습니다.

1. **프롬프트에 접근하기**: 프롬프트는 지표 인스턴스의 어트리뷰트로 사용할 수 있습니다
2. **프롬프트 클래스 수정하기**: 프롬프트를 확장하거나 서브클래싱해 지침이나 예시를 사용자 지정합니다
3. **지표 업데이트하기**: 사용자 지정 프롬프트를 지표의 어트리뷰트에 할당합니다

### 예제: FactualCorrectness 프롬프트 사용자 지정하기

FactualCorrectness는 내부적으로 두 개의 프롬프트를 사용합니다.

- `prompt` - 텍스트를 주장으로 나누는 ClaimDecompositionPrompt
- `nli_prompt` - 컨텍스트를 기준으로 주장을 검증하는 NLIStatementPrompt

둘 중 하나 또는 둘 다 사용자 지정할 수 있습니다.

```python
from ragas.metrics.collections import FactualCorrectness
from ragas.metrics.collections.factual_correctness.util import (
    ClaimDecompositionPrompt,
    NLIStatementPrompt,
)


# Create a custom claim decomposition prompt by subclassing
class CustomClaimDecompositionPrompt(ClaimDecompositionPrompt):
    instruction = """You are an expert at breaking down complex statements into atomic claims.
Break down the input text into clear, verifiable claims.
Only output valid JSON with a "claims" array."""


# Optionally customize the NLI prompt too
class CustomNLIPrompt(NLIStatementPrompt):
    instruction = """Carefully evaluate if each statement is supported by the context.
Be strict in your verification - only mark as supported if directly stated."""


# Create metric instance and replace prompts
scorer = FactualCorrectness(llm=llm)
scorer.prompt = CustomClaimDecompositionPrompt()
scorer.nli_prompt = CustomNLIPrompt()

# Now the metric will use the custom prompts
result = await scorer.ascore(
    response="The Eiffel Tower is in Paris and was built in 1889.",
    reference="The Eiffel Tower is located in Paris. It was completed in 1889.",
)
```

### 예제: Faithfulness 예시 사용자 지정하기

퓨샷 예시는 LLM 출력에 큰 영향을 줄 수 있습니다. 수정하는 방법은 다음과 같습니다.

```python
from ragas.metrics.collections import Faithfulness
from ragas.metrics.collections.faithfulness.util import (
    NLIStatementInput,
    NLIStatementOutput,
    NLIStatementPrompt,
    StatementFaithfulnessAnswer,
)


# Create custom prompt with domain-specific examples
class DomainSpecificNLIPrompt(NLIStatementPrompt):
    examples = [
        (
            NLIStatementInput(
                context="Machine learning is a field within artificial intelligence that enables systems to learn from data.",
                statements=[
                    "Machine learning is a subset of AI.",
                    "Machine learning uses statistical techniques.",
                ],
            ),
            NLIStatementOutput(
                statements=[
                    StatementFaithfulnessAnswer(
                        statement="Machine learning is a subset of AI.",
                        reason="The context states ML is 'a field within artificial intelligence', supporting this claim.",
                        verdict=1,
                    ),
                    StatementFaithfulnessAnswer(
                        statement="Machine learning uses statistical techniques.",
                        reason="The context doesn't mention statistical techniques.",
                        verdict=0,
                    ),
                ]
            ),
        ),
    ]


# Update the metric with custom prompt
scorer = Faithfulness(llm=llm)
scorer.nli_statement_prompt = DomainSpecificNLIPrompt()

# Now evaluate with domain-specific prompts
result = await scorer.ascore(
    user_input="How do neural networks work?",
    response="Neural networks are inspired by biological neurons.",
    retrieved_contexts=[
        "Artificial neural networks are computing systems loosely inspired by biological neural networks."
    ],
)
```

## 프롬프트를 여러 언어에 맞게 조정하기

`adapt` 메서드를 사용해 프롬프트를 여러 언어에 맞게 조정할 수 있습니다.

```python
from ragas.metrics.collections import Faithfulness

scorer = Faithfulness(llm=llm)

# Adapt the statement generator prompt to Spanish
adapted_prompt = await scorer.statement_generator_prompt.adapt(
    target_language="spanish",
    llm=llm,
    adapt_instruction=False,  # Keep instruction in English, only translate examples
)

# Replace the prompt with the adapted version
scorer.statement_generator_prompt = adapted_prompt

# Now use the metric with Spanish examples
result = await scorer.ascore(
    user_input="¿Dónde nació Einstein?",
    response="Einstein nació en Alemania.",
    retrieved_contexts=["Albert Einstein nació en Alemania..."],
)
```

## 사용자 지정 확인하기

프롬프트 사용자 지정이 제대로 동작하는지 확인하는 방법은 다음과 같습니다.

```python
from ragas.metrics.collections.faithfulness.util import NLIStatementInput

# Create sample input to test the prompt
sample_input = NLIStatementInput(
    context="Paris is the capital and most populous city of France.",
    statements=["The capital of France is Paris.", "Paris is in Germany."],
)

# Generate and view the full prompt string
full_prompt = scorer.nli_statement_prompt.to_string(sample_input)
print("Full Prompt:")
print(full_prompt)
```
