<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/video_classification | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 비디오 분류

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/video_classification.ipynb)

비디오 분류는 비디오 전체에 레이블이나 클래스를 할당하는 작업입니다. 비디오마다 클래스가 하나만 있을 것으로 예상합니다. 비디오 분류 모델은 비디오를 입력으로 받아 비디오가 속한 클래스에 대한 예측을 반환합니다. 이런 모델은 비디오가 무엇에 관한 것인지 분류하는 데 사용할 수 있습니다. 비디오 분류의 실제 응용으로는 피트니스 애플리케이션에 유용한 동작/활동 인식이 있습니다. 시각 장애가 있는 사람에게도, 특히 이동할 때 도움이 됩니다.

이 가이드에서는 다음을 수행하는 방법을 보여 줍니다.

1. [UCF101](https://www.crcv.ucf.edu/data/UCF101.php) 데이터세트의 하위 집합으로 [VideoMAE](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/videomae)를 파인튜닝합니다.
2. 파인튜닝한 모델을 추론에 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/video-classification)를 확인하는 것이 좋습니다.


시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install -q pytorchvideo transformers evaluate
```

[PyTorchVideo](https://pytorchvideo.org/)(`pytorchvideo`라고 부름)를 사용해 비디오를 처리하고 준비합니다.

모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

## UCF101 데이터세트 불러오기

먼저 [UCF-101 데이터세트](https://www.crcv.ucf.edu/data/UCF101.php)의 하위 집합을 불러옵니다. 이렇게 하면 전체 데이터세트로 학습하는 데 더 많은 시간을 쓰기 전에 실험하면서 모든 것이 잘 동작하는지 확인할 수 있습니다.

```py
>>> from huggingface_hub import hf_hub_download

>>> hf_dataset_identifier = "sayakpaul/ucf101-subset"
>>> filename = "UCF101_subset.tar.gz"
>>> file_path = hf_hub_download(repo_id=hf_dataset_identifier, filename=filename, repo_type="dataset")
```

하위 집합을 내려받은 뒤에는 압축 아카이브를 풀어야 합니다.

```py
>>> import tarfile

>>> with tarfile.open(file_path) as t:
...      t.extractall(".")
```

개략적으로 데이터세트는 다음과 같이 구성되어 있습니다.

```bash
UCF101_subset/
    train/
        BandMarching/
            video_1.mp4
            video_2.mp4
            ...
        Archery
            video_1.mp4
            video_2.mp4
            ...
        ...
    val/
        BandMarching/
            video_1.mp4
            video_2.mp4
            ...
        Archery
            video_1.mp4
            video_2.mp4
            ...
        ...
    test/
        BandMarching/
            video_1.mp4
            video_2.mp4
            ...
        Archery
            video_1.mp4
            video_2.mp4
            ...
        ...
```

그런 다음 전체 비디오 수를 셀 수 있습니다.

```py
>>> import pathlib
>>> dataset_root_path = "UCF101_subset"
>>> dataset_root_path = pathlib.Path(dataset_root_path)
```

```py
>>> video_count_train = len(list(dataset_root_path.glob("train/*/*.avi")))
>>> video_count_val = len(list(dataset_root_path.glob("val/*/*.avi")))
>>> video_count_test = len(list(dataset_root_path.glob("test/*/*.avi")))
>>> video_total = video_count_train + video_count_val + video_count_test
>>> print(f"Total videos: {video_total}")
```

```py
>>> all_video_file_paths = (
...     list(dataset_root_path.glob("train/*/*.avi"))
...     + list(dataset_root_path.glob("val/*/*.avi"))
...     + list(dataset_root_path.glob("test/*/*.avi"))
...  )
>>> all_video_file_paths[:5]
```

(`sorted`) 비디오 경로는 다음과 같습니다.

```bash
...
'UCF101_subset/train/ApplyEyeMakeup/v_ApplyEyeMakeup_g07_c04.avi',
'UCF101_subset/train/ApplyEyeMakeup/v_ApplyEyeMakeup_g07_c06.avi',
'UCF101_subset/train/ApplyEyeMakeup/v_ApplyEyeMakeup_g08_c01.avi',
'UCF101_subset/train/ApplyEyeMakeup/v_ApplyEyeMakeup_g09_c02.avi',
'UCF101_subset/train/ApplyEyeMakeup/v_ApplyEyeMakeup_g09_c06.avi'
...
```

같은 그룹/장면에 속한 비디오 클립이 있으며, 비디오 파일 경로에서 그룹은 `g`로 표시됩니다. 예를 들어 `v_ApplyEyeMakeup_g07_c04.avi`와 `v_ApplyEyeMakeup_g07_c06.avi`가 그렇습니다.

검증 분할과 평가 분할에서는 [데이터 누출](https://www.kaggle.com/code/alexisbcook/data-leakage)을 막기 위해 같은 그룹/장면의 비디오 클립을 두지 않는 것이 좋습니다. 이 튜토리얼에서 사용하는 하위 집합은 이 정보를 고려했습니다.

다음으로 데이터세트에 있는 레이블 집합을 도출합니다. 또한 모델을 초기화할 때 도움이 되는 두 개의 딕셔너리를 만듭니다.

* `label2id`: 클래스 이름을 정수에 매핑합니다.
* `id2label`: 정수를 클래스 이름에 매핑합니다.

```py
>>> class_labels = sorted({str(path).split("/")[2] for path in all_video_file_paths})
>>> label2id = {label: i for i, label in enumerate(class_labels)}
>>> id2label = {i: label for label, i in label2id.items()}

>>> print(f"Unique classes: {list(label2id.keys())}.")

# Unique classes: ['ApplyEyeMakeup', 'ApplyLipstick', 'Archery', 'BabyCrawling', 'BalanceBeam', 'BandMarching', 'BaseballPitch', 'Basketball', 'BasketballDunk', 'BenchPress'].
```

고유한 클래스는 10개입니다. 클래스마다 학습 세트에 비디오가 30개 있습니다.

## 파인튜닝할 모델 불러오기

사전 학습된 체크포인트와 관련 이미지 프로세서에서 비디오 분류 모델을 인스턴스화합니다. 모델의 인코더에는 사전 학습된 매개변수가 있고, 분류 헤드는 무작위로 초기화됩니다. 이미지 프로세서는 데이터세트의 전처리 파이프라인을 작성할 때 유용합니다.

```py
>>> from transformers import VideoMAEImageProcessor, VideoMAEForVideoClassification

>>> model_ckpt = "MCG-NJU/videomae-base"
>>> image_processor = VideoMAEImageProcessor.from_pretrained(model_ckpt)
>>> model = VideoMAEForVideoClassification.from_pretrained(
...     model_ckpt,
...     label2id=label2id,
...     id2label=id2label,
...     ignore_mismatched_sizes=True,  # provide this in case you're planning to fine-tune an already fine-tuned checkpoint
... )
```

모델을 불러오는 동안 다음과 같은 경고가 표시될 수 있습니다.

```bash
Some weights of the model checkpoint at MCG-NJU/videomae-base were not used when initializing VideoMAEForVideoClassification: [..., 'decoder.decoder_layers.1.attention.output.dense.bias', 'decoder.decoder_layers.2.attention.attention.key.weight']
- This IS expected if you are initializing VideoMAEForVideoClassification from the checkpoint of a model trained on another task or with another architecture (e.g. initializing a BertForSequenceClassification model from a BertForPreTraining model).
- This IS NOT expected if you are initializing VideoMAEForVideoClassification from the checkpoint of a model that you expect to be exactly identical (initializing a BertForSequenceClassification model from a BertForSequenceClassification model).
Some weights of VideoMAEForVideoClassification were not initialized from the model checkpoint at MCG-NJU/videomae-base and are newly initialized: ['classifier.bias', 'classifier.weight']
You should probably TRAIN this model on a down-stream task to be able to use it for predictions and inference.
```

이 경고는 일부 가중치(예: `classifier` 레이어의 가중치와 편향)를 버리고 다른 일부(새 `classifier` 레이어의 가중치와 편향)를 무작위로 초기화한다는 뜻입니다. 사전 학습된 가중치가 없는 새 헤드를 추가하므로 이 경우에는 예상된 동작이며, 라이브러리는 추론에 사용하기 전에 이 모델을 파인튜닝해야 한다고 경고합니다. 바로 이것이 앞으로 할 일입니다.

**참고로** [이 체크포인트](https://huggingface.co/MCG-NJU/videomae-base-finetuned-kinetics)는 도메인이 상당히 겹치는 비슷한 후속 작업에서 파인튜닝해 얻은 것이므로 이 작업에서 더 좋은 성능을 냅니다.

## 학습용 데이터세트 준비하기

비디오를 전처리하는 데 [PyTorchVideo 라이브러리](https://pytorchvideo.org/)를 활용합니다. 먼저 필요한 의존성을 임포트합니다.

```py
>>> import os
>>> import pytorchvideo.data

>>> from pytorchvideo.transforms import (
...     ApplyTransformToKey,
...     Normalize,
...     RandomShortSideScale,
...     RemoveKey,
...     ShortSideScale,
...     UniformTemporalSubsample,
... )

>>> from torchvision.transforms import (
...     Compose,
...     Lambda,
...     RandomCrop,
...     RandomHorizontalFlip,
...     Resize,
... )
```

학습 데이터세트의 변환에는 균일 시간 서브샘플링, 픽셀 정규화, 무작위 자르기, 무작위 좌우 뒤집기를 조합해 사용합니다. 검증 및 평가 데이터세트의 변환에는 무작위 자르기와 좌우 뒤집기를 제외하고 같은 변환 체인을 유지합니다. 이 변환들에 관한 자세한 내용은 [PyTorchVideo의 공식 문서](https://pytorchvideo.org)를 확인하세요.

사전 학습된 모델과 관련된 `image_processor`를 사용해 다음 정보를 얻습니다.

* 비디오 프레임 픽셀을 정규화할 이미지 평균과 표준 편차.
* 비디오 프레임의 크기를 조정할 공간 해상도.

먼저 몇 가지 상수를 정의합니다.

```py
>>> mean = image_processor.image_mean
>>> std = image_processor.image_std
>>> if "shortest_edge" in image_processor.size:
...     height = width = image_processor.size["shortest_edge"]
... else:
...     height = image_processor.size["height"]
...     width = image_processor.size["width"]
>>> resize_to = (height, width)

>>> num_frames_to_sample = model.config.num_frames
>>> sample_rate = 4
>>> fps = 30
>>> clip_duration = num_frames_to_sample * sample_rate / fps
```

이제 데이터세트별 변환과 데이터세트를 각각 정의합니다. 학습 세트부터 시작합니다.

```py
>>> train_transform = Compose(
...     [
...         ApplyTransformToKey(
...             key="video",
...             transform=Compose(
...                 [
...                     UniformTemporalSubsample(num_frames_to_sample),
...                     Lambda(lambda x: x / 255.0),
...                     Normalize(mean, std),
...                     RandomShortSideScale(min_size=256, max_size=320),
...                     RandomCrop(resize_to),
...                     RandomHorizontalFlip(p=0.5),
...                 ]
...             ),
...         ),
...     ]
... )

>>> train_dataset = pytorchvideo.data.Ucf101(
...     data_path=os.path.join(dataset_root_path, "train"),
...     clip_sampler=pytorchvideo.data.make_clip_sampler("random", clip_duration),
...     decode_audio=False,
...     transform=train_transform,
... )
```

같은 순서의 워크플로를 검증 세트와 평가 세트에 적용할 수 있습니다.

```py
>>> val_transform = Compose(
...     [
...         ApplyTransformToKey(
...             key="video",
...             transform=Compose(
...                 [
...                     UniformTemporalSubsample(num_frames_to_sample),
...                     Lambda(lambda x: x / 255.0),
...                     Normalize(mean, std),
...                     Resize(resize_to),
...                 ]
...             ),
...         ),
...     ]
... )

>>> val_dataset = pytorchvideo.data.Ucf101(
...     data_path=os.path.join(dataset_root_path, "val"),
...     clip_sampler=pytorchvideo.data.make_clip_sampler("uniform", clip_duration),
...     decode_audio=False,
...     transform=val_transform,
... )

>>> test_dataset = pytorchvideo.data.Ucf101(
...     data_path=os.path.join(dataset_root_path, "test"),
...     clip_sampler=pytorchvideo.data.make_clip_sampler("uniform", clip_duration),
...     decode_audio=False,
...     transform=val_transform,
... )
```

**참고**: 위의 데이터세트 파이프라인은 [공식 PyTorchVideo 예제](https://pytorchvideo.org/docs/tutorial_classification#dataset)에서 가져왔습니다. UCF-101 데이터세트에 맞춰진 [`pytorchvideo.data.Ucf101()`](https://pytorchvideo.readthedocs.io/en/latest/api/data/data.html#pytorchvideo.data.Ucf101) 함수를 사용합니다. 내부적으로 이 함수는 [`pytorchvideo.data.labeled_video_dataset.LabeledVideoDataset`](https://pytorchvideo.readthedocs.io/en/latest/api/data/data.html#pytorchvideo.data.LabeledVideoDataset) 객체를 반환합니다. `LabeledVideoDataset` 클래스는 PyTorchVideo 데이터세트에서 비디오와 관련된 모든 것의 기본 클래스입니다. 따라서 PyTorchVideo가 기본으로 지원하지 않는 사용자 지정 데이터세트를 사용하려면 `LabeledVideoDataset` 클래스를 알맞게 확장하면 됩니다. 자세한 내용은 `data` API [문서](https://pytorchvideo.readthedocs.io/en/latest/api/data/data.html)를 참고하세요. 또한 데이터세트가 (위에 나온 것과) 비슷한 구조를 따른다면 `pytorchvideo.data.Ucf101()`을 사용해도 문제없이 동작할 것입니다.

`num_videos` 인수에 접근해 데이터세트에 있는 비디오 수를 알 수 있습니다.

```py
>>> print(train_dataset.num_videos, val_dataset.num_videos, test_dataset.num_videos)
# (300, 30, 75)
```

## 더 나은 디버깅을 위해 전처리된 비디오 시각화하기

```py
>>> import imageio
>>> import numpy as np
>>> from IPython.display import Image

>>> def unnormalize_img(img):
...     """Un-normalizes the image pixels."""
...     img = (img * std) + mean
...     img = (img * 255).astype("uint8")
...     return img.clip(0, 255)

>>> def create_gif(video_tensor, filename="sample.gif"):
...     """Prepares a GIF from a video tensor.
...     The video tensor is expected to have the following shape:
...     (num_frames, num_channels, height, width).
...     """
...     frames = []
...     for video_frame in video_tensor:
...         frame_unnormalized = unnormalize_img(video_frame.permute(1, 2, 0).numpy())
...         frames.append(frame_unnormalized)
...     kargs = {"duration": 0.25}
...     imageio.mimsave(filename, frames, "GIF", **kargs)
...     return filename

>>> def display_gif(video_tensor, gif_name="sample.gif"):
...     """Prepares and displays a GIF from a video tensor."""
...     video_tensor = video_tensor.permute(1, 0, 2, 3)
...     gif_filename = create_gif(video_tensor, gif_name)
...     return Image(filename=gif_filename)

>>> sample_video = next(iter(train_dataset))
>>> video_tensor = sample_video["video"]
>>> display_gif(video_tensor)
```


![Person playing basketball](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/sample_gif.gif)


## 모델 학습하기

🤗 Transformers의 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 활용해 모델을 학습합니다. `Trainer`를 인스턴스화하려면 학습 설정과 평가 지표를 정의해야 합니다. 가장 중요한 것은 학습을 설정하는 모든 어트리뷰트가 있는 클래스인 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)입니다. 모델의 체크포인트를 저장하는 데 사용할 출력 폴더 이름이 필요합니다. 또한 모델 저장소의 모든 정보를 🤗 Hub와 동기화하는 데도 도움이 됩니다.

대부분의 학습 인수는 이름만으로 이해할 수 있지만, 여기서 매우 중요한 것은 `remove_unused_columns=False`입니다. 이 인수는 모델의 호출 함수가 사용하지 않는 특징을 모두 제거합니다. 보통은 사용하지 않는 특징 열을 제거해 입력을 모델의 호출 함수로 쉽게 풀 수 있게 하는 것이 이상적이므로 기본값은 `True`입니다. 하지만 이 경우에는 `pixel_values`(모델이 입력에서 기대하는 필수 키)를 만들기 위해 사용하지 않는 특징(특히 'video')이 필요합니다.

```py
>>> from transformers import TrainingArguments, Trainer

>>> model_name = model_ckpt.split("/")[-1]
>>> new_model_name = f"{model_name}-finetuned-ucf101-subset"
>>> num_epochs = 4
>>> batch_size = 8

>>> args = TrainingArguments(
...     new_model_name,
...     remove_unused_columns=False,
...     eval_strategy="epoch",
...     save_strategy="epoch",
...     learning_rate=5e-5,
...     per_device_train_batch_size=batch_size,
...     per_device_eval_batch_size=batch_size,
...     warmup_steps=0.1,
...     logging_steps=10,
...     load_best_model_at_end=True,
...     metric_for_best_model="accuracy",
...     push_to_hub=True,
...     max_steps=(train_dataset.num_videos // batch_size) * num_epochs,
... )
```

`pytorchvideo.data.Ucf101()`이 반환하는 데이터세트는 `__len__` 메서드를 구현하지 않습니다. 따라서 `TrainingArguments`를 인스턴스화할 때 `max_steps`를 정의해야 합니다.

다음으로 예측에서 지표를 계산하는 함수를 정의해야 합니다. 이 함수는 지금 불러올 `metric`을 사용합니다. 필요한 전처리는 예측한 로짓의 argmax를 구하는 것뿐입니다.

```py
import evaluate

metric = evaluate.load("accuracy")


def compute_metrics(eval_pred):
    predictions = np.argmax(eval_pred.predictions, axis=1)
    return metric.compute(predictions=predictions, references=eval_pred.label_ids)
```

**평가에 관한 참고 사항**:

[VideoMAE 논문](https://huggingface.co/papers/2203.12602)에서 저자들은 다음과 같은 평가 전략을 사용합니다. 테스트 비디오의 여러 클립에서 모델을 평가하고, 그 클립에 여러 가지 자르기를 적용한 다음 집계 점수를 보고합니다. 하지만 이 튜토리얼에서는 간단하고 짧게 하기 위해 이를 고려하지 않습니다.

또한 예를 배치로 묶는 데 사용할 `collate_fn`을 정의합니다. 각 배치는 `pixel_values`와 `labels`라는 두 개의 키로 이루어집니다.

```py
>>> import torch

>>> def collate_fn(examples):
...     # permute to (num_frames, num_channels, height, width)
...     pixel_values = torch.stack(
...         [example["video"].permute(1, 0, 2, 3) for example in examples]
...     )
...     labels = torch.tensor([example["label"] for example in examples])
...     return {"pixel_values": pixel_values, "labels": labels}
```

그런 다음 데이터세트와 함께 이 모든 것을 `Trainer`에 전달합니다.

```py
>>> trainer = Trainer(
...     model,
...     args,
...     train_dataset=train_dataset,
...     eval_dataset=val_dataset,
...     processing_class=image_processor,
...     compute_metrics=compute_metrics,
...     data_collator=collate_fn,
... )
```

데이터를 이미 전처리했는데 왜 `image_processor`를 토크나이저로 전달했는지 궁금할 수 있습니다. 이는 이미지 프로세서 설정 파일(JSON으로 저장됨)도 Hub의 저장소에 업로드되게 하기 위한 것뿐입니다.

이제 `train` 메서드를 호출해 모델을 파인튜닝합니다.

```py
>>> train_results = trainer.train()
```

학습이 끝나면 누구나 모델을 사용할 수 있도록 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드로 Hub에 모델을 공유하세요.

```py
>>> trainer.push_to_hub()
```

## 추론

좋습니다. 이제 모델을 파인튜닝했으니 추론에 사용할 수 있습니다!

추론할 비디오를 불러옵니다.

```py
>>> sample_test_video = next(iter(test_dataset))
```


![Teams playing basketball](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/sample_gif_two.gif)


파인튜닝한 모델로 추론을 시험해 보는 가장 간단한 방법은 [`VideoClassificationPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.VideoClassificationPipeline)에서 사용하는 것입니다. 모델로 비디오 분류용 `pipeline`을 인스턴스화하고 비디오를 전달합니다.

```py
>>> from transformers import pipeline

>>> video_cls = pipeline(model="my_awesome_video_cls_model")
>>> video_cls("https://huggingface.co/datasets/sayakpaul/ucf101-subset/resolve/main/v_BasketballDunk_g14_c06.avi")
[{'score': 0.9272987842559814, 'label': 'BasketballDunk'},
 {'score': 0.017777055501937866, 'label': 'BabyCrawling'},
 {'score': 0.01663011871278286, 'label': 'BalanceBeam'},
 {'score': 0.009560945443809032, 'label': 'BandMarching'},
 {'score': 0.0068979403004050255, 'label': 'BaseballPitch'}]
```

원한다면 `pipeline`의 결과를 수동으로 재현할 수도 있습니다.

```py
>>> from accelerate import Accelerator

>>> def run_inference(model, video):
...     # (num_frames, num_channels, height, width)
...     permuted_sample_test_video = video.permute(1, 0, 2, 3)
...     inputs = {
...         "pixel_values": permuted_sample_test_video.unsqueeze(0),
...         "labels": torch.tensor(
...             [sample_test_video["label"]]
...         ),  # this can be skipped if you don't have labels available.
...     }
...     device = Accelerator().device
...     inputs = {k: v.to(device) for k, v in inputs.items()}
...     model = model.to(device)
...     # forward pass
...     with torch.no_grad():
...         outputs = model(**inputs)
...         logits = outputs.logits
...     return logits
```

이제 입력을 모델에 전달하고 `logits`를 반환합니다.

```py
>>> logits = run_inference(model, sample_test_video["video"])
```

`logits`를 디코딩하면 다음을 얻습니다.

```py
>>> predicted_class_idx = logits.argmax(-1).item()
>>> print("Predicted class:", model.config.id2label[predicted_class_idx])
# Predicted class: BasketballDunk
```
