<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/nvfp4 | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# NVFP4

NVFP4는 NVIDIA의 4비트 부동소수점 형식입니다. 가중치 16개로 이루어진 각 블록은 FP8 스케일 하나를 공유하고, 그 위에 각 텐서가 FP32 스케일 하나를 갖습니다. Transformers는 모델을 불러오면서 가중치를 양자화하고 활성화 값은 즉석에서 양자화하므로, 프리필은 Blackwell 텐서 코어에서 W4A4 행렬 곱셈으로, 디코딩은 W4A16 행렬 곱셈으로 실행됩니다. Blackwell GPU에서 4비트 모델을 실행할 때 사용하세요.

아래 표는 Transformers에서 NVFP4가 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`NVFP4Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.NVFP4Config) |
| `quant_method` | `nvfp4` |
| 작업 방식 | 불러오면서 양자화 |
| 비트 | 4 |
| 하드웨어 | 계산 능력 10.0+(Blackwell)인 CUDA GPU 하나 |
| 저장 | ❌ |
| 파인튜닝 | ❌ |
| 자동 컴파일 | ✅ |

## NVFP4 커널 설치하기

Transformers는 Hub의 [kernels-community/nvfp4-gemm](https://huggingface.co/kernels-community/nvfp4-gemm) 저장소에서 NVFP4 커널을 다운로드합니다. [kernels](https://huggingface.co/docs/kernels/index) 라이브러리를 설치하세요. 커널에는 PyTorch와 CUDA 버전에 맞는 빌드가 필요합니다.

```bash
pip install -U "transformers[kernels]"
```

## NVFP4로 모델 양자화하기

[`NVFP4Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.NVFP4Config)를 만들고, 모델 전체를 CUDA GPU 하나에 배치하는 `device_map`과 함께 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. 원본 체크포인트의 가중치는 부동소수점이어야 합니다.

```py
from transformers import AutoModelForCausalLM, NVFP4Config

quantization_config = NVFP4Config()
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=quantization_config,
    device_map="cuda",
)
```

NVFP4는 편향이 없고 `in_features`와 `out_features`가 모두 16으로 나누어떨어지는 `torch.nn.Linear` 레이어를 대체합니다. 다른 선형 레이어는 원래 정밀도를 유지합니다. [`NVFP4Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.NVFP4Config)에는 가중치를 양자화하는 방식을 바꾸는 매개변수가 없습니다.

## 제한 사항

- NVFP4에는 계산 능력이 10.0 이상인 CUDA GPU가 필요합니다. CUDA GPU 없이 또는 더 오래된 GPU에서 불러오면 `RuntimeError`가 발생합니다.
- NVFP4는 GPU 하나에서 실행됩니다. 여러 GPU에 걸친 `device_map`이나 텐서 병렬 처리를 사용하면 `ValueError`가 발생합니다.
- NVFP4는 CPU나 디스크로 오프로딩할 수 없습니다. `"cpu"`나 `"disk"`가 포함된 `device_map`을 사용하거나 `device_map`을 아예 지정하지 않으면 `ValueError`가 발생합니다.
- NVFP4는 미리 양자화된 NVFP4 체크포인트를 불러올 수 없습니다. 불러오면 `ValueError`가 발생합니다.
- NVFP4 모델은 저장하거나 파인튜닝할 수 없습니다.

## 자료

- [Introducing NVFP4 for Efficient and Accurate Low-Precision Inference](https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/) 블로그 글
- [kernels-community/nvfp4-gemm](https://huggingface.co/kernels-community/nvfp4-gemm) Hub 커널
