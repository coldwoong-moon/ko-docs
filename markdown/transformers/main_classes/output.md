<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 출력

모든 모델의 출력은 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput)의 서브클래스 인스턴스입니다. 이는 모델이 반환하는 모든 정보를 담은 데이터 구조이지만, 튜플이나 딕셔너리로도 사용할 수 있습니다.

예제에서 어떻게 보이는지 살펴보겠습니다.

```python
from transformers import BertTokenizer, BertForSequenceClassification
import torch

tokenizer = BertTokenizer.from_pretrained("google-bert/bert-base-uncased")
model = BertForSequenceClassification.from_pretrained("google-bert/bert-base-uncased")

inputs = tokenizer("Hello, my dog is cute", return_tensors="pt")
labels = torch.tensor([1]).unsqueeze(0)  # Batch size 1
outputs = model(**inputs, labels=labels)
```

`outputs` 객체는 [`SequenceClassifierOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.modeling_outputs.SequenceClassifierOutput)입니다. 아래의 해당 클래스 문서에서 볼 수 있듯이, 선택적인 `loss`, `logits`, 선택적인 `hidden_states`와 선택적인 `attentions` 어트리뷰트가 있다는 뜻입니다. 여기에서는 `labels`를 전달했으므로 `loss`가 있지만, `output_hidden_states=True` 또는 `output_attentions=True`를 전달하지 않았으므로 `hidden_states`와 `attentions`는 없습니다.

!!! tip

    `output_hidden_states=True`를 사용할 때 `outputs.hidden_states[-1]`이 항상 `outputs.last_hidden_state`와 같은 텐서인 것은 아닙니다. ViT, DINOv2, CLIP, Wav2Vec2 같은 많은 비전 및 오디오 인코더는 `hidden_states[-1]`에 마지막 layernorm *이전* 마지막 레이어의 출력을, `last_hidden_state`에 정규화된 출력을 반환합니다. 모델의 최종 특징에는 `last_hidden_state`를 사용하세요. `hidden_states[-1]`이 `last_hidden_state`와 일치하게 하려면 모델 설정에서 `tie_last_hidden_states=True`로 설정하세요.


각 어트리뷰트에는 평소처럼 접근할 수 있으며, 모델이 반환하지 않은 어트리뷰트는 `None`이 됩니다. 예를 들어 여기에서 `outputs.loss`는 모델이 계산한 손실이고 `outputs.attentions`는 `None`입니다.

`outputs` 객체를 튜플로 다룰 때는 `None` 값이 아닌 어트리뷰트만 고려합니다. 예를 들어 여기에서는 `loss`와 `logits` 두 요소가 순서대로 있으므로

```python
outputs[:2]
```

는 예를 들어 튜플 `(outputs.loss, outputs.logits)`를 반환합니다.

`outputs` 객체를 딕셔너리로 다룰 때는 `None` 값이 아닌 어트리뷰트만 고려합니다. 예를 들어 여기에서는 `loss`와 `logits` 두 개의 키가 있습니다.

여기에서는 둘 이상의 모델 유형에서 사용하는 일반 모델 출력을 설명합니다. 특정 출력 유형은 해당 모델 페이지에서 설명합니다.

## ModelOutput


### `transformers.utils.ModelOutput` {#transformers.utils.ModelOutput}

```python
class transformers.utils.ModelOutput(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/generic.py#L514)

데이터클래스 형태의 모든 모델 출력의 기본 클래스입니다. `None` 어트리뷰트를 무시하면서 정수나 슬라이스(튜플처럼) 또는 문자열(딕셔너리처럼)로 인덱싱할 수 있는 `__getitem__`이 있습니다. 그 밖에는 일반 파이썬 딕셔너리처럼 동작합니다.

!!! warning

    `ModelOutput`은 직접 언패킹할 수 없습니다. 먼저 [`to_tuple`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput.to_tuple) 메서드로 튜플로 변환하세요.


#### `to_tuple` {#transformers.utils.ModelOutput.to_tuple}

```python
to_tuple() -> tuple
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/generic.py#L673)

self를 `None`이 아닌 모든 어트리뷰트/키를 담은 튜플로 변환합니다.


## BaseModelOutput


### `transformers.modeling_outputs.BaseModelOutput` {#transformers.modeling_outputs.BaseModelOutput}

```python
class transformers.modeling_outputs.BaseModelOutput(
    last_hidden_state: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L24)

은닉 상태와 어텐션을 포함할 수 있는 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`):

    모델 마지막 레이어의 출력에 있는 은닉 상태의 시퀀스입니다.

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## BaseModelOutputWithPooling


### `transformers.modeling_outputs.BaseModelOutputWithPooling` {#transformers.modeling_outputs.BaseModelOutputWithPooling}

```python
class transformers.modeling_outputs.BaseModelOutputWithPooling(
    last_hidden_state: torch.Tensor | None = None,
    pooler_output: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L69)

마지막 은닉 상태의 풀링도 포함하는 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`):

    모델 마지막 레이어의 출력에 있는 은닉 상태의 시퀀스입니다.

- **`pooler_output`** (형상이 `(batch_size, hidden_size)`인 `torch.Tensor`):

    보조 사전 학습 작업에 사용하는 레이어로 추가 처리한 뒤의, 시퀀스 첫 번째 토큰(분류 토큰)의 마지막 레이어 은닉 상태입니다. 예를 들어 BERT 계열 모델의 경우 선형 레이어와 tanh 활성화 함수로 처리한 뒤의 분류 토큰을 반환합니다. 선형 레이어 가중치는 사전 학습 중 다음 문장 예측(분류) 목표로 학습됩니다.

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## BaseModelOutputWithCrossAttentions


### `transformers.modeling_outputs.BaseModelOutputWithCrossAttentions` {#transformers.modeling_outputs.BaseModelOutputWithCrossAttentions}

```python
class transformers.modeling_outputs.BaseModelOutputWithCrossAttentions(
    last_hidden_state: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L159)

은닉 상태와 어텐션을 포함할 수 있는 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`):

    모델 마지막 레이어의 출력에 있는 은닉 상태의 시퀀스입니다.

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하고 `config.add_cross_attention=True`이거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 교차 어텐션 레이어의 어텐션 가중치입니다.


## BaseModelOutputWithPoolingAndCrossAttentions


### `transformers.modeling_outputs.BaseModelOutputWithPoolingAndCrossAttentions` {#transformers.modeling_outputs.BaseModelOutputWithPoolingAndCrossAttentions}

```python
class transformers.modeling_outputs.BaseModelOutputWithPoolingAndCrossAttentions(
    last_hidden_state: torch.Tensor | None = None,
    pooler_output: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    cache: Cache | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L192)

마지막 은닉 상태의 풀링도 포함하는 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`):

    모델 마지막 레이어의 출력에 있는 은닉 상태의 시퀀스입니다.

- **`pooler_output`** (형상이 `(batch_size, hidden_size)`인 `torch.Tensor`):

    보조 사전 학습 작업에 사용하는 레이어로 추가 처리한 뒤의, 시퀀스 첫 번째 토큰(분류 토큰)의 마지막 레이어 은닉 상태입니다. 예를 들어 BERT 계열 모델의 경우 선형 레이어와 tanh 활성화 함수로 처리한 뒤의 분류 토큰을 반환합니다. 선형 레이어 가중치는 사전 학습 중 다음 문장 예측(분류) 목표로 학습됩니다.

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하고 `config.add_cross_attention=True`이거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 교차 어텐션 레이어의 어텐션 가중치입니다.

- **`cache`** (`Cache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태를 포함합니다(셀프 어텐션 블록의 키와 값, 그리고 선택적으로 `config.is_encoder_decoder=True`이면 교차 어텐션 블록의 키와 값. `cache` 입력 참고).


## BaseModelOutputWithPast


### `transformers.modeling_outputs.BaseModelOutputWithPast` {#transformers.modeling_outputs.BaseModelOutputWithPast}

```python
class transformers.modeling_outputs.BaseModelOutputWithPast(
    last_hidden_state: torch.Tensor | None = None,
    cache: Cache | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L123)

순차 디코딩 속도를 높이기 위해 과거 키/값도 포함할 수 있는 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`):

    모델 마지막 레이어의 출력에 있는 은닉 상태의 시퀀스입니다.

    `cache`를 사용하면 형상이 `(batch_size, 1, hidden_size)`인 시퀀스의 마지막 은닉 상태만 출력합니다.

- **`cache`** (`Cache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태를 포함합니다(셀프 어텐션 블록의 키와 값, 그리고 선택적으로 `config.is_encoder_decoder=True`이면 교차 어텐션 블록의 키와 값. `cache` 입력 참고).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## BaseModelOutputWithPastAndCrossAttentions


### `transformers.modeling_outputs.BaseModelOutputWithPastAndCrossAttentions` {#transformers.modeling_outputs.BaseModelOutputWithPastAndCrossAttentions}

```python
class transformers.modeling_outputs.BaseModelOutputWithPastAndCrossAttentions(
    last_hidden_state: torch.Tensor | None = None,
    cache: Cache | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L238)

순차 디코딩 속도를 높이기 위해 과거 키/값도 포함할 수 있는 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`):

    모델 마지막 레이어의 출력에 있는 은닉 상태의 시퀀스입니다.

    `cache`를 사용하면 형상이 `(batch_size, 1, hidden_size)`인 시퀀스의 마지막 은닉 상태만 출력합니다.

- **`cache`** (`Cache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태를 포함합니다(셀프 어텐션 블록의 키와 값, 그리고 선택적으로 `config.is_encoder_decoder=True`이면 교차 어텐션 블록의 키와 값. `cache` 입력 참고).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하고 `config.add_cross_attention=True`이거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 교차 어텐션 레이어의 어텐션 가중치입니다.


## Seq2SeqModelOutput


### `transformers.modeling_outputs.Seq2SeqModelOutput` {#transformers.modeling_outputs.Seq2SeqModelOutput}

```python
class transformers.modeling_outputs.Seq2SeqModelOutput(
    last_hidden_state: torch.Tensor | None = None,
    cache: EncoderDecoderCache | None = None,
    decoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    decoder_attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
    encoder_last_hidden_state: torch.Tensor | None = None,
    encoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    encoder_attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L454)

순차 디코딩 속도를 높일 수 있는 미리 계산된 은닉 상태도 포함하는 모델 인코더 출력의 기본 클래스입니다.

**매개변수:**

- **`last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`):

    모델 디코더의 마지막 레이어 출력에 있는 은닉 상태의 시퀀스입니다.

    `cache`를 사용하면 형상이 `(batch_size, 1, hidden_size)`인 시퀀스의 마지막 은닉 상태만 출력합니다.

- **`cache`** (`EncoderDecoderCache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`EncoderDecoderCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.EncoderDecoderCache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태(셀프 어텐션 블록과 교차 어텐션 블록의 키와 값)를 포함합니다(`cache` 입력 참고).

- **`decoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 디코더의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`decoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 교차 어텐션 레이어의 어텐션 가중치입니다.

- **`encoder_last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`, *선택*):

    모델 인코더의 마지막 레이어 출력에 있는 은닉 상태의 시퀀스입니다.

- **`encoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 인코더의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`encoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 인코더 어텐션 가중치입니다.


## CausalLMOutput


### `transformers.modeling_outputs.CausalLMOutput` {#transformers.modeling_outputs.CausalLMOutput}

```python
class transformers.modeling_outputs.CausalLMOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L791)

인과 언어 모델(또는 자기회귀) 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    언어 모델링 손실(다음 토큰 예측용)입니다.

- **`logits`** (형상이 `(batch_size, sequence_length, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다(SoftMax 이전 각 어휘 토큰의 점수).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## CausalLMOutputWithCrossAttentions


### `transformers.modeling_outputs.CausalLMOutputWithCrossAttentions` {#transformers.modeling_outputs.CausalLMOutputWithCrossAttentions}

```python
class transformers.modeling_outputs.CausalLMOutputWithCrossAttentions(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    cache: Cache | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L855)

인과 언어 모델(또는 자기회귀) 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    언어 모델링 손실(다음 토큰 예측용)입니다.

- **`logits`** (형상이 `(batch_size, sequence_length, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다(SoftMax 이전 각 어휘 토큰의 점수).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 교차 어텐션 가중치입니다.

- **`cache`** (`Cache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태(어텐션 블록의 키와 값)를 포함합니다(`cache` 입력 참고).


## CausalLMOutputWithPast


### `transformers.modeling_outputs.CausalLMOutputWithPast` {#transformers.modeling_outputs.CausalLMOutputWithPast}

```python
class transformers.modeling_outputs.CausalLMOutputWithPast(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    cache: Cache | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L820)

인과 언어 모델(또는 자기회귀) 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    언어 모델링 손실(다음 토큰 예측용)입니다.

- **`logits`** (형상이 `(batch_size, sequence_length, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다(SoftMax 이전 각 어휘 토큰의 점수).

- **`cache`** (`Cache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태(셀프 어텐션 블록의 키와 값)를 포함합니다(`cache` 입력 참고).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## MaskedLMOutput


### `transformers.modeling_outputs.MaskedLMOutput` {#transformers.modeling_outputs.MaskedLMOutput}

```python
class transformers.modeling_outputs.MaskedLMOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L932)

마스크드 언어 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    마스크드 언어 모델링(MLM) 손실입니다.

- **`logits`** (형상이 `(batch_size, sequence_length, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다(SoftMax 이전 각 어휘 토큰의 점수).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## Seq2SeqLMOutput


### `transformers.modeling_outputs.Seq2SeqLMOutput` {#transformers.modeling_outputs.Seq2SeqLMOutput}

```python
class transformers.modeling_outputs.Seq2SeqLMOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    cache: EncoderDecoderCache | None = None,
    decoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    decoder_attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
    encoder_last_hidden_state: torch.Tensor | None = None,
    encoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    encoder_attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L961)

시퀀스-투-시퀀스 언어 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    언어 모델링 손실입니다.

- **`logits`** (형상이 `(batch_size, sequence_length, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다(SoftMax 이전 각 어휘 토큰의 점수).

- **`cache`** (`EncoderDecoderCache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`EncoderDecoderCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.EncoderDecoderCache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태(셀프 어텐션 블록과 교차 어텐션 블록의 키와 값)를 포함합니다(`cache` 입력 참고).

- **`decoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 디코더의 은닉 상태와 초기 임베딩 출력입니다.

- **`decoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 교차 어텐션 레이어의 어텐션 가중치입니다.

- **`encoder_last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`, *선택*):

    모델 인코더의 마지막 레이어 출력에 있는 은닉 상태의 시퀀스입니다.

- **`encoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 인코더의 은닉 상태와 초기 임베딩 출력입니다.

- **`encoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 인코더 어텐션 가중치입니다.


## NextSentencePredictorOutput


### `transformers.modeling_outputs.NextSentencePredictorOutput` {#transformers.modeling_outputs.NextSentencePredictorOutput}

```python
class transformers.modeling_outputs.NextSentencePredictorOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1092)

두 문장이 연속되는지 여부를 예측하는 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `next_sentence_label`를 전달할 때 반환):

    다음 시퀀스 예측(분류) 손실입니다.

- **`logits`** (형상이 `(batch_size, 2)`인 `torch.Tensor`):

    다음 시퀀스 예측(분류) 헤드의 예측 점수입니다(SoftMax 이전 True/False 이어짐의 점수).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## SequenceClassifierOutput


### `transformers.modeling_outputs.SequenceClassifierOutput` {#transformers.modeling_outputs.SequenceClassifierOutput}

```python
class transformers.modeling_outputs.SequenceClassifierOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1122)

문장 분류 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    분류(또는 config.num_labels==1이면 회귀) 손실입니다.

- **`logits`** (형상이 `(batch_size, config.num_labels)`인 `torch.Tensor`):

    분류(또는 config.num_labels==1이면 회귀) 점수입니다(SoftMax 이전).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## Seq2SeqSequenceClassifierOutput


### `transformers.modeling_outputs.Seq2SeqSequenceClassifierOutput` {#transformers.modeling_outputs.Seq2SeqSequenceClassifierOutput}

```python
class transformers.modeling_outputs.Seq2SeqSequenceClassifierOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    cache: EncoderDecoderCache | None = None,
    decoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    decoder_attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
    encoder_last_hidden_state: torch.Tensor | None = None,
    encoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    encoder_attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1151)

시퀀스-투-시퀀스 문장 분류 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `label`를 전달할 때 반환):

    분류(또는 config.num_labels==1이면 회귀) 손실입니다.

- **`logits`** (형상이 `(batch_size, config.num_labels)`인 `torch.Tensor`):

    분류(또는 config.num_labels==1이면 회귀) 점수입니다(SoftMax 이전).

- **`cache`** (`EncoderDecoderCache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`EncoderDecoderCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.EncoderDecoderCache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태(셀프 어텐션 블록과 교차 어텐션 블록의 키와 값)를 포함합니다(`cache` 입력 참고).

- **`decoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 디코더의 은닉 상태와 초기 임베딩 출력입니다.

- **`decoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 교차 어텐션 레이어의 어텐션 가중치입니다.

- **`encoder_last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`, *선택*):

    모델 인코더의 마지막 레이어 출력에 있는 은닉 상태의 시퀀스입니다.

- **`encoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 인코더의 은닉 상태와 초기 임베딩 출력입니다.

- **`encoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 인코더 어텐션 가중치입니다.


## MultipleChoiceModelOutput


### `transformers.modeling_outputs.MultipleChoiceModelOutput` {#transformers.modeling_outputs.MultipleChoiceModelOutput}

```python
class transformers.modeling_outputs.MultipleChoiceModelOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1209)

객관식 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 *(1,)*인 `torch.Tensor`, *선택*, `labels`를 제공할 때 반환):

    분류 손실입니다.

- **`logits`** (형상이 `(batch_size, num_choices)`인 `torch.Tensor`):

    *num_choices*는 입력 텐서의 두 번째 차원입니다(위의 *input_ids* 참고).

    분류 점수입니다(SoftMax 이전).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## TokenClassifierOutput


### `transformers.modeling_outputs.TokenClassifierOutput` {#transformers.modeling_outputs.TokenClassifierOutput}

```python
class transformers.modeling_outputs.TokenClassifierOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1240)

토큰 분류 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    분류 손실입니다.

- **`logits`** (형상이 `(batch_size, sequence_length, config.num_labels)`인 `torch.Tensor`):

    분류 점수입니다(SoftMax 이전).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## QuestionAnsweringModelOutput


### `transformers.modeling_outputs.QuestionAnsweringModelOutput` {#transformers.modeling_outputs.QuestionAnsweringModelOutput}

```python
class transformers.modeling_outputs.QuestionAnsweringModelOutput(
    loss: torch.Tensor | None = None,
    start_logits: torch.Tensor | None = None,
    end_logits: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1269)

질의응답 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    전체 범위 추출 손실은 시작 위치와 끝 위치에 대한 교차 엔트로피의 합입니다.

- **`start_logits`** (형상이 `(batch_size, sequence_length)`인 `torch.Tensor`):

    범위 시작 점수입니다(SoftMax 이전).

- **`end_logits`** (형상이 `(batch_size, sequence_length)`인 `torch.Tensor`):

    범위 끝 점수입니다(SoftMax 이전).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## Seq2SeqQuestionAnsweringModelOutput


### `transformers.modeling_outputs.Seq2SeqQuestionAnsweringModelOutput` {#transformers.modeling_outputs.Seq2SeqQuestionAnsweringModelOutput}

```python
class transformers.modeling_outputs.Seq2SeqQuestionAnsweringModelOutput(
    loss: torch.Tensor | None = None,
    start_logits: torch.Tensor | None = None,
    end_logits: torch.Tensor | None = None,
    cache: EncoderDecoderCache | None = None,
    decoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    decoder_attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
    encoder_last_hidden_state: torch.Tensor | None = None,
    encoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    encoder_attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1301)

시퀀스-투-시퀀스 질의응답 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    전체 범위 추출 손실은 시작 위치와 끝 위치에 대한 교차 엔트로피의 합입니다.

- **`start_logits`** (형상이 `(batch_size, sequence_length)`인 `torch.Tensor`):

    범위 시작 점수입니다(SoftMax 이전).

- **`end_logits`** (형상이 `(batch_size, sequence_length)`인 `torch.Tensor`):

    범위 끝 점수입니다(SoftMax 이전).

- **`cache`** (`EncoderDecoderCache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`EncoderDecoderCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.EncoderDecoderCache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태(셀프 어텐션 블록과 교차 어텐션 블록의 키와 값)를 포함합니다(`cache` 입력 참고).

- **`decoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 디코더의 은닉 상태와 초기 임베딩 출력입니다.

- **`decoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 교차 어텐션 레이어의 어텐션 가중치입니다.

- **`encoder_last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`, *선택*):

    모델 인코더의 마지막 레이어 출력에 있는 은닉 상태의 시퀀스입니다.

- **`encoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 인코더의 은닉 상태와 초기 임베딩 출력입니다.

- **`encoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 인코더 어텐션 가중치입니다.


## Seq2SeqSpectrogramOutput


### `transformers.modeling_outputs.Seq2SeqSpectrogramOutput` {#transformers.modeling_outputs.Seq2SeqSpectrogramOutput}

```python
class transformers.modeling_outputs.Seq2SeqSpectrogramOutput(
    loss: torch.Tensor | None = None,
    spectrogram: torch.Tensor | None = None,
    cache: EncoderDecoderCache | None = None,
    decoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    decoder_attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
    encoder_last_hidden_state: torch.Tensor | None = None,
    encoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    encoder_attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1632)

시퀀스-투-시퀀스 스펙트로그램 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    스펙트로그램 생성 손실입니다.

- **`spectrogram`** (형상이 `(batch_size, sequence_length, num_bins)`인 `torch.Tensor`):

    예측된 스펙트로그램입니다.

- **`cache`** (`EncoderDecoderCache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`EncoderDecoderCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.EncoderDecoderCache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태(셀프 어텐션 블록과 교차 어텐션 블록의 키와 값)를 포함합니다(`cache` 입력 참고).

- **`decoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 디코더의 은닉 상태와 초기 임베딩 출력입니다.

- **`decoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 교차 어텐션 레이어의 어텐션 가중치입니다.

- **`encoder_last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`, *선택*):

    모델 인코더의 마지막 레이어 출력에 있는 은닉 상태의 시퀀스입니다.

- **`encoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 인코더의 은닉 상태와 초기 임베딩 출력입니다.

- **`encoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 인코더 어텐션 가중치입니다.


## SemanticSegmenterOutput


### `transformers.modeling_outputs.SemanticSegmenterOutput` {#transformers.modeling_outputs.SemanticSegmenterOutput}

```python
class transformers.modeling_outputs.SemanticSegmenterOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1362)

시맨틱 분할 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    분류(또는 config.num_labels==1이면 회귀) 손실입니다.

- **`logits`** (형상이 `(batch_size, config.num_labels, logits_height, logits_width)`인 `torch.Tensor`):

    각 픽셀의 분류 점수입니다.

    !!! warning

        반환되는 로짓의 크기가 입력으로 전달한 `pixel_values`와 반드시 같은 것은 아닙니다. 이는 사용자가 후처리로 로짓을 원래 이미지 크기로 조정해야 할 때 보간을 두 번 수행해 품질이 떨어지는 것을 피하기 위한 것입니다. 항상 로짓의 형상을 확인하고 필요에 따라 크기를 조정해야 합니다.


- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, patch_size, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, patch_size, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## ImageClassifierOutput


### `transformers.modeling_outputs.ImageClassifierOutput` {#transformers.modeling_outputs.ImageClassifierOutput}

```python
class transformers.modeling_outputs.ImageClassifierOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1400)

이미지 분류 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    분류(또는 config.num_labels==1이면 회귀) 손실입니다.

- **`logits`** (형상이 `(batch_size, config.num_labels)`인 `torch.Tensor`):

    분류(또는 config.num_labels==1이면 회귀) 점수입니다(SoftMax 이전).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 단계 출력용 하나씩). 각 단계의 출력에 있는 모델의 은닉 상태(특징 맵이라고도 함)입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, patch_size, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## ImageClassifierOutputWithNoAttention


### `transformers.modeling_outputs.ImageClassifierOutputWithNoAttention` {#transformers.modeling_outputs.ImageClassifierOutputWithNoAttention}

```python
class transformers.modeling_outputs.ImageClassifierOutputWithNoAttention(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1428)

이미지 분류 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    분류(또는 config.num_labels==1이면 회귀) 손실입니다.

- **`logits`** (형상이 `(batch_size, config.num_labels)`인 `torch.Tensor`):

    분류(또는 config.num_labels==1이면 회귀) 점수입니다(SoftMax 이전).

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, num_channels, height, width)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 단계 출력용 하나씩). 각 단계의 출력에 있는 모델의 은닉 상태(특징 맵이라고도 함)입니다.


## DepthEstimatorOutput


### `transformers.modeling_outputs.DepthEstimatorOutput` {#transformers.modeling_outputs.DepthEstimatorOutput}

```python
class transformers.modeling_outputs.DepthEstimatorOutput(
    loss: torch.Tensor | None = None,
    predicted_depth: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1449)

깊이 추정 모델 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    분류(또는 config.num_labels==1이면 회귀) 손실입니다.

- **`predicted_depth`** (형상이 `(batch_size, height, width)`인 `torch.Tensor`):

    각 픽셀의 예측된 깊이입니다.

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, num_channels, height, width)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, patch_size, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## Wav2Vec2BaseModelOutput


### `transformers.modeling_outputs.Wav2Vec2BaseModelOutput` {#transformers.modeling_outputs.Wav2Vec2BaseModelOutput}

```python
class transformers.modeling_outputs.Wav2Vec2BaseModelOutput(
    last_hidden_state: torch.Tensor | None = None,
    extract_features: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1507)

Wav2Vec2 손실 목표로 학습된 모델의 기본 클래스입니다.

**매개변수:**

- **`last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`):

    모델 마지막 레이어의 출력에 있는 은닉 상태의 시퀀스입니다.

- **`extract_features`** (형상이 `(batch_size, sequence_length, conv_dim[-1])`인 `torch.Tensor`):

    모델의 마지막 컨볼루션 레이어에서 추출한 특징 벡터의 시퀀스입니다.

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## XVectorOutput


### `transformers.modeling_outputs.XVectorOutput` {#transformers.modeling_outputs.XVectorOutput}

```python
class transformers.modeling_outputs.XVectorOutput(
    loss: torch.Tensor | None = None,
    logits: torch.Tensor | None = None,
    embeddings: torch.Tensor | None = None,
    hidden_states: tuple[torch.Tensor, ...] | None = None,
    attentions: tuple[torch.Tensor, ...] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1536)

[`Wav2Vec2ForXVector`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/wav2vec2#transformers.Wav2Vec2ForXVector)의 출력 유형입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `labels`를 전달할 때 반환):

    분류 손실입니다.

- **`logits`** (형상이 `(batch_size, config.xvector_output_dim)`인 `torch.Tensor`):

    AMSoftmax 이전의 분류 은닉 상태입니다.

- **`embeddings`** (형상이 `(batch_size, config.xvector_output_dim)`인 `torch.Tensor`):

    벡터 유사도 기반 검색에 사용하는 발화 임베딩입니다.

- **`hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 모델의 은닉 상태와 초기 임베딩 출력입니다.

- **`attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 어텐션 가중치입니다.


## Seq2SeqTSModelOutput


### `transformers.modeling_outputs.Seq2SeqTSModelOutput` {#transformers.modeling_outputs.Seq2SeqTSModelOutput}

```python
class transformers.modeling_outputs.Seq2SeqTSModelOutput(
    last_hidden_state: torch.Tensor | None = None,
    cache: EncoderDecoderCache | None = None,
    decoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    decoder_attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
    encoder_last_hidden_state: torch.Tensor | None = None,
    encoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    encoder_attentions: tuple[torch.Tensor, ...] | None = None,
    loc: torch.Tensor | None = None,
    scale: torch.Tensor | None = None,
    static_features: torch.Tensor | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1690)

순차 디코딩 속도를 높일 수 있는 미리 계산된 은닉 상태도 포함하는 시계열 모델 인코더 출력의 기본 클래스입니다.

**매개변수:**

- **`last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`):

    모델 디코더의 마지막 레이어 출력에 있는 은닉 상태의 시퀀스입니다.

    `cache`를 사용하면 형상이 `(batch_size, 1, hidden_size)`인 시퀀스의 마지막 은닉 상태만 출력합니다.

- **`cache`** (`EncoderDecoderCache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`EncoderDecoderCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.EncoderDecoderCache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태(셀프 어텐션 블록과 교차 어텐션 블록의 키와 값)를 포함합니다(`cache` 입력 참고).

- **`decoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 디코더의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`decoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 교차 어텐션 레이어의 어텐션 가중치입니다.

- **`encoder_last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`, *선택*):

    모델 인코더의 마지막 레이어 출력에 있는 은닉 상태의 시퀀스입니다.

- **`encoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 인코더의 은닉 상태와 선택적인 초기 임베딩 출력입니다.

- **`encoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 인코더 어텐션 가중치입니다.

- **`loc`** (형상이 `(batch_size,)`인 `torch.Tensor` 또는 `(batch_size, input_size)`, *선택*):

    모델에 같은 크기 규모의 입력을 제공하고 이후 원래 규모로 다시 이동하는 데 사용하는, 각 시계열 컨텍스트 윈도의 이동 값입니다.

- **`scale`** (형상이 `(batch_size,)`인 `torch.Tensor` 또는 `(batch_size, input_size)`, *선택*):

    모델에 같은 크기 규모의 입력을 제공하고 이후 원래 규모로 다시 스케일을 조정하는 데 사용하는, 각 시계열 컨텍스트 윈도의 스케일링 값입니다.

- **`static_features`** (형상이 `(batch_size, feature size)`인 `torch.Tensor`, *선택*):

    추론할 때 공변량에 복사되는, 배치에 있는 각 시계열의 정적 특징입니다.


## Seq2SeqTSPredictionOutput


### `transformers.modeling_outputs.Seq2SeqTSPredictionOutput` {#transformers.modeling_outputs.Seq2SeqTSPredictionOutput}

```python
class transformers.modeling_outputs.Seq2SeqTSPredictionOutput(
    loss: torch.Tensor | None = None,
    params: tuple[torch.Tensor, ...] | None = None,
    cache: EncoderDecoderCache | None = None,
    decoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    decoder_attentions: tuple[torch.Tensor, ...] | None = None,
    cross_attentions: tuple[torch.Tensor, ...] | None = None,
    encoder_last_hidden_state: torch.Tensor | None = None,
    encoder_hidden_states: tuple[torch.Tensor, ...] | None = None,
    encoder_attentions: tuple[torch.Tensor, ...] | None = None,
    loc: torch.Tensor | None = None,
    scale: torch.Tensor | None = None,
    static_features: torch.Tensor | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1760)

손실과 선택된 분포의 매개변수도 포함하는 시계열 모델 디코더 출력의 기본 클래스입니다.

**매개변수:**

- **`loss`** (형상이 `(1,)`인 `torch.Tensor`, *선택*, `future_values`를 전달할 때 반환):

    분포 손실입니다.

- **`params`** (형상이 `(batch_size, num_samples, num_params)`인 `torch.Tensor`):

    선택된 분포의 매개변수입니다.

- **`cache`** (`EncoderDecoderCache`, *선택*, `use_cache=True`를 전달하거나 `config.use_cache=True`일 때 반환):

    [`EncoderDecoderCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.EncoderDecoderCache) 인스턴스입니다. 자세한 내용은 [kv 캐시 가이드](../kv_cache.md)를 참고하세요.

    순차 디코딩 속도를 높이는 데 사용할 수 있는 미리 계산된 은닉 상태(셀프 어텐션 블록과 교차 어텐션 블록의 키와 값)를 포함합니다(`cache` 입력 참고).

- **`decoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 디코더의 은닉 상태와 초기 임베딩 출력입니다.

- **`decoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 어텐션 가중치입니다.

- **`cross_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    교차 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 디코더 교차 어텐션 레이어의 어텐션 가중치입니다.

- **`encoder_last_hidden_state`** (형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`, *선택*):

    모델 인코더의 마지막 레이어 출력에 있는 은닉 상태의 시퀀스입니다.

- **`encoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달하거나 `config.output_hidden_states=True`일 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(모델에 임베딩 레이어가 있으면 임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

    각 레이어의 출력에 있는 인코더의 은닉 상태와 초기 임베딩 출력입니다.

- **`encoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달하거나 `config.output_attentions=True`일 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플입니다(레이어마다 하나).

    셀프 어텐션 헤드에서 가중 평균을 계산하는 데 사용하는, 어텐션 소프트맥스 이후의 인코더 어텐션 가중치입니다.

- **`loc`** (형상이 `(batch_size,)`인 `torch.Tensor` 또는 `(batch_size, input_size)`, *선택*):

    모델에 같은 크기 규모의 입력을 제공하고 이후 원래 규모로 다시 이동하는 데 사용하는, 각 시계열 컨텍스트 윈도의 이동 값입니다.

- **`scale`** (형상이 `(batch_size,)`인 `torch.Tensor` 또는 `(batch_size, input_size)`, *선택*):

    모델에 같은 크기 규모의 입력을 제공하고 이후 원래 규모로 다시 스케일을 조정하는 데 사용하는, 각 시계열 컨텍스트 윈도의 스케일링 값입니다.

- **`static_features`** (형상이 `(batch_size, feature size)`인 `torch.Tensor`, *선택*):

    추론할 때 공변량에 복사되는, 배치에 있는 각 시계열의 정적 특징입니다.


## SampleTSPredictionOutput


### `transformers.modeling_outputs.SampleTSPredictionOutput` {#transformers.modeling_outputs.SampleTSPredictionOutput}

```python
class transformers.modeling_outputs.SampleTSPredictionOutput(
    sequences: torch.Tensor | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_outputs.py#L1830)

선택된 분포에서 샘플링한 값을 포함하는 시계열 모델 예측 출력의 기본 클래스입니다.

**매개변수:**

- **`sequences`** (형상이 `(batch_size, num_samples, prediction_length)`인 `torch.Tensor` 또는 `(batch_size, num_samples, prediction_length, input_size)`):

    선택된 분포에서 샘플링한 값입니다.
