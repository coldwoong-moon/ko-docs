<!-- 원문: https://docs.docker.com/reference/cli/docker/plugin/install/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker plugin install

| 설명 | 플러그인 설치 |
| - | - |
| **사용법** | `docker plugin install [OPTIONS] PLUGIN [KEY=VALUE...]` |

## 설명

플러그인을 설치하고 활성화합니다. Docker는 먼저 Docker 호스트에서 플러그인을 찾습니다. 플러그인이 로컬에 없으면 레지스트리에서 가져옵니다. 플러그인을 배포하는 데 필요한 최소 레지스트리 버전은 2.3.0입니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--alias` |  | 플러그인의 로컬 이름 |
| `--disable` |  | 설치 시 플러그인을 활성화하지 않음 |
| `--grant-all-permissions` |  | 플러그인 실행에 필요한 모든 권한 부여 |

## 예제

다음 예시는 `vieus/sshfs` 플러그인을 설치하고 `DEBUG` 환경 변수를 `1`로 [설정](set.md)합니다. 설치 과정에서는 Docker Hub에서 플러그인을 `pull`하고, 플러그인에 필요한 권한 목록을 수락하라는 메시지를 사용자에게 표시한 다음, 플러그인의 매개변수를 설정하고 플러그인을 활성화합니다.

```console
$ docker plugin install vieux/sshfs DEBUG=1

Plugin "vieux/sshfs" is requesting the following privileges:
 - network: [host]
 - device: [/dev/fuse]
 - capabilities: [CAP_SYS_ADMIN]
Do you grant the above permissions? [y/N] y
vieux/sshfs
```

플러그인이 설치되면 플러그인 목록에 나타납니다.

```console
$ docker plugin ls

ID             NAME                  DESCRIPTION                ENABLED
69553ca1d123   vieux/sshfs:latest    sshFS plugin for Docker    true
```
