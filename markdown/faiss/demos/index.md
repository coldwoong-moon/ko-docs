<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/demos/README.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 몇 가지 Faiss 기능의 데모


## demo_auto_tune.py

Faiss의 자동 조정 기능을 보여 줍니다


## demo_e_means.py

PyTorch 디바이스에서 DEEP1M e-means 품질 실험을 실행하고, 시드 10개에 대한
홀드아웃 MSE의 중앙값을 보고합니다. `../benchs/README.md`의 설명대로 Deep1B를
내려받고, `deep1b/`가 들어 있는 디렉터리를 전달하세요.

    python demos/demo_e_means.py --data-dir /path/to/data

마지막 줄은 그 실행에서 측정한 테스트 MSE의 중앙값을 보고합니다.

## demo_e_means_distributed.py

생성된 랭크별 배치로, 복제된 중심점과 같은 공개 수치 수명 주기를 사용해
동기식 행 분산 CPU/GPU 학습을 실행합니다.

    torchrun --standalone --nproc-per-node=2 demos/demo_e_means_distributed.py

보수적인 자동 선택을 재정의하려면 `--transport dense`나 `--transport sparse`를
사용하세요. 데이터세트를 내려받을 필요가 없습니다. 이것은 통합
예제이며, 디스크 로딩이나 성능 측정이 아닙니다.


## demo_e_means_sharded.py

랭크가 두 개인 작은 CUDA/NCCL 중심점 소유 예제입니다. 각 랭크는
자신의 연속된 중심점 샤드만 보관하고, 같은 수의 행을 제공합니다.
여러 번의 부분 누적으로 정해진 로컬 몫 하나를 완성한 다음
업데이트합니다. 마지막 배치에는 실제로 남는 꼬리 부분이 있습니다. 데이터세트를 내려받을 필요가 없습니다.

    torchrun --standalone --nproc-per-node=2 demos/demo_e_means_sharded.py

작은 로컬 행 행렬을 유지하는 대신 크기가 제한된 청크를 생성하려면 `--stream`을
추가하세요. 이는 디스크 입출력이나 성능이 아니라 공개 수명 주기를 보여 줍니다.


## demo_ondisk_ivf.py

예를 들어 RAM에 들어가지 않을 때, 역파일 데이터를 디스크에 저장하는
Faiss 인덱스를 만드는 방법을 보여 줍니다. 이 스크립트는 시연을 위해
작은 데이터세트(sift1M)에서 동작하며 단계별로 진행됩니다.

0: 데이터세트로 학습

1-4: 각각 데이터세트의 1/4을 담는 인덱스 4개를 만듭니다. 여러 컴퓨터에서
병렬로 수행할 수 있습니다

5: 인덱스 4개를 디스크에 직접 기록되는 인덱스 하나로 병합합니다
(RAM에 들어갈 필요 없음)

6: 인덱스를 로드하고 테스트합니다
