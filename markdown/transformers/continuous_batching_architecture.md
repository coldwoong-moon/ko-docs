<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/continuous_batching_architecture | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 연속 배치 아키텍처

기존의 배치 처리는 고정된 요청 그룹을 함께 처리하고, 가장 느린 요청이 끝날 때까지 기다린 후 다음 그룹을 시작합니다. 이 때문에 배치 사이에 GPU가 유휴 상태가 됩니다.

연속 배치에서는 생성 단계마다 스케줄러가 완료된 요청을 확인하고 대기 중인 요청으로 즉시 대체합니다. 짧은 요청은 끝나자마자 빠지고 GPU는 내내 작업 중인 상태를 유지합니다. 그 결과 처리량이 훨씬 높아지고 평균 지연 시간이 줄어듭니다.

## 요청 수명 주기

요청은 제출부터 완료까지 네 가지 상태를 거칩니다.

```text
       WAIT IN QUEUE          LOAD PROMPT INTO KV       STREAM OUTPUT           DONE
    ┌────────────────┐    ┌─────────────────────┐    ┌─────────────────┐    ┌────────┐
    │    PENDING     │───▶│     PREFILLING      │───▶│    DECODING     │───▶│FINISHED│
    │  ○ ○ ○ · · ·   │    │ ████████░░░░░░░░░░  │    │  → → → → · ·    │    │   ✓    │
    └────────────────┘    └─────────────────────┘    └─────────────────┘    └────────┘
         others ahead            prompt chunks              +1 token/step
```

1. 대기: 요청이 큐에서 스케줄링을 기다립니다.
2. 프리필: 순전파에서 프롬프트 토큰을 처리합니다.
3. 디코딩: 출력 토큰을 한 번에 하나씩 생성합니다.
4. 완료: 생성이 끝나 결과를 사용할 수 있습니다.

스케줄러가 요청을 받을 만큼 충분한 토큰 예산과 캐시 공간을 찾으면 요청은 대기에서 프리필로 이동합니다. 프롬프트가 너무 길어 한 단계에 들어가지 않으면 스케줄러가 여러 순전파로 나눕니다(청크 단위 프리필).

## 청크 단위 프리필

긴 프롬프트를 한 단계에서 처리하면 다른 요청이 생성하지 못하게 막으므로 비용이 큽니다. 청크 단위 프리필은 큰 프리필을 여러 단계로 나누어 이 문제를 해결합니다.

```text
Blocking (long prefill blocks the batch)
  Step:   1        2        3        4
  Req A  [▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓]   ← one huge prefill
  Req B  ················ wait ················
  Req C  ················ wait ················

Chunked (same prompt split and interleave with decode)
  Step:   1          2          3          4
  Req A  [▓▓ pre]    [▓▓ pre]   [▓▓ pre]   [→ dec]
  Req B  [→ dec]     [→ dec]    [▓▓ pre]   [→ dec]
  Req C  [→ dec]     · idle ·   [→ dec]    · idle ·
```

새 요청의 프롬프트가 사용 가능한 토큰 예산([`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)의 `max_batch_tokens`로 설정)을 넘으면 스케줄러는 가능한 한 많은 토큰을 처리하고 나머지를 보류합니다. 이후 단계에서는 멈춘 곳부터 계속하면서 프리필 작업과 진행 중인 디코딩 단계를 번갈아 처리합니다. 이렇게 하면 배치가 생산적인 상태를 유지하고 다른 요청의 첫 토큰까지의 시간이 줄어듭니다.

## 스케줄러

스케줄러는 두 가지 예산과 요청 상한을 바탕으로 각 순전파에 어떤 요청이 합류할지 결정합니다.

- 토큰 예산: 순전파 한 번에 처리하는 쿼리 토큰의 최대 개수이며, [`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)의 `max_batch_tokens`로 설정합니다.
- 캐시 예산: 한 번에 읽을 수 있는 KV 페이지의 총개수이며, 전체 캐시 크기로 상한이 정해집니다.
- 요청 상한: 순전파 한 번에 들어가는 요청의 최대 개수이며, `max_requests_per_batch`로 설정합니다. 로짓 텐서는 어휘 크기에 따라 커지므로, 이 상한은 어휘가 큰 모델의 최대 메모리를 제한합니다.

### FIFO

[`FIFOScheduler`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.FIFOScheduler)는 기본 스케줄러입니다. 우선순위에 따라 배치를 채웁니다. 활성 디코딩 요청을 먼저 처리하고, 이어서 활성 프리필 요청을, 그다음 도착 순서대로 새로 대기 중인 요청을 처리합니다. 새 요청을 가져오기 전에 기존 요청을 밀어내므로 처리량이 최대화됩니다.

### PrefillFirst

[`PrefillFirstScheduler`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.PrefillFirstScheduler)는 디코딩을 재개하기 전에 청크 단위 프리필 연산을 완료합니다. 긴 프롬프트가 대부분인 작업 부하에서 단편화를 줄입니다.

[`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)에서 스케줄러를 설정합니다.

```py
cb_config = ContinuousBatchingConfig(scheduler_type="prefill_first")
```

## 메모리 관리

길이가 다른 요청이 단편화 없이 고정된 메모리 풀을 공유할 수 있도록 KV 캐시는 페이지로 나뉩니다. `CachePool`로 구현된 공유 메모리 청크 풀이 각 어텐션 유형 할당자에 청크를 공급하고, 할당자는 이를 블록과 페이지로 나눕니다.

```text
Shared pool (first two chunks reserved for padding / never allocated)

  chunk N  [ ======================================== ]
               |                            |
    full attn: [ FULL BLOCK 0 | FULL BLOCK 1 | … ]
               [ page L0 | page L0 | … ]   (one page per full layer)

    sliding:   [ ----------- SLIDING BLOCK 0 ----------- ]
               [ page L1 | page L2 | page L3 | … ]  (one page per sliding layer)

  page  = page_size tokens of KV for one layer
  block = one page per layer of that attention type
  chunk = pool unit sized so full and sliding blocks tile the same bytes
```

연속 배치는 두 가지 어텐션 유형 `full_attention`(`FullAttentionCacheAllocator`)과 `sliding_attention`(`SlidingAttentionCacheAllocator`)을 지원합니다. 하이브리드 모델은 종류마다 할당자를 하나씩 갖습니다. 어텐션 유형은 [`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)가 아니라 모델(`layer_types` / `sliding_window`)에서 가져옵니다.

슬라이딩 레이어는 작은 페이지 집합을 재활용해 최근 토큰의 고정된 윈도우만 유지합니다. 커널 블록 테이블이나 블록 공유는 지원하지 않습니다.

멀티 헤드 잠재 어텐션 레이어(DeepSeek V2와 V3, 그리고 이를 기반으로 한 모델)는 키와 값 대신 토큰마다 압축된 잠재 벡터와 공유 회전 키를 캐시하는 전체 어텐션 레이어입니다. 캐시는 모델 설정에서 이를 감지하고 둘을 토큰당 한 행에 저장하는 `MLACacheAllocator`를 할당합니다. 레이어는 캐시를 읽은 후 배치가 어텐션하는 모든 토큰의 잠재 벡터를 키와 값으로 확장하므로 모델을 바꿀 필요가 없지만, 이런 레이어는 아직 커널 블록 테이블을 지원하지 않습니다.

캐시는 요청이 절대 사용하지 않는 패딩 읽기와 쓰기를 위해 데이터 청크 앞에 청크 두 개를 예약합니다. 이 청크는 요청에 할당되지 않습니다.

### 캐시 크기 정하기

관리자는 시작할 때 남은 GPU 메모리에서 몇 개의 청크가 들어가는지 추론합니다. 작은 캐시로 프로브를 만들고 가짜 요청에 대해 `max_batch_tokens`개 토큰의 eager 배치를 몇 번 실행해 배치 하나의 메모리를 측정합니다. 여기에는 정적 입력 및 출력 텐서, 디코더 활성화 값과 캐시된 토큰을 하나 읽을 때마다 그 값이 늘어나는 정도, 그리고 LM 헤드, 로짓 처리, 샘플링이 포함됩니다. 사용 가능한 메모리의 `max_memory_percent` 안에서 남은 메모리가 캐시가 됩니다. 설정하지 않으면 `max_memory_percent`의 기본값은 0.9이며, CUDA 그래프처럼 PyTorch 밖에서 할당되는 메모리를 위한 여유를 남깁니다. MPS와 CPU에서는 메모리를 호스트와 공유하므로 스와핑을 피하기 위해 기본값이 0.6입니다. CPU에서는 활성화 값을 측정하지 않고 MPS에서도 torch 2.13 이전에는 측정하지 않으므로 이 여유분이 활성화 값도 흡수해야 합니다. `num_blocks`를 명시적으로 설정하면 용량을 `page_size`개 토큰으로 된 전체 모델 블록 수로 나타내며, 프로브를 건너뜁니다.

[`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)에서 값을 고정할 수 있습니다.

```py
cb_config = ContinuousBatchingConfig(
    page_size=256,
    num_blocks=4096,
    max_batch_tokens=512,
    max_memory_percent=0.8,
)
```

### 승인

요청이 배치에 합류하기 전에 스케줄러는 모든 어텐션 유형 할당자에 남은 용량이 충분한지 확인합니다. 할당자가 하나라도 부족하면 요청이 거부되고 아무것도 할당되지 않습니다.

캐시가 가득 차 [오프로딩](#offloading)밖에 선택지가 없는 상황을 피하기 위해 스케줄러는 `safety_margin`을 적용합니다. 남은 캐시 용량이 `safety_margin` 아래로 떨어지면 새 프리필은 보류되고 활성 디코딩만 계속됩니다. FIFO 스케줄러의 기본값은 `0.15`(용량의 15%를 예비로 유지)이고 `prefill_first`의 기본값은 `0.0`입니다. 조정하려면 [`ContinuousBatchingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/continuous_batching#transformers.ContinuousBatchingConfig)에서 `safety_margin`을 설정하세요. `0`이면 여유분을 사용하지 않습니다.

### 접두사 캐싱

두 요청이 프롬프트 접두사를 공유하면 해당 접두사의 KV를 담은 블록을 공유할 수 있습니다. 완료된 각 블록은 콘텐츠로 해시됩니다. 나중에 접두사가 일치하는 요청은 블록을 재사용하고 해당 토큰의 프리필을 건너뜁니다. 공유 블록은 참조 횟수로 관리되며, 블록을 사용하는 모든 요청이 끝나야 빈 풀로 돌아갑니다.

`allow_block_sharing`의 기본값은 `True`입니다. 접두사 공유는 모든 할당자가 공유를 지원할 때만 활성화되므로 전체 어텐션만 있는 모델만 사용합니다. 슬라이딩 어텐션만 있는 모델과 하이브리드 모델은 이를 비활성화합니다. 프롬프트가 짧고 생성이 길어 관리 작업의 비용이 절약보다 큰 작업 부하에서는 `allow_block_sharing=False`로 설정하세요.

### 제거

해제된 블록은 지워지지 않고 콘텐츠와 해시를 그대로 유지한 채 "초기화된" 상태로 남으므로, 나중에 접두사가 일치하면 재사용할 수 있습니다. 초기화되지 않은 풀이 부족해지면 관리자는 가장 최근에 초기화된 블록을 초기화되지 않은 상태로 지연 강등하고 해시를 버립니다. 접두사 캐시는 할당자가 새 요청을 계속 서빙하기 위해 버릴 수 있는 최선형 계층입니다.

### 소프트 리셋

소프트 리셋은 [오프로딩](#offloading)의 대체 경로입니다. CPU 오프로딩이 비활성화되어 있거나 풀이 가득 차서 관리자가 요청의 KV 캐시를 CPU 스왑 풀에 복사할 수 없으면 대신 요청을 소프트 리셋합니다. 요청이 생성한 토큰을 원래 프롬프트에 덧붙이고, 캐시 블록을 해제하고, 큐에 다시 추가합니다. 어떤 요청이 선택되는지는 [오프로딩](#offloading) 절에서 다룹니다.

캐시에 다시 공간이 생기면 요청은 생성 기록이 프롬프트에 인코딩된 상태로 멈춘 곳부터 재개합니다.

## CUDA 그래프

모든 생성 단계에는 배치 조립부터 GPU 커널 디스패치와 결과 읽기까지 CPU 오버헤드가 따릅니다. CUDA 그래프는 전체 GPU 실행 시퀀스를 한 번 기록하고 형상이 일치하는 배치에서 재생해 이 오버헤드를 없앱니다.

배치 형상은 단계마다 바뀌므로 연속 배치 시스템은 패딩과 캐싱으로 이를 처리합니다.

1. 배치는 요청당 쿼리 토큰 수가 제각각인 varlen 배치이거나, 요청당 쿼리 토큰이 하나인 디코딩 배치입니다. 종류마다 자체 CUDA 그래프와 컴파일 설정이 있습니다.
2. varlen 배치의 쿼리 길이는 `q_padding_interval_size`의 가장 가까운 배수로 패딩됩니다. 디코딩 배치는 요청 수를 2의 거듭제곱으로 패딩하며 `max_requests_per_batch`로 제한됩니다.
3. 요청의 가장 긴 쿼리는 varlen 배치에서는 쿼리 토큰 수로 패딩되고 디코딩 배치에서는 1로 유지됩니다.
4. 블록 테이블을 사용하지 않는 배치에서는 KV 길이가 `kv_padding_interval_size`의 가장 가까운 배수로, 요청의 가장 긴 키가 1024 이상인 2의 거듭제곱으로 패딩됩니다.
5. 기록된 그래프는 패딩된 크기를 키로 해서 캐시에 저장됩니다.

배치의 패딩된 크기가 캐시된 그래프와 일치하면 CPU 디스패치 없이 그래프를 재생합니다. 새로운 크기가 나오면 새 그래프를 캡처합니다. 가장 긴 쿼리가 키의 일부이므로 varlen 배치와 디코딩 배치는 그래프를 공유하지 않습니다.

CUDA 그래프에는 정적 제어 흐름이 필요하며 어텐션 마스크와 호환되지 않습니다. 기본적으로 자동 감지되고 조건이 충족되지 않으면 비활성화됩니다.

## 비동기 배치

비동기 배치는 I/O 버퍼 쌍 두 개와 CUDA 스트림 두 개를 사용해 CPU와 GPU 작업을 겹쳐 수행합니다.

```text
Sequential
  CPU  ── [prep N] ·········idle········· [prep N+1] ·········idle·········
  GPU  ·········idle········· [compute N] ·········idle········· [compute N+1]

Async
  CPU  ── [prep N] [prep N+1] [prep N+2] ──
  GPU  ── ········ [compute N] [compute N+1] ──
```

GPU가 배치 N을 계산하는 동안 CPU는 배치 N+1을 준비합니다. 하지만 둘을 겹치려면 대략 두 배의 VRAM이 필요합니다.

스트림을 올바르게 겹치는 데 필요한 안정적인 텐서 주소를 그래프 재생이 제공하므로, 비동기 배치에는 CUDA 그래프가 활성화되어 있어야 합니다.

## 오프로딩

긴 출력을 생성하는 요청은 KV 캐시에 다음 블록을 할당할 공간이 없어질 때까지 커질 수 있습니다. 관리자는 비정상 종료되는 대신 활성 요청을 대기 큐로 다시 오프로딩해, 남은 요청이 쓸 블록을 확보합니다.

오프로딩은 수요에 따라 이루어집니다. 스케줄러는 *멈춘* 요청, 즉 필요한 블록을 할당하지 못한 활성 요청과 각각 몇 개의 블록이 필요한지 보고합니다. 관리자는 그 수요를 충당할 만큼 블록을 확보하는 데 필요한 최소한의 요청만 오프로딩합니다. 가장 최근 요청부터 오프로딩하므로 현재 배치에 이미 스케줄링된 요청은 캐시를 유지하며, 마지막으로 남은 활성 요청은 절대 오프로딩되지 않습니다.

두 가지 상황에서 오프로딩이 시작됩니다.

- 배치는 스케줄링되었지만 일부 활성 요청이 멈춘 경우입니다. 관리자는 다음 배치가 나머지 요청의 블록을 할당할 수 있을 만큼 멈춘 요청을 오프로딩합니다.
- 캐시가 가득 차 배치를 전혀 스케줄링할 수 없는 경우입니다. 관리자는 배치가 들어가거나 오프로딩할 수 있는 요청이 없어질 때까지, 같은 단계 안에서 요청을 오프로딩하고 스케줄링을 반복해서 다시 시도합니다. 더 이상 다음 순전파까지 복구를 기다리지 않습니다.

오프로딩된 요청은 두 경로 중 하나를 따릅니다. `cpu_offload_space`가 `0.0`보다 크면 관리자는 요청의 KV 캐시 블록을 미리 할당한 고정 CPU 버퍼에 복사하며, 스왑 풀에 들어가는 모든 요청을 전송 한 번으로 묶습니다. GPU 캐시에 공간이 생기면 관리자는 블록을 GPU로 다시 복사하고, 프롬프트와 생성된 토큰을 다시 계산하지 않고 요청을 재개합니다. 풀에 들어가지 않는 요청이나, CPU 오프로딩이 비활성화된 경우 오프로딩된 모든 요청은 [소프트 리셋](#soft-reset)으로 대체됩니다.

## 다음 단계

- [연속 배치 블로그 글](https://huggingface.co/blog/continuous_batching)에서 KV 캐싱, 청크 단위 프리필, 동적 스케줄링을 성능 벤치마크 수치와 함께 다룹니다.
- 사용 예제는 [연속 배치](continuous_batching.md) 문서를 참고하세요.
