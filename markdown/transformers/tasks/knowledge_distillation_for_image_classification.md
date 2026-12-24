<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/knowledge_distillation_for_image_classification | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컴퓨터 비전을 위한 지식 증류

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/knowledge_distillation_for_image_classification.ipynb)

지식 증류는 더 크고 복잡한 모델(교사)에서 더 작고 단순한 모델(학생)로 지식을 이전하는 기법입니다. 한 모델에서 다른 모델로 지식을 증류하려면, 특정 작업(이 경우 이미지 분류)으로 학습된 사전 학습된 교사 모델을 가져오고, 이미지 분류로 학습할 학생 모델을 무작위로 초기화합니다. 그런 다음 학생 모델의 출력과 교사의 출력 사이의 차이를 최소화하도록 학생 모델을 학습해 교사의 동작을 모방하게 합니다. 이 기법은 [Distilling the Knowledge in a Neural Network by Hinton et al](https://huggingface.co/papers/1503.02531)에서 처음 소개되었습니다. 이 가이드에서는 작업별 지식 증류를 수행합니다. 이를 위해 [beans 데이터세트](https://huggingface.co/datasets/AI-Lab-Makerere/beans)를 사용합니다.

이 가이드는 🤗 Transformers의 [Trainer API](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#trainer)를 사용해 [파인튜닝된 ViT 모델](https://huggingface.co/merve/vit-mobilenet-beans-224)(교사 모델)을 [MobileNet](https://huggingface.co/google/mobilenet_v2_1.4_224)(학생 모델)으로 증류하는 방법을 보여 줍니다.

증류와 과정 평가에 필요한 라이브러리를 설치합니다.

```bash
pip install transformers datasets accelerate tensorboard evaluate trackio --upgrade
```

이 예제에서는 `merve/beans-vit-224` 모델을 교사 모델로 사용합니다. `google/vit-base-patch16-224-in21k`를 기반으로 beans 데이터세트에서 파인튜닝한 이미지 분류 모델입니다. 이 모델을 무작위로 초기화한 MobileNetV2로 증류합니다.

이제 데이터세트를 불러옵니다.

```python
from datasets import load_dataset

dataset = load_dataset("AI-Lab-Makerere/beans")
```

이 경우에는 두 모델의 이미지 프로세서가 같은 해상도로 같은 출력을 반환하므로 어느 쪽을 사용해도 됩니다. `dataset`의 `map()` 메서드를 사용해 데이터세트의 모든 분할에 전처리를 적용합니다.

```python
from transformers import AutoImageProcessor
teacher_processor = AutoImageProcessor.from_pretrained("merve/beans-vit-224")

def process(examples):
    processed_inputs = teacher_processor(examples["image"])
    return processed_inputs

processed_datasets = dataset.map(process, batched=True)
```

본질적으로 학생 모델(무작위로 초기화한 MobileNet)이 교사 모델(파인튜닝된 비전 트랜스포머)을 모방하게 하려는 것입니다. 이를 위해 먼저 교사와 학생의 로짓 출력을 얻습니다. 그런 다음 각 로짓을 각 소프트 타깃의 중요도를 제어하는 `temperature` 매개변수로 나눕니다. `lambda`라는 매개변수는 증류 손실의 중요도에 가중치를 줍니다. 이 예제에서는 `temperature=5`와 `lambda=0.5`를 사용합니다. 학생과 교사 사이의 발산을 계산하는 데는 쿨백-라이블러 발산(Kullback-Leibler Divergence) 손실을 사용합니다. 두 데이터 P와 Q가 주어졌을 때, KL 발산은 Q를 사용해 P를 표현하는 데 추가 정보가 얼마나 필요한지 설명합니다. 둘이 동일하면 Q에서 P를 설명하는 데 필요한 다른 정보가 없으므로 KL 발산은 0입니다. 따라서 지식 증류의 맥락에서 KL 발산은 유용합니다.

```python
from transformers import TrainingArguments, Trainer
from accelerate import Accelerator
import torch
import torch.nn as nn
import torch.nn.functional as F

class ImageDistilTrainer(Trainer):
    def __init__(self, teacher_model=None, student_model=None, temperature=None, lambda_param=None,  *args, **kwargs):
        super().__init__(model=student_model, *args, **kwargs)
        self.teacher = teacher_model
        self.student = student_model
        self.loss_function = nn.KLDivLoss(reduction="batchmean")
        device = Accelerator().device
        self.teacher.to(device)
        self.teacher.eval()
        self.temperature = temperature
        self.lambda_param = lambda_param

    def compute_loss(self, student, inputs, return_outputs=False, num_items_in_batch=None):
        student_output = self.student(**inputs)

        with torch.no_grad():
          teacher_output = self.teacher(**inputs)

        # Compute soft targets for teacher and student
        soft_teacher = F.softmax(teacher_output.logits / self.temperature, dim=-1)
        soft_student = F.log_softmax(student_output.logits / self.temperature, dim=-1)

        # Compute the loss
        distillation_loss = self.loss_function(soft_student, soft_teacher) * (self.temperature ** 2)

        # Compute the true label loss
        student_target_loss = student_output.loss

        # Calculate final loss
        loss = (1. - self.lambda_param) * student_target_loss + self.lambda_param * distillation_loss
        return (loss, student_output) if return_outputs else loss
```

이제 `Trainer`를 통해 모델을 Hugging Face Hub로 푸시할 수 있도록 Hugging Face Hub에 로그인합니다.

```python
from huggingface_hub import notebook_login

notebook_login()
```

`TrainingArguments`, 교사 모델, 학생 모델을 설정합니다.

```python
from transformers import AutoModelForImageClassification, MobileNetV2Config, MobileNetV2ForImageClassification

training_args = TrainingArguments(
    output_dir="my-awesome-model",
    num_train_epochs=30,
    fp16=True,
    logging_strategy="epoch",
    eval_strategy="epoch",
    save_strategy="epoch",
    load_best_model_at_end=True,
    metric_for_best_model="accuracy",
    push_to_hub=True,
    hub_strategy="every_save",
    report_to="trackio",
    run_name="distillation",
    )

num_labels = len(processed_datasets["train"].features["labels"].names)

# initialize models
teacher_model = AutoModelForImageClassification.from_pretrained(
    "merve/beans-vit-224",
    num_labels=num_labels,
    ignore_mismatched_sizes=True
)

# training MobileNetV2 from scratch
student_config = MobileNetV2Config()
student_config.num_labels = num_labels
student_model = MobileNetV2ForImageClassification(student_config)
```

`compute_metrics` 함수를 사용해 테스트 세트에서 모델을 평가할 수 있습니다. 이 함수는 학습 과정에서 모델의 `accuracy`와 `f1`을 계산하는 데 사용됩니다.

```python
import evaluate
import numpy as np

accuracy = evaluate.load("accuracy")

def compute_metrics(eval_pred):
    predictions, labels = eval_pred
    acc = accuracy.compute(references=labels, predictions=np.argmax(predictions, axis=1))
    return {"accuracy": acc["accuracy"]}
```

정의한 학습 인수로 `Trainer`를 초기화합니다. 데이터 콜레이터도 초기화합니다.

```python
from transformers import DefaultDataCollator

data_collator = DefaultDataCollator()
trainer = ImageDistilTrainer(
    student_model=student_model,
    teacher_model=teacher_model,
    args=training_args,
    train_dataset=processed_datasets["train"],
    eval_dataset=processed_datasets["validation"],
    data_collator=data_collator,
    processing_class=teacher_processor,
    compute_metrics=compute_metrics,
    temperature=5,
    lambda_param=0.5
)
```

이제 모델을 학습합니다.

```python
trainer.train()
```

테스트 세트에서 모델을 평가합니다.

```python
trainer.evaluate(processed_datasets["test"])
```

테스트 세트에서 모델의 정확도는 72%에 이릅니다. 증류의 효율성을 점검하기 위해 같은 하이퍼파라미터로 beans 데이터세트에서 MobileNet을 처음부터 학습하기도 했는데, 테스트 세트에서 63%의 정확도를 확인했습니다. 여러 사전 학습된 교사 모델, 학생 아키텍처, 증류 매개변수를 시도해 보고 결과를 알려 주세요. 증류된 모델의 학습 로그와 체크포인트는 [이 저장소](https://huggingface.co/merve/vit-mobilenet-beans-224)에서, 처음부터 학습한 MobileNetV2는 이 [저장소](https://huggingface.co/merve/resnet-mobilenet-beans-5)에서 찾을 수 있습니다.
