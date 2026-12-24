<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/prompting | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트 엔지니어링

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/prompting.ipynb)

프롬프트 엔지니어링 또는 프롬프팅은 자연어를 사용해 다양한 작업에서 대규모 언어 모델(LLM)의 성능을 높입니다. 프롬프트는 모델이 원하는 출력을 생성하도록 이끌 수 있습니다. 많은 경우 작업에 [파인튜닝된](#fine-tuning) 모델이 필요하지 않습니다. 좋은 프롬프트만 있으면 됩니다.

LLM에 프롬프트를 주어 텍스트를 분류해 보세요. 프롬프트를 만들 때는 작업과 결과의 형태에 관해 매우 구체적인 지시를 제공하는 것이 중요합니다.

```py
from transformers import pipeline
import torch

pipeline = pipeline(task="text-generation", model="mistralai/Mistral-7B-Instruct-v0.1", dtype=torch.bfloat16, device_map="auto")
prompt = """Classify the text into neutral, negative or positive.
Text: This movie is definitely one of my favorite movies of its kind. The interaction between respectable and morally strong characters is an ode to chivalry and the honor code amongst thieves and policemen.
Sentiment:
"""

outputs = pipeline(prompt, max_new_tokens=10)
for output in outputs:
    print(f"Result: {output['generated_text']}")
Result: Classify the text into neutral, negative or positive. 
Text: This movie is definitely one of my favorite movies of its kind. The interaction between respectable and morally strong characters is an ode to chivalry and the honor code amongst thieves and policemen.
Sentiment:
Positive
```

언어는 매우 미묘하고 표현이 풍부하므로, 기대하는 결과를 만들어 내는 프롬프트를 설계하기가 어렵습니다.

이 가이드에서는 프롬프트 엔지니어링의 모범 사례와 기법, 그리고 언어 작업과 추론 작업을 해결하는 예제를 다룹니다.

## 모범 사례

1. 최고의 성능을 얻으려면 최신 모델을 고르세요. LLM에는 [베이스](https://hf.co/mistralai/Mistral-7B-v0.1)와 [지시 튜닝](https://hf.co/mistralai/Mistral-7B-Instruct-v0.1)(또는 채팅), 두 가지 변형이 있을 수 있다는 점을 염두에 두세요.

     베이스 모델은 초기 프롬프트가 주어졌을 때 텍스트를 완성하는 데 뛰어나지만 지시를 따르는 데는 그만큼 뛰어나지 않습니다. 지시 튜닝 모델은 지시 데이터나 대화 데이터로 특별히 학습한 베이스 모델의 버전입니다. 따라서 프롬프팅에는 지시 튜닝 모델이 더 적합합니다.

    !!! warning

        최신 LLM은 일반적으로 디코더 전용 모델이지만, [Flan-T5](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/flan-t5)나 [BART](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bart)처럼 프롬프팅에 사용할 수 있는 인코더-디코더 LLM도 있습니다. 이런 모델은 ([`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline) 대신) [`AutoModelForSeq2SeqLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForSeq2SeqLM) 클래스로 직접 불러와 모델 자체에서 출력을 생성하세요.


2. 짧고 단순한 프롬프트로 시작해 더 나은 결과를 얻을 때까지 반복해서 개선하세요.

3. 지시는 프롬프트의 처음이나 끝에 두세요. 긴 프롬프트에서는 어텐션이 제곱으로 늘어나는 것을 막기 위해 모델이 최적화를 적용할 수 있으며, 이 때문에 프롬프트의 처음과 끝이 더 강조됩니다.

4. 지시와 대상 텍스트를 명확하게 분리하세요.

5. 형식, 길이, 문체, 언어 등 작업과 원하는 출력을 구체적이고 자세하게 설명하세요. 모호한 설명과 지시는 피하세요.

6. 지시는 "하지 말아야 할 것"보다 "해야 할 것"에 초점을 맞춰야 합니다.

7. 첫 단어나 첫 문장까지 직접 써서 모델이 올바른 출력을 생성하도록 이끄세요.

8. [퓨샷](#few-shot-prompting)과 [사고 사슬](#chain-of-thought) 같은 다른 기법을 시도해 결과를 개선하세요.

9. 여러 모델로 프롬프트를 테스트해 견고성을 평가하세요.

10. 프롬프트의 버전을 관리하고 성능을 추적하세요.

## 기법

제로샷 프롬프팅이라고도 하는, 좋은 프롬프트를 작성하는 것만으로는 원하는 결과를 얻기에 충분하지 않을 수 있습니다. 최고의 성능을 얻으려면 몇 가지 프롬프팅 기법을 시도해야 할 수 있습니다.

이 절에서는 몇 가지 프롬프팅 기법을 다룹니다.

### 퓨샷 프롬프팅

퓨샷 프롬프팅은 입력이 주어졌을 때 모델이 생성해야 할 것의 구체적인 예시를 포함해 정확도와 성능을 높입니다. 명시적인 예시는 모델이 작업과 원하는 출력 형식을 더 잘 이해하게 합니다. 예시의 수(2, 4, 8개 등)를 바꿔 가며 성능에 어떤 영향을 미치는지 실험해 보세요. 아래 예제는 모델이 반환해야 할 출력 형식(MM/DD/YYYY 형식의 날짜)의 예시 1개(원샷)를 모델에 제공합니다.

```python
from transformers import pipeline
import torch

pipeline = pipeline(model="mistralai/Mistral-7B-Instruct-v0.1", dtype=torch.bfloat16, device_map="auto")
prompt = """Text: The first human went into space and orbited the Earth on April 12, 1961.
Date: 04/12/1961
Text: The first-ever televised presidential debate in the United States took place on September 28, 1960, between presidential candidates John F. Kennedy and Richard Nixon.
Date:"""

outputs = pipeline(prompt, max_new_tokens=12, do_sample=True, top_k=10)
for output in outputs:
    print(f"Result: {output['generated_text']}")
# Result: Text: The first human went into space and orbited the Earth on April 12, 1961.
# Date: 04/12/1961
# Text: The first-ever televised presidential debate in the United States took place on September 28, 1960, between presidential candidates John F. Kennedy and Richard Nixon.
# Date: 09/28/1960
```

퓨샷 프롬프팅의 단점은 프롬프트가 길어져 계산량과 지연 시간이 늘어난다는 것입니다. 프롬프트 길이에도 제한이 있습니다. 마지막으로, 모델이 예시에서 의도하지 않은 패턴을 학습할 수 있으며, 복잡한 추론 작업에서는 잘 동작하지 않을 수 있습니다.

최신 지시 튜닝 LLM에서 퓨샷 프롬프팅을 개선하려면 모델 고유의 [채팅 템플릿](../conversations.md)을 사용하세요. 이런 모델은 "user"와 "assistant" 사이의 턴 기반 대화 데이터세트로 학습되었습니다. 프롬프트의 구조를 이에 맞추면 성능이 향상될 수 있습니다.

프롬프트를 턴 기반 대화로 구성하고 `apply_chat_template` 메서드로 토큰화하고 형식을 지정합니다.

```python
from transformers import pipeline
import torch

pipeline = pipeline(model="mistralai/Mistral-7B-Instruct-v0.1", dtype=torch.bfloat16, device_map="auto")

messages = [
    {"role": "user", "content": "Text: The first human went into space and orbited the Earth on April 12, 1961."},
    {"role": "assistant", "content": "Date: 04/12/1961"},
    {"role": "user", "content": "Text: The first-ever televised presidential debate in the United States took place on September 28, 1960, between presidential candidates John F. Kennedy and Richard Nixon."}
]

prompt = pipeline.tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)

outputs = pipeline(prompt, max_new_tokens=12, do_sample=True, top_k=10)

for output in outputs:
    print(f"Result: {output['generated_text']}")
```

기본 퓨샷 프롬프팅 방식은 하나의 텍스트 문자열 안에 예시를 넣지만, 채팅 템플릿 형식에는 다음과 같은 이점이 있습니다.

- 모델이 패턴과 사용자 입력 및 어시스턴트 출력의 예상 역할을 더 잘 인식할 수 있으므로 이해도가 높아질 수 있습니다.
- 학습 중의 입력과 같은 구조이므로 모델이 원하는 출력 형식을 더 일관되게 출력할 수 있습니다.

퓨샷 프롬프트를 알맞게 구성할 수 있도록, 항상 특정 지시 튜닝 모델의 문서를 참고해 채팅 템플릿의 형식을 알아보세요.

### 사고 사슬

사고 사슬(Chain-of-thought, CoT)은 모델이 주제에 관해 더 철저히 "생각하도록" 돕는 일련의 프롬프트를 제공해, 더 일관되고 논리적인 출력을 생성하는 데 효과적입니다.

아래 예제는 중간 추론 단계를 거치도록 모델에 여러 프롬프트를 제공합니다.

```py
from transformers import pipeline
import torch

pipeline = pipeline(model="mistralai/Mistral-7B-Instruct-v0.1", dtype=torch.bfloat16, device_map="auto")
prompt = """Let's go through this step-by-step:
1. You start with 15 muffins.
2. You eat 2 muffins, leaving you with 13 muffins.
3. You give 5 muffins to your neighbor, leaving you with 8 muffins.
4. Your partner buys 6 more muffins, bringing the total number of muffins to 14.
5. Your partner eats 2 muffins, leaving you with 12 muffins.
If you eat 6 muffins, how many are left?"""

outputs = pipeline(prompt, max_new_tokens=20, do_sample=True, top_k=10)
for output in outputs:
    print(f"Result: {output['generated_text']}")
Result: Let's go through this step-by-step:
1. You start with 15 muffins.
2. You eat 2 muffins, leaving you with 13 muffins.
3. You give 5 muffins to your neighbor, leaving you with 8 muffins.
4. Your partner buys 6 more muffins, bringing the total number of muffins to 14.
5. Your partner eats 2 muffins, leaving you with 12 muffins.
If you eat 6 muffins, how many are left?
Answer: 6
```

[퓨샷](#few-shot-prompting) 프롬프팅과 마찬가지로 CoT의 단점은 모델이 복잡한 작업을 추론하도록 돕는 일련의 프롬프트를 설계하는 데 더 많은 노력이 필요하고, 프롬프트가 길어져 지연 시간이 늘어난다는 것입니다.

## 파인튜닝

프롬프팅은 LLM을 다루는 강력한 방법이지만, 파인튜닝된 모델을 사용하거나 모델을 직접 파인튜닝하는 편이 더 나은 경우도 있습니다.

파인튜닝된 모델이 적합한 시나리오의 예는 다음과 같습니다.

- 분야가 LLM이 사전 학습한 내용과 매우 다르고, 프롬프팅을 폭넓게 시도해도 원하는 결과가 나오지 않는 경우.
- 모델이 자원이 부족한 언어에서 잘 동작해야 하는 경우.
- 엄격한 규제 요구 사항이 있는 민감한 데이터로 모델을 학습해야 하는 경우.
- 비용, 개인정보 보호, 인프라 등의 제약으로 작은 모델을 사용하는 경우.

이 모든 시나리오에서 모델을 학습할 만큼 큰 분야별 데이터세트가 있고, 시간과 자원이 충분하며, 파인튜닝 비용을 들일 가치가 있는지 확인하세요. 그렇지 않다면 프롬프트를 최적화하는 편이 나을 수 있습니다.

## 예제

아래 예제는 여러 작업에서 LLM에 프롬프트를 주는 방법을 보여 줍니다.


=== "named entity recognition"

    ```py
    from transformers import pipeline
    import torch

    pipeline = pipeline(model="mistralai/Mistral-7B-Instruct-v0.1", dtype=torch.bfloat16, device_map="auto")
    prompt = """Return a list of named entities in the text.
    Text: The company was founded in 2016 by French entrepreneurs Clément Delangue, Julien Chaumond, and Thomas Wolf in New York City, originally as a company that developed a chatbot app targeted at teenagers.
    Named entities:
    """

    outputs = pipeline(prompt, max_new_tokens=50, return_full_text=False)
    for output in outputs:
        print(f"Result: {output['generated_text']}")
    Result:  [Clément Delangue, Julien Chaumond, Thomas Wolf, company, New York City, chatbot app, teenagers]
    ```

=== "translation"

    ```py
    from transformers import pipeline
    import torch

    pipeline = pipeline(model="mistralai/Mistral-7B-Instruct-v0.1", dtype=torch.bfloat16, device_map="auto")
    prompt = """Translate the English text to French.
    Text: Sometimes, I've believed as many as six impossible things before breakfast.
    Translation:
    """

    outputs = pipeline(prompt, max_new_tokens=20, do_sample=True, top_k=10, return_full_text=False)
    for output in outputs:
        print(f"Result: {output['generated_text']}")
    Result: À l'occasion, j'ai croyu plus de six choses impossibles
    ```

=== "summarization"

    ```py
    from transformers import pipeline
    import torch

    pipeline = pipeline(model="mistralai/Mistral-7B-Instruct-v0.1", dtype=torch.bfloat16, device_map="auto")
    prompt = """Permaculture is a design process mimicking the diversity, functionality and resilience of natural ecosystems. The principles and practices are drawn from traditional ecological knowledge of indigenous cultures combined with modern scientific understanding and technological innovations. Permaculture design provides a framework helping individuals and communities develop innovative, creative and effective strategies for meeting basic needs while preparing for and mitigating the projected impacts of climate change.
    Write a summary of the above text.
    Summary:
    """

    outputs = pipeline(prompt, max_new_tokens=30, do_sample=True, top_k=10, return_full_text=False)
    for output in outputs:
        print(f"Result: {output['generated_text']}")
    Result: Permaculture is the design process that involves mimicking natural ecosystems to provide sustainable solutions to basic needs. It is a holistic approach that comb
    ```

=== "question answering"

    ```py
    from transformers import pipeline
    import torch

    pipeline = pipeline(model="mistralai/Mistral-7B-Instruct-v0.1", dtype=torch.bfloat16, device_map="auto")
    prompt = """Answer the question using the context below.
    Context: Gazpacho is a cold soup and drink made of raw, blended vegetables. Most gazpacho includes stale bread, tomato, cucumbers, onion, bell peppers, garlic, olive oil, wine vinegar, water, and salt. Northern recipes often include cumin and/or pimentón (smoked sweet paprika). Traditionally, gazpacho was made by pounding the vegetables in a mortar with a pestle; this more laborious method is still sometimes used as it helps keep the gazpacho cool and avoids the foam and silky consistency of smoothie versions made in blenders or food processors.
    Question: What modern tool is used to make gazpacho?
    Answer:
    """

    outputs = pipeline(prompt, max_new_tokens=10, do_sample=True, top_k=10, return_full_text=False)
    for output in outputs:
        print(f"Result: {output['generated_text']}")
    Result: A blender or food processor is the modern tool
    ```
