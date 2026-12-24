<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/torchao | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# torchao

[![Open In Colab: Torchao Demo](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/quantization/torchao.ipynb)

[torchao](https://github.com/pytorch/ao)는 사용자 정의 고성능 데이터 타입, 양자화, 희소성을 지원하는 PyTorch 아키텍처 최적화 라이브러리입니다. [torch.compile](https://pytorch.org/tutorials/intermediate/torch_compile_tutorial.html) 같은 PyTorch 기본 기능과 함께 사용해 추론과 학습을 더 빠르게 할 수 있습니다.

torchao의 추가 기능은 아래 표를 참고하세요.

| 기능 | 설명 |
|---|---|
| **양자화 인식 학습(QAT)** | 정확도 손실을 최소화하며 양자화된 모델을 학습([QAT README](https://github.com/pytorch/ao/blob/main/torchao/quantization/qat/README.md) 참고) |
| **Float8 학습** | float8 형식을 사용한 고처리량 학습([torchtitan](https://github.com/pytorch/torchtitan/blob/main/torchtitan/quantization/README.md)과 [Accelerate](https://huggingface.co/docs/accelerate/usage_guides/low_precision_training#configuring-torchao) 문서 참고) |
| **희소성 지원** | 더 빠른 추론을 위한 반구조적(2:4) 희소성([Accelerating Neural Network Training with Semi-Structured (2:4) Sparsity](https://pytorch.org/blog/accelerating-neural-network-training/) 블로그 글 참고) |
| **옵티마이저 양자화** | Adam의 4비트와 8비트 변형으로 옵티마이저 상태 메모리 감소 |
| **KV 캐시 양자화** | 더 적은 메모리로 긴 컨텍스트 추론 가능 |
| **사용자 정의 커널 지원** | `torch.compile`과 호환되는 자체 연산 사용 |
| **FSDP2** | 학습에서 FSDP2와 함께 사용 가능 |

!!! tip

    라이브러리에 관한 자세한 내용은 torchao [README.md](https://github.com/pytorch/ao#torchao-pytorch-architecture-optimization)를 참고하세요.


torchao는 아래의 [양자화 기법](https://github.com/pytorch/ao/blob/main/torchao/quantization/README.md)을 지원합니다.

- A16W8 Float8 동적 양자화
- A16W8 Float8 가중치 전용 양자화
- A8W8 Int8 동적 양자화
- A16W8 Int8 가중치 전용 양자화
- A16W4 Int4 가중치 전용 양자화
- A16W4 Int4 가중치 전용 양자화 + 2:4 희소성
- 자동 양자화

torchao는 모듈의 정규화된 전체 이름과 해당 양자화 설정을 매핑한 딕셔너리를 지정하는 모듈 수준 설정도 지원합니다. 이를 사용하면 특정 레이어의 양자화를 건너뛰고 모듈마다 다른 양자화 설정을 사용할 수 있습니다.

하드웨어가 호환되는지는 아래 표에서 확인하세요.

| 구성 요소 | 호환성 |
|---|---|
| CUDA 버전 | ✅ cu118, cu126, cu128 |
| XPU 버전 | ✅ pytorch2.8 |
| CPU | ✅ `device_map="cpu"`로 변경(아래 예제 참고) |

다음 명령으로 PyPi나 PyTorch 인덱스에서 torchao를 설치합니다.


=== "PyPi"

    ```bash
    # Updating 🤗 Transformers to the latest version, as the example script below uses the new auto compilation
    # Stable release from Pypi which will default to CUDA 12.6
    pip install --upgrade torchao transformers
    ```

=== "PyTorch Index"

    PyTorch 인덱스의 안정 릴리스

    ```bash
    pip install torchao --index-url https://download.pytorch.org/whl/cu126 # options are cpu/cu118/cu126/cu128
    ```


torchao >= 0.15.0이 필요합니다. 문자열 기반 API(예: `TorchAoConfig("int4_weight_only")`)는 제거되었습니다. 대신 `AOBaseConfig` 객체를 사용하세요(아래 예제 참고).

## 양자화 예제

TorchAO는 다양한 양자화 설정을 제공합니다. 각 설정은 특정 하드웨어와 모델 아키텍처에 최적화되도록 `group_size`, `scheme`, `layout` 같은 매개변수로 더 세부적으로 사용자 정의할 수 있습니다.

사용할 수 있는 설정의 전체 목록은 [양자화 API 문서](https://github.com/pytorch/ao/blob/main/torchao/quantization/quant_api.py)를 참고하세요.

양자화 유형과 설정을 직접 선택하거나 양자화 유형을 자동으로 선택할 수 있습니다.

[`TorchAoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.TorchAoConfig)를 만들고 양자화 유형과 양자화할 가중치의 `group_size`를 지정합니다(int8 가중치 전용과 int4 가중치 전용에 해당). forward 메서드를 자동으로 [torch.compile](https://pytorch.org/tutorials/intermediate/torch_compile_tutorial.html)하려면 `cache_implementation`을 `"static"`으로 설정합니다.

A100 GPU, H100 GPU, CPU 등 하드웨어별로 권장되는 양자화 방법의 예제를 보여 드리겠습니다.

!!! warning

    `cache_implementation="static"`으로 설정하면 torchao가 첫 추론 중에 모델을 자동으로 컴파일합니다. 배치 크기나 `max_new_tokens`를 바꿀 때마다 모델이 재컴파일됩니다. 컴파일하지 않고 양자화하려면 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 `disable_compile=True`를 전달하세요.


### H100 GPU


=== "float8-dynamic-and-weight-only"

    ```py
    import torch
    from transformers import TorchAoConfig, AutoModelForCausalLM, AutoTokenizer
    from torchao.quantization import Float8DynamicActivationFloat8WeightConfig, Float8WeightOnlyConfig

    quant_config = Float8DynamicActivationFloat8WeightConfig()
    # or float8 weight only quantization
    # quant_config = Float8WeightOnlyConfig()
    quantization_config = TorchAoConfig(quant_type=quant_config)

    # Load and quantize the model
    quantized_model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Llama-3.1-8B-Instruct",
        dtype="auto",
        device_map="auto",
        quantization_config=quantization_config
    )

    tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
    input_text = "What are we having for dinner?"
    input_ids = tokenizer(input_text, return_tensors="pt").to(quantized_model.device, quantized_model.dtype)

    # auto-compile the quantized model with `cache_implementation="static"` to get speed up
    output = quantized_model.generate(**input_ids, max_new_tokens=10, cache_implementation="static")
    print(tokenizer.decode(output[0], skip_special_tokens=True))
    ```

=== "int4-weight-only"

    ```py
    import torch
    from transformers import TorchAoConfig, AutoModelForCausalLM, AutoTokenizer
    from torchao.quantization import GemliteUIntXWeightOnlyConfig

    # We integrated with gemlite, which optimizes for batch size N on A100 and H100
    quant_config = GemliteUIntXWeightOnlyConfig(group_size=128)
    quantization_config = TorchAoConfig(quant_type=quant_config)

    # Load and quantize the model
    quantized_model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Llama-3.1-8B-Instruct",
        dtype="auto",
        device_map="auto",
        quantization_config=quantization_config
    )

    tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
    input_text = "What are we having for dinner?"
    input_ids = tokenizer(input_text, return_tensors="pt").to(quantized_model.device, quantized_model.dtype)

    # auto-compile the quantized model with `cache_implementation="static"` to get speed up
    output = quantized_model.generate(**input_ids, max_new_tokens=10, cache_implementation="static")
    print(tokenizer.decode(output[0], skip_special_tokens=True))
    ```


### A100 GPU


=== "int8-dynamic-and-weight-only"

    ```py
    import torch
    from transformers import TorchAoConfig, AutoModelForCausalLM, AutoTokenizer
    from torchao.quantization import Int8DynamicActivationInt8WeightConfig, Int8WeightOnlyConfig

    quant_config = Int8DynamicActivationInt8WeightConfig()
    # or int8 weight only quantization
    # quant_config = Int8WeightOnlyConfig()
    quantization_config = TorchAoConfig(quant_type=quant_config)

    # Load and quantize the model
    quantized_model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Llama-3.1-8B-Instruct",
        dtype="auto",
        device_map="auto",
        quantization_config=quantization_config
    )

    tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
    input_text = "What are we having for dinner?"
    input_ids = tokenizer(input_text, return_tensors="pt").to(quantized_model.device, quantized_model.dtype)

    # auto-compile the quantized model with `cache_implementation="static"` to get speed up
    output = quantized_model.generate(**input_ids, max_new_tokens=10, cache_implementation="static")
    print(tokenizer.decode(output[0], skip_special_tokens=True))
    ```

=== "int4-weight-only"

    ```py
    import torch
    from transformers import TorchAoConfig, AutoModelForCausalLM, AutoTokenizer
    from torchao.quantization import GemliteUIntXWeightOnlyConfig, Int4WeightOnlyConfig

    # For batch size N, we recommend gemlite, which may require autotuning
    # default is 4 bit, 8 bit is also supported by passing `bit_width=8`
    quant_config = GemliteUIntXWeightOnlyConfig(group_size=128)

    # For batch size 1, we also have custom tinygemm kernel that's only optimized for this
    # We can set `use_hqq` to `True` for better accuracy
    # quant_config = Int4WeightOnlyConfig(group_size=128, use_hqq=True)

    quantization_config = TorchAoConfig(quant_type=quant_config)

    # Load and quantize the model
    quantized_model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Llama-3.1-8B-Instruct",
        dtype="auto",
        device_map="auto",
        quantization_config=quantization_config
    )

    tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
    input_text = "What are we having for dinner?"
    input_ids = tokenizer(input_text, return_tensors="pt").to(quantized_model.device, quantized_model.dtype)

    # auto-compile the quantized model with `cache_implementation="static"` to get speed up
    output = quantized_model.generate(**input_ids, max_new_tokens=10, cache_implementation="static")
    print(tokenizer.decode(output[0], skip_special_tokens=True))
    ```


### Intel XPU


=== "int8-dynamic-and-weight-only"

    ```py
    import torch
    from transformers import TorchAoConfig, AutoModelForCausalLM, AutoTokenizer
    from torchao.quantization import Int8DynamicActivationInt8WeightConfig, Int8WeightOnlyConfig

    quant_config = Int8DynamicActivationInt8WeightConfig()
    # or int8 weight only quantization
    # quant_config = Int8WeightOnlyConfig()
    quantization_config = TorchAoConfig(quant_type=quant_config)

    # Load and quantize the model
    quantized_model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Llama-3.1-8B-Instruct",
        dtype="auto",
        device_map="auto",
        quantization_config=quantization_config
    )

    tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
    input_text = "What are we having for dinner?"
    input_ids = tokenizer(input_text, return_tensors="pt").to(quantized_model.device, quantized_model.dtype)

    # auto-compile the quantized model with `cache_implementation="static"` to get speed up
    output = quantized_model.generate(**input_ids, max_new_tokens=10, cache_implementation="static")
    print(tokenizer.decode(output[0], skip_special_tokens=True))
    ```

=== "int4-weight-only"

    ```py
    import torch
    from transformers import TorchAoConfig, AutoModelForCausalLM, AutoTokenizer
    from torchao.quantization import Int4WeightOnlyConfig


    quant_config = Int4WeightOnlyConfig(group_size=128, int4_packing_format="plain_int32")
    quantization_config = TorchAoConfig(quant_type=quant_config)

    # Load and quantize the model
    quantized_model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Llama-3.1-8B-Instruct",
        dtype="auto",
        device_map="auto",
        quantization_config=quantization_config
    )

    tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
    input_text = "What are we having for dinner?"
    input_ids = tokenizer(input_text, return_tensors="pt").to(quantized_model.device).to(quantized_model.dtype)

    # auto-compile the quantized model with `cache_implementation="static"` to get speed up
    output = quantized_model.generate(**input_ids, max_new_tokens=10, cache_implementation="static")
    print(tokenizer.decode(output[0], skip_special_tokens=True))
    ```


### CPU


=== "int8-dynamic-and-weight-only"

    ```py
    import torch
    from transformers import TorchAoConfig, AutoModelForCausalLM, AutoTokenizer
    from torchao.quantization import Int8DynamicActivationInt8WeightConfig, Int8WeightOnlyConfig

    quant_config = Int8DynamicActivationInt8WeightConfig()
    # quant_config = Int8WeightOnlyConfig()
    quantization_config = TorchAoConfig(quant_type=quant_config)

    # Load and quantize the model
    quantized_model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Llama-3.1-8B-Instruct",
        dtype="auto",
        device_map="cpu",
        quantization_config=quantization_config
    )

    tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
    input_text = "What are we having for dinner?"
    input_ids = tokenizer(input_text, return_tensors="pt").to(quantized_model.device, quantized_model.dtype)

    # auto-compile the quantized model with `cache_implementation="static"` to get speed up
    output = quantized_model.generate(**input_ids, max_new_tokens=10, cache_implementation="static")
    print(tokenizer.decode(output[0], skip_special_tokens=True))
    ```

=== "int4-weight-only"

    !!! tip

        CPU int4 가중치 전용 양자화에는 torchao 0.15.0 이상이 필요합니다.


    ```py
    import torch
    from transformers import TorchAoConfig, AutoModelForCausalLM, AutoTokenizer
    from torchao.prototype.quantization.int4 import PrototypeInt4WeightOnlyConfig

    quantization_config = TorchAoConfig(PrototypeInt4WeightOnlyConfig(group_size=128, int4_choose_qparams_algorithm="tinygemm"))

    # Load and quantize the model
    quantized_model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Llama-3.1-8B-Instruct",
        dtype="auto",
        device_map="cpu",
        quantization_config=quantization_config
    )

    tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
    input_text = "What are we having for dinner?"
    input_ids = tokenizer(input_text, return_tensors="pt").to(quantized_model.device).to(quantized_model.dtype)

    # auto-compile the quantized model with `cache_implementation="static"` to get speed up
    output = quantized_model.generate(**input_ids, max_new_tokens=10, cache_implementation="static")
    print(tokenizer.decode(output[0], skip_special_tokens=True))
    ```


### 모듈별 양자화

#### 1. 특정 레이어의 양자화 건너뛰기

`FqnToConfig`를 사용하면 특정 레이어의 양자화를 건너뛰면서 모든 레이어의 기본 설정을 지정할 수 있습니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, TorchAoConfig

model_id = "meta-llama/Llama-3.1-8B-Instruct"

from torchao.quantization import Int4WeightOnlyConfig, FqnToConfig
config = Int4WeightOnlyConfig(group_size=128)

# set default to int4 (for linears), and skip quantizing `model.layers.0.self_attn.q_proj`
quant_config = FqnToConfig({"_default": config, "model.layers.0.self_attn.q_proj": None})
quantization_config = TorchAoConfig(quant_type=quant_config)
quantized_model = AutoModelForCausalLM.from_pretrained(model_id, device_map="auto", dtype=torch.bfloat16, quantization_config=quantization_config)
# lm_head is not quantized and model.layers.0.self_attn.q_proj is not quantized
print("quantized model:", quantized_model)
tokenizer = AutoTokenizer.from_pretrained(model_id)

# Manual Testing
prompt = "Hey, are you conscious? Can you talk to me?"
inputs = tokenizer(prompt, return_tensors="pt").to(quantized_model.device, quantized_model.dtype)
generated_ids = quantized_model.generate(**inputs, max_new_tokens=128)
output_text = tokenizer.batch_decode(
    generated_ids, skip_special_tokens=True, clean_up_tokenization_spaces=False
)
print(output_text)
```

#### 2. 레이어마다 다른 양자화 설정으로 양자화하기(정규식 미사용)

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, TorchAoConfig

model_id = "facebook/opt-125m"

from torchao.quantization import Int4WeightOnlyConfig, FqnToConfig, Int8DynamicActivationInt4WeightConfig, IntxWeightOnlyConfig, PerAxis, MappingType

weight_dtype = torch.int8
granularity = PerAxis(0)
mapping_type = MappingType.ASYMMETRIC
embedding_config = IntxWeightOnlyConfig(
    weight_dtype=weight_dtype,
    granularity=granularity,
    mapping_type=mapping_type,
)
linear_config = Int8DynamicActivationInt4WeightConfig(group_size=128)
quant_config = FqnToConfig({"_default": linear_config, "model.decoder.embed_tokens": embedding_config, "model.decoder.embed_positions": None})
# set `include_embedding` to True in order to include embedding in quantization
# when `include_embedding` is True, we'll remove input embedding from `modules_not_to_convert` as well
quantization_config = TorchAoConfig(quant_type=quant_config, include_embedding=True)
quantized_model = AutoModelForCausalLM.from_pretrained(model_id, device_map="cpu", dtype=torch.bfloat16, quantization_config=quantization_config)
print("quantized model:", quantized_model)
# make sure embedding is quantized
print("embed_tokens weight:", quantized_model.model.decoder.embed_tokens.weight)
tokenizer = AutoTokenizer.from_pretrained(model_id)

# Manual Testing
prompt = "Hey, are you conscious? Can you talk to me?"
inputs = tokenizer(prompt, return_tensors="pt").to("cpu", quantized_model.dtype)
generated_ids = quantized_model.generate(**inputs, max_new_tokens=128, cache_implementation="static")
output_text = tokenizer.batch_decode(
    generated_ids, skip_special_tokens=True, clean_up_tokenization_spaces=False
)
print(output_text)
```

#### 3. 레이어마다 다른 양자화 설정으로 양자화하기(정규식 사용)

정규식을 사용해 `module_fqn`이 정규식과 일치하는 모든 모듈의 설정을 지정할 수도 있습니다. 모든 정규식은 `re:`로 시작해야 합니다. 예를 들어 `re:layers\..*\.gate_proj`는 `layers.0.gate_proj` 같은 모든 레이어와 일치합니다. 문서는 [여기](https://github.com/pytorch/ao/blob/2fe0ca0899c730c528efdbec8886feaa38879f39/torchao/quantization/quant_api.py#L2392)를 참고하세요.

```py
import logging

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, TorchAoConfig

# Configure logging to see warnings and debug information
logging.basicConfig(
    level=logging.INFO, format="%(name)s - %(levelname)s - %(message)s"
)

# Enable specific loggers that might contain the serialization warnings
logging.getLogger("transformers").setLevel(logging.INFO)
logging.getLogger("torchao").setLevel(logging.INFO)
logging.getLogger("safetensors").setLevel(logging.INFO)
logging.getLogger("huggingface_hub").setLevel(logging.INFO)

model_id = "facebook/opt-125m"

from torchao.quantization import (
    Float8DynamicActivationFloat8WeightConfig,
    Int4WeightOnlyConfig,
    IntxWeightOnlyConfig,
    PerRow,
    PerAxis,
    FqnToConfig,
    Float8Tensor,
    Int4TilePackedTo4dTensor,
    IntxUnpackedToInt8Tensor,
)

float8dyn = Float8DynamicActivationFloat8WeightConfig(granularity=PerRow())
int4wo = Int4WeightOnlyConfig(int4_packing_format="tile_packed_to_4d")
intxwo = IntxWeightOnlyConfig(weight_dtype=torch.int8, granularity=PerAxis(0))

qconfig_dict = {
    # highest priority
    "model.decoder.layers.3.self_attn.q_proj": int4wo,
    "model.decoder.layers.3.self_attn.k_proj": int4wo,
    "model.decoder.layers.3.self_attn.v_proj": int4wo,
    # vllm
    "model.decoder.layers.3.self_attn.qkv_proj": int4wo,

    "re:model\.decoder\.layers\..+\.self_attn\.q_proj": float8dyn,
    "re:model\.decoder\.layers\..+\.self_attn\.k_proj": float8dyn,
    "re:model\.decoder\.layers\..+\.self_attn\.v_proj": float8dyn,
    # this should not take effect and we'll fallback to _default
    # since no full mach (missing `j` in the end)
    "re:model\.decoder\.layers\..+\.self_attn\.out_pro": float8dyn,
    # vllm
    "re:model\.decoder\.layers\..+\.self_attn\.qkv_proj": float8dyn,

    "_default": intxwo,
}
quant_config = FqnToConfig(qconfig_dict)
quantization_config = TorchAoConfig(quant_type=quant_config)
quantized_model = AutoModelForCausalLM.from_pretrained(
    model_id,
    device_map="auto",
    dtype=torch.bfloat16,
    quantization_config=quantization_config,
)
print("quantized model:", quantized_model)
tokenizer = AutoTokenizer.from_pretrained(model_id)
for i in range(12):
    if i == 3:
        assert isinstance(quantized_model.model.decoder.layers[i].self_attn.q_proj.weight, Int4TilePackedTo4dTensor)
        assert isinstance(quantized_model.model.decoder.layers[i].self_attn.k_proj.weight, Int4TilePackedTo4dTensor)
        assert isinstance(quantized_model.model.decoder.layers[i].self_attn.v_proj.weight, Int4TilePackedTo4dTensor)
    else:
        assert isinstance(quantized_model.model.decoder.layers[i].self_attn.q_proj.weight, Float8Tensor)
        assert isinstance(quantized_model.model.decoder.layers[i].self_attn.k_proj.weight, Float8Tensor)
        assert isinstance(quantized_model.model.decoder.layers[i].self_attn.v_proj.weight, Float8Tensor)
    assert isinstance(quantized_model.model.decoder.layers[i].self_attn.out_proj.weight, IntxUnpackedToInt8Tensor)

# Manual Testing
prompt = "What are we having for dinner?"
print("Prompt:", prompt)
inputs = tokenizer(
    prompt,
    return_tensors="pt",
).to(quantized_model.device, quantized_model.dtype)
# setting temperature to 0 to make sure result deterministic
generated_ids = quantized_model.generate(**inputs, max_new_tokens=128, temperature=0)

correct_output_text = tokenizer.batch_decode(
    generated_ids, skip_special_tokens=True, clean_up_tokenization_spaces=False
)
print("Response:", correct_output_text[0][len(prompt) :])


# Load model from saved checkpoint
reloaded_model = AutoModelForCausalLM.from_pretrained(
    save_to,
    device_map=torch.accelerator.current_accelerator(),
    dtype=torch.bfloat16,
    # quantization_config=quantization_config,
)

generated_ids = reloaded_model.generate(**inputs, max_new_tokens=128, temperature=0)
output_text = tokenizer.batch_decode(
    generated_ids, skip_special_tokens=True, clean_up_tokenization_spaces=False
)
print("Response:", output_text[0][len(prompt) :])

assert(correct_output_text == output_text)
```

## 직렬화

`save_pretrained`로 양자화된 모델을 ([safetensors](https://huggingface.co/docs/safetensors/en/index) 형식으로) 저장하는 것은 torchao >= v0.15에서만 지원됩니다. 그보다 낮은 버전에서는 [torch.save](https://docs.pytorch.org/docs/stable/generated/torch.save.html)를 사용해 안전하지 않은 `.bin` 체크포인트로 직접 저장하는 방법만 있습니다.


=== "save-locally"

    ```py
    # torchao >= 0.15
    output_dir = "llama3-8b-int4wo-128"
    quantized_model.save_pretrained("llama3-8b-int4wo-128")
    ```

=== "push-to-huggingface-hub"

    ```py
    # torchao >= 0.15
    USER_ID = "your_huggingface_user_id"
    REPO_ID = "llama3-8b-int4wo-128"
    quantized_model.push_to_hub(f"{USER_ID}/llama3-8b-int4wo-128")
    tokenizer.push_to_hub(f"{USER_ID}/llama3-8b-int4wo-128")
    ```

    ```py
    # torchao < 0.15 -> unsafe serialization
    filename = "llama3-8b-int4wo-128/pytorch_model.bin"
    torch.save(quantized_model.state_dict(), filename)
    ```


## 양자화된 모델 불러오기

양자화된 모델을 불러오는 방법은 양자화 방식에 따라 다릅니다. int8과 float8 같은 양자화 방식에서는 어떤 디바이스에서든 모델을 양자화하고 어떤 디바이스에서든 불러올 수 있습니다. 아래 예제는 CPU에서 모델을 양자화한 다음 CUDA나 XPU에서 불러오는 방법을 보여 줍니다.

```py
import torch
from transformers import TorchAoConfig, AutoModelForCausalLM, AutoTokenizer
from torchao.quantization import Int8WeightOnlyConfig

quant_config = Int8WeightOnlyConfig(group_size=128)
quantization_config = TorchAoConfig(quant_type=quant_config)

# Load and quantize the model
quantized_model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B-Instruct",
    dtype="auto",
    device_map="cpu",
    quantization_config=quantization_config
)
# save the quantized model
output_dir = "llama-3.1-8b-torchao-int8"
quantized_model.save_pretrained(output_dir)

# reload the quantized model
reloaded_model = AutoModelForCausalLM.from_pretrained(
    output_dir,
    device_map="auto",
    dtype=torch.bfloat16
)
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
input_text = "What are we having for dinner?"
input_ids = tokenizer(input_text, return_tensors="pt").to(reloaded_model.device.type)

output = reloaded_model.generate(**input_ids, max_new_tokens=10)
print(tokenizer.decode(output[0], skip_special_tokens=True))

```

int4는 레이아웃이 디바이스에 종속되므로 양자화한 디바이스와 같은 디바이스에서만 모델을 불러올 수 있습니다. 아래 예제는 CPU에서 모델을 양자화하고 불러오는 방법을 보여 줍니다.

```py
import torch
from transformers import TorchAoConfig, AutoModelForCausalLM, AutoTokenizer
from torchao.quantization import Int4WeightOnlyConfig
from torchao.quantization.quantize_.workflows import Int4PackingFormat

quant_config = Int4WeightOnlyConfig(group_size=128, int4_packing_format=Int4PackingFormat.PLAIN_INT32)
quantization_config = TorchAoConfig(quant_type=quant_config)

# Load and quantize the model
quantized_model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B-Instruct",
    dtype="auto",
    device_map="cpu",
    quantization_config=quantization_config
)
# save the quantized model
output_dir = "llama-3.1-8b-torchao-int4-cpu"
quantized_model.save_pretrained(output_dir)

# reload the quantized model
reloaded_model = AutoModelForCausalLM.from_pretrained(
    output_dir,
    device_map="cpu",
    dtype=torch.bfloat16
)
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
input_text = "What are we having for dinner?"
input_ids = tokenizer(input_text, return_tensors="pt").to(reloaded_model.device.type)

output = reloaded_model.generate(**input_ids, max_new_tokens=10)
print(tokenizer.decode(output[0], skip_special_tokens=True))

```

## 자료

예상 성능을 더 잘 파악하려면 CUDA와 XPU 백엔드에서 여러 모델의 [벤치마크](https://github.com/pytorch/ao/tree/main/torchao/quantization#benchmarks)를 살펴보세요. 아래 코드를 실행해 모델을 직접 벤치마크할 수도 있습니다.

```py
from torch._inductor.utils import do_bench_using_profiling
from typing import Callable

def benchmark_fn(func: Callable, *args, **kwargs) -> float:
    """Thin wrapper around do_bench_using_profiling"""
    no_args = lambda: func(*args, **kwargs)
    time = do_bench_using_profiling(no_args)
    return time * 1e3

MAX_NEW_TOKENS = 1000
print("int4wo-128 model:", benchmark_fn(quantized_model.generate, **input_ids, max_new_tokens=MAX_NEW_TOKENS, cache_implementation="static"))

bf16_model = AutoModelForCausalLM.from_pretrained(model_name, device_map="auto", dtype=torch.bfloat16)
output = bf16_model.generate(**input_ids, max_new_tokens=10, cache_implementation="static") # auto-compile
print("bf16 model:", benchmark_fn(bf16_model.generate, **input_ids, max_new_tokens=MAX_NEW_TOKENS, cache_implementation="static"))
```

!!! tip

    최고의 성능을 얻으려면 `torchao.quantization.utils.recommended_inductor_config_setter()`를 호출해 권장 설정을 사용할 수 있습니다.


더 많은 예제와 문서는 [사용할 수 있는 다른 양자화 기법](https://github.com/pytorch/ao/tree/main/torchao/quantization#other-available-quantization-techniques)을 참고하세요.

## 이슈

Transformers 통합에 문제가 있으면 [Transformers](https://github.com/huggingface/transformers/issues) 저장소에 이슈를 열어 주세요. torchao와 직접 관련된 문제는 [torchao](https://github.com/pytorch/ao/issues) 저장소에 이슈를 열어 주세요.
