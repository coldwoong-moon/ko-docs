<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/finegrained_fp8 | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 세분화된 FP8

세분화된 FP8(Fine-grained FP8)은 기본적으로 128x128인 2D 가중치 블록마다 스케일 하나를 사용해 가중치를 FP8(E4M3)로 저장하고, 실행 시 입력 채널의 값 128개 그룹마다 토큰별 스케일 하나를 사용해 활성화 값을 FP8로 양자화합니다. [DeepSeek-V3](https://hf.co/papers/2412.19437)와 Hub의 다른 많은 FP8 체크포인트가 사용하는 형식입니다. Ada, Hopper, Blackwell GPU와 Intel XPU에서 FP8 체크포인트를 실행하거나 모델을 불러오면서 FP8로 양자화할 때 사용하세요.

아래 표는 Transformers에서 세분화된 FP8이 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`FineGrainedFP8Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FineGrainedFP8Config) |
| `quant_method` | `fp8`, `mxfp8` |
| 작업 방식 | 불러오면서 양자화, 미리 양자화된 것 불러오기 |
| 비트 | 8 |
| 하드웨어 | CUDA(계산 능력 8.9+), XPU |
| 저장 | ✅ |
| 파인튜닝 | ✅ |
| 자동 컴파일 | ✅ |

## 세분화된 FP8 커널 설치하기

Transformers는 Hub의 [kernels-community/finegrained-fp8](https://huggingface.co/kernels-community/finegrained-fp8) 저장소에서 FP8 행렬 곱셈 커널을 다운로드합니다. [kernels](https://huggingface.co/docs/kernels/index)와 [Accelerate](https://huggingface.co/docs/accelerate/index) 라이브러리를 설치하세요.

```bash
pip install -U "transformers[kernels]" accelerate
```

## 세분화된 FP8로 모델 양자화하기

[`FineGrainedFP8Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FineGrainedFP8Config)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다.

```py
from transformers import AutoModelForCausalLM, FineGrainedFP8Config

quantization_config = FineGrainedFP8Config()
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=quantization_config,
    device_map="cuda",
)
```

## 세분화된 FP8 설정하기

다음 [`FineGrainedFP8Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FineGrainedFP8Config) 매개변수는 가중치와 활성화 값을 양자화하는 방식을 바꿉니다.

| 매개변수 | 기본값 | 효과 |
|---|---|---|
| `weight_block_size` | `(128, 128)` | 스케일 하나를 공유하는 가중치 블록의 크기입니다. 가중치 텐서마다 스케일 하나를 사용하려면 `None`으로 설정하세요. |
| `activation_scheme` | `"dynamic"` | `"dynamic"`은 실행 시 활성화 스케일을 계산합니다. `"static"`은 미리 양자화된 체크포인트에서 읽은, 레이어마다 하나씩 저장된 활성화 스케일을 사용합니다. |
| `scale_fmt` | `"float"` | 가중치 스케일의 저장 형식입니다. `"float"`는 float32 스케일을 저장합니다. `"ue8m0"`은 DeepSeek-V4 체크포인트처럼 1바이트 2의 거듭제곱 스케일(`torch.float8_e8m0fnu`)을 저장하며 PyTorch 2.7 이상이 필요합니다. |
| `expert_dtype` | `"fp8"` | 전문가 혼합 가중치의 형식입니다. `"fp4"`는 DeepSeek-V4 체크포인트에서 FP4로 패킹된 전문가를 불러옵니다. |
| `modules_to_convert` | `None` | 미리 양자화된 체크포인트에서 FP8로 불러올 임베딩 테이블이며, 모듈 이름의 접미사로 매칭합니다. |

## 미리 양자화된 FP8 체크포인트 불러오기

세분화된 FP8로 양자화된 체크포인트에는 양자화 설정이 들어 있으므로 [`FineGrainedFP8Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FineGrainedFP8Config) 없이 불러오세요.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-8B-FP8", device_map="cuda")
```

세분화된 FP8은 설정에 `quant_method="mxfp8"`이 지정된 MXFP8 체크포인트도 불러옵니다. MXFP8은 가중치 32개 블록마다 1바이트로 저장된 2의 거듭제곱 스케일 하나와 함께 FP8 가중치를 저장합니다.

## DeepGEMM 빠른 경로 사용하기

Hopper(SM90)와 Blackwell(SM100) GPU에서 `weight_block_size=(128, 128)`이고 `activation_scheme="dynamic"`이면 FP8 선형 레이어는 [kernels-community/deep-gemm](https://huggingface.co/kernels-community/deep-gemm)의 [DeepGEMM](https://github.com/deepseek-ai/DeepGEMM) 커널로 실행됩니다. DeepGEMM은 지원하는 형상에서 기본 Triton 커널보다 빠릅니다. 위에서 `kernels`를 설치하면 활성화됩니다.

DeepGEMM은 처음 실행될 때 시스템의 `nvcc`로 커널을 컴파일하므로 런타임만 설치하는 것이 아니라 전체 CUDA 툴킷이 필요합니다. Hopper에는 CUDA 12.3 이상이, Blackwell에는 CUDA 12.9 이상이 필요합니다. Transformers는 `CUDA_HOME`, `CUDA_PATH`, `PATH`에 있는 `nvcc`의 디렉터리, `/usr/local/cuda` 순서로 툴킷을 찾습니다. Transformers가 툴킷을 찾지 못하면 `CUDA_HOME`을 툴킷 루트로 설정하세요.

DeepGEMM을 불러올 수 없거나 DeepGEMM이 레이어를 거부하면 Transformers는 경고를 기록하고 Triton 커널로 대체합니다. 선형 레이어에 항상 Triton 커널을 사용하려면 `TRANSFORMERS_DISABLE_DEEPGEMM_LINEAR=1`로 설정하세요.

Blackwell에서 DeepGEMM은 UE8M0 스케일만 읽습니다. float32 스케일(`scale_fmt="float"`)을 사용하는 선형 레이어는 대신 Triton 커널을 사용합니다.

전문가 혼합 레이어에서 DeepGEMM은 선택 사항입니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 `experts_implementation="deepgemm"`을 전달하거나, Blackwell에서는 `"deepgemm_megamoe"`를 전달하세요. 모든 옵션은 [전문가 백엔드](../experts_interface.md) 가이드를 참고하세요.

## 제한 사항

- 불러오면서 양자화하려면 CUDA GPU나 XPU가 필요합니다. 없는 상태에서 불러오면 `RuntimeError`가 발생합니다. 미리 양자화된 체크포인트는 가속기 없이도 불러올 수 있지만, Transformers가 bf16으로 역양자화하고 경고를 기록합니다.
- CUDA에서 FP8 계산에는 RTX 4090이나 H100처럼 계산 능력이 8.9 이상인 GPU가 필요합니다. 더 오래된 GPU에서는 Transformers가 모델을 bf16으로 역양자화하고 경고를 기록합니다.
- 불러오면서 양자화할 때는 CPU나 디스크로 오프로딩할 수 없습니다. 다른 디바이스와 함께 `"cpu"`나 `"disk"`가 포함된 `device_map`을 사용하면 `ValueError`가 발생합니다. 미리 양자화된 체크포인트는 오프로딩할 수 있습니다.
- 프로세스 하나가 모델을 여러 CUDA 디바이스에 분산하면 DeepGEMM이 꺼지고 FP8 레이어는 대신 Triton 커널을 사용합니다. 이런 구성에서 `experts_implementation="deepgemm"`을 선택하면 `RuntimeError`가 발생합니다. DeepGEMM을 유지하려면 프로세스마다 디바이스 하나로 텐서 병렬 처리나 전문가 병렬 처리를 실행하세요.
- Blackwell에서 `"deepgemm"` 전문가 백엔드에 float32 스케일을 사용하면 `NotImplementedError`가 발생합니다. `scale_fmt="ue8m0"` 체크포인트나 `"grouped_mm"` 또는 `"batched_mm"` 전문가 백엔드를 사용하세요.
- `"grouped_mm"`과 `"batched_mm"` 전문가 백엔드는 `activation_scheme="static"`을 지원하지 않으며 `NotImplementedError`가 발생합니다.
- `scale_fmt="ue8m0"`에는 PyTorch 2.7 이상이 필요합니다. 이전 버전에서는 `RuntimeError`가 발생합니다.

## 자료

- [DeepSeek-V3 Technical Report](https://hf.co/papers/2412.19437) 논문
- [DeepGEMM](https://github.com/deepseek-ai/DeepGEMM) 저장소
