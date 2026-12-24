<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/sinq | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SINQ

[Sinkhorn-Normalized Quantization(SINQ)](https://github.com/huawei-csl/SINQ)은 양자화하기 전에 각 가중치 행렬의 행과 열의 스케일을 균형 있게 맞춰, 보정 데이터 없이 이상치로 인한 오차를 줄입니다. 단일 GPU에서 2~8비트 가중치를 사용할 때 [HQQ](hqq.md)를 대신하는, 보정이 필요 없는 방법으로 사용하세요.

아래 표는 Transformers에서 SINQ가 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`SinqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.SinqConfig) |
| `quant_method` | `sinq` |
| 작업 방식 | 불러오면서 양자화 |
| 비트 | 2, 3, 4, 5, 6, 8 |
| 하드웨어 | CUDA GPU 하나, CPU |
| 저장 | ✅ |
| 파인튜닝 | ✅ |
| 자동 컴파일 | ❌ |

## SINQ 설치하기

sinq 패키지를 설치합니다.

```bash
pip install sinq
```

## SINQ로 모델 양자화하기

[`SinqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.SinqConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. 아래 예제는 모델을 4비트로 양자화하고 `lm_head`를 bf16으로 유지합니다.

```py
from transformers import AutoModelForCausalLM, SinqConfig

quantization_config = SinqConfig(nbits=4, group_size=64, modules_to_not_convert=["lm_head"])
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-1.7B",
    quantization_config=quantization_config,
    device_map="cuda:0",
)
```

CUDA GPU가 없으면 SINQ는 CPU에서 모델을 양자화하고 실행하며, 이는 훨씬 느립니다.

## SINQ 설정하기

다음 [`SinqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.SinqConfig) 매개변수는 가중치를 양자화하는 방식을 바꿉니다.

| 매개변수 | 기본값 | 효과 |
|---|---|---|
| `nbits` | `4` | 가중치당 비트 수입니다. |
| `group_size` | `64` | 스케일 하나를 공유하는 가중치 수입니다. 8의 배수를 사용하세요. |
| `tiling_mode` | `"1D"` | 가중치 행렬을 타일로 나누는 방식으로, `"1D"` 또는 `"2D"`입니다. |
| `modules_to_not_convert` | `None` | 양자화하지 않을 모듈입니다. 기본값이면 `lm_head`를 포함한 모든 선형 레이어를 양자화합니다. |

## 제한 사항

- SINQ는 디바이스 하나에서 실행됩니다. CPU 오프로딩을 포함해 모델을 여러 디바이스에 분산하는 `device_map`을 사용하면 `RuntimeError`가 발생합니다.
- Transformers는 보정이 필요 없는 `method="sinq"`만 지원합니다. 보정을 사용하는 `method="asinq"`로 양자화하면 `ValueError`가 발생합니다. A-SINQ로 양자화하려면 [SINQ](https://github.com/huawei-csl/SINQ) 라이브러리를 사용하세요.

## 자료

- [SINQ: Sinkhorn-Normalized Quantization for Calibration-Free Low-Precision LLM Weights](https://arxiv.org/abs/2509.22944) 논문
- [SINQ](https://github.com/huawei-csl/SINQ) 저장소
