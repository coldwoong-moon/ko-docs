<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/quanto | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Quanto

[Quanto](https://github.com/huggingface/optimum-quanto)는 [Optimum](https://huggingface.co/docs/optimum/index)의 PyTorch 양자화 라이브러리입니다. 선형 레이어를 PyTorch 기반의 양자화된 버전으로 대체하므로, PyTorch가 지원하는 모든 디바이스에서, 그리고 음성 모델과 비전 모델을 포함해 `torch.nn.Linear` 레이어가 있는 모든 모델에서 동작합니다. MPS나 CPU처럼 다른 방법이 지원하지 않는 하드웨어에서 가중치를 2비트, 4비트, 8비트로 양자화할 때 사용하세요.

아래 표는 Transformers에서 Quanto가 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`QuantoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.QuantoConfig) |
| `quant_method` | `quanto` |
| 작업 방식 | 불러오면서 양자화 |
| 비트 | 2, 4, 8 |
| 하드웨어 | CUDA, MPS, XPU, CPU |
| 저장 | ❌ |
| 파인튜닝 | ✅ |
| 자동 컴파일 | ❌ |

## Quanto 설치하기

optimum-quanto와 [Accelerate](https://huggingface.co/docs/accelerate/index)를 설치합니다.

```bash
pip install -U optimum-quanto accelerate
```

## Quanto로 모델 양자화하기

[`QuantoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.QuantoConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. `weights`는 가중치 dtype을 설정하며 `"int8"`(기본값), `"float8"`, `"int4"`, `"int2"`를 받습니다.

```py
from transformers import AutoModelForCausalLM, QuantoConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=QuantoConfig(weights="int4"),
    device_map="auto",
)
```

## 제한 사항

- Transformers는 가중치만 양자화합니다. [`QuantoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.QuantoConfig)에서 `activations`를 설정하면 `ValueError`가 발생합니다. 활성화 값 양자화, 보정, 양자화 인식 학습에는 [Quanto](https://github.com/huggingface/optimum-quanto) 라이브러리를 직접 사용하세요.
- Transformers는 Quanto 모델을 저장할 수 없습니다. [Quanto](https://github.com/huggingface/optimum-quanto) 라이브러리에는 양자화된 모델을 저장하고 다시 불러오는 자체 방법이 있습니다.
- 불러오면서 양자화할 때는 CPU나 디스크로 오프로딩할 수 없습니다. 모델의 일부를 `"cpu"`나 `"disk"`에 배치하는 `device_map`을 사용하면 `ValueError`가 발생합니다.

## 자료

- [Quanto: a PyTorch quantization backend for Optimum](https://huggingface.co/blog/quanto-introduction) 블로그 글
- [optimum-quanto](https://github.com/huggingface/optimum-quanto) 저장소
