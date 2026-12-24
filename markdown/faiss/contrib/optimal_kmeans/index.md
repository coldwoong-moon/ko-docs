<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/contrib/optimal_kmeans/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 최적 k-means

이 패키지는 작은 점 집합에 대한 k-means의 **정확한** 해를 계산합니다. 즉 n개의 점을
비어 있지 않은 k개의 클러스터로 나누는 모든 방법 가운데, 점에서 클러스터 중심점까지의
제곱 거리의 합(SSE)이 가장 작은 것을 구합니다. 일반적인 k-means
알고리즘(Lloyd, `faiss.Kmeans`)은 지역 최솟값만 찾지만, 이 패키지는 전역
최솟값을 찾으므로 휴리스틱이 최적값에서 얼마나 떨어져 있는지 측정하는 데 유용합니다.
정확성은 지정된 float32 비용 점화식에 대한 것이며, 조건이 나쁜 데이터에서는 실제 SSE와 다를 수 있습니다.

n개의 점을 k개의 클러스터로 나누는 방법의 수는 k<sup>n</sup> / k!처럼 증가하므로
검색으로 모두 열거할 수 없습니다. 대신 이 방법은 점의 2<sup>n</sup>개 부분집합에 대한
동적 계획법입니다. 비용은 3<sup>n</sup>처럼 증가하며(가지치기를 사용하면 훨씬 적습니다),
충분한 하드웨어가 있으면 점 n = 30 – 40개까지 가능합니다.

이 방법은 논문 *e-means: outperforming
k-means (in one-tenth the epochs)*(S. Bessa, P.-E. Mazaré, G. Szilvasy, L. Cabannes,
H. Touvron, D. Picard, M. Douze, H. Jégou)의 부록 O에 설명된 OptiKM입니다. 논문은 이를 사용해 k-means와
e-means가 전역 최적값에 얼마나 자주 도달하는지 측정합니다. 이 문서는 구현을
더 자세히 설명하며, 각 장에서 부록의 해당 부분을 알려 줍니다.

```python
from faiss.contrib.optimal_kmeans import optimal_kmeans

cost, assign = optimal_kmeans(xt, k)                    # xt: (n, d) float32
cost, assign, stats = optimal_kmeans(xt, k, version="py", return_what="cost,assign,stats")
```

## 진입점

`optimal_kmeans(xt, k, verbose=False, return_what="cost,assign", version="py", options=None)`

| 인수 | 의미 |
|---|---|
| `xt` | n개 점의 `(n, d)` float32 배열, n ≤ 40. 표현된 행이 중복되면 거부합니다 |
| `k` | 클러스터 수, 1 ≤ k ≤ n |
| `verbose` | 진행 상황을 출력합니다 |
| `return_what` | 쉼표로 구분한 항목: `cost`(최적 SSE, float32), `assign`(각 점의 클러스터, int64), `stats`(시간과 카운터) |
| `version` | 구현과 플래그. 예: `"py"`. 아래 표 참고 |
| `options` | 해당 버전의 매개변수 딕셔너리(각 장에 문서화됨). 알 수 없는 키는 오류를 발생시킵니다 |

**모든 버전은 같은 결과**, 즉 같은 비용과 같은 할당을
반환합니다. 버전은 속도와 처리할 수 있는 문제의 크기만 다릅니다.
테스트에서 모든 버전을 Python 참조 구현과 비교합니다.

## 버전과 문서

각 장은 앞의 것에 기능을 더하는 버전 하나를 설명합니다. 버전 문자열은
기본 이름 뒤에 쉼표로 구분한 플래그를 붙인 것입니다.

| 장 | 버전 | 추가되는 것 |
|---|---|---|
| [1. 참조 구현](01_reference.md) | `"py"` | 문제, 동적 계획법, 정확한 규칙(동점, 반올림), NumPy 구현 |
| [2. C++](02_cpp.md) | `"C"` | C++로 작성한 같은 것(단일 스레드, SIMD 없음). 블록, 쌍, 누적기. C++ 구조체로 된 매개변수 |
| [3. 가지치기](03_pruned.md) | `"C,pruned"` | 이길 수 없는 후보 건너뛰기: 추측 패스, 오프셋, 최소 트리, 깊이 우선 탐색, 정확한 반올림과 동점 |
| [4. AVX-512](04_simd.md) | (Faiss의 SIMD 수준) | 명령어당 float 16개를 처리하는 내부 루프. SIMD 수준이 허용하면 `"C"`와 `"C,pruned"`가 사용합니다 |
| [5. 스레드](05_threads.md) | `"C,pruned,threads"` | 의존성 순서로 실행하는 블록, 컨텍스트 추측, C++ 호출을 감싸는 Python 스레드 |
| [6. GPU](06_gpu.md) | `"GPU"` | CUDA로 하는 블록 결합, 모든 테이블을 GPU 하나의 메모리에 저장 |
| [7. 압축된 테이블](07_compressed.md) | `"GPU,compressed"` | 필요할 때 생성하는 T1, RAM에 압축한 중간 테이블(정확한 엔트리 + 하한), 스트리밍 결합, 마지막 단계의 정확한 재계산 |
| [8. 여러 GPU](08_multigpu.md) | `"multigpu"` | 컴퓨터의 모든 GPU에서 실행하는 압축 버전, GPU당 작업자 스레드 하나 |
| [9. 디스크의 수준 테이블](09_disk_cache.md) | `"multigpu,disk_cache"` | 임시 디렉터리의 파일에 저장하고 메모리 예산 안에서 로드하는 압축된 수준 테이블 |
| [10. 여러 컴퓨터](10_distributed.md) | `"multigpu,distributed"` | 컴퓨터당 프로세스 하나(torch.distributed). 각각 블록의 일부를 계산하고, 결합 중에 블록을 교환합니다 |

## 코드 배치

| 디렉터리 | 내용 |
|---|---|
| `contrib/optimal_kmeans/` | Python 드라이버와 참조 구현, 이 문서 |
| `faiss/impl/optimal_kmeans/` | SWIG로 감싼 C++ 코드(CPU) |
| `faiss/gpu/impl/optimal_kmeans/` | SWIG로 감싼 CUDA 코드 |
| `tests/test_optimal_kmeans.py` | CPU 버전의 테스트 |
| `faiss/gpu/test/torch_test_optimal_kmeans_gpu.py` | GPU 버전의 테스트 |
