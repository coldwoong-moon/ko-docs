<!-- 원문: https://github.com/FlagOpen/FlagEmbedding/blob/master/research/BGE_M3/README.md | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BGE-M3 ([논문](https://arxiv.org/pdf/2402.03216.pdf), [코드](#))

이 프로젝트에서는 다기능(Multi-Functionality), 다국어(Multi-Linguality), 다중 세분성(Multi-Granularity)이라는 다재다능함이 돋보이는 BGE-M3를 소개합니다.

- 다기능: 임베딩 모델의 일반적인 검색 기능 세 가지인 밀집 검색, 다중 벡터 검색, 희소 검색을 동시에 수행할 수 있습니다.
- 다국어: 100개가 넘는 언어를 지원합니다.
- 다중 세분성: 짧은 문장부터 최대 8192 토큰의 긴 문서까지 세분성이 서로 다른 입력을 처리할 수 있습니다.

자세한 내용은 논문 [BGE M3-Embedding: Multi-Lingual, Multi-Functionality, Multi-Granularity Text Embeddings Through Self-Knowledge Distillation](https://arxiv.org/pdf/2402.03216.pdf)을 참고하세요.

**RAG의 검색 파이프라인을 위한 몇 가지 제안**

하이브리드 검색 + 재순위화 파이프라인을 권장합니다.

- 하이브리드 검색은 여러 방식의 강점을 활용해 더 높은 정확도와 더 강한 일반화 능력을 제공합니다.
    대표적인 예는 임베딩 검색과 BM25 알고리즘을 함께 사용하는 것입니다.
    이제 임베딩 검색과 희소 검색을 모두 지원하는 BGE-M3를 사용해 볼 수 있습니다.
    그러면 밀집 임베딩을 생성할 때 추가 비용 없이 (BM25와 비슷한) 토큰 가중치를 얻을 수 있습니다.
    하이브리드 검색을 사용하려면 [Vespa](https://github.com/vespa-engine/pyvespa/blob/master/docs/sphinx/source/examples/mother-of-all-embedding-models-cloud.ipynb)와 [Milvus](https://github.com/milvus-io/pymilvus/blob/master/examples/hello_hybrid_sparse_dense.py)를 참고하세요.

- 크로스 인코더 모델인 리랭커는 바이 인코더 임베딩 모델보다 정확도가 높습니다.
    검색 후에 재순위화 모델(예: [bge-reranker](../examples/inference/reranker.md#2-normal-reranker), [bge-reranker-v2](../examples/inference/reranker.md#3-llm-based-reranker))을 활용하면 선택된 텍스트를 한 번 더 걸러 낼 수 있습니다.


## 소식

- 2024년 7월 1일: **BGE-M3의 MIRACL 평가 결과를 갱신했습니다**. 새 결과를 재현하려면 [bge-m3_miracl_2cr](https://huggingface.co/datasets/hanhainebula/bge-m3_miracl_2cr)을 참고하세요. arXiv의 [논문](https://arxiv.org/pdf/2402.03216)도 갱신했습니다.

    ??? note "세부 내용"


        > 이전 테스트 결과가 더 낮았던 이유는 쿼리와 ID가 같은 구절을 검색 결과에서 실수로 제거했기 때문입니다. 이 실수를 바로잡은 뒤 MIRACL에서 BGE-M3의 전체 성능은 이전 결과보다 높아졌지만 실험의 결론은 그대로입니다. 다른 결과는 이 실수의 영향을 받지 않습니다. 이전의 더 낮은 결과를 재현하려면 `pyserini.search.faiss` 또는 `pyserini.search.lucene`으로 구절을 검색할 때 `--remove-query` 매개변수를 추가해야 합니다.


- 2024년 3월 20일: **Milvus 팀에 감사드립니다!** 이제 Milvus에서 bge-m3의 하이브리드 검색을 사용할 수 있습니다: [pymilvus/examples/hello_hybrid_sparse_dense.py](https://github.com/milvus-io/pymilvus/blob/master/examples/hello_hybrid_sparse_dense.py).
- 2024년 3월 8일: **@[Yannael](https://huggingface.co/Yannael)의 [실험 결과](https://towardsdatascience.com/openai-vs-open-source-multilingual-embedding-models-e5ccb7c90f05)에 감사드립니다. 이 벤치마크에서 BGE-M3는 영어와 다른 언어 모두에서 최고 성능을 달성해 OpenAI 등의 모델을 넘어섰습니다.**
- 2024년 3월 2일: 통합 파인튜닝 [예제](../examples/finetune/embedder.md#2-bge-m3)와 [데이터](https://huggingface.co/datasets/Shitao/bge-m3-data)를 공개합니다.
- 2024년 2월 6일: [MLDR](https://huggingface.co/datasets/Shitao/MLDR)(13개 언어를 포함하는 긴 문서 검색 데이터세트)과 [평가 파이프라인](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/C_MTEB/MLDR)을 공개합니다.
- 2024년 2월 1일: **훌륭한 도구를 만든 Vespa에 감사드립니다.** 이 [노트북](https://github.com/vespa-engine/pyvespa/blob/master/docs/sphinx/source/examples/mother-of-all-embedding-models-cloud.ipynb)을 따라 하면 BGE-M3의 여러 모드를 쉽게 사용할 수 있습니다.


## 사양

- 모델

| 모델 이름 | 차원 | 시퀀스 길이 | 소개 |
|:---:|:---:|:---:|:---:|
| [BAAI/bge-m3](https://huggingface.co/BAAI/bge-m3) | 1024 | 8192 | 다국어. bge-m3-unsupervised에서 통합 파인튜닝(밀집, 희소, colbert)|
| [BAAI/bge-m3-unsupervised](https://huggingface.co/BAAI/bge-m3-unsupervised) | 1024 | 8192 | 다국어. bge-m3-retromae에서 대조 학습 |
| [BAAI/bge-m3-retromae](https://huggingface.co/BAAI/bge-m3-retromae) | -- | 8192 | 다국어. max_length를 8192로 확장하고 retromae로 추가 사전 학습한 모델. 바탕 모델: [xlm-roberta](https://huggingface.co/FacebookAI/xlm-roberta-large), 사전 학습 방법: [retromae](https://github.com/staoxiao/RetroMAE)| 
| [BAAI/bge-large-en-v1.5](https://huggingface.co/BAAI/bge-large-en-v1.5) | 1024 | 512 | 영어 모델 | 
| [BAAI/bge-base-en-v1.5](https://huggingface.co/BAAI/bge-base-en-v1.5) | 768 | 512 | 영어 모델 | 
| [BAAI/bge-small-en-v1.5](https://huggingface.co/BAAI/bge-small-en-v1.5) | 384 | 512 | 영어 모델 | 

- 데이터

| 데이터세트 | 소개 |
|:---:|:---:|
| [MLDR](https://huggingface.co/datasets/Shitao/MLDR) | 13개 언어를 포함하는 문서 검색 데이터세트 |
| [bge-m3-data](https://huggingface.co/datasets/Shitao/bge-m3-data) | bge-m3에 사용한 파인튜닝 데이터 |


## FAQ

**1. 여러 검색 방식 소개**

- 밀집 검색: 텍스트를 하나의 임베딩으로 매핑합니다. 예: [DPR](https://arxiv.org/abs/2004.04906), [BGE-v1.5](https://github.com/FlagOpen/FlagEmbedding)
- 희소 검색(어휘 매칭): 크기가 어휘 수와 같고 대부분의 위치가 0인 벡터로, 텍스트에 나타난 토큰에 대해서만 가중치를 계산합니다. 예: BM25, [unicoil](https://arxiv.org/pdf/2106.14807.pdf), [splade](https://arxiv.org/abs/2107.05720)
- 다중 벡터 검색: 여러 벡터로 텍스트를 표현합니다. 예: [ColBERT](https://arxiv.org/abs/2004.12832)


**2. 다른 프로젝트에서 BGE-M3를 사용하는 방법**

임베딩 검색에는 BGE와 같은 방식으로 BGE-M3 모델을 사용할 수 있습니다.
유일한 차이는 BGE-M3 모델에서는 더 이상 쿼리에 지시문을 추가할 필요가 없다는 점입니다.

하이브리드 검색에는 [Vespa](https://github.com/vespa-engine/pyvespa/blob/master/docs/sphinx/source/examples/mother-of-all-embedding-models-cloud.ipynb)와 [Milvus](https://github.com/milvus-io/pymilvus/blob/master/examples/hello_hybrid_sparse_dense.py)를 사용할 수 있습니다.


**3. bge-M3 모델을 파인튜닝하는 방법**

밀집 임베딩을 파인튜닝하려면 이 [예제](../examples/finetune/embedder.md#1-standard-model)의 일반적인 방법을 따르면 됩니다.

m3의 모든 임베딩 기능(밀집, 희소, colbert)을 파인튜닝하려면 [통합 파인튜닝 예제](../examples/finetune/embedder.md#2-bge-m3)를 참고하세요.


## 사용법

설치:

```
git clone https://github.com/FlagOpen/FlagEmbedding.git
cd FlagEmbedding
pip install -e .
```
또는:

```
pip install -U FlagEmbedding
```


### 텍스트 임베딩 생성

- 밀집 임베딩

```python
from FlagEmbedding import BGEM3FlagModel

model = BGEM3FlagModel('BAAI/bge-m3',  
                       use_fp16=True,
                       devices=['cuda:0']) # Setting use_fp16 to True speeds up computation with a slight performance degradation

sentences_1 = ["What is BGE M3?", "Defination of BM25"]
sentences_2 = ["BGE M3 is an embedding model supporting dense retrieval, lexical matching and multi-vector interaction.", 
               "BM25 is a bag-of-words retrieval function that ranks a set of documents based on the query terms appearing in each document"]

embeddings_1 = model.encode(sentences_1, 
                            batch_size=12, 
                            max_length=8192, # If you don't need such a long length, you can set a smaller value to speed up the encoding process.
                            )['dense_vecs']
embeddings_2 = model.encode(sentences_2)['dense_vecs']
similarity = embeddings_1 @ embeddings_2.T
print(similarity)
# [[0.6265, 0.3477], [0.3499, 0.678 ]]
```
sentence-transformers와 huggingface transformers로도 밀집 임베딩을 생성할 수 있습니다.
자세한 내용은 [baai_general_embedding](https://github.com/FlagOpen/FlagEmbedding/tree/master/FlagEmbedding/baai_general_embedding#usage)을 참고하세요.


- 희소 임베딩(어휘 가중치)

```python
from FlagEmbedding import BGEM3FlagModel

model = BGEM3FlagModel('BAAI/bge-m3',  use_fp16=True) # Setting use_fp16 to True speeds up computation with a slight performance degradation

sentences_1 = ["What is BGE M3?", "Defination of BM25"]
sentences_2 = ["BGE M3 is an embedding model supporting dense retrieval, lexical matching and multi-vector interaction.", 
               "BM25 is a bag-of-words retrieval function that ranks a set of documents based on the query terms appearing in each document"]

output_1 = model.encode(sentences_1, return_dense=True, return_sparse=True, return_colbert_vecs=False)
output_2 = model.encode(sentences_2, return_dense=True, return_sparse=True, return_colbert_vecs=False)

# you can see the weight for each token:
print(model.convert_id_to_token(output_1['lexical_weights']))
# [{'What': 0.08356, 'is': 0.0814, 'B': 0.1296, 'GE': 0.252, 'M': 0.1702, '3': 0.2695, '?': 0.04092}, 
#  {'De': 0.05005, 'fin': 0.1368, 'ation': 0.04498, 'of': 0.0633, 'BM': 0.2515, '25': 0.3335}]


# compute the scores via lexical mathcing
lexical_scores = model.compute_lexical_matching_score(output_1['lexical_weights'][0], output_2['lexical_weights'][0])
print(lexical_scores)
# 0.19554901123046875

print(model.compute_lexical_matching_score(output_1['lexical_weights'][0], output_1['lexical_weights'][1]))
# 0.0
```

- 다중 벡터(ColBERT)

```python
from FlagEmbedding import BGEM3FlagModel

model = BGEM3FlagModel('BAAI/bge-m3',  use_fp16=True) 

sentences_1 = ["What is BGE M3?", "Defination of BM25"]
sentences_2 = ["BGE M3 is an embedding model supporting dense retrieval, lexical matching and multi-vector interaction.", 
               "BM25 is a bag-of-words retrieval function that ranks a set of documents based on the query terms appearing in each document"]

output_1 = model.encode(sentences_1, return_dense=True, return_sparse=True, return_colbert_vecs=True)
output_2 = model.encode(sentences_2, return_dense=True, return_sparse=True, return_colbert_vecs=True)

print(model.colbert_score(output_1['colbert_vecs'][0], output_2['colbert_vecs'][0]))
print(model.colbert_score(output_1['colbert_vecs'][0], output_2['colbert_vecs'][1]))
# 0.7797
# 0.4620
```


### 텍스트 쌍의 점수 계산
텍스트 쌍의 리스트를 입력하면 여러 방식으로 계산한 점수를 얻을 수 있습니다.

```python
from FlagEmbedding import BGEM3FlagModel

model = BGEM3FlagModel('BAAI/bge-m3',  use_fp16=True) 

sentences_1 = ["What is BGE M3?", "Defination of BM25"]
sentences_2 = ["BGE M3 is an embedding model supporting dense retrieval, lexical matching and multi-vector interaction.", 
               "BM25 is a bag-of-words retrieval function that ranks a set of documents based on the query terms appearing in each document"]

sentence_pairs = [[i,j] for i in sentences_1 for j in sentences_2]

print(model.compute_score(sentence_pairs, 
                          max_passage_length=128, # a smaller max length leads to a lower latency
                          weights_for_different_modes=[0.4, 0.2, 0.4])) # weights_for_different_modes(w) is used to do weighted sum: w[0]*dense_score + w[1]*sparse_score + w[2]*colbert_score

# {
#   'colbert': [0.7796499729156494, 0.4621465802192688, 0.4523794651031494, 0.7898575067520142], 
#   'sparse': [0.195556640625, 0.00879669189453125, 0.0, 0.1802978515625], 
#   'dense': [0.6259765625, 0.347412109375, 0.349853515625, 0.67822265625], 
#   'sparse+dense': [0.482503205537796, 0.23454029858112335, 0.2332356721162796, 0.5122477412223816], 
#   'colbert+sparse+dense': [0.6013619303703308, 0.3255828022956848, 0.32089319825172424, 0.6232916116714478]
# }
```


## 평가

[MKQA](https://github.com/FlagOpen/FlagEmbedding/tree/master/C_MTEB/MKQA)와 [MLDR](https://github.com/FlagOpen/FlagEmbedding/tree/master/C_MTEB/MLDR)의 평가 스크립트를 제공합니다.


### 오픈 소스 커뮤니티의 벤치마크
  ![avatar](../../../flagembedding/research/BGE_M3/imgs/others.webp)
 이 벤치마크에서 BGE-M3 모델이 최고 성능을 기록했습니다(OAI는 OpenAI의 약자).
  자세한 내용은 [글](https://towardsdatascience.com/openai-vs-open-source-multilingual-embedding-models-e5ccb7c90f05)과 [Github 저장소](https://github.com/Yannael/multilingual-embeddings)를 참고하세요.


### 자체 평가 결과

- 다국어(MIRACL 데이터세트)

![avatar](../../../flagembedding/research/BGE_M3/imgs/miracl.jpg.webp)

- 교차 언어(MKQA 데이터세트)

![avatar](../../../flagembedding/research/BGE_M3/imgs/mkqa.jpg.webp)

- 긴 문서 검색
    - MLDR:
        ![avatar](../../../flagembedding/research/BGE_M3/imgs/long.jpg.webp)
        [MLDR](https://huggingface.co/datasets/Shitao/MLDR)은 LLM으로 구축한 문서 검색 데이터세트이며
        테스트 세트, 검증 세트, 학습 세트를 포함해 13개 언어를 다룹니다.
        모델의 긴 문서 검색 능력을 높이기 위해 MLDR의 학습 세트를 활용했습니다.
        따라서 기준 모델은 `Dense w.o.long`(긴 문서 데이터세트 없이 파인튜닝)과 비교하는 것이 더 공정합니다.
        또한 오픈 소스 다국어 장문 검색 데이터세트가 부족한 현재 상황을 해소하기 위해 이 긴 문서 검색 데이터세트를 오픈 소스로 공개할 예정입니다.
        이 데이터가 오픈 소스 커뮤니티에서 문서 검색 모델을 학습하는 데 도움이 되리라 믿습니다.

    - NarritiveQA:
        ![avatar](../../../flagembedding/research/BGE_M3/imgs/nqa.jpg.webp)

- BM25와 비교

BM25 구현에는 Pyserini를 사용했으며, 테스트 결과는 이 [스크립트](https://github.com/FlagOpen/FlagEmbedding/tree/master/C_MTEB/MLDR#bm25-baseline)로 재현할 수 있습니다.
서로 다른 두 토크나이저로 BM25를 테스트했습니다.
하나는 Lucene Analyzer를, 다른 하나는 M3와 같은 토크나이저(즉 xlm-roberta의 토크나이저)를 사용합니다.
결과를 보면 BM25는 여전히 경쟁력 있는 기준 모델이며,
긴 문서 검색에서 특히 그렇습니다.

![avatar](../../../flagembedding/research/BGE_M3/imgs/bm25.jpg.webp)


## 학습

- 자기 지식 증류(Self-knowledge Distillation): 여러 검색 모드의 출력을 결합해
    보상 신호로 사용함으로써 단일 모드의 성능을 높입니다(특히 희소 검색과 다중 벡터(colbert) 검색).
- 효율적인 배치 처리(Efficient Batching): 긴 텍스트로 파인튜닝할 때의 효율을 높입니다.
    작은 배치 전략은 간단하지만 효과적이며, 큰 임베딩 모델을 파인튜닝하는 데에도 사용할 수 있습니다.
- MCLS: 파인튜닝 없이 긴 텍스트에서 성능을 높이는 간단한 방법입니다.
    긴 텍스트로 모델을 파인튜닝할 자원이 부족할 때 유용합니다.

자세한 내용은 [보고서](https://arxiv.org/pdf/2402.03216.pdf)를 참고하세요.


## 감사의 말

Miracl, MKQA, NarritiveQA 등 오픈 소스 데이터세트의 저자들께 감사드립니다.
[Tevatron](https://github.com/texttron/tevatron), [Pyserini](https://github.com/castorini/pyserini) 같은 오픈 소스 라이브러리에도 감사드립니다.


## 인용

이 저장소가 유용했다면 스타 ⭐와 인용을 부탁드립니다.

```
@misc{bge-m3,
      title={BGE M3-Embedding: Multi-Lingual, Multi-Functionality, Multi-Granularity Text Embeddings Through Self-Knowledge Distillation}, 
      author={Jianlv Chen and Shitao Xiao and Peitian Zhang and Kun Luo and Defu Lian and Zheng Liu},
      year={2024},
      eprint={2402.03216},
      archivePrefix={arXiv},
      primaryClass={cs.CL}
}
```
