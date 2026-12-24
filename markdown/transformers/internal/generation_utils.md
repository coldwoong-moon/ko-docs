<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 생성 유틸리티

이 페이지는 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)가 사용하는 모든 유틸리티 함수를 나열합니다.

## 생성 출력

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)의 출력은 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput) 서브클래스의 인스턴스입니다. 이 출력은 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)가 반환하는 모든 정보를 담은 데이터 구조이지만, 튜플이나 딕셔너리로도 사용할 수 있습니다.

예는 다음과 같습니다.

```python
from transformers import GPT2Tokenizer, GPT2LMHeadModel

tokenizer = GPT2Tokenizer.from_pretrained("openai-community/gpt2")
model = GPT2LMHeadModel.from_pretrained("openai-community/gpt2")

inputs = tokenizer("Hello, my dog is cute and ", return_tensors="pt")
generation_output = model.generate(**inputs, return_dict_in_generate=True, output_scores=True)
```

`generation_output` 객체는 [`GenerateDecoderOnlyOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.generation.GenerateDecoderOnlyOutput)입니다. 아래의 해당 클래스 문서에서 볼 수 있듯이, 다음 어트리뷰트가 있다는 뜻입니다.

- `sequences`: 생성된 토큰 시퀀스
- `scores`(선택): 각 생성 스텝에서 언어 모델링 헤드의 예측 점수
- `hidden_states`(선택): 각 생성 스텝에서 모델의 은닉 상태
- `attentions`(선택): 각 생성 스텝에서 모델의 어텐션 가중치

여기에서는 `output_scores=True`를 전달했으므로 `scores`가 있지만, `output_hidden_states=True`나 `output_attentions=True`를 전달하지 않았으므로 `hidden_states`와 `attentions`는 없습니다.

각 어트리뷰트에는 평소처럼 접근할 수 있으며, 모델이 반환하지 않은 어트리뷰트는 `None`이 됩니다. 예를 들어 여기에서 `generation_output.scores`는 언어 모델링 헤드가 생성한 모든 예측 점수이고 `generation_output.attentions`는 `None`입니다.

`generation_output` 객체를 튜플로 사용할 때는 `None` 값이 아닌 어트리뷰트만 유지합니다. 예를 들어 여기에서는 `loss`와 `logits` 두 요소가 순서대로 있으므로

```python
generation_output[:2]
```

는 예를 들어 튜플 `(generation_output.sequences, generation_output.scores)`를 반환합니다.

`generation_output` 객체를 딕셔너리로 사용할 때는 `None` 값이 아닌 어트리뷰트만 유지합니다. 예를 들어 여기에서는 `sequences`와 `scores` 두 개의 키가 있습니다.

여기에서는 모든 출력 유형을 설명합니다.


### `transformers.generation.GenerateDecoderOnlyOutput` {#transformers.generation.GenerateDecoderOnlyOutput}

```python
class transformers.generation.GenerateDecoderOnlyOutput(
    sequences: torch.LongTensor,
    scores: tuple[torch.Tensor] | None = None,
    logits: tuple[torch.Tensor] | None = None,
    attentions: tuple[tuple[torch.Tensor]] | None = None,
    hidden_states: tuple[tuple[torch.Tensor]] | None = None,
    cache: Cache | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/utils.py#L185)

빔 방식이 아닌 방법을 사용할 때 디코더 전용 생성 모델의 출력입니다.

**매개변수:**

- **`sequences`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    생성된 시퀀스입니다. 두 번째 차원(sequence_length)은 `max_length`와 같거나, `eos_token_id` 때문에 모든 배치가 일찍 끝난 경우 더 짧습니다.

- **`scores`** (`tuple(torch.Tensor)` *선택*, `output_scores=True`를 전달할 때 반환):

    각 생성 스텝에서 언어 모델링 헤드의 처리된 예측 점수(SoftMax 이전 각 어휘 토큰의 점수)입니다. 최대 `max_new_tokens`개의 요소(생성된 토큰마다 요소 하나)가 있는 `torch.Tensor`의 튜플이며, 각 텐서의 형상은 `(batch_size, config.vocab_size)`입니다.

- **`logits`** (`tuple(torch.Tensor)` *선택*, `output_logits=True`를 전달할 때 반환):

    각 생성 스텝에서 언어 모델링 헤드의 처리되지 않은 예측 점수(SoftMax 이전 각 어휘 토큰의 점수)입니다. 최대 `max_new_tokens`개의 요소(생성된 토큰마다 요소 하나)가 있는 `torch.Tensor`의 튜플이며, 각 텐서의 형상은 `(batch_size, config.vocab_size)`입니다.

- **`attentions`** (`tuple(tuple(torch.Tensor))`, *선택*, `output_attentions=True`를 전달할 때 반환):

    형상이 `(batch_size, num_heads, generated_length, sequence_length)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 요소 하나)의 튜플(생성된 토큰마다 요소 하나)입니다.

- **`hidden_states`** (`tuple(tuple(torch.Tensor))`, *선택*, `output_hidden_states=True`를 전달할 때 반환):

    형상이 `(batch_size, generated_length, hidden_size)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 요소 하나)의 튜플(생성된 토큰마다 요소 하나)입니다.

- **`cache`** (`Cache`, *선택*, `use_cache=True`를 전달할 때 반환):

    디코딩 속도를 높이는 데 사용하는 모델 캐시를 반환합니다. 모델마다 캐시 형식이 다르므로 모델의 문서를 확인하세요. 보통 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 인스턴스입니다.


### `transformers.generation.GenerateEncoderDecoderOutput` {#transformers.generation.GenerateEncoderDecoderOutput}

```python
class transformers.generation.GenerateEncoderDecoderOutput(
    sequences: torch.LongTensor,
    scores: tuple[torch.Tensor] | None = None,
    logits: tuple[torch.Tensor] | None = None,
    encoder_attentions: tuple[torch.Tensor] | None = None,
    encoder_hidden_states: tuple[torch.Tensor] | None = None,
    decoder_attentions: tuple[tuple[torch.Tensor]] | None = None,
    cross_attentions: tuple[tuple[torch.Tensor]] | None = None,
    decoder_hidden_states: tuple[tuple[torch.Tensor]] | None = None,
    cache: Cache | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/utils.py#L221)

빔 방식이 아닌 방법을 사용할 때 인코더-디코더 생성 모델의 출력입니다.

**매개변수:**

- **`sequences`** (형상이 `(batch_size*num_return_sequences, sequence_length)`인 `torch.LongTensor`):

    생성된 시퀀스입니다. 두 번째 차원(sequence_length)은 `max_length`와 같거나, `eos_token_id` 때문에 모든 배치가 일찍 끝난 경우 더 짧습니다.

- **`scores`** (`tuple(torch.Tensor)` *선택*, `output_scores=True`를 전달할 때 반환):

    각 생성 스텝에서 언어 모델링 헤드의 처리된 예측 점수(SoftMax 이전 각 어휘 토큰의 점수)입니다. 최대 `max_new_tokens`개의 요소(생성된 토큰마다 요소 하나)가 있는 `torch.Tensor`의 튜플이며, 각 텐서의 형상은 `(batch_size, config.vocab_size)`입니다.

- **`logits`** (`tuple(torch.Tensor)` *선택*, `output_logits=True`를 전달할 때 반환):

    각 생성 스텝에서 언어 모델링 헤드의 처리되지 않은 예측 점수(SoftMax 이전 각 어휘 토큰의 점수)입니다. 최대 `max_new_tokens`개의 요소(생성된 토큰마다 요소 하나)가 있는 `torch.Tensor`의 튜플이며, 각 텐서의 형상은 `(batch_size, config.vocab_size)`입니다.

- **`encoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달할 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 하나)입니다.

- **`encoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달할 때 반환):

    형상이 `(batch_size, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플입니다(임베딩 출력용 하나 + 각 레이어 출력용 하나씩).

- **`decoder_attentions`** (`tuple(tuple(torch.Tensor))`, *선택*, `output_attentions=True`를 전달할 때 반환):

    형상이 `(batch_size, num_heads, generated_length, sequence_length)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 요소 하나)의 튜플(생성된 토큰마다 요소 하나)입니다.

- **`cross_attentions`** (`tuple(tuple(torch.Tensor))`, *선택*, `output_attentions=True`를 전달할 때 반환):

    형상이 `(batch_size, num_heads, generated_length, sequence_length)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 요소 하나)의 튜플(생성된 토큰마다 요소 하나)입니다.

- **`decoder_hidden_states`** (`tuple(tuple(torch.Tensor))`, *선택*, `output_hidden_states=True`를 전달할 때 반환):

    형상이 `(batch_size, generated_length, hidden_size)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 요소 하나)의 튜플(생성된 토큰마다 요소 하나)입니다.

- **`cache`** (`Cache`, *선택*, `use_cache=True`를 전달할 때 반환):

    디코딩 속도를 높이는 데 사용하는 모델 캐시를 반환합니다. 모델마다 캐시 형식이 다르므로 모델의 문서를 확인하세요. 보통 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 인스턴스입니다.


### `transformers.generation.GenerateBeamDecoderOnlyOutput` {#transformers.generation.GenerateBeamDecoderOnlyOutput}

```python
class transformers.generation.GenerateBeamDecoderOnlyOutput(
    sequences: torch.LongTensor,
    sequences_scores: torch.Tensor | None = None,
    scores: tuple[torch.Tensor] | None = None,
    logits: tuple[torch.Tensor] | None = None,
    beam_indices: torch.LongTensor | None = None,
    attentions: tuple[tuple[torch.Tensor]] | None = None,
    hidden_states: tuple[tuple[torch.Tensor]] | None = None,
    cache: Cache | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/utils.py#L269)

빔 방식을 사용할 때 디코더 전용 생성 모델의 출력입니다.

**매개변수:**

- **`sequences`** (형상이 `(batch_size*num_return_sequences, sequence_length)`인 `torch.LongTensor`):

    생성된 시퀀스입니다. 두 번째 차원(sequence_length)은 `max_length`와 같거나, `eos_token_id` 때문에 모든 배치가 일찍 끝난 경우 더 짧습니다.

- **`sequences_scores`** (형상이 `(batch_size*num_return_sequences)`인 `torch.Tensor`, *선택*, `output_scores=True`를 전달할 때 반환):

    생성된 `sequences`의 최종 빔 점수입니다.

- **`scores`** (`tuple(torch.Tensor)` *선택*, `output_scores=True`를 전달할 때 반환):

    각 생성 스텝에서 각 어휘 토큰의 빔 전이 점수입니다. 빔 전이 점수는 이 빔에서 이전에 생성된 토큰의 로그 소프트맥스를 조건으로 하는 토큰의 로그 확률로 구성됩니다. 최대 `max_new_tokens`개의 요소(생성된 토큰마다 요소 하나)가 있는 `torch.Tensor`의 튜플이며, 각 텐서의 형상은 `(batch_size*num_beams, config.vocab_size)`입니다.

- **`logits`** (`tuple(torch.Tensor)` *선택*, `output_logits=True`를 전달할 때 반환):

    각 생성 스텝에서 언어 모델링 헤드의 처리되지 않은 예측 점수(SoftMax 이전 각 어휘 토큰의 점수)입니다. 최대 `max_new_tokens`개의 요소(생성된 토큰마다 요소 하나)가 있는 `torch.Tensor`의 튜플이며, 각 텐서의 형상은 `(batch_size*num_beams, config.vocab_size)`입니다.

- **`beam_indices`** (`torch.LongTensor`, *선택*, `output_scores=True`를 전달할 때 반환):

    각 생성 스텝에서 생성된 토큰 id의 빔 인덱스입니다. 형상이 `(batch_size*num_return_sequences, sequence_length)`인 `torch.LongTensor`입니다.

- **`attentions`** (`tuple(tuple(torch.Tensor))`, *선택*, `output_attentions=True`를 전달할 때 반환):

    형상이 `(batch_size*num_beams, num_heads, generated_length, sequence_length)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 요소 하나)의 튜플(생성된 토큰마다 요소 하나)입니다.

- **`hidden_states`** (`tuple(tuple(torch.Tensor))`, *선택*, `output_hidden_states=True`를 전달할 때 반환):

    형상이 `(batch_size*num_beams*num_return_sequences, generated_length, hidden_size)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 요소 하나)의 튜플(생성된 토큰마다 요소 하나)입니다.

- **`cache`** (`Cache`, *선택*, `use_cache=True`를 전달할 때 반환):

    디코딩 속도를 높이는 데 사용하는 모델 캐시를 반환합니다. 모델마다 캐시 형식이 다르므로 모델의 문서를 확인하세요. 보통 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 인스턴스입니다.


### `transformers.generation.GenerateBeamEncoderDecoderOutput` {#transformers.generation.GenerateBeamEncoderDecoderOutput}

```python
class transformers.generation.GenerateBeamEncoderDecoderOutput(
    sequences: torch.LongTensor,
    sequences_scores: torch.Tensor | None = None,
    scores: tuple[torch.Tensor] | None = None,
    logits: tuple[torch.Tensor] | None = None,
    beam_indices: torch.LongTensor | None = None,
    encoder_attentions: tuple[torch.Tensor] | None = None,
    encoder_hidden_states: tuple[torch.Tensor] | None = None,
    decoder_attentions: tuple[tuple[torch.Tensor]] | None = None,
    cross_attentions: tuple[tuple[torch.Tensor]] | None = None,
    decoder_hidden_states: tuple[tuple[torch.Tensor]] | None = None,
    cache: Cache | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/utils.py#L313)

빔 방식을 사용할 때 인코더-디코더 생성 모델의 출력입니다.

**매개변수:**

- **`sequences`** (형상이 `(batch_size*num_return_sequences, sequence_length)`인 `torch.LongTensor`):

    생성된 시퀀스입니다. 두 번째 차원(sequence_length)은 `max_length`와 같거나, `eos_token_id` 때문에 모든 배치가 일찍 끝난 경우 더 짧습니다.

- **`sequences_scores`** (형상이 `(batch_size*num_return_sequences)`인 `torch.Tensor`, *선택*, `output_scores=True`를 전달할 때 반환):

    생성된 `sequences`의 최종 빔 점수입니다.

- **`scores`** (`tuple(torch.Tensor)` *선택*, `output_scores=True`를 전달할 때 반환):

    각 생성 스텝에서 각 어휘 토큰의 빔 전이 점수입니다. 빔 전이 점수는 이 빔에서 이전에 생성된 토큰의 로그 소프트맥스를 조건으로 하는 토큰의 로그 확률로 구성됩니다. 최대 `max_new_tokens`개의 요소(생성된 토큰마다 요소 하나)가 있는 `torch.Tensor`의 튜플이며, 각 텐서의 형상은 `(batch_size*num_beams, config.vocab_size)`입니다.

- **`logits`** (`tuple(torch.Tensor)` *선택*, `output_logits=True`를 전달할 때 반환):

    각 생성 스텝에서 언어 모델링 헤드의 처리되지 않은 예측 점수(SoftMax 이전 각 어휘 토큰의 점수)입니다. 최대 `max_new_tokens`개의 요소(생성된 토큰마다 요소 하나)가 있는 `torch.Tensor`의 튜플이며, 각 텐서의 형상은 `(batch_size*num_beams, config.vocab_size)`입니다.

- **`beam_indices`** (`torch.LongTensor`, *선택*, `output_scores=True`를 전달할 때 반환):

    각 생성 스텝에서 생성된 토큰 id의 빔 인덱스입니다. 형상이 `(batch_size*num_return_sequences, sequence_length)`인 `torch.LongTensor`입니다.

- **`encoder_attentions`** (`tuple(torch.Tensor)`, *선택*, `output_attentions=True`를 전달할 때 반환):

    형상이 `(batch_size, num_heads, sequence_length, sequence_length)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 하나)입니다.

- **`encoder_hidden_states`** (`tuple(torch.Tensor)`, *선택*, `output_hidden_states=True`를 전달할 때 반환):

    형상이 `(batch_size*num_beams*num_return_sequences, sequence_length, hidden_size)`인 `torch.Tensor`의 튜플(임베딩 출력용 하나 + 각 레이어 출력용 하나씩)입니다.

- **`decoder_attentions`** (`tuple(tuple(torch.Tensor))`, *선택*, `output_attentions=True`를 전달할 때 반환):

    형상이 `(batch_size*num_beams*num_return_sequences, num_heads, generated_length, sequence_length)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 요소 하나)의 튜플(생성된 토큰마다 요소 하나)입니다.

- **`cross_attentions`** (`tuple(tuple(torch.Tensor))`, *선택*, `output_attentions=True`를 전달할 때 반환):

    형상이 `(batch_size, num_heads, generated_length, sequence_length)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 요소 하나)의 튜플(생성된 토큰마다 요소 하나)입니다.

- **`decoder_hidden_states`** (`tuple(tuple(torch.Tensor))`, *선택*, `output_hidden_states=True`를 전달할 때 반환):

    형상이 `(batch_size*num_beams*num_return_sequences, generated_length, hidden_size)`인 `torch.Tensor`의 튜플(디코더의 레이어마다 요소 하나)의 튜플(생성된 토큰마다 요소 하나)입니다.

- **`cache`** (`Cache`, *선택*, `use_cache=True`를 전달할 때 반환):

    디코딩 속도를 높이는 데 사용하는 모델 캐시를 반환합니다. 모델마다 캐시 형식이 다르므로 모델의 문서를 확인하세요. 보통 [`Cache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.Cache) 인스턴스입니다.


## LogitsProcessor

[`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)는 생성을 위해 언어 모델 헤드의 예측 점수를 수정하는 데 사용할 수 있습니다.


### `transformers.AlternatingCodebooksLogitsProcessor` {#transformers.AlternatingCodebooksLogitsProcessor}

```python
class transformers.AlternatingCodebooksLogitsProcessor(
    input_start_len: int,
    semantic_vocab_size: int,
    codebook_size: int,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2231)

Bark의 두 코드북 사이에서 번갈아 생성하도록 강제하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다.

!!! warning

    이 로짓 프로세서는 [Bark](https://huggingface.co/docs/transformers/en/model_doc/bark)의 fine 하위 모델과만 호환됩니다. 예제는 모델 문서를 참고하세요.


**매개변수:**

- **`input_start_len`** (`int`):

    초기 입력 시퀀스의 길이입니다.

- **`semantic_vocab_size`** (`int`):

    의미(semantic) 부분의 어휘 크기, 즉 의미 어휘와 연결된 토큰 수입니다.

- **`codebook_size`** (`int`):

    코드북과 연결된 토큰 수입니다.

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2260)


### `transformers.ClassifierFreeGuidanceLogitsProcessor` {#transformers.ClassifierFreeGuidanceLogitsProcessor}

```python
class transformers.ClassifierFreeGuidanceLogitsProcessor(guidance_scale)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2167)

분류기 없는 가이던스(CFG)를 위한 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 점수는 배치 차원으로 분할되며, 전반부는 (입력 프롬프트에서 예측한) 조건부 로짓에, 후반부는 (빈 프롬프트 또는 'null' 프롬프트에서 예측한) 무조건부 로짓에 해당합니다. 프로세서는 `guidance_scale`을 매개변수로 하여 조건부 로짓과 무조건부 로짓의 가중 평균을 계산합니다.

자세한 내용은 [논문](https://huggingface.co/papers/2306.05284)을 참고하세요.

!!! warning

    이 로짓 프로세서는 [MusicGen](https://huggingface.co/docs/transformers/main/en/model_doc/musicgen)과만 호환됩니다.


**매개변수:**

- **`guidance_scale`** (float):

    분류기 없는 가이던스(CFG)의 가이던스 스케일입니다. CFG는 `guidance_scale > 1`로 설정하면 활성화됩니다. 가이던스 스케일이 높을수록 모델이 입력 프롬프트와 더 밀접하게 연결된 샘플을 생성하도록 유도하지만, 대개 품질이 떨어집니다.

**예제:**

```python
>>> from transformers import AutoProcessor, MusicgenForConditionalGeneration

>>> processor = AutoProcessor.from_pretrained("facebook/musicgen-small")
>>> model = MusicgenForConditionalGeneration.from_pretrained("facebook/musicgen-small")

>>> inputs = processor(
...     text=["80s pop track with bassy drums and synth", "90s rock song with loud guitars and heavy drums"],
...     padding=True,
...     return_tensors="pt",
... )
>>> audio_values = model.generate(**inputs, do_sample=True, guidance_scale=3, max_new_tokens=256)
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2216)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.EncoderNoRepeatNGramLogitsProcessor` {#transformers.EncoderNoRepeatNGramLogitsProcessor}

```python
class transformers.EncoderNoRepeatNGramLogitsProcessor(
    encoder_ngram_size: int,
    encoder_input_ids: torch.LongTensor,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1173)

[`NoRepeatNGramLogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.NoRepeatNGramLogitsProcessor)와 비슷하게 작동하지만, 프롬프트에 있는 n-그램의 반복을 방지하는 데에만 적용되는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다.

이전 대화 라운드에 있던 n-그램이 생성되지 않게 하여 언어 모델이 더 활발하게 대화하도록 설계되었습니다.

**매개변수:**

- **`encoder_ngram_size`** (`int`):

    크기가 `ngram_size`인 모든 n-그램은 인코더 입력 id 안에서만 나타날 수 있습니다.

- **`encoder_input_ids`** (`int`):

    디코더 id 안에서 반복되지 않아야 하는 encoder_input_ids입니다.

**예제:**

```py
>>> from transformers import AutoTokenizer, AutoModelForCausalLM

>>> model = AutoModelForCausalLM.from_pretrained("bigscience/bloomz-560m")
>>> tokenizer = AutoTokenizer.from_pretrained("bigscience/bloomz-560m")

>>> inputs = tokenizer("Alice: I love cats. What do you love?\nBob:", return_tensors="pt")

>>> # With greedy decoding, we see Bob repeating Alice's opinion. If Bob was a chatbot, it would be a poor one.
>>> outputs = model.generate(**inputs)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
Alice: I love cats. What do you love?
Bob: I love cats. What do you

>>> # With this logits processor, we can prevent Bob from repeating Alice's opinion.
>>> outputs = model.generate(**inputs, encoder_no_repeat_ngram_size=2)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
Alice: I love cats. What do you love?
Bob: My cats are very cute.
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1223)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.EncoderRepetitionPenaltyLogitsProcessor` {#transformers.EncoderRepetitionPenaltyLogitsProcessor}

```python
class transformers.EncoderRepetitionPenaltyLogitsProcessor(
    penalty: float,
    encoder_input_ids: torch.LongTensor,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L440)

[`RepetitionPenaltyLogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.RepetitionPenaltyLogitsProcessor)와 비슷하게 작동하지만, 프롬프트에 있는 토큰에 *역* 페널티를 적용하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 즉 1.0보다 큰 페널티는 프롬프트에 있던 토큰이 선택될 확률을 높입니다.

요약처럼 입력에 근거한 작업에서 환각을 피하도록 설계되었습니다. 원래 인코더-디코더 모델을 위한 것이지만 LLM 같은 디코더 전용 모델에도 사용할 수 있습니다.

**매개변수:**

- **`penalty`** (`float`):

    반복 페널티의 매개변수입니다. 1.0은 페널티가 없다는 뜻입니다. 1.0보다 크면 프롬프트 토큰에 보상을 줍니다. 0.0과 1.0 사이이면 프롬프트 토큰에 페널티를 줍니다.

- **`encoder_input_ids`** (`torch.LongTensor`):

    디코더 id 안에서 반복되어야 하는 encoder_input_ids입니다.

**예제:**

```python
>>> from transformers import AutoModelForCausalLM, AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("bigscience/bloomz-560m")
>>> model = AutoModelForCausalLM.from_pretrained("bigscience/bloomz-560m")

>>> inputs = tokenizer(["Alice and Bob. The third member's name was"], return_tensors="pt")
>>> gen_out = model.generate(**inputs)
>>> print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
Alice and Bob. The third member's name was not mentioned.

>>> # With the `encoder_repetition_penalty` argument we can trigger this logits processor in `generate`, which can
>>> # promote the use of prompt tokens ("Bob" in this example)
>>> gen_out = model.generate(**inputs, encoder_repetition_penalty=1.2)
>>> print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
Alice and Bob. The third member's name was Bob. The third member's name was Bob.
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L487)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.EpsilonLogitsWarper` {#transformers.EpsilonLogitsWarper}

```python
class transformers.EpsilonLogitsWarper(
    epsilon: float,
    filter_value: float = -float('Inf'),
    min_tokens_to_keep: int = 1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L897)

엡실론 샘플링을 수행하는, 즉 `prob >= epsilon`인 토큰으로 제한하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 이 제약을 충족하는 토큰이 없으면 가장 큰 min_tokens_to_keep개의 토큰을 사용합니다. 자세한 내용은 [Truncation Sampling as Language Model Desmoothing](https://huggingface.co/papers/2210.15191)을 참고하세요.

**매개변수:**

- **`epsilon`** (`float`):

    0보다 크게 설정하면 확률이 `epsilon` 이상인 토큰만 생성에 유지합니다.

- **`filter_value`** (`float`, *선택*, 기본값 -inf):

    필터링된 모든 값은 이 float 값으로 설정됩니다.

- **`min_tokens_to_keep`** (`int`, *선택*, 기본값 1):

    필터링할 수 없는 최소 토큰 수입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, set_seed

>>> set_seed(1)
>>> model = AutoModelForCausalLM.from_pretrained("distilbert/distilgpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilgpt2")

>>> inputs = tokenizer("A sequence: 1, 2", return_tensors="pt")

>>> # With sampling, the output is unexpected -- sometimes too unexpected.
>>> outputs = model.generate(**inputs, do_sample=True)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: 1, 2, 3 | < 4 (left-hand pointer) ;
<BLANKLINE>
<BLANKLINE>

>>> # With epsilon sampling, the output gets restricted to high-probability tokens. Note that this is similar to
>>> # Top P sampling, which restricts tokens based on their cumulative probability.
>>> # Pro tip: The paper recommends using `epsilon_cutoff` values between 3e-4 and 9e-4
>>> outputs = model.generate(**inputs, do_sample=True, epsilon_cutoff=0.1)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: 1, 2, 3, 4, 5, 6, 7, 8, 9
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L953)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.EtaLogitsWarper` {#transformers.EtaLogitsWarper}

```python
class transformers.EtaLogitsWarper(
    epsilon: float,
    filter_value: float = -float('Inf'),
    min_tokens_to_keep: int = 1,
    device: str = 'cpu',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L966)

에타 샘플링을 수행하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 에타 샘플링은 확률이 동적 컷오프 값 `eta`보다 낮은 토큰을 걸러내는 기법이며, 이 값은 하이퍼파라미터 `epsilon`과 토큰 확률의 엔트로피를 조합해 계산합니다. 즉 `eta := min(epsilon, sqrt(epsilon * e^-entropy(probabilities)))`입니다. 이 제약을 충족하는 토큰이 없으면 가장 큰 min_tokens_to_keep개의 토큰을 사용합니다. 신경망 언어 모델이 생성한 긴 텍스트 샘플의 품질이 낮은 문제를 해결해 더 일관되고 유창한 텍스트를 만듭니다. 자세한 내용은 [Truncation Sampling as Language Model Desmoothing](https://huggingface.co/papers/2210.15191)을 참고하세요. 참고: 이 `LogitsProcessor`가 작동하려면 `do_sample`을 `True`로 설정해야 합니다.

**매개변수:**

- **`epsilon`** (`float`):

    (0, 1) 범위의 float 값입니다. 동적 컷오프 값 `eta`를 계산하는 데 사용하는 하이퍼파라미터입니다. 논문에서 제안하는 값은 모델 크기에 따라 3e-4에서 4e-3까지입니다.

- **`filter_value`** (`float`, *선택*, 기본값 -inf):

    동적 컷오프 값 `eta`보다 낮은 모든 값은 이 float 값으로 설정됩니다. 이 매개변수는 생성에서 완전히 제외해야 하는 확률이 매우 낮은 토큰의 로짓을 수정해야 할 때 유용합니다.

- **`min_tokens_to_keep`** (`int`, *선택*, 기본값 1):

    확률에 관계없이 생성에 유지해야 하는 최소 토큰 수를 지정합니다. 예를 들어 `min_tokens_to_keep`을 1로 설정하면 모든 토큰의 확률이 컷오프 `eta`보다 낮더라도 항상 하나 이상의 토큰이 생성에 유지됩니다.

- **`device`** (`str`, *선택*, 기본값 `"cpu"`):

    텐서를 할당할 장치입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, set_seed

>>> set_seed(1)
>>> model = AutoModelForCausalLM.from_pretrained("distilbert/distilgpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilgpt2")

>>> inputs = tokenizer("A sequence: 1, 2", return_tensors="pt")

>>> # With sampling, the output is unexpected -- sometimes too unexpected.
>>> outputs = model.generate(**inputs, do_sample=True)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: 1, 2, 3 | < 4 (left-hand pointer) ;
<BLANKLINE>
<BLANKLINE>

>>> # With eta sampling, the output gets restricted to high-probability tokens. You can see it as a dynamic form of
>>> # epsilon sampling that adapts its cutoff probability based on the entropy (high entropy = lower cutoff).
>>> # Pro tip: The paper recommends using `eta_cutoff` values between 3e-4 to 4e-3
>>> outputs = model.generate(**inputs, do_sample=True, eta_cutoff=0.1)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: 1, 2, 3, 4, 5, 6, 7, 8, 9
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1036)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.ExponentialDecayLengthPenalty` {#transformers.ExponentialDecayLengthPenalty}

```python
class transformers.ExponentialDecayLengthPenalty(
    exponential_decay_length_penalty: tuple[int, float],
    eos_token_id: int | list[int] | torch.Tensor,
    input_ids_seq_length: int,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1721)

`start_index`에 도달한 뒤 `eos_token_id`의 점수를 지수적으로 높이는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 이를 통해 엄격한 컷오프 없이 더 짧은 시퀀스를 생성할 수 있으며, `eos_token`이 의미 있는 위치에서 예측될 수 있습니다.

**매개변수:**

- **`exponential_decay_length_penalty`** (`tuple(int, float)`):

    이 튜플은 `(start_index, decay_factor)`로 구성되어야 합니다. 여기서 `start_index`는 페널티가 시작되는 위치를 나타내고 `decay_factor`는 지수 감쇠 계수를 나타냅니다.

- **`eos_token_id`** (`Union[int, list[int], torch.Tensor]`):

    *시퀀스 끝* 토큰의 id(하나 또는 여러 개)입니다.

- **`input_ids_seq_length`** (`int`):

    입력 시퀀스의 길이입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, set_seed

>>> model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("openai-community/gpt2")

>>> text = "Just wanted to let you know, I"
>>> inputs = tokenizer(text, return_tensors="pt")

>>> # Let's consider that we want short sentences, so we limit `max_length=30`. However, we observe that the answer
>>> # tends to end abruptly.
>>> set_seed(1)
>>> outputs = model.generate(**inputs, do_sample=True, temperature=0.9, max_length=30, pad_token_id=50256)
>>> print(tokenizer.batch_decode(outputs)[0])
Just wanted to let you know, I received a link to an ebook, the book How To Start A Social Network which was
published in 2010. Although

>>> # To promote the appearance of the EOS token at the right time, we add the `exponential_decay_length_penalty =
>>> # (start_index, decay_factor)`. Instead of cutting at max_tokens, the output comes to an end before and usually
>>> # with more meaning. What happens is that starting from `start_index` the EOS token score will be increased
>>> # by `decay_factor` exponentially. However, if you set a high decay factor, you may also end up with abruptly
>>> # ending sequences.
>>> set_seed(1)
>>> outputs = model.generate(
...     **inputs,
...     do_sample=True,
...     temperature=0.9,
...     max_length=30,
...     pad_token_id=50256,
...     exponential_decay_length_penalty=(15, 1.6),
... )
>>> print(tokenizer.batch_decode(outputs)[0])
Just wanted to let you know, I received a link to an ebook, the book How To Start A Social Network
which<|endoftext|>

>>> # With a small decay factor, you will have a higher chance of getting a meaningful sequence.
>>> set_seed(1)
>>> outputs = model.generate(
...     **inputs,
...     do_sample=True,
...     temperature=0.9,
...     max_length=30,
...     pad_token_id=50256,
...     exponential_decay_length_penalty=(15, 1.01),
... )
>>> print(tokenizer.batch_decode(outputs)[0])
Just wanted to let you know, I received a link to an ebook, the book How To Start A Social Network which was
published in 2010.<|endoftext|>
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1808)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.ForcedBOSTokenLogitsProcessor` {#transformers.ForcedBOSTokenLogitsProcessor}

```python
class transformers.ForcedBOSTokenLogitsProcessor(bos_token_id: int)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1599)

지정한 토큰을 첫 번째 생성 토큰으로 강제하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 인코더-디코더 모델과 함께 사용합니다.

**매개변수:**

- **`bos_token_id`** (`int`):

    첫 번째 생성 토큰으로 강제할 토큰의 id입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

>>> model = AutoModelForSeq2SeqLM.from_pretrained("google/flan-t5-small")
>>> tokenizer = AutoTokenizer.from_pretrained("google/flan-t5-small")

>>> inputs = tokenizer("Translate from English to German: I love cats.", return_tensors="pt")

>>> # By default, it continues generating according to the model's logits
>>> outputs = model.generate(**inputs, max_new_tokens=10)
>>> print(tokenizer.batch_decode(outputs)[0])
<pad> Ich liebe Kitty.</s>

>>> # We can use `forced_bos_token_id` to force the start of generation with an encoder-decoder model
>>> # (including forcing it to end straight away with an EOS token)
>>> outputs = model.generate(**inputs, max_new_tokens=10, forced_bos_token_id=tokenizer.eos_token_id)
>>> print(tokenizer.batch_decode(outputs)[0])
<pad></s>
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1635)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.ForcedEOSTokenLogitsProcessor` {#transformers.ForcedEOSTokenLogitsProcessor}

```python
class transformers.ForcedEOSTokenLogitsProcessor(
    max_length: int,
    eos_token_id: int | list[int] | torch.Tensor,
    device: str = 'cpu',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1644)

`max_length`에 도달했을 때 지정한 토큰을 마지막 생성 토큰으로 강제하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다.

**매개변수:**

- **`max_length`** (`int`):

    생성할 시퀀스의 최대 길이입니다.

- **`eos_token_id`** (`Union[int, list[int], torch.Tensor]`):

    *시퀀스 끝* 토큰의 id(하나 또는 여러 개)입니다.

- **`device`** (`str`, *선택*, 기본값 `"cpu"`):

    텐서를 할당할 장치입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM

>>> model = AutoModelForCausalLM.from_pretrained("distilbert/distilgpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilgpt2")

>>> inputs = tokenizer("A sequence: 1, 2, 3", return_tensors="pt")

>>> # By default, it continues generating according to the model's logits
>>> outputs = model.generate(**inputs, max_new_tokens=10)
>>> print(tokenizer.batch_decode(outputs)[0])
A sequence: 1, 2, 3, 4, 5, 6, 7, 8

>>> # `forced_eos_token_id` ensures the generation ends with a EOS token
>>> outputs = model.generate(**inputs, max_new_tokens=10, forced_eos_token_id=tokenizer.eos_token_id)
>>> print(tokenizer.batch_decode(outputs)[0])
A sequence: 1, 2, 3, 4, 5, 6, 7,<|endoftext|>
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1691)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.InfNanRemoveLogitsProcessor` {#transformers.InfNanRemoveLogitsProcessor}

```python
class transformers.InfNanRemoveLogitsProcessor()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1700)

생성 메서드가 실패하지 않도록 모든 `nan` 및 `inf` 값을 제거하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 이 로짓 프로세서는 생성 메서드를 느리게 할 수 있으므로 필요한 경우에만 사용해야 합니다.

이 로짓 프로세서를 사용해야 하는 올바른 플래그 조합이 있어서는 안 되므로 `generate` 예제가 없습니다.

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1710)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.LogitNormalization` {#transformers.LogitNormalization}

```python
class transformers.LogitNormalization()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1823)

로그 소프트맥스를 사용해 점수를 정규화하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 빔 서치 중에는 로짓 프로세서나 워퍼를 적용한 뒤 점수를 정규화하는 것이 중요합니다. 이 라이브러리에서 사용하는 탐색 알고리즘은 이를 수행하지 않지만(이전에만 수행하며 재정규화가 필요할 수 있음), 가설을 비교할 때 점수가 정규화되어 있다고 가정하기 때문입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM
>>> import torch

>>> model = AutoModelForCausalLM.from_pretrained("distilbert/distilgpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilgpt2")

>>> inputs = tokenizer("A sequence: 1, 2, 3", return_tensors="pt")

>>> # By default, the scores are not normalized -- the sum of their exponentials is NOT a normalized probability
>>> # distribution, summing to 1
>>> outputs = model.generate(**inputs, return_dict_in_generate=True, output_scores=True)
>>> print(torch.allclose(torch.sum(torch.exp(outputs.scores[-1])), torch.Tensor((1.000,)), rtol=1e-4))
False

>>> # Normalizing them may have a positive impact on beam methods, or when using the scores on your application
>>> outputs = model.generate(**inputs, renormalize_logits=True, return_dict_in_generate=True, output_scores=True)
>>> print(torch.allclose(torch.sum(torch.exp(outputs.scores[-1])), torch.Tensor((1.000,)), rtol=1e-4))
True
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1855)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.LogitsProcessor` {#transformers.LogitsProcessor}

```python
class transformers.LogitsProcessor()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L49)

생성 중에 적용할 수 있는 모든 로짓 프로세서의 추상 기본 클래스입니다.

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L57)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.LogitsProcessorList` {#transformers.LogitsProcessorList}

```python
class transformers.LogitsProcessorList()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L63)

이 클래스는 이후 `scores` 입력 텐서를 처리할 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor) 리스트를 만드는 데 사용할 수 있습니다. 이 클래스는 list를 상속하고, 각 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)를 입력에 적용하는 특정 *__call__* 메서드를 추가합니다.

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor, **kwargs) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L70)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    로짓 프로세서별 추가 kwargs입니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.MinLengthLogitsProcessor` {#transformers.MinLengthLogitsProcessor}

```python
class transformers.MinLengthLogitsProcessor(
    min_length: int,
    eos_token_id: int | list[int] | torch.Tensor,
    device: str = 'cpu',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L101)

EOS 확률을 0으로 설정해 최소 길이를 강제하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 대부분의 LLM 같은 디코더 전용 모델에서는 길이에 프롬프트가 포함됩니다.

**매개변수:**

- **`min_length`** (`int`):

    이 길이보다 짧으면 `eos_token_id`의 점수를 `-float("Inf")`로 설정하는 최소 길이입니다.

- **`eos_token_id`** (`Union[int, list[int], torch.Tensor]`):

    *시퀀스 끝* 토큰의 id(하나 또는 여러 개)입니다.

- **`device`** (`str`, *선택*, 기본값 `"cpu"`):

    텐서를 할당할 장치입니다.

**예제:**

```python
>>> from transformers import AutoModelForCausalLM, AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("bigscience/bloomz-560m")
>>> model = AutoModelForCausalLM.from_pretrained("bigscience/bloomz-560m")

>>> inputs = tokenizer("A number:", return_tensors="pt")
>>> gen_out = model.generate(**inputs)
>>> print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
A number: one

>>> # setting `min_length` to a value smaller than the uncontrolled output length has no impact
>>> gen_out = model.generate(**inputs, min_length=3)
>>> print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
A number: one

>>> # setting a larger `min_length` will force the model to generate beyond its natural ending point, which is not
>>> # necessarily incorrect
>>> gen_out = model.generate(**inputs, min_length=10)
>>> print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
A number: one thousand, nine hundred and ninety-four
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L155)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.MinNewTokensLengthLogitsProcessor` {#transformers.MinNewTokensLengthLogitsProcessor}

```python
class transformers.MinNewTokensLengthLogitsProcessor(
    prompt_length_to_skip: int,
    min_new_tokens: int,
    eos_token_id: int | list[int] | torch.Tensor,
    device: str = 'cpu',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L164)

EOS(시퀀스 끝) 토큰 확률을 0으로 설정해 새 토큰의 최소 길이를 강제하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. [`MinLengthLogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.MinLengthLogitsProcessor)와 달리 이 프로세서는 프롬프트를 무시합니다.

**매개변수:**

- **`prompt_length_to_skip`** (`int`):

    입력 토큰 길이입니다. `generate`와 함께 사용하면 입력 길이가 자동으로 할당되므로 유효한 인수가 아닙니다.

- **`min_new_tokens`** (`int`):

    이 길이보다 짧으면 `eos_token_id`의 점수를 `-float("Inf")`로 설정하는 최소 *새* 토큰 길이입니다.

- **`eos_token_id`** (`Union[int, list[int], torch.Tensor]`):

    *시퀀스 끝* 토큰의 id(하나 또는 여러 개)입니다.

- **`device`** (`str`, *선택*, 기본값 `"cpu"`):

    텐서를 할당할 장치입니다.

**예제:**

```python
>>> from transformers import AutoModelForCausalLM, AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("bigscience/bloomz-560m")
>>> model = AutoModelForCausalLM.from_pretrained("bigscience/bloomz-560m")

>>> inputs = tokenizer(["A number:"], return_tensors="pt")
>>> gen_out = model.generate(**inputs)
>>> print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
A number: one

>>> # setting `min_new_tokens` will force the model to generate beyond its natural ending point, which is not
>>> # necessarily incorrect
>>> gen_out = model.generate(**inputs, min_new_tokens=2)
>>> print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
A number: one thousand
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L227)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.MinPLogitsWarper` {#transformers.MinPLogitsWarper}

```python
class transformers.MinPLogitsWarper(
    min_p: float,
    filter_value: float = -float('Inf'),
    min_tokens_to_keep: int = 1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L733)

min-p를 수행하는, 즉 가장 가능성이 높은 토큰의 확률로 스케일링한 최소 확률보다 높은 모든 토큰을 유지하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 그 결과 확률이 높은 토큰이 있으면 필터가 더 공격적이 되며, 이는 벗어나지 않아야 하는 확신 있는 출력이라는 신호입니다.

보통 [`TemperatureLogitsWarper`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TemperatureLogitsWarper)와 함께 사용합니다. [`TopPLogitsWarper`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TopPLogitsWarper)와 [`TopKLogitsWarper`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TopKLogitsWarper)의 대안으로 사용합니다.

@menhguin과 @kalomaze(github 핸들)가 만들었습니다. 코드는 [이 외부 PR](https://github.com/oobabooga/text-generation-webui/pull/4449/files)에서 가져와 수정했습니다.

**매개변수:**

- **`min_p`** (`float`):

    최소 토큰 확률로, 가장 가능성이 높은 토큰의 확률로 스케일링됩니다. 0과 1 사이의 값이어야 합니다. 일반적인 값은 0.01-0.2 범위이며, `top_p`를 0.99-0.8 범위로 설정하는 것과 비슷하게 선별적입니다(일반적인 `top_p` 값과 반대로 사용).

- **`filter_value`** (`float`, *선택*, 기본값 -inf):

    필터링된 모든 값은 이 float 값으로 설정됩니다.

- **`min_tokens_to_keep`** (`int`, *선택*, 기본값 1):

    필터링할 수 없는 최소 토큰 수입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, set_seed

>>> set_seed(1)
>>> model = AutoModelForCausalLM.from_pretrained("distilbert/distilgpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilgpt2")

>>> inputs = tokenizer("A sequence: 1, 2", return_tensors="pt")

>>> # With sampling, the output is unexpected -- sometimes too unexpected.
>>> outputs = model.generate(**inputs, do_sample=True)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: 1, 2, 3 | < 4 (left-hand pointer) ;
<BLANKLINE>
<BLANKLINE>

>>> # With `min_p` sampling, the output gets restricted to high-probability tokens.
>>> # Pro tip: In practice, LLMs use `min_p` in the 0.01-0.2 range.
>>> outputs = model.generate(**inputs, do_sample=True, min_p=0.1)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: 1, 2, 3, 4, 5, 6, 7, 8, 9
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L790)


### `transformers.NoBadWordsLogitsProcessor` {#transformers.NoBadWordsLogitsProcessor}

```python
class transformers.NoBadWordsLogitsProcessor(
    bad_words_ids: list[list[int]],
    eos_token_id: int | list[int] | torch.Tensor | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1432)

지정한 시퀀스가 절대 선택되지 않도록 강제하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다.

!!! tip

    생성된 텍스트에 나타나지 않아야 하는 단어의 토큰 id를 얻으려면 토크나이저를 초기화할 때 `add_prefix_space=True`로 설정하고 `tokenizer(bad_words, add_special_tokens=False).input_ids`를 사용하세요. 빠른 토크나이저의 접두사 동작은 `pre tokenizers`에서 오므로 `add_prefix_space` 인수는 일부 느린 토크나이저에서만 지원됩니다. 자세한 내용은 [여기](https://huggingface.co/docs/tokenizers/api/pre-tokenizers)를 참고하세요.


**매개변수:**

- **`bad_words_ids`** (`list[list[int]]`):

    생성이 허용되지 않는 토큰 id 리스트의 리스트입니다.

- **`eos_token_id`** (`Union[int, list[int], torch.Tensor]`, *선택*):

    *시퀀스 끝* 토큰의 id(하나 또는 여러 개)입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM

>>> model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("openai-community/gpt2")
>>> inputs = tokenizer(["In a word, the cake is a"], return_tensors="pt")

>>> output_ids = model.generate(inputs["input_ids"], max_new_tokens=5, pad_token_id=tokenizer.eos_token_id)
>>> print(tokenizer.batch_decode(output_ids, skip_special_tokens=True)[0])
In a word, the cake is a bit of a mess.

>>> # Now let's take the bad words out. Please note that the tokenizer is initialized differently
>>> tokenizer_with_prefix_space = AutoTokenizer.from_pretrained("openai-community/gpt2", add_prefix_space=True)

>>> def get_tokens_as_list(word_list):
...     "Converts a sequence of words into a list of tokens"
...     tokens_list = []
...     for word in word_list:
...         tokenized_word = tokenizer_with_prefix_space([word], add_special_tokens=False).input_ids[0]
...         tokens_list.append(tokenized_word)
...     return tokens_list

>>> bad_words_ids = get_tokens_as_list(word_list=["mess"])
>>> output_ids = model.generate(
...     inputs["input_ids"], max_new_tokens=5, bad_words_ids=bad_words_ids, pad_token_id=tokenizer.eos_token_id
... )
>>> print(tokenizer.batch_decode(output_ids, skip_special_tokens=True)[0])
In a word, the cake is a bit of a surprise.
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1320)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.NoRepeatNGramLogitsProcessor` {#transformers.NoRepeatNGramLogitsProcessor}

```python
class transformers.NoRepeatNGramLogitsProcessor(ngram_size: int)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1102)

N-그램은 텍스트 시퀀스에서 가져온 연속된 "n"개의 단어, 문자 또는 토큰의 묶음입니다. "She runs fast"라는 문장이 있으면 바이그램(n=2)은 ("she", "runs")와 ("runs", "fast")입니다. 텍스트 생성에서 단어 시퀀스의 반복을 피하면 더 다양한 출력을 얻을 수 있습니다. 이 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)는 금지된 토큰의 점수를 음의 무한대로 설정해 n-그램이 반복되지 않도록 강제하며, 이후 점수를 처리할 때 해당 토큰은 고려 대상에서 제외됩니다. 대부분의 LLM 같은 디코더 전용 모델에서는 n-그램을 구할 때 프롬프트도 고려합니다. [Fairseq](https://github.com/pytorch/fairseq/blob/a07cb6f40480928c9e0548b737aadd36ee66ac76/fairseq/sequence_generator.py#L345).

!!! tip

    n-그램 페널티는 신중하게 사용하세요. 예를 들어 뉴욕시에 관한 글에서 2-그램(바이그램)에 페널티를 주면 도시 이름이 전체 텍스트에서 한 번만 나타나는 바람직하지 않은 결과가 나올 수 있습니다. [참고 자료](https://huggingface.co/blog/how-to-generate)


**매개변수:**

- **`ngram_size`** (`int`):

    크기가 `ngram_size`인 모든 n-그램은 한 번만 나타날 수 있습니다.

**예제:**

```py
>>> from transformers import AutoTokenizer, AutoModelForCausalLM

>>> model = AutoModelForCausalLM.from_pretrained("distilbert/distilgpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilgpt2")
>>> inputs = tokenizer(["Today I"], return_tensors="pt")

>>> output = model.generate(**inputs)
>>> print(tokenizer.decode(output[0], skip_special_tokens=True))
Today I'm not sure if I'm going to be able to do it.

>>> # Now let's add ngram size using `no_repeat_ngram_size`. This stops the repetitions ("I'm") in the output.
>>> output = model.generate(**inputs, no_repeat_ngram_size=2)
>>> print(tokenizer.decode(output[0], skip_special_tokens=True))
Today I'm not sure if I can get a better understanding of the nature of this issue
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1150)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.PrefixConstrainedLogitsProcessor` {#transformers.PrefixConstrainedLogitsProcessor}

```python
class transformers.PrefixConstrainedLogitsProcessor(
    prefix_allowed_tokens_fn: Callable[[int, torch.Tensor], list[int]],
    num_beams: int,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1521)

제약 생성을 강제하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)로, 접두사를 조건으로 하는 제약 생성에 유용합니다. 자세한 내용은 [Autoregressive Entity Retrieval](https://huggingface.co/papers/2010.00904)을 참고하세요.

**매개변수:**

- **`prefix_allowed_tokens_fn`** (`Callable[[int, torch.Tensor], list[int]]`):

    이 함수는 각 스텝에서 빔 서치를 허용된 토큰으로만 제한합니다. 이 함수는 `inputs_ids`와 배치 ID `batch_id`라는 두 인수를 받습니다. 이전에 생성된 토큰 `inputs_ids`와 배치 ID `batch_id`를 조건으로 다음 생성 스텝에 허용되는 토큰의 리스트를 반환해야 합니다.

- **`num_beams`** (`int`):

    원래 프롬프트당 확장된 행의 수입니다. 여러 결과를 반환하는 샘플링을 위해 이 프로세서를 직접 생성할 때는 `max(num_beams, num_return_sequences)`를 전달하세요.

**예제:**

```py
>>> from transformers import AutoTokenizer, AutoModelForCausalLM

>>> model = AutoModelForCausalLM.from_pretrained("bigscience/bloomz-560m")
>>> tokenizer = AutoTokenizer.from_pretrained("bigscience/bloomz-560m")

>>> inputs = tokenizer("Alice and Bob", return_tensors="pt")

>>> # By default, it continues generating according to the model's logits
>>> outputs = model.generate(**inputs, max_new_tokens=5)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
Alice and Bob are friends

>>> # We can constrain it with `prefix_allowed_tokens_fn` to force a certain behavior based on a prefix.
>>> # For instance, we can force an entire entity to be generated when its beginning is detected.
>>> entity = tokenizer(" Bob Marley", return_tensors="pt").input_ids[0]  # 3 tokens
>>> def prefix_allowed_tokens_fn(batch_id, input_ids):
...     '''
...     Attempts to generate 'Bob Marley' when 'Bob' is detected.
...     In this case, `batch_id` is not used, but you can set rules for each batch member.
...     '''
...     if input_ids[-1] == entity[0]:
...         return [entity[1].item()]
...     elif input_ids[-2] == entity[0] and input_ids[-1] == entity[1]:
...         return [entity[2].item()]
...     return list(range(tokenizer.vocab_size))  # If no match, allow all tokens

>>> outputs = model.generate(**inputs, max_new_tokens=5, prefix_allowed_tokens_fn=prefix_allowed_tokens_fn)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
Alice and Bob Marley
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1576)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.RepetitionPenaltyLogitsProcessor` {#transformers.RepetitionPenaltyLogitsProcessor}

```python
class transformers.RepetitionPenaltyLogitsProcessor(
    penalty: float,
    prompt_ignore_length: int | torch.Tensor | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L306)

페널티를 통해 이전 토큰의 반복을 방지하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 이 페널티는 토큰당 최대 한 번 적용됩니다. 대부분의 LLM 같은 디코더 전용 모델에서는 기본적으로 고려하는 토큰에 프롬프트가 포함됩니다.

원래 [논문](https://huggingface.co/papers/1909.05858)에서 저자들은 사실에 충실한 생성과 반복 없음 사이에서 좋은 균형을 이루려면 약 1.2의 페널티를 사용할 것을
제안합니다. 반복에 페널티를 주고 줄이려면 1.0보다 큰 `penalty` 값을 사용하며, 값이 클수록 페널티가 강해집니다.
반복에 보상을 주고 장려하려면 0.0과 1.0 사이의 `penalty` 값을 사용하며, 값이 작을수록 보상이 강해집니다.

**매개변수:**

- **`penalty`** (`float`):

    반복 페널티의 매개변수입니다. 1.0은 페널티가 없다는 뜻입니다. 1.0보다 크면 이전에 생성된 토큰에 페널티를 줍니다. 0.0과 1.0 사이이면 이전에 생성된 토큰에 보상을 줍니다.

- **`prompt_ignore_length`** (`int` 또는 `torch.LongTensor`, *선택*):

    무시할 앞부분 토큰의 수로, 선택적으로 배치 요소마다 지정할 수 있습니다.

**예제:**

```py
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, RepetitionPenaltyLogitsProcessor

>>> # Initializing the model and tokenizer for it
>>> model = AutoModelForCausalLM.from_pretrained("distilbert/distilgpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilgpt2")
>>> inputs = tokenizer(["I'm not going to"], return_tensors="pt")

>>> # This shows a normal generate without any specific parameters
>>> summary_ids = model.generate(**inputs)
>>> print(tokenizer.batch_decode(summary_ids, skip_special_tokens=True)[0])
I'm not going to be able to do that. I'm going to be able to do that

>>> # This generates a penalty for repeated tokens
>>> penalized_ids = model.generate(**inputs, repetition_penalty=1.1)
>>> print(tokenizer.batch_decode(penalized_ids, skip_special_tokens=True)[0])
I'm not going to be able to do that. I'll just have to go out and play

>>> # We can also exclude the input prompt by creating an instance of this class
>>> # with a `prompt_ignore_length` and passing it as a custom logit processor
>>> rep_pen_processor = RepetitionPenaltyLogitsProcessor(
...     penalty=1.1,
...     prompt_ignore_length=inputs["input_ids"].shape[-1]
... )
>>> penalized_ids = model.generate(**inputs, logits_processor=[rep_pen_processor])
>>> print(tokenizer.batch_decode(penalized_ids, skip_special_tokens=True)[0])
I'm not going to be able to do that. I'm going to have to go through a lot of things, and
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L374)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.SequenceBiasLogitsProcessor` {#transformers.SequenceBiasLogitsProcessor}

```python
class transformers.SequenceBiasLogitsProcessor(
    sequence_bias: list[list[list[int] | float]],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1242)

시퀀스에 가산 편향을 적용하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 편향은 다음에 생성될 토큰이 시퀀스를 완성할 수 있을 때 시퀀스의 마지막 토큰에 적용됩니다. 따라서 토큰이 둘 이상인 시퀀스에 대한 편향을 최대한 활용하려면, 빔 방식을 사용하고(음의 편향이 있는 부분적으로 완성된 시퀀스를 자연스럽게 우회하기 위해) 편향을 접두사에 적용하는 것(편향이 더 일찍 적용되도록)을 고려하세요.

!!! tip

    토큰 수준에서 단어에 편향을 주는 것은 앞에 공백이 있는 단어에 편향을 주는 것과 다릅니다. 문장 중간의 "foo"에 편향을 주려면 접두사 공백을 추가해 대신 " foo"에 편향을 주는 것이 좋습니다. 그 이유는 NLP 강좌의 토크나이저 섹션을 확인하세요: https://huggingface.co/learn/nlp-course/chapter2/4?fw=pt


**매개변수:**

- **`sequence_bias`** (`list[list[Union[list[int], float]]]`):

    토큰 시퀀스를 편향 항에 매핑하는 리스트의 리스트입니다(예: `[[[10, 45], -2.0], [[64], -7.5]]`). 양의 편향은 시퀀스가 선택될 확률을 높이고 음의 편향은 그 반대입니다. 시퀀스의 길이가 1이면 편향은 항상 적용됩니다. 그렇지 않으면 해당 시퀀스가 곧 완성될 때(이 프로세서를 적용한 뒤의 토큰 선택 단계에서)만 편향이 적용됩니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM

>>> model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2.5-0.5B-Instruct")
>>> tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen2.5-0.5B-Instruct")
>>> inputs = tokenizer(["The full name of Donald is Donald"], return_tensors="pt")

>>> summary_ids = model.generate(inputs["input_ids"], max_new_tokens=4, do_sample=False)
>>> print(tokenizer.batch_decode(summary_ids, skip_special_tokens=True)[0])
The full name of Donald is Donald John Trump Sr.

>>> def get_tokens(word):
...     return tokenizer([word], add_special_tokens=False).input_ids[0]

>>> # IMPORTANT: Remember our tip about adding spaces before words to bias them correctly.
>>> sequence_bias = [[get_tokens("Trump"), -10.0],]  # will fail to apply bias
>>> biased_ids = model.generate(
...     inputs["input_ids"], max_new_tokens=4, do_sample=False, sequence_bias=sequence_bias
... )
>>> print(tokenizer.batch_decode(biased_ids, skip_special_tokens=True)[0])
The full name of Donald is Donald John Trump Sr.

>>> sequence_bias = [[get_tokens(" Trump"), -10.0],]  # will work
>>> biased_ids = model.generate(
...     inputs["input_ids"], max_new_tokens=4, do_sample=False, sequence_bias=sequence_bias
... )
>>> print(tokenizer.batch_decode(biased_ids, skip_special_tokens=True)[0])
The full name of Donald is Donald John Harper. He

>>> # We can also add a positive bias to nudge the model towards specific tokens or continuations. This technique
>>> # is also more effective when paired up with beam search.
>>> sequence_bias = [[get_tokens(" Donald Duck"), 10.0],]
>>> biased_ids = model.generate(
...     inputs["input_ids"], max_new_tokens=4, num_beams=4, do_sample=False, sequence_bias=sequence_bias
... )
>>> print(tokenizer.batch_decode(biased_ids, skip_special_tokens=True)[0])
The full name of Donald is Donald Duck. He is
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1320)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.SuppressTokensAtBeginLogitsProcessor` {#transformers.SuppressTokensAtBeginLogitsProcessor}

```python
class transformers.SuppressTokensAtBeginLogitsProcessor(
    begin_suppress_tokens,
    begin_index,
    device: str = 'cpu',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1860)

[`SuppressTokensAtBeginLogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.SuppressTokensAtBeginLogitsProcessor)는 `generate` 함수가 `begin_index`개의 토큰을 사용해 생성을 시작하는 즉시 토큰 리스트를 억제합니다. 이를 통해 `begin_suppress_tokens`로 정의한 토큰이 시작 부분에서 생성되지 않습니다. 원래 [Whisper](https://huggingface.co/docs/transformers/model_doc/whisper)를 위해 만들어졌습니다.

**예제:**

```python
>>> from transformers import AutoProcessor, WhisperForConditionalGeneration
>>> from datasets import load_dataset

>>> processor = AutoProcessor.from_pretrained("openai/whisper-tiny.en")
>>> model = WhisperForConditionalGeneration.from_pretrained("openai/whisper-tiny.en")
>>> ds = load_dataset("hf-internal-testing/librispeech_asr_dummy", "clean", split="validation")
>>> inputs = processor(ds[0]["audio"]["array"], return_tensors="pt")

>>> # Whisper has `begin_suppress_tokens` set by default (= `[220, 50256]`). 50256 is the EOS token, so this means
>>> # it can't generate and EOS token in the first iteration, but it can in the others.
>>> outputs = model.generate(**inputs, return_dict_in_generate=True, output_scores=True)
>>> print(outputs.scores[0][0, 50256])
tensor(-inf)
>>> print(outputs.scores[-1][0, 50256])  # in other places we can see some probability mass for EOS
tensor(29.9010)

>>> # If we disable `begin_suppress_tokens`, we can generate EOS in the first iteration.
>>> outputs = model.generate(
...     **inputs, return_dict_in_generate=True, output_scores=True, begin_suppress_tokens=None
... )
>>> print(outputs.scores[0][0, 50256])
tensor(11.2027)
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1903)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.SuppressTokensLogitsProcessor` {#transformers.SuppressTokensLogitsProcessor}

```python
class transformers.SuppressTokensLogitsProcessor(suppress_tokens, device: str = 'cpu')
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1913)

이 프로세서는 토큰 리스트를 억제하는 데 사용할 수 있습니다. 프로세서가 토큰의 로그 확률을 `-inf`로 설정해 생성되지 않게 합니다. 원래 [Whisper](https://huggingface.co/docs/transformers/model_doc/whisper)를 위해 만들어졌습니다.

**예제:**

```python
>>> from transformers import AutoProcessor, WhisperForConditionalGeneration
>>> from datasets import load_dataset

>>> processor = AutoProcessor.from_pretrained("openai/whisper-tiny.en")
>>> model = WhisperForConditionalGeneration.from_pretrained("openai/whisper-tiny.en")
>>> ds = load_dataset("hf-internal-testing/librispeech_asr_dummy", "clean", split="validation")
>>> inputs = processor(ds[0]["audio"]["array"], return_tensors="pt")

>>> # Whisper has a long list of suppressed tokens. For instance, in this case, the token 1 is suppressed by default.
>>> outputs = model.generate(**inputs, return_dict_in_generate=True, output_scores=True)
>>> print(outputs.scores[1][0, 1])  # 1 (and not 0) is the first freely generated token
tensor(-inf)

>>> # If we disable `suppress_tokens`, we can generate it.
>>> outputs = model.generate(**inputs, return_dict_in_generate=True, output_scores=True, suppress_tokens=None)
>>> print(outputs.scores[1][0, 1])
tensor(6.0678)
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1946)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.SynthIDTextWatermarkLogitsProcessor` {#transformers.SynthIDTextWatermarkLogitsProcessor}

```python
class transformers.SynthIDTextWatermarkLogitsProcessor(
    ngram_len: int,
    keys: list[int],
    sampling_table_size: int,
    sampling_table_seed: int,
    context_history_size: int,
    device: torch.device,
    skip_first_ngram_calls: bool = False,
    debug_mode: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2614)

텍스트 생성 모델에 워터마킹 기법을 구현하는 로짓 프로세서입니다. 이 클래스를 사용하면 합성 콘텐츠를 탐지하는 데 도움이 되도록 생성된 텍스트에 감지할 수 없는 신호를 삽입하는 방법인 SynthID 텍스트 워터마킹을 쉽게 적용할 수 있습니다. 나중에 검증을 위해 안정적으로 복구할 수 있는 방식으로 텍스트 생성 중 토큰 선택 확률을 미세하게 조작해 작동합니다.

주요 기능:

* **상태 관리:** 토큰 시퀀스를 추적하고 워터마킹 키를 동적으로 생성하기 위해 내부 상태를 유지합니다.

* **키 생성:** 토큰 시퀀스와 워터마킹 매개변수를 바탕으로 해시를 계산해 위치마다 고유한 키를 만듭니다.

* **G-값 샘플링:** 미리 계산된 샘플링 테이블을 사용해 생성된 키를 바탕으로 워터마킹 값(g-값)을 샘플링합니다.

* **점수 조정:** 계산된 g-값을 적용해 생성 중 토큰 확률을 수정하고 워터마크를 삽입합니다.

* **컨텍스트 반복 처리:** 반복되는 컨텍스트에서 토큰에 워터마크를 넣지 않는 로직을 포함해 자연스러움을 유지합니다.

* **EOS 토큰 마스킹:** 문장 끝 토큰을 마스킹해 워터마킹 계산에 포함되지 않게 하는 기능을 지원합니다.

* **유틸리티 함수:** g-값을 직접 계산하고, 컨텍스트 반복을 확인하고, EOS 토큰 마스크를 만들고, 기대되는 평균 g-값을 추정하는 함수를 제공합니다.

자세한 내용은 논문 url을 참고하세요: https://www.nature.com/articles/s41586-024-08025-4

**매개변수:**

- **`ngram_len`** (`int`):

    N-그램 길이입니다.

- **`keys`** (`list[int]`):

    워터마킹 키의 시퀀스로, 깊이마다 하나입니다.

- **`sampling_table_size`** (`int`):

    샘플링 테이블의 크기입니다.

- **`sampling_table_seed`** (`int`):

    샘플링 테이블을 생성할 무작위 시드입니다.

- **`context_history_size`** (`int`):

    이미 본 컨텍스트를 추적하는 텐서의 크기입니다.

- **`device`** (`torch.device`):

    사용할 장치입니다.

- **`skip_first_ngram_calls`** (`bool`, *선택*, 기본값 `False`):

    첫 번째 n-그램 호출을 건너뛸지 여부입니다.

- **`debug_mode`** (`bool`, *선택*, 기본값 `False`):

    워터마킹 수정을 적용하기 전에 로짓을 균일한 값으로 수정합니다. 구현을 테스트하기 위한 것입니다.

**예제:**

```python
>>> from transformers import AutoModelForCausalLM, AutoTokenizer, SynthIDTextWatermarkingConfig

>>> tokenizer = AutoTokenizer.from_pretrained('google/gemma-2-2b', padding_side="left")
>>> model = AutoModelForCausalLM.from_pretrained('google/gemma-2-2b')

>>> # SynthID Text configuration
>>> watermarking_config = SynthIDTextWatermarkingConfig(
...     keys=[654, 400, 836, 123, 340, 443, 597, 160, 57],
...     ngram_len=5,
... )

>>> # Generation with watermarking
>>> tokenized_prompts = tokenizer(["Once upon a time, "], return_tensors="pt", padding=True)
>>> output_sequences = model.generate(
...     **tokenized_prompts, watermarking_config=watermarking_config, do_sample=True, max_new_tokens=10
... )
>>> watermarked_text = tokenizer.batch_decode(output_sequences, skip_special_tokens=True)
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2753)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.TemperatureLogitsWarper` {#transformers.TemperatureLogitsWarper}

```python
class transformers.TemperatureLogitsWarper(temperature: float)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L238)

temperature(출력 확률 분포의 지수 스케일링)를 위한 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)로, 사실상 예측된 토큰의 무작위성을 제어할 수 있다는 뜻입니다. 보통 [`TopPLogitsWarper`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TopPLogitsWarper) 및 [`TopKLogitsWarper`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TopKLogitsWarper)와 함께 사용합니다.

!!! tip

    `generate` 인수에 `do_sample=True`를 포함하세요. 그렇지 않으면 temperature 값이 아무런 효과가 없습니다.


**매개변수:**

- **`temperature`** (`float`):

    로짓 분포를 조절하는 데 사용하는 양의 float 값입니다. `1`보다 작은 값은 무작위성을 줄이며(그 반대도 마찬가지), `0`은 모든 확률 질량을 가장 가능성이 높은 토큰으로 옮기는 것과 같습니다.

**예제:**

```python
>>> import torch
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, set_seed

>>> set_seed(0)  # for reproducibility

>>> tokenizer = AutoTokenizer.from_pretrained("openai-community/gpt2")
>>> model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
>>> model.config.pad_token_id = model.config.eos_token_id
>>> inputs = tokenizer(["Hugging Face Company is"], return_tensors="pt")

>>> # With temperature=1.0, the default, we consistently get random outputs due to random sampling.
>>> generate_kwargs = {"max_new_tokens": 10, "do_sample": True, "temperature": 1.0, "num_return_sequences": 2}
>>> outputs = model.generate(**inputs, **generate_kwargs)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True))
['Hugging Face Company is one of these companies that is going to take a',
"Hugging Face Company is a brand created by Brian A. O'Neil"]

>>> # However, with temperature close to 0, it approximates greedy decoding strategies (invariant)
>>> generate_kwargs["temperature"] = 0.0001
>>> outputs = model.generate(**inputs, **generate_kwargs)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True))
['Hugging Face Company is a company that has been around for over 20 years',
'Hugging Face Company is a company that has been around for over 20 years']
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L301)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.TopHLogitsWarper` {#transformers.TopHLogitsWarper}

```python
class transformers.TopHLogitsWarper(top_h: float, filter_value: float = -float('Inf'))
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L627)

Top-H 샘플링을 구현하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. Top-H 샘플링은 엔트로피와 누적 확률 제약을 바탕으로 확률이 높은 토큰의 부분 집합을 적응적으로 선택하는 디코딩 방법입니다.

이 방법은 선택된 분포의 엔트로피 차이를 분석해 유지할 토큰 수를 동적으로 결정함으로써 탐색과 활용의 균형을 맞춥니다. 생성된 텍스트가 다양성과 일관성을 모두 유지하게 합니다.

참고 문헌: 자세한 내용은 *Top-H Decoding: Adapting the Creativity and Coherence with Bounded Entropy in Text Generation*(NeurIPS 2025)을 참고하세요: https://arxiv.org/abs/2509.02510

**매개변수:**

- **`top_h`** (`float`):

    엔트로피 기반 임곗값(`tau`)의 스케일링 계수입니다. `(0, 1]` 범위여야 합니다.

- **`filter_value`** (`float`, *선택*, 기본값 -inf):

    필터링된 모든 값은 이 float 값으로 설정됩니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM

>>> model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.1-8B")
>>> tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B")

>>> inputs = tokenizer("A sequence: 1, 2", return_tensors="pt")

>>> outputs = model.generate(**inputs, do_sample=True, top_h=0.4)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: 1, 2, 3, 4, 5, 6, 7, 8, 9
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L678)

Top-H 샘플링으로 로짓을 필터링합니다.

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    입력 토큰 ID입니다.

- **`scores`** (형상이 `(batch_size, vocab_size)`인 `torch.Tensor`):

    모델의 원시 로짓입니다.

**반환값:** 형상이 `(batch_size, vocab_size)`인 `torch.Tensor`

유효하지 않은 토큰이 `-inf`로 마스킹된, 처리된 로짓.


### `transformers.TopKLogitsWarper` {#transformers.TopKLogitsWarper}

```python
class transformers.TopKLogitsWarper(
    top_k: int,
    filter_value: float = -float('Inf'),
    min_tokens_to_keep: int = 1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L571)

top-k를 수행하는, 즉 확률이 가장 높은 k개의 요소로 제한하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 보통 [`TemperatureLogitsWarper`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TemperatureLogitsWarper) 및 [`TopPLogitsWarper`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TopPLogitsWarper)와 함께 사용합니다.

**매개변수:**

- **`top_k`** (`int`):

    top-k 필터링을 위해 유지할 가장 확률이 높은 어휘 토큰의 수입니다.

- **`filter_value`** (`float`, *선택*, 기본값 -inf):

    필터링된 모든 값은 이 float 값으로 설정됩니다.

- **`min_tokens_to_keep`** (`int`, *선택*, 기본값 1):

    필터링할 수 없는 최소 토큰 수입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, set_seed

>>> set_seed(1)
>>> model = AutoModelForCausalLM.from_pretrained("distilbert/distilgpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilgpt2")

>>> inputs = tokenizer("A sequence: A, B, C, D", return_tensors="pt")

>>> # With sampling, the output is unexpected -- sometimes too unexpected.
>>> outputs = model.generate(**inputs, do_sample=True)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: A, B, C, D, E — S — O, P — R

>>> # With `top_k` sampling, the output gets restricted the k most likely tokens.
>>> # Pro tip: In practice, LLMs use `top_k` in the 5-50 range.
>>> outputs = model.generate(**inputs, do_sample=True, top_k=2)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: A, B, C, D, E, F, G, H, I
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L619)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.TopPLogitsWarper` {#transformers.TopPLogitsWarper}

```python
class transformers.TopPLogitsWarper(
    top_p: float,
    filter_value: float = -float('Inf'),
    min_tokens_to_keep: int = 1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L502)

top-p를 수행하는, 즉 합이 prob_cut_off <= prob_cut_off인 상위 토큰으로 제한하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 보통 [`TemperatureLogitsWarper`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TemperatureLogitsWarper) 및 [`TopKLogitsWarper`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.TopKLogitsWarper)와 함께 사용합니다.

**매개변수:**

- **`top_p`** (`float`):

    1보다 작게 설정하면, 확률의 합이 `top_p` 이상이 되는 가장 확률이 높은 토큰의 최소 집합만 생성에 유지합니다.

- **`filter_value`** (`float`, *선택*, 기본값 -inf):

    필터링된 모든 값은 이 float 값으로 설정됩니다.

- **`min_tokens_to_keep`** (`int`, *선택*, 기본값 1):

    필터링할 수 없는 최소 토큰 수입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, set_seed

>>> set_seed(1)
>>> model = AutoModelForCausalLM.from_pretrained("distilbert/distilgpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilgpt2")

>>> inputs = tokenizer("A sequence: 1, 2", return_tensors="pt")

>>> # With sampling, the output is unexpected -- sometimes too unexpected.
>>> outputs = model.generate(**inputs, do_sample=True)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: 1, 2, 3 | < 4 (left-hand pointer) ;
<BLANKLINE>
<BLANKLINE>

>>> # With `top_p` sampling, the output gets restricted to high-probability tokens.
>>> # Pro tip: In practice, LLMs use `top_p` in the 0.9-0.95 range.
>>> outputs = model.generate(**inputs, do_sample=True, top_p=0.1)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
A sequence: 1, 2, 3, 4, 5, 6, 7, 8, 9
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L556)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.TypicalLogitsWarper` {#transformers.TypicalLogitsWarper}

```python
class transformers.TypicalLogitsWarper(
    mass: float = 0.9,
    filter_value: float = -float('Inf'),
    min_tokens_to_keep: int = 1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L809)

전형적 디코딩을 수행하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 인간이 언어를 사용하는 방식에서 영감을 받아, 로그 확률이 토큰 확률 분포의 엔트로피에 가까운 토큰을 우선합니다. 이 과정에서 가장 가능성이 높은 토큰이 버려질 수 있다는 뜻입니다.

자세한 내용은 [Typical Decoding for Natural Language Generation](https://huggingface.co/papers/2202.00666)을 참고하세요.

**매개변수:**

- **`mass`** (`float`, *선택*, 기본값 0.9):

    0과 1 사이(양 끝 포함)의 typical_p 값으로, 기본값은 0.9입니다.

- **`filter_value`** (`float`, *선택*, 기본값 -inf):

    필터링된 모든 값은 이 float 값으로 설정됩니다.

- **`min_tokens_to_keep`** (`int`, *선택*, 기본값 1):

    필터링할 수 없는 최소 토큰 수입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, set_seed

>>> model = AutoModelForCausalLM.from_pretrained("bigscience/bloomz-560m")
>>> tokenizer = AutoTokenizer.from_pretrained("bigscience/bloomz-560m")

>>> inputs = tokenizer("1, 2, 3", return_tensors="pt")

>>> # We can see that greedy decoding produces a sequence of numbers
>>> outputs = model.generate(**inputs)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
1, 2, 3, 4, 5, 6, 7, 8, 9, 10,

>>> # For this particular seed, we can see that sampling produces nearly the same low-information (= low entropy)
>>> # sequence
>>> set_seed(18)
>>> outputs = model.generate(**inputs, do_sample=True)
>>> print(tokenizer.batch_decode(outputs, skip_special_tokens=True)[0])
1, 2, 3, 4, 5, 6, 7, 8, 9 and 10

>>> # With `typical_p` set, the most obvious sequence is no longer produced, which may be good for your problem
>>> set_seed(18)
>>> outputs = model.generate(
...     **inputs, do_sample=True, typical_p=0.1, return_dict_in_generate=True, output_scores=True
... )
>>> print(tokenizer.batch_decode(outputs.sequences, skip_special_tokens=True)[0])
1, 2, 3 and 5

>>> # We can see that the token corresponding to "4" (token 934) in the second position, the most likely token
>>> # as seen with greedy decoding, was entirely blocked out
>>> print(outputs.scores[1][0, 934])
tensor(-inf)
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L874)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.UnbatchedClassifierFreeGuidanceLogitsProcessor` {#transformers.UnbatchedClassifierFreeGuidanceLogitsProcessor}

```python
class transformers.UnbatchedClassifierFreeGuidanceLogitsProcessor(
    guidance_scale: float,
    model,
    unconditional_ids: torch.LongTensor | None = None,
    unconditional_attention_mask: torch.LongTensor | None = None,
    use_cache: bool = True,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2276)

분류기 없는 가이던스(CFG)를 위한 로짓 프로세서입니다. 이 프로세서는 `guidance_scale`을 매개변수로 하여 프롬프트 조건부 로짓과 프롬프트 무조건부(또는 네거티브) 로짓의 점수에 대한 가중 평균을 계산합니다. 무조건부 점수는 `unconditional_ids` 분기로 `model`에 프롬프트를 제공해 내부적으로 계산합니다.

자세한 내용은 [논문](https://huggingface.co/papers/2306.17806)을 참고하세요.

**매개변수:**

- **`guidance_scale`** (`float`):

    분류기 없는 가이던스(CFG)의 가이던스 스케일입니다. CFG는 `guidance_scale != 1`로 설정하면 활성화됩니다. 가이던스 스케일이 높을수록 모델이 입력 프롬프트와 더 밀접하게 연결된 샘플을 생성하도록 유도하지만, 대개 품질이 떨어집니다. 1보다 작은 값은 반대 효과를 내며, negative_prompt_ids로 제공한 네거티브 프롬프트가 있으면 포지티브 프롬프트처럼 작용하게 합니다.

- **`model`** (`PreTrainedModel`):

    무조건부 점수를 계산하는 모델입니다. 조건부 점수를 계산하는 모델과 같다고 가정합니다. 두 모델은 같은 토크나이저를 사용해야 합니다.

- **`unconditional_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`, *선택*):

    무조건부 분기에 대한, 어휘에서 입력 시퀀스 토큰의 인덱스입니다. 설정하지 않으면 프롬프트의 마지막 토큰이 기본값입니다.

- **`unconditional_attention_mask`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`, *선택*):

    unconditional_ids의 어텐션 마스크입니다.

- **`use_cache`** (`bool`, *선택*, 기본값 `True`):

    네거티브 프롬프트 순전파 중에 키/값을 캐시할지 여부입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM

>>> model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("openai-community/gpt2")
>>> inputs = tokenizer(["Today, a dragon flew over Paris, France,"], return_tensors="pt")
>>> out = model.generate(inputs["input_ids"], guidance_scale=1.5)
>>> tokenizer.batch_decode(out, skip_special_tokens=True)[0]
'Today, a dragon flew over Paris, France, killing at least 50 people and injuring more than 100'

>>> # with a negative prompt
>>> neg_inputs = tokenizer(["A very happy event happened,"], return_tensors="pt")
>>> out = model.generate(inputs["input_ids"], guidance_scale=2, negative_prompt_ids=neg_inputs["input_ids"])
>>> tokenizer.batch_decode(out, skip_special_tokens=True)[0]
'Today, a dragon flew over Paris, France, killing at least 130 people. French media reported that'

>>> # with a positive prompt
>>> neg_inputs = tokenizer(["A very happy event happened,"], return_tensors="pt")
>>> out = model.generate(inputs["input_ids"], guidance_scale=0, negative_prompt_ids=neg_inputs["input_ids"])
>>> tokenizer.batch_decode(out, skip_special_tokens=True)[0]
"Today, a dragon flew over Paris, France, and I'm very happy to be here. I"
```

[]()

#### `__call__`

```python
__call__(input_ids, scores)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2382)


### `transformers.WhisperTimeStampLogitsProcessor` {#transformers.WhisperTimeStampLogitsProcessor}

```python
class transformers.WhisperTimeStampLogitsProcessor(
    generate_config: 'GenerationConfig',
    begin_index: int,
    _detect_timestamp_from_logprob: bool | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L1953)

전사에서 타임스탬프를 생성하기 위해 로짓을 수정하는 [`LogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.LogitsProcessor)입니다. 입력 토큰이 특정 임곗값에 있으면 프로세서가 점수를 음의 무한대로 설정합니다. 프로세서는 짝을 이루는 패턴을 깨뜨릴 로짓을 마스킹해 타임스탬프 토큰이 쌍으로 나타나게 합니다. 생성된 타임스탬프의 일관성과 구조를 유지하기 위한 것입니다. 또한 타임스탬프 토큰 중 하나를 샘플링할 예측 확률이 개별 비타임스탬프 토큰보다 크면 해당 비타임스탬프 로짓을 음의 무한대로 설정합니다. 이는 다른 가능한 토큰보다 타임스탬프가 생성되도록 하기 위한 것입니다.

자세한 내용은 [논문](https://huggingface.co/papers/2212.04356)을 참고하세요.

**매개변수:**

- **`generate_config`** (`GenerateConfig`):

    출력을 생성하는 데 사용한 생성 설정입니다. 다음 매개변수가 필요합니다. eos_token_id (`int`, *선택*, 기본값 50257): *시퀀스 끝* 토큰의 id입니다. no_timestamps_token_id (`int`, *선택*, 기본값 50363): `"<|notimestamps|>"` 토큰의 id입니다. max_initial_timestamp_index (`int`, *선택*, 기본값 1): 초기 타임스탬프의 최댓값을 설정하는 데 사용합니다. 모델이 너무 먼 미래의 타임스탬프를 예측하지 않게 하는 데 사용합니다.

- **`begin_index`** (`int`):

    모델이 생성하는 첫 번째 토큰의 토큰 인덱스입니다.

- **`_detect_timestamp_from_logprob`** (`bool`, *선택*):

    모든 타임스탬프에 대한 로그 확률에서 타임스탬프를 예측할 수 있는지 여부입니다.

**예제:**

```python
>>> import torch
>>> from transformers import AutoProcessor, WhisperForConditionalGeneration, GenerationConfig
>>> from datasets import load_dataset

>>> processor = AutoProcessor.from_pretrained("openai/whisper-tiny.en")
>>> model = WhisperForConditionalGeneration.from_pretrained("openai/whisper-tiny.en")
>>> ds = load_dataset("hf-internal-testing/librispeech_asr_dummy", "clean", split="validation")
>>> inputs = processor(ds[3]["audio"]["array"], return_tensors="pt")
>>> input_features = inputs.input_features

>>> #Displaying timestamps
>>> generated_ids = model.generate(inputs=input_features, return_timestamps=True)
>>> transcription = processor.batch_decode(generated_ids, decode_with_timestamps=True)[0]
>>> print("Transcription:", transcription)
Transcription: <|startoftranscript|><|0.00|> He has grave doubts whether Sir Frederick Layton's work is really Greek after all, and can<|6.44|><|6.44|> discover in it but little of rocky Ithaca.<|9.44|><|endoftext|>

>>> #No timestamps & change EOS:
>>> #This allows the user to select a specific token to terminate the sequence on, in this case it's the word "can"(460)
>>> model.generation_config.eos_token_id = 460
>>> generated_ids = model.generate(inputs=input_features,return_timestamps=False)
>>> transcription = processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
>>> print("Transcription:", transcription)
Transcription:  He has grave doubts whether Sir Frederick Layton's work is really Greek after all and can
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2044)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


### `transformers.WatermarkLogitsProcessor` {#transformers.WatermarkLogitsProcessor}

```python
class transformers.WatermarkLogitsProcessor(
    vocab_size,
    device,
    greenlist_ratio: float = 0.25,
    bias: float = 2.0,
    hashing_key: int = 15485863,
    seeding_scheme: str = 'lefthash',
    context_width: int = 1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2441)

생성된 텍스트에 워터마크를 넣는 로짓 프로세서입니다. 이 프로세서는 다음 토큰을 생성하기 전에 무작위화된 "녹색" 토큰 집합에 작은 편향을 추가해 모델 출력 점수를 수정합니다. "녹색" 토큰 선택 과정은 사용하는 `seeding_scheme`에 따라 달라집니다. 코드는 [원본 저장소](https://github.com/jwkirchenbauer/lm-watermarking/tree/main)를 바탕으로 합니다.

이 `LogitsProcessor`가 생성한 텍스트는 `WatermarkDetector`로 탐지할 수 있습니다. 자세한 내용은 [`__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.WatermarkDetector.__call__)을 참고하세요.

자세한 내용은 [논문](https://huggingface.co/papers/2306.04634)을 참고하세요.

**매개변수:**

- **`vocab_size`** (`int`):

    모델 토크나이저의 vocab_size입니다. "녹색" 토큰 비율을 계산하는 데 사용합니다.

- **`device`** (`str`):

    모델이 할당된 장치입니다.

- **`greenlist_ratio`** (`float`, *선택*, *선택*, 기본값 0.25):

    어휘 크기에 대한 사용된 "녹색" 토큰의 비율입니다. 기본값은 0.25입니다.

- **`bias`** (`float`, *선택*, *선택*, 기본값 2.0):

    선택된 "녹색" 토큰의 로짓에 추가되는 편향입니다. 텍스트 생성 품질이 떨어지면 `bias`를 낮추는 것을 고려하세요. 권장값은 [0.5, 2.0] 범위입니다. 기본값은 2.0입니다.

- **`hashing_key`** (`int`, *선택*, *선택*, 기본값 15485863):

    해싱에 사용하는 키입니다. 이 워터마크를 배포하는 경우 다른 비공개 키를 사용하는 것을 권장합니다. 기본값은 15485863(백만 번째 소수)입니다.

- **`seeding_scheme`** (`str`, *선택*, *선택*, 기본값 `"lefthash"`):

    "녹색" 토큰을 선택하는 데 사용하는 시딩 방식입니다. 다음 값을 받습니다.

    - "lefthash"(기본값): "녹색" 토큰 선택이 마지막 토큰에 따라 달라집니다(논문의 알고리즘 2)
    - "selfhash": "녹색" 토큰 선택이 현재 토큰 자체에 따라 달라집니다(논문의 알고리즘 3)
          이 방식의 단점은 가능한 모든 다음 토큰을 고려하므로 "lefthash"보다 느릴 수 있다는 것입니다.
        시딩에 사용할 이전 토큰의 컨텍스트 길이입니다. 컨텍스트 길이가 길수록 워터마킹이 더 견고해집니다.

- **`context_width`** (`int`, *선택*, 기본값 1):

    시드를 설정할 때 사용할 이전 토큰의 수입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, WatermarkingConfig

>>> model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
>>> tokenizer = AutoTokenizer.from_pretrained("openai-community/gpt2")
>>> inputs = tokenizer(["Alice and Bob are"], return_tensors="pt")

>>> # normal generation
>>> out = model.generate(inputs["input_ids"], max_length=20, do_sample=False)
>>> tokenizer.batch_decode(out, skip_special_tokens=True)[0]
'Alice and Bob are both in the same room.\n\n"I\'m not sure if you\'re'

>>> # watermarked generation
>>> watermarking_config = WatermarkingConfig(bias=2.5, context_width=2, seeding_scheme="selfhash")
>>> out = model.generate(inputs["input_ids"], watermarking_config=watermarking_config, max_length=20, do_sample=False)
>>> tokenizer.batch_decode(out, skip_special_tokens=True)[0]
'Alice and Bob are both still alive and well and the story is pretty much a one-hour adventure'

>>> # to detect watermarked text use the WatermarkDetector class
>>> from transformers import WatermarkDetector
>>> detector = WatermarkDetector(model_config=model.config, device="cpu", watermarking_config= watermarking_config)
>>> detection_preds = detector(out)
>>> detection_preds
array([ True])
```

[]()

#### `__call__`

```python
__call__(input_ids: torch.LongTensor, scores: torch.Tensor) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/logits_process.py#L2564)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다. [입력 ID란 무엇인가요?](../glossary.md#input-ids)

- **`scores`** (형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`):

    언어 모델링 헤드의 예측 점수입니다. 빔 서치를 사용하지 않을 때는 각 어휘의 로짓이고, 빔 서치를 사용할 때는 각 어휘 토큰의 로그 소프트맥스일 수 있습니다.

**반환값:** 형상이 `(batch_size, config.vocab_size)`인 `torch.Tensor`

처리된 예측 점수.


## StoppingCriteria

[`StoppingCriteria`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.StoppingCriteria)는 (EOS 토큰 이외에) 생성을 중지할 시점을 변경하는 데 사용할 수 있습니다. PyTorch 구현에서만 사용할 수 있습니다.


### `transformers.StoppingCriteria` {#transformers.StoppingCriteria}

```python
class transformers.StoppingCriteria()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L48)

생성 중에 적용할 수 있는 모든 중지 기준의 추상 기본 클래스입니다.

중지 기준이 `scores` 입력에 의존하면 `generate`에 `return_dict_in_generate=True, output_scores=True`를 전달하세요.

[]()

#### `__call__`

```python
__call__(
    input_ids: torch.LongTensor,
    scores: tuple[torch.Tensor] | None,
    **kwargs,
) -> torch.BoolTensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L56)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다.

    인덱스는 [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)를 사용해 얻을 수 있습니다. 자세한 내용은 [`PreTrainedTokenizer.encode`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.encode)와 [`PreTrainedTokenizer.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.__call__)을 참고하세요.

    [입력 ID란?](../glossary.md#input-ids)

- **`scores`** (`tuple(torch.Tensor)`):

    언어 모델링 헤드의 예측 점수로, 생성 스텝마다 텐서 하나가 있는 튜플이며 각 텐서의 형상은 `(batch_size, config.vocab_size)`입니다. SoftMax 이전 각 어휘 토큰의 점수이거나 SoftMax 이후 각 어휘 토큰의 점수일 수 있습니다. 이 중지 기준이 `scores` 입력에 의존하면 `generate`에 `return_dict_in_generate=True, output_scores=True`를 전달하세요. 그렇지 않으면 `None`이 전달됩니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    중지 기준별 추가 kwargs입니다.

**반환값:** `torch.BoolTensor`. (형상이 `(batch_size, 1)`인 `torch.BoolTensor`)

`True`는 특정 행의 생성을 중지한다는 뜻입니다. `False`는 계속해야 한다는 뜻입니다.


### `transformers.StoppingCriteriaList` {#transformers.StoppingCriteriaList}

```python
class transformers.StoppingCriteriaList()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L617)

[]()

#### `__call__`

```python
__call__(
    input_ids: torch.LongTensor,
    scores: tuple[torch.Tensor] | None,
    **kwargs,
) -> torch.BoolTensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L619)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다.

    인덱스는 [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)를 사용해 얻을 수 있습니다. 자세한 내용은 [`PreTrainedTokenizer.encode`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.encode)와 [`PreTrainedTokenizer.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.__call__)을 참고하세요.

    [입력 ID란?](../glossary.md#input-ids)

- **`scores`** (`tuple(torch.Tensor)`):

    언어 모델링 헤드의 예측 점수로, 생성 스텝마다 텐서 하나가 있는 튜플이며 각 텐서의 형상은 `(batch_size, config.vocab_size)`입니다. SoftMax 이전 각 어휘 토큰의 점수이거나 SoftMax 이후 각 어휘 토큰의 점수일 수 있습니다. 이 중지 기준이 `scores` 입력에 의존하면 `generate`에 `return_dict_in_generate=True, output_scores=True`를 전달하세요. 그렇지 않으면 `None`이 전달됩니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    중지 기준별 추가 kwargs입니다.

**반환값:** `torch.BoolTensor`. (형상이 `(batch_size, 1)`인 `torch.BoolTensor`)

`True`는 특정 행의 생성을 중지한다는 뜻입니다. `False`는 계속해야 한다는 뜻입니다.


### `transformers.MaxLengthCriteria` {#transformers.MaxLengthCriteria}

```python
class transformers.MaxLengthCriteria(
    max_length: int,
    max_position_embeddings: int | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L60)

이 클래스는 생성된 전체 토큰 수가 `max_length`를 초과할 때 생성을 중지하는 데 사용할 수 있습니다. 디코더 전용 유형의 트랜스포머에서는 초기 프롬프트 토큰이 포함된다는 점에 유의하세요.

**매개변수:**

- **`max_length`** (`int`):

    출력 시퀀스가 가질 수 있는 최대 길이(토큰 수)입니다.

- **`max_position_embeddings`** (`int`, *선택*):

    모델의 `config.max_position_embeddings` 어트리뷰트로 정의한 최대 모델 길이입니다.

[]()

#### `__call__`

```python
__call__(
    input_ids: torch.LongTensor,
    scores: tuple[torch.Tensor] | None,
    **kwargs,
) -> torch.BoolTensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L77)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다.

    인덱스는 [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)를 사용해 얻을 수 있습니다. 자세한 내용은 [`PreTrainedTokenizer.encode`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.encode)와 [`PreTrainedTokenizer.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.__call__)을 참고하세요.

    [입력 ID란?](../glossary.md#input-ids)

- **`scores`** (`tuple(torch.Tensor)`):

    언어 모델링 헤드의 예측 점수로, 생성 스텝마다 텐서 하나가 있는 튜플이며 각 텐서의 형상은 `(batch_size, config.vocab_size)`입니다. SoftMax 이전 각 어휘 토큰의 점수이거나 SoftMax 이후 각 어휘 토큰의 점수일 수 있습니다. 이 중지 기준이 `scores` 입력에 의존하면 `generate`에 `return_dict_in_generate=True, output_scores=True`를 전달하세요. 그렇지 않으면 `None`이 전달됩니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    중지 기준별 추가 kwargs입니다.

**반환값:** `torch.BoolTensor`. (형상이 `(batch_size, 1)`인 `torch.BoolTensor`)

`True`는 특정 행의 생성을 중지한다는 뜻입니다. `False`는 계속해야 한다는 뜻입니다.


### `transformers.MaxTimeCriteria` {#transformers.MaxTimeCriteria}

```python
class transformers.MaxTimeCriteria(
    max_time: float,
    initial_timestamp: float | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L89)

이 클래스는 전체 생성이 일정 시간을 초과할 때 생성을 중지하는 데 사용할 수 있습니다. 기본적으로 이 함수를 초기화할 때부터 시간을 측정합니다. `initial_timestamp`를 전달해 이를 재정의할 수 있습니다.

**매개변수:**

- **`max_time`** (`float`):

    생성에 허용되는 최대 시간(초)입니다.

- **`initial_timestamp`** (`float`, *선택*, 기본값 `time.time()`):

    생성 허용 시간의 시작 시점입니다.

[]()

#### `__call__`

```python
__call__(
    input_ids: torch.LongTensor,
    scores: tuple[torch.Tensor] | None,
    **kwargs,
) -> torch.BoolTensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L107)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다.

    인덱스는 [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)를 사용해 얻을 수 있습니다. 자세한 내용은 [`PreTrainedTokenizer.encode`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.encode)와 [`PreTrainedTokenizer.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.__call__)을 참고하세요.

    [입력 ID란?](../glossary.md#input-ids)

- **`scores`** (`tuple(torch.Tensor)`):

    언어 모델링 헤드의 예측 점수로, 생성 스텝마다 텐서 하나가 있는 튜플이며 각 텐서의 형상은 `(batch_size, config.vocab_size)`입니다. SoftMax 이전 각 어휘 토큰의 점수이거나 SoftMax 이후 각 어휘 토큰의 점수일 수 있습니다. 이 중지 기준이 `scores` 입력에 의존하면 `generate`에 `return_dict_in_generate=True, output_scores=True`를 전달하세요. 그렇지 않으면 `None`이 전달됩니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    중지 기준별 추가 kwargs입니다.

**반환값:** `torch.BoolTensor`. (형상이 `(batch_size, 1)`인 `torch.BoolTensor`)

`True`는 특정 행의 생성을 중지한다는 뜻입니다. `False`는 계속해야 한다는 뜻입니다.


### `transformers.StopStringCriteria` {#transformers.StopStringCriteria}

```python
class transformers.StopStringCriteria(
    tokenizer: PreTrainedTokenizerBase,
    stop_strings: str | list[str],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L112)

이 클래스는 특정 문자열 시퀀스가 생성될 때 생성을 중지하는 데 사용할 수 있습니다. 토크나이저 어휘와 함께 문자열을 전처리해 토큰이 중지 문자열을 유효하게 완성할 수 있는 위치를 찾습니다.

중지 문자열 중 하나를 완성하는 토큰이 생성되는 즉시 생성을 중지합니다. 디코딩된 출력에 중지 문자열이 있는 모든 경우를 잡아내야 하므로, 한쪽 또는 양쪽 끝에 "돌출부"가 있는 경우도 잡아야 합니다. 더 구체적으로, 중지 문자열 "stop"의 경우 다음 토큰 시퀀스는 모두 일치를 유발합니다.

- ["st", "op"]
- ["stop"]
- ["st", "opera"]
- ["sto", "pper"]
- ["las", "topper"]
- ["s", "to", "pped"]

일치는 중지 문자열이 생성된 시퀀스의 끝에 있을 때만 발생합니다. 즉 다음 시퀀스는 일치를 유발하지 않습니다.

- ["stop", "at"]
- ["st", "op", "at"]
- ["st", "opera", "tion"]

이들이 일치하지 않는 이유는 중지 문자열이 마지막 토큰과 겹치지 않기 때문입니다. 중지 문자열을 망가뜨리지 않고 시퀀스 끝에서 토큰을 하나 이상 제거할 수 있으면 이 기준은 해당 중지 문자열과 일치하지 않습니다. 이는 의도된 것입니다. 이 확인은 토큰이 생성될 때마다 실행되므로 유효한 중지 문자열이 생성되면 놓칠 수 없지만, 과거 input_ids 어딘가에 중지 문자열이 있다는 이유만으로 생성을 멈추고 싶지는 않습니다.

그렇다면 매칭은 실제로 어떻게 수행될까요? 매칭 과정 전체를 Torch나 XLA로 컴파일할 수 있게 하려고 상당히 복잡한 방식으로 수행합니다. 즉 표준 문자열 메서드를 사용할 수 없습니다. 하지만 약간의 노력을 들이면 순수 텐서 연산으로 문자열 매칭을 할 수 있습니다. 먼저 표준 문자열 연산으로 알고리즘을 설명한 다음, 끝에서 이를 순수 텐서 연산으로 변환하는 방법을 설명하겠습니다.

알고리즘의 핵심은 다음 관찰입니다. 중지 문자열은 토큰 시퀀스의 끝과 겹쳐야 하므로, 시퀀스의 끝에서 시작해 거꾸로 진행할 수 있습니다. 구체적으로는 마지막 토큰의 시작과 stop_string의 끝이 겹치는지 확인합니다. 달리 말하면 어떤 i > 0에 대해 stop_string[-i:] == token[:i]입니다. 위의 긍정 예제를 보면 모든 예제의 마지막 토큰이 이 성질을 충족함을 알 수 있습니다.

- ["st", "op"] (겹침은 "op", 겹침 길이 == 2)
- ["stop"]  (겹침은 "stop", 겹침 길이 == 4)
- ["st", "opera"]  (겹침은 "op", 겹침 길이 == 2)
- ["sto", "pper"]  (겹침은 "p", 겹침 길이 == 1)
- ["las", "topper"]  (겹침은 "top", 겹침 길이 == 3)
- ["s", "to", "pped"]  (겹침은 "p", 겹침 길이 == 1)

이 성질이 없는 일치 시퀀스를 만드는 것은 불가능합니다(직접 확인해 보세요). 하지만 마지막 토큰의 시작과 중지 문자열의 끝이 겹치는 것은 일치에 필요조건이지 충분조건은 아닙니다. 토큰 시퀀스의 나머지 부분이 중지 문자열과 일관되는지도 확인해야 합니다.

어떻게 확인할까요? ["s", "to", "pped"]를 예로 들어 보겠습니다. 마지막 토큰 "pped"가 중지 문자열 "stop"과 1만큼 겹친다는 것을 알고 있습니다. 그런 다음 이전 토큰 "to"로 돌아갑니다. 중지 문자열에서 이미 1개의 문자를 일치시켰으므로 확인할 나머지는 "sto"입니다. 다음 토큰 "to"가 나머지의 끝과 일치하는지 확인하면 일치합니다. 이제 중지 문자열에서 3개의 문자를 일치시켰고, 일치시킬 나머지는 "s"입니다. 다시 이전 토큰으로 돌아가면 역시 "s"입니다. 이것이 일치하므로 중지 문자열 전체를 일치시켰습니다.

그렇다면 토큰이 중지 문자열의 시작을 넘어가면 어떻게 될까요? ["las", "topper"] 예를 살펴보겠습니다. 마지막 토큰 "topper"는 중지 문자열 "stop"과 3만큼 겹칩니다. 따라서 일치시킬 남은 중지 문자열은 "s"입니다. 이전 토큰 "las"로 돌아갑니다. 일치시킬 나머지는 길이가 1인 "s"뿐이므로 토큰의 마지막 문자 1개만 고려하며, 이는 "s"입니다. 이것이 중지 문자열과 일치하므로 문자열 전체가 일치합니다.

그렇다면 텐서 연산으로 이러한 일치를 어떻게 계산할까요? 간단합니다. 모든 토큰에 필요한 정보를 효율적으로 미리 계산합니다! 모든 토큰에 대해 다음을 계산합니다.

- 중지 문자열의 끝과 겹치는 부분(있는 경우)
- 시작을 넘어가는 일치를 포함해, 토큰이 일치하는 중지 문자열 안의 위치
- 토큰의 전체 길이

예를 들어 토큰 "pped"의 경우 끝 겹침 1, 내부 일치 위치 없음, 길이 4를 계산합니다. 토큰 "to"의 경우 끝 겹침 없음, 단일 내부 일치 위치 1(끝에서부터 셈), 길이 2를 계산합니다. 토큰 "s"의 경우 끝 겹침 없음, 단일 내부 일치 위치 3(역시 끝에서부터 셈), 길이 1을 계산합니다.

이 정보만 있으면 문자열 비교 연산 없이 위의 알고리즘을 실행할 수 있습니다. 다음 단계를 수행하면 됩니다.

- 마지막 토큰이 시작 문자열과 끝 겹침이 있는지 확인합니다
- 지금까지 중지 문자열을 얼마나 일치시켰는지 추적하면서 거꾸로 계속합니다
- 각 지점에서 다음 토큰의 유효한 위치 중에 현재 위치가 있는지 확인합니다
- 일치에 실패하거나 중지 문자열 전체를 완전히 일치시킬 때까지 계속합니다

다시 ["s", "to", "pped"]를 예로 들어 보겠습니다. "pped"는 끝 겹침이 1이므로 매칭을 시작할 수 있습니다. 지금까지 1개의 문자를 일치시켰으므로 다음 토큰 "to"의 유효한 위치에 1이 있는지 확인합니다(역시 끝에서부터 셈). 있으므로 "to"의 길이를 위치 추적기에 더합니다. 이제 3개의 문자를 일치시켰으므로 다음 토큰 "s"의 유효한 위치에 3이 있는지 확인합니다. 있으므로 그 길이를 위치 추적기에 더합니다. 이제 위치 추적기는 4이며, 이는 중지 문자열의 길이입니다. 중지 문자열 전체를 일치시켰습니다.

두 번째 경우인 ["las", "topper"]에서 "topper"는 끝 겹침이 3이므로 매칭을 시작할 수 있습니다. 지금까지 3개의 문자를 일치시켰으므로 다음 토큰 "las"의 유효한 위치에 3이 있는지 확인합니다. 토큰이 중지 문자열의 시작을 넘어가는 위치와 일치하는 것을 허용하므로 있습니다. 그 길이를 위치 추적기에 더합니다. 이제 위치 추적기는 6이며, 이는 중지 문자열의 길이보다 큽니다! 하지만 당황하지 마세요. 이것도 중지 문자열의 일치로 간주합니다. 중지 문자열 전체를 일치시켰습니다.

**매개변수:**

- **`tokenizer`** (`PreTrainedTokenizer`):

    모델과 연결된 토크나이저입니다(어휘를 추출하고 종료 시퀀스를 토큰화하는 데 필요).

- **`stop_strings`** (`Union[str, list[str]]`):

    생성을 끝내야 하는 문자열의 리스트입니다. 문자열을 전달하면 요소가 하나인 리스트처럼 처리합니다.

**예제:**

```python
>>> from transformers import AutoModelForCausalLM, AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("microsoft/phi-2")
>>> model = AutoModelForCausalLM.from_pretrained("microsoft/phi-2")
>>> inputs = tokenizer("The biggest states in the USA by land area:", return_tensors="pt")

>>> gen_out = model.generate(**inputs)
>>> print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
The biggest states in the USA by land area:
- Alaska
- Texas
- California

>>> # Passing one or more stop strings will halt generation after those strings are emitted
>>> # Note that generating with stop strings requires you to pass the tokenizer too
>>> gen_out = model.generate(**inputs, stop_strings=["Texas"], tokenizer=tokenizer)
>>> print(tokenizer.batch_decode(gen_out, skip_special_tokens=True)[0])
The biggest states in the USA by land area:
- Alaska
- Texas
```

[]()

#### `__call__`

```python
__call__(
    input_ids: torch.LongTensor,
    scores: tuple[torch.Tensor] | None,
    **kwargs,
) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L483)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다.

    인덱스는 [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)를 사용해 얻을 수 있습니다. 자세한 내용은 [`PreTrainedTokenizer.encode`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.encode)와 [`PreTrainedTokenizer.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.__call__)을 참고하세요.

    [입력 ID란?](../glossary.md#input-ids)

- **`scores`** (`tuple(torch.Tensor)`):

    언어 모델링 헤드의 예측 점수로, 생성 스텝마다 텐서 하나가 있는 튜플이며 각 텐서의 형상은 `(batch_size, config.vocab_size)`입니다. SoftMax 이전 각 어휘 토큰의 점수이거나 SoftMax 이후 각 어휘 토큰의 점수일 수 있습니다. 이 중지 기준이 `scores` 입력에 의존하면 `generate`에 `return_dict_in_generate=True, output_scores=True`를 전달하세요. 그렇지 않으면 `None`이 전달됩니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    중지 기준별 추가 kwargs입니다.

**반환값:** `torch.BoolTensor`. (형상이 `(batch_size, 1)`인 `torch.BoolTensor`)

`True`는 특정 행의 생성을 중지한다는 뜻입니다. `False`는 계속해야 한다는 뜻입니다.


### `transformers.EosTokenCriteria` {#transformers.EosTokenCriteria}

```python
class transformers.EosTokenCriteria(eos_token_id: int | list[int] | torch.Tensor)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L544)

이 클래스는 "시퀀스 끝" 토큰이 생성될 때 생성을 중지하는 데 사용할 수 있습니다. 기본적으로 `model.generation_config.eos_token_id`를 사용합니다.

**매개변수:**

- **`eos_token_id`** (`Union[int, list[int], torch.Tensor]`):

    *시퀀스 끝* 토큰의 id(하나 또는 여러 개)입니다.

[]()

#### `__call__`

```python
__call__(
    input_ids: torch.LongTensor,
    scores: tuple[torch.Tensor] | None,
    new_token_length: int = 1,
    **kwargs,
) -> torch.BoolTensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/stopping_criteria.py#L561)

**매개변수:**

- **`input_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`):

    어휘에서 입력 시퀀스 토큰의 인덱스입니다.

    인덱스는 [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)를 사용해 얻을 수 있습니다. 자세한 내용은 [`PreTrainedTokenizer.encode`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.encode)와 [`PreTrainedTokenizer.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.__call__)을 참고하세요.

    [입력 ID란?](../glossary.md#input-ids)

- **`scores`** (`tuple(torch.Tensor)`):

    언어 모델링 헤드의 예측 점수로, 생성 스텝마다 텐서 하나가 있는 튜플이며 각 텐서의 형상은 `(batch_size, config.vocab_size)`입니다. SoftMax 이전 각 어휘 토큰의 점수이거나 SoftMax 이후 각 어휘 토큰의 점수일 수 있습니다. 이 중지 기준이 `scores` 입력에 의존하면 `generate`에 `return_dict_in_generate=True, output_scores=True`를 전달하세요. 그렇지 않으면 `None`이 전달됩니다.

- **`new_token_length`** (`int`, *선택*, 기본값 `1`):

    기준에 대해 확인할 토큰의 수입니다. 각 배치 항목의 최신 `new_token_length`개 토큰을 확인합니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    중지 기준별 추가 kwargs입니다.

**반환값:** `torch.BoolTensor`. (형상이 `(batch_size, 1)`인 `torch.BoolTensor`)

`True`는 특정 행의 생성을 중지한다는 뜻입니다. `False`는 계속해야 한다는 뜻입니다.


## 스트리머


### `transformers.TextStreamer` {#transformers.TextStreamer}

```python
class transformers.TextStreamer(
    tokenizer: PreTrainedTokenizerBase,
    skip_prompt: bool = False,
    **decode_kwargs: Any,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L42)

토큰이 디코딩되는 즉시 stdout에 출력하는 간단한 텍스트 스트리머입니다.

**매개변수:**

- **`tokenizer`** (`AutoTokenizer`):

    토큰을 디코딩하는 데 사용하는 토크나이저입니다.

- **`skip_prompt`** (`bool`, *선택*, 기본값 `False`):

    `.generate()`에 전달한 프롬프트를 건너뛸지 여부입니다. 챗봇 등에 유용합니다.

- **`decode_kwargs`** (`dict`, *선택*):

    토크나이저의 `decode` 메서드에 전달할 추가 키워드 인수입니다.

**예제:**

```python
>>> from transformers import AutoModelForCausalLM, AutoTokenizer, TextStreamer

>>> tok = AutoTokenizer.from_pretrained("openai-community/gpt2")
>>> model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
>>> inputs = tok(["An increasing sequence: one,"], return_tensors="pt")
>>> streamer = TextStreamer(tok)

>>> # Despite returning the usual output, the streamer will also print the generated text to stdout.
>>> _ = model.generate(**inputs, streamer=streamer, max_new_tokens=20)
An increasing sequence: one, two, three, four, five, six, seven, eight, nine, ten, eleven,
```

#### `put` {#transformers.TextStreamer.put}

```python
put(value)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L80)

토큰을 받아 디코딩하고, 디코딩되는 즉시 stdout에 출력합니다.

#### `end` {#transformers.TextStreamer.end}

```python
end()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L121)

남은 캐시를 모두 비우고 stdout에 줄바꿈을 출력합니다.

#### `on_finalized_text` {#transformers.TextStreamer.on_finalized_text}

```python
on_finalized_text(text: str, stream_end: bool = False)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L135)

새 텍스트를 stdout에 출력합니다. 스트림이 끝나면 줄바꿈도 출력합니다.


### `transformers.TextIteratorStreamer` {#transformers.TextIteratorStreamer}

```python
class transformers.TextIteratorStreamer(
    tokenizer: PreTrainedTokenizerBase,
    skip_prompt: bool = False,
    timeout: float | None = None,
    **decode_kwargs: Any,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L164)

다운스트림 애플리케이션이 이터레이터로 사용할 수 있도록 출력할 준비가 된 텍스트를 큐에 저장하는 스트리머입니다. 생성된 텍스트에 비차단 방식으로 접근하면 유리한 애플리케이션(예: 대화형 Gradio 데모)에 유용합니다.

**매개변수:**

- **`tokenizer`** (`AutoTokenizer`):

    토큰을 디코딩하는 데 사용하는 토크나이저입니다.

- **`skip_prompt`** (`bool`, *선택*, 기본값 `False`):

    `.generate()`에 전달한 프롬프트를 건너뛸지 여부입니다. 챗봇 등에 유용합니다.

- **`timeout`** (`float`, *선택*):

    텍스트 큐의 타임아웃입니다. `None`이면 큐는 무기한 차단됩니다. `.generate()`를 별도 스레드에서 호출할 때 예외를 처리하는 데 유용합니다.

- **`decode_kwargs`** (`dict`, *선택*):

    토크나이저의 `decode` 메서드에 전달할 추가 키워드 인수입니다.

**예제:**

```python
>>> from transformers import AutoModelForCausalLM, AutoTokenizer, TextIteratorStreamer
>>> from threading import Thread

>>> tok = AutoTokenizer.from_pretrained("openai-community/gpt2")
>>> model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
>>> inputs = tok(["An increasing sequence: one,"], return_tensors="pt")
>>> streamer = TextIteratorStreamer(tok)

>>> # Run the generation in a separate thread, so that we can fetch the generated text in a non-blocking way.
>>> generation_kwargs = dict(inputs, streamer=streamer, max_new_tokens=20)
>>> thread = Thread(target=model.generate, kwargs=generation_kwargs)
>>> thread.start()
>>> generated_text = ""
>>> for new_text in streamer:
...     generated_text += new_text
>>> generated_text
'An increasing sequence: one, two, three, four, five, six, seven, eight, nine, ten, eleven,'
```

#### `on_finalized_text` {#transformers.TextIteratorStreamer.on_finalized_text}

```python
on_finalized_text(text: str, stream_end: bool = False)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L216)

새 텍스트를 큐에 넣습니다. 스트림이 끝나면 중지 신호도 큐에 넣습니다.


### `transformers.AsyncTextIteratorStreamer` {#transformers.AsyncTextIteratorStreamer}

```python
class transformers.AsyncTextIteratorStreamer(
    tokenizer: PreTrainedTokenizerBase,
    skip_prompt: bool = False,
    timeout: float | None = None,
    **decode_kwargs: Any,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L233)

다운스트림 애플리케이션이 비동기 이터레이터로 사용할 수 있도록 출력할 준비가 된 텍스트를 큐에 저장하는 스트리머입니다. 생성된 텍스트에 비동기로 접근하면 유리한 애플리케이션(예: 대화형 Gradio 데모)에 유용합니다.

**매개변수:**

- **`tokenizer`** (`AutoTokenizer`):

    토큰을 디코딩하는 데 사용하는 토크나이저입니다.

- **`skip_prompt`** (`bool`, *선택*, 기본값 `False`):

    `.generate()`에 전달한 프롬프트를 건너뛸지 여부입니다. 챗봇 등에 유용합니다.

- **`timeout`** (`float`, *선택*):

    텍스트 큐의 타임아웃입니다. `None`이면 큐는 무기한 차단됩니다. `.generate()`를 별도 스레드에서 호출할 때 예외를 처리하는 데 유용합니다.

- **`decode_kwargs`** (`dict`, *선택*):

    토크나이저의 `decode` 메서드에 전달할 추가 키워드 인수입니다.

**예외:**

- **`TimeoutError`**:

    토큰 생성 시간이 타임아웃 값을 초과하는 경우.

**예제:**

```python
>>> from transformers import AutoModelForCausalLM, AutoTokenizer, AsyncTextIteratorStreamer
>>> from threading import Thread
>>> import asyncio

>>> tok = AutoTokenizer.from_pretrained("openai-community/gpt2")
>>> model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
>>> inputs = tok(["An increasing sequence: one,"], return_tensors="pt")

>>> # Run the generation in a separate thread, so that we can fetch the generated text in a non-blocking way.
>>> async def main():
...     # Important: AsyncTextIteratorStreamer must be initialized inside a coroutine!
...     streamer = AsyncTextIteratorStreamer(tok)
...     generation_kwargs = dict(inputs, streamer=streamer, max_new_tokens=20)
...     thread = Thread(target=model.generate, kwargs=generation_kwargs)
...     thread.start()
...     generated_text = ""
...     async for new_text in streamer:
...         generated_text += new_text
>>>     print(generated_text)
>>> asyncio.run(main())
An increasing sequence: one, two, three, four, five, six, seven, eight, nine, ten, eleven,
```

#### `on_finalized_text` {#transformers.AsyncTextIteratorStreamer.on_finalized_text}

```python
on_finalized_text(text: str, stream_end: bool = False)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L293)

새 텍스트를 큐에 넣습니다. 스트림이 끝나면 중지 신호도 큐에 넣습니다.


### `transformers.TextDiffusionStreamer` {#transformers.TextDiffusionStreamer}

```python
class transformers.TextDiffusionStreamer(
    tokenizer: PreTrainedTokenizerBase,
    skip_prompt: bool = False,
    sleep_time: float | None = None,
    **decode_kwargs: Any,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L311)

텍스트 디퓨전 출력을 출력하는 스트리머입니다. 중간 디퓨전 스텝(초안)은 일시적이며 이후 초안으로 덮어쓰이고, 확정된 텍스트가 출력되면 제거됩니다.

!!! warning

    tmux 같은 환경에서 실행하면 초안 텍스트가 자신을 덮어쓰지 못할 수 있습니다.


**매개변수:**

- **`tokenizer`** (`AutoTokenizer`):

    토큰을 디코딩하는 데 사용하는 토크나이저입니다.

- **`skip_prompt`** (`bool`, *선택*, 기본값 `False`):

    `.generate()`에 전달한 프롬프트를 건너뛸지 여부입니다. 챗봇 등에 유용합니다.

- **`sleep_time`** (`float`, *선택*):

    디퓨전 초안 사이에 대기할 시간으로, 중간 출력을 시각화하는 데 도움이 될 수 있습니다.

- **`decode_kwargs`** (`dict`, *선택*):

    토크나이저의 `decode` 메서드에 전달할 추가 키워드 인수입니다.

**예제:**

```python
>>> from transformers import DiffusionGemmaForBlockDiffusion, AutoProcessor, TextDiffusionStreamer

>>> model = DiffusionGemmaForBlockDiffusion.from_pretrained(
...     "google/diffusiongemma-26B-A4B-it", device_map="auto",
... )
>>> processor = AutoProcessor.from_pretrained("google/diffusiongemma-26B-A4B-it")

>>> chat = [{"role": "user", "content": "Why is the sky blue?"},]
>>> input_ids = processor.apply_chat_template(
...     chat, tokenize=True, return_tensors="pt", add_generation_prompt=True
... )
>>> streamer = TextDiffusionStreamer(tokenizer=processor.tokenizer)
>>> model.generate(input_ids.to(model.device), max_new_tokens=512, streamer=streamer)
```

#### `put_draft` {#transformers.TextDiffusionStreamer.put_draft}

```python
put_draft(value, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L373)

초안 토큰의 전체 시퀀스를 받아 디코딩하고 노란색으로 출력합니다. 이전 초안을 덮어씁니다.

#### `put` {#transformers.TextDiffusionStreamer.put}

```python
put(value)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L395)

확정된 토큰을 받아 초안을 지우고 영구적으로 출력합니다.

#### `end` {#transformers.TextDiffusionStreamer.end}

```python
end()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/streamers.py#L400)

남은 캐시를 모두 비우고 줄바꿈을 출력합니다.


## 캐시


### `transformers.CacheLayerMixin` {#transformers.CacheLayerMixin}

```python
class transformers.CacheLayerMixin(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L23)

단일 레이어 캐시의 추상 기본 클래스입니다.

#### `update` {#transformers.CacheLayerMixin.update}

```python
update(
    key_states: torch.Tensor,
    value_states: torch.Tensor,
    *args,
    **kwargs,
) -> tuple[torch.Tensor, torch.Tensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L53)

#### `get_seq_length` {#transformers.CacheLayerMixin.get_seq_length}

```python
get_seq_length() -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L61)

#### `get_mask_sizes` {#transformers.CacheLayerMixin.get_mask_sizes}

```python
get_mask_sizes(query_length: int) -> tuple[int, int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L58)

#### `get_max_length` {#transformers.CacheLayerMixin.get_max_length}

```python
get_max_length() -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L64)

레이어가 담을 수 있는 최대 시퀀스 길이를 반환합니다. `-1` 값은 최댓값이 없거나 정의되지 않았다는 뜻입니다. 예를 들어 무한정 커지는 동적 어텐션 레이어나 시퀀스 길이 차원이 없는 선형 어텐션 레이어가 해당합니다.

#### `reset` {#transformers.CacheLayerMixin.reset}

```python
reset() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L84)

객체를 유지하면서 캐시 값을 재설정합니다.

#### `reorder_cache` {#transformers.CacheLayerMixin.reorder_cache}

```python
reorder_cache(beam_idx: torch.LongTensor) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L97)

빔 서치를 위해 이 레이어의 캐시를 재정렬합니다.

#### `lazy_initialization` {#transformers.CacheLayerMixin.lazy_initialization}

```python
lazy_initialization(key_states: torch.Tensor, value_states: torch.Tensor) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L50)


### `transformers.DynamicLayer` {#transformers.DynamicLayer}

```python
class transformers.DynamicLayer(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L104)

더 많은 토큰이 생성될수록 동적으로 커지는 캐시 레이어입니다. 생성 모델의 기본값입니다. 키와 값 상태를 형상이 `[batch_size, num_heads, seq_len, head_dim]`인 텐서로 저장합니다.

#### `update` {#transformers.DynamicLayer.update}

```python
update(
    key_states: torch.Tensor,
    value_states: torch.Tensor,
    *args,
    **kwargs,
) -> tuple[torch.Tensor, torch.Tensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L119)

키와 값 캐시를 제자리에서 업데이트하고 필요한 키와 값 상태를 반환합니다.

**매개변수:**

- **`key_states`** (`torch.Tensor`):

    캐시할 새 키 상태입니다.

- **`value_states`** (`torch.Tensor`):

    캐시할 새 값 상태입니다.

**반환값:** tuple[`torch.Tensor`, `torch.Tensor`]

키와 값 상태.

#### `lazy_initialization` {#transformers.DynamicLayer.lazy_initialization}

```python
lazy_initialization(key_states: torch.Tensor, value_states: torch.Tensor) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L113)

#### `crop` {#transformers.DynamicLayer.crop}

```python
crop(tokens_to_remove: int) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L164)

현재 캐시 레이어에서 `tokens_to_remove`개의 토큰을 제거합니다.

#### `batch_repeat_interleave` {#transformers.DynamicLayer.batch_repeat_interleave}

```python
batch_repeat_interleave(repeats: int) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L183)

배치 차원에서 캐시를 `repeats`번 반복합니다.

#### `batch_select_indices` {#transformers.DynamicLayer.batch_select_indices}

```python
batch_select_indices(indices: torch.Tensor) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L189)

캐시의 배치 차원에서 `indices`만 유지합니다.


### `transformers.StaticLayer` {#transformers.StaticLayer}

```python
class transformers.StaticLayer(max_cache_len: int, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L472)

키와 값 상태를 형상이 `[batch_size, num_heads, max_cache_len, head_dim]`인 정적 텐서로 저장하는 정적 캐시 레이어입니다. 전체 기반 텐서를 지연 할당한 다음 제자리에서 변경합니다. `torch.compile` 지원을 위해 만들어졌습니다.

**매개변수:**

- **`max_cache_len`** (`int`):

    저장할 수 있는 최대 토큰 수로, 텐서를 미리 할당하는 데 사용합니다.

#### `update` {#transformers.StaticLayer.update}

```python
update(
    key_states: torch.Tensor,
    value_states: torch.Tensor,
    *args,
    **kwargs,
) -> tuple[torch.Tensor, torch.Tensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L531)

키와 값 캐시를 제자리에서 업데이트하고 필요한 키와 값 상태를 반환합니다.

**매개변수:**

- **`key_states`** (`torch.Tensor`):

    캐시할 새 키 상태입니다.

- **`value_states`** (`torch.Tensor`):

    캐시할 새 값 상태입니다.

**반환값:** tuple[`torch.Tensor`, `torch.Tensor`]

키와 값 상태.

#### `lazy_initialization` {#transformers.StaticLayer.lazy_initialization}

```python
lazy_initialization(key_states: torch.Tensor, value_states: torch.Tensor) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L493)

키와 값 텐서의 지연 초기화입니다. 이를 통해 런타임에 모든 프로퍼티(dtype, 장치, TP의 경우 num_heads 등)를 직접 얻을 수 있으며, 이후 `update`마다 장치, dtype 등을 옮기지 않아도 되므로 매우 실용적입니다(이는 정적 dynamo 주소도 깨뜨릴 수 있음).

이를 원하지 않으면 Cache에서 `early_initialization(...)`을 직접 호출할 수 있으며, 그러면 이 함수가 미리 호출됩니다(예를 들어 `torch.export`에 필요함). 프리필 자체가 컴파일된 영역에 들어가는 경우(예: 청크로 나눈 프리필)에도 필요합니다.


### `transformers.StaticSlidingWindowLayer` {#transformers.StaticSlidingWindowLayer}

```python
class transformers.StaticSlidingWindowLayer(
    max_cache_len: int,
    sliding_window: int,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L593)

키와 값 상태를 형상이 `[batch_size, num_heads, min(max_cache_len, sliding_window), head_dim]`인 정적 텐서로 저장하는 정적 캐시 레이어입니다. 전체 기반 텐서를 지연 할당한 다음 제자리에서 변경합니다. `torch.compile` 지원을 위해 만들어졌습니다.

**매개변수:**

- **`max_cache_len`** (`int`):

    저장할 수 있는 최대 토큰 수로, 텐서를 미리 할당하는 데 사용합니다.

- **`sliding_window`** (`int`):

    슬라이딩 윈도의 크기입니다.

#### `update` {#transformers.StaticSlidingWindowLayer.update}

```python
update(
    key_states: torch.Tensor,
    value_states: torch.Tensor,
    *args,
    **kwargs,
) -> tuple[torch.Tensor, torch.Tensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L616)

키와 값 캐시를 제자리에서 업데이트하고 필요한 키와 값 상태를 반환합니다.

**매개변수:**

- **`key_states`** (`torch.Tensor`):

    캐시할 새 키 상태입니다.

- **`value_states`** (`torch.Tensor`):

    캐시할 새 값 상태입니다.

**반환값:** tuple[`torch.Tensor`, `torch.Tensor`]

키와 값 상태.

#### `lazy_initialization` {#transformers.StaticSlidingWindowLayer.lazy_initialization}

```python
lazy_initialization(key_states: torch.Tensor, value_states: torch.Tensor) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L493)

키와 값 텐서의 지연 초기화입니다. 이를 통해 런타임에 모든 프로퍼티(dtype, 장치, TP의 경우 num_heads 등)를 직접 얻을 수 있으며, 이후 `update`마다 장치, dtype 등을 옮기지 않아도 되므로 매우 실용적입니다(이는 정적 dynamo 주소도 깨뜨릴 수 있음).

이를 원하지 않으면 Cache에서 `early_initialization(...)`을 직접 호출할 수 있으며, 그러면 이 함수가 미리 호출됩니다(예를 들어 `torch.export`에 필요함). 프리필 자체가 컴파일된 영역에 들어가는 경우(예: 청크로 나눈 프리필)에도 필요합니다.


### `transformers.QuantoQuantizedLayer` {#transformers.QuantoQuantizedLayer}

```python
class transformers.QuantoQuantizedLayer(
    nbits: int = 4,
    axis_key: int = 0,
    axis_value: int = 0,
    q_group_size: int = 64,
    residual_length: int = 128,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L1083)

#### `update` {#transformers.QuantoQuantizedLayer.update}

```python
update(
    key_states: torch.Tensor,
    value_states: torch.Tensor,
    *args,
    **kwargs,
) -> tuple[torch.Tensor, torch.Tensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L1010)

키와 값 캐시를 제자리에서 업데이트하고 필요한 키와 값 상태를 반환합니다.

**매개변수:**

- **`key_states`** (`torch.Tensor`):

    캐시할 새 키 상태입니다.

- **`value_states`** (`torch.Tensor`):

    캐시할 새 값 상태입니다.

**반환값:** tuple[`torch.Tensor`, `torch.Tensor`]

키와 값 상태.

#### `lazy_initialization` {#transformers.QuantoQuantizedLayer.lazy_initialization}

```python
lazy_initialization(key_states: torch.Tensor, value_states: torch.Tensor) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L113)


### `transformers.HQQQuantizedLayer` {#transformers.HQQQuantizedLayer}

```python
class transformers.HQQQuantizedLayer(
    nbits: int = 4,
    axis_key: int = 0,
    axis_value: int = 0,
    q_group_size: int = 64,
    residual_length: int = 128,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L1138)

#### `update` {#transformers.HQQQuantizedLayer.update}

```python
update(
    key_states: torch.Tensor,
    value_states: torch.Tensor,
    *args,
    **kwargs,
) -> tuple[torch.Tensor, torch.Tensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L1010)

키와 값 캐시를 제자리에서 업데이트하고 필요한 키와 값 상태를 반환합니다.

**매개변수:**

- **`key_states`** (`torch.Tensor`):

    캐시할 새 키 상태입니다.

- **`value_states`** (`torch.Tensor`):

    캐시할 새 값 상태입니다.

**반환값:** tuple[`torch.Tensor`, `torch.Tensor`]

키와 값 상태.

#### `lazy_initialization` {#transformers.HQQQuantizedLayer.lazy_initialization}

```python
lazy_initialization(key_states: torch.Tensor, value_states: torch.Tensor) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L113)


### `transformers.Fp8QuantizedLayer` {#transformers.Fp8QuantizedLayer}

```python
class transformers.Fp8QuantizedLayer()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L1195)

키와 값 상태를 8비트 부동소수점으로 저장하는 양자화된 레이어입니다. 텐서별 스케일은 첫 번째 `update` 이후 고정되므로 새 상태는 그대로 추가됩니다. 잔차 캐시도 재양자화도 없습니다.

헤드 차원을 따라 그룹화하면 상태를 계속 추가할 수 있고 저장된 스케일만 텐서로 바뀌므로, 더 세분화된 변형은 `QuantizedLayer`가 아니라 여기에 속합니다.

#### `update` {#transformers.Fp8QuantizedLayer.update}

```python
update(
    key_states: torch.Tensor,
    value_states: torch.Tensor,
    *args,
    **kwargs,
) -> tuple[torch.Tensor, torch.Tensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L1223)

키와 값 캐시를 제자리에서 업데이트하고 필요한 키와 값 상태를 반환합니다.

**매개변수:**

- **`key_states`** (`torch.Tensor`):

    캐시할 새 키 상태입니다.

- **`value_states`** (`torch.Tensor`):

    캐시할 새 값 상태입니다.

**반환값:** tuple[`torch.Tensor`, `torch.Tensor`]

키와 값 상태.

#### `lazy_initialization` {#transformers.Fp8QuantizedLayer.lazy_initialization}

```python
lazy_initialization(key_states: torch.Tensor, value_states: torch.Tensor) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L1207)


### `transformers.Cache` {#transformers.Cache}

```python
class transformers.Cache(
    layers: list[CacheLayerMixin | LinearAttentionCacheLayerMixin | DummyLayer] | None = None,
    layer_class_to_replicate: type[CacheLayerMixin | LinearAttentionCacheLayerMixin] | None = None,
    offloading: bool = False,
    offload_only_non_sliding: bool = True,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L1761)

`Cache`는 대체로 모델 레이어마다 하나씩 있는 `CacheLayerMixin` 객체의 리스트입니다. 각 레이어의 캐시를 담는 컨테이너 역할을 합니다.

**매개변수:**

- **`layers`** (`Optional`, *선택*):

    미리 생성한 `CacheLayerMixin` 또는 `LinearAttentionCacheLayerMixin`의 리스트입니다. 생략하면(`None`) `layer_class_to_replicate`를 사용합니다.

- **`layer_class_to_replicate`** (`type[CacheLayerMixin | LinearAttentionCacheLayerMixin]`, *선택*):

    `layers`를 생략한 경우(`None`)에만 사용하며, 이 경우 각 레이어의 기본 클래스로 사용되고, 현재 레이어 리스트보다 큰 `layer_idx`로 `update`를 호출하는 즉시 레이어가 지연 추가됩니다.

- **`offloading`** (`bool`, *선택*, 기본값 `False`):

    GPU 메모리를 절약하기 위해 레이어를 `cpu`로 오프로드할지 여부입니다.

- **`offload_only_non_sliding`** (`bool`, *선택*, 기본값 `True`):

    `offloading`이 `True`이면 슬라이딩이 아닌 레이어만 오프로드할지 추가로 결정합니다(슬라이딩 레이어는 보통 크기가 작아 오프로드할 필요가 없고 건너뛰는 것이 더 빠르기 때문).

#### `update` {#transformers.Cache.update}

```python
update(
    key_states: torch.Tensor,
    value_states: torch.Tensor,
    layer_idx: int,
    *args,
    **kwargs,
) -> tuple[torch.Tensor, torch.Tensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L1848)

`layer_idx` 레이어의 새 `key_states`와 `value_states`로 캐시를 업데이트합니다.

**매개변수:**

- **`key_states`** (`torch.Tensor`):

    캐시할 새 키 상태입니다.

- **`value_states`** (`torch.Tensor`):

    캐시할 새 값 상태입니다.

- **`layer_idx`** (`int`):

    상태를 캐시할 레이어의 인덱스입니다.

**반환값:**

업데이트된 키와 값 상태를 담은 튜플.

#### `early_initialization` {#transformers.Cache.early_initialization}

```python
early_initialization(
    batch_size: int,
    num_heads: int | list[int],
    head_dim: int | list[int],
    dtype: torch.dtype,
    device: torch.device,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L1981)

모든 레이어를 미리 초기화합니다(그렇지 않으면 첫 번째 `update` 호출에서 지연 초기화됨). `export`에는 모든 것이 미리 필요하므로 `export` 레시피에 유용합니다.

#### `get_seq_length` {#transformers.Cache.get_seq_length}

```python
get_seq_length(layer_idx: int = 0) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2018)

지정한 레이어에 대한 캐시의 시퀀스 길이를 반환합니다.

#### `get_mask_sizes` {#transformers.Cache.get_mask_sizes}

```python
get_mask_sizes(query_length: int, layer_idx: int) -> tuple[int, int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2070)

`layer_idx`로 지정한 레이어에 대해 반환될 길이와 오프셋에 해당하는 튜플 (kv_length, kv_offset)을 반환합니다. 그런 다음 각 레이어의 지정된 길이(kv_length, kv_offset)와 패턴에 따라 마스크를 준비합니다.

#### `get_max_length` {#transformers.Cache.get_max_length}

```python
get_max_length(layer_idx: int | None = None) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2024)

캐시의 최대 길이를 반환합니다. `layer_idx`를 제공하지 않으면(기본값) 모든 레이어 중 최댓값을 반환합니다. 그렇지 않으면 지정한 레이어가 지원하는 최댓값을 반환합니다. `-1` 값은 최댓값이 없거나 정의되지 않았다는 뜻입니다. 예를 들어 무한정 커질 수 있는 동적 어텐션 레이어나 시퀀스 길이 차원이 없는 선형 어텐션 레이어가 해당합니다.

#### `reset` {#transformers.Cache.reset}

```python
reset()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2107)

모든 레이어 텐서를 재귀적으로 재설정합니다.

#### `reorder_cache` {#transformers.Cache.reorder_cache}

```python
reorder_cache(beam_idx: torch.LongTensor)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2112)

빔 서치를 위해 캐시를 재정렬합니다.

#### `crop` {#transformers.Cache.crop}

```python
crop(tokens_to_remove: int) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2117)

현재 Cache에서 `tokens_to_remove`개의 토큰을 제거합니다. 슬라이딩 윈도 레이어나 선형 어텐션 레이어처럼 과거 상태를 모두 메모리에 유지할 필요가 없는 레이어에서는 캐시된 상태의 크기도 최소 작업 크기로 제한합니다. 즉 `crop(0)`이 항상 아무 작업도 하지 않는 것은 아니며, 여전히 Cache에서 쓸모없는 상태(즉 다음 `forward`에 필요하지 않은 상태)를 제거할 수 있습니다.

#### `batch_repeat_interleave` {#transformers.Cache.batch_repeat_interleave}

```python
batch_repeat_interleave(repeats: int)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2127)

캐시를 반복하고 인터리브합니다.

#### `batch_select_indices` {#transformers.Cache.batch_select_indices}

```python
batch_select_indices(indices: torch.Tensor)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2132)

캐시에서 인덱스를 선택합니다.


### `transformers.DynamicCache` {#transformers.DynamicCache}

```python
class transformers.DynamicCache(
    ddp_cache_data: Iterable[tuple[torch.Tensor | None, ...]] | None = None,
    config: PreTrainedConfig | None = None,
    offloading: bool = False,
    offload_only_non_sliding: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2277)

더 많은 토큰이 생성될수록 동적으로 커지는 캐시입니다. 생성 모델의 기본값입니다. 키와 값 상태를 레이어마다 하나씩 `CacheLayer`의 리스트로 저장합니다. `CacheLayer`에 있는 각 텐서의 예상 형상은 `[batch_size, num_heads, seq_len, head_dim]`입니다. 설정을 전달하면 슬라이딩 또는 하이브리드 캐시 구조인지 추가로 확인해, 캐시된 텐서의 메모리 요구량을 `[batch_size, num_heads, min(seq_len, sliding_window), head_dim]`으로 크게 줄입니다.

모든 캐시 클래스가 구현하는 공통 메서드에 대한 자세한 내용은 `Cache`를 참고하세요.

**매개변수:**

- **`ddp_cache_data`** (`Iterable[tuple[torch.Tensor, torch.Tensor]]`, *선택*):

    원래 `torch.distributed`(DDP)와의 호환성을 위해 추가되었습니다. 간단히 말해 `map(gather_map, zip(*caches))`이며, 이터러블의 각 항목에는 torch.distributed가 복제본 전체에서 모은 한 레이어의 키와 값 상태가 담깁니다(형상=[global batch size, num_heads, seq_len, head_dim]). 참고: 올바르게 작동하려면 첫 번째 인수여야 합니다.

- **`config`** (`PreTrainedConfig`, *선택*):

    이 Cache를 사용할 모델의 설정입니다. 전달하면 슬라이딩 또는 하이브리드 레이어 구조인지 확인하는 데 사용해, 캐시된 텐서의 메모리 요구량을 `[batch_size, num_heads, min(seq_len, sliding_window), head_dim]`으로 크게 줄입니다.

- **`offloading`** (`bool`, *선택*, 기본값 `False`):

    GPU 메모리를 절약하기 위해 레이어를 `cpu`로 오프로드할지 여부입니다.

- **`offload_only_non_sliding`** (`bool`, *선택*, 기본값 `False`):

    `offloading`이 `True`이면 슬라이딩이 아닌 레이어만 오프로드할지 추가로 결정합니다(슬라이딩 레이어는 보통 크기가 작아 오프로드할 필요가 없고 건너뛰는 것이 더 빠르기 때문).

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, DynamicCache

>>> model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2-0.5B-Instruct")
>>> tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen2-0.5B-Instruct")

>>> inputs = tokenizer(text="My name is Qwen2", return_tensors="pt")

>>> # Prepare a cache class and pass it to model's forward
>>> cache = DynamicCache(config=model.config)
>>> outputs = model(**inputs, cache=cache, use_cache=True)
>>> outputs.cache # access cache filled with key/values from generation
```


### `transformers.StaticCache` {#transformers.StaticCache}

```python
class transformers.StaticCache(
    config: PreTrainedConfig,
    max_cache_len: int,
    offloading: bool = False,
    offload_only_non_sliding: bool = True,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2373)

`torch.compile(model)` 및 `torch.export()`와 함께 사용하는 정적 Cache 클래스입니다. `config`에서 하이브리드 캐시 구조일 가능성을 확인하고 그에 맞게 각 레이어를 초기화합니다.

모든 캐시 클래스가 구현하는 공통 메서드에 대한 자세한 내용은 `Cache`를 참고하세요.

**매개변수:**

- **`config`** (`PreTrainedConfig`):

    이 Cache를 사용할 모델의 설정입니다. 슬라이딩 또는 하이브리드 레이어 구조인지 확인하고 그에 맞게 각 레이어를 초기화하는 데 사용합니다.

- **`max_cache_len`** (`int`):

    이 Cache가 담아야 하는 최대 토큰 수입니다.

- **`offloading`** (`bool`, *선택*, 기본값 `False`):

    GPU 메모리를 절약하기 위해 레이어를 `cpu`로 오프로드할지 여부입니다.

- **`offload_only_non_sliding`** (`bool`, *선택*, 기본값 `True`):

    `offloading`이 `True`이면 슬라이딩이 아닌 레이어만 오프로드할지 추가로 결정합니다(슬라이딩 레이어는 보통 크기가 작아 오프로드할 필요가 없고 건너뛰는 것이 더 빠르기 때문).

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, StaticCache

>>> model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-2-7b-chat-hf")
>>> tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-2-7b-chat-hf")

>>> inputs = tokenizer(text="My name is Llama", return_tensors="pt")

>>> # Prepare a cache class and pass it to model's forward
>>> # Leave empty space for 10 new tokens, which can be used when calling forward iteratively 10 times to generate
>>> max_generated_length = inputs.input_ids.shape[1] + 10
>>> cache = StaticCache(config=model.config, max_cache_len=max_generated_length)
>>> outputs = model(**inputs, cache=cache, use_cache=True)
>>> outputs.cache # access cache filled with key/values from generation
StaticCache()
```


### `transformers.QuantizedCache` {#transformers.QuantizedCache}

```python
class transformers.QuantizedCache(
    backend: str,
    config: PreTrainedConfig,
    nbits: int | None = None,
    axis_key: int | None = None,
    axis_value: int | None = None,
    q_group_size: int | None = None,
    residual_length: int | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2430)

[KIVI: A Tuning-Free Asymmetric 2bit Quantization for KV Cache 논문](https://huggingface.co/papers/2402.02750)에서 설명한 것과 비슷한 양자화 캐시입니다. 양자화를 적용해 키와 값에 메모리를 너무 많이 할당하지 않고도 모델이 더 긴 시퀀스를 생성할 수 있게 합니다. 캐시에는 두 가지 유형의 저장소가 있습니다. 하나는 원래 정밀도용이고 하나는 양자화된 캐시용입니다. `residual length`는 원래 정밀도 캐시의 최대 용량으로 설정됩니다. 길이가 최대 용량을 넘으면 원래 정밀도 캐시를 버리고 양자화된 캐시로 옮깁니다. 논문에서 설명한 것과 달리, 양자화는 키와 값 모두에 대해 설정된 `q_group_size`로 채널별로 수행됩니다.

모든 캐시 클래스가 구현하는 공통 메서드에 대한 자세한 내용은 `Cache`를 참고하세요.

**매개변수:**

- **`backend`** (`str`):

    사용할 양자화 백엔드입니다. `("quanto", "hqq", "fp8")` 중 하나입니다.

- **`config`** (`PreTrainedConfig`):

    이 Cache를 사용할 모델의 설정입니다.

- **`nbits`** (`int`, *선택*, 기본값 4):

    양자화의 비트 수입니다.

- **`axis_key`** (`int`, *선택*, 기본값 0):

    키를 양자화할 축입니다.

- **`axis_value`** (`int`, *선택*, 기본값 0):

    값을 양자화할 축입니다.

- **`q_group_size`** (`int`, *선택*, 기본값 64):

    양자화는 키와 값 모두에 대해 설정된 `q_group_size`에 따라 채널별로 수행됩니다.

- **`residual_length`** (`int`, *선택*, 기본값 128):

    원래 정밀도 캐시의 최대 용량입니다.

마지막 다섯 개의 인수는 그룹별 정수 백엔드를 설정합니다. `fp8` 백엔드는 텐서별로 양자화하므로 이 인수들을 거부합니다.


### `transformers.EncoderDecoderCache` {#transformers.EncoderDecoderCache}

```python
class transformers.EncoderDecoderCache(*caches)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2516)

모든 인코더-디코더 캐시의 추상 기본 클래스입니다. 셀프 어텐션 캐시와 교차 어텐션 캐시의 조합을 담는 데 사용할 수 있습니다.

모든 캐시 클래스가 구현하는 공통 메서드에 대한 자세한 내용은 `Cache`를 참고하세요.

**매개변수:**

- **`caches`** (`Iterable`):

    보통 길이가 2인 이터러블로, 2개의 `Cache` 객체를 포함합니다. 첫 번째는 셀프 어텐션용이고 두 번째는 교차 어텐션용입니다. 선택적으로 `tuple[tuple[torch.Tensor]]`를 담은 길이가 1인 이터러블일 수도 있습니다(보통 torch dp 및 ddp와의 호환성을 위해 사용).

**예제:**

```python
>>> from transformers import AutoProcessor, AutoModelForCausalLM, DynamicCache, EncoderDecoderCache

>>> model = AutoModelForCausalLM.from_pretrained("openai/whisper-small")
>>> processor = AutoProcessor.from_pretrained("openai/whisper-small")

>>> inputs = processor(audio=YOUR-AUDIO, return_tensors="pt")

>>> # Prepare cache classes for encoder and decoder and pass it to model's forward
>>> self_attention_cache = DynamicCache(config=self.config)
>>> cross_attention_cache = DynamicCache(config=self.config)
>>> cache = EncoderDecoderCache(self_attention_cache, cross_attention_cache)
>>> outputs = model(**inputs, cache=cache, use_cache=True)
>>> outputs.cache # access cache filled with key/values from generation
EncoderDecoderCache()
```

#### `get_seq_length` {#transformers.EncoderDecoderCache.get_seq_length}

```python
get_seq_length(layer_idx: int = 0) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2597)

캐시된 상태의 시퀀스 길이를 반환합니다. 선택적으로 레이어 인덱스를 전달할 수 있습니다.

#### `get_max_length` {#transformers.EncoderDecoderCache.get_max_length}

```python
get_max_length(layer_idx: int | None = None) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2601)

캐시 객체의 최대 시퀀스 길이(즉 최대 용량)를 반환합니다.

#### `reorder_cache` {#transformers.EncoderDecoderCache.reorder_cache}

```python
reorder_cache(beam_idx: torch.LongTensor)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2611)

선택된 빔 인덱스가 주어지면 빔 서치를 위해 캐시를 재정렬합니다.

#### `crop` {#transformers.EncoderDecoderCache.crop}

```python
crop(tokens_to_remove: int) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2626)

현재 캐시 레이어에서 `tokens_to_remove`개의 토큰을 제거합니다.

#### `batch_repeat_interleave` {#transformers.EncoderDecoderCache.batch_repeat_interleave}

```python
batch_repeat_interleave(repeats: int)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2632)

배치 차원에서 캐시를 `repeats`번 반복합니다. (허브의) 대조 탐색에서 사용합니다.

#### `batch_select_indices` {#transformers.EncoderDecoderCache.batch_select_indices}

```python
batch_select_indices(indices: torch.Tensor)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/cache_utils.py#L2638)

캐시의 배치 차원에서 `indices`만 유지합니다. (허브의) 대조 탐색에서 사용합니다.


## 워터마크 유틸리티


### `transformers.WatermarkingConfig` {#transformers.WatermarkingConfig}

```python
class transformers.WatermarkingConfig(
    greenlist_ratio: float = 0.25,
    bias: float = 2.0,
    hashing_key: int = 15485863,
    seeding_scheme: str = 'lefthash',
    context_width: int = 1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L1467)

워터마크 생성을 위한 인수를 담는 클래스로, `generate` 중에 `GenerationConfig`로 전달해야 합니다. 인수에 대한 자세한 내용은 [이 논문](https://huggingface.co/papers/2306.04634)을 참고하세요.

다음 키를 받습니다.

- greenlist_ratio (`float`):
      워터마킹에 사용합니다. 어휘 크기에 대한 사용된 "녹색" 토큰의 비율입니다. 기본값은 0.25입니다.
- bias (`float`):
      워터마킹에 사용합니다. 선택된 "녹색" 토큰의 로짓에 추가되는 편향입니다. 기본값은 2.0입니다.
- hashing_key (`int`):
      워터마킹에 사용하는 해싱 키입니다. 기본값은 15485863(백만 번째 소수)입니다.
- seeding_scheme (`str`):
      워터마킹에 사용할 알고리즘입니다. 다음 값을 받습니다.
    - "lefthash"(기본값): "녹색" 토큰 선택이 마지막 토큰에 따라 달라집니다(논문의 알고리즘 2)
    - "selfhash": "녹색" 토큰 선택이 현재 토큰 자체에 따라 달라집니다(논문의 알고리즘 3)
          이 방식의 단점은 가능한 모든 다음 토큰을 고려하므로 "lefthash"보다 느릴 수 있다는 것입니다.
- context_width(`int`):
      시딩에 사용할 이전 토큰의 컨텍스트 길이입니다. 컨텍스트 길이가 길수록 워터마킹이 더 견고해집니다.


### `transformers.WatermarkDetector` {#transformers.WatermarkDetector}

```python
class transformers.WatermarkDetector(
    model_config: 'PreTrainedConfig',
    device: str,
    watermarking_config: Union['WatermarkingConfig', dict],
    ignore_repeated_ngrams: bool = False,
    max_cache_size: int = 128,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/watermarking.py#L71)

워터마크가 있는 생성 텍스트를 탐지하는 탐지기입니다. 워터마크 녹색 리스트 생성을 재현해 워터마크를 탐지하려면 텍스트 생성 중에 제공한 것과 정확히 같은 설정을 탐지기에 제공해야 합니다. 여기에는 텍스트 생성 중에 사용한 올바른 장치, 올바른 워터마킹 인수, 올바른 토크나이저 어휘 크기가 포함됩니다. 코드는 [원본 저장소](https://github.com/jwkirchenbauer/lm-watermarking/tree/main)를 바탕으로 합니다.

자세한 내용은 [논문](https://huggingface.co/papers/2306.04634)을 참고하세요.

**매개변수:**

- **`model_config`** (`PreTrainedConfig`):

    생성할 때 사용한 모델별 인수를 얻는 데 사용할 모델 설정입니다.

- **`device`** (`str`):

    워터마크가 있는 텍스트를 생성할 때 사용한 장치입니다.

- **`watermarking_config`** (Union[`WatermarkingConfig`, `Dict`]):

    텍스트를 생성할 때 사용한 것과 정확히 같은 워터마킹 설정과 인수입니다.

- **`ignore_repeated_ngrams`** (`bool`, *선택*, 기본값 `False`):

    고유한 n-그램을 각각 한 번만 셀지 여부입니다.

- **`max_cache_size`** (`int`, *선택*, 기본값 128):

    토큰마다 호출되는 시딩/샘플링 알고리즘의 LRU 캐싱에 사용할 최대 크기입니다.

**예제:**

```python
>>> from transformers import AutoTokenizer, AutoModelForCausalLM, WatermarkDetector, WatermarkingConfig

>>> model_id = "openai-community/gpt2"
>>> model = AutoModelForCausalLM.from_pretrained(model_id)
>>> tok = AutoTokenizer.from_pretrained(model_id)
>>> tok.pad_token_id = tok.eos_token_id
>>> tok.padding_side = "left"

>>> inputs = tok(["This is the beginning of a long story", "Alice and Bob are"], padding=True, return_tensors="pt")
>>> input_len = inputs["input_ids"].shape[-1]

>>> # first generate text with watermark and without
>>> watermarking_config = WatermarkingConfig(bias=2.5, seeding_scheme="selfhash")
>>> out_watermarked = model.generate(**inputs, watermarking_config=watermarking_config, do_sample=False, max_length=20)
>>> out = model.generate(**inputs, do_sample=False, max_length=20)

>>> # now we can instantiate the detector and check the generated text
>>> detector = WatermarkDetector(model_config=model.config, device="cpu", watermarking_config=watermarking_config)
>>> detection_out_watermarked = detector(out_watermarked, return_dict=True)
>>> detection_out = detector(out, return_dict=True)
>>> detection_out_watermarked.prediction
array([ True,  True])

>>> detection_out.prediction
array([False,  False])
```

[]()

#### `__call__`

```python
__call__(
    input_ids: torch.LongTensor,
    z_threshold: float = 3.0,
    return_dict: bool = False,
) -> WatermarkDetectorOutput | np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/watermarking.py#L193)

**매개변수:**

input_ids (`torch.LongTensor`): 워터마크가 있는 생성 텍스트입니다. 탐지에 영향을 줄 수 있으므로 프롬프트를 제거하는 것을 권장합니다. z_threshold (`Dict`, *선택*, 기본값 `3.0`): 이 임곗값을 변경하면 탐지기의 민감도가 달라집니다. z 임곗값이 높을수록 민감도가 낮아지고, 낮을수록 높아집니다. return_dict (`bool`,  *선택*, 기본값 `False`): `~generation.WatermarkDetectorOutput`을 반환할지 여부입니다. 그렇지 않으면 불리언 예측을 반환합니다, ma

**반환값:** `WatermarkDetectorOutput` 또는 `np.ndarray`

`return_dict=True`이면 `WatermarkDetectorOutput`, 그렇지 않으면 `np.ndarray`.


### `transformers.BayesianDetectorConfig` {#transformers.BayesianDetectorConfig}

```python
class transformers.BayesianDetectorConfig(
    watermarking_depth: int | None = None,
    base_rate: float = 0.5,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/watermarking.py#L252)

[`BayesianDetectorModel`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.BayesianDetectorModel)의 설정을 저장하는 설정 클래스입니다. 지정한 인수에 따라 베이지안 탐지기 모델을 인스턴스화하는 데 사용합니다.

설정 객체는 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)를 상속하며 모델 출력을 제어하는 데 사용할 수 있습니다. 자세한 내용은 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)의 문서를 읽어 보세요.

**매개변수:**

- **`watermarking_depth`** (`int`, *선택*):

    토너먼트 레이어의 수입니다.

- **`base_rate`** (`float`, *선택*, 기본값 0.5):

    텍스트에 워터마크가 있을 사전 확률 P(w)입니다.


### `transformers.BayesianDetectorModel` {#transformers.BayesianDetectorModel}

```python
class transformers.BayesianDetectorModel(config)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/watermarking.py#L359)

워터마크 탐지를 위한 베이지안 분류기입니다.

이 탐지기는 베이즈 규칙을 사용해 워터마킹 점수를 계산하며, 이는 사후 확률 P(watermarked|g_values)와 P(unwatermarked|g_values)의 비율에 로그를 취한 값의 시그모이드입니다. 자세한 내용은 논문의 BayesianScore 섹션을 참고하세요. 논문 URL: https://www.nature.com/articles/s41586-024-08025-4

이 탐지기는 Bernoulli(0.5) g-값 분포를 사용하는 비왜곡 토너먼트 기반 워터마킹에서만 작동합니다.

이 모델은 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속합니다. 라이브러리가 모든 모델에 구현하는 일반 메서드(내려받기나 저장, 입력 임베딩 크기 조정, 헤드 가지치기 등)는 상위 클래스 문서를 확인하세요.

이 모델은 PyTorch [torch.nn.Module](https://pytorch.org/docs/stable/nn.html#torch.nn.Module)의 서브클래스이기도 합니다. 일반 PyTorch 모듈처럼 사용하고, 일반적인 사용법과 동작에 관한 모든 사항은 PyTorch 문서를 참고하세요.

**매개변수:**

- **`config`** ([`BayesianDetectorConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.BayesianDetectorConfig)):

    모델의 모든 매개변수를 담은 모델 설정 클래스입니다. 설정 파일로 초기화하면 모델과 연결된 가중치는 불러오지 않고 설정만 불러옵니다. 모델 가중치를 불러오려면 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained) 메서드를 확인하세요.

#### `forward` {#transformers.BayesianDetectorModel.forward}

```python
forward(
    g_values: torch.Tensor,
    mask: torch.Tensor,
    labels: torch.Tensor | None = None,
    loss_batch_weight=1,
    return_dict=False,
) -> BayesianWatermarkDetectorModelOutput
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/watermarking.py#L448)

워터마크 사후 확률 P(watermarked|g_values)를 계산합니다.

**매개변수:**

- **`g_values`** (형상이 `(batch_size, seq_len, watermarking_depth, ...)`인 `torch.Tensor`):

    g-값(0 또는 1)

- **`mask`**:

    어떤 g-값을 사용해야 하는지 나타내는, 형상이 [batch_size, seq_len]인 이진 배열입니다. 마스크 값이 0인 g-값은 버려집니다.

**반환값:**

형상이 [batch_size]인 p(watermarked | g_values).


### `transformers.SynthIDTextWatermarkingConfig` {#transformers.SynthIDTextWatermarkingConfig}

```python
class transformers.SynthIDTextWatermarkingConfig(
    ngram_len: int,
    keys: list[int],
    context_history_size: int = 1024,
    sampling_table_seed: int = 0,
    sampling_table_size: int = 2 ** 16,
    skip_first_ngram_calls: bool = False,
    debug_mode: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L1547)

워터마크 생성을 위한 인수를 담는 클래스로, `generate` 중에 `GenerationConfig`로 전달해야 합니다. 인수에 대한 자세한 내용은 [이 논문](https://www.nature.com/articles/s41586-024-08025-4)을 참고하세요.

**매개변수:**

- **`ngram_len`** (`int`):

    N-그램 길이입니다.

- **`keys`** (`list[int]`):

    워터마킹 키의 시퀀스로, 깊이마다 하나입니다.

- **`context_history_size`** (`int`, *선택*, 기본값 1024):

    이미 본 컨텍스트를 추적하는 텐서의 크기입니다.

- **`sampling_table_seed`** (`int`, *선택*, 기본값 0):

    샘플링 테이블을 생성할 무작위 시드입니다.

- **`sampling_table_size`** (`int`, *선택*, 기본값 65536):

    샘플링 테이블의 크기입니다.

- **`skip_first_ngram_calls`** (`bool`, *선택*, 기본값 `False`):

    첫 번째 n-그램 호출을 건너뛸지 여부입니다.

- **`debug_mode`** (`bool`, *선택*, 기본값 `False`):

    워터마킹 수정을 적용하기 전에 로짓을 균일한 값으로 수정합니다. 구현을 테스트하기 위한 것입니다.

**예제:**

```python
>>> from transformers import AutoModelForCausalLM, AutoTokenizer, SynthIDTextWatermarkingConfig

>>> tokenizer = AutoTokenizer.from_pretrained('google/gemma-2-2b', padding_side="left")
>>> model = AutoModelForCausalLM.from_pretrained('google/gemma-2-2b')

>>> # SynthID Text configuration
>>> watermarking_config = SynthIDTextWatermarkingConfig(
...     keys=[654, 400, 836, 123, 340, 443, 597, 160, 57],
...     ngram_len=5,
... )

>>> # Generation with watermarking
>>> tokenized_prompts = tokenizer(["Once upon a time, "], return_tensors="pt", padding=True)
>>> output_sequences = model.generate(
...     **tokenized_prompts, watermarking_config=watermarking_config, do_sample=True, max_new_tokens=10
... )
>>> watermarked_text = tokenizer.batch_decode(output_sequences, skip_special_tokens=True)
```


### `transformers.SynthIDTextWatermarkDetector` {#transformers.SynthIDTextWatermarkDetector}

```python
class transformers.SynthIDTextWatermarkDetector(
    detector_module: BayesianDetectorModel,
    logits_processor: SynthIDTextWatermarkLogitsProcessor,
    tokenizer: Any,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/watermarking.py#L492)

SynthID 텍스트 워터마크 탐지기 클래스입니다.

이 클래스는 학습된 베이지안 탐지기 모듈로 초기화해야 합니다. 이 탐지기 모듈을 학습/저장/불러오는 예는 examples/synthid_text/detector_training.py 스크립트를 확인하세요. 이 폴더에는 이 탐지기의 사용 사례 예도 있습니다.

**매개변수:**

- **`detector_module`** ([`BayesianDetectorModel`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.BayesianDetectorModel)):

    매개변수로 초기화한 베이지안 탐지기 모듈 객체입니다. 사용법은 https://github.com/huggingface/transformers-research-projects/tree/main/synthid_text 를 확인하세요.

- **`logits_processor`** (`SynthIDTextWatermarkLogitsProcessor`):

    워터마킹에 사용한 로짓 프로세서입니다.

- **`tokenizer`** (`Any`):

    모델에 사용한 토크나이저입니다.

**예제:**

```python
>>> from transformers import (
...     AutoTokenizer, BayesianDetectorModel, SynthIDTextWatermarkLogitsProcessor, SynthIDTextWatermarkDetector
... )

>>> # Load the detector. See https://github.com/huggingface/transformers-research-projects/tree/main/synthid_text for training a detector.
>>> detector_model = BayesianDetectorModel.from_pretrained("joaogante/dummy_synthid_detector")
>>> logits_processor = SynthIDTextWatermarkLogitsProcessor(
...     **detector_model.config.watermarking_config, device="cpu"
... )
>>> tokenizer = AutoTokenizer.from_pretrained(detector_model.config.model_name)
>>> detector = SynthIDTextWatermarkDetector(detector_model, logits_processor, tokenizer)

>>> # Test whether a certain string is watermarked
>>> test_input = tokenizer(["This is a test input"], return_tensors="pt")
>>> is_watermarked = detector(test_input.input_ids)
```

[]()

#### `__call__`

```python
__call__(tokenized_outputs: torch.Tensor)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/watermarking.py#L539)


## 컴파일 유틸리티


### `transformers.CompileConfig` {#transformers.CompileConfig}

```python
class transformers.CompileConfig(
    fullgraph: bool = False,
    dynamic: bool | None = None,
    backend: str | Callable = 'inductor',
    mode: str = 'reduce-overhead',
    options: dict | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L1639)

`generate`에서 자동 컴파일을 사용할 때 `torch.compile` 동작과 관련된 인수를 담는 클래스입니다. 인수에 대한 자세한 내용은 [`torch.compile`](https://pytorch.org/docs/stable/generated/torch.compile.html)을 참고하세요.

**매개변수:**

- **`fullgraph`** (`bool`, *선택*, 기본값 `False`):

    False(기본값)이면 최적화할 수 있는 컴파일 가능한 영역을 찾으려고 시도합니다. True이면 함수 전체를 단일 그래프로 캡처할 수 있어야 합니다. 이것이 불가능하면(즉 그래프 중단이 있으면) 오류가 발생합니다.

- **`dynamic`** (`bool` 또는 `None`, *선택*):

    동적 형상 그래프를 사용하려고 시도할지 여부입니다.

- **`backend`** (`str` 또는 `Callable`, *선택*, 기본값 `"inductor"`):

    사용할 백엔드입니다.

- **`mode`** (`str`, *선택*, 기본값 `"reduce-overhead"`):

    성능과 오버헤드 사이의 균형을 제어합니다.

- **`options`** (`dict`, *선택*):

    백엔드에 전달할 옵션의 딕셔너리입니다.

**예제:**

```python
>>> from transformers import AutoModelForCausalLM, AutoTokenizer, CompileConfig

>>> tokenizer = AutoTokenizer.from_pretrained('google/gemma-2-2b')
>>> model = AutoModelForCausalLM.from_pretrained('google/gemma-2-2b').cuda()

>>> # Automatic compile configuration, used with static cache
>>> compile_config = CompileConfig(dynamic=True)

>>> # Generation with static cache and compile config
>>> input = tokenizer.encode("Hello there, how", return_tensors="pt").cuda()
>>> output = model.generate(
...     input, do_sample=False, max_new_tokens=300, cache_implementation="static", compile_config=compile_config
... )
>>> output_text = tokenizer.batch_decode(output, skip_special_tokens=True)[0]
```
