<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/e_means/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# e-means 논문 재현하기

e-means는 Meta FAIR에서 개발한, k-means를 대체하는 현대적이고 견고한 방법입니다. e-means는 추가 하이퍼파라미터 없이 Lloyd의 k-means보다 **낮은 손실**을 달성하면서 **에포크와 실제 경과 시간에서 약 10배의 속도 향상**을 제공합니다. e-means는 지수 이동 평균에 기반한, k-means 문제에 특화된 미니배치 업데이트 규칙을 사용합니다. 자세한 내용은 [arXiv](https://arxiv.org/abs/2611.09501) [브라우저 데모](https://e-means.github.io/playground.html)에 있습니다.
e-means의 주 구현은 [`contrib/e_means`](https://github.com/facebookresearch/faiss/tree/main/contrib/e_means)에 있으며, API 소개는 그곳의 문서를 참고하세요.

이 문서와 코드는 논문의 주요 결과를 재현하는 방법을 설명합니다.

과학 연구에 e-means를 사용한다면 다음 BibTeX 항목으로 논문을 인용해 주세요.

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

코드 기여자: Gergely Szilvasy, Swann Bessa, Matthijs Douze

## 1. 필요한 것

- **80 GB SM90 GPU 하나.** CuTe 커널은 이 GPU에 맞게 조정되었으며, 시간은 이 GPU에서만
    논문의 시간과 비교할 수 있습니다. 100M 결과는 카드에 20~51 GB의 데이터를 올립니다. 그림
    3의 Faiss 쪽은 CPU 코어에서 실행됩니다.
- **소프트웨어.** `faiss.contrib.e_means`는 faiss 저장소에 있지만 아직 faiss 릴리스에는
    없으므로, 컴파일된 코어를 위해 PyPI에서 faiss를 설치하고 저장소 체크아웃에서
    라이브러리를 추가하세요.

    ```bash
    python -m venv emeans && source emeans/bin/activate
    pip install torch faiss-cpu
    pip install quack-kernels==0.6.5 nvidia-cutlass-dsl==4.7.1 "cuda-python>=13,<14"   # CuTe kernels
    pip install flash-kmeans==0.3.1 h5py matplotlib   # the baseline (exactly 0.3.1), ImageNet-CLIP, plots
    git clone https://github.com/facebookresearch/faiss.git
    cp -r faiss/contrib/e_means "$(python -c 'import faiss, os; print(os.path.dirname(faiss.__file__))')/contrib/"
    cd faiss/benchs/e_means
    ```

    바로 이 명령을 그런 GPU에서 처음부터 실행했습니다(PyTorch 2.15.0, Triton
    3.9.0, faiss-cpu 1.15.1이 설치되었습니다). 테스트한 표 3의 모든 시드가 논문과 같은 예산에서
    교차했고 테스트 오차도 같았으며, e-means 테스트 모음도 통과했습니다. 논문의 수치는
    PyTorch 2.14와 Triton 3.8로 측정했습니다. Flash-KMeans는 Triton으로 작성되었으므로 Triton 버전에
    따라 시간이 몇 퍼센트 달라질 수 있습니다.


### 최소 DEEP* 10M 실행, 시드 하나

위의 소프트웨어를 설치한 상태에서 필요한 DEEP* 앞부분만 내려받으세요
(3,843,840,008바이트: 8바이트 헤더와 float32 값 96개짜리 행 10,010,000개).
추가 행 10,000개는 논문의 평가 분할로 쓰입니다.

```bash
curl --fail --location --range 0-3843840007 \
    --output /tmp/base.1B.fbin.part \
    https://huggingface.co/datasets/suchun/deep1b-mirror/resolve/main/base.1B.fbin
python demo_deep10m.py
```

[`demo_deep10m.py`](https://github.com/facebookresearch/faiss/blob/v1.16.1/benchs/e_means/demo_deep10m.py) 스크립트는 `.fbin` 헤더를 읽고
NumPy로 이 앞부분만 메모리 매핑합니다.

이 스크립트는 시드 123으로 클러스터 65,536개를 2에포크(표 3에 보고된
DEEP* 10M 예산) 동안 실행하며,
품질 배치 레시피, 배치마다 bfloat16으로 변환하는 float32 입력, CuTe
할당, 논문의 준비 실행, 시간 측정, 테스트 분할을 사용합니다.
이 작은 테스트의 가독성을 위해 시작 중심점은
시드를 지정한 NumPy 생성기로 비복원 추출하므로 그
값이 논문의 CUDA 초기화와 다르며, 시드 하나로만 실행합니다.
훈련 시간(초)과 테스트 MSE를 출력합니다. 시드 10에서 논문의 Flash@25 테스트 MSE는
`0.3423`입니다.


미니 테스트는 다음과 같이 실행하세요.

```bash
python demo_deep10m.py
```

출력은 다음과 비슷해야 합니다.

??? note "클릭하여 펼치기"

    ```
    Load data: /tmp/base.1B.fbin.part, 10,010,000 vectors of dimension 96, float32
    Loaded 10,000,000 x 96 training values onto the GPU: 3.84 GB in 1.55 s
    Sample test set: 5,000 x 96 from 10,000 evaluation rows, seed 1234
    Sample initialization: 65,536 x 96 from 10,000,000 training rows, seed 123
    E-means warm-up: n=10,000,000, d=96, k=65,536, epochs=2, seed=123, quality/CuTe/bfloat16
    Warm-up complete: 14.8146 s, batch=65,536, steps=306, alpha0=0.0705062, last-pass objective=3.38942e+06
    E-means run 1: n=10,000,000, d=96, k=65,536, epochs=2, seed=123, quality/CuTe/bfloat16
    Run 1 complete: 0.5188 s, batch=65,536, steps=306, alpha0=0.0705062, last-pass objective=3.38942e+06
    E-means run 2: n=10,000,000, d=96, k=65,536, epochs=2, seed=123, quality/CuTe/bfloat16
    Run 2 complete: 0.5198 s, batch=65,536, steps=306, alpha0=0.0705062, last-pass objective=3.38942e+06
    E-means run 3: n=10,000,000, d=96, k=65,536, epochs=2, seed=123, quality/CuTe/bfloat16
    Run 3 complete: 0.5191 s, batch=65,536, steps=306, alpha0=0.0705062, last-pass objective=3.38942e+06
    DEEP* 10M: 10,000,000 vectors, 65,536 clusters, 2 epochs, seed 123
    GPU: <your GPU>
    Input: float32, cast to bfloat16 per batch; CuTe assignment
    Training time: 0.5191 s
    Timed calls: 0.5188 s, 0.5198 s, 0.5191 s
    Test MSE (5,000 held-out vectors): 0.34197278
    ```

이 예제는 80 GB GPU 하나에서 약 0.5초 만에
MSE=0.34197278에 도달합니다. 이는 Lloyd의 기준 MSE인 0.3423보다 좋은 MSE입니다.
스크립트는 float32로 점수를 계산하고, 논문과 다른
시작 중심점을 사용하며, 시드 하나로 실행됩니다.
전체 실행은 이어지는 내용을 참고하세요.


## 2. 표 3, 그림 4(b), 그림 3 재현하기

이 폴더의 `paper_*` 파일은 faiss에 포함된 e-means(`faiss.contrib.e_means`)로 e-means 논문의
시간 측정 결과를 다시 측정하며, 각 결과에 대해 논문이 사용한 기준선과 논문의 시간 측정
프로토콜을 사용합니다. 어디까지 할지(행 1M, 10M, 100M개) 고르고,
그 선택에 필요한 데이터만 내려받아 결과마다 명령 하나를 실행하면 됩니다.

| 논문의 결과 | 보여 주는 것 | 비교 대상 | 규모 |
|---|---|---|---|
| 표 3 | e-means가 반복 25회 뒤의 Flash-KMeans 오차에 도달하는 데 필요한 에포크와, 얼마나 더 빨리 도달하는지 | Flash-KMeans 0.3.1 | 행 1M, 10M, 100M개 |
| 그림 4(b) | 실제 경과 시간에 대한 테스트 오차 | Flash-KMeans 0.3.1 | 행 10M, 100M개 |
| 그림 3 | 에포크에 대한 훈련 오차와 테스트 오차(시간 측정 없음) | CPU의 Faiss k-means | 행 1M, 10M개 |

**다루지 않는 것:** 표 3의 1B 행과 행 100M개의 DINOv3 칸(GPU가 여러 개 필요하거나 GPU
하나보다 많은 메모리가 필요), 그림 4(b)의 Faiss-GPU 곡선과 cuML 곡선, 그림 3의 k-means++ Faiss, Sculley,
Staleness-Reduction 곡선.

### 규모를 고르고 데이터 내려받기

각 규모에는 그 아래 규모가 포함됩니다. 규모가 크면 큰 말뭉치의 더 긴 앞부분을 읽으므로
**단계마다 내려받는 양이 약 다섯 배로 늘어납니다**.

| 선택 | 다운로드 | 25 MB/s(200 Mbit/s)에서의 시간 | 250 MB/s에서의 시간 | 재현할 수 있는 결과 |
|---|---|---|---|---|
| `--results 1M` | 4.5 GB | 약 3분 | 1분 미만 | 표 3의 1M 행. 그림 3의 DEEP* 1M과 ImageNet-CLIP 1M |
| `--results 10M` | 21.7 GB | 약 14분 | 약 1분 | 위의 결과에 더해 표 3의 10M 행. 그림 4(b)의 윗줄. 그림 3의 SPACEV 10M과 SIFT 10M |
| `--results 100M` | 100.8 GB | 약 67분 | 약 7분 | 위의 결과에 더해 표 3의 100M 행. 그림 4(b)의 아랫줄 |

```bash
export EMEANS_DATA=/path/to/data           # where the files go
export EMEANS_CACHE=/path/to/cache         # small files written by the scripts
python paper_download.py --results 1M --dry-run   # prints the table above and the file list
python paper_download.py --results 1M             # asks for confirmation, then downloads
```

저자들의 클러스터에서 측정한 값(병렬 요청 16개, 270~400 MB/s): `--results 1M`은 82 s가 걸렸고, `10M`으로 올리는 데 58 s, `100M`으로 올리는 데 305 s가 더 걸렸습니다.

`paper_download.py`는 병렬 HTTP 범위 요청으로 각 결과가 읽는 바이트만 가져옵니다.
각 말뭉치의 앞부분과, SPACEV와 SimSearchNet++의 경우 따로 떼어 둔 테스트 행 20,000개이며, 테스트 행은
말뭉치 옆의 작은 `heldout_rows.npy`에 저장합니다(140 GB와 256 GB짜리 파일의 끝부분에 있으므로
파일 전체를 내려받을 필요가 없습니다). 중단된 다운로드는 멈춘 곳에서 재개되며,
나중에 더 큰 규모로 옮기면 없는 것만 가져옵니다. 마지막에는 모든 데이터세트를
논문의 배열에서 만든 지문과 대조하고 차이가 있으면 멈추므로, 잘못되거나 손상된
파일이 그럴듯한 수치를 만들어 낼 수 없습니다. 그런 다음 논문이 말뭉치 두 개에
사용한 Flash-KMeans 사본을 한 번 빌드하세요.

```bash
python paper_flash_matched.py
```

## 3. 실행

### 전체 벤치마크 명령

명령 하나에 GPU 하나를 사용합니다. 시간을 측정한 각 실행은 `--out`(기본값
`./results`) 아래에, 달라지는 모든 값을 이름에 담은 자체 JSON 파일에 한 번 기록되므로, 중단된 명령은 재개되고
여러 명령을 서로 다른 GPU에서 병렬로 실행할 수 있습니다(작업을 나누려면 `--dataset`을 전달하세요).

```bash
# Table 3: one row at a time, then print it
python paper_bench.py table3 --scale 1M       # also --scale 10M, --scale 100M
python paper_bench.py table3 --print

# Figure 4(b): one row at a time, then draw it
python paper_bench.py figure4 --scale 10M     # also --scale 100M
python paper_bench.py figure4 --plot          # figure4.pdf

# Figure 3: e-means first (it draws the starting rows on the GPU), then Faiss on the CPU
python paper_bench.py figure3 --method emeans
python paper_bench.py figure3 --method faiss
python paper_bench.py figure3 --plot          # figure3.pdf

# any setting: a dataset, seeds, e-means budgets in epochs, Flash budgets in iterations
python paper_bench.py run --dataset deep1b-10M --seeds 10 11 --epochs 1 2 --flash-iters 25
```

## 4. 기준선을 다시 실행하지 않고 논문과 비교하기

`paper_targets.json`에는 데이터세트와 시드(10~19)별로 논문의 기준선 측정값이 있습니다.
반복 25회 뒤 Flash-KMeans의 테스트 오차와 시간, 그림 4(b)의 Flash-KMeans 곡선 전체(반복 1~100회),
그림 3을 위한 반복 25회 뒤 Faiss의 오차입니다. 따라서 e-means만 시간을
측정해 이 값과 비교할 수 있습니다.

```bash
python paper_bench.py crossing --dataset fb-ssnpp-1M --seeds 10 11 12 --target paper
python paper_bench.py figure4 --plot          # with no local Flash runs, Flash is drawn from the file
```

테스트 오차는 어떤 하드웨어에서도 통용됩니다. 시간은 같은 GPU 모델에서만 통용됩니다.

## 5. 수치를 측정하는 방법

- **시간을 측정한 실행 하나**는 새 프로세스입니다. 데이터를 로드하고, 논문의 시작 중심점
    (시드를 지정한 CUDA 생성기로 뽑은 순열의 처음 k개 행. 두 방법에서
    동일)을 가져오고, 시간을 측정하지 않는 동일한 준비 호출을 한 번 한(Flash-KMeans는 반복 2회) 다음,
    두 GPU 동기화 사이의 호출 하나의 시간을, 2 s 미만이 걸렸으면 세 번의 중앙값을 측정합니다.
    로드, 시작 중심점, 점수 계산은 시간에 넣지 않습니다. 한 데이터세트와 시드의 두 방법은
    같은 작업, 같은 GPU에서 실행됩니다.
- **테스트 오차**는 가장 가까운 중심점까지의 거리 제곱을 테스트 행에 대해 평균한
    값입니다. 가장 가까운 중심점은 IEEE float32 곱(TF32 끔)으로 찾고, 거리는 float64의 직접 차이로
    다시 계산합니다. 테스트 행은 각 데이터세트의 고정된 평가 세트의 뒤쪽 절반입니다.
- **e-means**는 라이브러리의 기본 레시피(행 1M개에서는 "throughput" 배치, 그보다 많으면 "quality"
    배치)와 CuTe 커널을 사용한 bfloat16 할당으로 실행합니다. Float32 데이터는
    (`QuantizedEmeans`를 통해) `CastQuantizer(d, torch.bfloat16)`를 거칩니다. float32 사본이 GPU 하나에 들어가지 않는
    행 100M개의 SimSearchNet++는 한 번 bfloat16으로 변환합니다(uint8 값에 대해서는 정확). `--input cast|bf16`으로 어느 쪽이든 강제할 수 있습니다.
    에포크 T의 예산은 독립된 실행이며, 그 스케줄은 T에포크에 걸쳐 감쇠합니다.
- **Flash-KMeans**는 릴리스 0.3.1이어야 합니다(다른 버전은 거부합니다). GPU에 있는 데이터에 대해
    표준 함수 `batch_kmeans_Euclid`를 float16으로, 모든 반복을 강제하여 실행합니다. SPACEV에서는
    노름 제곱이 float32인 사본을 사용하고, 노름 제곱이 float16을 넘치는
    SimSearchNet++에서는 그 사본의 large-N 함수를 사용합니다.
- **표 3:** 시드마다 반복 25회 뒤의 Flash-KMeans 오차가 목표이며, e-means를 1.0,
    1.2, 1.4, ... 에포크로 실행해 처음으로 목표 이하가 되는 예산이 그 시드의 교차점입니다.
    시드의 속도 향상은 그 지점에서 Flash의 시간을 e-means의 시간으로 나눈 값입니다. 표의 칸은
    교차점의 상위 중앙값과 시드별 속도 향상의 중앙값입니다.
- **그림 4(b):** 각 점은 실행 시간의 시드 간 중앙값을, 반복 25회 뒤 Flash의 중앙값 오차(0선)보다
    몇 퍼센트 위인지로 나타낸 오차의 시드 간 중앙값에 대해 표시한 것입니다.
- **그림 3:** 훈련 오차는 모든 훈련 행에 대한 각 방법 자신의 마지막 패스 할당에서의
    오차입니다. 각 곡선은 시드에 대한 평균을 반복 25회 뒤의 Faiss로 나눈 것입니다.

## 6. 파일

| 파일 | 설명 |
|---|---|
| `paper_download.py` | 선택한 규모의 데이터를 내려받고 확인 |
| `paper_bench.py` | 명령줄: `run`, `crossing`, `table3`, `figure4`, `figure3`, `targets`, `compare` |
| `paper_xb.py` | 시간 측정 프로토콜, 각 방법을 호출하는 방식, 테스트 오차 채점기 |
| `paper_data.py` | 데이터세트와 논문의 평가 분할. 논문의 배열과 대조해 확인 |
| `paper_flash_matched.py` | 노름 제곱이 float32인 Flash-KMeans 0.3.1 사본을 빌드 |
| `paper_targets.json` | 데이터세트와 시드별 논문의 기준선 측정값 |
| `paper_splits/` | 따로 떼어 둔 행 번호와 논문 배열의 지문 |

## 7. 데이터의 출처

| 데이터세트 | 출처 |
|---|---|
| DEEP* | Deep1B(`base.1B.fbin`, `query.public.10K.fbin`), Hugging Face 미러 `suchun/deep1b-mirror`에서 |
| SIFT | BigANN, `https://dl.fbaipublicfiles.com/billion-scale-ann-benchmarks/bigann/` |
| SPACEV 1M, 10M | SPACEV1B(Microsoft), 원래 파트 `vectors.bin/vectors_N.bin`, Hugging Face 미러 `jkhe/spacev1b`에서 |
| SPACEV 100M | SPACEV의 100M 표본(1B 파일의 앞부분이 아님), Hugging Face `unum-cloud/ann-spacev-100m` |
| SimSearchNet++ | `https://dl.fbaipublicfiles.com/billion-scale-ann-benchmarks/FB_ssnpp_database.u8bin` |
| DINOv3 | `https://dl.fbaipublicfiles.com/large_objects/dino_vitl_10B/`(첫 번째 청크와 `queries_clean.bvecs`) |
| ImageNet-CLIP | VIBE 벤치마크(Jääsaari 외, 2025), Hugging Face `vector-index-bench/vibe` |

각 미러에 논문이 사용한 사본과 같은 바이트가 있는지 확인했습니다.

## 8. 저자들의 실행

80 GB GPU에서 `faiss.contrib.e_means`, PyTorch 2.14, Triton 3.8, CUTLASS DSL 4.7.1, Flash-KMeans 0.3.1을 같은 환경에 두고, 시드 10~19와 위의 모든 규칙으로 실행했습니다. 이 실험은 코드가 faiss에 병합되기 전에 실행했습니다. faiss `main`에서 표 3의 1M과 10M, 그림 3을 다시 실행했을 때 모든 시드에서 교차점이 같았고 테스트 오차도 같았습니다.

이 시간에는 별도로 진행 중인 CuTe argmin 디코드 캐시의 수정이 포함되어 있습니다. 이 수정이 없으면 벡터가 넓을 때 부분 에포크가 있는 예산(1.2, 1.4, ... 에포크)에서 호출마다 커널을 다시 컴파일하며, 행 1M개의 SimSearchNet++와 DINOv3에서 호출당 약 0.3 s가 추가되어 표 3의 속도 향상이 훨씬 낮게 나옵니다. 테스트 오차와 교차점은 영향을 받지 않습니다.

**표 3.** 에포크, 그다음 반복 25회의 Flash-KMeans 대비 속도 향상(칸마다 시드 10개). "연구 코드"는 논문에서 저자들의 구현을 이전에 다시 측정한 시간이며, Flash는 PyTorch 2.8과 Triton 3.4에서 실행했습니다.

| 데이터세트 | `--input cast`(기본값) | `--input bf16` | 연구 코드 |
|---|---|---|---|
| DEEP* 1M | 2.0, 12.8x | 2.0, 14.3x | 2.0, 10.6x |
| DINOv3/4096 1M | 2.0, 12.7x | 2.0, 14.3x | 2.0, 18.2x |
| SPACEV 1M | 2.4, 9.5x | 2.4, 10.5x | 2.4, 11.4x |
| SimSearchNet++ 1M | 1.4, 12.9x | 1.4, 14.3x | 1.4, 12.8x |
| DEEP* 10M | 2.0, 27.8x | 2.0, 28.8x | 2.0, 26.0x |
| DINOv3/4096 10M | 1.4, 23.3x | 1.4, 24.0x | 1.6, 26.3x |
| SPACEV 10M | 2.0, 19.2x | 2.0, 20.6x | 2.2, 24.0x |
| SimSearchNet++ 10M | 1.6, 23.8x | 1.6, 24.9x | 1.6, 18.3x |
| DEEP* 100M | 2.0, 27.0x | 2.0, 27.0x | 2.0, 30.0x |
| SPACEV 100M | 1.4, 35.9x | 1.4, 36.1x | 1.4, 37.8x |
| SimSearchNet++ 100M | -- | 2.6, 19.9x | 2.6, 11.6x |

두 입력 경로는 모든 시드에서 같은 예산에 교차하고 모든 실행에서 비트까지 동일한 테스트 오차를 냅니다. 미리 변환하는 쪽이 배치별 변환 비용만큼 빠르며, k=16,384에서 약 10%, k=65,536에서 4%, k=262,144에서 0.6%입니다. 100M의 SimSearchNet++는 미리 변환하는 방식으로만 실행합니다(float32 사본이 GPU 하나에 들어가지 않습니다).

**그림 4(b).** Flash@25 이하가 되는 첫 e-means 예산(속도 향상)과, 25에포크 뒤 Flash@25 대비 e-means. 시드 10~19의 중앙값입니다.

| 패널 | Flash@25 이하가 되는 첫 예산 | 25에포크 |
|---|---|---|
| DEEP* 10M | 2에포크(31.0x) | -0.64% |
| SPACEV 10M | 2에포크(19.9x) | -1.04% |
| SimSearchNet++ 10M | 2에포크(21.5x) | -0.60% |
| SIFT/512 10M | 2에포크(29.4x) | -0.52% |
| DEEP* 100M | 3에포크(17.1x) | -0.54% |
| SPACEV 100M | 2에포크(25.5x) | -4.20% |
| SimSearchNet++ 100M | 3에포크(17.3x) | -0.39% |
| SIFT/512 100M | 2에포크(24.3x) | -0.43% |

**그림 3.** 25에포크 뒤 e-means의, 반복 25회 뒤 Faiss 대비 테스트 오차(시드 10~19의 평균): DEEP* 1M 0.9909, ImageNet-CLIP 1M 0.9889, SPACEV 10M 0.9898, SIFT 10M 0.9951.

이 수치의 바탕이 되는 모든 Flash-KMeans 목표는 `paper_targets.json`에 있습니다.

**80 GB GPU 하나에서의 비용**(작업의 실제 경과 시간. 새 프로세스와 로드 포함, 두 입력
경로 모두): 표 3은 1M 데이터세트마다 8~29분, 10M 데이터세트마다 35~49분(각각 시드 10개),
100M 데이터세트와 시드마다 그 시드의 그림 4 e-means 곡선을 포함해
약 70분이 걸렸습니다. 행 10M개의 그림 4는 시드 하나에 약 13분이 걸렸습니다. 100M에서는 Flash의 곡선이
오래 걸립니다. 반복 100회에만 30분(DEEP*)에서 57분(SimSearchNet++)이 걸렸습니다. 그림 3의
e-means 쪽은 데이터세트마다 4~46분(시드 10개), Faiss 쪽은 CPU 코어 32개에서 시드마다
행 1M개에 약 2분, 10M개에 50분이 걸렸습니다.

## 9. 근사 할당을 사용한 대규모 e-means DINO

이 데모는 공개 DINO10B 데이터세트에서 확장 가능한 방식으로 e-means를
훈련하는 방법을 보여 줍니다.

이 코드는 주로 GPU가 여러 개인 단일 컴퓨터에서 실행하기 위한 것입니다.
모든 작업자는 연속된 중심점 샤드 하나를 담고, 전역 배치마다 같은 수의 행을
제공합니다. `k`, `n`, 결정된 전역 배치 크기는 작업자 수로
나누어떨어져야 합니다.

`demo_sharded_centroids.py`와 `demo_training_from_ssd.py`는 모두 한 패스보다 작은 예산을
포함해 소수 `--epochs`를 받습니다. 반올림한 소수 행 수도
작업자 수로 나누어떨어져야 합니다. 예산이 2.6이면
훈련은 전체 패스, 0.6 패스, 그다음 마무리 평균을 위한 마지막 전체 패스를 실행합니다.
1에포크 미만에서는 표집한 앞부분만 마무리 평균에 기여합니다.

### DINO10B 내려받기

공개 말뭉치는 다음 위치에 있습니다.
https://dl.fbaipublicfiles.com/large_objects/dino_vitl_10B/.
모든 훈련 데모에는 첫 번째 기본 청크와 따로 떼어 둔 테스트 쿼리가 필요합니다.

- `chunked_base_10B/chunk_0000.bvecs`: 벡터 200,000,000개,
    205,600,000,000바이트(약 191.5 GiB).
- `queries_clean.bvecs`: 따로 떼어 둔 쿼리 100,000개,
    102,800,000바이트(약 98 MiB).

두 파일 모두 벡터마다 uint8 좌표 1,024개가 있으며, 그 앞에 4바이트
리틀 엔디언 차원 헤더가 있습니다. 여유 공간이 충분한 SSD 위치를
사용하세요. 아래 명령은 `/tmp/DINO10B`를 사용합니다. 다른 위치를 사용한다면 이 루트를 모두
바꾸고 데모에 `--data PATH`를 전달하세요.

공개 안내와 클러스터링 데이터를 내려받으세요.

```bash
mkdir -p /tmp/DINO10B/chunked_base_10B
# minimal test
wget -c -O /tmp/DINO10B/README.md \
    https://dl.fbaipublicfiles.com/large_objects/dino_vitl_10B/README.md
wget -c -O /tmp/DINO10B/queries_clean.bvecs \
    https://dl.fbaipublicfiles.com/large_objects/dino_vitl_10B/queries_clean.bvecs
# the test set comes from here
wget -c -O /tmp/DINO10B/train_queries_99M.bvecs \
    https://dl.fbaipublicfiles.com/large_objects/dino_vitl_10B/train_queries_99M.bvecs
for i in {0000..0049}; do
  wget -c -O /tmp/DINO10B/chunked_base_10B/chunk_$i.bvecs \
      https://dl.fbaipublicfiles.com/large_objects/dino_vitl_10B/chunked_base_10B/chunk_$i.bvecs
done
```

전체 말뭉치는 약 10.28 TB를 차지하지만, 더 작은 규모의 테스트를 위해 일부만 내려받을 수
있습니다. 예를 들어 1B 규모의 테스트에는 chunk_0000.bvecs, ..., chunk_0004.bvecs면
충분합니다. 기본 MSE 평가를 위해 `train_queries_99M.bvecs`도 `/tmp/DINO10B`에
두세요. 최근접 이웃 정답은 필요하지 않습니다.

#### 따로 떼어 둔 데이터의 MSE

두 훈련 데모는 에포크가 끝날 때마다, 그리고 마지막 마무리 평균 업데이트를 포함한 최종화 뒤에
다시 모든 테스트 벡터를 평가합니다. `test_mse`는
가장 가까운 중심점까지의 L2 거리 제곱의 평균입니다.

기본적으로 평가에는 `train_queries_99M.bvecs`의 처음 `min(n, 50000)`개
벡터를 사용합니다. 이 벡터는 클러스터링에 사용하는
`chunked_base_10B` 말뭉치와 별개입니다.

쿼리에 기반한 이전 결과를 재현하려면 `--test-on-queries`를 전달하세요. `queries_clean.bvecs`에
포함된 벡터 100,000개를 Numpy `RandomState(1234)`로
섞습니다. 앞쪽 절반은 검증용으로 남겨 두고 뒤쪽 절반을
평가하며, 이는 참조 구현의 테스트 세트와 같습니다.


### DINO10B e-means+IVF 결과 재현하기

그림 1의 확장 그래프 결과는 표 20과 표 21에서 온 것입니다(각각 벡터 n=10B개와
n=1B개).
아래 코드로 재현할 수 있습니다.

#### 1B 규모 재현

여기에는 GPU 4개가 필요합니다(시간을 측정하려면 같은 모델). 다음 명령은 3에포크,
IVF1024, L_IVF=4 설정을 재현합니다.

```bash
python demo_training_from_ssd.py \
     --launch 4 --data /tmp/DINO10B   \
     --n 1000_000_000 --k $((1<<21)) \
     --epochs 2  --nlist 1024 --nprobe 4 \
     --seed 1  --final-closing-mean \
     --batch-size $((1<<21)) --ssd-ram-gib 100
```

각 에포크는 그 에포크의 고정된 할당에서 평균을 구한 뒤의 오차인
`train_assignment_mse`와, 새로운 전수 할당으로 계산한 `test_mse`를
기록합니다. 훈련 오차는 SSD를 다시 훑지 않고 합과 개수로 계산하며,
자릿수 상쇄와 FP32 합의 반올림이 정확도에 영향을 줄 수 있습니다. 훈련 행을
업데이트된 중심점에 다시 할당하지는 않습니다.

이 코드의 출력은 [이것](https://gist.github.com/mdouze/fa52b4f73cdc83c9d7e961229ea67b09)과 비슷해야 합니다.
최종 테스트 MSE는 143958이며, 논문에 보고된 14.389e4(시드 10개의 평균)에 가깝습니다.

옵션은 다음과 같습니다.

- `--launch 4`는 GPU 4개에서 실행한다는 뜻입니다. 이 명령은 torchrun이나 slurm으로 여러 컴퓨터에서 실행할 수도 있습니다.

- `--final-closing-mean`은 최종 중심점을 계산하기 위해 마지막 패스를 수행합니다.
    대안은 마지막 에포크 동안 누적하는 것이지만, GPU 메모리를 더 사용합니다.

- `--batch-size`는 배치 크기를 재정의합니다. 일반적으로 GPU에 들어가는 가장 큰 값을 사용하세요

- `--ssd-ram-gib`는 배치 프리페치 캐시 크기를 설정합니다. ssd 입출력이 느릴 때는 값이 클수록 빨라질 수 있습니다.

IVF 대신 전수 BF16 할당으로 `EmeansShardedCentroids`를 사용하려면 `--exact`를
추가하세요. 이 모드에서는 `--nlist`와 `--nprobe`를 무시합니다. SSD 로드,
소수 에포크, 쿼리 평가, 저장된 할당으로 마무리하는 방식은 바뀌지 않습니다.

같은 데이터에서 일반 Lloyd k-means를 실행하려면 `--kmeans`를 추가하고
`--batch-size`를 지정하세요. 예:

```bash
python demo_training_from_ssd.py \
     --launch 4 --data /tmp/DINO10B \
     --n 1000_000_000 --k $((1<<21)) \
     --epochs 3 --nlist 1024 --nprobe 4 \
     --seed 1 --kmeans \
     --batch-size $((1<<21)) --ssd-ram-gib 100
```

소수 예산을 지원합니다. `--epochs 2.6`은 완전한 Lloyd 업데이트 두 번과
0.6 패스 표본으로 하는 업데이트 한 번을 뜻합니다.


#### 10B 규모 재현

마찬가지로 10B 명령은 다음과 같습니다.

```bash
python demo_training_from_ssd.py \
    --launch 8 --n 10_000_000_000 --k $((1<<24)) \
    --epochs 1.5 --ivf --nlist 4096 --nprobe 4 \
    --batch-size $((1<<21)) --ssd-ram-gib 120  \
    --final-closing-mean
```

출력은 [이 gist](https://gist.github.com/mdouze/6e0d8d2677a514b3d72e3e9b2bdf2680)와 비슷합니다.
2605.09 s(5/7 GPU시간) 동안 실행되어 테스트 MSE = 126902를 얻으며, 이는 표 20에 보고된 결과인 7.5h에 MSE=12.682e4에 가깝습니다(논문의 결과는 조금 더 느린 버전의 코드로 얻었습니다).
