<!-- 원문: https://docs.docker.com/engine/storage/drivers/overlayfs-driver/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OverlayFS 스토리지 드라이버

OverlayFS는 유니언 파일 시스템입니다.

이 페이지에서는 Linux 커널 드라이버를 `OverlayFS`로, Docker 스토리지 드라이버를 `overlay2`로 지칭합니다.

!!! note "Note"

    이 페이지에서는 클래식 `overlay2` 스토리지 드라이버를 다룹니다. containerd 이미지 저장소가 사용하는 `overlayfs` 스냅숏터는 [containerd 이미지 저장소](../containerd.md)를 참고하세요.

!!! note "Note"

    `fuse-overlayfs` 드라이버는 [루트리스 모드 문서](../../security/rootless/index.md)를 확인하세요.

## 사전 요구 사항

다음 전제 조건을 충족하면 `overlay2` 드라이버가 지원됩니다.

- Linux 커널 버전 4.0 이상, 또는 커널 버전 3.10.0-514 이상을 사용하는 RHEL이나 CentOS
- `overlay2` 드라이버는 `xfs` 지원 파일 시스템에서 지원되지만, `d_type=true`가 활성화된 경우에만 지원됩니다.

    `ftype` 옵션이 `1`로 설정되어 있는지 확인하려면 `xfs_info`를 사용합니다. `xfs` 파일 시스템을 올바르게 포맷하려면 `-n ftype=1` 플래그를 사용합니다.

- 스토리지 드라이버를 변경하면 로컬 시스템의 기존 컨테이너와 이미지에 접근할 수 없게 됩니다. 나중에 다시 만들 필요가 없도록 스토리지 드라이버를 변경하기 전에 `docker save`를 사용해 빌드한 이미지를 저장하거나 Docker Hub나 비공개 레지스트리로 푸시하세요.

## `overlay2` 스토리지 드라이버로 Docker 구성하기

<a name="configure-docker-with-the-overlay-or-overlay2-storage-driver"></a>

이 절차를 따르기 전에 먼저 모든 [전제 조건](#prerequisites)을 충족해야 합니다.

다음 단계는 `overlay2` 스토리지 드라이버를 구성하는 방법을 간략히 설명합니다.

1. Docker를 중지합니다.

    ```console
    $ sudo systemctl stop docker
    ```

2. `/var/lib/docker`의 내용을 임시 위치로 복사합니다.

    ```console
    $ cp -au /var/lib/docker /var/lib/docker.bk
    ```

3. `/var/lib/`가 사용하는 것과 별도의 지원 파일 시스템을 사용하려면 파일 시스템을 포맷하고 `/var/lib/docker`에 마운트합니다. 영구적으로 적용하려면 이 마운트를 `/etc/fstab`에 추가해야 합니다.

4. `/etc/docker/daemon.json`을 편집합니다. 아직 없으면 만듭니다. 파일이 비어 있었다고 가정하고 다음 내용을 추가합니다.

    ```json
    {
      "storage-driver": "overlay2"
    }
    ```

    `daemon.json` 파일에 유효하지 않은 JSON이 있으면 Docker가 시작되지 않습니다.

5. Docker를 시작합니다.

    ```console
    $ sudo systemctl start docker
    ```

6. 데몬이 `overlay2` 스토리지 드라이버를 사용하고 있는지 확인합니다. `docker info` 명령을 사용하고 `Storage Driver`와 `Backing filesystem`을 찾습니다.

    ```console
    $ docker info

    Containers: 0
    Images: 0
    Storage Driver: overlay2
     Backing Filesystem: xfs
     Supports d_type: true
     Native Overlay Diff: true
    <...>
    ```

Docker는 이제 `overlay2` 스토리지 드라이버를 사용하며, 필요한 `lowerdir`, `upperdir`, `merged`, `workdir` 구성 요소가 있는 오버레이 마운트를 자동으로 만들었습니다.

OverlayFS가 Docker 컨테이너 안에서 동작하는 방식, 성능 조언, 여러 지원 파일 시스템과의 호환성 제한에 대한 자세한 내용은 계속 읽어 보세요.

## `overlay2` 드라이버의 동작 방식

OverlayFS는 단일 Linux 호스트의 두 디렉터리를 겹쳐 하나의 디렉터리로 제공합니다. 이 디렉터리를 레이어라고 하며, 통합하는 과정을 유니언 마운트라고 합니다. OverlayFS는 아래쪽 디렉터리를 `lowerdir`, 위쪽 디렉터리를 `upperdir`이라고 부릅니다. 통합된 뷰는 `merged`라는 자체 디렉터리를 통해 노출됩니다.

`overlay2` 드라이버는 기본적으로 최대 128개의 하위 OverlayFS 레이어를 지원합니다. 이 기능은 `docker build`와 `docker commit` 같은 레이어 관련 Docker 명령의 성능을 개선하고 지원 파일 시스템의 inode를 더 적게 사용합니다.

### 디스크의 이미지와 컨테이너 레이어

`docker pull ubuntu`를 사용해 레이어가 5개인 이미지를 다운로드하면 `/var/lib/docker/overlay2` 아래에 디렉터리 6개가 보입니다.

!!! warning "Warning"

    `/var/lib/docker/` 안의 파일이나 디렉터리를 직접 조작하지 마세요. 이 파일과 디렉터리는 Docker가 관리합니다.

```console
$ ls -l /var/lib/docker/overlay2

total 24
drwx------ 5 root root 4096 Jun 20 07:36 223c2864175491657d238e2664251df13b63adb8d050924fd1bfcdb278b866f7
drwx------ 3 root root 4096 Jun 20 07:36 3a36935c9df35472229c57f4a27105a136f5e4dbef0f87905b2e506e494e348b
drwx------ 5 root root 4096 Jun 20 07:36 4e9fa83caff3e8f4cc83693fa407a4a9fac9573deaf481506c102d484dd1e6a1
drwx------ 5 root root 4096 Jun 20 07:36 e8876a226237217ec61c4baf238a32992291d059fdac95ed6303bdff3f59cff5
drwx------ 5 root root 4096 Jun 20 07:36 eca1e4e1694283e001f200a667bb3cb40853cf2d1b12c29feda7422fed78afed
drwx------ 2 root root 4096 Jun 20 07:36 l
```

새 `l`(소문자 `L`) 디렉터리에는 단축된 레이어 식별자가 심볼릭 링크로 들어 있습니다. 이 식별자는 `mount` 명령 인수의 페이지 크기 제한에 걸리지 않게 하는 데 사용됩니다.

```console
$ ls -l /var/lib/docker/overlay2/l

total 20
lrwxrwxrwx 1 root root 72 Jun 20 07:36 6Y5IM2XC7TSNIJZZFLJCS6I4I4 -> ../3a36935c9df35472229c57f4a27105a136f5e4dbef0f87905b2e506e494e348b/diff
lrwxrwxrwx 1 root root 72 Jun 20 07:36 B3WWEFKBG3PLLV737KZFIASSW7 -> ../4e9fa83caff3e8f4cc83693fa407a4a9fac9573deaf481506c102d484dd1e6a1/diff
lrwxrwxrwx 1 root root 72 Jun 20 07:36 JEYMODZYFCZFYSDABYXD5MF6YO -> ../eca1e4e1694283e001f200a667bb3cb40853cf2d1b12c29feda7422fed78afed/diff
lrwxrwxrwx 1 root root 72 Jun 20 07:36 NFYKDW6APBCCUCTOUSYDH4DXAT -> ../223c2864175491657d238e2664251df13b63adb8d050924fd1bfcdb278b866f7/diff
lrwxrwxrwx 1 root root 72 Jun 20 07:36 UL2MW33MSE3Q5VYIKBRN4ZAGQP -> ../e8876a226237217ec61c4baf238a32992291d059fdac95ed6303bdff3f59cff5/diff
```

가장 낮은 레이어에는 단축된 식별자의 이름이 들어 있는 `link`라는 파일과 레이어의 내용이 들어 있는 `diff`라는 디렉터리가 있습니다.

```console
$ ls /var/lib/docker/overlay2/3a36935c9df35472229c57f4a27105a136f5e4dbef0f87905b2e506e494e348b/

diff  link

$ cat /var/lib/docker/overlay2/3a36935c9df35472229c57f4a27105a136f5e4dbef0f87905b2e506e494e348b/link

6Y5IM2XC7TSNIJZZFLJCS6I4I4

$ ls  /var/lib/docker/overlay2/3a36935c9df35472229c57f4a27105a136f5e4dbef0f87905b2e506e494e348b/diff

bin  boot  dev  etc  home  lib  lib64  media  mnt  opt  proc  root  run  sbin  srv  sys  tmp  usr  var
```

두 번째로 낮은 레이어와 그보다 높은 각 레이어에는 부모를 나타내는 `lower`라는 파일과 내용이 들어 있는 `diff`라는 디렉터리가 있습니다. 또한 부모 레이어와 자신의 통합된 내용이 들어 있는 `merged` 디렉터리와 OverlayFS가 내부적으로 사용하는 `work` 디렉터리도 있습니다.

```console
$ ls /var/lib/docker/overlay2/223c2864175491657d238e2664251df13b63adb8d050924fd1bfcdb278b866f7

diff  link  lower  merged  work

$ cat /var/lib/docker/overlay2/223c2864175491657d238e2664251df13b63adb8d050924fd1bfcdb278b866f7/lower

l/6Y5IM2XC7TSNIJZZFLJCS6I4I4

$ ls /var/lib/docker/overlay2/223c2864175491657d238e2664251df13b63adb8d050924fd1bfcdb278b866f7/diff/

etc  sbin  usr  var
```

Docker에서 `overlay` 스토리지 드라이버를 사용할 때 존재하는 마운트를 보려면 `mount` 명령을 사용합니다. 아래 출력은 가독성을 위해 잘라 냈습니다.

```console
$ mount | grep overlay

overlay on /var/lib/docker/overlay2/9186877cdf386d0a3b016149cf30c208f326dca307529e646afce5b3f83f5304/merged
type overlay (rw,relatime,
lowerdir=l/DJA75GUWHWG7EWICFYX54FIOVT:l/B3WWEFKBG3PLLV737KZFIASSW7:l/JEYMODZYFCZFYSDABYXD5MF6YO:l/UL2MW33MSE3Q5VYIKBRN4ZAGQP:l/NFYKDW6APBCCUCTOUSYDH4DXAT:l/6Y5IM2XC7TSNIJZZFLJCS6I4I4,
upperdir=9186877cdf386d0a3b016149cf30c208f326dca307529e646afce5b3f83f5304/diff,
workdir=9186877cdf386d0a3b016149cf30c208f326dca307529e646afce5b3f83f5304/work)
```

두 번째 줄의 `rw`는 `overlay` 마운트가 읽기-쓰기임을 보여 줍니다.

다음 다이어그램은 Docker 이미지와 Docker 컨테이너가 계층화되는 방식을 보여 줍니다. 이미지 레이어는 `lowerdir`이고 컨테이너 레이어는 `upperdir`입니다. 이미지에 레이어가 여러 개 있으면 여러 `lowerdir` 디렉터리가 사용됩니다. 통합된 뷰는 `merged`라는 디렉터리를 통해 노출되며, 이는 사실상 컨테이너의 마운트 지점입니다.

![Docker 구성 요소가 OverlayFS 구성 요소에 매핑되는 방식](../../../../../docker/engine/storage/drivers/images/overlay_constructs.webp)

이미지 레이어와 컨테이너 레이어에 같은 파일이 있으면 컨테이너 레이어(`upperdir`)가 우선하며 이미지 레이어에 있는 같은 파일의 존재를 가립니다.

컨테이너를 만들기 위해 `overlay2` 드라이버는 이미지의 최상위 레이어를 나타내는 디렉터리와 컨테이너용 새 디렉터리를 결합합니다. 이미지의 레이어는 오버레이의 `lowerdirs`이며 읽기 전용입니다. 컨테이너용 새 디렉터리는 `upperdir`이며 쓸 수 있습니다.

### 디스크의 이미지와 컨테이너 레이어(레거시 overlay 드라이버)

다음 `docker pull` 명령은 Docker 호스트가 레이어 5개로 구성된 Docker 이미지를 다운로드하는 것을 보여 줍니다.

```console
$ docker pull ubuntu

Using default tag: latest
latest: Pulling from library/ubuntu

5ba4f30e5bea: Pull complete
9d7d19c9dc56: Pull complete
ac6ad7efd0f9: Pull complete
e7491a747824: Pull complete
a3ed95caeb02: Pull complete
Digest: sha256:46fb5d001b88ad904c5c732b086b596b92cfb4a4840a3abd0e35dbb6870585e4
Status: Downloaded newer image for ubuntu:latest
```

#### 이미지 레이어

각 이미지 레이어는 `/var/lib/docker/overlay/` 안에 내용이 들어 있는 자체 디렉터리를 가지며, 다음 예와 같습니다. 이미지 레이어 ID는 디렉터리 ID에 해당하지 않습니다.

!!! warning "Warning"

    `/var/lib/docker/` 안의 파일이나 디렉터리를 직접 조작하지 마세요. 이 파일과 디렉터리는 Docker가 관리합니다.

```console
$ ls -l /var/lib/docker/overlay/

total 20
drwx------ 3 root root 4096 Jun 20 16:11 38f3ed2eac129654acef11c32670b534670c3a06e483fce313d72e3e0a15baa8
drwx------ 3 root root 4096 Jun 20 16:11 55f1e14c361b90570df46371b20ce6d480c434981cbda5fd68c6ff61aa0a5358
drwx------ 3 root root 4096 Jun 20 16:11 824c8a961a4f5e8fe4f4243dab57c5be798e7fd195f6d88ab06aea92ba931654
drwx------ 3 root root 4096 Jun 20 16:11 ad0fe55125ebf599da124da175174a4b8c1878afe6907bf7c78570341f308461
drwx------ 3 root root 4096 Jun 20 16:11 edab9b5e5bf73f2997524eebeac1de4cf9c8b904fa8ad3ec43b3504196aa3801
```

이미지 레이어 디렉터리에는 그 레이어에 고유한 파일과 하위 레이어와 공유하는 데이터에 대한 하드 링크가 들어 있습니다. 그래서 디스크 공간을 효율적으로 사용할 수 있습니다.

```console
$ ls -i /var/lib/docker/overlay2/38f3ed2eac129654acef11c32670b534670c3a06e483fce313d72e3e0a15baa8/root/bin/ls

19793696 /var/lib/docker/overlay2/38f3ed2eac129654acef11c32670b534670c3a06e483fce313d72e3e0a15baa8/root/bin/ls

$ ls -i /var/lib/docker/overlay2/55f1e14c361b90570df46371b20ce6d480c434981cbda5fd68c6ff61aa0a5358/root/bin/ls

19793696 /var/lib/docker/overlay2/55f1e14c361b90570df46371b20ce6d480c434981cbda5fd68c6ff61aa0a5358/root/bin/ls
```

#### 컨테이너 레이어

컨테이너도 Docker 호스트 파일 시스템의 `/var/lib/docker/overlay/` 아래 디스크에 존재합니다. `ls -l` 명령을 사용해 실행 중인 컨테이너의 하위 디렉터리를 나열하면 디렉터리 세 개와 파일 하나가 있습니다.

```console
$ ls -l /var/lib/docker/overlay2/<directory-of-running-container>

total 16
-rw-r--r-- 1 root root   64 Jun 20 16:39 lower-id
drwxr-xr-x 1 root root 4096 Jun 20 16:39 merged
drwxr-xr-x 4 root root 4096 Jun 20 16:39 upper
drwx------ 3 root root 4096 Jun 20 16:39 work
```

`lower-id` 파일에는 컨테이너의 기반이 되는 이미지의 최상위 레이어 ID가 들어 있으며, 이는 OverlayFS `lowerdir`입니다.

```console
$ cat /var/lib/docker/overlay2/ec444863a55a9f1ca2df72223d459c5d940a721b2288ff86a3f27be28b53be6c/lower-id

55f1e14c361b90570df46371b20ce6d480c434981cbda5fd68c6ff61aa0a5358
```

`upper` 디렉터리에는 컨테이너의 읽기-쓰기 레이어 내용이 들어 있으며, 이는 OverlayFS `upperdir`에 해당합니다.

`merged` 디렉터리는 `lowerdir`과 `upperdirs`의 유니언 마운트이며, 실행 중인 컨테이너 안에서 보는 파일 시스템의 뷰를 구성합니다.

`work` 디렉터리는 OverlayFS 내부용입니다.

Docker에서 `overlay2` 스토리지 드라이버를 사용할 때 존재하는 마운트를 보려면 `mount` 명령을 사용합니다. 다음 출력은 가독성을 위해 잘라 냈습니다.

```console
$ mount | grep overlay

overlay on /var/lib/docker/overlay2/l/ec444863a55a.../merged
type overlay (rw,relatime,lowerdir=/var/lib/docker/overlay2/l/55f1e14c361b.../root,
upperdir=/var/lib/docker/overlay2/l/ec444863a55a.../upper,
workdir=/var/lib/docker/overlay2/l/ec444863a55a.../work)
```

두 번째 줄의 `rw`는 `overlay` 마운트가 읽기-쓰기임을 보여 줍니다.

## `overlay2`에서 컨테이너 읽기와 쓰기의 동작 방식

<a name="how-container-reads-and-writes-work-with-overlay-or-overlay2"></a>

### 파일 읽기

컨테이너가 오버레이에서 읽기 접근을 위해 파일을 여는 세 가지 시나리오를 살펴보세요.

#### 컨테이너 레이어에 파일이 없는 경우

컨테이너가 읽기 접근을 위해 파일을 열고 파일이 컨테이너(`upperdir`)에 아직 없으면 이미지(`lowerdir`)에서 읽습니다. 성능 오버헤드는 거의 발생하지 않습니다.

#### 컨테이너 레이어에만 파일이 있는 경우

컨테이너가 읽기 접근을 위해 파일을 열고 파일이 컨테이너(`upperdir`)에는 있지만 이미지(`lowerdir`)에는 없으면 컨테이너에서 직접 읽습니다.

#### 컨테이너 레이어와 이미지 레이어 모두에 파일이 있는 경우

컨테이너가 읽기 접근을 위해 파일을 열고 파일이 이미지 레이어와 컨테이너 레이어에 모두 있으면 컨테이너 레이어에 있는 버전의 파일을 읽습니다. 컨테이너 레이어(`upperdir`)의 파일은 이미지 레이어(`lowerdir`)에 있는 같은 이름의 파일을 가립니다.

### 파일이나 디렉터리 수정

컨테이너의 파일이 수정되는 몇 가지 시나리오를 살펴보세요.

#### 파일에 처음으로 쓰기

컨테이너가 기존 파일에 처음으로 쓸 때 그 파일은 컨테이너(`upperdir`)에 없습니다. `overlay2` 드라이버는 `copy_up` 작업을 수행해 이미지(`lowerdir`)에서 컨테이너(`upperdir`)로 파일을 복사합니다. 그런 다음 컨테이너는 컨테이너 레이어에 있는 파일의 새 사본에 변경 사항을 씁니다.

하지만 OverlayFS는 블록 수준이 아니라 파일 수준에서 동작합니다. 즉 파일이 크고 그 가운데 작은 부분만 수정하더라도 모든 OverlayFS `copy_up` 작업은 파일 전체를 복사합니다. 이는 컨테이너 쓰기 성능에 눈에 띄는 영향을 줄 수 있습니다. 하지만 두 가지를 알아 둘 만합니다.

- `copy_up` 작업은 특정 파일에 처음 쓸 때만 발생합니다. 같은 파일에 대한 이후 쓰기는 이미 컨테이너로 복사된 파일 사본에서 이루어집니다.

- OverlayFS는 여러 레이어에서 동작합니다. 즉 레이어가 많은 이미지에서 파일을 검색할 때 성능에 영향이 있을 수 있습니다.

#### 파일과 디렉터리 삭제

- 컨테이너 안에서 _파일_을 삭제하면 컨테이너(`upperdir`)에 _화이트아웃_ 파일이 만들어집니다. 이미지 레이어(`lowerdir`)에 있는 버전의 파일은 (`lowerdir`이 읽기 전용이므로) 삭제되지 않습니다. 하지만 화이트아웃 파일이 컨테이너에서 이를 사용할 수 없게 합니다.

- 컨테이너 안에서 _디렉터리_를 삭제하면 컨테이너(`upperdir`) 안에 _불투명 디렉터리_가 만들어집니다. 화이트아웃 파일과 같은 방식으로 동작하며, 이미지(`lowerdir`)에 여전히 존재하더라도 디렉터리에 접근하지 못하게 합니다.

#### 디렉터리 이름 바꾸기

디렉터리에 대한 `rename(2)` 호출은 원본 경로와 대상 경로가 모두 최상위 레이어에 있을 때만 허용됩니다. 그렇지 않으면 `EXDEV` 오류("cross-device link not permitted")를 반환합니다. 애플리케이션은 `EXDEV`를 처리하고 "복사 후 링크 해제" 전략으로 대체하도록 설계해야 합니다.

## OverlayFS와 Docker 성능

`overlay2`는 `btrfs`보다 성능이 좋을 수 있습니다. 하지만 다음 세부 사항에 유의하세요.

### 페이지 캐싱

OverlayFS는 페이지 캐시 공유를 지원합니다. 같은 파일에 접근하는 여러 컨테이너는 그 파일의 단일 페이지 캐시 항목을 공유합니다. 그래서 `overlay2` 드라이버는 메모리를 효율적으로 사용하며 PaaS 같은 고밀도 사용 사례에 좋은 선택입니다.

### 상위 복사(copyup)

다른 기록 시 복사 파일 시스템과 마찬가지로 OverlayFS는 컨테이너가 파일에 처음 쓸 때마다 상위 복사 작업을 수행합니다. 이는 특히 큰 파일의 경우 쓰기 작업에 지연 시간을 더할 수 있습니다. 하지만 파일이 상위로 복사되고 나면 그 파일에 대한 이후 모든 쓰기는 추가 상위 복사 작업 없이 상위 레이어에서 이루어집니다.

### 성능 모범 사례

다음 일반적인 성능 모범 사례가 OverlayFS에 적용됩니다.

#### 빠른 스토리지 사용하기

솔리드 스테이트 드라이브(SSD)는 회전식 디스크보다 읽기와 쓰기가 빠릅니다.

#### 쓰기가 많은 워크로드에 볼륨 사용하기

볼륨은 쓰기가 많은 워크로드에 가장 좋고 예측 가능한 성능을 제공합니다. 스토리지 드라이버를 우회하며 씬 프로비저닝과 기록 시 복사로 인한 잠재적 오버헤드가 발생하지 않기 때문입니다. 볼륨에는 컨테이너 간에 데이터를 공유할 수 있고 실행 중인 컨테이너가 사용하지 않더라도 데이터를 유지하는 것과 같은 다른 이점도 있습니다.

## OverlayFS 호환성의 제한 사항

OverlayFS가 다른 파일 시스템과 호환되지 않는 측면을 요약하면 다음과 같습니다.

[`open(2)`](https://linux.die.net/man/2/open)
: OverlayFS는 POSIX 표준의 일부만 구현합니다. 그래서 특정 OverlayFS 작업이 POSIX 표준을 위반할 수 있습니다. 그런 작업 가운데 하나가 상위 복사 작업입니다. 애플리케이션이 `fd1=open("foo", O_RDONLY)`를 호출한 다음 `fd2=open("foo", O_RDWR)`을 호출한다고 가정해 보세요. 이 경우 애플리케이션은 `fd1`과 `fd2`가 같은 파일을 참조할 것으로 기대합니다. 하지만 두 번째 `open(2)` 호출 뒤에 발생하는 상위 복사 작업 때문에 디스크립터는 서로 다른 파일을 참조합니다. `fd1`은 계속 이미지(`lowerdir`)의 파일을 참조하고 `fd2`는 컨테이너(`upperdir`)의 파일을 참조합니다. 이를 우회하는 방법은 파일을 `touch`해 상위 복사 작업이 일어나게 하는 것입니다. 이후의 모든 `open(2)` 작업은 읽기 전용이든 읽기-쓰기든 접근 모드와 관계없이 컨테이너(`upperdir`)의 파일을 참조합니다.

`yum-plugin-ovl` 패키지가 설치되어 있지 않으면 `yum`이 영향을 받는 것으로 알려져 있습니다. 6.8 또는 7.2 이전의 RHEL/CentOS처럼 배포판에서 `yum-plugin-ovl` 패키지를 사용할 수 없으면 `yum install`을 실행하기 전에 `touch /var/lib/rpm/*`을 실행해야 할 수 있습니다. 이 패키지는 위에서 언급한 `touch` 우회 방법을 `yum`에 구현합니다.

[`rename(2)`](https://linux.die.net/man/2/rename)
: OverlayFS는 `rename(2)` 시스템 호출을 완전히 지원하지 않습니다. 애플리케이션은 실패를 감지하고 "복사 후 링크 해제" 전략으로 대체해야 합니다.
