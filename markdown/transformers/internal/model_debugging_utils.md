<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/model_debugging_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 디버깅 도구 모음

이 페이지에는 라이브러리에서 사용하는 모든 디버깅 및 모델 추가 도구와, 이를 위해 라이브러리가 제공하는 유틸리티 함수가 나열되어 있습니다.

대부분은 라이브러리에 새 모델을 추가할 때만 유용합니다.

## 모델 추가 디버거

### 모델 추가 디버거: 모델 추가자를 위한 컨텍스트 관리자

이 컨텍스트 관리자는 모델 추가자를 위한 고급 사용자용 도구입니다. 모델의 순전파 안에서 일어나는 모든 forward 호출을 추적하고, 각 입력과 출력의 일부를 중첩된 JSON에 기록합니다. 이 컨텍스트 관리자는 `torch.no_grad()`를 강제한다는 점에 유의하세요.

### 만든 이유

모델을 transformers로 이식할 때는, Python에서 Python으로 옮기는 경우에도 텐서를 저장하고 불러오거나 dtype을 비교하는 등 많은 수작업을 해야 하는 경우가 많습니다. 이 작은 도구가 시간을 조금이라도 줄여 주기를 바랍니다.

### 사용법

모델을 디버깅하려면 다음과 같이 이 컨텍스트 관리자를 추가합니다.

```python
import torch
from PIL import Image
import requests
from transformers import LlavaProcessor, LlavaForConditionalGeneration
from transformers.model_debugging_utils import model_addition_debugger_context
torch.random.manual_seed(673)

# load pretrained model and processor
model_id = "llava-hf/llava-1.5-7b-hf"
processor = LlavaProcessor.from_pretrained(model_id)
model = LlavaForConditionalGeneration.from_pretrained(model_id)

# create random image input
random_image = Image.fromarray(torch.randint(0, 256, (224, 224, 3), dtype=torch.uint8).numpy())

# prompt
prompt = "<image>Describe this image."

# process inputs
inputs = processor(text=prompt, images=random_image, return_tensors="pt")

# call forward method (not .generate!)
with model_addition_debugger_context(
    model,
    debug_path="optional_path_to_your_directory",
    do_prune_layers=False # This will output ALL the layers of a model.
):
    output = model.forward(**inputs)

```

### 결과 읽기

디버거는 forward 호출에서 파일 두 개를 생성합니다. 둘 다 기본 이름은 같지만 각각 `_SUMMARY.json`과 `_FULL_TENSORS.json`으로 끝납니다.

첫 번째 파일에는 각 모듈의 *입력*과 *출력* 텐서의 값과 형상 요약이 들어 있습니다.

```json
{
  "module_path": "MolmoForConditionalGeneration",
  "inputs": {
    "args": [],
    "kwargs": {
      "input_ids": {
        "shape": "torch.Size([1, 589])",
        "dtype": "torch.int64"
      },
      "attention_mask": {
        "shape": "torch.Size([1, 589])",
        "dtype": "torch.int64"
      },
      "pixel_values": {
        "shape": "torch.Size([1, 5, 576, 588])",
        "dtype": "torch.float32",
        "mean": "tensor(-8.9514e-01, device='cuda:0')",
        "std": "tensor(9.2586e-01, device='cuda:0')",
        "min": "tensor(-1.7923e+00, device='cuda:0')",
        "max": "tensor(1.8899e+00, device='cuda:0')"
    }
  },
  "children": [
    {
      "module_path": "MolmoForConditionalGeneration.language_model.model.embed_tokens",
      "inputs": {
        "args": [
          {
            "shape": "torch.Size([1, 589])",
            "dtype": "torch.int64"
          }
        ]
      },
      "outputs": {
        "shape": "torch.Size([1, 589, 3584])",
        "dtype": "torch.float32",
        "mean": "tensor(6.5460e-06, device='cuda:0')",
        "std": "tensor(2.3807e-02, device='cuda:0')",
        "min": "tensor(-3.3398e-01, device='cuda:0')",
        "max": "tensor(3.9453e-01, device='cuda:0')"
      }
    },
    {
      "module_path": "MolmoForConditionalGeneration.vision_tower",
      "inputs": {
        "args": [
          {
            "shape": "torch.Size([5, 1, 576, 588])",
            "dtype": "torch.float32",
            "mean": "tensor(-8.9514e-01, device='cuda:0')",
            "std": "tensor(9.2586e-01, device='cuda:0')",
            "min": "tensor(-1.7923e+00, device='cuda:0')",
            "max": "tensor(1.8899e+00, device='cuda:0')"
          }
        ],
        "kwargs": {
          "output_hidden_states": "True"
        }
      },
      "children": [
        { ... and so on
```

`_FULL_TENSORS.json` 파일은 모든 텐서의 전체 내용을 보여 주며, 두 파일을 비교할 때 유용합니다.

```json
      "pixel_values": {
        "shape": "torch.Size([1, 5, 576, 588])",
        "dtype": "torch.float32",
        "value": [
          "tensor([[[[-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          ...,",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00]],",
          "",
          "         [[-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          ...,",
          "          [-1.4857e+00, -1.4820e+00, -1.2100e+00,  ..., -6.0979e-01, -5.9650e-01, -3.8527e-01],",
          "          [-1.6755e+00, -1.7221e+00, -1.4518e+00,  ..., -7.5577e-01, -7.4658e-01, -5.5592e-01],",
          "          [-7.9957e-01, -8.2162e-01, -5.7014e-01,  ..., -1.3689e+00, -1.3169e+00, -1.0678e+00]],",
          "",
          "         [[-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          ...,",
          "          [-3.0322e-01, -5.0645e-01, -5.8436e-01,  ..., -6.2439e-01, -7.9160e-01, -8.1188e-01],",
          "          [-4.4921e-01, -6.5653e-01, -7.2656e-01,  ..., -3.4702e-01, -5.2146e-01, -5.1326e-01],",
          "          [-3.4702e-01, -5.3647e-01, -5.4170e-01,  ..., -1.0915e+00, -1.1968e+00, -1.0252e+00]],",
          "",
          "         [[-1.1207e+00, -1.2718e+00, -1.0678e+00,  ..., 1.2013e-01, -1.3126e-01, -1.7197e-01],",
          "          [-6.9738e-01, -9.1166e-01, -8.5454e-01,  ..., -5.5050e-02, -2.8134e-01, -4.2793e-01],",
          "          [-3.4702e-01, -5.5148e-01, -5.8436e-01,  ..., 1.9312e-01, -8.6235e-02, -2.1463e-01],",
          "          ...,",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00]],",
          "",
          "         [[-1.0039e+00, -9.5669e-01, -6.5546e-01,  ..., -1.4711e+00, -1.4219e+00, -1.1389e+00],",
          "          [-1.0039e+00, -9.5669e-01, -6.5546e-01,  ..., -1.7193e+00, -1.6771e+00, -1.4091e+00],",
          "          [-1.6317e+00, -1.6020e+00, -1.2669e+00,  ..., -1.2667e+00, -1.2268e+00, -8.9720e-01],",
          "          ...,",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00],",
          "          [-1.7923e+00, -1.7521e+00, -1.4802e+00,  ..., -1.7923e+00, -1.7521e+00, -1.4802e+00]]]], device='cuda:0')"
        ],
        "mean": "tensor(-8.9514e-01, device='cuda:0')",
        "std": "tensor(9.2586e-01, device='cuda:0')",
        "min": "tensor(-1.7923e+00, device='cuda:0')",
        "max": "tensor(1.8899e+00, device='cuda:0')"
      },
```

#### 텐서를 디스크에 저장하기

구현 간의 수치 분석 등을 위해 전체 텐서 값을 디스크에 기록하면 도움이 되는 모델 추가자도 있을 것입니다.

[SafeTensors](https://huggingface.co/docs/safetensors/en/index)를 사용해 텐서를 디스크에 쓰려면 `use_repr=False`를 설정하세요.

```python
with model_addition_debugger_context(
    model,
    debug_path="optional_path_to_your_directory",
    do_prune_layers=False,
    use_repr=False,   # Defaults to True
):
    output = model.forward(**inputs)
```

`use_repr=False`를 사용하면 텐서가 `_SUMMARY.json` 및 `_FULL_TENSORS.json` 파일과 같은 디스크 위치에 기록됩니다. `_FULL_TENSORS.json` 파일에 있는 항목의 `value` 프로퍼티에는 연결된 `.safetensors` 파일의 상대 경로 참조가 들어갑니다. 각 텐서는 상태 딕셔너리의 `data` 프로퍼티로 자체 파일에 기록됩니다. 파일 이름은 `module_path`를 접두사로 하고, 재귀적으로 만들어지는 몇 가지 접미사를 붙여 구성합니다.

* 모듈의 입력은 `_inputs`로, 출력은 `_outputs`로 표시합니다.
* `args`나 함수의 반환값 같은 `list`와 `tuple` 인스턴스에는 `_{index}` 접미사가 붙습니다.
* `dict` 인스턴스에는 `_{key}` 접미사가 붙습니다.

### 구현 간 비교하기

디버거로 두 모델의 순전파를 추적하고 나면 `json` 출력 파일을 비교할 수 있습니다. 아래에서 두 구현의 키 투영 레이어 사이에 약간의 차이가 있음을 볼 수 있습니다. 입력은 대부분 동일하지만 완전히 같지는 않습니다. 파일의 차이를 살펴보면 어떤 레이어가 잘못되었는지 더 쉽게 찾아낼 수 있습니다.

![download-icon](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/files_difference_debugging.png)

### 한계와 범위

이 기능은 torch 기반 모델에서만 동작합니다. 외부 커널 호출에 크게 의존하는 모델에서도 동작할 수 있지만, 추적에서 일부가 빠질 가능성이 높습니다. 그래도 다른 구현을 모방하려는 Python 구현이라면 중단점을 두고 N번 다시 실행하는 대신 한 번만 추적하면 됩니다.

모델 디버거에 `do_prune_layers=False`를 전달하면 모든 레이어가 `json`으로 출력됩니다. 그렇지 않으면 첫 번째와 마지막 레이어만 표시됩니다. 일부 레이어(보통 크로스 어텐션)가 N개의 레이어 뒤에만 나타날 때 유용합니다.


#### `transformers.model_addition_debugger_context` {#transformers.model_addition_debugger_context}

```python
transformers.model_addition_debugger_context(
    model,
    debug_path: str | None = None,
    do_prune_layers: bool = True,
    use_repr: bool = True,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/model_debugging_utils.py#L393)

#### 모델 추가 디버거 - 모델을 추가하는 사람을 위한 컨텍스트 관리자

이 컨텍스트 관리자는 모델을 추가하는 사람을 위한 고급 사용자용 도구입니다.

모델 순방향 계산 안의 모든 forward 호출을 추적하고 각 입력과 출력의 일부를 중첩된 JSON 파일에 기록합니다. `use_repr=True`(기본값)이면 JSON 파일은 텐서를 `repr()`로 변환한 버전을 문자열 리스트로 기록합니다. `use_repr=False`이면 전체 텐서를 별도의 SafeTensors 파일에 저장하고 JSON 파일에는 그 파일의 상대 경로를 기록합니다.

참고로 이 컨텍스트 관리자는 `torch.no_grad()`를 강제합니다.

#### 사용법

디버깅할 모델에 컨텍스트 관리자를 추가합니다.

```python
import torch

from PIL import Image
from transformers import LlavaProcessor, LlavaForConditionalGeneration, model_addition_debugger_context

torch.random.manual_seed(673)

# load pretrained model and processor
model_id = "llava-hf/llava-1.5-7b-hf"
processor = LlavaProcessor.from_pretrained(model_id)
model = LlavaForConditionalGeneration.from_pretrained(model_id)

# create random image input
random_image = Image.fromarray(torch.randint(0, 256, (224, 224, 3), dtype=torch.uint8).numpy())

# prompt
prompt = "<image>Describe this image."

# process inputs
inputs = processor(text=prompt, images=random_image, return_tensors="pt")

# call forward method (not .generate!)
with model_addition_debugger_context(model, debug_path="Your_debug_path", do_prune_layers=False):
    output = model.forward(**inputs)
```


## 건너뛴 테스트 분석기

### 건너뛴 테스트 검사: 모델 추가자와 메인테이너용

이 작은 유틸리티는 모델 추가자와 메인테이너를 위한 고급 사용자용 도구입니다. `test_modeling_common.py`에 있고 모든 모델 테스터 클래스가 상속하는 테스트 메서드를 모두 나열하고, 저장소를 검사해 얼마나 많은 테스트를 어떤 모델에서 건너뛰고 있는지 측정합니다.

### 만든 이유

모델을 transformers로 이식할 때 테스트는 실패해야 할 때 실패하며, 때로는 `test_modeling_common`이 새 모델의 특이점과 조화를 이룰 수 없는 것처럼 느껴집니다. 하지만 별문제 없어 보이는 건너뛰기를 추가하면서 모든 것을 망가뜨리고 있지 않다고 어떻게 확신할 수 있을까요?

이 유틸리티는 다음을 수행합니다.

- 모든 test_modeling_common 메서드를 검사합니다.
- 메서드를 건너뛴 경우를 찾습니다.
- DataFrame으로 불러오거나 살펴볼 수 있는 요약 json을 반환합니다.

**예를 들어 이 유틸리티를 작성하는 시점에 test_inputs_embeds는 무려 39%의 비율로 건너뛰고 있습니다.**

![download-icon](https://huggingface.co/datasets/huggingface/documentation-images/resolve/f7f671f69b88ce4967e19179172c248958d35742/transformers/tests_skipped_visualisation.png)

### 사용법

건너뛴 테스트 분석기는 두 가지 방법으로 실행할 수 있습니다.

#### 전체 검사(기본값)

`transformers` 저장소의 루트에서 모든 공통 테스트 메서드를 검사하고 결과를 JSON 파일(기본값: `all_tests_scan_result.json`)로 출력합니다.

```bash
python utils/scan_skipped_tests.py --output_dir path/to/output
```

- `--output_dir`(선택 사항): JSON 결과를 저장할 디렉터리입니다. 기본값은 현재 디렉터리입니다.

**출력 예:**

```text
🔬 Parsing 331 model test files once each...
📝 Aggregating 224 tests...
  (224/224) test_update_candidate_strategy_with_matches_1es_3d_is_nonecodet_schedule_fa_kwargs
✅ Scan complete.

📄 JSON saved to /home/pablo/git/transformers/all_tests_scan_result.json

```

그리고 살펴볼 수 있는 `all_tests_scan_result.json` 파일을 생성합니다. JSON은 메서드 이름으로 색인되며, 각 항목은 다음 스키마를 따르고 출처(`common` 또는 `GenerationMixin`)도 나타냅니다.

```json
{
  "<method_name>": {
    "origin": "<test suite>"
    "models_ran": ["<model_name>", ...],
    "models_skipped": ["<model_name>", ...],
    "skipped_proportion": <float>,
    "reasons_skipped": ["<model_name>: <reason>",
      ...
    ]
  },
  ...
}
```

예를 들어 `pandas`로 위와 같이 시각화할 수 있습니다.

```python
df = pd.read_json('all_tests_scan_result.json').T
df.sort_values(by=['skipped_proportion'], ascending=False)

```

### 단일 테스트 메서드 검사하기

`--test_method_name`을 사용하면 특정 테스트 메서드에 집중할 수 있습니다.

```bash
python utils/scan_skipped_tests.py --test_method_name test_inputs_embeds --output_dir path/to/output
```

- `--test_method_name`: 검사할 테스트 메서드의 이름입니다(예: `test_inputs_embeds`).
- `--output_dir`(선택 사항): JSON 결과를 저장할 디렉터리입니다.

**출력 예:**

```bash
$ python utils/scan_skipped_tests.py --test_method_name test_inputs_embeds

🔬 Parsing 331 model test files once each...

== test_inputs_embeds ==

Ran    : 199/323
Skipped : 124/323 (38.4%)
 - aimv2: Aimv2 does not use inputs_embeds
 - align: Inputs_embeds is tested in individual model tests
 - altclip: Inputs_embeds is tested in individual model tests
 - audio_spectrogram_transformer: AST does not use inputs_embeds
 - beit: BEiT does not use inputs_embeds
 - bit: Bit does not use inputs_embeds
 - blip: Blip does not use inputs_embeds
 - blip_2: Inputs_embeds is tested in individual model tests
 - bridgetower:
 - canine: CANINE does not have a get_input_embeddings() method.
 - ...

📄 JSON saved to /home/pablo/git/transformers/scan_test_inputs_embeds.json

```

## 모듈식 모델 감지기

### 코드 유사도 분석기: 모델 추가자용

이 유틸리티는 모델 구현 간의 코드 유사도를 분석해 모듈화할 기회를 찾아냅니다. 임베딩 기반 및 토큰 기반 유사도 지표를 사용해 새 모델링 파일이나 기존 모델링 파일을 라이브러리의 모든 모델과 비교합니다.

### 만든 이유

transformers에 새 모델을 추가할 때, 많은 구성 요소(어텐션 레이어, MLP, 출력 등)가 다른 모델에 이미 비슷한 형태로 존재할 수 있습니다. 모든 것을 처음부터 구현하는 대신, 모델 추가자는 기존 클래스 중 어떤 것이 비슷하고 모듈화를 통해 재사용할 수 있는지 파악할 수 있습니다.

이 도구는 두 가지 유사도 점수를 계산합니다.

- **임베딩 점수**: 의미론적 코드 임베딩(`Qwen/Qwen3-Embedding-4B` 사용)을 사용해 이름이 다르더라도 기능적으로 비슷한 코드를 감지합니다.
- **자카드 점수**: 토큰 집합의 겹침을 측정해 구조적으로 비슷한 코드 패턴을 찾아냅니다.

점수 1.00은 코드가 동일하다는 뜻입니다.

### 사용법

`transformers` 저장소의 루트에서 다음을 실행합니다.

```bash
python utils/modular_model_detector.py --modeling-file path/to/modeling_file.py
```

도구는 미리 빌드된 색인을 허브에서 자동으로 내려받습니다(임베딩 모델을 위한 RAM/VRAM이 필요합니다).

**출력 예:**

```text
Loading checkpoint shards: 100%|████████████████████| 2/2 [00:00<00:00, 33.62it/s]
encoding 21 query definitions with Qwen/Qwen3-Embedding-4B (device=cuda, batch=16, max_length=4096)

stuff.py::Beit3ImageTextMatchingOutput:
embedding:
    blip_2::Blip2ImageTextMatchingModelOutput (0.9994)
    chinese_clip::ChineseCLIPOutput (0.9818)
    owlvit::OwlViTOutput (0.9818)
jaccard:
    owlv2::Owlv2Output (0.9667)
    metaclip_2::MetaClip2Output (0.9667)
    altclip::AltCLIPOutput (0.9667)
intersection:
    blip::BlipOutput
    owlvit::OwlViTOutput

stuff.py::Beit3MLP:
embedding:
    efficientloftr::EfficientLoFTRMLP (0.9718)
    seggpt::SegGptMlp (0.9650)
jaccard:
    chinese_clip::ChineseCLIPTextSelfOutput (0.5294)
    bert::BertSelfOutput (0.5294)
intersection:
```

`intersection` 필드는 두 상위 5개 결과에 모두 나타나는 클래스를 보여 주며, 모듈화 후보로서 신뢰도가 높음을 나타냅니다.

### 사용자 정의 색인 빌드하기

로컬 코드베이스에서 색인을 다시 빌드하려면 다음과 같이 합니다(새 모델을 추가한 뒤나 다른 임베딩 모델을 사용할 때 유용합니다).

```bash
python utils/modular_model_detector.py --build
```

다시 빌드한 색인을 허브 데이터셋에 푸시하려면 다음과 같이 합니다.

```bash
python utils/modular_model_detector.py --build --push-new-index --hub-dataset your-org/your-dataset
```

### 옵션

- `--modeling-file`: 분석할 모델링 파일의 경로
- `--build`: `src/transformers/models/`에 있는 모든 모델링 파일로 코드 유사도 색인을 빌드합니다.
- `--push-new-index`: 빌드한 뒤 색인을 허브 데이터셋에 푸시합니다(`--build` 필요).
- `--hub-dataset`: 색인을 가져오거나 푸시할 허브 데이터셋 저장소 ID(기본값: `hf-internal-testing/transformers_code_embeddings`)

### 한계

이 도구는 임베딩 모델(`Qwen/Qwen3-Embedding-4B`)을 실행할 GPU/CPU 리소스가 필요합니다. 미리 빌드된 색인은 기본적으로 허브에서 내려받으므로 처음 사용할 때 인터넷 연결이 필요합니다.

결과는 코드 유사도에 기반한 제안이므로 모듈화하기 전에 직접 검토해야 합니다. 유사도 점수가 높다고 해서 완벽한 호환성이 보장되지는 않습니다.
