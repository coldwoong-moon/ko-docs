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

[`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)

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

[`AudioClassificationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.AudioClassificationPipeline)

### AutomaticSpeechRecognitionPipeline

[`AutomaticSpeechRecognitionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.AutomaticSpeechRecognitionPipeline)

### TextToAudioPipeline

[`TextToAudioPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextToAudioPipeline)

### ZeroShotAudioClassificationPipeline

[`ZeroShotAudioClassificationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ZeroShotAudioClassificationPipeline)

## 컴퓨터 비전

컴퓨터 비전 작업에 사용할 수 있는 파이프라인은 다음과 같습니다.

### DepthEstimationPipeline

[`DepthEstimationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.DepthEstimationPipeline)

### ImageClassificationPipeline

[`ImageClassificationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ImageClassificationPipeline)

### ImageSegmentationPipeline

[`ImageSegmentationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ImageSegmentationPipeline)

### KeypointMatchingPipeline

[`KeypointMatchingPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.KeypointMatchingPipeline)

### ObjectDetectionPipeline

[`ObjectDetectionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ObjectDetectionPipeline)

### VideoClassificationPipeline

[`VideoClassificationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.VideoClassificationPipeline)

### ZeroShotImageClassificationPipeline

[`ZeroShotImageClassificationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ZeroShotImageClassificationPipeline)

### ZeroShotObjectDetectionPipeline

[`ZeroShotObjectDetectionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ZeroShotObjectDetectionPipeline)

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

[`DecisionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.DecisionPipeline)

[`DecisionConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.DecisionConfig)

### FillMaskPipeline

[`FillMaskPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.FillMaskPipeline)

### TableQuestionAnsweringPipeline

[`TableQuestionAnsweringPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TableQuestionAnsweringPipeline)

### TextClassificationPipeline

[`TextClassificationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextClassificationPipeline)

### TextGenerationPipeline

[`TextGenerationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextGenerationPipeline)

### TokenClassificationPipeline

[`TokenClassificationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TokenClassificationPipeline)

### ZeroShotClassificationPipeline

[`ZeroShotClassificationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ZeroShotClassificationPipeline)

## 멀티모달

멀티모달 작업에 사용할 수 있는 파이프라인은 다음과 같습니다.

### DocumentQuestionAnsweringPipeline

[`DocumentQuestionAnsweringPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.DocumentQuestionAnsweringPipeline)

### FeatureExtractionPipeline

[`FeatureExtractionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.FeatureExtractionPipeline)

### ImageFeatureExtractionPipeline

[`ImageFeatureExtractionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ImageFeatureExtractionPipeline)

### ImageTextToTextPipeline

[`ImageTextToTextPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ImageTextToTextPipeline)

### AnyToAnyPipeline

[`AnyToAnyPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.AnyToAnyPipeline)

### MaskGenerationPipeline

[`MaskGenerationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.MaskGenerationPipeline)

## 부모 클래스: `Pipeline`

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)
