<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/add_audio_processing_components | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 오디오 처리 구성 요소 추가하기

오디오 모델에는 [`AutoFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoFeatureExtractor) 진입점을 통해 접근할 수 있는 특징 추출기가 필요합니다.

!!! note

    모델과 설정 단계는 먼저 [모듈식](modular_transformers.md) 가이드를 따르세요.


## 특징 추출기

모델이 원시 오디오나 오디오에서 파생된 특징을 소비하면 특징 추출기를 추가하세요.

모델 디렉터리에 `feature_extraction_<model_name>.py`를 만드세요. 새 클래스가 공통 패딩, 잘라내기, 저장, 불러오기 동작을 갖도록 [`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)를 상속하세요.

```py
from ...feature_extraction_sequence_utils import SequenceFeatureExtractor


class MyModelFeatureExtractor(SequenceFeatureExtractor):
    model_input_names = ["input_features", "attention_mask"]

    def __init__(self, feature_size=80, sampling_rate=16000, padding_value=0.0, **kwargs):
        super().__init__(feature_size=feature_size, sampling_rate=sampling_rate, padding_value=padding_value, **kwargs)

    def __call__(self, raw_speech, sampling_rate=None, **kwargs):
        if sampling_rate is not None and sampling_rate != self.sampling_rate:
            raise ValueError(f"`sampling_rate` must be {self.sampling_rate}, but got {sampling_rate}.")

        # Convert raw_speech to model features here.
        ...
```

생성자는 작고 직렬화할 수 있게 유지하세요. 전처리를 재현하는 데 필요한 모든 값을 인스턴스 어트리뷰트로 저장하고, 열린 파일, 디바이스, 디코딩된 오디오 배열 같은 런타임 전용 값은 저장하지 마세요.

`__call__` 메서드는 사용자가 `sampling_rate`를 전달하면 입력 샘플링 레이트를 검증해야 합니다. 입력 레이트가 모델이 기대하는 레이트와 다르면 아무 알림 없이 리샘플링하지 말고 오류를 발생시키세요.

변환 스크립트에서 특징 추출기를 인스턴스화하고 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.feature_extraction_utils.FeatureExtractionMixin.save_pretrained)를 호출해 체크포인트와 함께 저장하세요. 전처리 설정 파일을 직접 만들거나 편집하지 마세요.

!!! tip

    참고 구현은 [`Gemma4AudioFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gemma4#transformers.Gemma4AudioFeatureExtractor)를 살펴보세요.


## 클래스 등록하기

파일 맨 아래의 `__all__`에 새 클래스를 추가한 다음, 다음 명령으로 `__init__.py`를 다시 생성하세요.

```bash
python utils/check_inits.py --fix_and_overwrite
```

[`AutoFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoFeatureExtractor)가 불러올 수 있도록 새 클래스를 모델 설정에 매핑하세요. 주변 항목의 패턴을 따라 `src/transformers/models/auto/feature_extraction_auto.py`의 `FEATURE_EXTRACTOR_MAPPING_NAMES`에 항목을 추가하세요. 그다음 [`AutoFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoFeatureExtractor)의 `FEATURE_EXTRACTOR_MAPPING_NAMES`에 모델 유형이 있는지 확인하세요.

- [`AutoFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoFeatureExtractor)는 `FEATURE_EXTRACTOR_MAPPING_NAMES`

## 테스트

모델 테스트 디렉터리에 각 오디오 처리 구성 요소의 테스트를 추가하세요. 특징 추출기 테스트는 보통 `tests/models/<model_name>/test_feature_extraction_<model_name>.py`에 있습니다.

[`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)를 상속하는 특징 추출기라면 `SequenceFeatureExtractionTestMixin`을 상속하세요. 이 믹스인은 저장과 불러오기 동작, 패딩, 잘라내기, 텐서 변환, 공통 특징 추출기 프로퍼티를 다룹니다. 믹스인이 특징 추출기를 인스턴스화하고 짧은 더미 오디오 입력을 만들 수 있도록 `prepare_feat_extract_dict()`와 `prepare_inputs_for_common()`이 있는 테스터 객체를 제공하세요.

```py
from ...test_sequence_feature_extraction_common import SequenceFeatureExtractionTestMixin

class MyModelFeatureExtractionTest(SequenceFeatureExtractionTestMixin, unittest.TestCase):
    feature_extraction_class = MyModelFeatureExtractor

    def setUp(self):
        self.feat_extract_tester = MyModelFeatureExtractionTester(self)
```

믹스인이 알지 못하는 모델별 동작에는 집중된 테스트를 추가하세요. 오디오 특징 추출기라면 보통 `__call__`이 반환하는 특징 형상을 확인하고, 잘못된 `sampling_rate`가 오류를 발생시키는지 검증하고, 사용자 지정 정규화나 특징 계산을 확인하는 것을 뜻합니다.

모델에 특징 추출기를 감싸는 [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin)도 있다면 `tests/models/<model_name>/test_processing_<model_name>.py`를 추가하고 `ProcessorTesterMixin`을 상속하세요. `processor_class`를 설정하고, 인수 없이 생성할 수 없는 구성 요소에 대해 `_setup_<component>()` 클래스 메서드를 재정의하세요. `_setup_test_attributes()`를 사용해 공통 프로세서 테스트가 쓰는 자리표시자 토큰을 노출하세요.

```py
from ...test_processing_common import ProcessorTesterMixin

class MyModelProcessorTest(ProcessorTesterMixin, unittest.TestCase):
    processor_class = MyModelProcessor

    @classmethod
    def _setup_feature_extractor(cls):
        return cls._get_component_class_from_processor("feature_extractor")(sampling_rate=16000)

    @classmethod
    def _setup_test_attributes(cls, processor):
        cls.audio_token = getattr(processor, "audio_token", "")
```

## 다음 단계

- `@auto_docstring`으로 일관된 독스트링을 자동 생성하려면 [독스트링 자동 생성](auto_docstring.md) 가이드를 읽어 보세요.
- 사용자에게 제공되는 전처리 동작은 [특징 추출기](feature_extractors.md) 가이드를 읽어 보세요.
