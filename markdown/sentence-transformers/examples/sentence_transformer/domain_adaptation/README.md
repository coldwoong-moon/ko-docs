<!-- 원문: https://www.sbert.net/examples/sentence_transformer/domain_adaptation/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 도메인 적응

**도메인 적응**의 목표는 레이블이 있는 학습 데이터 없이 텍스트 임베딩 모델을 특정 텍스트 도메인에 맞추는 것입니다.

도메인 적응은 아직 활발한 연구 분야이며 완벽한 해결책은 없습니다. 하지만 최근의 두 논문 [TSDAE](https://huggingface.co/papers/2104.06979)와 [GPL](https://huggingface.co/papers/2112.07577)에서 텍스트 임베딩 모델을 특정 도메인에 맞추는 여러 방법을 평가했습니다. 이 방법들의 개요는 제 [비지도 도메인 적응 강연](https://youtu.be/xbdLowiQTlk)에서 볼 수 있습니다.

## 도메인 적응과 비지도 학습 비교

[비지도 텍스트 임베딩 학습](../unsupervised_learning/README.md) 방법이 있기는 하지만 일반적으로 성능이 다소 나쁩니다. 도메인별 개념을 제대로 학습하지 못합니다.

훨씬 더 나은 접근 방식은 도메인 적응입니다. 이 방식에서는 특정 도메인의 레이블이 없는 말뭉치와 기존의 레이블이 있는 말뭉치를 함께 사용합니다. 레이블이 있는 적합한 학습 데이터세트는 여기에서 많이 찾을 수 있습니다. [임베딩 모델 데이터세트 컬렉션](https://huggingface.co/collections/sentence-transformers/embedding-model-datasets-6644d7a3673a511914aa7552)

## 적응형 사전 학습

적응형 사전 학습을 사용할 때는 먼저 [마스크드 언어 모델링](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/MLM/README.html)이나 [TSDAE](https://www.sbert.net/examples/sentence_transformer/unsupervised_learning/TSDAE/README.html) 등을 사용해 대상 말뭉치로 사전 학습한 다음, 기존 학습 데이터세트([임베딩 모델 데이터세트 컬렉션](https://huggingface.co/collections/sentence-transformers/embedding-model-datasets-6644d7a3673a511914aa7552) 참고)로 파인튜닝합니다.

<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/adaptive_pre-training.png" alt="Adaptive Pre-Training" width="550"/>

[TSDAE](https://huggingface.co/papers/2104.06979) 논문에서는 도메인별 문장 임베딩 작업 4개에서 여러 도메인 적응 방법을 평가했습니다.

| 접근 방식 | AskUbuntu | CQADupStack | Twitter | SciDocs | 평균 |
| --- | :---: | :---: | :---: | :---: | :---: |
| 제로샷 모델 | 54.5 | 12.9 | 72.2 | 69.4 | 52.3 |
| TSDAE | 59.4 | **14.4** | **74.5** | **77.6** | **56.5** |
| MLM | **60.6** | 14.3 | 71.8 | 76.9 | 55.9 |
| CT | 56.4 | 13.4 | 72.4 | 69.7 | 53.0 |
| SimCSE | 56.2 | 13.1 | 71.4 | 68.9 | 52.4 |

보시다시피 먼저 특정 말뭉치로 사전 학습한 다음 제공된 레이블이 있는 학습 데이터로 파인튜닝하면 성능이 최대 8점 향상될 수 있습니다.

[GPL](https://huggingface.co/papers/2112.07577)에서는 이 방법들을 시맨틱 검색, 즉 짧은 쿼리가 주어지면 관련 단락을 찾는 작업에서 평가합니다. 여기서는 성능이 최대 10점 향상될 수 있습니다.

| 접근 방식 | FiQA | SciFact | BioASQ | TREC-COVID | CQADupStack | Robust04 | 평균 |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 제로샷 모델 | 26.7 | 57.1 | 52.9 | 66.1 | 29.6 | 39.0 | 45.2 |
| TSDAE | 29.3 | **62.8** | **55.5** | **76.1** | **31.8** | **39.4** | **49.2** |
| MLM | **30.2** | 60.0 | 51.3 | 69.5 | 30.4 | 38.8 | 46.7 |
| ICT | 27.0 | 58.3 | 55.3 | 69.7 | 31.3 | 37.4 | 46.5 |
| SimCSE | 26.7 | 55.0 | 53.2 | 68.3 | 29.0 | 37.9 | 45.0 |
| CD | 27.0 | 62.7 | 47.7 | 65.4 | 30.6 | 34.5 | 44.7 |
| CT | 28.3 | 55.6 | 49.9 | 63.8 | 30.5 | 35.9 | 44.0 |

**적응형 사전 학습의 큰 단점**은 먼저 말뭉치로 사전 학습을 실행한 다음 레이블이 있는 학습 데이터세트로 지도 학습을 해야 하므로 계산 오버헤드가 크다는 것입니다. 레이블이 있는 학습 데이터세트는 상당히 클 수 있습니다(예를 들어 `all-*-v1` 모델들은 10억 개가 넘는 학습 쌍으로 학습했습니다).

## GPL: 생성형 의사 레이블링

[GPL](https://huggingface.co/papers/2112.07577)은 앞에서 언급한 문제를 극복합니다. 파인튜닝된 모델 위에 적용할 수 있기 때문입니다. 따라서 [사전 학습된 모델](../../../docs/sentence_transformer/pretrained_models.md) 중 하나를 사용해 특정 도메인에 맞출 수 있습니다.

<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/gpl_overview.png" alt="GPL_Overview" width="750"/>

오래 학습할수록 모델이 좋아집니다. 실험에서는 V100 GPU에서 약 1일 동안 모델을 학습했습니다. GPL은 적응형 사전 학습과 결합할 수 있으며, 그러면 성능이 한층 더 높아질 수 있습니다.

![GPL_Steps](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/gpl_steps.png)

### GPL 단계

GPL은 세 단계로 동작합니다.

<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/gpl_architecture.png" alt="GPL Architecture" width="750"/>

- **쿼리 생성**: 도메인의 주어진 텍스트에 대해 먼저 T5 모델을 사용해 가능한 쿼리를 생성합니다. 예를 들어 텍스트가 *"Python is a high-level general-purpose programming language"*이면 모델은 *"What is Python"* 같은 쿼리를 생성할 수 있습니다. [doc2query-hub](https://huggingface.co/doc2query)에서 다양한 쿼리 생성기를 찾을 수 있습니다.
- **네거티브 마이닝**: 다음으로 생성된 쿼리 *"What is Python"*에 대해 말뭉치에서 네거티브 단락, 즉 쿼리와 유사하지만 사용자가 관련 있다고 여기지 않을 단락을 마이닝합니다. 이런 네거티브 단락의 예로는 *"Java is a high-level, class-based, object-oriented programming language."*가 있습니다. 이 마이닝에는 밀집 검색을 사용합니다. 즉, 기존 텍스트 임베딩 모델 중 하나를 사용해 주어진 쿼리와 관련된 단락을 검색합니다.
- **의사 레이블링**: 네거티브 마이닝 단계에서 실제로 쿼리와 관련 있는 단락(예: *"What is Python"*에 대한 또 다른 정의)을 검색할 수도 있습니다. 이 문제를 극복하기 위해 [Cross-Encoder](../../cross_encoder/applications/README.md)로 모든 (쿼리, 단락) 쌍의 점수를 계산합니다.
- **학습**: 트리플렛 *(생성된 쿼리, 포지티브 단락, 마이닝한 네거티브 단락)*과 *(쿼리, 포지티브)* 및 *(쿼리, 네거티브)*의 Cross-Encoder 점수가 준비되면 [MarginMSELoss](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#marginmseloss)를 사용해 텍스트 임베딩 모델 학습을 시작할 수 있습니다.

**의사 레이블링** 단계는 매우 중요하며, 단락을 단순히 포지티브(1) 또는 네거티브(0)로 취급하던 이전 방법 QGen보다 성능이 높아지는 이유입니다. 다음 그림에서 볼 수 있듯이, 생성된 쿼리(*"what is futures contract"*)에 대해 네거티브 마이닝 단계는 생성된 쿼리와 부분적으로 또는 매우 관련 있는 단락을 검색합니다. MarginMSELoss와 Cross-Encoder를 사용하면 이런 단락을 식별하고, 이 단락들도 주어진 쿼리와 관련이 있음을 텍스트 임베딩 모델에 가르칠 수 있습니다.

![GPL Architecture](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/gpl_negatives.jpg)

다음 표는 적응형 사전 학습(MLM과 TSDAE)과 비교한 GPL의 개요입니다. 앞에서 언급했듯이 GPL은 적응형 사전 학습과 결합할 수 있습니다.

| 접근 방식 | FiQA | SciFact | BioASQ | TREC-COVID | CQADupStack | Robust04 | 평균 |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 제로샷 모델 | 26.7 | 57.1 | 52.9 | 66.1 | 29.6 | 39.0 | 45.2 |
| TSDAE + GPL | **33.3** | **67.3** | **62.8** | 74.0 | **35.1** | **42.1** | **52.4** |
| GPL | 33.1 | 65.2 | 61.6 | 71.7 | 34.4 | **42.1** | 51.4 |
| TSDAE | 29.3 | 62.8 | 55.5 | **76.1** | 31.8 | 39.4 | 49.2 |
| MLM | 30.2 | 60.0 | 51.3 | 69.5 | 30.4 | 38.8 | 46.7 |

### GPL 코드

GPL 코드는 여기에서 찾을 수 있습니다. [https://github.com/UKPLab/gpl](https://github.com/UKPLab/gpl)

코드를 간단히 사용할 수 있게 만들었으므로, 말뭉치만 전달하면 나머지는 모두 학습 코드가 처리합니다.

### 인용

이 자료가 도움이 되었다면 저희 논문을 인용해 주세요.

[TSDAE: Using Transformer-based Sequential Denoising Auto-Encoderfor Unsupervised Sentence Embedding Learning](https://huggingface.co/papers/2104.06979)

```bibtex
@inproceedings{wang-2021-TSDAE,
    title = "TSDAE: Using Transformer-based Sequential Denoising Auto-Encoderfor Unsupervised Sentence Embedding Learning",
    author = "Wang, Kexin and Reimers, Nils and Gurevych, Iryna", 
    booktitle = "Findings of the Association for Computational Linguistics: EMNLP 2021",
    month = nov,
    year = "2021",
    address = "Punta Cana, Dominican Republic",
    publisher = "Association for Computational Linguistics",
    pages = "671--688",
    url = "https://arxiv.org/abs/2104.06979",
}
```

[GPL: Generative Pseudo Labeling for Unsupervised Domain Adaptation of Dense Retrieval](https://huggingface.co/papers/2112.07577):

```bibtex
@inproceedings{wang-2021-GPL,
    title = "GPL: Generative Pseudo Labeling for Unsupervised Domain Adaptation of Dense Retrieval",
    author = "Wang, Kexin and Thakur, Nandan and Reimers, Nils and Gurevych, Iryna", 
    journal= "arXiv preprint arXiv:2112.07577",
    month = "12",
    year = "2021",
    url = "https://arxiv.org/abs/2112.07577",
}
```
