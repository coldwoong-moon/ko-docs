<!-- 원문: https://github.com/FlagOpen/FlagEmbedding/blob/master/examples/evaluation/README.md | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가

모델을 파인튜닝한 뒤에는 성능을 평가하는 일이 꼭 필요합니다. 이 과정을 돕기 위해 여러 데이터세트에서 모델을 평가하는 스크립트를 제공합니다. 데이터세트에는 [**MTEB**](https://github.com/embeddings-benchmark/mteb), [**BEIR**](https://github.com/beir-cellar/beir), [**MSMARCO**](https://microsoft.github.io/msmarco/), [**MIRACL**](https://github.com/project-miracl/miracl), [**MLDR**](https://huggingface.co/datasets/Shitao/MLDR), [**MKQA**](https://github.com/apple/ml-mkqa), [**AIR-Bench**](https://github.com/AIR-Bench/AIR-Bench), [**BRIGHT**](https://brightbenchmark.github.io/)와 **사용자 정의 데이터세트**가 포함됩니다.

특정 데이터세트로 모델을 평가하려면 각 데이터세트 전용 폴더에서 해당 bash 스크립트를 찾으면 됩니다. 이 스크립트에는 평가 과정을 실행하는 데 필요한 명령과 설정이 들어 있습니다.

이 문서는 평가 과정을 개괄하고 각 데이터세트를 간단히 소개합니다.

이 절에서는 먼저 모든 데이터세트에 공통으로 쓰는 인수를 소개한 다음, 데이터세트별로 쓰는 특정 인수를 더 자세히 설명합니다.

- [1. 소개](#1-Introduction)
    - [(1) EvalArgs](#1-evalargs)
    - [(2) ModelArgs](#2-modelargs)
- [2. 사용법](#2-Usage)
    - [요구 사항](#requirements)
    - [(1) MTEB](#1-mteb)
    - [(2) BEIR](#2-beir)
    - [(3) MSMARCO](#3-msmarco)
    - [(4) MIRACL](#4-miracl)
    - [(5) MLDR](#5-mldr)
    - [(6) MKQA](#6-mkqa)
    - [(7) AIR-Bench](#7-air-bench)
    - [(8) BRIGHT](#8-bright)
    - [(9) 사용자 정의 데이터세트](#9-custom-dataset)

## 소개

### 1. EvalArgs

**평가 설정 인수:**

- **`eval_name`**: 평가 작업의 이름(예: msmarco, beir, miracl).

- **`dataset_dir`**: 데이터세트 디렉터리의 경로. 다음 중 하나입니다.
    1. 자신의 데이터세트로 평가를 수행할 로컬 경로(존재해야 함). 다음을 포함해야 합니다.
        - `corpus.jsonl`
        - `<split>_queries.jsonl`
        - `<split>_qrels.jsonl`
    2. API로 내려받은 데이터세트를 저장할 경로. 캐시 디렉터리를 사용하려면 `None`을 지정합니다.

- **`force_redownload`**: `True`로 설정하면 데이터세트를 강제로 다시 내려받습니다. 기본값은 `False`입니다.

- **`dataset_names`**: 평가할 데이터세트 이름의 리스트. `None`이면 사용 가능한 모든 데이터세트를 평가합니다. 데이터세트 이름(BEIR 등) 또는 언어(MIRACL 등)일 수 있습니다.

- **`splits`**: 평가할 데이터세트 분할. 기본값은 `test`입니다.

- **`corpus_embd_save_dir`**: 말뭉치 임베딩을 저장할 디렉터리. `None`이면 임베딩을 저장하지 않습니다.

- **`output_dir`**: 평가 결과를 저장할 디렉터리.

- **`search_top_k`**: 초기 검색의 상위 K개 결과. 기본값은 `1000`입니다.

- **`rerank_top_k`**: 재순위화의 상위 K개 결과. 기본값은 `100`입니다.

- **`cache_path`**: 데이터세트의 캐시 디렉터리. 기본값은 `None`입니다.

- **`token`**: HF의 비공개 데이터(데이터세트/모델)에 접근할 때 사용할 토큰. 기본값은 `None`이며, 이때 환경 변수 `HF_TOKEN`을 사용합니다.

- **`overwrite`**: `True`로 설정하면 기존 평가 결과를 덮어씁니다. 기본값은 `False`입니다.

- **`ignore_identical_ids`**: `True`로 설정하면 검색 결과에서 같은 ID를 무시합니다. 기본값은 `False`입니다.

- **`k_values`**: 평가에 사용할 K 값 리스트(예: [1, 3, 5, 10, 100, 1000]). 기본값은 `[1, 3, 5, 10, 100, 1000]`입니다.

- **`eval_output_method`**: 평가 결과의 출력 형식(옵션: 'json', 'markdown'). 기본값은 `markdown`입니다.

- **`eval_output_path`**: 평가 출력을 저장할 경로.

- **`eval_metrics`**: 평가에 사용할 지표(예: ['ndcg_at_10', 'recall_at_10']). 기본값은 `[ndcg_at_10, recall_at_100]`입니다.

### 2. ModelArgs

**모델 설정 인수:**

- **`embedder_name_or_path`**: 임베더의 이름 또는 경로.
- **`embedder_model_class`**: 임베딩에 사용할 모델의 클래스(현재 옵션은 'encoder-only-base', 'encoder-only-m3', 'decoder-only-base', 'decoder-only-icl'). 기본값은 None입니다. 사용자 정의 모델이라면 이 인수를 설정해야 합니다.
- **`normalize_embeddings`**: `True`로 설정하면 임베딩을 정규화합니다.
- **`pooling_method`**: 임베더의 풀링 방법.
- **`use_fp16`**: 추론에 FP16 정밀도를 사용합니다.
- **`devices`**: 추론에 사용할 장치 목록.
- **`query_instruction_for_retrieval`**, **`query_instruction_format_for_retrieval`**: 검색 시 쿼리에 사용할 지시문과 형식.
- **`examples_for_task`**, **`examples_instruction_format`**: 예시 작업과 그 지시문 형식.
- **`trust_remote_code`**: `True`로 설정하면 원격 코드 실행을 신뢰합니다.
- **`reranker_name_or_path`**: 리랭커의 이름 또는 경로.
- **`reranker_model_class`**: 리랭커 모델 클래스(옵션은 'encoder-only-base', 'decoder-only-base', 'decoder-only-layerwise', 'decoder-only-lightweight'). 기본값은 None입니다. 사용자 정의 모델이라면 이 인수를 설정해야 합니다.
- **`reranker_peft_path`**: 리랭커의 이식 가능한 인코더 파인튜닝 경로.
- **`use_bf16`**: 추론에 BF16 정밀도를 사용합니다.
- **`query_instruction_for_rerank`**, **`query_instruction_format_for_rerank`**: 재순위화 시 쿼리에 사용할 지시문과 형식.
- **`passage_instruction_for_rerank`**, **`passage_instruction_format_for_rerank`**: 재순위화 시 구절 처리에 사용할 지시문과 형식.
- **`cache_dir`**: 모델의 캐시 디렉터리.
- **`embedder_batch_size`**, **`reranker_batch_size`**: 임베딩과 재순위화의 배치 크기.
- **`embedder_query_max_length`**, **`embedder_passage_max_length`**: 쿼리와 구절을 임베딩할 때의 최대 길이.
- **`reranker_query_max_length`**, **`reranker_max_length`**: 쿼리 재순위화와 재순위화 전반의 최대 길이.
- **`normalize`**: 재순위화 점수를 정규화합니다.
- **`prompt`**: 리랭커의 프롬프트.
- **`cutoff_layers`**, **`compress_ratio`**, **`compress_layers`**: 계층별 또는 경량 리랭커의 출력과 압축을 설정하는 인수.

***주의:*** 자신의 모델을 평가한다면 `embedder_model_class`와 `reranker_model_class`를 설정하세요.

## 사용법

### 요구 사항

평가하려면 `pytrec_eval`과 `faiss`를 설치해야 합니다.

```shell
pip install pytrec_eval
# if you fail to install pytrec_eval, try the following command
# pip install pytrec-eval-terrier
pip install https://github.com/kyamagu/faiss-wheels/releases/download/v1.7.3/faiss_gpu-1.7.3-cp310-cp310-manylinux_2_17_x86_64.manylinux2014_x86_64.whl
```

### 1. MTEB

MTEB에는 임베더 평가만 지원하는 공식 [MTEB](https://github.com/embeddings-benchmark/mteb) 코드를 주로 사용합니다. 또한 이 코드에서 평가 결과의 출력 형식은 JSON으로 제한됩니다. 다음과 같은 새 인수를 추가했습니다.

- **`languages`**: 평가할 언어. 기본값: eng
- **`tasks`**: 평가할 작업. 기본값: None
- **`task_types`**: 평가할 작업 유형. 기본값: None
- **`use_special_instructions`**: 평가에 `prompts.py`의 특정 지시문을 사용할지 여부. 기본값: False
- **`examples_path`**: 경로에 있는 특정 예시를 사용합니다. 기본값: None

평가 예는 다음과 같습니다.

```shell
pip install mteb==1.15.0
python -m FlagEmbedding.evaluation.mteb \
    --eval_name mteb \
    --output_dir ./data/mteb/search_results \
    --languages eng \
    --tasks NFCorpus BiorxivClusteringS2S SciDocsRR \
    --eval_output_path ./mteb/mteb_eval_results.json \
    --embedder_name_or_path BAAI/bge-m3 \
    --devices cuda:7 \
    --cache_dir ./cache/model
```

### 2. BEIR

[BEIR](https://github.com/beir-cellar/beir/)는 `arguana`, `climate-fever`, `cqadupstack`, `dbpedia-entity`, `fever`, `fiqa`, `hotpotqa`, `msmarco`, `nfcorpus`, `nq`, `quora`, `scidocs`, `scifact`, `trec-covid`, `webis-touche2020` 데이터세트에 대한 평가를 지원합니다. `msmarco`는 dev 세트를, 나머지는 모두 test 세트를 사용합니다. 다음과 같은 새 인수를 추가했습니다.

- **`use_special_instructions`**: 평가에 `prompts.py`의 특정 지시문을 사용할지 여부. 기본값: False

평가 예는 다음과 같습니다.

```shell
pip install beir
mkdir eval_beir
cd eavl_beir
python -m FlagEmbedding.evaluation.beir \
    --eval_name beir \
    --dataset_dir ./beir/data \
    --dataset_names fiqa arguana cqadupstack \
    --splits test dev \
    --corpus_embd_save_dir ./beir/corpus_embd \
    --output_dir ./beir/search_results \
    --search_top_k 1000 \
    --rerank_top_k 100 \
    --cache_path ./cache/data \
    --overwrite False \
    --k_values 10 100 \
    --eval_output_method markdown \
    --eval_output_path ./beir/beir_eval_results.md \
    --eval_metrics ndcg_at_10 recall_at_100 \
    --ignore_identical_ids True \
    --embedder_name_or_path BAAI/bge-m3 \
    --reranker_name_or_path BAAI/bge-reranker-v2-m3 \
    --devices cuda:0 cuda:1 \
    --cache_dir ./cache/model \
    --reranker_query_max_length 512 \
    --reranker_max_length 1024 
```

### 3. MSMARCO

[MSMARCO](https://microsoft.github.io/msmarco/)는 `passage`와 `document` 모두에 대한 평가를 지원하며, 각각 `dev`, `dl19`, `dl20` 평가 분할을 제공합니다.

평가 예는 다음과 같습니다.

```shell
python -m FlagEmbedding.evaluation.msmarco \
    --eval_name msmarco \
    --dataset_dir ./msmarco/data \
    --dataset_names passage \
    --splits dev dl19 dl20 \
    --corpus_embd_save_dir ./msmarco/corpus_embd \
    --output_dir ./msmarco/search_results \
    --search_top_k 1000 \
    --rerank_top_k 100 \
    --cache_path ./cache/data \
    --overwrite True \
    --k_values 10 100 \
    --eval_output_method markdown \
    --eval_output_path ./msmarco/msmarco_eval_results.md \
    --eval_metrics ndcg_at_10 recall_at_100 \
    --embedder_name_or_path BAAI/bge-m3 \
    --reranker_name_or_path BAAI/bge-reranker-v2-m3 \
    --devices cuda:0 cuda:1 \
    --cache_dir ./cache/model \
    --reranker_query_max_length 512 \
    --reranker_max_length 1024 
```

### 4. MIRACL

[MIRACL](https://github.com/project-miracl/miracl)은 여러 언어의 평가를 지원합니다. `ar`, `bn`, `en`, `es`, `fa`, `fi`, `fr`, `hi`, `id`, `ja`, `ko`, `ru`, `sw`, `te`, `th`, `zh`, `de`, `yo` 등 언어를 데이터세트 이름으로 사용합니다. `de`와 `yo`에서 지원하는 분할은 `dev`이고, 나머지 언어에서 지원하는 분할은 `train`과 `dev`입니다.

평가 예는 다음과 같습니다.

```shell
python -m FlagEmbedding.evaluation.miracl \
    --eval_name miracl \
    --dataset_dir ./miracl/data \
    --dataset_names bn hi sw te th yo \
    --splits dev \
    --corpus_embd_save_dir ./miracl/corpus_embd \
    --output_dir ./miracl/search_results \
    --search_top_k 1000 \
    --rerank_top_k 100 \
    --cache_path ./cache/data \
    --overwrite False \
    --k_values 10 100 \
    --eval_output_method markdown \
    --eval_output_path ./miracl/miracl_eval_results.md \
    --eval_metrics ndcg_at_10 recall_at_100 \
    --embedder_name_or_path BAAI/bge-m3 \
    --reranker_name_or_path BAAI/bge-reranker-v2-m3 \
    --devices cuda:0 cuda:1 \
    --cache_dir ./cache/model \
    --reranker_query_max_length 512 \
    --reranker_max_length 1024 
```

### 5. MLDR

[MLDR](https://huggingface.co/datasets/Shitao/MLDR)은 여러 언어의 평가를 지원합니다. 데이터세트 이름은 `ar`, `de`, `en`, `es`, `fr`, `hi`, `it`, `ja`, `ko`, `pt`, `ru`, `th`, `zh` 등의 언어입니다. 사용 가능한 분할은 `train`, `dev`, `test`입니다.

평가 예는 다음과 같습니다.

```shell
python -m FlagEmbedding.evaluation.mldr \
    --eval_name mldr \
    --dataset_dir ./mldr/data \
    --dataset_names hi \
    --splits test \
    --corpus_embd_save_dir ./mldr/corpus_embd \
    --output_dir ./mldr/search_results \
    --search_top_k 1000 \
    --rerank_top_k 100 \
    --cache_path ./cache/data \
    --overwrite False \
    --k_values 10 100 \
    --eval_output_method markdown \
    --eval_output_path ./mldr/mldr_eval_results.md \
    --eval_metrics ndcg_at_10 \
    --embedder_name_or_path BAAI/bge-m3 \
    --reranker_name_or_path BAAI/bge-reranker-v2-m3 \
    --devices cuda:0 cuda:1 \
    --cache_dir ./cache/model \
    --reranker_query_max_length 512 \
    --reranker_max_length 1024 
```

### 6. MKQA

[MKQA](https://github.com/apple/ml-mkqa)는 ([BGE-M3 논문](https://arxiv.org/pdf/2402.03216)에서 사용한) 교차 언어 검색 평가를 지원하며, `en`, `ar`, `fi`, `ja`, `ko`, `ru`, `es`, `sv`, `he`, `th`, `da`, `de`, `fr`, `it`, `nl`, `pl`, `pt`, `hu`, `vi`, `ms`, `km`, `no`, `tr`, `zh_cn`, `zh_hk`, `zh_tw` 등 언어를 데이터세트 이름으로 사용합니다. 지원하는 분할은 `test`입니다.

평가 예는 다음과 같습니다.

```shell
python -m FlagEmbedding.evaluation.mkqa \
    --eval_name mkqa \
    --dataset_dir ./mkqa/data \
    --dataset_names en zh_cn \
    --splits test \
    --corpus_embd_save_dir ./mkqa/corpus_embd \
    --output_dir ./mkqa/search_results \
    --search_top_k 1000 \
    --rerank_top_k 100 \
    --cache_path ./cache/data \
    --overwrite False \
    --k_values 20 \
    --eval_output_method markdown \
    --eval_output_path ./mkqa/mkqa_eval_results.md \
    --eval_metrics qa_recall_at_20 \
    --embedder_name_or_path BAAI/bge-m3 \
    --reranker_name_or_path BAAI/bge-reranker-v2-m3 \
    --devices cuda:0 cuda:1 \
    --cache_dir ./cache/model \
    --reranker_query_max_length 512 \
    --reranker_max_length 1024 
```

### 7. AIR-Bench

AIR-Bench 평가는 주로 공식 [AIR-Bench 저장소](https://github.com/AIR-Bench/AIR-Bench/tree/main)를 바탕으로 하며, 그 공식 평가 코드를 사용해야 합니다. 중요한 인수는 다음과 같습니다.

- **`benchmark_version`**: 벤치마크 버전.
- **`task_types`**: 작업 유형.
- **`domains`**: 평가할 도메인.
- **`languages`**: 평가할 언어.

평가 예는 다음과 같습니다.

```shell
pip install air-benchmark
python -m FlagEmbedding.evaluation.air_bench \
    --benchmark_version AIR-Bench_24.05 \
    --task_types qa long-doc \
    --domains arxiv \
    --languages en \
    --splits dev test \
    --output_dir ./air_bench/search_results \
    --search_top_k 1000 \
    --rerank_top_k 100 \
    --cache_dir ./cache/data \
    --overwrite False \
    --embedder_name_or_path BAAI/bge-m3 \
    --reranker_name_or_path BAAI/bge-reranker-v2-m3 \
    --devices cuda:0 cuda:1 \
    --model_cache_dir ./cache/model \
    --reranker_query_max_length 512 \
    --reranker_max_length 1024 
```

### 8. BRIGHT

[BRIGHT](https://brightbenchmark.github.io/)는 추론 집약적인 텍스트 검색 작업의 평가를 지원하며, `biology`, `earth_science`, `economics`, `psychology`, `robotics`, `stackoverflow`, `sustainable_living`, `leetcode`, `pony`, `aops`, `theoremqa_questions`, `theoremqa_theorems`의 12개 데이터세트를 포함합니다.

평가 예는 다음과 같습니다.

```shell
# Available splits (provided by BRIGHT): examples, gpt4_reason, claude-3-opus_reason, Gemini-1.0_reason, llama3-70b_reason, grit_reason
# NOTE: must run single split each time to ensure correct format of output evaluation results
split="examples"
python -m FlagEmbedding.evaluation.bright \
    --task_type short \
    --use_special_instructions True \
    --eval_name bright_short \
    --dataset_dir ./bright_short/data \
    --dataset_names pony theoremqa_theorems \
    --splits $split \
    --corpus_embd_save_dir ./bright_short/corpus_embd \
    --output_dir ./bright_short/search_results/$split \
    --search_top_k 2000 \
    --cache_path ./cache/data \
    --overwrite False \
    --k_values 1 10 100 \
    --eval_output_method markdown \
    --eval_output_path ./bright_short/eval_results_$split.md \
    --eval_metrics ndcg_at_10 recall_at_10 recall_at_100 \
    --embedder_name_or_path BAAI/bge-reasoner-embed-qwen3-8b-0923 \
    --embedder_model_class decoder-only-base \
    --query_instruction_format_for_retrieval 'Instruct: {}\nQuery: {}' \
    --pooling_method last_token \
    --devices cuda:0 cuda:1 \
    --cache_dir ./cache/model \
    --embedder_batch_size 2 \
    --embedder_query_max_length 8192 \
    --embedder_passage_max_length 8192 \
```

### 9. 사용자 정의 데이터세트

`corpus.jsonl`의 예시 데이터:

```json
{"id": "566392", "title": "", "text": "Have the check reissued to the proper payee."}
{"id": "65404", "title": "", "text": "Just have the associate sign the back and then deposit it.  It's called a third party cheque and is perfectly legal.  I wouldn't be surprised if it has a longer hold period and, as always, you don't get the money if the cheque doesn't clear. Now, you may have problems if it's a large amount or you're not very well known at the bank.  In that case you can have the associate go to the bank and endorse it in front of the teller with some ID.  You don't even technically have to be there.  Anybody can deposit money to your account if they have the account number. He could also just deposit it in his account and write a cheque to the business."}
{"id": "325273", "title": "", "text": "Sure you can.  You can fill in whatever you want in the From section of a money order, so your business name and address would be fine. The price only includes the money order itself.  You can hand deliver it yourself if you want, but if you want to mail it, you'll have to provide an envelope and a stamp. Note that, since you won't have a bank record of this payment, you'll want to make sure you keep other records, such as the stub of the money order.  You should probably also ask the contractor to give you a receipt."}
{"id": "88124", "title": "", "text": "You're confusing a lot of things here. Company B LLC will have it's sales run under Company A LLC, and cease operating as a separate entity These two are contradicting each other. If B LLC ceases to exist - it is not going to have it's sales run under A LLC, since there will be no sales to run for a non-existent company. What happens is that you merge B LLC into A LLC, and then convert A LLC into S Corp. So you're cancelling the EIN for B LLC, you're cancelling the EIN for A LLC - because both entities cease to exist. You then create a EIN for A Corp, which is the converted A LLC, and you create a DBA where A Corp DBA B Shop. You then go to the bank and open the account for A Corp DBA B Shop with the EIN you just created for A Corp. Get a better accountant. Before you convert to S-Corp."}
{"id": "285255", "title": "", "text": "\"I'm afraid the great myth of limited liability companies is that all such vehicles have instant access to credit.  Limited liability on a company with few physical assets to underwrite the loan, or with insufficient revenue, will usually mean that the owners (or others) will be asked to stand surety on any credit. However, there is a particular form of \"\"credit\"\" available to businesses on terms with their clients.  It is called factoring. Factoring is a financial transaction   whereby a business sells its accounts   receivable (i.e., invoices) to a third   party (called a factor) at a discount   in exchange for immediate money with   which to finance continued business.   Factoring differs from a bank loan in   three main ways. First, the emphasis   is on the value of the receivables   (essentially a financial asset), not   the firm’s credit worthiness.   Secondly, factoring is not a loan – it   is the purchase of a financial asset   (the receivable). Finally, a bank loan   involves two parties whereas factoring   involves three. Recognise that this can be quite expensive.  Most banks catering to small businesses will offer some form of factoring service, or will know of services that offer it.  It isn't that different from cheque encashment services (pay-day services) where you offer a discount on future income for money now. An alternative is simply to ask his clients if they'll pay him faster if he offers a discount (since either of interest payments or factoring would reduce profitability anyway).\""}
{"id": "350819", "title": "", "text": "Banks will usually look at 2 years worth of tax returns for issuing business credit.  If those aren't available (for instance, for recently formed businesses), they will look at the personal returns of the owners. Unfortunately, it sounds like your friend is in the latter category. Bringing in another partner isn't necessarily going to help, either; with only two partners / owners, the bank would probably look at both owners' personal tax returns and credit histories.  It may be necessary to offer collateral. I'm sorry I can't offer any better solutions, but alternative funding such as personal loans from family & friends could be necessary.  Perhaps making them partners in exchange for capital."}
```

`test_queries.jsonl`의 예시 데이터:

```json
{"id": "8", "text": "How to deposit a cheque issued to an associate in my business into my business account?"}
{"id": "15", "text": "Can I send a money order from USPS as a business?"}
{"id": "18", "text": "1 EIN doing business under multiple business names"}
{"id": "26", "text": "Applying for and receiving business credit"}
```

`test_qrels.jsonl`의 예시 데이터:

```json
{"qid": "8", "docid": "566392", "relevance": 1}
{"qid": "8", "docid": "65404", "relevance": 1}
{"qid": "15", "docid": "325273", "relevance": 1}
{"qid": "18", "docid": "88124", "relevance": 1}
{"qid": "26", "docid": "285255", "relevance": 1}
{"qid": "26", "docid": "350819", "relevance": 1}
```

위 파일(`corpus.jsonl`, `test_queries.jsonl`, `test_qrels.jsonl`)을 `dataset_dir`에 넣은 다음 아래 코드를 사용할 수 있습니다.

```shell
python -m FlagEmbedding.evaluation.custom \
    --eval_name your_data_name \
    --dataset_dir ./your_data_path \
    --splits test \
    --corpus_embd_save_dir ./your_data_name/corpus_embd \
    --output_dir ./your_data_name/search_results \
    --search_top_k 1000 \
    --rerank_top_k 100 \
    --cache_path ./cache/data \
    --overwrite False \
    --k_values 10 100 \
    --eval_output_method markdown \
    --eval_output_path ./your_data_name/eval_results.md \
    --eval_metrics ndcg_at_10 recall_at_100 \
    --embedder_name_or_path BAAI/bge-m3 \
    --reranker_name_or_path BAAI/bge-reranker-v2-m3 \
    --devices cuda:0 cuda:1 \
    --cache_dir ./cache/model \
    --reranker_query_max_length 512 \
    --reranker_max_length 1024 
```
