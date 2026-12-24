<!-- 원문: https://docs.docker.com/build/building/cdi/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너 장치 인터페이스(CDI)

[컨테이너 장치 인터페이스(Container Device Interface, CDI)](https://github.com/cncf-tags/container-device-interface/blob/main/SPEC.md)는 장치(GPU, FPGA, 그 밖의 하드웨어 가속기 등)를 컨테이너에 노출하고 컨테이너가 사용하는 방식을 표준화하기 위해 설계된 명세입니다. 장치별 설정과 구성에 따르는 어려움을 해결해, 컨테이너화된 환경에서 하드웨어 장치를 사용하는 더 일관되고 안전한 메커니즘을 제공하는 것이 목표입니다.

CDI는 컨테이너가 장치 노드와 상호 작용할 수 있게 할 뿐 아니라 환경 변수, 호스트 마운트(공유 객체 등), 실행 가능한 훅 같은 장치의 추가 구성도 지정할 수 있게 합니다.

## 시작하기

CDI를 시작하려면 호환되는 환경이 설정되어 있어야 합니다. 여기에는 [CDI를 구성한](https://docs.docker.com/reference/cli/dockerd/#configure-cdi-devices) Docker v27 이상과 Buildx v0.22 이상을 설치하는 것이 포함됩니다.

다음 위치 가운데 한 곳에 [JSON 또는 YAML 파일을 사용한 장치 명세](https://github.com/cncf-tags/container-device-interface/blob/main/SPEC.md#cdi-json-specification)도 만들어야 합니다.

* `/etc/cdi`
* `/var/run/cdi`
* `/etc/buildkit/cdi`

!!! note "Note"

    BuildKit을 직접 사용한다면 [`buildkitd.toml` 구성 파일](../buildkit/configure.md)의 `cdi` 섹션에서 `specDirs` 옵션을 설정해 위치를 바꿀 수 있습니다. Docker 데몬에서 `docker` 드라이버로 빌드한다면 [CDI 장치 구성](https://docs.docker.com/reference/cli/dockerd/#configure-cdi-devices) 문서를 참고하세요.

!!! note "Note"

    WSL에서 컨테이너 빌더를 만든다면 [Docker Desktop](https://docs.docker.com/desktop/)이 설치되어 있고 [WSL 2 GPU 반가상화](https://docs.docker.com/desktop/features/gpu/#prerequisites)가 활성화되어 있어야 합니다. 컨테이너에 WSL 라이브러리를 마운트하려면 Buildx v0.27 이상도 필요합니다.

## 간단한 CDI 명세로 빌드하기

빌드 환경에 환경 변수를 주입하는 간단한 CDI 명세로 시작하겠습니다. `/etc/cdi/foo.yaml`에 다음 내용을 씁니다.

```yaml title="/etc/cdi/foo.yaml"
cdiVersion: "0.6.0"
kind: "vendor1.com/device"
devices:
- name: foo
  containerEdits:
    env:
    - FOO=injected
```

`default` 빌더를 검사해 `vendor1.com/device`가 장치로 감지되는지 확인합니다.

```console
$ docker buildx inspect
Name:   default
Driver: docker

Nodes:
Name:             default
Endpoint:         default
Status:           running
BuildKit version: v0.23.2
Platforms:        linux/amd64, linux/amd64/v2, linux/amd64/v3, linux/amd64/v4, linux/386
Labels:
 org.mobyproject.buildkit.worker.moby.host-gateway-ip: 172.17.0.1
Devices:
 Name:                  vendor1.com/device=foo
 Automatically allowed: false
GC Policy rule#0:
 All:            false
 Filters:        type==source.local,type==exec.cachemount,type==source.git.checkout
 Keep Duration:  48h0m0s
 Max Used Space: 658.9MiB
GC Policy rule#1:
 All:            false
 Keep Duration:  1440h0m0s
 Reserved Space: 4.657GiB
 Max Used Space: 953.7MiB
 Min Free Space: 2.794GiB
GC Policy rule#2:
 All:            false
 Reserved Space: 4.657GiB
 Max Used Space: 953.7MiB
 Min Free Space: 2.794GiB
GC Policy rule#3:
 All:            true
 Reserved Space: 4.657GiB
 Max Used Space: 953.7MiB
 Min Free Space: 2.794GiB
```

이제 이 장치를 사용하는 Dockerfile을 만듭니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM busybox
RUN --device=vendor1.com/device \
  env | grep ^FOO=
```

여기서는 [`RUN --device` 명령](../../reference/dockerfile.md#run---device)을 사용하고 `vendor1.com/device`를 설정해 명세에서 사용 가능한 첫 번째 장치를 요청합니다. 이 경우 `/etc/cdi/foo.yaml`의 첫 번째 장치인 `foo`를 사용합니다.

!!! note "Note"

    아래의 빌드 로그는 `labs` 채널의 출력을 보여 줍니다. 예제는 `RUN --device`를 지원하는 안정 버전 Dockerfile 문법을 사용합니다.

이제 이 Dockerfile을 빌드합니다.

```console
$ docker buildx build .
[+] Building 0.4s (5/5) FINISHED                                                                                                        docker:default
 => [internal] load build definition from Dockerfile                                                                                    0.0s 
 => => transferring dockerfile: 155B                                                                                                    0.0s
 => resolve image config for docker-image://docker/dockerfile:1-labs                                                                    0.1s 
 => CACHED docker-image://docker/dockerfile:1-labs@sha256:9187104f31e3a002a8a6a3209ea1f937fb7486c093cbbde1e14b0fa0d7e4f1b5              0.0s
 => [internal] load metadata for docker.io/library/busybox:latest                                                                       0.1s 
 => [internal] load .dockerignore                                                                                                       0.0s
 => => transferring context: 2B                                                                                                         0.0s 
ERROR: failed to build: failed to solve: failed to load LLB: device vendor1.com/device=foo is requested by the build but not allowed
```

위의 `buildx inspect` 출력에서 보듯 `vendor1.com/device=foo` 장치는 빌드에서 자동으로 허용되지 않으므로 빌드가 실패합니다.

```text
Devices:
 Name:                  vendor1.com/device=foo
 Automatically allowed: false
```

장치를 허용하려면 `docker buildx build` 명령에 [`--allow` 플래그](https://docs.docker.com/reference/cli/docker/buildx/build/#allow)를 사용합니다.

```console
$ docker buildx build --allow device .
```

또는 CDI 명세에 `org.mobyproject.buildkit.device.autoallow` 애너테이션을 설정해 모든 빌드에서 장치를 자동으로 허용할 수 있습니다.

```yaml title="/etc/cdi/foo.yaml"
cdiVersion: "0.6.0"
kind: "vendor1.com/device"
devices:
- name: foo
  containerEdits:
    env:
    - FOO=injected
annotations:
  org.mobyproject.buildkit.device.autoallow: true
```

이제 `--allow device` 플래그를 사용해 빌드를 다시 실행합니다.

```console
$ docker buildx build --progress=plain --allow device .
#0 building with "default" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 159B done
#1 DONE 0.0s

#2 resolve image config for docker-image://docker/dockerfile:1-labs
#2 DONE 0.1s

#3 docker-image://docker/dockerfile:1-labs@sha256:9187104f31e3a002a8a6a3209ea1f937fb7486c093cbbde1e14b0fa0d7e4f1b5
#3 CACHED

#4 [internal] load metadata for docker.io/library/busybox:latest
#4 DONE 0.1s

#5 [internal] load .dockerignore
#5 transferring context: 2B done
#5 DONE 0.0s

#6 [1/2] FROM docker.io/library/busybox:latest@sha256:f85340bf132ae937d2c2a763b8335c9bab35d6e8293f70f606b9c6178d84f42b
#6 CACHED

#7 [2/2] RUN --device=vendor1.com/device   env | grep ^FOO=
#7 0.155 FOO=injected
#7 DONE 0.2s
```

빌드가 성공했고, 출력에서 CDI 명세에 지정한 대로 `FOO` 환경 변수가 빌드 환경에 주입된 것을 볼 수 있습니다.

## GPU를 지원하는 컨테이너 빌더 설정하기

이 절에서는 NVIDIA GPU를 사용하는 [컨테이너 빌더](../builders/drivers/docker-container.md)를 설정하는 방법을 설명합니다. Buildx v0.22부터는 새 컨테이너 빌더를 만들 때 호스트 커널에 GPU 드라이버가 설치되어 있으면 컨테이너 빌더에 GPU 요청이 자동으로 추가됩니다. 이는 [`docker run`에서 `--gpus=all`을 사용하는 것](https://docs.docker.com/reference/cli/docker/container/run/#gpus)과 비슷합니다.

이제 Buildx로 `gpubuilder`라는 컨테이너 빌더를 만듭니다.

```console
$ docker buildx create --name gpubuilder --driver-opt "image=moby/buildkit:buildx-stable-1-gpu" --bootstrap
#1 [internal] booting buildkit
#1 pulling image moby/buildkit:buildx-stable-1-gpu
#1 pulling image moby/buildkit:buildx-stable-1-gpu 1.0s done
#1 creating container buildx_buildkit_gpubuilder0
#1 creating container buildx_buildkit_gpubuilder0 8.8s done
#1 DONE 9.8s
gpubuilder
```

!!! note "Note"

    현재 BuildKit 릴리스 이미지는 NVIDIA 드라이버를 지원하지 않는 Alpine을 기반으로 하므로 특별히 제작한 BuildKit 이미지를 만들었습니다. 다음 이미지는 Ubuntu를 기반으로 하며, 빌드 중에 장치가 요청되면 컨테이너 빌더에 NVIDIA 클라이언트 라이브러리를 설치하고 GPU용 CDI 명세를 생성합니다.

이 빌더를 검사합니다.

```console
$ docker buildx inspect gpubuilder
Name:          gpubuilder
Driver:        docker-container
Last Activity: 2025-07-10 08:18:09 +0000 UTC

Nodes:
Name:                  gpubuilder0
Endpoint:              unix:///var/run/docker.sock
Driver Options:        image="moby/buildkit:buildx-stable-1-gpu"
Status:                running
BuildKit daemon flags: --allow-insecure-entitlement=network.host
BuildKit version:      v0.26.2
Platforms:             linux/amd64, linux/amd64/v2, linux/amd64/v3, linux/arm64, linux/riscv64, linux/ppc64le, linux/s390x, linux/386, linux/arm/v7, linux/arm/v6
Labels:
 org.mobyproject.buildkit.worker.executor:         oci
 org.mobyproject.buildkit.worker.hostname:         d6aa9cbe8462
 org.mobyproject.buildkit.worker.network:          host
 org.mobyproject.buildkit.worker.oci.process-mode: sandbox
 org.mobyproject.buildkit.worker.selinux.enabled:  false
 org.mobyproject.buildkit.worker.snapshotter:      overlayfs
Devices:
 Name:      nvidia.com/gpu
 On-Demand: true
GC Policy rule#0:
 All:            false
 Filters:        type==source.local,type==exec.cachemount,type==source.git.checkout
 Keep Duration:  48h0m0s
 Max Used Space: 488.3MiB
GC Policy rule#1:
 All:            false
 Keep Duration:  1440h0m0s
 Reserved Space: 9.313GiB
 Max Used Space: 93.13GiB
 Min Free Space: 188.1GiB
GC Policy rule#2:
 All:            false
 Reserved Space: 9.313GiB
 Max Used Space: 93.13GiB
 Min Free Space: 188.1GiB
GC Policy rule#3:
 All:            true
 Reserved Space: 9.313GiB
 Max Used Space: 93.13GiB
 Min Free Space: 188.1GiB
```

`nvidia.com/gpu` 벤더가 빌더의 장치로 감지된 것을 볼 수 있으며, 이는 드라이버가 감지되었다는 뜻입니다.

선택적으로 `nvidia-smi`를 사용해 컨테이너에서 NVIDIA GPU 장치를 사용할 수 있는지 확인할 수 있습니다.

```console
$ docker exec -it buildx_buildkit_gpubuilder0 nvidia-smi -L
GPU 0: Tesla T4 (UUID: GPU-6cf00fa7-59ac-16f2-3e83-d24ccdc56f84)
```

## GPU를 지원하는 빌드

GPU 장치를 사용하는 간단한 Dockerfile을 만듭니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu
RUN --device=nvidia.com/gpu nvidia-smi -L
```

이제 앞에서 만든 `gpubuilder` 빌더로 빌드를 실행합니다.

```console
$ docker buildx --builder gpubuilder build --progress=plain .
#0 building with "gpubuilder" instance using docker-container driver
...

#7 preparing device nvidia.com/gpu
#7 0.000 > apt-get update
...
#7 4.872 > apt-get install -y gpg
...
#7 10.16 Downloading NVIDIA GPG key
#7 10.21 > apt-get update
...
#7 12.15 > apt-get install -y --no-install-recommends nvidia-container-toolkit-base
...
#7 17.80 time="2025-04-15T08:58:16Z" level=info msg="Generated CDI spec with version 0.8.0"
#7 DONE 17.8s

#8 [2/2] RUN --device=nvidia.com/gpu nvidia-smi -L
#8 0.527 GPU 0: Tesla T4 (UUID: GPU-6cf00fa7-59ac-16f2-3e83-d24ccdc56f84)
#8 DONE 1.6s
```

`#7` 단계가 클라이언트 라이브러리와 GPU용 CDI 명세를 생성하는 툴킷을 설치해 `nvidia.com/gpu` 장치를 준비한다는 점을 알아차렸을 것입니다.

그런 다음 `nvidia-smi -L` 명령이 GPU 장치를 사용해 컨테이너에서 실행됩니다. 출력에는 GPU UUID가 표시됩니다.

다음 명령으로 컨테이너 빌더 안에 생성된 CDI 명세를 확인할 수 있습니다.

```console
$ docker exec -it buildx_buildkit_gpubuilder0 cat /etc/cdi/nvidia.yaml
```

여기서 사용한 EC2 인스턴스 [`g4dn.xlarge`](https://aws.amazon.com/ec2/instance-types/g4/)에서는 다음과 같습니다.

```yaml
cdiVersion: 0.6.0
containerEdits:
  deviceNodes:
  - path: /dev/nvidia-modeset
  - path: /dev/nvidia-uvm
  - path: /dev/nvidia-uvm-tools
  - path: /dev/nvidiactl
  env:
  - NVIDIA_VISIBLE_DEVICES=void
  hooks:
  - args:
    - nvidia-cdi-hook
    - create-symlinks
    - --link
    - ../libnvidia-allocator.so.1::/usr/lib/x86_64-linux-gnu/gbm/nvidia-drm_gbm.so
    hookName: createContainer
    path: /usr/bin/nvidia-cdi-hook
  - args:
    - nvidia-cdi-hook
    - create-symlinks
    - --link
    - libcuda.so.1::/usr/lib/x86_64-linux-gnu/libcuda.so
    hookName: createContainer
    path: /usr/bin/nvidia-cdi-hook
  - args:
    - nvidia-cdi-hook
    - enable-cuda-compat
    - --host-driver-version=570.133.20
    hookName: createContainer
    path: /usr/bin/nvidia-cdi-hook
  - args:
    - nvidia-cdi-hook
    - update-ldcache
    - --folder
    - /usr/lib/x86_64-linux-gnu
    hookName: createContainer
    path: /usr/bin/nvidia-cdi-hook
  mounts:
  - containerPath: /run/nvidia-persistenced/socket
    hostPath: /run/nvidia-persistenced/socket
    options:
    - ro
    - nosuid
    - nodev
    - bind
    - noexec
  - containerPath: /usr/bin/nvidia-cuda-mps-control
    hostPath: /usr/bin/nvidia-cuda-mps-control
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/bin/nvidia-cuda-mps-server
    hostPath: /usr/bin/nvidia-cuda-mps-server
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/bin/nvidia-debugdump
    hostPath: /usr/bin/nvidia-debugdump
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/bin/nvidia-persistenced
    hostPath: /usr/bin/nvidia-persistenced
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/bin/nvidia-smi
    hostPath: /usr/bin/nvidia-smi
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libcuda.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libcuda.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libcudadebugger.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libcudadebugger.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libnvidia-allocator.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libnvidia-allocator.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libnvidia-cfg.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libnvidia-cfg.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libnvidia-gpucomp.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libnvidia-gpucomp.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libnvidia-ml.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libnvidia-ml.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libnvidia-nscq.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libnvidia-nscq.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libnvidia-nvvm.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libnvidia-nvvm.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libnvidia-opencl.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libnvidia-opencl.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libnvidia-pkcs11-openssl3.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libnvidia-pkcs11-openssl3.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libnvidia-pkcs11.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libnvidia-pkcs11.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /usr/lib/x86_64-linux-gnu/libnvidia-ptxjitcompiler.so.570.133.20
    hostPath: /usr/lib/x86_64-linux-gnu/libnvidia-ptxjitcompiler.so.570.133.20
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /lib/firmware/nvidia/570.133.20/gsp_ga10x.bin
    hostPath: /lib/firmware/nvidia/570.133.20/gsp_ga10x.bin
    options:
    - ro
    - nosuid
    - nodev
    - bind
  - containerPath: /lib/firmware/nvidia/570.133.20/gsp_tu10x.bin
    hostPath: /lib/firmware/nvidia/570.133.20/gsp_tu10x.bin
    options:
    - ro
    - nosuid
    - nodev
    - bind
devices:
- containerEdits:
    deviceNodes:
    - path: /dev/nvidia0
  name: "0"
- containerEdits:
    deviceNodes:
    - path: /dev/nvidia0
  name: GPU-6cf00fa7-59ac-16f2-3e83-d24ccdc56f84
- containerEdits:
    deviceNodes:
    - path: /dev/nvidia0
  name: all
kind: nvidia.com/gpu
```

BuildKit과 CDI로 GPU 장치를 사용한 첫 빌드를 마친 것을 축하합니다.
