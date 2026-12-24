<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/ms_marco/multilingual/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MS MARCO - 다국어 학습

이 폴더에서는 [시맨틱 검색](../../../applications/semantic-search/README.md) / [정보 검색](../../../applications/retrieve_rerank/README.md)용 다국어 SBERT 모델을 학습하는 방법을 보여 줍니다.

데이터세트로는 [MS Marco Passage Ranking 데이터세트](https://github.com/microsoft/MSMARCO-Passage-Ranking)를 사용합니다. Bing 검색 엔진의 검색 쿼리와 그 쿼리에 답하는 관련 텍스트 단락으로 이루어진 대규모 데이터세트입니다.

안타깝게도 이 데이터세트는 영어로만 제공됩니다. 시맨틱 검색 모델을 학습하기에 적합한 대규모 다국어 데이터세트가 없으므로, **기계 번역**을 사용해 학습 데이터를 번역합니다.

## 데이터 번역하기

150개 이상의 언어로 최신 수준의 기계 번역을 제공하는 [EasyNMT](https://github.com/UKPLab/EasyNMT)를 사용해 쿼리와 단락을 번역합니다.

그런 다음 [다국어 지식 증류](../../multilingual/README.md)를 사용해 MS MARCO로 학습한 영어 모델을 다국어 모델로 변환합니다.
