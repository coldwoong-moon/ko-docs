<!-- 원문: https://docs.docker.com/reference/cli/docker/volume/inspect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker volume inspect

| 설명 | 하나 이상의 볼륨에 대한 자세한 정보 표시 |
| - | - |
| **사용법** | `docker volume inspect [OPTIONS] VOLUME [VOLUME...]` |

## 설명

볼륨에 대한 정보를 반환합니다. 기본적으로 이 명령은 모든 결과를 JSON 배열로 렌더링합니다. 각 결과에 대해 지정한 템플릿을 실행하도록 다른 형식을 지정할 수 있습니다. 형식에 대한 모든 세부 사항은 Go의 [text/template](https://pkg.go.dev/text/template) 패키지에 설명되어 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿으로 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/> 참고 |

## 예제

```console
$ docker volume create myvolume

myvolume
```

`docker volume inspect` 명령을 사용해 볼륨의 구성을 검사합니다.

```console
$ docker volume inspect myvolume
```

출력은 JSON 형식입니다. 예를 들면 다음과 같습니다.

```json
[
  {
    "CreatedAt": "2020-04-19T11:00:21Z",
    "Driver": "local",
    "Labels": {},
    "Mountpoint": "/var/lib/docker/volumes/8140a838303144125b4f54653b47ede0486282c623c3551fbc7f390cdc3e9cf5/_data",
    "Name": "myvolume",
    "Options": {},
    "Scope": "local"
  }
]
```

### 출력 형식 지정(--format) {#format}

Go 템플릿을 사용해 출력 서식을 지정하려면 `--format` 플래그를 사용합니다. 예를 들어 `Mountpoint` 속성을 출력하려면 다음과 같이 합니다.

```console
$ docker volume inspect --format '{{ .Mountpoint }}' myvolume

/var/lib/docker/volumes/myvolume/_data
```
