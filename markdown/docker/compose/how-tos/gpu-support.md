<!-- 원문: https://docs.docker.com/compose/how-tos/gpu-support/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GPU 접근 권한으로 Docker Compose 서비스 실행하기

Docker 호스트에 GPU 장치가 있고 Docker 데몬이 그에 맞게 설정되어 있으면 Compose 서비스에서 GPU 장치 예약을 정의할 수 있습니다. 아직 하지 않았다면 [전제 조건](../../engine/containers/resource_constraints.md#gpu)을 설치하세요.

다음 절의 예는 Docker Compose로 서비스 컨테이너에 GPU 장치 접근 권한을 제공하는 데 초점을 맞춥니다.

## 서비스 컨테이너에 GPU 접근 활성화하기

GPU는 `compose.yaml` 파일에서 GPU가 필요한 서비스 안에 Compose Deploy 명세의 [device](../../reference/compose-file/deploy.md#devices) 속성을 사용해 참조합니다.

다음 장치 속성에 사용자 지정 값을 설정할 수 있으므로 GPU 예약을 더 세밀하게 제어할 수 있습니다.

- `capabilities`. 이 값은 문자열 목록으로 지정합니다. 예: `capabilities: [gpu]`. Compose 파일에서 이 필드를 반드시 설정해야 합니다. 그렇지 않으면 서비스를 배포할 때 오류가 반환됩니다.
- `count`. 정수나 `all` 값으로 지정하며, 예약할 GPU 장치의 수를 나타냅니다(호스트에 그만큼의 GPU가 있는 경우). `count`를 `all`로 설정하거나 지정하지 않으면 기본적으로 호스트에서 사용할 수 있는 모든 GPU를 사용합니다.
- `device_ids`. 문자열 목록으로 지정하는 이 값은 호스트의 GPU 장치 ID를 나타냅니다. 장치 ID는 호스트에서 `nvidia-smi`의 출력으로 확인할 수 있습니다. `device_ids`를 설정하지 않으면 기본적으로 호스트에서 사용할 수 있는 모든 GPU를 사용합니다.
- `driver`. 문자열로 지정합니다. 예: `driver: 'nvidia'`
- `options`. 드라이버별 옵션을 나타내는 키-값 쌍입니다.

!!! important "Important"

    `capabilities` 필드를 반드시 설정해야 합니다. 그렇지 않으면 서비스를 배포할 때 오류가 반환됩니다.

!!! note "Note"

    `count`와 `device_ids`는 상호 배타적입니다. 한 번에 한 필드만 정의해야 합니다.

이런 속성에 대한 자세한 내용은 [Compose Deploy 명세](../../reference/compose-file/deploy.md#devices)를 참고하세요.

### GPU 장치 1개에 접근할 수 있는 서비스를 실행하는 Compose 파일의 예

```yaml
services:
  test:
    image: nvidia/cuda:12.9.0-base-ubuntu22.04
    command: nvidia-smi
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 1
              capabilities: [gpu]
```

Docker Compose로 실행하면 다음과 같습니다.

```console
$ docker compose up
Creating network "gpu_default" with the default driver
Creating gpu_test_1 ... done
Attaching to gpu_test_1    
test_1  | +-----------------------------------------------------------------------------+
test_1  | | NVIDIA-SMI 450.80.02    Driver Version: 450.80.02    CUDA Version: 11.1     |
test_1  | |-------------------------------+----------------------+----------------------+
test_1  | | GPU  Name        Persistence-M| Bus-Id        Disp.A | Volatile Uncorr. ECC |
test_1  | | Fan  Temp  Perf  Pwr:Usage/Cap|         Memory-Usage | GPU-Util  Compute M. |
test_1  | |                               |                      |               MIG M. |
test_1  | |===============================+======================+======================|
test_1  | |   0  Tesla T4            On   | 00000000:00:1E.0 Off |                    0 |
test_1  | | N/A   23C    P8     9W /  70W |      0MiB / 15109MiB |      0%      Default |
test_1  | |                               |                      |                  N/A |
test_1  | +-------------------------------+----------------------+----------------------+
test_1  |                                                                                
test_1  | +-----------------------------------------------------------------------------+
test_1  | | Processes:                                                                  |
test_1  | |  GPU   GI   CI        PID   Type   Process name                  GPU Memory |
test_1  | |        ID   ID                                                   Usage      |
test_1  | |=============================================================================|
test_1  | |  No running processes found                                                 |
test_1  | +-----------------------------------------------------------------------------+
gpu_test_1 exited with code 0

```

GPU가 여러 개인 머신에서는 `device_ids` 필드를 설정해 특정 GPU 장치를 지정할 수 있고, `count`를 사용해 서비스 컨테이너에 할당되는 GPU 장치 수를 제한할 수 있습니다.

각 서비스 정의에서 `count`나 `device_ids`를 사용할 수 있습니다. 둘을 함께 사용하거나, 유효하지 않은 장치 ID를 지정하거나, 시스템의 GPU 수보다 큰 count 값을 사용하면 오류가 반환됩니다.

```console
$ nvidia-smi   
+-----------------------------------------------------------------------------+
| NVIDIA-SMI 450.80.02    Driver Version: 450.80.02    CUDA Version: 11.0     |
|-------------------------------+----------------------+----------------------+
| GPU  Name        Persistence-M| Bus-Id        Disp.A | Volatile Uncorr. ECC |
| Fan  Temp  Perf  Pwr:Usage/Cap|         Memory-Usage | GPU-Util  Compute M. |
|                               |                      |               MIG M. |
|===============================+======================+======================|
|   0  Tesla T4            On   | 00000000:00:1B.0 Off |                    0 |
| N/A   72C    P8    12W /  70W |      0MiB / 15109MiB |      0%      Default |
|                               |                      |                  N/A |
+-------------------------------+----------------------+----------------------+
|   1  Tesla T4            On   | 00000000:00:1C.0 Off |                    0 |
| N/A   67C    P8    11W /  70W |      0MiB / 15109MiB |      0%      Default |
|                               |                      |                  N/A |
+-------------------------------+----------------------+----------------------+
|   2  Tesla T4            On   | 00000000:00:1D.0 Off |                    0 |
| N/A   74C    P8    12W /  70W |      0MiB / 15109MiB |      0%      Default |
|                               |                      |                  N/A |
+-------------------------------+----------------------+----------------------+
|   3  Tesla T4            On   | 00000000:00:1E.0 Off |                    0 |
| N/A   62C    P8    11W /  70W |      0MiB / 15109MiB |      0%      Default |
|                               |                      |                  N/A |
+-------------------------------+----------------------+----------------------+
```

## 특정 장치에 접근하기

GPU-0과 GPU-3 장치에만 접근을 허용하려면 다음과 같이 합니다.

```yaml
services:
  test:
    image: tensorflow/tensorflow:latest-gpu
    command: python -c "import tensorflow as tf;tf.test.gpu_device_name()"
    deploy:
      resources:
        reservations:
          devices:
          - driver: nvidia
            device_ids: ['0', '3']
            capabilities: [gpu]

```
