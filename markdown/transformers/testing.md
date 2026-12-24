<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/testing | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 테스트 작성하기

Transformers 테스트 스위트는 믹스인 기반 아키텍처를 사용해 최소한의 코드로 100개가 넘는 테스트를 자동 생성합니다. 모델별 코드를 조금만 작성하면 믹스인이 저장/불러오기, 생성, 파이프라인, 학습, 텐서 병렬 처리를 처리합니다.

다음 명령으로 모델의 테스트를 실행하세요.

```bash
# run your model's tests
pytest tests/models/mymodel/test_modeling_mymodel.py -v

# run a specific test
pytest tests/models/mymodel/test_modeling_mymodel.py::MyModelTest::test_model

# run tests matching a keyword pattern (useful to run all integration tests)
pytest tests/models/mymodel/ -k integration -v

# include slow integration tests
RUN_SLOW=1 pytest tests/models/mymodel/ -v
```

Hugging Face CI는 모든 풀 리퀘스트에서 `@slow`가 없는 모델 테스트를 실행하고, 느린 테스트는 매일 밤 일정에 따라 실행합니다(CI가 검증하는 내용은 [풀 리퀘스트 검사](pr_checks.md) 참고).

## 로컬에서 모델 통합 계약 실행하기

MIC는 작은 픽스처를 사용해 게시된 모델 사용 경로를 리뷰된 기준값과 대조해 검사합니다.
러너(`transformers-mic`)와 `hf-doc-builder`는 `testing` extra에 포함되어 있습니다. Transformers 체크아웃에서 다음을 실행하세요.

```bash
python -m pip install -e ".[testing]"
```

그다음 실행하세요.

```bash
make run-mic MODEL=bert  # only the contracts for this model directory under src/transformers/models/
make run-mic MODEL=Wav2Vec2  # a model name works too (case and punctuation are ignored)
make run-mic MODEL=qwen+    # every matching model directory: + stands for any characters
make run-mic             # contracts affected by local changes
make run-mic ALL=1       # all fixtures in the fleet
make run-mic BASE=main   # use a different Git comparison base
make run-mic FLEET=control  # the control fleet instead of the default prototypes fleet
make run-mic ALL=1 JOBS=8   # number of runner processes working in parallel (default: cores / 4, up to 4)
```

이 명령은 현재 체크아웃의 소스와 `tests/contracts.lock`에 있는 플릿 리비전을 사용합니다.
기본적으로 프로토타입 플릿을 실행하며, `FLEET=control`은 더 작은 제어 플릿을 선택합니다.
CI와 마찬가지로 프로토타입 플릿은 `bfloat16`으로, 제어 플릿은 `default`와 `bfloat16` 모두로 검사합니다.
필요에 따라 고정된 계약, 픽스처, 기준값을 다운로드하고 로컬에서 실행한 다음,
픽스처마다 한 줄과 요약을 출력합니다. 실패한 픽스처가 하나라도 있으면 명령이 실패합니다.
계약은 여러 병렬 러너 프로세스로 나뉩니다(`JOBS`, 기본값은 최대 4, 하나씩 실행하려면 `JOBS=1`).
각 러너는 기준값을 기록할 때 사용한 스레드 수인 `OMP_NUM_THREADS=4`를 사용하므로(재정의하려면 `OMP_NUM_THREADS`
설정) 스레드 수 때문에 CI와의 차이가 더 생기지는 않습니다.
`make run-mic`은 `mic` 검사기(`python utils/checkers.py mic`)의 래퍼입니다. 네트워크 접근과 모델 런타임이 필요하므로 선택 사항이며
`make check-repo`나 CI에 포함되지 않습니다. 계약을 만들거나 게시하지 않습니다.
모델별 런타임 의존성과 사용 중인 플랫폼의 리뷰된 기준값이 필요합니다.
픽스처가 통과했다고 해서 전체 체크포인트가 검증되는 것은 아닙니다.

기본적으로 변경된 파일은 `origin/main`과의 병합 기준점과 작업 트리 사이의 diff에
추적되지 않는 파일을 더한 것입니다. 브랜치 커밋, 스테이징되었거나 스테이징되지 않은
변경 사항, 이름 변경의 양쪽 경로가 포함됩니다. 깨끗한 체크아웃에는 실행할 것이 없습니다.
변경 사항이 모든 계약을 선택하면(예: `setup.py`, 공유 코드, `tests/contracts.lock`의 플릿 고정값)
아무것도 실행되지 않습니다. 명령이 이유를 알려 주며, `MODEL=<name>` 또는 `ALL=1`을 선택하면 됩니다.

MIC는 픽스처 설정(중첩된 모델 포함), 아키텍처, 토크나이저/프로세서 클래스에서
모델 의존성을 도출합니다. 모델 디렉터리의 변경은 일치하는 계약을 선택합니다. 공유
Transformers 코드, Auto 클래스, 의존성 선언, 플릿 고정값의 변경은 모든 계약을
선택합니다. 문서와 일반적인 테스트 전용 변경은 아무것도 선택하지
않습니다. 러너는 선택 결과와 이유를 출력합니다. 일치하는 계약이 없다는 것은 모델 검사에 성공했다는 뜻이 아니라
검사 범위에 들지 않았다는 뜻입니다. 선택은 완전한 Python 의존성 그래프가 아니라 휴리스틱입니다.
간접 의존성이 포함되는지 확실하지 않으면 `ALL=1`을 사용하세요.

`MODEL=bert`는 범위가 더 좁습니다. 픽스처의 `config.json`에 `models/bert`에 정의된
`model_type`이 있는 계약만 실행합니다. BERT를 포함하기만 하는 복합 모델은 실행되지 않습니다.
이를 포함하려면 기본값인 변경된 파일 선택(또는 `ALL=1`)을 사용하세요.

PR이 의도적으로 모델의 출력을 변경한다면 [모델 통합 계약](pr_checks.md#model-integration-contracts)을 참고해 기준값을 업데이트하세요.

## 기본 테스트 클래스 고르기

세 가지 기본 클래스가 가장 일반적인 모델 계열을 다룹니다. 모델의 모달리티에 맞는 것을 고르세요.

| 기본 클래스 | 용도 | 믹스인 |
|---|---|---|
| `CausalLMModelTest` | 인과적 언어 모델 | `ModelTesterMixin`, `GenerationTesterMixin`, `PipelineTesterMixin`, `TrainingTesterMixin`, `TensorParallelTesterMixin` |
| `VLMModelTest` | 비전-언어 모델 | `ModelTesterMixin`, `GenerationTesterMixin`, `PipelineTesterMixin` |
| `ALMModelTest` | 오디오-언어 모델 | `ModelTesterMixin`, `GenerationTesterMixin`, `PipelineTesterMixin` |

`VLMModelTest`와 `ALMModelTest`는 공통 부모 `MultiModalModelTest`를 공유합니다. 이 부모는 하위 설정을 복합 최상위 설정 안에 중첩하고, 원시 모달리티 특징(오디오 또는 비전)과 함께 `input_ids`에 모달리티 자리표시자 토큰을 배치합니다. `CausalLMModelTest`는 멀티모달 부모를 사용하지 않습니다. 공유되는 세 믹스인을 기반으로 하고, 학습과 텐서 병렬 처리를 다루기 위해 `TrainingTesterMixin`과 `TensorParallelTesterMixin`을 추가합니다.

세 가지 중 어느 것에도 맞지 않는 아키텍처(인코더 전용, 인코더-디코더 등)라면 아래에서 설명하는 [두 클래스 패턴](#modeltester-and-modeltest)과 [테스트 믹스인](#test-mixins)으로 테스트 인프라를 직접 만드세요.

## CausalLMModelTest

`CausalLMModelTest`는 인과적 언어 모델을 테스트할 때 권장되는 기본 클래스입니다. 다섯 가지 [테스트 믹스인](#test-mixins)을 상속하며 저장/불러오기, 생성, 파이프라인, 학습, 텐서 병렬 처리에 대한 테스트를 자동 생성합니다.

```py
import unittest

from transformers.testing_utils import require_torch
from transformers import is_torch_available

from ...causal_lm_tester import CausalLMModelTest, CausalLMModelTester

if is_torch_available():
    from transformers import MyModel


class MyModelTester(CausalLMModelTester):
    if is_torch_available():
        base_model_class = MyModel


@require_torch
class MyModelTest(CausalLMModelTest, unittest.TestCase):
    model_tester_class = MyModelTester
```

이 두 클래스는 `MyModel`과 모든 헤드 클래스(`MyModelForCausalLM`, `MyModelForSequenceClassification` 등)를 전부 테스트합니다. 실제 예제는 [tests/models/llama/test_modeling_llama.py](https://github.com/huggingface/transformers/blob/main/tests/models/llama/test_modeling_llama.py)를 참고하세요.

`CausalLMModelTester`에는 `base_model_class`만 필요합니다. 테스터는 `Model` 접미사를 제거해 기본 이름을 얻은 다음(`LlamaModel`은 `Llama`가 됨), `Config`나 `ForCausalLM` 같은 접미사를 붙여 관련 클래스를 찾습니다. 모듈에 클래스가 없으면 어트리뷰트는 `None`으로 남고 테스터는 해당 테스트를 건너뜁니다.

### CausalLMTester의 기본값 재정의하기

모델이 표준 명명 방식을 따르지 않거나 동작을 사용자 지정해야 한다면 테스터나 테스트 클래스의 어트리뷰트를 재정의하세요.

```py
class MyModelTester(CausalLMModelTester):
    if is_torch_available():
        base_model_class = MyModel
        # override if the class name doesn't follow the convention
        causal_lm_class = MyCustomCausalLM


@require_torch
class MyModelTest(CausalLMModelTest, unittest.TestCase):
    model_tester_class = MyModelTester
    # disable embedding resize tests
    test_resize_embeddings = False
```

테스터에 사용자 지정 생성자 매개변수가 필요한 모델이라면 `__init__`을 재정의하고, 추가 어트리뷰트를 설정하기 전에 `super().__init__(parent=parent)`를 호출하세요. 실제 예제는 [tests/models/youtu/test_modeling_youtu.py](https://github.com/huggingface/transformers/blob/main/tests/models/youtu/test_modeling_youtu.py)를 참고하세요.

```py
class YoutuModelTester(CausalLMModelTester):
    if is_torch_available():
        base_model_class = YoutuModel

    def __init__(self, parent, kv_lora_rank=16, q_lora_rank=32):
        super().__init__(parent=parent)
        self.kv_lora_rank = kv_lora_rank
        self.q_lora_rank = q_lora_rank
```

## VLMModelTest

`VLMModelTest`는 비전-언어 모델의 기본 클래스입니다. 세 가지 믹스인(`ModelTesterMixin`, `GenerationTesterMixin`, `PipelineTesterMixin`)을 상속하고, 여러 하위 모델을 처리하기 위해 `_is_composite = True`를 설정합니다.

```py
import unittest

from transformers.testing_utils import require_torch
from transformers import is_torch_available

from ...vlm_tester import VLMModelTest, VLMModelTester

if is_torch_available():
    from transformers import (
        MyVLMConfig,
        MyVLMModel,
        MyVLMTextConfig,
        MyVLMVisionConfig,
        MyVLMForConditionalGeneration,
    )


class MyVLMTester(VLMModelTester):
    if is_torch_available():
        base_model_class = MyVLMModel
        config_class = MyVLMConfig
        text_config_class = MyVLMTextConfig
        vision_config_class = MyVLMVisionConfig
        conditional_generation_class = MyVLMForConditionalGeneration


@require_torch
class MyVLMTest(VLMModelTest, unittest.TestCase):
    model_tester_class = MyVLMTester
```

### VLMModelTester의 기본값 재정의하기

VLM에 사용자 지정 비전 매개변수나 기본값이 아닌 설정 값이 필요하면 `__init__`을 재정의하세요. `super().__init__(parent, **kwargs)`를 호출하기 전에 `setdefault`로 기본값을 설정하세요. 아래 예제는 [tests/models/qianfan_ocr/test_modeling_qianfan_ocr.py](https://github.com/huggingface/transformers/blob/main/tests/models/qianfan_ocr/test_modeling_qianfan_ocr.py)에 있는 처음 몇 가지 기본값을 보여 줍니다.

```py
class QianfanOCRVisionText2TextModelTester(VLMModelTester):
    base_model_class = QianfanOCRModel
    config_class = QianfanOCRConfig
    text_config_class = Qwen3Config
    vision_config_class = QianfanOCRVisionConfig
    conditional_generation_class = QianfanOCRForConditionalGeneration

    def __init__(self, parent, **kwargs):
        kwargs.setdefault("image_token_id", 1)
        kwargs.setdefault("image_size", 32)
        kwargs.setdefault("patch_size", 4)
        kwargs.setdefault("num_channels", 3)
        # ... more defaults
        super().__init__(parent, **kwargs)
```

VLM 테스트는 몇 가지 점에서 `CausalLMModelTest`와 다릅니다.

- 테스터에 `config_class`, `text_config_class`, `vision_config_class`, `conditional_generation_class`를 설정해야 합니다.
- `VLMModelTest`에는 `TrainingTesterMixin`이나 `TensorParallelTesterMixin`이 포함되지 않습니다.
- 테스터의 `__init__`은 `**kwargs`와 `setdefault()`를 통해 비전 매개변수(`image_size`, `patch_size`, `num_channels`, `num_image_tokens`)를 받습니다.
- 최상위 설정이 텍스트 모델 설정이 아니라 복합 설정이므로 `ConfigTester`는 `has_text_modality=False`를 사용합니다.

## ALMModelTest

`ALMModelTest`는 Qwen2Audio, AudioFlamingo3, GraniteSpeech 같은 오디오-언어 모델(ALM)의 기본 클래스입니다. 같은 `MultiModalModelTest` 부모와 헤드 클래스 자동 탐색을 사용해 VLM 패턴을 그대로 따릅니다. 비전 쪽 장치는 오디오 특징, 오디오 하위 설정, 오디오 토큰 배치 전략으로 바뀝니다.

```py
class MyALMTester(ALMModelTester):
    config_class = MyALMConfig
    text_config_class = MyALMTextConfig
    audio_config_class = MyALMAudioConfig
    conditional_generation_class = MyALMForConditionalGeneration
    audio_mask_key = "feature_attention_mask"


class MyALMTest(ALMModelTest, unittest.TestCase):
    model_tester_class = MyALMTester
```

### ALMModelTester의 기본값 재정의하기

테스터의 `__init__`은 ALM 전용 기본값(`feat_seq_length=128`, `num_mel_bins=80`, `audio_token_id=0`)을 설정합니다. `super().__init__(parent, **kwargs)`를 호출하기 전에 `setdefault`로 재정의하세요.

두 클래스 어트리뷰트는 모델이 이름을 짓는 방식을 테스터에 알려 줍니다.

- `audio_mask_key`: 모델이 오디오 마스크에 기대하는 kwarg 이름(`"feature_attention_mask"`, `"input_features_mask"` 등)입니다. 모델이 별도의 오디오 마스크를 소비하지 않으면 `None`으로 두세요.
- `audio_config_key`: 최상위 설정이 오디오 하위 설정을 중첩할 때 사용하는 어트리뷰트 이름입니다. 기본값은 `"audio_config"`이지만 GraniteSpeech 같은 모델은 `"encoder_config"`를 사용합니다.

```py
class Qwen2AudioModelTester(ALMModelTester):
    def __init__(self, parent, **kwargs):
        kwargs.setdefault("feat_seq_length", 60)
        kwargs.setdefault("max_source_positions", kwargs["feat_seq_length"] // 2)
        super().__init__(parent, **kwargs)
```

`ALMModelTester`에서는 훅 하나, `get_audio_embeds_mask(audio_mask)`를 재정의해야 하며, 사용자 지정을 위한 선택적 훅이 몇 가지 더 있습니다.

- `get_audio_embeds_mask(audio_mask)`: 인코더의 다운샘플링 후 오디오 임베딩 위치의 배치별 마스크를 반환합니다. 테스터는 행별 합계를 사용해 `input_ids`에 삽입할 `audio_token_id` 자리표시자 수를 결정하므로, 개수가 인코더가 내보내는 것과 일치해야 합니다.
- `create_audio_features()`: 오디오 특징 텐서를 반환합니다. 기본 형상은 `[batch_size, num_mel_bins, feat_seq_length]`입니다. GraniteSpeech처럼 모델이 시간 우선 특징(`[batch_size, feat_seq_length, num_mel_bins]`)을 기대하면 재정의하세요.
- `create_audio_mask()`: 오디오 수준 어텐션 마스크를 반환합니다. 기본값은 배치의 행마다 무작위의 연속된 유효 영역을 만듭니다. 테스트가 두 번의 `prepare_config_and_inputs_for_common()` 호출을 서로 비교하거나, 오디오 인코더가 null이 아닌 마스크를 거부하는 백엔드로 디스패치하면 결정적인 전체 길이 마스크로 재정의하세요.
- `place_audio_tokens(input_ids, config, num_audio_tokens)`: 오디오 자리표시자 토큰을 `BOS` 뒤에 연속으로 배치합니다. 모델에 다른 레이아웃이 필요할 때만 재정의하세요.
- `get_audio_feature_key()`: 오디오 특징의 입력 딕셔너리 키를 반환합니다(기본값은 `"input_features"`).

상속한 멀티모달 테스트 외에 `ALMModelTest`는 `test_mismatching_num_audio_tokens`를 추가합니다. 이 테스트는 오디오 특징 수가 `input_ids`의 오디오 자리표시자 토큰 수와 일치하지 않을 때 모델이 명확한 `ValueError`를 발생시키는지 단언하고, 오디오 세그먼트가 여러 개인 프롬프트가 여전히 성공적으로 순전파되는지 검증합니다.

## 다른 아키텍처의 테스트 작성하기

인코더 전용, 인코더-디코더, 오디오 또는 그 밖의 비표준 아키텍처라면 아래에서 설명하는 두 클래스 패턴과 테스트 믹스인으로 테스트 인프라를 직접 만드세요.

### ModelTester와 ModelTest

모든 모델 테스트 파일은 같은 구조를 따릅니다.

1. `ModelTester`(일반 클래스)는 테스트용 작은 설정과 더미 입력을 만들며, 모델에 특화된 작은 회귀 테스트도 담을 수 있습니다.
2. `ModelTest`(`unittest.TestCase` + 믹스인)는 자동 생성된 테스트를 상속하고 모든 모델 변형에 대해 실행합니다.

`ModelTest`는 테스터의 `prepare_config_and_inputs_for_common()`을 호출해 `(config, inputs_dict)` 튜플을 얻습니다. 모든 믹스인은 테스트 데이터를 `prepare_config_and_inputs_for_common()`에 의존합니다.

### 테스트 믹스인

모델에 필요한 믹스인을 고르세요.

| 믹스인 | 소스 파일 | 테스트하는 내용 |
|---|---|---|
| `ModelTesterMixin` | `tests/test_modeling_common.py` | 저장/불러오기, 그레이디언트 체크포인팅, forward 시그니처, 공통 어트리뷰트 |
| `GenerationTesterMixin` | `tests/generation/test_utils.py` | 탐욕적, 샘플링, 빔 탐색, 보조 디코딩 |
| `PipelineTesterMixin` | `tests/test_pipeline_mixin.py` | 파이프라인 작업마다 테스트 하나 |
| `TrainingTesterMixin` | `tests/test_training_mixin.py` | 작은 배치에 대한 과적합 |
| `TensorParallelTesterMixin` | `tests/test_tensor_parallel_mixin.py` | 분산 텐서 병렬 처리 |

### 모델 테스트 작성하기

완전히 동작하는 예제는 [tests/models/modernbert/test_modeling_modernbert.py](https://github.com/huggingface/transformers/blob/main/tests/models/modernbert/test_modeling_modernbert.py)를 참고하세요. 주요 단계는 아래에 요약되어 있습니다.

1. `ModelTester` 클래스는 작은 설정과 더미 입력을 만듭니다. CPU에서 몇 초 안에 테스트가 끝나도록 차원을 작게 유지하세요. 아래의 세 가지 텐서 헬퍼로 입력을 만드세요.

    - `ids_tensor(shape, vocab_size)`: `[0, vocab_size)` 범위의 무작위 정수 텐서입니다. `input_ids`, `token_type_ids`, 레이블 텐서에 사용하세요.
    - `random_attention_mask(shape)`: 첫 번째 토큰이 항상 1인 이진 텐서(0과 1)입니다. `attention_mask`에 사용하세요.
    - `floats_tensor(shape, scale=1.0)`: 무작위 실수 텐서입니다. `pixel_values`나 `inputs_embeds` 같은 연속적인 입력에 사용하세요.

     테스터는 `get_config()`, `prepare_config_and_inputs()`, `prepare_config_and_inputs_for_common()`을 구현해야 합니다. 작업 헤드(기본 모델, 시퀀스 분류, 토큰 분류 등)마다 `create_and_check_*` 메서드를 추가하세요.

2. 모델에 필요한 믹스인을 상속하고, `all_model_classes`와 `pipeline_model_mapping`을 설정하고, `setUp()`을 정의하세요. 테스터의 `create_and_check_*` 메서드에 위임하는 `test_*` 메서드를 작성하세요.

3. 작업 헤드마다 모델을 인스턴스화하고, 순전파를 실행하고, 출력 형상을 단언하는 `create_and_check_*` 메서드를 테스터에 추가하세요. 그다음 테스트 클래스에 대응하는 `test_*` 메서드를 추가하세요.

### 파일 구성

테스트 파일은 아래에 표시된 구조에 따라 `tests/models/mymodel/`에 있습니다.

```text
tests/models/mymodel/
├── __init__.py
├── test_modeling_mymodel.py            # model tests (required)
├── test_tokenization_mymodel.py        # tokenizer tests (if custom tokenizer)
├── test_image_processing_mymodel.py    # image processor tests (if vision model)
├── test_feature_extraction_mymodel.py  # feature extractor tests (if audio/speech model)
└── test_processing_mymodel.py          # processor tests (if multimodal)
```

토크나이저 테스트도 같은 패턴을 따릅니다. `tests/test_tokenization_common.py`의 `TokenizerTesterMixin`을 상속하고 어트리뷰트 몇 개를 설정하면 자동 생성된 테스트를 얻습니다. 예제는 [tests/models/llama/test_tokenization_llama.py](https://github.com/huggingface/transformers/blob/main/tests/models/llama/test_tokenization_llama.py)를 참고하세요.

## 설정 테스트

`ConfigTester`는 설정 클래스가 직렬화, 저장/불러오기, 표준 프로퍼티를 올바르게 처리하는지 검증합니다. `CausalLMModelTest`와 `VLMModelTest`에는 설정 테스트가 자동으로 포함됩니다. `ModelTester`와 `ModelTest`를 사용하는 일반 경로에서는 `setUp()`에서 설정 테스터를 직접 정의하세요.

```py
from tests.test_configuration_common import ConfigTester

def setUp(self):
    self.config_tester = ConfigTester(self, config_class=MyModelConfig, hidden_size=32)

def test_config(self):
    self.config_tester.run_common_tests()
```

`run_common_tests()`는 여러 가지 검사를 실행합니다.

- `hidden_size`, `num_attention_heads`, `num_hidden_layers` 같은 공통 프로퍼티(`has_text_modality=True`이면 `vocab_size`도)가 있는지 검사합니다.
- `to_json_string()`과 `to_json_file()`로 JSON 직렬화를 테스트합니다.
- `save_pretrained()`와 `from_pretrained()`를 왕복합니다.
- `id2label`과 `label2id`의 일관성을 확인합니다.
- 기본 초기화를 검증하기 위해 인수 없이 설정을 만듭니다.
- `output_hidden_states` 같은 공통 kwargs를 설정하고 올바르게 저장되는지 확인합니다.

`vocab_size`가 없는 비전 전용 모델에는 `has_text_modality=False`를 전달하고, 설정 기본값을 재정의하려면 추가 `**kwargs`를 전달하세요.

```py
self.config_tester = ConfigTester(
    self, config_class=MyVisionConfig, has_text_modality=False, hidden_size=64
)
```

## 통합 테스트와 작은 모델

믹스인 테스트는 무작위 가중치를 사용한 작은 설정으로 모델 동작을 빠르게 검증합니다. 통합 테스트는 실제 사전 학습된 가중치로 추론을 실행해 출력의 정확성을 검증합니다. Hub의 작은 모델은 빠른 CI에 적합할 만큼 작지만 실제 체크포인트와 같은 구조입니다.

### 통합 테스트 작성하기

통합 테스트는 별도의 테스트 클래스에 두고, `@slow`로 표시하고, `MemoryCleanupMixin`을 믹스인하세요. 각 테스트는 실제 가중치를 다운로드하고, 추론을 실행하고, 출력을 기댓값과 대조합니다. 이 믹스인은 각 테스트가 차지한 메모리를 해제하고 `torch.no_grad()` 아래에서 테스트 메서드를 실행합니다. 하는 일과 사용하지 않는 방법은 [테스트 사이에 메모리 해제하기](#releasing-memory-between-tests)를 참고하세요.

```py
import unittest

import torch
from transformers import AutoTokenizer
from transformers.testing_utils import require_torch, slow, torch_device

from ...test_memory_cleanup_mixin import MemoryCleanupMixin

class MyModelIntegrationTest(MemoryCleanupMixin, unittest.TestCase):
    @slow
    @require_torch
    def test_inference(self):
        model = MyModelForCausalLM.from_pretrained("myorg/mymodel-base").to(torch_device)
        tokenizer = AutoTokenizer.from_pretrained("myorg/mymodel-base")
        inputs = tokenizer("Hello, world", return_tensors="pt").to(torch_device)

        outputs = model(**inputs)

        # check against expected values
        expected_slice = torch.tensor([[-0.1234, 0.5678, -0.9012]])
        torch.testing.assert_close(outputs.logits[0, :1, :3], expected_slice, atol=1e-4, rtol=1e-4)
```

가중치를 다운로드하거나, 큰 데이터세트를 불러오거나, 몇 초 넘게 걸리는 테스트는 모두 `@slow`로 표시하세요. [풀 리퀘스트 CI](pr_checks.md)는 느린 테스트를 건너뛰지만 매일 밤 일정에서는 실행합니다.

#### 테스트 사이에 메모리 해제하기

통합 테스트는 실제 체크포인트를 불러오므로, 모델에 대한 참조를 유지하는 테스트는 그 뒤에 실행되는 것을 OOM으로 만들 수 있습니다. `tests/test_memory_cleanup_mixin.py`에 있는 `MemoryCleanupMixin`이 클래스 전체에 대해 이를 처리합니다.

- 잔여물이 이어지지 않도록 모든 테스트 전후에 `cleanup(torch_device, gc_collect=True)`를 실행합니다.
- 테스트가 `self`에 추가한 어트리뷰트(`@cached_property` 캐시 포함)와 클래스에 추가한 어트리뷰트(예: `setUpClass`의 `cls.model = ...`)를 삭제합니다. Pytest는 세션 동안 테스트 인스턴스를 살려 두므로, `gc.collect()`는 그 참조가 여전히 붙들고 있는 객체를 해제할 수 없습니다.
- 순전파가 활성화를 유지하지 않도록 `torch.no_grad()` 아래에서 테스트 메서드를 실행합니다.

학습하거나 `backward()`를 호출하는 클래스는 `run_under_no_grad = False`로 설정합니다. 둘을 섞은 클래스는 대신 개별 테스트 메서드에 `@with_grad`나 `@with_no_grad`를 붙입니다.

클래스 본문에서 할당한 어트리뷰트는 유지되고 나중에 추가된 것은 모두 삭제됩니다. `setUp`을 재정의한다면 `super().setUp()`을 호출하세요. 믹스인은 거기서 인스턴스 어트리뷰트의 스냅샷을 만들며, 호출하지 않으면 오류가 발생합니다.

!!! tip

    자동으로 제거되는 임시 디렉터리도 필요한 테스트를 위해 `MemoryCleanupTestCase`는 믹스인을 `TestCasePlus`와 결합합니다.


메모리가 누수되는 테스트를 찾으려면 `TRANSFORMERS_TEST_MEMORY_LEAK_MIB`를 MiB 단위의 허용량으로 설정하세요. 디바이스에 그보다 많은 할당을 남기는 테스트는 최대 사용량과 함께 보고됩니다. 경고 대신 실패하게 하려면 `TRANSFORMERS_TEST_MEMORY_LEAK_MODE=error`를 추가하세요. 이 검사는 기본적으로 꺼져 있으며, 잔여물을 찾을 때 켜야 합니다. 믹스인의 일반적인 정리 과정은 이미 `gc.collect`를 실행하므로, 누수를 재현하면서 살펴보려는 할당이 지워질 수 있습니다.

#### 생성 통합 테스트

출력이 실행과 하드웨어에 관계없이 결정적이도록 생성 테스트에서는 `do_sample=False`를 사용하세요. 전문가 혼합 모델에서는 안정적인 전문가 디스패치 경로를 강제하기 위해 생성 전에 `model.set_experts_implementation("eager")`도 호출하세요. 그러지 않으면 라우터의 작은 수치 차이로 토큰을 처리하는 전문가가 뒤바뀌어 출력이 달라질 수 있습니다.

```py
@slow
@require_torch
def test_generate(self):
    model = MyModelForCausalLM.from_pretrained("myorg/mymodel-base").to(torch_device)
    tokenizer = AutoTokenizer.from_pretrained("myorg/mymodel-base")
    inputs = tokenizer("Hello, world", return_tensors="pt").to(torch_device)

    # model.set_experts_implementation("eager")  # uncomment for MoE models
    generated_ids = model.generate(**inputs, max_new_tokens=20, do_sample=False)
    output = tokenizer.batch_decode(generated_ids, skip_special_tokens=True)
    self.assertEqual(output, ["Hello, world! This is the expected continuation..."])
```

#### 하드웨어별 기댓값

Transformers CI는 NVIDIA A10에서 느린 테스트를 실행합니다. 수치 결과는 GPU 세대에 따라 조금씩 다를 수 있으므로, 통합 테스트는 [Expectations](https://github.com/huggingface/transformers/blob/main/src/transformers/testing_utils.py#L3247) 클래스를 사용해 디바이스별 기댓값을 등록합니다. `Expectations`는 `(device_type, (major, minor))` SM 키를 기준으로 현재 하드웨어에 가장 잘 맞는 것을 고르고, 일치하는 것이 없으면 기본값으로 폴백합니다.

로컬 SM 버전(예: A10은 `(8, 6)`, H100은 `(9, 0)`)을 출력하려면 `torch.cuda.get_device_capability()`를 실행하세요.

```py
from transformers.testing_utils import Expectations

expected_texts = Expectations(
    {
        ("cuda", (8, 6)): ["Hello, world! This is the A10 continuation..."],
        ("cuda", (9, 0)): ["Hello, world! This is the H100 continuation..."],
    }
).get_expectation()

self.assertEqual(output, expected_texts)
```

### 작은 모델 만들기

무작위 가중치를 사용한 작은 모델은 Hub의 [hf-internal-testing](https://huggingface.co/hf-internal-testing) 조직에 있습니다. 파이프라인 테스트는 Hub에 호스팅된 체크포인트가 필요하지만 출력 품질은 상관없을 때 작은 모델에 의존합니다. 빠른 스모크 테스트도 큰 체크포인트를 다운로드하지 않고 순전파 형상을 검증하기 위해 작은 모델을 불러옵니다.

통합 테스트에서 작은 모델은 최후의 수단입니다. 사용할 수 있는 가장 작은 체크포인트가 약 24GB의 VRAM을 넘을 때만 사용하세요. 실제 수치 회귀를 잡아내려면 가능한 한 원래의 사전 학습된 가중치를 사용하세요.

`utils/create_dummy_models.py` 스크립트는 `ModelTester.get_config()`에서 작은 모델을 생성합니다. 이 스크립트는 테스터에서 작은 하이퍼파라미터를 추출하고, 무작위 가중치로 모델을 만들고, 결과를 Hub에 업로드합니다.

로컬에서 작은 모델을 생성하세요.

```bash
python utils/create_dummy_models.py output_dir -m your_model_type
```

Hub에 업로드하세요.

```bash
python utils/create_dummy_models.py output_dir -m your_model_type --upload --organization hf-internal-testing
```

각 모델은 `hf-internal-testing/tiny-random-{ModelClassName}`이라는 이름을 사용하며 `tests/utils/tiny_model_summary.json`에 기록됩니다. CI 워크플로(`.github/workflows/check_tiny_models.yml`)가 매일 작은 모델을 다시 생성합니다.

## 테스트 대상 제어하기

`ModelTesterMixin`의 불리언 플래그는 자동 생성된 테스트를 켜고 끕니다. 특정 검사를 활성화하거나 비활성화하려면 테스트 클래스에서 해당 플래그를 재정의하세요.

```py
class MyModelTest(CausalLMModelTest, unittest.TestCase):
    model_tester_class = MyModelTester
    test_resize_embeddings = False
    test_all_params_have_gradient = False  # when not all parameters are activated in every forward pass
```

| 플래그 | 기본값 | 제어하는 내용 |
|---|---|---|
| `test_resize_embeddings` | `True` | 임베딩 레이어 크기 조정 |
| `test_resize_position_embeddings` | `False` | 위치 임베딩 크기 조정 |
| `test_mismatched_shapes` | `True` | 일치하지 않는 입력/출력 형상 처리 |
| `test_missing_keys` | `True` | 불러올 때 누락된 키 경고 |
| `test_torch_exportable` | `True` | `torch.export` 호환성 |
| `test_all_params_have_gradient` | `True` | 모든 매개변수가 그레이디언트를 받음(MoE 전문가처럼 순전파마다 모든 매개변수가 활성화되지 않으면 `False`로 설정) |
| `is_encoder_decoder` | `False` | 인코더-디코더 전용 테스트 |
| `has_attentions` | `True` | 어텐션 출력 테스트 |
| `_is_composite` | `False` | 복합/멀티모달 모델 처리 |
| `model_split_percents` | `[0.5, 0.7, 0.9]` | 모델 병렬 처리 테스트의 분할 비율 |

## 다음 단계

- 테스트 선택, 픽스처, 로깅 등에 관한 자세한 내용은 [pytest](https://docs.pytest.org/en/latest/getting-started.html) 문서를 살펴보세요.
