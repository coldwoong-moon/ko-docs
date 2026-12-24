<!-- 원문: https://bge-model.com/bge/bge_m3.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BGE-M3

BGE-M3는 다음과 같은 다재다능함이 돋보이는 복합적이고 강력한 임베딩 모델입니다.

- **다기능(Multi-Functionality)**: 임베딩 모델의 일반적인 검색 기능 세 가지인 밀집 검색, 다중 벡터 검색, 희소 검색을 동시에 수행할 수 있습니다.
- **다국어(Multi-Linguality)**: 100개가 넘는 언어를 지원합니다.
- **다중 세분성(Multi-Granularity)**: 짧은 문장부터 최대 8192 토큰의 긴 문서까지 세분성이 서로 다른 입력을 처리할 수 있습니다.

| 모델 | 언어 | 매개변수 | 모델 크기 | 설명 |
|---|---|---|---|---|
| [BAAI/bge-m3](https://huggingface.co/BAAI/bge-m3) | 다국어 | 569M | 2.27 GB | 다기능, 다국어, 다중 세분성 |

## 다국어

BGE-M3는 170개가 넘는 언어를 포함하는 여러 데이터세트로 학습했습니다. 언어별 학습 데이터의 양이 매우 불균형하므로 실제 모델 성능은 언어마다 차이가 있습니다.

데이터세트와 평가 결과에 관한 자세한 내용은 [논문](https://arxiv.org/pdf/2402.03216s)을 참고하세요.

## 다중 세분성

최대 위치를 8192로 확장해 더 큰 말뭉치를 임베딩할 수 있습니다. 추가 파인튜닝 없이 긴 텍스트에 대한 모델의 능력을 높이는 간단하지만 효과적인 방법인 MCLS(Multiple CLS)를 제안합니다.

## 다기능

```python
from FlagEmbedding import BGEM3FlagModel

model = BGEM3FlagModel('BAAI/bge-m3')
sentences_1 = ["What is BGE M3?", "Defination of BM25"]
sentences_2 = ["BGE M3 is an embedding model supporting dense retrieval, lexical matching and multi-vector interaction.", 
               "BM25 is a bag-of-words retrieval function that ranks a set of documents based on the query terms appearing in each document"]
```

### 밀집 검색

BGE v1이나 v1.5 모델과 마찬가지로 BGE-M3는 특수 토큰 [CLS]의 정규화된 은닉 상태를 밀집 임베딩으로 사용합니다.

$$e_q = norm(H_q[0])$$

다음으로 쿼리와 구절 사이의 관련성 점수를 계산합니다.

$$s_{dense}=f_{sim}(e_p, e_q)$$

여기서 $e_p, e_q$는 각각 구절과 쿼리의 임베딩 벡터입니다.

$f_{sim}$은 두 임베딩의 유사도를 계산하는 점수 함수(내적, L2 거리 등)입니다.

### 희소 검색

BGE-M3는 은닉 상태 뒤에 선형 계층과 ReLU 활성화 함수를 추가해 희소 임베딩을 생성합니다.

$$w_{qt} = \text{Relu}(W_{lex}^T H_q [i])$$

여기서 $W_{lex}$는 선형 계층의 가중치이고, $H_q[i]$는 $i^{th}$ 토큰에 대한 인코더의 출력입니다.

쿼리와 구절의 토큰 가중치를 바탕으로, 쿼리와 구절에 함께 나타나는 용어의 결합 중요도로 둘 사이의 관련성 점수를 계산합니다.

$$s_{lex} = \sum_{t\in q\cap p}(w_{qt} * w_{pt})$$

여기서 $w_{qt}, w_{pt}$는 각각 쿼리와 구절에 함께 나타나는 용어 $t$의 중요도 가중치입니다.

### 다중 벡터

다중 벡터 방식은 전체 출력 임베딩을 사용해 쿼리 $E_q$와 구절 $E_p$를 표현합니다.

$$E_q = norm(W_{mul}^T H_q)$$

$$E_p = norm(W_{mul}^T H_p)$$

여기서 $W_{mul}$은 학습 가능한 투영 행렬입니다.

BGE-M3는 ColBert를 따라 후기 상호작용(late interaction)으로 세밀한 관련성 점수를 계산합니다.

$$s_{mul}=\frac{1}{N}\sum_{i=1}^N\max_{j=1}^M E_q[i]\cdot E_p^T[j]$$

여기서 $E_q, E_p$는 각각 쿼리와 구절의 전체 출력 임베딩입니다.

이는 각 $v\in E_q$와 $E_p$에 있는 벡터의 최대 유사도를 평균한 합입니다.

### 하이브리드 순위

BGE-M3의 다기능성 덕분에 하이브리드 순위로 검색을 개선할 수 있습니다. 먼저 다중 벡터 방식은 비용이 크므로 밀집 방식이나 희소 방식으로 후보 결과를 검색합니다. 그런 다음 통합 관련성 점수를 바탕으로 후보를 재순위화해 최종 결과를 얻습니다.

$$s_{rank} = w_1\cdot s_{dense}+w_2\cdot s_{lex} + w_3\cdot s_{mul}$$

여기서 $w_1$, $w_2$, $w_3$으로 선택하는 값은 하위 시나리오에 따라 달라집니다.

## 사용법

```python
from FlagEmbedding import BGEM3FlagModel

model = BGEM3FlagModel('BAAI/bge-m3')

sentences_1 = ["What is BGE M3?", "Defination of BM25"]

output = model.encode(sentences_1, return_dense=True, return_sparse=True, return_colbert_vecs=True)
dense, sparse, multiv = output['dense_vecs'], output['lexical_weights'], output['colbert_vecs']
```

유용한 링크:

[API](https://bge-model.com/API/inference/embedder/encoder_only/M3Embedder.html)

[튜토리얼](https://github.com/FlagOpen/FlagEmbedding/blob/master/Tutorials/1_Embedding/1.2.4_BGE-M3.ipynb)

[예제](https://github.com/FlagOpen/FlagEmbedding/tree/master/examples/inference/embedder/encoder_only)
