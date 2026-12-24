<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/contribute | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기여하기

Transformers는 QLoRA, GPTQ, LLM.int8, AWQ 같은 많은 양자화 방법을 지원합니다. 하지만 아직 통합되지 않은 양자화 방식이 훨씬 더 많습니다. 이런 양자화 방법을 Transformers에 더 쉽게 추가하고 사용하려면 [`HfQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.quantizers.base.HfQuantizer) 클래스를 사용하세요. [`HfQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.quantizers.base.HfQuantizer)는 모든 PyTorch 모듈에 적용하는 것이 아니라 양자화 방법을 추가하기 위한 내부 헬퍼 클래스로 설계되었습니다.

이 가이드에서는 [`HfQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.quantizers.base.HfQuantizer)로 새 양자화 방법을 통합하는 방법을 보여 줍니다.

## 요구 사항

새 양자화 방법을 Transformers에 통합하기 전에 그 방법이 다음 요구 사항을 충족하는지 확인하세요. PyTorch 모듈로 실행할 수 있는 양자화 방법만 지원합니다.

- 양자화 방법을 pip로 설치할 수 있는 Python 패키지로 사용할 수 있어야 합니다(소스에서만 패키지를 설치할 수 있어도 괜찮습니다). 미리 컴파일된 커널이 pip 패키지에 포함되어 있으면 이상적입니다.
- 방법을 널리 쓰이는 하드웨어(CPU, GPU 등)에서 실행할 수 있어야 합니다.
- 방법이 [nn.Module](https://pytorch.org/docs/stable/generated/torch.nn.Module.html)로 감싸져 있어야 하며(`Linear8bitLt`, `Linear4bit`), 양자화된 선형 레이어는 다음과 같이 정의되어야 합니다.

    ```py
    class Linear4bit(nn.Module):
        def __init__(self, ...):
            ...

        def forward(self, x):
            return my_4bit_kernel(x, self.weight, self.bias)
    ```

    이렇게 하면 [nn.Linear](https://pytorch.org/docs/stable/generated/torch.nn.Linear.html) 인스턴스를 대상 클래스로 대체해 Transformers 모델을 쉽게 양자화할 수 있습니다.

- 양자화 방법을 직렬화할 수 있어야 합니다. 양자화된 가중치를 로컬에 저장하거나 Hub에 푸시할 수 있습니다.
- 양자화 커널/프리미티브가 들어 있는 패키지가 안정적이어야 합니다(호환성을 깨는 변경이 잦지 않아야 함).

일부 양자화 방법(AWQ)은 데이터 보정을 통해 모델을 "미리 양자화"해야 할 수 있습니다. 이 경우 Transformers에서는 추론만 지원하고, 모델 양자화 자체는 ML 커뮤니티가 유지 관리하는 서드파티 라이브러리에 맡기는 것을 선호합니다.

## 새 HFQuantizer 클래스 만들기

0. 가장 좋은 출발점은 세분화된 FP8 같은 다른 양자화 방법을 살펴보는 것입니다. [설정 파일](https://github.com/huggingface/transformers/blob/main/src/transformers/utils/quantization_config.py), [통합 파일](https://github.com/huggingface/transformers/blob/main/src/transformers/integrations/finegrained_fp8.py), [양자화기 파일](https://github.com/huggingface/transformers/blob/main/src/transformers/quantizers/quantizer_finegrained_fp8.py)까지 모두 세 개의 파일을 업데이트하거나 만들어야 합니다.

1. [src/transformers/utils/quantization_config.py](https://github.com/huggingface/transformers/blob/abbffc4525566a48a9733639797c812301218b83/src/transformers/utils/quantization_config.py) 안에 새 양자화 설정 클래스를 만듭니다. Transformers의 [src/transformers/\_\_init\_\_.py](https://github.com/huggingface/transformers/blob/abbffc4525566a48a9733639797c812301218b83/src/transformers/__init__.py) 파일 안에 있는 [\_import_structure](https://github.com/huggingface/transformers/blob/abbffc4525566a48a9733639797c812301218b83/src/transformers/__init__.py#L1088)에 새 양자화 설정을 추가합니다.

2. [src/transformers/quantizers/](https://github.com/huggingface/transformers/tree/abbffc4525566a48a9733639797c812301218b83/src/transformers/quantizers) 안에 `quantizer_your_method.py`라는 새 파일을 만들고 [`HfQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.quantizers.base.HfQuantizer)를 상속하게 합니다. [src/transformers/quantizers/auto.py](https://github.com/huggingface/transformers/blob/abbffc4525566a48a9733639797c812301218b83/src/transformers/quantizers/auto.py)의 양자화 자동 매핑에 새 양자화기와 양자화 설정을 반드시 추가하세요.

3. 양자화 방법에 맞게 다음 클래스 어트리뷰트와 프로퍼티 메서드를 정의합니다.

    - `requires_calibration`: 양자화 방법에 데이터 보정 과정이 필요한지 여부입니다. `True`로 설정하면 (양자화된 가중치를 사용한) 추론만 지원할 수 있고, 추론과 양자화를 함께 지원할 수는 없습니다.
    - `is_serializable`: 방법을 직렬화할 수 있는지 결정하는 프로퍼티 메서드입니다.
    - `is_trainable`: 양자화 방법 위에서 (PEFT 방식을 사용하거나 사용하지 않고) 모델을 파인튜닝할 수 있는지 결정하는 프로퍼티 메서드입니다.

4. `validate_environment`와 `update_dtype` 메서드를 작성합니다. 이 메서드는 사용자가 올바른 구성을 사용하는지 확인하기 위해 양자화된 모델을 만들기 전에 호출됩니다. 구현 예는 다른 양자화기를 참고하세요.

5. `_process_model_before_weight_loading` 메서드를 작성합니다. Transformers에서 양자화된 모델은 가중치를 불러오기 전에 먼저 `"meta"` 디바이스에서 초기화됩니다. 따라서 `_process_model_before_weight_loading` 메서드는 모델의 뼈대를 조작해 일부 모듈([nn.Linear](https://pytorch.org/docs/stable/generated/torch.nn.Linear.html))을 대상 모듈(양자화 모듈)로 대체하는 일을 맡습니다.

[transformers/src/integrations/](https://github.com/huggingface/transformers/tree/abbffc4525566a48a9733639797c812301218b83/src/transformers/integrations)에 새 파일을 만들고 해당 폴더의 `__init__.py` 파일에서 관련 메서드를 노출해, 모듈을 대체하는 로직이나 다른 유틸리티 메서드를 정의할 수 있습니다.

6. 즉석 양자화를 지원하는 방법이라면 양자화기 클래스에 `get_quantize_ops` 메서드를 추가합니다. transformers에서는 각 텐서를 실체화하고 여러 연산을 순서대로 적용합니다. 이 경우 양자화 연산은 마지막에 수행됩니다. `ConversionOps`의 서브클래스인 `XXXQuantize`를 만들고 `convert` 메서드를 추가해야 합니다. `convert` 메서드에서는 가중치를 양자화하고 양자화된 매개변수의 딕셔너리를 반환해야 합니다.

7. 미리 양자화된 가중치 불러오기를 지원하는 방법이라면 양자화기 클래스에 `get_weight_conversions` 메서드를 추가합니다. transformers에서는 여러 텐서를 모아 연산을 적용할 수 있습니다. 이는 양자화된 텐서를 다시 만들기 위해 체크포인트의 텐서를 다시 묶어야 할 때 특히 유용합니다.

8. 필요하면 `_process_model_after_weight_loading` 메서드를 작성합니다. 이 메서드를 사용하면 가중치를 불러온 후 모델을 조작해야 하는 추가 기능을 구현할 수 있습니다.

9. 모든 것을 문서화하세요! `docs/source/en/quantization` 아래에 새 파일을 추가해 양자화 방법을 반드시 문서화하세요.

10. `docker/transformers-quantization-latest-gpu` 안의 나이틀리 Dockerfile에 패키지를 추가한 다음 `tests/quantization/xxx`에 새 테스트 파일을 추가해 테스트를 추가해야 합니다. 어떻게 구현되어 있는지 기존 양자화 방법을 자유롭게 살펴보세요.

## 파일 개요

| 파일 | 목적 |
| --- | --- |
| `utils/quantization_config.py` | `QuantizationConfigMixin`을 상속하는 `YourMethodConfig` 정의 |
| `quantizers/quantizer_your_method.py` | `HfQuantizer`를 상속하는 `YourMethodHfQuantizer` 구현 |
| `integrations/your_method.py` | `ConversionOps` 서브클래스와 헬퍼 함수 구현 |
| `quantizers/auto.py` | `AUTO_QUANTIZER_MAPPING`과 `AUTO_QUANTIZATION_CONFIG_MAPPING`에 양자화기와 설정 등록 |
| `docs/source/en/quantization/your_method.md` | 사용자를 위한 사용법 문서화 |
| `tests/quantization/your_method/` | 통합 테스트 추가 |

## `get_quantize_ops`와 `get_weight_conversions` 이해하기

이 두 메서드는 가중치를 불러오는 서로 다른 시나리오를 처리합니다. 각각을 언제 사용하는지 이해하는 것이 중요합니다.

### `get_quantize_ops`: 즉석에서 양자화하기

**양자화되지 않은 체크포인트**(예: float16/bfloat16 가중치)를 불러오면서 양자화할 때 사용합니다.

```text
Checkpoint: model.safetensors (float16 weights for example)
     ↓
get_quantize_ops → YourQuantize.convert()
     ↓
Result: Quantized weights in memory
```

`convert` 메서드는 한 번에 텐서 하나를 받아 양자화하고, 양자화된 매개변수의 딕셔너리를 반환할 수 있습니다. 예를 들면 다음과 같습니다.

```py
class YourQuantize(ConversionOps):
    def convert(self, input_dict, model, full_layer_name, missing_keys, **kwargs):
        # input_dict = {"layer.weight": <float16 tensor>}
        value = list(input_dict.values())[0]
        module, tensor_name = get_module_from_name(model, full_layer_name)

        # Quantize and assign
        quantized, scale, zero_point = your_quantize_fn(value)
        return {full_layer_name: quantized, full_layer_name + ".scale": scale, full_layer_name + ".zero_point": zero_point}
```

### `get_weight_conversions`: 미리 양자화된 체크포인트 불러오기

양자화된 가중치가 여러 개의 개별 구성 요소(데이터, 스케일, 영점 등)로 저장되어 있고, 불러오는 동안 이를 텐서 하나로 결합해야 하는 **미리 양자화된 체크포인트**를 불러올 때 사용합니다. 모든 양자화 방법에 이 재구성 단계가 필요한 것은 아닙니다. 예를 들어 FP8 같은 일부 방법은 가중치와 스케일을 결합하지 않고 그대로 불러옵니다. torchao 같은 다른 방법은 저장된 여러 구성 요소에서 양자화된 텐서를 다시 조립해야 합니다.

```text
Checkpoint: model.safetensors (quantized components)
  - layer._weight_qdata
  - layer._weight_scale
  - layer._weight_zero_point
     ↓
get_weight_conversions → WeightConverter + YourDeserialize.convert()
     ↓
Result: Reconstructed quantized tensor → layer.weight
```

`WeightConverter`는 `source_patterns`를 바탕으로 관련 텐서를 모은 다음 `convert` 메서드에 전달합니다.

```py
def get_weight_conversions(self):
    if self.pre_quantized:
        return [
            WeightConverter(
                source_patterns=["_weight_qdata", "_weight_scale", "_weight_zero_point"],
                target_patterns="weight",
                operations=[YourDeserialize(self)],
            ),
        ]
    return []


class YourDeserialize(ConversionOps):
    def convert(self, input_dict, model, full_layer_name, **kwargs):
        # input_dict contains all collected tensors
        # Reconstruct the quantized tensor from components
        reconstructed_tensor = reconstruct_from_components(input_dict)
        return {full_layer_name: reconstructed_tensor}
```
