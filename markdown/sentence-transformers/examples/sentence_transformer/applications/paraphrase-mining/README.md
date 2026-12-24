<!-- 원문: https://www.sbert.net/examples/sentence_transformer/applications/paraphrase-mining/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 패러프레이즈 마이닝

패러프레이즈 마이닝은 큰 문장 말뭉치에서 패러프레이즈(의미가 동일하거나 비슷한 텍스트)를 찾는 작업입니다. [의미적 텍스트 유사도](../../../../docs/sentence_transformer/usage/semantic_textual_similarity.md)에서 문장 목록에서 패러프레이즈를 찾는 단순화된 버전을 살펴보았습니다. 거기서 제시한 방법은 모든 쌍의 점수를 계산하고 순위를 매기는 무차별 대입 방식이었습니다.

그러나 이 방법은 실행 시간이 제곱에 비례하므로 큰(10,000개 이상의) 문장 모음으로 확장할 수 없습니다. 더 큰 모음에는 `paraphrase_mining()` 함수를 사용할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.util import paraphrase_mining

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# Single list of sentences - Possible tens of thousands of sentences
sentences = [
    "The cat sits outside",
    "A man is playing guitar",
    "I love pasta",
    "The new movie is awesome",
    "The cat plays in the garden",
    "A woman watches TV",
    "The new movie is so great",
    "Do you like pizza?",
]

paraphrases = paraphrase_mining(model, sentences)

for paraphrase in paraphrases[0:10]:
    score, i, j = paraphrase
    print("{} \t\t {} \t\t Score: {:.4f}".format(sentences[i], sentences[j], score))
```

`paraphrase_mining()`은 다음 매개변수를 받습니다.

sentence_transformers.util.paraphrase_mining

메모리와 계산 시간을 최적화하기 위해, 패러프레이즈 마이닝은 `query_chunk_size`와 `corpus_chunk_size`로 지정한 청크 단위로 수행합니다. 구체적으로는 한 번에 `len(sentences) * len(sentences)`개가 아니라 `query_chunk_size * corpus_chunk_size`개의 쌍만 비교합니다. 이 방법이 시간과 메모리 면에서 더 효율적입니다. 또한 `paraphrase_mining()`은 청크마다 문장당 가장 높은 `top_k`개의 점수만 고려합니다. 효율성과 성능의 절충을 위해 이 값을 실험해 볼 수 있습니다.

예를 들어 이 스크립트에서는 문장마다 가장 관련이 있는 문장 하나만 얻습니다.

```python
paraphrases = paraphrase_mining(model, sentences, corpus_chunk_size=len(sentences), top_k=1)
```

마지막 주요 매개변수는 함수가 반환하는 패러프레이즈 쌍의 최대 수를 결정하는 `max_pairs`입니다.

!!! note

    B가 A와 가장 비슷한 문장이더라도 A가 반드시 B와 가장 비슷한 문장인 것은 아닙니다. 따라서 반환된 리스트에 (A, B)와 (B, C) 같은 항목이 들어 있을 수 있습니다.
