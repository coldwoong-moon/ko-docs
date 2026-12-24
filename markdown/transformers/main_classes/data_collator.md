<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데이터 콜레이터

데이터 콜레이터는 데이터셋 요소의 리스트를 입력으로 사용해 배치를 구성하는 객체입니다. 이 요소는 `train_dataset` 또는 `eval_dataset`의 요소와 같은 타입입니다.

배치를 만들기 위해 데이터 콜레이터는 패딩 같은 처리를 적용할 수 있습니다. 일부([`DataCollatorForLanguageModeling`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorForLanguageModeling) 등)는 구성한 배치에 무작위 마스킹 같은 무작위 데이터 증강도 적용합니다.

사용 예는 [예제 노트북](https://github.com/huggingface/notebooks/tree/main/examples)에서 찾을 수 있습니다.

## 기본 데이터 콜레이터


### `transformers.data.data_collator.default_data_collator` {#transformers.data.data_collator.default_data_collator}

```python
transformers.data.data_collator.default_data_collator(
    features: list[InputDataClass],
    return_tensors='pt',
) -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L72)

딕셔너리와 비슷한 객체의 배치를 단순히 모으고, 다음 이름의 키가 있을 수 있는 경우 특별히 처리하는 매우 단순한 데이터 콜레이터입니다.

- `label`: 객체마다 단일 값(int 또는 float)을 처리합니다
- `label_ids`: 객체마다 값의 리스트를 처리합니다

추가 전처리는 하지 않습니다. 입력 객체의 프로퍼티 이름이 모델의 해당 입력으로 사용됩니다. 어떻게 유용한지는 glue와 ner의 예를 참고하세요.


## DefaultDataCollator


### `transformers.data.data_collator.DefaultDataCollator` {#transformers.data.data_collator.DefaultDataCollator}

```python
class transformers.data.data_collator.DefaultDataCollator(return_tensors: str = 'pt')
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L96)

딕셔너리와 비슷한 객체의 배치를 단순히 모으고, 다음 이름의 키가 있을 수 있는 경우 특별히 처리하는 매우 단순한 데이터 콜레이터입니다.

- `label`: 객체마다 단일 값(int 또는 float)을 처리합니다
- `label_ids`: 객체마다 값의 리스트를 처리합니다

추가 전처리는 하지 않습니다. 입력 객체의 프로퍼티 이름이 모델의 해당 입력으로 사용됩니다. 어떻게 유용한지는 glue와 ner의 예를 참고하세요.

default_data_collator처럼 순수한 함수가 아니라 (다른 데이터 콜레이터처럼) 객체입니다. 초기화할 때 return_tensors 값을 설정해야 하는 경우 유용합니다.

**매개변수:**

- **`return_tensors`** (`str`, *선택*, 기본값 `"pt"`):

    반환할 텐서의 유형입니다. 허용되는 값은 "np" 또는 "pt"입니다.


## DataCollatorWithPadding


### `transformers.data.data_collator.DataCollatorWithPadding` {#transformers.data.data_collator.DataCollatorWithPadding}

```python
class transformers.data.data_collator.DataCollatorWithPadding(
    tokenizer: PreTrainedTokenizerBase,
    padding: bool | str | PaddingStrategy = True,
    max_length: int | None = None,
    pad_to_multiple_of: int | None = None,
    return_tensors: str = 'pt',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L192)

받은 입력을 동적으로 패딩하는 데이터 콜레이터입니다.

**매개변수:**

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer) 또는 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)):

    데이터를 인코딩하는 데 사용할 토크나이저입니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `True`):

    반환된 시퀀스를 패딩하는 전략을 (모델의 패딩 쪽과 패딩 인덱스에 따라) 다음 중에서 선택합니다.

    - `True` 또는 `'longest'`(기본값): 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`: 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`max_length`** (`int`, *선택*):

    반환되는 리스트의 최대 길이이자 선택적으로 패딩 길이입니다(위 참고).

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다.

    컴퓨팅 성능이 7.0 이상(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`return_tensors`** (`str`, *선택*, 기본값 `"pt"`):

    반환할 텐서의 유형입니다. 허용되는 값은 "np" 또는 "pt"입니다.


## DataCollatorForTokenClassification


### `transformers.data.data_collator.DataCollatorForTokenClassification` {#transformers.data.data_collator.DataCollatorForTokenClassification}

```python
class transformers.data.data_collator.DataCollatorForTokenClassification(
    tokenizer: PreTrainedTokenizerBase,
    padding: bool | str | PaddingStrategy = True,
    max_length: int | None = None,
    pad_to_multiple_of: int | None = None,
    label_pad_token_id: int = -100,
    return_tensors: str = 'pt',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L244)

받은 입력과 레이블을 동적으로 패딩하는 데이터 콜레이터입니다.

**매개변수:**

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer) 또는 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)):

    데이터를 인코딩하는 데 사용할 토크나이저입니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `True`):

    반환된 시퀀스를 패딩하는 전략을 (모델의 패딩 쪽과 패딩 인덱스에 따라) 다음 중에서 선택합니다.

    - `True` 또는 `'longest'`(기본값): 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`: 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`max_length`** (`int`, *선택*):

    반환되는 리스트의 최대 길이이자 선택적으로 패딩 길이입니다(위 참고).

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다.

    컴퓨팅 성능이 7.0 이상(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`label_pad_token_id`** (`int`, *선택*, 기본값 -100):

    레이블을 패딩할 때 사용할 id입니다(-100은 PyTorch 손실 함수가 자동으로 무시함).

- **`return_tensors`** (`str`, *선택*, 기본값 `"pt"`):

    반환할 텐서의 유형입니다. 허용되는 값은 "np" 또는 "pt"입니다.


## DataCollatorForSeq2Seq


### `transformers.data.data_collator.DataCollatorForSeq2Seq` {#transformers.data.data_collator.DataCollatorForSeq2Seq}

```python
class transformers.data.data_collator.DataCollatorForSeq2Seq(
    tokenizer: PreTrainedTokenizerBase,
    model: Any | None = None,
    padding: bool | str | PaddingStrategy = True,
    max_length: int | None = None,
    pad_to_multiple_of: int | None = None,
    label_pad_token_id: int = -100,
    return_tensors: str = 'pt',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L492)

받은 입력과 레이블을 동적으로 패딩하는 데이터 콜레이터입니다.

**매개변수:**

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer) 또는 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)):

    데이터를 인코딩하는 데 사용할 토크나이저입니다.

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel), *선택*):

    학습 중인 모델입니다. 설정되어 있고 *prepare_decoder_input_ids_from_labels*가 있으면 이를 사용해 *decoder_input_ids*를 준비합니다.

    *label_smoothing*을 사용할 때 손실을 두 번 계산하지 않도록 하는 데 유용합니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `True`):

    반환된 시퀀스를 패딩하는 전략을 (모델의 패딩 쪽과 패딩 인덱스에 따라) 다음 중에서 선택합니다.

    - `True` 또는 `'longest'`(기본값): 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`: 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`max_length`** (`int`, *선택*):

    반환되는 리스트의 최대 길이이자 선택적으로 패딩 길이입니다(위 참고).

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다.

    컴퓨팅 성능이 7.0 이상(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`label_pad_token_id`** (`int`, *선택*, 기본값 -100):

    레이블을 패딩할 때 사용할 id입니다(-100은 PyTorch 손실 함수가 자동으로 무시함).

- **`return_tensors`** (`str`, *선택*, 기본값 `"pt"`):

    반환할 텐서의 유형입니다. 허용되는 값은 "np" 또는 "pt"입니다.


## DataCollatorForLanguageModeling


### `transformers.data.data_collator.DataCollatorForLanguageModeling` {#transformers.data.data_collator.DataCollatorForLanguageModeling}

```python
class transformers.data.data_collator.DataCollatorForLanguageModeling(
    tokenizer: PreTrainedTokenizerBase,
    mlm: bool = True,
    whole_word_mask: bool = False,
    mlm_probability: float | None = 0.15,
    mask_replace_prob: float = 0.8,
    random_replace_prob: float = 0.1,
    pad_to_multiple_of: int | None = None,
    return_tensors: str = 'pt',
    seed: int | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L624)

언어 모델링에 사용하는 데이터 콜레이터입니다. 입력의 길이가 모두 같지 않으면 배치의 최대 길이에 맞춰 동적으로 패딩합니다.

**매개변수:**

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer) 또는 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)):

    데이터를 인코딩하는 데 사용할 토크나이저입니다.

- **`mlm`** (`bool`, *선택*, 기본값 `True`):

    마스크드 언어 모델링을 사용할지 여부입니다. `False`로 설정하면 레이블은 입력과 같으며 패딩 토큰은 (-100으로 설정되어) 무시됩니다. 그렇지 않으면 마스킹되지 않은 토큰의 레이블은 -100이고, 마스킹된 토큰의 레이블은 예측할 값입니다.

- **`whole_word_mask`** (`bool`, *선택*, 기본값 `False`):

    개별 토큰 대신 전체 단어를 마스킹할지 여부입니다.

- **`mlm_probability`** (`float`, *선택*, 기본값 0.15):

    `mlm`이 `True`로 설정된 경우 입력의 토큰을 (무작위로) 마스킹할 확률입니다.

- **`mask_replace_prob`** (`float`, *선택*, 기본값 0.8):

    마스킹된 토큰을 토크나이저의 마스크 토큰(예: `[MASK]`)으로 바꿀 확률입니다. 기본값은 0.8로, 마스킹된 토큰의 80%가 `[MASK]`로 바뀐다는 뜻입니다. `mlm`이 `True`로 설정된 경우에만 작동합니다.

- **`random_replace_prob`** (`float`, *선택*, 기본값 0.1):

    마스킹된 토큰을 토크나이저 어휘의 무작위 토큰으로 바꿀 확률입니다. 기본값은 0.1로, 마스킹된 토큰의 10%가 무작위 토큰으로 바뀐다는 뜻입니다. 나머지 마스킹된 토큰(1 - mask_replace_prob - random_replace_prob)은 그대로 둡니다. `mlm`이 `True`로 설정된 경우에만 작동합니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다.

- **`return_tensors`** (`str`):

    반환할 텐서의 유형입니다. 허용되는 값은 "np" 또는 "pt"입니다.

- **`seed`** (`int`, *선택*):

    마스킹용 난수 생성기에 사용할 시드입니다. 제공하지 않으면 전역 RNG를 사용합니다.

!!! tip

    최상의 성능을 위해서는, `return_special_tokens_mask=True` 인수를 사용한 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer) 또는 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)가 반환하는 것처럼 항목이 `"special_tokens_mask"` 키가 있는 딕셔너리 또는 BatchEncoding인 데이터셋과 함께 이 데이터 콜레이터를 사용해야 합니다.

    <Example Options and Expectations>

    1. 기본 동작:
        - `mask_replace_prob=0.8`, `random_replace_prob=0.1`.
        - 마스킹된 토큰의 80%는 `[MASK]`로, 10%는 무작위 토큰으로 바뀌고, 10%는 그대로 남을 것으로 예상됩니다.

    2. 마스킹된 토큰을 모두 `[MASK]`로 바꾸기:
        - `mask_replace_prob=1.0`, `random_replace_prob=0.0`.
        - 마스킹된 토큰이 모두 `[MASK]`로 바뀔 것으로 예상됩니다. 그대로 남거나 무작위 토큰으로 바뀌는 토큰은 없습니다.

    3. `[MASK]`로 바꾸지 않고 무작위 토큰만 사용:
        - `mask_replace_prob=0.0`, `random_replace_prob=1.0`.
        - 마스킹된 토큰이 모두 무작위 토큰으로 바뀔 것으로 예상됩니다. `[MASK]`로 바뀌거나 그대로 남는 토큰은 없습니다.

    4. 균형 잡힌 교체:
        - `mask_replace_prob=0.5`, `random_replace_prob=0.4`.
        - 마스킹된 토큰의 50%는 `[MASK]`로, 40%는 무작위 토큰으로 바뀌고, 10%는 그대로 남을 것으로 예상됩니다.

    !!! note

        `mask_replace_prob`와 `random_replace_prob`의 합은 1을 넘으면 안 됩니다. 합이 1보다 작으면 나머지 비율의 마스킹된 토큰은 그대로 남습니다.


#### `numpy_mask_tokens` {#transformers.data.data_collator.DataCollatorForLanguageModeling.numpy_mask_tokens}

```python
numpy_mask_tokens(
    inputs: Any,
    special_tokens_mask: Any | None = None,
    offset_mapping: Any | None = None,
) -> tuple[Any, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L898)

마스크드 언어 모델링을 위한 마스킹된 토큰 입력/레이블을 준비합니다.

#### `torch_mask_tokens` {#transformers.data.data_collator.DataCollatorForLanguageModeling.torch_mask_tokens}

```python
torch_mask_tokens(
    inputs: Any,
    special_tokens_mask: Any | None = None,
    offset_mapping: Any | None = None,
) -> tuple[Any, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L804)

마스크드 언어 모델링을 위한 마스킹된 토큰 입력/레이블을 준비합니다.


## DataCollatorForPermutationLanguageModeling


### `transformers.data.data_collator.DataCollatorForPermutationLanguageModeling` {#transformers.data.data_collator.DataCollatorForPermutationLanguageModeling}

```python
class transformers.data.data_collator.DataCollatorForPermutationLanguageModeling(
    tokenizer: PreTrainedTokenizerBase,
    plm_probability: float = 1 / 6,
    max_span_length: int = 5,
    return_tensors: str = 'pt',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L1036)

순열 언어 모델링에 사용하는 데이터 콜레이터입니다.

- 토크나이저의 pad_token을 지키며 텐서 배치를 모읍니다
- XLNet에 특화된 절차로 순열 언어 모델링을 위해 배치를 전처리합니다

#### `numpy_mask_tokens` {#transformers.data.data_collator.DataCollatorForPermutationLanguageModeling.numpy_mask_tokens}

```python
numpy_mask_tokens(inputs: Any) -> tuple[Any, Any, Any, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L1162)

특정 시퀀스에서 예측할 마스킹된 토큰은 다음 알고리즘으로 결정합니다.

0. `cur_len = 0`(지금까지 처리한 토큰 수)으로 설정해 시퀀스의 처음부터 시작합니다.
1. `[1, max_span_length]` 구간에서 `span_length`를 샘플링합니다(마스킹할 토큰 범위의 길이).
2. 마스킹할 범위를 둘러싸도록 길이 `context_length = span_length / plm_probability`의 컨텍스트를 확보합니다.
3. `[cur_len, cur_len + context_length - span_length]` 구간에서 시작점 `start_index`를 샘플링하고 `start_index:start_index + span_length` 토큰을 마스킹합니다.
4. `cur_len = cur_len + context_length`로 설정합니다. `cur_len < max_len`이면(즉 시퀀스에 처리할 토큰이 남아 있으면) 1단계부터 반복합니다.

#### `torch_mask_tokens` {#transformers.data.data_collator.DataCollatorForPermutationLanguageModeling.torch_mask_tokens}

```python
torch_mask_tokens(inputs: Any) -> tuple[Any, Any, Any, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L1063)

특정 시퀀스에서 예측할 마스킹된 토큰은 다음 알고리즘으로 결정합니다.

0. `cur_len = 0`(지금까지 처리한 토큰 수)으로 설정해 시퀀스의 처음부터 시작합니다.
1. `[1, max_span_length]` 구간에서 `span_length`를 샘플링합니다(마스킹할 토큰 범위의 길이).
2. 마스킹할 범위를 둘러싸도록 길이 `context_length = span_length / plm_probability`의 컨텍스트를 확보합니다.
3. `[cur_len, cur_len + context_length - span_length]` 구간에서 시작점 `start_index`를 샘플링하고 `start_index:start_index + span_length` 토큰을 마스킹합니다.
4. `cur_len = cur_len + context_length`로 설정합니다. `cur_len < max_len`이면(즉 시퀀스에 처리할 토큰이 남아 있으면) 1단계부터 반복합니다.


## DataCollatorWithFlattening


### `transformers.data.data_collator.DataCollatorWithFlattening` {#transformers.data.data_collator.DataCollatorWithFlattening}

```python
class transformers.data.data_collator.DataCollatorWithFlattening(
    *args,
    return_position_ids=True,
    separator_id=-100,
    return_flash_attn_kwargs=False,
    return_seq_idx=False,
    position_ids_start=0,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L1261)

패딩 없는 방식에 사용하는 데이터 콜레이터입니다. 다음을 수행합니다.

- 전체 미니배치를 형상 [1, total_tokens]의 긴 단일 시퀀스로 이어 붙입니다
- 이어 붙인 `labels` 안에서 `separator_id`로 시퀀스를 구분하며, 기본값은 -100입니다
- 패딩을 추가하지 않으며, 기본적으로 `input_ids`, `labels`, `position_ids`를 반환합니다
- 선택적으로 FlashAttentionKwargs에 포함된 kwargs를 반환합니다
- 선택적으로 각 토큰이 어느 시퀀스에 속하는지 나타내는 seq_idx를 반환합니다

**매개변수:**

- **`return_position_ids`** (`bool`, *선택*, 기본값 `True`):

    평탄화된 시퀀스마다 `position_ids_start`에서 다시 시작하는 `position_ids`를 반환할지 여부입니다.

- **`separator_id`** (`int`, *선택*, 기본값 -100):

    이어 붙인 `labels` 안에서 시퀀스를 구분하는 데 사용할 값입니다.

- **`return_flash_attn_kwargs`** (`bool`, *선택*, 기본값 `False`):

    FlashAttention이 사용하는 시퀀스 경계 kwargs(`cu_seq_lens_q`, `cu_seq_lens_k`, `max_length_q`, `max_length_k`)를 반환할지 여부입니다.

- **`return_seq_idx`** (`bool`, *선택*, 기본값 `False`):

    각 토큰이 속한 시퀀스를 나타내는 `seq_idx`를 반환할지 여부입니다.

- **`position_ids_start`** (`int`, *선택*, 기본값 0):

    모든 시퀀스의 첫 번째 토큰에 부여할 위치 id입니다.

!!! warning

    `DataCollatorWithFlattening`을 사용하면 전체 미니배치가 긴 단일 시퀀스로 평탄화됩니다. 어텐션 계산이 이를 처리할 수 있는지 확인하세요!


!!! warning

    모든 모델이 위치 id를 직접 계산할 때 위치 번호를 0부터 매기는 것은 아닙니다. RoBERTa 계열 아키텍처(그중에서도 `roberta`, `xlm_roberta`, `camembert`, `mpnet`, 그리고 절대 위치 임베딩을 사용하는 `esm`)는 `padding_idx + 1`에서 시작하며, 이는 보통 2입니다. 이러한 모델에 기본값인 0부터 시작하는 `position_ids`를 전달하면 위치 임베딩이 조용히 밀려 출력 품질이 떨어지므로, 해당 모델에 맞게 `position_ids_start`를 설정하세요.


## DataCollatorForMultipleChoice


### `transformers.data.data_collator.DataCollatorForMultipleChoice` {#transformers.data.data_collator.DataCollatorForMultipleChoice}

```python
class transformers.data.data_collator.DataCollatorForMultipleChoice(
    tokenizer: PreTrainedTokenizerBase,
    padding: bool | str | PaddingStrategy = True,
    max_length: int | None = None,
    pad_to_multiple_of: int | None = None,
    return_tensors: str = 'pt',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/data/data_collator.py#L423)

객관식을 위해 중첩된 예제의 배치를 동적으로 패딩하여 모든 예제의 모든 선택지가 같은 길이를 갖게 하는 데이터 콜레이터입니다.

**매개변수:**

- **`tokenizer`** ([`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer) 또는 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)):

    데이터를 인코딩하는 데 사용할 토크나이저입니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `True`):

    반환된 시퀀스를 패딩하는 전략을 모델의 패딩 쪽과 패딩 인덱스에 따라 다음 중에서 선택합니다.

    - `True` 또는 `'longest'`: 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`(기본값): 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`max_length`** (`int`, *선택*):

    반환되는 리스트의 최대 길이이자 선택적으로 패딩 길이입니다(위 참고).

- **`pad_to_multiple_of`** (`int`, *선택*):

    제공한 값의 배수로 시퀀스를 패딩합니다.

    컴퓨팅 성능이 7.5 이상(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`return_tensors`** (`str`, *선택*, 기본값 `"pt"`):

    반환할 텐서의 유형입니다. 허용되는 값은 "np" 또는 "pt"입니다.
