<!-- 원문: https://docs.docker.com/build/builders/drivers/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 드라이버

빌드 드라이버는 BuildKit 백엔드를 어디에서 어떻게 실행할지에 대한 구성입니다. 드라이버 설정은 사용자 지정할 수 있으며 빌더를 세밀하게 제어할 수 있게 합니다. Buildx는 다음 드라이버를 지원합니다.

- `docker`: Docker 데몬에 번들된 BuildKit 라이브러리를 사용합니다.
- `docker-container`: Docker를 사용해 전용 BuildKit 컨테이너를 만듭니다.
- `cloud`: Docker Build Cloud의 관리형 빌더에 연결합니다.
- `kubernetes`: Kubernetes 클러스터에 BuildKit 파드를 만듭니다.
- `remote`: 수동으로 관리하는 BuildKit 데몬에 직접 연결합니다.

드라이버마다 지원하는 사용 사례가 다릅니다. 기본 `docker` 드라이버는 단순성과 사용 편의성을 우선합니다. 캐싱과 출력 형식 같은 고급 기능에 대한 지원이 제한적이며 구성할 수 없습니다. 다른 드라이버는 더 유연하고 고급 시나리오를 더 잘 처리합니다.

다음 표는 드라이버 간의 몇 가지 차이를 정리한 것입니다.

| 기능                         |  `docker`   | `docker-container` |     `cloud`      | `kubernetes` |      `remote`      |
| :--------------------------- | :---------: | :----------------: | :--------------: | :----------: | :----------------: |
| **이미지 자동 로드**         |     ✅      |                    |      조건부      |              |                    |
| **캐시 내보내기**            |     ✅\*     |         ✅         |        ✅        |      ✅      |         ✅         |
| **타르볼 출력**              |             |         ✅         |        ✅        |      ✅      |         ✅         |
| **다중 아키텍처 이미지**     |             |         ✅         |        ✅        |      ✅      |         ✅         |
| **BuildKit 구성**            |             |         ✅         |  Docker가 관리   |      ✅      |   외부에서 관리    |

\* _`docker` 드라이버는 모든 캐시 내보내기 옵션을 지원하지는 않습니다. 자세한 내용은 [캐시 스토리지 백엔드](../../cache/backends/index.md)를 참고하세요._

## 로컬 이미지 저장소에 로드하기

`docker` 드라이버는 이미지를 로컬 이미지 저장소에 자동으로 로드합니다. Docker Build Cloud에서는 출력을 지정하지 않으면 태그가 없는 결과가 클라우드 빌드 캐시에 남습니다. 대신 `--tag`를 사용하면 빌드가 단일 플랫폼을 대상으로 하고 하나의 클라우드 노드에서 실행될 때 이미지가 자동으로 로드됩니다. 다른 드라이버에서는 출력을 지정하지 않으면 빌드 결과가 빌드 캐시에 남습니다.

결과를 자동으로 로드하지 않는 드라이버를 사용해 이미지를 빌드하려면 빌드 명령에 `--load` 플래그를 사용합니다.

```console
$ docker buildx build --load -t <image> --builder=container .
...
=> exporting to oci image format                                                                                                      7.7s
=> => exporting layers                                                                                                                4.9s
=> => exporting manifest sha256:4e4ca161fa338be2c303445411900ebbc5fc086153a0b846ac12996960b479d3                                      0.0s
=> => exporting config sha256:adf3eec768a14b6e183a1010cb96d91155a82fd722a1091440c88f3747f1f53f                                        0.0s
=> => sending tarball                                                                                                                 2.8s
=> importing to docker
```

이 옵션을 사용하면 빌드가 끝난 뒤 이미지 저장소에서 이미지를 사용할 수 있습니다.

```console
$ docker image ls
REPOSITORY                       TAG               IMAGE ID       CREATED             SIZE
<image>                          latest            adf3eec768a1   2 minutes ago       197MB
```

### 기본적으로 로드하기

**요구 사항:** Docker Buildx [0.14.0](https://github.com/docker/buildx/releases/tag/v0.14.0) 이상

사용자 지정 빌드 드라이버가 기본 `docker` 드라이버와 비슷하게 동작해 기본적으로 이미지를 로컬 이미지 저장소에 로드하도록 구성할 수 있습니다. 이렇게 하려면 빌더를 만들 때 `default-load` 드라이버 옵션을 설정합니다.

```console
$ docker buildx create --driver-opt default-load=true
```

`docker` 드라이버와 마찬가지로 `--output`으로 다른 출력 형식을 지정하면, `--output type=docker`도 명시적으로 지정하거나 `--load` 플래그를 사용하지 않는 한 결과가 이미지 저장소에 로드되지 않는다는 점에 유의하세요.

## 다음 단계

각 드라이버에 대해 읽어 보세요.

- [Docker 드라이버](docker.md)
- [Docker container 드라이버](docker-container.md)
- [Cloud 드라이버](cloud.md)
- [Kubernetes 드라이버](kubernetes.md)
- [Remote 드라이버](remote.md)
