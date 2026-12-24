<!-- 원문: https://docs.docker.com/desktop/features/gpu/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Windows용 Docker Desktop의 GPU 지원

!!! note "Note"

    이 페이지에서는 `--gpus`를 사용하여 Linux 컨테이너로 GPU를 패스스루하는 방법을 다룹니다. 이 기능은 WSL 2 백엔드를 사용하는 Windows에서만 사용할 수 있습니다. [Docker Model Runner](../../ai/model-runner/index.md)의 GPU 가속 추론과 같은 Docker Desktop의 다른 GPU 가속 방식은 다른 플랫폼에서도 사용할 수 있습니다.

Windows용 Docker Desktop은 NVIDIA GPU에서 NVIDIA GPU 반가상화(GPU Paravirtualization, GPU-PV)를 지원하므로, 컨테이너가 AI, 머신 러닝, 비디오 처리처럼 연산 집약적인 워크로드에 GPU 리소스를 사용할 수 있습니다.

## 사전 요구 사항

WSL 2 GPU 반가상화를 활성화하려면 다음이 필요합니다.

- NVIDIA GPU가 장착된 Windows 머신
- 최신 상태의 Windows 10 또는 Windows 11 설치
- WSL 2 GPU 반가상화를 지원하는 NVIDIA의 [최신 드라이버](https://developer.nvidia.com/cuda/wsl)
- 최신 버전의 WSL 2 Linux 커널. 명령줄에서 `wsl --update`를 사용하세요.
- Docker Desktop에서 [WSL 2 백엔드가 켜져 있는지](wsl/index.md#turn-on-docker-desktop-wsl-2) 확인

## GPU 지원 확인하기

Docker 내부에서 GPU 접근이 작동하는지 확인하려면 다음을 실행합니다.

```console
$ docker run --rm -it --gpus=all nvcr.io/nvidia/k8s/cuda-sample:nbody nbody -gpu -benchmark
```

이 명령은 GPU에서 n-body 시뮬레이션 벤치마크를 실행합니다. 출력은 다음과 비슷합니다.

```console
Run "nbody -benchmark [-numbodies=<numBodies>]" to measure performance.
        -fullscreen       (run n-body simulation in fullscreen mode)
        -fp64             (use double precision floating point values for simulation)
        -hostmem          (stores simulation data in host memory)
        -benchmark        (run benchmark to measure performance)
        -numbodies=<N>    (number of bodies (>= 1) to run in simulation)
        -device=<d>       (where d=0,1,2.... for the CUDA device to use)
        -numdevices=<i>   (where i=(number of CUDA devices > 0) to use for simulation)
        -compare          (compares simulation results running once on the default GPU and once on the CPU)
        -cpu              (run n-body simulation on the CPU)
        -tipsy=<file.bin> (load a tipsy model file for simulation)

> NOTE: The CUDA Samples are not meant for performance measurements. Results may vary when GPU Boost is enabled.

> Windowed mode
> Simulation data stored in video memory
> Single precision floating point simulation
> 1 Devices used for simulation
MapSMtoCores for SM 7.5 is undefined.  Default to use 64 Cores/SM
GPU Device 0: "GeForce RTX 2060 with Max-Q Design" with compute capability 7.5

> Compute 7.5 CUDA device: [GeForce RTX 2060 with Max-Q Design]
30720 bodies, total time for 10 iterations: 69.280 ms
= 136.219 billion interactions per second
= 2724.379 single-precision GFLOP/s at 20 flops per interaction
```

## 실제 모델 실행하기: Docker Model Runner를 사용한 SmolLM2

Docker Model Runner를 사용하여 vLLM과 GPU 가속으로 SmolLM2 LLM을 실행합니다.

```console
$ docker model install-runner --backend vllm --gpu cuda
```

올바르게 설치되었는지 확인합니다.

```console
$ docker model status
Docker Model Runner is running

Status:
llama.cpp: running llama.cpp version: c22473b
vllm: running vllm version: 0.11.0
```

모델을 실행합니다.

```console
$ docker model run ai/smollm2-vllm hi
Hello! I'm sure everything goes smoothly here. How can I assist you today?
```
