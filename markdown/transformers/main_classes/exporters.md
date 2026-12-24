<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 내보내기 도구

[`HfExporter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter)를 서브클래싱하고 [`register_backend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.auto.register_backend)로 등록하면 Transformers에 새 내보내기 백엔드를 추가할 수 있습니다.

!!! tip

    내장 내보내기 도구를 사용하는 방법은 [내보내기 도구](../exporters.md) 가이드에서 알아보세요.


## AutoHfExporter


### `transformers.exporters.auto.AutoHfExporter` {#transformers.exporters.auto.AutoHfExporter}

```python
class transformers.exporters.auto.AutoHfExporter()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/auto.py#L112)

주어진 `ExportConfig`에 맞는 올바른 `HfExporter`를 자동으로 인스턴스화하는 Auto-HF 내보내기 도구 클래스입니다.


## AutoExportConfig


### `transformers.exporters.auto.AutoExportConfig` {#transformers.exporters.auto.AutoExportConfig}

```python
class transformers.exporters.auto.AutoExportConfig()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/auto.py#L101)

딕셔너리에 저장된 내보내기 설정이 주어지면 올바른 내보내기 설정으로 자동 전달하는 Auto-HF 내보내기 설정 클래스입니다.


## register_backend


### `transformers.exporters.auto.register_backend` {#transformers.exporters.auto.register_backend}

```python
transformers.exporters.auto.register_backend(
    exporter: type[HfExporter],
    runner: type[ModelRunner] | None = None,
) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/auto.py#L61)

자동 클래스가 찾을 수 있도록 내보내기 도구를 `config_class`와 함께 `export_format` 아래에 등록하고, 내보낸 결과를 실행하는 러너도 등록합니다.


## HfExporter


### `transformers.exporters.base.HfExporter` {#transformers.exporters.base.HfExporter}

```python
class transformers.exporters.base.HfExporter()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L335)

모든 Transformers 내보내기 도구의 추상 기본 클래스입니다.

백엔드를 추가하려면 서브클래싱한 뒤, 그래프 하나를 추적하는 [`export_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_program)과 이를 쓰고 다시 읽는 [`save_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.save_program) / [`load_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.load_program)을 구현하세요. 공개 메서드 [`export`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export)와 [`export_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_for_generation)은 이를 바탕으로 [`ExportedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel)을 구성합니다.

#### `validate_environment` {#transformers.exporters.base.HfExporter.validate_environment}

```python
validate_environment()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L363)

`required_packages`가 설치되어 있는지 확인하고 `tested_versions`와 버전이 다르면 경고합니다.

#### `export_program` {#transformers.exporters.base.HfExporter.export_program}

```python
export_program(
    model: PreTrainedModel,
    sample_inputs: MutableMapping[str, torch.Tensor | Cache],
    config: ExportConfigMixin,
) -> tuple[Any, ExportMetadata]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L368)

그래프 하나를 추적합니다. 백엔드 확장 지점으로, [`save_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.save_program)과 짝을 이룹니다.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    내보낼 모델입니다.

- **`sample_inputs`** (`dict[str, torch.Tensor | Cache]`):

    **순전파** kwargs로, `model(**sample_inputs)`에 전달하는 것과 같습니다. 추적 중에 예제 입력으로 직접 사용됩니다. 자기회귀
    디코드 스텝을 내보내는 경우 `cache` 등을 포함해야 한다는 뜻입니다.
    생성 방식의 입력만 있으면 대신 [`export_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_for_generation)을 사용하세요.
    `model.generate`를 대신 실행하고 각 단계를 내보냅니다.

- **`config`** (`ExportConfigMixin`):

    백엔드별 설정입니다.

**반환값:** `tuple[Any, ExportMetadata]`

백엔드의 프로그램 객체(`ExportedProgram`, `onnx_ir.Model`, `ExecutorchProgramManager`, `openvino.Model`)와 추적하는 동안 기록된 메타데이터(`build_export_metadata`). 일부 형식만 메타데이터를 담을 수 있으므로 따로 반환합니다.

#### `save_program` {#transformers.exporters.base.HfExporter.save_program}

```python
save_program(program: Any, path: str | Path) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L398)

[`export_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_program)이 반환한 프로그램 하나를 백엔드의 파일 형식으로 `path`에 씁니다.

#### `load_program` {#transformers.exporters.base.HfExporter.load_program}

```python
load_program(path: str | Path) -> Any
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L403)

[`save_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.save_program)이 쓴 프로그램을 다시 읽습니다. [`export_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_program)이 반환한 것과 다를 수 있습니다. ExecuTorch의 경우 파일에서 `ExecutorchProgramManager`를 다시 구성할 수 없으므로 런타임 `Program`이 됩니다.

#### `program_files` {#transformers.exporters.base.HfExporter.program_files}

```python
program_files(filename: str) -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L409)

`filename`으로 저장한 프로그램에 대해 [`save_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.save_program)이 쓰는 파일입니다. 파일 자체와, 형식이 그 옆에 두는 파일(가중치, 외부 데이터)이 있으면 이를 포함합니다.

#### `export` {#transformers.exporters.base.HfExporter.export}

```python
export(
    model: PreTrainedModel,
    sample_inputs: MutableMapping[str, torch.Tensor | Cache],
    config: ExportConfigMixin | dict[str, Any],
) -> ExportedModel
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L423)

모델을 하나의 그래프로 내보냅니다.

[`export_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_program)과 같은 **순전파** kwargs를 받습니다.

**반환값:** [`ExportedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel)

단일 `"model"` 구성 요소. 백엔드의 프로그램은 `.program`이며, `save_pretrained`가 메타데이터 및 모델 설정과 함께 씁니다.

#### `export_for_generation` {#transformers.exporters.base.HfExporter.export_for_generation}

```python
export_for_generation(
    model: PreTrainedModel,
    sample_inputs: MutableMapping[str, torch.Tensor | Cache],
    config: ExportConfigMixin | dict[str, ExportConfigMixin],
    *,
    generation_config: GenerationConfig | None = None,
    multi_token_decode: bool = False,
) -> ExportedModel
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L442)

생성 모델을 분해하고 각 구성 요소를 독립적으로 내보냅니다.

반환된 모든 `(submodel, forward_inputs)` 쌍에 대해 [`export_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_program)을 호출하는 [`decompose_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.utils.decompose_for_generation)의 얇은 래퍼입니다. (검증, 사용자 정의 입력, 단계 건너뛰기 등을 위해) 중간 `(submodel, forward_inputs)` 쌍이 필요하면 [`decompose_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.utils.decompose_for_generation)을 직접 호출하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    내보낼 생성 모델입니다. `model.generate(**sample_inputs)`를 지원해야 합니다.

- **`sample_inputs`** (`dict[str, torch.Tensor | Cache]`):

    **생성** kwargs로, `model.generate(**sample_inputs)`에 전달하는 것과 같습니다
    (일반적으로 `input_ids` + `attention_mask`이며, 멀티모달 모델의 경우
    `pixel_values` / `input_features` 같은 모달리티 입력을 추가함). 단계별 순전파
    kwargs는 내부적으로 캡처됩니다.

- **`config`** (`ExportConfigMixin` 또는 `dict[str, ExportConfigMixin]`):

    백엔드별 설정입니다. 모든 구성 요소에 적용하려면 단일 설정을, 구성 요소별로 재정의하려면 구성 요소 이름(예: `"image_encoder"`, `"language_model"`, `"lm_head"`, `"decode"`)을 키로 하는 `dict`를 전달하세요. 이때 모든 구성 요소 이름이 딕셔너리에 있어야 합니다.

- **`generation_config`** ([`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig), *선택*):

    `generate()` 캡처에 전달됩니다(기본값은 모델 자체의 설정). 고정 크기 `StaticCache`를 기준으로 내보내려면 `cache_implementation="static"`인 설정을 전달하세요.

- **`multi_token_decode`** (`bool`, *선택*, 기본값 `False`):

    `decode` 구성 요소가 여러 쿼리 토큰을 한 번에 처리할지(동적 쿼리 축: 캐시가 비어 있으면 프리필, 그렇지 않으면 과거에서 이어서 처리), 아니면 고전적인 단일 토큰 스텝으로 처리할지 여부입니다([`decompose_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.utils.decompose_for_generation) 참고). 동적 형상으로 내보낼 때(`config.dynamic=True`)만 동적으로 유지됩니다.

**반환값:** [`ExportedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel)

단계마다 하나의 [`ExportedComponent`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedComponent). 키는 [`decompose_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.utils.decompose_for_generation)과 같습니다.


## ExportedModel


### `transformers.exporters.base.ExportedModel` {#transformers.exporters.base.ExportedModel}

```python
class transformers.exporters.base.ExportedModel(
    components: dict[str, ExportedComponent],
    export_format: ExportFormat | str,
    config: PreTrainedConfig | None = None,
    generation_config: GenerationConfig | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L68)

내보낸 모델입니다. 그래프(`components`, `{name: ExportedComponent}`)와 추적할 때 기준으로 삼은 설정으로 이루어지며, 원래 모델을 호출하는 것과 같은 방식으로 호출합니다.

[`export`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export)는 프로그램이 `.program`인 단일 `"model"` 구성 요소를 만들고, [`export_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_for_generation)은 생성 단계마다 구성 요소 하나를 만듭니다.

```python
>>> exported = OnnxExporter().export(model, inputs, OnnxConfig(dynamic=True))
>>> exported.save_pretrained("exported")
>>> outputs = ExportedModel.from_pretrained("exported", device="cuda")(**inputs)
>>> outputs.last_hidden_state
```

[]()

#### `__call__`

```python
__call__(share_inputs: bool = True, share_outputs: bool = False, **kwargs) -> Any
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L144)

단일 그래프로 내보낸 결과를 실행하고 원본 모델이 반환하는 것을 반환합니다. 내보낼 때 추적하지 않은 kwargs는 버려지므로 프로세서의 출력 전체를 전달할 수 있습니다. `share_inputs`와 `share_outputs`는 러너로 전달됩니다([`ModelRunner.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.runners.base.ModelRunner.__call__) 참고). `share_outputs`를 사용하면 출력은 다음 호출까지만 유효합니다.

#### `program` {#transformers.exporters.base.ExportedModel.program}

```python
program
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L110)

단일 그래프로 내보낸 경우, 백엔드 자체의 프로그램입니다.

#### `to` {#transformers.exporters.base.ExportedModel.to}

```python
to(device=None, **runner_kwargs) -> ExportedModel
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L131)

프로그램을 `device`(`None`이면 백엔드의 기본값)에서 해당 백엔드의 런타임에 불러옵니다. `runner_kwargs`는 백엔드의 러너로 전달됩니다. ONNX Runtime의 경우 `providers`와 `session_options`, OpenVINO의 경우 `config`(컴파일 프로퍼티)와 `torch_threads`(모델 주변의 torch 작업과 CPU를 나눔)입니다.

#### `save_pretrained` {#transformers.exporters.base.ExportedModel.save_pretrained}

```python
save_pretrained(save_directory: str | Path, push_to_hub: bool = False, **kwargs) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L157)

구성 요소(파일 하나씩), 설정, 그리고 각 구성 요소의 파일 이름과 추적할 때 기록한 메타데이터를 담은 매니페스트를 씁니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel.from_pretrained)로 다시 불러옵니다.

**매개변수:**

- **`save_directory`** (`str` 또는 `Path`):

    쓸 디렉터리로, 없으면 생성됩니다.

- **`push_to_hub`** (`bool`, *선택*, 기본값 `False`):

    저장한 파일을 허브의 `repo_id`(기본값은 사용자 네임스페이스에 있는 `save_directory`의 이름)에도 업로드할지 여부입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    허브 업로드에 전달됩니다: `repo_id`, `commit_message`, `token`, `private`, ...

#### `from_pretrained` {#transformers.exporters.base.ExportedModel.from_pretrained}

```python
from_pretrained(
    pretrained_model_name_or_path: str | Path,
    *,
    device=None,
    cache_dir: str | os.PathLike | None = None,
    force_download: bool = False,
    local_files_only: bool = False,
    token: str | bool | None = None,
    revision: str = 'main',
    subfolder: str = '',
    trust_remote_code: bool = False,
    **runner_kwargs,
) -> ExportedModel
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L208)

[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel.save_pretrained)가 쓴 것을 불러옵니다. 각 구성 요소를 해당 백엔드의 [`load_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.load_program)으로 메타데이터와 함께 불러오고, 옆에 저장된 설정도 불러옵니다. 프로그램은 해당 백엔드의 런타임에 바로 불러와져 실행할 준비가 됩니다.

**매개변수:**

- **`pretrained_model_name_or_path`** (`str` 또는 `Path`):

    로컬 디렉터리 또는 허브 저장소 id입니다. 허브에서는 매니페스트에 이름이 있는 파일만 내려받으므로, 내보낸 결과를 모델 자체의 가중치 옆에 둘 수 있습니다.

- **`device`** (`str` 또는 `torch.device`, *선택*):

    실행할 위치입니다(`None`이면 백엔드의 기본값).

- **`cache_dir`** (`Union[str, os.PathLike]`, *선택*):

    표준 캐시를 사용하지 않을 경우, 내려받은 사전 학습된 모델의 설정을 캐시할 디렉터리 경로입니다.

- **`force_download`** (`bool`, *선택*, 기본값 `False`):

    모델 가중치와 설정 파일을 강제로 (다시) 내려받아 캐시된 버전이 있으면 덮어쓸지 여부입니다.

- **`local_files_only`** (`bool`, *선택*, 기본값 `False`):

    로컬 파일만 확인할지 여부입니다(즉 모델을 내려받으려고 하지 않음).

- **`token`** (`str` 또는 `bool`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`이거나 지정하지 않으면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*, 기본값 `"main"`):

    사용할 특정 모델 버전입니다. 브랜치 이름, 태그 이름 또는 커밋 id일 수 있습니다. huggingface.co에서는 모델과 기타 아티팩트를 git 기반 시스템으로 저장하므로 `revision`은 git이 허용하는 어떤 식별자든 될 수 있습니다.

    !!! tip

        허브에 올린 풀 리퀘스트를 테스트하려면 `revision="refs/pr/<pr_number>"`를 전달하면 됩니다.


- **`subfolder`** (`str`, *선택*, 기본값 `""`):

    관련 파일이 huggingface.co 모델 저장소의 하위 폴더에 있는 경우 여기에 폴더 이름을 지정할 수 있습니다.

- **`trust_remote_code`** (`bool`, *선택*, 기본값 `False`):

    내보낸 결과에 담긴 코드를 실행할지 여부입니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.from_pretrained)에서와 같이 코드가 저장소에 있는 모델의 설정과, 불러올 때 코드를 실행하는 형식의 프로그램(`torch.export`의 피클된 `.pt2`)이 해당하며, 후자는 이 옵션 없이는 불러올 수 없습니다. 신뢰하는 내보내기 결과에만 전달하세요.

- **`runner_kwargs`** (*선택*):

    [`to`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel.to)와 같은 백엔드의 러너 옵션입니다. ONNX Runtime의 경우 `providers`와 `session_options`, OpenVINO의 경우 `config`와 `torch_threads`입니다.


## ExportedComponent


### `transformers.exporters.base.ExportedComponent` {#transformers.exporters.base.ExportedComponent}

```python
class transformers.exporters.base.ExportedComponent(
    program: Any,
    metadata: ExportMetadata,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L61)

내보낸 그래프 하나로, 백엔드의 프로그램과 내보내기 도구가 이에 대해 기록한 내용입니다.


## ExportMetadata


### `transformers.exporters.metadata.ExportMetadata` {#transformers.exporters.metadata.ExportMetadata}

```python
class transformers.exporters.metadata.ExportMetadata(
    architecture: str | None = None,
    packages: dict[str, str] = <factory>,
    export_config: dict[str, Any] = <factory>,
    export_dtype: str | None = None,
    export_device: str | None = None,
    kwargs: dict[str, dict] = <factory>,
    in_spec: str | None = None,
    out_spec: str | None = None,
    in_constants: dict[str, Any] = <factory>,
    out_constants: list = <factory>,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/metadata.py#L58)

내보내기 도구가 그래프 하나에 대해 기록한 내용입니다(`build_export_metadata`).

#### `from_dict` {#transformers.exporters.metadata.ExportMetadata.from_dict}

```python
from_dict(values: Mapping[str, Any]) -> ExportMetadata
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/metadata.py#L76)

저장된 딕셔너리에서 메타데이터를 구성하며, 이 클래스에 없는 필드(더 새로운 버전에서 추가됨)는 건너뜁니다.


## ModelRunner


### `transformers.exporters.runners.base.ModelRunner` {#transformers.exporters.runners.base.ModelRunner}

```python
class transformers.exporters.runners.base.ModelRunner(metadata: ExportMetadata)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/runners/base.py#L29)

내보낸 프로그램 하나를 해당 백엔드에서 실행합니다. `runner(**kwargs)`는 원본 모델이 반환하는 것을 반환합니다.

#### `unflatten` {#transformers.exporters.runners.base.ModelRunner.unflatten}

```python
unflatten(outputs: list) -> Any
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/runners/base.py#L47)

프로그램의 평탄한 출력(마지막에 옴)과 기록된 상수에서 모델의 출력을 다시 구성합니다.

#### `from_program` {#transformers.exporters.runners.base.ModelRunner.from_program}

```python
from_program(program: Any, metadata: ExportMetadata, device=None) -> ModelRunner
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/runners/base.py#L58)

내보내기가 반환한 형태 또는 [`load_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.load_program)이 다시 읽은 형태의 프로그램을 위한, `device`(`None`이면 백엔드의 기본값)에서 실행되는 러너입니다.


## DynamoExporter


### `transformers.exporters.exporter_dynamo.DynamoExporter` {#transformers.exporters.exporter_dynamo.DynamoExporter}

```python
class transformers.exporters.exporter_dynamo.DynamoExporter()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/exporter_dynamo.py#L70)

[`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 `ExportedProgram`으로 변환하는 내보내기 도구입니다.

**예제:**

```python
>>> from transformers.exporters.exporter_dynamo import DynamoExporter, DynamoConfig

>>> exporter = DynamoExporter()
>>> exported = exporter.export(model, inputs, config=DynamoConfig(dynamic=True))
>>> outputs = exported(**inputs)
>>> exported.save_pretrained("exported")  # `model.pt2`, its metadata and the model config
```

#### `export` {#transformers.exporters.exporter_dynamo.DynamoExporter.export}

```python
export(
    model: PreTrainedModel,
    sample_inputs: MutableMapping[str, torch.Tensor | Cache],
    config: ExportConfigMixin | dict[str, Any],
) -> ExportedModel
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L423)

모델을 하나의 그래프로 내보냅니다.

[`export_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_program)과 같은 **순전파** kwargs를 받습니다.

**반환값:** [`ExportedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel)

단일 `"model"` 구성 요소. 백엔드의 프로그램은 `.program`이며, `save_pretrained`가 메타데이터 및 모델 설정과 함께 씁니다.


## OnnxExporter


### `transformers.exporters.exporter_onnx.OnnxExporter` {#transformers.exporters.exporter_onnx.OnnxExporter}

```python
class transformers.exporters.exporter_onnx.OnnxExporter()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/exporter_onnx.py#L113)

[`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 ONNX 그래프(`onnx_ir.Model`)로 변환하는 내보내기 도구입니다.

**예제:**

```python
>>> from transformers.exporters.exporter_onnx import OnnxExporter, OnnxConfig

>>> exporter = OnnxExporter()
>>> exported = exporter.export(model, inputs, config=OnnxConfig(dynamic=True))
>>> outputs = exported(**inputs)  # on ONNX Runtime
>>> onnx_model = exported.program  # an `onnx_ir.Model`
>>> exported.save_pretrained("exported")  # `model.onnx`, its metadata and the model config
```

#### `export` {#transformers.exporters.exporter_onnx.OnnxExporter.export}

```python
export(
    model: PreTrainedModel,
    sample_inputs: MutableMapping[str, torch.Tensor | Cache],
    config: ExportConfigMixin | dict[str, Any],
) -> ExportedModel
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L423)

모델을 하나의 그래프로 내보냅니다.

[`export_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_program)과 같은 **순전파** kwargs를 받습니다.

**반환값:** [`ExportedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel)

단일 `"model"` 구성 요소. 백엔드의 프로그램은 `.program`이며, `save_pretrained`가 메타데이터 및 모델 설정과 함께 씁니다.


## ExecutorchExporter


### `transformers.exporters.exporter_executorch.ExecutorchExporter` {#transformers.exporters.exporter_executorch.ExecutorchExporter}

```python
class transformers.exporters.exporter_executorch.ExecutorchExporter()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/exporter_executorch.py#L107)

[`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 ExecuTorch `ExecutorchProgramManager`로 변환하는 내보내기 도구입니다.

**예제:**

```python
>>> from transformers.exporters.exporter_executorch import ExecutorchExporter, ExecutorchConfig

>>> exporter = ExecutorchExporter()
>>> exported = exporter.export(model, inputs, config=ExecutorchConfig(backend="xnnpack"))
>>> outputs = exported(**inputs)  # on the ExecuTorch runtime
>>> exported.save_pretrained("exported")  # `model.pte`, its metadata and the model config
```

#### `export` {#transformers.exporters.exporter_executorch.ExecutorchExporter.export}

```python
export(
    model: PreTrainedModel,
    sample_inputs: MutableMapping[str, torch.Tensor | Cache],
    config: ExportConfigMixin | dict[str, Any],
) -> ExportedModel
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/base.py#L423)

모델을 하나의 그래프로 내보냅니다.

[`export_program`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_program)과 같은 **순전파** kwargs를 받습니다.

**반환값:** [`ExportedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.ExportedModel)

단일 `"model"` 구성 요소. 백엔드의 프로그램은 `.program`이며, `save_pretrained`가 메타데이터 및 모델 설정과 함께 씁니다.


## DynamoConfig


### `transformers.exporters.configs.DynamoConfig` {#transformers.exporters.configs.DynamoConfig}

```python
class transformers.exporters.configs.DynamoConfig(
    export_format: ExportFormat = ExportFormat.DYNAMO,
    dynamic: bool = False,
    strict: bool = False,
    dynamic_shapes: dict[str, Any] | None = None,
    prefer_deferred_runtime_asserts_over_guards: bool = False,
    quantizer: ExportQuantizer | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/configs.py#L92)

`torch.export`로 모델을 내보내기 위한 설정 클래스입니다.

**매개변수:**

- **`dynamic`** (`bool`, *선택*, 기본값 `False`):

    동적(기호) 형상으로 내보낼지 여부입니다. `True`이고 `dynamic_shapes`를 설정하지 않으면 모든 텐서 차원이 자동으로 `Dim.AUTO`로 설정됩니다.

- **`strict`** (`bool`, *선택*, 기본값 `False`):

    `torch.export`에서 엄격 모드를 활성화할지 여부입니다. 전체 기호 추적을 실행해 더 많은 오류를 잡아내지만, 더 느리고 복잡한 모델에서 실패할 가능성이 더 큽니다.

- **`dynamic_shapes`** (`dict[str, Any]`, *선택*):

    `torch.export`에 전달되는 입력별 명시적 동적 형상 사양입니다. `dynamic`보다 우선합니다.

- **`prefer_deferred_runtime_asserts_over_guards`** (`bool`, *선택*, 기본값 `False`):

    `True`이면 데이터 의존 형상 가드가 전체 기호 형상 범위에서 성립하지 않을 때, 추적 시점에 내보내기를 실패시키는 대신 내보낸 그래프에 런타임 단언으로 넣습니다. 세분화된 ``Dim(min=, max=)`` 경계를 사용할 때 대부분의 트랜스포머 LLM에서는 이 값을 `True`로 설정해야 합니다. ``dynamic=True`` / ``Dim.AUTO``를 사용하면 필요하지 않습니다. 이 경우 ``torch.export``가 사용자가 명시한 경계에 대해 형상 관계를 검증하는 대신 추론합니다.

- **`quantizer`** ([`ExportQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.ExportQuantizer), *선택*):

    내보내는 동안 적용되는 학습 후 양자화입니다. 모든 백엔드의 FX 그래프에는 [`PT2EQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.PT2EQuantizer) 또는 [`NNCFTorchFXQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFTorchFXQuantizer), 변환된 ONNX 모델에는 [`OnnxRuntimeQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.OnnxRuntimeQuantizer), 변환된 OpenVINO / ONNX 모델에는 [`NNCFOpenVINOQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFOpenVINOQuantizer) / [`NNCFOnnxQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFOnnxQuantizer)를 사용합니다.


## OnnxConfig


### `transformers.exporters.configs.OnnxConfig` {#transformers.exporters.configs.OnnxConfig}

```python
class transformers.exporters.configs.OnnxConfig(
    export_format: ExportFormat = ExportFormat.ONNX,
    dynamic: bool = False,
    strict: bool = False,
    dynamic_shapes: dict[str, Any] | None = None,
    prefer_deferred_runtime_asserts_over_guards: bool = False,
    quantizer: ExportQuantizer | None = None,
    opset_version: int | None = None,
    optimize: bool = True,
    ort_fusions: Literal['cpu', 'cuda', 'webgpu', 'dml'] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/configs.py#L134)

`torch.onnx.export`로 모델을 ONNX로 내보내기 위한 설정 클래스입니다.

[`DynamoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.configs.DynamoConfig)의 모든 필드(`dynamic`, `strict`, `dynamic_shapes`, `prefer_deferred_runtime_asserts_over_guards`)를 상속합니다.

**매개변수:**

- **`opset_version`** (`int`, *선택*):

    대상으로 할 ONNX opset 버전입니다. 기본값은 설치된 `onnxscript` 버전이 지원하는 최신 opset입니다.

- **`optimize`** (`bool`, *선택*, 기본값 `True`):

    내보낸 그래프에 `onnxscript` 최적화 패스(상수 폴딩, 죽은 코드 제거 등)를 실행합니다. 업스트림 `onnxscript` 최적화기 버그를 만나는 모델에서는 비활성화하세요.

- **`ort_fusions`** (`str`, *선택*):

    그래프를 실행할 실행 공급자 `"cpu"`, `"cuda"`, `"webgpu"` 또는 `"dml"`에 맞는 ONNX Runtime 연산으로 융합합니다. 융합된 그래프는 ONNX Runtime에서만 실행됩니다. `optimize=True`가 필요합니다.


## ExecutorchConfig


### `transformers.exporters.configs.ExecutorchConfig` {#transformers.exporters.configs.ExecutorchConfig}

```python
class transformers.exporters.configs.ExecutorchConfig(
    export_format: ExportFormat = ExportFormat.EXECUTORCH,
    dynamic: bool = False,
    strict: bool = False,
    dynamic_shapes: dict[str, Any] | None = None,
    prefer_deferred_runtime_asserts_over_guards: bool = False,
    quantizer: ExportQuantizer | None = None,
    backend: str = 'xnnpack',
    alloc_graph_input: bool = True,
    alloc_graph_output: bool = True,
    alloc_mutable_buffers: bool = True,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/configs.py#L168)

모델을 ExecuTorch 형식으로 내보내기 위한 설정 클래스입니다.

[`DynamoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.configs.DynamoConfig)의 모든 필드(`dynamic`, `strict`, `dynamic_shapes`, `prefer_deferred_runtime_asserts_over_guards`)를 상속합니다.

**매개변수:**

- **`backend`** (`str`, *선택*, 기본값 `"xnnpack"`):

    대상 ExecuTorch 백엔드입니다. 지원되는 값은 다음과 같습니다.

    - `"xnnpack"`: XNNPACK 라이브러리를 통한 CPU 추론(기본값, 어디서나 실행됨).
    - `"cuda"`: ExecuTorch CUDA 백엔드를 통한 GPU 추론.
    - `"mlx"`: Apple Silicon에서 ExecuTorch MLX 백엔드를 통한 GPU 추론.

- **`alloc_graph_input`** (`bool`, *선택*, 기본값 `True`):

    메모리 계획 패스가 그래프 입력을 위해 아레나 메모리를 예약할지 여부입니다. `False`이면 런타임은 아레나로 복사하는 대신 호출자가 제공한 입력 버퍼를 직접 사용하므로, 제자리 `USER_INPUT_MUTATION`(예: `StaticCache` 쓰기)이 아레나 사본이 아니라 호출자의 텐서에 반영됩니다.

- **`alloc_graph_output`** (`bool`, *선택*, 기본값 `True`):

    메모리 계획 패스가 그래프 출력을 위해 아레나 메모리를 예약할지 여부입니다. `False`이면 호출자가 런타임에 출력 버퍼를 바인딩해야 합니다(`Method::set_output_data_ptr`). 출력을 변경된 입력의 버퍼에 바인딩하면 복사해 내보내는 왕복을 피할 수 있습니다.

- **`alloc_mutable_buffers`** (`bool`, *선택*, 기본값 `True`):

    메모리 계획 패스가 변경 가능한 버퍼(모델에 상주하는 상태)를 위해 아레나 메모리를 예약할지 여부입니다. `MemoryPlanningPass`에 그대로 전달됩니다.


## OpenVINOConfig


### `transformers.exporters.configs.OpenVINOConfig` {#transformers.exporters.configs.OpenVINOConfig}

```python
class transformers.exporters.configs.OpenVINOConfig(
    export_format: ExportFormat = ExportFormat.OPENVINO,
    dynamic: bool = False,
    strict: bool = False,
    dynamic_shapes: dict[str, Any] | None = None,
    prefer_deferred_runtime_asserts_over_guards: bool = False,
    quantizer: ExportQuantizer | None = None,
    compress_to_fp16: bool = False,
    stateful: bool = True,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/configs.py#L205)

``openvino.convert_model``로 모델을 OpenVINO IR로 내보내기 위한 설정 클래스입니다.

[`DynamoConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.configs.DynamoConfig)의 모든 필드(`dynamic`, `strict`, `dynamic_shapes`, `prefer_deferred_runtime_asserts_over_guards`)를 상속합니다.

**매개변수:**

- **`compress_to_fp16`** (`bool`, *선택*, 기본값 `False`):

    변환된 모델의 `float32` 가중치를 `float16`으로 압축해 크기를 절반으로 줄입니다. 표현 범위가 더 좁으므로 기본적으로 꺼져 있습니다.

- **`stateful`** (`bool`, *선택*, 기본값 `True`):

    왕복하는 상태 텐서(KV 캐시, SSM 상태 등)를 내부 OV 변수(``ReadValue``/``Assign``)로 접습니다. 그러면 런타임이 스텝마다 입력/출력을 통해 캐시 텐서를 주고받는 대신 ``infer()`` 호출 간에 상태를 유지하며, 융합된 ``beam_idx`` 입력이 빔 서치를 위해 그래프 안에서 상태를 재정렬합니다. 왕복하는 상태가 없는 모델(인코더, 프리필 전용 내보내기)에서는 아무 작업도 하지 않습니다. NPU 플러그인처럼 상태가 있는 모델을 받지 않는 대상에서는 `False`로 설정하세요.


## 양자화기


### `transformers.exporters.quantizers.ExportQuantizer` {#transformers.exporters.quantizers.ExportQuantizer}

```python
class transformers.exporters.quantizers.ExportQuantizer(
    calibration_dataset: Iterable[dict[str, Any]] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/base.py#L33)

내보내는 동안 적용되는 학습 후 양자화기의 기본 클래스입니다.

양자화기는 지원하는 내보내기 형식과 필요한 패키지(내보내기 도구와 마찬가지로 테스트한 버전 포함)를 선언하고, 변환 전의 `torch.export` FX 그래프를 양자화하는지(따라서 모든 백엔드가 결과를 받음), 아니면 백엔드가 변환한 모델(`onnx_ir.Model`, `openvino.Model`)을 양자화하는지도 선언합니다. 내보내기 도구는 먼저 내보내기에 대해 양자화기를 검증한 다음, 해당 모델과 내보내기의 샘플 입력으로 [`quantize`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.ExportQuantizer.quantize)를 호출합니다. 새 양자화 방법을 추가하려면 서브클래싱하고 `quantize`를 구현하세요. [`CalibrationSet`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.CalibrationSet)은 보정 샘플을 모델 자체의 입력에 매핑합니다.

**매개변수:**

- **`calibration_dataset`** (`Iterable[dict]`, *선택*):

    양자화기가 보정에 사용하는 입력 딕셔너리로, 리스트 또는 배치가 모델 입력으로 합쳐지는 `DataLoader`입니다. [`export_for_generation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.base.HfExporter.export_for_generation)의 경우 생성 kwargs이며, 구성 요소별 보정 세트로 캡처됩니다. `None`이면 데이터가 필요한 양자화기는 경고와 함께 내보내기 자체의 샘플 입력으로 보정합니다.

#### `with_calibration` {#transformers.exporters.quantizers.ExportQuantizer.with_calibration}

```python
with_calibration(calibration_dataset: Iterable[dict[str, Any]]) -> ExportQuantizer
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/base.py#L62)

`calibration_dataset`으로 보정하는 이 양자화기의 사본입니다.

#### `validate_environment` {#transformers.exporters.quantizers.ExportQuantizer.validate_environment}

```python
validate_environment(export_format: ExportFormat) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/base.py#L68)

이 양자화기를 `export_format` 내보내기에서 실행할 수 없거나 필요한 패키지가 없거나 너무 오래되었으면 예외를 발생시키고, 테스트한 버전과 다르면 경고합니다.

#### `traced_calibration` {#transformers.exporters.quantizers.ExportQuantizer.traced_calibration}

```python
traced_calibration(sample_inputs: dict[str, Any]) -> CalibrationSet
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/base.py#L76)

FX 그래프 양자화기를 위해, 추적된 kwargs 형태의 보정 샘플입니다.

#### `quantize` {#transformers.exporters.quantizers.ExportQuantizer.quantize}

```python
quantize(model: Any, sample_inputs: dict[str, Any], export_format: ExportFormat) -> Any
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/base.py#L84)

`model`(`quantizes_fx_graph`이면 FX 그래프, 그렇지 않으면 백엔드 모델)을 양자화하고 결과를 반환합니다. `calibration_dataset`으로, 이것이 없으면 내보내기의 `sample_inputs`로 보정합니다.


### `transformers.exporters.quantizers.CalibrationSet` {#transformers.exporters.quantizers.CalibrationSet}

```python
class transformers.exporters.quantizers.CalibrationSet(
    calibration_dataset: Iterable[dict[str, Any]] | None,
    sample_inputs: dict[str, Any],
    transform: Callable[[dict[str, Any]], Any],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/base.py#L89)

모델 입력 형태의 보정 샘플을 반복해서 순회할 수 있는 뷰입니다.

샘플은 양자화기의 `calibration_dataset`이거나, 이것이 없으면 내보내기 자체의 `sample_inputs`입니다(읽을 때 경고 표시). 토크나이저의 `BatchEncoding` 같은 어떤 매핑이든 될 수 있습니다. `transform`은 매 패스마다 한 번에 한 샘플씩 지연 방식으로 각 순전파 kwarg 샘플을 양자화된 모델이 받는 형태(추적된 kwargs, ONNX 피드, OpenVINO 포트 피드)에 매핑합니다.


### `transformers.exporters.quantizers.PT2EQuantizer` {#transformers.exporters.quantizers.PT2EQuantizer}

```python
class transformers.exporters.quantizers.PT2EQuantizer(
    quantizer: Any,
    calibration_dataset: Iterable[dict[str, Any]] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/quantizer_pt2e.py#L33)

[PyTorch 2 Export(PT2E) 양자화](https://docs.pytorch.org/ao/main/pt2e_quantization/index.html)로 FX 그래프를 양자화합니다. `prepare_pt2e`가 관측기를 삽입하고, 보정 세트가 이를 구동하며, `convert_pt2e`가 관측기를 quantize/dequantize 연산으로 교체합니다. 모든 내보내기 백엔드에서 작동합니다.

**매개변수:**

- **`quantizer`** (`torchao.quantization.pt2e.quantizer.Quantizer`):

    그래프에 주석을 다는 PT2E 양자화기입니다. 해당 quantize/dequantize 연산은 대상 백엔드가 지원하는 것이어야 합니다. inductor, ONNX(QDQ) 또는 OpenVINO에는 `X86InductorQuantizer`, ExecuTorch에는 `XNNPACKQuantizer`를 사용합니다.

- **`calibration_dataset`** (`Iterable[dict]`, *선택*):

    관측기가 보정에 사용하는 입력 딕셔너리로([`ExportQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.ExportQuantizer) 참고), 각각 순전파를 한 번 수행합니다. 배치로 보정하려면 단일 샘플의 리스트 대신, 샘플을 배치 입력 딕셔너리로 합치는 `DataLoader`를 전달하세요.

**예제:**

```python
>>> from torchao.quantization.pt2e.quantizer.x86_inductor_quantizer import (
...     X86InductorQuantizer,
...     get_default_x86_inductor_quantization_config,
... )
>>> from transformers.exporters import DynamoConfig, PT2EQuantizer

>>> x86 = X86InductorQuantizer().set_global(get_default_x86_inductor_quantization_config())
>>> DynamoConfig(quantizer=PT2EQuantizer(x86, calibration_dataset=samples))
```


### `transformers.exporters.quantizers.OnnxRuntimeQuantizer` {#transformers.exporters.quantizers.OnnxRuntimeQuantizer}

```python
class transformers.exporters.quantizers.OnnxRuntimeQuantizer(
    config: OnnxRuntimeStaticConfig | OnnxRuntimeDynamicConfig | None = None,
    calibration_dataset: Iterable[dict[str, Any]] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/quantizer_onnxruntime.py#L78)

ONNX Runtime 자체 도구(`onnxruntime.quantization`)로 변환된 ONNX 모델을 양자화합니다. [`OnnxRuntimeStaticConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.OnnxRuntimeStaticConfig)(기본값)를 사용하면 `quantize_static`, [`OnnxRuntimeDynamicConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.OnnxRuntimeDynamicConfig)를 사용하면 `quantize_dynamic`을 실행합니다.

**예제:**

```python
>>> from transformers.exporters import (
...     OnnxConfig,
...     OnnxRuntimeDynamicConfig,
...     OnnxRuntimeQuantizer,
...     OnnxRuntimeStaticConfig,
... )

>>> static = OnnxRuntimeStaticConfig(per_channel=True)
>>> OnnxConfig(quantizer=OnnxRuntimeQuantizer(static, calibration_dataset=samples))
>>> OnnxConfig(quantizer=OnnxRuntimeQuantizer(OnnxRuntimeDynamicConfig()))
```


### `transformers.exporters.quantizers.OnnxRuntimeStaticConfig` {#transformers.exporters.quantizers.OnnxRuntimeStaticConfig}

```python
class transformers.exporters.quantizers.OnnxRuntimeStaticConfig(
    quant_format: Any = None,
    op_types_to_quantize: list[str] | None = None,
    per_channel: bool | None = None,
    reduce_range: bool | None = None,
    activation_type: Any = None,
    weight_type: Any = None,
    nodes_to_quantize: list[str] | None = None,
    nodes_to_exclude: list[str] | None = None,
    calibrate_method: Any = None,
    calibration_providers: list[str] | None = None,
    extra_options: dict[str, Any] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/quantizer_onnxruntime.py#L41)

`onnxruntime.quantization.quantize_static`의 인수입니다. int8 활성화 및 가중치(기본적으로 QDQ)이며, 양자화기의 `calibration_dataset`으로 보정합니다. `None`으로 둔 필드는 ONNX Runtime의 기본값을 유지합니다. 각 인수는 [`quantize_static`](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)을 참고하세요.


### `transformers.exporters.quantizers.OnnxRuntimeDynamicConfig` {#transformers.exporters.quantizers.OnnxRuntimeDynamicConfig}

```python
class transformers.exporters.quantizers.OnnxRuntimeDynamicConfig(
    op_types_to_quantize: list[str] | None = None,
    per_channel: bool | None = None,
    reduce_range: bool | None = None,
    weight_type: Any = None,
    nodes_to_quantize: list[str] | None = None,
    nodes_to_exclude: list[str] | None = None,
    extra_options: dict[str, Any] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/quantizer_onnxruntime.py#L62)

`onnxruntime.quantization.quantize_dynamic`의 인수입니다. int8 가중치이며, 활성화는 런타임에 양자화되고 보정하지 않습니다. `None`으로 둔 필드는 ONNX Runtime의 기본값을 유지합니다. 각 인수는 [`quantize_dynamic`](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)을 참고하세요.


### `transformers.exporters.quantizers.NNCFOpenVINOQuantizer` {#transformers.exporters.quantizers.NNCFOpenVINOQuantizer}

```python
class transformers.exporters.quantizers.NNCFOpenVINOQuantizer(
    config: NNCFQuantizationConfig | NNCFWeightCompressionConfig | None = None,
    calibration_dataset: Iterable[dict[str, Any]] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/quantizer_nncf.py#L143)

[NNCF](https://github.com/openvinotoolkit/nncf)로 변환된 OpenVINO 모델을 양자화합니다. [`NNCFQuantizationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFQuantizationConfig)(기본값)를 사용하면 `nncf.quantize`, [`NNCFWeightCompressionConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFWeightCompressionConfig)를 사용하면 `nncf.compress_weights`를 실행합니다.

**예제:**

```python
>>> import nncf
>>> from transformers.exporters import NNCFOpenVINOQuantizer, NNCFWeightCompressionConfig, OpenVINOConfig

>>> OpenVINOConfig(quantizer=NNCFOpenVINOQuantizer(calibration_dataset=samples))
>>> OpenVINOConfig(
...     quantizer=NNCFOpenVINOQuantizer(NNCFWeightCompressionConfig(mode=nncf.CompressWeightsMode.INT4_SYM))
... )
```


### `transformers.exporters.quantizers.NNCFOnnxQuantizer` {#transformers.exporters.quantizers.NNCFOnnxQuantizer}

```python
class transformers.exporters.quantizers.NNCFOnnxQuantizer(
    config: NNCFQuantizationConfig | NNCFWeightCompressionConfig | None = None,
    calibration_dataset: Iterable[dict[str, Any]] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/quantizer_nncf.py#L175)

[NNCF](https://github.com/openvinotoolkit/nncf)의 ONNX 백엔드를 통해 변환된 ONNX 모델을 양자화합니다. [`NNCFQuantizationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFQuantizationConfig)(기본값, int8 QDQ)를 사용하면 `nncf.quantize`, [`NNCFWeightCompressionConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFWeightCompressionConfig)(ONNX Runtime의 `MatMulNBits`로 int4)를 사용하면 `nncf.compress_weights`를 실행합니다.

**예제:**

```python
>>> import nncf
>>> from transformers.exporters import NNCFOnnxQuantizer, NNCFWeightCompressionConfig, OnnxConfig

>>> OnnxConfig(quantizer=NNCFOnnxQuantizer(calibration_dataset=samples))
>>> OnnxConfig(quantizer=NNCFOnnxQuantizer(NNCFWeightCompressionConfig(mode=nncf.CompressWeightsMode.INT4_SYM)))
```


### `transformers.exporters.quantizers.NNCFTorchFXQuantizer` {#transformers.exporters.quantizers.NNCFTorchFXQuantizer}

```python
class transformers.exporters.quantizers.NNCFTorchFXQuantizer(
    config: NNCFQuantizationConfig | NNCFWeightCompressionConfig | None = None,
    calibration_dataset: Iterable[dict[str, Any]] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/quantizer_nncf.py#L231)

[NNCF](https://github.com/openvinotoolkit/nncf)의 TorchFX 백엔드를 통해 `torch.export` FX 그래프를 양자화합니다. [`NNCFQuantizationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFQuantizationConfig)(기본값, `quantize`/`dequantize` 연산)를 사용하면 `nncf.quantize`, [`NNCFWeightCompressionConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.NNCFWeightCompressionConfig)를 사용하면 `nncf.compress_weights`를 실행합니다. [`PT2EQuantizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/exporters#transformers.exporters.quantizers.PT2EQuantizer)처럼 변환 전에 실행되므로 모든 백엔드가 결과를 받습니다. ExecuTorch는 가중치 전용 결과만 로워링합니다. XNNPACK은 `quantize`/`dequantize` 연산을 위임하지 않으며 ExecuTorch에는 이에 대한 커널이 없습니다.

**예제:**

```python
>>> from transformers.exporters import DynamoConfig, NNCFTorchFXQuantizer

>>> DynamoConfig(quantizer=NNCFTorchFXQuantizer(calibration_dataset=samples))
```


### `transformers.exporters.quantizers.NNCFQuantizationConfig` {#transformers.exporters.quantizers.NNCFQuantizationConfig}

```python
class transformers.exporters.quantizers.NNCFQuantizationConfig(
    mode: Any = None,
    preset: Any = None,
    target_device: Any = None,
    subset_size: int | None = None,
    fast_bias_correction: bool | None = None,
    model_type: Any = None,
    ignored_scope: Any = None,
    advanced_parameters: Any = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/quantizer_nncf.py#L58)

`nncf.quantize`의 인수입니다. int8 활성화 및 가중치이며, 양자화기의 `calibration_dataset`으로 보정합니다. `None`으로 둔 필드는 NNCF의 기본값을 유지하되, `model_type`의 기본값은 `nncf.ModelType.TRANSFORMER`입니다. 각 인수는 [`nncf.quantize`](https://openvinotoolkit.github.io/nncf/autoapi/nncf/index.html#nncf.quantize)를 참고하세요.


### `transformers.exporters.quantizers.NNCFWeightCompressionConfig` {#transformers.exporters.quantizers.NNCFWeightCompressionConfig}

```python
class transformers.exporters.quantizers.NNCFWeightCompressionConfig(
    mode: Any = None,
    ratio: float | None = None,
    group_size: int | None = None,
    ignored_scope: Any = None,
    all_layers: bool | None = None,
    sensitivity_metric: Any = None,
    subset_size: int | None = None,
    awq: bool | None = None,
    scale_estimation: bool | None = None,
    gptq: bool | None = None,
    lora_correction: bool | None = None,
    backup_mode: Any = None,
    compression_format: Any = None,
    advanced_parameters: Any = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/quantizers/quantizer_nncf.py#L76)

`nncf.compress_weights`의 인수입니다. 가중치 전용 int8 또는 int4이며, int4 모드에는 데이터 인식 방법(AWQ, 스케일 추정, GPTQ)을 사용할 수 있습니다. int8 모드에는 데이터가 필요 없고, 나머지는 양자화기의 `calibration_dataset`으로 보정합니다. `gptq`와 `lora_correction`은 OpenVINO 전용입니다. `None`으로 둔 필드는 NNCF의 기본값을 유지합니다. 각 인수는 [`nncf.compress_weights`](https://openvinotoolkit.github.io/nncf/autoapi/nncf/index.html#nncf.compress_weights)를 참고하세요.


## 유틸리티

`export_for_generation`을 구동하는 하위 수준 함수로, 모델을 분해하는 단계와 각 구성 요소를 내보내는 단계 사이에 개입해야 할 때 유용합니다.


### `transformers.exporters.utils.get_leaf_tensors` {#transformers.exporters.utils.get_leaf_tensors}

```python
transformers.exporters.utils.get_leaf_tensors(obj: Any) -> dict[str, torch.Tensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/utils.py#L348)

중첩되었을 수 있는 구조에서 모든 리프 텐서를 재귀적으로 가져옵니다.

**매개변수:**

- **`obj`** (`Any`):

    텐서, 데이터클래스, 딕셔너리, 리스트, 튜플 또는 이들의 임의 중첩입니다.

**반환값:** `dict[str, torch.Tensor]`

점으로 구분된 경로 문자열에서 텐서로의 평탄한 매핑.


### `transformers.exporters.utils.prepare_for_export` {#transformers.exporters.utils.prepare_for_export}

```python
transformers.exporters.utils.prepare_for_export(
    model: PreTrainedModel | torch.nn.Module,
    inputs: MutableMapping[str, Any],
) -> tuple[PreTrainedModel | torch.nn.Module, MutableMapping[str, Any], dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/utils.py#L519)

내보내기를 위해 모델과 입력을 구성합니다. `model`과 `inputs`를 모두 제자리에서 변경하고 `(model, inputs, output_flags)`를 반환합니다. 여기서 `output_flags`에는 `use_cache`, `return_dict` 등에 대해 `inputs`에서 꺼낸 값이 담깁니다(추적하는 동안 `patch_model_config`가 `model.config`에 되돌릴 수 있게 적용함).

- 레이블 입력(`labels`, `future_values`)을 제거합니다. 손실 계산은 지원되지 않습니다.
- 출력 플래그(`use_cache`, `return_dict` 등)가 추적된 kwargs로 나타나지 않도록 `inputs`에서 꺼냅니다. 값은 추적 블록이
    `model.config`에 적용할 수 있도록 반환됩니다.
- `@register_export_input_preparer`로 등록된 데이터 의존 비전/오디오 kwargs를 미리 계산해 `inputs`에 씁니다.
- 모델의 `dtype` / `device`에 맞게 입력 텐서를 형 변환합니다.


### `transformers.exporters.utils.decompose_prefill_decode` {#transformers.exporters.utils.decompose_prefill_decode}

```python
transformers.exporters.utils.decompose_prefill_decode(
    model: PreTrainedModel,
    inputs: dict[str, Any],
    generation_config: Any = None,
    multi_token_decode: bool = False,
) -> dict[str, tuple[torch.nn.Module, dict]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/utils.py#L925)

`model.generate()`를 실행하고 프리필 및 디코드 입력을 캡처합니다.

전체 생성 메커니즘을 재사용하므로 루프를 다시 구현하지 않아도 모든 아키텍처(디코더 전용, SSM, 인코더-디코더, 멀티모달 등)가 올바른 입력을 얻습니다.

`generation_config`는 `generate()`로 전달되므로(기본값은 모델 자체의 설정), 캡처된 입력은 `generate()`가 구성하는 캐시를 사용합니다. 디코드 입력에서 **정적 크기의** 캐시를 캡처하려면 `cache_implementation="static"`과 `max_cache_len=N`인 설정을 전달하세요. 이는 정적 캐시 내보내기의 기반입니다. `max_cache_len`은 캡처와 독립적으로 캐시 크기를 정하므로, 내보낸 디코드는 커지는 캐시가 아니라 고정된 `[..., N, ...]` 캐시를 받습니다.

`multi_token_decode`이면 `decode` 구성 요소를 **다중 토큰** 디코드로 캡처합니다. 연속된 두 디코드 스텝을 병합해(`_merge_decode_calls` 참고) 쿼리 시퀀스 축이 기호로 유지됩니다(단일 토큰 디코드는 해당 축을 1로 특수화함). 그러면 토큰 하나(일반 디코딩)와 여러 토큰(과거에서 이어서 처리, 또는 캐시가 비어 있을 때의 일반 프리필)을 모두 처리합니다. 그렇지 않으면 `decode`는 고전적인 단일 토큰 디코드입니다.

**반환값:** `dict[str, tuple[torch.nn.Module, dict]]`

`{"prefill": (model, prefill_inputs), "decode": (model, decode_inputs)}`.


### `transformers.exporters.utils.decompose_multimodal` {#transformers.exporters.utils.decompose_multimodal}

```python
transformers.exporters.utils.decompose_multimodal(
    model: PreTrainedModel,
    inputs: dict[str, Any],
) -> dict[str, tuple[torch.nn.Module, dict]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/utils.py#L1048)

단일 순전파로 각 멀티모달 하위 모듈의 입력을 캡처합니다.

어트리뷰트 이름으로 알려진 모든 멀티모달 하위 모듈(비전 타워, 프로젝터, 언어 모델, lm_head 등)을 감지하고, `model(**inputs)` 호출 한 번 동안 순전파 kwargs를 캡처합니다.

각 하위 모듈은 독립적으로 내보낼 수 있도록 별도의 `name: (module, inputs)` 항목으로 반환됩니다. 토큰 병합 단계(예: 멀티모달 모델의 `masked_scatter`)는 의도적으로 내보낸 그래프 밖에 둡니다. 디코더를 실행하기 전에 인코더 출력에서 `inputs_embeds`를 조립하는 것은 호출자의 책임입니다.

**반환값:** `dict[str, tuple[torch.nn.Module, dict]]`

감지된 하위 모듈(이미지/오디오 인코더, 프로젝터, 언어 모델, lm_head)마다 하나의 `name: (module, inputs)` 항목.

**예외:**

- **`ValueError`**:

    모델에서 알려진 멀티모달 하위 모듈을 찾지 못한 경우.


### `transformers.exporters.utils.decompose_for_generation` {#transformers.exporters.utils.decompose_for_generation}

```python
transformers.exporters.utils.decompose_for_generation(
    model: PreTrainedModel,
    inputs: dict[str, Any],
    generation_config: Any = None,
    multi_token_decode: bool = False,
) -> dict[str, tuple[torch.nn.Module, dict]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/utils.py#L1092)

생성 모델을 독립적으로 내보낼 수 있는 `(model, forward_inputs)` 쌍으로 분해합니다.

`decompose_prefill_decode`를 실행해 실제 `model.generate(**inputs, max_new_tokens=2)`에서 프리필 및 디코드 순전파 kwargs를 캡처합니다. 프리필이 멀티모달이면(`is_multimodal` 기준) `decompose_multimodal`을 통해 하위 모듈(비전/오디오 인코더, 프로젝터, 언어 모델, `lm_head`)마다 하나의 항목으로 더 나눕니다.

**매개변수:**

- **`model`**:

    생성 모델입니다. `model.generate(**inputs)`를 지원해야 합니다.

- **`inputs`**:

    **생성** kwargs로, `model.generate(**inputs)`에 전달하는 것과 같습니다.

- **`generation_config`**:

    캡처하는 동안 `generate()`에 전달되는 선택적 `GenerationConfig`입니다. 정적 크기의 캐시를 기준으로 내보내려면 `cache_implementation="static"` + `max_cache_len=N`인 설정을 전달하세요(`decompose_prefill_decode` 참고).

- **`multi_token_decode`**:

    `True`이면 `decode` 구성 요소를 다중 토큰 디코드로 캡처합니다(동적 쿼리 시퀀스 축: 여러 토큰을 한 번에 처리하며, 과거에서 이어서 처리하거나 캐시가 비어 있으면 일반 프리필). 단일 토큰 디코드는 동적으로 유지될 수 없습니다(`decompose_prefill_decode` 참고).

**반환값:**

`{component_name: (submodel, forward_inputs)}`. 키는 일반 생성 모델의 경우 `"prefill"` / `"decode"`이고, 멀티모달 생성 모델의 경우 `"<modality>_encoder"` / `"multi_modal_projector"` / `"language_model"` / `"lm_head"` / `"decode"`입니다.


### `transformers.exporters.utils.is_multimodal` {#transformers.exporters.utils.is_multimodal}

```python
transformers.exporters.utils.is_multimodal(
    model: PreTrainedModel | torch.nn.Module,
) -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/exporters/utils.py#L1039)

모델이 모달리티 인코더와 언어 모델을 갖춘 멀티모달 모델이면 `True`를 반환합니다.

`PreTrainedModel`이 아닌 것(예: 순수 `nn.Module`)에는 표준 `get_encoder`/`get_decoder` 접근자가 없고 당연히 멀티모달이 아니므로 바로 `False`를 반환합니다.
