<!-- 원문: https://docs.docker.com/reference/cli/docker/manifest/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker manifest

| 설명 | Docker 이미지 매니페스트와 매니페스트 목록 관리 |
| - | - |
| **사용법** | `docker manifest COMMAND` |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

`docker manifest` 명령 자체는 아무 작업도 수행하지 않습니다. 매니페스트나 매니페스트 목록에 대한 작업을 하려면 하위 명령 중 하나를 사용해야 합니다.

단일 매니페스트는 레이어, 크기, 다이제스트 같은 이미지에 대한 정보입니다. `docker manifest` 명령은 이미지가 어떤 OS와 아키텍처용으로 빌드되었는지 같은 추가 정보도 제공합니다.

매니페스트 목록은 하나 이상(이상적으로는 둘 이상)의 이미지 이름을 지정해 만드는 이미지 레이어의 목록입니다. 만든 후에는 예를 들어 `docker pull`과 `docker run` 명령에서 이미지 이름과 같은 방식으로 사용할 수 있습니다.

이상적으로 매니페스트 목록은 서로 다른 os/arch 조합에 대해 기능이 동일한 이미지들로 만듭니다. 이런 이유로 매니페스트 목록을 흔히 "멀티 아키텍처 이미지"라고 합니다. 하지만 사용자는 AMD64의 Windows용 이미지 하나와 AMD64의 Darwin용 이미지 하나처럼 두 이미지를 가리키는 매니페스트 목록을 만들 수도 있습니다.

### manifest inspect

```console
$ docker manifest inspect --help

Usage:  docker manifest inspect [OPTIONS] [MANIFEST_LIST] MANIFEST

Display an image manifest, or manifest list

Options:
      --help       Print usage
      --insecure   Allow communication with an insecure registry
  -v, --verbose    Output additional info including layers and platform
```

### manifest create

```console
Usage:  docker manifest create MANIFEST_LIST MANIFEST [MANIFEST...]

Create a local manifest list for annotating and pushing to a registry

Options:
  -a, --amend      Amend an existing manifest list
      --insecure   Allow communication with an insecure registry
      --help       Print usage
```

### manifest annotate

```console
Usage:  docker manifest annotate [OPTIONS] MANIFEST_LIST MANIFEST

Add additional information to a local image manifest

Options:
      --arch string               Set architecture
      --help                      Print usage
      --os string                 Set operating system
      --os-version string         Set operating system version
      --os-features stringSlice   Set operating system feature
      --variant string            Set architecture variant

```

### manifest push

```console
Usage:  docker manifest push [OPTIONS] MANIFEST_LIST

Push a manifest list to a repository

Options:
      --help       Print usage
      --insecure   Allow push to an insecure registry
  -p, --purge      Remove the local manifest list after push
```

### 안전하지 않은 레지스트리 사용하기

manifest 명령은 오직 레지스트리와만 상호 작용합니다. 따라서 허용된 안전하지 않은 레지스트리의 목록을 엔진에 조회할 방법이 없습니다. CLI가 안전하지 않은 레지스트리와 상호 작용할 수 있도록 일부 `docker manifest` 명령에는 `--insecure` 플래그가 있습니다. 레지스트리를 조회하는 `create` 같은 각 트랜잭션마다 `--insecure` 플래그를 지정해야 합니다. 이 플래그는 이 레지스트리 호출에서 누락된 인증서나 자체 서명된 인증서 같은 보안 문제를 무시해도 된다고 CLI에 알립니다. 마찬가지로 안전하지 않은 레지스트리로 `manifest push`할 때도 `--insecure` 플래그를 지정해야 합니다. 안전하지 않은 레지스트리에 이 플래그를 사용하지 않으면 manifest 명령은 기본 요구 사항을 충족하는 레지스트리를 찾지 못합니다.

## 예제

### 이미지의 매니페스트 객체 검사하기

```console
$ docker manifest inspect hello-world
{
        "schemaVersion": 2,
        "mediaType": "application/vnd.docker.distribution.manifest.v2+json",
        "config": {
                "mediaType": "application/vnd.docker.container.image.v1+json",
                "size": 1520,
                "digest": "sha256:1815c82652c03bfd8644afda26fb184f2ed891d921b20a0703b46768f9755c57"
        },
        "layers": [
                {
                        "mediaType": "application/vnd.docker.image.rootfs.diff.tar.gzip",
                        "size": 972,
                        "digest": "sha256:b04784fba78d739b526e27edc02a5a8cd07b1052e9283f5fc155828f4b614c28"
                }
        ]
}
```

### 이미지의 매니페스트를 검사하고 os/arch 정보 가져오기

`docker manifest inspect` 명령은 이미지의 이름(Ref)과 아키텍처 및 OS(Platform)를 제공하는 선택적 `--verbose` 플래그를 받습니다.

이미지 이름을 받는 다른 Docker 명령과 마찬가지로, 태그를 붙이거나 붙이지 않고, 또는 다이제스트(예: `hello-world@sha256:f3b3b28a45160805bb16542c9531888519430e9e6d6ffc09d72261b0d26ff74f`)로 이미지를 참조할 수 있습니다.

다음은 `--verbose` 플래그로 이미지의 매니페스트를 검사하는 예입니다.

```console
$ docker manifest inspect --verbose hello-world
{
        "Ref": "docker.io/library/hello-world:latest",
        "Digest": "sha256:f3b3b28a45160805bb16542c9531888519430e9e6d6ffc09d72261b0d26ff74f",
        "SchemaV2Manifest": {
                "schemaVersion": 2,
                "mediaType": "application/vnd.docker.distribution.manifest.v2+json",
                "config": {
                        "mediaType": "application/vnd.docker.container.image.v1+json",
                        "size": 1520,
                        "digest": "sha256:1815c82652c03bfd8644afda26fb184f2ed891d921b20a0703b46768f9755c57"
                },
                "layers": [
                        {
                                "mediaType": "application/vnd.docker.image.rootfs.diff.tar.gzip",
                                "size": 972,
                                "digest": "sha256:b04784fba78d739b526e27edc02a5a8cd07b1052e9283f5fc155828f4b614c28"
                        }
                ]
        },
        "Platform": {
                "architecture": "amd64",
                "os": "linux"
        }
}
```

### 매니페스트 목록을 만들고 푸시하기

매니페스트 목록을 만들려면 먼저 매니페스트 목록에 포함할 구성 이미지를 지정해 로컬에서 매니페스트 목록을 `create`합니다. 이 목록은 레지스트리에 푸시된다는 점을 기억하세요. 따라서 docker 레지스트리가 아닌 다른 레지스트리에 푸시하려면 레지스트리 이름 또는 IP와 포트를 포함해 매니페스트 목록을 만들어야 합니다. 이는 이미지에 태그를 지정해 외부 레지스트리에 푸시하는 것과 비슷합니다.

매니페스트 목록의 로컬 사본을 만든 후에는 선택적으로 `annotate`할 수 있습니다. 허용되는 어노테이션은 아키텍처와 운영 체제(이미지의 현재 값을 재정의), os 기능, 아키텍처 변형입니다.

마지막으로 매니페스트 목록을 원하는 레지스트리에 `push`해야 합니다. 아래에는 이 세 명령에 대한 설명과 모두 함께 사용하는 예제가 있습니다.

```console
$ docker manifest create 45.55.81.106:5000/coolapp:v1 \
    45.55.81.106:5000/coolapp-ppc64le-linux:v1 \
    45.55.81.106:5000/coolapp-arm-linux:v1 \
    45.55.81.106:5000/coolapp-amd64-linux:v1 \
    45.55.81.106:5000/coolapp-amd64-windows:v1

Created manifest list 45.55.81.106:5000/coolapp:v1
```

```console
$ docker manifest annotate 45.55.81.106:5000/coolapp:v1 45.55.81.106:5000/coolapp-arm-linux --arch arm
```

```console
$ docker manifest push 45.55.81.106:5000/coolapp:v1
Pushed manifest 45.55.81.106:5000/coolapp@sha256:9701edc932223a66e49dd6c894a11db8c2cf4eccd1414f1ec105a623bf16b426 with digest: sha256:f67dcc5fc786f04f0743abfe0ee5dae9bd8caf8efa6c8144f7f2a43889dc513b
Pushed manifest 45.55.81.106:5000/coolapp@sha256:f3b3b28a45160805bb16542c9531888519430e9e6d6ffc09d72261b0d26ff74f with digest: sha256:b64ca0b60356a30971f098c92200b1271257f100a55b351e6bbe985638352f3a
Pushed manifest 45.55.81.106:5000/coolapp@sha256:39dc41c658cf25f33681a41310372f02728925a54aac3598310bfb1770615fc9 with digest: sha256:df436846483aff62bad830b730a0d3b77731bcf98ba5e470a8bbb8e9e346e4e8
Pushed manifest 45.55.81.106:5000/coolapp@sha256:f91b1145cd4ac800b28122313ae9e88ac340bb3f1e3a4cd3e59a3648650f3275 with digest: sha256:5bb8e50aa2edd408bdf3ddf61efb7338ff34a07b762992c9432f1c02fc0e5e62
sha256:050b213d49d7673ba35014f21454c573dcbec75254a08f4a7c34f66a47c06aba

```

### 매니페스트 목록 검사하기

```console
$ docker manifest inspect coolapp:v1
{
   "schemaVersion": 2,
   "mediaType": "application/vnd.docker.distribution.manifest.list.v2+json",
   "manifests": [
      {
         "mediaType": "application/vnd.docker.distribution.manifest.v2+json",
         "size": 424,
         "digest": "sha256:f67dcc5fc786f04f0743abfe0ee5dae9bd8caf8efa6c8144f7f2a43889dc513b",
         "platform": {
            "architecture": "arm",
            "os": "linux"
         }
      },
      {
         "mediaType": "application/vnd.docker.distribution.manifest.v2+json",
         "size": 424,
         "digest": "sha256:b64ca0b60356a30971f098c92200b1271257f100a55b351e6bbe985638352f3a",
         "platform": {
            "architecture": "amd64",
            "os": "linux"
         }
      },
      {
         "mediaType": "application/vnd.docker.distribution.manifest.v2+json",
         "size": 425,
         "digest": "sha256:df436846483aff62bad830b730a0d3b77731bcf98ba5e470a8bbb8e9e346e4e8",
         "platform": {
            "architecture": "ppc64le",
            "os": "linux"
         }
      },
      {
         "mediaType": "application/vnd.docker.distribution.manifest.v2+json",
         "size": 425,
         "digest": "sha256:5bb8e50aa2edd408bdf3ddf61efb7338ff34a07b762992c9432f1c02fc0e5e62",
         "platform": {
            "architecture": "s390x",
            "os": "linux"
         }
      }
   ]
}
```

### 안전하지 않은 레지스트리에 푸시하기

다음은 안전하지 않은 것으로 알려진 레지스트리를 사용해 매니페스트 목록을 만들고 푸시하는 예입니다.

```console
$ docker manifest create --insecure myprivateregistry.mycompany.com/repo/image:1.0 \
    myprivateregistry.mycompany.com/repo/image-linux-ppc64le:1.0 \
    myprivateregistry.mycompany.com/repo/image-linux-s390x:1.0 \
    myprivateregistry.mycompany.com/repo/image-linux-arm:1.0 \
    myprivateregistry.mycompany.com/repo/image-linux-armhf:1.0 \
    myprivateregistry.mycompany.com/repo/image-windows-amd64:1.0 \
    myprivateregistry.mycompany.com/repo/image-linux-amd64:1.0

$ docker manifest push --insecure myprivateregistry.mycompany.com/repo/image:tag
```

!!! note "Note"

    어노테이션은 로컬에 저장된 매니페스트 목록 사본에 추가되므로, 매니페스트 목록에 어노테이션을 추가할 때는 `--insecure` 플래그가 필요하지 않습니다. 로컬에 저장된 매니페스트 목록에 `docker manifest inspect`를 수행하는 경우에도 `--insecure` 플래그를 생략할 수 있습니다. 엔진은 `docker pull`에서 로컬에 저장된 매니페스트 목록을 절대 사용하지 않는다는 점을 기억하세요.

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker manifest annotate`](annotate.md) | 로컬 이미지 매니페스트에 추가 정보 추가 |
| [`docker manifest create`](create.md) | 어노테이션을 추가하고 레지스트리에 푸시할 로컬 매니페스트 목록 생성 |
| [`docker manifest inspect`](inspect.md) | 이미지 매니페스트 또는 매니페스트 목록 표시 |
| [`docker manifest push`](push.md) | 매니페스트 목록을 저장소에 푸시 |
| [`docker manifest rm`](rm.md) | 로컬 스토리지에서 하나 이상의 매니페스트 목록 삭제 |
