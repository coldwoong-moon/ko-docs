<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/feature_extractors | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 특징 추출기

특징 추출기는 오디오 데이터를 주어진 모델에 맞는 형식으로 전처리합니다. 원시 오디오 신호를 받아 모델에 입력할 수 있는 텐서로 변환합니다. 텐서의 형상은 모델에 따라 다르지만, 특징 추출기가 사용하는 모델에 맞게 오디오 데이터를 올바르게 전처리합니다. 특징 추출기에는 패딩, 잘라내기, 리샘플링 메서드도 있습니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoFeatureExtractor.from_pretrained)를 호출해 Hugging Face [Hub](https://hf.co/models)나 로컬 디렉터리에서 특징 추출기와 전처리기 설정을 불러옵니다. 특징 추출기와 전처리기 설정은 [preprocessor_config.json](https://hf.co/openai/whisper-tiny/blob/main/preprocessor_config.json) 파일에 저장됩니다.

보통 `array`에 저장된 오디오 신호를 특징 추출기에 전달하고 `sampling_rate` 매개변수를 사전 학습된 오디오 모델의 샘플링 속도로 설정합니다. 오디오 데이터의 샘플링 속도가 사전 학습된 오디오 모델이 학습한 데이터의 샘플링 속도와 일치하는 것이 중요합니다.

```py
from transformers import AutoFeatureExtractor

feature_extractor = AutoFeatureExtractor.from_pretrained("facebook/wav2vec2-base")
dataset = load_dataset("PolyAI/minds14", name="en-US", split="train")
processed_sample = feature_extractor(dataset[0]["audio"]["array"], sampling_rate=16000)
processed_sample
{'input_values': [array([ 9.4472744e-05,  3.0777880e-03, -2.8888427e-03, ...,
       -2.8888427e-03,  9.4472744e-05,  9.4472744e-05], dtype=float32)]}
```

특징 추출기는 모델이 바로 사용할 수 있는 입력 `input_values`를 반환합니다.

이 가이드에서는 특징 추출기 클래스와 오디오 데이터를 전처리하는 방법을 안내합니다.

## 특징 추출기 클래스

Transformers의 특징 추출기는 [`FeatureExtractionMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.feature_extraction_utils.FeatureExtractionMixin)을 서브클래싱하는 기본 클래스 [`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)를 상속합니다.

- [`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)는 시퀀스 길이가 고르지 않은 문제를 피하기 위해 시퀀스를 특정 길이로 [`pad`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor.pad)하는 메서드를 제공합니다.
- [`FeatureExtractionMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.feature_extraction_utils.FeatureExtractionMixin)은 특징 추출기를 불러오고 저장하는 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.feature_extraction_utils.FeatureExtractionMixin.from_pretrained)와 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.feature_extraction_utils.FeatureExtractionMixin.save_pretrained)를 제공합니다.

특징 추출기를 불러오는 방법은 [`AutoFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoFeatureExtractor)와 모델별 특징 추출기 클래스, 두 가지입니다.


=== "AutoFeatureExtractor"

    [AutoClass](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto) API는 주어진 모델에 맞는 특징 추출기를 자동으로 불러옵니다.

    [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoFeatureExtractor.from_pretrained)로 특징 추출기를 불러옵니다.

    ```py
    from transformers import AutoFeatureExtractor

    feature_extractor = AutoFeatureExtractor.from_pretrained("openai/whisper-tiny")
    ```

=== "model-specific feature extractor"

    사전 학습된 모든 오디오 모델에는 오디오 데이터를 올바르게 처리하는 특정 특징 추출기가 연결되어 있습니다. 특징 추출기를 불러오면 [preprocessor_config.json](https://hf.co/openai/whisper-tiny/blob/main/preprocessor_config.json)에서 특징 추출기의 설정(특징 크기, 청크 길이 등)을 가져옵니다.

    모델별 클래스에서 특징 추출기를 직접 불러올 수 있습니다.

    ```py
    from transformers import WhisperFeatureExtractor

    feature_extractor = WhisperFeatureExtractor.from_pretrained("openai/whisper-tiny")
    ```


## 전처리

특징 추출기는 특정 형상의 PyTorch 텐서를 입력으로 기대합니다. 정확한 입력 형상은 사용하는 오디오 모델에 따라 다를 수 있습니다.

예를 들어 [Whisper](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/whisper)는 `input_features`가 형상 `(batch_size, feature_size, sequence_length)`의 텐서이기를 기대하지만, [Wav2Vec2](https://hf.co/docs/transformers/model_doc/wav2vec2)는 `input_values`가 형상 `(batch_size, sequence_length)`의 텐서이기를 기대합니다.

특징 추출기는 어떤 오디오 모델을 사용하든 올바른 입력 형상을 생성합니다.

특징 추출기는 오디오 파일의 샘플링 속도(초당 취하는 오디오 신호 값의 수)도 설정합니다. 오디오 데이터의 샘플링 속도는 사전 학습된 모델이 학습한 데이터세트의 샘플링 속도와 일치해야 합니다. 이 값은 보통 모델 카드에 나와 있습니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.feature_extraction_utils.FeatureExtractionMixin.from_pretrained)로 데이터세트와 특징 추출기를 불러옵니다.

```py
from datasets import load_dataset, Audio
from transformers import AutoFeatureExtractor

dataset = load_dataset("PolyAI/minds14", name="en-US", split="train")
feature_extractor = AutoFeatureExtractor.from_pretrained("facebook/wav2vec2-base")
```

데이터세트의 첫 번째 예시를 확인하고, 원시 오디오 신호 `array`가 있는 `audio` 열에 접근합니다.

```py
dataset[0]["audio"]["array"]
array([ 0.        ,  0.00024414, -0.00024414, ..., -0.00024414,
        0.        ,  0.        ])
```

특징 추출기는 `array`를 주어진 오디오 모델이 기대하는 입력 형식으로 전처리합니다. `sampling_rate` 매개변수로 알맞은 샘플링 속도를 설정하세요.

```py
processed_dataset = feature_extractor(dataset[0]["audio"]["array"], sampling_rate=16000)
processed_dataset
{'input_values': [array([ 9.4472744e-05,  3.0777880e-03, -2.8888427e-03, ...,
       -2.8888427e-03,  9.4472744e-05,  9.4472744e-05], dtype=float32)]}
```

### 패딩

Transformers는 배치로 묶을 수 있도록 모든 시퀀스의 길이가 같기를 기대하므로 오디오 시퀀스의 길이가 다르면 문제가 됩니다. 길이가 고르지 않은 시퀀스는 배치로 묶을 수 없습니다.

```py
dataset[0]["audio"]["array"].shape
(86699,)

dataset[1]["audio"]["array"].shape
(53248,)
```

패딩은 모든 시퀀스의 길이가 같아지도록 특수 *패딩 토큰*을 추가합니다. 특징 추출기는 `array`에 무음으로 해석되는 `0`을 추가해 패딩합니다. 배치에서 가장 긴 시퀀스 길이에 맞춰 패딩하려면 `padding=True`로 설정합니다.

```py
def preprocess_function(examples):
    audio_arrays = [x["array"] for x in examples["audio"]]
    inputs = feature_extractor(
        audio_arrays,
        sampling_rate=16000,
        padding=True,
    )
    return inputs

processed_dataset = preprocess_function(dataset[:5])
processed_dataset["input_values"][0].shape
(86699,)

processed_dataset["input_values"][1].shape
(86699,)
```

### 잘라내기

모델은 특정 길이까지의 시퀀스만 처리할 수 있으며, 이를 넘으면 비정상 종료됩니다.

잘라내기는 시퀀스가 최대 길이를 초과하지 않도록 남는 토큰을 제거하는 전략입니다. 시퀀스를 `max_length` 매개변수의 길이로 자르려면 `truncation=True`로 설정합니다.

```py
def preprocess_function(examples):
    audio_arrays = [x["array"] for x in examples["audio"]]
    inputs = feature_extractor(
        audio_arrays,
        sampling_rate=16000,
        max_length=50000,
        truncation=True,
    )
    return inputs

processed_dataset = preprocess_function(dataset[:5])
processed_dataset["input_values"][0].shape
(50000,)

processed_dataset["input_values"][1].shape
(50000,)
```

### 리샘플링

[Datasets](https://hf.co/docs/datasets/index) 라이브러리로 오디오 모델이 기대하는 샘플링 속도에 맞게 오디오 데이터를 리샘플링할 수도 있습니다. 이 방법은 오디오 데이터를 불러올 때 즉석에서 리샘플링하므로 전체 데이터세트를 제자리에서 리샘플링하는 것보다 빠를 수 있습니다.

지금까지 다룬 오디오 데이터세트의 샘플링 속도는 8kHz이고 사전 학습된 모델은 16kHz를 기대합니다.

```py
dataset[0]["audio"]
{'path': '/root/.cache/huggingface/datasets/downloads/extracted/f507fdca7f475d961f5bb7093bcc9d544f16f8cab8608e772a2ed4fbeb4d6f50/en-US~JOINT_ACCOUNT/602ba55abb1e6d0fbce92065.wav',
 'array': array([ 0.        ,  0.00024414, -0.00024414, ..., -0.00024414,
         0.        ,  0.        ]),
 'sampling_rate': 8000}
```

`audio` 열에 `cast_column`을 호출해 샘플링 속도를 16kHz로 업샘플링합니다.

```py
dataset = dataset.cast_column("audio", Audio(sampling_rate=16000))
```

이제 데이터세트 샘플을 불러오면 16kHz로 리샘플링됩니다.

```py
dataset[0]["audio"]
{'path': '/root/.cache/huggingface/datasets/downloads/extracted/f507fdca7f475d961f5bb7093bcc9d544f16f8cab8608e772a2ed4fbeb4d6f50/en-US~JOINT_ACCOUNT/602ba55abb1e6d0fbce92065.wav',
 'array': array([ 1.70562416e-05,  2.18727451e-04,  2.28099874e-04, ...,
         3.43842403e-05, -5.96364771e-06, -1.76846661e-05]),
 'sampling_rate': 16000}
```
