<!-- 원문: https://docs.docker.com/engine/storage/drivers/device-mapper-driver/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Device Mapper 스토리지 드라이버(사용 중단)

> **사용 중단**
>
> Device Mapper 드라이버는 [사용 중단](https://docs.docker.com/engine/deprecated/#device-mapper-storage-driver)되었으며 Docker Engine v25.0에서 제거되었습니다. Device Mapper를 사용하고 있다면 Docker Engine v25.0으로 업그레이드하기 전에 지원되는 스토리지 드라이버로 마이그레이션해야 합니다. 지원되는 스토리지 드라이버는 [Docker 스토리지 드라이버](select-storage-driver.md) 페이지를 읽어 보세요.

Device Mapper는 Linux의 여러 고급 볼륨 관리 기술을 뒷받침하는 커널 기반 프레임워크입니다. Docker의 `devicemapper` 스토리지 드라이버는 이 프레임워크의 씬 프로비저닝과 스냅숏 기능을 활용해 이미지와 컨테이너를 관리합니다. 이 문서에서는 Device Mapper 스토리지 드라이버를 `devicemapper`로, 커널 프레임워크를 *Device Mapper*로 지칭합니다.

지원되는 시스템에서는 `devicemapper` 지원이 Linux 커널에 포함되어 있습니다. 그러나 Docker에서 사용하려면 특정한 구성이 필요합니다.

`devicemapper` 드라이버는 Docker 전용 블록 장치를 사용하며 파일 수준이 아니라 블록 수준에서 동작합니다. 이런 장치는 Docker 호스트에 물리 스토리지를 추가해 확장할 수 있으며, 운영 체제(OS) 수준에서 파일 시스템을 사용하는 것보다 성능이 좋습니다.

## 사전 요구 사항

- `devicemapper`는 CentOS, Fedora, SLES 15, Ubuntu, Debian, RHEL에서 실행되는 Docker Engine - Community에서 지원됩니다.
- `devicemapper`를 사용하려면 `lvm2`와 `device-mapper-persistent-data` 패키지를 설치해야 합니다.
- 스토리지 드라이버를 변경하면 이미 만든 컨테이너에 로컬 시스템에서 접근할 수 없게 됩니다. 나중에 다시 만들 필요가 없도록 `docker save`를 사용해 컨테이너를 저장하고 기존 이미지를 Docker Hub나 비공개 저장소로 푸시하세요.

## `devicemapper` 스토리지 드라이버로 Docker 구성하기

이 절차를 따르기 전에 먼저 모든 [사전 요구 사항](#prerequisites)을 충족해야 합니다.

### 테스트용으로 `loop-lvm` 모드 구성하기

이 구성은 테스트에만 적합합니다. `loop-lvm` 모드는 로컬 디스크의 파일을 실제 물리 디스크나 블록 장치인 것처럼 읽고 쓸 수 있게 하는 '루프백' 메커니즘을 활용합니다. 그러나 루프백 메커니즘이 추가되고 OS 파일 시스템 계층과 상호 작용하므로 IO 작업이 느리고 자원을 많이 소모할 수 있습니다. 루프백 장치를 사용하면 경쟁 조건이 발생할 수도 있습니다. 그러나 `loop-lvm` 모드를 설정하면 `direct-lvm` 모드를 활성화하는 데 필요한 더 복잡한 설정을 시도하기 전에 기본적인 문제(누락된 사용자 공간 패키지, 커널 드라이버 등)를 파악하는 데 도움이 될 수 있습니다. 따라서 `loop-lvm` 모드는 `direct-lvm`을 구성하기 전에 기초적인 테스트를 수행하는 데만 사용해야 합니다.

프로덕션 시스템의 경우 [프로덕션용 direct-lvm 모드 구성하기](#configure-direct-lvm-mode-for-production)를 참고하세요.

1. Docker를 중지합니다.

    ```console
    $ sudo systemctl stop docker
    ```

2. `/etc/docker/daemon.json`을 편집합니다. 아직 없으면 만듭니다. 파일이 비어 있었다고 가정하고 다음 내용을 추가합니다.

    ```json
    {
      "storage-driver": "devicemapper"
    }
    ```

    각 스토리지 드라이버의 모든 스토리지 옵션은 [데몬 레퍼런스 문서](https://docs.docker.com/reference/cli/dockerd/#options-per-storage-driver)를 참고하세요.

    `daemon.json` 파일에 형식이 잘못된 JSON이 있으면 Docker가 시작되지 않습니다.

3. Docker를 시작합니다.

    ```console
    $ sudo systemctl start docker
    ```

4. 데몬이 `devicemapper` 스토리지 드라이버를 사용하고 있는지 확인합니다. `docker info` 명령을 사용하고 `Storage Driver`를 찾습니다.

    ```console
    $ docker info

      Containers: 0
        Running: 0
        Paused: 0
        Stopped: 0
      Images: 0
      Server Version: 17.03.1-ce
      Storage Driver: devicemapper
      Pool Name: docker-202:1-8413957-pool
      Pool Blocksize: 65.54 kB
      Base Device Size: 10.74 GB
      Backing Filesystem: xfs
      Data file: /dev/loop0
      Metadata file: /dev/loop1
      Data Space Used: 11.8 MB
      Data Space Total: 107.4 GB
      Data Space Available: 7.44 GB
      Metadata Space Used: 581.6 KB
      Metadata Space Total: 2.147 GB
      Metadata Space Available: 2.147 GB
      Thin Pool Minimum Free Space: 10.74 GB
      Udev Sync Supported: true
      Deferred Removal Enabled: false
      Deferred Deletion Enabled: false
      Deferred Deleted Device Count: 0
      Data loop file: /var/lib/docker/devicemapper/data
      Metadata loop file: /var/lib/docker/devicemapper/metadata
      Library Version: 1.02.135-RHEL7 (2016-11-16)
    <...>
    ```

    이 호스트는 프로덕션 시스템에서 지원되지 **않는** `loop-lvm` 모드로 실행되고 있습니다. 이는 `Data loop file`과 `Metadata loop file`이 `/var/lib/docker/devicemapper` 아래의 파일에 있다는 사실로 알 수 있습니다. 이 파일은 루프백으로 마운트된 희소 파일입니다. 프로덕션 시스템의 경우 [프로덕션용 direct-lvm 모드 구성하기](#configure-direct-lvm-mode-for-production)를 참고하세요.

### 프로덕션용 direct-lvm 모드 구성하기

`devicemapper` 스토리지 드라이버를 사용하는 프로덕션 호스트는 `direct-lvm` 모드를 사용해야 합니다. 이 모드는 블록 장치를 사용해 씬 풀을 만듭니다. 루프백 장치를 사용하는 것보다 빠르고, 시스템 자원을 더 효율적으로 사용하며, 필요에 따라 블록 장치를 확장할 수 있습니다. 다만 `loop-lvm` 모드보다 더 많은 설정이 필요합니다.

[사전 요구 사항](#prerequisites)을 충족한 다음 아래 단계에 따라 `devicemapper` 스토리지 드라이버를 `direct-lvm` 모드로 사용하도록 Docker를 구성합니다.

!!! warning "Warning"

    스토리지 드라이버를 변경하면 이미 만든 컨테이너에 로컬 시스템에서 접근할 수 없게 됩니다. 나중에 다시 만들 필요가 없도록 `docker save`를 사용해 컨테이너를 저장하고 기존 이미지를 Docker Hub나 비공개 저장소로 푸시하세요.

#### Docker가 direct-lvm 모드를 구성하게 하기

Docker가 블록 장치를 대신 관리하게 해 `direct-lvm` 모드 구성을 단순화할 수 있습니다. **이 방법은 새로 설정하는 Docker에만 적합합니다.** 블록 장치는 하나만 사용할 수 있습니다. 블록 장치를 여러 개 사용해야 한다면 대신 [direct-lvm 모드를 수동으로 구성](#configure-direct-lvm-mode-manually)하세요. 다음과 같은 새 구성 옵션을 사용할 수 있습니다.

| 옵션                            | 설명 | 필수 여부 | 기본값 | 예 |
|:--------------------------------|:-----|:----------|:--------|:-----------------------------------|
| `dm.directlvm_device`           | `direct-lvm`용으로 구성할 블록 장치의 경로입니다. | 예 |         | `dm.directlvm_device="/dev/xvdf"`  |
| `dm.thinp_percent`              | 전달된 블록 장치에서 스토리지로 사용할 공간의 백분율입니다. | 아니요 | 95      | `dm.thinp_percent=95`              |
| `dm.thinp_metapercent`          | 전달된 블록 장치에서 메타데이터 스토리지로 사용할 공간의 백분율입니다. | 아니요 | 1       | `dm.thinp_metapercent=1`           |
| `dm.thinp_autoextend_threshold` | lvm이 씬 풀을 자동으로 확장해야 하는 임계값으로, 전체 스토리지 공간에 대한 백분율입니다. | 아니요 | 80      | `dm.thinp_autoextend_threshold=80` |
| `dm.thinp_autoextend_percent`   | 자동 확장이 트리거될 때 씬 풀을 늘릴 백분율입니다. | 아니요 | 20      | `dm.thinp_autoextend_percent=20`   |
| `dm.directlvm_device_force`     | 블록 장치에 파일 시스템이 이미 있어도 포맷할지 여부입니다. `false`로 설정되어 있고 파일 시스템이 있으면 오류를 로그에 기록하고 파일 시스템을 그대로 둡니다. | 아니요 | false   | `dm.directlvm_device_force=true`   |

`daemon.json` 파일을 편집해 적절한 옵션을 설정한 다음 Docker를 다시 시작해 변경 사항을 적용합니다. 다음 `daemon.json` 구성은 위 표의 모든 옵션을 설정합니다.

```json
{
  "storage-driver": "devicemapper",
  "storage-opts": [
    "dm.directlvm_device=/dev/xdf",
    "dm.thinp_percent=95",
    "dm.thinp_metapercent=1",
    "dm.thinp_autoextend_threshold=80",
    "dm.thinp_autoextend_percent=20",
    "dm.directlvm_device_force=false"
  ]
}
```

각 스토리지 드라이버의 모든 스토리지 옵션은 [데몬 레퍼런스 문서](https://docs.docker.com/reference/cli/dockerd/#options-per-storage-driver)를 참고하세요.

변경 사항을 적용하려면 Docker를 다시 시작합니다. Docker가 블록 장치를 구성하는 명령을 대신 호출합니다.

!!! warning "Warning"

    Docker가 블록 장치를 준비한 후에 이 값을 변경하는 것은 지원되지 않으며 오류가 발생합니다.

여전히 [정기적인 유지 관리 작업을 수행](#manage-devicemapper)해야 합니다.

#### direct-lvm 모드를 수동으로 구성하기

아래 절차는 스토리지 풀의 기반으로 사용할 씬 풀로 구성된 논리 볼륨을 만듭니다. 작업을 완료하기에 충분한 여유 공간이 있는 예비 블록 장치가 `/dev/xvdf`에 있다고 가정합니다. 장치 식별자와 볼륨 크기는 환경에 따라 다를 수 있으므로 절차 전체에서 자신의 값으로 바꾸어야 합니다. 또한 이 절차에서는 Docker 데몬이 `stopped` 상태라고 가정합니다.

1. 사용할 블록 장치를 확인합니다. 장치는 `/dev/` 아래에 있으며(예: `/dev/xvdf`), 호스트가 실행하는 워크로드의 이미지와 컨테이너 레이어를 저장하기에 충분한 여유 공간이 있어야 합니다. SSD가 이상적입니다.

2. Docker를 중지합니다.

    ```console
    $ sudo systemctl stop docker
    ```

3. 다음 패키지를 설치합니다.

    - **RHEL / CentOS**: `device-mapper-persistent-data`, `lvm2`와 모든 의존성

    - **Ubuntu / Debian / SLES 15**: `thin-provisioning-tools`, `lvm2`와 모든 의존성

4. `pvcreate` 명령을 사용해 1단계의 블록 장치에 물리 볼륨을 만듭니다. `/dev/xvdf`를 자신의 장치 이름으로 바꾸세요.

    !!! warning "Warning"

        다음 몇 단계는 데이터를 파괴하므로 올바른 장치를 지정했는지 확인하세요.

    ```console
    $ sudo pvcreate /dev/xvdf

    Physical volume "/dev/xvdf" successfully created.
    ```

5. `vgcreate` 명령을 사용해 같은 장치에 `docker` 볼륨 그룹을 만듭니다.

    ```console
    $ sudo vgcreate docker /dev/xvdf

    Volume group "docker" successfully created
    ```

6. `lvcreate` 명령을 사용해 `thinpool`과 `thinpoolmeta`라는 논리 볼륨 두 개를 만듭니다. 마지막 매개변수는 공간이 부족해질 때 임시방편으로 데이터나 메타데이터를 자동 확장할 수 있도록 허용할 여유 공간의 양을 지정합니다. 다음은 권장 값입니다.

    ```console
    $ sudo lvcreate --wipesignatures y -n thinpool docker -l 95%VG

    Logical volume "thinpool" created.

    $ sudo lvcreate --wipesignatures y -n thinpoolmeta docker -l 1%VG

    Logical volume "thinpoolmeta" created.
    ```

7. `lvconvert` 명령을 사용해 볼륨을 씬 풀과 씬 풀의 메타데이터 저장 위치로 변환합니다.

    ```console
    $ sudo lvconvert -y \
    --zero n \
    -c 512K \
    --thinpool docker/thinpool \
    --poolmetadata docker/thinpoolmeta

    WARNING: Converting logical volume docker/thinpool and docker/thinpoolmeta to
    thin pool's data and metadata volumes with metadata wiping.
    THIS WILL DESTROY CONTENT OF LOGICAL VOLUME (filesystem etc.)
    Converted docker/thinpool to thin pool.
    ```

8. `lvm` 프로필을 통해 씬 풀의 자동 확장을 구성합니다.

    ```console
    $ sudo vi /etc/lvm/profile/docker-thinpool.profile
    ```

9. `thin_pool_autoextend_threshold`와 `thin_pool_autoextend_percent` 값을 지정합니다.

    `thin_pool_autoextend_threshold`는 `lvm`이 사용 가능한 공간을 자동 확장하려고 시도하기 전까지 사용된 공간의 백분율입니다(100 = 비활성화, 권장하지 않음).

    `thin_pool_autoextend_percent`는 자동으로 확장할 때 장치에 추가할 공간의 양입니다(0 = 비활성화).

    아래 예는 디스크 사용량이 80%에 도달하면 용량을 20% 더 추가합니다.

    ```text
    activation {
      thin_pool_autoextend_threshold=80
      thin_pool_autoextend_percent=20
    }
    ```

    파일을 저장합니다.

10. `lvchange` 명령을 사용해 LVM 프로필을 적용합니다.

    ```console
    $ sudo lvchange --metadataprofile docker-thinpool docker/thinpool

    Logical volume docker/thinpool changed.
    ```

11. 논리 볼륨의 모니터링이 활성화되어 있는지 확인합니다.

    ```console
    $ sudo lvs -o+seg_monitor

    LV       VG     Attr       LSize  Pool Origin Data%  Meta%  Move Log Cpy%Sync Convert Monitor
    thinpool docker twi-a-t--- 95.00g             0.00   0.01                             not monitored
    ```

    위와 같이 `Monitor` 열의 출력에 볼륨이 `not monitored`로 표시되면 모니터링을 명시적으로 활성화해야 합니다. 이 단계를 수행하지 않으면 적용된 프로필의 설정과 관계없이 논리 볼륨이 자동으로 확장되지 않습니다.

    ```console
    $ sudo lvchange --monitor y docker/thinpool
    ```

    `sudo lvs -o+seg_monitor` 명령을 다시 실행해 모니터링이 활성화되었는지 다시 확인합니다. 이제 `Monitor` 열에 논리 볼륨이 `monitored`로 표시되어야 합니다.

12. 이전에 이 호스트에서 Docker를 실행한 적이 있거나 `/var/lib/docker/`가 있다면, Docker가 새 LVM 풀을 사용해 이미지와 컨테이너의 내용을 저장할 수 있도록 다른 곳으로 옮깁니다.

    ```console
    $ sudo su -
    # mkdir /var/lib/docker.bk
    # mv /var/lib/docker/* /var/lib/docker.bk
    # exit
    ```

    다음 단계 중 하나가 실패해 복원해야 하면 `/var/lib/docker`를 제거하고 `/var/lib/docker.bk`로 교체하면 됩니다.

13. `/etc/docker/daemon.json`을 편집하고 `devicemapper` 스토리지 드라이버에 필요한 옵션을 구성합니다. 이전에 파일이 비어 있었다면 이제 다음 내용이 들어 있어야 합니다.

    ```json
    {
        "storage-driver": "devicemapper",
        "storage-opts": [
        "dm.thinpooldev=/dev/mapper/docker-thinpool",
        "dm.use_deferred_removal=true",
        "dm.use_deferred_deletion=true"
        ]
    }
    ```

14. Docker를 시작합니다.

    **systemd**:

    ```console
    $ sudo systemctl start docker
    ```

    **service**:

    ```console
    $ sudo service docker start
    ```

15. `docker info`를 사용해 Docker가 새 구성을 사용하고 있는지 확인합니다.

    ```console
    $ docker info

    Containers: 0
     Running: 0
     Paused: 0
     Stopped: 0
    Images: 0
    Server Version: 17.03.1-ce
    Storage Driver: devicemapper
     Pool Name: docker-thinpool
     Pool Blocksize: 524.3 kB
     Base Device Size: 10.74 GB
     Backing Filesystem: xfs
     Data file:
     Metadata file:
     Data Space Used: 19.92 MB
     Data Space Total: 102 GB
     Data Space Available: 102 GB
     Metadata Space Used: 147.5 kB
     Metadata Space Total: 1.07 GB
     Metadata Space Available: 1.069 GB
     Thin Pool Minimum Free Space: 10.2 GB
     Udev Sync Supported: true
     Deferred Removal Enabled: true
     Deferred Deletion Enabled: true
     Deferred Deleted Device Count: 0
     Library Version: 1.02.135-RHEL7 (2016-11-16)
    <...>
    ```

    Docker가 올바르게 구성되었다면 `Data file`과 `Metadata file`이 비어 있고 풀 이름은 `docker-thinpool`입니다.

16. 구성이 올바른지 확인한 다음에는 이전 구성이 들어 있는 `/var/lib/docker.bk` 디렉터리를 제거해도 됩니다.

    ```console
    $ sudo rm -rf /var/lib/docker.bk
    ```

## devicemapper 관리하기

### 씬 풀 모니터링하기

LVM 자동 확장에만 의존하지 마세요. 볼륨 그룹은 자동으로 확장되지만 볼륨은 여전히 가득 찰 수 있습니다. `lvs`나 `lvs -a`를 사용해 볼륨의 여유 공간을 모니터링할 수 있습니다. Nagios 같은 OS 수준의 모니터링 도구를 사용하는 것도 고려하세요.

LVM 로그를 보려면 `journalctl`을 사용할 수 있습니다.

```console
$ sudo journalctl -fu dm-event.service
```

씬 풀에서 문제가 반복해서 발생하면 `/etc/docker/daemon.json`에서 스토리지 옵션 `dm.min_free_space`를 값(백분율을 나타냄)으로 설정할 수 있습니다. 예를 들어 `10`으로 설정하면 여유 공간이 10%이거나 10%에 가까울 때 작업이 경고와 함께 실패하게 됩니다. [Engine 데몬 레퍼런스의 스토리지 드라이버 옵션](https://docs.docker.com/reference/cli/dockerd/#daemon-storage-driver)을 참고하세요.

### 실행 중인 장치의 용량 늘리기

실행 중인 씬 풀 장치에서 풀의 용량을 늘릴 수 있습니다. 데이터의 논리 볼륨이 가득 차고 볼륨 그룹이 최대 용량에 도달했을 때 유용합니다. 구체적인 절차는 [loop-lvm 씬 풀](#resize-a-loop-lvm-thin-pool)을 사용하는지 [direct-lvm 씬 풀](#resize-a-direct-lvm-thin-pool)을 사용하는지에 따라 다릅니다.

#### loop-lvm 씬 풀 크기 조정하기

`loop-lvm` 씬 풀의 크기를 조정하는 가장 쉬운 방법은 [device_tool 유틸리티를 사용](#use-the-device_tool-utility)하는 것이지만, 대신 [운영 체제 유틸리티를 사용](#use-operating-system-utilities)할 수도 있습니다.

##### device_tool 유틸리티 사용하기

커뮤니티에서 기여한 `device_tool.go`라는 스크립트를 [moby/moby](https://github.com/moby/moby/tree/master/contrib/docker-device-tool) Github 저장소에서 사용할 수 있습니다. 이 도구를 사용하면 위의 긴 과정을 거치지 않고 `loop-lvm` 씬 풀의 크기를 조정할 수 있습니다. 이 도구가 반드시 동작한다는 보장은 없지만, `loop-lvm`은 비프로덕션 시스템에서만 사용해야 합니다.

`device_tool`을 사용하지 않으려면 대신 [씬 풀의 크기를 수동으로 조정](#use-operating-system-utilities)할 수 있습니다.

1. 도구를 사용하려면 Github 저장소를 복제하고 `contrib/docker-device-tool`로 이동한 다음 `README.md`의 지침에 따라 도구를 컴파일합니다.

2. 도구를 사용합니다. 다음 예는 씬 풀의 크기를 200GB로 조정합니다.

    ```console
    $ ./device_tool resize 200GB
    ```

##### 운영 체제 유틸리티 사용하기

[device-tool 유틸리티를 사용](#use-the-device_tool-utility)하지 않으려면 다음 절차에 따라 `loop-lvm` 씬 풀의 크기를 수동으로 조정할 수 있습니다.

`loop-lvm` 모드에서는 루프백 장치 하나를 데이터 저장에, 다른 하나를 메타데이터 저장에 사용합니다. `loop-lvm` 모드는 성능과 안정성에 상당한 단점이 있으므로 테스트용으로만 지원됩니다.

`loop-lvm` 모드를 사용하고 있다면 `docker info`의 출력에 `Data loop file`과 `Metadata loop file`의 파일 경로가 표시됩니다.

```console
$ docker info |grep 'loop file'

 Data loop file: /var/lib/docker/devicemapper/data
 Metadata loop file: /var/lib/docker/devicemapper/metadata
```

씬 풀의 크기를 늘리려면 다음 단계를 따르세요. 이 예에서 씬 풀은 100GB이며 200GB로 늘립니다.

1. 장치의 크기를 나열합니다.

    ```console
    $ sudo ls -lh /var/lib/docker/devicemapper/

    total 1175492
    -rw------- 1 root root 100G Mar 30 05:22 data
    -rw------- 1 root root 2.0G Mar 31 11:17 metadata
    ```

2. `truncate` 명령을 사용해 `data` 파일의 크기를 200G로 늘립니다. 이 명령은 파일의 크기를 늘리는 데 **또는** 줄이는 데 사용됩니다. 크기를 줄이는 것은 데이터를 파괴하는 작업이라는 점에 유의하세요.

    ```console
    $ sudo truncate -s 200G /var/lib/docker/devicemapper/data
    ```

3. 파일 크기가 변경되었는지 확인합니다.

    ```console
    $ sudo ls -lh /var/lib/docker/devicemapper/

    total 1.2G
    -rw------- 1 root root 200G Apr 14 08:47 data
    -rw------- 1 root root 2.0G Apr 19 13:27 metadata
    ```

4. 루프백 파일이 디스크에서는 변경되었지만 메모리에서는 변경되지 않았습니다. 메모리에 있는 루프백 장치의 크기를 GB 단위로 나열합니다. 장치를 다시 로드한 다음 크기를 다시 나열합니다. 다시 로드한 후에는 크기가 200GB입니다.

    ```console
    $ echo $[ $(sudo blockdev --getsize64 /dev/loop0) / 1024 / 1024 / 1024 ]

    100

    $ sudo losetup -c /dev/loop0

    $ echo $[ $(sudo blockdev --getsize64 /dev/loop0) / 1024 / 1024 / 1024 ]

    200
    ```

5. devicemapper 씬 풀을 다시 로드합니다.

    a. 먼저 풀 이름을 가져옵니다. 풀 이름은 `:`으로 구분된 첫 번째 필드입니다. 이 명령은 풀 이름을 추출합니다.

    ```console
    $ sudo dmsetup status | grep ' thin-pool ' | awk -F ': ' {'print $1'}
    docker-8:1-123141-pool
    ```

    b. 씬 풀의 device mapper 테이블을 덤프합니다.

    ```console
    $ sudo dmsetup table docker-8:1-123141-pool
    0 209715200 thin-pool 7:1 7:0 128 32768 1 skip_block_zeroing
    ```

    c. 출력의 두 번째 필드를 사용해 씬 풀의 전체 섹터 수를 계산합니다. 숫자는 512-k 섹터로 표시됩니다. 100G 파일에는 512-k 섹터가 209715200개 있습니다. 이 숫자를 200G로 두 배 늘리면 512-k 섹터는 419430400개가 됩니다.

    d. 다음 세 가지 `dmsetup` 명령을 사용해 새 섹터 수로 씬 풀을 다시 로드합니다.

    ```console
    $ sudo dmsetup suspend docker-8:1-123141-pool
    $ sudo dmsetup reload docker-8:1-123141-pool --table '0 419430400 thin-pool 7:1 7:0 128 32768 1 skip_block_zeroing'
    $ sudo dmsetup resume docker-8:1-123141-pool
    ```

#### direct-lvm 씬 풀 크기 조정하기

`direct-lvm` 씬 풀을 확장하려면 먼저 Docker 호스트에 새 블록 장치를 연결하고 커널이 할당한 이름을 기록해야 합니다. 이 예에서 새 블록 장치는 `/dev/xvdg`입니다.

이 절차에 따라 `direct-lvm` 씬 풀을 확장하되, 블록 장치와 그 밖의 매개변수를 상황에 맞게 바꾸세요.

1. 볼륨 그룹에 관한 정보를 수집합니다.

    `pvdisplay` 명령을 사용해 씬 풀이 현재 사용 중인 물리 블록 장치와 볼륨 그룹의 이름을 찾습니다.

    ```console
    $ sudo pvdisplay |grep 'VG Name'

    PV Name               /dev/xvdf
    VG Name               docker
    ```

    다음 단계에서 블록 장치나 볼륨 그룹 이름을 적절하게 바꾸세요.

2. 이전 단계의 `VG Name`과 **새** 블록 장치의 이름으로 `vgextend` 명령을 사용해 볼륨 그룹을 확장합니다.

    ```console
    $ sudo vgextend docker /dev/xvdg

    Physical volume "/dev/xvdg" successfully created.
    Volume group "docker" successfully extended
    ```

3. `docker/thinpool` 논리 볼륨을 확장합니다. 이 명령은 자동 확장 없이 볼륨의 100%를 바로 사용합니다. 대신 메타데이터 씬 풀을 확장하려면 `docker/thinpool_tmeta`를 사용하세요.

    ```console
    $ sudo lvextend -l+100%FREE -n docker/thinpool

    Size of logical volume docker/thinpool_tdata changed from 95.00 GiB (24319 extents) to 198.00 GiB (50688 extents).
    Logical volume docker/thinpool_tdata successfully resized.
    ```

4. `docker info` 출력의 `Data Space Available` 필드를 사용해 새 씬 풀 크기를 확인합니다. 대신 `docker/thinpool_tmeta` 논리 볼륨을 확장했다면 `Metadata Space Available`을 찾으세요.

    ```bash
    Storage Driver: devicemapper
     Pool Name: docker-thinpool
     Pool Blocksize: 524.3 kB
     Base Device Size: 10.74 GB
     Backing Filesystem: xfs
     Data file:
     Metadata file:
     Data Space Used: 212.3 MB
     Data Space Total: 212.6 GB
     Data Space Available: 212.4 GB
     Metadata Space Used: 286.7 kB
     Metadata Space Total: 1.07 GB
     Metadata Space Available: 1.069 GB
    <...>
    ```

### 재부팅 후 `devicemapper` 활성화하기

호스트를 재부팅한 후 `docker` 서비스가 시작되지 않으면 "Non existing device" 오류가 있는지 찾아보세요. 다음 명령으로 논리 볼륨을 다시 활성화해야 합니다.

```console
$ sudo lvchange -ay docker/thinpool
```

## `devicemapper` 스토리지 드라이버의 동작 방식

!!! warning "Warning"

    `/var/lib/docker/` 안의 파일이나 디렉터리를 직접 조작하지 마세요. 이 파일과 디렉터리는 Docker가 관리합니다.

`lsblk` 명령을 사용하면 운영 체제 관점에서 장치와 풀을 볼 수 있습니다.

```console
$ sudo lsblk

NAME                    MAJ:MIN RM  SIZE RO TYPE MOUNTPOINT
xvda                    202:0    0    8G  0 disk
└─xvda1                 202:1    0    8G  0 part /
xvdf                    202:80   0  100G  0 disk
├─docker-thinpool_tmeta 253:0    0 1020M  0 lvm
│ └─docker-thinpool     253:2    0   95G  0 lvm
└─docker-thinpool_tdata 253:1    0   95G  0 lvm
  └─docker-thinpool     253:2    0   95G  0 lvm
```

`mount` 명령을 사용하면 Docker가 사용하는 마운트 지점을 볼 수 있습니다.

```console
$ mount |grep devicemapper
/dev/xvda1 on /var/lib/docker/devicemapper type xfs (rw,relatime,seclabel,attr2,inode64,noquota)
```

`devicemapper`를 사용하면 Docker는 이미지와 레이어 내용을 씬 풀에 저장하고, `/var/lib/docker/devicemapper/`의 하위 디렉터리 아래에 마운트해 컨테이너에 노출합니다.

### 디스크의 이미지와 컨테이너 레이어

`/var/lib/docker/devicemapper/metadata/` 디렉터리에는 Devicemapper 구성 자체와 존재하는 각 이미지 및 컨테이너 레이어에 관한 메타데이터가 들어 있습니다. `devicemapper` 스토리지 드라이버는 스냅숏을 사용하며, 이 메타데이터에는 그 스냅숏에 관한 정보가 포함됩니다. 이 파일은 JSON 형식입니다.

`/var/lib/docker/devicemapper/mnt/` 디렉터리에는 존재하는 각 이미지 및 컨테이너 레이어의 마운트 지점이 들어 있습니다. 이미지 레이어 마운트 지점은 비어 있지만, 컨테이너의 마운트 지점은 컨테이너 안에서 보이는 그대로 컨테이너의 파일 시스템을 보여 줍니다.

### 이미지 레이어링과 공유

`devicemapper` 스토리지 드라이버는 포맷된 파일 시스템 대신 전용 블록 장치를 사용하며, 쓰기 시 복사(CoW) 작업에서 최대 성능을 내기 위해 블록 수준에서 파일을 처리합니다.

#### 스냅숏

`devicemapper`의 또 다른 기능은 스냅숏(*씬 장치* 또는 *가상 장치*라고도 함)을 사용한다는 점입니다. 스냅숏은 각 레이어에서 생긴 차이점을 매우 작고 가벼운 씬 풀로 저장합니다. 스냅숏에는 여러 장점이 있습니다.

- 컨테이너 사이에서 공통으로 공유되는 레이어는 쓰기 가능한 경우가 아니면 디스크에 한 번만 저장됩니다. 예를 들어 모두 `alpine`을 기반으로 하는 서로 다른 이미지가 10개 있다면 `alpine` 이미지와 그 부모 이미지는 디스크에 각각 한 번만 저장됩니다.

- 스냅숏은 쓰기 시 복사(CoW) 전략의 구현입니다. 즉 주어진 파일이나 디렉터리는 컨테이너가 수정하거나 삭제할 때만 그 컨테이너의 쓰기 가능한 레이어로 복사됩니다.

- `devicemapper`는 블록 수준에서 동작하므로 쓰기 가능한 레이어에 있는 여러 블록을 동시에 수정할 수 있습니다.

- 스냅숏은 표준 OS 수준 백업 유틸리티로 백업할 수 있습니다. `/var/lib/docker/devicemapper/`의 사본을 만들기만 하면 됩니다.

#### Devicemapper 워크플로

`devicemapper` 스토리지 드라이버로 Docker를 시작하면 이미지 및 컨테이너 레이어와 관련된 모든 객체가 `/var/lib/docker/devicemapper/`에 저장됩니다. 이 디렉터리는 하나 이상의 블록 수준 장치, 즉 루프백 장치(테스트 전용)나 물리 디스크로 지원됩니다.

- *베이스 장치(base device)*는 가장 낮은 수준의 객체입니다. 이것이 씬 풀 자체입니다. `docker info`를 사용해 살펴볼 수 있습니다. 베이스 장치에는 파일 시스템이 들어 있습니다. 이 베이스 장치는 모든 이미지 및 컨테이너 레이어의 출발점입니다. 베이스 장치는 Docker 레이어가 아니라 Device Mapper의 구현 세부 사항입니다.

- 베이스 장치와 각 이미지 또는 컨테이너 레이어에 관한 메타데이터는 `/var/lib/docker/devicemapper/metadata/`에 JSON 형식으로 저장됩니다. 이런 레이어는 쓰기 시 복사 스냅숏이므로 부모 레이어와 달라지기 전까지는 비어 있습니다.

- 각 컨테이너의 쓰기 가능한 레이어는 `/var/lib/docker/devicemapper/mnt/`의 마운트 지점에 마운트됩니다. 각 읽기 전용 이미지 레이어와 중지된 각 컨테이너에는 빈 디렉터리가 있습니다.

각 이미지 레이어는 그 아래 레이어의 스냅숏입니다. 각 이미지의 가장 낮은 레이어는 풀에 있는 베이스 장치의 스냅숏입니다. 컨테이너를 실행하면 그 컨테이너는 기반이 되는 이미지의 스냅숏입니다. 다음 예는 실행 중인 컨테이너가 두 개 있는 Docker 호스트를 보여 줍니다. 첫 번째는 `ubuntu` 컨테이너이고 두 번째는 `busybox` 컨테이너입니다.

![Ubuntu와 busybox 이미지 레이어](../../../../../docker/engine/storage/drivers/images/two_dm_container.webp)

## `devicemapper`에서 컨테이너의 읽기와 쓰기가 동작하는 방식

### 파일 읽기

`devicemapper`에서는 읽기가 블록 수준에서 일어납니다. 아래 다이어그램은 예시 컨테이너에서 단일 블록(`0x44f`)을 읽는 대략적인 과정을 보여 줍니다.

![devicemapper로 블록 읽기](../../../../../docker/engine/storage/drivers/images/dm_container.webp)

애플리케이션이 컨테이너의 블록 `0x44f`에 대한 읽기 요청을 합니다. 컨테이너는 이미지의 씬 스냅숏이므로 그 블록을 가지고 있지 않지만, 블록이 존재하는 가장 가까운 부모 이미지의 블록을 가리키는 포인터를 가지고 있어 거기에서 블록을 읽습니다. 이제 블록은 컨테이너의 메모리에 존재합니다.

### 파일 쓰기

**새 파일 쓰기**: `devicemapper` 드라이버에서 컨테이너에 새 데이터를 쓰는 작업은 *요청 시 할당(allocate-on-demand)* 작업으로 이루어집니다. 새 파일의 각 블록은 컨테이너의 쓰기 가능한 레이어에 할당되고 그곳에 블록이 기록됩니다.

**기존 파일 업데이트**: 파일의 관련 블록을 그 블록이 있는 가장 가까운 레이어에서 읽습니다. 컨테이너가 파일을 쓸 때는 수정된 블록만 컨테이너의 쓰기 가능한 레이어에 기록됩니다.

**파일이나 디렉터리 삭제**: 컨테이너의 쓰기 가능한 레이어에서 파일이나 디렉터리를 삭제하거나 이미지 레이어가 부모 레이어에 있는 파일을 삭제하면, `devicemapper` 스토리지 드라이버는 그 파일이나 디렉터리에 대한 이후의 읽기 시도를 가로채 파일이나 디렉터리가 존재하지 않는다고 응답합니다.

**파일을 쓴 다음 삭제**: 컨테이너가 파일에 쓰고 나중에 그 파일을 삭제하면 이 모든 작업은 컨테이너의 쓰기 가능한 레이어에서 일어납니다. 이 경우 `direct-lvm`을 사용하고 있다면 블록이 해제됩니다. `loop-lvm`을 사용한다면 블록이 해제되지 않을 수 있습니다. 이는 프로덕션에서 `loop-lvm`을 사용하지 말아야 할 또 다른 이유입니다.

## Device Mapper와 Docker 성능

- **`allocate-on demand`의 성능 영향**:

    `devicemapper` 스토리지 드라이버는 `allocate-on-demand` 작업을 사용해 씬 풀에서 컨테이너의 쓰기 가능한 레이어로 새 블록을 할당합니다. 각 블록은 64KB이므로 이것이 쓰기에 사용되는 최소 공간입니다.

- **쓰기 시 복사의 성능 영향**: 컨테이너가 특정 블록을 처음 수정할 때 그 블록은 컨테이너의 쓰기 가능한 레이어에 기록됩니다. 이런 쓰기는 파일이 아니라 블록 수준에서 일어나므로 성능 영향이 최소화됩니다. 그러나 많은 수의 블록을 쓰면 여전히 성능에 부정적인 영향을 줄 수 있으며, 이 시나리오에서는 `devicemapper` 스토리지 드라이버가 실제로 다른 스토리지 드라이버보다 성능이 나쁠 수 있습니다. 쓰기 작업이 많은 워크로드에는 스토리지 드라이버를 완전히 우회하는 데이터 볼륨을 사용해야 합니다.

### 성능 모범 사례

`devicemapper` 스토리지 드라이버를 사용할 때 성능을 극대화하려면 다음 사항을 염두에 두세요.

- **`direct-lvm` 사용하기**: `loop-lvm` 모드는 성능이 좋지 않으므로 프로덕션에서 절대 사용해서는 안 됩니다.

- **빠른 스토리지 사용하기**: SSD(Solid-state drives)는 회전식 디스크보다 읽기와 쓰기가 빠릅니다.

- **메모리 사용량**: `devicemapper`는 일부 다른 스토리지 드라이버보다 더 많은 메모리를 사용합니다. 실행된 각 컨테이너는 같은 파일의 블록이 동시에 얼마나 많이 수정되는지에 따라 파일의 사본을 하나 이상 메모리에 로드합니다. 이런 메모리 압박 때문에 `devicemapper` 스토리지 드라이버는 고밀도 사용 사례의 특정 워크로드에 적합하지 않을 수 있습니다.

- **쓰기 작업이 많은 워크로드에는 볼륨 사용하기**: 볼륨은 쓰기 작업이 많은 워크로드에서 가장 좋고 예측 가능한 성능을 제공합니다. 스토리지 드라이버를 우회하므로 씬 프로비저닝과 쓰기 시 복사로 인한 잠재적 오버헤드가 발생하지 않기 때문입니다. 볼륨에는 컨테이너 사이에서 데이터를 공유할 수 있고, 볼륨을 사용하는 실행 중인 컨테이너가 없어도 데이터가 유지되는 등 다른 장점도 있습니다.

    !!! note "Note"

        `devicemapper`와 `json-file` 로그 드라이버를 사용할 때 컨테이너가 생성한 로그 파일은 여전히 Docker의 dataroot 디렉터리(기본값은 `/var/lib/docker`)에 저장됩니다. 컨테이너가 로그 메시지를 많이 생성하면 디스크 사용량이 늘어나거나 디스크가 가득 차 시스템을 관리하지 못하게 될 수 있습니다. 컨테이너 로그를 외부에 저장하도록 [로그 드라이버](../../logging/configure.md)를 구성할 수 있습니다.

## 관련 정보

- [볼륨](../volumes.md)
- [이미지, 컨테이너, 스토리지 드라이버 이해하기](index.md)
- [스토리지 드라이버 선택하기](select-storage-driver.md)
