<!-- 원문: https://docs.docker.com/engine/extend/config/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 플러그인 V2의 플러그인 구성 버전 1

이 문서는 V0 플러그인 구성의 형식을 설명합니다.

플러그인 구성은 Docker Engine 플러그인의 다양한 구성 요소를 설명합니다. 플러그인 구성은 다음 미디어 유형을 사용해 JSON 형식으로 직렬화할 수 있습니다.

| 구성 유형 | 미디어 유형 |
|-------------|-----------------------------------------|
| config | `application/vnd.docker.plugin.v1+json` |

## 구성 필드 설명

구성은 레지스트리에서 V0 플러그인 형식으로 작업하기 위해 접근할 수 있는 기본 필드를 제공합니다.

- `description` string

    플러그인에 대한 설명입니다.

- `documentation` string

    플러그인에 대한 문서의 링크입니다.

- `interface` PluginInterface

    플러그인이 구현하는 인터페이스로, 다음 필드로 구성된 구조체입니다.

    - `types` 문자열 배열

        플러그인이 현재 구현하는 인터페이스를 나타냅니다.

        지원하는 유형은 다음과 같습니다.

        - `docker.volumedriver/1.0`

        - `docker.networkdriver/1.0`

        - `docker.ipamdriver/1.0`

        - `docker.authz/1.0`

        - `docker.logdriver/1.0`

        - `docker.metricscollector/1.0`

    - `socket` string

        엔진이 플러그인과 통신하는 데 사용해야 하는 소켓의 이름입니다. 소켓은 `/run/docker/plugins`에 만들어집니다.

- `entrypoint` 문자열 배열

    플러그인의 진입점입니다. [`ENTRYPOINT`](../../reference/dockerfile.md#entrypoint)를 참고하세요.

- `workdir` string

    플러그인의 작업 디렉터리입니다. [`WORKDIR`](../../reference/dockerfile.md#workdir)을 참고하세요.

- `network` PluginNetwork

    플러그인의 네트워크로, 다음 필드로 구성된 구조체입니다.

    - `type` string

        네트워크 유형입니다.

        지원하는 유형은 다음과 같습니다.

        - `bridge`
        - `host`
        - `none`

- `mounts` PluginMount 배열

    플러그인의 마운트로, 다음 필드로 구성된 구조체입니다. [`MOUNTS`](https://github.com/opencontainers/runtime-spec/blob/master/config.md#mounts)를 참고하세요.

    - `name` string

        마운트의 이름입니다.

    - `description` string

        마운트에 대한 설명입니다.

    - `source` string

        마운트의 소스입니다.

    - `destination` string

        마운트의 대상입니다.

    - `type` string

        마운트 유형입니다.

    - `options` 문자열 배열

        마운트의 옵션입니다.

- `ipchost` Boolean

    호스트 ipc 네임스페이스에 대한 접근 권한입니다.

- `pidhost` Boolean

    호스트 PID 네임스페이스에 대한 접근 권한입니다.

- `propagatedMount` string

    해당 경로 아래의 마운트를 Docker가 볼 수 있도록 rshared로 마운트할 경로입니다. 볼륨 플러그인에 유용합니다. 이 경로는 플러그인 rootfs 외부에 바인드 마운트되므로 업그레이드할 때 내용이 유지됩니다.

- `env` PluginEnv 배열

    플러그인의 환경 변수로, 다음 필드로 구성된 구조체입니다.

    - `name` string

        환경 변수의 이름입니다.

    - `description` string

        환경 변수에 대한 설명입니다.

    - `value` string

        환경 변수의 값입니다.

- `args` PluginArgs

    플러그인의 인수로, 다음 필드로 구성된 구조체입니다.

    - `name` string

        인수의 이름입니다.

    - `description` string

        인수에 대한 설명입니다.

    - `value` 문자열 배열

        인수의 값입니다.

- `linux` PluginLinux

    - `capabilities` 문자열 배열

        플러그인의 capability입니다(Linux 전용). 목록은 [`here`](https://github.com/opencontainers/runc/blob/master/libcontainer/SPEC.md#security)를 참고하세요.

    - `allowAllDevices` Boolean

        호스트에서 `/dev`가 바인드 마운트되고 allowAllDevices가 true로 설정되면, 플러그인은 호스트의 모든 장치에 대해 `rwm` 접근 권한을 갖습니다.

    - `devices` PluginDevice 배열

        플러그인의 장치로(Linux 전용), 다음 필드로 구성된 구조체입니다. [`DEVICES`](https://github.com/opencontainers/runtime-spec/blob/master/config-linux.md#devices)를 참고하세요.

        - `name` string

            장치의 이름입니다.

        - `description` string

            장치에 대한 설명입니다.

        - `path` string

            장치의 경로입니다.

## 구성 예

다음 예는 'tiborvass/sample-volume-plugin' 플러그인 구성을 보여 줍니다.

```json
{
  "Args": {
    "Description": "",
    "Name": "",
    "Settable": null,
    "Value": null
  },
  "Description": "A sample volume plugin for Docker",
  "Documentation": "https://docs.docker.com/engine/extend/plugins/",
  "Entrypoint": [
    "/usr/bin/sample-volume-plugin",
    "/data"
  ],
  "Env": [
    {
      "Description": "",
      "Name": "DEBUG",
      "Settable": [
        "value"
      ],
      "Value": "0"
    }
  ],
  "Interface": {
    "Socket": "plugin.sock",
    "Types": [
      "docker.volumedriver/1.0"
    ]
  },
  "Linux": {
    "Capabilities": null,
    "AllowAllDevices": false,
    "Devices": null
  },
  "Mounts": null,
  "Network": {
    "Type": ""
  },
  "PropagatedMount": "/data",
  "User": {},
  "Workdir": ""
}
```
