<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/kv_cache | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 캐시 전략

키-값(KV) 벡터는 어텐션 점수를 계산하는 데 사용됩니다. 자기회귀 모델은 한 번에 토큰 하나를 예측하므로 KV 점수를 *매번* 계산합니다. 각 예측은 이전 토큰에 의존하므로 모델이 매번 같은 계산을 수행하게 됩니다.

KV *캐시*는 이 계산을 저장해 다시 계산하지 않고 재사용할 수 있게 합니다. 효율적인 캐싱은 계산 시간을 줄이고 응답 속도를 높이므로 모델 성능 최적화에 매우 중요합니다. 캐시의 동작 방식에 관한 더 자세한 설명은 [캐싱](cache_explanation.md) 문서를 참고하세요.

Transformers는 서로 다른 캐싱 메커니즘을 구현하는 여러 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 클래스를 제공합니다. 일부 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 클래스는 메모리를 절약하도록 최적화되어 있고, 다른 클래스는 생성 속도를 극대화하도록 설계되어 있습니다. 아래 표에서 캐시 유형을 비교하고 사용 사례에 가장 적합한 캐시를 선택하세요.

| 캐시 유형 | 슬라이딩 레이어 지원 | 오프로딩 지원 | torch.compile() 지원 | 예상 메모리 사용량 |
|---|---|---|---|---|
| 동적 캐시 | 예 | 예 | 아니요 | 중간 |
| 정적 캐시 | 예 | 예 | 예 | 높음 |
| 양자화된 캐시 | 아니요 | 아니요 | 아니요 | 낮음 |

이 가이드에서는 여러 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 클래스를 소개하고 생성에 사용하는 방법을 보여 줍니다.

## 기본 캐시

[`DynamicCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.DynamicCache)는 모든 모델의 기본 캐시 클래스입니다. 생성이 진행되면서 늘어나는 키와 값을 저장할 수 있도록 캐시 크기가 동적으로 커집니다.

슬라이딩 윈도 어텐션(Mistral, Gemma2 등)이나 청크 어텐션(Llama4)을 사용하는 모델에서는 이런 유형의 어텐션을 사용하는 레이어가 최대 크기(슬라이딩 윈도 또는 청크 크기)에 도달하면 캐시가 더 커지지 않습니다.

캐시를 비활성화하려면 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에서 `use_cache=False`로 설정합니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf", dtype=torch.float16, device_map="auto")
inputs = tokenizer("I like rock music because", return_tensors="pt").to(model.device)

model.generate(**inputs, do_sample=False, max_new_tokens=20, use_cache=False)
```

캐시 클래스를 호출 전에 먼저 초기화해 모델의 [`cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.generation.GenerateDecoderOnlyOutput.cache) 매개변수에 전달할 수도 있습니다. 더 세밀하게 제어하거나 컨텍스트 캐싱 같은 고급 용도로 사용할 때 유용합니다.

대부분의 경우 [`cache_implementation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig.cache_implementation) 매개변수에서 캐시 전략을 정의하는 편이 더 쉽습니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, DynamicCache

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf", dtype=torch.float16, device_map="auto")
inputs = tokenizer("I like rock music because", return_tensors="pt").to(model.device)

cache = DynamicCache(config=model.config)
out = model.generate(**inputs, do_sample=False, max_new_tokens=20, cache=cache)
```

## 고정 크기 캐시

기본 [`DynamicCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.DynamicCache)는 캐시 크기가 고정되어 있지 않으므로 대부분의 JIT(just-in-time) 최적화를 활용할 수 없습니다. JIT 최적화를 사용하면 메모리를 더 사용하는 대신 지연 시간을 최소화할 수 있습니다. 다음 캐시 유형은 모두 생성 속도를 높이는 [torch.compile](perf_torch_compile.md) 같은 JIT 최적화와 호환됩니다.

고정 크기 캐시([`StaticCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.StaticCache))는 kv 쌍을 위해 특정한 최대 캐시 크기를 미리 할당합니다. 캐시를 수정하지 않고 최대 캐시 크기까지 생성할 수 있습니다. 그러나 키/값 상태의 크기가 고정되어 있으면(보통 큼) 생성하는 동안 어텐션에 참여하지 않아야 할 많은 토큰이 실제로 마스킹됩니다. 따라서 이 방법을 사용하면 디코딩 단계를 쉽게 `compile`할 수 있지만 어텐션 계산에서 토큰이 낭비됩니다. 모든 일이 그렇듯 절충이 필요합니다. 길이가 대체로 같은 여러 시퀀스를 생성한다면 매우 좋지만, 예를 들어 아주 긴 시퀀스 1개와 나머지 짧은 시퀀스들이 있다면 (고정 캐시 크기가 커서 짧은 시퀀스에서 많이 낭비되므로) 최적이 아닐 수 있습니다. 사용한다면 그 영향을 반드시 이해하세요!

[`DynamicCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.DynamicCache)와 마찬가지로 슬라이딩 윈도 어텐션(Mistral, Gemma2 등)이나 청크 어텐션(Llama4)을 사용하는 모델에서는, 지정한 최대 길이가 더 크더라도 이런 유형의 어텐션을 사용하는 레이어의 캐시가 슬라이딩 윈도/청크 크기보다 커지지 않습니다.

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에서 `cache_implementation="static"`으로 설정해 [`StaticCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.StaticCache)를 활성화할 수 있습니다. 그러면 탐욕, 샘플링, [보조](assisted_decoding.md) 디코딩 전략에서 디코딩 단계의 자동 `compilation`도 켜집니다.

보조 디코딩에서는 거부된 초안 토큰을 제자리에서 되돌려야 하므로 정적 캐시가 일부 레이어 유형 클래스에서만 지원됩니다. 이 방식은 캐시에서 제거된 상태가 없을 때만 동작합니다. 예를 들어 슬라이딩 윈도 레이어는 처리한 토큰 수가 윈도보다 작을 때만 사용할 수 있습니다. 그렇지 않으면 오래된 토큰이 캐시에서 제거되기 시작하고, 크기가 정적이어야 하므로 슬라이딩 윈도 레이어가 있는 [`DynamicCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.DynamicCache)에서처럼 추가 상태를 메모리에 잠시 보관할 수 없기 때문입니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf", dtype=torch.float16, device_map="auto")
inputs = tokenizer("Hello, my name is", return_tensors="pt").to(model.device)

out = model.generate(**inputs, do_sample=False, max_new_tokens=20, cache_implementation="static")
tokenizer.batch_decode(out, skip_special_tokens=True)[0]
"Hello, my name is [Your Name], and I am a [Your Profession] with [Number of Years] of"
```

## 생성 텐서를 CPU에 두기

Neuron과 TPU 같은 컴파일러 백엔드는 모델을 고정된 계산 그래프로 추적합니다. 생성 루프는 단계마다 토큰 하나씩 커지는 텐서(출력 시퀀스, `attention_mask`, `position_ids`)를 유지합니다. 가속기에서 이 텐서의 형상이 바뀔 때마다 컴파일러가 그래프를 다시 추적하므로 생성이 느려집니다.

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 각 `forward` 호출 직전에 `forward`가 사용하는 텐서만 모델 디바이스로 옮깁니다. 출력은 입력의 디바이스에 맞게 다시 옮겨집니다. 입력을 CPU에서 전달하면 루프에서 커지는 텐서의 관리를 가속기 밖에서 수행합니다. 컴파일된 그래프가 안정적으로 유지되고, 출력이 입력 디바이스를 따르므로 생성된 출력은 CPU에 남습니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", device_map="auto")

# leave the inputs on CPU instead of calling .to(model.device).
inputs = tokenizer("The French Bread Law states", return_tensors="pt")

# generate runs forward on the model device but returns the output on the input_ids device.
output = model.generate(**inputs, do_sample=False, max_new_tokens=20)
print(output.device)
cpu
```

## 캐시 오프로딩

KV 캐시는 메모리의 상당 부분을 차지할 수 있으며, 긴 컨텍스트를 생성할 때 [병목](https://hf.co/blog/llama31#inference-memory-requirements)이 될 수 있습니다. 메모리 효율적인 캐시는 속도를 포기하는 대신 메모리 사용량을 줄이는 데 초점을 둡니다. 이는 대규모 언어 모델(LLM)을 사용하거나 하드웨어의 메모리가 제한적일 때 특히 중요합니다.

캐시를 오프로딩하면 한 레이어를 제외한 모델 레이어의 KV 캐시를 CPU로 옮겨 GPU 메모리를 절약합니다. 모델의 `forward`가 레이어를 차례로 처리하는 동안 현재 레이어의 캐시만 GPU에 유지됩니다. 다음 레이어의 캐시를 비동기로 미리 가져오고, 어텐션 계산이 끝나면 현재 레이어의 캐시를 CPU로 되돌려 보냅니다.

GPU가 작고 메모리 부족(OOM) 오류가 발생한다면 오프로딩을 고려해 보세요.

!!! warning

    모델과 생성 옵션(컨텍스트 크기, 생성된 토큰 수, 빔 수 등)에 따라, 캐시를 모두 디바이스에 두는 것에 비해 생성 처리량이 약간 떨어질 수 있습니다. 키/값 상태를 주고받는 데 작업이 필요하기 때문입니다.


오프로딩은 [`DynamicCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.DynamicCache)와 [`StaticCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.StaticCache) 모두에서 사용할 수 있습니다. [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)나 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에서 동적 버전은 `cache_implementation="offloaded"`로, 정적 버전은 `cache_implementation="offloaded_static"`으로 설정해 활성화합니다.
또한 `offloading=True` 옵션으로 직접 [`DynamicCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.DynamicCache)나 [`StaticCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.StaticCache)를 인스턴스화해 `generate`나 모델의 `forward`에 전달할 수도 있습니다(예를 들어 동적 캐시는 `cache=DynamicCache(config=model.config, offloading=True)`).

위에서 언급한 두 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 클래스를 직접 인스턴스화할 때는 `offload_only_non_sliding`이라는 추가 옵션이 있습니다. 이 추가 인수는 슬라이딩 윈도/청크 어텐션을 사용하는 레이어(있는 경우)도 오프로딩할지 결정합니다. 이런 레이어는 보통 짧고 오프로딩하면 속도가 느려질 수 있으므로 오프로딩하지 않는 편이 나을 수 있습니다. 이 옵션의 기본값은 [`DynamicCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.DynamicCache)에서 `False`, [`StaticCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.StaticCache)에서 `True`입니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

ckpt = "microsoft/Phi-3-mini-4k-instruct"
tokenizer = AutoTokenizer.from_pretrained(ckpt)
model = AutoModelForCausalLM.from_pretrained(ckpt, dtype=torch.float16, device_map="auto")
inputs = tokenizer("Fun fact: The shortest", return_tensors="pt").to(model.device)

out = model.generate(**inputs, do_sample=False, max_new_tokens=23, cache_implementation="offloaded")
print(tokenizer.batch_decode(out, skip_special_tokens=True)[0])
Fun fact: The shortest war in history was between Britain and Zanzibar on August 27, 1896.
```

아래 예제는 메모리가 부족할 때 오프로딩된 캐시로 대체하는 방법을 보여 줍니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM
from accelerate import Accelerator

def resilient_generate(model, *args, **kwargs):
    oom = False
    device = Accelerator().device
    torch_device_module = getattr(torch, device, torch.cuda)
    try:
        return model.generate(*args, **kwargs)
    except torch.OutOfMemoryError as e:
        print(e)
        print("retrying with cache_implementation='offloaded'")
        oom = True
    if oom:
        torch_device_module.empty_cache()
        kwargs["cache_implementation"] = "offloaded"
        return model.generate(*args, **kwargs)

ckpt = "microsoft/Phi-3-mini-4k-instruct"
tokenizer = AutoTokenizer.from_pretrained(ckpt)
model = AutoModelForCausalLM.from_pretrained(ckpt, dtype=torch.float16, device_map="auto")
prompt = ["okay "*1000 + "Fun fact: The most"]
inputs = tokenizer(prompt, return_tensors="pt").to(model.device)
beams = { "num_beams": 40, "num_return_sequences": 20, "max_new_tokens": 23, "early_stopping": True, }
out = resilient_generate(model, **inputs, **beams)
responses = tokenizer.batch_decode(out[:,-28:], skip_special_tokens=True)
```

## 양자화된 캐시

[`QuantizedCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.QuantizedCache)는 KV 값을 더 낮은 정밀도로 양자화해 메모리 요구량을 줄입니다. [`QuantizedCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.QuantizedCache)는 현재 세 가지 양자화 백엔드를 지원합니다.

- `hqq`는 int1, int2, int3, int4, int8 데이터 타입을 지원합니다.
- `quanto`는 int2와 int4 데이터 타입을 지원합니다. 기본 양자화 백엔드입니다.
- `fp8`은 KV 값을 8비트 부동소수점(`float8_e4m3fn`)으로 저장합니다. 추가 의존성이 필요 없고 그룹별이 아니라 텐서별로 양자화하므로 `nbits`, `axis_key`, `axis_value`, `q_group_size`, `residual_length`를 거부합니다.

!!! warning

    컨텍스트 길이가 짧고 캐시 양자화를 활성화하지 않아도 생성에 쓸 GPU 메모리가 충분하다면 캐시 양자화가 지연 시간에 해로울 수 있습니다. 메모리 효율과 지연 시간 사이의 균형을 찾아보세요.


[`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)에서 `cache_implementation="quantized"`로 설정해 [`QuantizedCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.QuantizedCache)를 활성화합니다. 양자화 백엔드와 추가 양자화 매개변수는 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 전달하는 `cache_config` 딕셔너리에 지정합니다. 메모리가 부족하지 않다면 이 추가 매개변수에는 기본값을 사용하는 것이 좋습니다. 메모리가 부족하다면 잔여 길이(residual length)를 줄이는 것을 고려하세요.

`hqq` 백엔드에서는 `axis_key`와 `axis_value` 매개변수를 `1`로 설정하는 것을 권장합니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf", dtype=torch.float16, device_map="auto")
inputs = tokenizer("I like rock music because", return_tensors="pt").to(model.device)

out = model.generate(
    **inputs,
    do_sample=False,
    max_new_tokens=20,
    cache_implementation="quantized",
    cache_config={
        "nbits": 4,
        "backend": "hqq",
        "axis_key": 1,
        "axis_value": 1
    }
)
print(tokenizer.batch_decode(out, skip_special_tokens=True)[0])
I like rock music because it's loud and energetic. It's a great way to express myself and rel
```

`quanto` 백엔드에서는 `axis_key`와 `axis_value` 매개변수를 `0`으로 설정하는 것을 권장합니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf", dtype=torch.float16, device_map="auto")
inputs = tokenizer("I like rock music because", return_tensors="pt").to(model.device)

out = model.generate(
    **inputs,
    do_sample=False,
    max_new_tokens=20,
    cache_implementation="quantized",
    cache_config={
        "nbits": 4,
        "backend": "quanto",
        "axis_key": 0,
        "axis_value": 0
    }
)
print(tokenizer.batch_decode(out, skip_special_tokens=True)[0])
I like rock music because it's loud and energetic. It's a great way to express myself and rel
```

`fp8` 백엔드는 추가 매개변수를 받지 않으며, 그룹별 매개변수를 받으면 예외가 발생합니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-4B-Instruct-2507")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-4B-Instruct-2507", dtype=torch.float16, device_map="auto")
inputs = tokenizer("I like rock music because", return_tensors="pt").to(model.device)

out = model.generate(**inputs, do_sample=False, max_new_tokens=20, cache_implementation="quantized", cache_config={"backend": "fp8"})
print(tokenizer.batch_decode(out, skip_special_tokens=True)[0])
I like rock music because it is powerful and emotional. I also like classical music because it is elegant and sophisticated. I enjoy
```

## 인코더-디코더 캐시

[`EncoderDecoderCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.EncoderDecoderCache)는 인코더-디코더 모델용으로 설계되었습니다. 셀프 어텐션과 크로스 어텐션 캐시를 모두 관리해 이전 kv 쌍을 저장하고 가져올 수 있게 합니다. 인코더와 디코더에 서로 다른 캐시 유형을 개별적으로 설정할 수 있습니다.

이 캐시 유형에는 설정이 필요 없습니다. 위에서 설명한 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 2개를 감싼 단순한 래퍼이며, 모델이 각 캐시를 독립적으로 직접 사용합니다.

## 모델별 캐시

일부 모델에는 다른 캐시 클래스와 호환되지 않는, 과거 kv 쌍이나 상태를 저장하는 고유한 방식이 있습니다.

[Mamba](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/mamba) 같은 Mamba 모델에는 어텐션 메커니즘이나 kv 상태가 없으므로 특정한 캐시가 필요합니다. 따라서 위의 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 클래스와 호환되지 않습니다.

## 반복 생성

캐시는 모델과 주고받으며 상호작용하는 반복 생성 환경(챗봇)에서도 동작합니다. 일반적인 생성과 마찬가지로, 캐시를 사용한 반복 생성은 단계마다 전체 컨텍스트를 다시 계산하지 않고 진행 중인 대화를 효율적으로 처리할 수 있게 합니다.

캐시를 사용한 반복 생성에서는 먼저 빈 캐시 클래스를 초기화한 다음 새 프롬프트를 입력합니다. 대화 기록은 [채팅 템플릿](chat_templating.md)으로 추적하세요.

다음 예제는 [Llama-2-7b-chat-hf](https://huggingface.co/meta-llama/Llama-2-7b-chat-hf)를 사용합니다. 다른 채팅 모델을 사용한다면 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.apply_chat_template)이 메시지를 다르게 처리할 수 있습니다. Jinja 템플릿이 작성된 방식에 따라 중요한 토큰이 잘릴 수 있습니다. 멀티모달 채팅 모델에서 이미지나 오디오를 처리하는 방법은 [캐시를 사용한 반복 채팅](tasks/image_text_to_text.md#iterative-chatting-with-cache) 가이드를 참고하세요.

예를 들어 일부 모델은 추론 중에 특수 토큰 `<think> ... </think>`를 사용합니다. 이 토큰은 다시 인코딩할 때 사라져 인덱싱 문제를 일으킬 수 있습니다. 안정적으로 유지하려면 완성 결과에서 추가 토큰을 직접 제거하거나 조정해야 할 수 있습니다.

```py
import torch
from transformers import AutoTokenizer,AutoModelForCausalLM, DynamicCache, StaticCache

model_id = "meta-llama/Llama-2-7b-chat-hf"
model = AutoModelForCausalLM.from_pretrained(model_id, dtype=torch.bfloat16, device_map='auto')
tokenizer = AutoTokenizer.from_pretrained(model_id)

user_prompts = ["Hello, what's your name?", "Btw, yesterday I was on a rock concert."]

cache = DynamicCache(config=model.config)

messages = []
for prompt in user_prompts:
    messages.append({"role": "user", "content": prompt})
    inputs = tokenizer.apply_chat_template(messages, add_generation_prompt=True, return_tensors="pt", return_dict=True).to(model.device)
    input_length = inputs["input_ids"].shape[1]
    outputs = model.generate(**inputs, do_sample=False, max_new_tokens=256, cache=cache)
    completion = tokenizer.decode(outputs[0, input_length: ], skip_special_tokens=True)
    messages.append({"role": "assistant", "content": completion})
```

## 캐시 자르기

반복 생성 중에 후보 이어쓰기가 거부된 경우처럼 캐시에서 토큰을 되돌리려면 [`crop`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache.crop)을 사용합니다. 제거할 토큰 수를 음의 정수로 전달하세요.

```py
# Remove the last three tokens from the cache.
cache.crop(-3)
```

슬라이딩 윈도 레이어와 선형 어텐션 레이어는 진행하면서 과거 상태를 버리므로 기본적으로 되돌릴 것이 없습니다. 이 레이어들이 상태를 보관하게 하려면 순전파 전에 [`activate_past_recording`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache.activate_past_recording)을 호출하세요. 호출하지 않으면 슬라이딩 윈도 레이어에서는 윈도가 가득 찬 후에, 선형 어텐션 레이어에서는 즉시 `crop`에서 `RuntimeError`가 발생합니다.

```py
# Enable this before the forward pass if you need to roll back tokens.
cache.activate_past_recording()
```

`crop(0)`은 캐시를 비우지 않습니다. 캐시된 시퀀스에서 토큰을 제거하지 않으며, 전체 어텐션 레이어에서는 아무 동작도 하지 않습니다. 슬라이딩 윈도 레이어와 선형 어텐션 레이어에서는 다음 모델 호출이 사용하지 않을 캐시된 정보를 버릴 수 있습니다. 그러면 토큰을 되돌리지 않고 메모리 사용량이 줄어듭니다.

```
                    cached positions
                    ┌───┬───┬───┬───┬───┬───┐
before crop(-3)     │ 0 │ 1 │ 2 │ 3 │ 4 │ 5 │
                    └───┴───┴───┴───┴───┴───┘
                                ╰─────┬─────╯
                                 rolled back

after crop(-3)
                    ┌───┬───┬───┐
full attention      │ 0 │ 1 │ 2 │    keeps the whole prefix
                    └───┴───┴───┘
                            ┌───┐
sliding_window=2            │ 2 │    keeps sliding_window - 1
                            └───┘
```

이제 두 레이어 모두 시퀀스 길이를 3으로 보고하며, 생성은 위치 3에서 재개됩니다.

`0`을 전달하면 시퀀스에서 토큰이 제거되지 않습니다. 전체 어텐션 레이어에서는 아무 동작도 하지 않지만, 슬라이딩 윈도 레이어와 선형 어텐션 레이어에서는 다음 순전파가 읽지 않을 기록된 상태를 여전히 버리므로, 아무것도 되돌리지 않고 메모리를 확보합니다.

## 캐시 미리 채우기(프리픽스 캐싱)

상황에 따라 특정 프리픽스 프롬프트의 kv 쌍으로 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache)를 채우고 이를 재사용해 서로 다른 시퀀스를 생성하고 싶을 수 있습니다.

아래 예제는 [`StaticCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.StaticCache)를 초기화한 다음 초기 프롬프트를 캐시합니다. 이제 미리 채운 프롬프트에서 여러 시퀀스를 생성할 수 있습니다.

```py
import copy
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, DynamicCache, StaticCache

model_id = "meta-llama/Llama-2-7b-chat-hf"
model = AutoModelForCausalLM.from_pretrained(model_id, dtype=torch.bfloat16, device_map={"": 0})
tokenizer = AutoTokenizer.from_pretrained(model_id)

# Init StaticCache with big enough max-length (1024 tokens for the below example)
# You can also init a DynamicCache, if that suits you better
prompt_cache = StaticCache(config=model.config, max_cache_len=1024)

INITIAL_PROMPT = "You are a helpful assistant. "
inputs_initial_prompt = tokenizer(INITIAL_PROMPT, return_tensors="pt").to(model.device.type)
# This is the common prompt cached, we need to run forward without grad to be able to copy
with torch.no_grad():
     prompt_cache = model(**inputs_initial_prompt, cache = prompt_cache).cache

prompts = ["Help me to write a blogpost about travelling.", "What is the capital of France?"]
responses = []
for prompt in prompts:
    new_inputs = tokenizer(INITIAL_PROMPT + prompt, return_tensors="pt").to(model.device.type)
    cache = copy.deepcopy(prompt_cache)
    outputs = model.generate(**new_inputs, cache=cache,max_new_tokens=20)
    response = tokenizer.batch_decode(outputs)[0]
    responses.append(response)

print(responses)
```
