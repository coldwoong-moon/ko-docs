<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/troubleshooting | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 문제 해결

때로는 오류가 발생하지만 도와드리겠습니다! 이 가이드에서는 지금까지 본 가장 흔한 문제와 해결 방법을 다룹니다. 다만 이 가이드가 모든 🤗 Transformers 문제를 빠짐없이 모아 놓은 것은 아닙니다. 문제 해결에 도움이 더 필요하면 다음을 시도해 보세요.

[YouTube](https://www.youtube.com/watch?v=S2EEG3JIt2A)

1. [포럼](https://discuss.huggingface.co/)에서 도움을 요청합니다. [Beginners](https://discuss.huggingface.co/c/beginners/5)나 [🤗 Transformers](https://discuss.huggingface.co/c/transformers/9)처럼 질문을 올릴 수 있는 특정 카테고리가 있습니다. 문제가 해결될 가능성을 최대한 높이려면 재현 가능한 코드와 함께 설명이 충실한 포럼 글을 작성하세요!

[YouTube](https://www.youtube.com/watch?v=_PAli-V4wj0)

2. 라이브러리와 관련된 버그라면 🤗 Transformers 저장소에 [이슈](https://github.com/huggingface/transformers/issues/new/choose)를 만듭니다. 무엇이 잘못되었고 어떻게 고칠 수 있는지 더 잘 파악할 수 있도록 버그를 설명하는 정보를 가능한 한 많이 포함해 주세요.

3. 버전 사이에 몇 가지 중요한 변경 사항이 도입되었으므로, 오래된 버전의 🤗 Transformers를 사용한다면 [마이그레이션](https://github.com/huggingface/transformers/blob/main/MIGRATION_GUIDE_V5.md) 가이드를 확인합니다.

문제 해결과 도움을 받는 방법에 관한 자세한 내용은 Hugging Face 강좌의 [8장](https://huggingface.co/course/chapter8/1?fw=pt)을 살펴보세요.

## 방화벽이 있는 환경

클라우드와 인트라넷 환경의 일부 GPU 인스턴스는 외부 연결이 방화벽으로 차단되어 연결 오류가 발생합니다. 스크립트가 모델 가중치나 데이터세트를 다운로드하려고 하면 다운로드가 멈춰 있다가 다음 메시지와 함께 시간 초과됩니다.

```text
ValueError: Connection error, and we cannot find the requested files in the cached path.
Please try again or make sure your Internet connection is on.
```

이 경우 연결 오류를 피하려면 🤗 Transformers를 [오프라인 모드](installation.md#offline-mode)로 실행해 보세요.

## CUDA 메모리 부족

적절한 하드웨어 없이 매개변수가 수백만 개인 큰 모델을 학습하는 것은 어려울 수 있습니다. GPU 메모리가 부족할 때 흔히 발생하는 오류는 다음과 같습니다.

```text
CUDA out of memory. Tried to allocate 256.00 MiB (GPU 0; 11.17 GiB total capacity; 9.70 GiB already allocated; 179.81 MiB free; 9.85 GiB reserved in total by PyTorch)
```

메모리 사용량을 줄이기 위해 시도해 볼 수 있는 해결 방법은 다음과 같습니다.

- [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 [`per_device_train_batch_size`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.per_device_train_batch_size) 값을 줄입니다.
- [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 [`gradient_accumulation_steps`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.gradient_accumulation_steps)를 사용해 전체 배치 크기를 실질적으로 늘립니다.

!!! tip

    메모리 절약 기법에 관한 자세한 내용은 [최적화 개요](optimization_overview.md)를 참고하세요.


## ImportError

특히 새로 출시된 모델에서 흔히 발생하는 또 다른 오류는 `ImportError`입니다.

```text
ImportError: cannot import name 'ImageGPTImageProcessor' from 'transformers' (unknown location)
```

이런 오류 유형에서는 최신 모델을 사용할 수 있도록 최신 버전의 🤗 Transformers가 설치되어 있는지 확인하세요.

```bash
pip install transformers --upgrade
```

## CUDA 오류: 디바이스 측 assert 발생

때로는 디바이스 코드의 오류에 관한 일반적인 CUDA 오류가 발생할 수 있습니다.

```text
RuntimeError: CUDA error: device-side assert triggered
```

더 자세한 오류 메시지를 얻으려면 먼저 CPU에서 코드를 실행해 보세요. CPU로 전환하려면 코드의 시작 부분에 다음 환경 변수를 추가합니다.

```py
>>> import os

>>> os.environ["CUDA_VISIBLE_DEVICES"] = ""
```

다른 방법은 GPU에서 더 나은 트레이스백을 얻는 것입니다. 트레이스백이 오류의 원인을 가리키도록 코드의 시작 부분에 다음 환경 변수를 추가합니다.

```py
>>> import os

>>> os.environ["CUDA_LAUNCH_BLOCKING"] = "1"
```

## 패딩 토큰을 마스킹하지 않았을 때의 잘못된 출력

`input_ids`에 패딩 토큰이 포함되어 있으면 출력 `hidden_state`가 잘못될 수 있습니다. 이를 보여 주기 위해 모델과 토크나이저를 불러옵니다. 모델의 `pad_token_id`에 접근해 값을 확인할 수 있습니다. 일부 모델에서는 `pad_token_id`가 `None`일 수 있지만 언제든지 직접 설정할 수 있습니다.

```py
>>> from transformers import AutoModelForSequenceClassification
>>> import torch

>>> model = AutoModelForSequenceClassification.from_pretrained("google-bert/bert-base-uncased")
>>> model.config.pad_token_id
0
```

다음 예제는 패딩 토큰을 마스킹하지 않은 출력을 보여 줍니다.

```py
>>> input_ids = torch.tensor([[7592, 2057, 2097, 2393, 9611, 2115], [7592, 0, 0, 0, 0, 0]])
>>> output = model(input_ids)
>>> print(output.logits)
tensor([[ 0.0082, -0.2307],
        [ 0.1317, -0.1683]], grad_fn=<AddmmBackward0>)
```

다음은 두 번째 시퀀스의 실제 출력입니다.

```py
>>> input_ids = torch.tensor([[7592]])
>>> output = model(input_ids)
>>> print(output.logits)
tensor([[-0.1008, -0.4061]], grad_fn=<AddmmBackward0>)
```

대부분의 경우 이 조용한 오류를 피하려면 패딩 토큰을 무시하도록 모델에 `attention_mask`를 제공해야 합니다. 이제 두 번째 시퀀스의 출력이 실제 출력과 일치합니다.

!!! tip

    기본적으로 토크나이저는 해당 토크나이저의 기본값에 따라 `attention_mask`를 만들어 줍니다.


```py
>>> attention_mask = torch.tensor([[1, 1, 1, 1, 1, 1], [1, 0, 0, 0, 0, 0]])
>>> output = model(input_ids, attention_mask=attention_mask)
>>> print(output.logits)
tensor([[ 0.0082, -0.2307],
        [-0.1008, -0.4061]], grad_fn=<AddmmBackward0>)
```

패딩 토큰이 제공되어도 🤗 Transformers가 이를 마스킹하는 `attention_mask`를 자동으로 만들지 않는 이유는 다음과 같습니다.

- 일부 모델에는 패딩 토큰이 없습니다.
- 일부 사용 사례에서는 사용자가 모델이 패딩 토큰에 어텐션을 적용하기를 원합니다.

## ValueError: Unrecognized configuration class XYZ for this kind of AutoModel

일반적으로 모델의 사전 학습된 인스턴스를 불러올 때는 [`AutoModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModel) 클래스를 사용하는 것을 권장합니다. 이 클래스는 설정을 바탕으로 주어진 체크포인트에서 올바른 아키텍처를 자동으로 추론하고 불러올 수 있습니다. 체크포인트에서 모델을 불러올 때 이 `ValueError`가 표시되면, Auto 클래스가 주어진 체크포인트의 설정에서 불러오려는 모델 종류로의 매핑을 찾지 못했다는 뜻입니다. 체크포인트가 주어진 작업을 지원하지 않을 때 가장 흔히 발생합니다. 예를 들어 질의응답용 GPT2는 없으므로 다음 예제에서 이 오류가 발생합니다.

```py
>>> from transformers import AutoProcessor, AutoModelForQuestionAnswering

>>> processor = AutoProcessor.from_pretrained("openai-community/gpt2-medium")
>>> model = AutoModelForQuestionAnswering.from_pretrained("openai-community/gpt2-medium")
ValueError: Unrecognized configuration class <class 'transformers.models.gpt2.configuration_gpt2.GPT2Config'> for this kind of AutoModel: AutoModelForQuestionAnswering.
Model type should be one of AlbertConfig, BartConfig, BertConfig, BigBirdConfig, BigBirdPegasusConfig, BloomConfig, ...
```
