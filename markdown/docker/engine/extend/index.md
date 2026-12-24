<!-- 원문: https://docs.docker.com/engine/extend/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Engine 관리형 플러그인 시스템

- [플러그인 설치하고 사용하기](#installing-and-using-a-plugin)
- [플러그인 개발하기](#developing-a-plugin)
- [플러그인 디버깅하기](#debugging-plugins)

Docker Engine의 플러그인 시스템을 사용하면 Docker Engine으로 플러그인을 설치, 시작, 중지, 제거할 수 있습니다.

레거시(비관리형) 플러그인에 대한 정보는 [레거시 Docker Engine 플러그인 이해하기](https://docs.docker.com/engine/extend/legacy_plugins/)를 참고하세요.

!!! note "Note"

    Docker Engine 관리형 플러그인은 현재 Windows 데몬에서 지원되지 않습니다.

## 플러그인 설치하고 사용하기

플러그인은 Docker 이미지로 배포되며 Docker Hub나 비공개 레지스트리에 호스팅할 수 있습니다.

플러그인을 설치하려면 `docker plugin install` 명령을 사용합니다. 이 명령은 Docker Hub나 비공개 레지스트리에서 플러그인을 풀하고, 필요하다면 권한이나 capability를 부여하도록 요청하고, 플러그인을 활성화합니다.

설치된 플러그인의 상태를 확인하려면 `docker plugin ls` 명령을 사용합니다. 성공적으로 시작된 플러그인은 출력에 활성화된 것으로 표시됩니다.

플러그인을 설치한 후에는 볼륨 만들기 같은 다른 Docker 작업의 옵션으로 사용할 수 있습니다.

다음 예에서는 [`rclone` 플러그인](https://rclone.org/docker/)을 설치하고, 활성화되었는지 확인하고, 이를 사용해 볼륨을 만듭니다.

!!! note "Note"

    이 예는 설명을 위한 것일 뿐입니다.

1. 전제 조건 디렉터리를 설정합니다. 기본적으로 호스트의 다음 위치에 있어야 합니다.

    - `/var/lib/docker-plugins/rclone/config`. `rclone.conf` 구성 파일용으로 예약되어 있으며, 비어 있고 구성 파일이 없더라도 존재해야 합니다.
    - `/var/lib/docker-plugins/rclone/cache`. 플러그인 상태 파일과 선택적 VFS 캐시를 보관합니다.

2. `rclone` 플러그인을 설치합니다.

    ```console
    $ docker plugin install rclone/docker-volume-rclone --alias rclone

    Plugin "rclone/docker-volume-rclone" is requesting the following privileges:
     - network: [host]
     - mount: [/var/lib/docker-plugins/rclone/config]
     - mount: [/var/lib/docker-plugins/rclone/cache]
     - device: [/dev/fuse]
     - capabilities: [CAP_SYS_ADMIN]
    Do you grant the above permissions? [y/N] 
    ```

    플러그인은 5가지 권한을 요청합니다.

    - `host` 네트워크에 대한 접근 권한이 필요합니다.
    - 다음을 저장하기 위해 마운트할 전제 조건 디렉터리에 대한 접근 권한이 필요합니다.

        - Rclone 구성 파일
        - 임시 캐시 데이터

    - FUSE(Filesystem in Userspace) 장치에 대한 접근 권한을 부여합니다. Rclone이 FUSE를 사용해 원격 스토리지를 로컬 파일 시스템처럼 마운트하기 때문에 필요합니다.
    - 플러그인이 `mount` 명령을 실행할 수 있게 하는 `CAP_SYS_ADMIN` capability가 필요합니다.

2. `docker plugin ls` 출력에서 플러그인이 활성화되었는지 확인합니다.

    ```console
    $ docker plugin ls

    ID                    NAME                      DESCRIPTION                                ENABLED
    aede66158353          rclone:latest             Rclone volume plugin for Docker            true
    ```

3. 플러그인을 사용해 볼륨을 만듭니다. 이 예는 호스트 `1.2.3.4`의 `/remote` 디렉터리를 `rclonevolume`이라는 볼륨에 마운트합니다.

    이제 이 볼륨을 컨테이너에 마운트할 수 있습니다.

    ```console
    $ docker volume create \
      -d rclone \
      --name rclonevolume \
      -o type=sftp \
      -o path=remote \
      -o sftp-host=1.2.3.4 \
      -o sftp-user=user \
      -o "sftp-password=$(cat file_containing_password_for_remote_host)"
    ```

4. 볼륨이 성공적으로 만들어졌는지 확인합니다.

    ```console
    $ docker volume ls

    DRIVER              NAME
    rclone         rclonevolume
    ```

5. `rclonevolume` 볼륨을 사용하는 컨테이너를 시작합니다.

    ```console
    $ docker run --rm -v rclonevolume:/data busybox ls /data

    <content of /remote on machine 1.2.3.4>
    ```

6. `rclonevolume` 볼륨을 제거합니다.

    ```console
    $ docker volume rm rclonevolume

    sshvolume
    ```

플러그인을 비활성화하려면 `docker plugin disable` 명령을 사용합니다. 완전히 제거하려면 `docker plugin remove` 명령을 사용합니다. 사용할 수 있는 다른 명령과 옵션은 [명령줄 레퍼런스](https://docs.docker.com/reference/cli/docker/)를 참고하세요.

## 플러그인 개발하기

#### rootfs 디렉터리

`rootfs` 디렉터리는 플러그인의 루트 파일 시스템을 나타냅니다. 이 예에서는 Dockerfile에서 만들었습니다.

!!! note "Note"

    Docker가 플러그인과 통신하려면 플러그인의 파일 시스템 안에 `/run/docker/plugins` 디렉터리가 반드시 있어야 합니다.

```console
$ git clone https://github.com/vieux/docker-volume-sshfs
$ cd docker-volume-sshfs
$ docker build -t rootfsimage .
$ id=$(docker create rootfsimage true) # id was cd851ce43a403 when the image was created
$ sudo mkdir -p myplugin/rootfs
$ sudo docker export "$id" | sudo tar -x -C myplugin/rootfs
$ docker rm -vf "$id"
$ docker rmi rootfsimage
```

#### config.json 파일

`config.json` 파일은 플러그인을 설명합니다. [플러그인 구성 레퍼런스](config.md)를 참고하세요.

다음 `config.json` 파일을 생각해 보세요.

```json
{
  "description": "sshFS plugin for Docker",
  "documentation": "https://docs.docker.com/engine/extend/plugins/",
  "entrypoint": ["/docker-volume-sshfs"],
  "network": {
    "type": "host"
  },
  "interface": {
    "types": ["docker.volumedriver/1.0"],
    "socket": "sshfs.sock"
  },
  "linux": {
    "capabilities": ["CAP_SYS_ADMIN"]
  }
}
```

이 플러그인은 볼륨 드라이버입니다. `host` 네트워크와 `CAP_SYS_ADMIN` capability가 필요합니다. `/docker-volume-sshfs` 진입점에 의존하며 `/run/docker/plugins/sshfs.sock` 소켓을 사용해 Docker Engine과 통신합니다. 이 플러그인에는 런타임 매개변수가 없습니다.

#### 플러그인 만들기

`docker plugin create <plugin-name> ./path/to/plugin/data`를 실행해 새 플러그인을 만들 수 있습니다. 여기서 플러그인 데이터에는 플러그인 구성 파일 `config.json`과 하위 디렉터리 `rootfs`의 루트 파일 시스템이 들어 있습니다.

그런 다음 `docker plugin ls`에 `<plugin-name>` 플러그인이 표시됩니다. `docker plugin push <plugin-name>`으로 플러그인을 원격 레지스트리에 푸시할 수 있습니다.

## 플러그인 디버깅하기

플러그인의 stdout은 dockerd 로그로 리디렉션됩니다. 이런 항목에는 `plugin=<ID>` 접미사가 있습니다. 다음은 플러그인 ID `f52a3df433b9aceee436eaada0752f5797aab1de47e5485f1690a073b860ff62`에 대한 명령과 docker 데몬 로그에 있는 해당 로그 항목의 몇 가지 예입니다.

```console
$ docker plugin install tiborvass/sample-volume-plugin

INFO[0036] Starting...       Found 0 volumes on startup  plugin=f52a3df433b9aceee436eaada0752f5797aab1de47e5485f1690a073b860ff62
```

```console
$ docker volume create -d tiborvass/sample-volume-plugin samplevol

INFO[0193] Create Called...  Ensuring directory /data/samplevol exists on host...  plugin=f52a3df433b9aceee436eaada0752f5797aab1de47e5485f1690a073b860ff62
INFO[0193] open /var/lib/docker/plugin-data/local-persist.json: no such file or directory  plugin=f52a3df433b9aceee436eaada0752f5797aab1de47e5485f1690a073b860ff62
INFO[0193]                   Created volume samplevol with mountpoint /data/samplevol  plugin=f52a3df433b9aceee436eaada0752f5797aab1de47e5485f1690a073b860ff62
INFO[0193] Path Called...    Returned path /data/samplevol  plugin=f52a3df433b9aceee436eaada0752f5797aab1de47e5485f1690a073b860ff62
```

```console
$ docker run -v samplevol:/tmp busybox sh

INFO[0421] Get Called...     Found samplevol                plugin=f52a3df433b9aceee436eaada0752f5797aab1de47e5485f1690a073b860ff62
INFO[0421] Mount Called...   Mounted samplevol              plugin=f52a3df433b9aceee436eaada0752f5797aab1de47e5485f1690a073b860ff62
INFO[0421] Path Called...    Returned path /data/samplevol  plugin=f52a3df433b9aceee436eaada0752f5797aab1de47e5485f1690a073b860ff62
INFO[0421] Unmount Called... Unmounted samplevol            plugin=f52a3df433b9aceee436eaada0752f5797aab1de47e5485f1690a073b860ff62
```

#### runc를 사용해 로그 파일을 얻고 플러그인의 셸에 접속하기

기본 docker 컨테이너 런타임인 `runc`를 사용해 파일로 리디렉션된 플러그인 로그를 수집하여 플러그인을 디버깅합니다.

```console
$ sudo runc --root /run/docker/runtime-runc/plugins.moby list

ID                                                                 PID         STATUS      BUNDLE                                                                                                                                       CREATED                          OWNER
93f1e7dbfe11c938782c2993628c895cf28e2274072c4a346a6002446c949b25   15806       running     /run/docker/containerd/daemon/io.containerd.runtime.v1.linux/moby-plugins/93f1e7dbfe11c938782c2993628c895cf28e2274072c4a346a6002446c949b25   2018-02-08T21:40:08.621358213Z   root
9b4606d84e06b56df84fadf054a21374b247941c94ce405b0a261499d689d9c9   14992       running     /run/docker/containerd/daemon/io.containerd.runtime.v1.linux/moby-plugins/9b4606d84e06b56df84fadf054a21374b247941c94ce405b0a261499d689d9c9   2018-02-08T21:35:12.321325872Z   root
c5bb4b90941efcaccca999439ed06d6a6affdde7081bb34dc84126b57b3e793d   14984       running     /run/docker/containerd/daemon/io.containerd.runtime.v1.linux/moby-plugins/c5bb4b90941efcaccca999439ed06d6a6affdde7081bb34dc84126b57b3e793d   2018-02-08T21:35:12.321288966Z   root
```

```console
$ sudo runc --root /run/docker/runtime-runc/plugins.moby exec 93f1e7dbfe11c938782c2993628c895cf28e2274072c4a346a6002446c949b25 cat /var/log/plugin.log
```

플러그인에 내장 셸이 있다면 다음과 같이 플러그인 안에서 exec를 실행할 수 있습니다.

```console
$ sudo runc --root /run/docker/runtime-runc/plugins.moby exec -t 93f1e7dbfe11c938782c2993628c895cf28e2274072c4a346a6002446c949b25 sh
```

#### curl을 사용해 플러그인 소켓 문제 디버깅하기

docker 데몬이 통신하는 플러그인 API 소켓이 응답하는지 확인하려면 curl을 사용합니다. 이 예에서는 curl 7.47.0을 사용해 docker 호스트에서 볼륨 플러그인과 네트워크 플러그인으로 API 호출을 하여 플러그인이 해당 소켓에서 수신 대기하는지 확인합니다. 제대로 동작하는 플러그인이라면 이런 기본 요청이 작동해야 합니다. 플러그인 소켓은 호스트의 `/var/run/docker/plugins/<pluginID>` 아래에서 사용할 수 있습니다.

```console
$ curl -H "Content-Type: application/json" -XPOST -d '{}' --unix-socket /var/run/docker/plugins/e8a37ba56fc879c991f7d7921901723c64df6b42b87e6a0b055771ecf8477a6d/plugin.sock http:/VolumeDriver.List

{"Mountpoint":"","Err":"","Volumes":[{"Name":"myvol1","Mountpoint":"/data/myvol1"},{"Name":"myvol2","Mountpoint":"/data/myvol2"}],"Volume":null}
```

```console
$ curl -H "Content-Type: application/json" -XPOST -d '{}' --unix-socket /var/run/docker/plugins/45e00a7ce6185d6e365904c8bcf62eb724b1fe307e0d4e7ecc9f6c1eb7bcdb70/plugin.sock http:/NetworkDriver.GetCapabilities

{"Scope":"local"}
```

curl 7.5 이상을 사용하는 경우 URL은 `http://hostname/APICall` 형식이어야 합니다. 여기서 `hostname`은 플러그인이 설치된 유효한 호스트 이름이고 `APICall`은 플러그인 API에 대한 호출입니다.

예: `http://localhost/VolumeDriver.List`
