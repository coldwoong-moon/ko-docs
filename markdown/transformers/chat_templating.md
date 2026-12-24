<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/chat_templating | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 채팅 템플릿

[채팅 기초](conversations.md) 가이드에서는 채팅 기록을 저장하고 [`TextGenerationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextGenerationPipeline)으로 채팅 모델에서 텍스트를 생성하는 방법을 다룹니다.

이 가이드는 고급 사용자를 위한 것으로, 내부 클래스와 메서드, 그리고 모델과 채팅할 때 실제로 무슨 일이 일어나는지 이해하는 데 필요한 핵심 개념을 다룹니다.

채팅 모델을 이해하는 데 필요한 핵심은 다음과 같습니다. 채팅용으로 학습되었든 아니든 모든 인과 언어 모델은 토큰 시퀀스를 이어 나갑니다. 인과 언어 모델의 학습은 보통 거대한 텍스트 말뭉치로 하는 "사전 학습"으로 시작하며, 이를 통해 "베이스" 모델이 만들어집니다.
이런 베이스 모델은 이후 흔히 채팅용으로 "파인튜닝"되는데, 메시지 시퀀스 형식의 데이터로 학습한다는 뜻입니다. 그래도 채팅은 여전히 토큰 시퀀스일 뿐입니다! 채팅 모델에 전달하는 `role`과 `content` 딕셔너리의 리스트는
토큰 시퀀스로 변환되며, 흔히 `<|user|>`, `<|assistant|>`, `<|end_of_message|>` 같은 제어 토큰이 포함되어 모델이 채팅 구조를 볼 수 있습니다.
가능한 채팅 형식은 많으며, 같은 베이스 모델에서 파인튜닝했더라도 모델마다 다른 형식이나 제어 토큰을 사용할 수 있습니다!

하지만 걱정하지 마세요. 채팅 모델을 사용하기 위해 가능한 모든 채팅 형식을 외울 필요는 없습니다. 채팅 모델에는 채팅의 형식을 어떻게 기대하는지 나타내는 **채팅 템플릿**이 함께 제공됩니다.
`apply_chat_template` 메서드로 접근할 수 있습니다. 두 가지 예를 살펴보겠습니다. 두 모델 모두 같은 `Mistral-7B` 베이스 모델에서 파인튜닝되었습니다.


=== "Mistral"

    ```py
    from transformers import AutoTokenizer

    tokenizer = AutoTokenizer.from_pretrained("mistralai/Mistral-7B-Instruct-v0.1")
    chat = [
      {"role": "user", "content": "Hello, how are you?"},
      {"role": "assistant", "content": "I'm doing great. How can I help you today?"},
      {"role": "user", "content": "I'd like to show off how chat templating works!"},
    ]

    tokenizer.apply_chat_template(chat, tokenize=False)
    ```

    ```md
    <s>[INST] Hello, how are you? [/INST]I'm doing great. How can I help you today?</s> [INST] I'd like to show off how chat templating works! [/INST]
    ```

=== "Zephyr"

    ```py
    from transformers import AutoTokenizer

    tokenizer = AutoTokenizer.from_pretrained("HuggingFaceH4/zephyr-7b-beta")
    chat = [
      {"role": "user", "content": "Hello, how are you?"},
      {"role": "assistant", "content": "I'm doing great. How can I help you today?"},
      {"role": "user", "content": "I'd like to show off how chat templating works!"},
    ]

    tokenizer.apply_chat_template(chat, tokenize=False)
    ```

    ```md
    <|user|>\nHello, how are you?</s>\n<|assistant|>\nI'm doing great. How can I help you today?</s>\n<|user|>\nI'd like to show off how chat templating works!</s>\n
    ```


Mistral-7B-Instruct는 사용자 메시지의 시작과 끝을 나타내는 데 `[INST]`와 `[/INST]` 토큰을 사용하고, Zephyr-7B는 화자의 역할을 나타내는 데 `<|user|>`와 `<|assistant|>` 토큰을 사용합니다. 이것이 채팅 템플릿이 중요한 이유입니다. 잘못된 제어 토큰을 사용하면 이 모델들의 성능이 크게 떨어집니다.

## `apply_chat_template` 사용하기

`apply_chat_template`의 입력은 `role`과 `content` 키가 있는 딕셔너리의 리스트여야 합니다. `role` 키는 화자를 지정하고 `content` 키에는 메시지가 들어갑니다. 일반적인 역할은 다음과 같습니다.

- `user`: 사용자의 메시지
- `assistant`: 모델의 메시지
- `system`: 모델이 어떻게 동작해야 하는지에 관한 지시(보통 채팅의 맨 앞에 배치)

`apply_chat_template`은 이 리스트를 받아 형식이 지정된 시퀀스를 반환합니다. 시퀀스를 토큰화하려면 `tokenize=True`로 설정합니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("HuggingFaceH4/zephyr-7b-beta")
model = AutoModelForCausalLM.from_pretrained("HuggingFaceH4/zephyr-7b-beta", device_map="auto", dtype=torch.bfloat16)

messages = [
    {"role": "system", "content": "You are a friendly chatbot who always responds in the style of a pirate",},
    {"role": "user", "content": "How many helicopters can a human eat in one sitting?"},
 ]
tokenized_chat = tokenizer.apply_chat_template(messages, tokenize=True, add_generation_prompt=True, return_tensors="pt").to(model.device)
print(tokenizer.decode(tokenized_chat["input_ids"][0]))
```

```md
<|system|>
You are a friendly chatbot who always responds in the style of a pirate</s>
<|user|>
How many helicopters can a human eat in one sitting?</s>
<|assistant|>
```

토큰화된 채팅을 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 전달해 응답을 생성합니다.

```py
outputs = model.generate(**tokenized_chat, max_new_tokens=128)
print(tokenizer.decode(outputs[0]))
```

```md
<|system|>
You are a friendly chatbot who always responds in the style of a pirate</s>
<|user|>
How many helicopters can a human eat in one sitting?</s>
<|assistant|>
Matey, I'm afraid I must inform ye that humans cannot eat helicopters. Helicopters are not food, they are flying machines. Food is meant to be eaten, like a hearty plate o' grog, a savory bowl o' stew, or a delicious loaf o' bread. But helicopters, they be for transportin' and movin' around, not for eatin'. So, I'd say none, me hearties. None at all.
```

!!! warning

    일부 토크나이저는 특수 토큰 `<bos>`와 `<eos>`를 추가합니다. 채팅 템플릿에는 필요한 특수 토큰이 이미 모두 포함되어 있어야 하므로, 특수 토큰을 더 추가하면 대개 잘못되거나 중복되어 모델 성능이 떨어집니다. `apply_chat_template(tokenize=False)`로 텍스트 형식을 지정하고 나중에 토큰화한다면, 이 토큰들이 중복되지 않도록 반드시 `add_special_tokens=False`로 설정하세요.
    `apply_chat_template(tokenize=True)`를 사용하면 문제가 되지 않으므로 보통은 이것이 더 안전한 방법입니다!


### add_generation_prompt

위 예제에서 [`add_generation_prompt`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template.add_generation_prompt) 인수를 보았을 것입니다.
이 인수는 채팅의 끝에 `assistant` 응답의 시작을 나타내는 토큰을 추가합니다. 모든 채팅 추상화 아래에서 채팅 모델은 여전히 토큰 시퀀스를 이어 나가는 언어 모델일 뿐이라는 점을 기억하세요!
지금 `assistant` 응답 안에 있다는 것을 알려 주는 토큰을 포함하면 모델이 응답을 올바르게 작성하지만, 이 토큰을 포함하지 않으면 모델이 혼란스러워하며 사용자의 메시지에 답하는 대신 그것을 **이어서 쓰는** 것처럼 이상하게 동작할 수 있습니다!

예를 통해 `add_generation_prompt`가 실제로 무엇을 하는지 알아보겠습니다. 먼저 `add_generation_prompt` 없이 채팅 형식을 지정합니다.

```py
tokenized_chat = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=False)
tokenized_chat
```

```md
<|im_start|>user
Hi there!<|im_end|>
<|im_start|>assistant
Nice to meet you!<|im_end|>
<|im_start|>user
Can I ask a question?<|im_end|>
```

이제 `add_generation_prompt=True`로 같은 채팅의 형식을 지정합니다.

```py
tokenized_chat = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
tokenized_chat
```

```md
<|im_start|>user
Hi there!<|im_end|>
<|im_start|>assistant
Nice to meet you!<|im_end|>
<|im_start|>user
Can I ask a question?<|im_end|>
<|im_start|>assistant

```

`add_generation_prompt=True`이면 `assistant` 메시지의 시작을 나타내는 `<|im_start|>assistant`가 끝에 추가됩니다. 이를 통해 모델은 다음이 `assistant` 응답임을 알 수 있습니다.

모든 모델에 생성 프롬프트가 필요한 것은 아니며, [Llama](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama) 같은 일부 모델에는 `assistant` 응답 앞에 특수 토큰이 없습니다. 이 경우 [`add_generation_prompt`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template.add_generation_prompt)는 효과가 없습니다.

### continue_final_message

[`continue_final_message`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template.continue_final_message) 매개변수는 새 메시지를 시작하는 대신 채팅의 마지막 메시지를 이어 갈지 제어합니다. 시퀀스 종료 토큰을 제거해 모델이 마지막 메시지에서 생성을 이어 가게 합니다.

이는 모델 응답을 "미리 채우는(prefilling)" 데 유용합니다. 아래 예제에서 모델은 새 메시지를 시작하는 대신 JSON 문자열을 이어 가는 텍스트를 생성합니다. 응답을 어떻게 시작해야 하는지 알고 있을 때 지시 이행의 정확도를 높이는 데 매우 유용할 수 있습니다.

```py
chat = [
    {"role": "user", "content": "Can you format the answer in JSON?"},
    {"role": "assistant", "content": '{"name": "'},
]

formatted_chat = tokenizer.apply_chat_template(chat, tokenize=True, return_dict=True, continue_final_message=True)
model.generate(**formatted_chat)
```

!!! warning

    [`add_generation_prompt`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template.add_generation_prompt)와 [`continue_final_message`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template.continue_final_message)를 함께 사용해서는 안 됩니다. 전자는 새 메시지를 시작하는 토큰을 추가하고, 후자는 시퀀스 종료 토큰을 제거합니다. 함께 사용하면 오류가 반환됩니다.


`content` 대신 다른 필드를 미리 채우려면 필드 이름을 문자열로 전달합니다. 추론 모델은 별도의 `reasoning_content` 필드에서 추론 내용을 읽습니다. `content`를 미리 채우면 생성을 시작하기 전에 추론 블록이 닫히므로 모델이 그 안에서 이어 갈 수 없습니다. `reasoning_content`를 직접 미리 채우면 블록이 열린 채로 남습니다.

```py
chat = [
    {"role": "user", "content": "Explain 1+1"},
    {"role": "assistant", "reasoning_content": "The user wants a simple addition. ", "content": ""},
]

formatted_chat = tokenizer.apply_chat_template(chat, tokenize=False, continue_final_message="reasoning_content")
```

지정한 필드는 마지막 메시지에 있어야 하고 채팅 템플릿에서 참조해야 합니다. 둘 중 하나라도 충족하지 않으면 오류가 발생합니다.

[`TextGenerationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextGenerationPipeline)은 새 메시지를 시작하도록 기본적으로 [`add_generation_prompt`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template.add_generation_prompt)를 `True`로 설정합니다. 그러나 채팅의 마지막 메시지가 `assistant` 역할이면 그 메시지를 미리 채운 것으로 간주하고 `continue_final_message=True`로 전환합니다. 대부분의 모델이 연속된 여러 assistant 메시지를 지원하지 않기 때문입니다. 이 동작을 재정의하려면 파이프라인에 [`continue_final_message`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template.continue_final_message) 인수를 명시적으로 전달하세요.

## 모델 학습

채팅 템플릿으로 모델을 학습하면 템플릿이 모델이 학습한 토큰과 일치하도록 할 수 있습니다. 데이터세트의 전처리 단계로 채팅 템플릿을 적용하세요. assistant 응답을 유도하는 추가 토큰은 학습 중에 도움이 되지 않으므로 `add_generation_prompt=False`로 설정합니다.

채팅 템플릿으로 데이터세트를 전처리하는 예는 다음과 같습니다.

```py
from transformers import AutoTokenizer
from datasets import Dataset

tokenizer = AutoTokenizer.from_pretrained("HuggingFaceH4/zephyr-7b-beta")

chat1 = [
    {"role": "user", "content": "Which is bigger, the moon or the sun?"},
    {"role": "assistant", "content": "The sun."}
]
chat2 = [
    {"role": "user", "content": "Which is bigger, a virus or a bacterium?"},
    {"role": "assistant", "content": "A bacterium."}
]

dataset = Dataset.from_dict({"chat": [chat1, chat2]})
dataset = dataset.map(lambda x: {"formatted_chat": tokenizer.apply_chat_template(x["chat"], tokenize=False, add_generation_prompt=False)})
print(dataset['formatted_chat'][0])
```

```md
<|user|>
Which is bigger, the moon or the sun?</s>
<|assistant|>
The sun.</s>
```

이 단계 이후에는 `formatted_chat` 열을 사용해 인과 언어 모델의 [학습 레시피](tasks/language_modeling.md)를 계속 따르면 됩니다.
