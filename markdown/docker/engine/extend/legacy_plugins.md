<!-- 원문: https://docs.docker.com/engine/extend/legacy_plugins/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Engine 플러그인 사용

이 문서에서는 Docker Engine에서 일반적으로 사용할 수 있는 Docker Engine 플러그인을 설명합니다. Docker가 관리하는 플러그인에 대한 정보는 [Docker Engine 플러그인 시스템](index.md)을 참고하세요.

!!! note "Note"

    레거시 플러그인은 Docker Engine의 관리형 플러그인 시스템으로 대체되었습니다. Docker로 설치하고 관리하는 플러그인에는 [`docker plugin install`](../../reference/cli/docker/plugin/install.md)과 [Docker Engine 플러그인 시스템](index.md)을 사용하세요. 이 페이지에 나열된 타사 플러그인은 과거 기록 참고용으로 제공되며, 보관 처리된 프로젝트는 그에 맞게 표시되어 있습니다.

타사 플러그인을 로드하여 Docker Engine의 기능을 확장할 수 있습니다. 이 페이지에서는 플러그인의 유형을 설명하고 Docker용 여러 볼륨 및 네트워크 플러그인에 대한 링크를 제공합니다.

## 플러그인 유형

플러그인은 Docker의 기능을 확장합니다. 플러그인에는 특정 유형이 있습니다. 예를 들어 [볼륨 플러그인](plugins_volume.md)을 사용하면 Docker 볼륨을 여러 Docker 호스트에 걸쳐 유지할 수 있고, [네트워크 플러그인](plugins_network.md)은 네트워크 연결 구성을 제공할 수 있습니다.

현재 Docker는 권한 부여, 볼륨, 네트워크 드라이버 플러그인을 지원합니다. 향후에는 추가 플러그인 유형을 지원할 예정입니다.

## 플러그인 설치

플러그인 문서의 안내를 따르세요.

## 플러그인 찾기

아래 절에서는 레거시 플러그인 모델을 사용하는 타사 플러그인의 개요를 제공합니다.

### 네트워크 플러그인

| 플러그인 | 설명 |
| :--------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Contiv Networking](https://github.com/contiv/netplugin) | 멀티 테넌트 마이크로서비스 배포를 위한 인프라 및 보안 정책을 제공하는 동시에, 컨테이너가 아닌 워크로드를 위한 물리적 네트워크와의 통합을 제공하는 오픈 소스 네트워크 플러그인입니다. Contiv Networking은 Docker 1.9 이상에서 사용할 수 있는 원격 드라이버 및 IPAM API를 구현합니다. |
| [Kuryr Network Plugin](https://github.com/openstack/kuryr) | OpenStack Kuryr 프로젝트의 일부로 개발된 네트워크 플러그인으로, OpenStack 네트워킹 서비스인 Neutron을 활용하여 Docker 네트워킹(libnetwork) 원격 드라이버 API를 구현합니다. IPAM 드라이버도 포함합니다. |
| [Kathará Network Plugin](https://github.com/KatharaFramework/NetworkPlugin) | 대화형 데모/수업을 보여 주거나, 샌드박스 환경에서 프로덕션 네트워크를 테스트하거나, 새로운 네트워크 프로토콜을 개발하기 위한 오픈 소스 컨테이너 기반 네트워크 에뮬레이션 시스템인 Kathará에서 사용하는 Docker 네트워크 플러그인입니다. |

### 볼륨 플러그인

| 플러그인 | 설명 |
|:---------------------------------------------------------------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [Azure File Storage plugin](https://github.com/Azure/azurefile-dockervolumedriver)(보관됨) | SMB 3.0 프로토콜을 사용하여 Microsoft [Azure File Storage](https://azure.microsoft.com/blog/azure-file-storage-now-generally-available/) 공유를 Docker 컨테이너에 볼륨으로 마운트할 수 있게 해 줍니다. [자세히 알아보기](https://azure.microsoft.com/blog/persistent-docker-volumes-with-azure-file-storage/). |
| [BeeGFS Volume Plugin](https://github.com/RedCoolBeans/docker-volume-beegfs) | BeeGFS 병렬 파일 시스템에 영구 볼륨을 생성하는 오픈 소스 볼륨 플러그인입니다. |
| [Blockbridge plugin](https://github.com/blockbridge/blockbridge-docker-volume) | 확장 가능한 컨테이너 기반 영구 스토리지 옵션에 대한 접근을 제공하는 볼륨 플러그인입니다. 단일 호스트 및 멀티 호스트 Docker 환경을 지원하며, 테넌트 격리, 자동 프로비저닝, 암호화, 안전한 삭제, 스냅샷, QoS 등의 기능을 제공합니다. |
| [Contiv Volume Plugin](https://github.com/contiv/volplugin) | 의도 기반 소비 방식의 멀티 테넌트 영구 분산 스토리지를 제공하는 오픈 소스 볼륨 플러그인입니다. Ceph와 NFS를 지원합니다. |
| [Convoy plugin](https://github.com/rancher/convoy)(보관됨) | device mapper와 NFS를 포함한 다양한 스토리지 백엔드용 볼륨 플러그인입니다. Go로 작성된 간단한 독립 실행 파일이며, 스냅샷, 백업, 복원과 같은 공급업체별 확장을 지원하는 프레임워크를 제공합니다. |
| [DigitalOcean Block Storage plugin](https://github.com/omallo/docker-volume-plugin-dostorage) | 지정된 블록 스토리지 볼륨을 DigitalOcean droplet에 자동으로 연결하고, 해당 droplet에서 실행 중인 Docker 컨테이너가 볼륨의 내용을 사용할 수 있게 하여 DigitalOcean의 [블록 스토리지 솔루션](https://www.digitalocean.com/products/storage/)을 Docker 생태계에 통합합니다. |
| [DRBD plugin](https://www.drbd.org/en/supported-projects/docker) | [DRBD](https://www.drbd.org)로 복제되는 고가용성 스토리지를 제공하는 볼륨 플러그인입니다. docker 볼륨에 기록된 데이터는 DRBD 노드 클러스터에 복제됩니다. |
| [Flocker plugin](https://github.com/ScatterHQ/flocker)(보관됨) | Docker용 멀티 호스트 이식 가능 볼륨을 제공하는 볼륨 플러그인으로, 데이터베이스와 기타 상태 저장 컨테이너를 실행하고 머신 클러스터 전체에서 이동할 수 있게 해 줍니다. |
| [Fuxi Volume Plugin](https://github.com/openstack-archive/fuxi)(보관됨) | OpenStack Kuryr 프로젝트의 일부로 개발된 볼륨 플러그인으로, OpenStack 블록 스토리지 서비스인 Cinder를 활용하여 Docker 볼륨 플러그인 API를 구현합니다. |
| [gce-docker plugin](https://github.com/mcuadros/gce-docker)(보관됨) | Google Compute [영구 디스크](https://cloud.google.com/compute/docs/disks/persistent-disks)를 연결, 포맷, 마운트할 수 있는 볼륨 플러그인입니다. |
| [GlusterFS plugin](https://github.com/calavera/docker-volume-glusterfs)(보관됨) | GlusterFS를 사용하여 Docker용 멀티 호스트 볼륨 관리를 제공하는 볼륨 플러그인입니다. |
| [Horcrux Volume Plugin](https://github.com/muthu-r/horcrux) | 데이터에 대한 온디맨드 방식의 버전 관리되는 접근을 가능하게 하는 볼륨 플러그인입니다. Horcrux는 Go로 작성된 오픈 소스 플러그인이며 SCP, [Minio](https://www.minio.io), Amazon S3를 지원합니다. |
| [HPE 3Par Volume Plugin](https://github.com/hpe-storage/python-hpedockerplugin/) | HPE 3Par 및 StoreVirtual iSCSI 스토리지 어레이를 지원하는 볼륨 플러그인입니다. |
| [IPFS Volume Plugin](https://github.com/vdemeester/docker-volume-ipfs)(보관됨) | [ipfs](https://ipfs.io/) 파일 시스템을 볼륨으로 사용할 수 있게 해 주는 오픈 소스 볼륨 플러그인입니다. |
| [Keywhiz plugin](https://github.com/calavera/docker-volume-keywhiz)(보관됨) | Keywhiz를 중앙 저장소로 사용하여 자격 증명 및 시크릿 관리를 제공하는 플러그인입니다. |
| [Linode Volume Plugin](https://github.com/linode/docker-volume-linode) | Linode 내에서 Linode Block Storage를 Docker 볼륨으로 관리하는 기능을 추가하는 플러그인입니다. |
| [Local Persist Plugin](https://github.com/CWSpear/local-persist) | 호스트의 어느 곳에나 마운트 지점을 지정할 수 있도록 하여 기본 `local` 드라이버의 기능을 확장하는 볼륨 플러그인입니다. 이를 통해 `docker volume rm`으로 볼륨을 제거하더라도 파일이 *항상 유지*됩니다. |
| [NetApp Plugin](https://github.com/NetApp/netappdvp)(nDVP) | NetApp 스토리지 포트폴리오를 Docker 생태계와 직접 통합하는 볼륨 플러그인입니다. nDVP 패키지는 스토리지 플랫폼에서 Docker 호스트로의 스토리지 리소스 프로비저닝 및 관리를 지원하며, 향후 추가 플랫폼을 더하기 위한 견고한 프레임워크를 갖추고 있습니다. |
| [Netshare plugin](https://github.com/ContainX/docker-volume-netshare) | NFS 3/4, AWS EFS, CIFS 파일 시스템용 볼륨 관리를 제공하는 볼륨 플러그인입니다. |
| [Nimble Storage Volume Plugin](https://scod.hpedev.io/docker_volume_plugins/hpe_nimble_storage/index.html) | Nimble Storage Unified Flash Fabric 어레이와 통합되는 볼륨 플러그인입니다. 이 플러그인은 어레이 볼륨 기능을 Docker 관리자에게 추상화하여 안전한 멀티 테넌트 볼륨과 복제본을 직접 프로비저닝할 수 있게 해 줍니다. |
| [OpenStorage Plugin](https://github.com/libopenstorage/openstorage) | 파일 및 블록 스토리지 솔루션용 볼륨 관리를 제공하는 클러스터 인식 볼륨 플러그인입니다. CoS, 암호화, 스냅샷과 같은 확장을 구현하기 위한 공급업체 중립적 사양을 구현합니다. FUSE, NFS, NBD, EBS 등에 기반한 예제 드라이버가 있습니다. |
| [Portworx Volume Plugin](https://github.com/portworx/px-dev) | 모든 서버를 스케일아웃 통합 컴퓨팅/스토리지 노드로 바꾸는 볼륨 플러그인으로, 모든 docker 스케줄러와 함께 작동하는 비공유(shared-nothing) 스토리지 백엔드를 사용하여 모든 노드에서 컨테이너 단위 스토리지와 고가용성 볼륨을 제공합니다. |
| [Quobyte Volume Plugin](https://github.com/quobyte/docker-volume) | 확장 가능하고 내결함성을 갖춘 범용 스토리지 플랫폼인 [Quobyte](https://www.quobyte.com/containers)의 데이터 센터 파일 시스템에 Docker를 연결하는 볼륨 플러그인입니다. |
| [REX-Ray plugin](https://github.com/emccode/rexray) | Go로 작성된 볼륨 플러그인으로, VirtualBox, EC2, Google Compute Engine, OpenStack, EMC를 비롯한 많은 플랫폼에 고급 스토리지 기능을 제공합니다. |
| [Virtuozzo Storage and Ploop plugin](https://github.com/virtuozzo/docker-volume-ploop) | Virtuozzo Storage 분산 클라우드 파일 시스템과 ploop 장치를 지원하는 볼륨 플러그인입니다. |
| [VMware vSphere Storage Plugin](https://github.com/vmware/docker-volume-vsphere) | vSphere용 Docker 볼륨 드라이버로, 고객이 vSphere 환경에서 Docker 컨테이너의 영구 스토리지 요구 사항을 해결할 수 있게 해 줍니다. |

### 권한 부여 플러그인

| 플러그인 | 설명 |
|:---------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [Casbin AuthZ Plugin](https://github.com/casbin/casbin-authz-plugin) | ACL, RBAC, ABAC와 같은 접근 제어 모델을 지원하는 [Casbin](https://github.com/casbin/casbin) 기반 권한 부여 플러그인입니다. 접근 제어 모델을 사용자 지정할 수 있습니다. 정책은 파일이나 DB에 저장할 수 있습니다. |
| [HBM plugin](https://github.com/kassisol/hbm) | 특정 매개변수가 있는 명령의 실행을 막는 권한 부여 플러그인입니다. |
| [Twistlock AuthZ Broker](https://github.com/twistlock/authz) | 호스트에서 직접 또는 컨테이너 안에서 실행되는 기본적인 확장 가능 권한 부여 플러그인입니다. 이 플러그인을 사용하면 권한 부여 중에 평가할 사용자 정책을 정의할 수 있습니다. Docker 데몬이 --tlsverify 플래그로 시작된 경우 기본 권한 부여가 제공됩니다(사용자 이름은 인증서의 일반 이름(common name)에서 추출됨). |

## 플러그인 문제 해결

플러그인을 로드한 후 Docker에 문제가 발생하면 플러그인 작성자에게 도움을 요청하세요. Docker 팀에서는 도움을 드리지 못할 수 있습니다.

## 플러그인 작성

Docker용 플러그인을 작성하거나 플러그인의 내부 작동 방식을 알아보는 데 관심이 있다면 [Docker 플러그인 레퍼런스](plugin_api.md)를 참고하세요.
