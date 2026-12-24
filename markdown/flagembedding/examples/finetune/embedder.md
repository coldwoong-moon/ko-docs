<!-- 원문: https://github.com/FlagOpen/FlagEmbedding/blob/master/examples/finetune/embedder/README.md | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 파인튜닝

이 예제에서는 자신의 데이터로 임베더를 파인튜닝하는 방법을 보여 줍니다.

- [1. 설치](#1-installation)
- [2. 데이터 형식](#2-data-format)
    - [어려운 네거티브](#hard-negatives)
    - [교사 점수](#teacher-scores)
- [3. 학습](#3-train)
    - [(1) 표준 모델](#1-standard-model)
    - [(2) bge-m3](#2-bge-m3)
    - [(3) bge-multilingual-gemma2](#3-bge-multilingual-gemma2)
    - [(4) bge-en-icl](#4-bge-en-icl)

## 1. 설치

- **pip 사용**

```shell
pip install -U FlagEmbedding[finetune]
```

- **소스에서 설치**

```shell
git clone https://github.com/FlagOpen/FlagEmbedding.git
cd FlagEmbedding
pip install  .[finetune]
```

개발용으로는 편집 가능 모드로 설치합니다.

```shell
pip install -e .[finetune]
```

## 2. 데이터 형식

학습 데이터는 각 줄이 다음과 같은 딕셔너리인 json 파일이어야 합니다.

```shell
{"query": str, "pos": List[str], "neg":List[str], "pos_scores": List[int], "neg_scores": List[int], "prompt": str, "type": str}
```

`query`는 쿼리이고, `pos`는 포지티브 텍스트 리스트, `neg`는 네거티브 텍스트 리스트입니다. `pos_scores`는 `query`와 `pos`에 대응하는 점수 리스트, `neg_scores`는 `query`와 `neg`에 대응하는 점수 리스트이며, 지식 증류를 사용하지 않는다면 무시해도 됩니다. `prompt`는 쿼리에 사용하는 프롬프트로, `query_instruction_for_retrieval`을 덮어씁니다. `type`은 `bge-en-icl`에 사용하며 `normal`, `symmetric_class`, `symmetric_clustering` 등이 있습니다. 쿼리에 대한 네거티브 텍스트가 없다면 전체 말뭉치에서 무작위로 몇 개를 샘플링해 네거티브로 사용할 수 있습니다.

더 자세한 파일은 [example_data](https://github.com/FlagOpen/FlagEmbedding/tree/master/examples/finetune/embedder/example_data)를 참고하세요.

### 어려운 네거티브

어려운 네거티브(hard negative)는 문장 임베딩의 품질을 높이는 데 널리 쓰이는 방법입니다. 다음 명령으로 어려운 네거티브를 마이닝할 수 있습니다.

```shell
git clone https://github.com/FlagOpen/FlagEmbedding.git
cd FlagEmbedding/scripts
```

```shell
python hn_mine.py \
--input_file toy_finetune_data.jsonl \
--output_file toy_finetune_data_minedHN.jsonl \
--range_for_sampling 2-200 \
--negative_number 15 \
--use_gpu_for_searching \
--embedder_name_or_path BAAI/bge-base-en-v1.5
```

- **`input_file`**: 파인튜닝용 json 데이터. 이 스크립트는 쿼리마다 상위 k개 문서를 검색한 뒤, 그 상위 k개 문서(포지티브 문서 제외)에서 네거티브를 무작위로 샘플링합니다.
- **`output_file`**: 마이닝한 어려운 네거티브를 담은 파인튜닝용 JSON 데이터를 저장할 경로
- **`negative_number`**: 샘플링할 네거티브의 수
- **`range_for_sampling`**: 네거티브를 샘플링할 범위. 예를 들어 `2-100`은 상위 2~200 문서에서 `negative_number`개의 네거티브를 샘플링한다는 뜻입니다. **값을 더 크게 설정하면 네거티브의 난도를 낮출 수 있습니다(예: `60-300`으로 설정하면 상위 60~300 구절에서 네거티브를 샘플링합니다).**
- **`candidate_pool`**: 검색 대상 풀. 기본값은 None이며, 이때 스크립트는 `input_file`의 모든 `neg`를 합친 것에서 검색합니다. 지정한다면 각 줄이 `text` 키를 가진 딕셔너리인 jsonl 파일이어야 합니다. candidate_pool을 입력하면 스크립트가 이 파일에서 네거티브를 검색합니다.
- **`use_gpu_for_searching`**: 네거티브 검색에 faiss-gpu를 사용할지 여부.
- **`search_batch_size`**: 검색 배치 크기. 기본값은 64입니다.
- **`embedder_name_or_path`**: 임베더의 이름 또는 경로.
- **`embedder_model_class`**: 임베딩에 사용할 모델의 클래스(현재 옵션은 'encoder-only-base', 'encoder-only-m3', 'decoder-only-base', 'decoder-only-icl'). 기본값은 None입니다. 사용자 정의 모델이라면 이 인수를 설정해야 합니다.
- **`normalize_embeddings`**: `True`로 설정하면 임베딩을 정규화합니다.
- **`pooling_method`**: 임베더의 풀링 방법.
- **`use_fp16`**: 추론에 FP16 정밀도를 사용합니다.
- **`devices`**: 추론에 사용할 장치 목록.
- **`query_instruction_for_retrieval`**, **`query_instruction_format_for_retrieval`**: 검색 시 쿼리에 사용할 지시문과 형식.
- **`examples_for_task`**, **`examples_instruction_format`**: 예시 작업과 그 지시문 형식. `embedder_model_class`를 `decoder-only-icl`로 설정했을 때만 사용합니다.
- **`trust_remote_code`**: `True`로 설정하면 원격 코드 실행을 신뢰합니다.
- **`cache_dir`**: 모델의 캐시 디렉터리.
- **`embedder_batch_size`**: 임베딩과 재순위화의 배치 크기.
- **`embedder_query_max_length`**, **`embedder_passage_max_length`**: 쿼리와 구절을 임베딩할 때의 최대 길이.

### 교사 점수

교사 점수는 모델 증류에 사용할 수 있습니다. 다음 명령으로 점수를 얻을 수 있습니다.

```shell
git clone https://github.com/FlagOpen/FlagEmbedding.git
cd FlagEmbedding/scripts
```

```shell
python add_reranker_score.py \
--input_file toy_finetune_data_minedHN.jsonl \
--output_file toy_finetune_data_score.jsonl \
--reranker_name_or_path BAAI/bge-reranker-v2-m3 \
--devices cuda:0 cuda:1 \
--cache_dir ./cache/model \
--reranker_query_max_length 512 \
--reranker_max_length 1024
```

- **`input_file`**: 마이닝한 어려운 네거티브를 담은 파인튜닝용 JSON 데이터를 저장할 경로
- **`output_file`**: 점수를 담은 파인튜닝용 JSON 데이터를 저장할 경로
- **`use_fp16`**: 추론에 fp16을 사용할지 여부. 기본값: True
- **`devices`**: 추론에 사용할 장치. 기본값: None, 여러 값 허용
- **`trust_remote_code`**: 원격 코드를 신뢰합니다. 기본값: False
- **`reranker_name_or_path`**: 리랭커의 이름 또는 경로. 기본값: None
- **`reranker_model_class`**: 리랭커 모델 클래스. 사용 가능한 클래스: ['auto', 'encoder-only-base', 'decoder-only-base', 'decoder-only-layerwise', 'decoder-only-lightweight']. 기본값: auto
- **`reranker_peft_path`**: 리랭커의 peft 경로. 기본값: None
- **`use_bf16`**: 추론에 bf16을 사용할지 여부. 기본값: False
- **`query_instruction_for_rerank`**: 쿼리에 사용할 지시문. 기본값: None
- **`query_instruction_format_for_rerank`**: 쿼리 지시문의 형식. 기본값: {{}{}}
- **`passage_instruction_for_rerank`**: 구절에 사용할 지시문. 기본값: None
- **`passage_instruction_format_for_rerank`**: 구절 지시문의 형식. 기본값: {{}{}}
- **`cache_dir`**: 모델의 캐시 디렉터리. 기본값: None
- **`reranker_batch_size`**: 추론 배치 크기. 기본값: 3000
- **`reranker_query_max_length`**: 쿼리를 재순위화할 때의 최대 길이. 기본값: None
- **`reranker_max_length`**: 재순위화의 최대 길이. 기본값: 512
- **`normalize`**: 재순위화 점수를 정규화할지 여부. 기본값: False
- **`prompt`**: 리랭커의 프롬프트. 기본값: None
- **`cutoff_layers`**: 계층별/경량 리랭커의 출력 계층. 기본값: None
- **`compress_ratio`**: 경량 리랭커의 압축 비율. 기본값: 1
- **`compress_layers`**: 경량 리랭커의 압축 계층. 기본값: None, 여러 값 허용

## 3. 학습

다양한 파인튜닝의 자세한 예는 해당 폴더의 bash 파일에서 찾을 수 있습니다. 여기서는 `standard model`, `bge-m3`, `bge-multilingual-gemma2`, `bge-en-icl`의 학습 방법만 간단히 소개합니다.

중요한 인수는 다음과 같습니다.

- **`model_name_or_path`**: 초기화에 사용할 모델 체크포인트.
- **`config_name`**: model_name과 다를 때 사용할 사전 학습 설정의 이름 또는 경로.
- **`tokenizer_name`**: model_name과 다를 때 사용할 사전 학습 토크나이저의 이름 또는 경로.
- **`cache_dir`**: s3에서 내려받은 사전 학습 모델을 저장할 위치.
- **`trust_remote_code`**: 원격 코드를 신뢰합니다.
- **`token`**: 모델에 접근할 때 사용할 토큰.
- **`train_data`**: 학습 데이터의 경로 하나 이상. 학습 데이터에는 `query: str`, `pos: List[str]`, `neg: List[str]`이 필요합니다. 인수 유형: 여러 값.
- **`cache_path`**: 캐시된 데이터를 저장할 위치.
- **`train_group_size`**: (제공된 메타데이터 없음)
- **`query_max_len`**: 토큰화 후 구절의 최대 총 입력 시퀀스 길이. 이보다 긴 시퀀스는 잘립니다.
- **`passage_max_len`**: 토큰화 후 구절의 최대 총 입력 시퀀스 길이. 이보다 긴 시퀀스는 잘립니다.
- **`pad_to_multiple_of`**: 설정하면 시퀀스를 지정한 값의 배수가 되도록 패딩합니다.
- **`max_example_num_per_dataset`**: 데이터세트별 최대 예시 수.
- **`query_instruction_for_retrieval`**: 쿼리에 사용할 지시문.
- **`query_instruction_format`**: 쿼리 지시문의 형식.
- **`knowledge_distillation`**: 학습 데이터의 특성에 `pos_scores: List[float]`와 `neg_scores: List[float]`가 있을 때 지식 증류를 사용합니다.
- **`passage_instruction_for_retrieval`**: 구절에 사용할 지시문.
- **`passage_instruction_format`**: 구절 지시문의 형식.
- **`shuffle_ratio`**: 텍스트를 섞는 비율.
- **`same_dataset_within_batch`**: 같은 배치의 모든 샘플을 같은 데이터세트에서 가져옵니다.
- **`small_threshold`**: 작은 데이터세트의 임계값. 같은 디렉터리의 작은 데이터세트를 모두 하나로 병합합니다.
- **`drop_threshold`**: 병합한 작은 데이터세트를 버리는 임계값. 병합한 작은 데이터세트의 예시 수가 이 임계값보다 적으면 버립니다.
- **`negatives_cross_device`**: 장치 간에 네거티브를 공유합니다.
- **`temperature`**: 유사도 점수에 사용하는 온도.
- **`fix_position_embedding`**: 위치 임베딩의 매개변수를 고정합니다.
- **`sentence_pooling_method`**: 풀링 방법. 사용 가능한 옵션: cls, mean, last_token. 기본값: cls.
- **`normalize_embeddings`**: 임베딩을 정규화할지 여부.
- **`sub_batch_size`**: 학습에 사용할 하위 배치 크기.
- **`kd_loss_type`**: 지식 증류의 손실 유형. 사용 가능한 옵션: kl_div, m3_kd_loss. 기본값: kl_div.

### (1) 표준 모델

```shell
torchrun --nproc_per_node 2 \
 -m FlagEmbedding.finetune.embedder.encoder_only.base \
 --model_name_or_path BAAI/bge-large-en-v1.5 \
    --cache_dir ./cache/model \
    --train_data ./example_data/retrieval \
        ./example_data/sts/sts.jsonl \
        ./example_data/classification-no_in_batch_neg \
        ./example_data/clustering-no_in_batch_neg \
    --cache_path ./cache/data \
    --train_group_size 8 \
    --query_max_len 512 \
    --passage_max_len 512 \
    --pad_to_multiple_of 8 \
    --query_instruction_for_retrieval 'Represent this sentence for searching relevant passages: ' \
    --query_instruction_format '{}{}' \
    --knowledge_distillation False \
 --output_dir ./test_encoder_only_base_bge-large-en-v1.5 \
    --learning_rate 1e-5 \
    --fp16 \
    --num_train_epochs 2 \
    --per_device_train_batch_size 2 \
    --dataloader_drop_last True \
    --gradient_checkpointing \
    --deepspeed ../ds_stage0.json \
    --logging_steps 1 \
    --save_steps 1000 \
    --negatives_cross_device \
    --temperature 0.02 \
    --sentence_pooling_method cls \
    --normalize_embeddings True \
    --kd_loss_type kl_div \
    --warmup_steps 0.1
# For transformers <= 4.57.3, replace --warmup_steps 0.1 with --warmup_ratio 0.1.
```

### (2) bge-m3

```shell
torchrun --nproc_per_node 2 \
 -m FlagEmbedding.finetune.embedder.encoder_only.m3 \
 --model_name_or_path BAAI/bge-m3 \
    --cache_dir ./cache/model \
    --train_data ./example_data/retrieval \
        ./example_data/sts/sts.jsonl \
        ./example_data/classification-no_in_batch_neg \
        ./example_data/clustering-no_in_batch_neg \
    --cache_path ./cache/data \
    --train_group_size 8 \
    --query_max_len 512 \
    --passage_max_len 512 \
    --pad_to_multiple_of 8 \
    --knowledge_distillation True \
    --same_dataset_within_batch True \
    --small_threshold 0 \
    --drop_threshold 0 \
    --output_dir ./test_encoder_only_m3_bge-m3_sd \
    --learning_rate 1e-5 \
    --fp16 \
    --num_train_epochs 2 \
    --per_device_train_batch_size 2 \
    --dataloader_drop_last True \
    --gradient_checkpointing \
    --deepspeed ../ds_stage0.json \
    --logging_steps 1 \
    --save_steps 1000 \
    --negatives_cross_device \
    --temperature 0.02 \
    --sentence_pooling_method cls \
    --normalize_embeddings True \
    --kd_loss_type m3_kd_loss \
    --unified_finetuning True \
    --use_self_distill True \
    --fix_encoder False \
    --self_distill_start_step 0 \
    --warmup_steps 0.1
# For transformers <= 4.57.3, replace --warmup_steps 0.1 with --warmup_ratio 0.1.
```

새로운 인수는 다음과 같습니다.

- **`colbert_dim`**: colbert 선형 계층의 차원
- **`unified_finetuning`**: 통합 파인튜닝을 사용합니다.
- **`use_self_distill`**: 통합 파인튜닝을 사용할 때 자기 증류를 사용합니다.
- **`fix_encoder`**: 인코더의 매개변수를 고정합니다.
- **`self_distill_start_step`**: 자기 증류를 사용하기 시작하는 스텝 수

### (3) bge-multilingual-gemma2

```shell
torchrun --nproc_per_node 2 \
    -m FlagEmbedding.finetune.embedder.decoder_only.base \
 --model_name_or_path BAAI/bge-multilingual-gemma2 \
    --cache_dir ./cache/model \
    --use_lora True \
    --lora_rank 32 \
    --lora_alpha 64 \
    --target_modules q_proj k_proj v_proj o_proj gate_proj down_proj up_proj \
    --additional_special_tokens '<instruct>' '<query>' \
    --save_merged_lora_model True \
    --train_data ./example_data/retrieval \
        ./example_data/sts/sts.jsonl \
        ./example_data/classification-no_in_batch_neg \
        ./example_data/clustering-no_in_batch_neg \
    --cache_path ./cache/data \
    --train_group_size 8 \
    --query_max_len 512 \
    --passage_max_len 512 \
    --pad_to_multiple_of 8 \
    --query_instruction_for_retrieval 'Given a query, retrieve passages that are relevant to the query.' \
    --query_instruction_format '<instruct>{}\n<query>{}' \
    --knowledge_distillation True \
    --same_dataset_within_batch True \
    --small_threshold 0 \
    --drop_threshold 0 \
 --output_dir ./test_decoder_only_base_bge-multilingual-gemma2_sd \
    --learning_rate 1e-4 \
    --fp16 \
    --num_train_epochs 1 \
    --per_device_train_batch_size 2 \
    --dataloader_drop_last True \
    --gradient_checkpointing \
    --deepspeed ../ds_stage1.json \
    --logging_steps 1 \
    --save_steps 1000 \
    --negatives_cross_device \
    --temperature 0.02 \
    --sentence_pooling_method last_token \
    --normalize_embeddings True \
    --kd_loss_type m3_kd_loss \
    --warmup_steps 0.1
# For transformers <= 4.57.3, replace --warmup_steps 0.1 with --warmup_ratio 0.1.
```

새로운 인수는 다음과 같습니다.

- **`peft_model_path`**: 초기화에 사용할 peft 모델 체크포인트.
- **`use_lora`**: 전달하면 LORA(저랭크 매개변수 효율적 학습)로 모델을 학습합니다.
- **`lora_rank`**: lora의 랭크.
- **`lora_alpha`**: lora의 알파 매개변수.
- **`lora_dropout`**: lora 모듈의 드롭아웃 비율.
- **`target_modules`**: LORA를 적용할 대상 모듈.
- **`use_flash_attn`**: 전달하면 플래시 어텐션으로 모델을 학습합니다.
- **`use_slow_tokenizer`**: 전달하면 느린 토크나이저(🤗 Tokenizers 라이브러리를 사용하지 않는 토크나이저)를 사용합니다.
- **`additional_special_tokens`**: 추가 특수 토큰.
- **`save_merged_lora_model`**: 전달하면 lora 모듈을 병합하고 전체 모델을 저장합니다.

### (4) bge-en-icl

```shell
torchrun --nproc_per_node 2 \
    -m FlagEmbedding.finetune.embedder.decoder_only.icl \
 --model_name_or_path BAAI/bge-en-icl \
    --cache_dir ./cache/model \
    --use_lora True \
    --lora_rank 32 \
    --lora_alpha 64 \
    --target_modules q_proj k_proj v_proj o_proj gate_proj down_proj up_proj \
    --additional_special_tokens '<instruct>' '<query>' '<response>' \
    --save_merged_lora_model True \
    --train_data ./example_data/retrieval \
        ./example_data/sts/sts.jsonl \
        ./example_data/classification-no_in_batch_neg \
        ./example_data/clustering-no_in_batch_neg \
    --cache_path ./cache/data \
    --train_group_size 8 \
    --query_max_len 2048 \
    --passage_max_len 512 \
    --pad_to_multiple_of 8 \
    --query_instruction_for_retrieval 'Given a query, retrieve passages that are relevant to the query.' \
    --query_instruction_format '<instruct>{}\n<query>{}' \
    --knowledge_distillation True \
    --same_dataset_within_batch True \
    --small_threshold 0 \
    --drop_threshold 0 \
    --example_query_max_len 256 \
    --example_passage_max_len 256 \
    --retrieval_use_examples True \
    --icl_suffix_str '\n<response>' \
    --output_dir ./test_decoder_only_base_bge-en-icl_sd \
    --learning_rate 1e-4 \
    --fp16 \
    --num_train_epochs 1 \
    --per_device_train_batch_size 2 \
    --dataloader_drop_last True \
    --gradient_checkpointing \
    --deepspeed ../ds_stage1.json \
    --logging_steps 1 \
    --save_steps 1000 \
    --negatives_cross_device \
    --temperature 0.02 \
    --sentence_pooling_method last_token \
    --normalize_embeddings True \
    --kd_loss_type kl_div \
    --warmup_steps 0.1
# For transformers <= 4.57.3, replace --warmup_steps 0.1 with --warmup_ratio 0.1.
```

새로운 인수는 다음과 같습니다.

- **`peft_model_path`**: 초기화에 사용할 peft 모델 체크포인트.
- **`use_lora`**: 전달하면 LORA(저랭크 매개변수 효율적 학습)로 모델을 학습합니다.
- **`lora_rank`**: LORA의 랭크.
- **`lora_alpha`**: LORA의 알파 매개변수.
- **`lora_dropout`**: LORA 모듈의 드롭아웃 비율.
- **`target_modules`**: LORA를 적용할 대상 모듈.
- **`use_flash_attn`**: 전달하면 플래시 어텐션으로 모델을 학습합니다.
- **`use_slow_tokenizer`**: 전달하면 느린 토크나이저(🤗 Tokenizers 라이브러리를 사용하지 않는 토크나이저)를 사용합니다.
- **`from_peft`** (제공된 메타데이터 없음)
- **`modules_to_save`** (제공된 메타데이터 없음)
- **`raw_peft`** (제공된 메타데이터 없음)
- **`additional_special_tokens`**: 추가 특수 토큰
- **`save_merged_lora_model`**: 전달하면 LORA 모듈을 병합하고 전체 모델을 저장합니다.
- **`example_query_max_len`**: 예시 쿼리의 최대 길이.
- **`example_passage_max_len`**: 예시 구절의 최대 길이.
- **`retrieval_use_examples`**: 전달하면 검색에 예시를 사용합니다.
- **`icl_suffix_str`**: ICL 데이터세트의 접미사 문자열.
