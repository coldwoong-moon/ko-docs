<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 연속 배치

이 페이지는 연속 배치 추론을 이루는 클래스, 즉 프롬프트 제출, 스케줄링과 메모리 제한 설정, 결과 가져오기를 설명합니다.

사용 예는 [연속 배치](../continuous_batching.md) 가이드를, 스케줄링과 메모리가 상호작용하는 방식은 [연속 배치 아키텍처](../continuous_batching_architecture.md) 문서를 참고하세요.

## ContinuousMixin.generate_batch


### `generate_batch` {#transformers.ContinuousMixin.generate_batch}

```python
generate_batch(
    inputs: list[list[int]],
    generation_config: GenerationConfig | None = None,
    continuous_batching_config: ContinuousBatchingConfig | None = None,
    record_timestamps: bool = False,
    progress_bar: bool = False,
    persistent_manager: bool = False,
    warmup: bool = True,
    **kwargs,
) -> dict[str, GenerationOutput]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1536)

연속 배치를 사용해 프롬프트 배치에 대한 시퀀스를 생성합니다.

**매개변수:**

- **`inputs`**:

    입력 토큰 시퀀스(프롬프트)의 리스트입니다.

- **`generation_config`**:

    선택적 생성 설정입니다.

- **`continuous_batching_config`**:

    선택적 연속 배치 설정입니다.

- **`record_timestamps`**:

    true로 설정하면 요청에 생성된 토큰마다 타임스탬프가 포함됩니다.

- **`progress_bar`**:

    true로 설정하면 진행률 표시줄을 표시합니다.

- **`persistent_manager`**:

    생성이 끝난 뒤 관리자를 유지할지 여부입니다. 기본값은 False입니다.

- **`warmup`**:

    요청을 처리하기 전에 CUDA 그래프를 미리 캡처할지 여부입니다. 기본값은 True입니다.

**반환값:** `dict[str, GenerationOutput]`

요청 id에서 GenerationOutput 객체로의 딕셔너리


## ContinuousBatchingManager


### `transformers.ContinuousBatchingManager` {#transformers.ContinuousBatchingManager}

```python
class transformers.ContinuousBatchingManager(
    model: ProtoPretrainedModel,
    generation_config: GenerationConfig,
    continuous_batching_config: ContinuousBatchingConfig,
    workload_hints: WorkloadHints | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L724)

생성 요청의 연속 배치를 처리하는 관리자입니다. 생성 요청을 제출하고, 결과를 가져오고, 백그라운드 생성 스레드를 관리하는 사용자 인터페이스를 제공합니다. 이 클래스는 직접 생성하지 말고 다음 진입점(모두 `ContinuousMixin` 믹스인의 메서드) 중 하나를 통해 생성해야 합니다.

- `init_continuous_batching`
- `continuous_batching_context_manager`
- `generate_batch`

#### `switch_to_cb_friendly_attn` {#transformers.ContinuousBatchingManager.switch_to_cb_friendly_attn}

```python
switch_to_cb_friendly_attn(
    model: ProtoPretrainedModel,
    auto_switch_to_flash: bool = True,
) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L812)

attn 구현을 CB와 호환되는 것으로 전환합니다. auto_switch_to_flash가 True이고 attn 구현이 SDPA 또는 eager이면, flash가 지원되고 사용 가능한 경우 flash로도 전환합니다.

#### `warmup` {#transformers.ContinuousBatchingManager.warmup}

```python
warmup() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L860)

더미 배치를 실행해 varlen 및 디코드 배치용 CUDA 그래프를 미리 캡처합니다. 배치 프로세서가 아직 초기화되지 않았으면 초기화합니다.

#### `is_running` {#transformers.ContinuousBatchingManager.is_running}

```python
is_running() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L870)

백그라운드 생성 스레드가 시작되었고 아직 살아 있으면 True를 반환합니다.

#### `start` {#transformers.ContinuousBatchingManager.start}

```python
start() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L874)

백그라운드 생성 스레드를 시작합니다.

#### `stop` {#transformers.ContinuousBatchingManager.stop}

```python
stop(
    block: bool = True,
    timeout: float | None = None,
    keep_for_next_session: bool = False,
    hard_stop: bool = False,
) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L887)

백그라운드 생성 스레드를 중지합니다. `block` 플래그가 True이면 이 메서드는 스레드가 중지될 때까지 최대 `timeout`초 동안 기다립니다(None이면 타임아웃 없음). `keep_for_next_session` 플래그가 True이면 이후 사용을 위해 관리자를 모델에 캐시합니다. `hard_stop` 플래그가 설정되면 백그라운드 생성 스레드가 즉시 중지되고 대기 중인 요청은 실패 처리됩니다.

#### `join` {#transformers.ContinuousBatchingManager.join}

```python
join(stop_trigger_time: float, timeout: float | None = None) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L945)

백그라운드 스레드가 끝날 때까지 기다립니다. timeout 인수(초)로 대기 시간을 제한할 수 있습니다.

#### `destroy` {#transformers.ContinuousBatchingManager.destroy}

```python
destroy() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L960)

관리자를 종료하고 분산 리소스를 해제합니다. 여러 번 호출해도 안전합니다. 호출한 뒤에는 관리자를 다시 시작할 수 없습니다.

#### `pause` {#transformers.ContinuousBatchingManager.pause}

```python
pause(release_memory: bool = False) -> Generator[int | None]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L968)

생성 루프를 일시 중지하는 컨텍스트 관리자입니다. 호출한 스레드가 모델을 사용할 수 있게 하며, 보통 모델을 제자리에서 업데이트할 때 사용합니다. 스레드는 루프가 일시 중지된 뒤에만 이 컨텍스트에 들어가며, 나올 때 루프가 재개되고 캐시와 진행 중인 요청은 유지됩니다. 비워지는 것도, 손실되는 요청도 없습니다. 여러 스레드가 동시에 일시 중지를 유지할 수 있으며, 마지막 스레드가 나가면 루프가 재개됩니다. TP가 켜져 있으면 모든 랭크가 이 컨텍스트에 들어가야 하며, 그렇지 않으면 다른 랭크가 영원히 멈춥니다. `release_memory`가 True이면 KV 캐시를 호스트로 오프로드하고 장치 메모리를 해제합니다. 생성 루프가 재개되면 캐시를 다시 장치로 복사합니다(캐시가 다른 주소로 돌아오면 캡처된 그래프를 버리고 다시 캡처함). 호스트 쪽 버퍼는 이후 해제를 위해 유지됩니다. `release_memory`가 True이면 이 스레드가 해제한 바이트 수를, 캐시가 이미 해제되어 있었다면 0을 내놓습니다. `release_memory`가 False이면 None을 내놓습니다.

#### `add_request` {#transformers.ContinuousBatchingManager.add_request}

```python
add_request(
    input_ids: list[int],
    request_id: str | None = None,
    max_new_tokens: int | None = None,
    streaming: bool = False,
    record_timestamps: bool = False,
    eos_token_id: int | list[int] | None = None,
    **logit_processor_kwargs: Any,
) -> str | None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L998)

대기열에 새 생성 요청을 추가합니다. 프로세스가 TP 드라이버가 아니면 아무 작업도 하지 않습니다.

**매개변수:**

- **`input_ids`**:

    프롬프트로 사용할 입력 토큰 ID입니다.

- **`request_id`**:

    선택적 사용자 정의 요청 ID입니다(None이면 자동 생성).

- **`max_new_tokens`**:

    생성할 새 토큰의 최대 수입니다.

- **`streaming`**:

    생성되는 대로 토큰을 스트리밍할지 여부입니다.

- **`record_timestamps`**:

    생성된 각 토큰의 타임스탬프를 기록할지 여부입니다.

- **`eos_token_id`**:

    시퀀스 끝 토큰 ID입니다.

- **`logit_processor_kwargs`**:

    로짓 프로세서의 키워드 인수입니다.

**반환값:** `str | None`

프로세스가 TP 드라이버이면 요청 ID, 그렇지 않으면 None.

#### `add_requests` {#transformers.ContinuousBatchingManager.add_requests}

```python
add_requests(
    inputs: list[list[int]],
    max_new_tokens: int | None = None,
    streaming: bool = False,
    record_timestamps: bool = False,
    **logit_processor_kwargs: Any,
) -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1056)

`add_request`를 배치로 호출하고 ID를 반환하는 유틸리티 함수입니다. 자세한 내용은 해당 메서드의 문서를 확인하세요.

#### `cancel_request` {#transformers.ContinuousBatchingManager.cancel_request}

```python
cancel_request(request_id: str) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1091)

ID로 요청을 취소합니다. TP 드라이버가 아닌 프로세스에서 호출하면 아무 작업도 하지 않습니다. TP 드라이버 프로세스만 관리자와 상호작용합니다.

#### `get_result` {#transformers.ContinuousBatchingManager.get_result}

```python
get_result(
    request_id: str | None = None,
    timeout: float | None = None,
) -> GenerationOutput | None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1100)

출력 대기열에서 결과 하나를 가져옵니다. ID를 제공하면 일치하는 첫 번째 요청을 반환합니다. 타임아웃을 제공하면 타임아웃(초)이 지난 뒤 None을 반환합니다.

#### `request_id_iter` {#transformers.ContinuousBatchingManager.request_id_iter}

```python
request_id_iter(request_id: str) -> Generator[GenerationOutput]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1124)

특정 요청 id와 일치하는 결과를 순회합니다(차단 방식).

다시 대기열에 넣는 방식으로 공유 출력 대기열을 사용합니다. 동시성이 높은 서빙에는 대신 `register_result_handler`를 사용하세요.

#### `register_result_handler` {#transformers.ContinuousBatchingManager.register_result_handler}

```python
register_result_handler(request_id: str, callback: Callable) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1137)

결과 전달(스트리밍 또는 비스트리밍)을 위한 콜백을 등록합니다.

이 요청의 결과가 생성될 때마다 ``call_soon_threadsafe``를 통해 이벤트 루프에서 콜백을 호출합니다. 스트리밍 요청에서는 토큰마다, 비스트리밍에서는 완료될 때만 호출됩니다. 요청이 끝나면 핸들러는 자동으로 정리됩니다.

**매개변수:**

- **`request_id`** (`str`):

    출력을 받을 요청 ID입니다.

- **`callback`** (`callable`):

    결과마다 ``GenerationOutput``과 함께 호출됩니다.


## 연속 배치 설정


### `transformers.ContinuousBatchingConfig` {#transformers.ContinuousBatchingConfig}

```python
class transformers.ContinuousBatchingConfig(
    page_size: int = 256,
    num_blocks: int | None = None,
    num_sectors: int | None = None,
    max_batch_tokens: int | None = None,
    max_memory_percent: float | None = None,
    max_requests_per_batch: int | None = None,
    max_blocks_per_request: int | None = None,
    allow_block_sharing: bool = True,
    use_async_batching: bool | None = None,
    use_cuda_graph: bool | tuple[bool, bool] | None = None,
    q_padding_interval_size: int = 0,
    kv_padding_interval_size: int = 0,
    varlen_compile_config: CompileConfig | None = None,
    decode_compile_config: CompileConfig | None = None,
    default_compile_level: int = 0,
    scheduler_type: str = 'fifo',
    safety_margin: float | None = None,
    return_logprobs: bool = False,
    seed: int | None = None,
    auto_switch_to_flash: bool = True,
    cpu_offload_space: float | None = 0.0,
    cpu_offload_space_safety_threshold: float = 0.8,
    max_queue_size: int = 0,
    per_request_processors: bool = False,
    drop_unsupported_processors: bool = True,
    disable_nccl_graph_mixing: bool = True,
    cpu_group_timeout: float | None = 300.0,
    use_default_compile_configs: bool | None = None,
    max_cached_graphs: int | None = None,
    block_size: int | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L1692)

`generate_batch` 메서드 또는 `continuous_batching_context_manager` 컨텍스트 관리자를 통해 연속 배치를 사용할 때, 연속 배치와 관련된 인수를 담는 클래스입니다.

**매개변수:**

- **`page_size`** (`int`, *선택*, 기본값 256):

    (전체 어텐션) 페이지 안에 레이어마다 저장되는 토큰 수입니다. N개 레이어의 캐시를 저장하는 블록에는 N개의 페이지(레이어당 하나)가 있으며, 각 페이지는 한 레이어에 대해 `page_size`개 토큰의 캐시를 담습니다. 기본값은 256입니다.

- **`num_blocks`** (`int`, *선택*):

    KV 캐시의 크기로, 모든 캐시 할당자가 동시에 담을 수 있는 블록 수입니다. 각 요청에는 모든 할당자의 블록이 하나 이상 필요하므로, 이는 동시 요청의 최대 수이기도 합니다. `None`이면 자동으로 추론합니다(값을 직접 선택하는 것보다 권장).

- **`num_sectors`** (`int`, *선택*):

    섹터 단위로 나타낸 KV 캐시의 정확한 크기입니다. `None`으로 두는 것을 의도한 값입니다. 캐시를 생성할 때 추론한 크기 또는 `num_blocks`에서 변환한 크기로 채워지므로, 다시 생성한 캐시도 같은 크기를 갖게 됩니다.

- **`max_batch_tokens`** (`int`, *선택*):

    배치의 최대 토큰 수입니다. `None`이면 기본값은 8192입니다.

- **`max_memory_percent`** (`float`, *선택*):

    (모델을 불러온 뒤) 연속 배치에 사용할 여유 GPU 메모리의 최대 비율입니다. KV 캐시, 입출력 버퍼, 활성화에 사용합니다. `None`이면 런타임에 0.9로, 메모리를 호스트와 공유하는 MPS와 CPU에서는 0.6으로 결정됩니다. 나머지 여유 메모리는 여유분이며, torch 밖에 있는 CUDA 그래프의 메모리처럼 측정하기 어려운 비용이 있으므로 유용합니다.

- **`max_requests_per_batch`** (`int`, *선택*):

    배치당 최대 요청 수입니다. `None`이면 워크로드 힌트에서 자동으로 추론하며, 대체값은 1024입니다.

- **`max_blocks_per_request`** (`int`, *선택*):

    요청당 최대 블록 수로, 어텐션 커널이 페이징된 캐시를 제자리에서 읽는 블록 테이블의 크기를 정하는 데 사용합니다. 현재는 디코드 배치만 `flash_attn_with_kvcache`와 함께 이를 사용합니다. 0으로 설정하면 블록 테이블을 비활성화합니다. 기본값은 None입니다(자동 추론).

- **`allow_block_sharing`** (`bool`, *선택*, 기본값 `True`):

    프리픽스 캐싱을 위한 블록 공유를 허용할지 여부입니다. 일부 모델은 이를 지원하지 않으므로 블록 공유는 허용할 수만 있고 강제할 수는 없습니다. 짧은 프롬프트가 적고 생성 길이가 길면 비활성화하세요.

- **`use_async_batching`** (`bool`, *선택*):

    비동기 이중 버퍼링을 활성화할지 여부입니다. VRAM 사용량이 두 배가 되는 대가로 연속 배치 루프에서 CPU 오버헤드를 제거합니다. `None`이면 자동으로 감지합니다.

- **`use_cuda_graph`** (`bool` 또는 `tuple[bool, bool]`, *선택*):

    CUDA 그래프를 활성화할지 여부입니다. 불리언 튜플(varlen 배치용 하나와 디코드 배치용 하나), 둘 다에 적용할 불리언 또는 None(자동 추론)일 수 있습니다. `decide_use_cuda_graphs`를 호출한 뒤에는 이 어트리뷰트가 불리언 튜플이 됩니다. 기본값은 None입니다(자동 추론).

- **`q_padding_interval_size`** (`int`, *선택*, 기본값 0):

    CUDA 그래프에서 토큰 단위로 나타낸 쿼리 패딩 단위입니다. 0으로 설정하면 `continuous_api.py`의 프리셋을 사용합니다.

- **`kv_padding_interval_size`** (`int`, *선택*, 기본값 0):

    CUDA 그래프에서 토큰 단위로 나타낸 KV 패딩 단위입니다. 0으로 설정하면 `continuous_api.py`의 프리셋을 사용합니다.

- **`varlen_compile_config`** (`CompileConfig`, *선택*):

    varlen 배치용 CompileConfig입니다. 기본값은 None입니다(generation_config의 대체값 사용). varlen 배치는 쿼리와 KV 길이가 다양하므로 dynamic=True가 유리한 경우가 많습니다.

- **`decode_compile_config`** (`CompileConfig`, *선택*):

    디코드 배치용 CompileConfig입니다. 기본값은 None입니다(generation_config의 대체값 사용). 블록 테이블을 사용하는 디코드 배치에는 동적 KV 길이가 없으므로 정적 형상이 더 적합합니다.

- **`default_compile_level`** (`int`, *선택*, 기본값 0):

    이 값이 0보다 크고 varlen 또는 디코드 컴파일 설정을 제공하지 않으면 기본 컴파일 설정을 제공합니다. 수준은 3까지 올릴 수 있으며, 수준이 높을수록 성능은 좋아지지만 워밍업 시간이 길어집니다.

- **`scheduler_type`** (`str`, *선택*, 기본값 `"fifo"`):

    사용할 스케줄러 유형입니다.

- **`safety_margin`** (`float`, *선택*):

    오프로딩 양을 제한하는 데 사용하는 안전 여유분입니다. 기본값은 None입니다(클래스 기본값 사용).

- **`return_logprobs`** (`bool`, *선택*, 기본값 `False`):

    생성된 토큰과 함께 로그 확률을 반환할지 여부입니다.

- **`seed`** (`int | None`, *선택*):

    생성에 사용할 선택적 시드입니다. 지정하지 않으면 내부 시드가 무작위 값으로 설정됩니다.

- **`auto_switch_to_flash`** (`bool`, *선택*, 기본값 `True`):

    구현이 SDPA 또는 eager이고 모델이 float16 또는 bfloat16일 때 (사용할 수 있으면) flash 어텐션으로 자동 전환할지 여부입니다. 연속 배치에는 flash가 훨씬 좋으므로 기본값은 True입니다.

- **`cpu_offload_space`** (`float`, *선택*, 기본값 0.0):

    KV 캐시 오프로딩에 사용할 CPU 스왑 공간(GiB)입니다. 초기화할 때 이 크기의 고정(pinned) CPU 버퍼를 미리 할당합니다. GPU 캐시가 가득 차면 축출된 요청의 KV 캐시를 버리지 않고 여기에 복사합니다. 0이면 오프로딩을 비활성화합니다(기본값).

- **`cpu_offload_space_safety_threshold`** (`float`, *선택*, 기본값 0.8):

    `cpu_offload_space`가 전체 시스템 RAM의 이 비율을 초과하면 호스트 OOM을 피하기 위해 값을 제한합니다. 1.0으로 설정하면 안전 상한을 비활성화합니다. psutil을 사용할 수 없으면 무시됩니다.

- **`max_queue_size`** (`int`, *선택*, 기본값 0):

    서빙할 때의 최대 요청 대기열 크기입니다. 0이면 제한이 없습니다.

- **`per_request_processors`** (`bool`, *선택*, 기본값 `False`):

    요청별 로짓 프로세서 매개변수를 활성화합니다. 기본값은 False입니다.

- **`drop_unsupported_processors`** (`bool`, *선택*, 기본값 `True`):

    지원되지 않는 로짓 프로세서가 있을 때 오류를 내는 대신 제거합니다. 기본값은 True입니다.

- **`disable_nccl_graph_mixing`** (`bool`, *선택*, 기본값 `True`):

    그래프로 캡처된 병렬 통신에 대한 NCCL의 안전망을 비활성화합니다. CB에서는 이런 일이 절대 발생하지 않으며 TP의 성능이 향상됩니다.

- **`cpu_group_timeout`** (`float`, *선택*, 기본값 300.0):

    CPU 통신이 타임아웃되고 프로세스가 비정상 종료되기까지의 시간(초)입니다. 타임아웃을 사용하지 않으려면 None으로 두세요. 기본값은 300초입니다.

- **`use_default_compile_configs`** (`bool | None`, *선택*):

    5.11에서 사용 중단됨: 대신 default_compile_level을 사용하세요.

- **`max_cached_graphs`** (`int`, *선택*):

    5.13에서 사용 중단됨: 최대 그래프 수는 더 이상 문제가 되지 않습니다.

- **`block_size`** (`int | None`, *선택*):

    5.17에서 사용 중단됨: 이제 대신 page_size를 사용합니다.
