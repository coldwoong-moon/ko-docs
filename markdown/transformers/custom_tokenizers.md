<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/custom_tokenizers | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 토크나이저 사용자 정의하기

토크나이저는 학습된 어휘와 분리되어 있습니다. 따라서 학습할 빈 토크나이저를 초기화하거나 자체 어휘로 직접 만들 수 있습니다. 내부의 토큰화 파이프라인(정규화기, 사전 토크나이저, 토큰화 알고리즘)은 그대로이므로 처음부터 다시 만들 필요가 없습니다.

이 가이드에서는 사용자 정의 토크나이저를 학습하고 만드는 방법을 보여 줍니다.

!!! info "에이전트 프롬프트"

    사용자가 Transformers 토크나이저를 만들거나 조정하는 방법을 선택하도록 도우세요. 먼저 새 어휘를 학습해야 하는지, 사용자 정의 어휘를 정의해야 하는지, 토큰화 파이프라인을 바꿔야 하는지 파악하세요. 이 가이드를 사용해 해당하는 방식을 선택하세요.

    1. 언어나 분야, 말뭉치의 출처와 크기, 출발점으로 삼을 토크나이저, 원하는 어휘 크기, 사용할 모델, 용도를 물어보세요. 빠진 세부 정보가 선택에 영향을 줄 때만 추가로 질문하고, 가정한 내용을 표시하세요.
    2. 해당하는 작업 방식을 선택하세요. 기존 토크나이저에 토큰을 추가하려면 일반 토큰에는 `add_tokens`를, 특수 토큰의 동작이 필요하면 `add_special_tokens`를 사용하세요. 모델과 짝을 이루는 토크나이저에 토큰을 추가했다면 `resize_token_embeddings(len(tokenizer))`로 모델의 토큰 임베딩 크기를 조정하세요. 기존 토크나이저 파이프라인을 유지하는 새 어휘에는 대표적인 텍스트 배치로 `train_new_from_iterator`를 사용하세요. 제공된 어휘와 병합 규칙이 있다면 토크나이저가 그 입력을 지원하는지 확인하세요. 기존 파이프라인으로 필요한 동작을 표현할 수 없을 때만 사용자 정의 백엔드를 사용하세요.
    3. 사용할 모델과의 호환성을 확인하세요. 새 어휘는 토큰 ID를 바꿀 수 있으므로 사전 학습된 모델의 임베딩과 일치한다고 가정하지 마세요. 모델에 일치하는 임베딩이나 추가 학습이 필요한지 설명하세요.
    4. 결과를 검증하세요. 토크나이저를 저장하고 다시 불러온 다음, 대표적인 분야 텍스트와 특수 토큰으로 인코딩과 디코딩을 테스트하세요. 만든 파일, 출발점으로 삼은 토크나이저, 어휘 크기, 테스트 결과, 해결되지 않은 호환성 문제를 보고하세요.


## 토크나이저 학습하기

학습 가능한 빈 토크나이저는 어휘를 새로운 대상 어휘로 교체합니다. 금융 같은 새로운 분야, 자원이 부족한 언어, 코드에 맞게 조정할 때 유용합니다.

빈 토크나이저를 만들고 데이터세트를 불러옵니다.

```py
from datasets import load_dataset
from transformers import GemmaTokenizer

tokenizer = GemmaTokenizer()
dataset = load_dataset("Josephgflowers/Finance-Instruct-500k", split="train")
```

[`TokenizersBackend.train_new_from_iterator`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend.train_new_from_iterator) 메서드로 토크나이저를 학습합니다. 이 메서드는 모든 것을 한 번에 메모리로 불러오는 대신, 데이터세트에서 텍스트 청크를 반환하는 제너레이터 함수를 받습니다. `vocab_size` 인수는 토크나이저의 어휘 크기를 설정합니다.

```py
def batch_iterator(batch_size=1000):
    for i in range(0, len(dataset), batch_size):
        yield dataset[i : i + batch_size]["assistant"]

trained_tokenizer = tokenizer.train_new_from_iterator(
    batch_iterator(),
    vocab_size=32000,
)
encoded = trained_tokenizer("The stock market rallied today.")
print(encoded["input_ids"])
[5866, 11503, 98, 5885, 8617, 13381, 30]
```

`new_special_tokens` 인수로 새 특수 토큰을 추가하거나, `special_tokens_map`으로 기존 특수 토큰의 이름을 새 특수 토큰으로 바꿉니다.

새 금융 토크나이저를 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.save_pretrained)로 저장하거나 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.push_to_hub)로 저장하고 Hub에 업로드합니다. 그러면 새로 학습한 어휘, 병합 규칙, 전체 파이프라인 설정이 담긴 `tokenizer.json` 파일이 만들어집니다.

```py
trained_tokenizer.save_pretrained("./finance-gemma-tokenizer")
trained_tokenizer.push_to_hub("finance-gemma-tokenizer")
```

## 사용자 정의 어휘

빈 토크나이저는 `vocab`과 `merges` 인수로 사용자 정의 어휘를 지원합니다.

- `vocab`은 토크나이저가 아는 토큰의 전체 집합이며, 각 항목은 토큰을 입력 ID에 매핑합니다.
- `merges`는 BPE 알고리즘이 인접한 토큰을 결합하는 방법을 정의합니다.

```py
from transformers import GemmaTokenizer

vocab={
    "<pad>": 0,
    "</s>": 1,
    "<s>": 2,
    "<unk>": 3,
    "<mask>": 4,
    "▁the": 5,
    "▁stock": 6,
    "▁market": 7,
    "▁": 8,
    "r": 9,
    "a": 10,
    "l": 11,
    "i": 12,
    "e": 13,
    "d": 14,
    "ra": 15,
    "li": 16,
    "lie": 17,
    "lied": 18,
    "ral": 19,
    "ralli": 20,
    "rallie": 21,
    "rallied": 22,
}
merges=[
    ("r", "a"),       # r + a → ra
    ("l", "i"),       # l + i → li
    ("li", "e"),      # li + e → lie
    ("lie", "d"),     # lie + d → lied
    ("ra", "l"),      # ra + l → ral
    ("ral", "li"),    # ral + li → ralli
    ("ralli", "e"),   # ralli + e → rallie
    ("rallie", "d"),  # rallie + d → rallied
]

tokenizer = GemmaTokenizer(vocab=vocab, merges=merges)
encoded = tokenizer("the stock market rallied")
print(encoded["input_ids"])
```

## TokenizersBackend 서브클래싱하기

토크나이저는 네 가지 [백엔드](fast_tokenizers.md#backends)를 지원합니다. 일반적으로 더 빠른 [`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend)로 새 토크나이저를 정의하는 것이 좋습니다.

!!! tip

    [`PythonBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PythonBackend)는 Rust, SentencePiece, mistral-common 같은 백엔드에 의존하지 않는 순수 Python 토크나이저입니다. Rust 백엔드로 표현할 수 없는 매우 특수한 토크나이저를 만드는 경우에만 [`PythonBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PythonBackend)를 사용하세요.


1. 패딩 방향과 사용할 토큰화 알고리즘 같은 클래스 어트리뷰트로 [`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend)를 서브클래싱합니다.
2. `__init__`에서 토큰화 파이프라인을 정의합니다. 사용할 토큰화 알고리즘, 알고리즘 적용 전에 원시 텍스트를 분할하는 방법, 토큰을 다시 텍스트로 디코딩하는 방법이 포함됩니다.
3. `__init__`에서 `**kwargs`를 받아 `super().__init__()`에 전달합니다. `TokenizersBackend`는 초기화 인수에 `backend`를 추가합니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.from_pretrained)와 [`train_new_from_iterator`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend.train_new_from_iterator)는 이 인수를 `vocab`과 `merges` 같은 추가 인수와 함께 클래스에 다시 전달합니다.

```py
from tokenizers import Tokenizer, decoders, pre_tokenizers
from tokenizers.models import BPE
from transformers import TokenizersBackend

class NewTokenizer(TokenizersBackend):
    padding_side = "left"
    model = BPE

    def __init__(
        self,
        vocab=None,
        merges=None,
        unk_token="<unk>",
        bos_token="<s>",
        eos_token="</s>",
        pad_token="<pad>",
        **kwargs,
    ):
        self._vocab = vocab or {
            str(unk_token): 0,
            str(bos_token): 1,
            str(eos_token): 2,
            str(pad_token): 3,
        }
        self._merges = merges or []

        self._tokenizer = Tokenizer(
            BPE(vocab=self._vocab, merges=self._merges, fuse_unk=True)
        )
        self._tokenizer.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=False)
        self._tokenizer.decoder = decoders.ByteLevel()

        super().__init__(
            unk_token=unk_token,
            bos_token=bos_token,
            eos_token=eos_token,
            pad_token=pad_token,
            **kwargs,
        )
```

새로운 빈 토크나이저를 학습하거나 저장합니다.

```py
tokenizer = NewTokenizer()

# train on new corpus
corpus = ["The stock market rallied today.", "Bond yields fell sharply."]
trained_tokenizer = tokenizer.train_new_from_iterator(corpus, vocab_size=32000)
# save tokenizer
trained_tokenizer.save_pretrained("./new-tokenizer")
```
