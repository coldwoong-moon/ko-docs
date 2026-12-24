<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/glossary | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 용어집

이 용어집은 전반적인 머신러닝 및 🤗 Transformers 관련 용어를 정의하여 문서를 더 잘 이해하는 데 도움을 줍니다.

## A

### 어텐션 마스크(attention mask)

어텐션 마스크는 시퀀스를 배치로 묶을 때 사용하는 선택적 인수입니다.

[YouTube](https://www.youtube.com/watch?v=M6adb1j2jPI)

이 인수는 모델이 어떤 토큰에 어텐션을 적용하고 어떤 토큰에 적용하지 않아야 하는지 나타냅니다.

예를 들어 다음 두 시퀀스를 살펴보세요.

```python
>>> from transformers import BertTokenizer

>>> tokenizer = BertTokenizer.from_pretrained("google-bert/bert-base-cased")

>>> sequence_a = "This is a short sequence."
>>> sequence_b = "This is a rather long sequence. It is at least longer than the sequence A."

>>> encoded_sequence_a = tokenizer(sequence_a)["input_ids"]
>>> encoded_sequence_b = tokenizer(sequence_b)["input_ids"]
```

인코딩된 버전의 길이가 서로 다릅니다.

```python
>>> len(encoded_sequence_a), len(encoded_sequence_b)
(8, 19)
```

따라서 이 둘을 그대로 같은 텐서에 넣을 수 없습니다. 첫 번째 시퀀스를 두 번째 시퀀스의 길이만큼 패딩하거나, 두 번째 시퀀스를 첫 번째 시퀀스의 길이로 잘라야 합니다.

첫 번째 경우에는 ID 목록이 패딩 인덱스로 확장됩니다. 다음과 같이 토크나이저에 리스트를 전달하고 패딩하도록 요청할 수 있습니다.

```python
>>> padded_sequences = tokenizer([sequence_a, sequence_b], padding=True)
```

첫 번째 문장의 오른쪽에 0이 추가되어 두 번째 문장과 길이가 같아진 것을 볼 수 있습니다.

```python
>>> padded_sequences["input_ids"]
[[101, 1188, 1110, 170, 1603, 4954, 119, 102, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [101, 1188, 1110, 170, 1897, 1263, 4954, 119, 1135, 1110, 1120, 1655, 2039, 1190, 1103, 4954, 138, 119, 102]]
```

그런 다음 이를 PyTorch의 텐서로 변환할 수 있습니다. 어텐션 마스크는 모델이 패딩된 인덱스에 어텐션을 적용하지 않도록 그 위치를 나타내는 이진 텐서입니다. [`BertTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bert#transformers.BertTokenizer)에서 `1`은 어텐션을 적용해야 하는 값을, `0`은 패딩된 값을 나타냅니다. 이 어텐션 마스크는 토크나이저가 반환하는 딕셔너리의 "attention_mask" 키 아래에 있습니다.

```python
>>> padded_sequences["attention_mask"]
[[1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]]
```

### 오토인코딩 모델(autoencoding models)

[인코더 모델](#encoder-models)과 [마스킹된 언어 모델링](#masked-language-modeling-mlm)을 참고하세요.

### 자기회귀 모델(autoregressive models)

[인과적 언어 모델링](#causal-language-modeling)과 [디코더 모델](#decoder-models)을 참고하세요.

## B

### 백본(backbone)

백본은 원시 은닉 상태나 특징을 출력하는 네트워크(임베딩과 레이어)입니다. 보통 특징을 입력으로 받아 예측을 수행하는 [헤드](#head)와 연결됩니다. 예를 들어 [`ViTModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vit#transformers.ViTModel)은 위에 특정 헤드가 없는 백본입니다. [DPT](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/dpt)처럼 다른 모델도 [`ViTModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vit#transformers.ViTModel)을 백본으로 사용할 수 있습니다.

## C

### 인과적 언어 모델링(causal language modeling)

모델이 텍스트를 순서대로 읽으며 다음 단어를 예측해야 하는 사전 학습 작업입니다. 보통 문장 전체를 읽되, 모델 내부에서 마스크를 사용해 특정 시점 이후의 토큰을 숨깁니다.

### 채널(channel)

컬러 이미지는 빨간색(R), 초록색(G), 파란색(B)의 세 채널 값을 조합하여 구성되며, 흑백 이미지는 단일 채널만을 가집니다. 🤗 Transformers에서는 이미지 텐서의 채널이 첫 번째 또는 마지막 차원에 위치할 수 있습니다:[`n_channels`, `height`, `width`] 또는 [`height`, `width`, `n_channels`]와 같은 형식입니다.

### 연결주의 시간 분류(connectionist temporal classification, CTC)

입력과 출력의 정렬 상태를 정확히 몰라도 모델이 학습할 수 있도록 돕는 알고리즘입니다. CTC는 주어진 입력에 대해 가능한 모든 출력의 확률 분포를 계산하고, 그중 가장 가능성이 높은 출력을 선택합니다. CTC는 말하는 속도의 차이 등 여러 이유로 음성과 텍스트가 항상 정확하게 일치하지 않기 때문에 음성 인식 작업에서 자주 사용됩니다.

### 컨볼루션(convolution)

신경망에서 사용되는 레이어의 한 종류로, 입력 행렬에 대해 더 작은 행렬(커널 또는 필터)을 요소별로 곱한 뒤 그 값을 합산해 새로운 행렬을 만드는 연산입니다. 이 연산을 컨볼루션 연산이라고 하며, 입력 행렬 전체에 걸쳐 반복적으로 수행됩니다. 각 연산은 입력 행렬의 서로 다른 구간에 적용됩니다. 컨볼루션 신경망(CNN)은 컴퓨터 비전 분야에서 널리 사용됩니다.

## D

### 데이터 병렬화(DataParallel)

여러 개의 GPU에서 학습을 수행할 때 사용하는 병렬화 기법으로, 동일한 모델 구성이 여러 번 복제되며 각 인스턴스는 서로 다른 데이터 조각을 받습니다. 모든 인스턴스는 병렬로 처리를 수행하며, 각 학습 단계가 끝난 후 결과를 동기화합니다.

[DataParallel](perf_train_gpu_many.md#dataparallel)에 관해 자세히 알아보세요.

### 디코더 입력 ID(decoder input IDs)

이 입력은 인코더-디코더 모델에만 있으며, 디코더에 전달될 입력 ID를 담고 있습니다. 이 입력은 번역이나 요약 같은 시퀀스-투-시퀀스 작업에 사용해야 하며, 보통 모델마다 고유한 방식으로 구성됩니다.

대부분의 인코더-디코더 모델(BART, T5 등)은 `labels`로부터 자동으로 `decoder_input_ids`를 생성합니다. 이러한 모델에서는 학습 시 `labels`를 전달하는 것이 일반적으로 권장됩니다.

시퀀스-투-시퀀스 학습에서 각 모델이 이 입력 ID를 어떻게 처리하는지는 해당 모델의 문서를 확인하세요.

### 디코더 모델(decoder models)

자기회귀 모델(Autoregressive models)이라고도 불리는 디코더 모델은 인과 언어 모델링(causal language modeling)이라 불리는 사전 학습 작업을 수행합니다. 이 작업에서는 모델이 텍스트를 순서대로 읽고 다음 단어를 예측해야 합니다. 일반적으로 문장의 전체를 읽되, 특정 시점 이후의 토큰은 마스크로 가려 예측하게 합니다.

[YouTube](https://www.youtube.com/watch?v=d_ixlCubqQw)

### 딥러닝(deep learning)

여러 층의 신경망(neural network)을 사용하는 머신러닝 알고리즘입니다.

## E

### 인코더 모델(encoder models)

오토인코딩 모델이라고도 하는 인코더 모델은 텍스트나 이미지 같은 입력을 받아 임베딩이라는 압축된 수치 표현으로 변환합니다. 인코더 모델은 흔히 입력 시퀀스의 일부를 마스킹해 모델이 더 의미 있는 표현을 만들게 하는 [마스킹된 언어 모델링](#masked-language-modeling-mlm) 같은 기법으로 사전 학습됩니다.

[YouTube](https://www.youtube.com/watch?v=H39Z_720T5s)

## F

### 특징 추출(feature extraction)

머신러닝 알고리즘이 더 효과적으로 학습할 수 있도록, 원시 데이터를 선택하고 변환하여 더 유용한 특징(feature) 집합으로 만드는 과정입니다. 예를 들어, 원시 텍스트를 워드 임베딩으로 변환하거나 이미지나 비디오 데이터에서 윤곽선이나 형태와 같은 중요한 특징을 추출하는 것이 있습니다.

### 피드 포워드 청킹(feed forward chunking)

트랜스포머의 각 잔차 어텐션 블록에서는 보통 셀프 어텐션 레이어 다음에 피드 포워드 레이어 2개가 이어집니다. 피드 포워드 레이어의 중간 임베딩 크기는 모델의 은닉 크기보다 큰 경우가 많습니다(예: `google-bert/bert-base-uncased`).

크기가 `[batch_size, sequence_length]`인 입력에서 중간 피드 포워드 임베딩 `[batch_size, sequence_length, config.intermediate_size]`를 저장하는 데 필요한 메모리는 메모리 사용량의 큰 부분을 차지할 수 있습니다. [Reformer: The Efficient Transformer](https://huggingface.co/papers/2001.04451)의 저자들은 이 계산이 `sequence_length` 차원과 독립적이므로, 두 피드 포워드 레이어의 출력 임베딩 `[batch_size, config.hidden_size]_0, ..., [batch_size, config.hidden_size]_n`을 개별적으로 계산한 다음 `n = sequence_length`인 `[batch_size, sequence_length, config.hidden_size]`로 이어 붙이는 것이 수학적으로 동등하다는 점을 발견했습니다. 이 방식은 계산 시간이 늘어나는 대신 메모리 사용량을 줄이지만, 수학적으로 **동등한** 결과를 냅니다.

[`apply_chunking_to_forward`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils#transformers.pytorch_utils.apply_chunking_to_forward) 함수를 사용하는 모델의 경우, `chunk_size`는 병렬로 계산되는 출력 임베딩의 개수를 정의하며, 이는 메모리 사용량과 계산 시간 간의 트레이드오프를 결정합니다.
`chunk_size`가 0으로 설정되면, 피드 포워드 청킹(Feed Forward Chunking)은 수행되지 않습니다.

### 파인튜닝 모델(finetuned models)

파인튜닝은 사전 학습된 모델의 가중치를 고정하고 출력 레이어를 새로 추가한 [모델 헤드](#head)로 교체하는 전이 학습의 한 형태입니다. 모델 헤드는 대상 데이터세트로 학습합니다.

자세한 내용은 [사전 학습된 모델 파인튜닝하기](training.md) 튜토리얼을 참고하고, 🤗 Transformers로 모델을 파인튜닝하는 방법을 알아보세요.

## H

### 헤드(head)

모델 헤드는 원시 은닉 상태를 받아 다른 차원으로 투영하는 신경망의 마지막 레이어를 말합니다. 작업마다 서로 다른 모델 헤드가 있습니다. 예를 들면 다음과 같습니다.

* [`GPT2ForSequenceClassification`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gpt2#transformers.GPT2ForSequenceClassification)은 기본 [`GPT2Model`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gpt2#transformers.GPT2Model) 위에 시퀀스 분류를 위한 선형계층(linear layer)을 추가한 모델 헤드입니다.
* [`ViTForImageClassification`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vit#transformers.ViTForImageClassification)은 이미지 분류를 위한 모델 헤드로, 기본 [`ViTModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vit#transformers.ViTModel) 위에 `CLS` 토큰의 마지막 은닉 상태에 선형 계층(linear layer)을 추가한 구조입니다.
* [`Wav2Vec2ForCTC`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/wav2vec2#transformers.Wav2Vec2ForCTC)는 기본 [`Wav2Vec2Model`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/wav2vec2#transformers.Wav2Vec2Model) 위에 [CTC](#connectionist-temporal-classification-ctc)를 적용한 언어 모델링 헤드입니다.

## I

### 이미지 패치(image patch)

비전 기반 Transformers 모델은 이미지를 더 작은 패치로 나누어 선형 임베딩한 다음, 시퀀스로 모델에 전달합니다. 모델의 `patch_size`(또는 해상도)는 모델 설정에서 확인할 수 있습니다.

### 추론(inference)

추론은 학습이 끝난 후 새로운 데이터로 모델을 평가하는 과정입니다. 🤗 Transformers로 추론하는 방법은 [추론용 파이프라인](pipeline_tutorial.md) 튜토리얼을 참고하세요.

### 입력 ID(input IDs)

입력 ID는 종종 모델에 입력으로 전달해야 하는 유일한 필수 매개변수입니다. 이들은 토큰의 인덱스로, 모델이 입력으로 사용할 시퀀스를 구성하는 토큰들의 숫자 표현입니다.

[YouTube](https://www.youtube.com/watch?v=VFp38yj8h3A)

토크나이저마다 작동 방식은 다르지만, 기본 메커니즘은 동일합니다. 다음은 [WordPiece](https://huggingface.co/papers/1609.08144) 토크나이저인 BERT 토크나이저를 사용한 예시입니다.

```python
>>> from transformers import BertTokenizer

>>> tokenizer = BertTokenizer.from_pretrained("google-bert/bert-base-cased")

>>> sequence = "A Titan RTX has 24GB of VRAM"
```

토크나이저는 시퀀스를 토크나이저 어휘에 있는 토큰으로 나누는 일을 담당합니다.

```python
>>> tokenized_sequence = tokenizer.tokenize(sequence)
```

토큰은 단어이거나 서브워드입니다. 예를 들어 여기서 "VRAM"은 모델 어휘에 없었으므로 "V", "RA", "M"으로 나뉘었습니다. 이 토큰들이 별개의 단어가 아니라 같은 단어의 일부임을 나타내기 위해 "RA"와 "M"에 이중 해시 접두사가 추가됩니다.

```python
>>> print(tokenized_sequence)
['A', 'Titan', 'R', '##T', '##X', 'has', '24', '##GB', 'of', 'V', '##RA', '##M']
```

그런 다음 이 토큰을 모델이 이해할 수 있는 ID로 변환할 수 있습니다. 최고의 성능을 위해 [🤗 Tokenizers](https://github.com/huggingface/tokenizers)의 Rust 구현을 활용하는 토크나이저에 문장을 직접 전달하면 됩니다.

```python
>>> inputs = tokenizer(sequence)
```

토크나이저는 해당 모델이 제대로 동작하는 데 필요한 모든 인수가 담긴 딕셔너리를 반환합니다. 토큰 인덱스는 `input_ids` 키 아래에 있습니다.

```python
>>> encoded_sequence = inputs["input_ids"]
>>> print(encoded_sequence)
[101, 138, 18696, 155, 1942, 3190, 1144, 1572, 13745, 1104, 159, 9664, 2107, 102]
```

토크나이저는 "특수 토큰"을 자동으로 추가합니다(연결된 모델이 특수 토큰에 의존하는 경우). 특수 토큰은 모델이 때때로 사용하는 특별한 ID입니다.

앞의 ID 시퀀스를 디코딩하면

```python
>>> decoded_sequence = tokenizer.decode(encoded_sequence)
```

다음과 같은 결과가 나옵니다.

```python
>>> print(decoded_sequence)
[CLS] A Titan RTX has 24GB of VRAM [SEP]
```

[`BertModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bert#transformers.BertModel)이 입력으로 기대하는 형태가 이것이기 때문입니다.

## L

### 레이블(labels)

레이블은 모델이 손실을 직접 계산하도록 전달할 수 있는 선택적 인수입니다. 이 레이블은 모델의 예상 예측값이어야 합니다. 모델은 표준 손실을 사용해 예측값과 예상값(레이블) 사이의 손실을 계산합니다.

레이블은 모델 헤드에 따라 다릅니다. 예를 들면 다음과 같습니다.

- 시퀀스 분류 모델([`BertForSequenceClassification`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bert#transformers.BertForSequenceClassification))은 `(batch_size)` 차원의 텐서를 기대하며, 배치의 각 값은 전체 시퀀스의 예상 레이블에 해당합니다.
- 토큰 분류 모델([`BertForTokenClassification`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bert#transformers.BertForTokenClassification))은 `(batch_size, seq_length)` 차원의 텐서를 기대하며, 각 값은 개별 토큰의 예상 레이블에 해당합니다.
- 마스킹된 언어 모델링([`BertForMaskedLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bert#transformers.BertForMaskedLM))에서 모델은 `(batch_size, seq_length)` 차원의 텐서를 기대하며, 각 값은 개별 토큰의 예상 레이블에 해당합니다. 레이블은 마스킹된 토큰에 대해서는 토큰 ID이고, 나머지에 대해서는 무시할 값(보통 -100)입니다.
- 시퀀스-투-시퀀스 작업([`BartForConditionalGeneration`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bart#transformers.BartForConditionalGeneration), [`MBartForConditionalGeneration`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/mbart#transformers.MBartForConditionalGeneration))에서 모델은 `(batch_size, tgt_seq_length)` 차원의 텐서를 기대하며, 각 값은 각 입력 시퀀스에 연결된 대상 시퀀스에 해당합니다. 학습 중에 BART와 T5는 적절한 `decoder_input_ids`와 디코더 어텐션 마스크를 내부적으로 만듭니다. 보통 이를 제공할 필요가 없습니다. 이는 인코더-디코더 프레임워크를 활용하는 모델에는 적용되지 않습니다.
- 이미지 분류 모델([`ViTForImageClassification`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vit#transformers.ViTForImageClassification))은 `(batch_size)` 차원의 텐서를 기대하며, 배치의 각 값은 개별 이미지의 예상 레이블에 해당합니다.
- 시맨틱 분할 모델([`SegformerForSemanticSegmentation`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/segformer#transformers.SegformerForSemanticSegmentation))은 `(batch_size, height, width)` 차원의 텐서를 기대하며, 배치의 각 값은 개별 픽셀의 예상 레이블에 해당합니다.
- 객체 탐지 모델([`DetrForObjectDetection`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/detr#transformers.DetrForObjectDetection))은 `class_labels`와 `boxes` 키가 있는 딕셔너리의 리스트를 기대하며, 배치의 각 값은 개별 이미지의 예상 레이블과 경계 상자 수에 해당합니다.
- 자동 음성 인식 모델([`Wav2Vec2ForCTC`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/wav2vec2#transformers.Wav2Vec2ForCTC))은 `(batch_size, target_length)` 차원의 텐서를 기대하며, 각 값은 개별 토큰의 예상 레이블에 해당합니다.

!!! tip

    모델마다 레이블이 다를 수 있으므로, 해당 모델의 구체적인 레이블에 관한 자세한 내용은 항상 각 모델의 문서를 확인하세요!


기본 모델([`BertModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bert#transformers.BertModel))은 단순히 특징을 출력하는 기본 트랜스포머 모델이므로 레이블을 받지 않습니다.

### 대규모 언어 모델(LLM)

대규모 데이터로 학습된 트랜스포머 언어 모델(GPT-3, BLOOM, OPT 등)을 지칭하는 일반적인 용어입니다. 이러한 모델은 학습할 수 있는 매개변수(parameter)의 수가 매우 많으며, 예를 들어 GPT-3는 약 1,750억 개의 매개변수를 가지고 있습니다.

## M

### 마스킹된 언어 모델링(MLM)

모델이 보통 일부 토큰을 무작위로 마스킹해 손상시킨 텍스트를 보고 원래 텍스트를 예측해야 하는 사전 학습 작업입니다.

### 멀티모달(multimodal)

텍스트를 다른 종류의 입력(예: 이미지)과 결합하는 작업입니다.

## N

### 자연어 생성(NLG)

텍스트 생성과 관련된 모든 작업입니다(예: [Write With Transformers](https://transformer.huggingface.co/), 번역).

### 자연어 처리(NLP)

"텍스트를 다룬다"는 말을 일반적으로 표현한 것입니다.

### 자연어 이해(NLU)

텍스트에 담긴 내용을 이해하는 것과 관련된 모든 작업입니다(예: 전체 텍스트 분류, 개별 단어 분류).

## P

### 파이프라인(pipeline)

🤗 Transformers의 파이프라인은 데이터를 전처리하고 변환해 모델의 예측을 반환하기 위해 정해진 순서로 실행되는 일련의 단계를 가리키는 추상화입니다. 파이프라인에서 볼 수 있는 단계의 예로는 데이터 전처리, 특징 추출, 정규화가 있습니다.

자세한 내용은 [추론용 파이프라인](pipeline_tutorial.md)을 참고하세요.

### 파이프라인 병렬화(PP)

모델을 수직 방향(레이어 단위)으로 여러 GPU에 분할하여 병렬로 처리하는 병렬화 기법입니다. 각 GPU는 모델의 하나 또는 여러 개의 레이어만을 담당하며, 전체 파이프라인의 서로 다른 단계를 병렬로 처리하게 됩니다. 또한 각 GPU는 배치(batch)의 일부 작은 조각만 처리합니다. Pipeline Parallel 방식에 대해 더 알아보려면 [이 문서](perf_train_gpu_many.md#pipeline-parallelism)를 참고하세요.

### 픽셀 값(pixel values)

모델에 전달되는 이미지의 수치 표현 텐서입니다. 픽셀 값의 형상은 [`batch_size`, `num_channels`, `height`, `width`]이며 이미지 프로세서가 생성합니다.

### 풀링(pooling)

풀링할 차원의 최댓값이나 평균을 취해 행렬을 더 작은 행렬로 줄이는 연산입니다. 풀링 레이어는 흔히 컨볼루션 레이어 사이에 있으며 특징 표현을 다운샘플링합니다.

### 위치 ID(position IDs)

각 토큰의 위치가 내부에 포함되는 RNN과 달리 트랜스포머는 각 토큰의 위치를 알지 못합니다. 따라서 모델은 위치 ID(`position_ids`)를 사용해 토큰 목록에서 각 토큰의 위치를 식별합니다.

이는 선택적 매개변수입니다. `position_ids`를 모델에 전달하지 않으면 ID가 절대 위치 임베딩으로 자동 생성됩니다.

절대 위치 임베딩은 `[0, config.max_position_embeddings - 1]` 범위에서 선택됩니다. 일부 모델은 사인파 위치 임베딩이나 상대 위치 임베딩 같은 다른 종류의 위치 임베딩을 사용합니다.

### 전처리(preprocessing)

원시 데이터를 머신러닝 모델이 쉽게 사용할 수 있는 형식으로 준비하는 작업입니다. 예를 들어 텍스트는 보통 토큰화로 전처리합니다. 다른 입력 유형의 전처리가 어떤 모습인지 더 잘 이해하려면 [전처리](https://huggingface.co/docs/transformers/preprocessing) 튜토리얼을 확인하세요.

### 사전 학습된 모델(pretrained model)

일부 데이터(예: 위키피디아 전체)로 사전 학습된 모델입니다. 사전 학습 방법에는 자기 지도 목표가 포함되며, 텍스트를 읽고 다음 단어를 예측하거나([인과적 언어 모델링](#causal-language-modeling) 참고) 일부 단어를 마스킹하고 이를 예측하는 것([마스킹된 언어 모델링](#masked-language-modeling-mlm) 참고)일 수 있습니다.

음성 모델과 비전 모델에는 고유한 사전 학습 목표가 있습니다. 예를 들어 Wav2Vec2는 모델이 "거짓" 음성 표현 집합에서 "참" 음성 표현을 식별해야 하는 대조 작업으로 사전 학습된 음성 모델입니다. 한편 BEiT는 이미지 패치 일부를 마스킹하고 모델이 마스킹된 패치를 예측하게 하는(마스킹된 언어 모델링 목표와 비슷함) 마스킹된 이미지 모델링 작업으로 사전 학습된 비전 모델입니다.

## R

### 순환 신경망(RNN)

텍스트를 처리하기 위해 레이어를 반복하는 루프를 사용하는 모델 유형입니다.

### 표현 학습(representation learning)

머신러닝의 하위 분야로, 원시 데이터로부터 의미 있는 표현을 학습하는 데 중점을 둡니다. 대표적인 기법으로는 단어 임베딩, 오토인코더(autoencoder), 생성적 적대 신경망(GAN) 등이 있습니다.

## S

### 샘플링 속도(sampling rate)

샘플링 속도는 1초에 추출하는 (오디오 신호) 샘플의 개수를 헤르츠(Hz) 단위로 나타낸 측정값입니다. 이는 음성처럼 연속적인 신호를 디지털화하여 이산적인 형태로 만드는 결과입니다.

### 셀프 어텐션(self-attention)

입력의 각 요소가 입력의 다른 요소 중 어떤 것에 어텐션을 적용해야 하는지 알아냅니다.

### 자기 지도 학습(self-supervised learning)

모델이 레이블이 없는 데이터에서 스스로 학습 목표를 만드는 머신러닝 기법의 한 범주입니다. 학습 과정이 지도되기는 하지만 사용자가 명시적으로 지도하지 않는다는 점에서 [비지도 학습](#unsupervised-learning)이나 [지도 학습](#supervised-learning)과 다릅니다.

자기 지도 학습의 한 예는 [마스킹된 언어 모델링](#masked-language-modeling-mlm)으로, 모델에 토큰의 일부를 제거한 문장을 전달하면 모델이 누락된 토큰을 예측하는 법을 학습합니다.

### 준지도 학습(semi-supervised learning)

소량의 레이블이 달린 데이터와 대량의 레이블이 없는 데이터를 함께 사용하여 모델의 정확도를 높이는 머신러닝 학습 기법의 넓은 범주입니다. 이는 [지도 학습](#supervised-learning)이나 [비지도 학습](#unsupervised-learning)과는 다른 방식입니다.

준지도 학습 방식의 한 예는 "자기 학습(self-training)"으로, 레이블이 있는 데이터로 모델을 학습시킨 다음 레이블이 없는 데이터를 예측하는 데 사용합니다. 레이블이 없는 데이터 중 모델이 가장 높은 확신으로 예측한 부분을 레이블이 있는 데이터세트에 추가해 모델을 다시 학습시키는 데 사용합니다.

### 시퀀스 투 시퀀스(seq2seq)

번역 모델이나 요약 모델([Bart](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bart)나 [T5](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/t5) 등)처럼 입력에서 새로운 시퀀스를 생성하는 모델입니다.

### 샤딩된 DDP(Sharded DDP)

ZeRO의 여러 다른 구현에서 사용하는 기본 [ZeRO](#zero-redundancy-optimizer-zero) 개념의 다른 이름입니다.

### 스트라이드(stride)

[컨볼루션](#convolution)이나 [풀링](#pooling)에서 스트라이드는 커널이 행렬 위를 이동하는 거리를 말합니다. 스트라이드가 1이면 커널이 한 번에 한 픽셀씩 이동하고, 2이면 한 번에 두 픽셀씩 이동합니다.

### 지도 학습(supervised learning)

레이블이 있는 데이터를 직접 사용해 모델의 성능을 바로잡고 지도하는 모델 학습 형태입니다. 학습 중인 모델에 데이터를 입력하고 예측을 알려진 레이블과 비교합니다. 모델은 예측이 얼마나 틀렸는지에 따라 가중치를 업데이트하며, 이 과정을 반복해 모델 성능을 최적화합니다.

## T

### 텐서 병렬화(TP)

여러 GPU에서 학습하기 위한 병렬화 기법으로, 각 텐서를 여러 덩어리(chunk)로 나눕니다. 따라서 전체 텐서가 단일 GPU에 상주하는 대신, 텐서의 각 조각(shard)이 지정된 GPU에 상주하게 됩니다. 이 조각들은 각각 다른 GPU에서 개별적으로 병렬 처리되며, 처리 단계가 끝날 때 결과가 동기화됩니다. 이러한 분할이 수평 방향으로 일어나기 때문에, 이는 때때로 수평적 병렬화라고 불립니다. Tensor Parallelism에 대해 더 알아보려면 [여기](perf_train_gpu_many.md#tensor-parallelism)를 참고하세요.

### 토큰(token)

문장의 일부로, 보통 단어이지만 서브워드(흔하지 않은 단어는 서브워드로 나뉘는 경우가 많음)나 문장 부호일 수도 있습니다.

### 토큰 타입 ID(token type IDs)

일부 모델의 목적은 문장 쌍을 분류하거나 질문에 답하는 것입니다.

[YouTube](https://www.youtube.com/watch?v=0u3ioSwev3s)

이런 모델에는 서로 다른 두 시퀀스를 하나의 "input_ids" 항목으로 결합해야 하며, 보통 분류기(`[CLS]`)와 구분자(`[SEP]`) 토큰 같은 특수 토큰의 도움을 받아 수행합니다. 예를 들어 BERT 모델은 두 시퀀스 입력을 다음과 같이 구성합니다.

```python
>>> # [CLS] SEQUENCE_A [SEP] SEQUENCE_B [SEP]
```

다음과 같이 두 시퀀스를 (앞에서처럼 리스트가 아니라) 두 인수로 `tokenizer`에 전달하면 토크나이저로 이런 문장을 자동으로 생성할 수 있습니다.

```python
>>> from transformers import BertTokenizer

>>> tokenizer = BertTokenizer.from_pretrained("google-bert/bert-base-cased")
>>> sequence_a = "HuggingFace is based in NYC"
>>> sequence_b = "Where is HuggingFace based?"

>>> encoded_dict = tokenizer(sequence_a, sequence_b)
>>> decoded = tokenizer.decode(encoded_dict["input_ids"])
```

반환값은 다음과 같습니다.

```python
>>> print(decoded)
[CLS] HuggingFace is based in NYC [SEP] Where is HuggingFace based? [SEP]
```

일부 모델은 이것만으로도 한 시퀀스가 어디에서 끝나고 다른 시퀀스가 어디에서 시작하는지 충분히 이해합니다. 그러나 BERT 같은 다른 모델은 토큰 타입 ID(세그먼트 ID라고도 함)도 사용합니다. 토큰 타입 ID는 모델의 두 시퀀스 유형을 식별하는 이진 마스크로 표현됩니다.

토크나이저는 이 마스크를 "token_type_ids" 항목으로 반환합니다.

```python
>>> encoded_dict["token_type_ids"]
[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1]
```

첫 번째 시퀀스, 즉 질문에 사용되는 "컨텍스트"의 모든 토큰은 `0`으로 표현되고, "질문"에 해당하는 두 번째 시퀀스의 모든 토큰은 `1`로 표현됩니다.

[`XLNetModel`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/xlnet#transformers.XLNetModel) 같은 일부 모델은 `2`로 표현되는 추가 토큰을 사용합니다.

### 전이 학습(transfer learning)

사전 학습된(pretrained) 모델을 가져와 특정 작업에 맞는 데이터세트에 대해 추가 학습하는 기술입니다. 모델을 처음부터 학습시키는 대신, 기존 모델이 학습한 지식을 출발점으로 삼아 더욱 빠르게 학습할 수 있습니다. 이를 통해 학습 속도를 높이고 필요한 데이터양도 줄일 수 있습니다.

### 트랜스포머(transformer)

셀프 어텐션 기반의 딥러닝 모델 아키텍처입니다.

## U

### 비지도 학습(unsupervised learning)

모델에 제공되는 데이터에 레이블이 없는 모델 학습 형태입니다. 비지도 학습 기법은 데이터 분포의 통계 정보를 활용해 해당 작업에 유용한 패턴을 찾습니다.

## Z

### Zero Redundancy Optimizer(ZeRO)

[TensorParallel](#tensor-parallelism-tp)과 어느 정도 비슷하게 텐서를 샤딩하는 병렬화 기법이지만, 순전파나 역전파 계산에 맞춰 전체 텐서를 재구성하므로 모델을 수정할 필요가 없습니다. 이 방법은 제한된 GPU 메모리를 보완하기 위한 다양한 오프로딩 기법도 지원합니다. ZeRO에 관해서는 [여기](perf_train_gpu_many.md#zero-data-parallelism)에서 자세히 알아보세요.
