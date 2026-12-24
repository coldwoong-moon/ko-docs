<!-- 원문: https://docs.docker.com/engine/logging/dual-logging/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 원격 로깅 드라이버와 함께 docker logs 사용하기

## 개요

구성된 로깅 드라이버나 플러그인과 관계없이 `docker logs` 명령을 사용해 컨테이너 로그를 읽을 수 있습니다. Docker Engine은 [`local`](drivers/local.md) 로깅 드라이버를 컨테이너의 최신 로그를 읽기 위한 캐시로 사용합니다. 이를 이중 로깅이라고 합니다. 기본적으로 캐시에는 로그 파일 순환이 활성화되어 있으며, 컨테이너당 각각 20MB(압축 전)인 파일 최대 5개로 제한됩니다.

이 기본값을 사용자 지정하려면 [구성 옵션](#configuration-options) 절을, 이 기능을 비활성화하려면 [이중 로깅 비활성화](#disable-the-dual-logging-cache) 절을 참고하세요.

## 사전 요구 사항

구성된 로깅 드라이버가 로그 읽기를 지원하지 않으면 Docker Engine이 이중 로깅을 자동으로 활성화합니다.

다음 예는 이중 로깅을 사용할 수 있을 때와 없을 때 `docker logs` 명령을 실행한 결과를 보여 줍니다.

### 이중 로깅 기능이 없는 경우

컨테이너가 `splunk` 같은 원격 로깅 드라이버로 구성되어 있고 이중 로깅이 비활성화되어 있으면, 컨테이너 로그를 로컬에서 읽으려고 할 때 오류가 표시됩니다.

- 1단계: Docker 데몬 구성하기

    ```console
    $ cat /etc/docker/daemon.json
    {
      "log-driver": "splunk",
      "log-opts": {
        "cache-disabled": "true",
        ... (options for "splunk" logging driver)
      }
    }
    ```

- 2단계: 컨테이너 시작하기

    ```console
    $ docker run -d busybox --name testlog top
    ```

- 3단계: 컨테이너 로그 읽기

    ```console
    $ docker logs 7d6ac83a89a0
    Error response from daemon: configured logging driver does not support reading
    ```

### 이중 로깅 기능이 있는 경우

이중 로깅 캐시를 활성화하면 로깅 드라이버가 로그 읽기를 지원하지 않더라도 `docker logs` 명령으로 로그를 읽을 수 있습니다. 다음 예는 `splunk` 원격 로깅 드라이버를 기본값으로 사용하고 이중 로깅 캐싱을 활성화한 데몬 구성을 보여 줍니다.

- 1단계: Docker 데몬 구성하기

    ```console
    $ cat /etc/docker/daemon.json
    {
      "log-driver": "splunk",
      "log-opts": {
        ... (options for "splunk" logging driver)
      }
    }
    ```

- 2단계: 컨테이너 시작하기

    ```console
    $ docker run -d busybox --name testlog top
    ```

- 3단계: 컨테이너 로그 읽기

    ```console
    $ docker logs 7d6ac83a89a0
    2019-02-04T19:48:15.423Z [INFO]  core: marked as sealed
    2019-02-04T19:48:15.423Z [INFO]  core: pre-seal teardown starting
    2019-02-04T19:48:15.423Z [INFO]  core: stopping cluster listeners
    2019-02-04T19:48:15.423Z [INFO]  core: shutting down forwarding rpc listeners
    2019-02-04T19:48:15.423Z [INFO]  core: forwarding rpc listeners stopped
    2019-02-04T19:48:15.599Z [INFO]  core: rpc listeners successfully shut down
    2019-02-04T19:48:15.599Z [INFO]  core: cluster listeners successfully shut down
    ```

!!! note "Note"

    `local`, `json-file`, `journald` 드라이버처럼 로그 읽기를 지원하는 로깅 드라이버의 경우 이중 로깅 기능이 제공되기 전과 후의 기능에 차이가 없습니다. 이 드라이버에서는 두 시나리오 모두 `docker logs`로 로그를 읽을 수 있습니다.

### 구성 옵션

이중 로깅 캐시는 [`local` 로깅 드라이버](drivers/local.md)와 같은 구성 옵션을 받지만 `cache-` 접두사가 붙습니다. 이 옵션은 컨테이너별로 지정할 수 있으며, 새 컨테이너의 기본값은 [데몬 구성 파일](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)로 설정할 수 있습니다.

기본적으로 캐시에는 로그 파일 순환이 활성화되어 있으며, 컨테이너당 각각 20MB(압축 전)인 파일 최대 5개로 제한됩니다. 이 기본값을 사용자 지정하려면 아래에 설명된 구성 옵션을 사용하세요.

| 옵션             | 기본값    | 설명 |
| :--------------- | :-------- | :--- |
| `cache-disabled` | `"false"` | 로컬 캐싱을 비활성화합니다. 문자열로 전달하는 불리언 값입니다(`true`, `1`, `0`, `false`). |
| `cache-max-size` | `"20m"`   | 캐시가 순환되기 전의 최대 크기입니다. 양의 정수에 단위 수정자(`k`, `m`, `g`, 대소문자 구분 안 함)를 더한 값입니다. |
| `cache-max-file` | `"5"`     | 존재할 수 있는 캐시 파일의 최대 개수입니다. 로그를 순환해 초과 파일이 생기면 가장 오래된 파일을 제거합니다. 양의 정수입니다. |
| `cache-compress` | `"true"`  | 순환된 로그 파일의 압축을 활성화하거나 비활성화합니다. 문자열로 전달하는 불리언 값입니다(`true`, `1`, `0`, `false`). |

## 이중 로깅 캐시 비활성화하기

이중 로깅 캐시를 비활성화하려면 `cache-disabled` 옵션을 사용합니다. 로그를 원격 로깅 시스템으로만 읽고 디버깅 목적으로 `docker logs`를 통해 로그를 읽을 필요가 없는 상황에서는 캐시를 비활성화해 스토리지 공간을 절약할 수 있습니다.

[데몬 구성 파일](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 사용할 때 개별 컨테이너에 대해, 또는 새 컨테이너의 기본값으로 캐싱을 비활성화할 수 있습니다.

다음 예는 데몬 구성 파일을 사용해 [`splunk`](drivers/splunk.md) 로깅 드라이버를 기본값으로 사용하고 캐싱을 비활성화합니다.

```console
$ cat /etc/docker/daemon.json
{
  "log-driver": "splunk",
  "log-opts": {
    "cache-disabled": "true",
    ... (options for "splunk" logging driver)
  }
}
```

!!! note "Note"

    `local`, `json-file`, `journald` 드라이버처럼 로그 읽기를 지원하는 로깅 드라이버에서는 이중 로깅이 사용되지 않으며 이 옵션을 비활성화해도 효과가 없습니다.

## 제한 사항

- 로그를 원격으로 보내는 로깅 드라이버나 플러그인을 사용하는 컨테이너에 네트워크 문제가 있으면 로컬 캐시에 `write`가 발생하지 않습니다.
- 어떤 이유로든(파일 시스템이 가득 참, 쓰기 권한이 제거됨) `logdriver`에 대한 쓰기가 실패하면 캐시 쓰기가 실패하고 데몬 로그에 기록됩니다. 캐시에 대한 로그 항목은 재시도되지 않습니다.
- 파일 쓰기가 느린 경우 컨테이너의 stdio가 블로킹되는 것을 막기 위해 링 버퍼를 사용하므로 기본 구성에서는 일부 로그가 캐시에서 손실될 수 있습니다. 관리자는 데몬이 종료된 동안 이를 복구해야 합니다.
