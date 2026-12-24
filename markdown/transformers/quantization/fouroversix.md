<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/fouroversix | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Four Over Six

[Four Over Six](https://github.com/mit-han-lab/fouroversix)는 FP4 값 16개로 이루어진 각 블록에서 가장 큰 값을 4 또는 6으로 스케일링하고, 둘 중 양자화 오차가 더 작은 쪽을 고르는 [NVFP4](nvfp4.md) 양자화의 변형입니다. 6으로 스케일링하면 FP4 범위를 전부 사용하고, 4로 스케일링하면 오차가 블록에 더 고르게 퍼집니다. 모델을 불러오면서 FP4로 양자화하거나 FP4 가중치로 모델을 계속 학습할 때 사용하세요.

아래 표는 Transformers에서 Four Over Six가 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`FourOverSixConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FourOverSixConfig) |
| `quant_method` | `fouroversix` |
| 작업 방식 | 불러오면서 양자화 |
| 비트 | 4 |
| 하드웨어 | CUDA(NVIDIA Blackwell에서 가장 빠름), 다른 디바이스에서는 더 느린 대체 구현 |
| 저장 | ✅ |
| 파인튜닝 | `keep_master_weights=True`일 때만 |
| 자동 컴파일 | ❌ |

## Four Over Six 설치하기

빌드 격리 없이 fouroversix 패키지를 설치합니다.

```bash
pip install fouroversix --no-build-isolation
```

설치 과정에서 Blackwell GPU가 필요한 CUDA 커널을 빌드합니다. 다른 하드웨어에서는 `SKIP_CUDA_BUILD=1`로 설정해 더 느린 참조 구현만 설치하세요.

```bash
SKIP_CUDA_BUILD=1 pip install fouroversix --no-build-isolation
```

## Four Over Six로 모델 양자화하기

[`FourOverSixConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FourOverSixConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. 기본 설정은 `lm_head`를 제외한 모든 선형 레이어를 NVFP4로 양자화합니다.

```py
from transformers import AutoModelForCausalLM, FourOverSixConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=FourOverSixConfig(),
    device_map="cuda",
)
```

## Four Over Six 설정하기

다음 [`FourOverSixConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FourOverSixConfig) 매개변수는 가중치와 활성화 값을 양자화하는 방식을 바꿉니다. 대부분의 매개변수에는 한 종류의 텐서에 대한 설정을 재정의하는 `weight_`, `activation_`, `gradient_` 변형도 있습니다.

| 매개변수 | 기본값 | 효과 |
|---|---|---|
| `dtype` | `"nvfp4"` | 가중치, 활성화 값, 기울기의 FP4 형식으로, `"nvfp4"` 또는 `"mxfp4"`입니다. |
| `scale_rule` | `"mse"` | 각 블록의 스케일을 선택하는 방식입니다. `"mse"`, `"mae"`, `"abs_max"`는 해당 오차 척도로 4와 6 중에서 고릅니다. `"static_6"`은 표준 NVFP4 양자화이고, `"static_4"`는 모든 블록을 4로 스케일링합니다. |
| `keep_master_weights` | `False` | 고정밀도 가중치를 유지하고 순전파마다 양자화합니다. 학습에 필요합니다. |
| `weight_scale_2d` | `False` | 1D 블록 대신 2D 블록에 대해 가중치 스케일을 계산합니다. 학습에 사용하세요. |
| `matmul_backend` | `None` | 행렬 곱셈 백엔드로, `"cutlass"` 또는 `"pytorch"`입니다. `None`이면 CUTLASS를 사용할 수 있을 때 CUTLASS를 사용합니다. |
| `module_config_overrides` | `None` | 개별 레이어가 서로 다른 설정을 사용할 수 있도록 모듈 이름을 양자화 옵션 딕셔너리에 매핑합니다. |

나머지 매개변수는 [`FourOverSixConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FourOverSixConfig)를 참고하세요.

## 양자화된 가중치로 학습하기

Four Over Six 선형 레이어에는 역전파가 있으므로 양자화된 모델을 계속 학습할 수 있습니다. 고정밀도 가중치가 메모리에 남아 순전파마다 다시 양자화되도록 `keep_master_weights=True`로 설정하고, 설정에서 학습에 권장하는 대로 `weight_scale_2d=True`로 설정하세요.

Four Over Six의 저자들은 네트워크의 마지막 몇 개 레이어를 고정밀도로 두는 것을 권장합니다. 아래 예제는 디코더 레이어 34의 어텐션 투영도 제외합니다. 필요에 따라 `self_attn.o_proj`와 MLP 투영 같은 레이어를 더 추가하세요.

```py
from transformers import AutoModelForCausalLM, FourOverSixConfig

quantization_config = FourOverSixConfig(
    keep_master_weights=True,
    weight_scale_2d=True,
    modules_to_not_convert=[
        "lm_head",
        "model.layers.34.self_attn.q_proj",
        "model.layers.34.self_attn.k_proj",
        "model.layers.34.self_attn.v_proj",
    ],
)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=quantization_config,
    device_map="cuda",
)
```

## 제한 사항

- `keep_master_weights=True`가 없으면 양자화된 모델을 파인튜닝할 수 없습니다.
- NVIDIA Blackwell GPU가 아닌 하드웨어에서 Four Over Six는 FP32 행렬 곱셈으로 FP4를 시뮬레이션하므로, 속도 향상 없이 FP4의 정확도 손실만 생깁니다.

## 자료

- [Four Over Six](https://arxiv.org/abs/2512.02010) 프리프린트
- [fouroversix](https://github.com/mit-han-lab/fouroversix) 저장소
