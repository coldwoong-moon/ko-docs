<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/demos/offline_ivf/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 오프라인 IVF

이 폴더에는 faiss 대규모 배치 검색을 기반으로 하는 오프라인 ivf 알고리즘의 코드가 들어 있습니다.

conda 환경을 만듭니다.

`conda create --name oivf python=3.10`

`conda activate oivf`

`conda install -c pytorch/label/nightly -c nvidia faiss-gpu=1.7.4`

`conda install tqdm`

`conda install pyyaml`

`conda install -c conda-forge submitit`


## 실행 절차

1. 선택적으로 데이터세트를 샤딩하고(create_sharded_dataset.py 참고) 해당하는 yaml 파일 `config_ssnpp.yaml`을 만드세요. 데이터세트의 루트 디렉터리와 데이터 샤드 파일을 지정하여 `generate_config.py`를 사용할 수 있습니다

`python generate_config`

2. 인덱스 학습 명령을 실행하세요

`python run.py --command train_index --config config_ssnpp.yaml --xb ssnpp_1B`


3. 인덱스 샤드 명령을 실행해 검색 단계에 필요한 샤딩된 인덱스를 만드세요

`python run.py --command index_shard --config config_ssnpp.yaml --xb ssnpp_1B`


6. 클러스터에 작업을 보내 검색을 실행하세요

`python run.py  --command search --config config_ssnpp.yaml --xb ssnpp_1B  --cluster_run --partition <PARTITION-NAME>`


`search` 명령에 관한 참고 사항: 검색 단계를 수행할 때 데이터베이스 벡터가 쿼리 벡터라고 가정합니다.
a. 쿼리 벡터가 데이터베이스 벡터와 다르면 xq 인수로 전달해야 합니다
b. 새 데이터세트를 쿼리 벡터 인수 `–xq`에 전달하기 전에 준비해야 합니다(1단계)

`python run.py --command search --config config_ssnpp.yaml --xb ssnpp_1B --xq <QUERIES_DATASET_NAME>`


6. 온전성 확인을 위해 언제든지 일관성 검사를 실행할 수 있습니다!

`python run.py  --command consistency_check --config config_ssnpp.yaml --xb ssnpp_1B`
