<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/torch_compile | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 학습용 torch.compile

[torch.compile](https://docs.pytorch.org/tutorials/intermediate/torch_compile_tutorial.html)은 PyTorch 코드를 융합 커널로 컴파일해 더 빠르게 실행합니다. 학습에서는 순전파와 역전파를 함께 추적하고 최적화된 커널로 컴파일해, 개별 연산을 시작하는 오버헤드를 줄이고 연산을 융합해 메모리 대역폭 사용량을 줄입니다.

활성화하려면 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `torch_compile=True`로 설정합니다. 순전파만 컴파일하는 추론과 달리 학습은 순전파와 역전파를 모두 컴파일합니다. 컴파일은 첫 학습 단계에서 일어나므로 첫 단계는 이후 단계보다 훨씬 느립니다.

```py
from transformers import TrainingArguments

args = TrainingArguments(
    ...,
    torch_compile=True,
    torch_compile_backend="inductor",
    torch_compile_mode="reduce-overhead",
)
```

## 백엔드

백엔드를 지정하지 않으면 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)가 하드웨어에 따라 선택합니다. 대부분의 CPU와 GPU에서 기본값은 `inductor`이며, AOTAutograd와 함께 Triton 커널로 컴파일하고 대부분의 학습 작업에 적합합니다. Intel Gaudi(HPU)의 기본값은 `hpu_backend`입니다. AWS Trainium과 Inferentia(Neuron)의 기본값은 `neuron`입니다.

형상이 고정된 입력에는 `cudagraphs`를 사용하세요.

## 컴파일 모드

`torch.compile` 모드를 선택할 때는 아래 표를 참고하세요.

| 모드 | 설명 |
|---|---|
| default | 컴파일 시간과 실행 시간의 균형 |
| reduce-overhead | 약간의 추가 메모리를 사용하는 대신 CUDA 그래프로 Python/CPU 오버헤드를 줄임 |
| max-autotune | 컴파일할 때 여러 커널 구현을 벤치마크해 가장 빠른 것을 선택함(컴파일이 더 오래 걸림) |
| max-autotune-no-cudagraphs | max-autotune과 같지만 CUDA 그래프를 사용하지 않음 |

## 다음 단계

- fullgraph 컴파일과 추론 벤치마크에 관한 자세한 내용은 [추론용 torch.compile](perf_torch_compile.md) 가이드를 참고하세요.
