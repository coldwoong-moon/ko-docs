<!-- 원문: https://github.com/FlagOpen/FlagEmbedding/blob/master/Tutorials/README.md | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 튜토리얼

FlagEmbedding은 검색, 임베딩 모델, RAG 등을 아우르는 전체 교육 과정을 갖추고 있습니다. 이 절은 현재 활발히 갱신 중이며 제안을 환영합니다. NLP를 처음 접하든 숙련자든 도움이 되는 내용을 찾을 수 있기를 바랍니다!

임베딩과 검색이 처음이라면 5분짜리 [빠른 시작](https://github.com/FlagOpen/FlagEmbedding/blob/master/Tutorials/quick_start.ipynb)을 확인하세요!

??? note "튜토리얼 로드맵"

    <img src="../../flagembedding/Tutorials/tutorial_map.png.webp"/>


## [임베딩](https://github.com/FlagOpen/FlagEmbedding/tree/master/Tutorials/1_Embedding)

이 모듈에는 BGE와 Sentence Transformers의 사용법을 보여 주는 튜토리얼과 시연, 그 밖의 임베딩 관련 주제가 들어 있습니다.

- ☑ 임베딩 모델 소개
- ☑ BGE 시리즈
- ☑ BGE 사용법
- ☑ BGE-M3
- ☐ BGE-ICL
- ☐ ...

## [지표](https://github.com/FlagOpen/FlagEmbedding/tree/master/Tutorials/2_Metrics)

이 부분에서는 널리 쓰이는 유사도 함수와 검색 기법을 보여 줍니다.

- ☑ 유사도 지표
- ☑ 평가 지표
- ☐ ...

## [인덱싱](https://github.com/FlagOpen/FlagEmbedding/tree/master/Tutorials/3_Indexing)

빠른 시작에는 포함되지 않았지만 인덱싱은 실제 상황에서 매우 중요한 부분입니다. 이 모듈은 Faiss와 Milvus 같은 인기 라이브러리로 인덱싱하는 방법을 보여 줍니다.

- ☑ Faiss 소개
- ☑ Faiss에서 GPU 사용하기
- ☑ 인덱스
- ☑ 양자화기
- ☑ Faiss 인덱스 선택
- ☐ Milvus
- ☐ ...

## [평가](https://github.com/FlagOpen/FlagEmbedding/tree/master/Tutorials/4_Evaluation)

이 모듈에서는 임베딩 모델을 평가하는 전체 파이프라인과 MTEB, C-MTEB 같은 인기 벤치마크를 보여 줍니다.

- ☑ MSMARCO 평가
- ☑ MTEB 소개
- ☑ MTEB 리더보드 평가
- ☑ C-MTEB 소개
- ☑ C-MTEB 리더보드
- ☑ Sentence Transformers로 평가
- ☑ BEIR 벤치마크
- ☑ MIRACL
- ☑ MLDR
- ☐ MKQA
- ☐ ...

## [재순위화](https://github.com/FlagOpen/FlagEmbedding/tree/master/Tutorials/5_Reranking)

정확도와 효율의 균형을 맞추기 위해 많은 검색 시스템은 더 효율적인 검색기로 후보를 빠르게 좁힌 다음, 더 정확한 모델로 최종 결과를 재순위화합니다.

- ☑ 리랭커 소개
- ☐ ...

## [RAG](https://github.com/FlagOpen/FlagEmbedding/tree/master/Tutorials/6_RAG)

RAG는 정보 검색을 통합해 LLM의 능력을 높이는 가장 인기 있는 접근 방식 중 하나입니다. 이 모듈에서는 구현, 인기 도구와 라이브러리, 더 고급 기법을 다룹니다.

- ☑ 처음부터 만드는 RAG
- ☑ LangChain을 사용한 RAG
- ☑ LlamaIndex를 사용한 RAG
- ☐ ...
