<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/distributed_ondisk/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 1T 규모 데이터세트를 위한 분산 디스크 인덱스

[벡터 1T개 인덱싱하기](https://github.com/facebookresearch/faiss/wiki/Indexing-1T-vectors)의 설명에 해당하는 코드입니다.
모든 코드는 python 3으로 작성되었습니다(Python 2와는 호환되지 않습니다).
현재 코드는 시연을 위해 Deep1B 데이터세트를 사용하지만, 1000배 더 큰 규모로 확장할 수 있습니다.
실행하려면 [여기](../index.md#getting-deep1b)의 설명대로 Deep1B 데이터세트를 내려받고, 스크립트에서 데이터세트 경로를 수정하세요.

클러스터 명령은 Slurm 배치 스케줄링 시스템용으로 작성되었습니다.
다른 종류의 스케줄러로 바꾸는 일은 꽤 간단할 것입니다.

## 분산 k-means

벡터 5억 개를 중심점 1천만 개로 클러스터링하려면 분산 k-means 구현이 유용합니다.
분산은 단순히 훈련 벡터를 여러 컴퓨터(서버)에 나누고 할당을 맡기는 것입니다.
그런 다음 마스터/클라이언트가 결과를 종합해 중심점을 업데이트합니다.

여기의 분산 k-means 구현은 파일 3개를 기반으로 합니다.

- [`distributed_kmeans.py`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/distributed_ondisk/distributed_kmeans.py)에는 k-means 구현이 있습니다.
    k-means의 주 루프는 python으로 다시 구현했지만 Faiss C++ 구현을 충실히 따르므로 효율이 크게 떨어지지 않을 것입니다.
    계산의 대부분을 차지하는 중심점 할당을 수행하는 `DatasetAssign` 객체에 의존합니다.
    이 객체는 Faiss CPU 인덱스, GPU 인덱스, 원격 GPU 또는 CPU 인덱스의 집합일 수 있습니다.

- [`run_on_cluster.bash`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/distributed_ondisk/run_on_cluster.bash)에는 클러스터에서 분산 k-means를 실행하는 셸 코드가 있습니다.

분산 k-means는 faiss와 scipy(희소 행렬용)가 있는 Python 설치에서 동작합니다.
Deep1B의 훈련 데이터를 클러스터링하며, 훈련 세트가 담긴 fvecs, bvecs, npy 형식의 어떤 파일로도 쉽게 바꿀 수 있습니다.
훈련 벡터가 너무 커서 RAM에 들어가지 않을 수도 있지만, 메모리 매핑되므로 문제가 되지 않을 것입니다.
또한 분산 파일 시스템 등을 통해 모든 서버 컴퓨터에서 파일에 접근할 수 있다고 가정합니다.

### 로컬 테스트

`testdata`가 데이터세트의 로컬 사본을 가리키도록 `distributed_kmeans.py`를 수정하세요.

그러면 4단계의 기본 검사를 실행할 수 있습니다.

```bash
# reference Faiss C++ run
python distributed_kmeans.py --test 0
# using the Python implementation
python distributed_kmeans.py --test 1
# use the dispatch object (on local datasets)
python distributed_kmeans.py --test 2
# same, with GPUs
python distributed_kmeans.py --test 3
```
출력은 [이 gist](https://gist.github.com/mdouze/ffa01fe666a9325761266fe55ead72ad)와 비슷해야 합니다.

### 분산 기본 검사

분산 k-means를 실행하려면 `distributed_kmeans.py`를 서버 쪽(`--server` 옵션)과 클라이언트 쪽(`--client` 옵션) 모두에서 실행해야 합니다.
`run_on_cluster.bash`의 윗부분을 수정해 클러스터링할 데이터의 경로를 설정하세요.

기본 검사는 다음과 같이 실행할 수 있습니다.

```bash
# non distributed baseline
bash run_on_cluster.bash test_kmeans_0
# using all the machine's GPUs
bash run_on_cluster.bash test_kmeans_1
# distributed run, with one local server per GPU
bash run_on_cluster.bash test_kmeans_2
```
`test_kmeans_2` 테스트는 GPU마다 서버 프로세스를 하나씩 시작하고 rpc 프로토콜로 서버에 연결하여 단일 컴퓨터에서 분산 실행을 시뮬레이션합니다.
출력은 [이 gist](https://gist.github.com/mdouze/5b2dc69b74579ecff04e1686a277d32e)와 비슷해야 합니다.


### 분산 실행

스크립트를 분산하는 방법은 클러스터의 스케줄링 시스템에 따라 다릅니다.
여기서는 Slurm을 사용하지만, 컴퓨터 집합을 할당하고 모든 컴퓨터에서 같은 실행 파일을 시작할 수 있는 스케줄러라면 비교적 쉽게 맞출 수 있을 것입니다.

다음 명령은

```bash
bash run_on_cluster.bash slurm_distributed_kmeans
```
`srun` 명령으로 각각 GPU 4개가 있는 컴퓨터 5대를 SLURM에 요청합니다.
컴퓨터 5대 모두 `slurm_within_kmeans_server` 옵션으로 스크립트를 실행합니다.
각 컴퓨터는 환경 변수 `SLURM_NPROCS`와 `SLURM_PROCID`를 통해 서버의 수와 자신의 서버 id를 알아냅니다.

모든 컴퓨터는 자신이 맡은 데이터세트 슬라이스에 대해 `distributed_kmeans.py`를 서버 모드로 시작합니다.

또한 0번 컴퓨터는 클라이언트도 시작합니다.
클라이언트는 `SLURM_JOB_NODELIST` 변수를 통해 다른 서버가 누구인지 압니다.
모든 클라이언트에 연결해 클러스터링을 수행합니다.

출력은 [이 gist](https://gist.github.com/mdouze/8d25e89fb4af5093057cae0f917da6cd)와 비슷해야 합니다.

### deep1B에 사용한 실행

실제 실행에서는 벡터 5천만 개를 중심점 100만 개로 클러스터링합니다.
가능한 한 많은 컴퓨터/GPU를 사용하고 `--out filename` 옵션으로 출력 중심점을 설정하면 됩니다.
그런 다음 다음을 실행하세요.

```bash
bash run_on_cluster.bash deep1b_clustering
```

출력의 마지막 몇 줄은 다음과 같습니다.

```bash
  Iteration 19 (898.92 s, search 875.71 s): objective=1.33601e+07 imbalance=1.303 nsplit=0
 0: writing centroids to /checkpoint/matthijs/ondisk_distributed/1M_centroids.npy
```

이는 전체 훈련 시간이 899s였고 그중 876s가 계산에 쓰였다는 뜻입니다.
다만 계산에는 할당 서버와의 입출력 오버헤드가 포함됩니다.
이 구현에서는 데이터를 전송하는 오버헤드가 무시할 수 없는 수준이며, 중심점 계산 단계도 마찬가지입니다.
이는 비효율적인 Python 구현과, (MPI처럼) 브로드캐스트/수집에 최적화되지 않은 RPC 프로토콜 때문입니다.
하지만 대부분의 클러스터에서 실행될 간단한 구현입니다.

## 훈련된 인덱스 만들기

중심점을 얻은 뒤에는 비어 있는 훈련된 인덱스를 구성해야 합니다.
방법은 다음과 같습니다.

- 벡터의 차원 간 균형을 맞추기 위해 전처리 단계(무작위 회전)를 적용합니다. 이는 클러스터링 뒤에 할 수 있으며, 클러스터도 함께 회전하면 됩니다.

- CPU 기반 벡터 할당의 속도를 높이기 위해 중심점을 HNSW 인덱스로 감쌉니다

- 벡터를 인코딩하는 데 사용하는 6비트 스칼라 양자화기를 훈련합니다

이 작업은 [`make_trained_index.py`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/distributed_ondisk/make_trained_index.py) 스크립트가 수행합니다.

## 슬라이스별로 인덱스 만들기

큰 행렬의 수직 슬라이스이므로 이 슬라이스를 "vslices"라고 부릅니다. 위키의 [데이터베이스 파티션 간 분할](https://github.com/facebookresearch/faiss/wiki/Indexing-1T-vectors#split-across-database-partitions) 절에 있는 설명을 참고하세요.

[make_index_vslice.py](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/distributed_ondisk/make_index_vslice.py) 스크립트는 입력 데이터 벡터의 부분 집합에 대한 인덱스를 만들어 독립적인 인덱스로 저장합니다.
Deep1B에는 벡터 500만 개짜리 슬라이스가 200개 있습니다.
순서에 제약이 없으므로 무차별 병렬 방식으로 실행할 수 있습니다.
slurm 클러스터에서 스크립트를 병렬로 실행하려면 다음을 사용하세요.

```bash
bash run_on_cluster.bash make_index_vslices
```
실제 데이터세트에서는 데이터를 DBMS에서 읽을 것입니다.
이 경우 읽기가 매우 느리므로 데이터를 읽고 인덱싱하는 일을 병렬로 하는 것이 가치가 있습니다.

## 역파일 리스트 간 분할

슬라이스 200개를 하나로 병합해야 합니다.
이는 수직 슬라이스 인덱스 200개를 메모리 매핑하고, 역파일 리스트의 부분 집합을 추출해 연속된 수평 슬라이스에 기록하는 [merge_to_ondisk.py](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/distributed_ondisk/merge_to_ondisk.py) 스크립트로 수행합니다.
역파일 리스트는 수평 슬라이스 50개로 나눕니다.
실행 방법은 다음과 같습니다.

```bash
bash run_on_cluster.bash make_index_hslices
```

## 인덱스에 쿼리하기

이제 인덱스가 준비되었습니다.
사용하려면 수평 슬라이스를 올바른 순서로 로드해 하나의 인덱스로 결합해야 합니다.
이는 [combined_index.py](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/distributed_ondisk/combined_index.py) 스크립트에서 수행합니다.
이 스크립트는 검색할 수 있는 인덱스 객체를 담은 `CombinedIndexDeep1B` 객체를 제공합니다.
테스트하려면 다음을 실행하세요.

```bash
python combined_index.py
```
출력은 다음과 비슷해야 합니다.

```bash
(faiss_1.5.2) matthijs@devfair0144:~/faiss_versions/faiss_1Tcode/faiss/benchs/distributed_ondisk$ python combined_index.py
reading /checkpoint/matthijs/ondisk_distributed//hslices/slice49.faissindex
loading empty index /checkpoint/matthijs/ondisk_distributed/trained.faissindex
replace invlists
loaded index of size  1000000000
nprobe=1 1-recall@1=0.2904 t=12.35s
nnprobe=10 1-recall@1=0.6499 t=17.67s
nprobe=100 1-recall@1=0.8673 t=29.23s
nprobe=1000 1-recall@1=0.9132 t=129.58s
```
즉, RAM에서보다 검색이 훨씬 느립니다.

## 분산 쿼리

쿼리를 수행하는 컴퓨터에 필요한 대역폭을 줄이기 위해 검색을 여러 검색 서버에 나눌 수 있습니다.
이렇게 하면 실질적인 결과만 주 컴퓨터로 반환됩니다.

검색 클라이언트와 서버는 [`search_server.py`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/distributed_ondisk/search_server.py)에 구현되어 있습니다.
`CombinedIndexDeep1B`용 검색 서버를 시작하는 스크립트로 사용하거나, 클라이언트를 로드하는 모듈로 사용할 수 있습니다.

검색 서버는 다음과 같이 시작할 수 있습니다.

```bash
bash run_on_cluster.bash run_search_servers
```
(사용할 수 있는 서버의 수에 맞게 조정하세요.)

검색 클라이언트의 예로는 [`distributed_query_demo.py`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/distributed_ondisk/distributed_query_demo.py)가 있습니다.
서버에 연결하고, 방문할 역파일 리스트의 부분 집합을 각 서버에 배정합니다.

일반적인 출력은 [이 gist](https://gist.github.com/mdouze/1585b9854a9a2437d71f2b2c3c05c7c5)와 같습니다.
MiB 단위의 수는 검색을 수행하기 위해 디스크에서 읽은 데이터의 양을 나타냅니다.
이 경우에는 데이터세트의 규모가 너무 작아 분산 검색의 효과가 크지 않지만, 10배 넘게 큰 데이터세트에서는 차이가 더 뚜렷해집니다.

## 결론

이 코드에는 벡터 1T개까지 확장되는 인덱스를 만드는 핵심 구성 요소가 있습니다.
[벡터 1T개 인덱싱하기](https://github.com/facebookresearch/faiss/wiki/Indexing-1T-vectors)에서 실제로 사용한 인덱스에 비해 몇 가지를 단순화했습니다.
