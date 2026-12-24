<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quicktour | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빠른 시작

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/quicktour.ipynb)

Transformers는 누구나 트랜스포머 모델로 학습하거나 개발을 시작할 수 있도록 빠르고 쉽게 사용하도록 설계되었습니다.

사용자가 접하는 추상화는 모델을 인스턴스화하는 클래스 세 가지와 추론 또는 학습용 API 두 가지로 제한되어 있습니다. 이 빠른 시작에서는 Transformers의 주요 기능을 소개하고 다음을 수행하는 방법을 보여 줍니다.

- 사전 학습된 모델 불러오기
- [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)으로 추론 실행하기
- [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 모델 파인튜닝하기

## 설정하기

시작하기 전에 Hugging Face [계정](https://hf.co/join)을 만드는 것을 권장합니다. 계정이 있으면 탐색과 개발을 위한 협업 플랫폼인 Hugging Face [Hub](https://hf.co/docs/hub/index)에서 버전 관리되는 모델, 데이터세트, [Spaces](https://hf.co/spaces)를 호스팅하고 접근할 수 있습니다.

[사용자 액세스 토큰](https://hf.co/docs/hub/security-tokens#user-access-tokens)을 만들고 계정에 로그인합니다.


=== "notebook"

    로그인하라는 메시지가 표시되면 사용자 액세스 토큰을 `notebook_login`에 붙여 넣습니다.

    ```py
    from huggingface_hub import notebook_login

    notebook_login()
    ```

=== "CLI"

    [huggingface_hub[cli]](https://huggingface.co/docs/huggingface_hub/guides/cli#getting-started) 패키지가 설치되어 있는지 확인하고 아래 명령을 실행합니다. 로그인하라는 메시지가 표시되면 사용자 액세스 토큰을 붙여 넣습니다.

    ```bash
    hf auth login
    ```


PyTorch를 설치합니다.

```bash
# remove ! if installing from the CLI
!pip install torch
```

그런 다음 최신 버전의 Transformers와, 데이터세트와 비전 모델에 접근하고 학습을 평가하고 대규모 모델 학습을 최적화하기 위한 Hugging Face 생태계의 추가 라이브러리를 설치합니다.

```bash
# remove ! if installing from the CLI
!pip install -U transformers datasets evaluate accelerate timm
```

## 에이전트 스킬

[Hugging Face Skills](https://github.com/huggingface/skills)는 코딩 에이전트에게 Transformers를 다루는 방법을 가르칩니다. 학습 스크립트를 직접 작성하는 대신, 에이전트에게 비전 모델을 파인튜닝해 달라고 요청하고 스킬이 안내하게 하세요.


=== "Claude Code"

    ```sh
    /plugin marketplace add huggingface/skills
    /plugin install hf-cli@huggingface/skills
    ```

=== "Codex"

    ```sh
    codex plugin marketplace add huggingface/skills
    ```

    그런 다음 Codex에서 `/plugins`를 실행하고 `huggingface/skills` 저장소의 스킬을 설치합니다.


Cursor와 Gemini 등 지원되는 다른 플랫폼은 [설치](https://github.com/huggingface/skills#installation) 가이드를 참고하세요.

스킬을 설치한 후에는 코딩 에이전트에 주는 지시문에 스킬을 포함하세요.

```md
Use the HF Trainer skill to fine-tune RT-DETRv2 on [Lekim89/sportsmot](https://huggingface.co/datasets/Lekim89/sportsmot) for basketball player tracking.
```

## 사전 학습 모델

각 사전 학습 모델은 세 가지 기본 클래스를 상속합니다.

| **클래스** | **설명** |
|---|---|
| [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig) | 어텐션 헤드 수나 어휘 크기 같은 모델의 어트리뷰트를 지정하는 파일입니다. |
| [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel) | 설정 파일의 모델 어트리뷰트로 정의되는 모델(또는 아키텍처)입니다. 사전 학습 모델은 원시 은닉 상태만 반환합니다. 특정 작업에는 알맞은 모델 헤드를 사용해 원시 은닉 상태를 의미 있는 결과로 변환하세요(예: [`LlamaModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama#transformers.LlamaModel)과 [`LlamaForCausalLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama#transformers.LlamaForCausalLM) 비교). |
| 전처리기 | 원시 입력(텍스트, 이미지, 오디오, 멀티모달)을 모델의 수치 입력으로 변환하는 클래스입니다. 예를 들어 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)는 텍스트를 텐서로 변환하고 [`ImageProcessingMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin)은 픽셀을 텐서로 변환합니다. |

모델과 전처리기를 불러올 때는 [AutoClass](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto) API를 사용하는 것을 권장합니다. 사전 학습된 가중치와 설정 파일의 이름이나 경로를 바탕으로 각 작업과 머신러닝 프레임워크에 알맞은 아키텍처를 자동으로 추론하기 때문입니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 Hub의 가중치와 설정 파일을 모델과 전처리기 클래스로 불러옵니다.

모델을 불러올 때 다음 매개변수를 설정해 모델을 최적으로 불러오세요.

- `device_map="auto"`는 모델 가중치를 가장 빠른 디바이스부터 자동으로 할당합니다.
- `dtype="auto"`는 저장된 데이터 타입으로 모델 가중치를 직접 초기화하므로, 가중치를 두 번 불러오는 것을 피할 수 있습니다(PyTorch는 기본적으로 가중치를 `torch.float32`로 불러옴).

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-hf", dtype="auto", device_map="auto")
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-hf")
```

토크나이저로 텍스트를 토큰화하고 PyTorch 텐서를 반환합니다. 모델이 처리할 수 있도록 추론을 실행하기 전에 토큰화된 입력을 모델과 같은 디바이스로 옮깁니다.

```py
model_inputs = tokenizer(["The secret to baking a good cake is "], return_tensors="pt").to(model.device)
```

이제 모델을 추론이나 학습에 사용할 준비가 되었습니다.

추론하려면 토큰화된 입력을 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 전달해 텍스트를 생성합니다. [`batch_decode`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.batch_decode)로 토큰 ID를 다시 텍스트로 디코딩합니다.

```py
generated_ids = model.generate(**model_inputs, max_length=30)
tokenizer.batch_decode(generated_ids)[0]
'<s> The secret to baking a good cake is 100% in the preparation. There are so many recipes out there,'
```

!!! tip

    모델을 파인튜닝하는 방법을 알아보려면 [Trainer](#trainer) 절로 건너뛰세요.


## Pipeline

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline) 클래스는 사전 학습 모델로 추론을 실행하는 가장 편리한 방법입니다. 텍스트 생성, 이미지 분할, 자동 음성 인식, 문서 질의응답 등 많은 작업을 지원합니다.

!!! tip

    사용할 수 있는 작업의 전체 목록은 [Pipeline](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines) API 레퍼런스를 참고하세요.


[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline) 객체를 만들고 작업을 선택합니다. 기본적으로 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)은 주어진 작업의 기본 사전 학습 모델을 다운로드하고 캐시합니다. 특정 모델을 선택하려면 `model` 매개변수에 모델 이름을 전달하세요.


=== "text generation"

    `Accelerator`를 사용해 추론에 쓸 수 있는 가속기를 자동으로 감지합니다.

    ```py
    from transformers import pipeline
    from accelerate import Accelerator

    device = Accelerator().device

    pipe = pipeline("text-generation", model="meta-llama/Llama-2-7b-hf", device=device)
    ```

    [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 초기 텍스트를 프롬프트로 제공해 텍스트를 더 생성합니다.

    ```py
    pipe("The secret to baking a good cake is ", max_length=50)
    [{'generated_text': 'The secret to baking a good cake is 100% in the batter. The secret to a great cake is the icing.\nThis is why we’ve created the best buttercream frosting reci'}]
    ```

=== "image segmentation"

    `Accelerator`를 사용해 추론에 쓸 수 있는 가속기를 자동으로 감지합니다.

    ```py
    from transformers import pipeline
    from accelerate import Accelerator

    device = Accelerator().device

    pipeline = pipeline("image-segmentation", model="facebook/detr-resnet-50-panoptic", device=device)
    ```

    [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 이미지(이미지의 URL 또는 로컬 경로)를 전달합니다.


    ![](https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png)


    ```py
    segments = pipeline("https://huggingface.co/datasets/Narsil/image_dummy/raw/main/parrots.png")
    segments[0]["label"]
    'bird'
    segments[1]["label"]
    'bird'
    ```

=== "automatic speech recognition"

    `Accelerator`를 사용해 추론에 쓸 수 있는 가속기를 자동으로 감지합니다.

    ```py
    from transformers import pipeline
    from accelerate import Accelerator

    device = Accelerator().device

    pipeline = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3", device=device)
    ```

    [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 오디오 파일을 전달합니다.

    ```py
    pipeline("https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/1.flac")
    {'text': ' He hoped there would be stew for dinner, turnips and carrots and bruised potatoes and fat mutton pieces to be ladled out in thick, peppered flour-fatten sauce.'}
    ```


## Trainer

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 PyTorch 모델의 완전한 학습 및 평가 루프입니다. 학습 루프를 직접 작성할 때 흔히 필요한 상용구 코드를 상당 부분 추상화하므로, 학습을 더 빨리 시작하고 학습 설계에 집중할 수 있습니다. 모델, 데이터세트, 전처리기, 그리고 데이터세트에서 데이터 배치를 만드는 데이터 콜레이터만 있으면 됩니다.

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments) 클래스로 학습 과정을 사용자 정의합니다. 학습, 평가 등을 위한 많은 옵션을 제공합니다. 배치 크기, 학습률, 혼합 정밀도, torch.compile 같은 학습 하이퍼파라미터와 기능을 실험해 학습 요구 사항에 맞추세요. 기본 학습 매개변수로 빠르게 기준선을 만들 수도 있습니다.

학습에 사용할 모델, 토크나이저, 데이터세트를 불러옵니다.

```py
from transformers import AutoModelForSequenceClassification, AutoTokenizer
from datasets import load_dataset

model = AutoModelForSequenceClassification.from_pretrained("distilbert/distilbert-base-uncased")
tokenizer = AutoTokenizer.from_pretrained("distilbert/distilbert-base-uncased")
dataset = load_dataset("cornell-movie-review-data/rotten_tomatoes")
```

텍스트를 토큰화하고 PyTorch 텐서로 변환하는 함수를 만듭니다. `map` 메서드로 이 함수를 전체 데이터세트에 적용합니다.

```py
def tokenize_dataset(dataset):
    return tokenizer(dataset["text"])
dataset = dataset.map(tokenize_dataset, batched=True)
```

데이터 배치를 만들 데이터 콜레이터를 불러오고 토크나이저를 전달합니다.

```py
from transformers import DataCollatorWithPadding

data_collator = DataCollatorWithPadding(tokenizer=tokenizer)
```

다음으로 학습 기능과 하이퍼파라미터로 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)를 설정합니다.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="distilbert-rotten-tomatoes",
    learning_rate=2e-5,
    per_device_train_batch_size=8,
    per_device_eval_batch_size=8,
    num_train_epochs=2,
    push_to_hub=True,
)
```

마지막으로 이 구성 요소들을 모두 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달하고 [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 시작합니다.

```py
from transformers import Trainer

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset["train"],
    eval_dataset=dataset["test"],
    processing_class=tokenizer,
    data_collator=data_collator,
)

trainer.train()
```

[`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub)로 모델과 토크나이저를 Hub에 공유합니다.

```py
trainer.push_to_hub()
```

축하합니다. Transformers로 첫 모델을 학습했습니다!

## 다음 단계

이제 Transformers와 그 기능을 더 잘 이해했으니, 가장 관심 있는 내용을 계속 탐색하고 배워 보세요.

- **기본 클래스**: 설정, 모델, 프로세서 클래스를 자세히 알아봅니다. 모델을 만들고 사용자 정의하는 방법, 여러 유형의 입력(오디오, 이미지, 멀티모달)을 전처리하는 방법, 모델을 공유하는 방법을 이해하는 데 도움이 됩니다.
- **추론**: [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline), LLM을 사용한 추론과 채팅, 에이전트, 머신러닝 프레임워크와 하드웨어에 맞게 추론을 최적화하는 방법을 더 살펴봅니다.
- **학습**: [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 더 자세히 알아보고, 분산 학습과 특정 하드웨어에서의 학습 최적화를 살펴봅니다.
- **양자화**: 양자화로 메모리와 저장 공간 요구량을 줄이고, 가중치를 더 적은 비트로 표현해 추론 속도를 높입니다.
- **자료**: 특정 작업을 위해 모델을 학습하고 추론하는 전체 과정의 레시피를 찾고 있나요? 작업별 레시피를 확인해 보세요!
