<!-- 원문: https://github.com/FlagOpen/FlagEmbedding/blob/master/README.md | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

<a href="https://flagopen.baai.ac.cn/"></a>

# ⚡️BGE: 검색과 RAG를 위한 원스톱 검색 툴킷

bge_logo

<p align="center">
    <a href="https://huggingface.co/collections/BAAI/bge-66797a74476eb1f085c7446d">
        <img alt="Build" src="https://img.shields.io/badge/BGE_series-🤗-yellow">
    </a>
    <a href="https://github.com/FlagOpen/FlagEmbedding">
            <img alt="Build" src="https://img.shields.io/badge/Contribution-Welcome-blue">
    </a>
    <a href="https://github.com/FlagOpen/FlagEmbedding/blob/master/LICENSE">
        <img alt="License" src="https://img.shields.io/badge/LICENSE-MIT-green">
    </a>
    <a href="https://huggingface.co/C-MTEB">
        <img alt="Build" src="https://img.shields.io/badge/C_MTEB-🤗-yellow">
    </a>
    <a href="https://github.com/FlagOpen/FlagEmbedding/tree/master/research/baai_general_embedding">
        <img alt="Build" src="https://img.shields.io/badge/FlagEmbedding-1.3.0-red">
    </a>
</p>
<h4 align="center">
    <p>
        <a href="#news">소식</a> |
        <a href="#installation">설치</a> |
        <a href="#quick-start">빠른 시작</a> |
        <a href="#community">커뮤니티</a> |
        <a href="research/index.md">프로젝트</a> |
        <a href="#model-list">모델 목록</a> |
        <a href="#contributors">기여자</a> |
        <a href="#citation">인용</a> |
        <a href="#license">라이선스</a> 
    <p>
</h4>


[영어](#) | [중국어](https://github.com/FlagOpen/FlagEmbedding/blob/master/README_zh.md)


## 소식

- 2025년 3월 6일: 🔥🔥 **BGE-VL**([HF 저장소](https://huggingface.co/collections/BAAI/megapairs-67c6bbe49c15a9e7a7c69d92))을 소개합니다. 모든 시각 검색 응용(텍스트에서 이미지, 이미지에서 텍스트, 이미지와 프롬프트에서 이미지, 텍스트에서 이미지와 텍스트 등 전부 포함)을 지원하는 최고 수준의 멀티모달 임베딩 모델입니다. MIT 라이선스로 공개되어 학술 용도와 상업 용도 모두 완전히 무료입니다. BGE-VL을 뒷받침하는 대규모 합성 데이터세트 **MegaPairs**([저장소](https://github.com/VectorSpaceLab/MegaPairs), [논문](https://arxiv.org/abs/2412.14475))도 함께 공개합니다!
- 2024년 12월 5일: 📖 BGE 정보와 자료를 한곳에 모은 [BGE 문서](https://www.bge-model.com)를 만들었습니다!
- 2024년 10월 29일: 🌏 BGE 위챗 그룹을 만들었습니다. [QR 코드](imgs/BGE_WeChat_Group.png)를 스캔해 그룹 채팅에 참여하세요! 업데이트와 새 릴리스 소식을 가장 먼저 받고 싶거나 질문, 아이디어가 있다면 지금 참여하세요!
    

- 2024년 10월 22일: 또 하나의 흥미로운 모델 [OmniGen](https://github.com/VectorSpaceLab/OmniGen)을 공개합니다. 다양한 작업을 지원하는 통합 이미지 생성 모델입니다. OmniGen은 ControlNet, IP-Adapter 같은 추가 플러그인이나 자세 검출, 얼굴 검출 같은 보조 모델 없이도 복잡한 이미지 생성 작업을 수행할 수 있습니다.
- 2024년 9월 10일: 기억에서 영감을 얻은 지식 발견을 바탕으로 RAG 2.0을 향해 한 걸음 나아간 **MemoRAG**를 소개합니다(저장소: https://github.com/qhjqhj00/MemoRAG, 논문: https://arxiv.org/pdf/2409.05591v1).
- 2024년 9월 2일: [튜토리얼](Tutorials.md) 관리를 시작합니다. 내용을 활발히 갱신하고 보강할 예정이니 기대해 주세요! 📚
- 2024년 7월 26일: 새 임베딩 모델 [bge-en-icl](https://huggingface.co/BAAI/bge-en-icl)을 공개합니다. 인컨텍스트 학습 능력을 갖춘 임베딩 모델로, 작업과 관련된 쿼리-응답 예시를 제공하면 의미가 더 풍부한 쿼리를 인코딩할 수 있어 임베딩의 의미 표현 능력이 한층 향상됩니다.
- 2024년 7월 26일: 새 임베딩 모델 [bge-multilingual-gemma2](https://huggingface.co/BAAI/bge-multilingual-gemma2)를 공개합니다. gemma-2-9b 기반 다국어 임베딩 모델로, 여러 언어와 다양한 하위 작업을 지원하며 다국어 벤치마크(MIRACL, MTEB-fr, MTEB-pl)에서 새로운 SOTA를 달성했습니다.
- 2024년 7월 26일: 새 경량 리랭커 [bge-reranker-v2.5-gemma2-lightweight](https://huggingface.co/BAAI/bge-reranker-v2.5-gemma2-lightweight)를 공개합니다. gemma-2-9b 기반 경량 리랭커로, 토큰 압축과 계층별 경량화 연산을 지원하며 자원을 크게 절약하면서도 좋은 성능을 유지합니다. 🔥

??? note "더 보기"

    - 2024년 6월 7일: 긴 영상 이해를 위해 특별히 설계한 최초의 종합 벤치마크인 새 벤치마크 [MLVU](https://github.com/JUNJIE99/MLVU)를 공개합니다. MLVU는 폭넓은 영상 길이, 다양한 영상 출처, 장편 영상 이해에 맞춘 고유한 평가 작업을 갖추고 있습니다. 🔥
    - 2024년 5월 21일: Jina AI, Zilliz, HuggingFace를 비롯한 파트너와 함께 새 벤치마크 [AIR-Bench](https://github.com/AIR-Bench/AIR-Bench)를 공개합니다. AIR-Bench는 신경망 IR과 RAG에 대한 공정한 분포 외 평가에 초점을 맞춥니다. 다양한 도메인과 언어별로 벤치마크용 합성 데이터를 생성합니다. 고정되어 있지 않으며 정기적으로 갱신됩니다. [리더보드](https://huggingface.co/spaces/AIR-Bench/leaderboard) 🔥
    - 2024년 4월 30일: 합성한 소량의 긴 컨텍스트 데이터로 QLoRA 학습을 하여 Llama-3-8B-Instruct의 컨텍스트 길이를 8K에서 80K로 늘린 [Llama-3-8B-Instruct-80K-QLoRA](https://huggingface.co/namespace-Pt/Llama-3-8B-Instruct-80K-QLoRA)를 공개합니다. 이 모델은 여러 긴 컨텍스트 벤치마크에서 뛰어난 성능을 보입니다. [코드](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/Long_LLM/longllm_qlora) 🔥
    - 2024년 3월 18일: 강력한 M3와 LLM(GEMMA와 MiniCPM, 사실 그렇게 크지는 않습니다 😃)을 백본으로 하는 새 [리랭커](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/llm_reranker)를 공개합니다. 다국어 처리와 더 큰 입력을 지원하며 BEIR, C-MTEB/Retrieval, MIRACL, LlamaIndex Evaluation에서 순위 성능이 크게 향상되었습니다. 🔥
    - 2024년 3월 18일: BGE에 시각 기능을 더한 [Visualized-BGE](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/visual_bge)를 공개합니다. Visualized-BGE로 이미지와 텍스트가 섞인 데이터의 임베딩을 생성할 수 있습니다. 🔥
    - 2024년 1월 30일: BGE 모델 시리즈의 새 식구 **BGE-M3**를 공개합니다! M3는 **M**ulti-linguality(다국어, 100개 이상의 언어), **M**ulti-granularities(다중 세분성, 최대 입력 길이 8192), **M**ulti-Functionality(다기능, 밀집, 어휘, 다중 벡터/colbert 검색의 통합)를 뜻합니다.
        세 가지 검색 방식을 모두 지원하는 최초의 임베딩 모델이며, 다국어(MIRACL)와 교차 언어(MKQA) 벤치마크에서 새로운 SOTA를 달성했습니다.
        [기술 보고서](https://arxiv.org/pdf/2402.03216.pdf)와 [코드](research/BGE_M3.md). 🔥
    - 2024년 1월 9일: LLM의 컨텍스트 길이를 늘리는 효과적이고 효율적이며 호환성이 좋고 (학습) 비용이 낮은 방법인 [Activation-Beacon](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/Long_LLM/activation_beacon)을 공개합니다. [기술 보고서](https://arxiv.org/abs/2401.03462)
    - 2023년 12월 24일: LLaMA-7B 기반 밀집 검색기 **LLaRA**를 공개합니다. MS MARCO와 BEIR에서 최고 수준의 성능을 보입니다. 모델과 코드를 오픈 소스로 공개할 예정이니 기대해 주세요. [기술 보고서](https://arxiv.org/abs/2312.15503)와 [코드](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/LLARA)
    - 2023년 11월 23일: 여러 언어 모델을 병합해 파인튜닝 중에도 일반 능력을 유지하는 방법인 [LM-Cocktail](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/LM_Cocktail)을 공개합니다. [기술 보고서](https://arxiv.org/abs/2311.13534)
    - 2023년 10월 12일: LLM의 다양한 검색 증강 요구를 지원하는 통합 임베딩 모델 [LLM-Embedder](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/llm_embedder)를 공개합니다. [기술 보고서](https://arxiv.org/pdf/2310.07554.pdf)
    - 2023년 9월 15일: BGE의 [기술 보고서](https://arxiv.org/pdf/2309.07597.pdf)를 공개했습니다.
    - 2023년 9월 15일: BGE의 [대규모 학습 데이터](https://data.baai.ac.cn/details/BAAI-MTP)를 공개했습니다.
    - 2023년 9월 12일: 새 모델:
        - **새 리랭커 모델**: 임베딩 모델보다 강력한 크로스 인코더 모델 `BAAI/bge-reranker-base`와 `BAAI/bge-reranker-large`를 공개합니다. 임베딩 모델이 반환한 상위 k개 문서를 재순위화하는 데 이 모델을 사용하거나 파인튜닝하기를 권장합니다.
        - **임베딩 모델 갱신**: 유사도 분포 문제를 완화하고 지시문 없이도 검색 능력을 높인 `bge-*-v1.5` 임베딩 모델을 공개합니다.
    - 2023년 9월 7일: [파인튜닝 코드](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/baai_general_embedding) 갱신: 어려운 네거티브를 마이닝하는 스크립트를 추가하고 파인튜닝 중 지시문 추가를 지원합니다.
    - 2023년 8월 9일: BGE 모델이 **Langchain**에 통합되어 [이렇게](#using-langchain) 사용할 수 있습니다. C-MTEB **리더보드**를 [이용할 수 있습니다](https://huggingface.co/spaces/mteb/leaderboard).
    - 2023년 8월 5일: base 규모와 small 규모 모델을 공개합니다. **같은 크기의 모델 중 최고 성능입니다 🤗**
    - 2023년 8월 2일: `bge-large-*`(BAAI General Embedding의 약자) 모델을 공개합니다. **MTEB와 C-MTEB 벤치마크 1위입니다!** 🎉 🎉
    - 2023년 8월 1일: 31개 테스트 데이터세트로 이루어진 [중국어 대규모 텍스트 임베딩 벤치마크](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/C_MTEB)(**C-MTEB**)를 공개합니다.


BGE(BAAI General Embedding)는 검색 증강 LLM에 초점을 맞추며, 현재 다음 프로젝트로 구성됩니다.

![projects](../../flagembedding/imgs/projects.png.webp)

- **추론**: [임베더](examples/inference/embedder.md), [리랭커](examples/inference/reranker.md)
- **파인튜닝**: [임베더](examples/finetune/embedder.md), [리랭커](examples/finetune/reranker.md)
- **[평가](examples/evaluation.md)**
- **[데이터세트](dataset.md)**
- **[튜토리얼](Tutorials.md)**
- **[연구](research/index.md)**


## 설치

### pip 사용
모델을 파인튜닝하지 않는다면 finetune 의존성 없이 패키지를 설치할 수 있습니다.

```
pip install -U FlagEmbedding
```
모델을 파인튜닝하려면 finetune 의존성과 함께 패키지를 설치할 수 있습니다.

```
pip install -U FlagEmbedding[finetune]
```

### 소스에서 설치

저장소를 복제하고 설치합니다.

```
git clone https://github.com/FlagOpen/FlagEmbedding.git
cd FlagEmbedding
# If you do not need to finetune the models, you can install the package without the finetune dependency:
pip install  .
# If you want to finetune the models, install the package with the finetune dependency:
# pip install  .[finetune]
```
개발용으로 편집 가능 모드로 설치하려면 다음과 같이 합니다.

```
# If you do not need to finetune the models, you can install the package without the finetune dependency:
pip install -e .
# If you want to finetune the models, install the package with the finetune dependency:
# pip install -e .[finetune]
```

## 빠른 시작
먼저 BGE 임베딩 모델 하나를 불러옵니다.

```
from FlagEmbedding import FlagAutoModel

model = FlagAutoModel.from_finetuned('BAAI/bge-base-en-v1.5',
                                      query_instruction_for_retrieval="Represent this sentence for searching relevant passages:",
                                      use_fp16=True)
```
그런 다음 모델에 문장을 넣어 임베딩을 얻습니다.

```
sentences_1 = ["I love NLP", "I love machine learning"]
sentences_2 = ["I love BGE", "I love text retrieval"]
embeddings_1 = model.encode(sentences_1)
embeddings_2 = model.encode(sentences_2)
```
임베딩을 얻으면 내적으로 유사도를 계산할 수 있습니다.

```
similarity = embeddings_1 @ embeddings_2.T
print(similarity)
```

자세한 내용은 [임베더 추론](examples/inference/embedder.md), [리랭커 추론](examples/inference/reranker.md), [임베더 파인튜닝](examples/finetune/embedder.md), [리랭커 파인튜닝](examples/finetune/reranker.md), [평가](examples/evaluation.md)를 참고하세요.

관련 개념이 익숙하지 않다면 [튜토리얼](Tutorials.md)을 확인하세요. 거기에 없는 내용이라면 알려 주세요.

BGE와 관련된 더 흥미로운 주제는 [연구](research/index.md)를 살펴보세요.

## 커뮤니티

BGE와 FlagEmbedding 커뮤니티를 활발히 관리하고 있습니다. 제안이나 아이디어가 있으면 알려 주세요!

현재 [튜토리얼](Tutorials.md)을 갱신하고 있으며, 텍스트 검색과 RAG를 처음 접하는 사람을 위한 포괄적이고 상세한 튜토리얼을 만드는 것이 목표입니다. 기대해 주세요!

앞으로 몇 주 안에 다음 내용을 공개할 예정입니다.

- 평가
- BGE-EN-ICL

??? note "전체 튜토리얼 로드맵"

    <img src="../../flagembedding/Tutorials/tutorial_map.png.webp"/>


## 모델 목록

`bge`는 `BAAI general embedding`의 약자입니다.

| 모델 | 언어 | 설명 | 검색용 쿼리 지시문 |
|:---|:---:|:---:|:---:|
| [BAAI/bge-en-icl](https://huggingface.co/BAAI/bge-en-icl) | 영어 | 인컨텍스트 학습 능력을 갖춘 LLM 기반 임베딩 모델로, 퓨샷 예시를 바탕으로 모델의 잠재력을 최대한 활용할 수 있습니다 | 주어진 작업에 맞게 지시문과 퓨샷 예시를 자유롭게 제공합니다. |
| [BAAI/bge-multilingual-gemma2](https://huggingface.co/BAAI/bge-multilingual-gemma2) | 다국어 | 다양한 언어와 작업으로 학습한 LLM 기반 다국어 임베딩 모델입니다. | 주어진 작업에 맞는 지시문을 제공합니다. |
| [BAAI/bge-m3](https://huggingface.co/BAAI/bge-m3) | 다국어 | 다기능(밀집 검색, 희소 검색, 다중 벡터(colbert)), 다국어, 다중 세분성(8192 토큰) | |
| [LM-Cocktail](https://huggingface.co/Shitao) | 영어 | LM-Cocktail의 결과를 재현하는 데 사용할 수 있는 파인튜닝 모델(Llama와 BGE) | |
| [BAAI/llm-embedder](https://huggingface.co/BAAI/llm-embedder) | 영어 | LLM의 다양한 검색 증강 요구를 지원하는 통합 임베딩 모델 | See [README](https://github.com/FlagOpen/FlagEmbedding/tree/master/research/llm_embedder) |
| [BAAI/bge-reranker-v2-m3](https://huggingface.co/BAAI/bge-reranker-v2-m3) | 다국어 | 경량 크로스 인코더 모델로, 뛰어난 다국어 능력을 갖추고 있으며 배포하기 쉽고 추론이 빠릅니다. | |
| [BAAI/bge-reranker-v2-gemma](https://huggingface.co/BAAI/bge-reranker-v2-gemma) | 다국어 | 다국어 환경에 적합한 크로스 인코더 모델로, 영어와 다국어 능력 모두에서 좋은 성능을 냅니다. | |
| [BAAI/bge-reranker-v2-minicpm-layerwise](https://huggingface.co/BAAI/bge-reranker-v2-minicpm-layerwise) | 다국어 | 다국어 환경에 적합한 크로스 인코더 모델로, 영어와 중국어 모두에서 좋은 성능을 내며 출력에 쓸 계층을 자유롭게 선택할 수 있어 추론을 가속하기 쉽습니다. | |
| [BAAI/bge-reranker-v2.5-gemma2-lightweight](https://huggingface.co/BAAI/bge-reranker-v2.5-gemma2-lightweight) | 다국어 | 다국어 환경에 적합한 크로스 인코더 모델로, 영어와 중국어 모두에서 좋은 성능을 내며 출력에 쓸 계층, 압축 비율, 압축 계층을 자유롭게 선택할 수 있어 추론을 가속하기 쉽습니다. | |
| [BAAI/bge-reranker-large](https://huggingface.co/BAAI/bge-reranker-large) | 중국어와 영어 | 더 정확하지만 효율은 낮은 크로스 인코더 모델 | |
| [BAAI/bge-reranker-base](https://huggingface.co/BAAI/bge-reranker-base) | 중국어와 영어 | 더 정확하지만 효율은 낮은 크로스 인코더 모델 | |
| [BAAI/bge-large-en-v1.5](https://huggingface.co/BAAI/bge-large-en-v1.5) | 영어 | 유사도 분포가 더 합리적인 버전 1.5 | `Represent this sentence for searching relevant passages: ` |
| [BAAI/bge-base-en-v1.5](https://huggingface.co/BAAI/bge-base-en-v1.5) | 영어 | 유사도 분포가 더 합리적인 버전 1.5 | `Represent this sentence for searching relevant passages: ` |
| [BAAI/bge-small-en-v1.5](https://huggingface.co/BAAI/bge-small-en-v1.5) | 영어 | 유사도 분포가 더 합리적인 버전 1.5 | `Represent this sentence for searching relevant passages: ` |
| [BAAI/bge-large-zh-v1.5](https://huggingface.co/BAAI/bge-large-zh-v1.5) | 중국어 | 유사도 분포가 더 합리적인 버전 1.5 | `为这个句子生成表示以用于检索相关文章：` |
| [BAAI/bge-base-zh-v1.5](https://huggingface.co/BAAI/bge-base-zh-v1.5) | 중국어 | 유사도 분포가 더 합리적인 버전 1.5 | `为这个句子生成表示以用于检索相关文章：` |
| [BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5) | 중국어 | 유사도 분포가 더 합리적인 버전 1.5 | `为这个句子生成表示以用于检索相关文章：` |
| [BAAI/bge-large-en](https://huggingface.co/BAAI/bge-large-en) | 영어 | 텍스트를 벡터로 매핑하는 임베딩 모델 | `Represent this sentence for searching relevant passages: ` |
| [BAAI/bge-base-en](https://huggingface.co/BAAI/bge-base-en) | 영어 | base 규모이지만 능력은 다음과 비슷한 모델: `bge-large-en` | `Represent this sentence for searching relevant passages: ` |
| [BAAI/bge-small-en](https://huggingface.co/BAAI/bge-small-en) | 영어 | small 규모이지만 경쟁력 있는 성능을 내는 모델 | `Represent this sentence for searching relevant passages: ` |
| [BAAI/bge-large-zh](https://huggingface.co/BAAI/bge-large-zh) | 중국어 | 텍스트를 벡터로 매핑하는 임베딩 모델 | `为这个句子生成表示以用于检索相关文章：` |
| [BAAI/bge-base-zh](https://huggingface.co/BAAI/bge-base-zh) | 중국어 | base 규모이지만 능력은 다음과 비슷한 모델: `bge-large-zh` | `为这个句子生成表示以用于检索相关文章：` |
| [BAAI/bge-small-zh](https://huggingface.co/BAAI/bge-small-zh) | 중국어 | small 규모이지만 경쟁력 있는 성능을 내는 모델 | `为这个句子生成表示以用于检索相关文章：` |


### 기여자
노력해 주신 모든 기여자께 감사드리며, 새로운 분들의 참여를 진심으로 환영합니다!

<a href="https://github.com/FlagOpen/FlagEmbedding/graphs/contributors">
  
</a>


## 인용

이 저장소가 유용했다면 스타 ⭐와 인용을 부탁드립니다.

```
@misc{bge_m3,
  title={BGE M3-Embedding: Multi-Lingual, Multi-Functionality, Multi-Granularity Text Embeddings Through Self-Knowledge Distillation},
  author={Chen, Jianlv and Xiao, Shitao and Zhang, Peitian and Luo, Kun and Lian, Defu and Liu, Zheng},
  year={2023},
  eprint={2309.07597},
  archivePrefix={arXiv},
  primaryClass={cs.CL}
}

@misc{cocktail,
      title={LM-Cocktail: Resilient Tuning of Language Models via Model Merging}, 
      author={Shitao Xiao and Zheng Liu and Peitian Zhang and Xingrun Xing},
      year={2023},
      eprint={2311.13534},
      archivePrefix={arXiv},
      primaryClass={cs.CL}
}

@misc{llm_embedder,
      title={Retrieve Anything To Augment Large Language Models}, 
      author={Peitian Zhang and Shitao Xiao and Zheng Liu and Zhicheng Dou and Jian-Yun Nie},
      year={2023},
      eprint={2310.07554},
      archivePrefix={arXiv},
      primaryClass={cs.IR}
}

@misc{bge_embedding,
      title={C-Pack: Packaged Resources To Advance General Chinese Embedding}, 
      author={Shitao Xiao and Zheng Liu and Peitian Zhang and Niklas Muennighoff},
      year={2023},
      eprint={2309.07597},
      archivePrefix={arXiv},
      primaryClass={cs.CL}
}
```

## 라이선스
FlagEmbedding은 [MIT License](https://github.com/FlagOpen/FlagEmbedding/blob/master/LICENSE)로 배포됩니다.

<p align="center">
  <sub>이 연구는 National Science and Technology Major Project(No. 2022ZD0116300)의 지원을 받았습니다.</sub>
</p>
