<!-- 원문: https://bge-model.com/Introduction/reranker.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 리랭커

!!! tip

    개념에 이미 익숙하다면 [BGE 리랭커](../bge/index.md)를 살펴보세요!

리랭커(크로스 인코더, Cross-Encoder)는 후보 쌍(예: 쿼리-문서 쌍)을 함께 인코딩하고 점수를 매겨 순위를 다듬는 모델입니다.

일반적으로 임베더는 바이 인코더(Bi-Encoder)로 사용합니다. 먼저 두 입력 문장의 임베딩을 계산한 다음 코사인 유사도나 유클리드 거리 같은 지표로 유사도를 계산합니다. 반면 리랭커는 두 문장을 동시에 받아 유사도를 나타내는 점수를 직접 계산합니다.

다음 그림은 둘의 차이를 보여 줍니다.

![](https://raw.githubusercontent.com/UKPLab/sentence-transformers/master/docs/img/Bi_vs_Cross-Encoder.png)

바이 인코더와 크로스 인코더(출처: Sentence Transformers)

크로스 인코더는 보통 바이 인코더보다 성능이 좋지만, 데이터가 많으면 크로스 인코더를 사용하는 데 시간이 매우 오래 걸립니다. 따라서 바이 인코더로 초기 검색을 한 뒤(예: 문장 100,000개에서 상위 후보 100개 선택), 크로스 인코더로 선택된 후보의 순위를 다듬어 더 정확한 결과를 얻는 방식이 널리 쓰입니다.
