<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/generation_strategies | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 생성 전략

디코딩 전략은 모델이 다음에 생성할 토큰을 선택하는 방법을 정합니다. 디코딩 전략에는 여러 종류가 있으며, 알맞은 전략을 고르는 것은 생성되는 텍스트의 품질에 큰 영향을 미칩니다.

이 가이드는 Transformers에서 사용할 수 있는 여러 디코딩 전략과 이를 언제 어떻게 사용하는지 이해하는 데 도움을 줍니다.

## 기본 디코딩 방법

다음은 잘 확립된 디코딩 방법이며, 텍스트 생성 작업의 출발점으로 삼아야 합니다.

### 탐욕 탐색

탐욕 탐색은 기본 디코딩 전략입니다. 각 단계에서 가장 가능성이 높은 다음 토큰을 선택합니다. [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)에 지정하지 않으면 이 전략은 새 토큰을 최대 20개 생성합니다.

탐욕 탐색은 출력이 비교적 짧고 창의성이 우선이 아닌 작업에 잘 동작합니다. 그러나 긴 시퀀스를 생성할 때는 같은 말을 반복하기 시작하면서 제대로 동작하지 않습니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from accelerate import Accelerator

device = Accelerator().device

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-hf")
inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt").to(device)

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf", dtype=torch.float16).to(device)
# explicitly set to default length because Llama2 generation length is 4096
outputs = model.generate(**inputs, max_new_tokens=20)
tokenizer.batch_decode(outputs, skip_special_tokens=True)
'Hugging Face is an open-source company that provides a suite of tools and services for building, deploying, and maintaining natural language processing'
```

### 샘플링

샘플링(다항 샘플링)은 (탐욕 탐색처럼 가장 가능성이 높은 토큰을 고르는 것이 아니라) 모델의 전체 어휘에 대한 확률 분포를 바탕으로 토큰을 무작위로 선택합니다. 즉, 확률이 0이 아닌 모든 토큰이 선택될 가능성이 있습니다. 샘플링 전략은 반복을 줄이고 더 창의적이고 다양한 출력을 생성할 수 있습니다.

다항 샘플링을 활성화하려면 `do_sample=True`와 `num_beams=1`로 설정합니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from accelerate import Accelerator

device = Accelerator().device

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-hf")
inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt").to(device)

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf", dtype=torch.float16).to(device)
# explicitly set to 100 because Llama2 generation length is 4096
outputs = model.generate(**inputs, max_new_tokens=50, do_sample=True, num_beams=1)
tokenizer.batch_decode(outputs, skip_special_tokens=True)
'Hugging Face is an open-source company 🤗\nWe are open-source and believe that open-source is the best way to build technology. Our mission is to make AI accessible to everyone, and we believe that open-source is the best way to achieve that.'
```

### 빔 서치

빔 서치는 각 시간 단계에서 생성된 여러 시퀀스(빔)를 추적합니다. 일정한 단계 수가 지나면 *전체* 확률이 가장 높은 시퀀스를 선택합니다. 탐욕 탐색과 달리 이 전략은 "앞을 내다보고", 처음 토큰들의 확률이 낮더라도 전체 확률이 더 높은 시퀀스를 고를 수 있습니다. 이미지 설명이나 음성 인식처럼 입력에 근거한 작업에 가장 적합합니다. 빔 서치에 `do_sample=True`를 함께 사용해 각 단계에서 샘플링할 수도 있지만, 빔 서치는 여전히 단계 사이에 확률이 낮은 시퀀스를 탐욕적으로 제거합니다.

!!! tip

    빔 서치의 동작 방식은 [빔 서치 시각화 도구](https://huggingface.co/spaces/m-ric/beam_search_visualizer)에서 확인하세요.


빔 서치를 활성화하려면 `num_beams` 매개변수를 사용합니다(1보다 커야 하며, 그렇지 않으면 탐욕 탐색과 같음).

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from accelerate import Accelerator

device = Accelerator().device

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-hf")
inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt").to(device)

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf", dtype=torch.float16).to(device)
# explicitly set to 100 because Llama2 generation length is 4096
outputs = model.generate(**inputs, max_new_tokens=50, num_beams=2)
tokenizer.batch_decode(outputs, skip_special_tokens=True)
"['Hugging Face is an open-source company that develops and maintains the Hugging Face platform, which is a collection of tools and libraries for building and deploying natural language processing (NLP) models. Hugging Face was founded in 2018 by Thomas Wolf']"
```

## 사용자 정의 생성 메서드

사용자 정의 생성 메서드를 사용하면 다음과 같은 특수한 동작이 가능합니다.

- 확신이 없으면 모델이 계속 생각하게 하기
- 모델이 막히면 생성을 되돌리기
- 특수 토큰을 사용자 정의 로직으로 처리하기
- 특수한 KV 캐시 사용하기

사용자 정의 생성 메서드는 특정 모델 태그와 파일 구조(아래 하위 절 참고)를 갖춘 모델 저장소를 통해 사용할 수 있습니다. 이 기능은 [사용자 정의 모델링 코드](models.md#custom-models)의 확장이므로 마찬가지로 `trust_remote_code=True`를 설정해야 합니다.

모델 저장소에 사용자 정의 생성 메서드가 있다면, 시험해 보는 가장 쉬운 방법은 모델을 불러와 그것으로 생성하는 것입니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

# `transformers-community/custom_generate_example` holds a copy of `Qwen/Qwen2.5-0.5B-Instruct`, but
# with custom generation code -> calling `generate` uses the custom generation method!
tokenizer = AutoTokenizer.from_pretrained("transformers-community/custom_generate_example")
model = AutoModelForCausalLM.from_pretrained(
    "transformers-community/custom_generate_example", device_map="auto", trust_remote_code=True
)

inputs = tokenizer(["The quick brown"], return_tensors="pt").to(model.device)
# The custom generation method is a minimal greedy decoding implementation. It also prints a custom message at run time.
gen_out = model.generate(**inputs)
# you should now see its custom message, "✨ using a custom generation method ✨"
print(tokenizer.batch_decode(gen_out, skip_special_tokens=True))
'The quick brown fox jumps over a lazy dog, and the dog is a type of animal. Is'
```

사용자 정의 생성 메서드가 있는 모델 저장소에는 특별한 성질이 있습니다. [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)의 `custom_generate` 인수를 통해 **어떤** 모델에서든 그 생성 메서드를 불러올 수 있습니다. 즉, 누구나 사용자 정의 생성 메서드를 만들어 공유할 수 있고, 사용자가 추가 Python 패키지를 설치하지 않아도 모든 Transformers 모델과 함께 동작할 수 있습니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen2.5-0.5B-Instruct")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2.5-0.5B-Instruct", device_map="auto")

inputs = tokenizer(["The quick brown"], return_tensors="pt").to(model.device)
# `custom_generate` replaces the original `generate` by the custom generation method defined in
# `transformers-community/custom_generate_example`
gen_out = model.generate(**inputs, custom_generate="transformers-community/custom_generate_example", trust_remote_code=True)
print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
'The quick brown fox jumps over a lazy dog, and the dog is a type of animal. Is'
```

새 인수와 출력 타입의 차이가 있다면 무엇인지 알아보려면 사용자 정의 생성 전략이 있는 저장소의 `README.md` 파일을 읽어야 합니다. 차이가 없다면 기본 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate) 메서드처럼 동작한다고 가정할 수 있습니다.

!!! tip

    [사용자 정의 태그](https://huggingface.co/models?other=custom_generate) `custom_generate`를 검색하면 모든 사용자 정의 생성 메서드를 찾을 수 있습니다.


Hub 저장소 [transformers-community/custom_generate_example](https://huggingface.co/transformers-community/custom_generate_example)을 예로 들어 보겠습니다. `README.md`에는 프롬프트 앞에 여러 개의 패딩 토큰을 추가하는 추가 입력 인수 `left_padding`이 있다고 나와 있습니다.

```py
gen_out = model.generate(
    **inputs, custom_generate="transformers-community/custom_generate_example", trust_remote_code=True, left_padding=5
)
print(tokenizer.batch_decode(gen_out)[0])
'<|endoftext|><|endoftext|><|endoftext|><|endoftext|><|endoftext|>The quick brown fox jumps over the lazy dog.\n\nThe sentence "The quick'
```

사용자 정의 메서드에 고정된 Python 요구 사항이 있고 환경이 이를 충족하지 않으면, 누락된 요구 사항에 관한 예외가 발생합니다. 예를 들어 [transformers-community/custom_generate_bad_requirements](https://huggingface.co/transformers-community/custom_generate_bad_requirements)는 `custom_generate/requirements.txt` 파일에 충족할 수 없는 요구 사항이 정의되어 있어, 실행하려고 하면 아래 오류 메시지가 표시됩니다.

```text
ImportError: Missing requirements in your local environment for `transformers-community/custom_generate_bad_requirements`:
foo (installed: None)
bar==0.0.0 (installed: None)
torch>=99.0 (installed: 2.6.0)
```

그에 맞게 Python 요구 사항을 업데이트하면 이 오류 메시지가 사라집니다.

### 사용자 정의 생성 메서드 만들기

새 생성 메서드를 만들려면 새 [**모델**](https://huggingface.co/new) 저장소를 만들고 몇 가지 파일을 푸시해야 합니다.

1. 생성 메서드를 설계할 때 사용한 모델.
2. 사용자 정의 생성 메서드의 모든 로직이 들어 있는 `custom_generate/generate.py`.
3. 메서드를 올바르게 사용하기 위해 새 Python 요구 사항을 추가하거나 특정 버전을 고정하는 데 선택적으로 사용하는 `custom_generate/requirements.txt`.
4. `custom_generate` 태그를 추가하고 사용자 정의 메서드의 새 인수나 출력 타입 차이를 문서화하는 `README.md`.

필요한 파일을 모두 추가하면 저장소는 다음과 같은 모습이어야 합니다.

```text
your_repo/
├── README.md          # include the 'custom_generate' tag
├── config.json
├── ...
└── custom_generate/
    ├── generate.py
    └── requirements.txt
```

#### 기본 모델 추가하기

사용자 정의 생성 메서드의 출발점은 다른 것과 다를 바 없는 모델 저장소입니다. 이 저장소에 추가할 모델은 메서드를 설계할 때 사용한 모델이어야 하며, 동작하는 독립적인 모델과 generate 쌍의 일부가 됩니다. 이 저장소의 모델을 불러오면 사용자 정의 생성 메서드가 `generate`를 재정의합니다. 걱정하지 마세요. 위 절에서 설명한 것처럼 생성 메서드는 여전히 다른 모든 Transformers 모델과 함께 불러올 수 있습니다.

단순히 기존 모델을 복사하려면 다음과 같이 하면 됩니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("source/model_repo")
model = AutoModelForCausalLM.from_pretrained("source/model_repo")
tokenizer.save_pretrained("your/generation_method", push_to_hub=True)
model.save_pretrained("your/generation_method", push_to_hub=True)
```

#### generate.py

생성 메서드의 핵심입니다. `generate`라는 이름의 메서드가 *반드시* 있어야 하고, 이 메서드의 첫 번째 인수는 *반드시* `model`이어야 합니다. `model`은 모델 인스턴스이므로, [`GenerationMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin)에 정의된 것(기본 `generate` 메서드 등)을 포함해 모델의 모든 어트리뷰트와 메서드에 접근할 수 있습니다.

!!! warning

    `generate.py`는 저장소의 루트가 아니라 `custom_generate`라는 폴더에 두어야 합니다. 이 기능의 파일 경로는 하드코딩되어 있습니다.


내부적으로 기본 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate) 메서드를 `custom_generate` 인수와 함께 호출하면, 먼저 Python 요구 사항(있는 경우)을 확인하고, `generate.py`에서 사용자 정의 `generate` 메서드를 찾은 다음, 마지막으로 사용자 정의 `generate`를 호출합니다. 사용자 정의 생성을 시작하는 데 사용하는 인수(`trust_remote_code`와 `custom_generate`)를 제외하고, 받은 모든 인수와 `model`이 사용자 정의 `generate` 메서드로 전달됩니다.

즉, 아래에서 보듯이 `generate`는 원래 인수와 사용자 정의 인수를 섞어 사용할 수 있으며 출력 타입도 다를 수 있습니다.

```py
import torch

def generate(model, input_ids, generation_config=None, left_padding=None, **kwargs):
    generation_config = generation_config or model.generation_config  # default to the model generation config
    cur_length = input_ids.shape[1]
    max_length = generation_config.max_length or cur_length + generation_config.max_new_tokens

    # Example of custom argument: add `left_padding` (integer) pad tokens before the prompt
    if left_padding is not None:
        if not isinstance(left_padding, int) or left_padding < 0:
            raise ValueError(f"left_padding must be an integer larger than 0, but is {left_padding}")

        pad_token = kwargs.pop("pad_token", None) or generation_config.pad_token_id or model.config.pad_token_id
        if pad_token is None:
            raise ValueError("pad_token is not defined")
        batch_size = input_ids.shape[0]
        pad_tensor = torch.full(size=(batch_size, left_padding), fill_value=pad_token).to(input_ids.device)
        input_ids = torch.cat((pad_tensor, input_ids), dim=1)
        cur_length = input_ids.shape[1]

    # Simple greedy decoding loop
    while cur_length < max_length:
        logits = model(input_ids).logits
        next_token_logits = logits[:, -1, :]
        next_tokens = torch.argmax(next_token_logits, dim=-1)
        input_ids = torch.cat((input_ids, next_tokens[:, None]), dim=-1)
        cur_length += 1

    return input_ids
```

사용자 정의 생성 메서드가 예상대로 동작하게 하려면 아래의 권장 사항을 따르세요.

- 원래 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)의 검증 로직과 입력 준비 로직을 자유롭게 재사용하세요.
- `model`의 비공개 메서드나 어트리뷰트를 사용한다면 요구 사항에 `transformers` 버전을 고정하세요.
- 사용자가 자신의 환경에서 코드를 간단히 점검할 수 있도록 모델 검증, 입력 검증, 별도의 테스트 파일을 추가하는 것을 고려하세요.

사용자 정의 `generate` 메서드는 `custom_generate` 폴더의 코드를 상대 임포트할 수 있습니다. 예를 들어 `utils.py` 파일이 있다면 다음과 같이 임포트할 수 있습니다.

```py
from .utils import some_function
```

같은 수준의 `custom_generate` 폴더에서의 상대 임포트만 지원됩니다. 상위 폴더나 형제 폴더의 임포트는 유효하지 않습니다. `custom_generate` 인수는 `custom_generate` 구조가 있는 로컬 디렉터리와도 동작하며, 사용자 정의 생성 메서드를 개발할 때 권장하는 작업 방식입니다.

```py
gen_out = model.generate(**inputs, custom_generate="path/to/local/dir", trust_remote_code=True)
```

!!! warning

    로컬 디렉터리를 불러와도 `custom_generate/generate.py`가 실행되므로 Hub 저장소와 마찬가지로 `trust_remote_code=True`가 필요합니다. 직접 작성했거나 검토한 코드에만 `trust_remote_code=True`를 전달하세요.


#### requirements.txt

`custom_generate` 폴더 안의 `requirements.txt` 파일에 추가 Python 요구 사항을 선택적으로 지정할 수 있습니다. 실행 시 이를 확인하고 누락되어 있으면 예외가 발생해, 사용자가 환경을 그에 맞게 업데이트하도록 유도합니다.

#### README.md

모델 저장소의 루트에 있는 `README.md`는 보통 그 모델을 설명합니다. 그러나 이 저장소의 초점은 사용자 정의 생성 메서드이므로, 사용자 정의 생성 메서드를 설명하는 데 초점을 맞출 것을 강력히 권장합니다. 메서드 설명과 함께 원래 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)와의 입력 및 출력 차이도 문서화하는 것이 좋습니다. 그러면 사용자는 새로운 내용에 집중하고, 일반적인 구현 세부 사항은 Transformers 문서를 참고할 수 있습니다.

쉽게 찾을 수 있도록 저장소에 `custom_generate` 태그를 추가할 것을 강력히 권장합니다. 그러려면 `README.md` 파일의 맨 위가 아래 예와 같아야 합니다. 파일을 푸시하면 저장소에 태그가 표시됩니다!

```text
---
library_name: transformers
tags:
  - custom_generate
---

(your markdown content here)
```

권장 사항:

- [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)와의 입력 및 출력 차이를 문서화하세요.
- 빠르게 실험할 수 있도록 독립적으로 실행되는 예제를 추가하세요.
- 메서드가 특정 모델 계열에서만 잘 동작하는 등의 느슨한 요구 사항을 설명하세요.

### `generate`의 입력 준비 재사용하기

새 디코딩 루프를 추가할 때 `generate`에 있는 입력 준비(배치 확장, 어텐션 마스크, 로짓 프로세서, 중지 조건 등)를 그대로 유지하고 싶을 수 있습니다. `custom_generate`에 **콜러블**을 전달하면 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)의 전체 준비 파이프라인을 재사용하면서 디코딩 루프만 재정의할 수 있습니다.

```py
def custom_loop(model, input_ids, attention_mask, logits_processor, stopping_criteria, generation_config, **model_kwargs):
    next_tokens = input_ids
    while input_ids.shape[1] < stopping_criteria[0].max_length:
        logits = model(next_tokens, attention_mask=attention_mask, **model_kwargs).logits
        next_token_logits = logits_processor(input_ids, logits[:, -1, :])
        next_tokens = torch.argmax(next_token_logits, dim=-1)[:, None]
        input_ids = torch.cat((input_ids, next_tokens), dim=-1)
        attention_mask = torch.cat((attention_mask, torch.ones_like(next_tokens)), dim=-1)
    return input_ids

output = model.generate(
    **inputs,
    custom_generate=custom_loop,
    max_new_tokens=10,
)
```

!!! tip

    `custom_generate` 저장소를 게시한다면 `generate` 구현 자체에서 콜러블을 정의해 `model.generate()`에 전달할 수 있습니다. 이렇게 하면 Transformers에 내장된 입력 준비 로직을 활용하면서 디코딩 루프를 사용자 정의할 수 있습니다.


### 사용자 정의 생성 메서드 찾기

[사용자 정의 태그](https://huggingface.co/models?other=custom_generate) `custom_generate`를 검색하면 모든 사용자 정의 생성 메서드를 찾을 수 있습니다. 태그 외에도 두 가지 `custom_generate` 메서드 컬렉션을 관리합니다.

- [사용자 정의 생성 메서드 - 커뮤니티](https://huggingface.co/collections/transformers-community/custom-generation-methods-community-6888fb1da0efbc592d3a8ab6): 커뮤니티가 기여한 강력한 메서드 모음입니다.
- [사용자 정의 생성 메서드 - 튜토리얼](https://huggingface.co/collections/transformers-community/custom-generation-methods-tutorials-6823589657a94940ea02cfec): 이전에 `transformers`에 포함되어 있던 메서드의 참조 구현과 `custom_generate` 튜토리얼 모음입니다.

## 자료

일반적인 디코딩 전략의 동작 방식에 관한 설명은 [텍스트 생성 방법: Transformers로 언어 생성에 여러 디코딩 방법 사용하기](https://huggingface.co/blog/how-to-generate) 블로그 글을 읽어 보세요.
