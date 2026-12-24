<!-- 원문: https://docs.docker.com/engine/extend/plugins_volume/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 볼륨 플러그인

Docker Engine 볼륨 플러그인을 사용하면 Engine 배포를 Amazon EBS 같은 외부 스토리지 시스템과 통합할 수 있고, 데이터 볼륨을 단일 Docker 호스트의 수명을 넘어 유지할 수 있습니다. 자세한 내용은 [플러그인 문서](https://docs.docker.com/engine/extend/legacy_plugins/)를 참고하세요.

## 변경 이력

### 1.13.0

- v2 플러그인 아키텍처의 일부로 사용하는 경우, 플러그인이 반환하는 경로에 속하는 마운트 지점은 플러그인 구성의 `PropagatedMount`에 지정된 디렉터리 아래에 마운트되어야 합니다([#26398](https://github.com/docker/docker/pull/26398)).

### 1.12.0

- `VolumeDriver.Get` 응답에 `Status` 필드를 추가했습니다([#21006](https://github.com/docker/docker/pull/21006#)).
- 볼륨 드라이버의 기능을 가져오는 `VolumeDriver.Capabilities`를 추가했습니다([#22077](https://github.com/docker/docker/pull/22077)).

### 1.10.0

- 볼륨에 대한 세부 정보를 가져오는 `VolumeDriver.Get`을 추가했습니다([#16534](https://github.com/docker/docker/pull/16534)).
- 드라이버가 소유한 모든 볼륨을 나열하는 `VolumeDriver.List`를 추가했습니다([#16534](https://github.com/docker/docker/pull/16534)).

### 1.8.0

- 볼륨 드라이버 플러그인을 처음으로 지원합니다([#14659](https://github.com/docker/docker/pull/14659)).

## 명령줄 변경 사항

컨테이너에 볼륨 접근 권한을 부여하려면 `docker container run` 명령에서 `--volume`과 `--volume-driver` 플래그를 사용합니다. `--volume`(또는 `-v`) 플래그는 볼륨 이름과 호스트의 경로를 받고, `--volume-driver` 플래그는 드라이버 유형을 받습니다.

```console
$ docker volume create --driver=myplugin volumename

$ docker container run -it --volume volumename:/data busybox sh
```

### `--volume`

`--volume`(또는 `-v`) 플래그는 `<volume_name>:<mountpoint>` 형식의 값을 받습니다. 값의 두 부분은 콜론(`:`) 문자로 구분됩니다.

- 볼륨 이름은 사람이 읽을 수 있는 볼륨의 이름이며 `/` 문자로 시작할 수 없습니다. 이 주제의 나머지 부분에서는 `volume_name`이라고 합니다.
- `Mountpoint`는 볼륨을 사용할 수 있게 된 호스트의 경로(v1) 또는 플러그인 안의 경로(v2)입니다.

### `--volume-driver`

볼륨 이름(`--volume` 사용)과 함께 `--volume-driver` 플래그를 지정하면 플러그인을 사용해 컨테이너의 볼륨을 관리할 수 있습니다.

`--volume-driver` 플래그는 익명 볼륨을 포함해 컨테이너에 대해 만들어진 모든 볼륨의 기본값으로 사용됩니다. 각 볼륨에 사용할 드라이버를 개별적으로 지정하려면 [`--mount`] 플래그를 [`volume-driver`] 옵션과 함께 사용하세요.

[`--mount`]: <https://docs.docker.com/reference/cli/docker/container/run/#mount>
[`volume-driver`]: ../storage/volumes.md#start-a-container-which-creates-a-volume-using-a-volume-driver

## VolumeDriver 만들기

컨테이너 생성 엔드포인트(`/containers/create`)는 드라이버의 이름을 지정할 수 있는 `string` 타입의 `VolumeDriver` 필드를 받습니다. 지정하지 않으면 기본값은 `"local"`(로컬 볼륨의 기본 드라이버)입니다.

## 볼륨 플러그인 프로토콜

플러그인이 활성화될 때 자신을 `VolumeDriver`로 등록하면, 호스트 파일 시스템의 쓰기 가능한 경로를 Docker 데몬에 제공해야 합니다. Docker 데몬은 컨테이너가 사용할 수 있도록 이 경로를 컨테이너에 제공합니다. Docker 데몬은 제공된 경로를 컨테이너에 바인드 마운트해 볼륨을 사용할 수 있게 합니다.

!!! note "Note"

    볼륨 플러그인은 `/var/lib/docker/volumes`를 포함해 `/var/lib/docker/` 디렉터리에 데이터를 *쓰지 않아야* 합니다. `/var/lib/docker/` 디렉터리는 Docker용으로 예약되어 있습니다.

### `/VolumeDriver.Create`

요청은 다음과 같습니다.

```json
{
    "Name": "volume_name",
    "Opts": {}
}
```

사용자가 지정한 볼륨 이름으로 사용자가 볼륨을 만들려고 한다는 것을 플러그인에 알립니다. 플러그인은 (`Mount`가 호출될 때까지) 파일 시스템에 볼륨을 실제로 구현할 필요가 없습니다. `Opts`는 사용자 요청에서 전달된 드라이버별 옵션의 맵입니다.

응답은 다음과 같습니다.

```json
{
    "Err": ""
}
```

오류가 발생하면 문자열 오류로 응답합니다.

### `/VolumeDriver.Remove`

요청은 다음과 같습니다.

```json
{
    "Name": "volume_name"
}
```

지정된 볼륨을 디스크에서 삭제합니다. 이 요청은 사용자가 컨테이너와 연결된 볼륨을 제거하기 위해 `docker rm -v`를 호출할 때 발생합니다.

응답은 다음과 같습니다.

```json
{
    "Err": ""
}
```

오류가 발생하면 문자열 오류로 응답합니다.

### `/VolumeDriver.Mount`

요청은 다음과 같습니다.

```json
{
    "Name": "volume_name",
    "ID": "b87d7442095999a92b65b3d9691e697b61713829cc0ffd1bb72e4ccd51aa4d6c"
}
```

Docker는 사용자가 지정한 볼륨 이름으로 플러그인이 볼륨을 제공하도록 요구합니다. `Mount`는 컨테이너를 시작할 때마다 한 번 호출됩니다. 같은 `volume_name`이 두 번 이상 요청되면, 플러그인은 새로운 마운트 요청을 각각 추적해 첫 번째 마운트 요청 때 프로비저닝하고 마지막 해당 마운트 해제 요청 때 프로비저닝을 해제해야 할 수 있습니다.

`ID`는 마운트를 요청하는 호출자의 고유 ID입니다.

응답은 다음과 같습니다.

- v1

    ```json
    {
        "Mountpoint": "/path/to/directory/on/host",
        "Err": ""
    }
    ```

- v2

    ```json
    {
        "Mountpoint": "/path/under/PropagatedMount",
        "Err": ""
    }
    ```

`Mountpoint`는 볼륨을 사용할 수 있게 된 호스트의 경로(v1) 또는 플러그인 안의 경로(v2)입니다.

`Err`는 비어 있거나 오류 문자열을 포함합니다.

### `/VolumeDriver.Path`

요청은 다음과 같습니다.

```json
{
    "Name": "volume_name"
}
```

주어진 `volume_name`의 볼륨에 대한 경로를 요청합니다.

응답은 다음과 같습니다.

- v1

    ```json
    {
        "Mountpoint": "/path/to/directory/on/host",
        "Err": ""
    }
    ```

- v2

    ```json
    {
        "Mountpoint": "/path/under/PropagatedMount",
        "Err": ""
    }
    ```

볼륨을 사용할 수 있게 된 호스트의 경로(v1) 또는 플러그인 안의 경로(v2)로 응답하거나, 오류가 발생하면 문자열 오류로 응답합니다(둘 다 포함할 수도 있습니다).

`Mountpoint`는 선택 사항입니다. 그러나 제공하지 않으면 나중에 플러그인에 다시 질의할 수 있습니다.

### `/VolumeDriver.Unmount`

요청은 다음과 같습니다.

```json
{
    "Name": "volume_name",
    "ID": "b87d7442095999a92b65b3d9691e697b61713829cc0ffd1bb72e4ccd51aa4d6c"
}
```

Docker가 더 이상 명명된 볼륨을 사용하지 않습니다. `Unmount`는 컨테이너를 중지할 때마다 한 번 호출됩니다. 플러그인은 이 시점에 볼륨의 프로비저닝을 해제해도 안전하다고 추론할 수 있습니다.

`ID`는 마운트를 요청하는 호출자의 고유 ID입니다.

응답은 다음과 같습니다.

```json
{
    "Err": ""
}
```

오류가 발생하면 문자열 오류로 응답합니다.

### `/VolumeDriver.Get`

요청은 다음과 같습니다.

```json
{
    "Name": "volume_name"
}
```

`volume_name`에 대한 정보를 가져옵니다.

응답은 다음과 같습니다.

- v1

    ```json
    {
      "Volume": {
        "Name": "volume_name",
        "Mountpoint": "/path/to/directory/on/host",
        "Status": {}
      },
      "Err": ""
    }
    ```

- v2

    ```json
    {
      "Volume": {
        "Name": "volume_name",
        "Mountpoint": "/path/under/PropagatedMount",
        "Status": {}
      },
      "Err": ""
    }
    ```

오류가 발생하면 문자열 오류로 응답합니다. `Mountpoint`와 `Status`는 선택 사항입니다.

### /VolumeDriver.List

요청은 다음과 같습니다.

```json
{}
```

플러그인에 등록된 볼륨의 목록을 가져옵니다.

응답은 다음과 같습니다.

- v1

    ```json
    {
      "Volumes": [
        {
          "Name": "volume_name",
          "Mountpoint": "/path/to/directory/on/host"
        }
      ],
      "Err": ""
    }
    ```

- v2

    ```json
    {
      "Volumes": [
        {
          "Name": "volume_name",
          "Mountpoint": "/path/under/PropagatedMount"
        }
      ],
      "Err": ""
    }
    ```

오류가 발생하면 문자열 오류로 응답합니다. `Mountpoint`는 선택 사항입니다.

### /VolumeDriver.Capabilities

요청은 다음과 같습니다.

```json
{}
```

드라이버가 지원하는 기능의 목록을 가져옵니다.

드라이버가 `Capabilities`를 구현할 필요는 없습니다. 구현하지 않으면 기본값이 사용됩니다.

응답은 다음과 같습니다.

```json
{
  "Capabilities": {
    "Scope": "global"
  }
}
```

지원하는 범위는 `global`과 `local`입니다. `Scope`의 다른 값은 무시되고 `local`이 사용됩니다. `Scope`를 사용하면 클러스터 관리자가 볼륨을 다양한 방식으로 처리할 수 있습니다. 예를 들어 `global` 범위는 각 Docker 호스트에서 볼륨을 만드는 대신 한 번만 만들면 된다는 것을 클러스터 관리자에 알립니다. 앞으로 더 많은 기능이 추가될 수 있습니다.
