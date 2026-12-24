<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/fp_quant | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# FP-Quant

[FP-Quant](https://github.com/IST-DASLab/FP-Quant)는 양자화하기 전에 회전(기본값은 아다마르 변환)을 적용해 가중치와 활성화 값을 [MXFP4](mxfp4.md) 또는 [NVFP4](nvfp4.md) 형식으로 양자화하고, NVIDIA Blackwell GPU에서 [QuTLASS](https://github.com/IST-DASLab/qutlass) 커널로 행렬 곱셈을 실행합니다. Blackwell GPU에서 FP4 추론을 하거나, 다른 GPU에서 FP4 양자화를 에뮬레이션해 정확도를 평가하거나 양자화 인식 학습(QAT)을 실행할 때 사용하세요.

아래 표는 Transformers에서 FP-Quant가 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`FPQuantConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FPQuantConfig) |
| `quant_method` | `fp_quant` |
| 작업 방식 | 불러오면서 양자화 |
| 비트 | 4 |
| 하드웨어 | NVIDIA Blackwell GPU. 다른 CUDA GPU와 Intel XPU는 `pseudoquantization=True`일 때 |
| 저장 | ✅ |
| 파인튜닝 | `store_master_weights=True`일 때만 |
| 자동 컴파일 | ❌ |

## FP-Quant 설치하기

fp_quant 0.3.2 이상을 설치합니다. Blackwell GPU에서 실제 FP4 커널을 실행하려면 QuTLASS 0.2.0 이상도 소스에서 빌드하세요.

```bash
pip install -U "fp_quant>=0.3.2"
git clone https://github.com/IST-DASLab/qutlass.git
cd qutlass && pip install --no-build-isolation .
```

## FP-Quant로 모델 양자화하기

[`FPQuantConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FPQuantConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. `device_map`을 GPU로 설정하세요. 기본 설정은 `lm_head`를 제외한 모든 선형 레이어를 NVFP4로 양자화합니다.

```py
from transformers import AutoModelForCausalLM, FPQuantConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=FPQuantConfig(),
    device_map="cuda",
)
```

FP-Quant는 bf16만 지원하므로 모델은 항상 bf16으로 불러옵니다. 다른 `dtype`은 경고와 함께 대체됩니다.

Blackwell GPU가 없으면 `pseudoquantization=True`로 설정하세요. 그러면 FP-Quant가 Triton 커널로 FP4 양자화를 에뮬레이션합니다. 양자화된 모델의 정확도를 재현하지만 속도가 빨라지지는 않습니다.

```py
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=FPQuantConfig(forward_dtype="mxfp4", pseudoquantization=True),
    device_map="cuda",
)
```

더 나은 정확도를 위해 GPTQ로 미리 양자화한 모델을 불러오려면 `quantization_config` 없이 Hub 저장소를 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. [ISTA-DASLab](https://huggingface.co/ISTA-DASLab/models?search=FPQuant) 조직에 FP-Quant 체크포인트가 있으며, [FP-Quant](https://github.com/IST-DASLab/FP-Quant) 저장소에 체크포인트를 만드는 코드가 있습니다.

## FP-Quant 설정하기

다음 [`FPQuantConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FPQuantConfig) 매개변수는 가중치와 활성화 값을 양자화하는 방식을 바꿉니다.

| 매개변수 | 기본값 | 효과 |
|---|---|---|
| `forward_dtype` | `"nvfp4"` | 순전파의 FP4 형식으로, `"nvfp4"` 또는 `"mxfp4"`입니다. |
| `hadamard_group_size` | `None` | 아다마르 변환의 크기입니다. `None`이면 NVFP4에서는 16, MXFP4에서는 32입니다. NVFP4는 16, 32, 64, 128을, MXFP4는 32, 64, 128을 받습니다. |
| `transform_init` | `"hadamard"` | 변환 행렬을 초기화하는 방식으로, `"hadamard"`, `"identity"`, `"gsr"` 중 하나입니다. |
| `pseudoquantization` | `False` | QuTLASS 커널을 실행하는 대신 Triton 커널로 FP4를 에뮬레이션합니다. Blackwell이 아닌 GPU에서 필요합니다. |

나머지 매개변수는 [`FPQuantConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FPQuantConfig)를 참고하세요.

## 양자화된 가중치로 학습하기

FP-Quant는 QAT를 지원합니다. 업데이트할 수 있도록 고정밀도 가중치를 유지하려면 `store_master_weights=True`로 설정하고, QAT에서 `"abs_max"`보다 잘 동작하는 `forward_method="quest"`로 설정하세요. `"quest"` 메서드는 MXFP4에서만 동작합니다. MXFP4 순전파에서는 `backward_dtype`으로 역전파도 `"bf16"` 대신 `"mxfp8"`이나 `"mxfp4"`로 양자화할 수 있습니다.

```py
from transformers import AutoModelForCausalLM, FPQuantConfig

quantization_config = FPQuantConfig(
    forward_dtype="mxfp4",
    forward_method="quest",
    store_master_weights=True,
    pseudoquantization=True,
)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=quantization_config,
    device_map="cuda",
)
```

FP-Quant의 저자들은 현재 QAT가 `pseudoquantization=True`에서만 동작한다고 밝힙니다.

## 제한 사항

- FP-Quant에는 CUDA GPU나 Intel XPU가 필요합니다. 없는 상태에서 불러오면 `NotImplementedError`가 발생합니다.
- QuTLASS를 설치하지 않고 `pseudoquantization=False`로 불러오면 `ImportError`가 발생합니다.
- NVFP4 의사 양자화에는 계산 능력이 9.0 이상(Hopper 이상)인 CUDA GPU가 필요합니다. 더 오래된 GPU에서는 `ValueError`가 발생합니다. 대신 `forward_dtype="mxfp4"`를 사용하세요.
- `pseudoquantization` 없이 `device_map`을 지정하지 않고 불러오면 `ValueError`가 발생합니다. 모델을 GPU와 CPU에 나누는 `device_map`을 사용해도 `ValueError`가 발생합니다.
- `"disk"`가 포함된 `device_map`을 사용하면 `ValueError`가 발생합니다.
- 의사 양자화는 여러 GPU를 지원하지 않습니다.
- `store_master_weights=True` 없이 학습하는 것은 지원되지 않습니다.

## 자료

- [Bridging the Gap Between Promise and Performance for Microscaling FP4 Quantization](https://arxiv.org/abs/2509.23202) 논문
- [FP-Quant](https://github.com/IST-DASLab/FP-Quant) 저장소
- 속도 향상 벤치마크가 있는 [QuTLASS](https://github.com/IST-DASLab/qutlass) 저장소
