<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/contrib/optimal_kmeans/10_distributed.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 10. 여러 컴퓨터(플래그 `distributed`)

`distributed` 플래그를 사용하면 8 – 9장의 버전이 여러 컴퓨터에서 실행됩니다. GPU마다가 아니라
컴퓨터마다 프로세스가 하나이며, 각 프로세스는 자기 컴퓨터의 모든 GPU를 구동합니다
(옵션 `devices`, 8장). 각 컴퓨터는 모든 결합에서 출력 블록의 일부를 자기 GPU로
계산하고, 인코딩된 블록을 다른 모든 컴퓨터로 보내므로, 모든
컴퓨터가 전체 수준 테이블을 (RAM에, 또는 `disk_cache`를 사용하면 로컬 디스크에) 갖습니다. 결과는
같으며 모든 프로세스가 그 결과를 반환합니다.

```python
import os
import torch.distributed as dist
# one process per machine: RANK and WORLD_SIZE from SLURM (MASTER_ADDR and
# MASTER_PORT are set by the job script below)
os.environ.setdefault("RANK", os.environ.get("SLURM_PROCID", "0"))
os.environ.setdefault("WORLD_SIZE", os.environ.get("SLURM_NTASKS", "1"))
dist.init_process_group("nccl")
cost, assign = optimal_kmeans(xt, k, version="multigpu,distributed")
cost, assign = optimal_kmeans(xt, k, version="multigpu,distributed,disk_cache",
                              options={"cache_dir": "/scratch"})
```

모든 프로세스는 같은 인수로 `optimal_kmeans`를 호출합니다. 프로세스 그룹은
호출자가 만듭니다. SLURM에서 컴퓨터당 프로세스 하나는 노드의 모든 GPU를 받는
노드당 작업 하나입니다.

```bash
#SBATCH --nodes=2
#SBATCH --ntasks-per-node=1
#SBATCH --gpus-per-node=8
export MASTER_ADDR=$(scontrol show hostnames "$SLURM_JOB_NODELIST" | head -1)
export MASTER_PORT=29500
srun python run.py
```

`torchrun`에서 이에 해당하는 것은 `--nproc-per-node=1`입니다(`torchrun --nnodes=2
--nproc-per-node=1 ... run.py`). 컴퓨터 하나에서 프로세스를 여러 개 실행하는 것은 `devices`로
각각에 전용 GPU를 줄 때에만 동작하며(테스트가 이렇게 합니다), 각 프로세스가 수준 테이블의
전체 사본을 저장하므로 권장하지 않습니다.

NCCL 백엔드에서는 바이트를 GPU 버퍼를 거쳐 보내므로 GPU의 빠른 네트워크를
사용하고, gloo에서는 TCP로 보냅니다.

논문은 H100 GPU 8개가 있는 컴퓨터 하나에서의 실행을 보고합니다(부록 O.3, "Performance":
n = 38, k = 9에 3시간, n = 39에 9시간). 컴퓨터가 여러 대이면 결합 시간이 줄어들고,
컴퓨터당 메모리는 컴퓨터 하나로 실행할 때와 같습니다.

## 10.1 각 컴퓨터의 몫

결합의 출력 블록은 랭크에 분배합니다(`blocks.rank_orders`). 랭크
0은 오프셋 맞춤용 블록으로 시작하고, 나머지 블록은 7.3절의 순서로
이웃 블록 8개짜리 청크로 돌아가며 분배합니다(이웃 블록은 입력 블록을
공유하고, 청크는 모든 popcount의 비싼 블록을 랭크에 고루 퍼뜨립니다).
최종 결합 c + c의 마지막으로 저장되는 수준 테이블에서는 블록과 그 여집합 M ^ s가
같은 랭크로 갑니다.

랭크 0은 수준 테이블의 점 오프셋을 자신의 첫 블록들에 맞추고 브로드캐스트합니다. 다른
랭크는 오프셋이 도착할 때까지 자신의 첫 출력 블록을 보관합니다.

## 10.2 블록 교환

`OptimalKMeansCompressedLevel::serialize_block`은 정확한 엔트리의 분할을 포함한 블록의
바이트를 제공하고(9장의 블록 파일 형식),
`store_serialized_block`은 받은 블록을 RAM이나 디스크에 저장합니다. `stats`는
교환에 쓴 시간을 랭크별로 제공합니다(`x_header_s`, `x_concat_s`, `x_bcast_s`,
`gpu_done_s`: GPU 작업의 끝, `x_end_s`: 교환의 끝).

블록은 결합하는 동안 프로세스당 스레드 하나가 교환하며, 이 스레드만 집합
연산을 호출합니다(`distributed.Comm`, 브로드캐스트만 사용). 교환은 라운드로 실행됩니다.
각 라운드에서 모든 랭크가 차례로, 지난 차례 이후 인코딩한 블록의 목록을 브로드캐스트한 다음
그 바이트를 브로드캐스트합니다(차례당 최대 1 GB. 라운드의 비용이 데이터보다 커지지 않도록,
랭크는 블록이 32개 이상 모이거나 남은 블록이 모두 모일 때까지 기다립니다). 받은
블록은 다음 블록이 도착하는 동안 인코더 스레드 풀이 저장합니다.
모든 랭크가 자기 블록을 모두 보내면 결합이 끝납니다.

그러면 모든 프로세스가 같은 수준 테이블을 갖습니다. 각각 최종 행과 역추적(7.4절)을
실행하고 같은 결과를 반환합니다. `stats`의 카운터는 랭크 전체에 대해 합산되고,
시간은 랭크별로 제공됩니다.

## 10.3 매개변수

`"multigpu"`(와 `disk_cache`)의 옵션입니다. `devices`는 각 컴퓨터의 GPU를 나열합니다.

## 10.4 속도

H100 GPU 8개와 CPU 스레드 128개가 있는 컴퓨터, InfiniBand를 통한 NCCL, deep1b의 점 n = 36개,
k = 8(디스크 버전은 `disk_cache_bytes` = 64 GiB):

| | 컴퓨터 1대 | 컴퓨터 2대 |
|---|---|---|
| RAM의 수준 테이블 | 457 s | 358 s |
| 디스크의 수준 테이블 | 472 s | 427 s |

컴퓨터 2대에서 RAM을 사용하면 두 결합의 GPU 작업은 88 s와 110 s가 걸리고(컴퓨터 하나로는 156 s와
206 s), 그런 다음 랭크는 다른 랭크의 마지막 블록을 기다립니다. 각
결합은 약 1 GB/s로 130 GB를 교환합니다(각 랭크가 수준 테이블의 자기 절반을 상대에게 보냅니다).
GPU 버퍼를 거치는 브로드캐스트와 배치 복사가 포함됩니다. 최종 행(90 s)은
모든 컴퓨터에서 실행되며 컴퓨터가 늘어도 빨라지지 않습니다.

## 10.5 테스트

`faiss/gpu/test/torch_test_optimal_kmeans_gpu.py`의 `test_distributed_*`: 컴퓨터 하나의 프로세스
두 개(gloo 백엔드, 각각 GPU 하나 또는 같은 GPU)를 RAM에서, 그리고 `disk_cache`와 함께,
`"C,pruned"`와 대조합니다. `tests/test_optimal_kmeans.py`의 `test_serialize`: 직렬화하여
RAM과 디스크에 저장한 블록.
