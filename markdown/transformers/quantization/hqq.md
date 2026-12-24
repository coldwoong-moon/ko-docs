<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/hqq | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# HQQ

[Half-Quadratic Quantization(HQQ)](https://github.com/mobiusml/hqq/)은 가중치만으로 양자화 매개변수를 최적화하므로 보정 데이터가 필요하지 않습니다. 모델을 불러오면서 1비트나 2비트까지 낮춰 양자화할 때 사용하세요.

아래 표는 Transformers에서 HQQ가 지원하는 내용을 요약합니다.

| | |
|---|---|
| 설정 | [`HqqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.HqqConfig) |
| `quant_method` | `hqq` |
| 작업 방식 | 불러오면서 양자화 |
| 비트 | 1, 2, 3, 4, 8 |
| 하드웨어 | CUDA, XPU |
| 저장 | ✅ |
| 파인튜닝 | ✅ |
| 자동 컴파일 | ❌ |

## HQQ 설치하기

hqq 0.2.1 이상을 설치합니다.

```bash
pip install -U hqq
```

## HQQ로 모델 양자화하기

[`HqqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.HqqConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. 아래 예제는 모든 선형 레이어를 가중치 64개 그룹 단위로 4비트로 양자화합니다.

```py
import torch
from transformers import AutoModelForCausalLM, HqqConfig

quantization_config = HqqConfig(nbits=4, group_size=64)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    quantization_config=quantization_config,
    device_map="cuda",
)
```

## HQQ 설정하기

다음 [`HqqConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.HqqConfig) 매개변수는 가중치를 양자화하는 방식을 바꿉니다.

| 매개변수 | 기본값 | 효과 |
|---|---|---|
| `nbits` | `4` | 가중치당 비트 수입니다. 8, 4, 3, 2, 1을 지원합니다. |
| `group_size` | `64` | 스케일과 영점을 공유하는 가중치 수입니다. 그룹이 작을수록 더 정확하지만 메모리를 더 사용합니다. |
| `axis` | `1` | 가중치를 그룹화할 축으로, 0 또는 1입니다. 더 빠른 torchao와 BitBlas 백엔드는 `1`에서만 동작합니다. |
| `view_as_float` | `False` | 분산 학습을 위해 양자화된 가중치를 부동소수점 dtype으로 저장합니다. |
| `skip_modules` | `["lm_head"]` | 양자화하지 않을 레이어 유형입니다. |

## 레이어 유형마다 다른 설정으로 양자화하기

`dynamic_config`를 전달하면 선형 레이어의 유형마다 자체 설정으로 양자화합니다. 각 키는 모듈 이름에서 `model`, `layers`, 레이어 번호를 제거한 *레이어 태그*입니다. 예를 들어 `model.layers.3.self_attn.q_proj`의 태그는 `self_attn.q_proj`입니다.

아래 예제는 어텐션 투영을 4비트로, MLP 투영을 3비트로 양자화합니다.

```py
q4_config = {"nbits": 4, "group_size": 64}
q3_config = {"nbits": 3, "group_size": 32}
quantization_config = HqqConfig(dynamic_config={
    "self_attn.q_proj": q4_config,
    "self_attn.k_proj": q4_config,
    "self_attn.v_proj": q4_config,
    "self_attn.o_proj": q4_config,
    "mlp.gate_proj": q3_config,
    "mlp.up_proj": q3_config,
    "mlp.down_proj": q3_config,
})
```

태그는 모든 디코더 레이어의 해당 레이어 유형에 적용되므로, 한 디코더 레이어에만 다른 설정을 줄 수는 없습니다. 태그가 `dynamic_config`에 없는 선형 레이어는 양자화되지 않습니다. `skip_modules`를 매칭할 때도 같은 태그를 사용합니다.

## 백엔드 선택하기

HQQ는 hqq 라이브러리의 백엔드로 양자화된 레이어를 실행합니다. PyTorch와 CUDA 백엔드는 PEFT 파인튜닝과 오래된 GPU에서 동작합니다. `HQQLinear.set_backend`로 백엔드를 전환하세요.

```py
from hqq.core.quantize import HQQBackend, HQQLinear

HQQLinear.set_backend(HQQBackend.PYTORCH)
```

4비트 추론 속도를 높이려면 양자화된 모델을 불러온 후 torchao 같은 융합 커널 백엔드로 변환합니다. torchao 백엔드에는 기본값인 `axis=1`이 필요합니다.

```py
from hqq.utils.patching import prepare_for_inference

prepare_for_inference(model, backend="torchao_int4")
```

사용할 수 있는 백엔드는 hqq [백엔드](https://github.com/mobiusml/hqq/#backend) 가이드를 참고하세요.

## 제한 사항

- HQQ는 CPU나 디스크로 오프로딩할 수 없습니다. `"cpu"`나 `"disk"`가 포함된 `device_map`으로 불러오면 `ValueError`가 발생합니다.
- 레이어 태그는 디코더 레이어 하나만 대상으로 할 수 없으므로 `dynamic_config`와 `skip_modules`는 모델 전체의 레이어 유형에 적용됩니다.

## 자료

- [Half-Quadratic Quantization of Large Machine Learning Models](https://dropbox.github.io/hqq_blog/) 블로그 글
- [hqq](https://github.com/mobiusml/hqq/) 저장소
