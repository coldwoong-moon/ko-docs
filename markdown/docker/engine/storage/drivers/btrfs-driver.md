<!-- 원문: https://docs.docker.com/engine/storage/drivers/btrfs-driver/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# BTRFS 스토리지 드라이버

!!! important "Important"

    대부분의 경우 `overlay2` 스토리지 드라이버를 사용해야 합니다. 시스템이 루트 파일 시스템으로 Btrfs를 사용한다는 이유만으로 `btrfs` 스토리지 드라이버를 사용할 필요는 없습니다.

    Btrfs 드라이버에는 알려진 문제가 있습니다. 자세한 내용은 [Moby 이슈 #27653](https://github.com/moby/moby/issues/27653)을 참고하세요.

Btrfs는 여러 고급 스토리지 기술을 지원하는 쓰기 시 복사 파일 시스템으로, Docker에 잘 맞습니다. Btrfs는 메인라인 Linux 커널에 포함되어 있습니다.

Docker의 `btrfs` 스토리지 드라이버는 이미지와 컨테이너 관리에 여러 Btrfs 기능을 활용합니다. 이런 기능에는 블록 수준 작업, 씬 프로비저닝, 쓰기 시 복사 스냅숏, 쉬운 관리가 있습니다. 여러 물리 블록 장치를 단일 Btrfs 파일 시스템으로 결합할 수 있습니다.

이 페이지에서는 Docker의 Btrfs 스토리지 드라이버를 `btrfs`로, 전체 Btrfs 파일 시스템을 Btrfs로 지칭합니다.

!!! note "Note"

    `btrfs` 스토리지 드라이버는 SLES, Ubuntu, Debian 시스템의 Docker Engine CE에서만 지원됩니다.

## 사전 요구 사항

다음 사전 요구 사항을 충족하면 `btrfs`가 지원됩니다.

- `btrfs`는 Ubuntu 또는 Debian 시스템의 Docker Engine에서만 권장됩니다.

- 스토리지 드라이버를 변경하면 이미 만든 컨테이너에 로컬 시스템에서 접근할 수 없게 됩니다. 나중에 다시 만들 필요가 없도록 `docker save`를 사용해 컨테이너를 저장하고 기존 이미지를 Docker Hub나 비공개 저장소로 푸시하세요.

- `btrfs`에는 물리 디스크 같은 전용 블록 스토리지 장치가 필요합니다. 이 블록 장치는 Btrfs로 포맷하고 `/var/lib/docker/`에 마운트해야 합니다. 아래 구성 지침에서 이 절차를 안내합니다. 기본적으로 SLES의 `/` 파일 시스템은 Btrfs로 포맷되어 있으므로 SLES에서는 별도의 블록 장치를 사용할 필요가 없지만, 성능상의 이유로 별도 장치를 사용할 수도 있습니다.

- 커널에 `btrfs` 지원이 있어야 합니다. 이를 확인하려면 다음 명령을 실행합니다.

    ```console
    $ grep btrfs /proc/filesystems

    btrfs
    ```

- 운영 체제 수준에서 Btrfs 파일 시스템을 관리하려면 `btrfs` 명령이 필요합니다. 이 명령이 없으면 `btrfsprogs` 패키지(SLES)나 `btrfs-tools` 패키지(Ubuntu)를 설치하세요.

## btrfs 스토리지 드라이버를 사용하도록 Docker 구성하기

이 절차는 SLES와 Ubuntu에서 본질적으로 동일합니다.

1. Docker를 중지합니다.

2. `/var/lib/docker/`의 내용을 백업 위치에 복사한 다음 `/var/lib/docker/`의 내용을 비웁니다.

    ```console
    $ sudo cp -au /var/lib/docker /var/lib/docker.bk
    $ sudo rm -rf /var/lib/docker/*
    ```

3. 전용 블록 장치를 Btrfs 파일 시스템으로 포맷합니다. 이 예에서는 `/dev/xvdf`와 `/dev/xvdg`라는 블록 장치 두 개를 사용한다고 가정합니다. 이 작업은 데이터를 파괴하므로 블록 장치 이름을 다시 한번 확인하세요.

    ```console
    $ sudo mkfs.btrfs -f /dev/xvdf /dev/xvdg
    ```

    Btrfs에는 스트라이핑과 RAID를 포함해 더 많은 옵션이 있습니다. [Btrfs 문서](https://btrfs.wiki.kernel.org/index.php/Using_Btrfs_with_Multiple_Devices)를 참고하세요.

4. 새 Btrfs 파일 시스템을 `/var/lib/docker/` 마운트 지점에 마운트합니다. Btrfs 파일 시스템을 만드는 데 사용한 블록 장치 중 아무것이나 지정할 수 있습니다.

    ```console
    $ sudo mount -t btrfs /dev/xvdf /var/lib/docker
    ```

    !!! note "Note"

        `/etc/fstab`에 항목을 추가해 재부팅 후에도 변경 사항이 유지되게 합니다.

5. `/var/lib/docker.bk`의 내용을 `/var/lib/docker/`로 복사합니다.

    ```console
    $ sudo cp -au /var/lib/docker.bk/* /var/lib/docker/
    ```

6. `btrfs` 스토리지 드라이버를 사용하도록 Docker를 구성합니다. `/var/lib/docker/`가 이제 Btrfs 파일 시스템을 사용하더라도 이 단계가 필요합니다. `/etc/docker/daemon.json` 파일을 편집하거나 만듭니다. 새 파일이면 다음 내용을 추가합니다. 기존 파일이면 키와 값만 추가하되, 닫는 중괄호(`}`) 앞의 마지막 줄이 아니라면 줄 끝에 쉼표를 붙이도록 주의하세요.

    ```json
    {
      "storage-driver": "btrfs"
    }
    ```

    각 스토리지 드라이버의 모든 스토리지 옵션은 [데몬 레퍼런스 문서](https://docs.docker.com/reference/cli/dockerd/#options-per-storage-driver)를 참고하세요.

7. Docker를 시작합니다. 실행되면 `btrfs`가 스토리지 드라이버로 사용되고 있는지 확인합니다.

    ```console
    $ docker info

    Containers: 0
     Running: 0
     Paused: 0
     Stopped: 0
    Images: 0
    Server Version: 17.03.1-ce
    Storage Driver: btrfs
     Build Version: Btrfs v4.4
     Library Version: 101
    <...>
    ```

8. 준비가 되면 `/var/lib/docker.bk` 디렉터리를 제거합니다.

## Btrfs 볼륨 관리하기

Btrfs의 장점 중 하나는 파일 시스템을 마운트 해제하거나 Docker를 다시 시작할 필요 없이 Btrfs 파일 시스템을 쉽게 관리할 수 있다는 점입니다.

공간이 부족해지면 Btrfs는 약 1GB 단위의 청크로 볼륨을 자동으로 확장합니다.

Btrfs 볼륨에 블록 장치를 추가하려면 `btrfs device add`와 `btrfs filesystem balance` 명령을 사용합니다.

```console
$ sudo btrfs device add /dev/svdh /var/lib/docker

$ sudo btrfs filesystem balance /var/lib/docker
```

!!! note "Note"

    Docker가 실행 중일 때도 이 작업을 수행할 수 있지만 성능이 떨어집니다. Btrfs 파일 시스템을 밸런싱할 서비스 중단 시간을 계획하는 것이 가장 좋을 수 있습니다.

## `btrfs` 스토리지 드라이버의 동작 방식

`btrfs` 스토리지 드라이버는 전체 `/var/lib/docker/` 디렉터리가 Btrfs 볼륨에 저장된다는 점에서 다른 스토리지 드라이버와 다르게 동작합니다.

### 디스크의 이미지와 컨테이너 레이어

이미지 레이어와 쓰기 가능한 컨테이너 레이어에 관한 정보는 `/var/lib/docker/btrfs/subvolumes/`에 저장됩니다. 이 하위 디렉터리에는 이미지 또는 컨테이너 레이어마다 디렉터리가 하나씩 있으며, 레이어와 그 레이어의 모든 부모 레이어로 만든 통합 파일 시스템이 들어 있습니다. 하위 볼륨은 기본적으로 쓰기 시 복사 방식이며 기본 스토리지 풀에서 필요할 때 공간을 할당받습니다. 하위 볼륨은 중첩하거나 스냅숏을 만들 수도 있습니다. 아래 다이어그램은 하위 볼륨 4개를 보여 줍니다. 'Subvolume 2'와 'Subvolume 3'은 중첩되어 있고, 'Subvolume 4'는 자체 내부 디렉터리 트리를 보여 줍니다.

![하위 볼륨 예](../../../../../docker/engine/storage/drivers/images/btfs_subvolume.webp)

이미지의 베이스 레이어만 진정한 하위 볼륨으로 저장됩니다. 다른 모든 레이어는 해당 레이어에서 생긴 차이점만 담은 스냅숏으로 저장됩니다. 아래 다이어그램처럼 스냅숏의 스냅숏을 만들 수 있습니다.

![스냅숏 다이어그램](../../../../../docker/engine/storage/drivers/images/btfs_snapshots.webp)

디스크에서 스냅숏은 하위 볼륨과 똑같아 보이지만 실제로는 훨씬 작고 공간 효율적입니다. 쓰기 시 복사를 사용해 스토리지 효율을 극대화하고 레이어 크기를 최소화하며, 컨테이너의 쓰기 가능한 레이어에 대한 쓰기는 블록 수준에서 관리됩니다. 다음 이미지는 데이터를 공유하는 하위 볼륨과 그 스냅숏을 보여 줍니다.

![데이터를 공유하는 스냅숏과 하위 볼륨](../../../../../docker/engine/storage/drivers/images/btfs_pool.webp)

효율을 극대화하기 위해 컨테이너에 더 많은 공간이 필요하면 약 1GB 크기의 청크로 할당됩니다.

Docker의 `btrfs` 스토리지 드라이버는 모든 이미지 레이어와 컨테이너를 각각의 Btrfs 하위 볼륨이나 스냅숏에 저장합니다. 이미지의 베이스 레이어는 하위 볼륨으로 저장되고, 자식 이미지 레이어와 컨테이너는 스냅숏으로 저장됩니다. 아래 다이어그램에서 이를 보여 줍니다.

![Btrfs 컨테이너 레이어](../../../../../docker/engine/storage/drivers/images/btfs_container_layer.webp)

`btrfs` 드라이버를 실행하는 Docker 호스트에서 이미지와 컨테이너를 만드는 대략적인 과정은 다음과 같습니다.

1. 이미지의 베이스 레이어는 `/var/lib/docker/btrfs/subvolumes` 아래의 Btrfs *하위 볼륨*에 저장됩니다.

2. 이후의 이미지 레이어는 부모 레이어의 하위 볼륨이나 스냅숏에 대한 Btrfs *스냅숏*으로 저장되며, 해당 레이어에서 생긴 변경 사항이 포함됩니다. 이런 차이점은 블록 수준에서 저장됩니다.

3. 컨테이너의 쓰기 가능한 레이어는 최종 이미지 레이어의 Btrfs 스냅숏이며, 실행 중인 컨테이너에서 생긴 차이점이 포함됩니다. 이런 차이점은 블록 수준에서 저장됩니다.

## `btrfs`에서 컨테이너의 읽기와 쓰기가 동작하는 방식

### 파일 읽기

컨테이너는 공간 효율적인 이미지 스냅숏입니다. 스냅숏의 메타데이터는 스토리지 풀에 있는 실제 데이터 블록을 가리킵니다. 이는 하위 볼륨과 같습니다. 따라서 스냅숏에 대한 읽기는 하위 볼륨에 대한 읽기와 본질적으로 같습니다.

### 파일 쓰기

일반적으로 주의할 점은, Btrfs에서 작은 파일을 대량으로 쓰고 업데이트하면 성능이 느려질 수 있다는 것입니다.

컨테이너가 Btrfs로 쓰기 접근을 위해 파일을 여는 세 가지 시나리오를 살펴보겠습니다.

#### 새 파일 쓰기

컨테이너에 새 파일을 쓰면 요청 시 할당(allocate-on-demand) 작업이 호출되어 컨테이너의 스냅숏에 새 데이터 블록을 할당합니다. 그런 다음 이 새 공간에 파일을 씁니다. 요청 시 할당 작업은 Btrfs의 모든 쓰기에 기본으로 사용되며 하위 볼륨에 새 데이터를 쓰는 것과 같습니다. 따라서 컨테이너의 스냅숏에 새 파일을 쓰는 작업은 네이티브 Btrfs 속도로 동작합니다.

#### 기존 파일 수정

컨테이너에서 기존 파일을 업데이트하는 것은 쓰기 시 복사 작업(Btrfs 용어로는 redirect-on-write)입니다. 파일이 현재 있는 레이어에서 원본 데이터를 읽고, 수정된 블록만 컨테이너의 쓰기 가능한 레이어에 씁니다. 그런 다음 Btrfs 드라이버는 스냅숏의 파일 시스템 메타데이터가 이 새 데이터를 가리키도록 업데이트합니다. 이 동작에는 약간의 오버헤드가 있습니다.

#### 파일이나 디렉터리 삭제

컨테이너가 하위 레이어에 있는 파일이나 디렉터리를 삭제하면 Btrfs는 하위 레이어에 있는 그 파일이나 디렉터리의 존재를 가립니다. 컨테이너가 파일을 만든 다음 삭제하면 이 작업은 Btrfs 파일 시스템 자체에서 수행되고 공간이 회수됩니다.

## Btrfs와 Docker 성능

`btrfs` 스토리지 드라이버에서 Docker의 성능에 영향을 주는 요인이 몇 가지 있습니다.

!!! note "Note"

    이런 요인 중 상당수는 컨테이너의 쓰기 가능한 레이어에 데이터를 저장하는 대신 쓰기 작업이 많은 워크로드에 Docker 볼륨을 사용하면 완화됩니다. 그러나 Btrfs의 경우 `/var/lib/docker/volumes/`가 Btrfs로 지원되면 Docker 볼륨에도 여전히 이런 단점이 있습니다.

### 페이지 캐싱

Btrfs는 페이지 캐시 공유를 지원하지 않습니다. 즉 같은 파일에 접근하는 각 프로세스가 파일을 Docker 호스트의 메모리로 복사합니다. 따라서 `btrfs` 드라이버는 PaaS 같은 고밀도 사용 사례에 가장 좋은 선택이 아닐 수 있습니다.

### 작은 쓰기

작은 쓰기를 많이 수행하는 컨테이너는(짧은 시간에 많은 컨테이너를 시작하고 중지할 때도 이런 사용 패턴이 나타납니다) Btrfs 청크를 비효율적으로 사용할 수 있습니다. 이로 인해 Btrfs 파일 시스템이 너무 일찍 가득 차 Docker 호스트의 공간이 부족해질 수 있습니다. `btrfs filesys show`를 사용해 Btrfs 장치의 여유 공간을 면밀히 모니터링하세요.

### 순차 쓰기

Btrfs는 디스크에 쓸 때 저널링 기법을 사용합니다. 이는 순차 쓰기 성능에 영향을 주어 성능을 최대 50%까지 떨어뜨릴 수 있습니다.

### 단편화

단편화는 Btrfs 같은 쓰기 시 복사 파일 시스템의 자연스러운 부산물입니다. 작은 무작위 쓰기가 많으면 이 문제가 심해질 수 있습니다. 단편화는 SSD를 사용할 때는 CPU 급증으로, 회전식 디스크를 사용할 때는 헤드 스래싱으로 나타날 수 있습니다. 두 문제 모두 성능을 해칠 수 있습니다.

Linux 커널 버전이 3.9 이상이면 Btrfs 볼륨을 마운트할 때 `autodefrag` 기능을 활성화할 수 있습니다. 일부 테스트에서 성능에 부정적인 영향이 나타났으므로 프로덕션에 배포하기 전에 자체 워크로드에서 이 기능을 테스트하세요.

### SSD 성능

Btrfs에는 SSD 매체를 위한 네이티브 최적화가 포함되어 있습니다. 이 기능을 활성화하려면 `-o ssd` 마운트 옵션으로 Btrfs 파일 시스템을 마운트합니다. 이 최적화에는 SSD 매체에 적용되지 않는 탐색 최적화 같은 최적화를 피해 SSD 쓰기 성능을 향상하는 것이 포함됩니다.

### Btrfs 파일 시스템을 자주 밸런싱하기

`cron` 작업 같은 운영 체제 유틸리티를 사용해 사용량이 적은 시간에 Btrfs 파일 시스템을 정기적으로 밸런싱하세요. 이렇게 하면 할당되지 않은 블록을 회수하고 파일 시스템이 불필요하게 가득 차는 것을 방지하는 데 도움이 됩니다. 완전히 가득 찬 Btrfs 파일 시스템은 물리 블록 장치를 추가하지 않으면 다시 밸런싱할 수 없습니다.

[Btrfs 위키](https://btrfs.wiki.kernel.org/index.php/Balance_Filters#Balancing_to_fix_filesystem_full_errors)를 참고하세요.

### 빠른 스토리지 사용하기

솔리드 스테이트 드라이브(SSD)는 회전식 디스크보다 읽기와 쓰기가 빠릅니다.

### 쓰기 작업이 많은 워크로드에는 볼륨 사용하기

볼륨은 쓰기 작업이 많은 워크로드에서 가장 좋고 예측 가능한 성능을 제공합니다. 스토리지 드라이버를 우회하므로 씬 프로비저닝과 쓰기 시 복사로 인한 잠재적 오버헤드가 발생하지 않기 때문입니다. 볼륨에는 컨테이너 사이에서 데이터를 공유할 수 있고, 볼륨을 사용하는 실행 중인 컨테이너가 없어도 데이터가 유지되는 등 다른 장점도 있습니다.

## 관련 정보

- [볼륨](../volumes.md)
- [이미지, 컨테이너, 스토리지 드라이버 이해하기](index.md)
- [스토리지 드라이버 선택하기](select-storage-driver.md)
