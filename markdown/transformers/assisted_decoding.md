<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/assisted_decoding | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 보조 디코딩

보조 디코딩은 주 모델이 토큰을 확정하기 전에 보조 수단이 후보 토큰을 제안하게 해 텍스트 생성 속도를 높입니다. 주 모델은 한 번의 순전파로 후보 토큰을 검증합니다. 보조 수단은 빠르고 비용이 적으며, 비용이 더 큰 주 모델의 순전파 수십 번을 대체할 수 있습니다.

이 가이드에서는 Transformers의 보조 디코딩 방법을 다룹니다.

## 추측 디코딩

[추측 디코딩](https://hf.co/papers/2211.17192)은 더 작은 보조 모델로 후보 토큰의 초안을 만듭니다. 주 모델은 이 토큰을 한 번에 확인합니다. 검증된 토큰은 최종 출력에 들어가고, 거부된 토큰이 있으면 표준 샘플링을 수행합니다. 주 모델이 비용이 큰 순전파를 더 적게 실행하므로 생성이 빨라집니다.

이 방법은 보조 모델이 주 모델보다 훨씬 작고 같은 토크나이저를 사용할 때 가장 잘 동작합니다. 추측 디코딩은 탐욕 탐색과 샘플링을 지원하지만 배치 입력은 지원하지 않습니다.

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 `assistant_model`을 전달합니다. 토큰 검증이 실패했을 때 다시 샘플링하려면 `do_sample=True`로 설정합니다.

!!! tip

    주 모델의 검증 단계를 [torch.compile](perf_torch_compile.md)로 실행하려면 `cache_implementation="static"`을 전달합니다([KV 캐시](kv_cache.md#fixed-size-cache) 참고). 보조 모델은 라운드마다 초안 길이가 달라지므로 계속 즉시(eager) 실행됩니다.


=== "greedy search"

    ```py
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer

    tokenizer = AutoTokenizer.from_pretrained("HuggingFaceTB/SmolLM-1.7B")
    model = AutoModelForCausalLM.from_pretrained("HuggingFaceTB/SmolLM-1.7B", dtype="auto")
    assistant_model = AutoModelForCausalLM.from_pretrained("HuggingFaceTB/SmolLM-135M", dtype="auto")
    inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt")

    outputs = model.generate(**inputs, assistant_model=assistant_model)
    tokenizer.batch_decode(outputs, skip_special_tokens=True)
    'Hugging Face is an open-source company that provides a platform for developers to build and deploy machine'
    ```

    `assistant_model` 인수는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline) API에서도 사용할 수 있습니다.

    ```python
    import torch
    from transformers import pipeline

    pipeline = pipeline(
        "text-generation",
        model="meta-llama/Llama-3.1-8B",
        assistant_model="meta-llama/Llama-3.2-1B",
        dtype="auto"
    )
    pipeline("Hugging Face is an open-source company, ", max_new_tokens=50, do_sample=False)
    ```

=== "sampling"

    무작위성을 제어하려면 `temperature`를 설정합니다. 온도가 낮을수록 지연 시간이 개선되는 경우가 많습니다.

    ```py
    from transformers import AutoModelForCausalLM, AutoTokenizer

    tokenizer = AutoTokenizer.from_pretrained("HuggingFaceTB/SmolLM-1.7B")
    model = AutoModelForCausalLM.from_pretrained("HuggingFaceTB/SmolLM-1.7B", dtype="auto")
    assistant_model = AutoModelForCausalLM.from_pretrained("HuggingFaceTB/SmolLM-135M", dtype="auto")
    inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt")

    outputs = model.generate(**inputs, assistant_model=assistant_model, do_sample=True, temperature=0.5)
    tokenizer.batch_decode(outputs, skip_special_tokens=True)
    'Hugging Face is an open-source company that is dedicated to creating a better world through technology.'
    ```


## 프롬프트 조회 디코딩

프롬프트 조회 디코딩에는 보조 모델이 필요하지 않습니다. 프롬프트에서 겹치는 n-그램을 찾아 후보 토큰을 제안합니다. 일치하는 항목이 없으면 일반적인 자기회귀 디코딩으로 대체됩니다. 후보 토큰이 원문의 지역적 패턴을 그대로 따르는 경우가 많으므로 요약과 번역처럼 입력에 근거한 작업에 적합합니다.

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 `prompt_lookup_num_tokens`를 전달합니다. 이 값은 알고리즘이 반복되는 패턴을 감지했을 때 프롬프트의 앞부분에서 복사하려고 시도할 토큰 수를 설정합니다.


=== "greedy decoding"

    ```py
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer

    tokenizer = AutoTokenizer.from_pretrained("HuggingFaceTB/SmolLM-1.7B")
    model = AutoModelForCausalLM.from_pretrained("HuggingFaceTB/SmolLM-1.7B", dtype="auto")
    inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt")

    outputs = model.generate(**inputs, prompt_lookup_num_tokens=5)
    tokenizer.batch_decode(outputs, skip_special_tokens=True)
    'Hugging Face is an open-source company that provides a platform for developers to build and deploy machine learning models. It offers a variety of tools'
    ```

=== "sampling"

    ```py
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer

    tokenizer = AutoTokenizer.from_pretrained("HuggingFaceTB/SmolLM-1.7B")
    model = AutoModelForCausalLM.from_pretrained("HuggingFaceTB/SmolLM-1.7B", dtype="auto")
    inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt")

    outputs = model.generate(**inputs, prompt_lookup_num_tokens=5, do_sample=True, temperature=0.5)
    tokenizer.batch_decode(outputs, skip_special_tokens=True)
    'Hugging Face is an open-source company that provides a platform for developers to build and deploy machine learning models. It offers a variety of tools'
    ```


## 자기 추측 디코딩

자기 추측 디코딩은 모델의 중간 레이어를 보조 수단으로 사용해 후보 토큰을 제안합니다. 제안이 일치하면 모델이 일찍 종료하고, 나머지 레이어가 토큰을 검증하거나 수정합니다.

모두 하나의 모델이므로 가중치와 캐시를 공유해 추가 메모리 오버헤드 없이 속도가 빨라집니다. 이 기법은 중간 레이어의 조기 종료 로짓을 지원하도록 학습된 모델에서만 동작합니다.

종료 레이어를 설정하려면 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 `assistant_early_exit`을 전달합니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("facebook/layerskip-llama3.2-1B")
model = AutoModelForCausalLM.from_pretrained("facebook/layerskip-llama3.2-1B", dtype="auto")
inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt")

outputs = model.generate(**inputs, assistant_early_exit=4, do_sample=False, max_new_tokens=20)
tokenizer.batch_decode(outputs, skip_special_tokens=True)
```

## 다중 토큰 예측(MTP) 레이어

다중 토큰 예측(MTP) 레이어는 주 모델 자체의 체크포인트에 있는 추가 예측 레이어로 후보 토큰의 초안을 만듭니다. MTP 레이어는 주 모델의 임베딩과 출력 헤드를 재사용합니다. 각 MTP 레이어가 토큰 하나의 초안을 만들므로 단계별 후보 수는 체크포인트의 MTP 레이어 수와 같습니다. 주 모델은 한 번의 순전파로 초안을 검증합니다.

MTP는 [DeepSeek-V3](https://huggingface.co/deepseek-ai/DeepSeek-V3)와 [GLM-4.5](https://huggingface.co/zai-org/GLM-4.5)처럼 MTP 레이어와 함께 학습된 체크포인트에서만 동작합니다. 이런 체크포인트에는 MTP 가중치가 들어 있고 설정에 `num_mtp_layers`가 지정되어 있으며, `config.json`에는 `num_nextn_predict_layers`로 표시됩니다.

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 `use_mtp=True`를 전달합니다. 모델에 MTP 레이어가 없으면 오류가 발생합니다. 추측 디코딩과 마찬가지로 MTP는 탐욕 탐색과 샘플링을 지원하지만 배치 입력은 지원하지 않습니다.

여기서 MTP는 DeepSeek-V3와 GLM-4.5처럼 대상 체크포인트에 포함된 예측 레이어를 가리킵니다. Gemma 4는 MTP 디코딩에 별도의 보조 체크포인트를 사용합니다. 이 체크포인트는 `assistant_model`로 전달하세요([다중 토큰 예측 드래프터](#multi-token-prediction-drafter) 참고).

`text-generation` 파이프라인과 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 모두 `use_mtp=True`를 받습니다.

```py
from transformers import pipeline

pipe = pipeline(
    "text-generation",
    model="zai-org/GLM-4.5-Air",
    device_map="auto",
)

outputs = pipe(
    "Hugging Face is an open-source company",
    use_mtp=True,
    do_sample=False,
    max_new_tokens=50,
    add_special_tokens=True,
    return_full_text=True,
)

[output["generated_text"] for output in outputs]
```

또는 다음과 같이 추론할 수 있습니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("zai-org/GLM-4.5-Air")
model = AutoModelForCausalLM.from_pretrained("zai-org/GLM-4.5-Air", device_map="auto")
inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt").to(model.device)

outputs = model.generate(**inputs, use_mtp=True, do_sample=False, max_new_tokens=50)
tokenizer.batch_decode(outputs, skip_special_tokens=True)
```

## 다중 토큰 예측 드래프터

MTP 드래프터는 별도의 체크포인트에서 불러오는 가벼운 보조 모델입니다. 대상 모델이 검증할 후보 토큰을 제안합니다. 드래프터는 대상 모델의 입력 임베딩을 사용하고 대상 모델의 KV 캐시에 어텐션을 적용합니다. 대상 모델의 은닉 상태에서 시작해 자기회귀 방식으로 토큰의 초안을 만듭니다. 다음 토큰마다 투영된 은닉 상태를 드래프터에 다시 입력합니다. 추측 디코딩에서처럼 대상 모델이 한 번의 순전파로 초안 토큰을 검증합니다.

대상 체크포인트의 일부이며 출력 헤드를 공유하는 MTP 레이어와 달리, MTP 드래프터는 별도의 보조 모델입니다. 대상 모델의 입력 임베딩과 KV 캐시를 사용해 토큰을 제안합니다.


```py
from transformers import AutoProcessor, AutoModelForCausalLM

processor = AutoProcessor.from_pretrained("google/gemma-4-E4B-it")
target_model = AutoModelForCausalLM.from_pretrained(
    "google/gemma-4-E4B-it",
    dtype="auto",
    device_map="auto",

)

assistant_model = AutoModelForCausalLM.from_pretrained(
    "google/gemma-4-E4B-it-assistant",
    dtype="auto",
    device_map="auto",
)

messages = [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Write a short joke about saving RAM."},
]

inputs = processor.apply_chat_template(
    messages,
    tokenize=True,
    return_dict=True,
    return_tensors="pt",
    add_generation_prompt=True,
    enable_thinking=False
).to(target_model.device)
input_len = inputs["input_ids"].shape[-1]

outputs = target_model.generate(
    **inputs,
    assistant_model=assistant_model,
    max_new_tokens=256,
)
response = processor.decode(outputs[0][input_len:], skip_special_tokens=False)

processor.parse_response(response)
```

## 범용 보조 디코딩

범용 보조 디코딩(UAD)은 주 모델과 보조 모델의 토크나이저가 다르더라도 추측 디코딩을 가능하게 합니다. 어떤 작은 보조 모델이든 주 모델과 짝지을 수 있습니다. 후보 토큰을 다시 인코딩하고, 이어지는 내용이 정렬된 상태로 유지되도록 알고리즘이 최장 공통 부분 수열을 계산합니다.

UAD를 활성화하려면 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 `tokenizer`, `assistant_tokenizer`, `assistant_model`을 전달합니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

assistant_tokenizer = AutoTokenizer.from_pretrained("double7/vicuna-68m")
tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-9b")
model = AutoModelForCausalLM.from_pretrained("google/gemma-2-9b", dtype="auto")
assistant_model = AutoModelForCausalLM.from_pretrained("double7/vicuna-68m", dtype="auto")
inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt")

outputs = model.generate(**inputs, assistant_model=assistant_model, tokenizer=tokenizer, assistant_tokenizer=assistant_tokenizer)
tokenizer.batch_decode(outputs, skip_special_tokens=True)
'Hugging Face is an open-source company that is dedicated to creating a better world through technology.'
```

### 정적 앙상블 검증

표준 추측 디코딩은 *무손실*이며, 출력 분포가 대상 모델과 정확히 일치함을 보장합니다. [정적 앙상블 검증](https://arxiv.org/abs/2604.07622)은 대상 분포와 초안 분포의 혼합을 기준으로 검증해 이 조건을 완화합니다. 수락률이 높아져 추론이 빨라지는 대신, 출력 분포는 정확한 대상 분포가 아니라 혼합 분포가 됩니다. 권장하는 시작 값은 `0.7`입니다.

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("HuggingFaceTB/SmolLM-1.7B")
model = AutoModelForCausalLM.from_pretrained("HuggingFaceTB/SmolLM-1.7B", dtype="auto")
assistant_model = AutoModelForCausalLM.from_pretrained("HuggingFaceTB/SmolLM-135M", dtype="auto")
inputs = tokenizer("Hugging Face is an open-source company", return_tensors="pt")

outputs = model.generate(**inputs, assistant_model=assistant_model, assistant_ensemble_weight=0.7, do_sample=True)
tokenizer.batch_decode(outputs, skip_special_tokens=True)
```

여기에는 보조 모델의 후보 로짓이 필요하며, 프롬프트 조회 디코딩에서는 지원되지 않습니다.

## 자료

- 텍스트 생성 지연 시간과 보조 생성에 관한 더 자세한 배경은 [Assisted Generation: a new direction toward low-latency text generation](https://huggingface.co/blog/assisted-generation) 블로그 글을 읽어 보세요.
