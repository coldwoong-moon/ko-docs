<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/pipeline_tutorial | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Pipeline

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)은 Hugging Face [Hub](https://hf.co/models)의 모든 모델로 다양한 머신러닝 작업에 바로 사용할 수 있는 단순하면서도 강력한 추론 API입니다.

회의록 전사용 자동 음성 인식(ASR) 파이프라인에 타임스탬프를 추가하는 것처럼, 작업별 매개변수로 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 작업에 맞게 조정하세요. [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)은 추론을 가속하고 메모리를 절약하기 위해 GPU, Apple Silicon, 반정밀도 가중치를 지원합니다.

[YouTube](https://www.youtube.com/watch?v=tiZFewofSLM)

Transformers에는 범용 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)과 [`TextGenerationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextGenerationPipeline) 같은 여러 개별 작업별 파이프라인, 두 가지 파이프라인 클래스가 있습니다. 개별 파이프라인은 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)의 `task` 매개변수에 작업 식별자를 설정해 불러옵니다. 각 파이프라인의 작업 식별자는 API 문서에서 찾을 수 있습니다.

각 작업은 기본 사전 학습 모델과 전처리기를 사용하도록 설정되어 있지만, 다른 모델을 사용하려면 `model` 매개변수로 재정의할 수 있습니다.

예를 들어 [Gemma 2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gemma2)로 [`TextGenerationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextGenerationPipeline)을 사용하려면 `task="text-generation"`과 `model="google/gemma-2-2b"`로 설정합니다.

```py
from transformers import pipeline

pipeline = pipeline(task="text-generation", model="google/gemma-2-2b")
pipeline("the secret to baking a really good cake is ")
[{'generated_text': 'the secret to baking a really good cake is 1. the right ingredients 2. the'}]
```

입력이 둘 이상이면 리스트로 전달합니다.

```py
from transformers import pipeline
from accelerate import Accelerator

device = Accelerator().device

pipeline = pipeline(task="text-generation", model="google/gemma-2-2b", device=device)
pipeline(["the secret to baking a really good cake is ", "a baguette is "])
[[{'generated_text': 'the secret to baking a really good cake is 1. the right ingredients 2. the'}],
 [{'generated_text': 'a baguette is 100% bread.\n\na baguette is 100%'}]]
```

이 가이드에서는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 소개하고, 기능을 시연하고, 다양한 매개변수를 설정하는 방법을 보여 줍니다.

## 작업

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)은 여러 모달리티에 걸친 많은 머신러닝 작업과 호환됩니다. 파이프라인에 알맞은 입력을 전달하면 나머지는 파이프라인이 처리합니다.

다양한 작업과 모달리티에 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 사용하는 예는 다음과 같습니다.


=== "automatic speech recognition"

    ```py
    from transformers import pipeline

    pipeline = pipeline(task="automatic-speech-recognition", model="openai/whisper-large-v3")
    pipeline("https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/mlk.flac")
    {'text': ' I have a dream that one day this nation will rise up and live out the true meaning of its creed.'}
    ```

=== "image classification"

    ```py
    from transformers import pipeline

    pipeline = pipeline(task="image-classification", model="google/vit-base-patch16-224")
    pipeline("https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/pipeline-cat-chonk.jpeg")
    [{'label': 'lynx, catamount', 'score': 0.43350091576576233},
     {'label': 'cougar, puma, catamount, mountain lion, painter, panther, Felis concolor',
      'score': 0.034796204417943954},
     {'label': 'snow leopard, ounce, Panthera uncia',
      'score': 0.03240183740854263},
     {'label': 'Egyptian cat', 'score': 0.02394474856555462},
     {'label': 'tiger cat', 'score': 0.02288915030658245}]
    ```

=== "image-text-to-text"

    ```py
    from transformers import pipeline

    pipeline = pipeline(task="image-text-to-text", model="HuggingFaceTB/SmolVLM-256M-Instruct")
    messages = [
        {
            "role": "user",
            "content": [
                {"type": "image", "image": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/idefics-few-shot.jpg"},
                {"type": "text", "text": "What is in the image?"},
            ],
        }
    ]
    pipeline(messages, max_new_tokens=50, return_full_text=False)
    [{'input_text': [{'role': 'user', 'content': [{'type': 'image', 'image': 'https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/idefics-few-shot.jpg'}, {'type': 'text', 'text': 'What is in the image?'}]}],
      'generated_text': ' There is a statue in the image.'}]
    ```


## 매개변수

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에는 최소한 작업 식별자, 모델, 알맞은 입력만 있으면 됩니다. 그러나 작업별 매개변수부터 성능 최적화까지 파이프라인을 설정하는 데 사용할 수 있는 매개변수가 많이 있습니다.

이 절에서는 비교적 중요한 매개변수를 소개합니다.

### 디바이스

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)은 GPU, CPU, Apple Silicon 등 여러 하드웨어 유형과 호환됩니다. `device` 매개변수로 하드웨어 유형을 설정하세요. 기본적으로 `device`를 설정하지 않으면 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)이 사용할 수 있는 첫 번째 가속기(CUDA GPU, Apple Silicon MPS, XPU 등)에 모델을 자동으로 배치하고, 가속기가 없을 때만 CPU를 사용합니다. CPU에서 강제로 실행하려면 `device="cpu"`를 전달하세요.


=== "GPU"

    GPU에서 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 실행하려면 `device`를 해당 CUDA 디바이스 ID로 설정합니다. 예를 들어 `device=0`은 첫 번째 GPU에서 실행합니다.

    ```py
    from transformers import pipeline

    pipeline = pipeline(task="text-generation", model="google/gemma-2-2b", device=0)
    pipeline("the secret to baking a really good cake is ")
    ```

    분산 학습 라이브러리인 [Accelerate](https://hf.co/docs/accelerate/index)가 모델 가중치를 불러와 알맞은 디바이스에 저장하는 방식을 자동으로 선택하게 할 수도 있습니다. 디바이스가 여러 개일 때 특히 유용합니다. Accelerate는 가장 빠른 디바이스에 먼저 모델 가중치를 불러와 저장한 다음, 필요에 따라 다른 디바이스(CPU, 하드 드라이브)로 가중치를 옮깁니다. Accelerate가 디바이스를 선택하게 하려면 `device_map="auto"`로 설정합니다.

    !!! tip

        [Accelerate](https://hf.co/docs/accelerate/basic_tutorials/install)가 설치되어 있는지 확인하세요.

        ```py
        !pip install -U accelerate
        ```


    ```py
    from transformers import pipeline

    pipeline = pipeline(task="text-generation", model="google/gemma-2-2b", device_map="auto")
    pipeline("the secret to baking a really good cake is ")
    ```

=== "Apple silicon"

    Apple silicon에서 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 실행하려면 `device="mps"`로 설정합니다.

    ```py
    from transformers import pipeline

    pipeline = pipeline(task="text-generation", model="google/gemma-2-2b", device="mps")
    pipeline("the secret to baking a really good cake is ")
    ```


### 배치 추론

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)은 `batch_size` 매개변수로 입력의 배치를 처리할 수도 있습니다. 배치 추론은 특히 GPU에서 속도를 높일 수 있지만 보장되지는 않습니다. 하드웨어, 데이터, 모델 자체 같은 다른 변수가 배치 추론의 속도 향상 여부에 영향을 줄 수 있습니다. 이런 이유로 배치 추론은 기본적으로 비활성화되어 있습니다.

아래 예제에서는 입력이 4개이고 `batch_size`가 2로 설정되어 있으므로, [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)이 한 번에 입력 2개의 배치를 모델에 전달합니다.

```py
from transformers import pipeline
from accelerate import Accelerator

device = Accelerator().device

pipeline = pipeline(task="text-generation", model="google/gemma-2-2b", device=device, batch_size=2)
pipeline(["the secret to baking a really good cake is", "a baguette is", "paris is the", "hotdogs are"])
[[{'generated_text': 'the secret to baking a really good cake is to use a good cake mix.\n\ni’'}],
 [{'generated_text': 'a baguette is'}],
 [{'generated_text': 'paris is the most beautiful city in the world.\n\ni’ve been to paris 3'}],
 [{'generated_text': 'hotdogs are a staple of the american diet. they are a great source of protein and can'}]]
```

배치 추론의 또 다른 좋은 사용 사례는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에서 데이터를 스트리밍하는 것입니다.

```py
from transformers import pipeline
from accelerate import Accelerator
from transformers.pipelines.pt_utils import KeyDataset
import datasets

device = Accelerator().device

# KeyDataset is a utility that returns the item in the dict returned by the dataset
dataset = load_dataset("stanfordnlp/imdb", name="plain_text", split="unsupervised")
pipeline = pipeline(task="text-classification", model="distilbert/distilbert-base-uncased-finetuned-sst-2-english", device=device)
for out in pipeline(KeyDataset(dataset, "text"), batch_size=8, truncation="only_first"):
    print(out)
```

배치 추론이 성능 향상에 도움이 되는지 판단할 때는 다음의 일반적인 경험칙을 염두에 두세요.

1. 확실히 알 수 있는 유일한 방법은 실제 모델, 데이터, 하드웨어에서 성능을 측정하는 것입니다.
2. 지연 시간에 제약이 있다면(예: 실시간 추론 제품) 배치 추론을 하지 마세요.
3. CPU를 사용한다면 배치 추론을 하지 마세요.
4. 데이터의 `sequence_length`를 모른다면 배치 추론을 하지 마세요. 성능을 측정하고, `sequence_length`를 반복해서 늘리고, 실패에서 복구할 수 있도록 메모리 부족(OOM) 검사를 포함하세요.
5. `sequence_length`가 일정하다면 배치 추론을 하고, OOM 오류가 날 때까지 계속 늘리세요. GPU가 클수록 배치 추론이 더 도움이 됩니다.
6. 배치 추론을 하기로 했다면 OOM 오류를 처리할 수 있는지 반드시 확인하세요.

### 작업별 매개변수

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)은 각 개별 작업 파이프라인이 지원하는 모든 매개변수를 받습니다. 각 작업 파이프라인에서 어떤 매개변수를 사용할 수 있는지 확인하세요. 사용 사례에 유용한 매개변수를 찾을 수 없다면 GitHub [이슈](https://github.com/huggingface/transformers/issues/new?assignees=&labels=feature&template=feature-request.yml)를 열어 요청해 주세요!

아래 예제는 사용할 수 있는 작업별 매개변수 일부를 보여 줍니다.


=== "automatic speech recognition"

    각 단어를 말한 시점을 반환하려면 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 `return_timestamps="word"` 매개변수를 전달합니다.

    ```py
    from transformers import pipeline

    pipeline = pipeline(task="automatic-speech-recognition", model="openai/whisper-large-v3")
    pipeline("https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/mlk.flac", return_timestamps="word")
    {'text': ' I have a dream that one day this nation will rise up and live out the true meaning of its creed.',
     'chunks': [{'text': ' I', 'timestamp': (0.0, 1.1)},
      {'text': ' have', 'timestamp': (1.1, 1.44)},
      {'text': ' a', 'timestamp': (1.44, 1.62)},
      {'text': ' dream', 'timestamp': (1.62, 1.92)},
      {'text': ' that', 'timestamp': (1.92, 3.7)},
      {'text': ' one', 'timestamp': (3.7, 3.88)},
      {'text': ' day', 'timestamp': (3.88, 4.24)},
      {'text': ' this', 'timestamp': (4.24, 5.82)},
      {'text': ' nation', 'timestamp': (5.82, 6.78)},
      {'text': ' will', 'timestamp': (6.78, 7.36)},
      {'text': ' rise', 'timestamp': (7.36, 7.88)},
      {'text': ' up', 'timestamp': (7.88, 8.46)},
      {'text': ' and', 'timestamp': (8.46, 9.2)},
      {'text': ' live', 'timestamp': (9.2, 10.34)},
      {'text': ' out', 'timestamp': (10.34, 10.58)},
      {'text': ' the', 'timestamp': (10.58, 10.8)},
      {'text': ' true', 'timestamp': (10.8, 11.04)},
      {'text': ' meaning', 'timestamp': (11.04, 11.4)},
      {'text': ' of', 'timestamp': (11.4, 11.64)},
      {'text': ' its', 'timestamp': (11.64, 11.8)},
      {'text': ' creed.', 'timestamp': (11.8, 12.3)}]}
    ```

=== "text generation"

    전체 텍스트(프롬프트와 생성된 텍스트) 대신 생성된 텍스트만 반환하려면 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 `return_full_text=False`를 전달합니다.

    [`__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.TextGenerationPipeline.__call__)은 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate) 메서드의 추가 키워드 인수도 지원합니다. 생성된 시퀀스를 둘 이상 반환하려면 `num_return_sequences`를 1보다 큰 값으로 설정합니다.

    ```py
    from transformers import pipeline

    pipeline = pipeline(task="text-generation", model="openai-community/gpt2")
    pipeline("the secret to baking a good cake is", num_return_sequences=4, return_full_text=False)
    [{'generated_text': ' how easy it is for me to do it with my hands. You must not go nuts, or the cake is going to fall out.'},
     {'generated_text': ' to prepare the cake before baking. The key is to find the right type of icing to use and that icing makes an amazing frosting cake.\n\nFor a good icing cake, we give you the basics'},
     {'generated_text': " to remember to soak it in enough water and don't worry about it sticking to the wall. In the meantime, you could remove the top of the cake and let it dry out with a paper towel.\n"},
     {'generated_text': ' the best time to turn off the oven and let it stand 30 minutes. After 30 minutes, stir and bake a cake in a pan until fully moist.\n\nRemove the cake from the heat for about 12'}]
    ```


## 청크 배치

데이터를 청크로 나누어 처리해야 하는 경우가 있습니다.

- 일부 데이터 유형에서는 하나의 입력(예: 매우 긴 오디오 파일)을 처리하기 전에 여러 부분으로 나누어야 할 수 있습니다.
- 제로샷 분류나 질의응답 같은 일부 작업에서는 하나의 입력에 순전파가 여러 번 필요할 수 있으며, 이는 `batch_size` 매개변수에 문제를 일으킬 수 있습니다.

[ChunkPipeline](https://github.com/huggingface/transformers/blob/99e0ab6ed888136ea4877c6d8ab03690a1478363/src/transformers/pipelines/base.py#L1387) 클래스는 이런 사용 사례를 처리하도록 설계되었습니다. 두 파이프라인 클래스는 같은 방식으로 사용하지만, [ChunkPipeline](https://github.com/huggingface/transformers/blob/99e0ab6ed888136ea4877c6d8ab03690a1478363/src/transformers/pipelines/base.py#L1387)이 배치를 자동으로 처리하므로 입력이 일으키는 순전파 횟수를 걱정할 필요가 없습니다. 대신 입력과 독립적으로 `batch_size`를 최적화할 수 있습니다.

아래 예제는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)과의 차이를 보여 줍니다.

```py
# ChunkPipeline
all_model_outputs = []
for preprocessed in pipeline.preprocess(inputs):
    model_outputs = pipeline.forward(preprocessed)
    all_model_outputs.append(model_outputs)
outputs = pipeline.postprocess(all_model_outputs)

# Pipeline
preprocessed = pipeline.preprocess(inputs)
model_outputs = pipeline.forward(preprocessed)
outputs = pipeline.postprocess(model_outputs)
```

## 큰 데이터세트

큰 데이터세트로 추론할 때는 데이터세트 자체를 직접 반복할 수 있습니다. 이렇게 하면 전체 데이터세트에 대한 메모리를 즉시 할당하지 않으며, 배치를 직접 만들 필요도 없습니다. `batch_size` 매개변수로 [배치 추론](#batch-inference)을 시도해 성능이 향상되는지 확인하세요.

```py
from transformers.pipelines.pt_utils import KeyDataset
from transformers import pipeline
from accelerate import Accelerator
from datasets import load_dataset

device = Accelerator().device

dataset = load_dataset("stanfordnlp/imdb", name="plain_text", split="unsupervised")
pipeline = pipeline(task="text-classification", model="distilbert/distilbert-base-uncased-finetuned-sst-2-english", device=device)
for out in pipeline(KeyDataset(dataset, "text"), batch_size=8, truncation="only_first"):
    print(out)
```

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)으로 큰 데이터세트에서 추론을 실행하는 다른 방법으로는 이터레이터나 제너레이터를 사용하는 것이 있습니다.

```py
def data():
    for i in range(1000):
        yield f"My example {i}"

pipeline = pipeline(model="openai-community/gpt2", device=0)
generated_characters = 0
for out in pipeline(data()):
    generated_characters += len(out[0]["generated_text"])
```

## 큰 모델

[Accelerate](https://hf.co/docs/accelerate/index)는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)으로 큰 모델을 실행할 때 몇 가지 최적화를 제공합니다. 먼저 Accelerate가 설치되어 있는지 확인하세요.

```py
!pip install -U accelerate
```

`device_map="auto"` 설정은 모델을 가장 빠른 디바이스(GPU)에 먼저 자동으로 분산한 다음 사용할 수 있는 더 느린 디바이스(CPU, 하드 드라이브)로 보낼 때 유용합니다.

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)은 반정밀도 가중치(torch.float16)를 지원하며, 훨씬 빠르고 메모리를 절약할 수 있습니다. 대부분의 모델, 특히 큰 모델에서는 성능 손실이 무시할 만한 수준입니다. 하드웨어가 지원한다면 더 넓은 범위를 위해 대신 torch.bfloat16을 활성화할 수 있습니다.

!!! tip

    입력은 내부적으로 torch.float16으로 변환되며, PyTorch 백엔드를 사용하는 모델에서만 동작합니다.


마지막으로 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)은 메모리 사용량을 더 줄이기 위해 양자화된 모델도 받습니다. 먼저 [bitsandbytes](https://hf.co/docs/bitsandbytes/installation) 라이브러리가 설치되어 있는지 확인한 다음, 파이프라인의 `model_kwargs`에 `quantization_config`를 추가합니다.

```py
import torch
from transformers import pipeline, BitsAndBytesConfig

pipeline = pipeline(model="google/gemma-7b", dtype=torch.bfloat16, device_map="auto", model_kwargs={"quantization_config": BitsAndBytesConfig(load_in_8bit=True)})
pipeline("the secret to baking a good cake is ")
[{'generated_text': 'the secret to baking a good cake is 1. the right ingredients 2. the right'}]
```
