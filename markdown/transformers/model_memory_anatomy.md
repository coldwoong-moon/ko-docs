<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/model_memory_anatomy | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GPU 메모리 사용량

매개변수가 4B개인 모델을 혼합 정밀도와 배치 크기 16으로 학습하려면 약 85GB의 GPU 메모리가 필요합니다. GPU 메모리를 차지하는 것이 무엇이고 학습 중에 어떤 계산 연산이 일어나는지 이해하면 어디에서 메모리 사용량을 줄일 수 있는지 파악하는 데 도움이 됩니다.

```text
┌─────────────────────────── TENSORS ──────────────────────────────────┐
│                                                                      │
│  MODEL WEIGHTS       ████████████████████████  6 bytes/param         │
│  (mixed precision)   ├── fp16 copy (2B) — forward/backward pass      │
│                      └── fp32 copy (4B) — stable weight updates      │
│                                                                      │
│  OPTIMIZER STATES    ████████████████████████████████  8 bytes/param │
│  (Adam)              ├── fp32 momentum  (4B)                         │
│                      └── fp32 variance  (4B)                         │
│                      ↳ quantized Adam (bitsandbytes) → 2 bytes/param │
│                                                                      │
│  GRADIENTS           ████████████████  4 bytes/param  (fp32)         │
│                      └── computed in backward pass, per parameter    │
│                                                                      │
│  ACTIVATIONS         ████ varies — batch × seq_len × depth × hidden  │
│  (forward cache)     └── cached for backward; can OOM even if model  │
│                          fits (long seqs / large batches)            │
│                          bf16/fp16 if using mixed precision          │
│                                                                      │
│  TEMPORARY TENSORS   ▓ short-lived (softmax, matmul scratch)         │
│                      └── peak spikes can cause OOM                   │
│                                                                      │
│  OTHER OVERHEAD      ▒ beam search caches, large embedding tables    │
└──────────────────────────────────────────────────────────────────────┘
```

GPU 메모리에는 두 종류, 즉 저장된 텐서와 이를 처리하는 연산이 있습니다.

## 텐서

학습에는 저장해야 하는 여러 유형의 텐서가 필요하며, 학습 과정에서도 이런 텐서가 생성됩니다.

- 모델 가중치는 GPU에 저장됩니다. 혼합 정밀도 학습에서는 가중치 사본이 두 개 필요합니다. 하나는 순전파와 역전파를 위한 fp16이고, 다른 하나는 안정적인 가중치 업데이트를 위한 "주 사본"인 fp32입니다. 매개변수당 6바이트에 해당합니다.

- Adam 같은 옵티마이저의 상태는 매개변수마다 모멘텀과 분산이라는 추가 텐서 두 개를 저장하며, 둘 다 fp32입니다. 매개변수당 8바이트가 추가됩니다.

      [bitsandbytes](https://huggingface.co/docs/bitsandbytes/main/en/index)의 양자화된 Adam 같은 다른 옵티마이저를 사용해 매개변수당 2바이트로 압축할 수 있습니다.

- 기울기 텐서는 역전파에서 매개변수마다 계산됩니다. fp32로 유지되므로 매개변수당 4바이트입니다.

- 순전파 활성화 값은 순전파에서 계산되고, 역전파가 기울기를 계산할 수 있도록 캐시됩니다. 활성화 값의 크기는 배치 크기, 시퀀스 길이, 모델 깊이, 은닉 크기에 따라 달라집니다. 이 때문에 모델 자체는 메모리에 들어가더라도 배치 크기나 시퀀스 길이가 GPU 메모리를 고갈시킬 수 있습니다.

- 임시 텐서는 소프트맥스와 행렬 곱셈 같은 연산이 만들고 각 연산이 끝나면 해제됩니다. 단일 연산의 최대 사용량이 매우 크면 일시적으로 급증해 메모리가 부족해질 수 있습니다.

- 일부 기능은 자체 오버헤드를 추가합니다. 예를 들어 빔 서치는 여러 출력을 유지하고, 큰 어휘의 임베딩 테이블은 매우 클 수 있습니다.

## 연산

학습 연산에는 세 가지 주요 유형이 있습니다.

- 행렬 곱셈(matmul)은 선형 레이어, QKV 투영, 어텐션 출력 투영, FFN 레이어를 아우르는 주요 연산 유형입니다. 메모리를 가장 많이 사용하는 것은 시퀀스 길이의 제곱에 비례해 커지는 어텐션 점수 행렬입니다. 긴 시퀀스의 비용이 매우 크고, 전체 행렬을 메모리에 실체화하지 않기 위한 여러 [어텐션 백엔드](attention_interface.md)가 있는 이유가 이것입니다.

- 소프트맥스와 레이어 정규화 같은 축소 연산은 전체 텐서를 읽어 한 차원에 걸친 통계를 계산한 다음, 이를 적용하기 위해 텐서를 다시 읽습니다. 따라서 연산마다 메모리에 여러 번 접근해야 합니다.

- 활성화 함수와 드롭아웃 같은 요소별 연산은 각 요소에 독립적으로 함수를 적용하며, 메모리 사용량은 텐서 크기에 비례합니다.

## 다음 단계

- GPU 메모리가 부족해지지 않으면서 더 큰 유효 배치 크기의 학습을 시뮬레이션하는 방법은 [기울기 누적](grad_accumulation.md) 가이드를 참고하세요.
- 일부 중간 활성화 값만 저장해 메모리 사용량을 줄이는 방법은 [기울기 체크포인팅](grad_checkpointing.md) 가이드를 참고하세요.
- 더 낮은 정밀도의 데이터 타입으로 메모리를 줄이고 학습 속도를 높이는 방법은 [혼합 정밀도 학습](mixed_precision_training.md) 가이드를 참고하세요.
- 사용자 정의 융합 커널로 학습 속도를 높이는 방법은 [커널](kernels.md) 가이드를 참고하세요.
