<!-- 원문: https://docs.docker.com/reference/cli/docker/system/df/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker system df

| 설명 | docker 디스크 사용량 표시 |
| - | - |
| **사용법** | `docker system df [OPTIONS]` |

## 설명

`docker system df` 명령은 Docker 데몬이 사용하는 디스크 공간의 양에 관한 정보를 표시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--format` |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'table':            열 제목이 있는 표 형식으로 출력(기본값)<br>'table TEMPLATE':   지정한 Go 템플릿을 사용해 표 형식으로 출력<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿으로 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/> 참고 |
| `-v, --verbose` |  | 공간 사용량에 대한 자세한 정보 표시 |

## 예제

기본적으로 이 명령은 사용된 데이터의 요약을 표시합니다.

```console
$ docker system df

TYPE                TOTAL               ACTIVE              SIZE                RECLAIMABLE
Images              5                   2                   16.43 MB            11.63 MB (70%)
Containers          2                   0                   212 B               212 B (100%)
Local Volumes       2                   1                   36 B                0 B (0%)
```

더 자세한 정보를 얻으려면 `-v, --verbose` 플래그를 사용합니다.

```console
$ docker system df -v

Images space usage:

REPOSITORY          TAG                 IMAGE ID            CREATED             SIZE                SHARED SIZE         UNIQUE SIZE         CONTAINERS
my-curl             latest              b2789dd875bf        6 minutes ago       11 MB               11 MB               5 B                 0
my-jq               latest              ae67841be6d0        6 minutes ago       9.623 MB            8.991 MB            632.1 kB            0
<none>              <none>              a0971c4015c1        6 minutes ago       11 MB               11 MB               0 B                 0
alpine              latest              4e38e38c8ce0        9 weeks ago         4.799 MB            0 B                 4.799 MB            1
alpine              3.3                 47cf20d8c26c        9 weeks ago         4.797 MB            4.797 MB            0 B                 1

Containers space usage:

CONTAINER ID        IMAGE               COMMAND             LOCAL VOLUMES       SIZE                CREATED             STATUS                      NAMES
4a7f7eebae0f        alpine:latest       "sh"                1                   0 B                 16 minutes ago      Exited (0) 5 minutes ago    hopeful_yalow
f98f9c2aa1ea        alpine:3.3          "sh"                1                   212 B               16 minutes ago      Exited (0) 48 seconds ago   anon-vol

Local Volumes space usage:

NAME                                                               LINKS               SIZE
07c7bdf3e34ab76d921894c2b834f073721fccfbbcba792aa7648e3a7a664c2e   2                   36 B
my-named-vol                                                       0                   0 B
```

* `SHARED SIZE`는 이미지가 다른 이미지와 공유하는 공간의 양입니다(즉, 공통 데이터).
* `UNIQUE SIZE`는 특정 이미지만 사용하는 공간의 양입니다.
* `SIZE`는 이미지의 가상 크기로, `SHARED SIZE`와 `UNIQUE SIZE`의 합입니다.

!!! note "Note"

    네트워크 정보는 디스크 공간을 소비하지 않으므로 표시되지 않습니다.
