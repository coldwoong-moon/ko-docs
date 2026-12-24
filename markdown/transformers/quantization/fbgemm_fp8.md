<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/fbgemm_fp8 | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# FBGEMM

[FBGEMM(Facebook GEneral Matrix Multiplication)](https://github.com/pytorch/FBGEMM) FP8 양자화는 출력 채널마다 스케일 하나를 사용해 가중치를 FP8로 저장하고, 실행 시 토큰마다 스케일 하나를 사용해 활성화 값을 FP8로 양자화합니다(W8A8). 행렬 곱셈은 FBGEMM의 행 단위 FP8 커널에서 실행됩니다. 보정 데이터 없이 Hopper 이상의 NVIDIA GPU나 Intel XPU에서 FP8 가중치와 활성화 값을 양자화할 때 사용하세요.

아래 표는 Transformers에서 FBGEMM이 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`FbgemmFp8Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FbgemmFp8Config) |
| `quant_method` | `fbgemm_fp8` |
| 작업 방식 | 불러오면서 양자화 |
| 비트 | 8 |
| 하드웨어 | CUDA(계산 능력 9.0+), XPU |
| 저장 | ✅ |
| 파인튜닝 | ❌ |
| 자동 컴파일 | ❌ |

## FBGEMM 설치하기

CUDA GPU에서는 fbgemm-gpu와 [Accelerate](https://huggingface.co/docs/accelerate/index) 라이브러리를 설치합니다. 설치에 문제가 있으면 fbgemm-gpu [나이틀리 릴리스](https://docs.pytorch.org/FBGEMM/fbgemm_gpu/development/InstallationInstructions.html#fbgemm-gpu-install-libraries)를 시도해 보세요.

```bash
pip install -U fbgemm-gpu accelerate
```

XPU에서는 Transformers가 대신 Hub의 [kernels-community/fp8-fbgemm](https://huggingface.co/kernels-community/fp8-fbgemm) 저장소에서 FP8 양자화 커널을 다운로드합니다. [kernels](https://huggingface.co/docs/kernels/index)와 Accelerate 라이브러리를 설치하세요.

```bash
pip install -U "transformers[kernels]" accelerate
```

## FBGEMM으로 모델 양자화하기

[`FbgemmFp8Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FbgemmFp8Config)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다.

```py
from transformers import AutoModelForCausalLM, FbgemmFp8Config

quantization_config = FbgemmFp8Config()
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=quantization_config,
    device_map="cuda",
)
```

FBGEMM은 항상 bf16으로 모델을 불러옵니다. 다른 `dtype`을 전달하면 Transformers가 경고를 기록하고 `torch.bfloat16`으로 바꿉니다.

`activation_scale_ub`는 실행 시 활성화 값을 양자화할 때 토큰별 활성화 스케일의 상한을 정합니다. 기본값은 `1200.0`이며, 미리 양자화된 체크포인트를 불러올 때 바꿀 수 있습니다.

## 제한 사항

- FBGEMM에는 CUDA GPU나 XPU가 필요합니다. 없는 상태에서 불러오면 `ImportError`가 발생합니다.
- CUDA에서 FBGEMM에는 H100처럼 계산 능력이 9.0 이상인 GPU가 필요합니다. 더 오래된 GPU에서는 `ValueError`가 발생합니다.
- 불러오면서 양자화할 때는 CPU나 디스크로 오프로딩할 수 없습니다. `"cpu"`나 `"disk"`가 포함된 `device_map`을 사용하면 `ValueError`가 발생합니다. 미리 양자화된 체크포인트는 오프로딩할 수 있습니다.
- FBGEMM은 `nn.Linear` 레이어와 Llama 4 텍스트 전문가를 양자화합니다. 다른 전문가 혼합 모델의 융합된 전문가 모듈은 양자화되지 않은 상태로 유지됩니다.
- FBGEMM으로 양자화한 모델은 파인튜닝할 수 없습니다.

## 자료

- [FBGEMM](https://github.com/pytorch/FBGEMM) 저장소
- [Open-sourcing FBGEMM for state-of-the-art server-side inference](https://engineering.fb.com/2018/11/07/ml-applications/fbgemm/) 블로그 글
