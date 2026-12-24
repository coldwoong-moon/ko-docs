<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/overview | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 개요

양자화는 모델의 가중치를, 때로는 활성화 값까지 더 적은 비트로 저장해 모델에 필요한 메모리를 줄입니다. 모델은 보통 매개변수당 2바이트를 차지하는 bf16으로 불러옵니다. 8B 모델의 가중치에는 bf16에서 약 16GB, 8비트에서 약 8GB, 4비트에서 약 4~5GB가 필요합니다. 비트를 줄이면 정확도가 어느 정도 떨어지며, 각 양자화 방법은 메모리, 속도, 정확도를 서로 다르게 절충합니다.

Transformers는 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)를 통해 20개가 넘는 양자화 방법을 통합하므로, 어떤 방법을 선택하든 같은 불러오기 코드를 사용합니다.

## 양자화된 모델을 사용하는 두 가지 방법

양자화를 사용하는 방법은 체크포인트가 이미 양자화되어 있는지에 따라 다릅니다.

| 가지고 있는 것 | 할 일 | 방법 |
|---|---|---|
| 전체 정밀도 체크포인트 | `from_pretrained`에 양자화 설정을 전달하면 가중치를 불러오면서 양자화합니다. | [불러오면서 모델 양자화하기](#quantize-a-model-while-loading) |
| 이미 양자화된 체크포인트 | 양자화 설정 없이 `from_pretrained`를 호출합니다. Transformers가 체크포인트의 `config.json`이나 지정한 GGUF 파일에서 방법을 읽습니다. | [미리 양자화된 체크포인트 불러오기](#load-a-pre-quantized-checkpoint) |

AWQ, AutoRound, AQLM, compressed-tensors, GGUF 같은 일부 방법은 체크포인트에서만 불러올 수 있습니다. 먼저 해당 방법의 자체 라이브러리로 모델을 양자화한 다음 결과를 Transformers에서 불러옵니다.

## 불러오면서 모델 양자화하기

해당 방법의 설정 클래스를 만들어 `quantization_config`에 전달합니다. 아래 예제는 [bitsandbytes](bitsandbytes.md)로 8B 모델을 4비트로 불러옵니다.

```py
import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

quantization_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_compute_dtype=torch.bfloat16,
)
model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B-Instruct",
    quantization_config=quantization_config,
    device_map="auto",
)
```

이 그룹의 모든 방법에는 [`TorchAoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.TorchAoConfig)나 [`BitsAndBytesConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.BitsAndBytesConfig) 같은 자체 설정 클래스가 있습니다. 대부분은 보정(calibration) 데이터세트가 필요하지 않습니다. 모델을 불러오는 동안 데이터세트로 보정하는 [GPTQ](gptq.md)는 예외입니다.

## 미리 양자화된 체크포인트 불러오기

미리 양자화된 체크포인트는 `config.json`에 `quantization_config`를 저장합니다. `from_pretrained`가 이를 찾으면 일치하는 양자화기가 자동으로 선택됩니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "TheBloke/zephyr-7B-alpha-AWQ",
    device_map="auto",
)
print(model.config.quantization_config.quant_method)
```

체크포인트를 불러오기 전에 해당 방법이 의존하는 라이브러리를 설치하세요. 각 방법의 페이지에 설치할 항목이 나와 있습니다. 실행할 커널 백엔드 같은 불러오기 옵션을 바꾸려면 같은 타입의 설정을 전달합니다. 그 옵션은 체크포인트에 저장된 옵션과 병합됩니다.

### GGUF 체크포인트

GGUF 체크포인트는 가중치, 설정, 토크나이저를 담은 하나의 파일이며, `from_pretrained`가 읽을 `config.json`이 없습니다. `gguf_file`로 파일 이름을 지정하세요.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "unsloth/Qwen3.5-4B-GGUF",
    gguf_file="Qwen3.5-4B-Q4_K_M.gguf",
)
```

대부분의 GGUF 모델은 불러오면서 전체 정밀도로 역양자화되므로 양자화되지 않은 모델만큼 메모리를 사용합니다. 가중치가 압축된 상태로 유지되는 것은 [kernels](https://huggingface.co/docs/kernels/index) 패키지가 설치된 MPS에서 Qwen3.5와 Qwen3.5 MoE를 사용할 때뿐입니다. 자세한 내용은 [GGUF](gguf.md)를 참고하세요.

## 양자화된 모델 저장하기

양자화된 가중치와 그 `quantization_config`를 저장하려면 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)나 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.push_to_hub)를 호출합니다. 모든 방법이 양자화된 가중치를 저장할 수 있는 것은 아닙니다.

## 방법 선택하기

[방법 선택하기](selecting.md)에서는 일반적인 목표에 맞는 출발점을 추천하고, 하드웨어, 비트 폭, 저장, 파인튜닝, `torch.compile` 지원을 기준으로 모든 방법을 비교합니다. 각 정밀도에서 모델이 하드웨어의 메모리에 들어가는지 확인하려면 [양자화 선택 도구](https://huggingface.co/spaces/stevhliu/quantization-picker)를 사용하세요.

## 그 밖의 도구

다음 도구들은 Transformers 밖에서 모델을 양자화합니다.

- [Optimum](https://huggingface.co/docs/optimum/index)은 Intel CPU와 ONNX Runtime 같은 특정 하드웨어와 런타임에 맞게 모델을 양자화합니다.
- Hub Space는 모델을 양자화하고 결과를 계정에 푸시합니다: [bitsandbytes](https://huggingface.co/spaces/bnb-community/bnb-my-repo), [GGUF](https://huggingface.co/spaces/ggml-org/gguf-my-repo), [MLX](https://huggingface.co/spaces/mlx-community/mlx-my-repo).

## 자료

- [Quantization Fundamentals with Hugging Face](https://www.deeplearning.ai/short-courses/quantization-fundamentals-with-hugging-face/) 강좌
- [Quantization in Depth](https://www.deeplearning.ai/short-courses/quantization-in-depth) 강좌

## 다음 단계

- 양자화 방식, 세분성, 기법의 동작 원리는 [양자화 개념](concept_guide.md)을 읽어 보세요.
- 긴 생성 중에 메모리를 절약하려면 [양자화된 캐시](../kv_cache.md#quantized-cache)로 KV 캐시를 양자화하세요.
- 모델을 내보내면서 양자화하려면 [내보내기 양자화](../exporters_quantization.md)를 참고하세요.
- 새 방법을 기여하려면 [양자화 방법 기여하기](contribute.md)를 참고하세요.
