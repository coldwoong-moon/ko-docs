<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/kernels | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 학습용 커널

사용자 정의 커널은 행렬 곱셈, 어텐션, 정규화 같은 특정 연산을 더 빠르게 실행합니다. 여러 연산을 하나의 커널로 융합하면 GPU 메모리를 읽고 쓰는 횟수가 줄어 메모리 대역폭 사용량이 감소하고 연산별 시작 오버헤드도 줄어듭니다.

## Hub 커널

[Hub](https://huggingface.co/kernels-community)에는 [`KernelConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/kernels#transformers.KernelConfig)로 불러올 수 있는 커뮤니티 커널이 있습니다. 설정을 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForCausalLM.from_pretrained)의 `kernel_config`에 전달하세요. 커널을 불러오면 학습에서 활성화됩니다. 사용할 수 있는 모든 옵션은 [커널 불러오기](kernel_doc/loading_kernels.md#kernelconfig) 가이드를 읽어 보세요.

```py
from transformers import AutoModelForCausalLM, KernelConfig

kernel_config = KernelConfig(
    kernel_mapping={
        "RMSNorm": "kernels-community/liger-kernels:LigerRMSNorm",
    }
)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    use_kernels=True,
    kernel_config=kernel_config,
)
```

## Liger

[Liger Kernel](https://github.com/linkedin/Liger-Kernel)은 RMSNorm, RoPE, SwiGLU, CrossEntropy, FusedLinearCrossEntropy 같은 레이어를 단일 Triton 커널로 융합합니다. FlashAttention, FSDP, DeepSpeed와 호환되며, 메모리 사용량을 줄이면서 다중 GPU 학습 처리량을 높여 더 큰 어휘, 배치 크기, 컨텍스트 길이를 사용할 수 있게 합니다.

```bash
pip install liger-kernel
```

해당 모델 레이어를 Liger의 커널로 패치하려면 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `use_liger_kernel=True`로 설정합니다.

!!! tip

    지원되는 모델의 전체 목록은 [패치](https://github.com/linkedin/Liger-Kernel#patching) 페이지를 참고하세요.


```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    ...,
    use_liger_kernel=True
)
```

패치할 레이어를 제어하려면 `liger_kernel_config`를 딕셔너리로 전달합니다. 사용할 수 있는 옵션은 모델마다 다르며 `rope`, `swiglu`, `cross_entropy`, `fused_linear_cross_entropy`, `rms_norm` 등이 있습니다.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    ...,
    use_liger_kernel=True,
    liger_kernel_config={
        "rope": True,
        "cross_entropy": True,
        "rms_norm": False,
        "swiglu": True,
    }
)
```

## 다음 단계

- FlashAttention처럼 메모리 사용량을 줄이는 커널에 관한 자세한 내용은 [어텐션 백엔드](attention_interface.md) 가이드를 참고하세요.
- 전체 학습 단계의 순전파와 역전파를 컴파일하는 방법은 [torch.compile](torch_compile.md) 가이드를 참고하세요.
