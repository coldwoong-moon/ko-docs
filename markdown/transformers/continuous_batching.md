<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/continuous_batching | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 연속 배치

연속 배치는 생성 단계마다 배치를 동적으로 다시 스케줄링해 GPU 활용률을 최대화합니다. 요청이 끝나면 배치 전체가 완료되기를 기다리지 않고 새 요청이 바로 합류합니다. GPU는 가득 찬 상태를 유지하고 처리량도 높게 유지됩니다.

!!! tip

    프로덕션 배포에는 [transformers serve](serve-cli/serving_optims.md#continuous-batching)를 사용하세요. [`ContinuousBatchingManager`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager)를 기반으로 하며 OpenAI 호환 HTTP 엔드포인트를 노출합니다.


## generate_batch

연속 배치는 [`generate_batch`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.ContinuousMixin.generate_batch)를 통해 지원됩니다. 토큰화된 프롬프트의 리스트를 전달하면 모두 완료되었을 때 전체 결과를 돌려받습니다. `generate_batch`는 스케줄링을 내부에서 처리하며 모든 요청이 완료될 때까지 블로킹합니다.

서빙과 스트리밍에는 [ContinuousBatchingManager](#continuousbatchingmanager)를 직접 사용해 요청을 관리하세요.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.generation import ContinuousBatchingConfig, GenerationConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-4B",
    attn_implementation="flash_attention_2",
    device_map="auto",
    dtype=torch.bfloat16,
)
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-4B")

prompts = [
    "What's up?",
    "Name a cat breed.",
    "Write a detailed history of quantum mechanics.",
]
inputs = [tokenizer.encode(p) for p in prompts]

generation_config = GenerationConfig(
    max_new_tokens=64,
    eos_token_id=tokenizer.eos_token_id,
)

outputs = model.generate_batch(inputs=inputs, generation_config=generation_config)

for request_id, output in outputs.items():
    text = tokenizer.decode(output.generated_tokens, skip_special_tokens=True)
    print(f"[{request_id}] {text}")
```


## ContinuousBatchingManager

[`ContinuousBatchingManager`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager)는 백그라운드 스레드를 실행하며, 요청 제출과 결과 조회를 따로 할 수 있게 합니다. 생성 단계마다 완료된 요청을 확인하고 새 요청이 배치에 합류하도록 스케줄링합니다. 스트리밍, 실시간 서빙, 또는 도착하는 대로 요청을 제출할 때 유용합니다.

[`continuous_batching_context_manager`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.ContinuousMixin.continuous_batching_context_manager)를 사용해 관리자를 안전하게 시작하고 중지하세요. 아래 예제에는 길이가 다양한 입력이 들어 있습니다. 가장 짧은 프롬프트가 완료되면 바로 배치에서 빠지고 더 긴 프롬프트는 생성을 계속합니다. 정적 배치에서는 모두 같은 길이로 패딩해야 합니다. 연속 배치는 완료된 프롬프트의 자리를 비워 다음 프롬프트를 바로 처리할 수 있게 합니다.

```py
with model.continuous_batching_context_manager(generation_config=generation_config) as manager:
    manager.add_request(
        input_ids=tokenizer.encode("Write a detailed history of quantum mechanics."),
        request_id="long",
        max_new_tokens=512,
    )
    manager.add_request(
        input_ids=tokenizer.encode("What's up?"),
        request_id="short_0",
        max_new_tokens=32,
    )
    manager.add_request(
        input_ids=tokenizer.encode("Name a cat breed."),
        request_id="short_1",
        max_new_tokens=32,
    )

    for result in manager:
        text = tokenizer.decode(result.generated_tokens, skip_special_tokens=True)
        print(f"[{result.request_id}] {text}")
```

[`init_continuous_batching`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.ContinuousMixin.init_continuous_batching)을 호출해 수명 주기를 직접 관리할 수도 있습니다.

```py
manager = model.init_continuous_batching(generation_config=generation_config)
manager.start()

# submit and retrieve requests...
```

### 관리자 종료하기

관리자는 백그라운드 스레드를 실행하고 분산 리소스를 보유합니다. 진행 중인 작업을 어떻게 할지 선택할 수 있도록 종료는 두 단계로 이루어집니다.

[`stop`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager.stop)을 호출해 백그라운드 스레드를 멈춥니다. 기본적으로 관리자는 새 제출을 받지 않으며, 대기 중인 요청과 활성 요청이 끝날 때까지 기다린 후 스레드를 종료합니다.

```py
manager.stop()
```

대기 중인 작업을 즉시 포기하려면 `hard_stop=True`를 전달합니다. 대기 중인 요청과 활성 요청은 완료되는 대신 `RuntimeError`로 실패합니다.

```py
manager.stop(hard_stop=True)
```

`stop`을 호출한 후에는 [`add_request`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager.add_request)와 [`add_requests`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager.add_requests)가 새 제출을 버리고 경고를 기록합니다. `start`를 다시 호출해 같은 관리자로 다른 생성 세션을 실행할 수 있습니다.

[`destroy`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager.destroy)를 호출해 분산 리소스를 해제합니다. `destroy`는 관리자가 아직 실행 중이면 먼저 중지하며, 이후에는 관리자를 다시 시작할 수 없습니다. 프로세스가 끝날 때까지 연속 배치를 더 이상 사용하지 않을 때 사용하세요.

```py
manager.destroy()
```

[`continuous_batching_context_manager`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.ContinuousMixin.continuous_batching_context_manager)가 이 과정을 처리합니다. 종료할 때 `stop`을 호출하며, `persistent_manager=True`를 전달해 다음 세션을 위해 관리자를 모델에 캐시하지 않는 한 `destroy`도 호출합니다.

### 요청 추가하기

[`add_request`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager.add_request)는 요청 하나를 제출합니다. `request_id`를 지정하거나 관리자가 자동으로 생성하게 하세요.

```py
manager.add_request(input_ids=input_ids, request_id="my_request")
```

[`add_requests`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager.add_requests)는 한 번에 배치를 제출합니다. 블록 공유가 활성화되어 있으면 접두사 캐시 적중을 최대화하도록 입력을 자동으로 정렬합니다.

```py
manager.add_requests(inputs=inputs)
```

[`cancel_request`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager.cancel_request)로 요청을 취소합니다.

```py
manager.cancel_request(request_id="my_request")
```

### 요청별 샘플링 매개변수

같은 순전파 안에서 요청마다 `temperature`, `top_k`, `top_p`를 독립적으로 적용하려면 `per_request_processors`를 활성화하세요. 그러면 요청마다 다른 샘플링 매개변수(예: 온도가 높은 창의적인 출력과 온도가 낮은 정확한 출력)를 사용할 수 있습니다.

```py
cb_config = ContinuousBatchingConfig(per_request_processors=True)

# each request gets its own sampling parameters
manager.add_request(input_ids=inputs_a, temperature=0.9, top_p=0.95)
manager.add_request(input_ids=inputs_b, temperature=0.1, top_k=10)
```

실행 시 관련 로짓 프로세서가 만들어지려면 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)의 각 매개변수가 기본값이 아닌 값이어야 합니다. 예를 들어 요청별 온도 제어를 지원하려면 `temperature`를 `None`이나 `1`이 아닌 값으로 설정하세요. 그 후에도 온도가 `1`인 요청을 만들 수 있습니다.

### 결과 가져오기

관리자를 순회하면 결과를 도착하는 대로 받습니다.

```py
for result in manager:
    print(tokenizer.decode(result.generated_tokens, skip_special_tokens=True))
```

[`get_result`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager.get_result)는 출력 큐에서 다음 결과를 가져옵니다. 특정 요청만 걸러 내려면 `request_id`를 전달하세요. 큐의 다음 결과가 일치하지 않으면 결과를 큐에 다시 넣고 메서드는 `None`을 반환합니다.

```py
# next available result
result = manager.get_result()

# filter for a specific request
result = manager.get_result(request_id="my_request")
```

### 스트리밍

요청에 `streaming=True`를 설정한 다음 [`request_id_iter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager.request_id_iter)를 사용해 토큰이 생성되는 대로 부분 출력을 순회합니다.

```py
from transformers.generation.continuous_batching import RequestStatus

manager.add_request(input_ids=input_ids, request_id="streamed", streaming=True)

for chunk in manager.request_id_iter(request_id="streamed"):
    token = tokenizer.decode(chunk.generated_tokens[-1:], skip_special_tokens=True)
    print(token, end="", flush=True)
    if chunk.status == RequestStatus.FINISHED:
        break
```

## ContinuousBatchingConfig

[`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)는 KV 캐시, 스케줄링, CUDA 그래프, 메모리 사용량 등을 제어합니다. [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)와 별도로, `continuous_batching_config` 인수를 통해 `generate_batch`나 [`init_continuous_batching`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.ContinuousMixin.init_continuous_batching)에 전달하세요. 두 설정은 서로 다른 것을 나타냅니다. [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)는 모델 중심이며 샘플링과 중지 매개변수를 담고, [`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)는 하드웨어 중심이며 메모리와 스케줄링 매개변수를 담습니다.

!!! warning

    [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)에 `continuous_batching_config`를 설정하는 것은 사용 중단되었고 `FutureWarning`을 표시하며, v5.19에서 제거될 예정입니다.


기본적으로 `max_batch_tokens`는 `8192`이고, 사용 가능한 GPU 메모리로 상한이 정해지며 `256` 아래로는 내려가지 않습니다. `num_blocks`는 나머지 메모리를 채웁니다. 아래 표를 참고해 알맞은 기능을 고르세요.

| 기능 | 메모리 | 처리량 | 지연 시간 |
|---|---|---|---|
| `max_memory_percent` / `page_size` | ✓ KV 예산 제어 | | |
| `max_batch_tokens` | ↑ 더 큰 입력 버퍼 | ✓ 더 큰 프리필 배치 | ✓ 프리필이 병목일 때 TTFT |
| `scheduler` | | ✓ 스케줄링 정책 | ✓ TTFT |
| CUDA 그래프 | ↑ 그래프 저장 공간 | ✓ 디스패치 오버헤드 감소 | ✓ |
| 비동기 배치 | ↑ 약 2배의 I/O 버퍼 | ✓ CPU/GPU 작업 중첩 | |
| 컴파일 | ↑ 워밍업 시간만 증가 | ✓ 더 빠른 순전파 | ✓ |
| 블록 테이블 | ↑ 요청별 블록 테이블 | ✓ 더 빠른 디코딩 전용 단계 | ✓ |
| CPU 오프로딩 | ↑ 고정된 CPU 메모리 | ✓ 일부 재프리필 생략 | |
| 접두사 캐싱 | ↓ 공유 KV 블록 | ✓ 중복 프리필 생략 | ✓ TTFT |
| 페이지드 어텐션 | ↓ 단편화 없음 | ✓ 동적 배치 구성 | |
| 슬라이딩 윈도우 | ↓ 레이어별 KV 상한 | | |
| 요청별 프로세서 | | ✓ 배치별로 섞인 샘플링 매개변수 | |
| `max_requests_per_batch` | ↓ 로짓 버퍼 제한 | ✓ 배치 크기 제한 | |
| `safety_margin` | | | ✓ 디코딩 지연 시간 보호 |

```py
from transformers.generation import ContinuousBatchingConfig

cb_config = ContinuousBatchingConfig(
    max_memory_percent=0.8,
    page_size=256,           # KV cache page size in tokens
    scheduler_type="fifo",        # "fifo" or "prefill_first"
)

outputs = model.generate_batch(
    inputs=inputs,
    generation_config=generation_config,
    continuous_batching_config=cb_config,
)
```

### KV 캐시 페이지 크기

`page_size`는 전체 어텐션 페이지 하나가 한 레이어에 대해 담는 KV의 토큰 수를 설정합니다. 최소 `4`여야 하며, 그렇지 않으면 초기화할 때 `ValueError`가 발생합니다. 기본값 `256`은 대부분의 작업 부하에 적합합니다.

!!! note

    `block_size` 매개변수는 사용 중단되었으며 `page_size`로 대체되었습니다.


페이지 크기가 크면 관리 작업이 줄지만 시퀀스가 페이지 중간에서 끝날 때 공간이 낭비됩니다. 페이지가 작으면 공간 낭비는 적지만 관리 작업이 늘어납니다. 보통은 `page_size`를 조정할 필요가 없습니다. 작업 부하에 짧은 요청이 많으면 더 작은 값을 시도하세요. 매우 긴 요청이 몇 개 있으면 더 큰 값을 시도하세요. 페이지, 블록, 청크가 어떻게 맞물리는지는 [메모리 관리](continuous_batching_architecture.md#memory-management)를 참고하세요.

```py
cb_config = ContinuousBatchingConfig(page_size=128)
```

### 프리필 배치 크기

`max_batch_tokens`는 순전파 한 번의 토큰 예산, 즉 모델이 한 번에 처리하는 쿼리 토큰의 최대 개수를 설정합니다. 예산이 클수록 프리필마다 더 많은 프롬프트 토큰을 넣으므로, 프롬프트가 많은 작업 부하에서 프리필 처리량이 늘고 첫 토큰까지의 시간이 줄어듭니다. 스케줄러는 예산을 넘는 프롬프트를 여러 단계로 나눕니다. 너무 큰 프롬프트를 처리하는 방식은 [청크 단위 프리필](continuous_batching_architecture.md#chunked-prefill)을 참고하세요.

기본적으로 `max_batch_tokens`는 `8192`입니다. 배치별 입력 텐서가 KV 캐시의 공간을 빼앗지 않도록 값은 사용 가능한 GPU 메모리로 상한이 정해지며, `256` 아래로는 내려가지 않습니다. 남은 메모리가 적은 GPU에서는 이 상한 때문에 `8192`보다 낮아집니다.

`max_batch_tokens`와 `num_blocks`는 같은 메모리 예산을 사용하므로 서로 절충 관계에 있습니다. 토큰 예산이 크면 더 큰 입력 버퍼를 할당하므로 동시 요청이나 긴 요청에 쓸 KV 캐시 블록이 줄어듭니다. 사용할 수 있는 메모리가 많으면 `max_batch_tokens`를 높여 프리필 처리량을 늘리고, KV 블록에 쓸 메모리를 더 확보하거나 메모리 부족 오류를 피하려면 낮추세요.

```py
cb_config = ContinuousBatchingConfig(max_batch_tokens=16384)
```

### 배치와 스케줄링 제한

`max_requests_per_batch`는 순전파 한 번에 실행되는 요청 수를 제한합니다. 모델은 배치 토큰 수와 어휘 크기에 따라 크기가 정해지는 로짓 텐서를 만들며, 이 텐서는 샘플링을 위해 `fp32`로 변환되어 메모리 사용량이 두 배가 됩니다. 각 요청에는 다음 토큰 예측 하나만 필요하므로, 상한이 작을수록 이 텐서가 작게 유지되어 어휘가 큰 모델에서 프리필이 많은 배치를 처리할 때 메모리 부족 오류를 피할 수 있습니다. 기본적으로 제출된 프롬프트 수로 설정되고, 알 수 없으면 1024를 사용하며, 이후 `max_batch_tokens`와 `num_blocks`에 맞게 제한됩니다.

```py
cb_config = ContinuousBatchingConfig(max_requests_per_batch=256)
```

`safety_margin`은 남은 캐시 용량의 일부를 활성 요청을 위해 남겨 둡니다. 남은 용량이 `safety_margin`(전체 캐시 크기에 대한 비율) 아래로 떨어지면 스케줄러는 새 프리필을 받지 않고 이미 진행 중인 디코딩 요청만 계속합니다. 이는 새 요청을 시작하는 것보다 활성 작업을 끝내는 것을 우선하므로 디코딩 지연 시간을 보호하고 [오프로딩](continuous_batching_architecture.md#offloading)을 늦춥니다. 값은 `0`과 `1` 사이여야 하며, `0`이면 여유분을 사용하지 않습니다.

```py
cb_config = ContinuousBatchingConfig(safety_margin=0.15)
```

기본값은 스케줄러에 따라 다릅니다. FIFO 스케줄러에서는 `0.15`이고 `prefill_first`에서는 `0.0`입니다. 여유분이 스케줄링과 상호 작용하는 방식은 [승인](continuous_batching_architecture.md#admission)을 참고하세요.

### 로그 확률

[`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)는 `return_logprobs=True`일 때 생성된 각 토큰의 로그 확률을 반환합니다. 로그 확률이 일부 학습 루프의 입력이 되는 강화 학습에 유용합니다.

```py
cb_config = ContinuousBatchingConfig(return_logprobs=True)

# generate_batch()

for request_id, output in outputs.items():
    for token_id, log_prob in zip(output.generated_tokens, output.logprobs):
        token = tokenizer.decode([token_id])
        print(f"{token} | logprob: {log_prob}")
```

### CUDA 그래프

CUDA 그래프는 GPU 실행 그래프를 한 번 기록하고 형상이 일치하는 배치에서 재생해 CPU 디스패치 오버헤드를 없앱니다. `use_cuda_graph=True`로 명시적으로 활성화하세요.

```py
cb_config = ContinuousBatchingConfig(use_cuda_graph=True)
```

관리자는 두 종류의 배치를 실행하며, 종류마다 자체 그래프가 있습니다.

- varlen 배치에는 쿼리 토큰 수가 제각각인 요청이 있습니다. 예를 들어 프리필 청크와 디코딩 요청이 섞여 있습니다.
- 디코딩 배치에는 요청마다 쿼리 토큰이 하나 있습니다.

한 종류에만 그래프를 사용하려면 `use_cuda_graph`에 `(varlen, decode)` 튜플을 전달할 수도 있습니다.

활성화하면 관리자는 형상이 반복되고 그래프가 재사용되도록 쿼리와 KV 길이를 고정된 간격으로 패딩합니다. `q_padding_interval_size`와 `kv_padding_interval_size` 값이 작을수록 패딩에 낭비되는 계산이 줄지만, 그래프가 기록하고 저장해야 할 고유한 형상이 많아져 메모리를 더 사용합니다. 디코딩 배치는 대신 요청 수를 `max_requests_per_batch`까지 2의 거듭제곱으로 패딩합니다.

패딩된 크기는 그래프 키가 되며, 새 키가 나오면 새 그래프를 캡처합니다. 키에는 요청의 가장 긴 쿼리도 들어 있습니다. 이 값은 varlen 배치에서는 패딩된 쿼리 토큰 수이고 디코딩 배치에서는 1이므로, varlen 배치와 디코딩 배치는 그래프를 공유하지 않습니다. [블록 테이블](#block-table)을 사용하는 디코딩 배치는 인덱스로 KV를 읽지 않으므로, 키에 쿼리 토큰 수와 가장 긴 쿼리만 들어 있습니다.

```py
cb_config = ContinuousBatchingConfig(
    use_cuda_graph=True,
    q_padding_interval_size=64,
    kv_padding_interval_size=16384,
)
```

### 비동기 배치

비동기 배치는 다음 배치의 CPU 스케줄링과 현재 배치의 GPU 계산을 겹쳐서 수행합니다. CUDA 그래프가 필요하며 입력 텐서에 사용하는 VRAM이 대략 두 배가 됩니다.

```py
cb_config = ContinuousBatchingConfig(
    use_cuda_graph=True,
    use_async_batching=True,
)
```

### 컴파일

`default_compile_level`은 모델의 순전파에 `torch.compile`을 적용합니다. 컴파일은 한 번의 워밍업 비용을 치르고 생성 중에 더 빠른 순전파를 얻습니다. 레벨이 높을수록 더 적극적으로 최적화하므로 처리량은 늘지만 워밍업이 길어집니다. 테스트와 벤치마크 반복에는 레벨을 낮게 유지하고, 많은 요청에 걸쳐 워밍업 비용이 회수되는 장시간 서빙 작업 부하에는 높이세요.

레벨의 범위는 `0`부터 `3`까지입니다. 레벨 `0`이 기본값이며 컴파일을 완전히 건너뜁니다.

| 레벨 | `mode` | `dynamic` | 절충 |
|---|---|---|---|
| 0 | — | — | 컴파일하지 않음(기본값), 가장 빠른 시작 |
| 1 | `default` | `True` | 약간의 속도 향상, 짧은 워밍업 |
| 2 | `max-autotune-no-cudagraphs` | `True` | 더 큰 속도 향상, 더 긴 워밍업 |
| 3 | `max-autotune-no-cudagraphs` | `False` | 최고의 처리량, 가장 긴 워밍업 |

```py
cb_config = ContinuousBatchingConfig(default_compile_level=1)
```

레벨은 varlen 배치와 디코딩 배치에 기본 [`CompileConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.CompileConfig)를 제공합니다. 명시적 설정이 없는 배치 종류에만 적용되므로, `varlen_compile_config`와 `decode_compile_config`를 설정하면 그 값이 우선합니다. FlashAttention에서는 varlen 배치의 `max_length_k`가 잦은 재컴파일을 일으킬 수 있어 현재 레벨이 varlen 배치를 컴파일하지 않습니다. 디코딩 배치는 CPU가 병목이므로 [블록 테이블](#block-table) 사용 여부와 관계없이 항상 컴파일합니다.

### 블록 테이블

디코딩 배치(요청마다 쿼리 토큰 하나)는 가변 길이 커널 대신 `flash_attn_with_kvcache` 커널을 사용할 수 있습니다. 커널이 인덱스로 KV를 모으지 않고 블록 테이블을 통해 페이지드 KV 캐시를 제자리에서 읽고 쓰므로 더 빠릅니다. 디코딩 배치는 배치의 모든 요청이 블록 테이블에 들어갈 때 블록 테이블을 사용합니다. 현재 varlen 배치는 블록 테이블을 사용하지 않습니다. 커널 수준의 자세한 내용은 [페이지드 어텐션](paged_attention.md)을 참고하세요.

블록 테이블의 크기는 요청별 블록 테이블의 차원을 정하는 `max_blocks_per_request`로 결정됩니다. 기본적으로 자동으로 추론됩니다. 관리자에 `max_prompt_length`와 `max_generated_length`가 설정되어 있으면 최대 시퀀스 길이에 맞게 블록 테이블의 크기를 정합니다. 그렇지 않으면 대체 기본값(요청당 블록 32개)을 사용합니다.

블록 테이블의 크기를 명시적으로 정하려면 `max_blocks_per_request`를 특정 값으로 설정하세요. 요청별 최대 시퀀스 길이를 알고 있고 블록 테이블의 메모리 비용을 제한하려 할 때 유용합니다.

```py
cb_config = ContinuousBatchingConfig(max_blocks_per_request=64)
```

블록 테이블을 비활성화하고 모든 배치가 varlen 커널을 거치게 하려면 `max_blocks_per_request=0`으로 설정하세요. 이렇게 하면 블록 테이블이 기본값이 되기 전의 동작으로 돌아가며, 어텐션 구현에서 블록 테이블을 사용할 수 없을 때 유용합니다(기반 커널을 사용할 수 없으면 관리자가 자동으로 비활성화하기도 합니다).

```py
cb_config = ContinuousBatchingConfig(max_blocks_per_request=0)
```

블록 테이블은 `flash_attn_with_kvcache` 커널에 의존하며, 이 커널은 두 가지 디바이스와 어텐션 구현 조합에서 사용할 수 있습니다.

| 디바이스 | `attn_implementation` |
|---|---|
| CUDA | `flash_attention_2` 또는 `flash_attention_3` |
| XPU | [flash_attention_2](https://huggingface.co/kernels-community/flash-attn2) |

다른 조합이거나 커널을 임포트할 수 없으면 varlen 배치와 디코딩 배치 모두 인덱스로 KV를 모읍니다. `max_blocks_per_request`를 명시적으로 설정했을 때만 경고를 기록합니다.

전체 어텐션은 커널 블록 테이블을 지원하지만 슬라이딩 어텐션은 지원하지 않습니다. 전체 어텐션도 함께 사용하는 하이브리드 모델을 포함해 모델에 슬라이딩 어텐션 레이어가 하나라도 있으면, 초기화할 때 `max_blocks_per_request`를 강제로 `0`으로 설정하고 직접 설정한 0이 아닌 값도 재정의합니다. 그러면 관리자는 모델의 일부 어텐션 유형이 커널 블록 테이블을 지원하지 않아 블록 테이블을 사용할 수 없다고 기록합니다.

### CPU 오프로딩

CPU 오프로딩은 GPU KV 캐시가 가득 차면 제거된 KV 캐시 블록을 미리 할당한 고정 CPU 버퍼에 복사합니다. 캐시에 공간이 생기면 관리자는 블록을 GPU로 다시 복사하고, 프롬프트와 생성된 토큰을 다시 계산하지 않고 요청을 재개합니다.

`cpu_offload_space`를 GiB 단위의 CPU 스왑 공간으로 설정합니다. 기본값 `0.0`은 CPU 오프로딩을 비활성화합니다.

```py
cb_config = ContinuousBatchingConfig(cpu_offload_space=8.0)
```

기본적으로 `psutil`이 설치되어 있으면 `cpu_offload_space_safety_threshold=0.8`이 요청한 공간을 사용 가능한 시스템 RAM의 80%로 제한합니다. 안전 임곗값에 따라 스왑 풀의 크기를 정하려면 `cpu_offload_space=None`으로 설정하세요.

학습 단계처럼 디바이스를 함께 쓰는 호출자는 생성이 일시 중지된 동안 KV 캐시의 메모리를 가져다 쓸 수도 있습니다. `release_memory=True`를 사용하면 [`pause`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingManager.pause)가 캐시를 고정된 호스트 메모리에 복사하고 해제하며, 생성 루프가 재개되기 전에 다시 복사하므로 모든 요청이 멈춘 곳에서 계속됩니다.

```py
with manager.pause(release_memory=True):
    ...  # the KV cache's memory is free for something else
```

기울기나 옵티마이저 상태처럼 일시 중지 중에 할당한 텐서는 일시 중지가 끝나기 전에 해제하세요. 캐시에 필요한 메모리를 이 텐서가 계속 차지하고 있으면 생성 루프가 오류와 함께 멈추고 진행 중인 모든 요청이 실패합니다. 일시 중지가 끝날 때 남아 있는 더 작은 텐서가 해제된 메모리의 중간에 있으면 캐시가 더 이상 한 덩어리로 들어가지 않을 수 있습니다. 이를 피하려면 `PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True`로 설정하세요.

### 텐서 병렬 처리 시간 제한

텐서 병렬 처리에서 관리자는 랭크 간에 요청 제출, 취소, 종료를 조율하는 CPU 통신 그룹을 만듭니다. `cpu_group_timeout`은 이 그룹의 집합 연산이 얼마 동안 블로킹할 수 있는지 제한하며, 이를 넘으면 프로세스가 비정상 종료됩니다. 한 랭크가 멈추면 시간 제한 덕분에 다른 랭크가 영원히 기다리지 않습니다.

집합 연산을 드물게 실행하는 작업 부하에서는 시간 제한을 더 길게 설정하고, 비활성화하려면 `None`을 전달하세요.

```py
cb_config = ContinuousBatchingConfig(cpu_group_timeout=600.0)
```

### 접두사 캐싱

시스템 프롬프트처럼 여러 요청이 공통 접두사를 공유하면 관리자는 KV 캐시 블록을 다시 계산하지 않고 재사용합니다. `allow_block_sharing`의 기본값은 `True`입니다. 접두사 공유는 모든 어텐션 유형의 할당자가 공유를 지원할 때만 활성화되므로, 전체 어텐션만 있는 모델만 사용합니다. 슬라이딩 어텐션만 있는 모델과 하이브리드 모델은 `allow_block_sharing`이 `True`여도 이를 끕니다.

```py
cb_config = ContinuousBatchingConfig(
    allow_block_sharing=True,  # default
)
```

## 어텐션 백엔드 선택하기

연속 배치는 FlashAttention, SDPA, `"paged|eager"`를 지원합니다. 모델을 불러올 때 `attn_implementation`을 설정하세요.

| 백엔드 | `attn_implementation` | 요구 사항 |
|---|---|---|
| FlashAttention 2 | `"flash_attention_2"` | `flash-attn` 또는 `kernels` 패키지 |
| FlashAttention 3 | `"flash_attention_3"` | `flash-attn-3` 또는 `kernels` 패키지 |
| SDPA(PyTorch 네이티브) | `"sdpa"` | 없음 |
| Eager | `"paged|eager"` | 없음 |

```py
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-4B",
    attn_implementation="flash_attention_2",
    device_map="auto",
    dtype=torch.bfloat16,
)
```

연속 배치는 eager나 SDPA보다 FlashAttention에서 더 빠르게 실행됩니다. FlashAttention에는 어텐션 마스크가 필요하지 않다는 점이 가장 큰 이유입니다. 모델이 FlashAttention을 지원하면, `"eager"`나 `"sdpa"`로 불러온 모델은 FlashAttention 3으로, FlashAttention 3이 설치되어 있지 않으면 FlashAttention 2로 전환되고 경고를 기록합니다. 두 버전 모두 설치되어 있지 않거나 모델이 `float16` 또는 `bfloat16`(FlashAttention이 지원하는 유일한 dtype)이 아니면 백엔드는 바뀌지 않습니다.

테스트할 때처럼 eager나 SDPA를 유지하려면 [`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)에서 `auto_switch_to_flash=False`로 설정하세요. 백엔드가 `"eager"`로 남아 있으면 연속 배치는 대신 `"paged|eager"`를 실행합니다.


## 텐서 병렬 처리

단일 GPU에 들어가지 않을 만큼 큰 모델은 텐서 병렬 처리로 가중치를 여러 디바이스에 샤딩하세요. `DistributedConfig(tp_size=N)`으로 디바이스 수를 설정합니다. 연속 배치는 모델에서 텐서 병렬 크기를 읽어 샤드별 페이지드 KV 캐시의 크기를 정합니다. 지원되는 아키텍처 목록과 샤딩의 동작 방식은 [텐서 병렬 처리](tensor_parallelism.md)를 참고하세요.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, DistributedConfig
from transformers.generation import ContinuousBatchingConfig, GenerationConfig

distributed_config = DistributedConfig(tp_size=4)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-32B",
    attn_implementation="flash_attention_2",
    distributed_config=distributed_config,
)
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-32B")

inputs = [tokenizer.encode(p) for p in ["What's up?", "Name a cat breed."]]
generation_config = GenerationConfig(max_new_tokens=64, eos_token_id=tokenizer.eos_token_id)

outputs = model.generate_batch(inputs=inputs, generation_config=generation_config)
```

`--nproc-per-node`를 샤딩에 사용할 GPU 수로 설정해 `torchrun`으로 스크립트를 실행합니다.

```shell
torchrun --nproc-per-node 4 cb_tp.py
```

텐서 병렬 크기는 모델의 `num_key_value_heads`를 나누어떨어지게 해야 합니다(모델 설정에서 확인). 그렇지 않으면 페이지드 캐시가 시작할 때 오류를 발생시키므로 알맞은 `--nproc-per-node`를 선택하세요.

!!! warning

    `distributed_config`와 함께 `device_map`을 설정하지 마세요. `device_map`은 모듈 전체를 특정 GPU에 배치하고 텐서 병렬 처리는 같은 매개변수를 모든 GPU에 샤딩하므로 둘은 충돌합니다.


## 슬라이딩 윈도우 어텐션

슬라이딩 윈도우 어텐션을 사용하는 모델(Mistral, Gemma 2)은 연속 배치에서 동작합니다. 슬라이딩 레이어는 작은 페이지 집합을 재활용해 최근 토큰의 고정된 윈도우만 유지하는 `SlidingAttentionCacheAllocator`를 사용합니다. 어텐션 유형은 [`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)가 아니라 모델의 `layer_types`나 `sliding_window`에서 가져옵니다.

```py
from transformers import AutoConfig, AutoModelForCausalLM

config = AutoConfig.from_pretrained("google/gemma-2-2b")
config.sliding_window = 4096

model = AutoModelForCausalLM.from_pretrained(
    "google/gemma-2-2b",
    config=config,
    attn_implementation="sdpa",
    device_map="auto",
    dtype=torch.bfloat16,
)
```

전체 어텐션 레이어도 있는 하이브리드 모델을 포함해 슬라이딩 어텐션이 있으면 [접두사 캐싱](#prefix-caching)과 [블록 테이블](#block-table)은 비활성화됩니다.

## 다음 단계

- [연속 배치 블로그 글](https://huggingface.co/blog/continuous_batching)에서 성능 벤치마크 수치와 함께 KV 캐싱, 청크 단위 프리필, 동적 스케줄링을 다룹니다.
- 연속 배치 시스템의 동작 방식을 더 깊이 살펴보려면 [연속 배치 아키텍처](continuous_batching_architecture.md) 문서를 참고하세요.
