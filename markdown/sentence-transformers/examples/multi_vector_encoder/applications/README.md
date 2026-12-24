<!-- 원문: https://www.sbert.net/examples/multi_vector_encoder/applications/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 응용

MultiVectorEncoder 모델은 단일 벡터 모델이 버리는 토큰 수준의 매칭 정보를 유지하는 MaxSim 후기 상호작용 연산자로 점수를 계산합니다. 이 폴더에는 이를 실제로 사용하는 방법을 보여 주는 예제 스크립트가 있습니다.

## 시맨틱 검색

[semantic_search.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/applications/semantic_search.py)는 말뭉치를 한 번 인코딩한 다음 MaxSim으로 쿼리의 점수를 계산합니다. 모든 문서를 벡터 하나가 아니라 토큰 벡터의 시퀀스로 저장하므로, 인덱스 공간을 더 차지하는 대신 검색 성능이 더 뛰어나며, 실제 데이터에서 순위 품질을 확인하는 가장 간단한 방법입니다.

## 검색과 재순위화

[retrieve_rerank.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/applications/retrieve_rerank.py)는 빠른 바이 인코더 첫 단계와 MultiVectorEncoder 두 번째 단계를 결합합니다. 바이 인코더가 큰 말뭉치를 소수의 후보로 좁히고, 다중 벡터 모델이 그 후보의 점수만 다시 계산합니다. 이렇게 하면 인덱스를 작게 유지하면서 중요한 곳에만 후기 상호작용의 비용을 들일 수 있으며, 스크립트가 두 단계의 소요 시간을 출력하므로 절충 관계를 확인할 수 있습니다.

## 해석 가능성

MaxSim 점수는 쿼리 토큰별 최댓값의 합이므로, 다중 벡터 순위는 그것을 만들어 낸 정확한 토큰(또는 이미지 패치)까지 추적할 수 있습니다. [heatmap.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/interpretability/heatmap.py)는 표준 ColPali 시각화를 보여 줍니다. 쿼리와 페이지 이미지에 대해 순위 점수에 가장 많이 기여하는 패치를 보여 주는 히트맵을 합산한 것과 쿼리 토큰별로 나눈 것으로 겹쳐 표시합니다. 검색 순위에 어떤 페이지가 나타난(또는 누락된) 이유를 빠르게 확인하는 데 유용합니다. [text_similarity_map.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/interpretability/text_similarity_map.py)는 텍스트 전용 버전입니다. semantic_search.py와 같은 방식으로 말뭉치의 순위를 매긴 다음, 최상위 문서의 점수를 그 점수를 얻은 쿼리 토큰별로 나누고, 해당 토큰을 제자리에서 강조해 문서를 출력합니다. 내부 유틸리티는 `sentence_transformers.multi_vector_encoder.interpretability`에 있습니다.

## 압축

[token_pooling.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/compression/token_pooling.py)는 각 문서의 토큰 벡터를 군집화하고 각 군집을 평균 풀링하는 `HierarchicalTokenPooling`으로 문서 인덱스를 줄입니다. 스크립트는 풀링 계수를 비교해 토큰 수 감소와 MaxSim 점수 변화를 나란히 출력하며, 풀링을 적용하는 세 가지 방법인 encode 호출별 적용, 캐시된 임베딩에 독립적으로 적용, 파이프라인 모듈로 모델에 내장하는 방법을 보여 줍니다.

시각적 문서 검색(OCR을 생략하고 텍스트 쿼리를 페이지 이미지와 직접 매칭)은 [멀티모달 학습 예제](../training/multimodal/README.md)를 참고하세요.
