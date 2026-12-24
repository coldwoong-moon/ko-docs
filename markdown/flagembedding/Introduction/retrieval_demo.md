<!-- 원문: https://bge-model.com/Introduction/retrieval_demo.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 정보 검색 시연

이 튜토리얼에서는 텍스트 검색 작업에 BGE 모델을 사용하는 방법을 5분 만에 보여 줍니다.

## 0단계: 준비

먼저 환경에 FlagEmbedding을 설치합니다.

```python
%pip install -U FlagEmbedding
```

아래는 문장 10개로 이루어진 아주 작은 말뭉치이며, 이것을 데이터세트로 사용합니다.

각 문장은 특정 분야의 유명 인물을 간결하게 설명합니다.

```python
corpus = [
    "Michael Jackson was a legendary pop icon known for his record-breaking music and dance innovations.",
    "Fei-Fei Li is a professor in Stanford University, revolutionized computer vision with the ImageNet project.",
    "Brad Pitt is a versatile actor and producer known for his roles in films like 'Fight Club' and 'Once Upon a Time in Hollywood.'",
    "Geoffrey Hinton, as a foundational figure in AI, received Turing Award for his contribution in deep learning.",
    "Eminem is a renowned rapper and one of the best-selling music artists of all time.",
    "Taylor Swift is a Grammy-winning singer-songwriter known for her narrative-driven music.",
    "Sam Altman leads OpenAI as its CEO, with astonishing works of GPT series and pursuing safe and beneficial AI.",
    "Morgan Freeman is an acclaimed actor famous for his distinctive voice and diverse roles.",
    "Andrew Ng spread AI knowledge globally via public courses on Coursera and Stanford University.",
    "Robert Downey Jr. is an iconic actor best known for playing Iron Man in the Marvel Cinematic Universe.",
]
```

이 인물들 가운데 신경망 전문가일 만한 사람이 있는지, 있다면 누구인지 알고 싶습니다.

그래서 다음과 같은 쿼리를 만듭니다.

```python
query = "Who could be an expert of neural network?"
```

## 1단계: 텍스트 -> 임베딩

먼저 [BGE 임베딩 모델](https://huggingface.co/BAAI/bge-base-en-v1.5)로 말뭉치의 문장 임베딩을 만듭니다.

```python
from FlagEmbedding import FlagModel

# get the BGE embedding model
model = FlagModel('BAAI/bge-base-en-v1.5',
                  query_instruction_for_retrieval="Represent this sentence for searching relevant passages:",
                  use_fp16=True)

# get the embedding of the query and corpus
corpus_embeddings = model.encode(corpus)
query_embedding = model.encode(query)
```

각 문장의 임베딩은 길이가 768인 벡터입니다.

```python
print("shape of the query embedding:  ", query_embedding.shape)
print("shape of the corpus embeddings:", corpus_embeddings.shape)
```

```text
shape of the query embedding:   (768,)
shape of the corpus embeddings: (10, 768)
```

다음 print 줄을 실행해 쿼리 임베딩 벡터의 처음 10개 요소를 살펴보세요.

```python
print(query_embedding[:10])
```

```text
[-0.00790005 -0.00683443 -0.00806659  0.00756918  0.04374858  0.02838556
  0.02357143 -0.02270943 -0.03611493 -0.03038301]
```

## 2단계: 유사도 계산

이제 쿼리와 말뭉치의 임베딩이 있습니다. 다음 단계는 쿼리와 말뭉치의 각 문장 사이의 유사도를 계산하는 것입니다. 여기서는 내적(dot product/inner product)을 유사도 지표로 사용합니다.

```python
sim_scores = query_embedding @ corpus_embeddings.T
print(sim_scores)
```

```text
[0.39290053 0.6031525  0.32672375 0.6082418  0.39446455 0.35350388
 0.4626108  0.40196604 0.5284606  0.36792332]
```

결과는 쿼리와 [문장 0, 문장 1, 문장 2, ...]의 유사도를 나타내는 점수 리스트입니다.

## 3단계: 순위 매기기

쿼리와 말뭉치의 각 문장 사이의 유사도 점수를 얻었으니 큰 순서대로 순위를 매길 수 있습니다.

```python
# get the indices in sorted order
sorted_indices = sorted(range(len(sim_scores)), key=lambda k: sim_scores[k], reverse=True)
print(sorted_indices)
```

```text
[3, 1, 8, 6, 7, 4, 0, 9, 5, 2]
```

순위를 보면 인덱스가 3인 문장이 "Who could be an expert of neural network?"라는 쿼리에 대한 가장 좋은 답입니다.

그 사람은 바로 Geoffrey Hinton입니다!

```python
print(corpus[3])
```

```text
Geoffrey Hinton, as a foundational figure in AI, received Turing Award for his contribution in deep learning.
```

인덱스 순서에 따라 작은 검색기가 얻은 인물의 순위를 출력할 수 있습니다.

```python
# iteratively print the score and corresponding sentences in descending order

for i in sorted_indices:
    print(f"Score of {sim_scores[i]:.3f}: \"{corpus[i]}\"")
```

```text
Score of 0.608: "Geoffrey Hinton, as a foundational figure in AI, received Turing Award for his contribution in deep learning."
Score of 0.603: "Fei-Fei Li is a professor in Stanford University, revolutionized computer vision with the ImageNet project."
Score of 0.528: "Andrew Ng spread AI knowledge globally via public courses on Coursera and Stanford University."
Score of 0.463: "Sam Altman leads OpenAI as its CEO, with astonishing works of GPT series and pursuing safe and beneficial AI."
Score of 0.402: "Morgan Freeman is an acclaimed actor famous for his distinctive voice and diverse roles."
Score of 0.394: "Eminem is a renowned rapper and one of the best-selling music artists of all time."
Score of 0.393: "Michael Jackson was a legendary pop icon known for his record-breaking music and dance innovations."
Score of 0.368: "Robert Downey Jr. is an iconic actor best known for playing Iron Man in the Marvel Cinematic Universe."
Score of 0.354: "Taylor Swift is a Grammy-winning singer-songwriter known for her narrative-driven music."
Score of 0.327: "Brad Pitt is a versatile actor and producer known for his roles in films like 'Fight Club' and 'Once Upon a Time in Hollywood.'"
```

순위를 보면 예상대로 Geoffrey Hinton과 Fei-Fei Li의 설명이 쿼리와의 유사도 점수가 다른 사람보다 훨씬 높고, Andrew Ng과 Sam Altman의 설명이 그 뒤를 잇습니다.

쿼리의 핵심 구문인 "neural network"가 어느 설명에도 나타나지 않지만, BGE 임베딩 모델은 쿼리와 말뭉치의 의미를 잘 포착할 만큼 강력합니다.

## 4단계: 평가

"neural network" 쿼리에서 임베딩 모델이 꽤 좋은 성능을 보이는 것을 확인했습니다. 더 일반적인 품질은 어떨까요?

쿼리와 그에 대응하는 정답으로 이루어진 아주 작은 데이터세트를 만들어 봅시다. 정답은 말뭉치에 있는 문장의 인덱스입니다.

```python
queries = [
    "Who could be an expert of neural network?",
    "Who might had won Grammy?",
    "Won Academy Awards",
    "One of the most famous female singers.",
    "Inventor of AlexNet",
]
```

```python
ground_truth = [
    [1, 3],
    [0, 4, 5],
    [2, 7, 9],
    [5],
    [3],
]
```

여기서는 위에서 다룬 단계를 반복해 각 쿼리의 예측 순위를 얻습니다.

```python
# use bge model to generate embeddings for all the queries
queries_embedding = model.encode(queries)
# compute similarity scores
scores = queries_embedding @ corpus_embeddings.T
# get he final rankings
rankings = [sorted(range(len(sim_scores)), key=lambda k: sim_scores[k], reverse=True) for sim_scores in scores]
rankings
```

```text
[[3, 1, 8, 6, 7, 4, 0, 9, 5, 2],
 [5, 0, 3, 4, 1, 9, 7, 2, 6, 8],
 [3, 2, 7, 5, 9, 0, 1, 4, 6, 8],
 [5, 0, 4, 7, 1, 9, 2, 3, 6, 8],
 [3, 1, 8, 6, 0, 7, 5, 9, 4, 2]]
```

평균 역순위(Mean Reciprocal Rank, [MRR](https://en.wikipedia.org/wiki/Mean_reciprocal_rank))는 정보 검색에서 시스템의 효과를 평가하는 데 널리 쓰이는 지표입니다. 여기서는 이 지표로 시스템의 성능을 아주 대략적으로 파악합니다.

```python
def MRR(preds, labels, cutoffs):
    mrr = [0 for _ in range(len(cutoffs))]
    for pred, label in zip(preds, labels):
        for i, c in enumerate(cutoffs):
            for j, index in enumerate(pred):
                if j < c and index in label:
                    mrr[i] += 1/(j+1)
                    break
    mrr = [k/len(preds) for k in mrr]
    return mrr
```

컷오프로 1과 5를 선택했으며 결과는 각각 0.8과 0.9입니다.

```python
cutoffs = [1, 5]
mrrs = MRR(rankings, ground_truth, cutoffs)
for i, c in enumerate(cutoffs):
    print(f"MRR@{c}: {mrrs[i]}")
```

```text
MRR@1: 0.8
MRR@5: 0.9
```
