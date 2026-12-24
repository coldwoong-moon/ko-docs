<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/language_modeling | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 인과 언어 모델링

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/language_modeling.ipynb)

언어 모델링에는 인과 언어 모델링과 마스크드 언어 모델링의 두 가지 유형이 있습니다. 이 가이드에서는 인과 언어 모델링을 설명합니다.
인과 언어 모델은 텍스트 생성에 자주 사용합니다. 이런 모델은 자신만의 텍스트 어드벤처를 고르는 창의적인 응용이나 Copilot, CodeParrot 같은 지능형 코딩 어시스턴트에 사용할 수 있습니다.

[YouTube](https://www.youtube.com/watch?v=Vpjb1lu0MDk)

인과 언어 모델링은 토큰 시퀀스에서 다음 토큰을 예측하며, 모델은 왼쪽에 있는 토큰에만 어텐션을 적용할 수 있습니다. 즉, 모델은 미래의 토큰을 볼 수 없습니다. GPT-2가 인과 언어 모델의 예입니다.

이 가이드에서는 다음을 수행하는 방법을 보여 줍니다.

1. [ELI5](https://huggingface.co/datasets/dany0407/eli5_category) 데이터세트의 [r/askscience](https://www.reddit.com/r/askscience/) 하위 집합으로 [DistilGPT2](https://huggingface.co/distilbert/distilgpt2)를 파인튜닝합니다.
2. 파인튜닝한 모델을 추론에 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/text-generation)를 확인하는 것이 좋습니다


시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install transformers datasets evaluate
```

모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

## ELI5 데이터세트 불러오기

먼저 🤗 Datasets 라이브러리로 [ELI5-Category](https://huggingface.co/datasets/dany0407/eli5_category) 데이터세트의 처음 5000개 예를 불러옵니다. 이렇게 하면 전체 데이터세트로 학습하는 데 더 많은 시간을 쓰기 전에 실험하면서 모든 것이 잘 동작하는지 확인할 수 있습니다.

```py
>>> from datasets import load_dataset

>>> eli5 = load_dataset("dany0407/eli5_category", split="train[:5000]")
```

`train_test_split` 메서드로 데이터세트의 `train` 분할을 학습 세트와 테스트 세트로 나눕니다.

```py
>>> eli5 = eli5.train_test_split(test_size=0.2)
```

그런 다음 예를 하나 살펴봅니다.

```py
>>> eli5["train"][0]
{'q_id': '7h191n',
 'title': 'What does the tax bill that was passed today mean? How will it affect Americans in each tax bracket?',
 'selftext': '',
 'category': 'Economics',
 'subreddit': 'explainlikeimfive',
 'answers': {'a_id': ['dqnds8l', 'dqnd1jl', 'dqng3i1', 'dqnku5x'],
  'text': ["The tax bill is 500 pages long and there were a lot of changes still going on right to the end. It's not just an adjustment to the income tax brackets, it's a whole bunch of changes. As such there is no good answer to your question. The big take aways are: - Big reduction in corporate income tax rate will make large companies very happy. - Pass through rate change will make certain styles of business (law firms, hedge funds) extremely happy - Income tax changes are moderate, and are set to expire (though it's the kind of thing that might just always get re-applied without being made permanent) - People in high tax states (California, New York) lose out, and many of them will end up with their taxes raised.",
   'None yet. It has to be reconciled with a vastly different house bill and then passed again.',
   'Also: does this apply to 2017 taxes? Or does it start with 2018 taxes?',
   'This article explains both the House and senate bills, including the proposed changes to your income taxes based on your income level. URL_0'],
  'score': [21, 19, 5, 3],
  'text_urls': [[],
   [],
   [],
   ['https://www.investopedia.com/news/trumps-tax-reform-what-can-be-done/']]},
 'title_urls': ['url'],
 'selftext_urls': ['url']}
```

내용이 많아 보이지만 실제로 관심 있는 것은 `text` 필드뿐입니다. 언어 모델링 작업의 멋진 점은 다음 단어가 *곧* 레이블이므로 레이블이 필요 없다는 것입니다(비지도 작업이라고도 함).

## 전처리

[YouTube](https://www.youtube.com/watch?v=ma1TrR7gE7I)

다음 단계로 `text` 하위 필드를 처리할 DistilGPT2 토크나이저를 불러옵니다.

```py
>>> from transformers import AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilgpt2")
```

위의 예에서 알 수 있듯이 `text` 필드는 실제로 `answers` 안에 중첩되어 있습니다. 따라서 [`flatten`](https://huggingface.co/docs/datasets/process#flatten) 메서드를 사용해 중첩 구조에서 `text` 하위 필드를 추출해야 합니다.

```py
>>> eli5 = eli5.flatten()
>>> eli5["train"][0]
{'q_id': '7h191n',
 'title': 'What does the tax bill that was passed today mean? How will it affect Americans in each tax bracket?',
 'selftext': '',
 'category': 'Economics',
 'subreddit': 'explainlikeimfive',
 'answers.a_id': ['dqnds8l', 'dqnd1jl', 'dqng3i1', 'dqnku5x'],
 'answers.text': ["The tax bill is 500 pages long and there were a lot of changes still going on right to the end. It's not just an adjustment to the income tax brackets, it's a whole bunch of changes. As such there is no good answer to your question. The big take aways are: - Big reduction in corporate income tax rate will make large companies very happy. - Pass through rate change will make certain styles of business (law firms, hedge funds) extremely happy - Income tax changes are moderate, and are set to expire (though it's the kind of thing that might just always get re-applied without being made permanent) - People in high tax states (California, New York) lose out, and many of them will end up with their taxes raised.",
  'None yet. It has to be reconciled with a vastly different house bill and then passed again.',
  'Also: does this apply to 2017 taxes? Or does it start with 2018 taxes?',
  'This article explains both the House and senate bills, including the proposed changes to your income taxes based on your income level. URL_0'],
 'answers.score': [21, 19, 5, 3],
 'answers.text_urls': [[],
  [],
  [],
  ['https://www.investopedia.com/news/trumps-tax-reform-what-can-be-done/']],
 'title_urls': ['url'],
 'selftext_urls': ['url']}
```

이제 `answers` 접두사가 나타내듯이 각 하위 필드가 별도의 열이 되었고, `text` 필드는 리스트입니다. 각 문장을 따로 토큰화하는 대신, 함께 토큰화할 수 있도록 리스트를 문자열로 변환하세요.

다음은 각 예의 문자열 리스트를 연결하고 그 결과를 토큰화하는 첫 번째 전처리 함수입니다.

```py
>>> def preprocess_function(examples):
...     return tokenizer([" ".join(x) for x in examples["answers.text"]])
```

전체 데이터세트에 이 전처리 함수를 적용하려면 🤗 Datasets의 `map` 메서드를 사용하세요. `batched=True`로 설정해 데이터세트의 여러 요소를 한꺼번에 처리하고 `num_proc`으로 프로세스 수를 늘리면 `map` 함수의 속도를 높일 수 있습니다. 필요 없는 열은 제거하세요.

```py
>>> tokenized_eli5 = eli5.map(
...     preprocess_function,
...     batched=True,
...     num_proc=4,
...     remove_columns=eli5["train"].column_names,
... )
```

이 데이터세트에는 토큰 시퀀스가 있지만, 그중 일부는 모델의 최대 입력 길이보다 깁니다.

이제 두 번째 전처리 함수를 사용해 다음을 수행할 수 있습니다

- 모든 시퀀스를 연결합니다
- 연결한 시퀀스를 `block_size`로 정의한 더 짧은 청크로 나눕니다. 이 값은 최대 입력 길이보다 짧고 GPU RAM에 맞을 만큼 짧아야 합니다.

```py
>>> block_size = 128


>>> def group_texts(examples):
...     # Concatenate all texts.
...     concatenated_examples = {k: sum(examples[k], []) for k in examples.keys()}
...     total_length = len(concatenated_examples[list(examples.keys())[0]])
...     # We drop the small remainder, we could add padding if the model supported it instead of this drop, you can
...     # customize this part to your needs.
...     if total_length >= block_size:
...         total_length = (total_length // block_size) * block_size
...     # Split by chunks of block_size.
...     result = {
...         k: [t[i : i + block_size] for i in range(0, total_length, block_size)]
...         for k, t in concatenated_examples.items()
...     }
...     result["labels"] = result["input_ids"].copy()
...     return result
```

전체 데이터세트에 `group_texts` 함수를 적용합니다.

```py
>>> lm_dataset = tokenized_eli5.map(group_texts, batched=True, num_proc=4)
```

이제 [`DataCollatorForLanguageModeling`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorForLanguageModeling)을 사용해 예의 배치를 만듭니다. 전체 데이터세트를 최대 길이로 패딩하는 대신, 콜레이션 중에 배치에서 가장 긴 길이로 문장을 *동적으로 패딩*하는 것이 더 효율적입니다.

시퀀스 끝 토큰을 패딩 토큰으로 사용하고 `mlm=False`로 설정합니다. 이렇게 하면 입력을 오른쪽으로 한 요소만큼 이동한 것을 레이블로 사용합니다.

```py
>>> from transformers import DataCollatorForLanguageModeling

>>> tokenizer.pad_token = tokenizer.eos_token
>>> data_collator = DataCollatorForLanguageModeling(tokenizer=tokenizer, mlm=False)
```

## 학습

!!! tip

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 모델을 파인튜닝하는 데 익숙하지 않다면 [기본 튜토리얼](../training.md)을 살펴보세요!


이제 모델 학습을 시작할 준비가 되었습니다! [`AutoModelForCausalLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForCausalLM)으로 DistilGPT2를 불러옵니다.

```py
>>> from transformers import AutoModelForCausalLM, TrainingArguments, Trainer

>>> model = AutoModelForCausalLM.from_pretrained("distilbert/distilgpt2")
```

이제 세 단계만 남았습니다.

1. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 학습 하이퍼파라미터를 정의합니다. 필수 매개변수는 모델을 저장할 위치를 지정하는 `output_dir`뿐입니다. `push_to_hub=True`로 설정하면 이 모델을 Hub로 푸시합니다(모델을 업로드하려면 Hugging Face에 로그인해야 합니다).
2. 모델, 데이터세트, 데이터 콜레이터와 함께 학습 인수를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.
3. [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 모델을 파인튜닝합니다.

```py
>>> training_args = TrainingArguments(
...     output_dir="my_awesome_eli5_clm-model",
...     eval_strategy="epoch",
...     learning_rate=2e-5,
...     weight_decay=0.01,
...     push_to_hub=True,
... )

>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     train_dataset=lm_dataset["train"],
...     eval_dataset=lm_dataset["test"],
...     data_collator=data_collator,
...     processing_class=tokenizer,
... )

>>> trainer.train()
```

학습이 끝나면 [`evaluate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.evaluate) 메서드로 모델을 평가하고 퍼플렉시티를 구합니다.

```py
>>> import math

>>> eval_results = trainer.evaluate()
>>> print(f"Perplexity: {math.exp(eval_results['eval_loss']):.2f}")
Perplexity: 49.61
```

그런 다음 누구나 모델을 사용할 수 있도록 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드로 Hub에 모델을 공유하세요.

```py
>>> trainer.push_to_hub()
```

!!! tip

    인과 언어 모델링을 위해 모델을 파인튜닝하는 더 자세한 예제는 해당
    [PyTorch 노트북](https://colab.research.google.com/github/huggingface/notebooks/blob/main/examples/language_modeling.ipynb)을 살펴보세요.


## 추론

좋습니다. 이제 모델을 파인튜닝했으니 추론에 사용할 수 있습니다!

텍스트를 생성할 프롬프트를 준비합니다.

```py
>>> prompt = "Somatic hypermutation allows the immune system to"
```

파인튜닝한 모델로 추론을 시험해 보는 가장 간단한 방법은 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 사용하는 것입니다. 모델로 텍스트 생성용 `pipeline`을 인스턴스화하고 텍스트를 전달합니다.

```py
>>> from transformers import pipeline

>>> generator = pipeline("text-generation", model="username/my_awesome_eli5_clm-model")
>>> generator(prompt)
[{'generated_text': "Somatic hypermutation allows the immune system to be able to effectively reverse the damage caused by an infection.\n\n\nThe damage caused by an infection is caused by the immune system's ability to perform its own self-correcting tasks."}]
```

텍스트를 토큰화하고 `input_ids`를 PyTorch 텐서로 반환합니다.

```py
>>> from transformers import AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("username/my_awesome_eli5_clm-model")
>>> inputs = tokenizer(prompt, return_tensors="pt").input_ids
```

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate) 메서드로 텍스트를 생성합니다.
다양한 텍스트 생성 전략과 생성을 제어하는 매개변수에 관한 자세한 내용은 [텍스트 생성 전략](../generation_strategies.md) 페이지를 확인하세요.

```py
>>> from transformers import AutoModelForCausalLM

>>> model = AutoModelForCausalLM.from_pretrained("username/my_awesome_eli5_clm-model")
>>> outputs = model.generate(inputs, max_new_tokens=100, do_sample=True, top_k=50, top_p=0.95)
```

생성된 토큰 ID를 다시 텍스트로 디코딩합니다.

```py
>>> tokenizer.batch_decode(outputs, skip_special_tokens=True)
["Somatic hypermutation allows the immune system to react to drugs with the ability to adapt to a different environmental situation. In other words, a system of 'hypermutation' can help the immune system to adapt to a different environmental situation or in some cases even a single life. In contrast, researchers at the University of Massachusetts-Boston have found that 'hypermutation' is much stronger in mice than in humans but can be found in humans, and that it's not completely unknown to the immune system. A study on how the immune system"]
```
