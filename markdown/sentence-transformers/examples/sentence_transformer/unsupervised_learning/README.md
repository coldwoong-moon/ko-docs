<!-- 원문: https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 비지도 학습

이 페이지에는 문장 임베딩을 학습하는 비지도 학습 방법을 모아 두었습니다. 이 방법들의 공통점은 **레이블이 있는 학습 데이터가 필요하지 않다**는 것입니다. 대신 텍스트 자체만으로 의미적으로 유의미한 문장 임베딩을 학습할 수 있습니다.

!!! note

    비지도 학습 접근 방식은 아직 활발한 연구 분야이며, 많은 경우 [학습 데이터 컬렉션](https://huggingface.co/collections/sentence-transformers/embedding-model-datasets-6644d7a3673a511914aa7552)에서 제공하는 것 같은 학습 쌍을 사용하는 모델에 비해 성능이 다소 떨어집니다. 더 나은 접근 방식은 대상 도메인의 비지도 학습을 기존의 레이블이 있는 데이터와 결합하는 [도메인 적응](../domain_adaptation/README.md)입니다. 이 방식이 특정 말뭉치에서 가장 좋은 성능을 낼 것입니다.


## TSDAE

[TSDAE(Transformer-based Denoising AutoEncoder)](https://huggingface.co/papers/2104.06979) 연구에서는 디노이징 오토인코더를 기반으로 하는 비지도 문장 임베딩 학습 방법을 제시합니다.

![](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/TSDAE.png)

입력 텍스트에 노이즈를 추가하는데, 이 경우 텍스트에 있는 단어의 약 60%를 삭제합니다. 인코더는 이 입력을 고정 크기의 문장 임베딩으로 매핑합니다. 그런 다음 디코더가 노이즈 없는 원래 텍스트를 다시 만들려고 시도합니다. 나중에 인코더를 문장 임베딩 방법으로 사용합니다.

자세한 내용과 학습 예제는 **[TSDAE](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/TSDAE/README.html)**를 참고하세요.

## SimCSE

Gao et al.은 [SimCSE: Simple Contrastive Learning of Sentence Embeddings](https://huggingface.co/papers/2104.08821)에서 같은 문장을 문장 임베딩 인코더에 두 번 통과시키는 방법을 제시합니다. 드롭아웃 때문에 문장은 벡터 공간에서 약간 다른 위치로 인코딩됩니다.

이 두 임베딩 사이의 거리는 최소화하고, 같은 배치에 있는 다른 문장들의 임베딩과의 거리는 최대화합니다.

![SimCSE working](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/SimCSE.png)

자세한 내용과 학습 예제는 **[SimCSE](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/SimCSE/README.html)**를 참고하세요.

## CT

Carlsson et al.은 [Semantic Re-Tuning With Contrastive Tension (CT)](https://openreview.net/pdf?id=Ov_sMNau-PF)에서 두 모델을 사용하는 비지도 방법을 제시합니다. 같은 문장을 Model1과 Model2에 전달하면 각 문장 임베딩의 내적 점수가 커야 합니다. 서로 다른 문장을 전달하면 문장 임베딩의 점수가 낮아야 합니다.

![CT working](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/CT.jpg)

자세한 내용과 학습 예제는 **[CT](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/CT/README.html)**를 참고하세요.

## CT(배치 내 네거티브 샘플링)

Carlsson et al.의 CT 방법은 두 모델에 문장 쌍을 제공합니다. 배치 내 네거티브 샘플링을 사용하면 이를 개선할 수 있습니다. Model1과 Model2가 모두 같은 문장 집합을 인코딩합니다. 인덱스가 일치하는 경우(즉, Model1(S_i)와 Model2(S_i))의 점수는 최대화하고, 인덱스가 다른 경우(즉, i != j인 Model1(S_i)와 Model2(S_j))의 점수는 최소화합니다.

자세한 내용과 학습 예제는 **[CT_In-Batch_Negatives](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/CT_In-Batch_Negatives/README.html)**를 참고하세요.

## 마스크드 언어 모델(MLM)

BERT는 마스크드 언어 모델(MLM)이 강력한 사전 학습 접근 방식임을 보여 주었습니다. 파인튜닝하기 전에 먼저 해당 도메인의 대규모 데이터세트로 MLM을 실행하는 것이 좋습니다. 자세한 내용과 학습 예제는 **[MLM](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/MLM/README.html)**을 참고하세요.

## GenQ

[BEIR: A Heterogeneous Benchmark for Zero-shot Evaluation of Information Retrieval Models](https://huggingface.co/papers/2104.08663) 논문에서는 주어진 단락에 대한 쿼리를 생성해 시맨틱 검색 방법을 학습하는 방법을 제시합니다. 이 방법은 [GPL: Generative Pseudo Labeling for Unsupervised Domain Adaptation of Dense Retrieval](https://huggingface.co/papers/2112.07577)에서 개선되었습니다.

모음의 모든 단락을 학습된 T5 모델에 통과시켜 사용자가 입력할 만한 쿼리를 생성합니다. 그런 다음 이 (쿼리, 단락) 쌍으로 SentenceTransformer 모델을 학습합니다.

![Query Generation](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/query-generation.png)

자세한 내용과 학습 예제는 **[GenQ](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/query_generation/README.html)**를 참고하세요. 다단계 학습 접근 방식을 사용하는 개선된 버전은 **[GPL](../domain_adaptation/README.md)**을 참고하세요.

## GPL

[GPL: Generative Pseudo Labeling for Unsupervised Domain Adaptation of Dense Retrieval](https://huggingface.co/papers/2112.07577)에서는 생성을 네거티브 마이닝 및 Cross-Encoder를 사용한 의사 레이블링과 결합한 GenQ의 개선된 버전을 보여 줍니다. 그 결과가 크게 향상됩니다. 자세한 내용은 **[도메인 적응](../domain_adaptation/README.md)**을 참고하세요.

![GPL Architecture](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/gpl_architecture.png)

## 성능 비교

[TSDAE](https://huggingface.co/papers/2104.06979) 논문에서는 문장 임베딩 작업에 대해, [GPL](https://huggingface.co/papers/2112.07577)에서는 시맨틱 검색 작업(쿼리가 주어지면 관련 단락 찾기)에 대해 접근 방식들을 비교합니다. 비지도 접근 방식은 문장 임베딩 작업에서는 받아들일 만한 성능을 달성하지만 시맨틱 검색 작업에서는 성능이 떨어집니다.
