<!-- 원문: https://docs.docker.com/reference/cli/docker/container/stats/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container stats

| 설명 | 컨테이너의 리소스 사용 통계를 실시간 스트림으로 표시 |
| - | - |
| **사용법** | `docker container stats [OPTIONS] [CONTAINER...]` |
| **별칭** | `docker stats` |

## 설명

`docker stats` 명령은 실행 중인 컨테이너의 실시간 데이터 스트림을 반환합니다. 데이터를 하나 이상의 특정 컨테이너로 제한하려면 컨테이너 이름 또는 ID 목록을 공백으로 구분해 지정합니다. 중지된 컨테이너도 지정할 수 있지만, 중지된 컨테이너는 데이터를 반환하지 않습니다.

컨테이너의 리소스 사용량에 대한 더 자세한 정보가 필요하면 `/containers/(id)/stats` API 엔드포인트를 사용합니다.

!!! note "Note"

    Linux에서 Docker CLI는 전체 메모리 사용량에서 캐시 사용량을 뺀 값을 메모리 사용량으로 보고합니다. API는 이런 계산을 하지 않고, 클라이언트가 필요에 맞게 데이터를 사용할 수 있도록 전체 메모리 사용량과 캐시가 차지하는 양을 제공합니다. cgroup v1 호스트에서 캐시 사용량은 `memory.stat` 파일의 `total_inactive_file` 필드 값으로 정의됩니다.

    Docker 19.03 이하에서는 캐시 사용량이 `cache` 필드의 값으로 정의되었습니다. cgroup v2 호스트에서 캐시 사용량은 `inactive_file` 필드 값으로 정의됩니다.

!!! note "Note"

    `PIDS` 열에는 해당 컨테이너가 만든 프로세스와 커널 스레드의 수가 표시됩니다. 스레드는 Linux 커널에서 사용하는 용어입니다. 같은 뜻의 다른 용어로는 "경량 프로세스(lightweight process)"나 "커널 태스크(kernel task)" 등이 있습니다. `PIDS` 열의 숫자가 크지만 (`ps`나 `top`이 보고하는) 프로세스 수가 적다면, 컨테이너 안의 무언가가 많은 스레드를 만들고 있을 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --all` |  | 모든 컨테이너 표시(기본값은 실행 중인 컨테이너만 표시) |
| [`--format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'table':            열 머리글이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용해 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿을 사용해 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/>을 참고하세요 |
| `--no-stream` |  | 통계 스트리밍을 비활성화하고 첫 번째 결과만 가져오기 |
| `--no-trunc` |  | 출력을 자르지 않기 |

## 예제

Linux 데몬을 대상으로 실행 중인 모든 컨테이너에 `docker stats`를 실행합니다.

```console
$ docker stats

CONTAINER ID        NAME                                    CPU %               MEM USAGE / LIMIT     MEM %               NET I/O             BLOCK I/O           PIDS
b95a83497c91        awesome_brattain                        0.28%               5.629MiB / 1.952GiB   0.28%               916B / 0B           147kB / 0B          9
67b2525d8ad1        foobar                                  0.00%               1.727MiB / 1.952GiB   0.09%               2.48kB / 0B         4.11MB / 0B         2
e5c383697914        test-1951.1.kay7x1lh1twk9c0oig50sd5tr   0.00%               196KiB / 1.952GiB     0.01%               71.2kB / 0B         770kB / 0B          1
4bda148efbc0        random.1.vnc8on831idyr42slu578u3cr      0.00%               1.672MiB / 1.952GiB   0.08%               110kB / 0B          578kB / 0B          2
```

[`--format`으로 형식 문자열을 지정](#format)하지 않으면 다음 열이 표시됩니다.

| 열 이름               | 설명                                                                                   |
|---------------------------|-----------------------------------------------------------------------------------------------|
| `CONTAINER ID`와 `Name` | 컨테이너의 ID와 이름                                                              |
| `CPU %`와 `MEM %`       | 컨테이너가 사용 중인 호스트 CPU와 메모리의 비율                            |
| `MEM USAGE / LIMIT`       | 컨테이너가 사용 중인 전체 메모리와 사용이 허용된 전체 메모리 양  |
| `NET I/O`                 | 컨테이너가 네트워크 인터페이스로 받고 보낸 데이터의 양             |
| `BLOCK I/O`               | 컨테이너가 호스트의 블록 장치에 쓰고 읽은 데이터의 양       |
| `PIDs`                    | 컨테이너가 만든 프로세스 또는 스레드의 수                                  |

Linux 데몬을 대상으로 이름과 ID를 지정해 여러 컨테이너에 `docker stats`를 실행합니다.

```console
$ docker stats awesome_brattain 67b2525d8ad1

CONTAINER ID        NAME                CPU %               MEM USAGE / LIMIT     MEM %               NET I/O             BLOCK I/O           PIDS
b95a83497c91        awesome_brattain    0.28%               5.629MiB / 1.952GiB   0.28%               916B / 0B           147kB / 0B          9
67b2525d8ad1        foobar              0.00%               1.727MiB / 1.952GiB   0.09%               2.48kB / 0B         4.11MB / 0B         2
```

이름이 `nginx`인 컨테이너에 `docker stats`를 실행하고 `json` 형식으로 출력을 받습니다.

```console
$ docker stats nginx --no-stream --format "{{ json . }}"
{"BlockIO":"0B / 13.3kB","CPUPerc":"0.03%","Container":"nginx","ID":"ed37317fbf42","MemPerc":"0.24%","MemUsage":"2.352MiB / 982.5MiB","Name":"nginx","NetIO":"539kB / 606kB","PIDs":"2"}
```

모든 컨테이너(실행 중인 것과 중지된 것)에 사용자 지정 형식으로 `docker stats`를 실행합니다.

```console
$ docker stats --all --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}" fervent_panini 5acfcb1b4fd1 humble_visvesvaraya big_heisenberg

CONTAINER                CPU %               MEM USAGE / LIMIT
fervent_panini           0.00%               56KiB / 15.57GiB
5acfcb1b4fd1             0.07%               32.86MiB / 15.57GiB
humble_visvesvaraya      0.00%               0B / 0B
big_heisenberg           0.00%               0B / 0B
```

위 예제에서 `humble_visvesvaraya`와 `big_heisenberg`는 중지된 컨테이너입니다.

Windows 데몬을 대상으로 실행 중인 모든 컨테이너에 `docker stats`를 실행합니다.

```powershell
PS E:\> docker stats
CONTAINER ID        CPU %               PRIV WORKING SET    NET I/O             BLOCK I/O
09d3bb5b1604        6.61%               38.21 MiB           17.1 kB / 7.73 kB   10.7 MB / 3.57 MB
9db7aa4d986d        9.19%               38.26 MiB           15.2 kB / 7.65 kB   10.6 MB / 3.3 MB
3f214c61ad1d        0.00%               28.64 MiB           64 kB / 6.84 kB     4.42 MB / 6.93 MB
```

Windows 데몬을 대상으로 이름과 ID를 지정해 여러 컨테이너에 `docker stats`를 실행합니다.

```powershell
PS E:\> docker ps -a
CONTAINER ID        NAME                IMAGE               COMMAND             CREATED             STATUS              PORTS               NAMES
3f214c61ad1d        awesome_brattain    nanoserver          "cmd"               2 minutes ago       Up 2 minutes                            big_minsky
9db7aa4d986d        mad_wilson          windowsservercore   "cmd"               2 minutes ago       Up 2 minutes                            mad_wilson
09d3bb5b1604        fervent_panini      windowsservercore   "cmd"               2 minutes ago       Up 2 minutes                            affectionate_easley

PS E:\> docker stats 3f214c61ad1d mad_wilson
CONTAINER ID        NAME                CPU %               PRIV WORKING SET    NET I/O             BLOCK I/O
3f214c61ad1d        awesome_brattain    0.00%               46.25 MiB           76.3 kB / 7.92 kB   10.3 MB / 14.7 MB
9db7aa4d986d        mad_wilson          9.59%               40.09 MiB           27.6 kB / 8.81 kB   17 MB / 20.1 MB
```

### 출력 형식 지정(--format) {#format}

형식 지정 옵션(`--format`)은 Go 템플릿을 사용해 컨테이너 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 플레이스홀더  | 설명                                  |
|--------------|----------------------------------------------|
| `.Container` | 컨테이너 이름 또는 ID(사용자 입력)            |
| `.Name`      | 컨테이너 이름                               |
| `.ID`        | 컨테이너 ID                                 |
| `.CPUPerc`   | CPU 사용률                               |
| `.MemUsage`  | 메모리 사용량                                 |
| `.NetIO`     | 네트워크 IO                                   |
| `.BlockIO`   | 블록 IO                                     |
| `.MemPerc`   | 메모리 사용률(Windows에서는 사용할 수 없음) |
| `.PIDs`      | PID 수(Windows에서는 사용할 수 없음)    |

`--format` 옵션을 사용하면 `stats` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시어를 사용한 경우 열 머리글도 함께 포함합니다.

다음 예제는 머리글이 없는 템플릿을 사용해 모든 이미지의 `Container`와 `CPUPerc` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker stats --format "{{.Container}}: {{.CPUPerc}}"

09d3bb5b1604: 6.61%
9db7aa4d986d: 9.19%
3f214c61ad1d: 0.00%
```

모든 컨테이너의 통계를 이름, CPU 사용률, 메모리 사용량과 함께 표 형식으로 나열하려면 다음과 같이 사용할 수 있습니다.

```console
$ docker stats --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}"

CONTAINER           CPU %               PRIV WORKING SET
1285939c1fd3        0.07%               796 KiB / 64 MiB
9c76f7834ae2        0.07%               2.746 MiB / 64 MiB
d1ea048f04e4        0.03%               4.583 MiB / 64 MiB
```

기본 형식은 다음과 같습니다.

Linux:

```text
"table {{.ID}}\t{{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}\t{{.NetIO}}\t{{.BlockIO}}\t{{.PIDs}}"
```

Windows:

```text
"table {{.ID}}\t{{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}\t{{.BlockIO}}"
```
