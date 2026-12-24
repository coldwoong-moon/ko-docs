<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/contrib/e_means/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

<p align="center">
  <img src="../../../../faiss/contrib/e_means/figure/emeans-wordmark-framed.png.webp" alt="e-means" width="70%">
</p>

# e-means: 10분의 1의 에포크로 k-means를 능가하기

[arXiv](https://arxiv.org/abs/2611.09501) · 블로그 글 링크(곧 공개) · [브라우저 데모](https://e-means.github.io/playground.html) · 재현 스크립트([`benchs/e_means`](https://github.com/facebookresearch/faiss/tree/main/benchs/e_means))

코드 기여자: Gergely Szilvasy, Swann Bessa, Matthijs Douze


## e-means란?

Meta FAIR에서 개발한, k-means를 대체하는 현대적이고 견고한 방법입니다. **e-means**는 추가 하이퍼파라미터 없이 Lloyd의 k-means보다 **더 낮은 손실**을 달성하면서 **에포크 수와 실제 경과 시간에서 약 10배의 속도 향상**을 제공합니다. **e-means**는 지수 이동 평균에 기반한, k-means 문제에 특화된 미니배치 업데이트 규칙을 사용합니다. **balanced e-means**를 사용하면 균형 할당의 쌍대 문제에 대한 경사 하강으로, 매우 빠른 학습으로 거의 완벽한 균형에 도달할 수 있습니다([브라우저 플레이그라운드](https://e-means.github.io/balanced-playground.html)에서 시험해 볼 수 있습니다).

## 사용할 때

e-means는 매우 다양한 규모, 데이터세트, 차원에서 견고함을 보입니다([논문](https://arxiv.org/abs/2611.09501) 참고). 대부분의 k-means 응용에서 e-means는 약 10배 적은 에포크로 같은 손실을 달성할 수 있습니다.

![에포크, CPU 시간, GPU 시간으로 비교한 e-means와 Lloyd의 k-means](../../../../faiss/contrib/e_means/figure/readme_figure_v6.png.webp)

## e-means 인용하기

e-means를 사용한다면 다음 BibTeX 항목으로 논문을 인용해 주세요.

```bibtex
@misc{bessa2026emeans,
  title  = {{e-means}: outperforming {k-means} (in one-tenth the epochs)},
  author = {Bessa, Swann and Mazar{\'e}, Pierre-Emmanuel and Szilvasy, Gergely and
            Touvron, Hugo and Picard, David and Douze, Matthijs and J{\'e}gou, Herv{\'e}},
  year   = {2026},
  note   = {Preprint},
  url    = {https://arxiv.org/abs/2611.09501}
}
```

## 설치


e-means는 faiss에 포함되어 있으며, faiss만으로 CPU에서 e-means를 실행할 수 있습니다. GPU에서 e-means는 Triton/CuTe 커널과 함께 PyTorch를 통해 실행되고 faiss를 전혀 호출하지 않으므로, GPU 컴퓨터에서도 faiss의 CPU 빌드로 충분합니다. GPU에서 실행하려면 [공식 지침](https://pytorch.org/get-started/locally/)에 따라 CUDA 지원 PyTorch를 설치하세요. Linux CUDA 빌드는 Triton도 함께 설치합니다. Hopper GPU(SM90: H100과 H200)의 CuTe 커널을 사용하려면 CUTLASS DSL 4.7.1 이상과 QuACK 0.6.5 이상을 설치하세요. `cuda-cccl[cu13]`은 선택 사항이지만 그룹화 성능을 위해 권장합니다. Triton 패키지만 설치했다면 `assignment_backend="triton"`을 명시적으로 선택하세요.

```bash
pip install faiss-cpu      # enough on a CPU, and also for GPU runs
# GPU runs: CUDA-enabled PyTorch from https://pytorch.org/get-started/locally/ (it brings Triton)
python -m pip install "nvidia-cutlass-dsl[cu13]>=4.7.1" "quack-kernels[cu13]>=0.6.5" "cuda-python>=13,<14"   # CuTe, SM90
python -m pip install "cuda-cccl[cu13]"    # optional, recommended for grouping performance
```

```python
from faiss.contrib.e_means import NumpyEmeans
```

| 패키지 | 추가되는 기능 |
|---|---|
| faiss-cpu와 NumPy | CPU의 NumPy 배열 |
| PyTorch | CPU나 GPU에서 PyTorch 텐서로 보관하는 데이터 |
| 위의 CuTe 패키지 세 개 | 가장 빠른 커널, H100과 H200 전용(`assignment_backend="cute"`) |
| `cuda-cccl`(선택 사항) | CuTe 커널 내부의 더 빠른 그룹화. 없으면 e-means는 한 번 경고하고 PyTorch 대체 구현을 사용합니다 |
| Triton | A100 이상인 다른 최신 NVIDIA GPU의 빠른 커널(`assignment_backend="triton"`) |

GPU 커널은 처음 실행될 때 컴파일되며, 몇 초가 걸립니다.

## 빠른 시작

차원 `d`와 클러스터 수 `k`로 `Emeans` 클래스를 인스턴스화하세요. `train` 메서드를 사용해 벡터로 학습시키고, 반환된 중심점과 데이터세트 레이블을 읽으세요. 추가 벡터를 할당하려면 `assign` 메서드를 사용하세요. GPU에서는 학습과 최근접 중심점 할당을 위해 Triton, CuTe, PyTorch 백엔드를 제공합니다. CPU에서는 NumPy 배열에 `k=1`(비용 기반 되살리기에는 `k=2`)로 faiss 프리미티브 `faiss.knn`을 사용하고, CPU 텐서에는 Pytorch를 사용합니다. Triton 백엔드와 CuTe 백엔드는 PyTorch 백엔드보다 훨씬 빠르다는 점을 강조합니다. PyTorch 백엔드는 Triton과 CuTe를 지원하지 않는 GPU를 위한 대체 수단입니다.

CPU에서는 다음과 같습니다.

```python
import numpy as np
from faiss.contrib.e_means import NumpyEmeans

x = np.random.rand(200_000, 64).astype("float32")      # 200,000 vectors of dimension 64

em = NumpyEmeans(64, 500)                    # 500 clusters, 5 passes over the data by default
centroids, labels = em.train(x)          # (500, 64) float32, and each vector's cluster
x_new = np.random.rand(100_000, 64).astype("float32")
distances, new_labels = em.assign(x_new) # the nearest centroid of new vectors
```

레이블은 마지막 학습 에포크에서 추가 비용 없이 얻습니다. 마지막 에포크 동안에도 중심점이 계속 움직였으므로, 레이블이 항상 각 벡터의 가장 가까운 최종 중심점인 것은 아닙니다. 정확한 최근접 중심점 레이블이 필요하면 학습 벡터에도 `assign`을 호출하세요. 실제로 고정된 FLOP 예산 T에서는, e-means를 T-1 에포크 실행하고 학습 벡터에 `assign`을 호출하는 것(에포크 하나만큼의 FLOP이 듭니다)보다 e-means를 T 에포크 실행하고 반환된 레이블을 사용하는 편이 낫습니다.

GPU에서는 이미 GPU에 있는 PyTorch 텐서를 전달하세요. e-means는 데이터를 CPU에서 GPU로 대신 옮겨 주지 않습니다.
e-means는 입력을 실행할 수 있는 가장 빠른 커널을 고릅니다. BF16 데이터에 대해 H100과 H200에서는 CuTe, 다른 최신 NVIDIA GPU에서는 Triton, 그 밖에는 PyTorch입니다.

```python
import torch
from faiss.contrib.e_means import Emeans

xg = torch.from_numpy(x).cuda().to(torch.bfloat16)   # on the GPU, in 16-bit (BF16)
em = Emeans(64, 1024)
centroids, labels = em.train(xg)
print(em.recipe["assignment_backend"])               # the kernels it picked, "cute" on an H100
```

백엔드를 명시적으로 고르려면 `assignment_backend="cute"`, `"triton"`, `"native"`(PyTorch) 중 하나를 전달하세요. 자동 선택과 명시적 선택 모두, 선택된 백엔드를 실행할 수 없거나 필요한 소프트웨어가 없거나 손상되었거나 호환되지 않으면 오류를 발생시킵니다. 어떤 백엔드가 선택되었는지 보려면 `em.recipe["assignment_backend"]`를 읽으세요.

## 매개변수

기본적으로 학습 패스 수(`nepochs`)만 구성하면 됩니다. 배치 크기와 초기 스텝 크기 같은 하이퍼파라미터는 경험적 스케일링 법칙을 사용해 자동으로 도출됩니다.

### 핵심 구성

- **`nepochs`**(`float`, 기본값: `5`): 학습 패스 수. 소수 값(예: 2.5)도 지원합니다. 대개 5이면 수렴한 Lloyd의 손실보다 낮은 손실을 얻기에 충분합니다.
- **`batch_law`**(`str`, 기본값: `"auto"`): 배치 크기를 계산하는 방법을 결정합니다.
    - `"auto"`: 저차원에서는 `"quality"`를, 그 밖에는 `"throughput"`을 고릅니다(아래 참고 사항을 보세요).
    - `"throughput"`: 학습 속도에 최적화되어 있습니다.
    - `"quality"`: `"throughput"`보다 대략 $8\times$ 작은 배치를 사용합니다. 최종 MSE가 더 낮아지지만, 작은 데이터세트에서는 학습이 더 느릴 수 있습니다.

> **저차원에 관한 참고 사항.** $d \le 16$이면 e-means는 기본적으로 quality 배치를 사용하고, $d \le 2$이면 질량 기반 되살리기를 사용하는 클래스에서 클러스터 되살리기도 끕니다(클러스터 되살리기 참고). quality 배치는 저차원에서 이점이 더 크고, 클러스터 되살리기는 $d = 2$에서 해롭다는 것을 확인했습니다. 프로세스가 여러 개이면(`DistributedEmeans`, `EmeansShardedCentroids`) 배치는 여전히 프로세스 수로 나누어떨어져야 하는데, 작은 저차원 문제에서는 quality 배치가 그렇지 않을 수 있습니다. 이때 `begin`은 해당 법칙과 배치를 밝히며 예외를 발생시킵니다. `batch_law="throughput"`이나 프로세스 수로 나누어떨어지는 `batch_size`를 전달하세요.

### 수동 재정의

- **`batch_size`**(`int`, 선택적): 스케일링 법칙을 재정의합니다. 직접 설정하면 식 (3)에 따라 `alpha0`이 자동으로 조정됩니다.
- **`alpha0`**(`float`, 선택적): 계산된 초기 스텝 크기를 재정의합니다.
- **`max_points_per_centroid`**(`int`, 선택적): `faiss.Kmeans`에서처럼 학습 집합의 크기를 제한합니다. `train`이 `max_points_per_centroid * k`개보다 많은 벡터를 받으면 그 수만큼의 무작위 부분집합(`seed`에서 뽑음)으로 학습하고, 나머지에는 레이블 -1을 반환합니다. 이때 스케일링 법칙은 부분집합의 크기를 사용합니다.

### 스케일링 법칙

| 번호 | 법칙 | 공식 |
|---|---|---|
| (1) | 배치 크기(`"throughput"`) | $B = 0.035134 \cdot k^{0.134749} \cdot n^{0.876473} \cdot T^{0.813344}$ |
| (2) | 배치 크기(`"quality"`) | $B = 0.00439175 \cdot k^{0.134749} \cdot n^{0.876473} \cdot T^{0.813344}$ |
| (3) | 시작 스텝 크기($\alpha_0$) | $\alpha_0 = 0.8244 \cdot k^{-0.4617} \cdot B^{0.9003} \cdot n^{-0.4498} \cdot T^{-0.1057}$ |

변수: $n$은 전체 벡터 수, $k$는 클러스터 수, $T$는 패스 수(`nepochs`),
$B$는 배치 크기입니다.

제약 조건은 다음과 같습니다.

- (1)이나 (2)로 계산한 배치 크기 $B$는 가장 가까운 2의 거듭제곱으로 반올림되며
    $\approx n/2$로 상한이 정해집니다. 따라서 배치는 예산에 따라 단계적으로 커지므로, 반올림
    경계를 사이에 두고는 품질이 단조롭지 않습니다(예: n=4M, k=16,384일 때 nepochs 2.8과 3 사이에서 배치가 두 배가 됩니다).
- (3)의 스텝 크기 $\alpha_0$은 $[0.0001, 1.0]$ 범위로 제한됩니다.

### 예제

이 예제들은 GPU 빠른 시작의 텐서 `xg`를 사용합니다.

```python
# 1. Custom pass count (default scaling laws applied)
em = Emeans(64, 1024, nepochs=3)
em.train(xg)
print(em.recipe["batch_size"], em.recipe["alpha0"], em.recipe["steps_per_pass"])

# 2. Fractional passes
em = Emeans(64, 1024, nepochs=2.5)

# 3. Quality mode (uses Eq. 2; yields ~8x smaller batch size)
em = Emeans(64, 1024, batch_law="quality")

# 4. Manual batch size (alpha0 adjusts automatically via Eq. 3)
em = Emeans(64, 1024, batch_size=8192)

# 5. Full manual override
em = Emeans(64, 1024, batch_size=8192, alpha0=0.05)
```

## `Emeans` 클래스의 설정과 결과

설정은 모델을 만들 때 `Emeans`에 전달하는 인수입니다. `d`와 `k`만
필수입니다. `help(Emeans)`는 모든 인수와 메서드를 자세히 설명합니다.

변환에는 `QuantizedEmeans(d, k, quantizer=q)`를 사용하세요. "데이터 정밀도"를 참고하세요.

```python
em = Emeans(64, 1024, nepochs=5, seed=0)   # d and k, then any of the settings below
```

| 설정 | 기본값 | 하는 일 |
|---|---|---|
| `d` | 필수 | 벡터의 차원 |
| `k` | 필수 | 클러스터 수 |
| `nepochs` | `5` | 데이터를 도는 패스 수, 소수도 가능 |
| `assignment_backend` | `"auto"` | 가장 가까운 중심점을 찾는 커널. auto는 H100/H200 BF16에서 CuTe를 고르고, 아니면 Triton, 아니면 PyTorch를 고릅니다 |
| `batch_law` | `"auto"` | 배치 크기를 고르는 법칙: `"throughput"`(식 1), `"quality"`(식 2), 또는 둘 중에서 고르는 `"auto"`(위의 저차원에 관한 참고 사항을 보세요) |
| `batch_size` | 배치 법칙이 선택 | 배치 크기. 생략하면 식 (1)이나 (2)로 선택합니다 |
| `alpha0` | 식 (3) | 시작 스텝 크기. 생략하면 배치 크기에서 식 (3)으로 계산합니다 |
| `unused_threshold` | `None` | 이동 개수가 평균의 이 비율 아래로 떨어진 클러스터를 되살립니다. `None`은 전역 중심점이 두 개 이상인 로컬, 복제, 전수 중심점 샤딩 실행에서, 허용되는 부동소수점 표현과 인코딩된 표현 전체에 걸쳐 비용 기반 되살리기를 사용합니다(아래 클러스터 되살리기 참고). 질량 기반 되살리기를 사용하려면 숫자를 전달하세요. 호출자가 구동하는 복제/샤딩 루프는 로컬 train의 마무리 인계 없이 최종 패스 레이블을 유지합니다. |
| `max_points_per_centroid` | `None` | 벡터가 더 많으면 `max_points_per_centroid * k`개의 무작위 부분집합으로 학습하고, 나머지는 레이블 -1을 받습니다. `None`은 전부로 학습합니다 |
| `seed` | `1234` | 시작 중심점, 섞기, 되살리기의 시드 |
| `verbose` | `False` | 패스마다 통계 한 줄을 출력합니다 |
| `assignment_chunk_size` | 입력에 따라 다름 | 한 번에 검색하는 행 수. 메모리와 속도에만 영향을 줍니다 |
| `centroid_chunk_size` | `4096` | 한 번에 검색하는 중심점 수, PyTorch 커널 전용 |
| `capture_assignments` | `True` | 마지막 패스에서 얻은 각 벡터의 레이블을 보관합니다(벡터당 8바이트) |
| `spherical` | `False` | 코사인 유사도를 위해 중심점을 단위 구면 위에 유지합니다 |

결과는 학습이 끝난 모델에서 읽는 값입니다.

```python
centroids, labels = em.train(xg)
print(em.centroids.shape, em.recipe["batch_size"])   # two of the results below
```

| 결과 | 설명 |
|---|---|
| `em.train(x)` | 중심점과 각 학습 벡터의 마지막 패스 레이블을 반환합니다 |
| `em.centroids` | 입력과 같은 디바이스에 있는, 32비트 부동소수점 중심점 |
| `em.assignments` | 모델에 보관된 같은 마지막 패스 레이블 |
| `em.assign(x)` | 각 벡터의 가장 가까운 중심점과 그 제곱 거리(구면 모드에서는 유사도이며, 클수록 가깝습니다) |
| `em.obj` | 중심점이 움직이는 동안 측정한 패스별 오차(최종 오차가 아님) |
| `em.iteration_stats` | 패스별 오차, 시간, 불균형, 분할 횟수 |
| `em.recipe` | 실제로 사용한 배치 크기, 스텝 크기, 패스당 스텝 수, 패스당 행 수, 커널 |
| `em.n_splits` | 되살린 죽은 클러스터의 수 |

## CPU에서

데이터가 NumPy 배열이거나 CPU에 있는 PyTorch 텐서이면 e-means는 CPU에서 실행됩니다. 작은 문제를 다루거나 이것저것 시험해 보기에 편리합니다. GPU가 훨씬 빠르므로, $n$이 데이터세트 크기이고 $k$가 클러스터 수일 때 $n \times k > 10^{10}$인 구성에서는 GPU를 사용할 것을 권장합니다. 입력의 타입에 따라 두 가지 경로가 있습니다.

- **NumPy 배열:** 각 벡터의 가장 가까운 중심점을 32비트 부동소수점으로 `faiss.knn`을 사용해 찾습니다. `float64` 같은 다른 부동소수점 타입은 먼저 변환되며, 이때 32비트 사본이 만들어집니다.
- **CPU의 PyTorch 텐서:** 역시 전용 PyTorch CPU 경로로 32비트 부동소수점으로 계산합니다. 16비트 텐서(FP16, BF16)도 받지만 32비트로 변환합니다.

CPU에서는 `quantizer` 매개변수가 `None`으로 남아 있어야 한다는 점에 유의하세요. 또한 faiss와 PyTorch는 기본적으로 사용할 수 있는 모든 코어를 사용합니다. 더 적게 사용하려면 `faiss.omp_set_num_threads(n)`과 `torch.set_num_threads(n)`을 호출하세요.

## GPU에서: 네 가지 경우

GPU에서 할 일은 메모리에 무엇이 들어가는지, 즉 데이터인지 중심점인지 둘 다 아닌지에 따라 다릅니다. 더 빠른 속도를 원하면 GPU를 더 사용할 수도 있습니다.

| 상황 | 사용할 것 |
|---|---|
| 데이터와 중심점이 모두 GPU 1개에 들어감 | `x`를 GPU 1개에 두고 `train(x)`, "데이터와 중심점이 GPU 1개에 들어가는 경우" 참고 |
| 데이터는 GPU 1개에 들어가지 않지만 중심점은 들어감 | 배치 루프, "데이터가 메모리에 비해 너무 큰 경우" 참고 |
| 앞의 두 경우이지만 더 빠른 학습을 원함 | 중심점을 복제한 여러 GPU, "여러 GPU"의 `DistributedEmeans` 참고|
| 중심점이 GPU 1개에 들어가지 않음 | 중심점을 샤딩한 여러 GPU, "여러 GPU"의 `EmeansShardedCentroids` 참고 |

### 데이터와 중심점이 GPU 1개에 들어가는 경우
데이터를 GPU에 올리고 `train`을 호출하세요. 마지막 패스는 모든 벡터의 레이블을 보관하고(벡터당 8바이트, `capture_assignments=False`로 끌 수 있음), 학습은 정확한 마무리 평균으로 끝납니다. GPU는
데이터, 중심점과 그 누적 합, 레이블, 작은 작업 버퍼를 담을 수 있어야 합니다. CuTe는 준비된 중심점 집합마다 최대 네 개의 행 작업 공간 바인딩을 유지합니다(약 4 × 청크 × d × 2바이트, 기본 청크로 d = 3072일 때 약 0.5 GiB). 호출자가 캡처한 CUDA 그래프는 재설정될 때까지 자신이 캡처한 바인딩을 살려 두어야 합니다.

```python
import numpy as np, torch
from faiss.contrib.e_means import Emeans

xg = torch.from_numpy(x).cuda()        # your float32 NumPy array, copied to the GPU once
assert torch.isfinite(xg).all()        # the GPU path does not check for NaN or infinity
em = Emeans(64, 1024, nepochs=5)
centroids, labels = em.train(xg)       # both come back on the GPU
print(em.recipe["assignment_backend"], em.recipe["batch_size"])   # kernels used, batch size
```

알아 둘 점이 두 가지 있습니다.

- **데이터가 이미 GPU에 있어야 합니다.** NumPy 배열이나 CPU 텐서는 대신 CPU에서 학습합니다.
- **GPU 데이터는 NaN이나 무한대를 검사하지 않습니다.** 잘못된 값 하나는 학습을 멈추지 않으며 눈치채지
    못하고 지나갈 수 있습니다. 테스트에서는 무한대 좌표 하나가 중심점 몇 개를 망가뜨렸지만, 보고된
    손실은 정상으로 보였습니다. 먼저 데이터를 확인하세요: `assert torch.isfinite(xg).all()`.


### 데이터가 메모리에 비해 너무 큰 경우

데이터는 학습하는 디바이스의 메모리(GPU, 또는 CPU의 RAM)에 들어가지 않지만 중심점은 들어갈 때 해당합니다. `train`에는 그 디바이스에 있는 하나의 배열이나 텐서로 된 전체 데이터가 필요합니다. 데이터가 디바이스에 들어가지 않으면 배치를 직접 공급하며, 모델은 같은 알고리즘을 실행합니다. `train`은 내부적으로 정확히 이 루프를 실행합니다.

학습은 `begin`에 전달한 시작 중심점의 디바이스에서 실행되며, 모든 배치도 그 디바이스에
있어야 합니다. 다음 학습 루프를 사용해 각 배치를 직접 그곳으로 복사하세요.

```python
import numpy as np, torch
from faiss.contrib.e_means import Emeans

em = Emeans(d, k)                           # d: dimension, k: number of clusters
rng = np.random.default_rng(0)
start = torch.from_numpy(x[rng.choice(len(x), k, replace=False)]).cuda()   # starting centroids
em.begin(len(x), start)                     # total rows: the model now lives on the GPU
B = em.recipe["batch_size"]
for rows in em.recipe["epoch_rows"]:        # one entry per pass
    order = rng.permutation(len(x))[:rows]  # a fresh random order every pass
    for i in range(0, rows, B):
        batch = torch.from_numpy(x[order[i:i + B]]).cuda()   # in practice: read from disk
        em.update(em.accumulate(batch))
    em.end_epoch()
centroids = em.finalize()
```

다음 규칙을 따르세요.

- `begin`과 `finalize`를 호출하는 것을 잊지 마세요.
- 모든 배치는 정확히 레시피의 배치 크기여야 합니다. 각 패스의 마지막 배치만 예외이며, 남은
    만큼입니다.
- 배치 크기가 너무 커서 배치 누적을 해야 한다면, 각 조각에 `accumulate`를 호출한 다음 마지막 `accumulate`가 반환한 것으로 `update`를 한 번 호출하세요.
- 모든 벡터는 패스마다 정확히 한 번 나와야 합니다. 코드는 개수를 확인할 뿐, 어떤 벡터를
    보내는지는 확인하지 않습니다.

위와 같이 작성하면 각 복사가 GPU를 기다립니다. 로딩과 계산을 겹치려면 고정된(pinned) 호스트 버퍼와
별도의 CUDA 스트림을 사용하세요. DINO 데모의 리더(`benchs/e_means/ssd_streaming.py`)는
SSD에서 읽은 데이터에 대해 이렇게 합니다.

데이터가 GPU 하나에는 들어가지 않지만 여러 GPU에 나누면 들어간다면, 샤딩된 중심점이 배치 처리를
대신해 줍니다. 다음 절을 참고하세요.

## 여러 GPU

다중 GPU 학습은 `torchrun`으로 시작해 GPU마다 프로그램 사본을 하나씩 실행합니다.

```bash
torchrun --standalone --nproc-per-node=8 my_script.py
```

각 사본은 GPU 하나를 소유하고, 그룹(`torch.distributed`)에 참여하며, 데이터에서 자신의 몫만
자기 GPU에 로드합니다. e-means는 데이터세트를 나누거나 옮기지 않습니다. 각 사본이 어떤 행을 로드할지는
대개 랭크에 따라 직접 결정합니다. 사본은 배치마다 e-means 내부에서 동기화되므로, 모두 같은
설정으로 같은 호출을 해야 합니다.

중심점이 GPU 하나에 들어가는지에 따라 두 가지 클래스가 있습니다.

| | 복사된 중심점(`DistributedEmeans`) | 샤딩된 중심점(`EmeansShardedCentroids`) |
|---|---|---|
| 각 GPU의 중심점 | 전부 | 그 1/n_gpus인 조각 |
| 사용할 때 | 중심점이 GPU 하나에 들어갈 때 | 중심점이 GPU 하나에 들어가지 않을 때 |
| 배치마다 | 각 GPU가 배치의 자기 몫을 모든 중심점에 대해 처리한 다음, 클러스터별 합을 GPU 간에 더합니다 | 전체 배치를 모든 GPU에 보내고, 각 GPU가 자기 조각에 대해 점수를 매긴 다음, GPU들이 각 벡터의 가장 가까운 중심점을 합의합니다 |
| 학습 | 직접 작성한 배치 루프: `train`이 없습니다 | `train(x_local)`이 배치 처리를 합니다 |
| CPU에서도 가능 | 예 | 아니요, GPU 전용 |
| 요구 사항 | 배치와 모든 패스의 행 수가 GPU 수로 나누어떨어져야 함 | 같은 조건에 더해, `k`가 GPU 수로 나누어떨어지고 모든 GPU가 같은 수의 행을 담아야 함(IVF 변형에는 `quantizer=None`도 필요) |

배치 크기는 2의 거듭제곱이므로 GPU를 2, 4, 8개 사용하세요. 3개나 6개이면 배치가 나누어떨어지지 않습니다.

샤딩된 중심점에서는 모든 GPU가 모든 GPU에서 모은 전체 배치를 한꺼번에 담습니다.
데이터와 중심점에 더해, GPU마다 이를 위해 `batch_size * d * bytes per value`만큼을 예산에 잡으세요.

샤딩된 중심점의 경우 각 GPU에서 다음 스크립트를 실행해야 합니다.

```python
import os, numpy as np, torch, torch.distributed as dist
from faiss.contrib.e_means import EmeansShardedCentroids

local_rank = int(os.environ["LOCAL_RANK"])
torch.cuda.set_device(local_rank)
dist.init_process_group("nccl")
rank, world = dist.get_rank(), dist.get_world_size()

data = np.load("vectors.npy", mmap_mode="r")          # nothing read yet
d, k = data.shape[1], 1024                            # dimension, number of clusters
assert len(data) % world == 0, "data rows must divide evenly across ranks"
share = len(data) // world                            # equal shares
x_local = torch.from_numpy(np.array(data[rank * share:(rank + 1) * share])).cuda()

em = EmeansShardedCentroids(d, k, nepochs=5, group=dist.group.WORLD)
my_centroids, my_labels = em.train(x_local)   # this GPU's slice, labels of its rows (global ids)

slices = [torch.empty_like(my_centroids) for _ in range(world)]
dist.all_gather(slices, my_centroids.contiguous())    # all k centroids, in order
dist.destroy_process_group()
```

복사된 중심점의 경우, 각 사본이 실행하는 학습 루프는 다음과 같습니다(`d`, `k`, `x_local`, `rank`, `world`는 위와 같음).

```python
from faiss.contrib.e_means import DistributedEmeans

em = DistributedEmeans(d, k, nepochs=5, group=dist.group.WORLD)
dev = x_local.device
init = x_local[torch.randperm(len(x_local), device=dev)[:k]]   # rank 0's starting centroids are used
em.begin(len(x_local) * world, init)
B = em.recipe["batch_size"]                     # the batch summed over all GPUs
for rows in em.recipe["epoch_rows"]:            # rows per pass, over all GPUs
    order = torch.randperm(len(x_local), device=dev)
    for start in range(0, rows, B):
        a, b = start // world, min(rows, start + B) // world   # this GPU's share of the batch
        em.update(em.accumulate(x_local[order[a:b]]))         # sums are added across GPUs
    em.end_epoch()
centroids = em.finalize()                       # the same on every GPU
```

샤딩된 중심점에서 (SSD 데모처럼) `train`을 호출하는 대신 데이터에 대한 루프를 직접 작성하면,
다시 검색하지 않고 마지막 패스에서 저장한 레이블로 최종 평균을 구할 수 있습니다. 마지막 패스 뒤,
`finalize` 전에 `em.final_closing_mean(batches, assignments=codes)`를 호출하세요.
`codes`는 그 레이블을 CPU에 담으며(int32 또는 int64, 마지막 패스가 건너뛴 행은 `-1`), `batches`는
같은 순서로 행을 돌아야 합니다. `assignments`가 없으면 모든 행을 최종 중심점에 대해 한 번 더
할당합니다.

이들은 서로 다른 세 가지 마무리 경로입니다. 일반적인 비용 기반 `finalize`는 각 중심점의 마지막
분할 이후의 행에서 유지한 통계를 사용하며, 빈 중심점은 이동 위치를
유지합니다. 저장 모드는 제공된 레이블을 수정이나 검색 없이 평균 내며, 나중에 일어난 분할 전에
저장된 행도 포함하고, 그 개수를 모든 최종 패스 할당과 대조해 검증합니다. 새로운 스캔은 제공된 모든
행을 최종 중심점 스냅숏에 대해 할당하고 그 새 할당을 평균 냅니다.

`EmeansShardedCentroidsIVF`는 IVF 인덱스로 가장 가까운 중심점을 찾습니다. 이 방법은 근사이며,
중심점이 매우 많을 때, 대개 $10^6$개를 넘을 때 이득이 됩니다. GPU 두 개에 상주시키는 방식과
SSD에서 스트리밍하는 방식의 100억 벡터 DINO 데모는 자체 README와 함께 `benchs/e_means/`에 있습니다.

탐사한 리스트 내부의 검색(`ivf_fine.py`)은 CUDA에서 패스 한 번입니다. 라우팅된 (행, 탐사) 쌍을
리스트별로 정리하고, 쌍의 타일마다 각 리스트를 한 번씩 스캔하며, 마지막에 탐사 결과를 병합합니다. 점수는
표현된 피연산자를 축약 순서대로 FP32로 누적하며, 점수가 같으면 더 낮은 ID가 선택됩니다.
탐사할 리스트는 `torch.topk` 대신 정확한 기수 선택(radix select)을 통해 거친 점수에서 얻으며, 리스트와
탐사 횟수가 몇이든 가능합니다(같은 리스트가 같은 순서로 나오고, 점수가 같으면 더 낮은 리스트 ID가 선택됩니다). H100/H200에서 BF16 피연산자를
사용하면(`EmeansShardedCentroidsIVF`의 기본값) 커널은 CuTe입니다(`ivf_fine_cute.py`, 아래 표의 CuTe
패키지 필요). 그 밖에는 Triton 커널이 같은 비트를 반환하며, FP16과 FP32 피연산자도 처리합니다.
CPU에서는 같은 검색이 PyTorch 연산으로 실행됩니다. CuTe 커널은 형상마다 첫 호출에서 두 가지 후보 타일
너비(128과 256)의 시간을 재고 더 빠른 쪽을 유지합니다. 고정하려면 `ivf_fine.DEFAULT_TILE = 128`이나 `256`을
설정하세요.

## GPU의 커널과 데이터 정밀도

### 커널
e-means 실행 시간의 대부분은 각 학습 벡터를 가장 가까운 중심점에 할당하는 데 쓰입니다. 이 계산을 최대한 빠르게 하기 위해 CuTe와 Triton으로 최적화된 커널을 만들었습니다. 일반 PyTorch 경로도 대체 수단으로 제공하지만, 거리 계산을 최근접 중심점 선택과 융합하지 않으므로 Triton 커널과 CuTe 커널보다 훨씬 느리다는 점에 유의하세요.

실행에서 어떤 구현(CuTe, Triton, PyTorch)을 사용할지는 GPU 종류와 데이터의 정밀도에 따라 자동으로 선택됩니다.

| 데이터 | H100/H200 | B200 | B300 | A100 | 그 밖의 최신 GPU(RTX 30/40, L40S, A10) | 구형 GPU(V100, T4) |
|---|---|---|---|---|---|---|
| FP32, 기본 BF16 변환 | **CuTe**¹ | Triton¹ | Triton¹ | Triton¹ | Triton¹ | 불가 |
| 네이티브 FP32(`quantizer=None`) | Triton | Triton | Triton | Triton | Triton | PyTorch |
| BF16 | **CuTe** | Triton | Triton | Triton | Triton | 불가 |
| FP16 | Triton | Triton | Triton | Triton | Triton | 불가 |
| FP8(`float8_e4m3fn`) | Triton² | Triton | Triton | 불가 | 불가 | 불가 |
| INT8, UINT8 | Triton² | Triton | 불가 | Triton | 불가 | 불가 |
| float64 | 불가 | 불가 | 불가 | 불가 | 불가 | 불가 |

- ¹ CUDA FP32 입력은 기본적으로 BF16 피연산자를 사용합니다. 네이티브 FP32 입력을 유지하려면
    `QuantizedEmeans(d, k, quantizer=None)`을 사용하세요. 이는 지원되는 크기에 대한 자동 선택이며,
    선택된 백엔드는 `em.recipe["assignment_backend"]`에 기록됩니다.
- ² `assignment_backend="cute"`를 전달하면 CuTe입니다.
- "불가"는 학습이 시작 시점에 오류와 함께 거부된다는 뜻입니다.
- 선택한 백엔드에 필요한 패키지를 설치하세요. 필요한 소프트웨어가 없거나 손상되었거나 호환되지 않으면
    오류가 발생하며, e-means는 다른 할당 백엔드로 전환하지 않습니다.
- FP8 데이터와 INT8 데이터는 일치하는 변환기를 전달하지 않는 한 자체 단위의 원시 코드로 사용됩니다.
    INT8은 차원도 43,919 이하여야 합니다.
- AMD GPU에는 PyTorch를 통한 네이티브 FP32, 즉 `QuantizedEmeans(d, k, quantizer=None)`이 필요합니다.
    CPU에서는 계산이 FP32로 유지됩니다(CPU에서 참고).
- CUDA에서 배치 합은 분할 축약 경로(FP32/BF16, d ≤ 4096; d ≥ 128 또는 SM90)에서 결정적입니다.
    다른 경로는 `index_add_`를 사용하므로, 실행이 정확히 반복되어야 한다면
    `torch.use_deterministic_algorithms(True)`를 호출하세요.

### 데이터 정밀도
e-means 실행에 사용하는 정밀도는 학습 속도에 중요한 영향을 줍니다. GPU에서 e-means 반복은 최신 GPU가 더 빠르게 처리하는 더 작은 숫자 형식, 즉 16비트 부동소수점(FP16, BF16), 8비트 부동소수점
(FP8), 8비트 정수(INT8)로 실행할 수 있습니다. 중심점, 누적 합, 반환되는 거리는 항상
32비트 부동소수점(FP32)으로 유지됩니다. 가장 큰 병목인 최근접 중심점 검색에만 더 작은 형식을 사용하기 때문입니다. CPU에서는 모든 것이 FP32입니다.
기본적으로 GPU의 FP32 데이터는 이 검색을 위해 `CastQuantizer(d, torch.bfloat16)`으로 BF16으로 변환됩니다.
대신 검색을 실제 FP32로 유지하려면 `QuantizedEmeans(d, k, quantizer=None)`을 사용하세요.

네이티브 전수 PyTorch 할당은 `torch.autocast` 컨텍스트 안에서도 선택된 피연산자의 정밀도를
보존합니다. CPU 할당은 FP32로 유지되며, 명시적으로 선택한
FP16/BF16 CUDA 피연산자는 정밀도를 유지합니다.

**형식을 선택하는 방법:** 데이터의 타입이나 전달한 변환기로 선택합니다. FP32 데이터에 대한 그 BF16
기본값을 제외하면 e-means는 스스로 변환하지 않습니다. 각 형식과 GPU에 사용되는 커널은
위의 커널 절에 있는 표에 있습니다.

| 입력 숫자 | CuTe 커널(H100) | Triton 커널 | PyTorch 커널 |
|---|---|---|---|
| 네이티브 FP32(`quantizer=None`) | 지원하지 않음 | A100 이상 | CPU와 모든 CUDA GPU |
| FP16, BF16 | BF16만 | A100 이상 | A100 이상 |
| FP8(E4M3) | 예 | H100, B200, B300 | 지원하지 않음 |
| INT8, UINT8 | 예 | A100, H100, B200, 차원 43,919 이하 | 지원하지 않음 |

**데이터를 더 낮은 정밀도로 변환하는 방법.** 학습 전에 직접 한 번 변환할 수 있으며, 이렇게 하면 메모리도 절약됩니다. 또는 메모리에는 원래 정밀도를 유지하고 **변환기**(`quantizer=`)를 전달하여, 더 빠른 거리 계산을 위해 각 청크를 즉석에서 변환하게 할 수 있습니다.

| 대상 | 직접 한 번 변환 | FP32를 유지하고 즉석에서 변환 |
|---|---|---|
| BF16 | `x.to(torch.bfloat16)` | `QuantizedEmeans`를 인스턴스화할 때 양자화기 `CastQuantizer(d, torch.bfloat16)`을 전달 |
| FP16 | `x.to(torch.float16)` | `CastQuantizer(d, torch.float16)` |
| FP8 | 보정한 `Fp8Quantizer`로 `q.compute_codes(x)` | 보정한 `Fp8Quantizer` |
| INT8 | 보정한 `Int8Quantizer`로 `q.compute_codes(x)` | 사용할 수 없음: INT8은 미리 만든 코드만 받습니다 |

```python
from faiss.contrib.e_means import QuantizedEmeans
from faiss.contrib.e_means.quantizer import CastQuantizer
from faiss.contrib.e_means.quantizer_fp8 import Fp8Quantizer
from faiss.contrib.e_means.quantizer_int8 import Int8Quantizer

xg32 = torch.from_numpy(x).cuda()

# Native FP32, without the default BF16 conversion
centroids, labels = QuantizedEmeans(64, 1024, quantizer=None).train(xg32)

# BF16, converted on the fly
centroids, labels = QuantizedEmeans(64, 1024, quantizer=CastQuantizer(64, torch.bfloat16)).train(xg32)

# FP8: calibrate on a sample, then train on FP32 data (encoded per chunk)
q = Fp8Quantizer(64)
q.train(xg32[:50_000])
q.to(xg32.device)
centroids, labels = QuantizedEmeans(64, 1024, quantizer=q).train(xg32)

# INT8: calibrate, encode everything once, train on the codes
q = Int8Quantizer(64)
q.train(xg32[:50_000])
q.to(xg32.device)
centroids, labels = QuantizedEmeans(64, 1024, quantizer=q).train(q.compute_codes(xg32))
```

변환기를 사용하면 중심점과 거리는 원래 FP32 단위로 반환됩니다.

**형식에 맞지 않는 값:**

| 형식 | 범위를 벗어난 값 |
|---|---|
| BF16 | 실제로는 발생하지 않음: FP32와 범위가 같습니다. 유효 숫자 약 3자리만 남기고 반올림할 뿐입니다 |
| FP16 | 65,520 이상의 값은 조용히 무한대가 됩니다. 클리핑도 경고도 없습니다 |
| FP8, INT8 | 변환기는 표본으로 보정됩니다. 차원마다 이동값 하나와 2의 거듭제곱 스케일 하나를 사용합니다. 표본의 범위를 벗어난 값은 경계(FP8은 448)로 제한됩니다 |

따라서 FP16에서는 범위를 벗어난 것이 있으면 예외를 발생시키는 `CastQuantizer(d, torch.float16).validate(x)`로
데이터를 한 번 확인하거나 BF16을 사용하세요. FP8과 INT8에서는 극단값을 포함하는 표본으로
보정하세요. `validate`는 FP8의 범위를 벗어난 값을 보고합니다. INT8에서는 이상치를 제한하는 것이 설계상
허용됩니다.

**중심화.** `CastQuantizer(d, dtype, center=True)`는 16비트로 반올림하기 전에 데이터의 평균을
뺍니다. 사용하기 전에 `train(sample)`을 호출해 평균을 구하고 `to(device)`를 호출하세요. 벡터가 원점에서
멀리 떨어져 있으면, 그러지 않을 경우 반올림이 몇 안 되는 가용 자릿수를 공통 오프셋에 쓰게 되므로
도움이 됩니다. 구면 모드에서는 사용할 수 없습니다. 중심화를 사용할 때는 `.to(...)`로 직접 변환한
데이터가 아니라 FP32 데이터나 `q.compute_codes(x)`를 전달하세요.

**저차원.** 매우 낮은 차원(2 또는 3)에서는 16비트 형식이 결과를 해칠 가능성이 더 크므로 FP32가 더 안전한 선택입니다. GPU에서는 `QuantizedEmeans(d, k, quantizer=None)`을 사용해 FP32를 유지하세요.

## 중심점 업데이트의 동작 방식

e-means는 지수 이동 평균 업데이트에 기반합니다. 각 중심점은 두 이동 평균의 비율입니다. 하나는 클러스터가 받는 점의 수를 세고, 다른 하나는 그 점들의 임베딩을 더합니다. 미니배치마다 이 평균은 다음과 같이 업데이트됩니다.

```
N_j <- (1 - alpha) * N_j + alpha * n_j      # running count of the points cluster j receives
S_j <- (1 - alpha) * S_j + alpha * s_j      # running sum of those points
c_j  = S_j / N_j                            # the centroid
```

여기서 `n_j`와 `s_j`는 배치에서 클러스터 j에 할당된 점의 개수와 합이고, `alpha`는 스텝 크기입니다. 전체 데이터세트를 배치 하나로 하고 스텝을 1로 하면 정확히 Lloyd 반복 한 번입니다. e-means가 추가한 구성 요소는 다음과 같습니다.

- 배치 크기와 시작 스텝 크기는 두 가지 스케일링 법칙에서 나오며, 어떤 문제 크기에서든 자동으로 설정됩니다.
- 스텝 크기는 학습 중에 코사인 곡선을 따라 시작 값의 10분의 1까지 줄어듭니다.
- 점을 너무 적게 받는 클러스터는, faiss가 하는 것처럼 바쁜 클러스터를 둘로 나누어 되살립니다. 기본 규칙은 아래 클러스터 되살리기에서 설명합니다.
- 마지막 패스가 끝나면 각 중심점은 그 패스가 할당한 점의 정확한 평균으로 설정됩니다(되살린 중심점에 관해서는 클러스터 되살리기 참고). 그 할당은 이미 이루어졌으므로 추가 비용이 없습니다.

### 클러스터 되살리기

같은 비용 규칙이 `QuantizedEmeans`, `DistributedEmeans`, 전수 `EmeansShardedCentroids`에서 허용되는 부동소수점 표현과 인코딩된 FP8/INT8/UINT8 표현에 적용됩니다. 이들의 통계와 제거 비용은 모델 단위로 표현된 행을 사용합니다. 인코딩되지 않은 부동소수점 소유자는 공통 행 노름을 더하기 전에 원시 순위 키를 비교합니다. 사용자 정의 `_assign_rows` 재정의는 키워드 전용 `scores=True` 요청을 받아들이고 따라야 합니다. 일반적인 `scores=False` 호출은 기존 출력의 의미를 유지합니다. IVF 정밀 검색 기능과 라우팅은 별도로 문서화되어 있습니다.

기본값 `unused_threshold=None`에서 `Emeans`와 `NumpyEmeans`는 비용 기반 되살리기를 사용합니다. 각 클러스터는 제거 비용 $R_j$, 즉 자신의 점에 대한 $d_2 - d_1$의 합($d_1$, $d_2$: 가장 가까운 중심점과 두 번째로 가까운 중심점까지의 제곱 거리)의 이동 평균과, 긴 축(Oja의 규칙)의 이동 평균을 유지합니다. 업데이트 다섯 번마다 $R_j <$ 중앙값의 $0.3$배이거나 $R_j \le 0$인 클러스터가 후보가 됩니다. 비용이 가장 낮은 것부터, 각 후보를 축의 길이 순으로 다음 클러스터와 짝짓고, 그 분할의 이득이 제거 비용보다 클 때만, 즉 $\tfrac{2}{\pi}\lVert U_l \rVert > R_j$일 때만 그 클러스터를 분할하도록 이동합니다($R_j \le 0$인 후보는 항상 이동합니다). 분할은 두 사본을 $c_j \mp s_j u_j$, $s_j = \sqrt{2 \lVert U_j \rVert / (\pi N_j)}$에 둡니다. 이는 긴 축 $u_j$를 따라 놓인 가우시안의 절반 평균입니다($U_j$: 그 바탕이 되는 이동 평균, $N_j$: 분할 전의 질량). 이동은 학습이 끝날 때까지 계속되며, 할당을 캡처한 경우 `train`은 마지막에 마지막 패스를 정리합니다. 중심점이 되살아나기 전에 할당된 점은 두 번째로 가까운 중심점으로 가거나, 그 중심점 자체가 점이 할당된 뒤에 되살아났다면 새로 할당됩니다. 기증자의 다른 점 가운데 그 이후 첫 분할 전의 점은 그 분할의 두 중심점 중 더 가까운 쪽으로 갑니다. 그런 다음 모든 중심점은 최종 마지막 패스 점의 평균을 반환합니다(점이 없는 중심점은 이동 위치를 유지합니다). 할당을 캡처하지 않으면, 마지막 패스 분할의 두 중심점은 모두 그 뒤에 할당된 점의 평균을 반환합니다. 대신 질량 기반 되살리기를 사용하려면 숫자를 전달하세요. 제거 비용이 켜져 있으면 `update`는 같은 모델의 `accumulate`에서 나온 통계만 받으며, 그렇지 않으면 예외를 발생시킵니다.

로컬 `QuantizedEmeans.train`은 명시적 양자화기를 포함한 부동소수점 표현과 인코딩된 표현에서,
할당을 캡처하는 비용 기반 학습에 같은 마무리 검색과 기증자/쌍둥이 수정을
사용합니다. 마무리 합은 행의 학습 표현과 디코딩된 단위를
사용하며, 원시 바이트는 숫자 단위와 INT64 합을 유지합니다. 점이 있는 모든
중심점은 최종 레이블 평균을 반환하고, 빈 중심점은 위치를 유지합니다.


## 구면 e-means

**하는 일.** 구면 e-means는 벡터를 위치 대신 방향으로 클러스터링합니다. 각 벡터와 그 중심점 사이의 코사인 유사도를 최대화합니다. 노름이 1인 벡터에서 이는 단위 구면에서의 제곱 거리를 최소화하는 것과 같으며, 그 거리는 2 − 2 × 코사인과 같습니다.

**동작 방식.** 앞 절의 e-means 업데이트에 세 가지 변경을 더한 것입니다.

- 사용하기 전마다 각 중심점은 노름 1로 다시 스케일링한 이동 평균입니다. 0인 중심점은 0으로
    유지됩니다.
- 각 벡터는 내적이 가장 큰 중심점으로 갑니다. 노름이 1인 벡터에서 이는
    코사인 유사도가 가장 큰 것입니다.
- 마무리 단계는 각 클러스터의 정확한 평균을 구한 다음 노름 1로 다시 스케일링합니다.

보고되는 오차는 벡터에 대한 2 − 2 × 유사도의 합입니다.

**사용 방법.** 벡터를 직접 노름 1로 정규화한 다음 `spherical=True`를 전달하세요.

```python
xs = torch.nn.functional.normalize(xg32, dim=1)    # every vector now has norm 1
em = Emeans(64, 1024, spherical=True)
centroids, labels = em.train(xs)
similarity, labels = em.assign(xs)            # similarity: higher is closer
```

- `assign`은 각 벡터와 가장 가까운 중심점의 내적을 반환하며 클수록 가깝습니다. 따라서 코사인 유사도를 얻으려면 벡터가 정규화되어 있는지 확인하세요.
- 32비트와 16비트 부동소수점에서 동작하며, FP8이나 INT8, 중심화된 `CastQuantizer`에서는 동작하지 않습니다.
- 모델은 벡터의 노름을 확인하지 않습니다. 노름이 1이 아닌 벡터도 조용히 받아들입니다. 그 레이블은 여전히 코사인 유사도를 따르지만, 긴 벡터가 짧은 벡터보다 중심점을 더 세게 끌어당기며, 보고되는 오차와 유사도는 더 이상 코사인 값이 아닙니다.

## Balanced e-means

**정의.** Balanced e-means는 균형 클러스터링 방법으로, 빠른 학습과 낮은 왜곡으로 거의 완벽한 균형에 도달합니다. 클러스터마다 학습 가능한 편향 $b_j$를 하나씩 추가하고, 각 벡터를 $\lVert x - c_j \rVert^2 - b_j$를 최소화하는 중심점에 할당합니다. 편향은 균형 할당의 쌍대 변수(같은 크기 제약의 라그랑주 승수)이며, 배치마다 쌍대 문제에 대해 경사 스텝을 한 번 밟습니다. 자기 몫보다 많이 받은 클러스터의 편향은 내려가고, 덜 채워진 클러스터의 편향은 올라갑니다. 이렇게 balanced e-means는 중심점과 동시에, 미니배치의 비용으로, 온라인 경사 하강을 통해 균형을 맞춥니다. 자세한 내용은 [논문](https://arxiv.org/abs/2611.09501)을, 편향이 2차원에서 클러스터의 경계를 움직이는 모습은 [브라우저 플레이그라운드](https://e-means.github.io/balanced-playground.html)를 참고하세요.

```python
import numpy as np, torch
from faiss.contrib.e_means import NumpyEmeansBalanced, EmeansBalanced

# On the CPU, with NumPy arrays (searches with faiss, never imports PyTorch)
em = NumpyEmeansBalanced(64, 1024)          # only d and k: the recipe below
centroids, labels = em.train(x)             # x: float32 NumPy array (n, 64)

# On a GPU, with PyTorch tensors (Triton or CuTe kernels, CUDA graphs)
em = EmeansBalanced(64, 1024)
centroids, labels = em.train(xg)            # xg: tensor on the GPU
distances, labels = em.assign(xg)           # balanced routing: the bias is kept
distances, labels = em.assign(xg, biased=False)   # plain nearest centroid
print(em.bias.shape)                        # one bias per cluster
```

GPU에서 균형 학습에는 `assignment_backend="native"`일 때도 Triton이 필요합니다. FP32 데이터(BF16으로 변환됨), FP16, BF16을 받으며 다른 타입은 거부합니다. NumPy 클래스와 CPU PyTorch 클래스에는 그런 요구 사항이 없습니다.

**학습 예산.** `nepochs`는 데이터에 대한 패스 수로 나타낸 전체 예산입니다(기본값 25). 그중 마지막 `polish_epochs`개(기본값 round(0.4 × `nepochs`), 따라서 25개 중 10개)는 다듬기(polish)입니다. 중심점은 고정되고 편향만 계속 학습하며, 이것이 클러스터를 고르게 만듭니다. 나머지 `nepochs - polish_epochs`개 패스(25개 중 15개)는 중심점과 편향을 함께 학습시킵니다. 배치 크기와 스텝 크기는 학습 패스 수에서의 스케일링 법칙에서 나옵니다(quality 법칙이며, 고차원에서 기본 throughput 법칙보다 8배 작습니다). 따라서 `EmeansBalanced(d, k, nepochs=10)`은 패스 6개 동안 학습하고 4개 동안 다듬습니다.

**학습하는 세 가지 방법.**

| 방법 | 클래스 | 사용할 때 |
|---|---|---|
| `train(x)` | `EmeansBalanced`, `NumpyEmeansBalanced` | 데이터가 메모리에 들어갈 때(`EmeansBalanced`는 GPU 메모리) |
| `begin`, `step_batch`, `end_epoch`, `finalize` | `EmeansBalanced`, `NumpyEmeansBalanced` | 스트리밍 데이터: 배치를 직접 로드하고 섞습니다 |
| 모든 랭크에서 같은 루프 | `DistributedEmeansBalanced`, `DistributedNumpyEmeansBalanced` | 각각 모든 배치의 일부를 담는 여러 GPU나 프로세스 |

**스트리밍 데이터를 위한, 호출자가 구동하는 루프.** `begin(n, initial_centroids)`를 호출한 다음, 정확히 `recipe["batch_size"]`개 행으로 된 배치에 `step_batch(rows)`를 호출하고, `recipe["epoch_rows"](../../../python/library/time.md#epoch)`개 행으로 된 각 패스 뒤에 `end_epoch()`을 호출한 다음, 마지막으로 `finalize()`를 호출하세요. `step_batch`는 배치의 균형 레이블을 반환합니다. 로딩, 섞기, 레이블 저장은 호출자의 몫이며, 모델은 배치 하나의 작업 공간만 유지합니다. 용량 상한에는 배치 행이 필요하므로, 일반 e-means의 통계 전용 `accumulate` / `update` 루프는 지원하지 않습니다.

```python
model.begin(n, initial_centroids)
for epoch, rows_in_pass in enumerate(model.recipe["epoch_rows"]):
    # The reader supplies a caller-chosen shuffle of complete B-row batches.
    for rows, row_ids in read_batches(epoch, rows_in_pass, model.recipe["batch_size"]):
        labels = model.step_batch(rows)
        write_labels(epoch, row_ids, labels)  # Optional caller-owned output.
    model.end_epoch()
centroids = model.finalize()
```

**여러 GPU나 프로세스.** `DistributedEmeansBalanced`와 `DistributedNumpyEmeansBalanced`는 직접 초기화한 프로세스 그룹의 R개 랭크에 모든 배치를 나누어 같은 루프를 실행합니다. 각 랭크는 `step_batch`에 B/R개 행을 전달하고(n과 B는 R로 나누어떨어져야 합니다), 모든 랭크가 `begin`, `end_epoch`, `finalize`를 함께 호출합니다. 용량 상한은 랭크별이 아니라 전체 배치에 대해 계산합니다. 분산 `train`은 없고, CUDA 그래프는 꺼져 있으며, 작은 배치에서는 상한을 조율하는 비용 때문에 여러 GPU가 하나보다 느릴 수 있습니다. 샤딩된 중심점(`EmeansShardedCentroids`)은 balanced e-means에서 사용할 수 없습니다. `DistributedNumpyEmeansBalanced`는 PyTorch(Gloo)로 통신하므로, `NumpyEmeansBalanced`와 달리 PyTorch가 설치되어 있어야 합니다.

**매개변수.** `EmeansBalanced`와 `NumpyEmeansBalanced`에만 있는 인수입니다. 기본값은 e-means 논문의 레시피입니다(부록 "Balanced e-means").

| 설정 | 기본값 | 하는 일 |
|---|---|---|
| `u` | `0.02` | 편향의 비율로, 이동 평균 제곱 거리(비율 0.1)와 1에서 0으로 가는 코사인 스케줄로 스케일링됩니다. 0이면 균형 맞추기를 끕니다 |
| `nepochs`, `polish_epochs` | `25`, `None` (10) | 전체 예산과 다듬기 패스, 위 참고 |
| `polish_u_cap` | `0.02` | 다듬기 동안의 편향 비율 상한: 다듬기는 min(`u`, `polish_u_cap`)을 사용합니다 |
| `batch_law` | `"quality"` | 배치 크기 법칙. Balanced e-means는 모든 차원에서 quality 법칙이 기본값입니다(일반 e-means: `"auto"`). `Emeans`에서처럼 `batch_size`와 `alpha0`이 이를 재정의합니다 |
| `lower_factor`, `upper_factor` | `1.0`, `1.0` | 공정한 몫 B/k의 비율로 나타낸 허용 클러스터 크기(균형 크기 범위 참고) |
| `cap_factor` | `2.0` | 용량 상한: 각 배치에서 어떤 클러스터도 공정한 몫의 2배보다 많이 보유하지 않습니다. 상한을 넘은 클러스터는 두 번째 선택에 대한 마진이 가장 큰 벡터를 보유하고, 나머지는 두 번째 선택으로 갑니다. 상한은 편향 비율이 담금질되면서 넓어집니다(`cap_anneal=True`) |
| `cap_rounds` | `2` | 상한 적용 후의 수정 라운드: 이제 상한을 넘은 클러스터에 놓인 벡터는 여유가 있는 가장 가까운 클러스터로 갑니다. `cap_mode=None`은 상한을 끕니다 |
| `unused_threshold` | `0.1` | 이동 개수가 평균의 0.1배 아래로 떨어지면 클러스터가 죽은 것이며, 학습 중 배치 5개마다 확인합니다. 이는 `Emeans`의 비용 기반 되살리기가 아니라 개수 기반 규칙입니다 |
| `cap_phase` | `"both"` | 상한을 적용하는 곳: `"both"`, `"train"`, `"polish"` |
| `inplace_quantile` | `0.5` | 편향이 살아 있는 클러스터 편향의 이 분위수(0.5: 중앙값)보다 낮은 죽은 클러스터는 제자리에서 되살립니다. 편향을 그 값으로 올리고 중심점은 유지합니다. `None`은 죽은 클러스터를 모두 분할로 되살립니다 |
| `donor_rule` | `"proportional"` | 분할이 어떤 살아 있는 클러스터를 가져오는지: 사용량에 비례해 뽑거나, `"largest"`(가장 많이 사용된 클러스터부터) |
| `split_eps` | `1e-4` | 분할의 상대적 섭동 크기(faiss의 곱셈 분할) |
| `alpha_min_factor` | `0.0` | `alpha0`의 비율로 나타낸, 중심점 스텝 코사인 스케줄의 하한: 0이면 0까지 담금질합니다(일반 e-means는 0.1에서 멈춥니다) |
| `cuda_graphs` | `True` | 16비트 데이터를 사용하는 GPU에서 각 종류의 스텝을 CUDA 그래프 하나로 재생합니다(`EmeansBalanced` 전용) |

그 밖의 인수(`d`, `k`, `batch_size`, `alpha0`, `seed`, `verbose`, `max_points_per_centroid`, `assignment_chunk_size`, `centroid_chunk_size`, `assignment_backend`, `capture_assignments`)는 `Emeans`에서와 같은 의미입니다. `NumpyEmeansBalanced`에는 `centroid_chunk_size`, `assignment_backend`, `cuda_graphs`가 없습니다.

**제한 사항.**

- 학습에는 `train`이나 호출자가 구동하는 루프를 사용합니다. 통계 전용 `accumulate` / `update`로는 용량 상한을 재현할 수 없습니다. `train`을 사용할 때는 데이터세트가 디바이스에 들어가야 합니다.
- 유클리드 거리 전용이며(구면 모드 없음), `nepochs`는 패스의 정수 개수여야 합니다.
- 편향은 학습 데이터의 분할을 조정합니다. 다른 분포의 벡터를 이 편향으로 라우팅하면 균형이 덜 맞습니다.

### 균형 크기 범위

기본적으로 모든 클러스터는 배치당 정확히 공정한 몫인 B/k개 행을 목표로 합니다. `lower_factor`와 `upper_factor`(`0 < lower_factor <= 1 <= upper_factor`)는 이를 범위로 완화합니다. 예를 들어 `lower_factor=0.9, upper_factor=1.2`이면 클러스터가 공정한 몫의 0.9배에서 1.2배 사이를 보유할 수 있습니다. 범위 밖에서는 편향이 클러스터를 범위 안으로 되밀고, 안에서는 편향이 0 쪽으로 완화됩니다. 용량 상한은 `upper_factor`에 따라 스케일링됩니다. `lower_factor < 0.1`이면 범위가 허용하는 클러스터를 죽은 클러스터 검사가 되살릴 수 있습니다. 이 범위는 편향의 목표이지, 모든 배치에 대한 엄격한 할당량이 아닙니다.

## 데모와 테스트

```bash
python demos/demo_e_means.py --data-dir /path/to/data     # DEEP1M, one GPU, 3 passes, 10 seeds
torchrun --standalone --nproc-per-node=2 demos/demo_e_means_distributed.py
torchrun --standalone --nproc-per-node=2 demos/demo_e_means_sharded.py
python -m unittest discover -s tests -p 'test_e_means*.py'
python -m unittest discover -s tests -p 'torch_test_e_means*.py'
```

Python의 기본 테스트 탐색이 PyTorch 테스트 파일을 건너뛰므로, 테스트에는 명령이 두 개 필요합니다.
100억 벡터 데모(DINO10B, 상주 방식과 SSD 방식)는 자체 README와 함께 `benchs/e_means/`에 있습니다.
