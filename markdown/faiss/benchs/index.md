<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 벤치마크 스크립트

이 디렉터리에는 다음 두 논문에서 보고한 수치를 재현할 수 있는 벤치마크
스크립트가 있습니다.

```
@inproceedings{DJP16,
  Author = {Douze, Matthijs and J{\'e}gou, Herv{\'e} and Perronnin, Florent},
  Booktitle = "ECCV",
  Organization = {Springer},
  Title = {Polysemous codes},
  Year = {2016}
}
```
그리고

```
@inproceedings{JDJ17,
   Author = {Jeff Johnson and Matthijs Douze and Herv{\'e} J{\'e}gou},
   journal = {arXiv:1702.08734},
   Title = {Billion-scale similarity search with GPUs},
   Year = {2017},
}
```

구현의 변경, 서로 다른 컴퓨터 등으로 인해 수치(특히 시간)가 조금씩 달라진다는 점에 유의하세요.

스크립트는 독립적입니다. Faiss와, 하위 디렉터리에 저장해야 하는 외부 훈련 데이터에만 의존합니다.

## SIFT1M 실험

[`bench_polysemous_sift1m.py`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/bench_polysemous_sift1m.py) 스크립트는
"Polysemous" 논문의 그림 3에 있는 수치를 재현합니다.

### SIFT1M 받기

실행하려면 다음 위치에서 ANN_SIFT1M 데이터세트를 내려받아

http://corpus-texmex.irisa.fr/

sift1M 하위 디렉터리에 압축을 푸세요.

### 결과

출력은 다음과 같습니다.

```
PQ training on 100000 points, remains 0 points: training polysemous on centroids
add vectors to index
PQ baseline        7.517 ms per query, R@1 0.4474
Polysemous 64      9.875 ms per query, R@1 0.4474
Polysemous 62      8.358 ms per query, R@1 0.4474
Polysemous 58      5.531 ms per query, R@1 0.4474
Polysemous 54      3.420 ms per query, R@1 0.4478
Polysemous 50      2.182 ms per query, R@1 0.4475
Polysemous 46      1.621 ms per query, R@1 0.4408
Polysemous 42      1.448 ms per query, R@1 0.4174
Polysemous 38      1.331 ms per query, R@1 0.3563
Polysemous 34      1.334 ms per query, R@1 0.2661
Polysemous 30      1.272 ms per query, R@1 0.1794
```


## 요소 10억 개 데이터세트 실험

[`bench_polysemous_1bn.py`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/bench_polysemous_1bn.py) 스크립트는
"Polysemous codes" 논문에서 크기가 10억인 두 데이터세트에 대한 실험 몇 가지를 재현합니다.


### BIGANN 받기

http://corpus-texmex.irisa.fr/ 에서 ANN_SIFT1B의 파일 네 개를
bigann/ 하위 디렉터리로 내려받으세요.

### Deep1B 받기

정답(ground truth)과 쿼리는 여기에서 받을 수 있습니다.

https://yadi.sk/d/11eDCm7Dsn9GA

학습 벡터와 데이터베이스 벡터는 다음 스크립트를 사용해

https://github.com/arbabenko/GNOIMI/blob/master/downloadDeep1B.py

데이터를 deep1b/ 하위 디렉터리로 내려받은 다음, 데이터베이스 파일을
base.fvecs로, 훈련 파일을 learn.fvecs로 이어 붙이세요.

### 실험 실행하기

이 실험은 꽤 오래 걸립니다. 재개할 수 있도록 스크립트는 훈련 결과를
임시 디렉터리 `/tmp/bench_polysemous`에 저장합니다.

`bench_polysemous_1bn.py` 스크립트는 인수를 두 개 이상 받습니다.

- 데이터세트 이름: SIFT1000M(SIFT1B 또는 BIGANN이라고도 함) 또는 Deep1B. 작은 실험을 위한 부분 집합을 만들 수 있도록 SIFT1M, SIFT2M,...도 지원합니다(SIFT1B의 부분 집합인 SIFT1M은 위의 SIFT1M과 같지 않다는 점에 유의하세요)

- 만들 인덱스의 타입. 유효한 [index_factory 키](https://github.com/facebookresearch/faiss/wiki/High-level-interface-and-auto-tuning#index-factory)여야 합니다(예는 아래 참고)

- 나머지 인수는 검색 시점 매개변수로 파싱합니다.

### 표 2의 실험

표 2의 `IMI*+PolyD+ADC` 결과는 다음 명령으로 재현할 수 있습니다(16바이트의 경우).

```
python bench_polysemous_1bn.par SIFT1000M IMI2x12,PQ16 nprobe=16,max_codes={10000,30000},ht={44..54}
```

훈련에는 약 2분이 걸리고 벡터를 데이터세트에 추가하는 데에는
3.1시간이 걸립니다. 이 작업은 멀티스레드로 실행됩니다. 위 명령에서는 매개변수
그리드를 설정하기 위해 bash의 [중괄호 확장](https://www.gnu.org/software/bash/manual/html_node/Brace-Expansion.html)을 사용한다는 점에 유의하세요.

검색은 멀티스레드로 실행되지 *않으며*, 출력은 다음과 같습니다.

```
                                        R@1    R@10   R@100     time    %pass
nprobe=16,max_codes=10000,ht=44         0.1779 0.2994 0.3139    0.194   12.45
nprobe=16,max_codes=10000,ht=45         0.1859 0.3183 0.3339    0.197   14.24
nprobe=16,max_codes=10000,ht=46         0.1930 0.3366 0.3543    0.202   16.22
nprobe=16,max_codes=10000,ht=47         0.1993 0.3550 0.3745    0.209   18.39
nprobe=16,max_codes=10000,ht=48         0.2033 0.3694 0.3917    0.640   20.77
nprobe=16,max_codes=10000,ht=49         0.2070 0.3839 0.4077    0.229   23.36
nprobe=16,max_codes=10000,ht=50         0.2101 0.3949 0.4205    0.232   26.17
nprobe=16,max_codes=10000,ht=51         0.2120 0.4042 0.4310    0.239   29.21
nprobe=16,max_codes=10000,ht=52         0.2134 0.4113 0.4402    0.245   32.47
nprobe=16,max_codes=10000,ht=53         0.2157 0.4184 0.4482    0.250   35.96
nprobe=16,max_codes=10000,ht=54         0.2170 0.4240 0.4546    0.256   39.66
nprobe=16,max_codes=30000,ht=44         0.1882 0.3327 0.3555    0.226   11.29
nprobe=16,max_codes=30000,ht=45         0.1964 0.3525 0.3771    0.231   13.05
nprobe=16,max_codes=30000,ht=46         0.2039 0.3713 0.3987    0.236   15.01
nprobe=16,max_codes=30000,ht=47         0.2103 0.3907 0.4202    0.245   17.19
nprobe=16,max_codes=30000,ht=48         0.2145 0.4055 0.4384    0.251   19.60
nprobe=16,max_codes=30000,ht=49         0.2179 0.4198 0.4550    0.257   22.25
nprobe=16,max_codes=30000,ht=50         0.2208 0.4305 0.4681    0.268   25.15
nprobe=16,max_codes=30000,ht=51         0.2227 0.4402 0.4791    0.275   28.30
nprobe=16,max_codes=30000,ht=52         0.2241 0.4473 0.4884    0.284   31.70
nprobe=16,max_codes=30000,ht=53         0.2265 0.4544 0.4965    0.294   35.34
nprobe=16,max_codes=30000,ht=54         0.2278 0.4601 0.5031    0.303   39.20
```

표 2에 보고된 결과는 %pass(해밍 검사를 통과하는 코드 비교의 백분율)가 약 20%인 결과이며, 이는 해밍 임계값 `ht=48`에서 나타납니다.

8바이트 결과는 팩토리 키 `IMI2x12,PQ8`로 재현할 수 있습니다.

### 부록의 실험

부록의 실험은 논문의 ArXiv 버전에만 있습니다(표 3).

```
python bench_polysemous_1bn.py SIFT1000M OPQ8_64,IMI2x13,PQ8 nprobe={1,2,4,8,16,32,64,128},ht={20,24,26,28,30}

                        R@1    R@10   R@100     time    %pass
nprobe=1,ht=20          0.0351 0.0616 0.0751    0.158   19.01
...
nprobe=32,ht=28         0.1256 0.3563 0.5026    0.561   52.61
...
```
여기서도 실행이 완전히 같지는 않지만, 원래 결과는 nprobe=32,ht=28에서 얻었습니다.

Deep1B에서는 간단한 버전의 [자동 조정](https://github.com/facebookresearch/faiss/wiki/High-level-interface-and-auto-tuning/_edit#auto-tuning-the-runtime-parameters)을 사용해 동작점 집합을 훑었습니다.

```
python bench_polysemous_1bn.py Deep1B OPQ20_80,IMI2x14,PQ20 autotune
...
Done in 4067.555 s, available OPs:
Parameters                                1-R@1     time
                                          0.0000    0.000
nprobe=1,ht=22,max_codes=256              0.0215    3.115
nprobe=1,ht=30,max_codes=256              0.0381    3.120
...
nprobe=512,ht=68,max_codes=524288         0.4478   36.903
nprobe=1024,ht=80,max_codes=131072        0.4557   46.363
nprobe=1024,ht=78,max_codes=262144        0.4616   61.939
...
```
원래 결과는 `nprobe=1024,ht=66,max_codes=262144`로 얻었습니다.


## GPU 실험

아래 벤치마크는 Titan X GPU 1개 또는 4개를 실행하며 "GPU 논문"의 결과를 재현합니다. GPU Faiss의 사용 방법을 알아보는 좋은 출발점이기도 합니다.

### SIFT1M에서 검색하기

SIFT1M을 sift1M/ 하위 디렉터리에 받는 방법은 위를 참고하세요. [`bench_gpu_sift1m.py`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/bench_gpu_sift1m.py) 스크립트는 ArXiv 논문의 "exact k-NN time" 그래프와 SIFT1M 수치를 재현합니다.

출력은 다음과 같습니다.

```
============ Exact search
add vectors to index
warmup
benchmark
k=1 0.715 s, R@1 0.9914
k=2 0.729 s, R@1 0.9935
k=4 0.731 s, R@1 0.9935
k=8 0.732 s, R@1 0.9935
k=16 0.742 s, R@1 0.9935
k=32 0.737 s, R@1 0.9935
k=64 0.753 s, R@1 0.9935
k=128 0.761 s, R@1 0.9935
k=256 0.799 s, R@1 0.9935
k=512 0.975 s, R@1 0.9935
k=1024 1.424 s, R@1 0.9935
============ Approximate search
train
WARNING clustering 100000 points to 4096 centroids: please provide at least 159744 training points
add vectors to index
WARN: increase temp memory to avoid cudaMalloc, or decrease query/add size (alloc 256000000 B, highwater 256000000 B)
warmup
benchmark
nprobe=   1 0.043 s recalls= 0.3909 0.4312 0.4312
nprobe=   2 0.040 s recalls= 0.5041 0.5636 0.5636
nprobe=   4 0.048 s recalls= 0.6048 0.6897 0.6897
nprobe=   8 0.064 s recalls= 0.6879 0.8028 0.8028
nprobe=  16 0.088 s recalls= 0.7534 0.8940 0.8940
nprobe=  32 0.134 s recalls= 0.7957 0.9549 0.9550
nprobe=  64 0.224 s recalls= 0.8125 0.9833 0.9834
nprobe= 128 0.395 s recalls= 0.8205 0.9953 0.9954
nprobe= 256 0.717 s recalls= 0.8227 0.9993 0.9994
nprobe= 512 1.348 s recalls= 0.8228 0.9999 1.0000
```
이 실행은 경고 두 개를 냅니다.

- 클러스터링이 훈련 데이터가 충분하지 않다고 경고합니다. 여기에 대해서는 할 수 있는 일이 별로 없습니다.

- add() 함수가 메모리 할당이 비효율적이라고 경고합니다. 하지만 이는 자주 발생할 때에만 문제가 되며, 어차피 추가 시간은 벤치마크하지 않습니다.

작은 데이터세트를 인덱싱할 때는 전체 벡터를 역파일 리스트에 그대로 저장하는 `GpuIVFFlat`을 사용하는 것이 더 효율적입니다. 확장성이 떨어지므로 논문에서는 언급하지 않았습니다. 이 설정을 실험하려면 `index_factory` 문자열을 "IVF4096,PQ64"에서 "IVF16384,Flat"으로 바꾸세요. 결과는 다음과 같습니다.

```
nprobe=   1 0.025 s recalls= 0.4084 0.4105 0.4105
nprobe=   2 0.033 s recalls= 0.5235 0.5264 0.5264
nprobe=   4 0.033 s recalls= 0.6332 0.6367 0.6367
nprobe=   8 0.040 s recalls= 0.7358 0.7403 0.7403
nprobe=  16 0.049 s recalls= 0.8273 0.8324 0.8324
nprobe=  32 0.068 s recalls= 0.8957 0.9024 0.9024
nprobe=  64 0.104 s recalls= 0.9477 0.9549 0.9549
nprobe= 128 0.174 s recalls= 0.9760 0.9837 0.9837
nprobe= 256 0.299 s recalls= 0.9866 0.9944 0.9944
nprobe= 512 0.527 s recalls= 0.9907 0.9987 0.9987
```

### MNIST8m 클러스터링

"infinite MNIST dataset"을 받으려면 [Léon Bottou의 웹사이트](http://leon.bottou.org/projects/infimnist)에 있는 안내를 따르세요. 스크립트는 `mnist8m-patterns-idx3-ubyte` 파일이 `mnist8m` 하위 디렉터리에 있다고 가정합니다.

[`kmeans_mnist.py`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/kmeans_mnist.py) 스크립트는 다음 출력을 냅니다.

```
python kmeans_mnist.py 1 256
...
Clustering 8100000 points in 784D to 256 clusters, redo 1 times, 20 iterations
  Preprocessing in 7.94526 s
  Iteration 19 (131.697 s, search 114.78 s): objective=1.44881e+13 imbalance=1.05963 nsplit=0
final objective: 1.449e+13
total runtime: 140.615 s
```

### SIFT1B에서 검색하기

[`bench_gpu_1bn.py`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/bench_gpu_1bn.py) 스크립트는 앞에서 살펴본 벡터 10억 개짜리 두 데이터세트에서 멀티 GPU 검색을 실행합니다. 많은 검색 옵션을 지원하고, CPU/GPU 병렬성과 GPU 분배를 최대한 활용하기 위해 데이터세트 빌드 과정을 Python에서 분해하므로 앞의 스크립트보다 복잡합니다.

여러 GPU를 사용하더라도 10억 개 데이터세트를 빌드하는 데 몇 시간이 걸릴 수 있습니다. SIFT1M, SIFT2M 등 더 작은 데이터세트에서 모든 것이 잘 동작하는지 먼저 검증하는 것이 좋을 때가 많습니다.

"GPU 논문"의 SIFT1B 검색 결과는 다음 명령으로 얻을 수 있습니다.

<!-- see P57124181 -->

```
python bench_gpu_1bn.py SIFT1000M OPQ8_32,IVF262144,PQ8 -nnn 10 -ngpu 1 -tempmem $[1536*1024*1024]
...
0/10000 (0.024 s)      probe=1  : 0.161 s 1-R@1: 0.0752 1-R@10: 0.1924
0/10000 (0.005 s)      probe=2  : 0.150 s 1-R@1: 0.0964 1-R@10: 0.2693
0/10000 (0.005 s)      probe=4  : 0.153 s 1-R@1: 0.1102 1-R@10: 0.3328
0/10000 (0.005 s)      probe=8  : 0.170 s 1-R@1: 0.1220 1-R@10: 0.3827
0/10000 (0.005 s)      probe=16 : 0.196 s 1-R@1: 0.1290 1-R@10: 0.4151
0/10000 (0.006 s)      probe=32 : 0.244 s 1-R@1: 0.1314 1-R@10: 0.4345
0/10000 (0.006 s)      probe=64 : 0.353 s 1-R@1: 0.1332 1-R@10: 0.4461
0/10000 (0.005 s)      probe=128: 0.587 s 1-R@1: 0.1341 1-R@10: 0.4502
0/10000 (0.006 s)      probe=256: 1.160 s 1-R@1: 0.1342 1-R@10: 0.4511
```

임시 메모리 할당을 1.5G로 줄이기 위해 `-tempmem` 옵션을 사용합니다. 그렇지 않으면 데이터세트가 GPU 메모리에 들어가지 않습니다.

### Deep1B에서 검색하기

같은 스크립트로 Deep1B의 GPU 검색 결과를 생성합니다.

```
python bench_gpu_1bn.py  Deep1B OPQ20_80,IVF262144,PQ20 -nnn 10 -R 2 -ngpu 4 -altadd -noptables -tempmem $[1024*1024*1024]
...

0/10000 (0.115 s)      probe=1  : 0.239 s 1-R@1: 0.2387 1-R@10: 0.3420
0/10000 (0.006 s)      probe=2  : 0.103 s 1-R@1: 0.3110 1-R@10: 0.4623
0/10000 (0.005 s)      probe=4  : 0.105 s 1-R@1: 0.3772 1-R@10: 0.5862
0/10000 (0.005 s)      probe=8  : 0.116 s 1-R@1: 0.4235 1-R@10: 0.6889
0/10000 (0.005 s)      probe=16 : 0.133 s 1-R@1: 0.4517 1-R@10: 0.7693
0/10000 (0.005 s)      probe=32 : 0.168 s 1-R@1: 0.4713 1-R@10: 0.8281
0/10000 (0.005 s)      probe=64 : 0.238 s 1-R@1: 0.4841 1-R@10: 0.8649
0/10000 (0.007 s)      probe=128: 0.384 s 1-R@1: 0.4900 1-R@10: 0.8816
0/10000 (0.005 s)      probe=256: 0.736 s 1-R@1: 0.4933 1-R@10: 0.8912
```

여기서는 메모리가 조금 빠듯하므로 미리 계산한 테이블을 비활성화하고(`-noptables`) 임시 메모리의 양을 제한합니다. `-altadd` 옵션은 추가하는 동안 GPU 메모리가 넘치지 않게 합니다.


### Deep1B의 knn 그래프

같은 스크립트로 Deep1B의 KNN 그래프를 생성합니다. 훈련 세트가 다르므로 위의 역파일은 재사용되지 않는다는 점에 유의하세요. knn 그래프에서는 스크립트가 먼저 전체 데이터세트를 한 번 훑으면서, 평가를 위해 노드 1만 개짜리 부분 집합의 정답 knn을 계산합니다.

```
python bench_gpu_1bn.py Deep1B OPQ20_80,IVF262144,PQ20 -nnn 10 -altadd -knngraph  -R 2 -noptables -tempmem $[1<<30] -ngpu 4
...
CPU index contains 1000000000 vectors, move to GPU
Copy CPU index to 2 sharded GPU indexes
   dispatch to GPUs 0:2
IndexShards shard 0 indices 0:500000000
  IndexIVFPQ size 500000000 -> GpuIndexIVFPQ indicesOptions=0 usePrecomputed=0 useFloat16=0 reserveVecs=0
IndexShards shard 1 indices 500000000:1000000000
  IndexIVFPQ size 500000000 -> GpuIndexIVFPQ indicesOptions=0 usePrecomputed=0 useFloat16=0 reserveVecs=0
   dispatch to GPUs 2:4
IndexShards shard 0 indices 0:500000000
  IndexIVFPQ size 500000000 -> GpuIndexIVFPQ indicesOptions=0 usePrecomputed=0 useFloat16=0 reserveVecs=0
IndexShards shard 1 indices 500000000:1000000000
  IndexIVFPQ size 500000000 -> GpuIndexIVFPQ indicesOptions=0 usePrecomputed=0 useFloat16=0 reserveVecs=0
move to GPU done in 151.535 s
search...
999997440/1000000000 (8389.961 s, 0.3379)      probe=1  : 8389.990 s rank-10 intersection results: 0.3379
999997440/1000000000 (9205.934 s, 0.4079)      probe=2  : 9205.966 s rank-10 intersection results: 0.4079
999997440/1000000000 (9741.095 s, 0.4722)      probe=4  : 9741.128 s rank-10 intersection results: 0.4722
999997440/1000000000 (10830.420 s, 0.5256)      probe=8  : 10830.455 s rank-10 intersection results: 0.5256
999997440/1000000000 (12531.716 s, 0.5603)      probe=16 : 12531.758 s rank-10 intersection results: 0.5603
999997440/1000000000 (15922.519 s, 0.5825)      probe=32 : 15922.571 s rank-10 intersection results: 0.5825
999997440/1000000000 (22774.153 s, 0.5950)      probe=64 : 22774.220 s rank-10 intersection results: 0.5950
999997440/1000000000 (36717.207 s, 0.6015)      probe=128: 36717.309 s rank-10 intersection results: 0.6015
999997440/1000000000 (70616.392 s, 0.6047)      probe=256: 70616.581 s rank-10 intersection results: 0.6047
```

# 추가 벤치마크

이 디렉터리에는 추가 벤치마크도 있습니다(Faiss 코드를 사용하는 방법에 대한 추가 예제 역할도 합니다).
일부 테스트/벤치마크는 최신 상태가 아닐 수 있습니다.

* bench_6bit_codec.cpp - 합성 데이터세트에서 SQ6 양자화용 벡터 코덱을 테스트합니다
* bench_cppcontrib_sa_decode.cpp - 합성 데이터세트에서 PQ, IVFPQ, Resudial+PQ용 벡터 코덱의 특수화된 커널을 벤치마크합니다
* bench_for_interrupt.py - (Python 코드에서 일으킬 수 있는) 인터럽트 콜백 핸들러의 영향을 평가합니다
* bench_hamming_computer.cpp - 해밍 거리 계산의 특수화된 구현
* bench_heap_replace.cpp - 힙 자료 구조의 특정 호출에 대한 여러 구현을 벤치마크합니다
* bench_hnsw.py - SIFT1M 데이터세트에서 HNSW를 다른 방법과 조합해 벤치마크합니다
* bench_hnsw_prune_headroom.py - HNSW prune_headroom이 재현율과 빌드 시간에 미치는 영향을 벤치마크합니다
* bench_index_flat.py - 합성 데이터세트에서 IndexFlatL2를 벤치마크합니다
* bench_index_pq.py - SIFT1M 데이터세트에서 PQ를 벤치마크합니다
* bench_ivf_fastscan_single_query.py - BIGANN 데이터세트에서 IVF{nlist},PQ{M}x4fs의 여러 nprobe 수준에 대해 단일 쿼리를 벤치마크합니다
* bench_ivf_fastscan.py - SIFT1M 데이터세트에서 IVF{nlist},PQ{M}x4fs를 다른 인덱스와 비교합니다
* bench_ivf_selector.cpp - faiss::IDSelectorAll 인터페이스를 사용할 때 생길 수 있는 오버헤드를 확인합니다
* bench_pairwise_distances.py - 두 합성 데이터세트 사이의 쌍별 거리 계산을 벤치마크합니다
* bench_partition.py - 분할 함수를 벤치마크합니다
* bench_pq_tables.py - ProductQuantizer.compute_inner_prod_tables() 호출과 ProductQuantizer.compute_distance_tables() 호출을 벤치마크합니다
* bench_quantizer.py - SIFT1M, Deep1B, BigANN 데이터세트에서 여러 양자화기를 벤치마크합니다
* bench_scalar_quantizer.py - Sift1M 데이터세트에서 IVF+SQ를 벤치마크합니다
* bench_vector_ops.py - 합성 데이터세트에서 내적과 거리 계산을 벤치마크합니다
