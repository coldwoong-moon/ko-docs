<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/mixed_precision_training | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 혼합 정밀도 학습

전체 정밀도(fp32) 학습은 모든 것을 32비트로 저장하고 계산합니다. 혼합 정밀도는 계산량이 많은 순전파와 역전파에 fp16이나 bf16을 사용하고, 옵티마이저 업데이트를 위해 가중치의 fp32 사본을 유지합니다. 계산이 더 빠르고 가중치와 활성화 값의 메모리가 줄어들며 학습 안정성이 유지됩니다.

```text
┌─────────────────────────────────────────────────────┐
│           MIXED PRECISION TRAINING LOOP             │
│                                                     │
│  fp32 master weights ──cast──▶ fp16/bf16            │
│         ▲                          │                │
│         │                    FORWARD (autocast)     │
│         │                    matmuls in fp16/bf16   │
│         │                    reductions stay fp32   │
│         │                          │ loss           │
│         │                    LOSS SCALE ×S  ──fp16  │
│         │                          │                │
│         │                    BACKWARD               │
│         │                    grads in fp16/bf16     │
│         │                          │                │
│         │                    UNSCALE ÷S    ──fp16   │
│         │                    check inf/nan          │
│         │                    cast grads → fp32      │
│         └────────────────────────── optimizer.step  │
└─────────────────────────────────────────────────────┘
```

혼합 정밀도 학습을 활성화하려면 [`bf16`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.bf16) 또는 [`fp16`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.fp16)을 `True`로 설정합니다. 둘 다 16비트 타입이지만 bf16은 지수 범위가 fp32와 같아 오버플로가 거의 발생하지 않습니다. Ampere 이상의 GPU(A100, H100)에서는 bf16을 사용하고, V100이나 T4 같은 오래된 하드웨어에서는 fp16을 사용하세요.

!!! warning

    모델을 fp32로 불러오세요. 그렇지 않으면 [autocast](https://docs.pytorch.org/docs/stable/amp.html#autocasting)가 아무 동작도 하지 않습니다. bf16이나 fp16으로 불러오면 옵티마이저가 업데이트할 fp32 마스터 사본이 없습니다.


```py
from transformers import TrainingArguments

args = TrainingArguments(..., bf16=True)
args = TrainingArguments(..., fp16=True)
```

모델이 bf16/fp16에서 수치적으로 안정적이라면 혼합 정밀도를 완전히 생략하고 bf16/fp16으로 직접 불러와 학습할 수 있습니다. 그러면 가중치의 fp32 사본이 메모리에 필요하지 않습니다.

## tf32

[tf32](https://blogs.nvidia.com/blog/tensorfloat-32-precision-format/)는 행렬 곱셈에 23비트 대신 10비트 가수를 사용하는 Ampere GPU의 계산 모드입니다. 특히 bf16/fp16과 함께 사용하면 속도가 빨라질 수 있습니다. PyTorch는 Ampere 이상의 GPU에서 기본적으로 행렬 곱셈에 tf32를 활성화하지만, [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 명시적으로 설정하면 PyTorch 버전이나 환경 기본값과 관계없이 활성화됩니다.

```py
from transformers import TrainingArguments

args = TrainingArguments(..., bf16=True, tf32=True)
```

## 다음 단계

- 사용자 정의 융합 커널로 학습 속도를 높이는 방법은 [커널](kernels.md) 가이드를 참고하세요.
- 순전파와 역전파를 컴파일해 처리량을 더 높이는 방법은 [torch.compile](torch_compile.md) 가이드를 참고하세요.
