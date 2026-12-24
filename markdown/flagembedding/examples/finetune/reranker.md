<!-- 원문: https://github.com/FlagOpen/FlagEmbedding/blob/master/examples/finetune/reranker/README.md | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 파인튜닝

이 예제에서는 자신의 데이터로 리랭커를 파인튜닝하는 방법을 보여 줍니다.

- [1. 설치](#1-installation)
- [2. 데이터 형식](#2-data-format)
    - [어려운 네거티브](#hard-negatives)
    - [교사 점수](#teacher-scores)
- [3. 학습](#3-train)
    - [(1) 표준 모델](#1-standard-model)
    - [(2) bge-reranker-v2-gemma](#2-bge-reranker-v2-gemma)
    - [(3) bge-reranker-v2-layerwise-minicpm](#3-bge-reranker-v2-layerwise-minicpm)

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
{"query": str, "pos": List[str], "neg":List[str], "pos_scores": List[int], "neg_scores": List[int], "prompt": str}
```

`query`는 쿼리이고, `pos`는 포지티브 텍스트 리스트, `neg`는 네거티브 텍스트 리스트입니다. `pos_scores`는 `query`와 `pos`에 대응하는 점수 리스트, `neg_scores`는 `query`와 `neg`에 대응하는 점수 리스트이며, 지식 증류를 사용하지 않는다면 무시해도 됩니다. `prompt`는 입력에 사용하는 프롬프트이며, 입력 형식은 `query [sep] passage [sep] prompt`입니다. 쿼리에 대한 네거티브 텍스트가 없다면 전체 말뭉치에서 무작위로 몇 개를 샘플링해 네거티브로 사용할 수 있습니다.

더 자세한 파일은 [example_data](https://github.com/FlagOpen/FlagEmbedding/tree/master/examples/finetune/embedder/example_data)를 참고하세요.

### 어려운 네거티브

어려운 네거티브(hard negative)는 문장 임베딩의 품질을 높이는 데 널리 쓰이는 방법입니다. 다음 명령으로 어려운 네거티브를 마이닝할 수 있습니다.

```shell
git clone https://github.com/FlagOpen/FlagEmbedding.git
cd FlagEmbedding/scripts
```

```shell
python hn_mine.py \
--model_name_or_path BAAI/bge-base-en-v1.5 \
--input_file toy_finetune_data.jsonl \
--output_file toy_finetune_data_minedHN.jsonl \
--range_for_sampling 2-200 \
--negative_number 15 \
--use_gpu_for_searching 
```

- **`input_file`**: 파인튜닝용 json 데이터. 이 스크립트는 쿼리마다 상위 k개 문서를 검색한 뒤, 그 상위 k개 문서(포지티브 문서 제외)에서 네거티브를 무작위로 샘플링합니다.
- **`output_file`**: 마이닝한 어려운 네거티브를 담은 파인튜닝용 JSON 데이터를 저장할 경로
- **`negative_number`**: 샘플링할 네거티브의 수
- **`range_for_sampling`**: 네거티브를 샘플링할 범위. 예를 들어 `2-100`은 상위 2~200 문서에서 `negative_number`개의 네거티브를 샘플링한다는 뜻입니다. **값을 더 크게 설정하면 네거티브의 난도를 낮출 수 있습니다(예: `60-300`으로 설정하면 상위 60~300 구절에서 네거티브를 샘플링합니다).**
- **`candidate_pool`**: 검색 대상 풀. 기본값은 None이며, 이때 스크립트는 `input_file`의 모든 `neg`를 합친 것에서 검색합니다. 이 파일의 형식은 [사전 학습 데이터](https://github.com/FlagOpen/FlagEmbedding/tree/master/examples/pretrain#2-data-format)와 같습니다. candidate_pool을 입력하면 스크립트가 이 파일에서 네거티브를 검색합니다.
- **`use_gpu_for_searching`**: 네거티브 검색에 faiss-gpu를 사용할지 여부.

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

다양한 파인튜닝의 자세한 예는 해당 폴더의 bash 파일에서 찾을 수 있습니다. 여기서는 `standard model`, `bge-reranker-v2-gemma`, `bge-reranker-v2-layerwise-minicpm`의 학습 방법만 간단히 소개합니다.

중요한 인수는 다음과 같습니다.

- **`model_name_or_path`**: 초기화에 사용할 모델 체크포인트.
- **`config_name`**: model_name과 다를 때 사용할 사전 학습 설정의 이름 또는 경로. 기본값: None
- **`tokenizer_name`**: model_name과 다를 때 사용할 사전 학습 토크나이저의 이름 또는 경로. 기본값: None
- **`cache_dir`**: s3에서 내려받은 사전 학습 모델을 저장할 위치. 기본값: None
- **`trust_remote_code`**: 원격 코드를 신뢰합니다. 기본값: False
- **`model_type`**: 파인튜닝 유형, ['encoder', 'decoder']. 기본값: 'encoder'
- **`token`**: 모델에 접근할 때 사용할 토큰. 기본값: 환경 변수 HF_TOKEN의 값, 설정되지 않았으면 None
- **`train_data`**: 학습 데이터의 경로 하나 이상. 학습 데이터에는 `query: str`, `pos: List[str]`, `neg: List[str]`이 필요합니다. 기본값: None
- **`cache_path`**: 캐시된 데이터를 저장할 위치. 기본값: None
- **`train_group_size`**: 기본값: 8
- **`query_max_len`**: 토큰화 후 구절의 최대 총 입력 시퀀스 길이. 이보다 긴 시퀀스는 잘립니다. 기본값: 32
- **`passage_max_len`**: 토큰화 후 구절의 최대 총 입력 시퀀스 길이. 이보다 긴 시퀀스는 잘립니다. 기본값: 128
- **`max_len`**: 토큰화 후 최대 총 입력 시퀀스 길이. 이보다 긴 시퀀스는 잘립니다. 기본값: 512
- **`pad_to_multiple_of`**: 설정하면 시퀀스를 지정한 값의 배수가 되도록 패딩합니다. 기본값: None
- **`max_example_num_per_dataset`**: 데이터세트별 최대 예시 수. 기본값: 100000000
- **`query_instruction_for_rerank`**: 쿼리에 사용할 지시문. 기본값: None
- **`query_instruction_format`**: 쿼리 지시문의 형식. 기본값: "{}{}"
- **`knowledge_distillation`**: 학습 데이터의 특성에 `pos_scores: List[float]`와 `neg_scores: List[float]`가 있을 때 지식 증류를 사용합니다. 기본값: False
- **`passage_instruction_for_rerank`**: 구절에 사용할 지시문. 기본값: None
- **`passage_instruction_format`**: 구절 지시문의 형식. 기본값: "{}{}"
- **`shuffle_ratio`**: 텍스트를 섞는 비율. 기본값: 0.0
- **`sep_token`**: LLM 리랭커가 쿼리와 구절을 구별하는 데 사용하는 구분 토큰. 기본값: '\n'

### (1) 표준 모델

```shell
torchrun --nproc_per_node 2 \
 -m FlagEmbedding.finetune.reranker.encoder_only.base \
 --model_name_or_path BAAI/bge-reranker-v2-m3 \
    --cache_dir ./cache/model \
    --train_data ./example_data/normal/examples.jsonl \
    --cache_path ./cache/data \
    --train_group_size 8 \
    --query_max_len 512 \
    --passage_max_len 512 \
    --pad_to_multiple_of 8 \
    --knowledge_distillation False \
 --output_dir ./test_encoder_only_base_bge-reranker-base \
    --learning_rate 6e-5 \
    --fp16 \
    --num_train_epochs 2 \
    --per_device_train_batch_size 2 \
    --gradient_accumulation_steps 1 \
    --dataloader_drop_last True \
    --gradient_checkpointing \
    --weight_decay 0.01 \
    --deepspeed ../ds_stage0.json \
    --logging_steps 1 \
    --save_steps 1000 \
    --warmup_steps 0.1
# For transformers <= 4.57.3, replace --warmup_steps 0.1 with --warmup_ratio 0.1.
```

### (2) bge-reranker-v2-gemma

```shell
torchrun --nproc_per_node 2 \
 -m FlagEmbedding.finetune.reranker.decoder_only.base \
 --model_name_or_path BAAI/bge-reranker-v2-gemma \
    --use_lora True \
    --lora_rank 32 \
    --lora_alpha 64 \
    --use_flash_attn True \
    --target_modules q_proj k_proj v_proj o_proj \
    --save_merged_lora_model True \
    --model_type decoder \
    --cache_dir ./cache/model \
    --train_data ./example_data/prompt_based/examples.jsonl \
    --cache_path ./cache/data \
    --train_group_size 8 \
    --query_max_len 512 \
    --passage_max_len 512 \
    --pad_to_multiple_of 8 \
    --knowledge_distillation False \
    --query_instruction_for_rerank 'A: ' \
    --query_instruction_format '{}{}' \
    --passage_instruction_for_rerank 'B: ' \
    --passage_instruction_format '{}{}' \
    --output_dir ./test_decoder_only_base_bge-reranker-v2-minicpm-layerwise \
    --learning_rate 2e-4 \
    --bf16 \
    --num_train_epochs 1 \
    --per_device_train_batch_size 2 \
    --gradient_accumulation_steps 1 \
    --dataloader_drop_last True \
    --gradient_checkpointing \
    --weight_decay 0.01 \
    --deepspeed ../ds_stage0.json \
    --logging_steps 1 \
    --save_steps 1000 \
    --warmup_steps 0.1
# For transformers <= 4.57.3, replace --warmup_steps 0.1 with --warmup_ratio 0.1.
```

새로운 인수는 다음과 같습니다.

- **`use_lora`**: 전달하면 LORA(저랭크 매개변수 효율적 학습)로 모델을 학습합니다.
- **`lora_rank`**: lora의 랭크.
- **`lora_alpha`**: lora의 알파 매개변수.
- **`lora_dropout`**: lora 모듈의 드롭아웃 비율.
- **`target_modules`**: LORA를 적용할 대상 모듈.
- **`modules_to_save`**: 최종 체크포인트에 저장해야 하는 모듈 리스트.
- **`use_flash_attn`**: 전달하면 플래시 어텐션으로 모델을 학습합니다.
- **`from_peft`**: (메타데이터가 제공되지 않음)
- **`raw_peft`**: (메타데이터가 제공되지 않음)
- **`save_merged_lora_model`**: 전달하면 lora 모듈을 병합하고 전체 모델을 저장합니다.

### (3) bge-reranker-v2-layerwise-minicpm

```shell
torchrun --nproc_per_node 2 \
 -m FlagEmbedding.finetune.reranker.decoder_only.layerwise \
    --model_name_or_path BAAI/bge-reranker-v2-minicpm-layerwise \
    --use_lora True \
    --lora_rank 32 \
    --lora_alpha 64 \
    --use_flash_attn True \
    --target_modules q_proj k_proj v_proj o_proj \
    --save_merged_lora_model True \
    --model_type decoder \
    --model_type from_finetuned_model \
    --start_layer 8 \
    --head_multi True \
    --head_type simple \
    --trust_remote_code True \
    --cache_dir ./cache/model \
    --train_data ./example_data/prompt_based/examples.jsonl \
    --cache_path ./cache/data \
    --train_group_size 8 \
    --query_max_len 512 \
    --passage_max_len 512 \
    --pad_to_multiple_of 8 \
    --knowledge_distillation False \
    --query_instruction_for_rerank 'A: ' \
    --query_instruction_format '{}{}' \
    --passage_instruction_for_rerank 'B: ' \
    --passage_instruction_format '{}{}' \
 --output_dir ./test_decoder_only_base_bge-reranker-v2-minicpm-layerwise \
    --learning_rate 2e-4 \
    --bf16 \
    --num_train_epochs 1 \
    --per_device_train_batch_size 2 \
    --gradient_accumulation_steps 1 \
    --dataloader_drop_last True \
    --gradient_checkpointing \
    --weight_decay 0.01 \
    --deepspeed ../ds_stage0.json \
    --logging_steps 1 \
    --save_steps 1000 \
    --warmup_steps 0.1
# For transformers <= 4.57.3, replace --warmup_steps 0.1 with --warmup_ratio 0.1.
```

새로운 인수는 다음과 같습니다.

- **`use_lora`**: 전달하면 LORA(저랭크 매개변수 효율적 학습)로 모델을 학습합니다.
- **`lora_rank`**: lora의 랭크.
- **`lora_alpha`**: lora의 알파 매개변수.
- **`lora_dropout`**: lora 모듈의 드롭아웃 비율.
- **`target_modules`**: LORA를 적용할 대상 모듈.
- **`modules_to_save`**: 최종 체크포인트에 저장해야 하는 모듈 리스트.
- **`use_flash_attn`**: 전달하면 플래시 어텐션으로 모델을 학습합니다.
- **`save_merged_lora_model`**: 전달하면 lora 모듈을 병합하고 전체 모델을 저장합니다.
- **`model_type`**: 모델 유형 컨텍스트. ['from_raw_model', 'from_finetuned_model'] 중 하나여야 합니다.
- **`start_layer`**: 점수 계산을 시작할 계층을 지정합니다.
- **`head_multi`**: 분류기를 하나 사용할지 여러 개 사용할지 나타냅니다.
- **`head_type`**: 분류기의 유형.
