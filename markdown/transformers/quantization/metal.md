<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/metal | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Metal

Metal 양자화는 그룹마다 아핀 스케일과 편향을 사용해 가중치를 `uint32` 텐서로 패킹하고, Apple silicon GPU에서 역양자화와 행렬 곱셈을 융합한 커널을 실행합니다. 커널은 [MLX](https://github.com/ml-explore/mlx)에서 가져온 것이며 [kernels](https://github.com/huggingface/kernels) 라이브러리를 통해 Hub([kernels-community/mlx-quantization-metal-kernels](https://huggingface.co/kernels-community/mlx-quantization-metal-kernels))에서 불러옵니다. MPS가 있는 Mac에서 2비트, 4비트, 8비트 모델을 실행할 때 사용하세요.

아래 표는 Transformers에서 Metal이 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`MetalConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.MetalConfig) |
| `quant_method` | `metal` |
| 작업 방식 | 불러오면서 양자화 |
| 비트 | 2, 4, 8 |
| 하드웨어 | Apple silicon(MPS) |
| 저장 | ✅ |
| 파인튜닝 | ❌ |
| 자동 컴파일 | ❌ |

## Metal 설치하기

kernels 추가 패키지와 함께 Transformers를 설치합니다. Metal 커널은 양자화된 레이어가 처음 실행될 때 Hub에서 다운로드됩니다.

```bash
pip install -U "transformers[kernels]"
```

## Metal로 모델 양자화하기

[`MetalConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.MetalConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. 모델이 Apple silicon GPU에서 실행되도록 `device_map="mps"`로 설정하세요. 아래 예제는 모든 선형 레이어를 가중치 64개 그룹 단위로 4비트로 양자화합니다.

```py
from transformers import AutoModelForCausalLM, MetalConfig

quantization_config = MetalConfig(bits=4, group_size=64)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    quantization_config=quantization_config,
    device_map="mps",
)
```

Metal 양자화로 저장한 체크포인트에는 패킹된 가중치, 스케일, 편향이 저장됩니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 불러오면 다시 양자화하지 않고 직접 읽습니다.

## Metal 설정하기

다음 [`MetalConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.MetalConfig) 매개변수는 가중치를 양자화하는 방식을 바꿉니다.

| 매개변수 | 기본값 | 효과 |
|---|---|---|
| `bits` | `4` | 가중치당 비트 수입니다. 2, 4, 8을 지원합니다. |
| `group_size` | `64` | 스케일과 편향을 공유하는 가중치 수입니다. 양수여야 합니다. |
| `modules_to_not_convert` | `None` | 양자화하지 않을 모듈입니다. |

## Apple silicon 없이 Metal 체크포인트 불러오기

MPS가 없는 머신에서 Metal 체크포인트를 불러오면 Transformers는 경고를 기록하고 가중치를 부동소수점으로 역양자화하므로, 모델은 CPU나 CUDA GPU에서 일반 모델로 실행됩니다. 모든 머신에서 역양자화하려면 `dequantize=True`로 설정하세요. 아래 예제는 [Metal로 모델 양자화하기](#quantize-a-model-with-metal)의 모델을 `model.save_pretrained("Qwen3-0.6B-metal")`로 저장한 후 불러옵니다.

```py
from transformers import AutoModelForCausalLM, MetalConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen3-0.6B-metal",
    quantization_config=MetalConfig(dequantize=True),
    device_map="cpu",
)
```

`dequantize`는 불러올 때만 적용됩니다. 체크포인트의 설정에는 저장되지 않습니다.

## 제한 사항

- 모델을 양자화하려면 MPS 디바이스가 필요합니다. 없는 상태에서 양자화하면 `RuntimeError`가 발생합니다.
- kernels 패키지를 설치하지 않고 불러오면 `ImportError`가 발생합니다.
- `device_map`에 `"cpu"`나 `"disk"`가 있는 상태로 모델을 양자화하면 `ValueError`가 발생합니다.

## 자료

- [MLX](https://github.com/ml-explore/mlx) 저장소
- Hub의 [kernels-community/mlx-quantization-metal-kernels](https://huggingface.co/kernels-community/mlx-quantization-metal-kernels)
