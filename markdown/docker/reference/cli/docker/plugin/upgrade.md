<!-- 원문: https://docs.docker.com/reference/cli/docker/plugin/upgrade/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker plugin upgrade

| 설명 | 기존 플러그인 업그레이드 |
| - | - |
| **사용법** | `docker plugin upgrade [OPTIONS] PLUGIN [REMOTE]` |

## 설명

기존 플러그인을 지정한 원격 플러그인 이미지로 업그레이드합니다. 원격 이미지를 지정하지 않으면 Docker가 현재 이미지를 다시 가져와 업데이트된 버전을 사용합니다. 플러그인에 대한 기존 참조는 모두 계속 동작합니다. 업그레이드를 실행하기 전에 플러그인을 비활성화해야 합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--grant-all-permissions` |  | 플러그인 실행에 필요한 모든 권한 부여 |
| `--skip-remote-check` |  | 지정한 원격 플러그인이 기존 플러그인 이미지와 일치하는지 확인하지 않음 |

## 예제

다음 예시는 `vieus/sshfs` 플러그인을 설치하고, 이를 사용해 볼륨을 생성하고 사용한 다음, 플러그인을 업그레이드합니다.

```console
$ docker plugin install vieux/sshfs DEBUG=1

Plugin "vieux/sshfs:next" is requesting the following privileges:
 - network: [host]
 - device: [/dev/fuse]
 - capabilities: [CAP_SYS_ADMIN]
Do you grant the above permissions? [y/N] y
vieux/sshfs:next

$ docker volume create -d vieux/sshfs:next -o sshcmd=root@1.2.3.4:/tmp/shared -o password=XXX sshvolume

sshvolume

$ docker run -it -v sshvolume:/data alpine sh -c "touch /data/hello"

$ docker plugin disable -f vieux/sshfs:next

viex/sshfs:next

# Here docker volume ls doesn't show 'sshfsvolume', since the plugin is disabled
$ docker volume ls

DRIVER              VOLUME NAME

$ docker plugin upgrade vieux/sshfs:next vieux/sshfs:next

Plugin "vieux/sshfs:next" is requesting the following privileges:
 - network: [host]
 - device: [/dev/fuse]
 - capabilities: [CAP_SYS_ADMIN]
Do you grant the above permissions? [y/N] y
Upgrade plugin vieux/sshfs:next to vieux/sshfs:next

$ docker plugin enable vieux/sshfs:next

viex/sshfs:next

$ docker volume ls

DRIVER              VOLUME NAME
viuex/sshfs:next    sshvolume

$ docker run -it -v sshvolume:/data alpine sh -c "ls /data"

hello
```
