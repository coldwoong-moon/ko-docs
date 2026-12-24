<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/image_captioning | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 캡셔닝

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/image_captioning.ipynb)

이미지 캡셔닝은 주어진 이미지의 캡션을 예측하는 작업입니다. 일반적인 실제 응용으로는 시각 장애가 있는 사람이 다양한 상황에서 길을 찾도록 돕는 일이 있습니다. 따라서 이미지 캡셔닝은 이미지를 설명해 줌으로써 사람들의 콘텐츠 접근성을 높이는 데 도움이 됩니다.

이 가이드에서는 다음을 수행하는 방법을 보여 줍니다.

* 이미지 캡셔닝 모델을 파인튜닝합니다.
* 파인튜닝한 모델을 추론에 사용합니다.

시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install transformers datasets evaluate -q
pip install jiwer -q
```

모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```python
from huggingface_hub import notebook_login

notebook_login()
```

## Pokémon BLIP 캡션 데이터세트 불러오기

🤗 Dataset 라이브러리를 사용해 {이미지-캡션} 쌍으로 이루어진 데이터세트를 불러옵니다. PyTorch에서 자체 이미지 캡셔닝 데이터세트를 만들려면 [이 노트북](https://github.com/NielsRogge/Transformers-Tutorials/blob/master/GIT/Fine_tune_GIT_on_an_image_captioning_dataset.ipynb)을 따라 하세요.

```python
from datasets import load_dataset

ds = load_dataset("lambdalabs/pokemon-blip-captions")
ds
```

```bash
DatasetDict({
    train: Dataset({
        features: ['image', 'text'],
        num_rows: 833
    })
})
```

데이터세트에는 `image`와 `text`라는 두 가지 특징이 있습니다.

!!! tip

    많은 이미지 캡셔닝 데이터세트에는 이미지마다 캡션이 여러 개 있습니다. 이 경우 학습 중에 사용 가능한 캡션 가운데 하나를 무작위로 샘플링하는 것이 일반적인 전략입니다.


`train_test_split` 메서드를 사용해 데이터세트의 학습 분할을 학습 세트와 테스트 세트로 나눕니다.

```python
ds = ds["train"].train_test_split(test_size=0.1)
train_ds = ds["train"]
test_ds = ds["test"]
```

학습 세트의 샘플 몇 개를 시각화해 보겠습니다.

```python
from textwrap import wrap
import matplotlib.pyplot as plt
import numpy as np


def plot_images(images, captions):
    plt.figure(figsize=(20, 20))
    for i in range(len(images)):
        ax = plt.subplot(1, len(images), i + 1)
        caption = captions[i]
        caption = "\n".join(wrap(caption, 12))
        plt.title(caption)
        plt.imshow(images[i])
        plt.axis("off")


sample_images_to_visualize = [np.array(train_ds[i]["image"]) for i in range(5)]
sample_captions = [train_ds[i]["text"] for i in range(5)]
plot_images(sample_images_to_visualize, sample_captions)
```


![Sample training images](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/sample_training_images_image_cap.png)


## 데이터세트 전처리하기

데이터세트에 두 가지 모달리티(이미지와 텍스트)가 있으므로, 전처리 파이프라인은 이미지와 캡션을 전처리합니다.

이를 위해 파인튜닝하려는 모델과 관련된 프로세서 클래스를 불러옵니다.

```python
from transformers import AutoProcessor

checkpoint = "microsoft/git-base"
processor = AutoProcessor.from_pretrained(checkpoint)
```

프로세서는 내부적으로 이미지를 전처리하고(크기 조정과 픽셀 스케일링 포함) 캡션을 토큰화합니다.

```python
def transforms(example_batch):
    images = [x for x in example_batch["image"]]
    captions = [x for x in example_batch["text"]]
    inputs = processor(images=images, text=captions, padding="max_length")
    inputs.update({"labels": inputs["input_ids"]})
    return inputs


train_ds.set_transform(transforms)
test_ds.set_transform(transforms)
```

데이터세트가 준비되었으니 이제 파인튜닝할 모델을 설정합니다.

## 기본 모델 불러오기

["microsoft/git-base"](https://huggingface.co/microsoft/git-base)를 [`AutoModelForCausalLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForCausalLM) 객체로 불러옵니다.

```python
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(checkpoint)
```

## 평가

이미지 캡셔닝 모델은 일반적으로 [Rouge 점수](https://huggingface.co/spaces/evaluate-metric/rouge)나 [단어 오류율(Word Error Rate)](https://huggingface.co/spaces/evaluate-metric/wer)로 평가합니다. 이 가이드에서는 단어 오류율(WER)을 사용합니다.

이를 위해 🤗 Evaluate 라이브러리를 사용합니다. WER의 잠재적인 한계와 그 밖의 주의할 점은 [이 가이드](https://huggingface.co/spaces/evaluate-metric/wer)를 참고하세요.

```python
from evaluate import load
import torch

wer = load("wer")


def compute_metrics(eval_pred):
    logits, labels = eval_pred
    predicted = logits.argmax(-1)
    decoded_labels = processor.batch_decode(labels, skip_special_tokens=True)
    decoded_predictions = processor.batch_decode(predicted, skip_special_tokens=True)
    wer_score = wer.compute(predictions=decoded_predictions, references=decoded_labels)
    return {"wer_score": wer_score}
```

## 학습

이제 모델 파인튜닝을 시작할 준비가 되었습니다. 이를 위해 🤗 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 사용합니다.

먼저 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)를 사용해 학습 인수를 정의합니다.

```python
from transformers import TrainingArguments, Trainer

model_name = checkpoint.split("/")[1]

training_args = TrainingArguments(
    output_dir=f"{model_name}-pokemon",
    learning_rate=5e-5,
    num_train_epochs=50,
    fp16=True,
    per_device_train_batch_size=32,
    per_device_eval_batch_size=32,
    gradient_accumulation_steps=2,
    save_total_limit=3,
    eval_strategy="steps",
    eval_steps=50,
    save_strategy="steps",
    save_steps=50,
    logging_steps=50,
    remove_unused_columns=False,
    push_to_hub=True,
    label_names=["labels"],
    load_best_model_at_end=True,
)
```

그런 다음 데이터세트, 모델과 함께 🤗 Trainer에 전달합니다.

```python
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=train_ds,
    eval_dataset=test_ds,
    compute_metrics=compute_metrics,
)
```

학습을 시작하려면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 객체에서 [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출하면 됩니다.

```python
trainer.train()
```

학습이 진행되면서 학습 손실이 매끄럽게 떨어지는 것을 볼 수 있습니다.

학습이 끝나면 누구나 모델을 사용할 수 있도록 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드로 Hub에 모델을 공유하세요.

```python
trainer.push_to_hub()
```

## 추론

모델을 시험해 보기 위해 `test_ds`에서 샘플 이미지를 가져옵니다.

```python
from PIL import Image
import requests

url = "https://huggingface.co/datasets/sayakpaul/sample-datasets/resolve/main/pokemon.png"
image = Image.open(requests.get(url, stream=True).raw)
image
```


![Test image](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/test_image_image_cap.png)


모델에 맞게 이미지를 준비합니다.

```python
from accelerate import Accelerator

device = Accelerator().device
inputs = processor(images=image, return_tensors="pt").to(device)
pixel_values = inputs.pixel_values
```

`generate`를 호출하고 예측을 디코딩합니다.

```python
generated_ids = model.generate(pixel_values=pixel_values, max_length=50)
generated_caption = processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
print(generated_caption)
```

```bash
a drawing of a pink and blue pokemon
```

파인튜닝한 모델이 꽤 좋은 캡션을 생성한 것 같습니다!
