<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 토크나이저 유틸리티

이 페이지는 토크나이저가 사용하는 모든 유틸리티 함수, 주로 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)와 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)의 공통 메서드를 구현하는 [`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase) 클래스를 나열합니다.

대부분은 라이브러리에 있는 토크나이저의 코드를 살펴볼 때만 유용합니다.

## PreTrainedTokenizerBase


### `transformers.tokenization_utils_base.PreTrainedTokenizerBase` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase}

```python
class transformers.tokenization_utils_base.PreTrainedTokenizerBase(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L977)

모든 토크나이저 백엔드의 기본 클래스입니다.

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

#### `push_to_hub` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.push_to_hub}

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

#### `add_special_tokens` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.add_special_tokens}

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

#### `add_tokens` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.add_tokens}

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

#### `get_special_tokens_mask` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.get_special_tokens_mask}

```python
get_special_tokens_mask(
    token_ids_0: list[int],
    token_ids_1: list[int] | None = None,
    already_has_special_tokens: bool = False,
) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L1349)

특수 토큰이 추가되지 않은 토큰 리스트에서 시퀀스 id를 가져옵니다.

빠른 토크나이저의 경우 데이터 콜레이터가 `already_has_special_tokens=True`로 이를 호출해 이미 형식이 지정된 시퀀스에 대한 마스크를 만듭니다. 이 경우 `all_special_ids`에 속하는지 확인해 마스크를 계산합니다.

**매개변수:**

- **`token_ids_0`**:

    (이미 형식이 지정되었을 수 있는) 시퀀스의 ID 리스트입니다.

- **`token_ids_1`**:

    `already_has_special_tokens=True`이면 사용하지 않습니다. 이 경우 None이어야 합니다.

- **`already_has_special_tokens`**:

    시퀀스에 이미 특수 토큰으로 형식이 지정되어 있는지 여부입니다.

**반환값:** `A list of integers in the range [0, 1]`

특수 토큰이면 1, 시퀀스 토큰이면 0.

#### `get_vocab` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.get_vocab}

```python
get_vocab() -> dict[str, int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L1482)

어휘를 토큰에서 인덱스로의 딕셔너리로 반환합니다.

`token`이 어휘에 있으면 `tokenizer.get_vocab()[token]`은 `tokenizer.convert_tokens_to_ids(token)`과 같습니다.

**반환값:** `dict[str, int]`

어휘.

#### `convert_tokens_to_ids` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.convert_tokens_to_ids}

```python
convert_tokens_to_ids(tokens: str | list[str]) -> int | list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L1494)

어휘를 사용해 토큰 문자열(또는 토큰 시퀀스)을 단일 정수 id(또는 id 시퀀스)로 변환합니다.

**매개변수:**

- **`tokens`** (`str` 또는 `list[str]`):

    토큰 id로 변환할 하나 이상의 토큰입니다.

**반환값:** `int` 또는 `list[int]`

토큰 id 또는 토큰 id의 리스트.

#### `convert_ids_to_tokens` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.convert_ids_to_tokens}

```python
convert_ids_to_tokens(
    ids: int | list[int],
    skip_special_tokens: bool = False,
) -> str | list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L1510)

어휘와 추가된 토큰을 사용해 단일 인덱스 또는 인덱스 시퀀스를 토큰 또는 토큰 시퀀스로 변환합니다.

**매개변수:**

- **`ids`** (`int` 또는 `list[int]`):

    토큰으로 변환할 토큰 id(하나 또는 여러 개)입니다.

- **`skip_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    디코딩할 때 특수 토큰을 제거할지 여부입니다.

**반환값:** `str` 또는 `list[str]`

디코딩된 토큰.

#### `from_pretrained` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.from_pretrained}

```python
from_pretrained(
    pretrained_model_name_or_path: str | os.PathLike,
    *init_inputs,
    cache_dir: str | os.PathLike | None = None,
    force_download: bool = False,
    local_files_only: bool = False,
    token: str | bool | None = None,
    revision: str = 'main',
    trust_remote_code=False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L1527)

미리 정의된 토크나이저에서 [`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase)(또는 파생 클래스)를 인스턴스화합니다.

**매개변수:**

- **`pretrained_model_name_or_path`** (`str` 또는 `os.PathLike`):

    다음 중 하나일 수 있습니다.

    - 문자열: huggingface.co의 모델 저장소에 호스팅된 미리 정의된 토크나이저의 *모델 id*.
    - 토크나이저에 필요한 어휘 파일이 들어 있는 *디렉터리* 경로. 예를 들어 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.save_pretrained) 메서드로 저장한 것,
        예: `./my_model_directory/`.
    - (**사용 중단됨**, 모든 파생 클래스에 적용되지는 않음) 저장된 단일 어휘 파일의 경로(Bert나 XLNet처럼 토크나이저에
        단일 어휘 파일만 필요한 경우에만). 예: `./my_model_directory/vocab.txt`.

- **`cache_dir`** (`str` 또는 `os.PathLike`, *선택*):

    표준 캐시를 사용하지 않을 경우, 내려받은 미리 정의된 토크나이저 어휘 파일을 캐시할 디렉터리 경로입니다.

- **`force_download`** (`bool`, *선택*, 기본값 `False`):

    어휘 파일을 강제로 (다시) 내려받아 캐시된 버전이 있으면 덮어쓸지 여부입니다.

- **`proxies`** (`dict[str, str]`, *선택*):

    프로토콜 또는 엔드포인트별로 사용할 프록시 서버의 딕셔너리입니다. 예: `{'http': 'foo.bar:3128', 'http://hostname': 'foo.bar:4012'}`. 프록시는 각 요청에 사용됩니다.

- **`token`** (`str` 또는 *bool*, *선택*):

    원격 파일의 HTTP bearer 인증에 사용할 토큰입니다. `True`이면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`local_files_only`** (`bool`, *선택*, 기본값 `False`):

    로컬 파일에만 의존하고 어떤 파일도 내려받으려고 하지 않을지 여부입니다.

- **`revision`** (`str`, *선택*, 기본값 `"main"`):

    사용할 특정 모델 버전입니다. 브랜치 이름, 태그 이름 또는 커밋 id일 수 있습니다. huggingface.co에서는 모델과 기타 아티팩트를 git 기반 시스템으로 저장하므로 `revision`은 git이 허용하는 어떤 식별자든 될 수 있습니다.

- **`subfolder`** (`str`, *선택*):

    관련 파일이 huggingface.co 모델 저장소의 하위 폴더 안에 있는 경우(예: facebook/rag-token-base) 여기에 지정하세요.

- **`inputs`** (추가 위치 인수, *선택*):

    Tokenizer `__init__` 메서드에 전달됩니다.

- **`trust_remote_code`** (`bool`, *선택*, 기본값 `False`):

    허브에서 자체 모델링 파일에 정의된 사용자 정의 모델을 허용할지 여부입니다. 허브에 있는 코드를 로컬 컴퓨터에서 실행하므로, 신뢰할 수 있고 코드를 읽어 본 저장소에만 이 옵션을 `True`로 설정해야 합니다.

- **`kwargs`** (추가 키워드 인수, *선택*):

    Tokenizer `__init__` 메서드에 전달됩니다. `bos_token`, `eos_token`, `unk_token`, `sep_token`, `pad_token`, `cls_token`, `mask_token`, `extra_special_tokens` 같은 특수 토큰을 설정하는 데 사용할 수 있습니다. 자세한 내용은 `__init__`의 매개변수를 참고하세요.

!!! tip

    비공개 모델을 사용하려면 `token=True`를 전달해야 합니다.


**예제:**

```python
# We can't instantiate directly the base class *PreTrainedTokenizerBase* so let's show our examples on a derived class: BertTokenizer
# Download vocabulary from huggingface.co and cache.
tokenizer = BertTokenizer.from_pretrained("google-bert/bert-base-uncased")

# Download vocabulary from huggingface.co (user-uploaded) and cache.
tokenizer = BertTokenizer.from_pretrained("dbmdz/bert-base-german-cased")

# If vocabulary files are in a directory (e.g. tokenizer was saved using *save_pretrained('./test/saved_model/')*)
tokenizer = BertTokenizer.from_pretrained("./test/saved_model/")

# If the tokenizer uses a single vocabulary file, you can point directly to this file
tokenizer = BertTokenizer.from_pretrained("./test/saved_model/my_vocab.txt")

# You can link tokens to special vocabulary when instantiating
tokenizer = BertTokenizer.from_pretrained("google-bert/bert-base-uncased", unk_token="<unk>")
# You should be sure '<unk>' is in the vocabulary when doing that.
# Otherwise use tokenizer.add_special_tokens({'unk_token': '<unk>'}) instead)
assert tokenizer.unk_token == "<unk>"
```

#### `save_pretrained` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.save_pretrained}

```python
save_pretrained(
    save_directory: str | os.PathLike,
    legacy_format: bool | None = None,
    filename_prefix: str | None = None,
    push_to_hub: bool = False,
    **kwargs,
) -> tuple[str, ...]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2017)

토크나이저의 전체 상태를 저장합니다.

이 메서드는 이후 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.from_pretrained) 클래스 메서드로 전체 토크나이저를 다시 불러올 수 있게 합니다.

경고,None 인스턴스화한 뒤 토크나이저에 적용한 수정 사항(예: 생성 후 `tokenizer.do_lower_case` 수정)은 저장하지 않습니다.

**매개변수:**

- **`save_directory`** (`str` 또는 `os.PathLike`):

    토크나이저를 저장할 디렉터리의 경로입니다.

- **`legacy_format`** (`bool`, *선택*):

    빠른 토크나이저에만 적용됩니다. 설정하지 않으면(기본값) 토크나이저를 통합 JSON 형식으로 저장하고, 레거시 형식이 있으면 레거시 형식으로도 저장합니다. 즉 토크나이저별 어휘와 별도의 added_tokens 파일로 저장합니다.

    `False`이면 토크나이저를 통합 JSON 형식으로만 저장합니다. 이 형식은 "느린" 토크나이저(*tokenizers* 라이브러리를 사용하지 않는 토크나이저)와 호환되지 않으므로, 해당 "느린" 토크나이저에서 토크나이저를 불러올 수 없습니다.

    `True`이면 토크나이저를 레거시 형식으로 저장합니다. "느린" 토크나이저가 없으면 값 오류가 발생합니다.

- **`filename_prefix`** (`str`, *선택*):

    토크나이저가 저장하는 파일 이름에 추가할 접두사입니다.

- **`push_to_hub`** (`bool`, *선택*, 기본값 `False`):

    저장한 뒤 모델을 Hugging Face 모델 허브에 푸시할지 여부입니다. `repo_id`로 푸시할 저장소를 지정할 수 있습니다(기본값은 사용자 네임스페이스의 `save_directory` 이름입니다).

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub) 메서드에 전달되는 추가 키워드 인수입니다.

**반환값:** `str`의 튜플

저장된 파일.

#### `clean_up_tokenization` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.clean_up_tokenization}

```python
clean_up_tokenization(text: str) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2217)

지정한 텍스트의 토큰화 공백을 정리합니다. 이 메서드는 주로 원격 코드 지원을 위한 것입니다.

#### `save_vocabulary` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.save_vocabulary}

```python
save_vocabulary(
    save_directory: str,
    filename_prefix: str | None = None,
) -> tuple[str, ...]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2238)

토크나이저의 어휘(어휘 + 추가된 토큰)만 저장합니다.

이 메서드는 토크나이저의 설정과 특수 토큰 매핑을 저장하지 않습니다. 토크나이저의 전체 상태를 저장하려면 [`_save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast._save_pretrained)를 사용하세요.

**매개변수:**

- **`save_directory`** (`str`):

    어휘를 저장할 디렉터리입니다.

- **`filename_prefix`** (`str`, *선택*):

    저장되는 파일 이름에 추가할 선택적 접두사입니다.

**반환값:** `tuple(str)`

저장된 파일의 경로.

#### `tokenize` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.tokenize}

```python
tokenize(
    text: str,
    pair: str | None = None,
    add_special_tokens: bool = False,
    **kwargs,
) -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2256)

문자열을 토큰 시퀀스로 변환하고, 알 수 없는 토큰을 `unk_token`으로 바꿉니다.

**매개변수:**

- **`text`** (`str`):

    인코딩할 시퀀스입니다.

- **`pair`** (`str`, *선택*):

    첫 번째 시퀀스와 함께 인코딩할 두 번째 시퀀스입니다.

- **`add_special_tokens`** (`bool`, *선택*, 기본값 `False`):

    해당 모델과 관련된 특수 토큰을 추가할지 여부입니다.

- **`kwargs`** (추가 키워드 인수, *선택*):

    기반이 되는 모델별 encode 메서드에 전달됩니다. 자세한 내용은 [`__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.__call__)을 참고하세요.

**반환값:** `list[str]`

토큰의 리스트.

#### `encode` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.encode}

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

#### `pad` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.pad}

```python
pad(
    encoded_inputs: BatchEncoding | list[BatchEncoding] | dict[str, EncodedInput] | dict[str, list[EncodedInput]] | list[dict[str, EncodedInput]],
    padding: bool | str | PaddingStrategy = True,
    max_length: int | None = None,
    pad_to_multiple_of: int | None = None,
    padding_side: str | None = None,
    return_attention_mask: bool | None = None,
    return_tensors: str | TensorType | None = None,
    verbose: bool = True,
) -> BatchEncoding
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2613)

인코딩된 단일 입력 또는 인코딩된 입력의 배치를 미리 정의된 길이까지 또는 배치의 최대 시퀀스 길이까지 패딩합니다.

패딩 쪽(왼쪽/오른쪽)과 패딩 토큰 id는 토크나이저 수준에서 정의합니다(`self.padding_side`, `self.pad_token_id`, `self.pad_token_type_id` 사용).

빠른 토크나이저를 사용할 때는 텍스트를 인코딩하는 메서드를 사용한 다음 `pad` 메서드를 호출해 패딩된 인코딩을 얻는 것보다 `__call__` 메서드를 사용하는 것이 더 빠릅니다.

!!! tip

    전달된 `encoded_inputs`가 numpy 배열 또는 PyTorch 텐서의 딕셔너리이면, `return_tensors`로 다른 텐서 유형을 제공하지 않는 한 결과도 같은 유형을 사용합니다. 하지만 PyTorch 텐서의 경우 텐서의 특정 장치 정보는 잃게 됩니다.


**매개변수:**

- **`encoded_inputs`** ([`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding), [`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding)의 리스트, `dict[str, list[int]]`, `dict[str, list[list[int]]` 또는 `list[dict[str, list[int]]]`):

    토큰화된 입력입니다. 하나의 입력([`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding) 또는 `dict[str, list[int]]`) 또는 토큰화된 입력의 배치([`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding)의 리스트, *dict[str, list[list[int]]]* 또는 *list[dict[str, list[int]]]*)를 나타낼 수 있으므로, 전처리 중에도 PyTorch Dataloader의 collate 함수에서도 이 메서드를 사용할 수 있습니다.

    `list[int]` 대신 텐서(numpy 배열 또는 PyTorch 텐서)를 사용할 수 있습니다. 반환 타입은 위의 참고를 확인하세요.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `True`):

    반환된 시퀀스를 패딩하는 전략을 (모델의 패딩 쪽과 패딩 인덱스에 따라) 다음 중에서 선택합니다.

    - `True` 또는 `'longest'`(기본값): 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`: 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`max_length`** (`int`, *선택*):

    반환되는 리스트의 최대 길이이자 선택적으로 패딩 길이입니다(위 참고).

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다.

    컴퓨팅 성능이 `>= 7.5`(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용할 수 있게 하는 데 특히 유용합니다.

- **`padding_side`** (`str`, *선택*):

    모델에 패딩을 적용할 쪽입니다. ['right', 'left'] 중에서 선택해야 합니다. 기본값은 같은 이름의 클래스 어트리뷰트에서 가져옵니다.

- **`return_attention_mask`** (`bool`, *선택*):

    어텐션 마스크를 반환할지 여부입니다. 기본값으로 두면 `return_outputs` 어트리뷰트로 정의된 해당 토크나이저의 기본값에 따라 어텐션 마스크를 반환합니다.

    [어텐션 마스크란?](../glossary.md#attention-mask)

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 파이썬 정수 리스트 대신 텐서를 반환합니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: Numpy `np.ndarray` 객체를 반환합니다.

- **`verbose`** (`bool`, *선택*, 기본값 `True`):

    추가 정보와 경고를 출력할지 여부입니다.

#### `convert_tokens_to_string` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.convert_tokens_to_string}

```python
convert_tokens_to_string(tokens: list[str]) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L2885)

토큰 시퀀스를 단일 문자열로 변환합니다. 가장 간단한 방법은 `" ".join(tokens)`이지만, 보통 하위 단어 토큰화의 흔적도 함께 제거하고 싶어 합니다.

**매개변수:**

- **`tokens`** (`list[str]`):

    문자열로 결합할 토큰입니다.

**반환값:** `str`

결합된 토큰.

#### `decode` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.decode}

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

#### `batch_decode` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.batch_decode}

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

#### `register_for_auto_class` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.register_for_auto_class}

```python
register_for_auto_class(auto_class='AutoTokenizer')
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L3025)

이 클래스를 지정한 자동 클래스에 등록합니다. 라이브러리에 있는 토크나이저는 이미 `AutoTokenizer`에 매핑되어 있으므로 사용자 정의 토크나이저에만 사용해야 합니다.

**매개변수:**

- **`auto_class`** (`str` 또는 `type`, *선택*, 기본값 `"AutoTokenizer"`):

    이 새 토크나이저를 등록할 자동 클래스입니다.

#### `apply_chat_template` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template}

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

#### `encode_message_with_chat_template` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.encode_message_with_chat_template}

```python
encode_message_with_chat_template(
    message: dict[str, str],
    conversation_history: list[dict[str, str]] | None = None,
    **kwargs,
) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L3288)

단일 메시지를 토큰화합니다. 이 메서드는 메시지를 하나씩 토큰화할 수 있게 하는, `apply_chat_template`의
편의 래퍼입니다. 토큰 단위 스트리밍 같은 작업에 유용합니다.
이 메서드가 완벽하다고 보장하지는 않습니다. 일부 모델에서는 단일 메시지를 안정적으로 토큰화하는 것이 불가능할 수
있습니다. 예를 들어 채팅 템플릿이 각 메시지 뒤에 토큰을 추가하면서 전체 채팅에 추가되는 접두사도 있는 경우,
채팅 시작 토큰과 메시지 시작 토큰을 구별할 수 없습니다.
이런 경우 이 메서드는 올바른 토큰화를 찾기 위해 최선을 다하지만 완벽하지 않을 수 있습니다.
**참고:** 이 메서드는 `add_generation_prompt`를 지원하지 않습니다. 생성 프롬프트를 추가하려면
대화를 토큰화한 뒤 별도로 추가해야 합니다.

**매개변수:**

- **`message`** (`dict`):

    토큰화할 메시지를 나타내는, "role"과 "content" 키가 있는 딕셔너리입니다.

- **`conversation_history`** (`list[dict]`, *선택*):

    지금까지의 채팅 기록을 나타내는, "role"과 "content" 키가 있는 딕셔너리의 리스트입니다. 메시지를 하나씩 토큰화하는 경우 대화의 이전 메시지를 여기에 전달해야 합니다.

- **`**kwargs`**:

    `apply_chat_template` 메서드에 전달할 추가 kwargs입니다.

**반환값:** `list[int]`

토큰화된 메시지를 나타내는 토큰 id의 리스트.

#### `get_chat_template` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.get_chat_template}

```python
get_chat_template(
    chat_template: str | None = None,
    tools: list[dict] | None = None,
) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L3348)

채팅 메시지를 토큰화하는 데 사용하는 채팅 템플릿 문자열을 가져옵니다. 이 템플릿은 `apply_chat_template` 메서드가 내부적으로 사용하며, 생성을 더 잘 추적하기 위해 외부에서 모델의 채팅 템플릿을 가져오는 데에도 사용할 수 있습니다.

**매개변수:**

- **`chat_template`** (`str`, *선택*):

    이 변환에 사용할 Jinja 템플릿 또는 템플릿의 이름입니다. 기본적으로 모델의 템플릿을 사용하므로 보통 이 인수에 아무것도 전달할 필요가 없습니다.

- **`tools`** (`list[Dict]`, *선택*):

    모델이 접근할 수 있는 도구(콜러블 함수)의 리스트입니다. 템플릿이 함수 호출을 지원하지 않으면 이 인수는 효과가 없습니다. 각 도구는 도구의 이름, 설명, 인수 타입을 제공하는 JSON 스키마로 전달해야 합니다. 자세한 내용은 [채팅 템플릿 가이드](../chat_templating.md#automated-function-conversion-for-tool-use)를 참고하세요.

**반환값:** `str`

채팅 템플릿 문자열.

#### `save_chat_templates` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.save_chat_templates}

```python
save_chat_templates(
    save_directory: str | os.PathLike,
    tokenizer_config: dict,
    filename_prefix: str | None,
    save_jinja_files: bool,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L3402)

새 형식을 사용하는 경우 채팅 템플릿을 저장 디렉터리에 쓰고, 토크나이저 설정에 있으면 제거합니다. 레거시 형식을 사용하는 경우 파일을 쓰지 않고 대신 템플릿을 올바른 형식으로 토크나이저 설정에 씁니다.

#### `parse_response` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.parse_response}

```python
parse_response(
    response: str | list[int] | list[str] | list[list[int]] | np.ndarray | torch.Tensor,
    schema: dict | None = None,
    *,
    prefix: str | list[int] | list[str] | list[list[int]] | np.ndarray | torch.Tensor | None = None,
    tools: list[dict | Callable] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L3460)

모델에서 텍스트를 생성해 만든 출력 문자열을 파싱된 메시지 딕셔너리로 변환합니다. 이 메서드는 채팅 모델과 함께 사용하기 위한 것이며, `schema` 인수를 직접 전달하지 않으면 토크나이저의 `response_template` 어트리뷰트를 읽어 파싱을 제어합니다.

단일 시퀀스 또는 배치를 받습니다. 단일 시퀀스(문자열 또는 토큰 id의 1D 시퀀스)는 파싱된 단일 메시지 `dict`를 반환하고, 배치(문자열 리스트, 토큰 id 시퀀스의 리스트 또는 2D 텐서/배열)는 항목마다 하나씩 파싱된 메시지 딕셔너리의 `list`를 반환합니다.

**매개변수:**

- **`response`** (`str`, 토큰 id, 1D/2D 텐서 또는 이들의 리스트):

    모델이 생성한 출력입니다. 디코딩된 텍스트 또는 토큰 id이며, 단일 시퀀스(`str` / `list[int]` / 1D 배열 / 1D 텐서) 또는 배치(`list[str]` / `list[list[int]]` / 2D 배열 / 2D 텐서)입니다. 앞에 오는 프롬프트 텍스트(`prefix`에 들어감)가 아니라 모델 출력만 포함해야 합니다. 빠른 토크나이저는 토큰 id를 직접 파싱하므로, 제어 토큰은 토큰 id로 생성된 경우에만 구분자와 일치합니다. 모델이 답변에 예를 들어 `<|end|>`를 글자 그대로 써도 메시지가 끝나지 않습니다.

- **`schema`** (`dict`, *선택*):

    예상되는 출력 형식과 파싱을 수행하는 방법을 나타내는 응답 템플릿입니다. 제공하지 않으면 토크나이저의 `response_template` 어트리뷰트를 사용합니다.

- **`prefix`** (`str`, 토큰 id, 1D/2D 텐서 또는 이들의 리스트):

    생성 전에 온 프롬프트입니다. 많은 채팅 템플릿이 메시지의 일부를 미리 써 두므로 올바르게 파싱하려면 프롬프트를 봐야 하기 때문에 필요합니다. 배치 `response`의 경우 단일 접두사(모든 항목에 브로드캐스트됨) 또는 항목마다 접두사 하나를 전달하세요.

- **`tools`** (`list[Union[Dict, Callable]]`, *선택*):

    모델이 사용할 수 있는 도구로, `apply_chat_template`이 받는 것과 같은 형식입니다. 전달하면 도구 호출 인수를 호출하는 도구의 JSON 스키마로 형 변환합니다. `"7"`은 정수 매개변수의 경우 `7`이 되지만 문자열 매개변수의 경우 `"7"`로 유지됩니다.

**반환값:**

단일 시퀀스의 경우 파싱된 메시지 `dict`, 배치의 경우 이러한 딕셔너리의 `list`.

#### `get_response_parser` {#transformers.tokenization_utils_base.PreTrainedTokenizerBase.get_response_parser}

```python
get_response_parser(
    response_template: dict | None = None,
    *,
    prefix: str | list[int] | np.ndarray | torch.Tensor | None = None,
    tools: list[dict | Callable] | None = None,
    token_ids: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L3555)

스트리밍된 응답을 점진적으로 파싱하기 위한 상태 있는 `ResponseParser`를 반환합니다. 재정의하지 않으면 토크나이저의 `response_template` 어트리뷰트를 사용합니다.

`prefix`(문자열, 토큰 id 리스트 또는 1D 텐서)는 필수입니다. 스트림은 채팅 프롬프트 컨텍스트가 암시하는 상태(사양의 `start_anchor` 이후로 오른쪽을 잘라냄)로 초기화되므로, 채팅 템플릿이 어시스턴트 턴 내용(예: `<think>\n`)을 출력하고 모델이 이어서 생성하는 경우에도 `stream.feed()`로 공급한 생성 청크가 올바르게 분류됩니다. 생략하면 예외가 발생합니다. 스트림이 정말로 깨끗한 어시스턴트 턴에서 시작하면 `prefix=""`를 전달해 해제하세요.

`tools` (`list[Union[Dict, Callable]]`, *선택*): 모델이 사용할 수 있는 도구로, `apply_chat_template`이 받는 것과 같은 형식입니다. 설정하면 각 영역이 닫힐 때 도구 호출 인수를 호출하는 도구의 JSON 스키마로 형 변환하므로, 스트리밍 `region_close` 이벤트에 타입이 지정된 인수가 담깁니다.

`token_ids` (`bool`, *선택*, 기본값 `False`): 파서에 텍스트 대신 생성된 토큰 id를 공급하며(빠른 토크나이저만), 프롬프트의 토큰 id를 `prefix`로 사용합니다. `parse_response`를 참고하세요.


## 열거형과 네임드튜플


### `transformers.tokenization_utils_base.TruncationStrategy` {#transformers.tokenization_utils_base.TruncationStrategy}

```python
class transformers.tokenization_utils_base.TruncationStrategy(
    value,
    names=None,
    *,
    module=None,
    qualname=None,
    type=None,
    start=1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L169)

[`PreTrainedTokenizerBase.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.__call__)의 `truncation` 인수에 가능한 값입니다. IDE에서 탭 자동 완성에 유용합니다.


### `transformers.tokenization_utils_base.CharSpan` {#transformers.tokenization_utils_base.CharSpan}

```python
class transformers.tokenization_utils_base.CharSpan(start: int, end: int)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L181)

원래 문자열의 문자 범위입니다.

**매개변수:**

- **`start`** (`int`):

    원래 문자열에서 첫 번째 문자의 인덱스입니다.

- **`end`** (`int`):

    원래 문자열에서 마지막 문자 다음 문자의 인덱스입니다.


### `transformers.tokenization_utils_base.TokenSpan` {#transformers.tokenization_utils_base.TokenSpan}

```python
class transformers.tokenization_utils_base.TokenSpan(start: int, end: int)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/tokenization_utils_base.py#L194)

인코딩된 문자열(토큰 리스트)의 토큰 범위입니다.

**매개변수:**

- **`start`** (`int`):

    범위에서 첫 번째 토큰의 인덱스입니다.

- **`end`** (`int`):

    범위에서 마지막 토큰 다음 토큰의 인덱스입니다.
