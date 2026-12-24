<!-- 원문: https://www.sbert.net/examples/sentence_transformer/applications/clustering/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 군집화

Sentence-Transformers로 작은 문장 집합이나 큰 문장 집합을 여러 방법으로 군집화할 수 있습니다.

## k-평균

[kmeans.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/clustering/kmeans.py)에는 [K-평균 군집화 알고리즘](https://scikit-learn.org/stable/modules/clustering.html#k-means)을 사용하는 예제가 있습니다. K-평균은 군집의 수를 미리 지정해야 합니다. 문장은 크기가 거의 같은 그룹으로 군집화됩니다.

## 병합 군집화

[agglomerative.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/clustering/agglomerative.py)는 [병합 군집화 알고리즘](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.AgglomerativeClustering.html#sklearn.cluster.AgglomerativeClustering)을 사용한 [계층적 군집화](https://scikit-learn.org/stable/modules/clustering.html#hierarchical-clustering)의 예를 보여 줍니다. k-평균과 달리 군집화의 임곗값을 지정할 수 있으며, 그 임곗값보다 낮은 군집은 병합됩니다. 이 알고리즘은 군집의 수를 모를 때 유용할 수 있습니다. 임곗값으로 작고 세분화된 군집을 많이 만들지, 크고 거친 군집을 적게 만들지 제어할 수 있습니다.

## 빠른 군집화

병합 군집화는 큰 데이터세트에서 상당히 느리므로 수천 개 정도의 문장에만 적용할 수 있습니다.

[fast_clustering.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/clustering/fast_clustering.py)에서는 큰 데이터세트에 맞게 튜닝된 군집화 알고리즘을 소개합니다(문장 50,000개를 5초 미만에 처리). 큰 문장 목록에서 지역 커뮤니티를 찾습니다. 지역 커뮤니티는 매우 비슷한 문장의 집합입니다.

두 문장을 비슷하다고 간주할 코사인 유사도의 임곗값을 설정할 수 있습니다. 지역 커뮤니티의 최소 크기도 지정할 수 있습니다. 이를 통해 크고 거친 군집이나 작고 세분화된 군집을 얻을 수 있습니다.

이를 [Quora 중복 질문](https://huggingface.co/datasets/sentence-transformers/quora-duplicates) 데이터세트에 적용하면 출력은 다음과 비슷합니다.

```
Cluster 1, #83 Elements
         What should I do to improve my English ?
         What should I do to improve my spoken English?
         Can I improve my English?
         ...

Cluster 2, #79 Elements
         How can I earn money online?
         How do I earn money online?
         Can I earn money online?
         ...

...

Cluster 47, #25 Elements
         What are some mind-blowing Mobile gadgets that exist that most people don't know about?
         What are some mind-blowing gadgets and technologies that exist that most people don't know about?
         What are some mind-blowing mobile technology tools that exist that most people don't know about?
         ...
```

## 토픽 모델링

토픽 모델링은 문서 모음에서 토픽을 발견하는 과정입니다.

다음 그림은 20 newsgroup 데이터세트에서 식별한 토픽을 보여 주는 예입니다.

![20news](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/20news_semantic.png)

각 토픽에서 그 토픽을 설명하는 단어를 추출하려고 합니다.

![20news](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/20news_top2vec.png)

Sentence-Transformers로 문장, 단락, 짧은 문서의 모음에서 이런 토픽을 식별할 수 있습니다. 훌륭한 튜토리얼로 [BERT를 사용한 토픽 모델링](https://medium.com/data-science/topic-modeling-with-bert-779f7db187e6)이 있으며, [BERTopic](https://github.com/MaartenGr/BERTopic)과 [Top2Vec](https://github.com/ddangelov/Top2Vec) 저장소도 참고하세요.

이미지 출처: [Top2Vec: Distributed Representations of Topics](https://huggingface.co/papers/2008.09470)
