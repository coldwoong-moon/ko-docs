<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/eetq | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# EETQ

[Easy and Efficient Quantization for Transformers(EETQ)](https://github.com/NetEase-FuXi/EETQ)는 출력 채널마다 스케일 하나를 사용해 가중치를 int8로 양자화하고, int8 가중치와 16비트 활성화 값으로 행렬 곱셈을 실행합니다. 보정 데이터 없이 NVIDIA GPU에서 8비트 가중치 전용 양자화를 할 때 사용하세요.

아래 표는 Transformers에서 EETQ가 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`EetqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.EetqConfig) |
| `quant_method` | `eetq` |
| 작업 방식 | 불러오면서 양자화 |
| 비트 | 8 |
| 하드웨어 | CUDA |
| 저장 | ✅ |
| 파인튜닝 | ✅ |
| 자동 컴파일 | ❌ |

## EETQ 커널 설치하기

Transformers는 Hub의 [kernels-community/quantization-eetq](https://huggingface.co/kernels-community/quantization-eetq) 저장소에서 EETQ 커널을 다운로드하므로 EETQ를 빌드할 필요가 없습니다. [kernels](https://huggingface.co/docs/kernels/index)와 [Accelerate](https://huggingface.co/docs/accelerate/index) 라이브러리를 설치하세요.

```bash
pip install -U "transformers[kernels]" accelerate
```

## EETQ로 모델 양자화하기

[`EetqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.EetqConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. `weights`는 가중치 dtype을 설정하며 기본값인 `"int8"`만 받습니다.

```py
import torch
from transformers import AutoModelForCausalLM, EetqConfig

quantization_config = EetqConfig("int8")
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=quantization_config,
    dtype=torch.float16,
    device_map="cuda",
)
```

최고의 효율을 얻으려면 `dtype=torch.float16`으로 모델을 불러오세요. EETQ는 스케일을 fp16으로 저장합니다.

## 제한 사항

- EETQ에는 CUDA GPU가 필요합니다. 없는 상태에서 불러오면 `RuntimeError`가 발생합니다.
- EETQ는 CPU나 디스크로 오프로딩할 수 없습니다. `"cpu"`나 `"disk"`가 포함된 `device_map`을 사용하면 `ValueError`가 발생합니다.

## 자료

- [EETQ](https://github.com/NetEase-FuXi/EETQ) 저장소
