<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/contrib/optimal_kmeans/08_multigpu.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 8. 여러 GPU(버전 `"multigpu"`)

이 장에서는 7장의 압축 버전을 컴퓨터의 모든 GPU에서 실행합니다.
압축된 수준 테이블은 컴퓨터의 RAM에 남아 GPU가 공유하며, 각 GPU는
자체 블록 캐시를 사용해 출력 블록을 결합합니다. 결과는 같습니다.

```python
cost, assign = optimal_kmeans(xt, k, version="multigpu")                  # all the GPUs
cost, assign = optimal_kmeans(xt, k, version="multigpu", options={"devices": [0, 1, 2, 3]})
```

논문에서는 H100 GPU 8개가 있는 컴퓨터에서 이 방식으로 OptiKM을 실행했습니다(부록 O.3,
"Performance").

## 8.1 GPU당 작업자 하나

`compressed.GpuWorker`는 GPU 하나의 객체, 즉 Faiss GPU 리소스,
`GpuOptimalKMeansCombiner`, `GpuOptimalKMeansBlockLoader`, 블록 캐시,
누적기를 담습니다. 결합은 작업자마다 Python 스레드 하나를 시작합니다. 스레드는 공유
큐에서 7장의 순서대로(오프셋 맞춤용 블록, 그다음 popcount가 감소하는 순서)
출력 블록을 가져오므로, 블록마다 비용이 매우 다르더라도 GPU가 끝까지
바쁘게 유지됩니다. SWIG는 C++ 코드와 CUDA 코드를 호출하는 동안, torch는 복사하는
동안 GIL을 해제하므로 스레드가 병렬로 실행됩니다. 각 스레드는 Faiss 작업에 자기 디바이스의
torch 스트림을 사용합니다(`using_stream`).

GPU 작업 이후의 모든 것은 공유합니다.

* 출력 블록은 대기 블록의 한도(`max_pending_bytes`)가 하나인 인코더 스레드 풀 하나로
    갑니다.
* 수준 테이블의 오프셋은 어떤 GPU가 계산했든 처음 `fit_blocks`개 블록에
    맞춥니다(블록 번호로 정렬하므로 오프셋은 타이밍에 의존하지 않습니다).
* 최종 결합 c + c의 마지막으로 저장되는 수준 테이블에서, 블록은 다른 GPU가 계산할 수도 있는
    자신의 여집합 M ^ s를 기다립니다.
* 최종 행과 역추적은 CPU에서 실행됩니다(7.4절).

GPU는 필요한 입력 블록을 RAM에서 읽어 자기 캐시에 디코딩하므로
GPU의 캐시는 서로 독립적이며, 같은 T1 블록을 담습니다.

`"GPU,compressed"`는 작업자가 하나인 같은 코드입니다.

## 8.2 매개변수

`"GPU,compressed"`의 옵션(7.5절)에서 `device` 대신 `devices`(GPU 목록, 기본값:
보이는 모든 GPU)를 사용합니다. 같은 GPU가 여러 번 나올 수 있습니다(GPU 하나에
작업자 여러 개. 테스트는 GPU가 하나인 컴퓨터에서 이를 사용합니다).

## 8.3 속도

H100 GPU 8개와 CPU 스레드 128개가 있는 컴퓨터, deep1b의 점 n개, 기본 옵션:

| n | k | GPU 1개 | GPU 2개 | GPU 4개 | GPU 8개 |
|---|---|---|---|---|---|
| 32 | 8 | 44 s | 30 s | 25 s | 26 s |
| 32 | 9 | 85 s | | | 33 s |
| 36 | 8 | 1723 s | | | 457 s |

n = 36, k = 8에서 두 결합은 GPU 8개로 156 s와 206 s가 걸리고(하나로는 659 s와
974 s), 최종 행(86 s)은 CPU에서 실행됩니다. 블록이 적으면(n = 32) GPU가 4개를 넘을 때
CPU가 한계가 됩니다. 결합 하나를 인코딩하는 데 500 – 800 스레드초가 걸리고, 오프셋 맞춤과
각 결합의 마지막 블록들이 인코더를 기다리며, 최종 행에
6 – 8 s가 걸립니다.

## 8.4 테스트

`faiss/gpu/test/torch_test_optimal_kmeans_gpu.py`의 `test_multigpu_*`: GPU 두 개 또는 같은 GPU의
작업자 두 개로 `"multigpu"`를 `"C,pruned"`와 대조합니다.
