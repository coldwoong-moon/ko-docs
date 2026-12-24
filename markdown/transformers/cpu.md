<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/cpu | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CPU

CPU는 가속기 없이 디바이스 문자열 `cpu`로 Transformers 모델을 실행합니다. GPU를 사용할 수 없거나 비용 효율적인 구성을 원할 때 추론과 학습에 사용할 수 있습니다.

## 추론 실행하기

`device_map`을 전달하지 않으면 모델은 기본적으로 CPU에 올라가며, [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)은 사용할 수 있는 가속기가 없으면 CPU를 사용합니다. 가속기도 있는 머신에서 CPU를 사용하려면 `device_map="cpu"` 또는 `device="cpu"`를 전달하세요.

```py
from transformers import pipeline

generator = pipeline("text-generation", model="Qwen/Qwen3-0.6B", device="cpu")
print(generator("CPUs are", max_new_tokens=50, do_sample=False)[0]["generated_text"])
```

## Trainer로 학습하기

최신 Intel 및 AMD 프로세서처럼 bf16을 지원하는 CPU는 메모리 사용량을 줄이고 학습 속도를 높이는 [PyTorch의 AMP](https://docs.pytorch.org/docs/stable/amp)로 bf16 혼합 정밀도 학습을 사용할 수 있습니다.

아래 예제는 단일 CPU부터, CPU 하나가 너무 느릴 때 사용하는 여러 머신까지 세 가지 구성을 다룹니다.

- 단일 CPU
- 머신 한 대의 여러 프로세스(CPU 소켓마다 하나)
- 여러 머신에 걸친 여러 프로세스

단일 노드와 다중 노드 예제는 [Intel oneAPI HPC Toolkit](https://www.intel.com/content/www/us/en/developer/tools/oneapi/hpc-toolkit.html)의 일부인 [Intel MPI](https://www.intel.com/content/www/us/en/developer/tools/oneapi/mpi-library.html)의 `mpirun`으로 프로세스를 실행하며, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 `gloo` 백엔드로 DDP를 실행합니다.


=== "single CPU"

    [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `bf16=True`와 `use_cpu=True`로 설정하거나, 학습 스크립트에 `--bf16`과 `--use_cpu`를 전달하세요. bf16이 수치적으로 더 안정적이므로 CPU에서는 fp16보다 bf16을 사용하는 것이 좋습니다.

    ```py
    from transformers import TrainingArguments

    training_args = TrainingArguments(
        output_dir="./outputs",
        bf16=True,
        use_cpu=True,
    )
    ```

=== "distributed CPU (single node)"

    듀얼 소켓 CPU에서는 소켓마다 프로세스를 하나씩 실행하세요. 메모리 접근을 각 소켓에 국한하면 처리량이 향상됩니다. 아래 예제는 머신 한 대에서 소켓마다 하나씩 두 개의 프로세스를 실행하며, `train.py`는 `Trainer` 학습 스크립트입니다.

    !!! tip

        `OMP_NUM_THREADS`를 소켓 하나의 물리 코어 수에서 OS용으로 남겨 둔 코어 하나를 뺀 값으로 설정하세요. 예를 들어 24코어 소켓에서는 `OMP_NUM_THREADS=23`으로 설정합니다.


    ```bash
    export MASTER_ADDR=127.0.0.1
    mpirun -n 2 -genv OMP_NUM_THREADS=23 \
    python3 train.py \
     --output_dir ./outputs \
     --use_cpu \
     --bf16
    ```

=== "distributed CPU (multiple nodes)"

    각 노드의 IP 주소를 나열한 `hostfile`을 사용해 두 대의 머신(`node0`과 `node1`)에 걸쳐 학습을 네 개의 프로세스로 확장합니다. `-n 4` 플래그는 전체 프로세스 수를 설정합니다. `-ppn 2`는 노드마다 프로세스를 두 개(소켓마다 하나)로 설정합니다.

    메인 프로세스 역할을 하는 `node0`에서 이 스크립트를 실행하세요.

    !!! tip

        `OMP_NUM_THREADS`를 소켓 하나의 물리 코어 수에서 OS용으로 남겨 둔 코어 하나를 뺀 값으로 설정하세요. 예를 들어 24코어 소켓에서는 `OMP_NUM_THREADS=23`으로 설정합니다.


    각 노드의 IP 주소로 hostfile을 만드세요.

    ```bash
    cat hostfile
    xxx.xxx.xxx.xxx #node0 ip
    xxx.xxx.xxx.xxx #node1 ip
    ```

    그런 다음 학습 스크립트를 실행하세요.

    ```bash
    export MASTER_ADDR=xxx.xxx.xxx.xxx #node0 ip
    mpirun -f hostfile -n 4 -ppn 2 \
     -genv OMP_NUM_THREADS=23 \
    python3 train.py \
     --output_dir ./outputs \
     --use_cpu \
     --bf16
    ```


## CPU 성능 조정하기

CPU 학습의 오버헤드를 줄이려면 더 빠른 메모리 할당자와 Intel의 OpenMP 런타임을 미리 불러오세요. `google-perftools`(`libtcmalloc`용)와 Python 패키지 `intel-openmp`(`libiomp5`용)를 설치한 다음, 학습을 시작하기 전에 두 라이브러리를 `LD_PRELOAD` 환경 변수에 추가하세요.

`OMP_NUM_THREADS`를 각 프로세스가 사용할 수 있는 코어 수로 설정하세요. 컨테이너나 CPU 제한이 있는 클러스터 작업에서는 할당된 CPU 단위의 수이므로, 시스템 프로세스를 위해 일부 코어를 할당하지 않고 남겨 두세요.

## 다음 단계

- 최신 Intel 하드웨어의 BF16 성능을 더 깊이 살펴보려면 [Accelerating PyTorch Transformers with Intel Sapphire Rapids](https://huggingface.co/blog/intel-sapphire-rapids) 블로그 게시물을 읽어 보세요.
- 다중 프로세스 예제에서 사용하는 분산 전략에 관한 자세한 내용은 [DDP](ddp.md)를 읽어 보세요.
- `OMP_NUM_THREADS`가 성능에 미치는 영향은 PyTorch [CPU 스레딩](https://docs.pytorch.org/docs/stable/notes/cpu_threading_torchscript_inference.html) 노트를 읽어 보세요.
- Kubernetes에서 분산 CPU 학습을 실행하려면 Kubeflow [PyTorchJob 가이드](https://www.kubeflow.org/docs/components/training/user-guides/pytorch/)를 읽어 보세요.
