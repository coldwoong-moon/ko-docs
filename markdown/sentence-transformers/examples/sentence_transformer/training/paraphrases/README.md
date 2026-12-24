<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/paraphrases/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 패러프레이즈 데이터

[Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation](https://huggingface.co/papers/2004.09813) 논문에서 저희는 패러프레이즈 데이터와 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)의 결합이 문장 임베딩 모델을 학습하는 강력한 조합임을 보였습니다. 이 손실 함수에 관한 자세한 내용은 [NLI > MultipleNegativesRankingLoss](../nli/README.md#multiplenegativesrankingloss)를 읽어 보세요.


[training.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/paraphrases/training.py) 스크립트는 [데이터세트 개요](../../../../docs/sentence_transformer/dataset_overview.md#pre-existing-datasets)의 다양한 데이터세트를 불러옵니다. 각 데이터세트에서 예를 샘플링해 배치를 구성합니다. 지금까지는 데이터세트 간에 예를 섞지 않습니다. 즉, 한 배치는 단일 데이터세트의 예로만 이루어집니다.

데이터세트의 크기가 서로 크게 다르므로, [`MultiDatasetBatchSamplers`](https://www.sbert.net/docs/package_reference/base/sampler.html#sentence_transformers.base.sampler.MultiDatasetBatchSamplers)를 통해 라운드 로빈 샘플링을 수행해 각 데이터세트에서 같은 수의 배치로 학습합니다.


## 사전 학습된 모델

이 패러프레이즈 데이터세트로 학습한 모든 모델을 보려면 [사전 학습된 모델](../../../../docs/sentence_transformer/pretrained_models.md)을 살펴보세요.

- [sentence-transformers/paraphrase-MiniLM-L12-v2](https://huggingface.co/sentence-transformers/paraphrase-MiniLM-L12-v2) - 다음 데이터세트로 학습: AllNLI, sentence-compression, SimpleWiki, altlex, msmarco-triplets, quora_duplicates, coco_captions,flickr30k_captions, yahoo_answers_title_question, S2ORC_citation_pairs, stackexchange_duplicate_questions, wiki-atomic-edits
- [sentence-transformers/paraphrase-distilroberta-base-v2](https://huggingface.co/sentence-transformers/paraphrase-distilroberta-base-v2) - 다음 데이터세트로 학습: AllNLI, sentence-compression, SimpleWiki, altlex, msmarco-triplets, quora_duplicates, coco_captions,flickr30k_captions, yahoo_answers_title_question, S2ORC_citation_pairs, stackexchange_duplicate_questions, wiki-atomic-edits
- [sentence-transformers/paraphrase-distilroberta-base-v1](https://huggingface.co/sentence-transformers/paraphrase-distilroberta-base-v1) - 다음 데이터세트로 학습: AllNLI, sentence-compression, SimpleWiki, altlex, quora_duplicates, wiki-atomic-edits, wiki-split
- [sentence-transformers/paraphrase-xlm-r-multilingual-v1](https://huggingface.co/sentence-transformers/paraphrase-xlm-r-multilingual-v1) - sentence-transformers/paraphrase-distilroberta-base-v1의 다국어 버전으로, 50개 이상 언어의 병렬 데이터로 학습했습니다. (교사: [sentence-transformers/paraphrase-distilroberta-base-v1](https://huggingface.co/sentence-transformers/paraphrase-distilroberta-base-v1), 학생: [FacebookAI/xlm-roberta-base](https://huggingface.co/FacebookAI/xlm-roberta-base))
