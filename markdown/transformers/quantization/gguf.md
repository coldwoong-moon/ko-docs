<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/gguf | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GGUF

[GGUF](https://github.com/ggerganov/ggml/blob/master/docs/gguf.md)는 [GGML](https://github.com/ggerganov/ggml)을 사용한 추론용 모델을 저장하는 단일 파일 형식으로, 모델 메타데이터와 텐서를 담고 있습니다. 메모리를 크게 절약하는 많은 양자화 데이터 타입을 지원합니다([양자화 유형 표](https://hf.co/docs/hub/en/gguf#quantization-types) 참고).


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/hub/gguf-spec.png)


## GGUF 모델 불러오기

[kernels](https://huggingface.co/docs/kernels/index)를 설치하세요. 설치하지 않으면 패킹된 경로가 불러올 때의 전체 [역양자화](#dequantize)로 대체됩니다.

```bash
pip install kernels
```

Hub 커널 [ggml-org/ggml-quantization](https://huggingface.co/kernels/ggml-org/ggml-quantization)을 사용할 수 있으면 가중치가 패킹된 상태로 유지됩니다. 이 커널이 있으면 로더는 기본적으로 MPS를 사용하고 패킹된 블록에서 행렬 곱셈을 직접 실행합니다. 커널을 사용할 수 없으면 불러올 때 모델이 역양자화됩니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

model_id = "unsloth/Qwen3.5-4B-GGUF"
filename = "Qwen3.5-4B-Q4_K_M.gguf"

model = AutoModelForCausalLM.from_pretrained(model_id, gguf_file=filename)
tokenizer = AutoTokenizer.from_pretrained(model_id, gguf_file=filename)
```

Qwen3.5 MoE도 같은 방법으로 불러옵니다.

```py
moe_model_id = "unsloth/Qwen3.5-35B-A3B-GGUF"
moe_filename = "Qwen3.5-35B-A3B-Q4_K_M.gguf"

moe_model = AutoModelForCausalLM.from_pretrained(moe_model_id, gguf_file=moe_filename)
moe_tokenizer = AutoTokenizer.from_pretrained(moe_model_id, gguf_file=moe_filename)
```

패킹된 경로는 현재 Qwen3.5와 Qwen3.5 MoE를 지원합니다. 패킹된 상태로 불러올 때는 MPS에서 더 빠른 float32를 자동으로 사용합니다. 다른 `dtype`을 설정하면 로더가 경고를 반환합니다. 다른 아키텍처는 기존 로더를 거칩니다.

## 어텐션

MPS에 kernels가 설치되어 있으면 GGUF 파일을 불러올 때 [ggml-attn](https://huggingface.co/kernels/ggml-org/ggml-attn)이 기본 어텐션입니다. llama.cpp가 디코딩과 프리필에 사용하는 것과 같은 플래시 어텐션 커널입니다. 커널을 가져올 수 없으면 모델은 기존 어텐션 구현을 유지합니다. `attn_implementation`(예: `"sdpa"`)을 전달하면 항상 그 값이 우선합니다.

명시적으로 전달할 수도 있습니다.

```py
model = AutoModelForCausalLM.from_pretrained(
    model_id, gguf_file=filename, attn_implementation="ggml-org/ggml-attn"
)
```

## 역양자화

역양자화는 불러올 때 모든 가중치를 언패킹해 일반 밀집 모델로 되돌립니다. 빠른 압축 경로를 적용할 수 없을 때의 대체 방법입니다. [`GgufConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.GgufConfig)로 명시적으로 요청할 수도 있습니다.

```py
import torch

from transformers import AutoModelForCausalLM, GgufConfig

quantization_config = GgufConfig(dequantize=True)
model = AutoModelForCausalLM.from_pretrained(
    model_id, gguf_file=filename, quantization_config=quantization_config, dtype=torch.bfloat16
)
```

전달한 `dtype`의 일반 밀집 모델을 얻습니다.

Qwen3.5와 Qwen3.5 MoE 이외의 아키텍처는 항상 역양자화하는 기존 로더를 거칩니다.

!!! tip

    기존 로더는 Llama, Mistral, Qwen2, Qwen2Moe, Phi3, Bloom, Falcon, StableLM, GPT2, Starcoder2 [등](https://github.com/huggingface/transformers/blob/main/src/transformers/integrations/ggml.py)을 지원합니다.


## 서빙

[transformers serve](../serve-cli/serving.md)는 저장소의 각 `.gguf` 파일을 별도의 모델로 나열합니다. 저장소 하나에 여러 양자화 버전이 있어 ID로 어떤 것을 불러올지 나타내야 하므로, GGUF 모델의 이름은 `<repo>:<file>.gguf`입니다. 요청에서도 같은 방식으로 이름을 지정합니다.

```shell
transformers serve unsloth/Qwen3.5-4B-GGUF:Qwen3.5-4B-Q4_K_M.gguf
```
