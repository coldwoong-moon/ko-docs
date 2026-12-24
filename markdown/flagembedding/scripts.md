<!-- 원문: https://github.com/FlagOpen/FlagEmbedding/blob/master/scripts/README.md | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 1. 소개

이 예제에서는 스크립트를 사용해 파인튜닝 과정을 더 편리하게 만드는 방법을 보여 줍니다.

# 2. 설치

```shell
git clone https://github.com/FlagOpen/FlagEmbedding.git
cd FlagEmbedding/scripts
```

# 3. 사용법

### 어려운 네거티브

어려운 네거티브(hard negative)는 문장 임베딩의 품질을 높이는 데 널리 쓰이는 방법입니다. 다음 명령으로 어려운 네거티브를 마이닝할 수 있습니다.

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
python add_reranker_score.py \
--input_file toy_finetune_data_minedHN.jsonl \
--output_file toy_finetune_data_score.jsonl \
--reranker_name_or_path BAAI/bge-reranker-v2-m3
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

### 길이로 데이터 분할하기

다음 명령으로 데이터를 분할할 수 있습니다.

```shell
python split_data_by_length.py \
--input_path train_data \
--output_dir train_data_split \
--cache_dir .cache \
--log_name .split_log \
--length_list 0 500 1000 2000 3000 4000 5000 6000 7000 \
--model_name_or_path BAAI/bge-m3 \
--num_proc 16
```

- **`input_path`**: 입력 데이터의 경로. 파일이거나 여러 파일을 담은 디렉터리일 수 있습니다.
- **`output_dir`**: 출력 데이터의 디렉터리. 분할한 데이터 파일을 이 디렉터리에 저장합니다.
- **`cache_dir`**: 캐시 디렉터리. 기본값: None
- **`log_name`**: 로그 파일의 이름. 기본값은 `.split_log`이며 `output_dir`에 저장합니다.
- **`length_list`**: 분할 기준 길이 목록. 기본값: [0, 500, 1000, 2000, 3000, 4000, 5000, 6000, 7000]
- **`model_name_or_path`**: 토크나이저의 모델 이름 또는 경로. 기본값: `BAAI/bge-m3`
- **`num_proc`**: 프로세스 수. 기본값: 16
- **`overwrite`**: 출력 파일을 덮어쓸지 여부. 기본값: False
