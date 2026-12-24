<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/gpu-passthrough/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# NVIDIA GPU 패스스루 활성화하기

!!! important "Important"

    GPU 패스스루는 실험적 기능입니다. `--gpu` 플래그, 드라이버 번들, 이 페이지의 설정 단계는 변경될 수 있습니다.

로컬 Docker Sandboxes의 GPU 패스스루는 물리적 NVIDIA GPU에서 워크로드를 실행합니다.

Docker 샌드박스의 GPU 패스스루는 PCI 장치를 가상 머신에 직접 할당하는 Linux 기능인 [VFIO](https://www.kernel.org/doc/html/latest/driver-api/vfio.html)를 통해 작동합니다. GPU는 호스트의 드라이버 대신 VFIO에 바인딩되고, 샌드박스에서 실행되는 워크로드가 하드웨어를 직접 구동합니다.

## 요구 사항

VFIO 기반 GPU 패스스루는 NVIDIA GPU가 있는 `x86_64` Linux 호스트(Arm 제외)에서만 지원되며, 다른 곳에서 사용하지 않는 GPU가 필요합니다. 즉, GPU가 있는 헤드리스 호스트나 추가 GPU가 필요합니다.

또한 호스트의 BIOS에서 IOMMU가 켜져 있어야 하고 `iommufd` 및 `vfio_pci` 커널 모듈이 로드되어 있어야 합니다.

```console
sudo modprobe -a iommufd vfio_pci
```

샌드박스가 GPU를 구동하려면 다음이 필요합니다.

- Docker Sandboxes 게스트 커널용으로 빌드된 `nvidia` 및 `nvidia-uvm` 커널 모듈
- NVIDIA 사용자 공간 드라이버 라이브러리와 펌웨어

Docker Sandboxes는 EROFS 이미지로 패키징된 이러한 의존성을 `/usr/libexec/nerdbox-nvidia-bundle.erofs`에서 찾습니다. 이 번들은 Docker Sandboxes에 포함되어 있지 않습니다. 빌드하려면 [번들 빌드하기](#build-the-bundle)를 참고하세요.

## 기능 켜기

실험적 기능과 GPU 기능 플래그를 켜기 전까지 `--gpu` 플래그는 숨겨져 있습니다.

```console
sbx settings set platform.allowExperimentalFeatures true
sbx settings set feature.sandbox-gpu true
```

## 번들 빌드하기

번들을 빌드하는 데 필요한 모든 구성 요소가 담긴 zip 아카이브가 각 Docker Sandboxes 릴리스와 함께 `nerdbox-nvidia-modules-x86_64.zip`으로 게시됩니다. 아카이브에는 커널 모듈(`nvidia.ko` 및 `nvidia-uvm.ko`), 모듈을 빌드할 때 기준으로 삼은 드라이버 버전(`VERSION`), 빌드 스크립트가 들어 있습니다.

빌드 스크립트는 `linux/amd64` 컨테이너를 실행하여 일치하는 NVIDIA 드라이버를 다운로드하고, 번들을 조립하여 `/usr/libexec/nerdbox-nvidia-bundle.erofs`에 설치합니다. 이 경로에 쓰려면 root 권한이 필요하므로 다음 명령에서 `sudo`를 사용합니다.

전제 조건은 다음과 같습니다.

- `download.nvidia.com`에 대한 네트워크 액세스
- Docker

아카이브를 다운로드하여 압축을 푼 다음, 압축을 푼 디렉터리에서 스크립트를 실행합니다.

```console
curl -fSLO https://github.com/docker/sbx-releases/releases/latest/download/nerdbox-nvidia-modules-x86_64.zip
unzip nerdbox-nvidia-modules-x86_64.zip -d nvidia-modules
cd nvidia-modules
sudo ./prepare-nvidia-bundle.sh
```

스크립트가 출력 경로에 쓸 수 없으면 번들을 현재 디렉터리에 남겨 두고 작업을 마무리하는 `install` 명령을 출력합니다.

두 개의 환경 변수로 스크립트의 기본 동작을 재정의할 수 있습니다.

| 변수                    | 기본값                                     | 용도                                                                          |
| ----------------------- | ------------------------------------------ | ----------------------------------------------------------------------------- |
| `OUTPUT`                | `/usr/libexec/nerdbox-nvidia-bundle.erofs` | 완성된 번들을 쓰는 위치.                                                      |
| `ACCEPT_NVIDIA_LICENSE` | 없음                                       | 스크립트나 CI에서 NVIDIA 라이선스에 비대화형으로 동의하려면 `1`로 설정.       |

예를 들어 다음 명령은 완성된 번들을 `/mnt/some-place/nerdbox-nvidia-bundle.erofs`에 씁니다.

```console
OUTPUT=/mnt/some-place/nerdbox-nvidia-bundle.erofs ./prepare-nvidia-bundle.sh
```

## 번들 설치하기

GPU 샌드박스를 실행하는 `x86_64` Linux 호스트에서 스크립트를 실행했고 `OUTPUT`을 재정의하지 않았다면 번들이 이미 제자리에 있습니다. 다른 곳에서 빌드했다면 생성된 `nerdbox-nvidia-bundle.erofs` 파일을 해당 호스트의 `/usr/libexec` 디렉터리에 복사하세요.

## GPU로 샌드박스 실행하기

GPU 패스스루로 샌드박스를 실행하려면 `--gpu` 플래그를 전달합니다.

```console
sbx create --gpu claude .
```

`sbx run` 명령에도 같은 플래그를 사용할 수 있습니다.

```console
sbx run --gpu claude
```

이 플래그는 샌드박스가 생성될 때 적용됩니다. 기존 샌드박스에 다시 연결할 때 전달하면 아무 효과가 없습니다.

!!! important "Important"

    각 Docker Sandboxes 릴리스는 특정 게스트 커널을 사용합니다. 번들의 NVIDIA 커널 모듈은 해당 커널과 일치해야 합니다. Docker Sandboxes를 업그레이드한 후에는 새 릴리스의 `nerdbox-nvidia-modules-x86_64.zip` 아카이브를 다운로드하고 스크립트를 다시 실행하여 번들을 다시 빌드하세요.

## 문제 해결

### 스크립트가 `... not found in the driver download`를 보고하는 경우

압축을 푼 드라이버에 예상한 라이브러리나 펌웨어 파일이 없었습니다. 다운로드가 완료되었는지 확인하세요. 사용 중인 드라이버 버전에서 라이브러리 이름이 다르면 스크립트의 `DRIVER_LIB_FAMILIES`를 조정하세요.

### Docker Sandboxes 업그레이드 후 GPU 워크로드가 실패하는 경우

게스트 커널이나 고정된 드라이버 버전이 변경되었을 가능성이 큽니다. 새 릴리스의 아카이브를 다운로드하고, 스크립트를 다시 실행하고, 번들을 다시 설치하세요.
