<!-- 원문: https://www.sbert.net/docs/input_formats.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 입력 형식

이 문서는 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer), [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder), [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder), [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델의 입력 형식을 설명합니다. 지원하는 모달리티는 불러온 모델에 따라 다릅니다.

[`model.modalities`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel.modalities)로 지원하는 모달리티를 나열하고, [`model.supports("image")`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel.supports)로 특정 모달리티를 확인합니다. 그 모달리티의 어떤 표현을 받는지는 입력 모듈과 프로세서가 결정합니다.

임베딩 모델에서 `encode()`, `encode_query()`, `encode_document()`는 모델이 지원하는 모달리티에 대해 같은 입력 형식을 받습니다.

!!! tip

    사용할 모달리티의 의존성을 설치하세요. 예: `pip install -U "sentence-transformers[image]"`. 오디오와 비디오 의존성은 [설치](installation.md)를 참고하세요.

## 입력 표현

| 입력 | 허용되는 형태 |
| --- | --- |
| [텍스트](#text) | 문자열 |
| [이미지](#images) | PIL 이미지, 경로, URL, 배열 |
| [오디오](#audio) | 경로, URL, 배열, 메타데이터 래퍼, 디코더 |
| [비디오](#video) | 경로, URL, 프레임 배열, 메타데이터 래퍼, 디코더 |
| [채팅 메시지](#chat-messages) | 메시지 딕셔너리의 리스트 |
| [결합된 모달리티](#combining-modalities) | 딕셔너리 |

## 텍스트

텍스트는 문자열로 전달합니다.

```python
embeddings = model.encode([
    "The weather is lovely today.",
    "It's so sunny outside!",
])
```

검색에서는 `encode_query()`와 `encode_document()`를 사용해 모델의 쿼리 설정과 문서 설정을 적용합니다.

```python
query_embedding = model.encode_query("What is the weather like?")
document_embedding = model.encode_document("It is sunny today.")
```

멀티모달 모델은 확장자로 미디어 경로와 URL을 인식할 수 있습니다. 문자열을 명시적으로 텍스트로 처리하려면 `"text"` 딕셔너리로 감쌉니다.

```python
embedding = model.encode({"text": "photo.jpg"})
```

## 이미지

로컬 이미지 경로를 문자열로 전달하거나 이미지 URL을 사용합니다.

```python
document_embeddings = model.encode_document([
    "photo.jpg",
    "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg",
])
```

이미 메모리에 있는 이미지는 PIL 이미지나 NumPy/PyTorch 배열을 사용합니다. 배열의 형상은 `(H, W, C)` 또는 `(C, H, W)`일 수 있습니다. 크기 조정과 정규화는 프로세서가 처리합니다.

```python
import numpy as np
import torch
from PIL import Image

image = Image.open("photo.jpg").convert("RGB")
query_embedding = model.encode_query(image)

pixels = np.array(image)
embedding = model.encode(pixels)

pixels_tensor = torch.from_numpy(pixels).permute(2, 0, 1)
embedding = model.encode(pixels_tensor)
```

경로를 자동으로 감지하려면 로컬 파일이 존재해야 합니다. URL에 인식 가능한 확장자가 없으면 `model.encode({"image": image_url})`로 모달리티를 명시적으로 지정하세요.

## 오디오

모델의 프로세서가 디코딩을 지원하면 로컬 오디오 경로나 URL을 전달합니다.

```python
document_embeddings = model.encode_document([
    "speech.wav",
    "https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/1.flac",
])
```

직접 오디오를 디코딩할 수도 있으며, 파형을 기대하는 프로세서에는 이 방법이 필요합니다. 프로세서가 기대하는 샘플링 레이트를 사용하세요. 다음 예제는 오디오를 불러와 16 kHz로 리샘플링합니다.

```python
from transformers.audio_utils import load_audio

waveform = load_audio("speech.wav", sampling_rate=16000)
audio = {"array": waveform, "sampling_rate": 16000}
embedding = model.encode(audio)
```

모노 파형의 형상은 `(num_samples,)`입니다. NumPy 배열과 PyTorch 텐서 모두 이렇게 `"array"`와 `"sampling_rate"`로 전달할 수 있습니다. 또는 파형을 직접 전달하고 `processing_kwargs`로 샘플링 레이트를 설정합니다.

```python
query_embedding = model.encode_query(
    waveform,
    processing_kwargs={"audio": {"sampling_rate": 16000}},
)
```

임베딩 호출에서 `sampling_rate`는 제공한 파형을 설명할 뿐 리샘플링하지는 않습니다. 같은 배치의 오디오 래퍼는 샘플링 레이트가 같아야 합니다.

필요한 샘플링 레이트로 디코딩하도록 선택적으로 설정한 `torchcodec.AudioDecoder`를 전달할 수도 있습니다.

```python
from torchcodec.decoders import AudioDecoder

audio = AudioDecoder("speech.wav", sample_rate=16000)
embedding = model.encode(audio)
```

## 비디오

로컬 비디오 경로나 URL을 전달합니다. 예를 들어 [example-documents](https://huggingface.co/datasets/sentence-transformers/example-documents)의 이 클립을 사용할 수 있습니다. 디코딩, 샘플링, 타이밍 메타데이터는 프로세서가 처리합니다.

```python
embeddings = model.encode([
    "clip_a.mp4",
    "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/mapo_tofu.mp4",
])
```

미리 샘플링한 프레임이라면 각 비디오에 메타데이터를 붙이고 추가 샘플링을 비활성화합니다. 아래의 `frames_a`와 `frames_b`에는 각각 샘플링된 프레임이 3개와 2개 들어 있습니다. 형상이 `(num_frames, C, H, W)` 또는 `(num_frames, H, W, C)`인 NumPy/PyTorch 배열을 사용할 수 있습니다. 또는 PIL 이미지, NumPy 프레임 배열, PyTorch 프레임 텐서의 리스트나 튜플을 사용합니다.

```python
videos = [
    {
        "array": frames_a,
        "video_metadata": {
            "fps": 15, "total_num_frames": 15, "frames_indices": [0, 5, 10],
        },
    },
    {
        "array": frames_b,
        "video_metadata": {
            "fps": 10, "total_num_frames": 10, "frames_indices": [0, 5],
        },
    },
]
embeddings = model.encode_document(
    videos, processing_kwargs={"video": {"do_sample_frames": False}},
)
```

`fps`와 `total_num_frames`는 샘플링하기 전의 원본 비디오를 설명합니다. `frames_indices`에는 제공한 프레임의 0부터 시작하는 원본 인덱스가 배열 순서대로 들어 있습니다. Qwen3-VL 같은 모델은 인덱스와 프레임 레이트로 타임스탬프를 결정합니다.

타이밍 메타데이터가 없으면 `"video_metadata"`를 `None`으로 설정해 프로세서의 기본값을 사용합니다. 이 기본값으로는 원본 프레임 레이트나 샘플링된 프레임의 인덱스를 복원할 수 없습니다.

```python
embeddings = model.encode_document(
    [{"array": frames_a, "video_metadata": None}, {"array": frames_b, "video_metadata": None}],
    processing_kwargs={"video": {"do_sample_frames": False}},
)
```

위의 두 예제 모두 비디오마다 하나씩 임베딩 2개를 생성합니다. 두 비디오를 하나의 임베딩으로 결합하려면, 각 비디오의 프레임과 메타데이터가 이미 들어 있는 첫 번째 예제의 `videos` 리스트를 `"video"` 키 아래에 다시 사용하세요. 이렇게 하려면 여러 비디오를 지원하는 구조화된 채팅 템플릿이 있는 모델이 필요합니다.

```python
embedding = model.encode(
    {"text": "Compare these clips", "video": videos},
    processing_kwargs={"video": {"do_sample_frames": False}},
)
```

`"video"` 아래의 리스트나 튜플은 모든 항목이 PIL 이미지, 3차원 NumPy/PyTorch 프레임, 이미지 경로/URL 같은 이미지로 인식되면 한 비디오의 프레임을 나타냅니다. 그렇지 않으면 별개의 비디오들을 나타내며, 각 비디오에 자체 메타데이터 래퍼를 둘 수 있습니다. 타이밍 메타데이터를 붙이거나, 경로/URL이 이미지로 인식되지 않는 프레임을 명시적으로 나타내려면 `{"array": frames, "video_metadata": metadata}` 래퍼를 사용하세요.

`torchcodec.VideoDecoder` 객체를 전달할 수도 있습니다.

```python
from torchcodec.decoders import VideoDecoder

video = VideoDecoder("clip_a.mp4")
query_embedding = model.encode_query(video)
```

## 채팅 메시지

`"message"` 모달리티를 지원하는 임베딩 모델에서는 채팅 메시지로 한 입력에 여러 콘텐츠 항목과 턴을 담을 수 있습니다. 대부분의 채팅 템플릿은 `"content"`를 표현하는 방식이 다른 두 형식 중 하나를 사용합니다.

**평면 콘텐츠**는 텍스트 전용 모델이 흔히 사용하며, 텍스트를 `"content"`에 직접 넣습니다.

```python
messages = [
    {"role": "user", "content": "A bright, spacious room with large windows."},
]
embedding = model.encode(messages)
```

**구조화된 콘텐츠**는 멀티모달 모델이 흔히 사용하며, 유형이 지정된 항목의 리스트를 `"content"`에 넣습니다. 예를 들어 텍스트를 여러 이미지와 결합할 수 있습니다.

```python
messages = [
    {
        "role": "user",
        "content": [
            {"type": "text", "text": "Two views of the same room"},
            {"type": "image", "image": image_a},
            {"type": "image", "image": image_b},
        ],
    },
]
embedding = model.encode(messages)
```

모델의 채팅 템플릿이 지원하는 형식을 사용하세요. 두 예제 모두 `messages`는 하나의 대화이며 임베딩 하나를 생성합니다.

채팅 템플릿이 있는 Cross Encoder 모델에서는 `predict()`에 전달한 각 쿼리/문서 쌍을 템플릿 적용 전에 `"query"` 역할과 `"document"` 역할의 메시지로 변환합니다. `rank()`는 쿼리와 문서들로 이 쌍을 구성합니다.

## 모달리티 결합

`"text"`, `"image"`, `"audio"`, `"video"` 키를 가진 딕셔너리로 콘텐츠를 하나의 입력에 결합합니다. 모달리티의 튜플을 사용해 모델이 그 조합을 지원하는지 확인하세요.

```python
print(model.supports(("image", "text")))
# True

embeddings = model.encode([
    {"text": "A cat on a sofa", "image": image_a},
    {"text": "A dog in a park", "image": image_b},
])
```

이 코드는 각각 텍스트와 이미지를 함께 표현하는 임베딩 2개를 생성합니다. 텍스트와 이미지를 별도의 리스트 항목으로 전달하면, 모델이 혼합 모달리티 배치를 지원하는 경우 각각의 임베딩을 따로 생성합니다.

```python
embeddings = model.encode(["A cat on a sofa", image_a])
```

구조화된 채팅 템플릿이 있는 모델에서는 모달리티 값이 항목의 리스트나 튜플일 수도 있습니다. 이 항목들은 하나의 입력에 함께 남습니다. 예를 들어 다음 코드는 설명 4개와 이미지 2개로 임베딩 하나를 생성합니다.

```python
embedding = model.encode({
    "text": ["19 inch monitor", "Black finish", "HDMI input", "Adjustable stand"],
    "image": [image_a, image_b],
})
```

각 텍스트와 이미지는 같은 메시지 안에서 별도의 콘텐츠 항목이 됩니다. 콘텐츠는 각 입력의 딕셔너리 키 순서와 각 컬렉션 안의 순서를 따르므로, 이 예제에서는 텍스트 4개가 이미지 2개보다 앞에 놓입니다. 모델과 프로세서가 한 입력에 여러 미디어 항목을 지원해야 합니다.

비디오 컬렉션과 프레임 메타데이터는 [비디오](#video)를 참고하세요. 문자열 2개가 들어 있는 텍스트 전용 입력은 [단일 입력, 배치, 쌍](#single-inputs-batches-and-pairs)에서 설명하는 쌍 동작을 유지합니다.

!!! note

    혼합 모달리티 배치를 사용하려면 각 입력 모달리티와, 서로 다른 입력 유형을 함께 처리하는 데 쓰이는 `"message"`를 지원해야 합니다. 텍스트 입력과 이미지 입력이 따로 들어 있는 배치의 예는 다음과 같습니다.

    ```python
    can_mix = all(model.supports(modality) for modality in ("text", "image", "message"))
    ```

    한 입력 안에서 텍스트와 이미지를 결합할 수 있다고 해서 혼합 모달리티 배치까지 반드시 지원하는 것은 아닙니다. 모달리티 조합을 확인하는 방법은 [`model.supports()`](https://www.sbert.net/docs/package_reference/base/model.html#sentence_transformers.base.model.BaseModel.supports)를 참고하세요.

## 처리 옵션

[`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 입력 모듈을 사용하는 모델에서는 모달리티별로 묶은 `processing_kwargs`로 호출별 처리 옵션을 지정합니다. 이는 모델을 불러올 때 프로세서 초기화를 설정하는 `processor_kwargs`와 다릅니다.

```python
embeddings = model.encode(
    ["A sentence", "Another sentence"],
    processing_kwargs={"text": {"max_length": 128, "truncation": True}},
)
```

이 옵션은 호출 전체에 적용됩니다. 비디오 예제처럼 각 비디오의 메타데이터를 프레임과 함께 `{"array": frames, "video_metadata": metadata}`로 전달하면, 입력을 정렬하고 배치로 묶을 때도 메타데이터가 올바른 비디오와 함께 유지됩니다. 지원하는 옵션 그룹은 [`Transformer.preprocess`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer.preprocess)를 참고하세요.

## 단일 입력, 배치, 쌍

임베딩 모델에서 `encode()`, `encode_query()`, `encode_document()`는 단일 입력이나 입력의 리스트를 받습니다. 이미지를 사용한 예는 다음과 같습니다.

```python
embedding = model.encode(image_a)
embeddings = model.encode([image_a, image_b])
```

문자열 2개로 된 리스트나 튜플이 들어 있는 텍스트 전용 입력은 쿼리/문서 쌍으로 해석됩니다. 예를 들어 `model.encode({"text": ["query", "document"]})`는 텍스트 쌍 하나를 임베딩하고, `model.encode(["query", "document"])`는 별개의 텍스트 2개를 임베딩합니다.

Cross Encoder 모델에서 `predict()`는 쌍의 점수를 매기고 `rank()`는 문서 리스트에 대한 쿼리의 점수를 매깁니다. 여기서 `reranker`는 텍스트와 이미지를 지원하는 Cross Encoder입니다.

```python
scores = reranker.predict([("A cat", image_a), ("A dog", image_b)])
rankings = reranker.rank("A cat", [image_a, image_b])
```

채팅 템플릿이 있는 CrossEncoder 모델에서는 쿼리 메시지가 문서 메시지보다 앞에 옵니다. 각 메시지 안에서 콘텐츠는 사용자의 딕셔너리 키 순서와 각 컬렉션 안의 순서를 따릅니다.

Cross Encoder 모델은 체크포인트가 해당 모달리티를 지원하면 오디오나 비디오 입력의 점수를 매길 수 있습니다. 그러나 쌍은 현재 `{"array": ..., "sampling_rate": ...}`나 `{"array": ..., "video_metadata": ...}` 형태, TorchCodec 디코더 객체를 지원하지 않습니다. 이 제한은 `predict()`, `rank()`, Cross Encoder 학습에 적용됩니다. 이런 형태는 임베딩 호출과 임베딩 모델 학습용 데이터세트 열에서는 지원됩니다.

학습 데이터세트에서 입력 열의 각 셀은 모델 입력 하나를 나타냅니다. 여러 모달리티에서 임베딩 하나를 얻으려면 그 셀에 `{"text": caption, "image": image}` 같은 멀티모달 딕셔너리를 넣으세요. 앵커와 포지티브처럼 손실 함수에 필요한 입력은 별도의 열로 유지하세요. [데이터세트 개요](sentence_transformer/dataset_overview.md)를 참고하세요.
