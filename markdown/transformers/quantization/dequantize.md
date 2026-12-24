<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/dequantize | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 역양자화하기

역양자화는 양자화된 가중치를 bf16 같은 더 높은 정밀도의 dtype으로 되돌립니다. 모델 전체를 파인튜닝하거나, 해당 방법의 커널이 지원하지 않는 하드웨어에서 실행하거나, 다른 형식으로 변환하려면 모델을 역양자화하세요. 결과는 양자화되지 않은 모델만큼 메모리를 사용하며, 반올림으로 잃은 정확도는 회복되지 않습니다.

Transformers는 방법에 따라 두 가지 방식으로 역양자화합니다.

| 방법 | 역양자화하는 방식 |
|---|---|
| [bitsandbytes](bitsandbytes.md), [HIGGS](higgs.md) | 불러온 후 [`dequantize`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.dequantize)를 호출합니다. |
| [compressed-tensors](compressed_tensors.md), [세분화된 FP8](finegrained_fp8.md), [GGUF](gguf.md), [Metal](metal.md), [MXFP4](mxfp4.md) | 불러올 때 해당 방법의 설정에 `dequantize=True`를 전달합니다. |

다른 방법에서는 [`dequantize`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.dequantize)에서 `NotImplementedError`가 발생합니다.

## 불러온 후 역양자화하기

불러온 모델에서 [`dequantize`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.dequantize)를 호출합니다. 기본값은 모델을 불러올 때의 dtype입니다. 다른 dtype을 선택하려면 `dtype`을 전달하세요.

```py
import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    quantization_config=BitsAndBytesConfig(load_in_4bit=True),
    device_map="auto",
)
model = model.dequantize(dtype=torch.bfloat16)
```

[`dequantize`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.dequantize)는 `quantization_config`도 제거하므로, [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)는 일반적인 전체 정밀도 체크포인트를 저장합니다.

## 불러오면서 역양자화하기

지원하는 방법의 설정에 `dequantize=True`를 전달합니다. 가중치를 불러오면서 역양자화하므로 양자화된 커널은 전혀 사용되지 않습니다. 아래 예제는 gpt-oss의 MXFP4 가중치를 bf16으로 불러옵니다.

```py
from transformers import AutoModelForCausalLM, Mxfp4Config

model = AutoModelForCausalLM.from_pretrained(
    "openai/gpt-oss-20b",
    quantization_config=Mxfp4Config(dequantize=True),
    device_map="auto",
)
```

일부 방법은 커널을 실행할 수 없을 때 자동으로 역양자화합니다. 예를 들어 [GGUF](gguf.md)는 파일의 양자화 유형을 지원하는 커널이 없으면 역양자화로 대체합니다.
