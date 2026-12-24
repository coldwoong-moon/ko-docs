<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tokenizer_summary | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 토큰화 알고리즘

[YouTube](https://www.youtube.com/watch?v=zHvTiHr506c)

Transformers는 세 가지 서브워드 토큰화 알고리즘인 바이트 쌍 인코딩(BPE), Unigram, WordPiece를 지원합니다. 이 알고리즘은 텍스트를 단어와 문자 사이의 단위로 나누어, 의미 있는 조각을 포착하면서도 어휘를 작게 유지합니다. 흔한 단어는 단일 토큰으로 그대로 유지되고, 드물거나 알 수 없는 단어는 서브워드로 분해됩니다.

예를 들어 `annoyingly`는 어휘에 따라 `["annoying", "ly"]`나 `["annoy", "ing", "ly"]`로 나뉠 수 있습니다. 서브워드로 나누면 모델이 보지 못한 단어를 알고 있는 서브워드로 표현할 수 있습니다.

!!! tip

    서브워드 토큰화는 서브워드를 이어 붙여 길고 복잡한 단어를 만들 수 있는 튀르키예어 같은 언어에 특히 유용합니다.


## 바이트 쌍 인코딩(BPE)

[YouTube](https://www.youtube.com/watch?v=HEikzVL-lZU)

[바이트 쌍 인코딩](https://huggingface.co/papers/1508.07909)(BPE)은 Transformers에서 가장 널리 쓰이는 토큰화 알고리즘으로, [Llama](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama), [Gemma](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gemma), [Qwen2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/qwen2) 등의 모델이 사용합니다.

1. 사전 토크나이저가 공백이나 다른 규칙으로 텍스트를 나누어 고유한 단어의 집합과 그 빈도를 만듭니다.

```text
("hug", 10), ("pug", 5), ("pun", 12), ("bun", 4), ("hugs", 5)
```

2. BPE 알고리즘은 모든 문자로 기본 어휘 `["b", "g", "h", "n", "p", "s", "u"]`를 만듭니다.

```text
("h" "u" "g", 10), ("p" "u" "g", 5), ("p" "u" "n", 12), ("b" "u" "n", 4), ("h" "u" "g" "s", 5)
```

3. BPE는 개별 문자로 시작해 가장 자주 나오는 인접한 쌍을 반복해서 병합합니다. `"u"`와 `"g"`는 `"hug"`, `"pug"`, `"hugs"`에서 가장 많이 함께 나타나므로, BPE는 이를 `"ug"`로 병합하고 어휘에 추가합니다.

```text
("h" "ug", 10), ("p" "ug", 5), ("p" "u" "n", 12), ("b" "u" "n", 4), ("h" "ug" "s", 5)
```

4. 다음으로 흔한 쌍은 `"pun"`과 `"bun"`에 나타나는 `"u"`와 `"n"`이므로 `"un"`으로 병합됩니다.

```text
("h" "ug", 10), ("p" "ug", 5), ("p" "un", 12), ("b" "un", 4), ("h" "ug" "s", 5)
```

5. 이제 어휘는 `["b", "g", "h", "n", "p", "s", "u", "ug", "un"]`입니다. BPE는 목표 어휘 크기에 도달할 때까지 병합 규칙을 계속 학습하며, 목표 어휘 크기는 기본 어휘 크기에 병합 횟수를 더한 값입니다. [GPT](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/openai-gpt)는 어휘 크기가 40,478(기본 토큰 478개 + 병합 40,000회)인 BPE를 사용합니다.

기본 어휘에 없는 문자는 `"<unk>"` 같은 알 수 없는 토큰에 매핑됩니다. 실제로 기본 어휘는 학습 중에 본 모든 문자를 포함하므로 알 수 없는 토큰은 드뭅니다.

### 바이트 수준 BPE

모든 유니코드 문자를 포함하면 기본 어휘가 엄청나게 커집니다. 바이트 수준 BPE는 대신 256개의 바이트 값을 기본 어휘로 사용하므로, `"<unk>"` 토큰 없이 모든 단어를 토큰화할 수 있습니다. [GPT-2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gpt2)는 어휘 크기가 50,257(바이트 토큰 256개 + 병합 50,000회 + 텍스트 종료 특수 토큰)인 바이트 수준 BPE를 사용합니다.

## Unigram

[YouTube](https://www.youtube.com/watch?v=TGZfZVuF9Yc)

[Unigram](https://huggingface.co/papers/1804.10959)은 Transformers에서 두 번째로 널리 쓰이는 토큰화 알고리즘으로, [T5](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/t5), [BigBird](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/big_bird), [Pegasus](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/pegasus) 등의 모델이 사용합니다.

1. Unigram은 큰 후보 서브워드 집합으로 시작하며, 각 후보는 얼마나 자주 나타나는지에 따라 확률 점수를 받습니다.

```text
("hug", 10), ("pug", 5), ("pun", 12), ("bun", 4), ("hugs", 5)
["b", "g", "h", "n", "p", "s", "u", "hu", "ug", "un", "pu", "bu", "gs", "hug", "pug", "pun", "bun", "ugs", "hugs"]
```

2. Unigram은 단계마다 현재 어휘가 학습 데이터를 얼마나 잘 토큰화하는지 점수를 매깁니다.
3. Unigram은 모든 토큰에 대해 해당 토큰을 제거하면 전체 손실이 얼마나 늘어나는지 측정합니다. 예를 들어 `"pu"`를 제거해도 `"pug"`와 `"pun"`은 여전히 `["p", "ug"]`와 `["p", "un"]`으로 토큰화할 수 있으므로 손실에 거의 영향을 주지 않습니다.

     하지만 `"ug"`를 제거하면 `"hug"`, `"pug"`, `"hugs"`가 모두 이에 의존하므로 손실이 크게 늘어납니다.

4. Unigram은 손실 증가가 가장 작은 토큰을 제거하며, 보통 하위 10~20%입니다. 기본 문자는 항상 남으므로 모든 단어를 토큰화할 수 있습니다. `"bu"`, `"pu"`, `"gs"`, `"pug"`, `"bun"` 같은 토큰은 전체 가능도에 가장 적게 기여했으므로 제거됩니다.

```text
["b", "g", "h", "n", "p", "s", "u", "hu", "ug", "un", "hug", "pun", "ugs", "hugs"]
```

5. 어휘가 목표 크기에 도달할 때까지 2~4단계를 반복합니다.

추론 중에 Unigram은 한 단어를 여러 방식으로 토큰화할 수 있습니다. `"hugs"`는 `["hug", "s"]`, `["h", "ug", "s"]`, `["h", "u", "g", "s"]`가 될 수 있습니다. Unigram은 확률이 가장 높은 토큰화를 고릅니다. 결정론적이며 병합 규칙에 기반한 BPE와 달리 Unigram은 확률적이며 학습 중에 서로 다른 토큰화를 샘플링할 수 있습니다.

## SentencePiece

[SentencePiece](https://huggingface.co/papers/1808.06226)는 원시 텍스트에 BPE나 Unigram을 직접 적용하는 토큰화 라이브러리입니다. 표준 BPE와 Unigram은 공백이 단어를 구분한다고 가정하므로, 중국어와 일본어처럼 공백을 사용하지 않는 언어에서는 동작하지 않습니다.

1. SentencePiece는 입력 텍스트를 원시 바이트 또는 문자 스트림으로 다루고, `"▁"`로 나타내는 공백 문자를 어휘에 포함합니다.

```text
("▁hug", 10), ("▁pug", 5), ("▁pun", 12), ("▁bun", 4), ("▁hugs", 5)
```

2. 그런 다음 SentencePiece는 텍스트에 BPE나 Unigram을 적용합니다.

디코딩할 때 SentencePiece는 모든 토큰을 연결하고 `"▁"`를 공백으로 바꿉니다.

## WordPiece

[YouTube](https://www.youtube.com/watch?v=qpv6ms_t_1A)

[WordPiece](https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/37842.pdf)는 [DistilBERT](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/distilbert)와 [Electra](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/electra) 같은 BERT 계열 모델의 토큰화 알고리즘입니다.

[BPE](#byte-pair-encoding-bpe)와 비슷하게 아래에서 위로 쌍을 반복해서 병합하지만, 쌍을 선택하는 방식이 다릅니다.

```text
("h" "u" "g", 10), ("p" "u" "g", 5), ("p" "u" "n", 12), ("b" "u" "n", 4), ("h" "u" "g" "s", 5)
```

WordPiece는 학습 데이터의 가능도를 최대화하는 쌍을 병합합니다.

```text
score("u", "g") = frequency("ug") / (frequency("u") × frequency("g"))
```

| 쌍 | 빈도 | 점수 |
|---|---|---|
| `"u"` + `"g"` | 20 | 20 / (36 × 20) = 0.028 |
| `"u"` + `"n"` | 16 | 16 / (36 × 16) = 0.028 |
| `"h"` + `"u"` | 15 | 15 / (15 × 36) = 0.028 |
| `"g"` + `"s"` | 5 | 5 / (20 × 5) = 0.050 |

이 점수는 `"g"`와 `"s"`의 병합을 우선합니다. 결합된 토큰이 개별 토큰 빈도로 예상되는 것보다 더 자주 나타나기 때문입니다. BPE는 단순히 가장 많이 나타나는 쌍을 병합합니다. WordPiece는 각 병합이 얼마나 *유익한지* 측정합니다. 우연으로 예측되는 것보다 훨씬 더 자주 함께 나타나는 두 토큰이 먼저 병합됩니다.

## 단어 수준 토큰화

[YouTube](https://www.youtube.com/watch?v=nhJxYji1aho)

단어 수준 토큰화는 공백, 구두점 또는 언어별 규칙으로 텍스트를 토큰으로 나눕니다.

```text
["Do", "n't", "you", "love", "🤗", "Transformers", "?", "We", "sure", "do", "."]
```

모든 변형(`"love"`, `"loving"`, `"loved"`, `"lovingly"`)을 포함해 고유한 단어마다 자체 토큰이 필요하므로 어휘 크기가 매우 커집니다. 그 결과 임베딩 행렬이 엄청나게 커져 메모리와 계산이 늘어납니다. 어휘에 없는 단어는 `"<unk>"` 토큰에 매핑되므로 모델은 새로운 단어를 처리할 수 없습니다.

## 문자 수준 토큰화

문자 수준 토큰화는 텍스트를 개별 문자로 나눕니다.

```text
["D", "o", "n", "'", "t", "y", "o", "u", "l", "o", "v", "e"]
```

어휘가 작고 모든 단어를 표현할 수 있으므로 `"<unk>"` 문제가 없습니다. 하지만 시퀀스가 훨씬 길어집니다. `"l"` 같은 문자는 `"love"`보다 훨씬 적은 의미를 담고 있으므로 성능이 떨어집니다.

## 자료

- LLM 강좌의 [6장](https://huggingface.co/learn/llm-course/chapter6/1)에서는 토크나이저를 처음부터 학습하는 방법을 가르치고 BPE, Unigram, WordPiece 알고리즘의 차이를 설명합니다.
