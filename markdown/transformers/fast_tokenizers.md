<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/fast_tokenizers | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 토크나이저

토크나이저는 텍스트를 모델의 입력인 텐서로 변환합니다. 텍스트를 정규화하고 분할하고, 토큰화 알고리즘을 적용하고, 특수 토큰을 추가하고, 출력 ID를 다시 텍스트로 디코딩합니다.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
tokenizer("Sphinx of black quartz, judge my vow.", return_tensors="pt")
{
    'input_ids': tensor([[     2, 235277,  82913,    576,   2656,  30407, 235269,  11490,    970,  29871, 235265]]),
    'attention_mask': tensor([[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]])
}
```

이 가이드에서는 불러오기, 인코딩, 디코딩, 배치 처리, 사용할 수 있는 토크나이저 백엔드를 다룹니다.

## 토크나이저 불러오기

[`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer) 클래스나 모델별 토크나이저 클래스로 토크나이저를 불러옵니다.


=== "AutoTokenizer"

    [`AutoTokenizer.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer.from_pretrained)는 모델 설정을 읽어 올바른 토크나이저 클래스를 확정하고 그 인스턴스를 반환합니다. 토크나이저 클래스를 미리 알 필요가 없습니다. 대부분의 토크나이저는 [Tokenizers](https://huggingface.co/docs/tokenizers/index) 라이브러리의 빠른 Rust 기반 토크나이저인 [`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend)의 서브클래스로 확정됩니다.

    [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)로 불러오는 방법을 권장합니다.

    ```py
    from transformers import AutoTokenizer

    tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
    ```

=== "model-specific tokenizer"

    모델별 토큰화 클래스는 모델을 학습할 때 사용한 정확한 토큰화 설정(정규화기, 사전 토크나이저, 특수 토큰 규칙 등)을 사용하는 미리 구성된 [`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend)입니다.

    학습할 빈 토크나이저를 초기화하거나 `vocab`이나 `merges` 같은 모델별 인수를 전달하려면 모델별 클래스를 사용하세요(방법은 [토크나이저 사용자 정의하기](custom_tokenizers.md) 가이드 참고). 빈 토크나이저는 최소한의 구성만 갖추고 있으며 `<pad>`, `<eos>`, `<bos>` 같은 모델의 특수 토큰만 포함합니다.

    ```py
    from transformers import GemmaTokenizer

    tokenizer = GemmaTokenizer()
    corpus = [
        ["Sphinx of black quartz, judge my vow."],
        ["Pack my box with five dozen liquor jugs."],
        ["How vexingly quick daft zebras jump!"],
    ]
    new_tokenizer = tokenizer.train_new_from_iterator(corpus, vocab_size=1000)
    ```


## 인코딩과 디코딩

[`TokenizersBackend.__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend.__call__) 메서드는 텍스트나 텍스트 배치를 `input_ids`, `attention_mask`, 기타 모델 입력으로 인코딩합니다. 패딩, 잘라내기, 특수 토큰 삽입도 제어합니다.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
tokenizer("Sphinx of black quartz, judge my vow.", return_tensors="pt")
{
    'input_ids': tensor([[     2, 235277,  82913,    576,   2656,  30407, 235269,  11490,    970,  29871, 235265]]),
    'attention_mask': tensor([[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]])
}
```

[`TokenizersBackend.encode`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend.encode)는 비슷하지만 `input_ids`만 반환합니다.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
input_ids = tokenizer.encode("Sphinx of black quartz, judge my vow.")
[2, 235277, 82913, 576, 2656, 30407, 235269, 11490, 970, 29871, 235265]
```

[`TokenizersBackend.decode`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend.decode)는 토큰화된 `input_ids`의 단일 시퀀스나 배치를 다시 텍스트로 변환합니다.

```py
tokenizer.decode(input_ids)
'<bos>Sphinx of black quartz, judge my vow.'
```

[`TokenizersBackend.decode`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend.decode)는 토큰화의 공백을 정확히 유지합니다. 문장 부호 앞의 공백을 제거하려면 `clean_up_tokenization_spaces`를, 출력에서 특수 토큰을 제거하려면 `skip_special_tokens`를 설정하세요.

```py
tokenizer.decode(input_ids, skip_special_tokens=True)
'Sphinx of black quartz, judge my vow.'
```

## 특수 토큰

특수 토큰은 시퀀스의 시작이나 패딩 위치처럼 시퀀스의 구조적 경계를 표시합니다. 모델마다 자체 특수 토큰 집합을 정의합니다. 토크나이저를 호출하면 특수 토큰이 추가됩니다.

```py
input_ids = tokenizer.encode("Sphinx of black quartz, judge my vow.")
[2, 235277, 82913, 576, 2656, 30407, 235269, 11490, 970, 29871, 235265]
tokenizer.decode(input_ids)
'<bos>Sphinx of black quartz, judge my vow.'
```

이름이 있는 특수 토큰을 추가로 등록하려면 `extra_special_tokens` 인수를 사용합니다. 멀티모달 모델은 이를 이미지, 비디오, 오디오의 자리 표시자로 사용합니다.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained(
    "google/gemma-3-4b-pt",
    extra_special_tokens={"image_token": "<image>"}
)
```

## 배치 처리

배치 처리는 한 번의 호출로 여러 시퀀스를 토큰화합니다. [`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend)는 Rust 기반 백엔드가 작업을 여러 스레드로 병렬화하므로 큰 배치를 더 빠르게 처리합니다.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
tokenizer(
    [
        "Sphinx of black quartz, judge my vow.",
        "Pack my box with five dozen liquor jugs.",
        "How vexingly quick daft zebras jump!"
    ],
    return_tensors="pt"
)
```

배치 처리에서는 모든 시퀀스의 길이가 같아야 합니다. 패딩과 잘라내기는 길이가 다른 시퀀스를 처리하는 전략입니다.

### 패딩

패딩은 짧은 시퀀스가 배치에서 가장 긴 시퀀스와 길이가 같아지도록 특수 토큰을 추가합니다. 어텐션 마스크는 모델이 무시하도록 패딩 위치를 `0`으로 표시합니다. 가장 긴 시퀀스에 맞춰 패딩하려면 `padding=True`로 설정하고, 고정된 크기로 패딩하려면 `max_length`를 전달하세요.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
tokenizer(
    [
        "Sphinx of black quartz, judge my vow.",
        "Pack my box with five dozen liquor jugs.",
        "How vexingly quick daft zebras jump!"
    ],
    return_tensors="pt",
    padding=True,
)
{
    'input_ids': tensor([
        [     2, 235277,  82913,    576,   2656,  30407, 235269,  11490,    970,  29871, 235265],
        [     0,      2,   6519,    970,   3741,    675,   4105,  25955,  42184, 225789, 235265],
        [     0,      2,   2299,  73378,  17844,   4320, 224463,   4949,  48977,  9902, 235341]
    ]),
    'attention_mask': tensor([
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ])
}
```

!!! note

    대규모 언어 모델은 *오른쪽*에서 다음 토큰을 예측하는 생성을 방해하지 않도록 *왼쪽*에 패딩합니다.


### 잘라내기

잘라내기는 시퀀스가 최대 길이에 맞도록 토큰을 잘라 냅니다. 활성화하려면 `truncation=True`로 설정하고 `max_length`를 지정합니다.

패딩과 잘라내기는 함께 동작합니다. 짧은 시퀀스에는 패딩 토큰이 추가되고 긴 시퀀스에서는 뒤쪽 토큰이 제거됩니다. 둘을 함께 사용하면 빈틈없는 직사각형 텐서가 만들어집니다.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
tokenizer(
    [
        "Sphinx of black quartz, judge my vow.",
        "Pack my box with five dozen liquor jugs.",
        "How vexingly quick daft zebras jump!"
    ],
    return_tensors="pt",
    padding=True,
    truncation=True,
    max_length=5
)
{
    'input_ids': tensor([
        [     2, 235277,  82913,    576,   2656],
        [     2,   6519,    970,   3741,    675],
        [     2,   2299,  73378,  17844,   4320]
    ]),
    'attention_mask': tensor([
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1]
    ])
}
```

## 백엔드

각 모델 토크나이저는 하나의 파일에 정의되며 네 가지 토큰화 백엔드를 지원합니다.


| 백엔드 | 구현 | 설명 |
| --- | --- | --- |
| [`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend) | [Tokenizers](https://huggingface.co/docs/tokenizers) | 대부분의 모델에서 기본값 |
| [`SentencePieceBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.SentencePieceBackend) | [SentencePiece](https://github.com/google/sentencepiece) | SentencePiece가 필요한 모델 |
| [`PythonBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PythonBackend) | Python | 특수한 사용자 정의 토크나이저가 필요한 모델 |
| [`MistralCommonBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/mistral#transformers.MistralCommonBackend) | [mistral-common](https://mistralai.github.io/mistral-common/) | Mistral과 Pixtral 모델 |

모든 백엔드는 [`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase)를 상속하며 인코딩, 디코딩, 패딩, 잘라내기, 저장, 불러오기에 같은 API를 공유합니다. 차이는 내부에서 어떤 토큰화 파이프라인이 실행되는지입니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer.from_pretrained)를 호출하면 [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)가 사용할 수 있는 가장 좋은 백엔드를 선택합니다.

1. `tokenizer_config.json` 파일에서 `tokenizer_class` 필드를 읽습니다.
2. 레지스트리가 `tokenizer_class`를 클래스 이름과 매칭합니다. 확정된 클래스는 네 백엔드 중 하나를 상속합니다. 예를 들어 [`GemmaTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gemma#transformers.GemmaTokenizer)는 [`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend)를 상속하고, [`SiglipTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/siglip#transformers.SiglipTokenizer)는 [`SentencePieceBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.SentencePieceBackend)를 상속합니다.
    GLM 같은 일부 모델은 `tokenizer.json` 파일이 파이프라인을 완전히 기술하므로 [`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend)에 직접 매핑됩니다. [`GemmaTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gemma#transformers.GemmaTokenizer)는 `tokenizer.json`이 담지 못하는 추가 모델별 설정을 Python으로 정의하므로 서브클래스로 존재합니다.
     mistral-common 같은 백엔드가 설치되어 있지 않으면 [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)는 [`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend)로 대체합니다.

### TokenizersBackend로 대체되는 경우

일부 모델에는 전용 토크나이저 클래스가 없고, 일부 체크포인트의 `tokenizer_class`는 실제 `tokenizer.json` 파일과 일치하지 않습니다. [`AutoTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer)는 범용 [`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend)를 통해 `tokenizer.json`에서 파이프라인을 불러와 두 경우를 모두 처리합니다. Hub의 클래스 이름보다 직렬화된 토크나이저를 우선하므로, 일치하지 않는 `tokenizer_class`가 잘못된 토큰 ID를 만드는 것과 같은 문제가 해결됩니다.

체크포인트가 범용 `TokenizersBackend`로 확정되는 이유는 다음 세 가지 중 하나입니다.


| 이유 | 동작 | 예 |
| --- | --- | --- |
| 전용 토크나이저 클래스가 없음 | `tokenizer.json`이 파이프라인을 완전히 기술하므로 모델 유형이 `TokenizersBackend`에 바로 매핑됩니다. | GLM, Granite, OLMo 2, GPT BigCode |
| 잘못된 것으로 알려진 Hub 토크나이저 클래스 | Hub에 기록된 `tokenizer_class`가 모델 유형에 맞지 않으므로 `AutoTokenizer`가 이를 무시하고 대신 `tokenizer.json`을 불러옵니다. | DeepSeek V3, LLaVA, Qwen2, ModernBERT |
| 특정 체크포인트 재정의 | Hub 설정을 아직 고쳐야 하는 체크포인트를 모델 ID로 매칭해 이 백엔드로 강제합니다. | `deepseek-ai/DeepSeek-R1-Distill-*`, `Salesforce/blip2-*`, `google/umt5-small` |

영향을 받는 모델 유형과 체크포인트는 Hub에서 설정이 수정되면서 늘어납니다. 현재 목록은 [tokenization_auto.py](https://github.com/huggingface/transformers/blob/main/src/transformers/models/auto/tokenization_auto.py)의 `MODELS_WITH_INCORRECT_HUB_TOKENIZER_CLASS`와 `MODEL_IDS_TO_TOKENIZERS_BACKEND` 정의를 참고하세요.

대체는 자동으로 이루어지며 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer.from_pretrained)를 호출하는 방법은 바뀌지 않습니다. 결과로 얻은 토크나이저는 `tokenizer.json`에 지정된 그대로 인코딩하고 디코딩합니다.

토크나이저가 어떤 백엔드를 사용하는지는 `backend` 프로퍼티로 확인합니다.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
tokenizer.backend
'tokenizers'
```

## 토크나이저 아키텍처 살펴보기

토크나이저의 내부 구성 요소(정규화기, 사전 토크나이저, 모델, 디코더)는 `_tokenizer` 어트리뷰트로 살펴볼 수 있습니다.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("google/gemma-2-2b")
print(tokenizer._tokenizer.normalizer)
print(tokenizer._tokenizer.pre_tokenizer)
print(tokenizer._tokenizer.model)
print(tokenizer._tokenizer.decoder)
```

## 자료

- [Tokenization in Transformers v5](https://huggingface.co/blog/tokenizers) 글에서 새 토큰화 백엔드를 만든 동기를 설명합니다.
- 토큰화 변경 사항의 개요는 [마이그레이션 가이드](https://github.com/huggingface/transformers/blob/main/MIGRATION_GUIDE_V5.md#tokenization)를 살펴보세요.
