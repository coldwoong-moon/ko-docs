<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/metrics/metrics_language_adaptation/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 지표를 대상 언어에 맞게 조정하기

영어가 아닌 언어로 LLM 애플리케이션을 평가할 때는 지표를 대상 언어에 맞게 조정하세요. Ragas는 LLM을 사용해 프롬프트의 퓨샷 예시를 번역합니다.

## 설정

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import Faithfulness

client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

metric = Faithfulness(llm=llm)
```

## 프롬프트를 대상 언어에 맞게 조정하기

컬렉션 지표는 프롬프트를 직접 어트리뷰트로 가집니다. `adapt()` 메서드를 사용해 퓨샷 예시를 번역하세요.

```python
# Check original language
print(metric.statement_generator_prompt.language)
# english

# Adapt prompts to Hindi
metric.statement_generator_prompt = await metric.statement_generator_prompt.adapt(
    target_language="hindi", llm=llm
)
metric.nli_statement_prompt = await metric.nli_statement_prompt.adapt(
    target_language="hindi", llm=llm
)

# Verify adaptation
print(metric.statement_generator_prompt.language)
# hindi

# See translated example
print(metric.statement_generator_prompt.examples[0][0].question)
# अल्बर्ट आइंस्टीन कौन थे और वे किस चीज़ के लिए सबसे अधिक जाने जाते हैं?
```

!!! note
    기본적으로 퓨샷 예시만 번역됩니다. 지침은 영어로 유지됩니다. 지침도 번역하려면 `adapt_instruction=True`를 설정하세요.

## 조정된 지표로 평가하기

```python
result = await metric.ascore(
    user_input="भारत की राजधानी क्या है?",
    response="भारत की राजधानी नई दिल्ली है।",
    retrieved_contexts=["भारत की राजधानी नई दिल्ली है, जो देश का सबसे बड़ा शहर भी है।"],
)

print(f"Faithfulness: {result.value}")
# Faithfulness: 1.0
```

## 다른 지표 조정하기

프롬프트가 있는 모든 컬렉션 지표에 같은 패턴을 사용할 수 있습니다.

```python
from ragas.metrics.collections import AnswerRelevancy
from ragas.embeddings.base import embedding_factory

embeddings = embedding_factory("openai", client=client)
relevancy = AnswerRelevancy(llm=llm, embeddings=embeddings)

# Adapt the prompt
relevancy.prompt = await relevancy.prompt.adapt(target_language="spanish", llm=llm)

# See translated example
print(relevancy.prompt.examples[0][0].response)
# Albert Einstein nació en Alemania.
```

## FactualCorrectness 조정하기

FactualCorrectness에는 둘 다 조정해야 하는 두 개의 프롬프트가 있습니다.

```python
from ragas.metrics.collections import FactualCorrectness

metric = FactualCorrectness(llm=llm)

# Adapt both prompts to German
metric.prompt = await metric.prompt.adapt(target_language="german", llm=llm)
metric.nli_prompt = await metric.nli_prompt.adapt(target_language="german", llm=llm)

# Verify adaptation
print(metric.prompt.language)  # german
print(metric.nli_prompt.language)  # german

# Now use the adapted metric
result = await metric.ascore(
    response="Einstein wurde 1879 in Deutschland geboren.",
    reference="Albert Einstein wurde am 14. März 1879 in Ulm, Deutschland geboren.",
)

print(f"Factual Correctness: {result.value}")
```

!!! tip
    Faithfulness와 마찬가지로 FactualCorrectness는 내부적으로 두 개의 프롬프트를 사용합니다:
    - `prompt` - 텍스트를 주장으로 나누는 ClaimDecompositionPrompt
    - `nli_prompt` - 주장을 검증하는 NLIStatementPrompt

    영어가 아닌 언어로 평가할 때는 두 프롬프트를 모두 조정해야 합니다.
