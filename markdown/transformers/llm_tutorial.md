<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/llm_tutorial | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 텍스트 생성

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/llm_tutorial.ipynb)

텍스트 생성은 대규모 언어 모델(LLM)의 가장 널리 쓰이는 응용입니다. LLM은 초기 텍스트(프롬프트)와 자신이 생성한 출력이 주어졌을 때 다음 단어(토큰)를 생성하도록 학습되며, 미리 정의된 길이나 시퀀스 종료(`EOS`) 토큰에 도달할 때까지 생성합니다.

Transformers에서는 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate) API가 텍스트 생성을 처리하며, 생성 능력이 있는 모든 모델에서 사용할 수 있습니다. 이 가이드에서는 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)를 사용한 텍스트 생성의 기초와 피해야 할 일반적인 함정을 보여 줍니다.

!!! tip

    다음 명령을 사용하려면 [`transformers serve`가 실행 중](serve-cli/serving.md)인지 확인하세요.

    ```shell
    transformers chat Qwen/Qwen2.5-0.5B-Instruct
    ```


## 기본 생성

시작하기 전에 [bitsandbytes](https://hf.co/docs/bitsandbytes/index)를 설치하면 매우 큰 모델을 양자화해 메모리 사용량을 줄일 수 있습니다.

```bash
!pip install -U transformers bitsandbytes
```

Bitsandbytes는 CUDA 기반 GPU 외에도 여러 백엔드를 지원합니다. 자세한 내용은 다중 백엔드 설치 [가이드](https://huggingface.co/docs/bitsandbytes/main/en/installation#multi-backend)를 참고하세요.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 LLM을 불러오고 다음 두 매개변수를 추가해 필요한 메모리를 줄입니다.

- `device_map="auto"`는 Accelerate의 [대규모 모델 추론](models.md#big-model-inference) 기능을 활성화합니다. 이 기능은 모델 골격을 자동으로 초기화하고, 가장 빠른 디바이스(GPU)부터 시작해 사용할 수 있는 모든 디바이스에 모델 가중치를 불러와 분배합니다.
- `quantization_config`는 양자화 설정을 정의하는 설정 객체입니다. 이 예제는 bitsandbytes를 양자화 백엔드로 사용하고(사용할 수 있는 다른 백엔드는 [양자화](quantization/overview.md) 절 참고) 모델을 [4비트](quantization/bitsandbytes.md)로 불러옵니다.

```py
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig

quantization_config = BitsAndBytesConfig(load_in_4bit=True)
model = AutoModelForCausalLM.from_pretrained("mistralai/Mistral-7B-v0.1", device_map="auto", quantization_config=quantization_config)
```

입력을 토큰화하고 [`padding_side`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.padding_side) 매개변수를 `"left"`로 설정합니다. LLM은 패딩 토큰에서 이어서 생성하도록 학습되지 않았기 때문입니다. 토크나이저는 입력 ID와 어텐션 마스크를 반환합니다.

!!! tip

    문자열 리스트를 토크나이저에 전달하면 한 번에 둘 이상의 프롬프트를 처리할 수 있습니다. 입력을 배치로 묶으면 지연 시간과 메모리를 약간 희생하는 대신 처리량이 향상됩니다.


```py
tokenizer = AutoTokenizer.from_pretrained("mistralai/Mistral-7B-v0.1", padding_side="left")
model_inputs = tokenizer(["A list of colors: red, blue"], return_tensors="pt").to(model.device)
```

입력을 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 전달해 토큰을 생성하고, 생성된 토큰을 [`batch_decode`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.batch_decode)로 다시 텍스트로 디코딩합니다.

```py
generated_ids = model.generate(**model_inputs)
tokenizer.batch_decode(generated_ids, skip_special_tokens=True)[0]
"A list of colors: red, blue, green, yellow, orange, purple, pink,"
```

## 생성 설정

모든 생성 설정은 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)에 들어 있습니다. 위 예제의 생성 설정은 [mistralai/Mistral-7B-v0.1](https://huggingface.co/mistralai/Mistral-7B-v0.1)의 `generation_config.json` 파일에서 가져온 것입니다. 모델과 함께 저장된 설정이 없으면 기본 디코딩 전략을 사용합니다.

`generation_config` 어트리뷰트로 설정을 살펴보세요. 기본 설정과 다른 값만 표시하며, 이 경우에는 `bos_token_id`와 `eos_token_id`입니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("mistralai/Mistral-7B-v0.1", device_map="auto")
model.generation_config
GenerationConfig {
  "bos_token_id": 1,
  "eos_token_id": 2
}
```

[`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)의 매개변수와 값을 재정의해 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)를 사용자 정의할 수 있습니다. 흔히 조정하는 매개변수는 [아래 절](#common-options)을 참고하세요.

```py
# enable beam search sampling strategy
model.generate(**inputs, num_beams=4, do_sample=True)
```

외부 라이브러리나 사용자 정의 코드로 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)를 확장할 수도 있습니다.

1. `logits_processor` 매개변수는 다음 토큰의 확률 분포를 조작하는 사용자 정의 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor) 인스턴스를 받습니다.
2. `stopping_criteria` 매개변수는 텍스트 생성을 중지하는 사용자 정의 [`StoppingCriteria`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.StoppingCriteria)를 지원합니다.
3. 그 밖의 사용자 정의 생성 메서드는 `custom_generate` 플래그로 불러올 수 있습니다([문서](generation_strategies.md#custom-generation-methods)).

검색, 샘플링, 디코딩 전략에 관한 자세한 내용은 [생성 전략](generation_strategies.md) 가이드를 참고하세요.

### 저장하기

[`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)의 인스턴스를 만들고 원하는 디코딩 매개변수를 지정합니다.

```py
from transformers import AutoModelForCausalLM, GenerationConfig

model = AutoModelForCausalLM.from_pretrained("my_account/my_model")
generation_config = GenerationConfig(
    max_new_tokens=50, do_sample=True, top_k=50, eos_token_id=model.config.eos_token_id
)
```

[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig.save_pretrained)로 특정 생성 설정을 저장하고, Hub에 업로드하려면 `push_to_hub` 매개변수를 `True`로 설정합니다.

```py
generation_config.save_pretrained("my_account/my_model", push_to_hub=True)
```

`config_file_name` 매개변수는 비워 두세요. 이 매개변수는 하나의 디렉터리에 여러 생성 설정을 저장할 때 사용하며, 불러올 생성 설정을 지정할 수 있게 해 줍니다. 단일 모델에 사용할 서로 다른 생성 작업(샘플링을 사용한 창의적 텍스트 생성, 빔 서치를 사용한 요약)용 설정을 각각 만들 수 있습니다.

```py
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer, GenerationConfig

tokenizer = AutoTokenizer.from_pretrained("google-t5/t5-small")
model = AutoModelForSeq2SeqLM.from_pretrained("google-t5/t5-small")

translation_generation_config = GenerationConfig(
    num_beams=4,
    early_stopping=True,
    decoder_start_token_id=0,
    eos_token_id=model.config.eos_token_id,
    pad_token=model.config.pad_token_id,
)

translation_generation_config.save_pretrained("/tmp", config_file_name="translation_generation_config.json", push_to_hub=True)

generation_config = GenerationConfig.from_pretrained("/tmp", config_file_name="translation_generation_config.json")
inputs = tokenizer("translate English to French: Configuration files are easy to use!", return_tensors="pt")
outputs = model.generate(**inputs, generation_config=generation_config)
print(tokenizer.batch_decode(outputs, skip_special_tokens=True))
```

## 일반적인 옵션

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 폭넓게 사용자 정의할 수 있는 강력한 도구입니다. 처음 사용한다면 부담스러울 수 있습니다. 이 절에는 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate), [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig), `pipelines`, `chat` CLI 등 Transformers의 텍스트 생성 도구 대부분에서 정의할 수 있는, 널리 쓰이는 생성 옵션의 목록이 있습니다.

| 옵션 이름 | 타입 | 간단한 설명 |
|---|---|---|
| `max_new_tokens` | `int` | 최대 생성 길이를 제어합니다. 보통 기본값이 작으므로 반드시 정의하세요. |
| `do_sample` | `bool` | 생성할 때 다음 토큰을 샘플링할지(`True`), 탐욕적으로 고를지(`False`) 정의합니다. 대부분의 사용 사례에서는 이 플래그를 `True`로 설정해야 합니다. 자세한 내용은 [이 가이드](generation_strategies.md)를 확인하세요. |
| `temperature` | `float` | 다음에 선택될 토큰이 얼마나 예측 불가능한지를 나타냅니다. 높은 값(`>0.8`)은 창의적인 작업에, 낮은 값(예: `<0.4`)은 "사고"가 필요한 작업에 좋습니다. `do_sample=True`가 필요합니다. |
| `num_beams` | `int` | `>1`로 설정하면 빔 서치 알고리즘을 활성화합니다. 빔 서치는 입력에 근거한 작업에 좋습니다. 자세한 내용은 [이 가이드](generation_strategies.md)를 확인하세요. |
| `repetition_penalty` | `float` | 모델이 자주 같은 말을 반복하면 `>1.0`으로 설정하세요. 값이 클수록 더 큰 페널티를 적용합니다. |
| `eos_token_id` | `list[int]` | 생성을 중지시키는 토큰입니다. 보통은 기본값이 좋지만 다른 토큰을 지정할 수 있습니다. |

## 함정

아래 절에서는 텍스트 생성 중에 발생할 수 있는 일반적인 문제와 해결 방법을 다룹니다.

### 출력 길이

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 모델의 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)에 달리 지정되어 있지 않으면 기본적으로 최대 20개의 토큰을 반환합니다. 출력 길이를 제어하려면 `max_new_tokens` 매개변수로 생성할 토큰 수를 직접 설정할 것을 강력히 권장합니다. [디코더 전용](https://hf.co/learn/nlp-course/chapter1/6?fw=pt) 모델은 생성된 토큰과 함께 초기 프롬프트를 반환합니다.

```py
model_inputs = tokenizer(["A sequence of numbers: 1, 2"], return_tensors="pt").to(model.device)
```


=== "default length"

    ```py
    generated_ids = model.generate(**model_inputs)
    tokenizer.batch_decode(generated_ids, skip_special_tokens=True)[0]
    'A sequence of numbers: 1, 2, 3, 4, 5'
    ```

=== "max_new_tokens"

    ```py
    generated_ids = model.generate(**model_inputs, max_new_tokens=50)
    tokenizer.batch_decode(generated_ids, skip_special_tokens=True)[0]
    'A sequence of numbers: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16,'
    ```


### 디코딩 전략

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)의 기본 디코딩 전략은 모델의 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)에 달리 지정되어 있지 않으면 가장 가능성이 높은 다음 토큰을 선택하는 *탐욕 탐색(greedy search)*입니다. 이 디코딩 전략은 입력에 근거한 작업(전사, 번역)에는 잘 동작하지만, 더 창의적인 사용 사례(이야기 쓰기, 채팅 애플리케이션)에는 최적이 아닙니다.

예를 들어 더 다양한 출력을 생성하려면 [다항 샘플링](generation_strategies.md#sampling) 전략을 활성화합니다. 더 많은 디코딩 전략은 [생성 전략](generation_strategies.md) 가이드를 참고하세요.

```py
model_inputs = tokenizer(["I am a cat."], return_tensors="pt").to(model.device)
```


=== "greedy search"

    ```py
    generated_ids = model.generate(**model_inputs)
    tokenizer.batch_decode(generated_ids, skip_special_tokens=True)[0]
    ```

=== "multinomial sampling"

    ```py
    generated_ids = model.generate(**model_inputs, do_sample=True)
    tokenizer.batch_decode(generated_ids, skip_special_tokens=True)[0]
    ```


### 패딩 방향

입력의 길이가 같지 않으면 패딩해야 합니다. 그러나 LLM은 패딩 토큰에서 이어서 생성하도록 학습되지 않았으므로 [`padding_side`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.padding_side) 매개변수를 입력의 왼쪽으로 설정해야 합니다. 상태 공간 모델과 하이브리드 모델에서는 오른쪽 패딩이 더 나쁩니다. 순환 상태가 뒤따르는 패딩 토큰에서도 계속 업데이트되어 캐시가 프롬프트의 끝과 더 이상 일치하지 않기 때문입니다.


=== "right pad"

    ```py
    model_inputs = tokenizer(
        ["1, 2, 3", "A, B, C, D, E"], padding=True, return_tensors="pt"
    ).to(model.device)
    generated_ids = model.generate(**model_inputs)
    tokenizer.batch_decode(generated_ids, skip_special_tokens=True)[0]
    '1, 2, 33333333333'
    ```

=== "left pad"

    ```py
    tokenizer = AutoTokenizer.from_pretrained("mistralai/Mistral-7B-v0.1", padding_side="left")
    tokenizer.pad_token = tokenizer.eos_token
    model_inputs = tokenizer(
        ["1, 2, 3", "A, B, C, D, E"], padding=True, return_tensors="pt"
    ).to(model.device)
    generated_ids = model.generate(**model_inputs)
    tokenizer.batch_decode(generated_ids, skip_special_tokens=True)[0]
    '1, 2, 3, 4, 5, 6,'
    ```


### 프롬프트 형식

일부 모델과 작업은 특정한 입력 프롬프트 형식을 기대하며, 형식이 올바르지 않으면 모델이 최적이 아닌 출력을 반환합니다. 프롬프트에 관한 자세한 내용은 [프롬프트 엔지니어링](tasks/prompting.md) 가이드에서 알아볼 수 있습니다.

예를 들어 채팅 모델은 입력으로 [채팅 템플릿](chat_templating.md)을 기대합니다. 프롬프트에는 누가 대화에 참여하고 있는지 나타내는 `role`과 `content`가 포함되어야 합니다. 프롬프트를 단일 문자열로 전달하면 모델이 기대한 출력을 항상 반환하지는 않습니다.

```py
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig

tokenizer = AutoTokenizer.from_pretrained("HuggingFaceH4/zephyr-7b-alpha")
model = AutoModelForCausalLM.from_pretrained(
    "HuggingFaceH4/zephyr-7b-alpha", device_map="auto", quantization_config=BitsAndBytesConfig(load_in_4bit=True)
)
```


=== "no format"

    ```py
    prompt = """How many cats does it take to change a light bulb? Reply as a pirate."""
    model_inputs = tokenizer([prompt], return_tensors="pt").to(model.device)
    input_length = model_inputs.input_ids.shape[1]
    generated_ids = model.generate(**model_inputs, max_new_tokens=50)
    print(tokenizer.batch_decode(generated_ids[:, input_length:], skip_special_tokens=True)[0])
    "Aye, matey! 'Tis a simple task for a cat with a keen eye and nimble paws. First, the cat will climb up the ladder, carefully avoiding the rickety rungs. Then, with"
    ```

=== "chat template"

    ```py
    messages = [
        {
            "role": "system",
            "content": "You are a friendly chatbot who always responds in the style of a pirate",
        },
        {"role": "user", "content": "How many cats does it take to change a light bulb?"},
    ]
    model_inputs = tokenizer.apply_chat_template(messages, add_generation_prompt=True, return_tensors="pt").to(model.device)
    input_length = model_inputs["input_ids"].shape[1]
    generated_ids = model.generate(**model_inputs, do_sample=True, max_new_tokens=50)
    print(tokenizer.batch_decode(generated_ids[:, input_length:], skip_special_tokens=True)[0])
    "Arr, matey! According to me beliefs, 'twas always one cat to hold the ladder and another to climb up it an’ change the light bulb, but if yer looking to save some catnip, maybe yer can
    ```


## 자료

더 구체적이고 전문적인 텍스트 생성 라이브러리는 아래를 살펴보세요.

- [Optimum](https://github.com/huggingface/optimum): 특정 하드웨어 디바이스에서 학습과 추론을 최적화하는 데 초점을 맞춘 Transformers의 확장입니다.
- [Outlines](https://github.com/dottxt-ai/outlines): 제약된 텍스트 생성(예: JSON 파일 생성)을 위한 라이브러리입니다.
- [SynCode](https://github.com/uiuc-focal-lab/syncode): 문맥 자유 문법에 따른 생성(JSON, SQL, Python)을 위한 라이브러리입니다.
- [Text Generation Inference](https://github.com/huggingface/text-generation-inference): 프로덕션에 사용할 수 있는 LLM용 서버입니다.
- [Text generation web UI](https://github.com/oobabooga/text-generation-webui): 텍스트 생성용 Gradio 웹 UI입니다.
- [logits-processor-zoo](https://github.com/NVIDIA/logits-processor-zoo): 텍스트 생성을 제어하는 추가 로짓 프로세서입니다.
