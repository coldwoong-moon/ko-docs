<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 비디오 프로세서

**비디오 프로세서**는 비디오 모델의 입력 특징을 준비하고 모델의 출력을 후처리하는 유틸리티입니다. 크기 조정, 정규화, PyTorch로의 변환 같은 변환을 제공합니다. 변환과 함께 `VideoProcessor` 클래스는 로컬 경로나 URL의 비디오 디코딩([`torchcodec`](https://pypi.org/project/torchcodec/) 필요)과 모델별 전략에 따른 프레임 샘플링도 처리합니다.

비디오 프로세서는 비전 대규모 언어 모델(VLM)이 이미지와 다른 별도의 인수 집합으로 비디오를 처리할 수 있게 하여 이미지 프로세서의 기능을 확장합니다. 원시 비디오 데이터와 모델 사이의 다리 역할을 하며, 입력 특징이 VLM에 최적화되도록 보장합니다.

비디오 프로세서 설정은 `video_preprocessor_config.json`에 저장됩니다. 오래된 체크포인트는 `preprocessor_config.json`에 저장하고 있을 수 있습니다. 다시 불러올 때 사용자 정의 백엔드를 등록하는 방법은 [저장하고 다시 불러오기](#save-and-reload)를 참고하세요.

## 사용 예제

다음은 [`llava-hf/llava-onevision-qwen2-0.5b-ov-hf`](https://huggingface.co/llava-hf/llava-onevision-qwen2-0.5b-ov-hf) 모델의 비디오 프로세서를 불러오는 예제입니다.

```python
from transformers import AutoVideoProcessor

processor = AutoVideoProcessor.from_pretrained("llava-hf/llava-onevision-qwen2-0.5b-ov-hf")
```

전처리는 입력 텐서의 장치에서 실행되며, 다른 입력의 경우 CPU에서 실행됩니다. 전처리하기 전에 비디오를 다른 장치로 옮기려면 `device`를 설정하세요. 이 설정은 백엔드를 변경하지 않습니다. 가속기를 사용할 때는 `torch.compile`로 torchvision 전처리를 컴파일할 수도 있습니다.

```python
import torch
from transformers.video_utils import load_video
from transformers import AutoVideoProcessor

device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else "cpu"

video = load_video("video.mp4")
processor = AutoVideoProcessor.from_pretrained("llava-hf/llava-onevision-qwen2-0.5b-ov-hf", device=device)
processor = torch.compile(processor)
processed_video = processor(video, return_tensors="pt")
```

## 비디오 프로세서 백엔드

내장 비디오 프로세서는 배치 단위의 크기 조정, 재조정, 정규화에 [torchvision](https://pytorch.org/vision/stable/index.html)을 사용합니다. 사용하려면 PyTorch와 torchvision을 설치하세요. 이미지 프로세서와 달리 내장 비디오 프로세서는 PIL 백엔드를 제공하지 않습니다.

[`AutoVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoVideoProcessor)는 기본적으로 `torchvision` 백엔드를 선택합니다. 명시적으로 요청할 수도 있으며, 불러온 프로세서의 `backend` 어트리뷰트를 확인할 수 있습니다.

```python
from transformers import AutoVideoProcessor

model_id = "llava-hf/llava-onevision-qwen2-0.5b-ov-hf"
video_processor = AutoVideoProcessor.from_pretrained(model_id, backend="torchvision")
print(video_processor.backend)
# torchvision
```

`backend` 인수는 비디오 디코더가 아니라 전처리 구현을 선택합니다. 디코딩과 프레임 샘플링은 [샘플링 동작](#sampling-behavior)을 참고하세요.

### 사용자 정의 백엔드

[`BaseVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.BaseVideoProcessor)는 torchvision 기반 전처리를 제공합니다. torchvision을 사용하지 않는 구현을 만들려면 [`VideoProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.VideoProcessorMixin)의 서브클래스를 만들고, 모델이 기대하는 입력을 담은 [`BatchFeature`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.BatchFeature)를 반환하도록 `preprocess`를 재정의하면 됩니다.

사용자 정의 클래스는 [`AutoVideoProcessor.register`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoVideoProcessor.register)로 등록하고, `video_processor_classes`를 사용해 백엔드 이름을 클래스에 매핑합니다. 아래 예제는 LLaVA-OneVision 체크포인트에 필요한 전처리를 갖춘 `NewCustomVideoProcessor`가 정의되어 있다고 가정합니다.

```python
from transformers import LlavaOnevisionConfig

AutoVideoProcessor.register(
    LlavaOnevisionConfig,
    video_processor_classes={"custom": NewCustomVideoProcessor},
    exist_ok=True,
)
custom_processor = AutoVideoProcessor.from_pretrained(model_id, backend="custom")
```

`LlavaOnevisionConfig`는 이미 등록되어 있으므로 `exist_ok=True`를 사용합니다. 제공한 항목은 백엔드 매핑에 병합됩니다. 이름이 일치하는 항목은 대체되고, `torchvision`처럼 제공하지 않은 항목은 유지됩니다.

### 저장하고 다시 불러오기

[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.VideoProcessorMixin.save_pretrained)는 전처리 설정을 저장하며, [`AutoVideoProcessor.register`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoVideoProcessor.register)로 추가한 백엔드 매핑은 저장하지 않습니다. 같은 Python 프로세스에서는 `backend="custom"`으로 저장된 프로세서를 다시 불러오세요.

```python
custom_processor.save_pretrained("./saved-video-processor")
custom_processor = AutoVideoProcessor.from_pretrained("./saved-video-processor", backend="custom")
```

사용자 정의 등록은 현재 Python 프로세스에 적용됩니다. 새 프로세스에서는 불러오기 전에 사용자 정의 클래스를 정의하거나 임포트하고 다시 등록하세요.

## 샘플링 동작

비디오 프로세서는 주어진 모델에 가장 적합한 기법으로 비디오 프레임을 샘플링할 수도 있습니다. 샘플링 동작은 `do_sample_frames` 인수로 제어하며, `num_frames`나 `fps`(비디오를 샘플링할 속도) 같은 모델별 매개변수로 설정할 수 있습니다. 입력 비디오가 로컬 경로나 URL(`str`)로 주어지면 프로세서가 자동으로 디코딩합니다. 샘플링된 프레임 인덱스, 원래 크기, 길이, fps 등 디코딩된 비디오의 메타데이터를 얻으려면 프로세서에 `return_metadata=True`를 전달하세요.

!!! warning

    - `num_frames`를 지정해도 출력에 정확히 그 수만큼의 프레임이 포함된다고 보장되지는 않습니다. 모델에 따라 샘플러가 최소 또는 최대 프레임 제한을 적용할 수 있습니다.

    - 기본 디코더는 [`torchcodec`](https://pypi.org/project/torchcodec/)이며, 설치되어 있어야 합니다.


```python
import torch
from transformers import AutoVideoProcessor

device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else "cpu"

processor = AutoVideoProcessor.from_pretrained("llava-hf/llava-onevision-qwen2-0.5b-ov-hf", device=device)
processed_video_inputs = processor(videos=["video_path.mp4"], return_metadata=True, do_sample_frames=True, return_tensors="pt")
video_metadata = processed_video_inputs["video_metadata"]

# See how many frames the original video had and what was the original FPS
print(video_metadata.total_num_frames, video_metadata.fps)
```

이미 디코딩된 비디오 배열을 전달하면서도 모델별 프레임 샘플링을 활성화하려면 video_metadata를 제공하는 것을 강력히 권장합니다. 그러면 샘플러가 원래 비디오의 길이와 FPS를 알 수 있습니다. 메타데이터는 `VideoMetadata` 객체나 일반 딕셔너리로 전달할 수 있습니다.

```python
import torch
from transformers import AutoVideoProcessor
from transformers.video_utils import VideoMetadata

device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else "cpu"

processor = AutoVideoProcessor.from_pretrained("llava-hf/llava-onevision-qwen2-0.5b-ov-hf", device=device)
decoded_video = torch.randint(0, 255, size=(100, 3, 1280, 1280)) # short video of 100 frames
video_metadata = VideoMetadata(
    total_num_frames=100,
    fps=24,
    duration=4.1, # in seconds
)
processed_video_inputs = processor(videos=[decoded_video], video_metadata=video_metadata, do_sample_frames=True, num_frames=10, return_tensors="pt")
print(processed_video_inputs.pixel_values_videos.shape)
[10, 3, 384, 384]
```

## VideoProcessorMixin


### `transformers.video_processing_utils.VideoProcessorMixin` {#transformers.video_processing_utils.VideoProcessorMixin}

```python
class transformers.video_processing_utils.VideoProcessorMixin(
    **kwargs: Unpack[VideosKwargs],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L76)

#### `from_pretrained` {#transformers.video_processing_utils.VideoProcessorMixin.from_pretrained}

```python
from_pretrained(
    pretrained_model_name_or_path: str | os.PathLike,
    cache_dir: str | os.PathLike | None = None,
    force_download: bool = False,
    local_files_only: bool = False,
    token: str | bool | None = None,
    revision: str = 'main',
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L139)

비디오 프로세서에서 `VideoProcessorBase` 유형의 인스턴스를 생성합니다.

**매개변수:**

- **`pretrained_model_name_or_path`** (`str` 또는 `os.PathLike`):

    다음 중 하나일 수 있습니다.

    - 문자열: huggingface.co의 모델 저장소에 호스팅된 사전 학습된 비디오의 *모델 id*.
    - `save_pretrained` 메서드로 저장한 비디오 프로세서 파일이 들어 있는 *디렉터리* 경로. 예: `./my_model_directory/`.
    - 저장된 비디오 프로세서 JSON *파일*의 경로. 예: `./my_model_directory/video_preprocessor_config.json`.

- **`cache_dir`** (`str` 또는 `os.PathLike`, *선택*):

    표준 캐시를 사용하지 않을 경우, 내려받은 사전 학습된 모델의 비디오 프로세서를 캐시할 디렉터리 경로입니다.

- **`force_download`** (`bool`, *선택*, 기본값 `False`):

    비디오 프로세서 파일을 강제로 (다시) 내려받아 캐시된 버전이 있으면 덮어쓸지 여부입니다.

- **`proxies`** (`dict[str, str]`, *선택*):

    프로토콜 또는 엔드포인트별로 사용할 프록시 서버의 딕셔너리입니다. 예: `{'http': 'foo.bar:3128', 'http://hostname': 'foo.bar:4012'}.` 프록시는 요청마다 사용됩니다.

- **`token`** (`str` 또는 `bool`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`이거나 지정하지 않으면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*, 기본값 `"main"`):

    사용할 특정 모델 버전입니다. 브랜치 이름, 태그 이름 또는 커밋 id일 수 있습니다. huggingface.co에서는 모델과 기타 아티팩트를 git 기반 시스템으로 저장하므로 `revision`은 git이 허용하는 어떤 식별자든 될 수 있습니다.

    !!! tip

        허브에 올린 풀 리퀘스트를 테스트하려면 `revision="refs/pr/<pr_number>"`를 전달하면 됩니다.


- **`return_unused_kwargs`** (`bool`, *선택*, 기본값 `False`):

    `False`이면 이 함수는 최종 비디오 프로세서 객체만 반환합니다. `True`이면 `Tuple(video_processor, unused_kwargs)`를 반환합니다. 여기서 *unused_kwargs*는 키가 비디오 프로세서 어트리뷰트가 아닌 키/값 쌍, 즉 `kwargs` 중 `video_processor`를 업데이트하는 데 사용되지 않아 무시되는 부분으로 이루어진 딕셔너리입니다.

- **`subfolder`** (`str`, *선택*, 기본값 `""`):

    관련 파일이 huggingface.co 모델 저장소의 하위 폴더에 있는 경우 여기에 폴더 이름을 지정할 수 있습니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    kwargs에서 키가 비디오 프로세서 어트리뷰트인 값은 불러온 값을 재정의하는 데 사용됩니다. 키가 비디오 프로세서 어트리뷰트가 *아닌* 키/값 쌍의 동작은 `return_unused_kwargs` 키워드 매개변수로 제어합니다.

**반환값:**

`ImagVideoProcessorBase` 유형의 비디오 프로세서.

**예제:**

```python
# We can't instantiate directly the base class *VideoProcessorBase* so let's show the examples on a
# derived class: *LlavaOnevisionVideoProcessor*
video_processor = LlavaOnevisionVideoProcessor.from_pretrained(
    "llava-hf/llava-onevision-qwen2-0.5b-ov-hf"
)  # Download video_processing_config from huggingface.co and cache.
video_processor = LlavaOnevisionVideoProcessor.from_pretrained(
    "./test/saved_model/"
)  # E.g. video processor (or model) was saved using *save_pretrained('./test/saved_model/')*
video_processor = LlavaOnevisionVideoProcessor.from_pretrained("./test/saved_model/video_preprocessor_config.json")
video_processor = LlavaOnevisionVideoProcessor.from_pretrained(
    "llava-hf/llava-onevision-qwen2-0.5b-ov-hf", do_normalize=False, foo=False
)
assert video_processor.do_normalize is False
video_processor, unused_kwargs = LlavaOnevisionVideoProcessor.from_pretrained(
    "llava-hf/llava-onevision-qwen2-0.5b-ov-hf", do_normalize=False, foo=False, return_unused_kwargs=True
)
assert video_processor.do_normalize is False
assert unused_kwargs == {"foo": False}
```

#### `save_pretrained` {#transformers.video_processing_utils.VideoProcessorMixin.save_pretrained}

```python
save_pretrained(save_directory: str | os.PathLike, push_to_hub: bool = False, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L244)

비디오 프로세서 객체를 `save_directory` 디렉터리에 저장해 `from_pretrained` 클래스 메서드로 다시 불러올 수 있게 합니다.

**매개변수:**

- **`save_directory`** (`str` 또는 `os.PathLike`):

    비디오 프로세서 JSON 파일을 저장할 디렉터리입니다(없으면 생성됩니다).

- **`push_to_hub`** (`bool`, *선택*, 기본값 `False`):

    저장한 뒤 모델을 Hugging Face 모델 허브에 푸시할지 여부입니다. `repo_id`로 푸시할 저장소를 지정할 수 있습니다(기본값은 사용자 네임스페이스의 `save_directory` 이름입니다).

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub) 메서드에 전달되는 추가 키워드 인수입니다.

#### `get_video_processor_dict` {#transformers.video_processing_utils.VideoProcessorMixin.get_video_processor_dict}

```python
get_video_processor_dict(
    pretrained_model_name_or_path: str | os.PathLike,
    **kwargs,
) -> tuple[dict[str, Any], dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L293)

`pretrained_model_name_or_path`에서 매개변수 딕셔너리를 구합니다. 이 딕셔너리는 `from_dict`로 `VideoProcessorBase` 유형의 비디오 프로세서를 인스턴스화하는 데 사용합니다.

**매개변수:**

- **`pretrained_model_name_or_path`** (`str` 또는 `os.PathLike`):

    매개변수 딕셔너리를 가져올 사전 학습된 체크포인트의 식별자입니다.

- **`subfolder`** (`str`, *선택*, 기본값 `""`):

    관련 파일이 huggingface.co 모델 저장소의 하위 폴더에 있는 경우 여기에 폴더 이름을 지정할 수 있습니다.

**반환값:** `tuple[Dict, Dict]`

비디오 프로세서 객체를 인스턴스화하는 데 사용할 딕셔너리입니다.

#### `from_dict` {#transformers.video_processing_utils.VideoProcessorMixin.from_dict}

```python
from_dict(video_processor_dict: dict[str, Any], **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L428)

파이썬 매개변수 딕셔너리에서 `VideoProcessorBase` 유형의 인스턴스를 생성합니다.

**매개변수:**

- **`video_processor_dict`** (`dict[str, Any]`):

    비디오 프로세서 객체를 인스턴스화하는 데 사용할 딕셔너리입니다. 이러한 딕셔너리는 `to_dict` 메서드를 활용해 사전 학습된 체크포인트에서 가져올 수 있습니다.

- **`kwargs`** (`dict[str, Any]`):

    비디오 프로세서 객체를 초기화할 추가 매개변수입니다.

**반환값:** `VideoProcessorBase`

해당 매개변수로 인스턴스화한 비디오 프로세서 객체.

#### `to_dict` {#transformers.video_processing_utils.VideoProcessorMixin.to_dict}

```python
to_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L469)

이 인스턴스를 파이썬 딕셔너리로 직렬화합니다.

**반환값:** `dict[str, Any]`

이 비디오 프로세서 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.

#### `from_json_file` {#transformers.video_processing_utils.VideoProcessorMixin.from_json_file}

```python
from_json_file(json_file: str | os.PathLike)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L512)

매개변수 JSON 파일의 경로에서 `VideoProcessorBase` 유형의 비디오 프로세서를 인스턴스화합니다.

**매개변수:**

- **`json_file`** (`str` 또는 `os.PathLike`):

    매개변수가 들어 있는 JSON 파일의 경로입니다.

**반환값:** `VideoProcessorBase` 유형의 비디오 프로세서

해당 JSON 파일에서 인스턴스화한 video_processor 객체.

#### `register_for_auto_class` {#transformers.video_processing_utils.VideoProcessorMixin.register_for_auto_class}

```python
register_for_auto_class(auto_class='AutoVideoProcessor')
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L531)

이 클래스를 지정한 자동 클래스에 등록합니다. 라이브러리에 있는 비디오 프로세서는 이미 `AutoVideoProcessor `에 매핑되어 있으므로 사용자 정의 비디오 프로세서에만 사용해야 합니다.

!!! warning

    이 API는 실험적이며 다음 릴리스에서 호환성이 조금 깨지는 변경이 있을 수 있습니다.


**매개변수:**

- **`auto_class`** (`str` 또는 `type`, *선택*, 기본값 `"AutoVideoProcessor "`):

    이 새 비디오 프로세서를 등록할 자동 클래스입니다.

#### `fetch_videos` {#transformers.video_processing_utils.VideoProcessorMixin.fetch_videos}

```python
fetch_videos(
    video_url_or_urls: str | list[str] | list[list[str]],
    sample_indices_fn=None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L556)

URL 하나 또는 리스트를 해당하는 `np.array` 객체로 변환합니다.

URL 하나를 전달하면 단일 객체를 반환합니다. 리스트를 전달하면 객체의 리스트를 반환합니다.

#### `push_to_hub` {#transformers.video_processing_utils.VideoProcessorMixin.push_to_hub}

```python
push_to_hub(
    repo_id: str,
    *,
    commit_message: str | None = None,
    commit_description: str | None = None,
    private: bool | None = None,
    token: bool | str | None = None,
    revision: str | None = None,
    create_pr: bool = False,
    max_shard_size: int | str | None = '50GB',
    tags: list[str] | None = None,
) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/hub.py#L822)

비디오 프로세서 파일을 🤗 모델 허브에 업로드합니다.

**매개변수:**

- **`repo_id`** (`str`):

    비디오 프로세서를 푸시할 저장소의 이름입니다. 특정 조직에 푸시할 때는 조직 이름을 포함해야 합니다.

- **`commit_message`** (`str`, *선택*):

    푸시할 때 사용할 커밋 메시지입니다. 기본값은 `"Upload video processor"`입니다.

- **`commit_description`** (`str`, *선택*):

    생성될 커밋의 설명입니다.

- **`private`** (`bool`, *선택*):

    저장소를 비공개로 만들지 여부입니다. `None`(기본값)이면 조직의 기본 설정이 비공개가 아닌 한 저장소는 공개됩니다. 저장소가 이미 있으면 이 값은 무시됩니다.

- **`token`** (`bool` 또는 `str`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`(기본값)이면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*):

    업로드한 파일을 푸시할 브랜치입니다.

- **`create_pr`** (`bool`, *선택*, 기본값 `False`):

    업로드한 파일로 PR을 생성할지, 아니면 직접 커밋할지 여부입니다.

- **`max_shard_size`** (`int` 또는 `str`, *선택*, 기본값 `"50GB"`):

    모델에만 적용됩니다. 샤딩하기 전 체크포인트의 최대 크기입니다. 그러면 각 체크포인트 샤드는 이 크기보다 작아집니다. 문자열로 표현할 때는 숫자 뒤에 단위를 붙여야 합니다(예: `"5MB"`).

- **`tags`** (`list[str]`, *선택*):

    허브에 푸시할 태그의 리스트입니다.

**예제:**

```python
from transformers import AutoVideoProcessor

video processor = AutoVideoProcessor.from_pretrained("google-bert/bert-base-cased")

# Push the video processor to your namespace with the name "my-finetuned-bert".
video processor.push_to_hub("my-finetuned-bert")

# Push the video processor to an organization with the name "my-finetuned-bert".
video processor.push_to_hub("huggingface/my-finetuned-bert")
```


## BaseVideoProcessor


### `transformers.video_processing_utils.BaseVideoProcessor` {#transformers.video_processing_utils.BaseVideoProcessor}

```python
class transformers.video_processing_utils.BaseVideoProcessor(
    **kwargs: Unpack[VideosKwargs],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L584)

#### `convert_to_rgb` {#transformers.video_processing_utils.BaseVideoProcessor.convert_to_rgb}

```python
convert_to_rgb(video: 'torch.Tensor') -> VideoInput
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L585)

비디오를 RGB 형식으로 변환합니다.

**매개변수:**

- **`video`** (`"torch.Tensor"`):

    변환할 비디오입니다.

**반환값:** `torch.Tensor`

변환된 비디오.

#### `sample_frames` {#transformers.video_processing_utils.BaseVideoProcessor.sample_frames}

```python
sample_frames(
    metadata: VideoMetadata,
    num_frames: int | None = None,
    fps: int | float | None = None,
    **kwargs,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/video_processing_utils.py#L602)

0과 전체 프레임 수 사이에서 원하는 수의 프레임을 균일하게 샘플링하는 기본 샘플링 함수입니다. `fps`를 메타데이터와 함께 전달하면 초당 `fps`개의 프레임을 균일하게 샘플링합니다. `num_frames`와 `fps` 인수는 함께 사용할 수 없습니다.

**매개변수:**

- **`metadata`** (`VideoMetadata`):

    총 재생 시간, fps, 전체 프레임 수에 대한 정보를 담은 비디오의 메타데이터입니다.

- **`num_frames`** (`int`, *선택*):

    샘플링할 최대 프레임 수입니다. 기본값은 `self.num_frames`입니다.

- **`fps`** (`int` 또는 `float`, *선택*):

    초당 샘플링할 목표 프레임 수입니다. 기본값은 `self.fps`입니다.

**반환값:** `np.ndarray`

비디오 프레임을 샘플링할 인덱스.
