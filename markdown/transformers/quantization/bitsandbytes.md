<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/bitsandbytes | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Bitsandbytes

[bitsandbytes](https://github.com/bitsandbytes-foundation/bitsandbytes) 라이브러리는 하드웨어 가속기 함수를 감싸는 가벼운 Python 래퍼를 통해 LLM용 양자화 도구를 제공합니다. 메모리 사용량을 줄여 제한된 계산 자원으로 큰 모델을 다룰 수 있게 합니다.

bitsandbytes의 핵심 기능은 다음과 같습니다.

- **양자화된 선형 레이어**: 표준 PyTorch 선형 레이어를 메모리 효율적인 양자화된 버전으로 대체하는 `Linear8bitLt`와 `Linear4bit` 레이어
- **최적화된 옵티마이저**: `optim` 모듈을 통해 제공되는 일반적인 옵티마이저의 8비트 버전으로, 더 적은 메모리로 큰 모델을 학습할 수 있음
- **행렬 곱셈**: 양자화된 형식을 활용하는 최적화된 행렬 곱셈 연산

bitsandbytes는 두 가지 주요 양자화 기능을 제공합니다.

1. **LLM.int8()** - 성능을 크게 떨어뜨리지 않으면서 추론을 더 쉽게 할 수 있게 하는 8비트 양자화 방법입니다. 단순한 양자화와 달리 [LLM.int8()](https://hf.co/papers/2208.07339)은 중요한 계산에 더 높은 정밀도를 동적으로 유지해 모델의 민감한 부분에서 정보가 손실되는 것을 막습니다.

2. **QLoRA** - 학습 가능한 소수의 저랭크 적응(LoRA) 가중치를 삽입해 학습 가능성을 유지하면서 모델을 더 압축하는 4비트 양자화 기법입니다.

> **참고:** 사용하기 쉬운 양자화 환경이 필요하다면 `bitsandbytes` [커뮤니티 Space](https://huggingface.co/spaces/bnb-community/bnb-my-repo)를 사용할 수 있습니다.

아래 명령을 실행해 bitsandbytes를 설치합니다.

```bash
pip install --upgrade transformers accelerate bitsandbytes
```

소스에서 컴파일하려면 [bitsandbytes 설치 가이드](https://huggingface.co/docs/bitsandbytes/main/en/installation)의 안내를 따르세요.

## 하드웨어 호환성

bitsandbytes는 CUDA 버전 11.8 - 13.0의 NVIDIA GPU, Intel XPU, Intel Gaudi(HPU), CPU에서 지원됩니다. 추가 플랫폼을 지원하기 위한 작업이 진행 중입니다. 피드백을 제공하거나 테스트하는 데 관심이 있다면 [bitsandbytes 저장소](https://github.com/bitsandbytes-foundation/bitsandbytes)에서 자세한 내용을 확인하세요.

### NVIDIA GPU(CUDA)

이 백엔드는 Linux x86-64, Linux aarch64, Windows 플랫폼에서 지원됩니다.

| 기능 | 최소 하드웨어 요구 사항 |
|---|---|
| 8비트 옵티마이저 | NVIDIA Pascal(GTX 10X0 시리즈, P100) 이상의 GPU * |
| LLM.int8() | NVIDIA Turing(RTX 20X0 시리즈, T4) 이상의 GPU |
| NF4/FP4 양자화 | NVIDIA Pascal(GTX 10X0 시리즈, P100) 이상의 GPU * |

### Intel GPU(XPU)

이 백엔드는 Linux x86-64와 Windows x86-64 플랫폼에서 지원됩니다.

### Intel Gaudi(HPU)

이 백엔드는 Gaudi2와 Gaudi3용 Linux x86-64에서 지원됩니다.

### CPU

이 백엔드는 Linux x86-64, Linux aarch64, Windows x86-64 플랫폼에서 지원됩니다.

## 양자화 예제

[`BitsAndBytesConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.BitsAndBytesConfig)를 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달해 모델을 양자화합니다. [Accelerate](https://huggingface.co/docs/accelerate/index)를 지원하고 [torch.nn.Linear](https://pytorch.org/docs/stable/generated/torch.nn.Linear.html) 레이어가 있는 모델이라면 모달리티와 관계없이 모두 동작합니다.


=== "8-bit"

    모델을 8비트로 양자화하면 메모리 사용량이 절반으로 줄어듭니다. 큰 모델에서는 `device_map="auto"`로 설정해 사용할 수 있는 모든 GPU에 가중치를 효율적으로 분산하세요.

    ```py
    from transformers import AutoModelForCausalLM, BitsAndBytesConfig

    quantization_config = BitsAndBytesConfig(load_in_8bit=True)

    model_8bit = AutoModelForCausalLM.from_pretrained(
        "bigscience/bloom-1b7", 
        device_map="auto",
        quantization_config=quantization_config
    )
    ```

    기본적으로 [torch.nn.LayerNorm](https://pytorch.org/docs/stable/generated/torch.nn.LayerNorm.html) 같은 다른 모든 모듈은 기본 torch dtype으로 설정됩니다. `dtype` 매개변수로 이 모듈들의 데이터 타입을 바꿀 수 있습니다. `dtype="auto"`로 설정하면 모델의 `config.json` 파일에 정의된 데이터 타입으로 모델을 불러옵니다.

    ```py
    import torch
    from transformers import AutoModelForCausalLM, BitsAndBytesConfig

    quantization_config = BitsAndBytesConfig(load_in_8bit=True)

    model_8bit = AutoModelForCausalLM.from_pretrained(
        "facebook/opt-350m", 
        device_map="auto",
        quantization_config=quantization_config, 
        dtype="auto"
    )
    model_8bit.model.decoder.layers[-1].final_layer_norm.weight.dtype
    ```

    모델을 8비트로 양자화한 후에는 최신 버전의 Transformers와 bitsandbytes를 사용하지 않으면 양자화된 가중치를 Hub에 푸시할 수 없습니다. 최신 버전이 있다면 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.push_to_hub)로 8비트 모델을 Hub에 푸시할 수 있습니다. 양자화 config.json 파일을 먼저 푸시한 다음 양자화된 모델 가중치를 푸시합니다.

    ```py
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

    quantization_config = BitsAndBytesConfig(load_in_8bit=True)

    model = AutoModelForCausalLM.from_pretrained(
        "bigscience/bloom-560m", 
        device_map="auto",
        quantization_config=quantization_config
    )

    model.push_to_hub("bloom-560m-8bit")
    ```

=== "4-bit"

    모델을 4비트로 양자화하면 메모리 사용량이 4배 줄어듭니다. 큰 모델에서는 `device_map="auto"`로 설정해 사용할 수 있는 모든 GPU에 가중치를 효율적으로 분산하세요.

    ```py
    from transformers import AutoModelForCausalLM, BitsAndBytesConfig

    quantization_config = BitsAndBytesConfig(load_in_4bit=True)

    model_4bit = AutoModelForCausalLM.from_pretrained(
        "bigscience/bloom-1b7",
        device_map="auto",
        quantization_config=quantization_config
    )
    ```

    기본적으로 [torch.nn.LayerNorm](https://pytorch.org/docs/stable/generated/torch.nn.LayerNorm.html) 같은 다른 모든 모듈은 `torch.float16`으로 변환됩니다. `dtype` 매개변수로 이 모듈들의 데이터 타입을 바꿀 수 있습니다. `dtype="auto"`로 설정하면 모델의 `config.json` 파일에 정의된 데이터 타입으로 모델을 불러옵니다.

    ```py
    import torch
    from transformers import AutoModelForCausalLM, BitsAndBytesConfig

    quantization_config = BitsAndBytesConfig(load_in_4bit=True)

    model_4bit = AutoModelForCausalLM.from_pretrained(
        "facebook/opt-350m",
        device_map="auto",
        quantization_config=quantization_config, 
        dtype="auto"
    )
    model_4bit.model.decoder.layers[-1].final_layer_norm.weight.dtype
    ```

    4비트 모델을 직렬화하고 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.push_to_hub)로 Hub에 푸시할 수 있도록 최신 bitsandbytes 버전을 사용하세요. 4비트 모델을 로컬에 저장하려면 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)를 사용합니다.

    ```py
    from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

    quantization_config = BitsAndBytesConfig(load_in_4bit=True)

    model = AutoModelForCausalLM.from_pretrained(
        "bigscience/bloom-560m", 
        device_map="auto",
        quantization_config=quantization_config
    )

    model.push_to_hub("bloom-560m-4bit")
    ```


!!! warning

    8비트와 4비트 학습은 *추가* 매개변수를 학습하는 경우에만 지원됩니다.


`get_memory_footprint`로 메모리 사용량을 확인합니다.

```py
print(model.get_memory_footprint())
```

`quantization_config` 없이 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 양자화된 모델을 불러옵니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained("{your_username}/bloom-560m-8bit", device_map="auto")
```

## LLM.int8

이 절에서는 오프로딩, 이상치 임곗값, 모듈 변환 건너뛰기, 파인튜닝 등 8비트 양자화의 특정 기능을 살펴봅니다.

### 오프로딩

8비트 모델은 CPU와 GPU 사이에서 가중치를 오프로딩해 매우 큰 모델을 메모리에 넣을 수 있습니다. CPU로 보낸 가중치는 **float32**로 저장되며 8비트로 변환되지 않습니다. 예를 들어 [`BitsAndBytesConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.BitsAndBytesConfig)로 [bigscience/bloom-1b7](https://huggingface.co/bigscience/bloom-1b7)의 오프로딩을 활성화합니다.

```py
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

quantization_config = BitsAndBytesConfig(llm_int8_enable_fp32_cpu_offload=True)
```

CPU로 보내는 `lm_head`를 제외한 모든 것을 GPU에 넣도록 사용자 정의 디바이스 맵을 설계합니다.

```py
device_map = {
    "transformer.word_embeddings": 0,
    "transformer.word_embeddings_layernorm": 0,
    "lm_head": "cpu",
    "transformer.h": 0,
    "transformer.ln_f": 0,
}
```

이제 사용자 정의 `device_map`과 `quantization_config`로 모델을 불러옵니다.

```py
model_8bit = AutoModelForCausalLM.from_pretrained(
    "bigscience/bloom-1b7",
    dtype="auto",
    device_map=device_map,
    quantization_config=quantization_config,
)
```

### 이상치 임곗값

"이상치"는 특정 임곗값보다 큰 은닉 상태 값이며, 이 값들은 fp16으로 계산합니다. 값은 보통 정규 분포를 따르지만([-3.5, 3.5]), 큰 모델에서는 이 분포가 매우 다를 수 있습니다([-60, 6] 또는 [6, 60]). 8비트 양자화는 5 정도까지의 값에는 잘 동작하지만 그 이상에서는 성능이 크게 떨어집니다. 적절한 기본 임곗값은 6이지만, 더 불안정한 모델(작은 모델이나 파인튜닝)에는 더 낮은 임곗값이 필요할 수 있습니다.

모델에 가장 적합한 임곗값을 찾으려면 [`BitsAndBytesConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.BitsAndBytesConfig)의 `llm_int8_threshold` 매개변수를 실험해 보세요. 예를 들어 임곗값을 `0.0`으로 설정하면 정확도가 어느 정도 떨어질 수 있는 대신 추론 속도가 크게 빨라집니다.

```py
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

model_id = "bigscience/bloom-1b7"

quantization_config = BitsAndBytesConfig(
    llm_int8_threshold=0.0,
    llm_int8_enable_fp32_cpu_offload=True
)

model_8bit = AutoModelForCausalLM.from_pretrained(
    model_id,
    dtype="auto",
    device_map=device_map,
    quantization_config=quantization_config,
)
```

### 모듈 변환 건너뛰기

Jukebox 같은 일부 모델에서는 모든 모듈을 8비트로 양자화할 필요가 없으며, 그렇게 하면 오히려 불안정해질 수 있습니다. Jukebox에는 [`BitsAndBytesConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.BitsAndBytesConfig)의 `llm_int8_skip_modules` 매개변수로 건너뛰어야 하는 `lm_head` 모듈이 여러 개 있습니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

model_id = "bigscience/bloom-1b7"

quantization_config = BitsAndBytesConfig(
    llm_int8_skip_modules=["lm_head"],
)

model_8bit = AutoModelForCausalLM.from_pretrained(
    model_id,
    dtype="auto",
    device_map="auto",
    quantization_config=quantization_config,
)
```

### 파인튜닝

[PEFT](https://github.com/huggingface/peft) 라이브러리는 8비트 양자화로 [flan-t5-large](https://huggingface.co/google/flan-t5-large)와 [facebook/opt-6.7b](https://huggingface.co/facebook/opt-6.7b) 같은 큰 모델의 파인튜닝을 지원합니다. 학습할 때는 모델을 GPU에 자동으로 불러오므로 `device_map` 매개변수를 전달할 필요가 없습니다. 그래도 `device_map` 매개변수로 디바이스 맵을 사용자 정의할 수 있습니다(`device_map="auto"`는 추론에만 사용해야 함).

## QLoRA

이 절에서는 계산 데이터 타입 변경, Normal Float 4(NF4) 데이터 타입, 중첩 양자화 등 4비트 양자화의 특정 기능을 살펴봅니다.

### 계산 데이터 타입

계산 속도를 높이려면 [`BitsAndBytesConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.BitsAndBytesConfig)에서 데이터 타입을 float32(기본값)에서 bf16으로 바꿉니다.

```py
import torch
from transformers import BitsAndBytesConfig

quantization_config = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.bfloat16)
```

### Normal Float 4(NF4)

NF4는 [QLoRA](https://hf.co/papers/2305.14314) 논문에서 나온 4비트 데이터 타입으로, 정규 분포로 초기화된 가중치에 맞게 만들어졌습니다. 4비트 베이스 모델을 학습할 때는 NF4를 사용해야 합니다.

```py
from transformers import BitsAndBytesConfig

nf4_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
)

model_nf4 = AutoModelForCausalLM.from_pretrained(model_id, dtype="auto", quantization_config=nf4_config)
```

추론에서는 `bnb_4bit_quant_type`이 성능에 큰 영향을 주지 않습니다. 그러나 모델 가중치와 일관성을 유지하려면 `bnb_4bit_compute_dtype`과 `dtype` 값을 사용해야 합니다.

### 중첩 양자화

중첩 양자화는 성능을 떨어뜨리지 않고 메모리를 추가로 절약할 수 있습니다. 이미 양자화된 가중치를 한 번 더 양자화해 매개변수당 0.4비트를 추가로 절약합니다. 예를 들어 중첩 양자화를 사용하면 16GB NVIDIA T4 GPU에서 시퀀스 길이 1024, 배치 크기 1, 4단계 기울기 누적으로 [Llama-13b](https://huggingface.co/meta-llama/Llama-2-13b) 모델을 파인튜닝할 수 있습니다.

```py
from transformers import BitsAndBytesConfig

double_quant_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_use_double_quant=True,
)

model_double_quant = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-13b-chat-hf", dtype="auto", quantization_config=double_quant_config)
```

## bitsandbytes 모델 역양자화하기

양자화한 모델은 [`dequantize`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.dequantize)로 원래 정밀도로 되돌릴 수 있지만 품질이 어느 정도 손실될 수 있습니다. 역양자화된 모델을 담을 GPU 메모리가 충분한지 확인하세요.

```python
from transformers import AutoModelForCausalLM, BitsAndBytesConfig, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained("facebook/opt-125m", BitsAndBytesConfig(load_in_4bit=True))
model.dequantize()
```

## 자료

8비트 양자화에 관한 자세한 내용은 [Hugging Face Transformers, Accelerate, bitsandbytes를 사용한 대규모 트랜스포머용 8비트 행렬 곱셈 입문](https://huggingface.co/blog/hf-bitsandbytes-integration)에서 알아보세요.

이 [노트북](https://colab.research.google.com/drive/1ge2F1QSK8Q7h0hn3YKuBCOAS0bK8E0wf)에서 4비트 양자화를 시험해 보고, 자세한 내용은 [bitsandbytes, 4비트 양자화, QLoRA로 LLM을 더 쉽게 사용하기](https://huggingface.co/blog/4bit-transformers-bitsandbytes)에서 알아보세요.
