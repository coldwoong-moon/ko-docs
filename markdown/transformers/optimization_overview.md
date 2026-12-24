<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/optimization_overview | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 개요

Transformers는 모델을 빠르고 저렴하고 쉽게 이용할 수 있게 하는 여러 추론 최적화 기법을 제공합니다. 메모리 트래픽을 줄이는 대체 어텐션 메커니즘, 실행 속도를 높이는 코드 컴파일, 처리량을 높이는 최적화된 커널 등이 있습니다. 최고의 성능을 얻으려면 이 기법들을 함께 사용하세요.

디바이스 설정과 하드웨어별 구성은 [하드웨어](hardware.md) 가이드를 참고하세요. 아래 최적화를 적용하기 전에 사용하는 하드웨어에서 어떤 기법이 지원되는지 확인하세요.

!!! info "에이전트 프롬프트"

    사용자가 Transformers 추론 작업에 맞는 최적화를 선택하도록 도우세요. 먼저 모델을 불러올 때, 긴 입력을 처리할 때, 더 긴 시퀀스를 생성할 때, 동시 요청을 처리할 때 중 언제 메모리나 속도가 문제가 되는지 파악하세요. 변경을 추천하기 전에 아래에서 해당하는 가이드를 사용하고, 사용자의 모델과 하드웨어가 지원되는지 확인하세요.

    1. 모델과 리비전, 라이브러리 버전, GPU와 사용 가능한 VRAM, CPU RAM, 입력 길이, 생성 제한, 배치 크기, 동시 요청 수를 물어보세요. 빠진 세부 정보에 따라 추천이 달라질 수 있다면 추가로 질문하고, 가정한 내용을 밝히세요.
    2. 문제가 발생하는 지점을 기준으로 조사할 대상을 선택하세요. 불러올 때의 메모리는 모델 가중치와 불러오기 설정을, 생성된 시퀀스가 길어질 때는 KV 캐시를, 긴 입력에서는 어텐션 할당을, 동시 요청에서는 요청별 상태와 스케줄링을 확인하세요. 가중치 양자화와 KV 캐시 양자화는 별개의 설정으로 다루세요.
    3. 변경은 한 번에 하나씩 추천하세요. 모델과 하드웨어의 호환성을 확인한 다음, 같은 대표 작업에서 최대 GPU 메모리, 지연 시간이나 처리량, 출력 품질을 측정하세요. 입력 길이, 생성 길이, 동시성을 줄이는 경우 작업 측면의 절충으로 설명하세요.
    4. 제안하는 구성, 이를 뒷받침하는 문서, 예상되는 절충, 해결되지 않은 호환성 문제, 검증 절차를 보고하세요. 측정값과 추정값을 구분하세요. 작업을 실행할 수 없다면 메모리에 들어가는지와 성능이 검증되지 않았다고 말하세요.


!!! note

    메모리와 속도는 밀접하게 관련되어 있지만 같은 것은 아닙니다. 메모리 사용량을 줄이면 옮겨야 할 데이터가 적어지므로 모델이 "더 빨라집니다". 순수한 속도 최적화는 메모리를 항상 줄이지는 않으며 때로는 사용량을 늘립니다. 사용 사례와 하드웨어에 따라 알맞은 최적화를 선택하세요.


최적화 기법을 고를 때는 아래 표를 사용하세요.

| 기법 | 속도 | 메모리 |
|---|:---:|:---:|
| [컴파일](#compilation) | ✅ | |
| [어텐션 백엔드](#attention-backends) | ✅ | ✅ |
| [커널](#kernels) | ✅ | ✅ |
| [양자화](#quantization) | ✅ | ✅ |
| [캐싱](#caching) | ✅ | ✅ |
| [병렬 처리](#parallelism) | ✅ | |
| [연속 배치](#continuous-batching) | ✅ | |

이 가이드는 Transformers 최적화를 빠르게 시작하는 방법을 안내합니다.

## 컴파일

[torch.compile](perf_torch_compile.md)은 Python 오버헤드를 줄이고, 연산을 융합하고, 형상과 하드웨어에 맞게 조정된 커널을 만듭니다. 첫 실행에서 준비가 이루어지고 이후 실행에서는 더 빠른 컴파일된 경로를 사용합니다.

[고정 크기 캐시](kv_cache.md#fixed-size-cache)를 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 전달하면 `torch.compile`이 자동으로 실행됩니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", dtype=torch.float16, device_map="auto")
input = tokenizer("The French Bread Law states", return_tensors="pt").to(model.device)

output = model.generate(**input, do_sample=False, max_new_tokens=20, cache_implementation="static")
tokenizer.batch_decode(output, skip_special_tokens=True)[0]
```

!!! warning

    모델이 단계마다 재컴파일되지 않도록 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate) 밖에서 `torch.compile(model)`을 호출하지 마세요.


## 어텐션 백엔드

대체 [어텐션 백엔드](attention_interface.md)는 메모리 트래픽을 줄입니다. 예를 들어 FlashAttention은 어텐션 계산을 타일로 나누고 큰 중간 텐서를 피해 메모리 사용량을 줄입니다.

최적화된 어텐션 백엔드를 불러오려면 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에서 `attn_implementation`을 설정합니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", attn_implementation="flash_attention_2")
```

## 커널

커널은 연산을 융합해 처리량을 높이고 메모리 사용량을 줄입니다. [Kernels](https://huggingface.co/docs/kernels/en/index) 라이브러리는 [Hub](https://huggingface.co/kernels-community)에서 최적화된 계산 커널을 유연하고 버전에 안전한 방식으로 불러옵니다.

아래 예제는 패키지를 설치하지 않고 최적화된 FlashAttention-2 커널을 불러옵니다.

```py
import torch
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B", attn_implementation="kernels-community/flash-attn2"
)
```

## 양자화

[양자화](quantization/overview.md)는 모든 매개변수의 크기를 줄입니다. 그러면 메모리 사용량이 줄고 더 많은 연산을 수행할 수 있어 속도가 빨라집니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)의 `quantization_config` 인수에 양자화 설정을 전달합니다. 양자화 백엔드마다 설정과 인수가 다릅니다. 아래 예제는 [bitsandbytes](quantization/bitsandbytes.md) 백엔드로 모델을 4비트로 양자화하고 계산 dtype을 설정합니다.

```py
import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

bnb_config = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.bfloat16)

model = AutoModelForCausalLM.from_pretrained(
    "allenai/Olmo-3-7B-Think", quantization_config=bnb_config
)
```

## 캐싱

[캐싱](kv_cache.md)은 토큰마다 과거의 키와 값을 다시 계산하는 대신 재사용해 생성 속도를 높입니다. 과거의 키와 값을 저장하는 메모리 비용을 상쇄하고 줄이기 위해 Transformers는 캐시를 CPU로 오프로딩하는 기능을 지원합니다. 현재 레이어만 GPU에 남습니다.

캐시 전략을 설정하려면 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)의 `cache_implementation` 인수를 사용합니다.

```py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B", attn_implementation="kernels-community/flash-attn2"
)
inputs = tokenizer("The Le Décret Pain states that a baguette must,", return_tensors="pt")
outputs = model.generate(**inputs, do_sample=False, max_new_tokens=50, cache_implementation="offloaded")
```

## 병렬 처리

[병렬 처리](perf_infer_gpu_multi.md)는 모델을 여러 디바이스에 분산해, 디바이스 하나에 넣기에는 너무 큰 모델도 빠르게 실행합니다. 이 방식은 샤딩 오버헤드와 결과를 동기화하는 통신 때문에 메모리를 더 많이 사용합니다.

[텐서 병렬 처리](perf_infer_gpu_multi.md)는 모델 레이어를 여러 디바이스로 나눕니다. 활성화하려면 `DistributedConfig(tp_size=N)`으로 디바이스 수를 설정하고 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다.

```py
from transformers import AutoModelForCausalLM, DistributedConfig

distributed_config = DistributedConfig(tp_size=4)
model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Meta-Llama-3-8B-Instruct",
    distributed_config=distributed_config,
)
print(model._tp_plan)
```

## 연속 배치

[연속 배치](continuous_batching.md)는 동적 스케줄링과 청크 단위 프리필로 GPU를 계속 바쁘게 유지해 처리량을 극대화합니다. [서빙](serve-cli/serving.md) 애플리케이션은 들어오는 여러 요청을 동시에 처리하는 데 이를 사용합니다.

연속 배치를 활성화하려면 [`generate_batch`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.ContinuousMixin.generate_batch)를 사용합니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.generation import ContinuousBatchingConfig, GenerationConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    attn_implementation="sdpa",
    device_map="auto",
    dtype=torch.bfloat16,
)
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")

prompts = [
    "The Le Décret Pain states that a baguette must",
    "Explain gravity in one sentence.",
    "Name the capital of France.",
]
inputs = [tokenizer.encode(p) for p in prompts]

generation_config = GenerationConfig(
    max_new_tokens=32,
    eos_token_id=tokenizer.eos_token_id,
    pad_token_id=tokenizer.pad_token_id,
    do_sample=False,
)
continuous_batching_config = ContinuousBatchingConfig(max_batch_tokens=512)

outputs = model.generate_batch(
    inputs=inputs,
    generation_config=generation_config,
    continuous_batching_config=continuous_batching_config,
)

for request_id, output in outputs.items():
    text = tokenizer.decode(output.generated_tokens, skip_special_tokens=True)
    print(f"[{request_id}] {text}")
```
