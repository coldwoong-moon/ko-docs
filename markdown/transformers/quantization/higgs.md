<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/higgs | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# HIGGS

[HIGGS](https://huggingface.co/papers/2411.17525)는 각 가중치 행렬에 아다마르 변환을 적용한 다음, 보정 데이터 없이 평균 제곱 오차를 최소화하는 격자로 가중치 그룹을 반올림합니다. [FLUTE](https://github.com/HanGuo97/flute) 커널로 행렬 곱셈을 실행하면서 NVIDIA GPU에서 2~4비트 가중치를 사용할 때 적합합니다.

아래 표는 Transformers에서 HIGGS가 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`HiggsConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.HiggsConfig) |
| `quant_method` | `higgs` |
| 작업 방식 | 불러오면서 양자화 |
| 비트 | 2, 3, 4 |
| 하드웨어 | CUDA |
| 저장 | ✅ |
| 파인튜닝 | ❌ |
| 자동 컴파일 | ❌ |

## HIGGS 설치하기

FLUTE 0.3.0 이상, fast-hadamard-transform, [Accelerate](https://huggingface.co/docs/accelerate/index)를 설치합니다.

```bash
pip install -U "flute-kernel>=0.3.0" fast_hadamard_transform accelerate
```

## HIGGS로 모델 양자화하기

[`HiggsConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.HiggsConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. `device_map`을 CUDA 디바이스로 설정하고 fp16이나 bf16으로 모델을 불러오세요.

```py
from transformers import AutoModelForCausalLM, HiggsConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=HiggsConfig(bits=4),
    device_map="cuda",
)
```

가중치를 불러온 후 FLUTE는 GPU에서 각 레이어에 맞게 커널을 튜닝하고 가중치를 다시 패킹합니다. 튜닝 결과는 설정의 `tune_metadata`에 저장되므로 저장된 모델은 다시 튜닝할 필요가 없습니다.

## HIGGS 설정하기

다음 [`HiggsConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.HiggsConfig) 매개변수는 가중치를 양자화하는 방식을 바꿉니다.

| 매개변수 | 기본값 | 효과 |
|---|---|---|
| `bits` | `4` | 가중치당 비트 수입니다. 2, 3, 4를 지원합니다. |
| `p` | `2` | 양자화 격자의 차원으로, 1 또는 2입니다. `p=2`인 격자는 가중치를 쌍으로 함께 반올림하며 더 정확합니다. |
| `group_size` | `256` | 스케일 하나를 공유하는 가중치 수입니다. 64, 128, 256을 지원합니다. `hadamard_size`를 나누어떨어지게 해야 합니다. |
| `hadamard_size` | `512` | 아다마르 변환의 크기입니다. 각 레이어의 입력 차원을 이 크기의 배수로 패딩합니다. 값이 작을수록 정확도가 떨어집니다. |

## torch.compile로 추론 속도 높이기

컴파일하지 않으면 HIGGS는 bf16보다 느리게 실행됩니다. [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 HIGGS 모델을 자동으로 컴파일하지 않으므로 [torch.compile](../perf_torch_compile.md)로 직접 컴파일하세요.

```py
model = torch.compile(model)
```

아래 표는 RTX 4090에서 Llama-3.1-8B-Instruct의 초당 순전파 횟수를 보여 줍니다.

| 배치 크기 | bf16(컴파일됨) | HIGGS 4비트 | HIGGS 4비트(컴파일됨) |
|---|---|---|---|
| 1 | 59 | 41 | 124 |
| 4 | 57 | 42 | 123 |
| 16 | 56 | 41 | 120 |

## 제한 사항

- HIGGS에는 CUDA GPU가 필요합니다. 없는 상태에서 불러오면 `NotImplementedError`가 발생합니다.
- `device_map`을 지정하지 않거나 여기에 `"cpu"` 또는 `"disk"`를 포함해 불러오면 `ValueError`가 발생합니다.
- fp16이나 bf16이 아닌 dtype으로 불러오면 `ValueError`가 발생합니다.

## 자료

- [Pushing the Limits of Large Language Model Quantization via the Linearity Theorem](https://huggingface.co/papers/2411.17525) 논문
- [FLUTE](https://github.com/HanGuo97/flute) 저장소
- ISTA-DASLab의 [HIGGS 모델](https://huggingface.co/collections/ISTA-DASLab/higgs-675308e432fd56b7f6dab94e) 컬렉션
