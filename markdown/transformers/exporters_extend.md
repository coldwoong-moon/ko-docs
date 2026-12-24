<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/exporters_extend | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 익스포터 확장하기

`torch.export`는 모델을 그래프로 트레이싱하고, 이후 단계는 그 그래프를 변환하며, 마지막 단계는 대상 런타임에 맞게 로워링하거나 출력합니다. 대부분의 모델은 변경 없이 통과합니다. 백엔드가 처리할 수 없는 PyTorch 패턴이 있으면 익스포터는 모델을 편집하는 대신 해당 단계에서 작은 우회 방법을 적용합니다.

함수 하나를 작성하고 데코레이터로 등록하면 우회 방법을 추가할 수 있습니다. 각 우회 방법은 그것을 깔끔하게 표현할 수 있는 가장 낮은 단계에 두어야 합니다.

## 패치와 수정

우회 방법은 패치이거나 수정입니다. 둘은 되돌릴 수 있는지가 다릅니다.

| | 패치 | 수정 |
| --- | --- | --- |
| 역할 | 내보내는 동안 어트리뷰트(`torch` 연산, ExecuTorch 내부 요소 또는 모델 메서드)를 바꿔치기함 | 트레이싱된 그래프나 프로그램을 다시 작성함 |
| 되돌림 | 예, 이후 원본이 복원됨 | 아니요, 다음 단계가 실행되기 전에 아티팩트를 고침 |
| 등록 방법 | `@register_patch(backend, *paths)` | `@register_fx_node_fix(backend)` 또는 `@register_fx_program_fix(backend)` |

둘 다 다음 위치의 레지스트리에 있으며,
[exporters/utils.py](https://github.com/huggingface/transformers/blob/main/src/transformers/exporters/utils.py),
익스포터는 해당 백엔드에 등록된 모든 것을 올바른 단계에서 설치합니다.

누락된 ONNX 변환, ORT 검증의 특이 동작, 쓸모없는 연산을 내보내는 FX 분해처럼 문제가 단일 백엔드의 로워링 버그라면 패치를 사용하세요. 우회 방법은 익스포터에 머물고 모델링 코드는 깔끔하게 유지됩니다.

데이터 의존적 루프, `Cache` 밖의 상태 있는 캐시, 직접 작성한 분할 루프 어텐션처럼 패턴이 여러 백엔드에서 내보내기를 막는다면 대신 모델을 수정하세요. 모델에서 한 번 수정하면 모든 익스포터에 도움이 됩니다.

## 패치 추가하기

모델 메서드가 `torch.export`로 트레이싱할 수 없는 작업을 한다고 가정합니다. NLLB-MoE의 `NllbMoeTop2Router._cast_classifier`는 분류기 가중치를 다른 dtype으로 캐스팅하는데, 이는 트레이싱할 수 없습니다. 내보내는 동안 아무 일도 하지 않는 함수로 바꾸세요.

원래 메서드를 받아 대체 메서드를 반환하는 팩터리를 작성한 다음, 메서드의 점 표기 경로에 팩터리를 등록합니다.

```python
from transformers.exporters.utils import register_patch

@register_patch("dynamo", "transformers.models.nllb_moe.modeling_nllb_moe.NllbMoeTop2Router._cast_classifier")
def _patch_classifier_cast(_original):
    # Replace the untraceable dtype cast with a no-op during export.
    return lambda self, *args, **kwargs: None
```

익스포터는 트레이싱하기 전에 메서드를 바꿔 넣고 이후에 복원하므로, 패치는 내보내기에만 영향을 줍니다. 몇 가지 변형은 다음과 같습니다.

- 경로를 추가로 전달하면 여러 호출 위치에서 하나의 팩터리를 공유합니다. 예를 들면 다음과 같습니다.
    `@register_patch("dynamo", path_a, path_b)`.
- 경로가 `torch` 연산을 가리키게 하면 해당 연산을 패치합니다. 예: `@register_patch("onnx", "torch.where")`.
    팩터리는 실제 연산을 인수로 받으므로 대체 함수에서 원래 연산을 호출할 수 있습니다.
- 트레이싱한 뒤 그래프를 다시 작성해야 한다면 패치 대신 수정을 작성하세요. 메커니즘은 같으며,
    해당 레지스트리에 데코레이터를 붙인 함수를 등록합니다.

## 단계 참조

각 익스포터의 소스는 단계를 `# ── Stage N: … ──` 주석 블록으로 표시하므로 파일과 이 참조 문서가 서로 대응합니다. 각 단계가 처리하는 정확한 연산과 클래스는 파일에서 확인하세요.

### DynamoExporter

기본 익스포터는 `DynamoExporter.export_program` 안에서 패치 단계 하나와 헬퍼 네 개를 순서대로 실행합니다([exporter_dynamo.py](https://github.com/huggingface/transformers/blob/main/src/transformers/exporters/exporter_dynamo.py) 참고).

1. 순전파 시그니처 패치: `torch.export`가 입력을 하나의 `**kwargs` 튜플로 묶지 않도록 `model.forward`에
    평탄한 인수 시그니처를 부여합니다. 내부용이며 확장 지점이 아닙니다.
2. 모델 패치: 트레이싱하는 동안 트레이싱할 수 없는 모델 메서드를 내보내기에 안전한 동등한 메서드로 바꿉니다.
    `@register_patch("dynamo", ...)`로 확장합니다.
3. Pytree 등록: `torch.export`가 평탄화하고 다시 만들 수 있도록 각 `Cache`와 `ModelOutput`을
    등록합니다(보통 자동으로 수행). 어트리뷰트 순회로 도달할 수 없는 유형은 `_flatten_to_context` / `_unflatten_from_context`에
    분기를 추가하세요.
4. 동적 형상: `dynamic=True`이면 모든 텐서와 캐시 리프에 `Dim.AUTO`를 할당합니다. `DynamoConfig.dynamic_shapes`로
    재정의합니다.
5. 상태 정리: 모델이 `forward` 안에서 설정하고 `torch.export`가 가짜 텐서로 남겨 두는 텐서 어트리뷰트를
    재설정합니다. `_STATEFUL_CACHE_ATTRS`에 어트리뷰트 이름을 추가해 확장합니다.

### OnnxExporter

`OnnxExporter`는 `torch.onnx.export` 주위에 다섯 단계를 추가합니다([exporter_onnx.py](https://github.com/huggingface/transformers/blob/main/src/transformers/exporters/exporter_onnx.py) 참고).
패치의 전체 목록은 파일에서 grep으로 확인하세요.

```bash
grep -nE "^def (_patch_|_fix_|_aten_)" src/transformers/exporters/exporter_onnx.py
```

1. Torch 패치: ONNX 익스포터가 그대로 변환할 수 없는 `torch` 연산을 바꿉니다. 확장에는 다음을 사용합니다.
    `@register_patch("onnx", ...)`.
2. ONNX 패치: 새로 도입된 형상 가드 노드가 로워링 전에 고쳐지도록 `run_decompositions` 뒤에 노드 수정을 다시
    실행합니다. 같은 `@register_patch("onnx", ...)` 레지스트리를 사용합니다.
3. FX 노드 수정: 별칭 연산, 제자리 뷰, 쓸모없는 assert처럼 ONNX 익스포터가 로워링할 수 없는 그래프 노드를
    다시 작성합니다. `@register_fx_node_fix("onnx")`로 확장합니다.
4. ONNX 변환: 기본 로워링이 없거나 버그가 있는 aten 연산에 사용자 지정 로워링을
    제공합니다(예: `aten.index_put` 또는 `aten._grouped_mm`). `_aten_*` 함수를 다음에 추가합니다.
    `_ONNX_TRANSLATION_TABLE`.
5. ONNX IR 수정: ONNX Runtime 버그를 우회하도록 완성된 ONNX 프로그램을 다시 작성합니다(예:
    `TopK(sorted=True)` 강제). `_fix_ir_*` 함수를 `_IR_FIXES`에 추가합니다.

### ExecutorchExporter

`ExecutorchExporter`는 백엔드 준비를 시작으로 `to_edge_transform_and_lower`와 `to_executorch` 주위에 다섯 단계를 추가합니다([exporter_executorch.py](https://github.com/huggingface/transformers/blob/main/src/transformers/exporters/exporter_executorch.py) 참고).

1. 백엔드 준비: 모델을 대상 디바이스와 dtype으로 옮기고 파티셔너를
    고릅니다(`prepare_for_xnnpack`, `prepare_for_cuda`). `prepare_for_<name>`을 다음에 등록해 백엔드를 추가합니다.
    `_BACKEND_PREPARE`.
2. Torch 패치: `split_copy`, `chunk`, `topk(k>dim)`처럼 ExecuTorch 백엔드가 받을 수 없는 `torch` 연산을
    대체합니다. `@register_patch("executorch", ...)`로 확장합니다.
3. ExecuTorch 패치: 유효한 동적 형상 그래프에서 충돌하는 ExecuTorch 내부 요소를 바꿉니다. 같은
    `@register_patch("executorch", ...)` 레지스트리를 사용합니다.
4. FX 프로그램 수정: 범위 제약을 넓히거나 누락된 플레이스홀더 메타데이터를 채우는 것처럼 프로그램 전체 컨텍스트가
    필요한 경우 내보낸 프로그램을 고칩니다. 확장에는 다음을 사용합니다.
    `@register_fx_program_fix("executorch")`.
5. FX 노드 수정: Python sym 연산을 `executorch_prim.*`에 매핑하거나 `pow`를 `mul` 체인으로 다시 쓰는 것처럼
    개별 노드를 다시 작성합니다. `@register_fx_node_fix("executorch")`로 확장합니다.

## 백엔드 추가하기

백엔드는 [`HfExporter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter) 서브클래스와 설정으로 이루어집니다. `export_program`은 그래프 하나를 트레이싱하고 트레이싱 중에 기록한 메타데이터와 함께 백엔드의 프로그램을 반환합니다. `save_program`은 프로그램 하나를 디스크에 쓰고, `load_program`은 이를 다시 읽습니다. [`export`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export)와 [`export_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_for_generation)은 이를 바탕으로 [`ExportedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel)을 만듭니다. [`DynamoExporter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.exporter_dynamo.DynamoExporter)를 서브클래싱하면 그 트레이스와 메타데이터를 재사용하므로 백엔드는 `ExportedProgram`만 변환하면 됩니다.

```python
from dataclasses import dataclass

from transformers.exporters import DynamoConfig, DynamoExporter, register_backend


@dataclass
class MyConfig(DynamoConfig):
    export_format: str = "my_format"


class MyExporter(DynamoExporter):
    export_format = "my_format"
    config_class = MyConfig
    program_suffix = ".bin"

    def export_program(self, model, sample_inputs, config):
        exported_program, metadata = super().export_program(model, sample_inputs, config)
        return convert(exported_program), metadata

    @classmethod
    def save_program(cls, program, path):
        program.save(path)

    @classmethod
    def load_program(cls, path):
        return load(path)


register_backend(MyExporter)
```

내보내기를 호출하려면 [`ModelRunner`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.runners.base.ModelRunner)를 함께 등록하세요. `register_backend(MyExporter, MyRunner)`처럼 합니다.

그러면 자동 클래스가 `"my_format"`을 이들에게 디스패치하고, [`ExportedModel.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel.from_pretrained)가 저장된 내보내기를 불러옵니다.

```python
from transformers.exporters import AutoExportConfig, AutoHfExporter, ExportedModel

config = AutoExportConfig.from_dict({"export_format": "my_format", "dynamic": True})
exported = AutoHfExporter.from_config(config).export(model, inputs, config)
exported.save_pretrained("my-model-my_format")  # model.bin, export.json, config.json
exported.push_to_hub("my-org/my-model-my_format")

loaded = ExportedModel.from_pretrained("my-org/my-model-my_format")
```

## 알려진 업스트림 우회 방법

일부 모델 클래스는 `onnxscript` 그래프 옵티마이저의 확인된 버그(`SplitToSequence`에서 상수 폴딩이 충돌, FPN 초기화 값이 누락)를 겪습니다. [ONNX_DISABLE_OPTIMIZE](https://github.com/huggingface/transformers/blob/main/tests/exporters/test_export.py)는
이런 모델에서 `onnxscript` 최적화를 비활성화합니다. 각 항목은 모델 이름 옆에 업스트림 이슈를 기록합니다. 업스트림 버그가 해결됨에 따라 이 목록은 줄어들 것으로 예상되므로, 새 항목은 임의로 최적화를 비활성화하지 말고 특정 업스트림 버그를 참조해야 합니다.

[EXPORT_SKIPS](https://github.com/huggingface/transformers/blob/main/tests/exporters/test_export.py)는
모델이 있는 그대로는 근본적으로 내보낼 수 없을 때(벡터화할 수 없는 데이터 의존적 제어 흐름, forward 인수로 다루는 모듈) 소수의 모델 클래스를 내보내기 점검에서 완전히 제외합니다. 각 항목에는 모델 쪽에서 필요한 변경 사항을 밝히는 이유가 있습니다. 이 목록 역시 늘어나는 것이 아니라 줄어들 것으로 예상됩니다.
