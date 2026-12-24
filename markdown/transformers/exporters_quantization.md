<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/exporters_quantization | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 내보내기 양자화

모든 [내보내기](exporters.md) 설정은 내보내는 동안 모델을 양자화하는 `quantizer`를 받을 수 있습니다. 양자화기는 `transformers.exporters.quantizers`에 있으며, 각 양자화기는 내보내기의 고정된 지점, 즉 변환 전의 `torch.export` FX 그래프나 백엔드가 이를 변환한 모델에서 실행됩니다.

| 양자화기 | 양자화 대상 | Dynamo | ONNX | ExecuTorch | OpenVINO |
| --- | --- | --- | --- | --- | --- |
| [`PT2EQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.PT2EQuantizer) | PyTorch 2 Export(PT2E) 양자화를 사용한 FX 그래프 | 🟢 | 🟢 | 🟢 | 🟢 |
| [`NNCFTorchFXQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFTorchFXQuantizer) | [NNCF](https://github.com/openvinotoolkit/nncf)를 사용한 FX 그래프 | 🟢 | 🟢 | 🟢 (가중치 전용) | 🟢 |
| [`OnnxRuntimeQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.OnnxRuntimeQuantizer) | `onnxruntime.quantization`을 사용한 ONNX 모델 | 🔴 | 🟢 | 🔴 | 🔴 |
| [`NNCFOnnxQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFOnnxQuantizer) | [NNCF](https://github.com/openvinotoolkit/nncf)를 사용한 ONNX 모델 | 🔴 | 🟢 | 🔴 | 🔴 |
| [`NNCFOpenVINOQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFOpenVINOQuantizer) | [NNCF](https://github.com/openvinotoolkit/nncf)를 사용한 OpenVINO 모델 | 🔴 | 🔴 | 🔴 | 🟢 |

내보내기는 트레이싱하기 전에 양자화기를 백엔드 및 설치된 패키지와 대조해 확인하므로, 맞지 않으면 일찍 실패합니다.
익스포터와 마찬가지로 각 양자화기는 테스트된 패키지 버전을 나열하며, 사용 중인 버전이 다르면 경고합니다.

아래 예제는 ONNX Runtime으로 감성 분류기를 int8로 양자화한 다음 실행합니다.

```python
from transformers import AutoModelForSequenceClassification, AutoTokenizer
from transformers.exporters import OnnxConfig, OnnxExporter, OnnxRuntimeQuantizer

model_id = "distilbert/distilbert-base-uncased-finetuned-sst-2-english"
tokenizer = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForSequenceClassification.from_pretrained(model_id)

texts = [
    "A wonderful, heartfelt film.",
    "The plot was dull and the acting worse.",
    "I would watch it again tomorrow.",
    "Two hours I will never get back.",
]
calibration_dataset = [tokenizer(text, return_tensors="pt") for text in texts]
inputs = tokenizer("An absolute delight from start to finish.", return_tensors="pt")

config = OnnxConfig(dynamic=True, quantizer=OnnxRuntimeQuantizer(calibration_dataset=calibration_dataset))
exported = OnnxExporter().export(model, inputs, config)

logits = exported(**inputs).logits
print(model.config.id2label[int(logits.argmax())])  # POSITIVE
```

## PT2E

[`PT2EQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.PT2EQuantizer)는 torchao나 대상 런타임의 PT2E 양자화기를 감싸 FX 그래프에서 실행하므로(`prepare_pt2e` → 보정 → `convert_pt2e`) 모든 백엔드에서 동작합니다. PT2E 양자화기마다 자체 양자화/역양자화 연산을 삽입하므로 런타임이 지원하는 것을 고르세요.

| 실행할 위치 | PT2E 양자화기 | 임포트 경로 |
| --- | --- | --- |
| PyTorch inductor, ONNX Runtime(QDQ), OpenVINO | `X86InductorQuantizer` | `torchao.quantization.pt2e.quantizer.x86_inductor_quantizer` |
| ExecuTorch XNNPACK 백엔드 | `XNNPACKQuantizer` | `executorch.backends.xnnpack.quantizer.xnnpack_quantizer` |

ExecuTorch에서는 ExecuTorch 자체의 `XNNPACKQuantizer`를 감싸세요.

```python
from executorch.backends.xnnpack.quantizer.xnnpack_quantizer import (
    XNNPACKQuantizer,
    get_symmetric_quantization_config,
)
from transformers.exporters import ExecutorchConfig, PT2EQuantizer

xnnpack = XNNPACKQuantizer().set_global(get_symmetric_quantization_config())
config = ExecutorchConfig(backend="xnnpack", quantizer=PT2EQuantizer(xnnpack, calibration_dataset=calibration_dataset))
```

생성 모델은 [`export_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_for_generation)을 통해 양자화하세요. 여기서 `calibration_dataset`은 `inputs`처럼 generate kwargs를 담으며, 각 컴포넌트는 자신에 대해 캡처된 입력으로 보정합니다. 텍스트 전용 모델에는 `prefill` 컴포넌트와 `decode` 컴포넌트가 있습니다. 멀티모달 모델은 프리필을 모달리티 인코더(예: `image_encoder`), 프로젝터, `language_model`, `lm_head`로 더 나눕니다([`export_for_generation`의 동작 방식](exporters.md#how-exportforgeneration-works) 참고).

```python
from torchao.quantization.pt2e.quantizer.x86_inductor_quantizer import (
    X86InductorQuantizer,
    get_default_x86_inductor_quantization_config,
)
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.exporters import DynamoConfig, DynamoExporter, PT2EQuantizer

model_id = "meta-llama/Llama-3.2-1B"
tokenizer = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForCausalLM.from_pretrained(model_id)

prompts = ["The capital of France is", "Photosynthesis turns sunlight into", "The first moon landing was in"]
calibration_dataset = [tokenizer(prompt, return_tensors="pt") for prompt in prompts]
inputs = tokenizer("Once upon a time", return_tensors="pt")

x86 = X86InductorQuantizer().set_global(get_default_x86_inductor_quantization_config())
config = DynamoConfig(dynamic=True, quantizer=PT2EQuantizer(x86, calibration_dataset=calibration_dataset))
exported = DynamoExporter().export_for_generation(model, inputs, config)  # "prefill" and "decode" components
```

OpenVINO에서 PT2E 가중치는 양자화/역양자화 쌍 뒤에서 전체 정밀도로 유지되며, OpenVINO가 이를 `FakeQuantize`로 변환하고 직접 int8로 압축합니다.

## ONNX Runtime

[`OnnxRuntimeQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.OnnxRuntimeQuantizer)는 위의 예제처럼 [`OnnxRuntimeStaticConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.OnnxRuntimeStaticConfig)의 인수로 기본적으로 `quantize_static`을 실행합니다(int8 QDQ 활성화와 가중치, `calibration_dataset`으로 보정). [`OnnxRuntimeDynamicConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.OnnxRuntimeDynamicConfig)를 사용하면 `quantize_dynamic`을 실행합니다(int8 가중치, 활성화는 런타임에 양자화, 보정 없음).

```python
from transformers.exporters import OnnxRuntimeDynamicConfig, OnnxRuntimeStaticConfig

config = OnnxConfig(
    quantizer=OnnxRuntimeQuantizer(OnnxRuntimeStaticConfig(per_channel=True), calibration_dataset=calibration_dataset)
)
config = OnnxConfig(quantizer=OnnxRuntimeQuantizer(OnnxRuntimeDynamicConfig()))
```

## NNCF

위 표의 세 NNCF 양자화기는 [`NNCFQuantizationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFQuantizationConfig)의 인수로 기본적으로 `nncf.quantize`를 실행합니다(int8 활성화와 가중치, `calibration_dataset`으로 보정, 다른 값을 전달하지 않으면 `model_type=nncf.ModelType.TRANSFORMER`). [`NNCFWeightCompressionConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFWeightCompressionConfig)를 사용하면 `nncf.compress_weights`를 실행합니다(가중치 전용 int8 또는 int4, int4에는 AWQ와 스케일 추정, OpenVINO에서는 GPTQ와 LoRA 보정 추가). ExecuTorch는 [`NNCFTorchFXQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFTorchFXQuantizer)의 가중치 전용 결과만 로워링합니다.

```python
import nncf
from transformers.exporters import (
    DynamoConfig,
    NNCFOnnxQuantizer,
    NNCFOpenVINOQuantizer,
    NNCFTorchFXQuantizer,
    NNCFWeightCompressionConfig,
    OnnxConfig,
    OpenVINOConfig,
    OpenVINOExporter,
)

int4 = NNCFWeightCompressionConfig(mode=nncf.CompressWeightsMode.INT4_SYM, group_size=128)

# OpenVINO: int8 activations and weights, or weight-only int4
openvino_int8 = OpenVINOConfig(quantizer=NNCFOpenVINOQuantizer(calibration_dataset=calibration_dataset))
openvino_int4 = OpenVINOConfig(quantizer=NNCFOpenVINOQuantizer(int4))
# ONNX: weight-only int4, as ONNX Runtime's `MatMulNBits`
onnx_int4 = OnnxConfig(quantizer=NNCFOnnxQuantizer(int4))
# Dynamo: int8 on the FX graph
dynamo_int8 = DynamoConfig(quantizer=NNCFTorchFXQuantizer(calibration_dataset=calibration_dataset))

exported = OpenVINOExporter().export(model, inputs, openvino_int4)
```

int8 활성화는 int8 matmul을 실행하며, VNNI가 없는 CPU(AVX2 전용 Intel, AMD Zen 2 이하)에서는 포화되므로 정확도가 낮아질 수 있습니다. 가중치 전용 압축은 matmul을 부동소수점으로 유지합니다.

## 보정

양자화기의 `calibration_dataset`은 토크나이저 출력의 리스트나, 배치가 모델 입력으로 콜레이트되는 `DataLoader`처럼 모델 입력의 이터러블입니다. 일반 어트리뷰트이므로 양자화기를 만든 뒤에 설정할 수도 있습니다(`quantizer.calibration_dataset = samples`). 생략하면 데이터가 필요한 양자화기는 내보내기 자체의 샘플 입력으로 보정하며, 샘플 하나로는 관찰된 범위가 왜곡될 수 있으므로 경고를 표시합니다. 데이터가 필요 없는 양자화기(동적 ONNX Runtime 양자화, int8 가중치 압축)는 이를 읽지 않습니다.

## 컴포넌트마다 다른 레시피 사용하기

[`export_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_for_generation)에 `{component: config}` 딕셔너리를 전달하면 컴포넌트마다 다르게 양자화할 수 있습니다. 위의 모델에서 `prefill`에는 정적 int8을, `decode`에는 더 가벼운 동적 int8을 사용하는 예는 다음과 같습니다.

```python
dynamic_x86 = X86InductorQuantizer().set_global(get_default_x86_inductor_quantization_config(is_dynamic=True))

config = {
    "prefill": DynamoConfig(dynamic=True, quantizer=PT2EQuantizer(x86)),
    "decode": DynamoConfig(dynamic=True, quantizer=PT2EQuantizer(dynamic_x86)),
}
exported = DynamoExporter().export_for_generation(model, inputs, config)
```

딕셔너리에는 [`decompose_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.utils.decompose_for_generation)이 만드는 모든 컴포넌트의 이름이 있어야 합니다(멀티모달 모델은 인코더를 추가하고, `language_model`과 `lm_head`를 나눌 수도 있음). 설정에 양자화기가 없는 컴포넌트는 전체 정밀도로 유지됩니다. 이 딕셔너리에서 양자화기의 `calibration_dataset`은 generate kwargs가 아니라 컴포넌트의 forward kwargs를 담습니다.

## 양자화기 추가하기

양자화기는 `transformers.exporters.quantizers`에 있으며, 툴체인과 표현마다 클래스가 하나씩 있습니다. [`ExportQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.ExportQuantizer)를 서브클래싱하고 다음을 선언하세요.

- `quantizes_fx_graph`: 변환 전의 `torch.export` FX 그래프라면 `True`(모든 백엔드가 결과를 받음),
    백엔드가 이를 변환한 모델(`onnx_ir.Model`, `openvino.Model`)이라면 `False`(기본값)입니다.
- `supported_formats`: 양자화하는 내보내기 형식입니다. 내보내기는 트레이싱하기 전에 그 밖의 형식을 거부합니다.
- `required_packages`, 그리고 선택적으로 `min_versions`와 `tested_versions`: 임포트하는 대상입니다. 내보내기는
    트레이싱하기 전에 패키지가 설치되어 있는지 확인하고, 최소 버전보다 낮으면 오류를 발생시키며, 버전이 테스트된 버전과 다르면
    경고합니다.

그런 다음 `quantize(model, sample_inputs, export_format)`을 구현합니다. `model`은 FX 그래프 또는 백엔드 모델이고 `sample_inputs`는 내보내기 자체의 입력입니다. [`CalibrationSet`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.CalibrationSet)으로 보정하세요. 이는 양자화기의 `calibration_dataset`(없으면 `sample_inputs`)을 읽고 피드로 각 샘플을 모델 자체의 입력에 매핑합니다. FX 그래프에는 `transformers.exporters.quantizers.utils`의 `traced_inputs`를, ONNX나 OpenVINO에는 `transformers.exporters.utils`의 `onnx_feed` 또는 `openvino_feed`를 사용합니다.

```python
from transformers.exporters import ExportFormat
from transformers.exporters.quantizers import CalibrationSet, ExportQuantizer
from transformers.exporters.utils import onnx_feed


class MyOnnxQuantizer(ExportQuantizer):
    supported_formats = (ExportFormat.ONNX,)
    required_packages = ("my_toolkit",)
    tested_versions = {"my_toolkit": "1.0.0"}

    def quantize(self, model, sample_inputs, export_format):
        import my_toolkit

        names = [graph_input.name for graph_input in model.graph.inputs]
        calibration = CalibrationSet(self.calibration_dataset, sample_inputs, lambda sample: onnx_feed(names, sample))
        return my_toolkit.quantize(model, calibration_feeds=list(calibration))
```
