<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 파이프라인

파이프라인은 추론에 모델을 사용하는 훌륭하고 쉬운 방법입니다. 파이프라인은 라이브러리의 복잡한 코드 대부분을 추상화한 객체로, 개체명 인식, 마스킹된 언어 모델링, 감성 분석, 특징 추출, 질의응답을 비롯한 여러 작업에 특화된 간단한 API를 제공합니다. 사용 예는 [작업 목록](https://huggingface.co/tasks)을 참고하세요.

알아 두어야 할 파이프라인 추상화는 두 가지 범주로 나뉩니다.

- [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)은 다른 모든 파이프라인을 캡슐화하는 가장 강력한 객체입니다.
- 작업별 파이프라인은 [오디오](#audio), [컴퓨터 비전](#computer-vision), [자연어 처리](#natural-language-processing), [멀티모달](#multimodal) 작업에 사용할 수 있습니다.

## 파이프라인 추상화

*pipeline* 추상화는 사용할 수 있는 다른 모든 파이프라인을 감싸는 래퍼입니다. 다른 파이프라인과 똑같이 인스턴스화하지만 편의 기능을 추가로 제공할 수 있습니다.

항목 하나에 대한 간단한 호출은 다음과 같습니다.

```python
>>> pipe = pipeline("text-classification")
>>> pipe("This restaurant is awesome")
[{'label': 'POSITIVE', 'score': 0.9998743534088135}]
```

[허브](https://huggingface.co)의 특정 모델을 사용하려는 경우, 허브의 모델에 작업이 이미 정의되어 있으면 작업을 생략할 수 있습니다.

```python
>>> pipe = pipeline(model="FacebookAI/roberta-large-mnli")
>>> pipe("This restaurant is awesome")
[{'label': 'NEUTRAL', 'score': 0.7313136458396912}]
```

여러 항목에 파이프라인을 호출하려면 *리스트*로 호출하면 됩니다.

```python
>>> pipe = pipeline("text-classification")
>>> pipe(["This restaurant is awesome", "This restaurant is awful"])
[{'label': 'POSITIVE', 'score': 0.9998743534088135},
 {'label': 'NEGATIVE', 'score': 0.9996669292449951}]
```

전체 데이터셋을 순회하려면 `dataset`을 직접 사용하는 것을 권장합니다. 이렇게 하면 데이터셋 전체를 한 번에 할당할 필요가 없고, 직접 배치를 처리할 필요도 없습니다. GPU에서 직접 작성한 루프만큼 빠르게 동작해야 합니다. 그렇지 않다면 주저하지 말고 이슈를 만들어 주세요.

```python
import datasets
from transformers import pipeline
from transformers.pipelines.pt_utils import KeyDataset
from tqdm.auto import tqdm

pipe = pipeline("automatic-speech-recognition", model="facebook/wav2vec2-base-960h", device=0)
dataset = datasets.load_dataset("s3prl/superb", name="asr", split="test")

# KeyDataset (only *pt*) will simply return the item in the dict returned by the dataset item
# as we're not interested in the *target* part of the dataset. For sentence pair use KeyPairDataset
for out in tqdm(pipe(KeyDataset(dataset, "file"))):
    print(out)
    # {"text": "NUMBER TEN FRESH NELLY IS WAITING ON YOU GOOD NIGHT HUSBAND"}
    # {"text": ....}
    # ....
```

사용하기 쉽도록 제너레이터도 사용할 수 있습니다.

```python
from transformers import pipeline

pipe = pipeline("text-classification")


def data():
    while True:
        # This could come from a dataset, a database, a queue or HTTP request
        # in a server
        # Caveat: because this is iterative, you cannot use `num_workers > 1` variable
        # to use multiple threads to preprocess data. You can still have 1 thread that
        # does the preprocessing while the main runs the big inference
        yield "This is a test"


for out in pipe(data()):
    print(out)
    # {"text": "NUMBER TEN FRESH NELLY IS WAITING ON YOU GOOD NIGHT HUSBAND"}
    # {"text": ....}
    # ....
```


### `transformers.pipeline` {#transformers.pipeline}

```python
transformers.pipeline(
    task: Literal[None],
    model: str | PreTrainedModel | None = None,
    config: str | PreTrainedConfig | None = None,
    tokenizer: str | PreTrainedTokenizer | PreTrainedTokenizerFast | None = None,
    feature_extractor: str | FeatureExtractionMixin | None = None,
    image_processor: str | BaseImageProcessor | None = None,
    video_processor: str | BaseVideoProcessor | None = None,
    processor: str | ProcessorMixin | None = None,
    revision: str | None = None,
    use_fast: bool = True,
    token: str | bool | None = None,
    device: int | str | torch.device | None = None,
    device_map: str | dict[str, int | str] | None = None,
    dtype: str | torch.dtype | None = 'auto',
    trust_remote_code: bool | None = None,
    model_kwargs: dict[str, Any] | None = None,
    pipeline_class: Any | None = None,
    **kwargs: Any,
) -> Pipeline
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/__init__.py#L469)


## 파이프라인 배치 처리

모든 파이프라인은 배치 처리를 사용할 수 있습니다. 파이프라인이 스트리밍 기능을 사용할 때마다(즉 리스트, `Dataset` 또는 `generator`를 전달할 때) 동작합니다.

```python
from transformers import pipeline
from transformers.pipelines.pt_utils import KeyDataset
import datasets

dataset = datasets.load_dataset("stanfordnlp/imdb", name="plain_text", split="unsupervised")
pipe = pipeline("text-classification", device=0)
for out in pipe(KeyDataset(dataset, "text"), batch_size=8, truncation="only_first"):
    print(out)
    # [{'label': 'POSITIVE', 'score': 0.9998743534088135}]
    # Exactly the same output as before, but the content are passed
    # as batches to the model
```

!!! warning

    하지만 이것이 자동으로 성능 향상을 가져오는 것은 아닙니다. 하드웨어, 데이터, 실제로 사용하는 모델에 따라 10배 빨라질 수도 있고 5배 느려질 수도 있습니다.

    대체로 빨라지는 예:


```python
from transformers import pipeline
from torch.utils.data import Dataset
from tqdm.auto import tqdm

pipe = pipeline("text-classification", device=0)


class MyDataset(Dataset):
    def __len__(self):
        return 5000

    def __getitem__(self, i):
        return "This is a test"


dataset = MyDataset()

for batch_size in [1, 8, 64, 256]:
    print("-" * 30)
    print(f"Streaming batch_size={batch_size}")
    for out in tqdm(pipe(dataset, batch_size=batch_size), total=len(dataset)):
        pass
```

```text
# On GTX 970
------------------------------
Streaming no batching
100%|██████████████████████████████████████████████████████████████████████| 5000/5000 [00:26<00:00, 187.52it/s]
------------------------------
Streaming batch_size=8
100%|█████████████████████████████████████████████████████████████████████| 5000/5000 [00:04<00:00, 1205.95it/s]
------------------------------
Streaming batch_size=64
100%|█████████████████████████████████████████████████████████████████████| 5000/5000 [00:02<00:00, 2478.24it/s]
------------------------------
Streaming batch_size=256
100%|█████████████████████████████████████████████████████████████████████| 5000/5000 [00:01<00:00, 2554.43it/s]
(diminishing returns, saturated the GPU)
```

대체로 느려지는 예:

```python
class MyDataset(Dataset):
    def __len__(self):
        return 5000

    def __getitem__(self, i):
        if i % 64 == 0:
            n = 100
        else:
            n = 1
        return "This is a test" * n
```

이 예에서는 다른 문장에 비해 매우 긴 문장이 가끔 나옵니다. 이 경우 배치 **전체**의 길이가 400토큰이어야 하므로, 배치 전체가 [64, 4]가 아니라 [64, 400]이 되어 크게 느려집니다. 더 나쁜 점은 배치가 더 커지면 프로그램이 그냥 중단된다는 것입니다.

```text
------------------------------
Streaming no batching
100%|█████████████████████████████████████████████████████████████████████| 1000/1000 [00:05<00:00, 183.69it/s]
------------------------------
Streaming batch_size=8
100%|█████████████████████████████████████████████████████████████████████| 1000/1000 [00:03<00:00, 265.74it/s]
------------------------------
Streaming batch_size=64
100%|██████████████████████████████████████████████████████████████████████| 1000/1000 [00:26<00:00, 37.80it/s]
------------------------------
Streaming batch_size=256
  0%|                                                                                 | 0/1000 [00:00<?, ?it/s]
Traceback (most recent call last):
  File "/home/nicolas/src/transformers/test.py", line 42, in <module>
    for out in tqdm(pipe(dataset, batch_size=256), total=len(dataset)):
....
    q = q / math.sqrt(dim_per_head)  # (bs, n_heads, q_length, dim_per_head)
RuntimeError: CUDA out of memory. Tried to allocate 376.00 MiB (GPU 0; 3.95 GiB total capacity; 1.72 GiB already allocated; 354.88 MiB free; 2.46 GiB reserved in total by PyTorch)
```

이 문제에 대한 좋은 (일반적인) 해결책은 없으며, 사용 사례에 따라 결과가 다를 수 있습니다. 경험칙은 다음과 같습니다.

사용자를 위한 경험칙은 다음과 같습니다.

- **자신의 하드웨어에서 자신의 부하로 성능을 측정하세요. 측정하고, 또 측정하고, 계속 측정하세요. 실제 수치만이 올바른 길입니다.**
- 지연 시간에 제약이 있다면(추론을 수행하는 실시간 제품) 배치 처리를 하지 마세요.
- CPU를 사용한다면 배치 처리를 하지 마세요.
- 처리량이 중요하고(대량의 정적 데이터에 모델을 실행하려는 경우) GPU를 사용한다면 다음과 같습니다.

    - sequence_length의 크기를 전혀 모른다면("자연스러운" 데이터), 기본적으로 배치 처리를 하지 말고, 측정하면서 조심스럽게 추가해 보세요. 실패할 때 복구할 수 있도록 OOM 검사를 추가하세요(sequence_length를 제어하지 않으면 언젠가는 실패합니다).
    - sequence_length가 매우 규칙적이라면 배치 처리가 매우 유용할 가능성이 높습니다. 측정하면서 OOM이 발생할 때까지 늘려 보세요.
    - GPU가 클수록 배치 처리가 더 유용할 가능성이 높습니다.
- 배치 처리를 활성화하면 곧바로 OOM을 잘 처리할 수 있는지 확인하세요.

## 파이프라인 청크 배치 처리

`zero-shot-classification`과 `question-answering`은 입력 하나가 모델의 순전파를 여러 번 일으킬 수 있다는 점에서 조금 특수합니다. 일반적인 상황이라면 이로 인해 `batch_size` 인수에 문제가 생깁니다.

이 문제를 피하기 위해 이 두 파이프라인은 조금 특수하게, 일반 `Pipeline`이 아니라 `ChunkPipeline`으로 되어 있습니다. 간단히 말해 다음 코드가

```python
preprocessed = pipe.preprocess(inputs)
model_outputs = pipe.forward(preprocessed)
outputs = pipe.postprocess(model_outputs)
```

이제 다음과 같이 됩니다.

```python
all_model_outputs = []
for preprocessed in pipe.preprocess(inputs):
    model_outputs = pipe.forward(preprocessed)
    all_model_outputs.append(model_outputs)
outputs = pipe.postprocess(all_model_outputs)
```

파이프라인을 사용하는 방식은 같으므로 코드에는 거의 드러나지 않아야 합니다.

파이프라인이 배치를 자동으로 처리할 수 있으므로 이것은 단순화한 설명입니다! 즉, 입력이 실제로 순전파를 몇 번 일으킬지 신경 쓸 필요가 없으며, 입력과 무관하게 `batch_size`를 최적화할 수 있습니다. 앞 절의 주의 사항은 여전히 적용됩니다.

## 파이프라인 FP16 추론

모델은 FP16으로 실행할 수 있으며, 메모리를 절약하면서 GPU에서 훨씬 빨라질 수 있습니다. 대부분의 모델은 이로 인해 눈에 띄는 성능 저하를 겪지 않습니다. 모델이 클수록 그럴 가능성은 더 낮습니다.

FP16 추론을 활성화하려면 파이프라인 생성자에 `dtype=torch.float16` 또는 `dtype='float16'`을 전달하면 됩니다. 이는 PyTorch 백엔드가 있는 모델에서만 동작합니다. 입력은 내부에서 FP16으로 변환됩니다.

## 파이프라인 사용자 정의 코드

특정 파이프라인을 재정의하려는 경우입니다.

해당 작업에 관한 이슈를 주저하지 말고 만들어 주세요. 파이프라인의 목표는 사용하기 쉽고 대부분의 경우를 지원하는 것이므로, `transformers`가 여러분의 사용 사례를 지원할 수도 있습니다.

간단히 시도해 보려면 다음과 같이 할 수 있습니다.

- 원하는 파이프라인의 서브클래스를 만듭니다.

```python
class MyPipeline(TextClassificationPipeline):
    def postprocess():
        # Your code goes here
        scores = scores * 100
        # And here


my_pipeline = MyPipeline(model=model, tokenizer=tokenizer, ...)
# or if you use *pipeline* function, then:
my_pipeline = pipeline(model="xxxx", pipeline_class=MyPipeline)
```

이렇게 하면 원하는 모든 사용자 정의 코드를 작성할 수 있습니다.

## 파이프라인 구현하기

[새 파이프라인 구현하기](../add_new_pipeline.md)

## 오디오

오디오 작업에 사용할 수 있는 파이프라인은 다음과 같습니다.

### AudioClassificationPipeline


#### `transformers.AudioClassificationPipeline` {#transformers.AudioClassificationPipeline}

```python
class transformers.AudioClassificationPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/audio_classification.py#L68)

`AutoModelForAudioClassification`을 사용하는 오디오 분류 파이프라인입니다. 이 파이프라인은 원시 파형 또는 오디오 파일의 클래스를 예측합니다. 오디오 파일의 경우 여러 오디오 형식을 지원하려면 ffmpeg가 설치되어 있어야 합니다.

**예제:**

```python
>>> from transformers import pipeline

>>> classifier = pipeline(model="superb/wav2vec2-base-superb-ks")
>>> classifier("https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/1.flac")
[{'score': 0.997, 'label': '_unknown_'}, {'score': 0.002, 'label': 'left'}, {'score': 0.0, 'label': 'yes'}, {'score': 0.0, 'label': 'down'}, {'score': 0.0, 'label': 'stop'}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"audio-classification"`으로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=audio-classification)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`feature_extractor`** ([`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 특징 추출기입니다. 이 객체는 [`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(inputs: np.ndarray | bytes | str | dict, **kwargs: Any) -> list[dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/audio_classification.py#L110)

입력으로 주어진 시퀀스를 분류합니다. 자세한 내용은 [`AutomaticSpeechRecognitionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.AutomaticSpeechRecognitionPipeline) 문서를 참고하세요.

**매개변수:**

- **`inputs`** (`np.ndarray` 또는 `bytes` 또는 `str` 또는 `dict`):

    입력은 다음 중 하나입니다.

    - `str`: 오디오 파일의 파일 이름입니다. *ffmpeg*를 사용해 파일을 올바른 샘플링 레이트로 읽어 파형을 얻습니다. 시스템에 *ffmpeg*가 설치되어 있어야 합니다.
    - `bytes`: 오디오 파일의 내용이어야 하며, 같은 방식으로 *ffmpeg*가 해석합니다.
    - (`np.float32` 또는 `np.float64` 유형의 형상 (n, )인 `np.ndarray`)
          올바른 샘플링 레이트의 원시 오디오(추가 검사는 하지 않음)
    - `dict` 형식은 임의의 `sampling_rate`로 샘플링한 원시 오디오를 전달하고 이 파이프라인이 리샘플링하게 할 때 사용할 수 있습니다. 딕셔너리는 `{"sampling_rate": int, "raw": np.array}` 또는 `{"sampling_rate": int, "array": np.array}` 형식이어야 하며, `"raw"` 또는 `"array"` 키는 원시 오디오 파형을 나타냅니다.

- **`top_k`** (`int`, *선택*, 기본값 None):

    파이프라인이 반환할 상위 레이블 수입니다. 제공한 숫자가 `None`이거나 모델 설정에서 사용할 수 있는 레이블 수보다 크면 기본값으로 레이블 수를 사용합니다.

- **`function_to_apply`** (`str`, *선택*):

    모델 출력에 적용할 함수입니다. 기본값은 회귀이면 "none", 다중 레이블 분류이면 "sigmoid", 그 외에는 "softmax"입니다. 유효한 옵션은 ["softmax", "sigmoid", "none"]입니다. 초기화 또는 호출 시 명시적으로 제공한 값이 이 기본값을 재정의합니다. 후처리를 비활성화하려면 문자열 "none"을 전달하세요.

**반환값:** 다음 키가 있는 `dict`의 리스트

- **label** (`str`) -- 예측된 레이블.
- **score** (`float`) -- 해당 확률.


### AutomaticSpeechRecognitionPipeline


#### `transformers.AutomaticSpeechRecognitionPipeline` {#transformers.AutomaticSpeechRecognitionPipeline}

```python
class transformers.AutomaticSpeechRecognitionPipeline(
    model: 'PreTrainedModel',
    feature_extractor: Union['SequenceFeatureExtractor', str] | None = None,
    tokenizer: PreTrainedTokenizer | None = None,
    decoder: Union['BeamSearchDecoderCTC', str] | None = None,
    device: Union[int, 'torch.device'] | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/automatic_speech_recognition.py#L147)

오디오에 담긴 말을 텍스트로 추출하는 파이프라인입니다.

입력은 원시 파형이거나 오디오 파일일 수 있습니다. 오디오 파일의 경우 여러 오디오 형식을 지원하려면 ffmpeg가 설치되어 있어야 합니다.

사용하는 모델이 설정 파일(`generation_config.json`)에서 이 생성 매개변수를 명시적으로 설정하지 않으면 다음 기본값을 사용합니다.

- max_new_tokens: 256
- num_beams: 5

**예제:**

```python
>>> from transformers import pipeline

>>> transcriber = pipeline(model="openai/whisper-base")
>>> transcriber("https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/1.flac")
{'text': ' He hoped there would be stew for dinner, turnips and carrots and bruised potatoes and fat mutton pieces to be ladled out in thick, peppered flour-fatten sauce.'}
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`feature_extractor`** ([`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor), *선택*):

    파이프라인이 모델에 맞게 파형을 인코딩하는 데 사용할 특징 추출기입니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer), *선택*):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`decoder`** (`pyctcdecode.BeamSearchDecoderCTC`, *선택*):

    언어 모델로 보강된 디코딩을 위해 [PyCTCDecode의 BeamSearchDecoderCTC](https://github.com/kensho-technologies/pyctcdecode/blob/2fd33dc37c4111417e08d89ccd23d28e9b308d19/pyctcdecode/decoder.py#L180)를 전달할 수 있습니다. 자세한 내용은 [`Wav2Vec2ProcessorWithLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/wav2vec2#transformers.Wav2Vec2ProcessorWithLM)을 참고하세요. 사용 중단되었으며 Transformers v6에서 제거될 예정입니다.

- **`device`** (Union[`int`, `torch.device`], *선택*):

    CPU/GPU 지원을 위한 장치 서수입니다. `None`으로 설정하면 CPU를 활용하고, 양수이면 해당하는 CUDA 장치 id에서 모델을 실행합니다.

[]()

##### `__call__`

```python
__call__(inputs: np.ndarray | bytes | str | dict, **kwargs: Any) -> list[dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/automatic_speech_recognition.py#L238)

입력으로 주어진 오디오 시퀀스를 텍스트로 전사합니다. 자세한 내용은 [`AutomaticSpeechRecognitionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.AutomaticSpeechRecognitionPipeline) 문서를 참고하세요.

**매개변수:**

- **`inputs`** (`np.ndarray` 또는 `bytes` 또는 `str` 또는 `dict`):

    입력은 다음 중 하나입니다.

    - `str`: 로컬 오디오 파일의 파일 이름이거나 오디오 파일을 내려받을 공개 URL 주소입니다. *ffmpeg*를 사용해 파일을 올바른 샘플링 레이트로 읽어 파형을 얻습니다. 시스템에 *ffmpeg*가 설치되어 있어야 합니다.
    - `bytes`: 오디오 파일의 내용이어야 하며, 같은 방식으로 *ffmpeg*가 해석합니다.
    - (`np.float32` 또는 `np.float64` 유형의 형상 (n, )인 `np.ndarray`)
          올바른 샘플링 레이트의 원시 오디오(추가 검사는 하지 않음)
    - `dict` 형식은 임의의 `sampling_rate`로 샘플링한 원시 오디오를 전달하고 이 파이프라인이 리샘플링하게 할 때 사용할 수 있습니다. 딕셔너리는 `{"sampling_rate": int, "raw": np.array}` 형식이어야 하며, 선택적으로 `"stride": (left: int, right: int)`를 추가해 파이프라인이 디코딩할 때 처음 `left`개 샘플과 마지막 `right`개 샘플을 무시하도록 할 수 있습니다(다만 추론할 때는 모델에 더 많은 컨텍스트를 제공하는 데 사용됨). `stride`는 CTC 모델에서만 사용하세요.

- **`return_timestamps`** (*선택*, `str` 또는 `bool`):

    순수 CTC 모델(Wav2Vec2, HuBERT 등)과 Whisper 모델에서만 사용할 수 있습니다. 다른 시퀀스-투-시퀀스 모델에서는 사용할 수 없습니다.

    CTC 모델의 경우 타임스탬프는 다음 두 형식 중 하나일 수 있습니다.

    - `"char"`: 파이프라인이 텍스트의 모든 문자에 대해 타임스탬프를 텍스트와 함께 반환합니다. 예를 들어 `[{"text": "h", "timestamp": (0.5, 0.6)}, {"text": "i", "timestamp": (0.7, 0.9)}]`를 얻으면, 모델이 문자 "h"가 `0.5`초 이후 `0.6`초 이전에 발화되었다고 예측한다는 뜻입니다.
    - `"word"`: 파이프라인이 텍스트의 모든 단어에 대해 타임스탬프를 텍스트와 함께 반환합니다. 예를 들어 `[{"text": "hi ", "timestamp": (0.5, 0.9)}, {"text": "there", "timestamp": (1.0, 1.5)}]`를 얻으면, 모델이 단어 "hi"가 `0.5`초 이후 `0.9`초 이전에 발화되었다고 예측한다는 뜻입니다.

    Whisper 모델의 경우 타임스탬프는 다음 두 형식 중 하나일 수 있습니다.

    - `"word"`: 위의 단어 수준 CTC 타임스탬프와 같습니다. 단어 수준 타임스탬프는 교차 어텐션 가중치를 살펴 단어 수준 타임스탬프를 근사하는 *동적 시간 워핑(DTW)* 알고리즘으로 예측합니다.
    - `True`: 파이프라인이 텍스트의 단어 *세그먼트*에 대해 타임스탬프를 텍스트와 함께 반환합니다. 예를 들어 `[{"text": " Hi there!", "timestamp": (0.5, 1.5)}]`를 얻으면, 모델이 세그먼트 "Hi there!"가 `0.5`초 이후 `1.5`초 이전에 발화되었다고 예측한다는 뜻입니다. 텍스트 세그먼트는 단어 수준 타임스탬프처럼 개별 단어가 아니라 하나 이상의 단어로 이루어진 시퀀스를 가리킵니다.

- **`generate_kwargs`** (`dict`, *선택*):

    생성 호출에 사용할 `generate_config`의 임시 매개변수 딕셔너리입니다. generate에 대한 전체 개요는 [이 가이드](https://huggingface.co/docs/transformers/en/main_classes/text_generation)를 확인하세요.

**반환값:** `Dict`

다음 키가 있는 딕셔너리:

- **text** (`str`): 인식된 텍스트.
- **chunks** (*선택(, `list[Dict]`)
      `return_timestamps`를 사용하면 `chunks`는 모델이 식별한 여러 텍스트 청크를 모두 담은 리스트가 됩니다. *예:* `[{"text": "hi ", "timestamp": (0.5, 0.9)}, {"text": "there", "timestamp": (1.0, 1.5)}]`. `"".join(chunk["text"] for chunk in output["chunks"])`를 실행하면 원래 전체 텍스트를 대략 복원할 수 있습니다.


### TextToAudioPipeline


#### `transformers.TextToAudioPipeline` {#transformers.TextToAudioPipeline}

```python
class transformers.TextToAudioPipeline(
    *args,
    vocoder=None,
    sampling_rate=None,
    noise_scheduler=None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/text_to_audio.py#L46)

`AutoModelForTextToWaveform` 또는 `AutoModelForTextToSpectrogram`을 사용하는 텍스트-오디오 생성 파이프라인입니다. 이 파이프라인은 입력 텍스트와 선택적인 기타 조건 입력에서 오디오 파일을 생성합니다.

사용하는 모델이 `generation_config.json`에서 생성 매개변수를 명시적으로 설정하지 않으면 `generation.configuration_utils.py._get_default_generation_params()`의 기본값을 사용합니다.

- max_new_tokens: 256

**예제:**

```python
>>> from transformers import pipeline

>>> pipe = pipeline(model="suno/bark-small")
>>> output = pipe("Hey it's HuggingFace on the phone!")

>>> audio = output["audio"]
>>> sampling_rate = output["sampling_rate"]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

!!! tip

    [`TextToAudioPipeline.__call__.forward_params`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextToAudioPipeline.__call__.forward_params) 또는 [`TextToAudioPipeline.__call__.generate_kwargs`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextToAudioPipeline.__call__.generate_kwargs)를 사용해 모델에 전달할 매개변수를 지정할 수 있습니다.

    **예제:**

    ```python
    >>> from transformers import pipeline

    >>> music_generator = pipeline(task="text-to-audio", model="facebook/musicgen-small")

    >>> # diversify the music generation by adding randomness with a high temperature and set a maximum music length
    >>> generate_kwargs = {
    ...     "do_sample": True,
    ...     "temperature": 0.7,
    ...     "max_new_tokens": 35,
    ... }

    >>> outputs = music_generator("Techno music with high melodic riffs", generate_kwargs=generate_kwargs)
    ```


이 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"text-to-speech"` 또는 `"text-to-audio"`로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=text-to-speech)를 참고하세요.

[]()

##### `__call__`

```python
__call__(text_inputs, **forward_params)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/text_to_audio.py#L260)

입력에서 음성/오디오를 생성합니다. 자세한 내용은 [`TextToAudioPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextToAudioPipeline) 문서를 참고하세요.

**매개변수:**

- **`text_inputs`** (`str`, `list[str]`, `ChatType` 또는 `list[ChatType]`):

    생성할 하나 이상의 텍스트입니다. 문자열 또는 문자열 리스트를 전달하면 이 파이프라인이 해당 텍스트를 생성합니다. 또는 "role"과 "content" 키가 있는 딕셔너리 리스트 형식의 "채팅"이나 그러한 채팅의 리스트를 전달할 수 있습니다. 채팅을 전달하면 모델에 전달하기 전에 모델의 채팅 템플릿으로 형식을 지정합니다.

- **`forward_params`** (`dict`, *선택*):

    모델의 생성/순방향 메서드에 전달되는 매개변수입니다. `forward_params`는 항상 기반 모델에 전달됩니다.

- **`generate_kwargs`** (`dict`, *선택*):

    생성 호출에 사용할 `generate_config`의 임시 매개변수 딕셔너리입니다. generate에 대한 전체 개요는 [이 가이드](https://huggingface.co/docs/transformers/en/main_classes/text_generation)를 확인하세요. `generate_kwargs`는 기반 모델이 생성 모델인 경우에만 전달되며 `forward_params`보다 우선합니다.

**반환값:** 두 개의 키가 있는 `TypedDict`인 `AudioOutput` 또는 `AudioOutput`의 리스트

- **audio** (형상이 `(nb_channels, audio_length)`인 `np.ndarray`) -- 생성된 오디오 파형.
- **sampling_rate** (`int`) -- 생성된 오디오 파형의 샘플링 레이트.


### ZeroShotAudioClassificationPipeline


#### `transformers.ZeroShotAudioClassificationPipeline` {#transformers.ZeroShotAudioClassificationPipeline}

```python
class transformers.ZeroShotAudioClassificationPipeline(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/zero_shot_audio_classification.py#L32)

`ClapModel`을 사용하는 제로샷 오디오 분류 파이프라인입니다. 이 파이프라인은 오디오와 `candidate_labels` 집합을 제공하면 오디오의 클래스를 예측합니다.

!!! warning

    기본 `hypothesis_template`은 `"This is a sound of {}."`입니다. 사용 목적에 맞게 업데이트하세요.


**예제:**

```python
>>> from transformers import pipeline
>>> from datasets import load_dataset

>>> dataset = load_dataset("ashraq/esc50")
>>> audio = next(iter(dataset["train"]["audio"]))["array"]
>>> classifier = pipeline(task="zero-shot-audio-classification", model="laion/clap-htsat-unfused")
>>> classifier(audio, candidate_labels=["Sound of a dog", "Sound of vacuum cleaner"])
[{'score': 0.9996, 'label': 'Sound of a dog'}, {'score': 0.0004, 'label': 'Sound of vacuum cleaner'}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요. 이 오디오 분류 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"zero-shot-audio-classification"`으로 불러올 수 있습니다. 사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=zero-shot-audio-classification)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`feature_extractor`** ([`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 특징 추출기입니다. 이 객체는 [`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(audios: np.ndarray | bytes | str | dict, **kwargs: Any) -> list[dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/zero_shot_audio_classification.py#L70)

입력으로 전달된 오디오에 레이블을 할당합니다.

**매개변수:**

- **`audios`** (`str`, `list[str]`, `np.array` 또는 `list[np.array]`):

    파이프라인은 다음 세 가지 유형의 입력을 처리합니다.

    - 오디오를 가리키는 http 링크가 담긴 문자열
    - 오디오의 로컬 경로가 담긴 문자열
    - numpy로 불러온 오디오

- **`candidate_labels`** (`list[str]`):

    이 오디오의 후보 레이블입니다. *hypothesis_template*을 사용해 형식을 지정합니다.

- **`hypothesis_template`** (`str`, *선택*, 기본값 `"This is a sound of {}"`):

    자리표시자를 candidate_labels로 바꿔 오디오 분류를 시도하기 위해 *candidate_labels*와 함께 사용하는 형식입니다. *candidate_labels*의 형식이 이미 지정되어 있으면 "{}"를 전달하세요.

**반환값:**

제안된 레이블마다 항목이 하나씩 있는 딕셔너리의 리스트. 각 딕셔너리에는 다음 키가 있습니다.

- **label** (`str`) -- 제안된 *candidate_labels* 중 하나.
- **score** (`float`) -- 모델이 해당 레이블에 부여한 점수. `logits_per_audio`의 `softmax`로 계산한 0과 1 사이의 값입니다.


## 컴퓨터 비전

컴퓨터 비전 작업에 사용할 수 있는 파이프라인은 다음과 같습니다.

### DepthEstimationPipeline


#### `transformers.DepthEstimationPipeline` {#transformers.DepthEstimationPipeline}

```python
class transformers.DepthEstimationPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/depth_estimation.py#L25)

`AutoModelForDepthEstimation`을 사용하는 깊이 추정 파이프라인입니다. 이 파이프라인은 이미지의 깊이를 예측합니다.

**예제:**

```python
>>> from transformers import pipeline

>>> depth_estimator = pipeline(task="depth-estimation", model="LiheYoung/depth-anything-base-hf")
>>> output = depth_estimator("http://images.cocodataset.org/val2017/000000039769.jpg")
>>> # This is a tensor with the values being the depth expressed in meters for each pixel
>>> output["predicted_depth"].shape
torch.Size([1, 384, 384])
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 깊이 추정 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"depth-estimation"`으로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=depth-estimation)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(
    inputs: Union[str, list[str], 'Image.Image', list['Image.Image']],
    **kwargs: Any,
) -> dict[str, Any] | list[dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/depth_estimation.py#L66)

입력으로 전달된 이미지의 깊이를 예측합니다.

**매개변수:**

- **`inputs`** (`str`, `list[str]`, `PIL.Image` 또는 `list[PIL.Image]`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 http 링크가 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

    파이프라인은 단일 이미지 또는 이미지 배치를 받으며, 배치는 문자열로 전달해야 합니다. 배치의 이미지는 모두 같은 형식이어야 합니다. 즉 모두 http 링크이거나, 모두 로컬 경로이거나, 모두 PIL 이미지여야 합니다.

- **`parameters`** (`Dict`, *선택*):

    파이프라인 동작을 제어하는, 인수 이름에서 매개변수 값으로의 딕셔너리입니다. 현재 사용할 수 있는 매개변수는 `timeout`뿐이며, 파이프라인이 이미지 다운로드 시도를 포기하기 전에 기다릴 시간(초)입니다.

- **`timeout`** (`float`, *선택*, 기본값 None):

    웹에서 이미지를 가져올 때까지 기다릴 최대 시간(초)입니다. None이면 타임아웃이 설정되지 않으며 호출이 영원히 차단될 수 있습니다.

**반환값:**

결과가 담긴 딕셔너리 또는 딕셔너리의 리스트. 입력이 단일 이미지이면 딕셔너리를, 여러 이미지의 리스트이면 이미지에 해당하는 딕셔너리의 리스트를 반환합니다.

딕셔너리에는 다음 키가 있습니다.

- **predicted_depth** (`torch.Tensor`) -- 모델이 예측한 깊이(`torch.Tensor`).
- **depth** (`PIL.Image`) -- 모델이 예측한 깊이(`PIL.Image`).


### ImageClassificationPipeline


#### `transformers.ImageClassificationPipeline` {#transformers.ImageClassificationPipeline}

```python
class transformers.ImageClassificationPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/image_classification.py#L74)

`AutoModelForImageClassification`을 사용하는 이미지 분류 파이프라인입니다. 이 파이프라인은 이미지의 클래스를 예측합니다.

**예제:**

```python
>>> from transformers import pipeline

>>> classifier = pipeline(model="microsoft/beit-base-patch16-224-pt22k-ft22k")
>>> classifier("https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png")
[{'score': 0.442, 'label': 'macaw'}, {'score': 0.088, 'label': 'popinjay'}, {'score': 0.075, 'label': 'parrot'}, {'score': 0.073, 'label': 'parodist, lampooner'}, {'score': 0.046, 'label': 'poll, poll_parrot'}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 이미지 분류 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"image-classification"`으로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=image-classification)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

- **`function_to_apply`** (`str`, *선택*, 기본값 `"default"`):

    점수를 구하기 위해 모델 출력에 적용할 함수입니다. 다음 네 가지 값을 받습니다.

    - `"default"`: 모델에 레이블이 하나이면 출력에 시그모이드 함수를 적용합니다. 레이블이 여러 개이면 출력에 소프트맥스 함수를 적용합니다. 회귀 작업이면 출력에 어떤 함수도 적용하지 않습니다.
    - `"sigmoid"`: 출력에 시그모이드 함수를 적용합니다.
    - `"softmax"`: 출력에 소프트맥스 함수를 적용합니다.
    - `"none"`: 출력에 어떤 함수도 적용하지 않습니다.

[]()

##### `__call__`

```python
__call__(
    inputs: Union[str, list[str], 'Image.Image', list['Image.Image']],
    **kwargs: Any,
) -> list[dict[str, Any]] | list[list[dict[str, Any]]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/image_classification.py#L128)

입력으로 전달된 이미지에 레이블을 할당합니다.

**매개변수:**

- **`inputs`** (`str`, `list[str]`, `PIL.Image` 또는 `list[PIL.Image]`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 http 링크가 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

    파이프라인은 단일 이미지 또는 이미지 배치를 받으며, 배치는 문자열로 전달해야 합니다. 배치의 이미지는 모두 같은 형식이어야 합니다. 즉 모두 http 링크이거나, 모두 로컬 경로이거나, 모두 PIL 이미지여야 합니다.

- **`function_to_apply`** (`str`, *선택*, 기본값 `"default"`):

    점수를 구하기 위해 모델 출력에 적용할 함수입니다. 다음 네 가지 값을 받습니다.

    이 인수를 지정하지 않으면 레이블 수에 따라 다음 함수를 적용합니다.

    - 문제 유형이 회귀이면 출력에 어떤 함수도 적용하지 않습니다.
    - 모델에 레이블이 하나이면 출력에 시그모이드 함수를 적용합니다.
    - 모델에 레이블이 여러 개이면 출력에 소프트맥스 함수를 적용합니다.

    가능한 값은 다음과 같습니다.

    - `"sigmoid"`: 출력에 시그모이드 함수를 적용합니다.
    - `"softmax"`: 출력에 소프트맥스 함수를 적용합니다.
    - `"none"`: 출력에 어떤 함수도 적용하지 않습니다.

- **`top_k`** (`int`, *선택*, 기본값 5):

    파이프라인이 반환할 상위 레이블 수입니다. 제공한 숫자가 모델 설정에서 사용할 수 있는 레이블 수보다 크면 기본값으로 레이블 수를 사용합니다.

- **`timeout`** (`float`, *선택*, 기본값 None):

    웹에서 이미지를 가져올 때까지 기다릴 최대 시간(초)입니다. None이면 타임아웃이 설정되지 않으며 호출이 영원히 차단될 수 있습니다.

**반환값:**

결과가 담긴 딕셔너리 또는 딕셔너리의 리스트. 입력이 단일 이미지이면 딕셔너리를, 여러 이미지의 리스트이면 이미지에 해당하는 딕셔너리의 리스트를 반환합니다.

딕셔너리에는 다음 키가 있습니다.

- **label** (`str`) -- 모델이 식별한 레이블.
- **score** (`int`) -- 모델이 해당 레이블에 부여한 점수.


### ImageSegmentationPipeline


#### `transformers.ImageSegmentationPipeline` {#transformers.ImageSegmentationPipeline}

```python
class transformers.ImageSegmentationPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/image_segmentation.py#L27)

`AutoModelForXXXSegmentation`을 사용하는 이미지 분할 파이프라인입니다. 이 파이프라인은 객체의 마스크와 클래스를 예측합니다.

**예제:**

```python
>>> from transformers import pipeline

>>> segmenter = pipeline(model="facebook/detr-resnet-50-panoptic")
>>> segments = segmenter("https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png")
>>> len(segments)
2

>>> segments[0]["label"]
'bird'

>>> segments[1]["label"]
'bird'

>>> type(segments[0]["mask"])  # This is a black and white mask showing where is the bird on the original image.
<class 'PIL.Image.Image'>

>>> segments[0]["mask"].size
(768, 512)
```

이 이미지 분할 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"image-segmentation"`으로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=image-segmentation)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(
    inputs: Union[str, 'Image.Image', list[str], list['Image.Image']],
    **kwargs: Any,
) -> list[dict[str, Any]] | list[list[dict[str, Any]]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/image_segmentation.py#L101)

입력으로 전달된 이미지에서 분할(마스크 및 클래스 탐지)을 수행합니다.

**매개변수:**

- **`inputs`** (`str`, `list[str]`, `PIL.Image` 또는 `list[PIL.Image]`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 HTTP(S) 링크가 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

    파이프라인은 단일 이미지 또는 이미지 배치를 받습니다. 배치의 이미지는 모두 같은 형식이어야 합니다. 즉 모두 HTTP(S) 링크이거나, 모두 로컬 경로이거나, 모두 PIL 이미지여야 합니다.

- **`subtask`** (`str`, *선택*):

    수행할 분할 작업입니다. 모델의 기능에 따라 [`semantic`, `instance`, `panoptic`] 중에서 선택합니다. 설정하지 않으면 파이프라인은 `panoptic`, `instance`, `semantic` 순서로 결정을 시도합니다.

- **`threshold`** (`float`, *선택*, 기본값 0.9):

    예측된 마스크를 걸러낼 확률 임곗값입니다.

- **`mask_threshold`** (`float`, *선택*, 기본값 0.5):

    예측된 마스크를 이진 값으로 바꿀 때 사용할 임곗값입니다.

- **`overlap_mask_area_threshold`** (`float`, *선택*, 기본값 0.5):

    작고 연결되지 않은 세그먼트를 제거하기 위한 마스크 겹침 임곗값입니다.

- **`timeout`** (`float`, *선택*, 기본값 None):

    웹에서 이미지를 가져올 때까지 기다릴 최대 시간(초)입니다. None이면 타임아웃이 설정되지 않으며 호출이 영원히 차단될 수 있습니다.

**반환값:**

입력이 단일 이미지이면 딕셔너리의 리스트를, 여러 이미지의 리스트이면 각 이미지에 해당하는 딕셔너리 리스트의 리스트를 반환합니다.

딕셔너리는 탐지된 각 객체의 마스크, 레이블, (해당하는 경우) 점수를 담으며 다음 키가 있습니다.

- **label** (`str`) -- 모델이 식별한 클래스 레이블.
- **mask** (`PIL.Image`) -- 탐지된 객체의 이진 마스크. 원본 이미지의 형상 (width, height)인 PIL 이미지입니다. 객체가 없으면 0으로 채워진 마스크를 반환합니다.
- **score** (*선택* `float`) -- 선택적으로, 모델이 레이블과 마스크로 설명되는 "객체"의 신뢰도를 추정할 수 있는 경우의 점수.


### KeypointMatchingPipeline


#### `transformers.KeypointMatchingPipeline` {#transformers.KeypointMatchingPipeline}

```python
class transformers.KeypointMatchingPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/keypoint_matching.py#L67)

`AutoModelForKeypointMatching`을 사용하는 키포인트 매칭 파이프라인입니다. 이 파이프라인은 두 이미지 사이의 키포인트를 매칭합니다.

[]()

##### `__call__`

```python
__call__(
    inputs: list[ImagePair] | ImagePair,
    threshold: float = 0.0,
    **kwargs: Any,
) -> list[Match] | list[list[Match]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/keypoint_matching.py#L96)

두 이미지의 키포인트 사이에서 일치하는 것을 찾습니다.

**매개변수:**

- **`inputs`** (`str`, `list[str]`, `PIL.Image` 또는 `list[PIL.Image]`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 http 링크가 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

    파이프라인은 단일 이미지 쌍 또는 이미지 쌍의 배치를 받으며, 배치는 문자열로 전달해야 합니다. 배치의 이미지는 모두 같은 형식이어야 합니다. 즉 모두 http 링크이거나, 모두 로컬 경로이거나, 모두 PIL 이미지여야 합니다.

- **`threshold`** (`float`, *선택*, 기본값 0.0):

    키포인트 매칭에 사용할 임곗값입니다. 매칭 점수가 이보다 낮은 키포인트는 걸러집니다. 값이 0이면 매칭된 키포인트를 모두 반환합니다.

- **`kwargs`**:

    `timeout (`float`, *선택*, 기본값 None)` 웹에서 이미지를 가져올 때까지 기다릴 최대 시간(초)입니다. None이면 타임아웃이 설정되지 않으며 호출이 영원히 차단될 수 있습니다.

**반환값:** `Union[list[Match], list[list[Match]]]`

단일 이미지 쌍을 제공하면 매칭의 리스트, 이미지 쌍의 배치를 제공하면 매칭 리스트의 리스트. 각 매칭은 다음 키가 있는 딕셔너리입니다.

- **keypoint_image_0** (`Keypoint`): 첫 번째 이미지의 키포인트(x, y 좌표).
- **keypoint_image_1** (`Keypoint`): 두 번째 이미지의 키포인트(x, y 좌표).
- **score** (`float`): 두 키포인트 사이의 매칭 점수.


### ObjectDetectionPipeline


#### `transformers.ObjectDetectionPipeline` {#transformers.ObjectDetectionPipeline}

```python
class transformers.ObjectDetectionPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/object_detection.py#L26)

`AutoModelForObjectDetection`을 사용하는 객체 탐지 파이프라인입니다. 이 파이프라인은 객체의 바운딩 박스와 클래스를 예측합니다.

**예제:**

```python
>>> from transformers import pipeline

>>> detector = pipeline(model="facebook/detr-resnet-50")
>>> detector("https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png")
[{'score': 0.997, 'label': 'bird', 'box': {'xmin': 69, 'ymin': 171, 'xmax': 396, 'ymax': 507}}, {'score': 0.999, 'label': 'bird', 'box': {'xmin': 398, 'ymin': 105, 'xmax': 767, 'ymax': 507}}]

>>> # x, y  are expressed relative to the top left hand corner.
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 객체 탐지 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"object-detection"`로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=object-detection)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(*args, **kwargs) -> list[dict[str, Any]] | list[list[dict[str, Any]]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/object_detection.py#L81)

입력으로 전달된 이미지에서 객체(바운딩 박스 및 클래스)를 탐지합니다.

**매개변수:**

- **`inputs`** (`str`, `list[str]`, `PIL.Image` 또는 `list[PIL.Image]`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 HTTP(S) 링크가 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

    파이프라인은 단일 이미지 또는 이미지 배치를 받습니다. 배치의 이미지는 모두 같은 형식이어야 합니다. 즉 모두 HTTP(S) 링크이거나, 모두 로컬 경로이거나, 모두 PIL 이미지여야 합니다.

- **`threshold`** (`float`, *선택*, 기본값 0.5):

    예측을 수행하는 데 필요한 확률입니다.

- **`timeout`** (`float`, *선택*, 기본값 None):

    웹에서 이미지를 가져올 때까지 기다릴 최대 시간(초)입니다. None이면 타임아웃이 설정되지 않으며 호출이 영원히 차단될 수 있습니다.

**반환값:**

결과가 담긴 딕셔너리의 리스트 또는 딕셔너리 리스트의 리스트. 입력이 단일 이미지이면 딕셔너리의 리스트를, 여러 이미지의 리스트이면 각 이미지에 해당하는 딕셔너리 리스트의 리스트를 반환합니다.

딕셔너리에는 다음 키가 있습니다.

- **label** (`str`) -- 모델이 식별한 클래스 레이블.
- **score** (`float`) -- 모델이 해당 레이블에 부여한 점수.
- **box** (`list[dict[str, int]]`) -- 이미지의 원래 크기를 기준으로 한 탐지된 객체의 바운딩 박스.


### VideoClassificationPipeline


#### `transformers.VideoClassificationPipeline` {#transformers.VideoClassificationPipeline}

```python
class transformers.VideoClassificationPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/video_classification.py#L41)

`AutoModelForVideoClassification`을 사용하는 비디오 분류 파이프라인입니다. 이 파이프라인은 비디오의 클래스를 예측합니다.

이 비디오 분류 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"video-classification"`로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=video-classification)를 참고하세요.

이 파이프라인은 이미지 프로세서를 사용하는 모델(VideoMAE, ViViT, TimeSformer 같은 레거시 비디오 모델)이나 비디오 프로세서를 사용하는 모델(VJEPA2 같은 최신 모델)을 지원합니다. 둘 다 있으면 비디오 프로세서가 우선하고, 둘 다 없으면 파이프라인에서 오류가 발생합니다.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`video_processor`** ([`BaseVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.BaseVideoProcessor)):

    파이프라인이 모델에 맞게 비디오 데이터를 인코딩하는 데 사용할 비디오 프로세서입니다. 이 객체는 [`BaseVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.BaseVideoProcessor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(inputs: str | list[str] | None, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/video_classification.py#L103)

입력으로 전달된 비디오에 레이블을 할당합니다.

**매개변수:**

- **`inputs`** (`str`, `list[str]`):

    파이프라인은 다음 세 가지 유형의 비디오를 처리합니다.

    - 비디오를 가리키는 http 링크가 담긴 문자열
    - 비디오의 로컬 경로가 담긴 문자열

    파이프라인은 단일 비디오 또는 비디오 배치를 받으며, 배치는 문자열로 전달해야 합니다. 배치의 비디오는 모두 같은 형식이어야 합니다. 즉 모두 http 링크이거나 모두 로컬 경로여야 합니다.

- **`top_k`** (`int`, *선택*, 기본값 5):

    파이프라인이 반환할 상위 레이블 수입니다. 제공한 숫자가 모델 설정에서 사용할 수 있는 레이블 수보다 크면 기본값으로 레이블 수를 사용합니다.

- **`num_frames`** (`int`, *선택*, 기본값 `self.model.config.num_frames`):

    분류를 실행하기 위해 비디오에서 샘플링할 프레임 수입니다. 제공하지 않으면 기본값은 모델 설정에 지정된 프레임 수입니다.

- **`frame_sampling_rate`** (`int`, *선택*, 기본값 1):

    비디오에서 프레임을 선택하는 데 사용할 샘플링 레이트입니다. 제공하지 않으면 기본값은 1이며, 즉 모든 프레임을 사용합니다.

- **`function_to_apply`** (`str`, *선택*):

    모델 출력에 적용할 함수입니다. 기본값은 회귀이면 "none", 다중 레이블 분류이면 "sigmoid", 그 외에는 "softmax"입니다. 유효한 옵션은 ["softmax", "sigmoid", "none"]입니다. 초기화 또는 호출 시 명시적으로 제공한 값이 이 기본값을 재정의합니다. 후처리를 비활성화하려면 문자열 "none"을 전달하세요.

**반환값:**

결과가 담긴 딕셔너리의 리스트 또는 딕셔너리 리스트의 리스트. 입력이 단일 비디오이면 `top_k`개 딕셔너리의 리스트를, 여러 비디오의 리스트이면 비디오에 해당하는 `top_k`개 딕셔너리 리스트의 리스트를 반환합니다.

딕셔너리에는 다음 키가 있습니다.

- **label** (`str`) -- 모델이 식별한 레이블.
- **score** (`int`) -- 모델이 해당 레이블에 부여한 점수.


### ZeroShotImageClassificationPipeline


#### `transformers.ZeroShotImageClassificationPipeline` {#transformers.ZeroShotImageClassificationPipeline}

```python
class transformers.ZeroShotImageClassificationPipeline(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/zero_shot_image_classification.py#L29)

`CLIPModel`을 사용하는 제로샷 이미지 분류 파이프라인입니다. 이 파이프라인은 이미지와 `candidate_labels` 집합을 제공하면 이미지의 클래스를 예측합니다.

**예제:**

```python
>>> from transformers import pipeline

>>> classifier = pipeline(model="google/siglip-so400m-patch14-384")
>>> classifier(
...     "https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png",
...     candidate_labels=["animals", "humans", "landscape"],
... )
[{'score': 0.965, 'label': 'animals'}, {'score': 0.03, 'label': 'humans'}, {'score': 0.005, 'label': 'landscape'}]

>>> classifier(
...     "https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png",
...     candidate_labels=["black and white", "photorealist", "painting"],
... )
[{'score': 0.996, 'label': 'black and white'}, {'score': 0.003, 'label': 'photorealist'}, {'score': 0.0, 'label': 'painting'}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 이미지 분류 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"zero-shot-image-classification"`로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=zero-shot-image-classification)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(
    image: Union[str, list[str], 'Image.Image', list['Image.Image']],
    candidate_labels: list[str],
    **kwargs: Any,
) -> list[dict[str, Any]] | list[list[dict[str, Any]]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/zero_shot_image_classification.py#L83)

입력으로 전달된 이미지에 레이블을 할당합니다.

**매개변수:**

- **`image`** (`str`, `list[str]`, `PIL.Image` 또는 `list[PIL.Image]`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 http 링크가 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

- **`candidate_labels`** (`list[str]`):

    이 이미지의 후보 레이블입니다. *hypothesis_template*을 사용해 형식을 지정합니다.

- **`hypothesis_template`** (`str`, *선택*, 기본값 `"This is a photo of {}"`):

    자리표시자를 candidate_labels로 바꿔 이미지 분류를 시도하기 위해 *candidate_labels*와 함께 사용하는 형식입니다. *candidate_labels*의 형식이 이미 지정되어 있으면 "{}"를 전달하세요.

- **`timeout`** (`float`, *선택*, 기본값 None):

    웹에서 이미지를 가져올 때까지 기다릴 최대 시간(초)입니다. None이면 타임아웃이 설정되지 않으며 호출이 영원히 차단될 수 있습니다.

**반환값:**

제안된 레이블마다 항목이 하나씩 있는 딕셔너리의 리스트. 각 딕셔너리에는 다음 키가 있습니다.

- **label** (`str`) -- 제안된 *candidate_labels* 중 하나.
- **score** (`float`) -- 모델이 해당 레이블에 부여한 점수. `logits_per_image`의 `softmax`로 계산한 0과 1 사이의 값입니다.


### ZeroShotObjectDetectionPipeline


#### `transformers.ZeroShotObjectDetectionPipeline` {#transformers.ZeroShotObjectDetectionPipeline}

```python
class transformers.ZeroShotObjectDetectionPipeline(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/zero_shot_object_detection.py#L23)

`OwlViTForObjectDetection`을 사용하는 제로샷 객체 탐지 파이프라인입니다. 이 파이프라인은 이미지와 `candidate_labels` 집합을 제공하면 객체의 바운딩 박스를 예측합니다.

**예제:**

```python
>>> from transformers import pipeline

>>> detector = pipeline(model="google/owlvit-base-patch32", task="zero-shot-object-detection")
>>> detector(
...     "http://images.cocodataset.org/val2017/000000039769.jpg",
...     candidate_labels=["cat", "couch"],
... )
[{'score': 0.287, 'label': 'cat', 'box': {'xmin': 324, 'ymin': 20, 'xmax': 640, 'ymax': 373}}, {'score': 0.254, 'label': 'cat', 'box': {'xmin': 1, 'ymin': 55, 'xmax': 315, 'ymax': 472}}, {'score': 0.121, 'label': 'couch', 'box': {'xmin': 4, 'ymin': 0, 'xmax': 642, 'ymax': 476}}]

>>> detector(
...     "https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png",
...     candidate_labels=["head", "bird"],
... )
[{'score': 0.119, 'label': 'bird', 'box': {'xmin': 71, 'ymin': 170, 'xmax': 410, 'ymax': 508}}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 객체 탐지 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"zero-shot-object-detection"`로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=zero-shot-object-detection)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(
    image: Union[str, 'Image.Image', list[dict[str, Any]]],
    candidate_labels: str | list[str] | None = None,
    **kwargs: Any,
) -> list[dict[str, Any]] | list[list[dict[str, Any]]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/zero_shot_object_detection.py#L75)

입력으로 전달된 이미지에서 객체(바운딩 박스 및 클래스)를 탐지합니다.

**매개변수:**

- **`image`** (`str`, `PIL.Image` 또는 `list[dict[str, Any]]`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 http url이 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

    이 매개변수로 이미지 리스트, 데이터셋 또는 제너레이터를 다음과 같이 직접 보낼 수 있습니다.

    ```python
    >>> from transformers import pipeline

    >>> detector = pipeline(model="google/owlvit-base-patch32", task="zero-shot-object-detection")
    >>> detector(
    ...     [
    ...         {
    ...             "image": "http://images.cocodataset.org/val2017/000000039769.jpg",
    ...             "candidate_labels": ["cat", "couch"],
    ...         },
    ...         {
    ...             "image": "http://images.cocodataset.org/val2017/000000039769.jpg",
    ...             "candidate_labels": ["cat", "couch"],
    ...         },
    ...     ]
    ... )
    [[{'score': 0.287, 'label': 'cat', 'box': {'xmin': 324, 'ymin': 20, 'xmax': 640, 'ymax': 373}}, {'score': 0.25, 'label': 'cat', 'box': {'xmin': 1, 'ymin': 55, 'xmax': 315, 'ymax': 472}}, {'score': 0.121, 'label': 'couch', 'box': {'xmin': 4, 'ymin': 0, 'xmax': 642, 'ymax': 476}}], [{'score': 0.287, 'label': 'cat', 'box': {'xmin': 324, 'ymin': 20, 'xmax': 640, 'ymax': 373}}, {'score': 0.254, 'label': 'cat', 'box': {'xmin': 1, 'ymin': 55, 'xmax': 315, 'ymax': 472}}, {'score': 0.121, 'label': 'couch', 'box': {'xmin': 4, 'ymin': 0, 'xmax': 642, 'ymax': 476}}]]
    ```

- **`candidate_labels`** (`str` 또는 `list[str]` 또는 `list[list[str]]`):

    모델이 이미지에서 인식해야 하는 대상입니다.

- **`threshold`** (`float`, *선택*, 기본값 0.1):

    예측을 수행하는 데 필요한 확률입니다.

- **`top_k`** (`int`, *선택*, 기본값 None):

    파이프라인이 반환할 상위 예측 수입니다. 제공한 숫자가 `None`이거나 사용할 수 있는 예측 수보다 크면 기본값으로 예측 수를 사용합니다.

- **`timeout`** (`float`, *선택*, 기본값 None):

    웹에서 이미지를 가져올 때까지 기다릴 최대 시간(초)입니다. None이면 타임아웃이 설정되지 않으며 호출이 영원히 차단될 수 있습니다.

**반환값:**

예측 결과가 담긴 리스트의 리스트. 입력 이미지마다 리스트가 하나씩 있습니다. 각 리스트에는 다음 키가 있는 딕셔너리가 들어 있습니다.

- **label** (`str`) -- 찾은 객체에 해당하는 텍스트 쿼리.
- **score** (`float`) -- 객체에 해당하는 점수(0과 1 사이).
- **box** (`dict[str,int]`) -- 이미지의 원래 크기를 기준으로 한 탐지된 객체의 바운딩 박스. `x_min`, `x_max`, `y_min`, `y_max` 키가 있는 딕셔너리입니다.


## 자연어 처리

자연어 처리 작업에 사용할 수 있는 파이프라인은 다음과 같습니다.

### DecisionPipeline

!!! warning

    결정 모델, `decision` 파이프라인, `DecisionConfig`는 실험적입니다. 이들의 API는 사용 중단 절차 없이 언제든지 변경될 수 있습니다.


각 호출은 질문을 함께 전달합니다. 요청 `{"state": ..., "questions": ...}` 또는 `questions`와 함께 상태를 전달합니다.

```python
from transformers import pipeline

decide = pipeline("decision", model="autotrust/GEV-26B-Decide")
decide(
    {
        "state": "I was charged twice for my order and want a refund.",
        "questions": {"refund": {"type": "noul", "instructions": "Is a refund requested?"}},
    }
)
```

이미지는 System One API에서처럼 `assets`로 전달합니다. 상태, 지시 또는 기준에 있는 각 자리표시자는 해당 이미지로 대체됩니다. 에셋은 `{"type": "image", "format": "png", "data_base64": ...}`, PIL 이미지, 경로 또는 URL이며, 모델에는 이미지를 처리하는 프로세서가 필요합니다.

```python
decide(
    {
        "state": "The customer sent photo-1 and asks if it is damaged.",
        "assets": {"photo-1": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/coco_sample.png"},
        "questions": {"damaged": {"type": "noul", "instructions": "Is the product in the photo damaged?"}},
    }
)
```


#### `transformers.DecisionPipeline` {#transformers.DecisionPipeline}

```python
class transformers.DecisionPipeline(
    *args,
    decision_config: DecisionConfig | str | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/decision.py#L15)

결정 파이프라인입니다. 프롬프트당 한 번의 순방향 패스로 `state`에 대한 유형이 지정된 질문(`choice`, `score`, `noul`)에 답하고 모든 선택지의 확률을 제공합니다(Jev 계열 모델의 System One API). 결정 설정([`DecisionConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.DecisionConfig) 참고)은 모델 옆이나 `decision_config`로 지정한 저장소에 있습니다. 결정 모델(`XxxForDecision`)은 선택지의 점수를 직접 매기고, 그 외의 모델은 선택지 레이블의 다음 토큰 로짓으로 점수를 매기므로 어떤 채팅 모델이든 답할 수 있습니다.

**예제:**

```python
>>> from transformers import pipeline

>>> decide = pipeline("decision", model="Qwen/Qwen2.5-0.5B-Instruct")
>>> answers = decide(
...     {
...         "state": "I was charged twice for my order and want a refund.",
...         "questions": {"refund": {"type": "noul", "instructions": "Is a refund requested?"}},
...     }
... )
>>> answers["refund"]["type"]
'noul'
```

호출 인수: inputs (`dict`, `str` 또는 `list`): `{"state": ..., "questions": {name: {"type": ..., "instructions": ..., "criteria": ...}}}` 또는 그 JSON입니다. `type`은 `choice`(`criteria`가 선택지를 설명에 매핑함), `score`(`criteria`가 가장 낮은 것부터 수준을 나열함), `noul`(선택적인 `criteria`가 `true`와 `false`를 설명함) 중 하나입니다. System One API에서처럼 요청에 `assets`를 담을 수 있습니다. questions (`dict`, *선택*): 요청의 `state`인 입력에 대해 물을 질문입니다. assets (`dict`, *선택*): 자리표시자를 키로 하는 이미지입니다. 상태, 지시 또는 기준의 문자열에 자리표시자가 나타나는 모든 곳에서 모델은 이미지를 봅니다. 이미지는 System One 에셋(`{"type": "image", "format": "png", "data_base64": ...}`), PIL 이미지, 경로 또는 URL입니다. 이미지를 처리하는 프로세서가 있는 모델이 필요합니다.

`dict`(또는 `dict`의 리스트)를 반환합니다. 질문 이름을 키로 하는 답변이며 System One 형식입니다.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(inputs, *args, num_workers=None, batch_size=None, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L1244)


#### `transformers.DecisionConfig` {#transformers.DecisionConfig}

```python
class transformers.DecisionConfig(
    labels: dict[str, list[str]] = <factory>,
    temperature: dict[str, float | int] = <factory>,
    chat_template: str | None = None,
    noul_options: list[str] = <factory>,
    sanitize_control_tokens: bool = True,
    adapter: str | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/decision/configuration_utils.py#L30)

결정 모델의 설정으로, `decision.json`으로 저장됩니다(채팅 템플릿은 `decision_template.jinja`로 저장됨).

**매개변수:**

- **`labels`** (`dict[str, list[str]]`, *선택*):

    로짓에서 선택지를 읽는 헤드를 위한, 질문 유형별 선택지의 단일 토큰 레이블입니다. 기본값은 `noul`이면 `Yes`/`No`, 그 외에는 `A`, `B`, `C`, ...입니다.

- **`temperature`** (`dict[str, float]`, *선택*):

    소프트맥스 전에 선택지 점수에 적용하는 질문 유형별 온도입니다. 기본값은 1입니다.

- **`chat_template`** (`str`, *선택*):

    `question`(질문당 프롬프트 하나) 또는 `questions`(모든 질문에 프롬프트 하나)와 함께 `state`를 렌더링하는 Jinja 템플릿입니다. 기본값은 토크나이저 채팅 템플릿에 담긴 일반 프롬프트입니다.

- **`noul_options`** (`list[str]`, *선택*, 기본값 `["true", "false"]`):

    템플릿이 `noul` 질문의 두 선택지를 받는 순서입니다.

- **`sanitize_control_tokens`** (`bool`, *선택*, 기본값 `True`):

    요청의 제어 토큰을 텍스트로 인코딩할지 여부입니다. 제어 토큰을 직접 이스케이프하는 템플릿은 원래 코드의 입력 id를 유지하기 위해 이를 비활성화합니다.

- **`adapter`** (`str`, *선택*):

    파이프라인이 모델에 불러올 LoRA의 하위 폴더입니다. LoRA를 루트에 두지 않은 저장소에 사용합니다.

##### `get_logits_processor` {#transformers.DecisionConfig.get_logits_processor}

```python
get_logits_processor(question_type: str)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/decision/configuration_utils.py#L63)

`question_type` 유형 질문의 선택지 점수에 적용하는 [`LogitsProcessorList`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessorList).

##### `prepare_inputs` {#transformers.DecisionConfig.prepare_inputs}

```python
prepare_inputs(request, processor) -> list[tuple[dict, list]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/decision/configuration_utils.py#L78)

`request`의 각 프롬프트를 토큰화한 `(inputs, questions)`. `prepare_inputs`를 참고하세요.


### FillMaskPipeline


#### `transformers.FillMaskPipeline` {#transformers.FillMaskPipeline}

```python
class transformers.FillMaskPipeline(
    model: PreTrainedModel,
    tokenizer: PreTrainedTokenizer | None = None,
    feature_extractor: PreTrainedFeatureExtractor | None = None,
    image_processor: BaseImageProcessor | None = None,
    video_processor: BaseVideoProcessor | None = None,
    processor: ProcessorMixin | None = None,
    task: str = '',
    device: int | torch.device | None = None,
    binary_output: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/fill_mask.py#L28)

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

- **`top_k`** (`int`, *선택*, 기본값 5):

    반환할 예측 수입니다.

- **`targets`** (`str` 또는 `list[str]`, *선택*):

    전달하면 모델은 전체 어휘를 조회하는 대신 전달된 대상으로 점수를 제한합니다. 제공한 대상이 모델 어휘에 없으면 토큰화한 뒤 결과의 첫 번째 토큰을 사용합니다(경고가 표시되며 더 느릴 수 있음).

- **`tokenizer_kwargs`** (`dict`, *선택*):

    토크나이저에 전달되는 추가 키워드 인수 딕셔너리입니다.

[]()

##### `__call__`

```python
__call__(
    inputs: str | list[str],
    **kwargs: Any,
) -> list[dict[str, Any]] | list[list[dict[str, Any]]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/fill_mask.py#L234)

입력으로 주어진 텍스트에서 마스킹된 토큰을 채웁니다.

**매개변수:**

- **`inputs`** (`str` 또는 `list[str]`):

    마스킹된 토큰이 있는 하나 이상의 텍스트(또는 프롬프트 리스트 하나)입니다.

- **`targets`** (`str` 또는 `list[str]`, *선택*):

    전달하면 모델은 전체 어휘를 조회하는 대신 전달된 대상으로 점수를 제한합니다. 제공한 대상이 모델 어휘에 없으면 토큰화한 뒤 결과의 첫 번째 토큰을 사용합니다(경고가 표시되며 더 느릴 수 있음).

- **`top_k`** (`int`, *선택*):

    전달하면 반환할 예측 수를 재정의합니다.

**반환값:** `dict`의 리스트 또는 리스트의 리스트

각 결과는 다음 키가 있는 딕셔너리의 리스트로 제공됩니다.

- **sequence** (`str`) -- 마스크 토큰 예측이 채워진 해당 입력.
- **score** (`float`) -- 해당 확률.
- **token** (`int`) -- 예측된 토큰 id(마스킹된 토큰을 대체함).
- **token_str** (`str`) -- 예측된 토큰(마스킹된 토큰을 대체함).


### TableQuestionAnsweringPipeline


#### `transformers.TableQuestionAnsweringPipeline` {#transformers.TableQuestionAnsweringPipeline}

```python
class transformers.TableQuestionAnsweringPipeline(
    args_parser=TableQuestionAnsweringArgumentHandler(),
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/table_question_answering.py#L82)

`ModelForTableQuestionAnswering`을 사용하는 표 질의응답 파이프라인입니다. 이 파이프라인은 PyTorch에서만 사용할 수 있습니다.

사용하는 모델이 설정 파일(`generation_config.json`)에서 이 생성 매개변수를 명시적으로 설정하지 않으면 다음 기본값을 사용합니다.

- max_new_tokens: 256

**예제:**

```python
>>> from transformers import pipeline

>>> oracle = pipeline(model="google/tapas-base-finetuned-wtq")
>>> table = {
...     "Repository": ["Transformers", "Datasets", "Tokenizers"],
...     "Stars": ["36542", "4512", "3934"],
...     "Contributors": ["651", "77", "34"],
...     "Programming language": ["Python", "Python", "Rust, Python and NodeJS"],
... }
>>> oracle(query="How many stars does the transformers repository have?", table=table)
{'answer': 'AVERAGE > 36542', 'coordinates': [(0, 1)], 'cells': ['36542'], 'aggregator': 'AVERAGE'}
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 표 질의응답 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"table-question-answering"`로 불러올 수 있습니다.

이 파이프라인은 표 형식 질의응답 작업으로 파인튜닝된 모델을 사용할 수 있습니다. 사용할 수 있는 모델의 최신 목록은 [huggingface.co/models](https://huggingface.co/models?filter=table-question-answering)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/table_question_answering.py#L221)

표에 따라 질의에 답합니다. 파이프라인은 아래에 자세히 설명하는 여러 유형의 입력을 받습니다.

- `pipeline(table, query)`
- `pipeline(table, [query])`
- `pipeline(table=table, query=query)`
- `pipeline(table=table, query=[query])`
- `pipeline({"table": table, "query": query})`
- `pipeline({"table": table, "query": [query]})`
- `pipeline([{"table": table, "query": query}, {"table": table, "query": query}])`

`table` 인수는 전체 표를 담은 딕셔너리이거나 그 딕셔너리로 만든 DataFrame이어야 합니다.

**예제:**

```python
data = {
    "actors": ["brad pitt", "leonardo di caprio", "george clooney"],
    "age": ["56", "45", "59"],
    "number of movies": ["87", "53", "69"],
    "date of birth": ["7 february 1967", "10 june 1996", "28 november 1967"],
}
```

이 딕셔너리는 그대로 전달하거나 pandas DataFrame으로 변환할 수 있습니다.

**예제:**

```python
import pandas as pd

table = pd.DataFrame.from_dict(data)
```

**매개변수:**

- **`table`** (`pd.DataFrame` 또는 `Dict`):

    모든 표 값을 담은 Pandas DataFrame 또는 DataFrame으로 변환될 딕셔너리입니다. 딕셔너리의 예는 위를 참고하세요.

- **`query`** (`str` 또는 `list[str]`):

    표와 함께 모델에 보낼 질의 또는 질의 리스트입니다.

- **`sequential`** (`bool`, *선택*, 기본값 `False`):

    추론을 순차적으로 할지 배치로 할지 여부입니다. 배치가 더 빠르지만, SQA 같은 모델은 대화형이라는 특성상 시퀀스 안의 관계를 추출하기 위해 추론을 순차적으로 수행해야 합니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `False`):

    패딩을 활성화하고 제어합니다. 다음 값을 받습니다.

    - `True` 또는 `'longest'`: 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`(기본값): 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`truncation`** (`bool`, `str` 또는 `TapasTruncationStrategy`, *선택*, 기본값 `False`):

    잘라내기를 활성화하고 제어합니다. 다음 값을 받습니다.

    - `True` 또는 `'drop_rows_to_fit'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 표에서 행을 하나씩 제거하며 잘라냅니다.
    - `False` 또는 `'do_not_truncate'`(기본값): 잘라내지 않습니다(즉 모델의 최대 허용 입력 크기보다 긴 시퀀스가 있는 배치를 출력할 수 있음).

**반환값:** `A dictionary or a list of dictionaries containing results`

각 결과는 다음 키가 있는 딕셔너리입니다.

- **answer** (`str`) -- 표를 바탕으로 한 질의의 답변. 집계기가 있으면 답변 앞에 `AGGREGATOR >`가 붙습니다.
- **coordinates** (`list[tuple[int, int]]`) -- 답변 셀의 좌표.
- **cells** (`list[str]`) -- 답변 셀 값으로 이루어진 문자열 리스트.
- **aggregator** (`str`) -- 모델에 집계기가 있으면 그 집계기를 반환합니다.


### TextClassificationPipeline


#### `transformers.TextClassificationPipeline` {#transformers.TextClassificationPipeline}

```python
class transformers.TextClassificationPipeline(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/text_classification.py#L43)

`ModelForSequenceClassification`을 사용하는 텍스트 분류 파이프라인입니다. 자세한 내용은 [시퀀스 분류 예제](../pipeline_tutorial.md#sequence-classification)를 참고하세요.

**예제:**

```python
>>> from transformers import pipeline

>>> classifier = pipeline(model="distilbert/distilbert-base-uncased-finetuned-sst-2-english")
>>> classifier("This movie is disgustingly good !")
[{'label': 'POSITIVE', 'score': 1.0}]

>>> classifier("Director tried too much.")
[{'label': 'NEGATIVE', 'score': 0.996}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 텍스트 분류 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"sentiment-analysis"`(긍정적 또는 부정적 감정에 따라 시퀀스를 분류)로 불러올 수 있습니다.

여러 분류 레이블을 사용할 수 있으면(`model.config.num_labels >= 2`) 파이프라인은 결과에 소프트맥스를 실행합니다. 레이블이 하나이면 결과에 시그모이드를 실행합니다. 회귀 작업(`model.config.problem_type == "regression"`)이면 출력에 어떤 함수도 적용하지 않습니다.

이 파이프라인은 시퀀스 분류 작업으로 파인튜닝된 모델을 사용할 수 있습니다. 사용할 수 있는 모델의 최신 목록은 [huggingface.co/models](https://huggingface.co/models?filter=text-classification)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

- **`function_to_apply`** (`str`, *선택*, 기본값 `"default"`):

    점수를 구하기 위해 모델 출력에 적용할 함수입니다. 다음 네 가지 값을 받습니다.

    - `"default"`: 모델에 레이블이 하나이면 출력에 시그모이드 함수를 적용합니다. 레이블이 여러 개이면 출력에 소프트맥스 함수를 적용합니다. 회귀 작업이면 출력에 어떤 함수도 적용하지 않습니다.
    - `"sigmoid"`: 출력에 시그모이드 함수를 적용합니다.
    - `"softmax"`: 출력에 소프트맥스 함수를 적용합니다.
    - `"none"`: 출력에 어떤 함수도 적용하지 않습니다.

[]()

##### `__call__`

```python
__call__(
    inputs: str | list[str] | dict[str, str] | list[dict[str, str]],
    **kwargs: Any,
) -> list[dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/text_classification.py#L105)

입력으로 주어진 텍스트를 분류합니다.

**매개변수:**

- **`inputs`** (`str` 또는 `list[str]` 또는 `dict[str]` 또는 `list[dict[str]]`):

    분류할 하나 이상의 텍스트입니다. 분류에 텍스트 쌍을 사용하려면 `{"text", "text_pair"}` 키가 있는 딕셔너리 또는 그러한 딕셔너리의 리스트를 보낼 수 있습니다.

- **`top_k`** (`int`, *선택*, 기본값 `1`):

    반환할 결과 수입니다.

- **`function_to_apply`** (`str`, *선택*, 기본값 `"default"`):

    점수를 구하기 위해 모델 출력에 적용할 함수입니다. 다음 네 가지 값을 받습니다.

    이 인수를 지정하지 않으면 레이블 수에 따라 다음 함수를 적용합니다.

    - 문제 유형이 회귀이면 출력에 어떤 함수도 적용하지 않습니다.
    - 모델에 레이블이 하나이면 출력에 시그모이드 함수를 적용합니다.
    - 모델에 레이블이 여러 개이면 출력에 소프트맥스 함수를 적용합니다.

    가능한 값은 다음과 같습니다.

    - `"sigmoid"`: 출력에 시그모이드 함수를 적용합니다.
    - `"softmax"`: 출력에 소프트맥스 함수를 적용합니다.
    - `"none"`: 출력에 어떤 함수도 적용하지 않습니다.

**반환값:** `dict`의 리스트

각 결과는 다음 키가 있는 딕셔너리의 리스트로 제공됩니다.

- **label** (`str`) -- 예측된 레이블.
- **score** (`float`) -- 해당 확률.

`top_k`를 사용하면 레이블마다 이러한 딕셔너리를 하나씩 반환합니다.


### TextGenerationPipeline


#### `transformers.TextGenerationPipeline` {#transformers.TextGenerationPipeline}

```python
class transformers.TextGenerationPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/text_generation.py#L23)

`ModelWithLMHead` 또는 `ModelForCausalLM`을 사용하는 언어 생성 파이프라인입니다. 이 파이프라인은 지정한 텍스트 프롬프트 뒤에 올 단어를 예측합니다. 기반 모델이 대화형 모델이면 하나 이상의 채팅도 받을 수 있으며, 이 경우 파이프라인은 채팅 모드로 작동해 응답을 추가하며 채팅을 이어 갑니다. 각 채팅은 딕셔너리의 리스트 형식이며, 각 딕셔너리에는 "role"과 "content" 키가 있습니다.

사용하는 모델이 설정 파일(`generation_config.json`)에서 이 생성 매개변수를 명시적으로 설정하지 않으면 다음 기본값을 사용합니다.

- max_new_tokens: 256
- do_sample: True
- temperature: 0.7

**예제:**

```python
>>> from transformers import pipeline

>>> generator = pipeline(model="openai-community/gpt2")
>>> generator("I can't believe you did such a ", do_sample=False)
[{'generated_text': "I can't believe you did such a icky thing to me. I'm so sorry. I'm so sorry. I'm so sorry. I'm so sorry. I'm so sorry. I'm so sorry. I'm so sorry. I"}]

>>> # These parameters will return suggestions, and only the newly created text making it easier for prompting suggestions.
>>> outputs = generator("My tart needs some", num_return_sequences=4, return_full_text=False)
```

```python
>>> from transformers import pipeline

>>> generator = pipeline(model="HuggingFaceH4/zephyr-7b-beta")
>>> # Zephyr-beta is a conversational model, so let's pass it a chat instead of a single string
>>> generator([{"role": "user", "content": "What is the capital of France? Answer in one word."}], do_sample=False, max_new_tokens=2)
[{'generated_text': [{'role': 'user', 'content': 'What is the capital of France? Answer in one word.'}, {'role': 'assistant', 'content': 'Paris'}]}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요. 이 파이프라인에 텍스트 생성 매개변수를 전달해 중지 기준, 디코딩 전략 등을 제어할 수 있습니다. 텍스트 생성 매개변수에 대한 자세한 내용은 [텍스트 생성 전략](../generation_strategies.md)과 [텍스트 생성](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation)에서 알아보세요.

이 언어 생성 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"text-generation"`으로 불러올 수 있습니다.

이 파이프라인은 자기회귀 언어 모델링 목표로 학습된 모델을 사용할 수 있습니다. [huggingface.co/models]에서 사용할 수 있는 [텍스트 완성 모델](https://huggingface.co/models?filter=text-generation) 목록과 [대화형 모델](https://huggingface.co/models?other=conversational) 목록을 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(text_inputs, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/text_generation.py#L253)

입력으로 주어진 프롬프트를 완성합니다.

**매개변수:**

- **`text_inputs`** (`str`, `list[str]`, `ChatType` 또는 `list[ChatType]`):

    완성할 하나 이상의 프롬프트(또는 프롬프트 리스트 하나)입니다. 문자열 또는 문자열 리스트를 전달하면 이 파이프라인은 각 프롬프트를 이어서 작성합니다. 또는 "role"과 "content" 키가 있는 딕셔너리 리스트 형식의 "채팅"이나 그러한 채팅의 리스트를 전달할 수 있습니다. 채팅을 전달하면 모델에 전달하기 전에 모델의 채팅 템플릿으로 형식을 지정합니다.

- **`return_tensors`** (`bool`, *선택*, 기본값 `False`):

    출력에 예측 텐서(토큰 인덱스)를 반환합니다. `True`로 설정하면 디코딩된 텍스트는 반환하지 않습니다.

- **`return_text`** (`bool`, *선택*):

    출력에 디코딩된 텍스트를 반환합니다.

- **`return_full_text`** (`bool`, *선택*, 기본값 `True`):

    `False`로 설정하면 추가된 텍스트만 반환하고, 그렇지 않으면 전체 텍스트를 반환합니다. `return_text`와 동시에 지정할 수 없습니다.

- **`clean_up_tokenization_spaces`** (`bool`, *선택*):

    텍스트 출력에서 있을 수 있는 불필요한 공백을 정리할지 여부입니다. 기본값은 토크나이저의 `clean_up_tokenization_spaces` 설정입니다.

- **`continue_final_message`** ( `bool`, *선택*):

    모델이 새 메시지를 시작하는 대신 입력 채팅의 마지막 메시지를 이어서 작성하기를 원한다는 것을 나타내며, 응답을 "미리 채울" 수 있게 합니다. 기본적으로 입력 채팅의 마지막 메시지가 `assistant` 역할이면 `True`, 그렇지 않으면 `False`이지만, 이 플래그를 설정해 이 동작을 직접 재정의할 수 있습니다.

- **`prefix`** (`str`, *선택*):

    프롬프트에 추가할 접두사입니다.

- **`stop_sequence`** (`str` 또는 `list[str]`, *선택*):

    생성되면 생성을 중지하는 하나 이상의 문자열입니다. 중지 문자열은 출력에 포함됩니다.

- **`handle_long_generation`** (`str`, *선택*):

    기본적으로 이 파이프라인은 긴 생성(어떤 식으로든 모델의 최대 길이를 초과하는 생성)을 처리하지 않습니다. 이 문제를 완벽하게 해결할 방법은 없습니다(자세한 정보 :https://github.com/huggingface/transformers/issues/14033#issuecomment-948385227). 이 인수는 사용 사례에 따라 이 문제를 우회하는 일반적인 전략을 제공합니다.

    - `None`: 특별한 일이 일어나지 않는 기본 전략
    - `"hole"`: 입력의 왼쪽을 잘라내고 생성이 이루어질 만큼 충분히 넓은 공간을 남깁니다(프롬프트가 많이 잘릴 수 있으며, 생성이 모델 용량을 초과하는 경우에는 적합하지 않음)

- **`tokenizer_encode_kwargs`** (`dict`, *선택*):

    토크나이저의 인코딩 단계에 전달할 추가 키워드 인수입니다. 텍스트 입력이 채팅이면 `apply_chat_template`에, 그렇지 않으면 `__call__`에 전달됩니다.

- **`generate_kwargs`** (`dict`, *선택*):

    모델의 generate 메서드에 전달할 추가 키워드 인수입니다(generate 메서드는 [여기](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation)를 참고하세요).

**반환값:** `dict`의 리스트 또는 리스트의 리스트

다음 딕셔너리 중 하나를 반환합니다(`generated_text`와 `generated_token_ids`를 함께 반환할 수는 없음).

- **generated_text** (`str`, `return_text=True`일 때 있음) -- 생성된 텍스트.
- **generated_token_ids** (`torch.Tensor`, `return_tensors=True`일 때 있음) -- 생성된 텍스트의 토큰 id.


### TokenClassificationPipeline


#### `transformers.TokenClassificationPipeline` {#transformers.TokenClassificationPipeline}

```python
class transformers.TokenClassificationPipeline(
    args_parser=TokenClassificationArgumentHandler(),
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/token_classification.py#L91)

`ModelForTokenClassification`을 사용하는 개체명 인식 파이프라인입니다. 자세한 내용은 [개체명 인식 예제](../pipeline_tutorial.md#named-entity-recognition)를 참고하세요.

**예제:**

```python
>>> from transformers import pipeline

>>> token_classifier = pipeline(model="Jean-Baptiste/camembert-ner", aggregation_strategy="simple")
>>> sentence = "Je m'appelle jean-baptiste et je vis à montréal"
>>> tokens = token_classifier(sentence)
>>> tokens
[{'entity_group': 'PER', 'score': 0.9931, 'word': 'jean-baptiste', 'start': 12, 'end': 26}, {'entity_group': 'LOC', 'score': 0.998, 'word': 'montréal', 'start': 38, 'end': 47}]

>>> token = tokens[0]
>>> # Start and end provide an easy way to highlight words in the original text.
>>> sentence[token["start"] : token["end"]]
' jean-baptiste'

>>> # Some models use the same idea to do part of speech.
>>> syntaxer = pipeline(model="vblagoje/bert-english-uncased-finetuned-pos", aggregation_strategy="simple")
>>> syntaxer("My name is Sarah and I live in London")
[{'entity_group': 'PRON', 'score': 0.999, 'word': 'my', 'start': 0, 'end': 2}, {'entity_group': 'NOUN', 'score': 0.997, 'word': 'name', 'start': 3, 'end': 7}, {'entity_group': 'AUX', 'score': 0.994, 'word': 'is', 'start': 8, 'end': 10}, {'entity_group': 'PROPN', 'score': 0.999, 'word': 'sarah', 'start': 11, 'end': 16}, {'entity_group': 'CCONJ', 'score': 0.999, 'word': 'and', 'start': 17, 'end': 20}, {'entity_group': 'PRON', 'score': 0.999, 'word': 'i', 'start': 21, 'end': 22}, {'entity_group': 'VERB', 'score': 0.998, 'word': 'live', 'start': 23, 'end': 27}, {'entity_group': 'ADP', 'score': 0.999, 'word': 'in', 'start': 28, 'end': 30}, {'entity_group': 'PROPN', 'score': 0.999, 'word': 'london', 'start': 31, 'end': 37}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 토큰 인식 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"ner"`(시퀀스에서 토큰의 클래스, 즉 인물, 조직, 위치 또는 기타를 예측)로 불러올 수 있습니다.

이 파이프라인은 토큰 분류 작업으로 파인튜닝된 모델을 사용할 수 있습니다. 사용할 수 있는 모델의 최신 목록은 [huggingface.co/models](https://huggingface.co/models?filter=token-classification)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

- **`ignore_labels`** (`list[str]`, 기본값 `["O"]`):

    무시할 레이블의 리스트입니다.

- **`stride`** (`int`, *선택*):

    stride를 제공하면 파이프라인을 전체 텍스트에 적용합니다. 텍스트는 model_max_length 크기의 청크로 분할됩니다. 빠른 토크나이저를 사용하고 `aggregation_strategy`가 `NONE`이 아닐 때만 작동합니다. 이 인수의 값은 청크 사이에 겹치는 토큰 수를 정의합니다. 즉 모델은 단계마다 `tokenizer.model_max_length - stride`개의 토큰만큼 앞으로 이동합니다.

- **`aggregation_strategy`** (`str`, *선택*, 기본값 `"none"`):

    모델 예측을 바탕으로 토큰을 결합할지, 그리고 어떻게 결합할지 정하는 전략입니다.

    - "none": 집계를 하지 않고 모델의 원시 결과를 그대로 반환합니다.
    - "simple": 기본 스키마에 따라 개체를 묶으려고 시도합니다. (A, B-TAG), (B, I-TAG), (C, I-TAG), (D, B-TAG2) (E, B-TAG2)는 [{"word": ABC, "entity": "TAG"}, {"word": "D", "entity": "TAG2"}, {"word": "E", "entity": "TAG2"}]가 됩니다. 연속된 두 B 태그는 서로 다른 개체가 됩니다. 단어 기반 언어에서는 단어가 원치 않게 분할될 수 있습니다. Microsoft가 [{"word": "Micro", "entity": "ENTERPRISE"}, {"word": "soft", "entity": "NAME"}]으로 태깅되는 경우를 생각해 보세요. 이를 완화하고 단어의 모호함을 없애는 방법은 FIRST, MAX, AVERAGE를 참고하세요(그 의미를 지원하는 언어, 즉 기본적으로 공백으로 토큰을 구분하는 언어). 이 완화 방법은 실제 단어에만 작동하며, "New york"은 여전히 서로 다른 두 개체로 태깅될 수 있습니다.
    - "first": (단어 기반 모델에서만 작동) 단어에 서로 다른 태그가 붙을 수 없다는 점을 제외하면 `SIMPLE` 전략을 사용합니다. 모호한 경우 단어의 첫 번째 토큰의 태그를 사용합니다.
    - "average": (단어 기반 모델에서만 작동) 단어에 서로 다른 태그가 붙을 수 없다는 점을 제외하면 `SIMPLE` 전략을 사용합니다. 먼저 토큰 전체의 점수를 평균한 다음 최대 레이블을 적용합니다.
    - "max": (단어 기반 모델에서만 작동) 단어에 서로 다른 태그가 붙을 수 없다는 점을 제외하면 `SIMPLE` 전략을 사용합니다. 단어의 개체는 점수가 가장 높은 토큰의 개체가 됩니다.

[]()

##### `__call__`

```python
__call__(
    inputs: str | list[str],
    **kwargs: Any,
) -> list[dict[str, str]] | list[list[dict[str, str]]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/token_classification.py#L210)

입력으로 주어진 텍스트의 각 토큰을 분류합니다.

**매개변수:**

- **`inputs`** (`str` 또는 `List[str]`):

    토큰 분류를 할 하나 이상의 텍스트(또는 텍스트 리스트 하나)입니다. `is_split_into_words=True`이면 미리 토큰화되어 있을 수 있습니다.

**반환값:** `dict`의 리스트 또는 리스트의 리스트

각 결과는 다음 키가 있는 딕셔너리의 리스트로 제공됩니다(해당 입력의 토큰마다 하나, 또는 이 파이프라인을 aggregation_strategy로 인스턴스화했다면 개체마다 하나).

- **word** (`str`) -- 분류된 토큰/단어. 선택된 토큰을 디코딩해 얻습니다. 원래 문장에 있는 정확한 문자열을 원하면 `start`와 `end`를 사용하세요.
- **score** (`float`) -- `entity`의 해당 확률.
- **entity** (`str`) -- 해당 토큰/단어에 대해 예측된 개체(*aggregation_strategy*가 `"none"`이 아니면 이름은 *entity_group*입니다.
- **index** (`int`, `aggregation_strategy="none"`일 때만 있음) -- 문장에서 해당 토큰의 인덱스.
- **start** (`int`, *선택*) -- 문장에서 해당 개체가 시작하는 인덱스. 토크나이저에서 오프셋을 사용할 수 있는 경우에만 있습니다.
- **end** (`int`, *선택*) -- 문장에서 해당 개체가 끝나는 인덱스. 토크나이저에서 오프셋을 사용할 수 있는 경우에만 있습니다.

##### `gather_pre_entities` {#transformers.TokenClassificationPipeline.gather_pre_entities}

```python
gather_pre_entities(
    sentence: str,
    input_ids: np.ndarray,
    scores: np.ndarray,
    offset_mapping: list[tuple[int, int]] | None,
    special_tokens_mask: np.ndarray,
    aggregation_strategy: AggregationStrategy,
    word_ids: list[int | None] | None = None,
    word_to_chars_map: list[tuple[int, int]] | None = None,
) -> list[dict]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/token_classification.py#L398)

여러 numpy 배열을 집계에 필요한 모든 정보가 담긴 딕셔너리로 결합합니다.

##### `aggregate_words` {#transformers.TokenClassificationPipeline.aggregate_words}

```python
aggregate_words(
    entities: list[dict],
    aggregation_strategy: AggregationStrategy,
) -> list[dict]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/token_classification.py#L522)

지정한 단어에서 서로 일치하지 않는 토큰을 재정의해 단어 경계에서 강제로 일치시킵니다.

**예제:**

micro|soft| com|pany| B-ENT I-NAME I-ENT I-ENT는 first 전략에 따라 다음과 같이 다시 작성됩니다. microsoft|

company| B-ENT I-ENT

##### `group_sub_entities` {#transformers.TokenClassificationPipeline.group_sub_entities}

```python
group_sub_entities(entities: list[dict]) -> dict
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/token_classification.py#L550)

같은 개체로 예측된 인접한 토큰을 함께 묶습니다.

**매개변수:**

- **`entities`** (`dict`):

    파이프라인이 예측한 개체입니다.

##### `group_entities` {#transformers.TokenClassificationPipeline.group_entities}

```python
group_entities(entities: list[dict]) -> list[dict]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/token_classification.py#L585)

같은 개체로 예측된 인접한 토큰을 찾아 함께 묶습니다.

**매개변수:**

- **`entities`** (`dict`):

    파이프라인이 예측한 개체입니다.


### ZeroShotClassificationPipeline


#### `transformers.ZeroShotClassificationPipeline` {#transformers.ZeroShotClassificationPipeline}

```python
class transformers.ZeroShotClassificationPipeline(
    args_parser=ZeroShotClassificationArgumentHandler(),
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/zero_shot_classification.py#L44)

NLI(자연어 추론) 작업으로 학습된 `ModelForSequenceClassification`을 사용하는 NLI 기반 제로샷 분류 파이프라인입니다. `text-classification` 파이프라인과 동등하지만, 이 모델은 잠재적 클래스 수를 하드코딩할 필요가 없으며 런타임에 선택할 수 있습니다. 보통 더 느리지만 **훨씬** 더 유연합니다.

시퀀스와 레이블을 어떤 조합으로든 전달할 수 있으며, 각 조합은 전제/가설 쌍으로 만들어져 사전 학습된 모델에 전달됩니다. 그런 다음 *entailment*의 로짓을 후보 레이블이 유효하다는 로짓으로 사용합니다. 어떤 NLI 모델이든 사용할 수 있지만, *entailment* 레이블의 id가 모델 설정의 `transformers.PreTrainedConfig.label2id`에 포함되어 있어야 합니다.

**예제:**

```python
>>> from transformers import pipeline

>>> oracle = pipeline(model="facebook/bart-large-mnli")
>>> oracle(
...     "I have a problem with my iphone that needs to be resolved asap!!",
...     candidate_labels=["urgent", "not urgent", "phone", "tablet", "computer"],
... )
{'sequence': 'I have a problem with my iphone that needs to be resolved asap!!', 'labels': ['urgent', 'phone', 'computer', 'not urgent', 'tablet'], 'scores': [0.504, 0.479, 0.013, 0.003, 0.002]}

>>> oracle(
...     "I have a problem with my iphone that needs to be resolved asap!!",
...     candidate_labels=["english", "german"],
... )
{'sequence': 'I have a problem with my iphone that needs to be resolved asap!!', 'labels': ['english', 'german'], 'scores': [0.814, 0.186]}
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 NLI 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"zero-shot-classification"`로 불러올 수 있습니다.

이 파이프라인은 NLI 작업으로 파인튜닝된 모델을 사용할 수 있습니다. 사용할 수 있는 모델의 최신 목록은 [huggingface.co/models](https://huggingface.co/models?search=nli)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(sequences: str | list[str], *args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/zero_shot_classification.py#L159)

입력으로 주어진 시퀀스를 분류합니다. 자세한 내용은 [`ZeroShotClassificationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ZeroShotClassificationPipeline) 문서를 참고하세요.

**매개변수:**

- **`sequences`** (`str` 또는 `list[str]`):

    분류할 시퀀스입니다. 모델 입력이 너무 크면 잘립니다.

- **`candidate_labels`** (`str` 또는 `list[str]`):

    각 시퀀스를 분류할 수 있는 클래스 레이블 집합입니다. 단일 레이블, 쉼표로 구분한 레이블 문자열 또는 레이블 리스트일 수 있습니다.

- **`hypothesis_template`** (`str`, *선택*, 기본값 `"This example is {}."`):

    각 레이블을 NLI 방식의 가설로 바꾸는 데 사용하는 템플릿입니다. 이 템플릿에는 후보 레이블을 삽입할 {} 또는 비슷한 구문이 있어야 합니다. 예를 들어 기본 템플릿은 `"This example is {}."`이며, 후보 레이블이 `"sports"`이면 `"<cls> sequence to classify <sep> This example is sports . <sep>"`와 같이 모델에 입력됩니다. 기본 템플릿은 많은 경우에 잘 작동하지만, 작업 설정에 따라 다른 템플릿을 시도해 볼 만합니다.

- **`multi_label`** (`bool`, *선택*, 기본값 `False`):

    여러 후보 레이블이 참일 수 있는지 여부입니다. `False`이면 각 시퀀스의 레이블 가능도 합이 1이 되도록 점수를 정규화합니다. `True`이면 레이블을 독립적인 것으로 간주하고, 함의 점수와 모순 점수에 소프트맥스를 적용해 각 후보의 확률을 정규화합니다.

**반환값:** `dict` 또는 `dict`의 리스트

각 결과는 다음 키가 있는 딕셔너리로 제공됩니다.

- **sequence** (`str`) -- 이 출력에 해당하는 시퀀스.
- **labels** (`list[str]`) -- 가능도 순으로 정렬된 레이블.
- **scores** (`list[float]`) -- 각 레이블의 확률.


## 멀티모달

멀티모달 작업에 사용할 수 있는 파이프라인은 다음과 같습니다.

### DocumentQuestionAnsweringPipeline


#### `transformers.DocumentQuestionAnsweringPipeline` {#transformers.DocumentQuestionAnsweringPipeline}

```python
class transformers.DocumentQuestionAnsweringPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/document_question_answering.py#L206)

`AutoModelForDocumentQuestionAnswering`을 사용하는 문서 질의응답 파이프라인입니다. 입출력은 (추출형) 질의응답 파이프라인과 비슷하지만, 텍스트 컨텍스트 대신 이미지(및 선택적으로 OCR로 추출한 단어/박스)를 입력으로 받습니다.

사용하는 모델이 설정 파일(`generation_config.json`)에서 이 생성 매개변수를 명시적으로 설정하지 않으면 다음 기본값을 사용합니다.

- max_new_tokens: 256

**예제:**

```python
>>> from transformers import pipeline

>>> document_qa = pipeline(model="impira/layoutlm-document-qa")
>>> document_qa(
...     image="https://huggingface.co/datasets/hf-internal-testing/transformers-synthetic-assets/resolve/main/images/invoice_docquery_a.png",
...     question="What is the invoice number?",
... )
[{'score': 0.425, 'answer': 'us-001', 'start': 16, 'end': 16}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 문서 질의응답 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"document-question-answering"`로 불러올 수 있습니다.

이 파이프라인은 문서 질의응답 작업으로 파인튜닝된 모델을 사용할 수 있습니다. 사용할 수 있는 모델의 최신 목록은 [huggingface.co/models](https://huggingface.co/models?filter=document-question-answering)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(
    image: Union['Image.Image', str, list[dict[str, Any]]],
    question: str | None = None,
    word_boxes: tuple[str, list[float]] | None = None,
    **kwargs: Any,
) -> dict[str, Any] | list[dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/document_question_answering.py#L338)

문서를 사용해 입력으로 주어진 질문에 답합니다. 문서는 이미지와, 문서의 텍스트를 나타내는 선택적인 (word, box) 튜플 리스트로 정의됩니다. `word_boxes`를 제공하지 않으면, 단어와 박스를 입력으로 요구하는 LayoutLM 계열 모델을 위해 Tesseract OCR 엔진(사용 가능한 경우)으로 단어와 박스를 자동으로 추출합니다. Donut에서는 OCR을 실행하지 않습니다.

파이프라인은 여러 방식으로 호출할 수 있습니다.

- `pipeline(image=image, question=question)`
- `pipeline(image=image, question=question, word_boxes=word_boxes)`
- `pipeline([{"image": image, "question": question}])`
- `pipeline([{"image": image, "question": question, "word_boxes": word_boxes}])`

**매개변수:**

- **`image`** (`str` 또는 `PIL.Image`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 http 링크가 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

    파이프라인은 단일 이미지 또는 이미지 배치를 받습니다. 단일 이미지를 제공하면 여러 질문에 브로드캐스팅할 수 있습니다.

- **`question`** (`str`):

    문서에 대해 물을 질문입니다.

- **`word_boxes`** (`list[str, tuple[float, float, float, float]]`, *선택*):

    단어와 바운딩 박스(0->1000으로 정규화됨)의 리스트입니다. 이 선택적 입력을 제공하면, 단어와 박스가 필요한 모델(예: LayoutLM)을 위해 이미지에 OCR을 실행해 이를 구하는 대신 이 단어와 박스를 사용합니다. 이를 통해 파이프라인을 여러 번 호출할 때 매번 OCR을 다시 실행하지 않고 결과를 재사용할 수 있습니다.

- **`top_k`** (`int`, *선택*, 기본값 1):

    반환할 답변 수입니다(가능도 순으로 선택됨). 컨텍스트 안에 사용할 수 있는 선택지가 충분하지 않으면 top_k보다 적은 수의 답변을 반환합니다.

- **`doc_stride`** (`int`, *선택*, 기본값 128):

    문서의 단어가 너무 길어 질문과 함께 모델에 들어가지 않으면, 일부가 겹치는 여러 청크로 분할됩니다. 이 인수는 그 겹침의 크기를 제어합니다.

- **`max_answer_len`** (`int`, *선택*, 기본값 15):

    예측되는 답변의 최대 길이입니다(예: 이보다 짧은 답변만 고려함).

- **`max_seq_len`** (`int`, *선택*, 기본값 384):

    모델에 전달되는 각 청크의 전체 문장(컨텍스트 + 질문)의 최대 토큰 길이입니다. 필요하면 컨텍스트를 (`doc_stride`만큼 겹치게) 여러 청크로 분할합니다.

- **`max_question_len`** (`int`, *선택*, 기본값 64):

    토큰화한 뒤 질문의 최대 길이입니다. 필요하면 잘립니다.

- **`handle_impossible_answer`** (`bool`, *선택*, 기본값 `False`):

    답할 수 없음을 답변으로 받아들일지 여부입니다.

- **`lang`** (`str`, *선택*):

    OCR을 실행할 때 사용할 언어입니다. 기본값은 영어입니다.

- **`tesseract_config`** (`str`, *선택*):

    OCR을 실행할 때 tesseract에 전달할 추가 플래그입니다.

- **`timeout`** (`float`, *선택*, 기본값 None):

    웹에서 이미지를 가져올 때까지 기다릴 최대 시간(초)입니다. None이면 타임아웃이 설정되지 않으며 호출이 영원히 차단될 수 있습니다.

**반환값:** `dict` 또는 `dict`의 리스트

각 결과는 다음 키가 있는 딕셔너리로 제공됩니다.

- **score** (`float`) -- 답변에 연결된 확률.
- **start** (`int`) -- 답변의 시작 단어 인덱스(OCR로 추출한 입력 버전 또는 제공된 `word_boxes` 기준).
- **end** (`int`) -- 답변의 끝 단어 인덱스(OCR로 추출한 입력 버전 또는 제공된 `word_boxes` 기준).
- **answer** (`str`) -- 질문에 대한 답변.
- **words** (`list[int]`) -- 답변에 포함된 각 단어/박스 쌍의 인덱스


### FeatureExtractionPipeline


#### `transformers.FeatureExtractionPipeline` {#transformers.FeatureExtractionPipeline}

```python
class transformers.FeatureExtractionPipeline(
    model: PreTrainedModel,
    tokenizer: PreTrainedTokenizer | None = None,
    feature_extractor: PreTrainedFeatureExtractor | None = None,
    image_processor: BaseImageProcessor | None = None,
    video_processor: BaseVideoProcessor | None = None,
    processor: ProcessorMixin | None = None,
    task: str = '',
    device: int | torch.device | None = None,
    binary_output: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/feature_extraction.py#L15)

특징 추출 파이프라인은 모델 헤드를 사용하지 않습니다. 이 파이프라인은 기본 트랜스포머에서 은닉 상태를 추출하며, 이를 다운스트림 작업의 특징으로 사용할 수 있습니다.

**예제:**

```python
>>> from transformers import pipeline

>>> extractor = pipeline(model="google-bert/bert-base-uncased", task="feature-extraction")
>>> result = extractor("This is a simple test.", return_tensors=True)
>>> result.shape  # This is a tensor of shape [1, sequence_length, hidden_dimension] representing the input string.
torch.Size([1, 8, 768])
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 특징 추출 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"feature-extraction"`으로 불러올 수 있습니다.

이 파이프라인에는 모든 모델을 사용할 수 있습니다. 커뮤니티가 기여한 모델을 포함한 모든 모델의 목록은 [huggingface.co/models](https://huggingface.co/models)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`tokenize_kwargs`** (`dict`, *선택*):

    토크나이저에 전달되는 추가 키워드 인수 딕셔너리입니다.

- **`return_tensors`** (`bool`, *선택*):

    `True`이면 지정한 프레임워크에 따른 텐서를, 그렇지 않으면 리스트를 반환합니다.

[]()

##### `__call__`

```python
__call__(*args: str | list[str], **kwargs: Any) -> Any | list[Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/feature_extraction.py#L78)

입력 텍스트의 특징을 추출합니다.

**매개변수:**

- **`args`** (`str` 또는 `list[str]`):

    특징을 구할 하나 이상의 텍스트(또는 텍스트 리스트 하나)입니다.

**반환값:** `float`의 중첩 리스트

모델이 계산한 특징.


### ImageFeatureExtractionPipeline


#### `transformers.ImageFeatureExtractionPipeline` {#transformers.ImageFeatureExtractionPipeline}

```python
class transformers.ImageFeatureExtractionPipeline(
    model: PreTrainedModel,
    tokenizer: PreTrainedTokenizer | None = None,
    feature_extractor: PreTrainedFeatureExtractor | None = None,
    image_processor: BaseImageProcessor | None = None,
    video_processor: BaseVideoProcessor | None = None,
    processor: ProcessorMixin | None = None,
    task: str = '',
    device: int | torch.device | None = None,
    binary_output: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/image_feature_extraction.py#L23)

이미지 특징 추출 파이프라인은 모델 헤드를 사용하지 않습니다. 이 파이프라인은 기본 트랜스포머에서 은닉 상태를 추출하며, 이를 다운스트림 작업의 특징으로 사용할 수 있습니다.

**예제:**

```python
>>> from transformers import pipeline

>>> extractor = pipeline(model="google/vit-base-patch16-224", task="image-feature-extraction")
>>> result = extractor("https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png", return_tensors=True)
>>> result.shape  # This is a tensor of shape [1, sequence_length, hidden_dimension] representing the input image.
torch.Size([1, 197, 768])
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 이미지 특징 추출 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"image-feature-extraction"`으로 불러올 수 있습니다.

이 파이프라인에는 모든 비전 모델을 사용할 수 있습니다. 커뮤니티가 기여한 모델을 포함한 모든 모델의 목록은 [huggingface.co/models](https://huggingface.co/models)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

- **`image_processor_kwargs`** (`dict`, *선택*):

    이미지 프로세서에 전달되는 추가 키워드 인수 딕셔너리입니다. 예: {"size": {"height": 100, "width": 100}}

- **`pool`** (`bool`, *선택*, 기본값 `False`):

    풀링된 출력을 반환할지 여부입니다. `False`이면 모델은 원시 은닉 상태를 반환합니다.

[]()

##### `__call__`

```python
__call__(
    *args: Union[str, 'Image.Image', list['Image.Image'], list[str]],
    **kwargs: Any,
) -> list[Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/image_feature_extraction.py#L94)

입력의 특징을 추출합니다.

**매개변수:**

- **`images`** (`str`, `list[str]`, `PIL.Image` 또는 `list[PIL.Image]`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 http 링크가 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

    파이프라인은 단일 이미지 또는 이미지 배치를 받으며, 배치는 문자열로 전달해야 합니다. 배치의 이미지는 모두 같은 형식이어야 합니다. 즉 모두 http 링크이거나, 모두 로컬 경로이거나, 모두 PIL 이미지여야 합니다.

- **`timeout`** (`float`, *선택*, 기본값 None):

    웹에서 이미지를 가져올 때까지 기다릴 최대 시간(초)입니다. None이면 타임아웃을 사용하지 않으며 호출이 영원히 차단될 수 있습니다.

**반환값:** `float`의 중첩 리스트

모델이 계산한 특징.


### ImageTextToTextPipeline


#### `transformers.ImageTextToTextPipeline` {#transformers.ImageTextToTextPipeline}

```python
class transformers.ImageTextToTextPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/image_text_to_text.py#L53)

`AutoModelForImageTextToText`를 사용하는 이미지-텍스트-텍스트 파이프라인입니다. 이 파이프라인은 이미지와 텍스트가 주어지면 텍스트를 생성합니다. 기반 모델이 대화형 모델이면 하나 이상의 채팅도 받을 수 있으며, 이 경우 파이프라인은 채팅 모드로 작동해 응답을 추가하며 채팅을 이어 갑니다. 각 채팅은 딕셔너리의 리스트 형식이며, 각 딕셔너리에는 "role"과 "content" 키가 있습니다.

사용하는 모델이 설정 파일(`generation_config.json`)에서 이 생성 매개변수를 명시적으로 설정하지 않으면 다음 기본값을 사용합니다.

- max_new_tokens: 256

**예제:**

```python
>>> from transformers import pipeline

>>> pipe = pipeline(task="image-text-to-text", model="Salesforce/blip-image-captioning-base")
>>> pipe("https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png", text="A photo of")
[{'generated_text': 'a photo of two birds'}]
```

```python
>>> from transformers import pipeline

>>> pipe = pipeline("image-text-to-text", model="llava-hf/llava-interleave-qwen-0.5b-hf")
>>> messages = [
>>>     {
>>>         "role": "user",
>>>         "content": [
>>>             {
>>>                 "type": "image",
>>>                 "url": "https://huggingface.co/datasets/hf-internal-testing/transformers-synthetic-assets/resolve/main/images/qwen_vl_demo.jpeg",
>>>             },
>>>             {"type": "text", "text": "Describe this image."},
>>>         ],
>>>     },
>>>     {
>>>         "role": "assistant",
>>>         "content": [
>>>             {"type": "text", "text": "There is a dog and"},
>>>         ],
>>>     },
>>> ]
>>> pipe(text=messages, max_new_tokens=20, return_full_text=False)
[{'input_text': [{'role': 'user',
    'content': [{'type': 'image',
    'url': 'https://huggingface.co/datasets/hf-internal-testing/transformers-synthetic-assets/resolve/main/images/qwen_vl_demo.jpeg'},
    {'type': 'text', 'text': 'Describe this image.'}]},
{'role': 'assistant',
    'content': [{'type': 'text', 'text': 'There is a dog and'}]}],
'generated_text': ' a person in the image. The dog is sitting on the sand, and the person is sitting on'}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 이미지-텍스트-텍스트 파이프라인은 현재 pipeline()에서 작업 식별자 "image-text-to-text"로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?pipeline_tag=image-text-to-text)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`processor`** ([`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 프로세서입니다. 이 객체는 [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin)을 상속합니다. 프로세서는 `tokenizer`, `feature_extractor`, `image_processor`를 포함할 수 있는 복합 객체입니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(
    images: Union[str, list[str], list[list[str]], 'Image.Image', list['Image.Image'], list[list['Image.Image']], list[dict]] | None = None,
    text: str | list[str] | list[dict] | None = None,
    **kwargs,
) -> list[dict[str, Any]] | list[list[dict[str, Any]]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/image_text_to_text.py#L229)

입력으로 전달된 텍스트와 이미지로 텍스트를 생성합니다.

**매개변수:**

- **`images`** (`str`, `list[str]`, `PIL.Image, `list[PIL.Image]`, `list[dict[str, Union[str, PIL.Image]]]`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 HTTP(s) 링크가 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

    파이프라인은 단일 이미지 또는 이미지 배치를 받습니다. 또한 이 인수에서 이미지와 텍스트가 포함된 채팅 형식(`text` 참고)도 지원합니다.

- **`text`** (str, list[str], `list[dict[str, Union[str, PIL.Image]]]`):

    생성에 사용할 텍스트입니다. 문자열 리스트를 전달하는 경우 리스트의 길이는 이미지 수와 같아야 합니다. 텍스트는 채팅 형식을 따를 수도 있습니다. 이는 각 딕셔너리가 대화의 메시지를 나타내는 딕셔너리의 리스트입니다. 각 딕셔너리에는 'role'과 'content' 두 개의 키가 있어야 합니다. 'role'은 'user', 'system', 'assistant' 중 하나여야 합니다. 'content'는 메시지의 텍스트와 메시지의 유형을 담은 딕셔너리의 리스트여야 합니다. 메시지의 유형은 'text' 또는 'image'일 수 있습니다. 유형이 'image'이면 텍스트가 필요하지 않습니다.

- **`return_tensors`** (`bool`, *선택*, 기본값 `False`):

    출력에 예측 텐서(토큰 인덱스)를 반환합니다. `True`로 설정하면 디코딩된 텍스트는 반환하지 않습니다.

- **`return_text`** (`bool`, *선택*):

    출력에 디코딩된 텍스트를 반환합니다.

- **`return_full_text`** (`bool`, *선택*, 기본값 `True`):

    `False`로 설정하면 추가된 텍스트만 반환하고, 그렇지 않으면 전체 텍스트를 반환합니다. `return_text`와 동시에 지정할 수 없습니다.

- **`clean_up_tokenization_spaces`** (`bool`, *선택*):

    텍스트 출력에서 있을 수 있는 불필요한 공백을 정리할지 여부입니다. 기본값은 토크나이저의 `clean_up_tokenization_spaces` 설정입니다.

- **`continue_final_message`** ( `bool`, *선택*):

    모델이 새 메시지를 시작하는 대신 입력 채팅의 마지막 메시지를 이어서 작성하기를 원한다는 것을 나타내며, 응답을 "미리 채울" 수 있게 합니다. 기본적으로 입력 채팅의 마지막 메시지가 `assistant` 역할이면 `True`, 그렇지 않으면 `False`이지만, 이 플래그를 설정해 이 동작을 직접 재정의할 수 있습니다.

**반환값:** `dict`의 리스트 또는 리스트의 리스트

각 결과는 다음 키가 있는 딕셔너리로 제공됩니다(`generated_text`와 `generated_token_ids`를 함께 반환할 수는 없음).

- **generated_text** (`str`, `return_text=True`일 때 있음) -- 생성된 텍스트.
- **generated_token_ids** (`torch.Tensor`, `return_tensors=True`일 때 있음) -- 생성된 텍스트의 토큰 id.
- **input_text** (`str`) -- 입력 텍스트.


### AnyToAnyPipeline


#### `transformers.AnyToAnyPipeline` {#transformers.AnyToAnyPipeline}

```python
class transformers.AnyToAnyPipeline(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/any_to_any.py#L67)

`AutoModelForMultimodalLM`을 사용하는 멀티모달 생성 파이프라인입니다. 이 파이프라인은 멀티모달 데이터와 텍스트의 어떤 조합이든 주어지면 텍스트를 생성합니다. 기반 모델이 대화형 모델이면 하나 이상의 채팅도 받을 수 있으며, 이 경우 파이프라인은 채팅 모드로 작동해 응답을 추가하며 채팅을 이어 갑니다. 각 채팅은 딕셔너리의 리스트 형식이며, 각 딕셔너리에는 "role"과 "content" 키가 있습니다.

사용하는 모델이 설정 파일(`generation_config.json`)에서 이 생성 매개변수를 명시적으로 설정하지 않으면 다음 기본값을 사용합니다.

- max_new_tokens: 256

**예제:**

```python
>>> from transformers import pipeline

>>> pipe = pipeline(task="any-to-any", model="google/gemma-3n-E4B-it")
>>> pipe("https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png", text="A photo of")
[{'generated_text': 'a photo of two birds'}]
```

```python
>>> from transformers import pipeline

>>> pipe = pipeline("any-to-any", model="google/gemma-3n-E4B-it")
>>> messages = [
>>>     {
>>>         "role": "user",
>>>         "content": [
>>>             {
>>>                 "type": "image",
>>>                 "url": "https://huggingface.co/datasets/hf-internal-testing/transformers-synthetic-assets/resolve/main/images/qwen_vl_demo.jpeg",
>>>             },
>>>             {"type": "text", "text": "Describe this image."},
>>>         ],
>>>     },
>>>     {
>>>         "role": "assistant",
>>>         "content": [
>>>             {"type": "text", "text": "There is a dog and"},
>>>         ],
>>>     },
>>> ]
>>> pipe(text=messages, max_new_tokens=20, return_full_text=False)
[{'input_text': [{'role': 'user',
    'content': [{'type': 'image',
    'url': 'https://huggingface.co/datasets/hf-internal-testing/transformers-synthetic-assets/resolve/main/images/qwen_vl_demo.jpeg'},
    {'type': 'text', 'text': 'Describe this image.'}]},
{'role': 'assistant',
    'content': [{'type': 'text', 'text': 'There is a dog and'}]}],
'generated_text': ' a person in the image. The dog is sitting on the sand, and the person is sitting on'}]
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 멀티모달 파이프라인은 현재 pipeline()에서 작업 식별자 "any-to-any"로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?pipeline_tag=any-to-any)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`processor`** ([`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 프로세서입니다. 이 객체는 [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin)을 상속합니다. 프로세서는 `tokenizer`, `feature_extractor`, `image_processor`를 포함할 수 있는 복합 객체입니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

[]()

##### `__call__`

```python
__call__(
    text: str | list[str] | list[dict] | None = None,
    images: str | list[str] | list[list[str]] | ImageInput | None = None,
    videos: str | list[str] | VideoInput | None = None,
    audio: str | list[str] | AudioInput | None = None,
    **kwargs,
) -> list[dict[str, Any]] | list[list[dict[str, Any]]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/any_to_any.py#L269)

입력으로 전달된 텍스트와 선택적인 멀티모달 데이터로 텍스트를 생성합니다.

**매개변수:**

- **`text`** (`str`, `list[str]`, `list[dict]`):

    생성에 사용할 텍스트입니다. 문자열 리스트를 전달하는 경우 리스트의 길이는 이미지 수와 같아야 합니다. 텍스트는 채팅 형식을 따를 수도 있습니다. 이는 각 딕셔너리가 대화의 메시지를 나타내는 딕셔너리의 리스트입니다. 각 딕셔너리에는 'role'과 'content' 두 개의 키가 있어야 합니다. 'role'은 'user', 'system', 'assistant' 중 하나여야 합니다. 'content'는 메시지의 텍스트와 메시지의 유형을 담은 딕셔너리의 리스트여야 합니다.

- **`images`** (`str`, `list[str]`, `ImageInput`):

    파이프라인은 다음 세 가지 유형의 이미지를 처리합니다.

    - 이미지를 가리키는 HTTP(s) 링크가 담긴 문자열
    - 이미지의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 이미지

    파이프라인은 단일 이미지 또는 이미지 배치를 받습니다. 또한 이 인수에서 이미지와 텍스트가 포함된 채팅 형식(`text` 참고)도 지원합니다.

- **`videos`** (`str`, `list[str]`, `VideoInput`):

    파이프라인은 다음 세 가지 유형의 비디오를 처리합니다.

    - 비디오를 가리키는 HTTP(s) 링크가 담긴 문자열
    - 비디오의 로컬 경로가 담긴 문자열
    - 불러와서 배열 형식으로 디코딩한 비디오

    파이프라인은 단일 비디오 또는 비디오 배치를 받습니다. 또한 이 인수에서 비디오와 텍스트가 포함된 채팅 형식(`text` 참고)도 지원합니다.

- **`audio`** (`str`, `list[str]`, `AudioInput`):

    파이프라인은 다음 세 가지 유형의 오디오를 처리합니다.

    - 오디오를 가리키는 HTTP(s) 링크가 담긴 문자열
    - 오디오의 로컬 경로가 담긴 문자열
    - PIL로 직접 불러온 오디오

    파이프라인은 단일 오디오 또는 오디오 배치를 받습니다. 또한 이 인수에서 오디오와 텍스트가 포함된 채팅 형식(`text` 참고)도 지원합니다.

- **`return_tensors`** (`bool`, *선택*, 기본값 `False`):

    출력에 예측 텐서(토큰 인덱스)를 반환합니다. `True`로 설정하면 디코딩된 텍스트는 반환하지 않습니다.

- **`return_text`** (`bool`, *선택*):

    출력에 디코딩된 텍스트를 반환합니다.

- **`return_full_text`** (`bool`, *선택*, 기본값 `True`):

    `False`로 설정하면 추가된 텍스트만 반환하고, 그렇지 않으면 전체 텍스트를 반환합니다. `return_text`와 동시에 지정할 수 없습니다.

- **`clean_up_tokenization_spaces`** (`bool`, *선택*):

    텍스트 출력에서 있을 수 있는 불필요한 공백을 정리할지 여부입니다. 기본값은 토크나이저의 `clean_up_tokenization_spaces` 설정입니다.

- **`continue_final_message`** ( `bool`, *선택*):

    모델이 새 메시지를 시작하는 대신 입력 채팅의 마지막 메시지를 이어서 작성하기를 원한다는 것을 나타내며, 응답을 "미리 채울" 수 있게 합니다. 기본적으로 입력 채팅의 마지막 메시지가 `assistant` 역할이면 `True`, 그렇지 않으면 `False`이지만, 이 플래그를 설정해 이 동작을 직접 재정의할 수 있습니다.

**반환값:** `dict`의 리스트 또는 리스트의 리스트

각 결과는 다음 키가 있는 딕셔너리로 제공됩니다(`generated_text`와 `generated_token_ids`를 함께 반환할 수는 없음).

- **generated_text** (`str`, `return_text=True`이고 `generation_mode="text"`일 때 있음) -- 생성된 텍스트.
- **generated_audio** (`np.ndarray`, `generation_mode="audio"`일 때 있음) -- 생성된 오디오.
- **generated_image** (`PIL.Image.Image`, `generation_mode="image"`일 때 있음) -- 생성된 이미지.
- **generated_token_ids** (`torch.Tensor`, `return_tensors=True`이고 `generation_mode="text"`일 때 있음) -- 생성된 텍스트의 토큰 id.
- **input_text** (`str`) -- 입력 텍스트.


### MaskGenerationPipeline


#### `transformers.MaskGenerationPipeline` {#transformers.MaskGenerationPipeline}

```python
class transformers.MaskGenerationPipeline(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/mask_generation.py#L36)

`SamForMaskGeneration`을 사용하는 이미지의 자동 마스크 생성입니다. 이 파이프라인은 이미지가 주어지면 이미지의 이진 마스크를 예측합니다. OOM 문제를 피하기 위해 점을 미니배치로 나눌 수 있으므로 `ChunkPipeline`입니다. `points_per_batch` 인수로 동시에 처리할 점의 수를 제어하세요. 기본값은 `64`입니다.

이 파이프라인은 3단계로 작동합니다.

1. `preprocess`: 균일한 간격의 점 1024개로 이루어진 그리드를 바운딩 박스 및 점 레이블과 함께 생성합니다.
     점과 바운딩 박스를 만드는 방식에 대한 자세한 내용은 `_generate_crop_boxes` 함수를 확인하세요. 이미지도 `image_processor`로 전처리합니다. 이 함수는 `points_per_batch` 크기의 미니배치를 `yields`합니다.

2. `forward`: `preprocess`의 출력을 모델에 입력합니다. 이미지 임베딩은 한 번만 계산합니다. `self.model.get_image_embeddings`를 호출하고, 그래디언트가 계산되지 않으며 텐서와 모델이 같은 장치에 있는지 확인합니다.

3. `postprocess`: 자동 마스크 생성에서 가장 중요한 부분이 여기에서 이루어집니다. 다음 세 단계로 이루어집니다.
    - image_processor.postprocess_masks(미니배치 루프마다 실행): 원시 출력 마스크를 받아 이미지 크기에 맞게 크기를 조정하고 이진 마스크로 변환합니다.
    - image_processor.filter_masks(미니배치 루프마다 실행): `pred_iou_thresh`와 `stability_scores`를 모두 사용합니다. 또한 비최대 억제에 기반한 여러 필터를 적용해 좋지 않은 마스크를 제거합니다.
    - image_processor.postprocess_masks_for_amg는 마스크에 NSM을 적용해 관련 있는 것만 남깁니다.

**예제:**

```python
>>> from transformers import pipeline

>>> generator = pipeline(model="facebook/sam-vit-base", task="mask-generation")
>>> outputs = generator(
...     "http://images.cocodataset.org/val2017/000000039769.jpg",
... )

>>> outputs = generator(
...     "https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png", points_per_batch=128
... )
```

파이프라인 사용의 기본 사항은 [파이프라인 튜토리얼](../pipeline_tutorial.md)에서 자세히 알아보세요.

이 분할 파이프라인은 현재 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 작업 식별자 `"mask-generation"`으로 불러올 수 있습니다.

사용할 수 있는 모델의 목록은 [huggingface.co/models](https://huggingface.co/models?filter=mask-generation)를 참고하세요.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

- **`points_per_batch`** (*선택*, int, 기본값 64):

    모델이 동시에 처리할 점의 수를 설정합니다. 숫자가 클수록 더 빠를 수 있지만 GPU 메모리를 더 많이 사용합니다.

- **`output_bboxes_mask`** (`bool`, *선택*, 기본값 `False`):

    바운딩 박스 예측을 출력할지 여부입니다.

- **`output_rle_masks`** (`bool`, *선택*, 기본값 `False`):

    마스크를 `RLE` 형식으로 출력할지 여부입니다.

[]()

##### `__call__`

```python
__call__(
    image: Union[str, 'Image.Image', list[str], list['Image.Image']],
    *args: Any,
    **kwargs: Any,
) -> dict[str, Any] | list[dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/mask_generation.py#L143)

이진 분할 마스크를 생성합니다.

**매개변수:**

- **`image`** (`str`, `List[str]`, `PIL.Image` 또는 `List[PIL.Image]`):

    이미지 또는 이미지 리스트입니다.

- **`mask_threshold`** (`float`, *선택*, 기본값 0.0):

    예측된 마스크를 이진 값으로 바꿀 때 사용할 임곗값입니다.

- **`pred_iou_thresh`** (`float`, *선택*, 기본값 0.88):

    모델이 예측한 마스크 품질에 적용하는 `[0,1]` 범위의 필터링 임곗값입니다.

- **`stability_score_thresh`** (`float`, *선택*, 기본값 0.95):

    모델의 마스크 예측을 이진화하는 데 사용하는 컷오프가 바뀔 때의 마스크 안정성을 사용하는 `[0,1]` 범위의 필터링 임곗값입니다.

- **`stability_score_offset`** (`int`, *선택*, 기본값 1):

    안정성 점수를 계산할 때 컷오프를 이동할 양입니다.

- **`crops_nms_thresh`** (`float`, *선택*, 기본값 0.7):

    비최대 억제가 중복 마스크를 걸러내는 데 사용하는 박스 IoU 컷오프입니다.

- **`crops_n_layers`** (`int`, *선택*, 기본값 0):

    `crops_n_layers>0`이면 이미지의 잘라낸 부분에 대해 마스크 예측을 다시 실행합니다. 실행할 레이어 수를 설정하며, 각 레이어에는 2**i_layer개의 이미지 잘라내기가 있습니다.

- **`crop_overlap_ratio`** (`float`, *선택*, 기본값 `512 / 1500`):

    잘라낸 부분이 겹치는 정도를 설정합니다. 첫 번째 잘라내기 레이어에서는 이미지 길이의 이 비율만큼 겹칩니다. 잘라낸 부분이 더 많은 이후 레이어에서는 이 겹침이 줄어듭니다.

- **`crop_n_points_downscale_factor`** (`int`, *선택*, 기본값 `1`):

    레이어 n에서 샘플링하는 변당 점의 수는 crop_n_points_downscale_factor**n만큼 줄어듭니다.

- **`timeout`** (`float`, *선택*, 기본값 None):

    웹에서 이미지를 가져올 때까지 기다릴 최대 시간(초)입니다. None이면 타임아웃이 설정되지 않으며 호출이 영원히 차단될 수 있습니다.

**반환값:** `Dict`

다음 키가 있는 딕셔너리:

- **mask** (`PIL.Image`) -- 탐지된 객체의 이진 마스크. 원본 이미지의 형상 `(width, height)`인 PIL 이미지입니다. 객체가 없으면 0으로 채워진 마스크를 반환합니다.
- **score** (*선택* `float`) -- 선택적으로, 모델이 레이블과 마스크로 설명되는 "객체"의 신뢰도를 추정할 수 있는 경우의 점수.


## 부모 클래스: `Pipeline`


### `transformers.Pipeline` {#transformers.Pipeline}

```python
class transformers.Pipeline(
    model: PreTrainedModel,
    tokenizer: PreTrainedTokenizer | None = None,
    feature_extractor: PreTrainedFeatureExtractor | None = None,
    image_processor: BaseImageProcessor | None = None,
    video_processor: BaseVideoProcessor | None = None,
    processor: ProcessorMixin | None = None,
    task: str = '',
    device: int | torch.device | None = None,
    binary_output: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L768)

Pipeline 클래스는 모든 파이프라인이 상속하는 클래스입니다. 여러 파이프라인이 공유하는 메서드는 이 클래스를 참고하세요.

파이프라인 연산을 구현하는 기본 클래스입니다. 파이프라인 워크플로는 다음 연산의 시퀀스로 정의됩니다.

입력 -> 토큰화 -> 모델 추론 -> 후처리(작업에 따라 다름) -> 출력

Pipeline은 device 인수를 통해 CPU 또는 GPU에서 실행할 수 있습니다(아래 참고).

[`FeatureExtractionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.FeatureExtractionPipeline)(`'feature-extraction'`)과 같은 일부 파이프라인은 큰 텐서 객체를 중첩 리스트로 출력합니다. 이렇게 큰 구조를 텍스트 데이터로 덤프하지 않도록 `binary_output` 생성자 인수를 제공합니다. `True`로 설정하면 출력이 pickle 형식으로 저장됩니다.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)):

    파이프라인이 예측을 수행하는 데 사용할 모델입니다. [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델이어야 합니다.

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 토크나이저입니다. 이 객체는 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

- **`feature_extractor`** ([`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 특징 추출기입니다. 이 객체는 [`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)를 상속합니다.

- **`image_processor`** ([`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 이미지 프로세서입니다. 이 객체는 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)를 상속합니다.

- **`processor`** ([`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin)):

    파이프라인이 모델에 맞게 데이터를 인코딩하는 데 사용할 프로세서입니다. 이 객체는 [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin)을 상속합니다. 프로세서는 `tokenizer`, `feature_extractor`, `image_processor`를 포함할 수 있는 복합 객체입니다.

- **`task`** (`str`, 기본값 `""`):

    파이프라인의 작업 식별자입니다.

- **`num_workers`** (`int`, *선택*, 기본값 8):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 워커 수입니다.

- **`batch_size`** (`int`, *선택*, 기본값 1):

    파이프라인이 *DataLoader*를 사용할 때(데이터셋을 전달하고 PyTorch 모델이 GPU에 있는 경우) 사용할 배치 크기입니다. 추론에서 배치가 항상 유리한 것은 아니므로 [파이프라인 배치 처리](https://huggingface.co/transformers/main_classes/pipelines.html#pipeline-batching)를 읽어 보세요.

- **`args_parser`** ([`ArgumentHandler`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.ArgumentHandler), *선택*):

    제공된 파이프라인 매개변수를 구문 분석하는 객체에 대한 참조입니다.

- **`device`** (`int` 또는 `str` 또는 `torch.device`, *선택*):

    파이프라인을 할당할 장치입니다. 설정하지 않으면 파이프라인은 사용 가능한 첫 번째 가속기(CUDA, MPS, XPU, ...)에 배치되고, 사용 가능한 가속기가 없을 때만 CPU로 대체되며, 모델은 자동으로 그곳으로 옮겨집니다. CPU를 강제하려면 `device="cpu"`(또는 `-1`)를, 특정 가속기를 선택하려면 양의 서수나 `"cuda:1"`을, 또는 네이티브 `torch.device`/`str`을 전달하세요. `device`를 설정하지 않고 `pipeline()`이 `device_map`으로 모델을 단일 장치에 불러오면 모델은 그 장치에 그대로 있습니다. 이 인수는 이미 `accelerate`로 불러온 모델(즉 `hf_device_map`이 있는 모델)과 함께 사용할 수 없습니다.

- **`dtype`** (`str` 또는 `torch.dtype`, *선택*, 기본값 `"auto"`):

    모델을 불러올 정밀도로, `from_pretrained`에 전달됩니다. 기본값은 `"auto"`이며, 모델이 저장된 dtype으로 불러옵니다(체크포인트의 `config.dtype`에서 읽고, 없으면 가중치에서 추론). 재정의하려면 `torch.float16`, `torch.bfloat16`, `torch.float32` 등을 명시적으로 전달하세요.

- **`binary_output`** (`bool`, *선택*, 기본값 `False`):

    파이프라인의 출력이 직렬화된 형식(즉 pickle)이어야 하는지, 아니면 텍스트 같은 원시 출력 데이터여야 하는지를 나타내는 플래그입니다.

#### `save_pretrained` {#transformers.Pipeline.save_pretrained}

```python
save_pretrained(save_directory: str | os.PathLike, **kwargs: Any)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L944)

파이프라인의 모델과 토크나이저를 저장합니다.

**매개변수:**

- **`save_directory`** (`str` 또는 `os.PathLike`):

    저장할 디렉터리의 경로입니다. 없으면 생성됩니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub) 메서드에 전달되는 추가 키워드 인수입니다.

#### `transform` {#transformers.Pipeline.transform}

```python
transform(X)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L990)

transformers 파이프라인의 Scikit/Keras 인터페이스입니다. 이 메서드는 __call__()로 전달합니다.

#### `predict` {#transformers.Pipeline.predict}

```python
predict(X)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L996)

transformers 파이프라인의 Scikit/Keras 인터페이스입니다. 이 메서드는 __call__()로 전달합니다.

#### `device_placement` {#transformers.Pipeline.device_placement}

```python
device_placement()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L1018)

사용자가 지정한 장치에 텐서를 할당할 수 있게 하는 컨텍스트 관리자입니다.

**반환값:**

컨텍스트 관리자

**예제:**

```python
# Explicitly ask for tensor allocation on CUDA device :0
pipe = pipeline(..., device=0)
with pipe.device_placement():
    # Every tensor allocation will be done on the request device
    output = pipe(...)
```

#### `ensure_tensor_on_device` {#transformers.Pipeline.ensure_tensor_on_device}

```python
ensure_tensor_on_device(**inputs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L1099)

PyTorch 텐서가 지정한 장치에 있도록 합니다.

**매개변수:**

- **`inputs`** (`torch.Tensor`여야 하는 키워드 인수, 나머지는 무시됨):

    `self.device`에 놓을 텐서입니다.

리스트에 대해**서만** 재귀적입니다.

**반환값:** `dict[str, torch.Tensor]`

`inputs`와 같지만 알맞은 장치에 있는 것.

#### `check_model_type` {#transformers.Pipeline.check_model_type}

```python
check_model_type(supported_models: list[str] | dict)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L1131)

모델 클래스가 파이프라인에서 지원되는지 확인합니다.

**매개변수:**

- **`supported_models`** (`list[str]` 또는 `dict`):

    파이프라인이 지원하는 모델의 리스트 또는 모델 클래스 값이 있는 딕셔너리입니다.

#### `preprocess` {#transformers.Pipeline.preprocess}

```python
preprocess(input_: Any, **preprocess_parameters: dict) -> dict[str, GenericTensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L1178)

Preprocess는 특정 파이프라인의 `input_`을 받아 `_forward`가 제대로 실행되는 데 필요한 모든 것이 담긴 딕셔너리를 반환합니다. 텐서가 하나 이상 포함되어야 하지만, 그 밖의 임의 항목이 있을 수 있습니다.

#### `postprocess` {#transformers.Pipeline.postprocess}

```python
postprocess(model_outputs: ModelOutput, **postprocess_parameters: dict) -> Any
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L1199)

Postprocess는 `_forward` 메서드의 원시 출력(일반적으로 텐서)을 받아 더 다루기 쉬운 형태로 다시 구성합니다. 일반적으로 리스트나 결과 딕셔너리(문자열과 숫자만 포함)를 출력합니다.
