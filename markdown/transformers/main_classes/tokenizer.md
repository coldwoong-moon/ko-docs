<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 토크나이저

토크나이저는 모델의 입력을 준비하는 일을 맡습니다. 라이브러리에는 모든 모델의 토크나이저가 들어 있습니다. 대부분의 토크나이저는 두 가지 형태로 제공됩니다. 하나는 완전한 Python 구현이고, 다른 하나는 Rust 라이브러리 [🤗 Tokenizers](https://github.com/huggingface/tokenizers)를 기반으로 한 "Fast" 구현입니다. "Fast" 구현은 다음을 제공합니다.

1. 특히 배치 토큰화를 할 때 상당한 속도 향상
2. 원래 문자열(문자와 단어)과 토큰 공간 사이를 매핑하는 추가 메서드(예: 주어진 문자를 포함하는 토큰의 인덱스나 주어진 토큰에 해당하는 문자 범위 가져오기)

기본 클래스 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)와 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)는 문자열 입력을 모델 입력으로 인코딩하고(아래 참고), 로컬 파일이나 디렉터리 또는 (HuggingFace의 AWS S3 저장소에서 내려받는) 라이브러리가 제공하는 사전 학습된 토크나이저로부터 Python 및 "Fast" 토크나이저를 인스턴스화하고 저장하는 공통 메서드를 구현합니다. 둘 다 공통 메서드를 담고 있는 [`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase)에 의존합니다.

따라서 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)와 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)는 모든 토크나이저를 사용하기 위한 주요 메서드를 구현합니다.

- 토큰화(문자열을 하위 단어 토큰 문자열로 분할), 토큰 문자열과 ID 사이의 상호 변환, 인코딩/디코딩(즉 토큰화하고 정수로 변환)
- 기반 구조(BPE, SentencePiece 등)와 무관한 방식으로 어휘에 새 토큰 추가
- 특수 토큰(마스크, 문장 시작 등) 관리: 특수 토큰을 추가하고, 쉽게 접근할 수 있도록 토크나이저의 어트리뷰트에 할당하고, 토큰화 중에 분할되지 않도록 보장

[`decode`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.decode)는 단일 ID 시퀀스 또는 시퀀스의 배치를 받습니다. [`batch_decode`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.batch_decode)는 하위 호환성을 위해 유지되며 배치를 기대합니다. 빈 배치는 빈 리스트를 반환하고, 단일 시퀀스를 전달하는 것은 사용 중단되었으므로 대신 `decode`를 사용하세요.

[`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding)은 [`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase)의 인코딩 메서드(`__call__`, `encode_plus`, `batch_encode_plus`)의 출력을 담으며, Python 딕셔너리에서 파생되었습니다. 토크나이저가 순수 Python 토크나이저이면 이 클래스는 표준 Python 딕셔너리처럼 동작하고, 이 메서드들이 계산한 여러 모델 입력(`input_ids`, `attention_mask` 등)을 담습니다. 토크나이저가 "Fast" 토크나이저이면(즉 HuggingFace [tokenizers 라이브러리](https://github.com/huggingface/tokenizers)를 기반으로 하면), 이 클래스는 원래 문자열(문자와 단어)과 토큰 공간 사이를 매핑하는 데 사용할 수 있는 여러 고급 정렬 메서드(예: 주어진 문자를 포함하는 토큰의 인덱스나 주어진 토큰에 해당하는 문자 범위 가져오기)를 추가로 제공합니다.

## 멀티모달 토크나이저

이와 별도로 각 토크나이저는 "멀티모달" 토크나이저가 될 수 있습니다. 이는 토크나이저가 쉽게 접근할 수 있도록 관련된 모든 특수 토큰을 토크나이저 어트리뷰트로 가지고 있다는 뜻입니다. 예를 들어 LLaVA 같은 비전 언어 모델에서 토크나이저를 불러오면, `tokenizer.image_token_id`에 접근해 자리표시자로 사용되는 특수 이미지 토큰을 얻을 수 있습니다.

어떤 유형의 토크나이저에서든 추가 특수 토큰을 활성화하려면 다음 줄을 추가하고 토크나이저를 저장해야 합니다. 추가 특수 토큰은 모달리티와 관련될 필요가 없으며, 모델이 자주 접근해야 하는 무엇이든 될 수 있습니다. 아래 코드에서 `output_dir`의 토크나이저는 특수 토큰 세 개에 추가로 직접 접근할 수 있습니다.

```python
vision_tokenizer = AutoTokenizer.from_pretrained(
    "llava-hf/llava-1.5-7b-hf",
    extra_special_tokens={"image_token": "<image>", "boi_token": "<image_start>", "eoi_token": "<image_end>"}
)
print(vision_tokenizer.image_token, vision_tokenizer.image_token_id)
("<image>", 32000)
```

## PreTrainedTokenizer


### `transformers.PreTrainedTokenizer` {#transformers.PreTrainedTokenizer}

```python
class transformers.PreTrainedTokenizer(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L405)

모든 느린 토크나이저의 기본 클래스입니다.

[`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase)를 상속합니다.

토큰화와 특수 토큰에 관한 모든 공유 메서드뿐 아니라 사전 학습된 토크나이저를 내려받고 캐시하고 불러오는 메서드와 어휘에 토큰을 추가하는 메서드도 처리합니다.

이 클래스는 또한 모든 토크나이저 위에서 추가된 토큰을 통합된 방식으로 담고 있으므로, 여러 기반 딕셔너리 구조(BPE, sentencepiece...)의 개별 어휘 확장 메서드를 처리할 필요가 없습니다.

클래스 어트리뷰트(파생 클래스가 재정의)

- **vocab_files_names** (`dict[str, str]`) -- 모델에 필요한 각 어휘 파일의 `__init__` 키워드 이름을 키로, 연결된 파일을 저장할 파일 이름(문자열)을 값으로 갖는 딕셔너리입니다.
- **pretrained_vocab_files_map** (`dict[str, dict[str, str]]`) -- 딕셔너리의 딕셔너리입니다. 상위 키는 모델에 필요한 각 어휘 파일의 `__init__` 키워드 이름이고, 하위 키는 사전 학습된 모델의 `short-cut-names`이며, 연결된 값은 해당 사전 학습된 어휘 파일의 `url`입니다.
- **model_input_names** (`list[str]`) -- 모델의 순방향 패스가 기대하는 입력의 리스트입니다.
- **padding_side** (`str`) -- 모델에 패딩을 적용할 쪽의 기본값입니다. `'right'` 또는 `'left'`여야 합니다.
- **truncation_side** (`str`) -- 모델에 잘라내기를 적용할 쪽의 기본값입니다. `'right'` 또는 `'left'`여야 합니다.

**매개변수:**

- **`model_max_length`** (`int`, *선택*):

    트랜스포머 모델 입력의 최대 길이(토큰 수)입니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.from_pretrained)로 토크나이저를 불러오면 `max_model_input_sizes`에 연결된 모델에 대해 저장된 값으로 설정됩니다(위 참고). 값을 제공하지 않으면 기본값은 VERY_LARGE_INTEGER(`int(1e30)`)입니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`truncation_side`** (`str`, *선택*):

    모델에 잘라내기를 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`chat_template`** (`str`, *선택*):

    채팅 메시지 리스트의 형식을 지정하는 데 사용할 Jinja 템플릿 문자열입니다. 전체 설명은 https://huggingface.co/docs/transformers/chat_templating 을 참고하세요.

- **`model_input_names`** (`list[string]`, *선택*):

    모델의 순방향 패스가 받는 입력의 리스트입니다(예: `"token_type_ids"` 또는 `"attention_mask"`). 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`bos_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    문장의 시작을 나타내는 특수 토큰입니다.

- **`eos_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    문장의 끝을 나타내는 특수 토큰입니다.

- **`unk_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    어휘에 없는 토큰을 나타내는 특수 토큰입니다.

- **`sep_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    같은 입력 안에서 서로 다른 두 문장을 구분하는 특수 토큰입니다(예: BERT에서 사용).

- **`pad_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    배치 처리를 위해 토큰 배열의 크기를 같게 만드는 데 사용하는 특수 토큰입니다. 어텐션 메커니즘이나 손실 계산에서는 무시됩니다.

- **`cls_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    입력의 클래스를 나타내는 특수 토큰입니다(예: BERT에서 사용).

- **`mask_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    마스킹된 토큰을 나타내는 특수 토큰입니다(BERT처럼 마스크드 언어 모델링 사전 학습 목표에서 사용). `self.mask_token`과 `self.mask_token_id`에 연결됩니다.

- **`extra_special_tokens`** (`str`의 리스트 또는 `tokenizers.AddedToken`, *선택*):

    모델별 추가 특수 토큰의 리스트입니다. `skip_special_tokens`를 True로 설정해 디코딩할 때 건너뛰도록 하려면 여기에 추가하세요. 어휘에 없으면 어휘의 끝에 추가됩니다.

- **`split_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    토큰화 과정에서 특수 토큰을 분할할지 여부입니다. 전달하면 토크나이저의 내부 상태에 영향을 줍니다. 기본 동작은 특수 토큰을 분할하지 않는 것입니다. 즉 `<s>`가 `bos_token`이면 `tokenizer.tokenize("<s>") = ['<s>`]입니다. 반면 `split_special_tokens=True`이면 `tokenizer.tokenize("<s>")`는 `['<','s', '>']`가 됩니다.

[]()

#### `__call__`

```python
__call__(
    text: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    text_pair: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    text_target: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    text_pair_target: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    add_special_tokens: bool = True,
    padding: bool | str | PaddingStrategy = False,
    truncation: bool | str | TruncationStrategy | None = None,
    max_length: int | None = None,
    stride: int = 0,
    is_split_into_words: bool = False,
    pad_to_multiple_of: int | None = None,
    padding_side: str | None = None,
    return_tensors: str | TensorType | None = None,
    return_token_type_ids: bool | None = None,
    return_attention_mask: bool | None = None,
    return_overflowing_tokens: bool = False,
    return_special_tokens_mask: bool = False,
    return_offsets_mapping: bool = False,
    return_length: bool = False,
    verbose: bool = True,
    tokenizer_kwargs: dict[str, Any] | None = None,
    **kwargs,
) -> BatchEncoding
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2463)

하나 이상의 시퀀스 또는 하나 이상의 시퀀스 쌍을 토큰화하고 모델에 맞게 준비하는 주요 메서드입니다.

**매개변수:**

- **`text`** (`str`, `list[str]`, `list[list[str]]`, *선택*):

    인코딩할 시퀀스 또는 시퀀스 배치입니다. 각 시퀀스는 문자열이거나 문자열 리스트(미리 토큰화된 문자열)일 수 있습니다. 시퀀스를 문자열 리스트(미리 토큰화됨)로 제공하는 경우 `is_split_into_words=True`를 설정해야 합니다(시퀀스 배치와의 모호함을 없애기 위함).

- **`text_pair`** (`str`, `list[str]`, `list[list[str]]`, *선택*):

    인코딩할 시퀀스 또는 시퀀스 배치입니다. 각 시퀀스는 문자열이거나 문자열 리스트(미리 토큰화된 문자열)일 수 있습니다. 시퀀스를 문자열 리스트(미리 토큰화됨)로 제공하는 경우 `is_split_into_words=True`를 설정해야 합니다(시퀀스 배치와의 모호함을 없애기 위함).

- **`text_target`** (`str`, `list[str]`, `list[list[str]]`, *선택*):

    목표 텍스트로 인코딩할 시퀀스 또는 시퀀스 배치입니다. 각 시퀀스는 문자열이거나 문자열 리스트(미리 토큰화된 문자열)일 수 있습니다. 시퀀스를 문자열 리스트(미리 토큰화됨)로 제공하는 경우 `is_split_into_words=True`를 설정해야 합니다(시퀀스 배치와의 모호함을 없애기 위함).

- **`text_pair_target`** (`str`, `list[str]`, `list[list[str]]`, *선택*):

    목표 텍스트로 인코딩할 시퀀스 또는 시퀀스 배치입니다. 각 시퀀스는 문자열이거나 문자열 리스트(미리 토큰화된 문자열)일 수 있습니다. 시퀀스를 문자열 리스트(미리 토큰화됨)로 제공하는 경우 `is_split_into_words=True`를 설정해야 합니다(시퀀스 배치와의 모호함을 없애기 위함).

- **`tokenizer_kwargs`** (`dict[str, Any]`, *선택*):

    토크나이저에 전달할 추가 kwargs입니다. 명시적 매개변수 및 다른 kwargs와 병합되며, 명시적 매개변수가 우선합니다.

- **`add_special_tokens`** (`bool`, *선택*, 기본값 `True`):

    시퀀스를 인코딩할 때 특수 토큰을 추가할지 여부입니다. 입력 id에 자동으로 추가되는 토큰을 정의하는 기반 함수 `PretrainedTokenizerBase.build_inputs_with_special_tokens`를 사용합니다. `bos` 또는 `eos` 토큰을 자동으로 추가하고 싶을 때 유용합니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `False`):

    패딩을 활성화하고 제어합니다. 다음 값을 받습니다.

    - `True` 또는 `'longest'`: 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`(기본값): 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`truncation`** (`bool`, `str` 또는 [`TruncationStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.TruncationStrategy), *선택*, 기본값 `False`):

    잘라내기를 활성화하고 제어합니다. 다음 값을 받습니다.

    - `True` 또는 `'longest_first'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍에서 가장 긴 시퀀스의 토큰을 하나씩 제거하며 잘라냅니다.
    - `'only_first'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍의 첫 번째 시퀀스만 잘라냅니다.
    - `'only_second'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍의 두 번째 시퀀스만 잘라냅니다.
    - `False` 또는 `'do_not_truncate'`(기본값): 잘라내지 않습니다(즉 모델의 최대 허용 입력 크기보다 긴 시퀀스가 있는 배치를 출력할 수 있음).

- **`max_length`** (`int`, *선택*):

    잘라내기/패딩 매개변수 중 하나가 사용할 최대 길이를 제어합니다.

    설정하지 않거나 `None`으로 설정하면, 잘라내기/패딩 매개변수 중 하나에 최대 길이가 필요할 때 미리 정의된 모델 최대 길이를 사용합니다. 모델에 특정한 최대 입력 길이가 없으면(XLNet 등) 최대 길이까지의 잘라내기/패딩은 비활성화됩니다.

- **`stride`** (`int`, *선택*, 기본값 0):

    `max_length`와 함께 숫자로 설정하면, `return_overflowing_tokens=True`일 때 반환되는 초과 토큰에 잘린 시퀀스의 끝부분 토큰 일부가 포함되어 잘린 시퀀스와 초과 시퀀스가 어느 정도 겹치게 됩니다. 이 인수의 값은 겹치는 토큰 수를 정의합니다.

- **`is_split_into_words`** (`bool`, *선택*, 기본값 `False`):

    입력이 이미 미리 토큰화되어 있는지(예: 단어로 분할됨) 여부입니다. `True`로 설정하면 토크나이저는 입력이 이미 단어로 분할되어 있다고 가정하고(예: 공백 기준 분할) 이를 토큰화합니다. NER이나 토큰 분류에 유용합니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다. `padding`이 활성화되어 있어야 합니다. 컴퓨팅 성능이 `>= 7.5`(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 파이썬 정수 리스트 대신 텐서를 반환합니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: Numpy `np.ndarray` 객체를 반환합니다.

- **`return_token_type_ids`** (`bool`, *선택*):

    토큰 유형 ID를 반환할지 여부입니다. 기본값으로 두면 `return_outputs` 어트리뷰트로 정의된 해당 토크나이저의 기본값에 따라 토큰 유형 ID를 반환합니다.

    [토큰 유형 ID란?](../glossary.md#token-type-ids)

- **`return_attention_mask`** (`bool`, *선택*):

    어텐션 마스크를 반환할지 여부입니다. 기본값으로 두면 `return_outputs` 어트리뷰트로 정의된 해당 토크나이저의 기본값에 따라 어텐션 마스크를 반환합니다.

    [어텐션 마스크란?](../glossary.md#attention-mask)

- **`return_overflowing_tokens`** (`bool`, *선택*, 기본값 `False`):

    초과 토큰 시퀀스를 반환할지 여부입니다. 입력 id 시퀀스 쌍(또는 쌍의 배치)을 `truncation_strategy = longest_first` 또는 `True`와 함께 제공하면 초과 토큰을 반환하는 대신 오류가 발생합니다.

- **`return_special_tokens_mask`** (`bool`, *선택*, 기본값 `False`):

    특수 토큰 마스크 정보를 반환할지 여부입니다.

- **`return_offsets_mapping`** (`bool`, *선택*, 기본값 `False`):

    각 토큰의 `(char_start, char_end)`를 반환할지 여부입니다.

    [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)를 상속하는 빠른 토크나이저에서만 사용할 수 있습니다. 파이썬 토크나이저를 사용하면 이 메서드는 `NotImplementedError`를 발생시킵니다.

- **`return_length`** (`bool`, *선택*, 기본값 `False`):

    인코딩된 입력의 길이를 반환할지 여부입니다.

- **`verbose`** (`bool`, *선택*, 기본값 `True`):

    추가 정보와 경고를 출력할지 여부입니다.

- **`**kwargs`**:

    `self.tokenize()` 메서드에 전달됩니다.

**반환값:** [`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding)

다음 필드가 있는 [`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding):

- **input_ids** -- 모델에 입력할 토큰 id의 리스트.

    [입력 ID란?](../glossary.md#input-ids)

- **token_type_ids** -- 모델에 입력할 토큰 유형 id의 리스트(`return_token_type_ids=True`이거나 *"token_type_ids"*가 `self.model_input_names`에 있는 경우).

    [토큰 유형 ID란?](../glossary.md#token-type-ids)

- **attention_mask** -- 모델이 주의를 기울여야 할 토큰을 지정하는 인덱스의 리스트(`return_attention_mask=True`이거나 *"attention_mask"*가 `self.model_input_names`에 있는 경우).

    [어텐션 마스크란?](../glossary.md#attention-mask)

- **overflowing_tokens** -- 초과 토큰 시퀀스의 리스트(`max_length`를 지정하고 `return_overflowing_tokens=True`인 경우).
- **num_truncated_tokens** -- 잘린 토큰 수(`max_length`를 지정하고 `return_overflowing_tokens=True`인 경우).
- **special_tokens_mask** -- 0과 1의 리스트. 1은 추가된 특수 토큰, 0은 일반 시퀀스 토큰을 나타냅니다(`add_special_tokens=True`이고 `return_special_tokens_mask=True`인 경우).
- **length** -- 입력의 길이(`return_length=True`인 경우).

#### `add_tokens` {#transformers.PreTrainedTokenizer.add_tokens}

```python
add_tokens(
    new_tokens: str | AddedToken | Sequence[str | AddedToken],
    special_tokens: bool = False,
) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L1229)

\#TODO 여기에서 제거할 것! PreTrainedTokenizerBase는 AddedToken을 알지 못해야 합니다.

새 토큰 리스트를 추가합니다. 새 토큰이 어휘에 없으면 어휘의 끝에 추가됩니다. 따라서 추가된 토큰과 토큰화 알고리즘의 어휘에 있는 토큰은 같은 방식으로 처리되지 않습니다.

**매개변수:**

- **`new_tokens`** (`str`, `tokenizers.AddedToken` 또는 *str*이나 `tokenizers.AddedToken`의 시퀀스):

    토큰은 어휘에 아직 없는 경우에만 추가됩니다. `tokenizers.AddedToken`은 문자열 토큰을 감싸 동작을 개별 설정할 수 있게 합니다. 예를 들어 이 토큰이 단일 단어에만 일치해야 하는지, 왼쪽의 모든 공백을 제거해야 하는지, 오른쪽의 모든 공백을 제거해야 하는지 등을 설정할 수 있습니다.

- **`special_tokens`** (`bool`, *선택*, 기본값 `False`):

    토큰이 특수 토큰인지 지정합니다. 주로 정규화 동작을 바꿉니다. 자세한 내용은 HuggingFace tokenizers 라이브러리의 `tokenizers.AddedToken`을 참고하세요.

**반환값:** `int`

어휘에 추가된 토큰 수.

!!! tip

    `prepend_scheme="always"`를 사용하는 `Metaspace` 사전 토크나이저가 있는 빠른 토크나이저(예: NLLB)는 추가된 토큰 뒤에 오는 텍스트 앞에 `"▁"`를 붙입니다. `tokenizer.add_tokens(["abcd"])` 이후 `"abcdgym"`은 `["abcd", "▁gym"]`으로 토큰화되고 `"abcd gym"`으로 디코딩됩니다. 추가된 토큰이 단어 안에 나타날 수 있다면 사전 토크나이저를 `prepend_scheme="first"`로 바꿔 입력의 시작 부분에만 접두사가 붙게 하세요.

    ```python
    from tokenizers import pre_tokenizers

    pre_tokenizer = tokenizer.backend_tokenizer.pre_tokenizer
    tokenizer.backend_tokenizer.pre_tokenizer = pre_tokenizers.Metaspace(
        replacement=pre_tokenizer.replacement, prepend_scheme="first", split=pre_tokenizer.split
    )
    ```


**예제:**

```python
# Let's see how to increase the vocabulary of Bert model and tokenizer
tokenizer = BertTokenizerFast.from_pretrained("google-bert/bert-base-uncased")
model = BertModel.from_pretrained("google-bert/bert-base-uncased")

num_added_toks = tokenizer.add_tokens(["new_tok1", "my_new-tok2"])
print("We have added", num_added_toks, "tokens")
# Notice: resize_token_embeddings expect to receive the full size of the new vocabulary, i.e., the length of the tokenizer.
model.resize_token_embeddings(len(tokenizer))
```

#### `add_special_tokens` {#transformers.PreTrainedTokenizer.add_special_tokens}

```python
add_special_tokens(
    special_tokens_dict: dict[str, str | AddedToken | Sequence[str | AddedToken]],
    replace_extra_special_tokens=True,
) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L1124)

특수 토큰(eos, pad, cls 등)의 딕셔너리를 인코더에 추가하고 클래스 어트리뷰트에 연결합니다. 특수 토큰이 어휘에 없으면 어휘에 추가됩니다(현재 어휘의 마지막 인덱스부터 인덱스가 매겨짐).

어휘에 새 토큰을 추가할 때는 모델의 임베딩 행렬이 토크나이저와 일치하도록 모델의 토큰 임베딩 행렬 크기도 조정해야 합니다.

이렇게 하려면 [`resize_token_embeddings`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.resize_token_embeddings) 메서드를 사용하세요.

`add_special_tokens`를 사용하면 특수 토큰을 여러 방식으로 사용할 수 있습니다.

- 디코딩할 때 `skip_special_tokens = True`를 사용해 특수 토큰을 건너뛸 수 있습니다.
- 토크나이저는 특수 토큰을 신중하게 처리합니다(절대 분할하지 않음). `AddedTokens`와 비슷합니다.
- `tokenizer.cls_token`과 같은 토크나이저 클래스 어트리뷰트로 특수 토큰을 쉽게 참조할 수 있습니다. 덕분에 모델에 구애받지 않는 학습 및 파인튜닝 스크립트를 쉽게 개발할 수 있습니다.

가능한 경우 제공되는 사전 학습된 모델에는 특수 토큰이 이미 등록되어 있습니다(예를 들어 [`BertTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bert#transformers.BertTokenizer)의 `cls_token`은 이미 `'[CLS]'`로 등록되어 있고, XLM의 것도 `'</s>'`로 등록되어 있습니다).

**매개변수:**

- **`special_tokens_dict`** (*str*에서 *str*로의 딕셔너리, `tokenizers.AddedToken` 또는 `Sequence[Union[str, AddedToken]]`):

    키는 미리 정의된 특수 어트리뷰트 리스트 [`bos_token`, `eos_token`, `unk_token`, `sep_token`, `pad_token`, `cls_token`, `mask_token`, `extra_special_tokens`]에 있어야 합니다.

    토큰은 어휘에 아직 없는 경우에만 추가됩니다(토크나이저가 토큰에 `unk_token`의 인덱스를 할당하는지 확인해 검사함).

- **`replace_extra_special_tokens`** (`bool`, *선택*, 기본값 `True`):

    `True`이면 기존 추가 특수 토큰 리스트가 `special_tokens_dict`에 제공된 리스트로 대체됩니다. 그렇지 않으면 `extra_special_tokens`가 확장됩니다. 전자의 경우 토큰은 토크나이저의 전체 어휘에서 제거되지 않으며, 특수 토큰이 아닌 것으로 표시될 뿐입니다. 이는 디코딩할 때 어떤 토큰을 건너뛸지에만 영향을 주며 `added_tokens_encoder`와 `added_tokens_decoder`에는 영향을 주지 않습니다. 즉 이전 `extra_special_tokens`는 여전히 추가된 토큰이며 모델이 분할하지 않습니다.

**반환값:** `int`

어휘에 추가된 토큰 수.

**예제:**

```python
# Let's see how to add a new classification token to GPT-2
tokenizer = GPT2Tokenizer.from_pretrained("openai-community/gpt2")
model = GPT2Model.from_pretrained("openai-community/gpt2")

special_tokens_dict = {"cls_token": "<CLS>"}

num_added_toks = tokenizer.add_special_tokens(special_tokens_dict)
print("We have added", num_added_toks, "tokens")
# Notice: resize_token_embeddings expect to receive the full size of the new vocabulary, i.e., the length of the tokenizer.
model.resize_token_embeddings(len(tokenizer))

assert tokenizer.cls_token == "<CLS>"
```

#### `apply_chat_template` {#transformers.PreTrainedTokenizer.apply_chat_template}

```python
apply_chat_template(
    conversation: list[dict[str, str]] | list[list[dict[str, str]]],
    tools: list[dict | Callable] | None = None,
    documents: list[dict[str, str]] | None = None,
    chat_template: str | None = None,
    add_generation_prompt: bool = False,
    continue_final_message: bool | str = False,
    tokenize: bool = True,
    sanitize_control_tokens: bool | None = None,
    padding: bool | str | PaddingStrategy = False,
    truncation: bool = False,
    max_length: int | None = None,
    return_tensors: str | TensorType | None = None,
    return_dict: bool = True,
    return_assistant_tokens_mask: bool = False,
    tokenizer_kwargs: dict[str, Any] | None = None,
    **kwargs,
) -> str | list[int] | list[str] | list[list[int]] | BatchEncoding
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L3044)

`"role"`과 `"content"` 키가 있는 딕셔너리의 리스트를 토큰 id의 리스트로 변환합니다. 이 메서드는 채팅 모델과 함께 사용하기 위한 것이며, 변환할 때 사용할 형식과 제어 토큰을 결정하기 위해 토크나이저의 chat_template 어트리뷰트를 읽습니다.

**매개변수:**

- **`conversation`** (Union[list[dict[str, str]], list[list[dict[str, str]]]]):

    지금까지의 채팅 기록을 나타내는, "role"과 "content" 키가 있는 딕셔너리의 리스트입니다.

- **`tools`** (`list[Union[Dict, Callable]]`, *선택*):

    모델이 접근할 수 있는 도구(호출 가능한 함수)의 리스트입니다. 템플릿이 함수 호출을 지원하지 않으면 이 인수는 효과가 없습니다. 각 도구는 도구의 이름, 설명, 인수 타입을 제공하는 JSON Schema로 전달해야 합니다. 자세한 내용은 [도구 사용 가이드](../chat_extras.md#passing-tools)를 참고하세요.

- **`documents`** (`list[dict[str, str]]`, *선택*):

    모델이 RAG(검색 증강 생성)를 수행할 때 접근할 수 있는 문서를 나타내는 딕셔너리의 리스트입니다. 템플릿이 RAG를 지원하지 않으면 이 인수는 효과가 없습니다. 각 문서는 "title"과 "text" 키가 있는 딕셔너리로 만드는 것을 권장합니다.

- **`chat_template`** (`str`, *선택*):

    이 변환에 사용할 Jinja 템플릿입니다. 기본적으로 모델의 템플릿을 사용하므로 보통은 이 인수에 아무것도 전달할 필요가 없습니다.

- **`add_generation_prompt`** (bool, *선택*):

    설정하면 어시스턴트 메시지의 시작을 나타내는 토큰이 포함된 프롬프트를 형식화된 출력 뒤에 추가합니다. 모델에서 응답을 생성하고 싶을 때 유용합니다. 이 인수는 채팅 템플릿에 전달되므로, 효과가 있으려면 템플릿에서 지원해야 합니다.

- **`continue_final_message`** (bool 또는 str, *선택*):

    설정하면 채팅의 마지막 메시지가 EOS 토큰 없이 열린 상태로 끝나도록 채팅의 형식을 지정합니다. 모델은 새 메시지를 시작하는 대신 이 메시지를 이어서 작성합니다. 이를 통해 모델 응답의 일부를 "미리 채울" 수 있습니다. 문자열을 전달하면 이어서 작성할 필드의 키로 사용됩니다(예: "reasoning_content"). `add_generation_prompt`와 동시에 사용할 수 없습니다.

- **`tokenize`** (`bool`, 기본값 `True`):

    출력을 토큰화할지 여부입니다. `False`이면 출력은 문자열입니다.

- **`sanitize_control_tokens`** (`bool`, *선택*):

    설정하면 메시지, 도구, 문서 또는 `**kwargs`로 전달된 템플릿 변수에 나타나는 제어 토큰을 일반 텍스트로 인코딩하여, 채팅 템플릿 자체가 작성한 제어 토큰만 토큰으로 인코딩합니다. 기본값은 `tokenizer.sanitize_control_tokens`이며, 모델이 `tokenizer_config.json`에서 설정하지 않는 한 `False`입니다. 이 기본값은 출력을 토큰화하고 `return_assistant_tokens_mask`를 설정하지 않은 경우에만 적용됩니다. 제어 토큰은 토크나이저의 특수 토큰과 `tokenizer.chat_control_tokens`에 있는 추가된 토큰입니다. 이 변수가 설정되지 않은 경우 채팅 템플릿의 텍스트와 문자열 리터럴에 나타나는 추가된 토큰에서 제어 토큰을 추론합니다. 완전한 제어 토큰만 정제하므로, 템플릿이 입력의 문자열을 이어 붙여 제어 토큰을 만드는 경우(예: `'<|' + message['role'] + '|>'`) 그 문자열은 별도로 검증해야 합니다. 딕셔너리 키도 정제하지 않습니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `False`):

    반환된 시퀀스를 패딩하는 전략을 (모델의 패딩 쪽과 패딩 인덱스에 따라) 다음 중에서 선택합니다.

    - `True` 또는 `'longest'`: 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`(기본값): 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`truncation`** (`bool`, 기본값 `False`):

    시퀀스를 최대 길이에서 잘라낼지 여부입니다. tokenize가 `False`이면 효과가 없습니다.

- **`max_length`** (`int`, *선택*):

    패딩 또는 잘라내기에 사용할 최대 길이(토큰 수)입니다. tokenize가 `False`이면 효과가 없습니다. 지정하지 않으면 토크나이저의 `max_length` 어트리뷰트를 기본값으로 사용합니다.

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 특정 프레임워크의 텐서를 반환합니다. tokenize가 `False`이면 효과가 없습니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: NumPy `np.ndarray` 객체를 반환합니다.

- **`return_dict`** (`bool`, 기본값 `True`):

    이름이 있는 출력의 딕셔너리를 반환할지 여부입니다. tokenize가 `False`이면 효과가 없습니다.

- **`tokenizer_kwargs`** (`dict[str: Any]`, *선택*):

    토크나이저에 전달할 추가 kwargs입니다.

- **`return_assistant_tokens_mask`** (`bool`, 기본값 `False`):

    어시스턴트가 생성한 토큰의 마스크를 반환할지 여부입니다. 어시스턴트가 생성한 토큰의 마스크 값은 1이고, 사용자 및 시스템 토큰의 마스크 값은 0입니다. 이 기능은 `{% generation %}` 키워드로 이를 지원하는 채팅 템플릿에서만 사용할 수 있습니다.

- **`**kwargs`**:

    템플릿 렌더러에 전달할 추가 kwargs입니다. 채팅 템플릿에서 접근할 수 있습니다.

**반환값:** `Union[list[int], Dict]`

제어 토큰을 포함해 지금까지의 토큰화된 채팅을 나타내는 토큰 id의 리스트. 이 출력은 직접 또는 `generate()` 같은 메서드를 통해 바로 모델에 전달할 수 있습니다. `return_dict`가 설정되어 있으면 대신 토크나이저 출력의 딕셔너리를 반환합니다.

#### `batch_decode` {#transformers.PreTrainedTokenizer.batch_decode}

```python
batch_decode(
    sequences: list[int] | list[list[int]] | np.ndarray | torch.Tensor,
    skip_special_tokens: bool = False,
    clean_up_tokenization_spaces: bool | None = None,
    **kwargs,
) -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2946)

decode를 호출해 토큰 id 리스트의 리스트를 문자열 리스트로 변환합니다.

이 메서드는 하위 호환성을 위해 제공됩니다. 이제 `decode` 메서드가 배치 입력을 기본으로 처리하므로 `batch_decode` 대신 `decode`를 직접 사용할 수 있습니다.

**매개변수:**

- **`sequences`** (`Union[list[int], list[list[int]], np.ndarray, torch.Tensor]`):

    토큰화된 입력 id의 리스트입니다. `__call__` 메서드로 얻을 수 있습니다.

- **`skip_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    디코딩할 때 특수 토큰을 제거할지 여부입니다.

- **`clean_up_tokenization_spaces`** (`bool`, *선택*):

    토큰화로 생긴 공백을 정리할지 여부입니다. `None`이면 기본값은 `self.clean_up_tokenization_spaces`입니다.

- **`kwargs`** (추가 키워드 인수, *선택*):

    기반 모델별 decode 메서드에 전달됩니다.

**반환값:** `list[str]`

디코딩된 문장의 리스트.

#### `decode` {#transformers.PreTrainedTokenizer.decode}

```python
decode(
    token_ids: int | list[int] | list[list[int]] | np.ndarray | torch.Tensor,
    skip_special_tokens: bool = False,
    **kwargs,
) -> str | list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2898)

토크나이저와 어휘를 사용해 id 시퀀스를 문자열로, 또는 시퀀스 리스트를 문자열 리스트로 변환합니다. 특수 토큰을 제거하고 토큰화로 생긴 공백을 정리하는 옵션이 있습니다.

`self.convert_tokens_to_string(self.convert_ids_to_tokens(token_ids))`를 실행하는 것과 비슷합니다.

**매개변수:**

- **`token_ids`** (`Union[int, list[int], list[list[int]], np.ndarray, torch.Tensor]`):

    토큰화된 입력 id의 단일 시퀀스 또는 배치(시퀀스 리스트)입니다. `__call__` 메서드로 얻을 수 있습니다.

- **`skip_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    디코딩할 때 특수 토큰을 제거할지 여부입니다.

- **`kwargs`** (추가 키워드 인수, *선택*):

    기반 모델별 decode 메서드에 전달됩니다.

**반환값:** `Union[str, list[str]]`

단일 시퀀스이면 디코딩된 문자열, 시퀀스 배치이면 디코딩된 문자열의 리스트.

#### `encode` {#transformers.PreTrainedTokenizer.encode}

```python
encode(
    text: TextInput | PreTokenizedInput | EncodedInput,
    text_pair: TextInput | PreTokenizedInput | EncodedInput | None = None,
    add_special_tokens: bool = True,
    padding: bool | str | PaddingStrategy = False,
    truncation: bool | str | TruncationStrategy | None = None,
    max_length: int | None = None,
    stride: int = 0,
    padding_side: str | None = None,
    return_tensors: str | TensorType | None = None,
    **kwargs,
) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2286)

토크나이저와 어휘를 사용해 문자열을 id(정수) 시퀀스로 변환합니다.

`self.convert_tokens_to_ids(self.tokenize(text))`를 실행하는 것과 같습니다.

**매개변수:**

- **`text`** (`str`, `list[str]` 또는 `list[int]`):

    인코딩할 첫 번째 시퀀스입니다. 문자열, 문자열 리스트(`tokenize` 메서드로 토큰화한 문자열) 또는 정수 리스트(`convert_tokens_to_ids` 메서드로 토큰화한 문자열 id)일 수 있습니다.

- **`text_pair`** (`str`, `list[str]` 또는 `list[int]`, *선택*):

    선택적으로 인코딩할 두 번째 시퀀스입니다. 문자열, 문자열 리스트(`tokenize` 메서드로 토큰화한 문자열) 또는 정수 리스트(`convert_tokens_to_ids` 메서드로 토큰화한 문자열 id)일 수 있습니다.

- **`add_special_tokens`** (`bool`, *선택*, 기본값 `True`):

    시퀀스를 인코딩할 때 특수 토큰을 추가할지 여부입니다. 입력 id에 자동으로 추가되는 토큰을 정의하는 기반 함수 `PretrainedTokenizerBase.build_inputs_with_special_tokens`를 사용합니다. `bos` 또는 `eos` 토큰을 자동으로 추가하고 싶을 때 유용합니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `False`):

    패딩을 활성화하고 제어합니다. 다음 값을 받습니다.

    - `True` 또는 `'longest'`: 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`(기본값): 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`truncation`** (`bool`, `str` 또는 [`TruncationStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.TruncationStrategy), *선택*, 기본값 `False`):

    잘라내기를 활성화하고 제어합니다. 다음 값을 받습니다.

    - `True` 또는 `'longest_first'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍에서 가장 긴 시퀀스의 토큰을 하나씩 제거하며 잘라냅니다.
    - `'only_first'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍의 첫 번째 시퀀스만 잘라냅니다.
    - `'only_second'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍의 두 번째 시퀀스만 잘라냅니다.
    - `False` 또는 `'do_not_truncate'`(기본값): 잘라내지 않습니다(즉 모델의 최대 허용 입력 크기보다 긴 시퀀스가 있는 배치를 출력할 수 있음).

- **`max_length`** (`int`, *선택*):

    잘라내기/패딩 매개변수 중 하나가 사용할 최대 길이를 제어합니다.

    설정하지 않거나 `None`으로 설정하면, 잘라내기/패딩 매개변수 중 하나에 최대 길이가 필요할 때 미리 정의된 모델 최대 길이를 사용합니다. 모델에 특정한 최대 입력 길이가 없으면(XLNet 등) 최대 길이까지의 잘라내기/패딩은 비활성화됩니다.

- **`stride`** (`int`, *선택*, 기본값 0):

    `max_length`와 함께 숫자로 설정하면, `return_overflowing_tokens=True`일 때 반환되는 초과 토큰에 잘린 시퀀스의 끝부분 토큰 일부가 포함되어 잘린 시퀀스와 초과 시퀀스가 어느 정도 겹치게 됩니다. 이 인수의 값은 겹치는 토큰 수를 정의합니다.

- **`is_split_into_words`** (`bool`, *선택*, 기본값 `False`):

    입력이 이미 미리 토큰화되어 있는지(예: 단어로 분할됨) 여부입니다. `True`로 설정하면 토크나이저는 입력이 이미 단어로 분할되어 있다고 가정하고(예: 공백 기준 분할) 이를 토큰화합니다. NER이나 토큰 분류에 유용합니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다. `padding`이 활성화되어 있어야 합니다. 컴퓨팅 성능이 `>= 7.5`(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 파이썬 정수 리스트 대신 텐서를 반환합니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: Numpy `np.ndarray` 객체를 반환합니다.

- **`**kwargs`**:

    `.tokenize()` 메서드에 전달됩니다.

**반환값:** `list[int]`, `torch.Tensor` 또는 `np.ndarray`

토큰화된 텍스트의 id.

#### `push_to_hub` {#transformers.PreTrainedTokenizer.push_to_hub}

```python
push_to_hub(
    repo_id: str,
    *,
    commit_message: str | None = None,
    commit_description: str | None = None,
    private: bool | None = None,
    token: bool | str | None = None,
    revision: str | None = None,
    create_pr: bool = False,
    max_shard_size: int | str | None = '50GB',
    tags: list[str] | None = None,
) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/hub.py#L822)

토크나이저 파일을 🤗 모델 허브에 업로드합니다.

**매개변수:**

- **`repo_id`** (`str`):

    토크나이저를 푸시할 저장소의 이름입니다. 특정 조직에 푸시할 때는 조직 이름을 포함해야 합니다.

- **`commit_message`** (`str`, *선택*):

    푸시할 때 사용할 커밋 메시지입니다. 기본값은 `"Upload tokenizer"`입니다.

- **`commit_description`** (`str`, *선택*):

    생성될 커밋의 설명입니다.

- **`private`** (`bool`, *선택*):

    저장소를 비공개로 만들지 여부입니다. `None`(기본값)이면 조직의 기본 설정이 비공개가 아닌 한 저장소는 공개됩니다. 저장소가 이미 있으면 이 값은 무시됩니다.

- **`token`** (`bool` 또는 `str`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`(기본값)이면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*):

    업로드한 파일을 푸시할 브랜치입니다.

- **`create_pr`** (`bool`, *선택*, 기본값 `False`):

    업로드한 파일로 PR을 생성할지, 아니면 직접 커밋할지 여부입니다.

- **`max_shard_size`** (`int` 또는 `str`, *선택*, 기본값 `"50GB"`):

    모델에만 적용됩니다. 샤딩하기 전 체크포인트의 최대 크기입니다. 그러면 각 체크포인트 샤드는 이 크기보다 작아집니다. 문자열로 표현할 때는 숫자 뒤에 단위를 붙여야 합니다(예: `"5MB"`).

- **`tags`** (`list[str]`, *선택*):

    허브에 푸시할 태그의 리스트입니다.

**예제:**

```python
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google-bert/bert-base-cased")

# Push the tokenizer to your namespace with the name "my-finetuned-bert".
tokenizer.push_to_hub("my-finetuned-bert")

# Push the tokenizer to an organization with the name "my-finetuned-bert".
tokenizer.push_to_hub("huggingface/my-finetuned-bert")
```

#### `get_added_vocab` {#transformers.PreTrainedTokenizer.get_added_vocab}

```python
get_added_vocab() -> dict[str, int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L493)

어휘에 추가된 토큰을 토큰에서 인덱스로의 딕셔너리로 반환합니다. 현재는 토큰이 이미 어휘에 있어도 항상 추가하므로 빠른 토크나이저 호출의 결과와 다를 수 있습니다. 이는 앞으로 바꿔야 할 사항입니다.

**반환값:** `dict[str, int]`

추가된 토큰.

#### `num_special_tokens_to_add` {#transformers.PreTrainedTokenizer.num_special_tokens_to_add}

```python
num_special_tokens_to_add(pair: bool = False) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L607)

시퀀스를 특수 토큰과 함께 인코딩할 때 추가되는 토큰 수를 반환합니다.

!!! tip

    이 메서드는 더미 입력을 인코딩하고 추가된 토큰 수를 확인하므로 효율적이지 않습니다. 학습 루프 안에 넣지 마세요.


**매개변수:**

- **`pair`** (`bool`, *선택*, 기본값 `False`):

    추가되는 토큰 수를 시퀀스 쌍에 대해 계산할지 단일 시퀀스에 대해 계산할지 여부입니다.

**반환값:** `int`

시퀀스에 추가되는 특수 토큰 수.

#### `tokenize` {#transformers.PreTrainedTokenizer.tokenize}

```python
tokenize(text: TextInput, **kwargs) -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L630)

토크나이저를 사용해 문자열을 토큰 시퀀스로 변환합니다.

**매개변수:**

- **`text`**:

    인코딩할 시퀀스입니다.

- **`**kwargs`**:

    모델별 전처리 메서드 `prepare_for_tokenization`에 전달됩니다.

**반환값:**

토큰의 리스트.

#### `prepare_for_tokenization` {#transformers.PreTrainedTokenizer.prepare_for_tokenization}

```python
prepare_for_tokenization(
    text: str,
    is_split_into_words: bool = False,
    **kwargs,
) -> tuple[str, dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L848)

토큰화 전에 필요한 변환을 수행합니다.

이 메서드는 kwargs에서 인수를 꺼내고 남은 `kwargs`도 반환해야 합니다. 인코딩 과정의 끝에서 모든 인수가 사용되었는지 확인하기 위해 `kwargs`를 검사합니다.

**매개변수:**

- **`text`** (`str`):

    준비할 텍스트입니다.

- **`is_split_into_words`** (`bool`, *선택*, 기본값 `False`):

    입력이 이미 미리 토큰화되어 있는지(예: 단어로 분할됨) 여부입니다. `True`로 설정하면 토크나이저는 입력이 이미 단어로 분할되어 있다고 가정하고(예: 공백 기준 분할) 이를 토큰화합니다. NER이나 토큰 분류에 유용합니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    토큰화에 사용할 키워드 인수입니다.

**반환값:** `tuple[str, dict[str, Any]]`

준비된 텍스트와 사용하지 않은 kwargs.

#### `build_inputs_with_special_tokens` {#transformers.PreTrainedTokenizer.build_inputs_with_special_tokens}

```python
build_inputs_with_special_tokens(
    token_ids_0: list[int],
    token_ids_1: list[int] | None = None,
) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L872)

특수 토큰을 추가해 시퀀스 또는 시퀀스 쌍에서 모델 입력을 만듭니다.

이 메서드는 토크나이저의 `special_tokens_pattern`에 따라 동적으로 입력을 만듭니다.

- `"none"`: 특수 토큰 없음
- `"cls_sep"`: [CLS] seq0 [SEP] 또는 [CLS] seq0 [SEP] seq1 [SEP]
- `"eos"`: seq0 [EOS] 또는 seq0 [EOS] seq1 [EOS]
- `"bos"`: [BOS] seq0 또는 [BOS] seq0 [BOS] seq1
- `"bos_eos"`: [BOS] seq0 [EOS] 또는 [BOS] seq0 [EOS] seq1 [EOS]
- `"cls_double_sep"`: [CLS] seq0 [SEP] 또는 [CLS] seq0 [SEP] [SEP] seq1 [SEP]
- `"prefix_suffix"`: `<prefix_tokens> seq0 [seq1] <suffix_tokens>`(토크나이저에 저장된 사용자 정의 접두사/접미사)

**매개변수:**

- **`token_ids_0`** (`list[int]`):

    특수 토큰을 추가할 ID의 리스트입니다.

- **`token_ids_1`** (`list[int]`, *선택*):

    선택적으로 시퀀스 쌍에 사용할 두 번째 ID 리스트입니다.

**반환값:** `list[int]`

알맞은 특수 토큰이 추가된 입력 ID의 리스트.

#### `get_special_tokens_mask` {#transformers.PreTrainedTokenizer.get_special_tokens_mask}

```python
get_special_tokens_mask(
    token_ids_0: list,
    token_ids_1: list | None = None,
    already_has_special_tokens: bool = False,
) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L976)

특수 토큰이 추가되지 않은 토큰 리스트에서 시퀀스 id를 가져옵니다. 이 메서드는 토크나이저의 `prepare_for_model` 또는 `encode_plus` 메서드로 특수 토큰을 추가할 때 호출됩니다.

이 메서드는 토크나이저의 `special_tokens_pattern`에 따라 동적으로 특수 토큰 마스크를 만듭니다.

- `"none"`: 특수 토큰 없음(기본값, 모두 0을 반환)
- `"cls_sep"`: [CLS] seq0 [SEP] 또는 [CLS] seq0 [SEP] seq1 [SEP]
- `"eos"`: seq0 [EOS] 또는 seq0 [EOS] seq1 [EOS]
- `"bos"`: [BOS] seq0 또는 [BOS] seq0 [BOS] seq1
- `"bos_eos"`: [BOS] seq0 [EOS] 또는 [BOS] seq0 [EOS] seq1 [EOS]
- `"cls_double_sep"`: [CLS] seq0 [SEP] 또는 [CLS] seq0 [SEP] [SEP] seq1 [SEP]
- `"prefix_suffix"`: `<prefix_tokens> seq0 [seq1] <suffix_tokens>`

**매개변수:**

- **`token_ids_0`** (`list[int]`):

    첫 번째 시퀀스의 id 리스트입니다.

- **`token_ids_1`** (`list[int]`, *선택*):

    두 번째 시퀀스의 id 리스트입니다.

- **`already_has_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    토큰 리스트에 모델용 특수 토큰이 이미 포함되어 있는지 여부입니다.

**반환값:** `A list of integers in the range [0, 1]`

특수 토큰이면 1, 시퀀스 토큰이면 0.

#### `prepare_for_model` {#transformers.PreTrainedTokenizer.prepare_for_model}

```python
prepare_for_model(
    ids: list[int],
    pair_ids: list[int] | None = None,
    add_special_tokens: bool = True,
    padding: bool | str | PaddingStrategy = False,
    truncation: bool | str | TruncationStrategy = False,
    max_length: int | None = None,
    stride: int = 0,
    pad_to_multiple_of: int | None = None,
    padding_side: str | None = None,
    return_tensors: str | TensorType | None = None,
    return_token_type_ids: bool | None = None,
    return_attention_mask: bool | None = None,
    return_overflowing_tokens: bool = False,
    return_special_tokens_mask: bool = False,
    return_length: bool = False,
    verbose: bool = True,
    prepend_batch_axis: bool = False,
    **kwargs,
) -> BatchEncoding
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L1128)

모델에서 사용할 수 있도록 입력 id 시퀀스를 준비합니다. 특수 토큰을 추가하고, 잘라내고, 패딩합니다.

**매개변수:**

- **`ids`**:

    첫 번째 시퀀스의 토큰화된 입력 id입니다.

- **`pair_ids`**:

    두 번째 시퀀스의 토큰화된 입력 id입니다(선택 사항).

#### `truncate_sequences` {#transformers.PreTrainedTokenizer.truncate_sequences}

```python
truncate_sequences(
    ids: list[int],
    pair_ids: list[int] | None = None,
    num_tokens_to_remove: int = 0,
    truncation_strategy: str | TruncationStrategy = 'longest_first',
    stride: int = 0,
) -> tuple[list[int], list[int], list[int]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L1238)

지정한 전략에 따라 시퀀스를 잘라냅니다.

#### `create_token_type_ids_from_sequences` {#transformers.PreTrainedTokenizer.create_token_type_ids_from_sequences}

```python
create_token_type_ids_from_sequences(
    token_ids_0: list[int],
    token_ids_1: list[int] | None = None,
) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L1305)

시퀀스 쌍 분류 작업에 사용할 마스크를 전달된 두 시퀀스에서 만듭니다.

이 메서드는 토크나이저의 설정 어트리뷰트에 따라 동적으로 토큰 유형 ID를 만듭니다.

- `token_type_ids_pattern`: 사용할 패턴("all_zeros" 또는 "bert_style")
- `token_type_ids_include_special_tokens`: 길이 계산에 특수 토큰을 포함할지 여부

**매개변수:**

- **`token_ids_0`** (`list[int]`):

    ID의 리스트입니다.

- **`token_ids_1`** (`list[int]`, *선택*):

    선택적으로 시퀀스 쌍에 사용할 두 번째 ID 리스트입니다.

**반환값:** `list[int]`

설정된 패턴에 따른 토큰 유형 ID.

**예제:**

```python
# All zeros pattern (default, used by RoBERTa, BART, etc.)
tokenizer.token_type_ids_pattern = "all_zeros"
# Returns: [0, 0, 0, ...] for both sequences

# BERT-style pattern (first sequence gets 0s, second gets 1s)
tokenizer.token_type_ids_pattern = "bert_style"
# Returns: [0, 0, 0, ..., 1, 1, 1, ...] for sequence pairs
```

#### `save_vocabulary` {#transformers.PreTrainedTokenizer.save_vocabulary}

```python
save_vocabulary(
    save_directory: str,
    filename_prefix: str | None = None,
) -> tuple[str, ...]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L1369)

일반적인 어휘 저장 패턴의 기본 구현입니다. self.encoder/self.vocab을 JSON으로 저장하고, 선택적으로 self.bpe_ranks를 병합 규칙으로 저장합니다. 어휘가 없으면 빈 튜플을 반환합니다.

토크나이저에 사용자 정의 저장 로직이 필요하면 이 메서드를 재정의하세요(예: SentencePiece 모델, 여러 어휘 파일 또는 특수한 파일 형식).

**매개변수:**

- **`save_directory`** (`str`):

    어휘를 저장할 디렉터리입니다.

- **`filename_prefix`** (`str`, *선택*):

    저장되는 파일 이름에 추가할 선택적 접두사입니다.

**반환값:** `tuple[str, ...]`

저장된 파일의 경로. 저장된 파일이 없으면 빈 튜플.


## PreTrainedTokenizerFast

[`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)는 [tokenizers](https://huggingface.co/docs/tokenizers) 라이브러리에 의존합니다. 🤗 tokenizers 라이브러리에서 얻은 토크나이저는 🤗 transformers로 아주 간단하게 불러올 수 있습니다. 방법은 [🤗 tokenizers의 토크나이저 사용하기](../fast_tokenizers.md) 페이지를 참고하세요.


### `transformers.PreTrainedTokenizerFast` {#transformers.PreTrainedTokenizerFast}

```python
class transformers.PreTrainedTokenizerFast(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L87)

모든 빠른 토크나이저의 기본 클래스입니다(HuggingFace tokenizers 라이브러리를 감쌈).

[`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase)를 상속합니다.

토큰화와 특수 토큰에 관한 모든 공유 메서드뿐 아니라 사전 학습된 토크나이저를 내려받고 캐시하고 불러오는 메서드와 어휘에 토큰을 추가하는 메서드도 처리합니다.

이 클래스는 또한 모든 토크나이저 위에서 추가된 토큰을 통합된 방식으로 담고 있으므로, 여러 기반 딕셔너리 구조(BPE, sentencepiece...)의 개별 어휘 확장 메서드를 처리할 필요가 없습니다.

클래스 어트리뷰트(파생 클래스가 재정의)

- **vocab_files_names** (`dict[str, str]`) -- 모델에 필요한 각 어휘 파일의 `__init__` 키워드 이름을 키로, 연결된 파일을 저장할 파일 이름(문자열)을 값으로 갖는 딕셔너리입니다.
- **pretrained_vocab_files_map** (`dict[str, dict[str, str]]`) -- 딕셔너리의 딕셔너리입니다. 상위 키는 모델에 필요한 각 어휘 파일의 `__init__` 키워드 이름이고, 하위 키는 사전 학습된 모델의 `short-cut-names`이며, 연결된 값은 해당 사전 학습된 어휘 파일의 `url`입니다.
- **model_input_names** (`list[str]`) -- 모델의 순방향 패스가 기대하는 입력의 리스트입니다.
- **padding_side** (`str`) -- 모델에 패딩을 적용할 쪽의 기본값입니다. `'right'` 또는 `'left'`여야 합니다.
- **truncation_side** (`str`) -- 모델에 잘라내기를 적용할 쪽의 기본값입니다. `'right'` 또는 `'left'`여야 합니다.

**매개변수:**

- **`model_max_length`** (`int`, *선택*):

    트랜스포머 모델 입력의 최대 길이(토큰 수)입니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.from_pretrained)로 토크나이저를 불러오면 `max_model_input_sizes`에 연결된 모델에 대해 저장된 값으로 설정됩니다(위 참고). 값을 제공하지 않으면 기본값은 VERY_LARGE_INTEGER(`int(1e30)`)입니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`truncation_side`** (`str`, *선택*):

    모델에 잘라내기를 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`chat_template`** (`str`, *선택*):

    채팅 메시지 리스트의 형식을 지정하는 데 사용할 Jinja 템플릿 문자열입니다. 전체 설명은 https://huggingface.co/docs/transformers/chat_templating 을 참고하세요.

- **`model_input_names`** (`list[string]`, *선택*):

    모델의 순방향 패스가 받는 입력의 리스트입니다(예: `"token_type_ids"` 또는 `"attention_mask"`). 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`bos_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    문장의 시작을 나타내는 특수 토큰입니다.

- **`eos_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    문장의 끝을 나타내는 특수 토큰입니다.

- **`unk_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    어휘에 없는 토큰을 나타내는 특수 토큰입니다.

- **`sep_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    같은 입력 안에서 서로 다른 두 문장을 구분하는 특수 토큰입니다(예: BERT에서 사용).

- **`pad_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    배치 처리를 위해 토큰 배열의 크기를 같게 만드는 데 사용하는 특수 토큰입니다. 어텐션 메커니즘이나 손실 계산에서는 무시됩니다.

- **`cls_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    입력의 클래스를 나타내는 특수 토큰입니다(예: BERT에서 사용).

- **`mask_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    마스킹된 토큰을 나타내는 특수 토큰입니다(BERT처럼 마스크드 언어 모델링 사전 학습 목표에서 사용). `self.mask_token`과 `self.mask_token_id`에 연결됩니다.

- **`extra_special_tokens`** (`str`의 리스트 또는 `tokenizers.AddedToken`, *선택*):

    모델별 추가 특수 토큰의 리스트입니다. `skip_special_tokens`를 True로 설정해 디코딩할 때 건너뛰도록 하려면 여기에 추가하세요. 어휘에 없으면 어휘의 끝에 추가됩니다.

- **`split_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    토큰화 과정에서 특수 토큰을 분할할지 여부입니다. 전달하면 토크나이저의 내부 상태에 영향을 줍니다. 기본 동작은 특수 토큰을 분할하지 않는 것입니다. 즉 `<s>`가 `bos_token`이면 `tokenizer.tokenize("<s>") = ['<s>`]입니다. 반면 `split_special_tokens=True`이면 `tokenizer.tokenize("<s>")`는 `['<','s', '>']`가 됩니다.

[]()

#### `__call__`

```python
__call__(
    text: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    text_pair: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    text_target: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    text_pair_target: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    add_special_tokens: bool = True,
    padding: bool | str | PaddingStrategy = False,
    truncation: bool | str | TruncationStrategy | None = None,
    max_length: int | None = None,
    stride: int = 0,
    is_split_into_words: bool = False,
    pad_to_multiple_of: int | None = None,
    padding_side: str | None = None,
    return_tensors: str | TensorType | None = None,
    return_token_type_ids: bool | None = None,
    return_attention_mask: bool | None = None,
    return_overflowing_tokens: bool = False,
    return_special_tokens_mask: bool = False,
    return_offsets_mapping: bool = False,
    return_length: bool = False,
    verbose: bool = True,
    tokenizer_kwargs: dict[str, Any] | None = None,
    **kwargs,
) -> BatchEncoding
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2463)

하나 이상의 시퀀스 또는 하나 이상의 시퀀스 쌍을 토큰화하고 모델에 맞게 준비하는 주요 메서드입니다.

**매개변수:**

- **`text`** (`str`, `list[str]`, `list[list[str]]`, *선택*):

    인코딩할 시퀀스 또는 시퀀스 배치입니다. 각 시퀀스는 문자열이거나 문자열 리스트(미리 토큰화된 문자열)일 수 있습니다. 시퀀스를 문자열 리스트(미리 토큰화됨)로 제공하는 경우 `is_split_into_words=True`를 설정해야 합니다(시퀀스 배치와의 모호함을 없애기 위함).

- **`text_pair`** (`str`, `list[str]`, `list[list[str]]`, *선택*):

    인코딩할 시퀀스 또는 시퀀스 배치입니다. 각 시퀀스는 문자열이거나 문자열 리스트(미리 토큰화된 문자열)일 수 있습니다. 시퀀스를 문자열 리스트(미리 토큰화됨)로 제공하는 경우 `is_split_into_words=True`를 설정해야 합니다(시퀀스 배치와의 모호함을 없애기 위함).

- **`text_target`** (`str`, `list[str]`, `list[list[str]]`, *선택*):

    목표 텍스트로 인코딩할 시퀀스 또는 시퀀스 배치입니다. 각 시퀀스는 문자열이거나 문자열 리스트(미리 토큰화된 문자열)일 수 있습니다. 시퀀스를 문자열 리스트(미리 토큰화됨)로 제공하는 경우 `is_split_into_words=True`를 설정해야 합니다(시퀀스 배치와의 모호함을 없애기 위함).

- **`text_pair_target`** (`str`, `list[str]`, `list[list[str]]`, *선택*):

    목표 텍스트로 인코딩할 시퀀스 또는 시퀀스 배치입니다. 각 시퀀스는 문자열이거나 문자열 리스트(미리 토큰화된 문자열)일 수 있습니다. 시퀀스를 문자열 리스트(미리 토큰화됨)로 제공하는 경우 `is_split_into_words=True`를 설정해야 합니다(시퀀스 배치와의 모호함을 없애기 위함).

- **`tokenizer_kwargs`** (`dict[str, Any]`, *선택*):

    토크나이저에 전달할 추가 kwargs입니다. 명시적 매개변수 및 다른 kwargs와 병합되며, 명시적 매개변수가 우선합니다.

- **`add_special_tokens`** (`bool`, *선택*, 기본값 `True`):

    시퀀스를 인코딩할 때 특수 토큰을 추가할지 여부입니다. 입력 id에 자동으로 추가되는 토큰을 정의하는 기반 함수 `PretrainedTokenizerBase.build_inputs_with_special_tokens`를 사용합니다. `bos` 또는 `eos` 토큰을 자동으로 추가하고 싶을 때 유용합니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `False`):

    패딩을 활성화하고 제어합니다. 다음 값을 받습니다.

    - `True` 또는 `'longest'`: 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`(기본값): 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`truncation`** (`bool`, `str` 또는 [`TruncationStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.TruncationStrategy), *선택*, 기본값 `False`):

    잘라내기를 활성화하고 제어합니다. 다음 값을 받습니다.

    - `True` 또는 `'longest_first'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍에서 가장 긴 시퀀스의 토큰을 하나씩 제거하며 잘라냅니다.
    - `'only_first'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍의 첫 번째 시퀀스만 잘라냅니다.
    - `'only_second'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍의 두 번째 시퀀스만 잘라냅니다.
    - `False` 또는 `'do_not_truncate'`(기본값): 잘라내지 않습니다(즉 모델의 최대 허용 입력 크기보다 긴 시퀀스가 있는 배치를 출력할 수 있음).

- **`max_length`** (`int`, *선택*):

    잘라내기/패딩 매개변수 중 하나가 사용할 최대 길이를 제어합니다.

    설정하지 않거나 `None`으로 설정하면, 잘라내기/패딩 매개변수 중 하나에 최대 길이가 필요할 때 미리 정의된 모델 최대 길이를 사용합니다. 모델에 특정한 최대 입력 길이가 없으면(XLNet 등) 최대 길이까지의 잘라내기/패딩은 비활성화됩니다.

- **`stride`** (`int`, *선택*, 기본값 0):

    `max_length`와 함께 숫자로 설정하면, `return_overflowing_tokens=True`일 때 반환되는 초과 토큰에 잘린 시퀀스의 끝부분 토큰 일부가 포함되어 잘린 시퀀스와 초과 시퀀스가 어느 정도 겹치게 됩니다. 이 인수의 값은 겹치는 토큰 수를 정의합니다.

- **`is_split_into_words`** (`bool`, *선택*, 기본값 `False`):

    입력이 이미 미리 토큰화되어 있는지(예: 단어로 분할됨) 여부입니다. `True`로 설정하면 토크나이저는 입력이 이미 단어로 분할되어 있다고 가정하고(예: 공백 기준 분할) 이를 토큰화합니다. NER이나 토큰 분류에 유용합니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다. `padding`이 활성화되어 있어야 합니다. 컴퓨팅 성능이 `>= 7.5`(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 파이썬 정수 리스트 대신 텐서를 반환합니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: Numpy `np.ndarray` 객체를 반환합니다.

- **`return_token_type_ids`** (`bool`, *선택*):

    토큰 유형 ID를 반환할지 여부입니다. 기본값으로 두면 `return_outputs` 어트리뷰트로 정의된 해당 토크나이저의 기본값에 따라 토큰 유형 ID를 반환합니다.

    [토큰 유형 ID란?](../glossary.md#token-type-ids)

- **`return_attention_mask`** (`bool`, *선택*):

    어텐션 마스크를 반환할지 여부입니다. 기본값으로 두면 `return_outputs` 어트리뷰트로 정의된 해당 토크나이저의 기본값에 따라 어텐션 마스크를 반환합니다.

    [어텐션 마스크란?](../glossary.md#attention-mask)

- **`return_overflowing_tokens`** (`bool`, *선택*, 기본값 `False`):

    초과 토큰 시퀀스를 반환할지 여부입니다. 입력 id 시퀀스 쌍(또는 쌍의 배치)을 `truncation_strategy = longest_first` 또는 `True`와 함께 제공하면 초과 토큰을 반환하는 대신 오류가 발생합니다.

- **`return_special_tokens_mask`** (`bool`, *선택*, 기본값 `False`):

    특수 토큰 마스크 정보를 반환할지 여부입니다.

- **`return_offsets_mapping`** (`bool`, *선택*, 기본값 `False`):

    각 토큰의 `(char_start, char_end)`를 반환할지 여부입니다.

    [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)를 상속하는 빠른 토크나이저에서만 사용할 수 있습니다. 파이썬 토크나이저를 사용하면 이 메서드는 `NotImplementedError`를 발생시킵니다.

- **`return_length`** (`bool`, *선택*, 기본값 `False`):

    인코딩된 입력의 길이를 반환할지 여부입니다.

- **`verbose`** (`bool`, *선택*, 기본값 `True`):

    추가 정보와 경고를 출력할지 여부입니다.

- **`**kwargs`**:

    `self.tokenize()` 메서드에 전달됩니다.

**반환값:** [`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding)

다음 필드가 있는 [`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding):

- **input_ids** -- 모델에 입력할 토큰 id의 리스트.

    [입력 ID란?](../glossary.md#input-ids)

- **token_type_ids** -- 모델에 입력할 토큰 유형 id의 리스트(`return_token_type_ids=True`이거나 *"token_type_ids"*가 `self.model_input_names`에 있는 경우).

    [토큰 유형 ID란?](../glossary.md#token-type-ids)

- **attention_mask** -- 모델이 주의를 기울여야 할 토큰을 지정하는 인덱스의 리스트(`return_attention_mask=True`이거나 *"attention_mask"*가 `self.model_input_names`에 있는 경우).

    [어텐션 마스크란?](../glossary.md#attention-mask)

- **overflowing_tokens** -- 초과 토큰 시퀀스의 리스트(`max_length`를 지정하고 `return_overflowing_tokens=True`인 경우).
- **num_truncated_tokens** -- 잘린 토큰 수(`max_length`를 지정하고 `return_overflowing_tokens=True`인 경우).
- **special_tokens_mask** -- 0과 1의 리스트. 1은 추가된 특수 토큰, 0은 일반 시퀀스 토큰을 나타냅니다(`add_special_tokens=True`이고 `return_special_tokens_mask=True`인 경우).
- **length** -- 입력의 길이(`return_length=True`인 경우).

#### `add_tokens` {#transformers.PreTrainedTokenizerFast.add_tokens}

```python
add_tokens(
    new_tokens: str | AddedToken | Sequence[str | AddedToken],
    special_tokens: bool = False,
) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L1229)

\#TODO 여기에서 제거할 것! PreTrainedTokenizerBase는 AddedToken을 알지 못해야 합니다.

새 토큰 리스트를 추가합니다. 새 토큰이 어휘에 없으면 어휘의 끝에 추가됩니다. 따라서 추가된 토큰과 토큰화 알고리즘의 어휘에 있는 토큰은 같은 방식으로 처리되지 않습니다.

**매개변수:**

- **`new_tokens`** (`str`, `tokenizers.AddedToken` 또는 *str*이나 `tokenizers.AddedToken`의 시퀀스):

    토큰은 어휘에 아직 없는 경우에만 추가됩니다. `tokenizers.AddedToken`은 문자열 토큰을 감싸 동작을 개별 설정할 수 있게 합니다. 예를 들어 이 토큰이 단일 단어에만 일치해야 하는지, 왼쪽의 모든 공백을 제거해야 하는지, 오른쪽의 모든 공백을 제거해야 하는지 등을 설정할 수 있습니다.

- **`special_tokens`** (`bool`, *선택*, 기본값 `False`):

    토큰이 특수 토큰인지 지정합니다. 주로 정규화 동작을 바꿉니다. 자세한 내용은 HuggingFace tokenizers 라이브러리의 `tokenizers.AddedToken`을 참고하세요.

**반환값:** `int`

어휘에 추가된 토큰 수.

!!! tip

    `prepend_scheme="always"`를 사용하는 `Metaspace` 사전 토크나이저가 있는 빠른 토크나이저(예: NLLB)는 추가된 토큰 뒤에 오는 텍스트 앞에 `"▁"`를 붙입니다. `tokenizer.add_tokens(["abcd"])` 이후 `"abcdgym"`은 `["abcd", "▁gym"]`으로 토큰화되고 `"abcd gym"`으로 디코딩됩니다. 추가된 토큰이 단어 안에 나타날 수 있다면 사전 토크나이저를 `prepend_scheme="first"`로 바꿔 입력의 시작 부분에만 접두사가 붙게 하세요.

    ```python
    from tokenizers import pre_tokenizers

    pre_tokenizer = tokenizer.backend_tokenizer.pre_tokenizer
    tokenizer.backend_tokenizer.pre_tokenizer = pre_tokenizers.Metaspace(
        replacement=pre_tokenizer.replacement, prepend_scheme="first", split=pre_tokenizer.split
    )
    ```


**예제:**

```python
# Let's see how to increase the vocabulary of Bert model and tokenizer
tokenizer = BertTokenizerFast.from_pretrained("google-bert/bert-base-uncased")
model = BertModel.from_pretrained("google-bert/bert-base-uncased")

num_added_toks = tokenizer.add_tokens(["new_tok1", "my_new-tok2"])
print("We have added", num_added_toks, "tokens")
# Notice: resize_token_embeddings expect to receive the full size of the new vocabulary, i.e., the length of the tokenizer.
model.resize_token_embeddings(len(tokenizer))
```

#### `add_special_tokens` {#transformers.PreTrainedTokenizerFast.add_special_tokens}

```python
add_special_tokens(
    special_tokens_dict: dict[str, str | AddedToken | Sequence[str | AddedToken]],
    replace_extra_special_tokens=True,
) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L1124)

특수 토큰(eos, pad, cls 등)의 딕셔너리를 인코더에 추가하고 클래스 어트리뷰트에 연결합니다. 특수 토큰이 어휘에 없으면 어휘에 추가됩니다(현재 어휘의 마지막 인덱스부터 인덱스가 매겨짐).

어휘에 새 토큰을 추가할 때는 모델의 임베딩 행렬이 토크나이저와 일치하도록 모델의 토큰 임베딩 행렬 크기도 조정해야 합니다.

이렇게 하려면 [`resize_token_embeddings`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.resize_token_embeddings) 메서드를 사용하세요.

`add_special_tokens`를 사용하면 특수 토큰을 여러 방식으로 사용할 수 있습니다.

- 디코딩할 때 `skip_special_tokens = True`를 사용해 특수 토큰을 건너뛸 수 있습니다.
- 토크나이저는 특수 토큰을 신중하게 처리합니다(절대 분할하지 않음). `AddedTokens`와 비슷합니다.
- `tokenizer.cls_token`과 같은 토크나이저 클래스 어트리뷰트로 특수 토큰을 쉽게 참조할 수 있습니다. 덕분에 모델에 구애받지 않는 학습 및 파인튜닝 스크립트를 쉽게 개발할 수 있습니다.

가능한 경우 제공되는 사전 학습된 모델에는 특수 토큰이 이미 등록되어 있습니다(예를 들어 [`BertTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bert#transformers.BertTokenizer)의 `cls_token`은 이미 `'[CLS]'`로 등록되어 있고, XLM의 것도 `'</s>'`로 등록되어 있습니다).

**매개변수:**

- **`special_tokens_dict`** (*str*에서 *str*로의 딕셔너리, `tokenizers.AddedToken` 또는 `Sequence[Union[str, AddedToken]]`):

    키는 미리 정의된 특수 어트리뷰트 리스트 [`bos_token`, `eos_token`, `unk_token`, `sep_token`, `pad_token`, `cls_token`, `mask_token`, `extra_special_tokens`]에 있어야 합니다.

    토큰은 어휘에 아직 없는 경우에만 추가됩니다(토크나이저가 토큰에 `unk_token`의 인덱스를 할당하는지 확인해 검사함).

- **`replace_extra_special_tokens`** (`bool`, *선택*, 기본값 `True`):

    `True`이면 기존 추가 특수 토큰 리스트가 `special_tokens_dict`에 제공된 리스트로 대체됩니다. 그렇지 않으면 `extra_special_tokens`가 확장됩니다. 전자의 경우 토큰은 토크나이저의 전체 어휘에서 제거되지 않으며, 특수 토큰이 아닌 것으로 표시될 뿐입니다. 이는 디코딩할 때 어떤 토큰을 건너뛸지에만 영향을 주며 `added_tokens_encoder`와 `added_tokens_decoder`에는 영향을 주지 않습니다. 즉 이전 `extra_special_tokens`는 여전히 추가된 토큰이며 모델이 분할하지 않습니다.

**반환값:** `int`

어휘에 추가된 토큰 수.

**예제:**

```python
# Let's see how to add a new classification token to GPT-2
tokenizer = GPT2Tokenizer.from_pretrained("openai-community/gpt2")
model = GPT2Model.from_pretrained("openai-community/gpt2")

special_tokens_dict = {"cls_token": "<CLS>"}

num_added_toks = tokenizer.add_special_tokens(special_tokens_dict)
print("We have added", num_added_toks, "tokens")
# Notice: resize_token_embeddings expect to receive the full size of the new vocabulary, i.e., the length of the tokenizer.
model.resize_token_embeddings(len(tokenizer))

assert tokenizer.cls_token == "<CLS>"
```

#### `apply_chat_template` {#transformers.PreTrainedTokenizerFast.apply_chat_template}

```python
apply_chat_template(
    conversation: list[dict[str, str]] | list[list[dict[str, str]]],
    tools: list[dict | Callable] | None = None,
    documents: list[dict[str, str]] | None = None,
    chat_template: str | None = None,
    add_generation_prompt: bool = False,
    continue_final_message: bool | str = False,
    tokenize: bool = True,
    sanitize_control_tokens: bool | None = None,
    padding: bool | str | PaddingStrategy = False,
    truncation: bool = False,
    max_length: int | None = None,
    return_tensors: str | TensorType | None = None,
    return_dict: bool = True,
    return_assistant_tokens_mask: bool = False,
    tokenizer_kwargs: dict[str, Any] | None = None,
    **kwargs,
) -> str | list[int] | list[str] | list[list[int]] | BatchEncoding
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L3044)

`"role"`과 `"content"` 키가 있는 딕셔너리의 리스트를 토큰 id의 리스트로 변환합니다. 이 메서드는 채팅 모델과 함께 사용하기 위한 것이며, 변환할 때 사용할 형식과 제어 토큰을 결정하기 위해 토크나이저의 chat_template 어트리뷰트를 읽습니다.

**매개변수:**

- **`conversation`** (Union[list[dict[str, str]], list[list[dict[str, str]]]]):

    지금까지의 채팅 기록을 나타내는, "role"과 "content" 키가 있는 딕셔너리의 리스트입니다.

- **`tools`** (`list[Union[Dict, Callable]]`, *선택*):

    모델이 접근할 수 있는 도구(호출 가능한 함수)의 리스트입니다. 템플릿이 함수 호출을 지원하지 않으면 이 인수는 효과가 없습니다. 각 도구는 도구의 이름, 설명, 인수 타입을 제공하는 JSON Schema로 전달해야 합니다. 자세한 내용은 [도구 사용 가이드](../chat_extras.md#passing-tools)를 참고하세요.

- **`documents`** (`list[dict[str, str]]`, *선택*):

    모델이 RAG(검색 증강 생성)를 수행할 때 접근할 수 있는 문서를 나타내는 딕셔너리의 리스트입니다. 템플릿이 RAG를 지원하지 않으면 이 인수는 효과가 없습니다. 각 문서는 "title"과 "text" 키가 있는 딕셔너리로 만드는 것을 권장합니다.

- **`chat_template`** (`str`, *선택*):

    이 변환에 사용할 Jinja 템플릿입니다. 기본적으로 모델의 템플릿을 사용하므로 보통은 이 인수에 아무것도 전달할 필요가 없습니다.

- **`add_generation_prompt`** (bool, *선택*):

    설정하면 어시스턴트 메시지의 시작을 나타내는 토큰이 포함된 프롬프트를 형식화된 출력 뒤에 추가합니다. 모델에서 응답을 생성하고 싶을 때 유용합니다. 이 인수는 채팅 템플릿에 전달되므로, 효과가 있으려면 템플릿에서 지원해야 합니다.

- **`continue_final_message`** (bool 또는 str, *선택*):

    설정하면 채팅의 마지막 메시지가 EOS 토큰 없이 열린 상태로 끝나도록 채팅의 형식을 지정합니다. 모델은 새 메시지를 시작하는 대신 이 메시지를 이어서 작성합니다. 이를 통해 모델 응답의 일부를 "미리 채울" 수 있습니다. 문자열을 전달하면 이어서 작성할 필드의 키로 사용됩니다(예: "reasoning_content"). `add_generation_prompt`와 동시에 사용할 수 없습니다.

- **`tokenize`** (`bool`, 기본값 `True`):

    출력을 토큰화할지 여부입니다. `False`이면 출력은 문자열입니다.

- **`sanitize_control_tokens`** (`bool`, *선택*):

    설정하면 메시지, 도구, 문서 또는 `**kwargs`로 전달된 템플릿 변수에 나타나는 제어 토큰을 일반 텍스트로 인코딩하여, 채팅 템플릿 자체가 작성한 제어 토큰만 토큰으로 인코딩합니다. 기본값은 `tokenizer.sanitize_control_tokens`이며, 모델이 `tokenizer_config.json`에서 설정하지 않는 한 `False`입니다. 이 기본값은 출력을 토큰화하고 `return_assistant_tokens_mask`를 설정하지 않은 경우에만 적용됩니다. 제어 토큰은 토크나이저의 특수 토큰과 `tokenizer.chat_control_tokens`에 있는 추가된 토큰입니다. 이 변수가 설정되지 않은 경우 채팅 템플릿의 텍스트와 문자열 리터럴에 나타나는 추가된 토큰에서 제어 토큰을 추론합니다. 완전한 제어 토큰만 정제하므로, 템플릿이 입력의 문자열을 이어 붙여 제어 토큰을 만드는 경우(예: `'<|' + message['role'] + '|>'`) 그 문자열은 별도로 검증해야 합니다. 딕셔너리 키도 정제하지 않습니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `False`):

    반환된 시퀀스를 패딩하는 전략을 (모델의 패딩 쪽과 패딩 인덱스에 따라) 다음 중에서 선택합니다.

    - `True` 또는 `'longest'`: 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`(기본값): 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`truncation`** (`bool`, 기본값 `False`):

    시퀀스를 최대 길이에서 잘라낼지 여부입니다. tokenize가 `False`이면 효과가 없습니다.

- **`max_length`** (`int`, *선택*):

    패딩 또는 잘라내기에 사용할 최대 길이(토큰 수)입니다. tokenize가 `False`이면 효과가 없습니다. 지정하지 않으면 토크나이저의 `max_length` 어트리뷰트를 기본값으로 사용합니다.

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 특정 프레임워크의 텐서를 반환합니다. tokenize가 `False`이면 효과가 없습니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: NumPy `np.ndarray` 객체를 반환합니다.

- **`return_dict`** (`bool`, 기본값 `True`):

    이름이 있는 출력의 딕셔너리를 반환할지 여부입니다. tokenize가 `False`이면 효과가 없습니다.

- **`tokenizer_kwargs`** (`dict[str: Any]`, *선택*):

    토크나이저에 전달할 추가 kwargs입니다.

- **`return_assistant_tokens_mask`** (`bool`, 기본값 `False`):

    어시스턴트가 생성한 토큰의 마스크를 반환할지 여부입니다. 어시스턴트가 생성한 토큰의 마스크 값은 1이고, 사용자 및 시스템 토큰의 마스크 값은 0입니다. 이 기능은 `{% generation %}` 키워드로 이를 지원하는 채팅 템플릿에서만 사용할 수 있습니다.

- **`**kwargs`**:

    템플릿 렌더러에 전달할 추가 kwargs입니다. 채팅 템플릿에서 접근할 수 있습니다.

**반환값:** `Union[list[int], Dict]`

제어 토큰을 포함해 지금까지의 토큰화된 채팅을 나타내는 토큰 id의 리스트. 이 출력은 직접 또는 `generate()` 같은 메서드를 통해 바로 모델에 전달할 수 있습니다. `return_dict`가 설정되어 있으면 대신 토크나이저 출력의 딕셔너리를 반환합니다.

#### `batch_decode` {#transformers.PreTrainedTokenizerFast.batch_decode}

```python
batch_decode(
    sequences: list[int] | list[list[int]] | np.ndarray | torch.Tensor,
    skip_special_tokens: bool = False,
    clean_up_tokenization_spaces: bool | None = None,
    **kwargs,
) -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2946)

decode를 호출해 토큰 id 리스트의 리스트를 문자열 리스트로 변환합니다.

이 메서드는 하위 호환성을 위해 제공됩니다. 이제 `decode` 메서드가 배치 입력을 기본으로 처리하므로 `batch_decode` 대신 `decode`를 직접 사용할 수 있습니다.

**매개변수:**

- **`sequences`** (`Union[list[int], list[list[int]], np.ndarray, torch.Tensor]`):

    토큰화된 입력 id의 리스트입니다. `__call__` 메서드로 얻을 수 있습니다.

- **`skip_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    디코딩할 때 특수 토큰을 제거할지 여부입니다.

- **`clean_up_tokenization_spaces`** (`bool`, *선택*):

    토큰화로 생긴 공백을 정리할지 여부입니다. `None`이면 기본값은 `self.clean_up_tokenization_spaces`입니다.

- **`kwargs`** (추가 키워드 인수, *선택*):

    기반 모델별 decode 메서드에 전달됩니다.

**반환값:** `list[str]`

디코딩된 문장의 리스트.

#### `decode` {#transformers.PreTrainedTokenizerFast.decode}

```python
decode(
    token_ids: int | list[int] | list[list[int]] | np.ndarray | torch.Tensor,
    skip_special_tokens: bool = False,
    **kwargs,
) -> str | list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2898)

토크나이저와 어휘를 사용해 id 시퀀스를 문자열로, 또는 시퀀스 리스트를 문자열 리스트로 변환합니다. 특수 토큰을 제거하고 토큰화로 생긴 공백을 정리하는 옵션이 있습니다.

`self.convert_tokens_to_string(self.convert_ids_to_tokens(token_ids))`를 실행하는 것과 비슷합니다.

**매개변수:**

- **`token_ids`** (`Union[int, list[int], list[list[int]], np.ndarray, torch.Tensor]`):

    토큰화된 입력 id의 단일 시퀀스 또는 배치(시퀀스 리스트)입니다. `__call__` 메서드로 얻을 수 있습니다.

- **`skip_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    디코딩할 때 특수 토큰을 제거할지 여부입니다.

- **`kwargs`** (추가 키워드 인수, *선택*):

    기반 모델별 decode 메서드에 전달됩니다.

**반환값:** `Union[str, list[str]]`

단일 시퀀스이면 디코딩된 문자열, 시퀀스 배치이면 디코딩된 문자열의 리스트.

#### `encode` {#transformers.PreTrainedTokenizerFast.encode}

```python
encode(
    text: TextInput | PreTokenizedInput | EncodedInput,
    text_pair: TextInput | PreTokenizedInput | EncodedInput | None = None,
    add_special_tokens: bool = True,
    padding: bool | str | PaddingStrategy = False,
    truncation: bool | str | TruncationStrategy | None = None,
    max_length: int | None = None,
    stride: int = 0,
    padding_side: str | None = None,
    return_tensors: str | TensorType | None = None,
    **kwargs,
) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2286)

토크나이저와 어휘를 사용해 문자열을 id(정수) 시퀀스로 변환합니다.

`self.convert_tokens_to_ids(self.tokenize(text))`를 실행하는 것과 같습니다.

**매개변수:**

- **`text`** (`str`, `list[str]` 또는 `list[int]`):

    인코딩할 첫 번째 시퀀스입니다. 문자열, 문자열 리스트(`tokenize` 메서드로 토큰화한 문자열) 또는 정수 리스트(`convert_tokens_to_ids` 메서드로 토큰화한 문자열 id)일 수 있습니다.

- **`text_pair`** (`str`, `list[str]` 또는 `list[int]`, *선택*):

    선택적으로 인코딩할 두 번째 시퀀스입니다. 문자열, 문자열 리스트(`tokenize` 메서드로 토큰화한 문자열) 또는 정수 리스트(`convert_tokens_to_ids` 메서드로 토큰화한 문자열 id)일 수 있습니다.

- **`add_special_tokens`** (`bool`, *선택*, 기본값 `True`):

    시퀀스를 인코딩할 때 특수 토큰을 추가할지 여부입니다. 입력 id에 자동으로 추가되는 토큰을 정의하는 기반 함수 `PretrainedTokenizerBase.build_inputs_with_special_tokens`를 사용합니다. `bos` 또는 `eos` 토큰을 자동으로 추가하고 싶을 때 유용합니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `False`):

    패딩을 활성화하고 제어합니다. 다음 값을 받습니다.

    - `True` 또는 `'longest'`: 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`(기본값): 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`truncation`** (`bool`, `str` 또는 [`TruncationStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.TruncationStrategy), *선택*, 기본값 `False`):

    잘라내기를 활성화하고 제어합니다. 다음 값을 받습니다.

    - `True` 또는 `'longest_first'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍에서 가장 긴 시퀀스의 토큰을 하나씩 제거하며 잘라냅니다.
    - `'only_first'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍의 첫 번째 시퀀스만 잘라냅니다.
    - `'only_second'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 잘라냅니다. 시퀀스 쌍(또는 쌍의 배치)이 제공되면 쌍의 두 번째 시퀀스만 잘라냅니다.
    - `False` 또는 `'do_not_truncate'`(기본값): 잘라내지 않습니다(즉 모델의 최대 허용 입력 크기보다 긴 시퀀스가 있는 배치를 출력할 수 있음).

- **`max_length`** (`int`, *선택*):

    잘라내기/패딩 매개변수 중 하나가 사용할 최대 길이를 제어합니다.

    설정하지 않거나 `None`으로 설정하면, 잘라내기/패딩 매개변수 중 하나에 최대 길이가 필요할 때 미리 정의된 모델 최대 길이를 사용합니다. 모델에 특정한 최대 입력 길이가 없으면(XLNet 등) 최대 길이까지의 잘라내기/패딩은 비활성화됩니다.

- **`stride`** (`int`, *선택*, 기본값 0):

    `max_length`와 함께 숫자로 설정하면, `return_overflowing_tokens=True`일 때 반환되는 초과 토큰에 잘린 시퀀스의 끝부분 토큰 일부가 포함되어 잘린 시퀀스와 초과 시퀀스가 어느 정도 겹치게 됩니다. 이 인수의 값은 겹치는 토큰 수를 정의합니다.

- **`is_split_into_words`** (`bool`, *선택*, 기본값 `False`):

    입력이 이미 미리 토큰화되어 있는지(예: 단어로 분할됨) 여부입니다. `True`로 설정하면 토크나이저는 입력이 이미 단어로 분할되어 있다고 가정하고(예: 공백 기준 분할) 이를 토큰화합니다. NER이나 토큰 분류에 유용합니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다. `padding`이 활성화되어 있어야 합니다. 컴퓨팅 성능이 `>= 7.5`(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 파이썬 정수 리스트 대신 텐서를 반환합니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: Numpy `np.ndarray` 객체를 반환합니다.

- **`**kwargs`**:

    `.tokenize()` 메서드에 전달됩니다.

**반환값:** `list[int]`, `torch.Tensor` 또는 `np.ndarray`

토큰화된 텍스트의 id.

#### `push_to_hub` {#transformers.PreTrainedTokenizerFast.push_to_hub}

```python
push_to_hub(
    repo_id: str,
    *,
    commit_message: str | None = None,
    commit_description: str | None = None,
    private: bool | None = None,
    token: bool | str | None = None,
    revision: str | None = None,
    create_pr: bool = False,
    max_shard_size: int | str | None = '50GB',
    tags: list[str] | None = None,
) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/hub.py#L822)

토크나이저 파일을 🤗 모델 허브에 업로드합니다.

**매개변수:**

- **`repo_id`** (`str`):

    토크나이저를 푸시할 저장소의 이름입니다. 특정 조직에 푸시할 때는 조직 이름을 포함해야 합니다.

- **`commit_message`** (`str`, *선택*):

    푸시할 때 사용할 커밋 메시지입니다. 기본값은 `"Upload tokenizer"`입니다.

- **`commit_description`** (`str`, *선택*):

    생성될 커밋의 설명입니다.

- **`private`** (`bool`, *선택*):

    저장소를 비공개로 만들지 여부입니다. `None`(기본값)이면 조직의 기본 설정이 비공개가 아닌 한 저장소는 공개됩니다. 저장소가 이미 있으면 이 값은 무시됩니다.

- **`token`** (`bool` 또는 `str`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`(기본값)이면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*):

    업로드한 파일을 푸시할 브랜치입니다.

- **`create_pr`** (`bool`, *선택*, 기본값 `False`):

    업로드한 파일로 PR을 생성할지, 아니면 직접 커밋할지 여부입니다.

- **`max_shard_size`** (`int` 또는 `str`, *선택*, 기본값 `"50GB"`):

    모델에만 적용됩니다. 샤딩하기 전 체크포인트의 최대 크기입니다. 그러면 각 체크포인트 샤드는 이 크기보다 작아집니다. 문자열로 표현할 때는 숫자 뒤에 단위를 붙여야 합니다(예: `"5MB"`).

- **`tags`** (`list[str]`, *선택*):

    허브에 푸시할 태그의 리스트입니다.

**예제:**

```python
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google-bert/bert-base-cased")

# Push the tokenizer to your namespace with the name "my-finetuned-bert".
tokenizer.push_to_hub("my-finetuned-bert")

# Push the tokenizer to an organization with the name "my-finetuned-bert".
tokenizer.push_to_hub("huggingface/my-finetuned-bert")
```

#### `convert_to_native_format` {#transformers.PreTrainedTokenizerFast.convert_to_native_format}

```python
convert_to_native_format(trust_remote_code=False, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L105)

사용할 수 있는 직렬화 파일(tokenizer.json, sentencepiece 모델, tekken.json, 어휘/병합 규칙)에서 `tokenizers.Tokenizer` 백엔드를 만듭니다.

#### `save_pretrained` {#transformers.PreTrainedTokenizerFast.save_pretrained}

```python
save_pretrained(
    save_directory: str | os.PathLike,
    legacy_format: bool | None = None,
    filename_prefix: str | None = None,
    push_to_hub: bool = False,
    save_format: str | None = None,
    **kwargs,
) -> tuple[str, ...]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L568)

토크나이저의 전체 상태를 저장합니다.

네이티브 어휘 파일(예: Mistral의 `tekken.json`)에서 변환한 토크나이저를 위해 `save_format` 지원으로 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.save_pretrained)를 확장합니다. `legacy_format`, `filename_prefix`, `push_to_hub`는 기본 메서드를 참고하세요.

**매개변수:**

- **`save_format`** (`str`, *선택*):

    `"mistral"`이면 원본 파일을 복사해 네이티브 `tekken.json`으로 저장합니다(원본 tekken 어휘 파일을 사용할 수 있어야 함). 저장할 때 이름은 `tekken.json`으로 정규화되며, 인스턴스화된 토크나이저가 여전히 원본 파일과 정확히 일치해야 합니다. `"hf"` 또는 `None`이면 기본 HuggingFace 형식입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub) 메서드에 전달되는 추가 키워드 인수입니다.

**반환값:** `str`의 튜플

저장된 파일.

#### `update_post_processor` {#transformers.PreTrainedTokenizerFast.update_post_processor}

```python
update_post_processor()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L636)

현재 `bos_token`과 `eos_token`으로 기반 후처리기를 업데이트합니다.

#### `get_added_vocab` {#transformers.PreTrainedTokenizerFast.get_added_vocab}

```python
get_added_vocab() -> dict[str, int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L749)

어휘에 추가된 토큰을 토큰에서 인덱스로의 딕셔너리로 반환합니다.

**반환값:** `dict[str, int]`

추가된 토큰.

#### `num_special_tokens_to_add` {#transformers.PreTrainedTokenizerFast.num_special_tokens_to_add}

```python
num_special_tokens_to_add(pair: bool = False) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L846)

시퀀스를 특수 토큰과 함께 인코딩할 때 추가되는 토큰 수를 반환합니다.

!!! tip

    이 메서드는 더미 입력을 인코딩하고 추가된 토큰 수를 확인하므로 효율적이지 않습니다. 학습 루프 안에 넣지 마세요.


**매개변수:**

- **`pair`** (`bool`, *선택*, 기본값 `False`):

    추가되는 토큰 수를 시퀀스 쌍에 대해 계산할지 단일 시퀀스에 대해 계산할지 여부입니다.

**반환값:** `int`

시퀀스에 추가되는 특수 토큰 수.

#### `set_truncation_and_padding` {#transformers.PreTrainedTokenizerFast.set_truncation_and_padding}

```python
set_truncation_and_padding(
    padding_strategy: PaddingStrategy,
    truncation_strategy: TruncationStrategy,
    max_length: int,
    stride: int,
    pad_to_multiple_of: int | None,
    padding_side: str | None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L905)

빠른 토크나이저(HuggingFace tokenizers 라이브러리에서 제공)의 잘라내기 및 패딩 전략을 정의하고, 이후 토크나이저 설정을 복원합니다.

제공된 토크나이저에는 관리 구간 이전에 패딩/잘라내기 전략이 없어야 합니다. 토크나이저에 이전에 패딩/잘라내기 전략을 설정했다면, 관리 구간을 벗어날 때 패딩/잘라내기 없음으로 초기화됩니다.

**매개변수:**

- **`padding_strategy`** ([`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy)):

    입력에 적용할 패딩의 종류입니다.

- **`truncation_strategy`** ([`TruncationStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.TruncationStrategy)):

    입력에 적용할 잘라내기의 종류입니다.

- **`max_length`** (`int`):

    시퀀스의 최대 크기입니다.

- **`stride`** (`int`):

    초과분을 처리할 때 사용할 스트라이드입니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다. 컴퓨팅 성능이 `>= 7.5`(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

#### `train_new_from_iterator` {#transformers.PreTrainedTokenizerFast.train_new_from_iterator}

```python
train_new_from_iterator(
    text_iterator,
    vocab_size,
    length=None,
    new_special_tokens=None,
    special_tokens_map=None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L1218)

현재 토크나이저와 (특수 토큰 또는 토큰화 파이프라인 측면에서) 같은 기본값으로 새 코퍼스에서 토크나이저를 학습합니다.

**매개변수:**

- **`text_iterator`** (`list[str]`의 제너레이터):

    학습 코퍼스입니다. 텍스트 배치의 제너레이터여야 합니다. 예를 들어 모든 것이 메모리에 있다면 텍스트 리스트의 리스트를 사용할 수 있습니다.

- **`vocab_size`** (`int`):

    토크나이저에 원하는 어휘 크기입니다.

- **`length`** (`int`, *선택*):

    이터레이터에 있는 전체 시퀀스 수입니다. 의미 있는 진행 상황 추적을 제공하는 데 사용됩니다.

- **`new_special_tokens`** (`str`의 리스트 또는 `AddedToken`, *선택*):

    학습할 토크나이저에 추가할 새 특수 토큰의 리스트입니다.

- **`special_tokens_map`** (`dict[str, str]`, *선택*):

    이 토크나이저가 사용하는 특수 토큰 중 일부의 이름을 바꾸려면, 이전 특수 토큰 이름에서 새 특수 토큰 이름으로의 매핑을 이 인수에 전달하세요.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    🤗 Tokenizers 라이브러리의 트레이너에 전달되는 추가 키워드 인수입니다.

**반환값:** [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)

`text_iterator`로 학습한, 원본과 같은 유형의 새 토크나이저.


## PythonBackend


### `transformers.PythonBackend` {#transformers.PythonBackend}

```python
class transformers.PythonBackend(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L405)

모든 느린 토크나이저의 기본 클래스입니다.

[`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase)를 상속합니다.

토큰화와 특수 토큰에 관한 모든 공유 메서드뿐 아니라 사전 학습된 토크나이저를 내려받고 캐시하고 불러오는 메서드와 어휘에 토큰을 추가하는 메서드도 처리합니다.

이 클래스는 또한 모든 토크나이저 위에서 추가된 토큰을 통합된 방식으로 담고 있으므로, 여러 기반 딕셔너리 구조(BPE, sentencepiece...)의 개별 어휘 확장 메서드를 처리할 필요가 없습니다.

클래스 어트리뷰트(파생 클래스가 재정의)

- **vocab_files_names** (`dict[str, str]`) -- 모델에 필요한 각 어휘 파일의 `__init__` 키워드 이름을 키로, 연결된 파일을 저장할 파일 이름(문자열)을 값으로 갖는 딕셔너리입니다.
- **pretrained_vocab_files_map** (`dict[str, dict[str, str]]`) -- 딕셔너리의 딕셔너리입니다. 상위 키는 모델에 필요한 각 어휘 파일의 `__init__` 키워드 이름이고, 하위 키는 사전 학습된 모델의 `short-cut-names`이며, 연결된 값은 해당 사전 학습된 어휘 파일의 `url`입니다.
- **model_input_names** (`list[str]`) -- 모델의 순방향 패스가 기대하는 입력의 리스트입니다.
- **padding_side** (`str`) -- 모델에 패딩을 적용할 쪽의 기본값입니다. `'right'` 또는 `'left'`여야 합니다.
- **truncation_side** (`str`) -- 모델에 잘라내기를 적용할 쪽의 기본값입니다. `'right'` 또는 `'left'`여야 합니다.

**매개변수:**

- **`model_max_length`** (`int`, *선택*):

    트랜스포머 모델 입력의 최대 길이(토큰 수)입니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.from_pretrained)로 토크나이저를 불러오면 `max_model_input_sizes`에 연결된 모델에 대해 저장된 값으로 설정됩니다(위 참고). 값을 제공하지 않으면 기본값은 VERY_LARGE_INTEGER(`int(1e30)`)입니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`truncation_side`** (`str`, *선택*):

    모델에 잘라내기를 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`chat_template`** (`str`, *선택*):

    채팅 메시지 리스트의 형식을 지정하는 데 사용할 Jinja 템플릿 문자열입니다. 전체 설명은 https://huggingface.co/docs/transformers/chat_templating 을 참고하세요.

- **`model_input_names`** (`list[string]`, *선택*):

    모델의 순방향 패스가 받는 입력의 리스트입니다(예: `"token_type_ids"` 또는 `"attention_mask"`). 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`bos_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    문장의 시작을 나타내는 특수 토큰입니다.

- **`eos_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    문장의 끝을 나타내는 특수 토큰입니다.

- **`unk_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    어휘에 없는 토큰을 나타내는 특수 토큰입니다.

- **`sep_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    같은 입력 안에서 서로 다른 두 문장을 구분하는 특수 토큰입니다(예: BERT에서 사용).

- **`pad_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    배치 처리를 위해 토큰 배열의 크기를 같게 만드는 데 사용하는 특수 토큰입니다. 어텐션 메커니즘이나 손실 계산에서는 무시됩니다.

- **`cls_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    입력의 클래스를 나타내는 특수 토큰입니다(예: BERT에서 사용).

- **`mask_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    마스킹된 토큰을 나타내는 특수 토큰입니다(BERT처럼 마스크드 언어 모델링 사전 학습 목표에서 사용). `self.mask_token`과 `self.mask_token_id`에 연결됩니다.

- **`extra_special_tokens`** (`str`의 리스트 또는 `tokenizers.AddedToken`, *선택*):

    모델별 추가 특수 토큰의 리스트입니다. `skip_special_tokens`를 True로 설정해 디코딩할 때 건너뛰도록 하려면 여기에 추가하세요. 어휘에 없으면 어휘의 끝에 추가됩니다.

- **`split_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    토큰화 과정에서 특수 토큰을 분할할지 여부입니다. 전달하면 토크나이저의 내부 상태에 영향을 줍니다. 기본 동작은 특수 토큰을 분할하지 않는 것입니다. 즉 `<s>`가 `bos_token`이면 `tokenizer.tokenize("<s>") = ['<s>`]입니다. 반면 `split_special_tokens=True`이면 `tokenizer.tokenize("<s>")`는 `['<','s', '>']`가 됩니다.

#### `get_added_vocab` {#transformers.PythonBackend.get_added_vocab}

```python
get_added_vocab() -> dict[str, int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L493)

어휘에 추가된 토큰을 토큰에서 인덱스로의 딕셔너리로 반환합니다. 현재는 토큰이 이미 어휘에 있어도 항상 추가하므로 빠른 토크나이저 호출의 결과와 다를 수 있습니다. 이는 앞으로 바꿔야 할 사항입니다.

**반환값:** `dict[str, int]`

추가된 토큰.

#### `num_special_tokens_to_add` {#transformers.PythonBackend.num_special_tokens_to_add}

```python
num_special_tokens_to_add(pair: bool = False) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L607)

시퀀스를 특수 토큰과 함께 인코딩할 때 추가되는 토큰 수를 반환합니다.

!!! tip

    이 메서드는 더미 입력을 인코딩하고 추가된 토큰 수를 확인하므로 효율적이지 않습니다. 학습 루프 안에 넣지 마세요.


**매개변수:**

- **`pair`** (`bool`, *선택*, 기본값 `False`):

    추가되는 토큰 수를 시퀀스 쌍에 대해 계산할지 단일 시퀀스에 대해 계산할지 여부입니다.

**반환값:** `int`

시퀀스에 추가되는 특수 토큰 수.

#### `tokenize` {#transformers.PythonBackend.tokenize}

```python
tokenize(text: TextInput, **kwargs) -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L630)

토크나이저를 사용해 문자열을 토큰 시퀀스로 변환합니다.

**매개변수:**

- **`text`**:

    인코딩할 시퀀스입니다.

- **`**kwargs`**:

    모델별 전처리 메서드 `prepare_for_tokenization`에 전달됩니다.

**반환값:**

토큰의 리스트.

#### `prepare_for_tokenization` {#transformers.PythonBackend.prepare_for_tokenization}

```python
prepare_for_tokenization(
    text: str,
    is_split_into_words: bool = False,
    **kwargs,
) -> tuple[str, dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L848)

토큰화 전에 필요한 변환을 수행합니다.

이 메서드는 kwargs에서 인수를 꺼내고 남은 `kwargs`도 반환해야 합니다. 인코딩 과정의 끝에서 모든 인수가 사용되었는지 확인하기 위해 `kwargs`를 검사합니다.

**매개변수:**

- **`text`** (`str`):

    준비할 텍스트입니다.

- **`is_split_into_words`** (`bool`, *선택*, 기본값 `False`):

    입력이 이미 미리 토큰화되어 있는지(예: 단어로 분할됨) 여부입니다. `True`로 설정하면 토크나이저는 입력이 이미 단어로 분할되어 있다고 가정하고(예: 공백 기준 분할) 이를 토큰화합니다. NER이나 토큰 분류에 유용합니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    토큰화에 사용할 키워드 인수입니다.

**반환값:** `tuple[str, dict[str, Any]]`

준비된 텍스트와 사용하지 않은 kwargs.

#### `build_inputs_with_special_tokens` {#transformers.PythonBackend.build_inputs_with_special_tokens}

```python
build_inputs_with_special_tokens(
    token_ids_0: list[int],
    token_ids_1: list[int] | None = None,
) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L872)

특수 토큰을 추가해 시퀀스 또는 시퀀스 쌍에서 모델 입력을 만듭니다.

이 메서드는 토크나이저의 `special_tokens_pattern`에 따라 동적으로 입력을 만듭니다.

- `"none"`: 특수 토큰 없음
- `"cls_sep"`: [CLS] seq0 [SEP] 또는 [CLS] seq0 [SEP] seq1 [SEP]
- `"eos"`: seq0 [EOS] 또는 seq0 [EOS] seq1 [EOS]
- `"bos"`: [BOS] seq0 또는 [BOS] seq0 [BOS] seq1
- `"bos_eos"`: [BOS] seq0 [EOS] 또는 [BOS] seq0 [EOS] seq1 [EOS]
- `"cls_double_sep"`: [CLS] seq0 [SEP] 또는 [CLS] seq0 [SEP] [SEP] seq1 [SEP]
- `"prefix_suffix"`: `<prefix_tokens> seq0 [seq1] <suffix_tokens>`(토크나이저에 저장된 사용자 정의 접두사/접미사)

**매개변수:**

- **`token_ids_0`** (`list[int]`):

    특수 토큰을 추가할 ID의 리스트입니다.

- **`token_ids_1`** (`list[int]`, *선택*):

    선택적으로 시퀀스 쌍에 사용할 두 번째 ID 리스트입니다.

**반환값:** `list[int]`

알맞은 특수 토큰이 추가된 입력 ID의 리스트.

#### `get_special_tokens_mask` {#transformers.PythonBackend.get_special_tokens_mask}

```python
get_special_tokens_mask(
    token_ids_0: list,
    token_ids_1: list | None = None,
    already_has_special_tokens: bool = False,
) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L976)

특수 토큰이 추가되지 않은 토큰 리스트에서 시퀀스 id를 가져옵니다. 이 메서드는 토크나이저의 `prepare_for_model` 또는 `encode_plus` 메서드로 특수 토큰을 추가할 때 호출됩니다.

이 메서드는 토크나이저의 `special_tokens_pattern`에 따라 동적으로 특수 토큰 마스크를 만듭니다.

- `"none"`: 특수 토큰 없음(기본값, 모두 0을 반환)
- `"cls_sep"`: [CLS] seq0 [SEP] 또는 [CLS] seq0 [SEP] seq1 [SEP]
- `"eos"`: seq0 [EOS] 또는 seq0 [EOS] seq1 [EOS]
- `"bos"`: [BOS] seq0 또는 [BOS] seq0 [BOS] seq1
- `"bos_eos"`: [BOS] seq0 [EOS] 또는 [BOS] seq0 [EOS] seq1 [EOS]
- `"cls_double_sep"`: [CLS] seq0 [SEP] 또는 [CLS] seq0 [SEP] [SEP] seq1 [SEP]
- `"prefix_suffix"`: `<prefix_tokens> seq0 [seq1] <suffix_tokens>`

**매개변수:**

- **`token_ids_0`** (`list[int]`):

    첫 번째 시퀀스의 id 리스트입니다.

- **`token_ids_1`** (`list[int]`, *선택*):

    두 번째 시퀀스의 id 리스트입니다.

- **`already_has_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    토큰 리스트에 모델용 특수 토큰이 이미 포함되어 있는지 여부입니다.

**반환값:** `A list of integers in the range [0, 1]`

특수 토큰이면 1, 시퀀스 토큰이면 0.

#### `prepare_for_model` {#transformers.PythonBackend.prepare_for_model}

```python
prepare_for_model(
    ids: list[int],
    pair_ids: list[int] | None = None,
    add_special_tokens: bool = True,
    padding: bool | str | PaddingStrategy = False,
    truncation: bool | str | TruncationStrategy = False,
    max_length: int | None = None,
    stride: int = 0,
    pad_to_multiple_of: int | None = None,
    padding_side: str | None = None,
    return_tensors: str | TensorType | None = None,
    return_token_type_ids: bool | None = None,
    return_attention_mask: bool | None = None,
    return_overflowing_tokens: bool = False,
    return_special_tokens_mask: bool = False,
    return_length: bool = False,
    verbose: bool = True,
    prepend_batch_axis: bool = False,
    **kwargs,
) -> BatchEncoding
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L1128)

모델에서 사용할 수 있도록 입력 id 시퀀스를 준비합니다. 특수 토큰을 추가하고, 잘라내고, 패딩합니다.

**매개변수:**

- **`ids`**:

    첫 번째 시퀀스의 토큰화된 입력 id입니다.

- **`pair_ids`**:

    두 번째 시퀀스의 토큰화된 입력 id입니다(선택 사항).

#### `truncate_sequences` {#transformers.PythonBackend.truncate_sequences}

```python
truncate_sequences(
    ids: list[int],
    pair_ids: list[int] | None = None,
    num_tokens_to_remove: int = 0,
    truncation_strategy: str | TruncationStrategy = 'longest_first',
    stride: int = 0,
) -> tuple[list[int], list[int], list[int]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L1238)

지정한 전략에 따라 시퀀스를 잘라냅니다.

#### `create_token_type_ids_from_sequences` {#transformers.PythonBackend.create_token_type_ids_from_sequences}

```python
create_token_type_ids_from_sequences(
    token_ids_0: list[int],
    token_ids_1: list[int] | None = None,
) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L1305)

시퀀스 쌍 분류 작업에 사용할 마스크를 전달된 두 시퀀스에서 만듭니다.

이 메서드는 토크나이저의 설정 어트리뷰트에 따라 동적으로 토큰 유형 ID를 만듭니다.

- `token_type_ids_pattern`: 사용할 패턴("all_zeros" 또는 "bert_style")
- `token_type_ids_include_special_tokens`: 길이 계산에 특수 토큰을 포함할지 여부

**매개변수:**

- **`token_ids_0`** (`list[int]`):

    ID의 리스트입니다.

- **`token_ids_1`** (`list[int]`, *선택*):

    선택적으로 시퀀스 쌍에 사용할 두 번째 ID 리스트입니다.

**반환값:** `list[int]`

설정된 패턴에 따른 토큰 유형 ID.

**예제:**

```python
# All zeros pattern (default, used by RoBERTa, BART, etc.)
tokenizer.token_type_ids_pattern = "all_zeros"
# Returns: [0, 0, 0, ...] for both sequences

# BERT-style pattern (first sequence gets 0s, second gets 1s)
tokenizer.token_type_ids_pattern = "bert_style"
# Returns: [0, 0, 0, ..., 1, 1, 1, ...] for sequence pairs
```

#### `save_vocabulary` {#transformers.PythonBackend.save_vocabulary}

```python
save_vocabulary(
    save_directory: str,
    filename_prefix: str | None = None,
) -> tuple[str, ...]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_python.py#L1369)

일반적인 어휘 저장 패턴의 기본 구현입니다. self.encoder/self.vocab을 JSON으로 저장하고, 선택적으로 self.bpe_ranks를 병합 규칙으로 저장합니다. 어휘가 없으면 빈 튜플을 반환합니다.

토크나이저에 사용자 정의 저장 로직이 필요하면 이 메서드를 재정의하세요(예: SentencePiece 모델, 여러 어휘 파일 또는 특수한 파일 형식).

**매개변수:**

- **`save_directory`** (`str`):

    어휘를 저장할 디렉터리입니다.

- **`filename_prefix`** (`str`, *선택*):

    저장되는 파일 이름에 추가할 선택적 접두사입니다.

**반환값:** `tuple[str, ...]`

저장된 파일의 경로. 저장된 파일이 없으면 빈 튜플.


## TokenizersBackend


### `transformers.TokenizersBackend` {#transformers.TokenizersBackend}

```python
class transformers.TokenizersBackend(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L87)

모든 빠른 토크나이저의 기본 클래스입니다(HuggingFace tokenizers 라이브러리를 감쌈).

[`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase)를 상속합니다.

토큰화와 특수 토큰에 관한 모든 공유 메서드뿐 아니라 사전 학습된 토크나이저를 내려받고 캐시하고 불러오는 메서드와 어휘에 토큰을 추가하는 메서드도 처리합니다.

이 클래스는 또한 모든 토크나이저 위에서 추가된 토큰을 통합된 방식으로 담고 있으므로, 여러 기반 딕셔너리 구조(BPE, sentencepiece...)의 개별 어휘 확장 메서드를 처리할 필요가 없습니다.

클래스 어트리뷰트(파생 클래스가 재정의)

- **vocab_files_names** (`dict[str, str]`) -- 모델에 필요한 각 어휘 파일의 `__init__` 키워드 이름을 키로, 연결된 파일을 저장할 파일 이름(문자열)을 값으로 갖는 딕셔너리입니다.
- **pretrained_vocab_files_map** (`dict[str, dict[str, str]]`) -- 딕셔너리의 딕셔너리입니다. 상위 키는 모델에 필요한 각 어휘 파일의 `__init__` 키워드 이름이고, 하위 키는 사전 학습된 모델의 `short-cut-names`이며, 연결된 값은 해당 사전 학습된 어휘 파일의 `url`입니다.
- **model_input_names** (`list[str]`) -- 모델의 순방향 패스가 기대하는 입력의 리스트입니다.
- **padding_side** (`str`) -- 모델에 패딩을 적용할 쪽의 기본값입니다. `'right'` 또는 `'left'`여야 합니다.
- **truncation_side** (`str`) -- 모델에 잘라내기를 적용할 쪽의 기본값입니다. `'right'` 또는 `'left'`여야 합니다.

**매개변수:**

- **`model_max_length`** (`int`, *선택*):

    트랜스포머 모델 입력의 최대 길이(토큰 수)입니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.from_pretrained)로 토크나이저를 불러오면 `max_model_input_sizes`에 연결된 모델에 대해 저장된 값으로 설정됩니다(위 참고). 값을 제공하지 않으면 기본값은 VERY_LARGE_INTEGER(`int(1e30)`)입니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`truncation_side`** (`str`, *선택*):

    모델에 잘라내기를 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`chat_template`** (`str`, *선택*):

    채팅 메시지 리스트의 형식을 지정하는 데 사용할 Jinja 템플릿 문자열입니다. 전체 설명은 https://huggingface.co/docs/transformers/chat_templating 을 참고하세요.

- **`model_input_names`** (`list[string]`, *선택*):

    모델의 순방향 패스가 받는 입력의 리스트입니다(예: `"token_type_ids"` 또는 `"attention_mask"`). 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`bos_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    문장의 시작을 나타내는 특수 토큰입니다.

- **`eos_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    문장의 끝을 나타내는 특수 토큰입니다.

- **`unk_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    어휘에 없는 토큰을 나타내는 특수 토큰입니다.

- **`sep_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    같은 입력 안에서 서로 다른 두 문장을 구분하는 특수 토큰입니다(예: BERT에서 사용).

- **`pad_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    배치 처리를 위해 토큰 배열의 크기를 같게 만드는 데 사용하는 특수 토큰입니다. 어텐션 메커니즘이나 손실 계산에서는 무시됩니다.

- **`cls_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    입력의 클래스를 나타내는 특수 토큰입니다(예: BERT에서 사용).

- **`mask_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    마스킹된 토큰을 나타내는 특수 토큰입니다(BERT처럼 마스크드 언어 모델링 사전 학습 목표에서 사용). `self.mask_token`과 `self.mask_token_id`에 연결됩니다.

- **`extra_special_tokens`** (`str`의 리스트 또는 `tokenizers.AddedToken`, *선택*):

    모델별 추가 특수 토큰의 리스트입니다. `skip_special_tokens`를 True로 설정해 디코딩할 때 건너뛰도록 하려면 여기에 추가하세요. 어휘에 없으면 어휘의 끝에 추가됩니다.

- **`split_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    토큰화 과정에서 특수 토큰을 분할할지 여부입니다. 전달하면 토크나이저의 내부 상태에 영향을 줍니다. 기본 동작은 특수 토큰을 분할하지 않는 것입니다. 즉 `<s>`가 `bos_token`이면 `tokenizer.tokenize("<s>") = ['<s>`]입니다. 반면 `split_special_tokens=True`이면 `tokenizer.tokenize("<s>")`는 `['<','s', '>']`가 됩니다.

#### `convert_to_native_format` {#transformers.TokenizersBackend.convert_to_native_format}

```python
convert_to_native_format(trust_remote_code=False, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L105)

사용할 수 있는 직렬화 파일(tokenizer.json, sentencepiece 모델, tekken.json, 어휘/병합 규칙)에서 `tokenizers.Tokenizer` 백엔드를 만듭니다.

#### `save_pretrained` {#transformers.TokenizersBackend.save_pretrained}

```python
save_pretrained(
    save_directory: str | os.PathLike,
    legacy_format: bool | None = None,
    filename_prefix: str | None = None,
    push_to_hub: bool = False,
    save_format: str | None = None,
    **kwargs,
) -> tuple[str, ...]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L568)

토크나이저의 전체 상태를 저장합니다.

네이티브 어휘 파일(예: Mistral의 `tekken.json`)에서 변환한 토크나이저를 위해 `save_format` 지원으로 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.save_pretrained)를 확장합니다. `legacy_format`, `filename_prefix`, `push_to_hub`는 기본 메서드를 참고하세요.

**매개변수:**

- **`save_format`** (`str`, *선택*):

    `"mistral"`이면 원본 파일을 복사해 네이티브 `tekken.json`으로 저장합니다(원본 tekken 어휘 파일을 사용할 수 있어야 함). 저장할 때 이름은 `tekken.json`으로 정규화되며, 인스턴스화된 토크나이저가 여전히 원본 파일과 정확히 일치해야 합니다. `"hf"` 또는 `None`이면 기본 HuggingFace 형식입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub) 메서드에 전달되는 추가 키워드 인수입니다.

**반환값:** `str`의 튜플

저장된 파일.

#### `update_post_processor` {#transformers.TokenizersBackend.update_post_processor}

```python
update_post_processor()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L636)

현재 `bos_token`과 `eos_token`으로 기반 후처리기를 업데이트합니다.

#### `get_added_vocab` {#transformers.TokenizersBackend.get_added_vocab}

```python
get_added_vocab() -> dict[str, int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L749)

어휘에 추가된 토큰을 토큰에서 인덱스로의 딕셔너리로 반환합니다.

**반환값:** `dict[str, int]`

추가된 토큰.

#### `num_special_tokens_to_add` {#transformers.TokenizersBackend.num_special_tokens_to_add}

```python
num_special_tokens_to_add(pair: bool = False) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L846)

시퀀스를 특수 토큰과 함께 인코딩할 때 추가되는 토큰 수를 반환합니다.

!!! tip

    이 메서드는 더미 입력을 인코딩하고 추가된 토큰 수를 확인하므로 효율적이지 않습니다. 학습 루프 안에 넣지 마세요.


**매개변수:**

- **`pair`** (`bool`, *선택*, 기본값 `False`):

    추가되는 토큰 수를 시퀀스 쌍에 대해 계산할지 단일 시퀀스에 대해 계산할지 여부입니다.

**반환값:** `int`

시퀀스에 추가되는 특수 토큰 수.

#### `set_truncation_and_padding` {#transformers.TokenizersBackend.set_truncation_and_padding}

```python
set_truncation_and_padding(
    padding_strategy: PaddingStrategy,
    truncation_strategy: TruncationStrategy,
    max_length: int,
    stride: int,
    pad_to_multiple_of: int | None,
    padding_side: str | None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L905)

빠른 토크나이저(HuggingFace tokenizers 라이브러리에서 제공)의 잘라내기 및 패딩 전략을 정의하고, 이후 토크나이저 설정을 복원합니다.

제공된 토크나이저에는 관리 구간 이전에 패딩/잘라내기 전략이 없어야 합니다. 토크나이저에 이전에 패딩/잘라내기 전략을 설정했다면, 관리 구간을 벗어날 때 패딩/잘라내기 없음으로 초기화됩니다.

**매개변수:**

- **`padding_strategy`** ([`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy)):

    입력에 적용할 패딩의 종류입니다.

- **`truncation_strategy`** ([`TruncationStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.TruncationStrategy)):

    입력에 적용할 잘라내기의 종류입니다.

- **`max_length`** (`int`):

    시퀀스의 최대 크기입니다.

- **`stride`** (`int`):

    초과분을 처리할 때 사용할 스트라이드입니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다. 컴퓨팅 성능이 `>= 7.5`(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

#### `train_new_from_iterator` {#transformers.TokenizersBackend.train_new_from_iterator}

```python
train_new_from_iterator(
    text_iterator,
    vocab_size,
    length=None,
    new_special_tokens=None,
    special_tokens_map=None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_tokenizers.py#L1218)

현재 토크나이저와 (특수 토큰 또는 토큰화 파이프라인 측면에서) 같은 기본값으로 새 코퍼스에서 토크나이저를 학습합니다.

**매개변수:**

- **`text_iterator`** (`list[str]`의 제너레이터):

    학습 코퍼스입니다. 텍스트 배치의 제너레이터여야 합니다. 예를 들어 모든 것이 메모리에 있다면 텍스트 리스트의 리스트를 사용할 수 있습니다.

- **`vocab_size`** (`int`):

    토크나이저에 원하는 어휘 크기입니다.

- **`length`** (`int`, *선택*):

    이터레이터에 있는 전체 시퀀스 수입니다. 의미 있는 진행 상황 추적을 제공하는 데 사용됩니다.

- **`new_special_tokens`** (`str`의 리스트 또는 `AddedToken`, *선택*):

    학습할 토크나이저에 추가할 새 특수 토큰의 리스트입니다.

- **`special_tokens_map`** (`dict[str, str]`, *선택*):

    이 토크나이저가 사용하는 특수 토큰 중 일부의 이름을 바꾸려면, 이전 특수 토큰 이름에서 새 특수 토큰 이름으로의 매핑을 이 인수에 전달하세요.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    🤗 Tokenizers 라이브러리의 트레이너에 전달되는 추가 키워드 인수입니다.

**반환값:** [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)

`text_iterator`로 학습한, 원본과 같은 유형의 새 토크나이저.


## SentencePieceBackend


### `transformers.SentencePieceBackend` {#transformers.SentencePieceBackend}

```python
class transformers.SentencePieceBackend(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_sentencepiece.py#L45)

sentencepiece.model 파일에서 불러오는 SentencePiece 기반 토크나이저의 기본 클래스입니다.

[`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)를 상속합니다.

토큰화와 특수 토큰에 관한 모든 공유 메서드뿐 아니라 사전 학습된 토크나이저를 내려받고 캐시하고 불러오는 메서드와 어휘에 토큰을 추가하는 메서드도 처리합니다.

이 클래스는 또한 모든 토크나이저 위에서 추가된 토큰을 통합된 방식으로 담고 있으므로, 여러 기반 딕셔너리 구조(BPE, sentencepiece...)의 개별 어휘 확장 메서드를 처리할 필요가 없습니다.

클래스 어트리뷰트(파생 클래스가 재정의)

- **vocab_files_names** (`dict[str, str]`) -- 모델에 필요한 각 어휘 파일의 `__init__` 키워드 이름을 키로, 연결된 파일을 저장할 파일 이름(문자열)을 값으로 갖는 딕셔너리입니다.
- **pretrained_vocab_files_map** (`dict[str, dict[str, str]]`) -- 딕셔너리의 딕셔너리입니다. 상위 키는 모델에 필요한 각 어휘 파일의 `__init__` 키워드 이름이고, 하위 키는 사전 학습된 모델의 `short-cut-names`이며, 연결된 값은 해당 사전 학습된 어휘 파일의 `url`입니다.
- **model_input_names** (`list[str]`) -- 모델의 순방향 패스가 기대하는 입력의 리스트입니다.
- **padding_side** (`str`) -- 모델에 패딩을 적용할 쪽의 기본값입니다. `'right'` 또는 `'left'`여야 합니다.
- **truncation_side** (`str`) -- 모델에 잘라내기를 적용할 쪽의 기본값입니다. `'right'` 또는 `'left'`여야 합니다.

**매개변수:**

- **`model_max_length`** (`int`, *선택*):

    트랜스포머 모델 입력의 최대 길이(토큰 수)입니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.from_pretrained)로 토크나이저를 불러오면 `max_model_input_sizes`에 연결된 모델에 대해 저장된 값으로 설정됩니다(위 참고). 값을 제공하지 않으면 기본값은 VERY_LARGE_INTEGER(`int(1e30)`)입니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`truncation_side`** (`str`, *선택*):

    모델에 잘라내기를 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`chat_template`** (`str`, *선택*):

    채팅 메시지 리스트의 형식을 지정하는 데 사용할 Jinja 템플릿 문자열입니다. 전체 설명은 https://huggingface.co/docs/transformers/chat_templating 을 참고하세요.

- **`model_input_names`** (`list[string]`, *선택*):

    모델의 순방향 패스가 받는 입력의 리스트입니다(예: `"token_type_ids"` 또는 `"attention_mask"`). 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`bos_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    문장의 시작을 나타내는 특수 토큰입니다.

- **`eos_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    문장의 끝을 나타내는 특수 토큰입니다.

- **`unk_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    어휘에 없는 토큰을 나타내는 특수 토큰입니다.

- **`sep_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    같은 입력 안에서 서로 다른 두 문장을 구분하는 특수 토큰입니다(예: BERT에서 사용).

- **`pad_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    배치 처리를 위해 토큰 배열의 크기를 같게 만드는 데 사용하는 특수 토큰입니다. 어텐션 메커니즘이나 손실 계산에서는 무시됩니다.

- **`cls_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    입력의 클래스를 나타내는 특수 토큰입니다(예: BERT에서 사용).

- **`mask_token`** (`str` 또는 `tokenizers.AddedToken`, *선택*):

    마스킹된 토큰을 나타내는 특수 토큰입니다(BERT처럼 마스크드 언어 모델링 사전 학습 목표에서 사용). `self.mask_token`과 `self.mask_token_id`에 연결됩니다.

- **`extra_special_tokens`** (`str`의 리스트 또는 `tokenizers.AddedToken`, *선택*):

    모델별 추가 특수 토큰의 리스트입니다. `skip_special_tokens`를 True로 설정해 디코딩할 때 건너뛰도록 하려면 여기에 추가하세요. 어휘에 없으면 어휘의 끝에 추가됩니다.

- **`split_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    토큰화 과정에서 특수 토큰을 분할할지 여부입니다. 전달하면 토크나이저의 내부 상태에 영향을 줍니다. 기본 동작은 특수 토큰을 분할하지 않는 것입니다. 즉 `<s>`가 `bos_token`이면 `tokenizer.tokenize("<s>") = ['<s>`]입니다. 반면 `split_special_tokens=True`이면 `tokenizer.tokenize("<s>")`는 `['<','s', '>']`가 됩니다.

#### `get_vocab` {#transformers.SentencePieceBackend.get_vocab}

```python
get_vocab()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_sentencepiece.py#L104)

어휘를 딕셔너리로 반환합니다.

#### `convert_tokens_to_string` {#transformers.SentencePieceBackend.convert_tokens_to_string}

```python
convert_tokens_to_string(tokens: list[str]) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_sentencepiece.py#L232)

토큰(문자열) 시퀀스를 단일 문자열로 변환합니다.

#### `save_vocabulary` {#transformers.SentencePieceBackend.save_vocabulary}

```python
save_vocabulary(save_directory: str, filename_prefix: str | None = None) -> tuple[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_sentencepiece.py#L237)

sentencepiece 어휘를 디렉터리에 저장합니다(원본 파일 복사).

**매개변수:**

- **`save_directory`** (`str`):

    어휘를 저장할 디렉터리입니다.

- **`filename_prefix`** (`str`, *선택*):

    저장되는 파일 이름에 추가할 선택적 접두사입니다.

**반환값:** `tuple(str)`

저장된 파일의 경로.


## BatchEncoding


### `transformers.BatchEncoding` {#transformers.BatchEncoding}

```python
class transformers.BatchEncoding(
    data: dict[str, Any] | None = None,
    encoding: EncodingFast | Sequence[EncodingFast] | None = None,
    tensor_type: None | str | TensorType = None,
    prepend_batch_axis: bool = False,
    n_sequences: int | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L210)

[`__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.__call__), [`encode_plus`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.encode_plus), [`batch_encode_plus`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.batch_encode_plus) 메서드의 출력(tokens, attention_masks 등)을 담습니다.

이 클래스는 파이썬 딕셔너리에서 파생되었으며 딕셔너리로 사용할 수 있습니다. 또한 단어/문자 공간에서 토큰 공간으로 매핑하는 유틸리티 메서드를 제공합니다.

**매개변수:**

- **`data`** (`dict`, *선택*):

    `__call__`/`encode_plus`/`batch_encode_plus` 메서드가 반환하는 리스트/배열/텐서의 딕셔너리입니다('input_ids', 'attention_mask' 등).

- **`encoding`** (`tokenizers.Encoding` 또는 `Sequence[tokenizers.Encoding]`, *선택*):

    토크나이저가 단어/문자 공간에서 토큰 공간으로의 매핑과 같은 추가 정보를 출력하는 빠른 토크나이저이면, `tokenizers.Encoding` 인스턴스 또는 (배치의 경우) 인스턴스 리스트가 이 정보를 담습니다.

- **`tensor_type`** (`Union[None, str, TensorType]`, *선택*):

    초기화할 때 정수 리스트를 PyTorch/Numpy 텐서로 변환하려면 여기에 tensor_type을 지정할 수 있습니다.

- **`prepend_batch_axis`** (`bool`, *선택*, 기본값 `False`):

    텐서로 변환할 때 배치 축을 추가할지 여부입니다(위의 `tensor_type` 참고). 이 매개변수는 `tensor_type` 매개변수가 설정된 경우에만 효과가 있으며, *그렇지 않으면 효과가 없습니다*.

- **`n_sequences`** (`Optional[int]`, *선택*):

    각 인코딩이 나타내는 입력 시퀀스 수입니다(알 수 없으면 `None`, 단일 시퀀스이면 `1`, 시퀀스 쌍이면 `2`).

#### `tokens` {#transformers.BatchEncoding.tokens}

```python
tokens(batch_index: int = 0) -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L335)

지정한 배치 인덱스의 토큰 리스트(단어/서브워드 분할 후 정수 인덱스로 변환하기 전의 입력 문자열 하위 부분)를 반환합니다(빠른 토크나이저의 출력에서만 작동).

**매개변수:**

- **`batch_index`** (`int`, *선택*, 기본값 0):

    배치에서 접근할 인덱스입니다.

**반환값:** `list[str]`

해당 인덱스의 토큰 리스트.

#### `sequence_ids` {#transformers.BatchEncoding.sequence_ids}

```python
sequence_ids(batch_index: int = 0) -> list[int | None]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L350)

토큰을 원래 문장의 id에 매핑하는 리스트를 반환합니다.

- 시퀀스 앞뒤 또는 사이에 추가된 특수 토큰은 `None`
- 첫 번째 시퀀스의 단어에 해당하는 토큰은 `0`
- 시퀀스 쌍을 함께 인코딩한 경우 두 번째 시퀀스의 단어에 해당하는 토큰은 `1`

**매개변수:**

- **`batch_index`** (`int`, *선택*, 기본값 0):

    배치에서 접근할 인덱스입니다.

**반환값:** `list[Optional[int]]`

각 토큰에 해당하는 시퀀스 id를 나타내는 리스트. 토크나이저가 추가한 특수 토큰은 `None`에, 다른 토큰은 해당 시퀀스의 인덱스에 매핑됩니다.

#### `word_ids` {#transformers.BatchEncoding.word_ids}

```python
word_ids(batch_index: int = 0) -> list[int | None]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L371)

빠른 토크나이저의 경우 토큰을 원래 문장의 실제 단어에 매핑하는 리스트를 반환합니다.

**매개변수:**

- **`batch_index`** (`int`, *선택*, 기본값 0):

    배치에서 접근할 인덱스입니다.

**반환값:** `list[Optional[int]]`

각 토큰에 해당하는 단어를 나타내는 리스트. 토크나이저가 추가한 특수 토큰은 `None`에, 다른 토큰은 해당 단어의 인덱스에 매핑됩니다(여러 토큰이 한 단어의 일부이면 같은 단어 인덱스에 매핑됨).

#### `token_to_sequence` {#transformers.BatchEncoding.token_to_sequence}

```python
token_to_sequence(batch_or_token_index: int, token_index: int | None = None) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L387)

지정한 토큰이 나타내는 시퀀스의 인덱스를 가져옵니다. 일반적인 경우 이 메서드는 단일 시퀀스 또는 쌍의 첫 번째 시퀀스이면 `0`을, 쌍의 두 번째 시퀀스이면 `1`을 반환합니다.

다음과 같이 호출할 수 있습니다.

- 배치 크기가 1이면 `self.token_to_sequence(token_index)`
- 배치 크기가 1보다 크면 `self.token_to_sequence(batch_index, token_index)`

이 메서드는 입력 시퀀스를 미리 토큰화된 시퀀스로 제공할 때(즉 사용자가 단어를 정의할 때) 특히 적합합니다. 이 경우 인코딩된 토큰을 제공된 토큰화된 단어와 쉽게 연결할 수 있습니다.

**매개변수:**

- **`batch_or_token_index`** (`int`):

    배치에서 시퀀스의 인덱스입니다. 배치에 시퀀스가 하나만 있으면 시퀀스에서 토큰의 인덱스일 수 있습니다.

- **`token_index`** (`int`, *선택*):

    *batch_or_token_index*에 배치 인덱스를 제공한 경우 시퀀스에서 토큰의 인덱스일 수 있습니다.

**반환값:** `int`

토큰이 들어 있는 입력 시퀀스의 인덱스(시퀀스 쌍의 첫 번째 시퀀스이면 `0`, 두 번째 시퀀스이면 `1`).

#### `token_to_word` {#transformers.BatchEncoding.token_to_word}

```python
token_to_word(batch_or_token_index: int, token_index: int | None = None) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L426)

배치의 한 시퀀스에서 인코딩된 토큰에 해당하는(즉 그 토큰을 포함하는) 단어의 인덱스를 가져옵니다.

다음과 같이 호출할 수 있습니다.

- 배치 크기가 1이면 `self.token_to_word(token_index)`
- 배치 크기가 1보다 크면 `self.token_to_word(batch_index, token_index)`

이 메서드는 입력 시퀀스를 미리 토큰화된 시퀀스로 제공할 때(즉 사용자가 단어를 정의할 때) 특히 적합합니다. 이 경우 인코딩된 토큰을 제공된 토큰화된 단어와 쉽게 연결할 수 있습니다.

**매개변수:**

- **`batch_or_token_index`** (`int`):

    배치에서 시퀀스의 인덱스입니다. 배치에 시퀀스가 하나만 있으면 시퀀스에서 토큰의 인덱스일 수 있습니다.

- **`token_index`** (`int`, *선택*):

    *batch_or_token_index*에 배치 인덱스를 제공한 경우 시퀀스에서 토큰의 인덱스일 수 있습니다.

**반환값:** `int`

입력 시퀀스에서 단어의 인덱스.

#### `word_to_tokens` {#transformers.BatchEncoding.word_to_tokens}

```python
word_to_tokens(
    batch_or_word_index: int,
    word_index: int | None = None,
    sequence_index: int = 0,
) -> TokenSpan | None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L464)

배치의 한 시퀀스에서 단어에 해당하는 인코딩된 토큰 범위를 가져옵니다.

토큰 범위는 다음 필드가 있는 [`TokenSpan`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.TokenSpan)으로 반환됩니다.

- **start** -- 첫 번째 토큰의 인덱스.
- **end** -- 마지막 토큰 다음 토큰의 인덱스.

다음과 같이 호출할 수 있습니다.

- 배치 크기가 1이면 `self.word_to_tokens(word_index, sequence_index: int = 0)`
- 배치 크기가 1 이상이면 `self.word_to_tokens(batch_index, word_index, sequence_index: int = 0)`

이 메서드는 입력 시퀀스를 미리 토큰화된 시퀀스로 제공할 때(즉 사용자가 단어를 정의할 때) 특히 적합합니다. 이 경우 인코딩된 토큰을 제공된 토큰화된 단어와 쉽게 연결할 수 있습니다.

**매개변수:**

- **`batch_or_word_index`** (`int`):

    배치에서 시퀀스의 인덱스입니다. 배치에 시퀀스가 하나만 있으면 시퀀스에서 단어의 인덱스일 수 있습니다.

- **`word_index`** (`int`, *선택*):

    *batch_or_word_index*에 배치 인덱스를 제공한 경우 시퀀스에서 단어의 인덱스일 수 있습니다.

- **`sequence_index`** (`int`, *선택*, 기본값 0):

    배치에 시퀀스 쌍이 인코딩된 경우, 제공한 단어 인덱스가 쌍의 어느 시퀀스(0 또는 1)에 속하는지 지정하는 데 사용할 수 있습니다.

**반환값:** ([`TokenSpan`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.TokenSpan), *선택*)

인코딩된 시퀀스에서 토큰의 범위. 단어에 해당하는 토큰이 없으면 `None`을 반환합니다. 특히 토큰이 토큰화 형식을 지정하는 데 사용된 특수 토큰일 때 발생할 수 있습니다. 예를 들어 토큰화의 맨 앞에 클래스 토큰을 추가하는 경우가 그렇습니다.

#### `token_to_chars` {#transformers.BatchEncoding.token_to_chars}

```python
token_to_chars(
    batch_or_token_index: int,
    token_index: int | None = None,
) -> CharSpan | None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L517)

배치의 한 시퀀스에서 인코딩된 토큰에 해당하는 문자 범위를 가져옵니다.

문자 범위는 다음 필드가 있는 [`CharSpan`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.CharSpan)으로 반환됩니다.

- **start** -- 원래 문자열에서 토큰에 연결된 첫 번째 문자의 인덱스.
- **end** -- 원래 문자열에서 토큰에 연결된 마지막 문자 다음 문자의 인덱스.

다음과 같이 호출할 수 있습니다.

- 배치 크기가 1이면 `self.token_to_chars(token_index)`
- 배치 크기가 1 이상이면 `self.token_to_chars(batch_index, token_index)`

**매개변수:**

- **`batch_or_token_index`** (`int`):

    배치에서 시퀀스의 인덱스입니다. 배치에 시퀀스가 하나만 있으면 시퀀스에서 토큰의 인덱스일 수 있습니다.

- **`token_index`** (`int`, *선택*):

    *batch_or_token_index*에 배치 인덱스를 제공한 경우 시퀀스에서 하나 이상의 토큰 인덱스일 수 있습니다.

**반환값:** [`CharSpan`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.CharSpan)

원래 문자열에서 문자의 범위. 토큰(예: <s>, </s>)이 원래 문자열의 어떤 문자에도 해당하지 않으면 None입니다.

#### `char_to_token` {#transformers.BatchEncoding.char_to_token}

```python
char_to_token(
    batch_or_char_index: int,
    char_index: int | None = None,
    sequence_index: int = 0,
) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L556)

배치의 한 시퀀스에 대해, 원래 문자열의 문자를 포함하는 토큰이 인코딩된 출력에서 갖는 인덱스를 가져옵니다.

다음과 같이 호출할 수 있습니다.

- 배치 크기가 1이면 `self.char_to_token(char_index)`
- 배치 크기가 1 이상이면 `self.char_to_token(batch_index, char_index)`

이 메서드는 입력 시퀀스를 미리 토큰화된 시퀀스로 제공할 때(즉 사용자가 단어를 정의할 때) 특히 적합합니다. 이 경우 인코딩된 토큰을 제공된 토큰화된 단어와 쉽게 연결할 수 있습니다.

**매개변수:**

- **`batch_or_char_index`** (`int`):

    배치에서 시퀀스의 인덱스입니다. 배치에 시퀀스가 하나만 있으면 시퀀스에서 문자의 인덱스일 수 있습니다.

- **`char_index`** (`int`, *선택*):

    *batch_or_char_index*에 배치 인덱스를 제공한 경우 시퀀스에서 문자의 인덱스일 수 있습니다.

- **`sequence_index`** (`int`, *선택*, 기본값 0):

    배치에 시퀀스 쌍이 인코딩된 경우, 제공한 문자 인덱스가 쌍의 어느 시퀀스(0 또는 1)에 속하는지 지정하는 데 사용할 수 있습니다.

**반환값:** `int`

토큰의 인덱스. 문자 인덱스가 공백만 있는 토큰을 가리키고 `trim_offsets=True`로 공백이 제거된 경우 None입니다.

#### `word_to_chars` {#transformers.BatchEncoding.word_to_chars}

```python
word_to_chars(
    batch_or_word_index: int,
    word_index: int | None = None,
    sequence_index: int = 0,
) -> CharSpan
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L596)

배치의 한 시퀀스에서 지정한 단어에 해당하는 원래 문자열의 문자 범위를 가져옵니다.

문자 범위는 다음 필드가 있는 CharSpan NamedTuple로 반환됩니다.

- start: 원래 문자열에서 첫 번째 문자의 인덱스
- end: 원래 문자열에서 마지막 문자 다음 문자의 인덱스

다음과 같이 호출할 수 있습니다.

- 배치 크기가 1이면 `self.word_to_chars(word_index)`
- 배치 크기가 1 이상이면 `self.word_to_chars(batch_index, word_index)`

**매개변수:**

- **`batch_or_word_index`** (`int`):

    배치에서 시퀀스의 인덱스입니다. 배치에 시퀀스가 하나만 있으면 시퀀스에서 단어의 인덱스일 수 있습니다.

- **`word_index`** (`int`, *선택*):

    *batch_or_word_index*에 배치 인덱스를 제공한 경우 시퀀스에서 단어의 인덱스일 수 있습니다.

- **`sequence_index`** (`int`, *선택*, 기본값 0):

    배치에 시퀀스 쌍이 인코딩된 경우, 제공한 단어 인덱스가 쌍의 어느 시퀀스(0 또는 1)에 속하는지 지정하는 데 사용할 수 있습니다.

**반환값:** `CharSpan`

문자열에서 연결된 하나 이상의 문자 범위. CharSpan은 다음 필드가 있는 NamedTuple입니다.

- start: 원래 문자열에서 단어에 연결된 첫 번째 문자의 인덱스
- end: 원래 문자열에서 단어에 연결된 마지막 문자 다음 문자의 인덱스

#### `char_to_word` {#transformers.BatchEncoding.char_to_word}

```python
char_to_word(
    batch_or_char_index: int,
    char_index: int | None = None,
    sequence_index: int = 0,
) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L641)

배치의 한 시퀀스의 원래 문자열에서 문자에 해당하는 단어를 가져옵니다.

다음과 같이 호출할 수 있습니다.

- 배치 크기가 1이면 `self.char_to_word(char_index)`
- 배치 크기가 1보다 크면 `self.char_to_word(batch_index, char_index)`

이 메서드는 입력 시퀀스를 미리 토큰화된 시퀀스로 제공할 때(즉 사용자가 단어를 정의할 때) 특히 적합합니다. 이 경우 인코딩된 토큰을 제공된 토큰화된 단어와 쉽게 연결할 수 있습니다.

**매개변수:**

- **`batch_or_char_index`** (`int`):

    배치에서 시퀀스의 인덱스입니다. 배치에 시퀀스가 하나만 있으면 원래 문자열에서 문자의 인덱스일 수 있습니다.

- **`char_index`** (`int`, *선택*):

    *batch_or_char_index*에 배치 인덱스를 제공한 경우 원래 문자열에서 문자의 인덱스일 수 있습니다.

- **`sequence_index`** (`int`, *선택*, 기본값 0):

    배치에 시퀀스 쌍이 인코딩된 경우, 제공한 문자 인덱스가 쌍의 어느 시퀀스(0 또는 1)에 속하는지 지정하는 데 사용할 수 있습니다.

**반환값:** `int`

문자가 들어 있는 단어의 인덱스.

#### `convert_to_tensors` {#transformers.BatchEncoding.convert_to_tensors}

```python
convert_to_tensors(
    tensor_type: str | TensorType | None = None,
    prepend_batch_axis: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L680)

내부 내용을 텐서로 변환합니다.

**매개변수:**

- **`tensor_type`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    사용할 텐서의 유형입니다. `str`이면 열거형 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType)의 값 중 하나여야 합니다. `None`이면 아무것도 수정하지 않습니다.

- **`prepend_batch_axis`** (`bool`, *선택*, 기본값 `False`):

    변환할 때 배치 차원을 추가할지 여부입니다.

#### `to` {#transformers.BatchEncoding.to}

```python
to(
    device: str | torch.device | int,
    *,
    non_blocking: bool = False,
) -> BatchEncoding[torch.Tensor]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L774)

`v.to(device, non_blocking=non_blocking)`를 호출해 모든 값을 장치로 보냅니다(PyTorch 전용).

**매개변수:**

- **`device`** (`str` 또는 `torch.device` 또는 `int`):

    텐서를 놓을 장치입니다.

- **`non_blocking`** (`bool`):

    복사를 비동기로 수행할지 여부입니다.

**반환값:** [`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding)

수정된 뒤의 같은 인스턴스.
