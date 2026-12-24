<!-- 원문: https://github.com/FlagOpen/FlagEmbedding/blob/master/research/README.md | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 연구

### BGE-M3 ([논문](https://arxiv.org/pdf/2402.03216.pdf), [코드](BGE_M3.md))


이 프로젝트에서는 다음을 지원하는 최초의 임베딩 모델 BGE-M3를 소개합니다.

- **다기능(Multi-Functionality)**: 임베딩 모델의 일반적인 검색 기능 세 가지인 밀집 검색, 다중 벡터 검색, 희소 검색을 동시에 수행할 수 있습니다.
- **다국어(Multi-Linguality)**: 100개가 넘는 언어를 지원합니다.
- **다중 세분성(Multi-Granularity)**: 짧은 문장부터 최대 8192 토큰의 긴 문서까지 세분성이 서로 다른 입력을 처리할 수 있습니다.

**학습 코드와 파인튜닝 데이터는 가까운 시일 안에 오픈 소스로 공개할 예정입니다.**

### [Visualized-BGE](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/visual_bge)

이 프로젝트에서는 이미지 토큰 임베딩을 BGE 텍스트 임베딩 프레임워크에 통합한 Visualized-BGE를 소개합니다. Visualized-BGE는 멀티모달 지식 검색, 합성 이미지 검색(Composed Image Retrieval), 멀티모달 쿼리를 사용한 지식 검색 등 여러 하이브리드 모달 검색 작업에 사용할 수 있습니다.

이 모델은 여러 하이브리드 모달 검색 작업에서 뛰어난 제로샷 성능을 보입니다. 하이브리드 모달 검색 작업을 위한 하위 파인튜닝의 베이스 모델로도 사용할 수 있습니다.


### [LongLLM QLoRA](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/Long_LLM/longllm_qlora)

QLoRA 파인튜닝으로 Llama-3-8B-Instruct의 컨텍스트 길이를 8K에서 80K로 늘립니다. 전체 학습 과정은 매우 효율적이어서 8xA800(80G) GPU 머신 한 대에서 8시간이 걸립니다(컴퓨팅 자원이 더 많으면 컨텍스트 길이를 80k보다 훨씬 더 늘릴 수 있습니다). 이렇게 만든 모델은 NIHS, 주제 검색, 긴 컨텍스트 언어 이해 등 폭넓은 평가 작업에서 우수한 성능을 보이면서도 짧은 컨텍스트에 대한 원래 능력을 잘 유지합니다.


### [Activation Beacon](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/Long_LLM/activation_beacon)

대규모 언어 모델은 컨텍스트 윈도 길이가 제한되어 있어 긴 컨텍스트를 활용하는 일이 큰 과제입니다.
Activation Beacon은 LLM의 원시 활성화를 더 압축된 형태로 줄여, 제한된 컨텍스트 윈도로도 훨씬 긴 컨텍스트를 인식할 수 있게 합니다.
LLM의 컨텍스트 길이를 늘리는 효과적이고 효율적이며 호환성이 좋고 (학습) 비용이 낮은 방법입니다.
자세한 내용은 [논문](https://arxiv.org/abs/2401.03462)과 [코드](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/Long_LLM/activation_beacon)를 참고하세요.


### [LM-Cocktail](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/LM_Cocktail)

LM-Cocktail은 간단한 함수로 병합 가중치를 계산해 파인튜닝한 모델과 베이스 모델을 자동으로 병합합니다.
LM-Cocktail을 사용하면 대상 도메인 밖의 일반 능력을 떨어뜨리지 않으면서 대상 도메인의 성능을 높일 수 있고,
파인튜닝 없이 새로운 작업을 위한 모델을 생성할 수도 있습니다.
LLM(예: Llama)이나 임베딩 모델을 병합하는 데 사용할 수 있습니다.
자세한 내용은 보고서 [LM-Cocktail](https://arxiv.org/abs/2311.13534)과 [코드](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/LM_Cocktail)를 참고하세요.


### [LLM Embedder](https://github.com/FlagOpen/FlagEmbedding/tree/master/FlagEmbedding/llm_embedder) 

LLM Embedder는 LLM의 피드백을 바탕으로 파인튜닝했습니다.
지식 검색, 기억 검색, 예시 검색, 도구 검색을 비롯해 대규모 언어 모델의 검색 증강 요구를 지원합니다.
질의응답, 대화형 검색, 긴 대화,
장거리 언어 모델링, 인컨텍스트 학습, 도구 학습의 6가지 작업으로 파인튜닝했습니다.
자세한 내용은 [보고서](https://arxiv.org/abs/2310.07554)와 [./llm_embedder/README.md](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/llm_embedder)를 참고하세요.


### [BGE Reranker](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/reranker)

크로스 인코더는 입력 쌍 전체에 완전 어텐션을 수행하므로
임베딩 모델(즉 바이 인코더)보다 정확하지만 시간이 더 많이 걸립니다.
따라서 임베딩 모델이 반환한 상위 k개 문서를 재순위화하는 데 사용할 수 있습니다.
다국어 쌍 데이터로 크로스 인코더를 학습했으며,
데이터 형식이 임베딩 모델과 같으므로 [예제](https://github.com/FlagOpen/FlagEmbedding/tree/master/examples/reranker)를 따라 쉽게 파인튜닝할 수 있습니다.
자세한 내용은 [./reranker/README.md](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/reranker)를 참고하세요.


### [LLM Reranker](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/llm_reranker) 

더 많은 언어와 더 긴 길이를 지원하는 새 버전의 크로스 인코더를 제공합니다. 데이터 형식은 임베딩 모델과 비슷하지만, 이제 파인튜닝과 추론을 위한 프롬프트 데이터가 포함됩니다. 특정 계층만 사용하거나 전체 계층을 사용해 추론할 수 있습니다. [예제](https://github.com/FlagOpen/FlagEmbedding/tree/master/FlagEmbedding/llm_reranker#fine-tune)를 따라 쉽게 파인튜닝할 수 있습니다.
자세한 내용은 [./llm_reranker/README.md](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/llm_reranker)를 참고하세요.

### [BGE Embedding](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/baai_general_embedding) 

BGE 임베딩은 범용 임베딩 모델입니다. [retromae](https://github.com/staoxiao/RetroMAE)로 모델을 사전 학습하고, 대조 학습을 사용해 대규모 쌍 데이터로 학습합니다.
**[예제](../examples/finetune/embedder.md)를 따라 자신의 데이터로 임베딩 모델을 파인튜닝할 수 있습니다.**
[사전 학습 예제](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/old-examples/pretrain)도 제공합니다.
사전 학습의 목표는 텍스트를 복원하는 것이므로, 사전 학습한 모델은 유사도 계산에 바로 사용할 수 없고 파인튜닝해야 합니다.
자세한 내용은 [보고서: c-pack](https://arxiv.org/pdf/2309.07597.pdf)과 [코드](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/baai_general_embedding)를 참고하세요.

**BGE는 `[cls]`의 마지막 은닉 상태를 문장 임베딩으로 사용합니다: `sentence_embeddings = model_output[0][:, 0]`. 평균 풀링을 사용하면 성능이 크게 떨어집니다.**


### [C-MTEB](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/C_MTEB)

중국어 텍스트 임베딩 벤치마크입니다. 이 벤치마크는 MTEB에 병합되었습니다.
자세한 내용은 [보고서: c-pack](https://arxiv.org/pdf/2309.07597.pdf)과 [코드](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/C_MTEB)를 참고하세요.
