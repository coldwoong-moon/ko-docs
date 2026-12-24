<!-- 원문: https://docs.docker.com/desktop/setup/vm-vdi/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# VM 또는 VDI 환경에서 Windows용 Docker Desktop 실행하기

Docker는 Mac, Linux, Windows에서 Docker Desktop을 네이티브로 실행할 것을 권장합니다. 하지만 가상 데스크톱이 올바르게 구성되어 있다면 가상 데스크톱 안에서 Windows용 Docker Desktop을 실행할 수 있습니다.

가상 데스크톱 환경에서 Docker Desktop을 실행하려면, 중첩 가상화 지원 여부에 따라 두 가지 옵션이 있습니다.

- 환경이 중첩 가상화를 지원한다면 기본 로컬 Linux VM으로 Docker Desktop을 실행할 수
    있습니다.
- 중첩 가상화가 지원되지 않는다면 Docker Offload를 구독하여 사용하는 것이 좋습니다.

## Docker Offload 사용하기

[Docker Offload](../../offload/index.md)를 사용하면 컨테이너 워크로드를 고성능의 완전 호스팅 클라우드 환경으로 오프로드하여 매끄러운 하이브리드 경험을 누릴 수 있습니다.

Docker Offload는 중첩 가상화가 지원되지 않는 가상 데스크톱 환경에서 유용합니다. 이러한 환경에서 Docker Desktop은 Docker Offload를 사용하여 로컬 가상화에 의존하지 않고도 컨테이너를 빌드하고 실행할 수 있게 합니다.

Docker Offload는 Docker Desktop 클라이언트를 Docker Engine에서 분리하여 Docker CLI와 Docker Desktop Dashboard가 클라우드 기반 리소스와 마치 로컬 리소스처럼 상호 작용할 수 있게 합니다. 컨테이너를 실행하면 Docker는 SSH 터널을 통해 Docker Desktop에 연결된 안전하고 격리된 임시 클라우드 환경을 프로비저닝합니다. 원격으로 실행되지만 바인드 마운트와 포트 포워딩 같은 기능이 계속 매끄럽게 작동하여 로컬과 같은 경험을 제공합니다.

자세한 내용은 [Docker Offload 제품 페이지](https://www.docker.com/products/docker-offload/)와 [Docker Offload 문서](../../offload/index.md)를 참고하세요.

## 중첩 가상화를 사용할 때의 가상 데스크톱 지원

!!! note "Note"

    가상 데스크톱에서 Docker Desktop을 실행하는 것에 대한 지원은 Docker Business 고객만 이용할 수 있습니다.

중첩 가상화가 올바르게 활성화되어 있다면, Docker 지원에는 VM 안에서 Docker Desktop을 설치하고 실행하는 것이 포함됩니다.

| 플랫폼 | 지원 상태 |
| :--- | :--- |
| VMware ESXi | 지원됨. Docker가 테스트했습니다. |
| Azure VM | 지원됨. Docker가 테스트했습니다. |
| Nutanix 기반 VDI | 기반 Windows 환경이 WSL 2 또는 Windows 컨테이너 모드를 지원하는 경우 지원됨. |
| 기타 모든 하이퍼바이저 | 지원되지 않음. |

Docker Desktop 지원에 대한 자세한 내용은 [지원 받기](../../support/index.md)를 참고하세요.

### 영구 환경과 비영구 환경

어떤 플랫폼을 사용하든 Docker Desktop 지원 여부는 가상 데스크톱이 세션 간에 유지되는지에 따라 달라집니다.

- 영구 VDI 환경: 지원됨. 세션이 바뀌어도 같은 가상 데스크톱 인스턴스를 받으므로 설치된 소프트웨어와 구성이 유지됩니다.
- 비영구 VDI 환경: 지원되지 않음. Docker Desktop은 세션 사이에 OS가 재설정되어 매번 재설치하거나 다시 구성해야 하는 환경을 지원하지 않습니다.

Docker가 제어할 수 없는 문제와 간헐적 장애를 해결하려면 하이퍼바이저 공급업체에 문의해야 합니다. 하이퍼바이저 공급업체마다 제공하는 지원 수준이 다릅니다. 예를 들어 Microsoft는 일부 버전 제약이 있지만 온프레미스와 Azure 모두에서 중첩 Hyper-V 실행을 지원합니다. VMware ESXi의 경우에는 그렇지 않을 수 있습니다.

Docker는 VM 또는 VDI 환경의 같은 머신에서 여러 Docker Desktop 인스턴스를 실행하는 것을 지원하지 않습니다.

!!! tip "Tip"

    Citrix VDI 안에서 Docker Desktop을 실행한다면, Citrix는 VMware, Hyper-V, Citrix Hypervisor/XenServer 등 다양한 기반 하이퍼바이저와 함께 사용할 수 있다는 점에 유의하세요. Docker Desktop은 중첩 가상화가 필요하지만 Citrix Hypervisor/XenServer는 이를 지원하지 않습니다.

    어떤 하이퍼바이저가 사용되고 있는지, 그리고 중첩 가상화가 활성화되어 있는지 Citrix 관리자나 VDI 인프라 팀에 확인하세요.

## 중첩 가상화 켜기

Docker Offload를 사용하지 않을 가상 머신에 Docker Desktop을 설치하기 전에 중첩 가상화를 켜야 합니다.

### VMware ESXi에서 중첩 가상화 켜기

vSphere VM 안에서 Hyper-V와 같은 다른 하이퍼바이저를 중첩 가상화하는 것은 [지원되는 시나리오가 아닙니다](https://kb.vmware.com/s/article/2009916). 하지만 VMware ESXi VM에서 Hyper-V VM을 실행하는 것은 기술적으로 가능하며, 버전에 따라 ESXi는 하드웨어 지원 가상화를 지원되는 기능으로 포함합니다. 내부 테스트에는 4코어 CPU 1개와 12GB 메모리를 갖춘 VM을 사용했습니다.

게스트 OS에 하드웨어 지원 가상화를 제공하는 단계는 [VMware 문서를 참고하세요](https://techdocs.broadcom.com/us/en/vmware-cis/vsphere/vsphere/8-0/vsphere-virtual-machine-administration/configuring-virtual-machine-hardwarevsphere-vm-admin/configure-virtual-machine-cpu-resourcesvsphere-vm-admin.html#GUID-58028e27-5353-4bc0-9808-4ff3ca399e49-en_GUID-2A98801C-68E8-47AF-99ED-00C63E4857F6__GUID-CF3C6412-1260-4EE2-9997-4019A1D136FD).

### Azure Virtual Machine에서 중첩 가상화 켜기

Microsoft는 Azure VM 안에서 Hyper-V를 실행하기 위한 중첩 가상화를 지원합니다.

Azure 가상 머신의 경우 [선택한 VM 크기가 중첩 가상화를 지원하는지 확인하세요](https://docs.microsoft.com/en-us/azure/virtual-machines/sizes). Microsoft는 [Azure VM 크기에 대한 유용한 목록](https://docs.microsoft.com/en-us/azure/virtual-machines/acu)을 제공하며 현재 중첩 가상화를 지원하는 크기를 강조 표시합니다. 내부 테스트에는 D4s_v5 머신을 사용했습니다. Docker Desktop의 최적 성능을 위해 이 사양 이상을 사용하세요.

## Nutanix 기반 VDI의 Docker Desktop 지원

Windows 컨테이너 모드를 사용한다면 Nutanix 환경이 Hyper-V 또는 대체 Windows 컨테이너 백엔드를 지원하는지 확인하세요.

다른 가상 데스크톱과 마찬가지로 영구 환경만 지원됩니다. [영구 환경과 비영구 환경](#persistent-and-non-persistent-environments)을 참고하세요.

WSL 2 관련 문제는 Nutanix 지원팀에 문의하세요. Docker Desktop 관련 문제는 Docker 지원팀에 문의하세요.
