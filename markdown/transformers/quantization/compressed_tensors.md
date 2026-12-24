<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/compressed_tensors | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# compressed-tensors

[compressed-tensors](https://github.com/neuralmagic/compressed-tensors)는 [safetensors](https://github.com/huggingface/safetensors) 파일을 압축된 텐서 데이터 타입으로 확장해, dense, int-quantized(int8), float-quantized(fp8), pack-quantized(int4 또는 int8로 양자화한 가중치를 int32로 패킹) 같은 다양한 양자화 형식을 저장하고 불러오는 통합 체크포인트 형식을 제공합니다.

compressed-tensors는 [PEFT](https://huggingface.co/docs/peft)를 사용한 파인튜닝을 지원하며 다음 기능도 포함합니다.

- fp8, int4, int8 가중치와 활성화 값 정밀도.
- [텐서, 채널, 그룹, 블록, 토큰](https://github.com/neuralmagic/compressed-tensors/blob/83b2e7a969d70606421a76b9a3d112646077c8de/src/compressed_tensors/quantization/quant_args.py#L43-L52)에 대한 양자화 스케일과 영점 전략.
- 토큰별 동적 활성화 값 양자화(또는 모든 정적 전략).
- [nn.Linear](https://pytorch.org/docs/stable/generated/torch.nn.Linear.html) 모듈뿐만 아니라 임의의 모듈 양자화.
- 이름이나 클래스로 특정 모듈을 대상으로 지정하는 기능.

최신 안정 릴리스를 얻으려면 [PyPI](https://pypi.org/project/compressed-tensors)에서 compressed-tensors를 설치하고(권장), 최신 기능을 얻으려면 소스에서 설치하세요.


=== "PyPI"

    ```bash
    pip install compressed-tensors
    ```

=== "source code"

    ```bash
    git clone https://github.com/neuralmagic/compressed-tensors
    cd compressed-tensors
    pip install -e .
    ```


Hugging Face Hub에서 호환되는 모델을 찾으려면 compressed-tensors [태그](https://huggingface.co/models?other=compressed-tensors)로 검색하세요.

미리 양자화된 모델은 직접 불러올 수 있습니다. 모델을 compressed-tensors 형식으로 양자화하려면 [llm-compressor](https://github.com/vllm-project/llm-compressor)를 참고하세요. 또는 모델을 독립적으로 만들어 compressed-tensors 설정과 함께 직렬화할 수 있습니다.

```python
from transformers import AutoModelForCausalLM

ct_model = AutoModelForCausalLM.from_pretrained("nm-testing/Meta-Llama-3.1-8B-Instruct-FP8-hf", device_map="auto")

# measure memory usage
mem_params = sum([param.nelement()*param.element_size() for param in ct_model.parameters()])
print(f"{mem_params/2**30:.4f} GB")
# 8.4575 GB
```

## 불러오기 모드

compressed-tensors 체크포인트는 가중치를 압축된 상태(fp8 또는 패킹된 int4/int8)로 저장합니다. 가중치를 실행하는 방식은 [`CompressedTensorsConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.CompressedTensorsConfig)의 두 인수로 정합니다.

| 구성 | 불러온 후의 가중치 | 실행 |
|---|---|---|
| 기본값 | compressed-tensors 형식으로 유지: 직렬화된 모든 텐서(`weight_packed`, `weight_scale`, `weight_zero_point`, ...)를 저장된 그대로 불러옴 | compressed-tensors가 레이어를 소유하고 첫 순전파에서 모델의 압축을 해제함 |
| `dequantize=True` | 불러오면서 모델 dtype(예: BF16)으로 압축 해제 | `quantization_scheme`이 남지 않은 일반 밀집 모델이므로 w8a8 활성화 값도 양자화되지 않음. 그 dtype으로 파인튜닝하거나 저장할 수 있음 |
| `use_optimized_inference=True` | 양자화된 상태로 유지 | 방식에 맞는 커널이 있는 레이어(현재 W8A8 fp8)는 커널로 실행됨. 추론 전용 |

기본값에서는 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)가 압축된 텐서를 변경 없이 다시 기록하므로, 불러온 모델이 같은 compressed-tensors 형식으로 저장됩니다.

## FP8 커널 가속

`use_optimized_inference=True`를 전달하면 가중치를 BF16으로 역양자화하는 대신, FP8 compressed-tensors 모델을 FP8로 유지하고 하드웨어 가속 FP8 커널로 행렬 곱셈을 실행합니다([torch.nn.functional.scaled_mm](https://pytorch.org/docs/stable/generated/torch.nn.functional.scaled_mm.html)이 `torch._scaled_mm_v2`를 호출하며, 이전 torch 버전에서는 `torch._scaled_mm`으로 대체됨). 추론 내내 가중치를 FP8로 유지하면 메모리 사용량이 줄고 계산 속도가 빨라집니다. 이 기능은 추론 전용이므로 파인튜닝할 때는 끄세요.

| 디바이스 | 커널 | 비고 |
|---|---|---|
| Intel XPU | `torch.nn.functional.scaled_mm` | FP8을 지원하는 모든 XPU 디바이스 |
| NVIDIA CUDA(SM89+) | `torch.nn.functional.scaled_mm` | Ada Lovelace(L4, L40), Hopper(H100), Blackwell 이상 |
| Apple silicon(MPS) | `torch.nn.functional.scaled_mm` | torch >= 2.15 필요 |
| CPU / CUDA SM80(A100) / torch < 2.15인 MPS | 대체 | `use_optimized_inference=True`가 무시되고 모델이 역양자화되어 실행됨 |

FP8 커널 경로는 다음 양자화 레이아웃을 지원합니다.

| 전략 | 예제 모델 |
|---|---|
| 채널별 동적 | [RedHatAI/Meta-Llama-3.1-8B-Instruct-FP8-dynamic](https://huggingface.co/RedHatAI/Meta-Llama-3.1-8B-Instruct-FP8-dynamic) |
| 텐서별 정적 | [RedHatAI/Meta-Llama-3.1-8B-Instruct-FP8](https://huggingface.co/RedHatAI/Meta-Llama-3.1-8B-Instruct-FP8) |

### 미리 양자화된 FP8 모델 불러오기

FP8 커널은 선택해야 사용됩니다. `use_optimized_inference=True`로 요청하면, 모델의 설정에 FP8 양자화가 지정되어 있고 지원되는 GPU가 있을 때 사용됩니다.

```python
from transformers import AutoModelForCausalLM, AutoTokenizer, CompressedTensorsConfig

model = AutoModelForCausalLM.from_pretrained(
    "RedHatAI/Meta-Llama-3.1-8B-Instruct-FP8-dynamic",
    quantization_config=CompressedTensorsConfig(use_optimized_inference=True),
    device_map="auto",
)
tokenizer = AutoTokenizer.from_pretrained("RedHatAI/Meta-Llama-3.1-8B-Instruct-FP8-dynamic")
inputs = tokenizer("Hello, how are you?", return_tensors="pt").to(model.device)
outputs = model.generate(**inputs, max_new_tokens=20)
print(tokenizer.decode(outputs[0], skip_special_tokens=True))
```

### 불러올 때 역양자화하기

`use_optimized_inference=True`가 없으면 모델은 일반적인 compressed-tensors 경로를 따릅니다. 가중치는 압축된 상태로 남고 첫 순전파에서 compressed-tensors가 압축을 해제합니다. 대신 불러오는 동안 압축을 해제하려면 `dequantize=True`를 전달하세요. 모델을 파인튜닝하거나 원래 정밀도(예: BF16)로 저장할 때 필요한 방식입니다. 결과는 일반 밀집 모델이며, compressed-tensors 방식이 연결되지 않으므로 활성화 값 양자화(예: w8a8)도 제거됩니다.

```python
from transformers import AutoModelForCausalLM, CompressedTensorsConfig

model = AutoModelForCausalLM.from_pretrained(
    "RedHatAI/Meta-Llama-3.1-8B-Instruct-FP8-dynamic",
    quantization_config=CompressedTensorsConfig(dequantize=True),
    device_map="auto",
)
```

## 모델 체크포인트

compressed-tensors 모델은 설정 항목으로 정의됩니다. 다음 예제는 [nm-testing/Meta-Llama-3.1-8B-Instruct-FP8-hf](https://huggingface.co/nm-testing/Meta-Llama-3.1-8B-Instruct-FP8-hf/blob/main/config.json)의 `config.json` 파일에서 가져온 것입니다.

압축 중과 압축 후 모두 유연하게 표현할 수 있도록 항목이 많지만, 불러오기와 추론에 필요한 항목은 몇 가지 핵심 항목으로 단순화할 수 있습니다.

```json
"quantization_config": {
  "config_groups": {
    "group_0": {
      "input_activations": {
        "num_bits": 8,
        "strategy": "tensor",
        "type": "float"
      },
      "targets": ["Linear"],
      "weights": {
        "num_bits": 8,
        "strategy": "tensor",
        "type": "float"
      }
    }
  },
  "format": "naive-quantized",
  "ignore": ["lm_head"],
  "quant_method": "compressed-tensors",
  "quantization_status": "frozen"
},
```

설정 파일은 정적 텐서별 전략을 사용해 가중치와 활성화 값을 fp8로 양자화하는 설정 그룹(`group_0`)의 양자화를 지정합니다. `ignore` 키에 나와 있듯이 `lm_head` 모듈은 양자화되지 않습니다.

모델 가중치를 더 자세히 살펴보려면 모델 카드의 [safetensors 뷰어](https://huggingface.co/nm-testing/Meta-Llama-3.1-8B-Instruct-FP8-hf?show_file_info=model.safetensors.index.json)에서 모든 [nn.Linear](https://pytorch.org/docs/stable/generated/torch.nn.Linear.html) 모듈의 양자화된 가중치, 입력 스케일, 가중치 스케일을 확인하세요.

| 텐서 | 형상 | 정밀도 |
| --- | --- | --- |
|model.layers.0.input_layernorm.weight | [4 096] | BF16|
|model.layers.0.mlp.down_proj.input_scale | [1] | BF16|
|model.layers.0.mlp.down_proj.weight | [4 096, 14 336] | F8_E4M3|
|model.layers.0.mlp.down_proj.weight_scale | [1] | BF16|
|model.layers.0.mlp.gate_proj.input_scale | [1] | BF16|
|model.layers.0.mlp.gate_proj.weight | [14 336, 4 096] | F8_E4M3|
|model.layers.0.mlp.gate_proj.weight_scale | [1] | BF16|
|model.layers.0.mlp.up_proj.input_scale| [1] |BF16|
|model.layers.0.mlp.up_proj.weight | [14 336, 4 096] | F8_E4M3|
|model.layers.0.mlp.up_proj.weight_scale | [1] | BF16|
|model.layers.0.post_attention_layernorm.weight | [4 096] |BF16|
|model.layers.0.self_attn.k_proj.input_scale | [1] | BF16|
|model.layers.0.self_attn.k_proj.weight | [1 024, 4 096]| F8_E4M3|
|model.layers.0.self_attn.k_proj.weight_scale |[1] | BF16|
|model.layers.0.self_attn.o_proj.input_scale | [1] | BF16|
|model.layers.0.self_attn.o_proj.weight | [4 096, 4 096] | F8_E4M3|
|model.layers.0.self_attn.o_proj.weight_scale | [1] | BF16|
|model.layers.0.self_attn.q_proj.input_scale | [1] | BF16|
|model.layers.0.self_attn.q_proj.weight | [4 096, 4 096] | F8_E4M3|
|model.layers.0.self_attn.q_proj.weight_scale | [1] | BF16|
|model.layers.0.self_attn.v_proj.input_scale | [1] | BF16|
|model.layers.0.self_attn.v_proj.weight | [1 024, 4 096] | F8_E4M3|
|model.layers.0.self_attn.v_proj.weight_scale | [1] | BF16|

`HFQuantizer` 통합으로 compressed-tensors 모델을 불러오면 대상 모듈이 compressed-tensors로 넘어갑니다. compressed-tensors는 확정된 `quantization_scheme`을 연결하고, `quantization_status`를 설정하고, 체크포인트에 저장된 매개변수(fp8의 `weight`와 `weight_scale`, 그리고 정적 전략에서는 `input_scale`)를 등록하고, 그 위에 자체 순전파를 설치합니다. 이 모듈들은 계속 [nn.Linear](https://pytorch.org/docs/stable/generated/torch.nn.Linear.html) 인스턴스이므로 `print`에도 그렇게 표시됩니다. 최신 compressed-tensors 버전은 더 이상 이를 `CompressedLinear` 서브클래스로 감싸지 않습니다. `lm_head`처럼 `ignore`에 나열된 모듈은 그대로 둡니다.

`dequantize=False`(기본값)이면 불러오기가 끝난 후에도 가중치가 여전히 압축되어 있으며, 첫 순전파에서 compressed-tensors가 전체 모델의 압축을 해제합니다. `dequantize=True`는 대신 각 가중치를 불러오면서 압축을 해제하므로 밀집 가중치를 얻는 데 순전파가 필요 없고, 모듈은 `quantization_scheme`이 없는 일반 밀집 레이어입니다.

```python
import torch
from transformers import AutoModelForCausalLM, CompressedTensorsConfig

model_id = "nm-testing/Meta-Llama-3.1-8B-Instruct-FP8-hf"

ct_model = AutoModelForCausalLM.from_pretrained(
    model_id,
    quantization_config=CompressedTensorsConfig(dequantize=False),
    device_map="auto",
)
q_proj = ct_model.model.layers[0].self_attn.q_proj
print(q_proj, q_proj.quantization_status)
# Linear(in_features=4096, out_features=4096, bias=False) QuantizationStatus.COMPRESSED
# ^ compressed-tensors module: fp8 weight, weight_scale, and its own forward

ct_model(input_ids=torch.tensor([[0, 1, 2]], device=ct_model.device))
print(q_proj, q_proj.quantization_status)
# Linear(in_features=4096, out_features=4096, bias=False) QuantizationStatus.DECOMPRESSED
# ^ weight is BF16 now, decompressed by that forward pass

ct_model = AutoModelForCausalLM.from_pretrained(
    model_id,
    quantization_config=CompressedTensorsConfig(dequantize=True),
    device_map="auto",
)
print(ct_model.model.layers[0].self_attn.q_proj)
# Linear(in_features=4096, out_features=4096, bias=False)      weight: BF16
```

`use_optimized_inference=True`이면 fp8 설정 그룹에 해당하는 레이어가 `CompressedTensorsFP8Linear`로 대체됩니다. 이 클래스는 행 단위 행렬 곱셈 커널이 기대하는 레이아웃으로 fp8 가중치와 스케일을 보관합니다. 이 가중치는 순전파를 포함해 계속 fp8로 유지됩니다.

```python
from transformers import AutoModelForCausalLM, CompressedTensorsConfig

ct_model = AutoModelForCausalLM.from_pretrained(
    "nm-testing/Meta-Llama-3.1-8B-Instruct-FP8-hf",
    quantization_config=CompressedTensorsConfig(use_optimized_inference=True),
    device_map="auto",
)
print(ct_model.model.layers[0].self_attn.q_proj)
# CompressedTensorsFP8Linear(in_features=4096, out_features=4096, bias=False)      weight: F8_E4M3
```
