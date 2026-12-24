<!-- 원문: https://docs.docker.com/reference/cli/docker/image/push/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker image push

| 설명 | 레지스트리에 이미지 업로드 |
| - | - |
| **사용법** | `docker image push [OPTIONS] NAME[:TAG]` |
| **별칭** | `docker push` |

## 설명

`docker image push`를 사용해 이미지를 [Docker Hub](https://hub.docker.com) 레지스트리나 자체 호스팅 레지스트리에 공유합니다.

유효한 이미지 이름과 태그 이름에 대한 자세한 내용은 [`docker image tag`](tag.md) 레퍼런스를 참고하세요.

터미널에서 실행 중일 때 `CTRL-c`를 누르는 등의 방법으로 `docker image push` 프로세스를 종료하면 푸시 작업이 종료됩니다.

docker push 중에는 압축되지 않은 크기를 나타내는 진행률 표시줄이 표시됩니다. 실제로 푸시되는 데이터는 전송 전에 압축되므로 업로드된 크기는 진행률 표시줄에 반영되지 않습니다.

레지스트리 자격 증명은 [docker login](../login.md)으로 관리합니다.

### 동시 업로드

기본적으로 Docker 데몬은 이미지의 레이어를 한 번에 다섯 개씩 푸시합니다. 대역폭이 낮은 연결을 사용하면 타임아웃 문제가 발생할 수 있으며, `--max-concurrent-uploads` 데몬 옵션으로 이 값을 낮출 수 있습니다. 자세한 내용은 [데몬 문서](../../dockerd.md)를 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-a, --all-tags`](#all-tags) |  | 이미지의 모든 태그를 저장소에 푸시 |
| `--platform` |  | (API 1.46+) 플랫폼별 매니페스트를 단일 플랫폼 이미지로 레지스트리에 푸시합니다.<br>이미지 인덱스는 푸시되지 않으므로 증명을 포함한 다른 매니페스트는 보존되지 않습니다.<br>'os[/arch[/variant]]': 명시적 플랫폼(예: linux/amd64) |
| `-q, --quiet` |  | 자세한 출력 숨기기 |

## 예제

### 새 이미지를 레지스트리에 푸시하기

먼저 ([`docker container
ls`](../container/ls.md)를 사용해) 컨테이너 ID를 찾은 다음 새 이미지 이름으로 커밋해 새 이미지를 저장합니다. 이미지 이름에는 `a-z0-9-_.`만 허용됩니다.

```console
$ docker container commit c16378f943fe rhel-httpd:latest
```

이제 이미지 ID를 사용해 이미지를 레지스트리에 푸시합니다. 이 예제에서 레지스트리는 `registry-host`라는 호스트에 있으며 포트 `5000`에서 수신 대기합니다. 이렇게 하려면 레지스트리의 호스트 이름 또는 IP 주소와 포트로 이미지에 태그를 지정합니다.

```console
$ docker image tag rhel-httpd:latest registry-host:5000/myadmin/rhel-httpd:latest

$ docker image push registry-host:5000/myadmin/rhel-httpd:latest
```

다음을 실행해 제대로 되었는지 확인합니다.

```console
$ docker image ls
```

`rhel-httpd`와 `registry-host:5000/myadmin/rhel-httpd`가 모두 나열되어야 합니다.

### 이미지의 모든 태그 푸시하기(-a, --all-tags) {#all-tags}

로컬 이미지의 모든 태그를 푸시하려면 `-a`(또는 `--all-tags`) 옵션을 사용합니다.

다음 예제는 이미지에 여러 태그를 만들고 그 태그를 모두 Docker Hub에 푸시합니다.

```console
$ docker image tag myimage registry-host:5000/myname/myimage:latest
$ docker image tag myimage registry-host:5000/myname/myimage:v1.0.1
$ docker image tag myimage registry-host:5000/myname/myimage:v1.0
$ docker image tag myimage registry-host:5000/myname/myimage:v1
```

이제 이미지에 여러 이름으로 태그가 지정되었습니다.

```console
$ docker image ls

REPOSITORY                          TAG        IMAGE ID       CREATED      SIZE
myimage                             latest     6d5fcfe5ff17   2 hours ago  1.22MB
registry-host:5000/myname/myimage   latest     6d5fcfe5ff17   2 hours ago  1.22MB
registry-host:5000/myname/myimage   v1         6d5fcfe5ff17   2 hours ago  1.22MB
registry-host:5000/myname/myimage   v1.0       6d5fcfe5ff17   2 hours ago  1.22MB
registry-host:5000/myname/myimage   v1.0.1     6d5fcfe5ff17   2 hours ago  1.22MB
```

`--all-tags` 옵션을 사용해 푸시하면 `registry-host:5000/myname/myimage` 이미지의 모든 태그가 푸시됩니다.

```console
$ docker image push --all-tags registry-host:5000/myname/myimage

The push refers to repository [registry-host:5000/myname/myimage]
195be5f8be1d: Pushed
latest: digest: sha256:edafc0a0fb057813850d1ba44014914ca02d671ae247107ca70c94db686e7de6 size: 4527
195be5f8be1d: Layer already exists
v1: digest: sha256:edafc0a0fb057813850d1ba44014914ca02d671ae247107ca70c94db686e7de6 size: 4527
195be5f8be1d: Layer already exists
v1.0: digest: sha256:edafc0a0fb057813850d1ba44014914ca02d671ae247107ca70c94db686e7de6 size: 4527
195be5f8be1d: Layer already exists
v1.0.1: digest: sha256:edafc0a0fb057813850d1ba44014914ca02d671ae247107ca70c94db686e7de6 size: 4527
```
