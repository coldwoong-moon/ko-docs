<!-- 원문: https://docs.docker.com/reference/cli/docker/container/commit/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container commit

| 설명 | 컨테이너의 변경 사항에서 새 이미지 생성 |
| - | - |
| **사용법** | `docker container commit [OPTIONS] CONTAINER [REPOSITORY[:TAG]]` |
| **별칭** | `docker commit` |

## 설명

컨테이너의 파일 변경 사항이나 설정을 새 이미지로 커밋하면 유용할 수 있습니다. 이를 통해 대화형 셸을 실행하여 컨테이너를 디버그하거나, 작업 중인 데이터 세트를 다른 서버로 내보낼 수 있습니다.

커밋에는 마운트된 볼륨에 포함된 데이터가 포함되지 않습니다.

기본적으로 이미지가 커밋되는 동안 커밋 대상 컨테이너와 그 프로세스는 일시 중지됩니다. 이렇게 하면 커밋을 생성하는 과정에서 데이터가 손상될 가능성이 줄어듭니다. 이 동작을 원하지 않으면 `--pause` 옵션을 false로 설정합니다.

`--change` 옵션은 생성되는 이미지에 `Dockerfile` 명령어를 적용합니다. 지원되는 `Dockerfile` 명령어는 다음과 같습니다. `CMD`|`ENTRYPOINT`|`ENV`|`EXPOSE`|`LABEL`|`ONBUILD`|`USER`|`VOLUME`|`WORKDIR`

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-a, --author` |  | 작성자(예: `John Hannibal Smith <hannibal@a-team.com>`) |
| [`-c, --change`](#change) |  | 생성된 이미지에 Dockerfile 명령어 적용 |
| `-m, --message` |  | 커밋 메시지 |
| `--no-pause` |  | 커밋 중 컨테이너 일시 중지 비활성화 |

## 예제

### 컨테이너 커밋

```console
$ docker ps

CONTAINER ID        IMAGE               COMMAND             CREATED             STATUS              PORTS              NAMES
c3f279d17e0a        ubuntu:24.04        /bin/bash           7 days ago          Up 25 hours                            desperate_dubinsky
197387f1b436        ubuntu:24.04        /bin/bash           7 days ago          Up 25 hours                            focused_hamilton

$ docker commit c3f279d17e0a  svendowideit/testimage:version3

f5283438590d

$ docker images

REPOSITORY                        TAG                 ID                  CREATED             SIZE
svendowideit/testimage            version3            f5283438590d        16 seconds ago      335.7 MB
```

### 새 구성으로 컨테이너 커밋(--change) {#change}

```console
$ docker ps

CONTAINER ID       IMAGE               COMMAND             CREATED             STATUS              PORTS              NAMES
c3f279d17e0a       ubuntu:24.04        /bin/bash           7 days ago          Up 25 hours                            desperate_dubinsky
197387f1b436       ubuntu:24.04        /bin/bash           7 days ago          Up 25 hours                            focused_hamilton

$ docker inspect -f "{{ .Config.Env }}" c3f279d17e0a

[HOME=/ PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin]

$ docker commit --change "ENV DEBUG=true" c3f279d17e0a  svendowideit/testimage:version3

f5283438590d

$ docker inspect -f "{{ .Config.Env }}" f5283438590d

[HOME=/ PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin DEBUG=true]
```

### 새 `CMD` 및 `EXPOSE` 명령어로 컨테이너 커밋

```console
$ docker ps

CONTAINER ID        IMAGE               COMMAND             CREATED             STATUS              PORTS              NAMES
c3f279d17e0a        ubuntu:24.04        /bin/bash           7 days ago          Up 25 hours                            desperate_dubinsky
197387f1b436        ubuntu:24.04        /bin/bash           7 days ago          Up 25 hours                            focused_hamilton

$ docker commit --change='CMD ["apachectl", "-DFOREGROUND"]' -c "EXPOSE 80" c3f279d17e0a  svendowideit/testimage:version4

f5283438590d

$ docker run -d svendowideit/testimage:version4

89373736e2e7f00bc149bd783073ac43d0507da250e999f3f1036e0db60817c0

$ docker ps

CONTAINER ID        IMAGE               COMMAND                 CREATED             STATUS              PORTS              NAMES
89373736e2e7        testimage:version4  "apachectl -DFOREGROU"  3 seconds ago       Up 2 seconds        80/tcp             distracted_fermat
c3f279d17e0a        ubuntu:24.04        /bin/bash               7 days ago          Up 25 hours                            desperate_dubinsky
197387f1b436        ubuntu:24.04        /bin/bash               7 days ago          Up 25 hours                            focused_hamilton
```
