<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/exporters | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 익스포터

대상 런타임에 관계없이 모든 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 ONNX, ExecuTorch 또는 독립형 PyTorch 프로그램으로 내보낼 수 있습니다.

```python
exporter = DynamoExporter()  # or OnnxExporter, ExecutorchExporter
config = DynamoConfig(dynamic=True)
exported = exporter.export(model, inputs, config=config)
```

익스포터는 다운스트림 라이브러리가 아니라 Transformers 안에 있으므로, 아키텍처 변경, 새 어텐션 패턴, 사용자 지정 캐시 유형이 모델링 코드에 반영되는 즉시 내보낼 때 지원됩니다.

!!! warning

    익스포터는 실험적입니다. 이 모듈의 패치 가운데 다수는 업스트림(Torch, ONNX Script, ONNX Runtime, ExecuTorch)의 특정 버그를 우회하며, 업스트림에 수정 사항이 반영되는 즉시 제거됩니다. API가 안정화될 때까지 패치는 테스트 스위트에서 사용하는 버전에 묶여 있다고 생각하세요. 프로덕션 도구에서는 해당 버전을 고정하고, 업스트림 변경 사항이 반영됨에 따라 새 패치가 나타나고 기존 패치가 사라질 수 있음을 예상하세요.


| 익스포터 | 프로그램(`.program`) | 저장 형식 | 런타임 |
| --- | --- | --- | --- |
| [`DynamoExporter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.exporter_dynamo.DynamoExporter) | `ExportedProgram` | `model.pt2` | 모든 PyTorch 런타임, AOT 컴파일 |
| [`OnnxExporter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.exporter_onnx.OnnxExporter) | `onnx_ir.Model` | `model.onnx` | 모든 ONNX 런타임(ORT, TensorRT, OpenVINO) |
| [`ExecutorchExporter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.exporter_executorch.ExecutorchExporter) | `ExecutorchProgramManager` | `model.pte` | 모바일 및 에지 디바이스(ExecuTorch) |
| `OpenVINOExporter` | `openvino.Model` | `openvino_model.xml` + `.bin` | OpenVINO 런타임(Intel CPU/GPU/NPU) |

모든 내보내기는 [`ExportedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel)을 반환하며, 그 `components`는 이름을 [`ExportedComponent`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedComponent)에 매핑합니다. 컴포넌트에는 백엔드의 프로그램(`.program`)과 이를 트레이싱하는 동안 기록한 [`ExportMetadata`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.metadata.ExportMetadata)(입력 및 출력 이름, 정밀도, 트레이싱한 입력 형상, 내보내기 설정)가 있습니다. [`export`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export)는 `"model"` 컴포넌트 하나를 만들므로 그 프로그램은 바로 `exported.program`입니다. [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel.save_pretrained)는 컴포넌트마다 파일 하나, 각 컴포넌트의 파일과 메타데이터가 담긴 `export.json` 매니페스트, 그리고 모델 설정을 씁니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel.from_pretrained)는 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)와 같은 다운로드 kwargs를 사용해 로컬 디렉터리나 Hub 저장소에서 이를 다시 불러옵니다. 모델 가중치 옆에 보관된 내보내기에는 `subfolder`를 전달하세요. 내보내기 자체의 파일만 내려받습니다. Dynamo, ONNX, OpenVINO 프로그램은 내보내기가 반환한 유형으로 불러옵니다. 불러온 ONNX 그래프는 가중치를 읽을 때까지 `model.onnx.data`에 둡니다. ExecuTorch `.pte`는 파일에서 `ExecutorchProgramManager`를 다시 만들 수 없으므로 `executorch.runtime.Program`으로 불러옵니다.

```python
from transformers.exporters import ExportedModel

exported.program  # the backend's program
exported.save_pretrained("exported-model")  # model.<suffix>, export.json, config.json
loaded = ExportedModel.from_pretrained("exported-model", trust_remote_code=True)  # a Dynamo .pt2, see below
```

!!! warning

    Dynamo `.pt2`는 pickle이므로 불러오면 그 안의 코드가 실행됩니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel.from_pretrained)는 `trust_remote_code=True`를 전달하지 않으면 Hub에서든 로컬 디렉터리에서든 이를 거부합니다. 사용자 지정 코드가 있는 모델과 마찬가지로, 신뢰하는 내보내기에만 이 값을 전달하세요. ONNX, OpenVINO, ExecuTorch 프로그램은 이 값 없이 불러옵니다.


`export.json`과 `config.json`의 이름이 고정되어 있으므로 디렉터리 하나에는 내보내기를 하나만 둘 수 있습니다. 여러 형식의 내보내기는 각각의 하위 폴더(`onnx/`, `openvino/`)에 두고 `subfolder="onnx"`로 불러오세요.

[`AutoHfExporter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.auto.AutoHfExporter)는 설정에서 올바른 익스포터를 고르고, [`AutoExportConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.auto.AutoExportConfig)는 딕셔너리에서 올바른 설정 클래스를 고릅니다. 둘 다 Transformers의 같은 자동 클래스 패턴을 따르며, 백엔드를 호출 위치에 하드코딩하지 않고 런타임에 선택할 때 유용합니다.

```python
from transformers.exporters import AutoExportConfig, AutoHfExporter

export_config_dict = {"export_format": "onnx", "dynamic": True}
config = AutoExportConfig.from_dict(export_config_dict)
exporter = AutoHfExporter.from_config(config)

exported = exporter.export(model, inputs, config=config)
```

## 설치

내보낼 백엔드의 의존성을 설치하세요.

!!! tip

    아래 버전은 익스포터 테스트 스위트가 고정해 사용하는 버전입니다. 더 새롭거나 오래된 릴리스도 동작하는 경우가 많지만 익스포터 패치는 특정 API 표면을 대상으로 합니다. 따라서 프로덕션 도구에서는 이 버전을 고정하고, 차이가 감지되면 [`HfExporter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter)가 경고를 로깅할 것으로 예상하세요.


=== "Dynamo"

    ```bash
    pip install transformers "torch==2.12.0"
    ```

=== "ONNX"

    ```bash
    pip install transformers "torch==2.12.0" "onnx==1.21.0" "onnxscript==0.7.0" onnxruntime
    ```

=== "ExecuTorch XNNPACK"

    ```bash
    pip install transformers "torch==2.12.0" "executorch==1.3.1"
    ```

=== "ExecuTorch MLX"

    Apple Silicon의 macOS 14 이상이 필요합니다. MLX는 macOS ARM64 ExecuTorch 나이틀리 휠에 포함되어 있으며, 별도의 패키지나 extra가 아닙니다. 다음 나이틀리 조합은 MLX 익스포터 테스트로 검증했습니다. 표준 ExecuTorch 나이틀리 레지스트리에서 설치하세요.

    ```bash
    pip install transformers
    pip install \
      "executorch==1.6.0.dev20260924" \
      "torch==2.15.0.dev20260924" \
      --extra-index-url https://download.pytorch.org/whl/nightly/cpu
    ```

    나이틀리 ExecuTorch 휠은 `torch`를 의존성으로 선언하지 않으므로 명시적으로 설치하세요.
    소스 빌드는 [MLX 설치 가이드](https://docs.pytorch.org/executorch/main/backends/mlx/mlx-overview.html)를 참고하세요.

=== "OpenVINO"

    ```bash
    pip install transformers "torch==2.12.0" "openvino==2026.3.1"
    ```


## 모델 내보내기

모든 익스포터는 같은 인터페이스를 공유합니다. 설정으로 익스포터를 만들고 [`export`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export)를 호출하세요.

익스포터 클래스를 바꾸면 런타임을 전환할 수 있습니다.


=== "Dynamo"

    ```python
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from transformers.exporters import DynamoExporter, DynamoConfig

    model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B")
    tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
    inputs = tokenizer("Hello, world!", return_tensors="pt")

    exporter = DynamoExporter()
    config = DynamoConfig(dynamic=True)
    exported = exporter.export(model, inputs, config=config)

    # run the exported graph directly
    outputs = exported(**inputs)
    ```

=== "ONNX"

    ```python
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from transformers.exporters import OnnxExporter, OnnxConfig

    model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B")
    tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
    inputs = tokenizer("Hello, world!", return_tensors="pt")

    exporter = OnnxExporter()
    config = OnnxConfig(dynamic=True)
    exported = exporter.export(model, inputs, config=config)

    # save, then load and run on ONNX Runtime
    exported.save_pretrained("qwen3-onnx")

    from transformers.exporters import ExportedModel

    outputs = ExportedModel.from_pretrained("qwen3-onnx")(**inputs)
    ```

=== "ExecuTorch"

    [`backend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.configs.ExecutorchConfig.backend)는 대상을 선택합니다. CPU에는 `xnnpack`(기본값), Apple Silicon GPU에는 `mlx`, CUDA를 지원하는 GPU에는 `cuda`를 사용합니다. 해당하는 [설치 옵션](#installation)을 선택하세요. MLX로 실행하려면 MLX 델리게이트와 그 Metal 라이브러리가 필요하며, CUDA를 지원하는 환경 없이 CUDA를 요청하면 `RuntimeError`가 발생합니다.

    ```python
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from transformers.exporters import ExecutorchExporter, ExecutorchConfig

    model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B")
    tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
    inputs = tokenizer("Hello, world!", return_tensors="pt")

    exporter = ExecutorchExporter()
    config = ExecutorchConfig(backend="xnnpack", dynamic=True)  # Use "mlx" on Apple Silicon.
    exported = exporter.export(model, inputs, config=config)

    # save for on-device deployment
    exported.save_pretrained("qwen3-executorch")

    # load and run on the ExecuTorch runtime
    from transformers.exporters import ExportedModel

    outputs = ExportedModel.from_pretrained("qwen3-executorch")(**inputs)
    ```

=== "OpenVINO"

    ```python
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from transformers.exporters import OpenVINOExporter, OpenVINOConfig

    model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B")
    tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
    inputs = tokenizer("Hello, world!", return_tensors="pt")

    exporter = OpenVINOExporter()
    config = OpenVINOConfig(dynamic=True)
    exported = exporter.export(model, inputs, config=config)

    exported.save_pretrained("qwen3-openvino")

    # run on CPU (or "xpu" for an Intel GPU)
    outputs = exported.to("cpu")(**inputs)
    ```


## 내보내기 실행하기

[`ExportedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel)은 백엔드의 런타임(`torch.export`의 모듈, ONNX Runtime, OpenVINO 또는 ExecuTorch 런타임)에서 내보내기를 실행하며, 원래 모델처럼 호출합니다. 즉, kwargs도 같고 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput) 클래스도 같습니다. 계산은 백엔드에서 실행되므로 즉시 실행 PyTorch보다 빠른 경우가 많고(CPU의 OpenVINO, CUDA의 ONNX Runtime), 양자화된 내보내기도 같은 방식으로 실행됩니다. 내보낼 때 트레이싱하지 않은 입력은 버려지므로 프로세서의 출력 전체를 전달해도 됩니다.

새로 만든 내보내기는 처음 호출할 때 (백엔드의 기본 디바이스나 [`to`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel.to)로 고른 디바이스에서) 실행되며, [`ExportedModel.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel.from_pretrained)는 저장된 내보내기를 로컬 디렉터리나 Hub에서 바로 실행할 수 있는 상태로 불러옵니다.

```python
from transformers.exporters import ExportedModel

outputs = exported(**inputs)

exported.save_pretrained("qwen3-onnx")
model = ExportedModel.from_pretrained("qwen3-onnx", device="cuda")
logits = model(**inputs).logits
```

`device`는 실행 위치를 고릅니다. ONNX Runtime 프로바이더(`"cpu"`, `"cuda"`), OpenVINO 디바이스(`"cpu"`, Intel GPU용 `"xpu"` 또는 기본값인 `AUTO`), 또는 `torch.export` 모듈을 옮길 위치입니다. ExecuTorch 프로그램은 로워링한 대상에서 실행됩니다. 컴포넌트가 여러 개인 내보내기(생성)는 아직 실행되지 않습니다.

## 동적 형상

`dynamic=True`를 전달하면 모든 텐서 차원이 동적으로 표시되므로, 내보낸 그래프가 다시 트레이싱하지 않고도 런타임에 어떤 크기의 입력이든 받습니다.

어떤 차원을 동적으로 할지 세밀하게 제어하려면 대신 명시적인 `dynamic_shapes`를 전달하세요. 이 값은 [torch.export.export](https://pytorch.org/docs/stable/export.html)로 직접 전달됩니다.


=== "Dynamo"

    ```python
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from transformers.exporters import DynamoExporter, DynamoConfig

    model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B")
    tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
    inputs = tokenizer(["Hello, world!", "Hi"], padding=True, return_tensors="pt")

    batch = torch.export.Dim("batch", min=1, max=32)
    seq = torch.export.Dim("seq", min=1, max=2048)

    exporter = DynamoExporter()
    config = DynamoConfig(
        dynamic_shapes={"input_ids": {0: batch, 1: seq}, "attention_mask": {0: batch, 1: seq}},
        # Emit data-dependent shape guards as runtime asserts instead of failing the export when a
        # guard wouldn't hold across the explicit symbolic range. Most LLMs need this under fine-grained
        # ``Dim(min=, max=)`` bounds. Not needed with ``dynamic=True`` / ``Dim.AUTO``, where torch.export
        # infers shape relations instead of verifying them against user-stated bounds.
        prefer_deferred_runtime_asserts_over_guards=True,
    )
    exported = exporter.export(model, inputs, config=config)
    ```

=== "ONNX"

    ```python
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from transformers.exporters import OnnxExporter, OnnxConfig

    model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B")
    tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
    inputs = tokenizer(["Hello, world!", "Hi"], padding=True, return_tensors="pt")

    batch = torch.export.Dim("batch", min=1, max=32)
    seq = torch.export.Dim("seq", min=1, max=2048)

    exporter = OnnxExporter()
    config = OnnxConfig(
        dynamic_shapes={"input_ids": {0: batch, 1: seq}, "attention_mask": {0: batch, 1: seq}},
        # Emit data-dependent shape guards as runtime asserts instead of failing the export when a
        # guard wouldn't hold across the explicit symbolic range. Most LLMs need this under fine-grained
        # ``Dim(min=, max=)`` bounds. Not needed with ``dynamic=True`` / ``Dim.AUTO``, where torch.export
        # infers shape relations instead of verifying them against user-stated bounds.
        prefer_deferred_runtime_asserts_over_guards=True,
    )
    exported = exporter.export(model, inputs, config=config)
    ```

=== "ExecuTorch"

    ```python
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from transformers.exporters import ExecutorchExporter, ExecutorchConfig

    model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B")
    tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
    inputs = tokenizer(["Hello, world!", "Hi"], padding=True, return_tensors="pt")

    batch = torch.export.Dim("batch", min=1, max=32)
    seq = torch.export.Dim("seq", min=1, max=2048)

    exporter = ExecutorchExporter()
    config = ExecutorchConfig(
        backend="xnnpack",  # Use "mlx" on Apple Silicon.
        dynamic_shapes={"input_ids": {0: batch, 1: seq}, "attention_mask": {0: batch, 1: seq}},
        # Emit data-dependent shape guards as runtime asserts instead of failing the export when a
        # guard wouldn't hold across the explicit symbolic range. Most LLMs need this under fine-grained
        # ``Dim(min=, max=)`` bounds. Not needed with ``dynamic=True`` / ``Dim.AUTO``, where torch.export
        # infers shape relations instead of verifying them against user-stated bounds.
        prefer_deferred_runtime_asserts_over_guards=True,
    )
    exported = exporter.export(model, inputs, config=config)
    ```

=== "OpenVINO"

    ```python
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer
    from transformers.exporters import OpenVINOExporter, OpenVINOConfig

    model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B")
    tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
    inputs = tokenizer(["Hello, world!", "Hi"], padding=True, return_tensors="pt")

    batch = torch.export.Dim("batch", min=1, max=32)
    seq = torch.export.Dim("seq", min=1, max=2048)

    exporter = OpenVINOExporter()
    config = OpenVINOConfig(
        dynamic_shapes={"input_ids": {0: batch, 1: seq}, "attention_mask": {0: batch, 1: seq}},
        # Emit data-dependent shape guards as runtime asserts instead of failing the export when a
        # guard wouldn't hold across the explicit symbolic range — most LLMs need this under fine-grained
        # ``Dim(min=, max=)`` bounds. Not needed with ``dynamic=True`` / ``Dim.AUTO``, where torch.export
        # infers shape relations instead of verifying them against user-stated bounds.
        prefer_deferred_runtime_asserts_over_guards=True,
    )
    exported = exporter.export(model, inputs, config=config)
    ```


## 생성 모델

자기회귀 생성에서 모델의 `forward`는 프리필 단계(전체 프롬프트, KV 캐시 없음)와 디코딩 단계(단일 토큰, 채워진 KV 캐시)의 형상이 다릅니다. 익스포터는 두 단계를 나누어 각각 내보내는 [`export_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_for_generation)을 제공합니다.

멀티모달 생성 모델에서는 프리필을 이미지 또는 오디오 인코더, 언어 모델, `lm_head`로 추가로 나눕니다. 인코더와 언어 모델은 [`get_encoder`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.get_encoder)(`modality="image"` 또는 `"audio"`)와 [`get_decoder`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.get_decoder) 접근자로 찾으므로, 이를 사용하는 새 아키텍처는 별도 작업 없이 바로 동작합니다.

프로젝터 컴포넌트는 모델이 특정 어트리뷰트 이름(`multi_modal_projector`, `connector`, `embed_vision`, `embed_audio`)으로 프로젝터를 노출할 때만 나타납니다. 아래의 Qwen2-VL은 프로젝터를 비전 타워에 통합하므로 컴포넌트 딕셔너리에 별도의 `multi_modal_projector` 키가 없습니다. 새 아키텍처는 목록을 늘리는 대신 프로젝터 어트리뷰트를 이런 이름 중 하나에 맞추어야 합니다.


=== "Dynamo"

    ```python
    from transformers import AutoModelForImageTextToText, AutoProcessor
    from transformers.exporters import DynamoExporter, DynamoConfig

    model = AutoModelForImageTextToText.from_pretrained("Qwen/Qwen2-VL-2B-Instruct")
    processor = AutoProcessor.from_pretrained("Qwen/Qwen2-VL-2B-Instruct")
    messages = [{"role": "user", "content": [{"type": "image", "url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/pipeline-cat-chonk.jpeg"}, {"type": "text", "text": "Describe this image."}]}]
    text = processor.apply_chat_template(messages, add_generation_prompt=True, tokenize=False)
    inputs = processor(text=text, images=messages[0]["content"][0]["url"], return_tensors="pt").to(model.device)

    exporter = DynamoExporter()
    config = DynamoConfig(dynamic=True)
    exported = exporter.export_for_generation(model, inputs, config=config)
    # exported: ExportedModel with "image_encoder", "language_model", "lm_head" and "decode",
    # each an ExportedComponent whose `.program` is an ExportedProgram
    ```

=== "ONNX"

    ```python
    from transformers import AutoModelForImageTextToText, AutoProcessor
    from transformers.exporters import OnnxExporter, OnnxConfig

    model = AutoModelForImageTextToText.from_pretrained("Qwen/Qwen2-VL-2B-Instruct")
    processor = AutoProcessor.from_pretrained("Qwen/Qwen2-VL-2B-Instruct")
    messages = [{"role": "user", "content": [{"type": "image", "url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/pipeline-cat-chonk.jpeg"}, {"type": "text", "text": "Describe this image."}]}]
    text = processor.apply_chat_template(messages, add_generation_prompt=True, tokenize=False)
    inputs = processor(text=text, images=messages[0]["content"][0]["url"], return_tensors="pt").to(model.device)

    exporter = OnnxExporter()
    config = OnnxConfig(dynamic=True)
    exported = exporter.export_for_generation(model, inputs, config=config)
    # exported: ExportedModel with "image_encoder", "language_model", "lm_head" and "decode",
    # each an ExportedComponent whose `.program` is an onnx_ir.Model
    ```

=== "ExecuTorch"

    ```python
    from transformers import AutoModelForImageTextToText, AutoProcessor
    from transformers.exporters import ExecutorchExporter, ExecutorchConfig

    model = AutoModelForImageTextToText.from_pretrained("Qwen/Qwen2-VL-2B-Instruct")
    processor = AutoProcessor.from_pretrained("Qwen/Qwen2-VL-2B-Instruct")
    messages = [{"role": "user", "content": [{"type": "image", "url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/pipeline-cat-chonk.jpeg"}, {"type": "text", "text": "Describe this image."}]}]
    text = processor.apply_chat_template(messages, add_generation_prompt=True, tokenize=False)
    inputs = processor(text=text, images=messages[0]["content"][0]["url"], return_tensors="pt").to(model.device)

    exporter = ExecutorchExporter()
    config = ExecutorchConfig(backend="xnnpack", dynamic=True)  # Use "mlx" on Apple Silicon.
    exported = exporter.export_for_generation(model, inputs, config=config)
    # exported: ExportedModel with "image_encoder", "language_model", "lm_head" and "decode",
    # each an ExportedComponent whose `.program` is an ExecutorchProgramManager
    ```

=== "OpenVINO"

    ```python
    from transformers import AutoModelForImageTextToText, AutoProcessor
    from transformers.exporters import OpenVINOExporter, OpenVINOConfig

    model = AutoModelForImageTextToText.from_pretrained("Qwen/Qwen2-VL-2B-Instruct")
    processor = AutoProcessor.from_pretrained("Qwen/Qwen2-VL-2B-Instruct")
    messages = [{"role": "user", "content": [{"type": "image", "url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/pipeline-cat-chonk.jpeg"}, {"type": "text", "text": "Describe this image."}]}]
    text = processor.apply_chat_template(messages, add_generation_prompt=True, tokenize=False)
    inputs = processor(text=text, images=messages[0]["content"][0]["url"], return_tensors="pt").to(model.device)

    exporter = OpenVINOExporter()
    config = OpenVINOConfig(dynamic=True)
    exported = exporter.export_for_generation(model, inputs, config=config)
    # exported: ExportedModel with "image_encoder", "language_model", "lm_head" and "decode",
    # each an ExportedComponent whose `.program` is an openvino.Model
    ```

    `exported.save_pretrained(directory)`는 컴포넌트마다 파일 하나(`decode.onnx`, `lm_head.onnx`, ...), 매니페스트, 모델 설정, 그리고 `export_for_generation`에 전달한 생성 설정을 씁니다.


!!! warning

    내보낸 컴포넌트는 독립적인 그래프이며, 바로 실행할 수 있는 추론 파이프라인이 아닙니다. 각 인코더를 실행하고, 임베딩을 투영하고, 생성 루프를 조율하는 일은 호출자의 책임입니다.


### `export_for_generation`의 동작 방식

[`decompose_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.utils.decompose_for_generation)은 `model.generate(**inputs, max_new_tokens=2)`를 한 번 실행하고 `model.forward`에 훅을 걸어 실제 프리필 및 디코딩 kwargs를 캡처합니다(모델이 멀티모달이면 각 인코더/프로젝터/언어 모델의 훅으로 서브모듈별 kwargs도 캡처). 그래서 디코더 전용, SSM, 인코더-디코더, 멀티모달 모델을 포함한 모든 아키텍처에서 모델별 연결 코드 없이 동작합니다. `export_for_generation`은 이를 감싼 한 줄짜리 함수입니다.

캡처는 `inputs`로 모델을 즉시 실행하므로, 짧은 프롬프트, 작은 이미지 한 장, 오디오 프레임 몇 개처럼 작지만 대표적인 값을 전달하세요. 내보낸 프로그램은 이런 크기에 묶이지 않지만(동적 형상은 그대로 적용됨), 캡처 입력이 작으면 `decompose_for_generation`의 비용이 줄고 기호 형상 추론을 감당할 만한 수준으로 유지할 수 있습니다.

검증을 위해 즉시 실행 순전파를 실행하거나, 서브모듈의 입력을 바꾸거나, 단계를 건너뛰는 등 분해와 내보내기 사이에 작업하려면 `decompose_for_generation`을 직접 호출하세요.

```python
from transformers.exporters.utils import decompose_for_generation

components = decompose_for_generation(model, inputs)
# {"image_encoder": (submodel, fwd_kwargs), "language_model": (...), ..., "decode": (...)}

exported = {}
for name, (submodel, subinputs) in components.items():
    eager_outputs = submodel(**subinputs)  # sanity-check the eager forward before exporting
    exported[name] = exporter.export(submodel, subinputs, config=config)
```

### 다중 토큰 디코딩

기본적으로 `decode` 컴포넌트는 KV 캐시에 대해 쿼리 토큰 하나를 처리하는 **단일 토큰** 단계이므로, `torch.export`는 쿼리 시퀀스 축을 1로 특수화합니다. `multi_token_decode=True`를 전달하면 `decode`를 대신 **다중 토큰** 디코딩으로 캡처합니다. [`decompose_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.utils.decompose_for_generation)이 연속된 두 디코딩 단계(`max_new_tokens=3`으로 캡처)를 하나의 순전파로 병합하므로 이 축이 기호 상태로 유지됩니다. 그러면 하나의 그래프로 토큰 하나(일반 디코딩), 한 번에 여러 토큰(과거로부터의 이어 가기, 예: 추측 토큰 묶음 수락), 캐시가 비어 있을 때의 일반 프리필까지 모든 쿼리 길이를 처리합니다.


=== "Dynamo"

    ```python
    from transformers.exporters import DynamoExporter, DynamoConfig

    exporter = DynamoExporter()
    config = DynamoConfig(dynamic=True)
    exported = exporter.export_for_generation(model, inputs, config=config, multi_token_decode=True)
    # exported.components["decode"] now accepts a variable number of query tokens
    ```

=== "ONNX"

    ```python
    from transformers.exporters import OnnxExporter, OnnxConfig

    exporter = OnnxExporter()
    config = OnnxConfig(dynamic=True)
    exported = exporter.export_for_generation(model, inputs, config=config, multi_token_decode=True)
    # exported.components["decode"] now accepts a variable number of query tokens
    ```

=== "ExecuTorch"

    ```python
    from transformers.exporters import ExecutorchExporter, ExecutorchConfig

    exporter = ExecutorchExporter()
    config = ExecutorchConfig(backend="xnnpack", dynamic=True)  # Use "mlx" on Apple Silicon.
    exported = exporter.export_for_generation(model, inputs, config=config, multi_token_decode=True)
    # exported.components["decode"] now accepts a variable number of query tokens
    ```


쿼리 축은 동적 형상 내보내기(`dynamic=True`)에서만 기호 상태로 유지됩니다. 정적 내보내기는 캡처한 길이로 축을 고정하므로 고정된 다중 토큰 그래프가 됩니다. 아래의 정적 KV 캐시와도 함께 사용할 수 있습니다. 병합된 디코딩은 각 단계의 토큰을 고정 크기 캐시에 제자리로 쓰며, 토큰이 놓일 위치는 캐시가 내부적으로 처리합니다.

### 정적 KV 캐시

!!! note

    제로 카피 업데이트와 디코딩 루프를 포함한 이 절의 ExecuTorch 예제는 **XNNPACK 전용**입니다. MLX 익스포터는 `StaticCache`를 거부하므로 MLX에서는 `DynamicCache`를 사용하세요.


`generate()`는 기본적으로 시퀀스가 길어질 때마다 재할당하면서 `DynamicCache`를 늘립니다. 내보낸 그래프에는 움직이는 표적과 같습니다. **정적** 캐시는 한 번 할당하고 각 단계마다 현재 위치에 제자리로 쓰는 고정 크기 버퍼입니다. [다중 토큰 디코딩](#multi-token-decode)과 결합하면 생성을 내보낸 그래프 하나로 줄일 수 있습니다. `decode` 그래프는 고정 크기 캐시와 *가변적인* 수의 쿼리 토큰을 받으므로, 하나의 그래프가 프롬프트(빈 캐시 → 프리필)와 생성된 각 토큰(채워진 캐시 → 디코딩)을 모두 처리합니다. `multi_token_decode=True`와 함께 `cache_implementation="static"`(그리고 `max_cache_len`)이 있는 `GenerationConfig`를 전달해 내보내세요.


=== "Dynamo"

    ```python
    from transformers import GenerationConfig
    from transformers.exporters import DynamoExporter, DynamoConfig

    exporter = DynamoExporter()
    gen_config = GenerationConfig(cache_implementation="static", max_cache_len=2048)
    exported = exporter.export_for_generation(
        model, inputs, config=DynamoConfig(dynamic=True), generation_config=gen_config, multi_token_decode=True
    )
    exported.save_pretrained("qwen3-static")
    ```

=== "ONNX"

    ```python
    from transformers import GenerationConfig
    from transformers.exporters import OnnxExporter, OnnxConfig

    exporter = OnnxExporter()
    gen_config = GenerationConfig(cache_implementation="static", max_cache_len=2048)
    exported = exporter.export_for_generation(
        model, inputs, config=OnnxConfig(dynamic=True), generation_config=gen_config, multi_token_decode=True
    )
    ```

=== "ExecuTorch XNNPACK"

    ```python
    from transformers import GenerationConfig
    from transformers.exporters import ExecutorchExporter, ExecutorchConfig

    exporter = ExecutorchExporter()
    gen_config = GenerationConfig(cache_implementation="static", max_cache_len=2048)
    exported = exporter.export_for_generation(
        model, inputs, config=ExecutorchConfig(backend="xnnpack", dynamic=True), generation_config=gen_config, multi_token_decode=True
    )
    ```


이제 `decode` 그래프에는 쿼리 길이(넣는 토큰 수)와 캐시 길이(`max_cache_len`, 불러올 때 크기 조정 가능)라는 두 개의 기호 축이 있습니다. `dynamic=True`는 이 축들(그리고 다른 모든 축)을 `Dim.AUTO`로 표시하므로, 내보낸 그래프는 불러올 때 어떤 프롬프트 길이와 캐시 크기든 받습니다.

#### 제로 카피 제자리 업데이트

정적 캐시는 전달된 뒤 제자리에서 변경되므로, 런타임이 자체 아레나를 거쳐 복사하지 않고 호출자의 버퍼를 바인딩하는 한 버퍼 하나가 호스트 복사 없이 디코딩 단계에 걸쳐 상태를 전달합니다. 이를 위해 필요한 작업이 백엔드마다 다른 유일한 부분입니다.

- **Dynamo**: 내보낸 프로그램은 캐시 쓰기를 `USER_INPUT_MUTATION`으로 모델링하므로, `exported.runners["decode"](https://github.com/huggingface/transformers/blob/v5.27.1/docs/source/en/...)`를
    호출하면 전달한 캐시 텐서가 직접 업데이트됩니다. 단계마다 같은 텐서를 재사용하세요. 설정할 것은 없습니다.

- **ONNX Runtime**: 디코딩 그래프는 캐시를 짝지어진 `input.<name>` / `output.<name>` 쌍으로 노출합니다.
    ORT의 `CudaSession.set_buffer_sharing`(`onnxruntime.transformers.io_binding_helper`)은 각 쌍을 하나의 디바이스 버퍼에 바인딩하므로, 호스트를 오가지 않고 루프 전체에서 캐시를 제자리에서 읽고 업데이트합니다.

- **ExecuTorch(XNNPACK)**: 제자리 쓰기가 호출자 자신의 텐서에 반영될 수 있도록 [`ExecutorchConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.configs.ExecutorchConfig)에서 메모리 계획
    할당을 끄세요(각 플래그의 역할은 참조 문서 참고).

    ```python
    config = ExecutorchConfig(
        backend="xnnpack",
        dynamic=True,
        alloc_graph_input=False,
        alloc_graph_output=False,
        alloc_mutable_buffers=False,
    )
    ```

    !!! note

        제로 카피 제자리 쓰기에는 호출자가 런타임에 `Method::set_output_data_ptr`로 출력 버퍼를 바인딩하는 작업도 필요하지만, 이는 **Python 런타임에서 제공되지 않습니다**(`executorch.runtime.Method`는 `execute`/`set_inputs`/`get_outputs`만 노출). 위의 플래그로 준비는 되지만 제자리 쓰기는 **C++ 전용** 경로입니다(아래의 ExecuTorch 디코딩 루프 예제 참고). Python에서는 단계마다 메서드 출력에서 업데이트된 캐시를 다시 읽으세요.


??? note "디코딩 루프 추론 예제"

    루프의 형태는 모든 백엔드에서 같으며, 처음부터 끝까지 *같은* 그래프를 사용합니다. 빈 고정 크기 캐시에서 시작해 전체 프롬프트를 한 번 넣고(빈 캐시 → 프리필), 그다음 토큰을 하나씩 넣습니다(채워진 캐시 → 디코딩). 각 호출은 `input_ids`, 인과 `attention_mask`, `position_ids`(단계마다 새 토큰 수만큼 증가), 그리고 캐시를 전달하고 모든 쿼리 위치의 로짓을 돌려받습니다. 각 토큰이 캐시의 어디에 놓이는지는 정적 캐시가 내부적으로 추적하므로 호출에 추가로 전달할 것은 없습니다. 캐시를 설정하는 방법은 런타임마다 다르므로(Dynamo는 `StaticCache` 객체, ONNX Runtime은 원시 디바이스 버퍼, ExecuTorch는 C++의 호출자 배열), 아래의 각 탭에서 자체 캐시를 만듭니다. Dynamo와 ONNX Runtime 탭은 캐시를 제자리에서 업데이트합니다. ExecuTorch의 제자리 경로는 C++입니다(위에서 설명했듯이 Python 런타임에서는 불가능).


    === "Dynamo"

        torch.export는 정적 캐시 쓰기를 `USER_INPUT_MUTATION`으로 기록하므로, `decode` 러너는 전달한 `StaticCache`를 **직접** 업데이트합니다. 캐시 하나가 전체 루프에 걸쳐 상태를 전달하며, 바인딩하거나 다시 꺼내 넘길 것이 없습니다. 캐시는 **미리 초기화**해야 합니다(torch.export가 할당된 K/V를 입력 명세에 고정하므로 지연 초기화된 빈 캐시는 일치하지 않음). 하지만 저장된 프로그램에는 자체 `example_inputs`가 있으므로, 이미 초기화된 `StaticCache` 템플릿을 비워서 재사용하세요.

        ```python
        import copy
        import torch
        from transformers.exporters import ExportedModel

        exported = ExportedModel.from_pretrained("qwen3-static", device="cuda")
        decode = exported.runners["decode"]

        # the program carries an initialized StaticCache template — reuse it (reset to empty)
        _, example_kwargs = exported.components["decode"].program.example_inputs
        cache = copy.deepcopy(example_kwargs["cache"])
        cache.reset()

        def causal_mask(positions, cache_len):   # [1, 1, len(positions), cache_len]
            return (torch.arange(cache_len, device="cuda")[None, :] <= positions[:, None])[None, None]

        # prefill: the whole prompt in one call
        positions = torch.arange(prompt_len, device="cuda")
        logits = decode(input_ids=prompt_ids, attention_mask=causal_mask(positions, max_cache_len),
                        position_ids=positions[None], cache=cache).logits
        next_token = logits[:, -1:].argmax(-1)

        # decode: query=1 buffers reused in place
        input_ids = torch.empty((1, 1), dtype=torch.long, device="cuda")
        position_ids = torch.empty((1, 1), dtype=torch.long, device="cuda")
        attention_mask = torch.empty((1, 1, 1, max_cache_len), dtype=torch.bool, device="cuda")
        slots = torch.arange(max_cache_len, device="cuda")
        for position in range(prompt_len, max_cache_len):
            input_ids.copy_(next_token)
            position_ids.fill_(position)
            attention_mask[0, 0, 0].copy_(slots <= position)
            logits = decode(input_ids=input_ids, attention_mask=attention_mask,
                            position_ids=position_ids, cache=cache).logits
            next_token = logits[:, -1:].argmax(-1)
        ```

    === "ONNX Runtime"

        ONNX Runtime은 그래프를 그대로 실행합니다. 제자리 캐시 업데이트는 ORT io-binding을 감싼 얇은 래퍼인 ORT의 `CudaSession`(`onnxruntime.transformers.io_binding_helper`)으로 수행합니다. `set_buffer_sharing`은 캐시 `input.<name>`과 짝을 이루는 `output.<name>`을 **하나의** 디바이스 버퍼에 바인딩하므로, 변경된 K/V/카운터가 입력에 바로 다시 쓰입니다. `allocate_buffers`는 나머지 (공유되지 않는) 출력, 여기서는 `logits`만 할당합니다. 그리고 `infer(feed_dict)`는 CUDA 텐서를 포인터로 바인딩하고 실행합니다. 캐시 버퍼는 그래프 자체의 입력 메타데이터(`get_inputs()`의 형상과 유형)에서 바로 나오므로 모델 설정이 필요하지 않으며, 유일한 기호 축(캐시 길이)은 `max_cache_len`이 됩니다.

        ```python
        import torch
        import onnxruntime as ort
        from onnxruntime.transformers.io_binding_helper import CudaSession, TypeHelper

        def causal_mask(positions, cache_len):
            return (torch.arange(cache_len, device="cuda")[None, :] <= positions[:, None])[None, None]

        session = ort.InferenceSession("decode.onnx", providers=["CUDAExecutionProvider"])
        cuda = CudaSession(session, torch.device("cuda"))

        # fresh device cache buffers built from each cache input's own shape/dtype; share each
        # input.<name>/output.<name> pair on one buffer so the update lands in place
        cache = {}
        for i in session.get_inputs():
            if not i.name.startswith("input."):
                continue
            name = i.name[len("input.") :]
            dims = [max_cache_len if isinstance(d, str) and not d.isdigit() else int(d) for d in i.shape]
            cache[name] = torch.zeros(dims, dtype=TypeHelper.ort_type_to_torch_type(i.type), device="cuda")
            cuda.set_buffer_sharing(f"input.{name}", f"output.{name}")
        cache_feed = {f"input.{name}": buf for name, buf in cache.items()}

        vocab_size = next(o.shape[-1] for o in session.get_outputs() if o.name.endswith("logits"))

        # prefill: the whole prompt in one call
        positions = torch.arange(prompt_len, device="cuda")
        cuda.allocate_buffers({"logits": (1, prompt_len, vocab_size)})
        out = cuda.infer({"input_ids": prompt_ids, "attention_mask": causal_mask(positions, max_cache_len),
                          "position_ids": positions[None], **cache_feed})
        next_token = out["logits"][:, -1:].argmax(-1)

        # decode: query=1 buffers reused in place
        cuda.allocate_buffers({"logits": (1, 1, vocab_size)})
        input_ids = torch.empty((1, 1), dtype=torch.long, device="cuda")
        position_ids = torch.empty((1, 1), dtype=torch.long, device="cuda")
        attention_mask = torch.empty((1, 1, 1, max_cache_len), dtype=torch.bool, device="cuda")
        slots = torch.arange(max_cache_len, device="cuda")
        for position in range(prompt_len, max_cache_len):
            input_ids.copy_(next_token)
            position_ids.fill_(position)
            attention_mask[0, 0, 0].copy_(slots <= position)
            out = cuda.infer({"input_ids": input_ids, "attention_mask": attention_mask,
                              "position_ids": position_ids, **cache_feed})
            next_token = out["logits"][:, -1:].argmax(-1)
        ```

    === "ExecuTorch XNNPACK"

        ExecuTorch의 온디바이스 런타임은 C++이며, 제자리 캐시 업데이트는 `Method::set_output_data_ptr`에 의존합니다. 이는 **Python 런타임에서 제공되지 않으므로**(`executorch.runtime.Method`는 `execute`/`set_inputs`/`get_outputs`만 노출) 제로 카피 디코딩은 C++ 전용 경로입니다. 변경된 각 캐시 **출력**을 짝을 이루는 캐시 **입력** 버퍼에 바인딩하면 새 K/V/카운터가 복사 없이 호출자의 `StaticCache` 버퍼에 반영됩니다. 다른 탭과 마찬가지로 형상과 크기는 아티팩트 자체에서 나옵니다. C++에는 조회할 Python 런타임이 없으므로 여기서는 프로그램의 `method_meta`(`input_tensor_meta`/`output_tensor_meta` → `TensorInfo::nbytes()`)를 사용합니다.

        ```cpp
        #include <executorch/extension/data_loader/file_data_loader.h>
        #include <executorch/extension/tensor/tensor_ptr.h>
        #include <executorch/runtime/executor/method.h>
        #include <executorch/runtime/executor/program.h>

        using namespace executorch::runtime;
        using executorch::extension::FileDataLoader;
        using executorch::extension::make_tensor_ptr;

        // load the exported decode and its `forward` method (Result error-checks elided for brevity)
        auto loader = FileDataLoader::from("decode.pte");
        auto program = Program::load(&loader.get());

        // method-execution memory: a fixed arena for bookkeeping + one buffer per the method's memory plan
        std::array<uint8_t, 4 * 1024 * 1024> arena;
        MemoryAllocator method_allocator(arena.size(), arena.data());
        auto meta = program->method_meta("forward");
        std::vector<std::vector<uint8_t>> planned(meta->num_memory_planned_buffers());
        std::vector<Span<uint8_t>> planned_spans;
        for (size_t i = 0; i < planned.size(); ++i) {
            planned[i].resize(meta->memory_planned_buffer_size(i).get());
            planned_spans.push_back({planned[i].data(), planned[i].size()});
        }
        HierarchicalAllocator planned_allocator({planned_spans.data(), planned_spans.size()});
        MemoryManager memory_manager(&method_allocator, &planned_allocator);
        auto decode = std::move(program->load_method("forward", &memory_manager).get());

        // shapes and sizes come from method_meta — no external config. Inputs are [ids, mask, position_ids,
        // cache×N]; outputs are [returned cache×N, logits, mutated cache×N].
        const size_t num_cache_tensors = meta->num_inputs() - 3;
        const size_t logits_out_idx = num_cache_tensors;
        std::vector<size_t> cache_nbytes(num_cache_tensors), cache_out_idx(num_cache_tensors);
        for (size_t i = 0; i < num_cache_tensors; ++i) {
            cache_nbytes[i] = meta->input_tensor_meta(3 + i)->nbytes();
            cache_out_idx[i] = num_cache_tensors + 1 + i;   // mutated cache = the last N outputs
        }
        const size_t logits_nbytes = meta->output_tensor_meta(logits_out_idx)->nbytes();

        // one set of StaticCache buffers (K/V + per-layer counters) is reused across steps, bound in place each call
        auto forward = [&](const TensorPtr& input_ids, const TensorPtr& mask, const TensorPtr& position_ids) {
            decode.set_input(EValue(*input_ids), 0);
            decode.set_input(EValue(*mask), 1);
            decode.set_input(EValue(*position_ids), 2);
            for (int i = 0; i < num_cache_tensors; ++i)
                decode.set_input(EValue(*cache_tensor[i]), 3 + i);
            // bind each mutated-cache output onto that same input tensor's data → the write lands in place, zero copies
            for (int i = 0; i < num_cache_tensors; ++i)
                decode.set_output_data_ptr(cache_tensor[i]->mutable_data_ptr(), cache_nbytes[i], cache_out_idx[i]);
            decode.set_output_data_ptr(logits_data, logits_nbytes, logits_out_idx);
            decode.execute();                 // cache updated in place; logits written to logits_data
            return argmax_last(logits_data);  // greedy pick
        };

        // prefill the whole prompt, then decode one token per step — the cache carries in place across all calls
        int64_t next_token = forward(prompt_ids, prompt_mask, prompt_positions);
        for (int64_t position = prompt_len; position < max_cache_len; ++position) {
            next_token = forward(make_tensor_ptr({1, 1}, &next_token, ScalarType::Long),
                                 causal_mask(position),  // [1, 1, 1, max_cache_len] bool
                                 make_tensor_ptr({1, 1}, &position, ScalarType::Long));
        }
        ```


## ONNX Runtime 융합

`ort_fusions`를 설정하면 ONNX 내보내기를 저장하기 전에 ONNX Runtime의 융합된 트랜스포머 연산으로 다시 작성합니다. ONNX Runtime은 일반 그래프보다 융합된 그래프를 훨씬 빠르게 실행합니다. 융합은 RMS 및 레이어 정규화, 어텐션(`MultiHeadAttention`, 키-값 캐시가 있으면 `GroupQueryAttention`), 로터리 임베딩, GELU, 입력을 공유하는 투영을 다룹니다. 각 융합은 대체하는 연산과 같은 결과를 냅니다.

`ort_fusions`를 그래프를 실행할 실행 프로바이더로 설정하세요. 각 프로바이더에는 지원하는 융합 연산이 적용됩니다.

```python
config = OnnxConfig(ort_fusions="cpu")
config = OnnxConfig(ort_fusions="cuda")
config = OnnxConfig(ort_fusions="webgpu")
config = OnnxConfig(ort_fusions="dml")
```

| | `"cpu"` | `"cuda"` | `"webgpu"` | `"dml"` |
|---|---|---|---|---|
| 키-값 캐시가 있는 어텐션 | `GroupQueryAttention`, 로터리 포함 | 쿼리 및 키 정규화가 있는 `GroupQueryAttention`. 프리필은 현재 `MultiHeadAttention` 유지(더 느림) | `GroupQueryAttention`, 로터리는 별도의 `RotaryEmbedding` | `MultiHeadAttention`, 로터리는 별도의 `RotaryEmbedding` |
| 기타 어텐션 | 현재 일반 연산(더 느림) | `MultiHeadAttention` | `MultiHeadAttention` | `MultiHeadAttention` |
| 전문가 혼합 | 융합 안 됨 | `MoE` | 융합 안 됨 | 융합 안 됨 |
| CUDA 그래프 | - | 정적 내보내기는 재생 가능 | - | - |

ONNX Runtime의 `MoE`는 CUDA에만 있으므로 `MoE`가 있는 `"cuda"` 그래프는 CPU에서 실행되지 않습니다. `"webgpu"` 그래프는 onnxruntime-web으로 브라우저에서, 또는 onnxruntime-webgpu로 네이티브로 실행됩니다. `"dml"` 그래프는 onnxruntime-directml로 Windows에서 실행됩니다.

융합된 연산은 표준 ONNX가 아니므로 TensorRT나 OpenVINO 같은 다른 ONNX 소비자는 이를 읽을 수 없습니다. 기본값은 그래프를 표준으로 유지하는 `ort_fusions=None`입니다. 여러 런타임에서 모델이 필요하다면 런타임마다 한 번씩 내보내세요.

융합은 ONNX Runtime의 권장대로 [`OnnxRuntimeQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.OnnxRuntimeQuantizer)가 그래프를 양자화하기 전에 실행됩니다. 내보내기 전에 모델이 양자화되어 있으면 융합을 건너뛰며, 융합에는 `optimize=True`(기본값)가 필요합니다. `"cuda"` 융합에는 onnxruntime 1.28 이상이 필요합니다.

## 양자화

모든 내보내기 설정은 `quantizer`를 받으며, 이는 내보내는 동안 `torch.export` FX 그래프(모든 백엔드에서 PT2E 또는 NNCF)나 변환된 ONNX 또는 OpenVINO 모델(ONNX Runtime 또는 NNCF)에서 모델을 양자화합니다. 양자화기와 그 백엔드, 보정, 양자화기를 추가하는 방법은 [내보내기 양자화](exporters_quantization.md)를 참고하세요.

## 제한 사항과 우회 방법

`torch.export`, `torch.onnx.export`, ExecuTorch는 각각 특정 PyTorch 패턴에서 매끄럽지 않은 부분이 있습니다. 익스포터는 내보내기 흐름의 명확히 정의된 지점에 적용하는 소수의 되돌릴 수 있는 패치와 FX 수준 수정으로 이를 우회합니다. 이런 내용은 공개 `export` API에 드러나지 않지만, 알아 두면 좋은 가장 흔한 사항은 다음과 같습니다.

- FlashAttention과 FlexAttention은 어떤 백엔드에서도 내보낼 수 없습니다. `sdpa`가 권장
    설정이며 `eager`도 동작합니다(더 느림). 모델이 다른 설정을 사용하고 있다면
    `export`를 호출하기 전에 둘 중 하나로 설정하세요.
- `grouped_mm`은 `DynamoExporter`에서 문제없이 트레이싱되고 `OnnxExporter`에서는 자동으로 변환됩니다.
    XNNPACK 또는 MLX를 사용하는 `ExecutorchExporter`에서는 익스포터가 내보내기 전에
    MoE 전문가를 `batched_mm`으로 바꿉니다.
- 슬라이딩 윈도우 레이어(Mistral, Gemma 3)는 전체 키-값 캐시로 내보내지며, 슬라이딩 마스크는 여전히 윈도우를 적용합니다.

## 다음 단계

- [익스포터 확장하기](exporters_extend.md)의 패치 및 수정 레지스트리로 새 아키텍처나 백엔드의 내보내기
    지원을 추가하세요.
- [내보내기 양자화](exporters_quantization.md)에서 내보내기를 양자화하거나 양자화기를 추가하세요.
