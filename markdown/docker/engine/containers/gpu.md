<!-- 원문: https://docs.docker.com/engine/containers/gpu/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GPU 접근

## NVIDIA GPU에 접근하기

### 사전 요구 사항

공식 [NVIDIA 드라이버 페이지](https://www.nvidia.com/Download/index.aspx)를 방문해 적절한 드라이버를 다운로드하고 설치합니다. 완료되면 시스템을 재부팅합니다.

GPU가 실행 중이고 접근할 수 있는지 확인합니다.

### NVIDIA Container Toolkit 설치하기

공식 NVIDIA Container Toolkit [설치 안내](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html)를 따릅니다.

### 사용할 GPU 노출하기

GPU 자원에 접근하려면 컨테이너를 시작할 때 `--gpus` 플래그를 포함합니다.

사용할 수 있는 모든 GPU를 노출하려면 다음과 같이 합니다.

```console
$ docker run -it --rm --gpus all ubuntu nvidia-smi
```

출력은 다음과 같습니다.

```text
+---------------------------------------------------------------------------------------+
| NVIDIA-SMI 535.288.01             Driver Version: 535.288.01   CUDA Version: 12.2     |
|-----------------------------------------+----------------------+----------------------+
| GPU  Name                 Persistence-M | Bus-Id        Disp.A | Volatile Uncorr. ECC |
| Fan  Temp   Perf          Pwr:Usage/Cap |         Memory-Usage | GPU-Util  Compute M. |
|                                         |                      |               MIG M. |
|=========================================+======================+======================|
|   0  NVIDIA L4                      Off | 00000000:31:00.0 Off |                    0 |
| N/A   40C    P0              27W /  72W |      0MiB / 23034MiB |      4%      Default |
|                                         |                      |                  N/A |
+-----------------------------------------+----------------------+----------------------+

+---------------------------------------------------------------------------------------+
| Processes:                                                                            |
|  GPU   GI   CI        PID   Type   Process name                            GPU Memory |
|        ID   ID                                                             Usage      |
|=======================================================================================|
|  No running processes found                                                           |
+---------------------------------------------------------------------------------------+
```

GPU 표의 맨 왼쪽 열에는 각 GPU의 인덱스가 표시됩니다(앞의 예에서 NVIDIA L4는 `0`). 이 인덱스 번호를 `device` 옵션과 함께 사용해 특정 GPU를 대상으로 지정합니다.

인덱스로 단일 GPU를 노출하려면 다음과 같이 합니다.

```console
$ docker run -it --rm --gpus device=0 ubuntu nvidia-smi
```

UUID로 GPU를 노출하려면 먼저 `nvidia-smi -L`로 UUID를 나열합니다.

```console
$ nvidia-smi -L
GPU 0: NVIDIA L4 (UUID: GPU-3a23c669-1f69-c64e-cf85-44e9b07e7a2a)
```

그런 다음 UUID를 `--gpus`에 전달합니다.

```console
$ docker run -it --rm --gpus device=GPU-3a23c669-1f69-c64e-cf85-44e9b07e7a2a ubuntu nvidia-smi
```

GPU가 여러 개인 시스템에서는 인덱스로 여러 GPU를 노출할 수 있습니다. `device` 값에는 쉼표가 있으므로 따옴표로 묶어야 합니다.

```console
$ docker run -it --rm --gpus '"device=0,2"' ubuntu nvidia-smi
```

이렇게 하면 인덱스 `0`과 `2`의 GPU, 즉 `nvidia-smi` 출력에 나열된 첫 번째와 세 번째 GPU가 노출됩니다.

!!! note "Note"

    NVIDIA GPU는 단일 엔진을 실행하는 시스템에서만 접근할 수 있습니다.

### NVIDIA 기능 설정하기

기능을 수동으로 설정할 수 있습니다. 예를 들어 Ubuntu에서는 다음을 실행할 수 있습니다.

```console
$ docker run --gpus 'all,capabilities=utility' --rm ubuntu nvidia-smi
```

이렇게 하면 컨테이너에 `nvidia-smi` 도구를 추가하는 `utility` 드라이버 기능이 활성화됩니다.

기능과 그 밖의 구성은 환경 변수를 통해 이미지에 설정할 수 있습니다. 유효한 변수는 [nvidia-container-toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/docker-specialized.html) 문서를 참고하세요. 이 변수는 Dockerfile에서 설정할 수 있습니다.

이 변수를 자동으로 설정하는 CUDA 이미지를 사용할 수도 있습니다. 공식 [CUDA 이미지](https://catalog.ngc.nvidia.com/orgs/nvidia/containers/cuda) NGC 카탈로그 페이지를 참고하세요.
