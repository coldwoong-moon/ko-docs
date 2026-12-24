<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/compile | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 컴파일하기

양자화는 메모리를 절약하지만, 모든 행렬 곱셈 안에서 가중치를 역양자화하면 생성이 bf16보다 느려질 수 있습니다. [torch.compile](../perf_torch_compile.md)은 이 작업을 최적화된 커널로 융합해 속도를 상당히 회복합니다.

## generate에서 자동으로 컴파일하기

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 다음 조건을 모두 충족하면 모델의 순전파를 자동으로 컴파일합니다.

- 양자화 방법이 컴파일을 지원합니다([compressed-tensors](compressed_tensors.md), [세분화된 FP8](finegrained_fp8.md), [GGUF](gguf.md), [NVFP4](nvfp4.md), [torchao](torchao.md)).
- 모델이 [정적 캐시](../kv_cache.md#fixed-size-cache)처럼 크기가 고정된 캐시를 사용합니다.
- 모델이 CUDA, XPU, Neuron, TPU, MPS 중 하나에서 실행됩니다.
- 모델의 어떤 부분도 CPU나 디스크로 오프로딩되지 않습니다.

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 `cache_implementation="static"`을 전달합니다. 아래 예제는 [torchao](torchao.md) int8 가중치 전용 양자화를 사용합니다.

```py
import torch
from torchao.quantization import Int8WeightOnlyConfig
from transformers import AutoModelForCausalLM, AutoTokenizer, TorchAoConfig

model_id = "Qwen/Qwen3-0.6B"
model = AutoModelForCausalLM.from_pretrained(
    model_id,
    quantization_config=TorchAoConfig(quant_type=Int8WeightOnlyConfig()),
    device_map="cuda",
)
tokenizer = AutoTokenizer.from_pretrained(model_id)

inputs = tokenizer("The capital of France is", return_tensors="pt").to(model.device)
outputs = model.generate(**inputs, max_new_tokens=32, cache_implementation="static")
print(tokenizer.decode(outputs[0], skip_special_tokens=True))
```

모델을 컴파일하는 동안 처음 몇 번의 호출은 느립니다. 이후 형상이 같은 호출은 컴파일된 커널을 재사용합니다.

자동 컴파일을 끄려면 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 `disable_compile=True`를 전달합니다.
