<!-- 원문: https://docs.docker.com/engine/storage/drivers/zfs-driver/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ZFS 스토리지 드라이버

ZFS는 볼륨 관리, 스냅숏, 체크섬, 압축과 중복 제거, 복제 등 여러 고급 스토리지 기술을 지원하는 차세대 파일 시스템입니다.

ZFS는 Sun Microsystems(현재 Oracle Corporation)가 만들었으며 CDDL 라이선스로 오픈 소스화되었습니다. CDDL과 GPL 사이의 라이선스 비호환성 때문에 ZFS는 메인라인 Linux 커널의 일부로 제공될 수 없습니다. 그러나 ZFS On Linux(ZoL) 프로젝트는 별도로 설치할 수 있는 트리 외부(out-of-tree) 커널 모듈과 사용자 공간 도구를 제공합니다.

ZFS on Linux(ZoL) 포트는 건전하며 성숙해 가고 있습니다. 그러나 현시점에서는 ZFS on Linux에 상당한 경험이 없다면 프로덕션에서 `zfs` Docker 스토리지 드라이버를 사용하는 것을 권장하지 않습니다.

!!! note "Note"

    Linux 플랫폼에는 ZFS의 FUSE 구현도 있습니다. 이 구현은 권장하지 않습니다. 네이티브 ZFS 드라이버(ZoL)가 더 많이 테스트되었고, 성능이 더 좋으며, 더 널리 사용됩니다. 이 문서의 나머지 부분에서는 네이티브 ZoL 포트를 다룹니다.

## 사전 요구 사항

- ZFS에는 하나 이상의 전용 블록 장치가 필요하며, SSD(Solid-state drives)가 좋습니다.
- `/var/lib/docker/` 디렉터리는 ZFS로 포맷된 파일 시스템에 마운트되어 있어야 합니다.
- 스토리지 드라이버를 변경하면 이미 만든 컨테이너에 로컬 시스템에서 접근할 수 없게 됩니다. 나중에 다시 만들 필요가 없도록 `docker save`를 사용해 컨테이너를 저장하고 기존 이미지를 Docker Hub나 비공개 저장소로 푸시하세요.

!!! note "Note"

    `dockerd`와 `containerd`가 서로 다른 마운트 네임스페이스에 있으므로 `MountFlags=slave`를 사용할 필요가 없습니다.

## `zfs` 스토리지 드라이버로 Docker 구성하기

1. Docker를 중지합니다.

2. `/var/lib/docker/`의 내용을 `/var/lib/docker.bk`로 복사하고 `/var/lib/docker/`의 내용을 제거합니다.

    ```console
    $ sudo cp -au /var/lib/docker /var/lib/docker.bk

    $ sudo rm -rf /var/lib/docker/*
    ```

3. 전용 블록 장치에 새 `zpool`을 만들고 `/var/lib/docker/`에 마운트합니다. 이 작업은 데이터를 파괴하므로 올바른 장치를 지정했는지 확인하세요. 이 예에서는 풀에 장치 두 개를 추가합니다.

    ```console
    $ sudo zpool create -f zpool-docker -m /var/lib/docker /dev/xvdf /dev/xvdg
    ```

    이 명령은 `zpool`을 만들고 이름을 `zpool-docker`로 지정합니다. 이름은 표시 목적으로만 사용되며 다른 이름을 사용할 수 있습니다. `zfs list`를 사용해 풀이 올바르게 만들어지고 마운트되었는지 확인합니다.

    ```console
    $ sudo zfs list

    NAME           USED  AVAIL  REFER  MOUNTPOINT
    zpool-docker    55K  96.4G    19K  /var/lib/docker
    ```

4. `zfs`를 사용하도록 Docker를 구성합니다. `/etc/docker/daemon.json`을 편집하고 `storage-driver`를 `zfs`로 설정합니다. 이전에 파일이 비어 있었다면 이제 다음과 같아야 합니다.

    ```json
    {
      "storage-driver": "zfs"
    }
    ```

    파일을 저장하고 닫습니다.

5. Docker를 시작합니다. `docker info`를 사용해 스토리지 드라이버가 `zfs`인지 확인합니다.

    ```console
    $ sudo docker info
      Containers: 0
       Running: 0
       Paused: 0
       Stopped: 0
      Images: 0
      Server Version: 17.03.1-ce
      Storage Driver: zfs
       Zpool: zpool-docker
       Zpool Health: ONLINE
       Parent Dataset: zpool-docker
       Space Used By Parent: 249856
       Space Available: 103498395648
       Parent Quota: no
       Compression: off
    <...>
    ```

## `zfs` 관리하기

### 실행 중인 장치의 용량 늘리기

`zpool`의 크기를 늘리려면 Docker 호스트에 전용 블록 장치를 추가한 다음 `zpool add` 명령을 사용해 `zpool`에 추가해야 합니다.

```console
$ sudo zpool add zpool-docker /dev/xvdh
```

### 컨테이너의 쓰기 가능한 스토리지 할당량 제한하기

이미지/데이터 세트별로 할당량을 구현하려면 `size` 스토리지 옵션을 설정해 단일 컨테이너가 쓰기 가능한 레이어에 사용할 수 있는 공간의 양을 제한할 수 있습니다.

`/etc/docker/daemon.json`을 편집하고 다음을 추가합니다.

```json
{
  "storage-driver": "zfs",
  "storage-opts": ["size=256M"]
}
```

각 스토리지 드라이버의 모든 스토리지 옵션은 [데몬 레퍼런스 문서](https://docs.docker.com/reference/cli/dockerd/#daemon-storage-driver)를 참고하세요.

파일을 저장하고 닫은 다음 Docker를 다시 시작합니다.

## `zfs` 스토리지 드라이버의 동작 방식

ZFS는 다음 객체를 사용합니다.

- **파일 시스템(filesystems)**: 씬 프로비저닝되며, 필요할 때 `zpool`에서 공간이 할당됩니다.
- **스냅숏(snapshots)**: 공간 효율적인 읽기 전용의 특정 시점 파일 시스템 사본입니다.
- **클론(clones)**: 스냅숏의 읽기-쓰기 사본입니다. 이전 레이어와의 차이점을 저장하는 데 사용됩니다.

클론을 만드는 과정은 다음과 같습니다.

![ZFS 스냅숏과 클론](../../../../../docker/engine/storage/drivers/images/zfs_clones.webp)

1. 파일 시스템에서 읽기 전용 스냅숏을 만듭니다.
2. 스냅숏에서 쓰기 가능한 클론을 만듭니다. 여기에는 부모 레이어와의 차이점이 들어 있습니다.

파일 시스템, 스냅숏, 클론은 모두 기본 `zpool`에서 공간을 할당받습니다.

### 디스크의 이미지와 컨테이너 레이어

실행 중인 각 컨테이너의 통합 파일 시스템은 `/var/lib/docker/zfs/graph/`의 마운트 지점에 마운트됩니다. 통합 파일 시스템이 구성되는 방식에 대한 설명은 계속 읽어 보세요.

### 이미지 레이어링과 공유

이미지의 베이스 레이어는 ZFS 파일 시스템입니다. 각 자식 레이어는 그 아래 레이어의 ZFS 스냅숏을 기반으로 하는 ZFS 클론입니다. 컨테이너는 컨테이너를 만든 이미지의 최상위 레이어의 ZFS 스냅숏을 기반으로 하는 ZFS 클론입니다.

아래 다이어그램은 2개 레이어로 된 이미지를 기반으로 실행 중인 컨테이너에서 이것이 어떻게 구성되는지 보여 줍니다.

![Docker 컨테이너용 ZFS 풀](../../../../../docker/engine/storage/drivers/images/zfs_zpool.webp)

컨테이너를 시작하면 다음 단계가 순서대로 진행됩니다.

1. 이미지의 베이스 레이어는 Docker 호스트에 ZFS 파일 시스템으로 존재합니다.

2. 추가 이미지 레이어는 바로 아래 이미지 레이어를 호스팅하는 데이터 세트의 클론입니다.

    다이어그램에서 "Layer 1"은 베이스 레이어의 ZFS 스냅숏을 만든 다음 그 스냅숏에서 클론을 만들어 추가됩니다. 클론은 쓰기 가능하며 필요할 때 zpool의 공간을 소비합니다. 스냅숏은 읽기 전용이므로 베이스 레이어를 변경할 수 없는 객체로 유지합니다.

3. 컨테이너가 실행되면 이미지 위에 쓰기 가능한 레이어가 추가됩니다.

    다이어그램에서 컨테이너의 읽기-쓰기 레이어는 이미지의 최상위 레이어(Layer 1)의 스냅숏을 만들고 그 스냅숏에서 클론을 만들어 생성됩니다.

4. 컨테이너가 쓰기 가능한 레이어의 내용을 수정하면 변경된 블록에 공간이 할당됩니다. 기본적으로 이 블록은 128k입니다.

## `zfs`에서 컨테이너의 읽기와 쓰기가 동작하는 방식

### 파일 읽기

각 컨테이너의 쓰기 가능한 레이어는 ZFS 클론이며, 클론을 만든 데이터 세트(부모 레이어의 스냅숏)와 모든 데이터를 공유합니다. 읽는 데이터가 깊은 레이어에 있더라도 읽기 작업은 빠릅니다. 다음 다이어그램은 블록 공유가 동작하는 방식을 보여 줍니다.

![ZFS 블록 공유](../../../../../docker/engine/storage/drivers/images/zpool_blocks.webp)

### 파일 쓰기

**새 파일 쓰기**: 기본 `zpool`에서 필요할 때 공간을 할당하고 블록을 컨테이너의 쓰기 가능한 레이어에 직접 씁니다.

**기존 파일 수정**: 변경된 블록에만 공간을 할당하고, 쓰기 시 복사(CoW) 전략을 사용해 그 블록을 컨테이너의 쓰기 가능한 레이어에 씁니다. 이는 레이어의 크기를 최소화하고 쓰기 성능을 높입니다.

**파일이나 디렉터리 삭제**:

- 하위 레이어에 있는 파일이나 디렉터리를 삭제하면 ZFS 드라이버는 컨테이너의 쓰기 가능한 레이어에서 그 파일이나 디렉터리의 존재를 가립니다. 파일이나 디렉터리는 하위의 읽기 전용 레이어에 여전히 존재합니다.
- 컨테이너의 쓰기 가능한 레이어 안에서 파일이나 디렉터리를 만든 다음 삭제하면 `zpool`이 블록을 회수합니다.

## ZFS와 Docker 성능

`zfs` 스토리지 드라이버를 사용하는 Docker의 성능에 영향을 주는 요인이 몇 가지 있습니다.

- **메모리**: 메모리는 ZFS 성능에 큰 영향을 줍니다. ZFS는 원래 메모리가 많은 대규모 엔터프라이즈급 서버용으로 설계되었습니다.

- **ZFS 기능**: ZFS에는 중복 제거 기능이 있습니다. 이 기능을 사용하면 디스크 공간을 절약할 수 있지만 메모리를 많이 사용합니다. SAN, NAS 또는 다른 하드웨어 RAID 기술을 사용하는 경우가 아니라면 Docker와 함께 사용하는 `zpool`에서는 이 기능을 비활성화하는 것이 좋습니다.

- **ZFS 캐싱**: ZFS는 ARC(adaptive replacement cache)라는 메모리 구조에 디스크 블록을 캐시합니다. ZFS의 *Single Copy ARC* 기능을 사용하면 블록의 단일 캐시 사본을 여러 클론이 공유할 수 있습니다. 이 기능으로 실행 중인 여러 컨테이너가 캐시된 블록의 단일 사본을 공유할 수 있습니다. 이 기능 덕분에 ZFS는 PaaS와 다른 고밀도 사용 사례에 좋은 선택입니다.

- **단편화**: 단편화는 ZFS 같은 쓰기 시 복사 파일 시스템의 자연스러운 부산물입니다. ZFS는 128k의 작은 블록 크기를 사용해 이를 완화합니다. ZFS 인텐트 로그(ZIL)와 쓰기 병합(지연 쓰기)도 단편화를 줄이는 데 도움이 됩니다. `zpool status`를 사용해 단편화를 모니터링할 수 있습니다. 그러나 파일 시스템을 다시 포맷하고 복원하지 않고서는 ZFS의 단편화를 제거할 방법이 없습니다.

- **Linux용 네이티브 ZFS 드라이버 사용하기**: ZFS FUSE 구현은 성능이 좋지 않으므로 권장하지 않습니다.

### 성능 모범 사례

- **빠른 스토리지 사용하기**: SSD(Solid-state drives)는 회전식 디스크보다 읽기와 쓰기가 빠릅니다.

- **쓰기 작업이 많은 워크로드에는 볼륨 사용하기**: 볼륨은 쓰기 작업이 많은 워크로드에서 가장 좋고 예측 가능한 성능을 제공합니다. 스토리지 드라이버를 우회하므로 씬 프로비저닝과 쓰기 시 복사로 인한 잠재적 오버헤드가 발생하지 않기 때문입니다. 볼륨에는 컨테이너 사이에서 데이터를 공유할 수 있고, 볼륨을 사용하는 실행 중인 컨테이너가 없어도 데이터가 유지되는 등 다른 장점도 있습니다.
