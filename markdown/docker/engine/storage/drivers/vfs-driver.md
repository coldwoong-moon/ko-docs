<!-- 원문: https://docs.docker.com/engine/storage/drivers/vfs-driver/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# VFS 스토리지 드라이버

VFS 스토리지 드라이버는 유니언 파일 시스템이 아닙니다. 각 레이어는 디스크의 디렉터리이며 쓰기 시 복사를 지원하지 않습니다. 새 레이어를 만들려면 이전 레이어의 "깊은 복사"를 수행합니다. 따라서 다른 스토리지 드라이버보다 성능이 낮고 디스크 공간을 더 많이 사용합니다. 그러나 견고하고 안정적이며 모든 환경에서 동작합니다. 테스트 환경에서 다른 스토리지 백엔드를 검증하기 위한 비교 메커니즘으로 사용할 수도 있습니다.

## `vfs` 스토리지 드라이버로 Docker 구성하기

1. Docker를 중지합니다.

    ```console
    $ sudo systemctl stop docker
    ```

2. `/etc/docker/daemon.json`을 편집합니다. 아직 없으면 만듭니다. 파일이 비어 있었다고 가정하고 다음 내용을 추가합니다.

    ```json
    {
      "storage-driver": "vfs"
    }
    ```

    VFS 스토리지 드라이버가 사용할 수 있는 최대 크기를 제어하는 할당량을 설정하려면 `storage-opts` 키에 `size` 옵션을 설정합니다.

    ```json
    {
      "storage-driver": "vfs",
      "storage-opts": ["size=256M"]
    }
    ```

    `daemon.json` 파일에 유효하지 않은 JSON이 있으면 Docker가 시작되지 않습니다.

3. Docker를 시작합니다.

    ```console
    $ sudo systemctl start docker
    ```

4. 데몬이 `vfs` 스토리지 드라이버를 사용하고 있는지 확인합니다. `docker info` 명령을 사용하고 `Storage Driver`를 찾습니다.

    ```console
    $ docker info

    Storage Driver: vfs
    ...
    ```

Docker는 이제 `vfs` 스토리지 드라이버를 사용합니다. Docker는 실행 중인 컨테이너가 사용하는 모든 레이어가 들어 있는 `/var/lib/docker/vfs/` 디렉터리를 자동으로 만들었습니다.

## `vfs` 스토리지 드라이버의 동작 방식

각 이미지 레이어와 쓰기 가능한 컨테이너 레이어는 Docker 호스트에서 `/var/lib/docker/` 안의 하위 디렉터리로 표현됩니다. 유니언 마운트는 모든 레이어의 통합된 뷰를 제공합니다. 디렉터리 이름은 레이어 자체의 ID와 직접 대응하지 않습니다.

VFS는 쓰기 시 복사(COW)를 지원하지 않습니다. 새 레이어를 만들 때마다 부모 레이어의 깊은 복사본이 됩니다. 이런 레이어는 모두 `/var/lib/docker/vfs/dir/` 아래에 있습니다.

### 예: 디스크에 있는 이미지와 컨테이너의 구성

다음 `docker pull` 명령은 Docker 호스트가 레이어 5개로 구성된 Docker 이미지를 다운로드하는 것을 보여 줍니다.

```console
$ docker pull ubuntu

Using default tag: latest
latest: Pulling from library/ubuntu
e0a742c2abfd: Pull complete
486cb8339a27: Pull complete
dc6f0d824617: Pull complete
4f7a5649a30e: Pull complete
672363445ad2: Pull complete
Digest: sha256:84c334414e2bfdcae99509a6add166bbb4fa4041dc3fa6af08046a66fed3005f
Status: Downloaded newer image for ubuntu:latest
```

풀한 다음 각 레이어는 `/var/lib/docker/vfs/dir/`의 하위 디렉터리로 표현됩니다. 디렉터리 이름은 `docker pull` 명령에 표시된 이미지 레이어 ID와 관련이 없습니다. 각 레이어가 디스크에서 차지하는 크기를 보려면 사람이 읽기 쉬운 값으로 크기를 알려 주는 `du -sh` 명령을 사용할 수 있습니다.

```console
$ ls -l /var/lib/docker/vfs/dir/

total 0
drwxr-xr-x.  2 root root  19 Aug  2 18:19 3262dfbe53dac3e1ab7dcc8ad5d8c4d586a11d2ac3c4234892e34bff7f6b821e
drwxr-xr-x. 21 root root 224 Aug  2 18:23 6af21814449345f55d88c403e66564faad965d6afa84b294ae6e740c9ded2561
drwxr-xr-x. 21 root root 224 Aug  2 18:23 6d3be4585ba32f9f5cbff0110e8d07aea5f5b9fbb1439677c27e7dfee263171c
drwxr-xr-x. 21 root root 224 Aug  2 18:23 9ecd2d88ca177413ab89f987e1507325285a7418fc76d0dcb4bc021447ba2bab
drwxr-xr-x. 21 root root 224 Aug  2 18:23 a292ac6341a65bf3a5da7b7c251e19de1294bd2ec32828de621d41c7ad31f895
drwxr-xr-x. 21 root root 224 Aug  2 18:23 e92be7a4a4e3ccbb7dd87695bca1a0ea373d4f673f455491b1342b33ed91446b
```

```console
$ du -sh /var/lib/docker/vfs/dir/*

4.0K	/var/lib/docker/vfs/dir/3262dfbe53dac3e1ab7dcc8ad5d8c4d586a11d2ac3c4234892e34bff7f6b821e
125M	/var/lib/docker/vfs/dir/6af21814449345f55d88c403e66564faad965d6afa84b294ae6e740c9ded2561
104M	/var/lib/docker/vfs/dir/6d3be4585ba32f9f5cbff0110e8d07aea5f5b9fbb1439677c27e7dfee263171c
125M	/var/lib/docker/vfs/dir/9ecd2d88ca177413ab89f987e1507325285a7418fc76d0dcb4bc021447ba2bab
104M	/var/lib/docker/vfs/dir/a292ac6341a65bf3a5da7b7c251e19de1294bd2ec32828de621d41c7ad31f895
104M	/var/lib/docker/vfs/dir/e92be7a4a4e3ccbb7dd87695bca1a0ea373d4f673f455491b1342b33ed91446b
```

위 출력은 레이어 세 개가 각각 104M를, 두 개가 125M를 차지한다는 것을 보여 줍니다. 이 디렉터리들은 서로 차이가 작지만 모두 같은 양의 디스크 공간을 소비합니다. 이것이 `vfs` 스토리지 드라이버를 사용할 때의 단점 중 하나입니다.

## 관련 정보

- [이미지, 컨테이너, 스토리지 드라이버 이해하기](index.md)
- [스토리지 드라이버 선택하기](select-storage-driver.md)
