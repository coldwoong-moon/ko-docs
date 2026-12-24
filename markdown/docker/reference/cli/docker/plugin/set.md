<!-- 원문: https://docs.docker.com/reference/cli/docker/plugin/set/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker plugin set

| 설명 | 플러그인 설정 변경 |
| - | - |
| **사용법** | `docker plugin set PLUGIN KEY=VALUE [KEY=VALUE...]` |

## 설명

플러그인의 설정을 변경합니다. 플러그인은 비활성화된 상태여야 합니다.

현재 지원되는 설정은 다음과 같습니다.

* 환경 변수
* 마운트의 소스
* 장치의 경로
* 인수

## 예제

### 환경 변수 변경하기

다음 예시는 `sample-volume-plugin` 플러그인의 환경 변수 `DEBUG`를 변경합니다.

```console
$ docker plugin inspect -f {{.Settings.Env}} tiborvass/sample-volume-plugin
[DEBUG=0]

$ docker plugin set tiborvass/sample-volume-plugin DEBUG=1

$ docker plugin inspect -f {{.Settings.Env}} tiborvass/sample-volume-plugin
[DEBUG=1]
```

### 마운트의 소스 변경하기

다음 예시는 `myplugin` 플러그인에서 `mymount` 마운트의 소스를 변경합니다.

```console
$ docker plugin inspect -f '{{with $mount := index .Settings.Mounts 0}}{{$mount.Source}}{{end}}' myplugin
/foo

$ docker plugins set myplugin mymount.source=/bar

$ docker plugin inspect -f '{{with $mount := index .Settings.Mounts 0}}{{$mount.Source}}{{end}}' myplugin
/bar
```

!!! note "Note"

    `mymount`에서는 `source`만 설정할 수 있으므로 `docker plugins set mymount=/bar myplugin`도 동작합니다.

### 장치 경로 변경하기

다음 예시는 `myplugin` 플러그인에서 `mydevice` 장치의 경로를 변경합니다.

```console
$ docker plugin inspect -f '{{with $device := index .Settings.Devices 0}}{{$device.Path}}{{end}}' myplugin

/dev/foo

$ docker plugins set myplugin mydevice.path=/dev/bar

$ docker plugin inspect -f '{{with $device := index .Settings.Devices 0}}{{$device.Path}}{{end}}' myplugin

/dev/bar
```

!!! note "Note"

    `mydevice`에서는 `path`만 설정할 수 있으므로 `docker plugins set mydevice=/dev/bar myplugin`도 동작합니다.

### 인수의 소스 변경하기

다음 예시는 `myplugin` 플러그인의 인수 값을 변경합니다.

```console
$ docker plugin inspect -f '{{.Settings.Args}}' myplugin

["foo", "bar"]

$ docker plugins set myplugin myargs="foo bar baz"

$ docker plugin inspect -f '{{.Settings.Args}}' myplugin

["foo", "bar", "baz"]
```
