<!-- 원문: https://docs.docker.com/build/bake/introduction/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Bake 소개

Bake는 팀의 모든 사람이 일관된 방식으로 빌드 구성(CLI 플래그, 환경 변수 등)을 관리할 수 있게 해 주는 `docker build` 명령의 추상화입니다.

Bake는 Buildx CLI에 내장된 명령이므로, Buildx가 설치되어 있으면 `docker buildx bake` 명령으로 bake도 사용할 수 있습니다.

## Bake로 프로젝트 빌드하기

다음은 `docker build` 명령의 간단한 예입니다.

```console
$ docker build -f Dockerfile -t myapp:latest .
```

이 명령은 현재 디렉터리의 Dockerfile을 빌드하고 결과 이미지에 `myapp:latest` 태그를 붙입니다.

같은 빌드 구성을 Bake로 표현하면 다음과 같습니다.

```hcl title="docker-bake.hcl"
target "myapp" {
  context = "."
  dockerfile = "Dockerfile"
  tags = ["myapp:latest"]
}
```

Bake는 빌드 구성을 관리하는 구조화된 방법을 제공하며, 매번 `docker build`의 모든 CLI 플래그를 기억해야 하는 수고를 덜어 줍니다. 이 파일이 있으면 다음을 실행하는 것만으로 이미지를 빌드할 수 있습니다.

```console
$ docker buildx bake myapp
```

단순한 빌드에서는 `docker build`와 `docker buildx bake`의 차이가 크지 않습니다. 하지만 빌드 구성이 복잡해질수록 Bake는 그 복잡성을 관리하는 더 구조화된 방법을 제공하며, 이는 `docker build`의 CLI 플래그로는 관리하기 어렵습니다. 또한 팀 전체에서 빌드 구성을 공유해 모두가 같은 구성으로 일관되게 이미지를 빌드할 수 있는 방법도 제공합니다.

## Bake 파일 형식

Bake 파일은 HCL이나 JSON으로 작성할 수 있습니다. Bake는 [Docker Compose 파일](compose-file.md)을 읽어 각 서비스를 빌드 타깃으로 변환할 수도 있습니다. HCL은 표현력이 가장 뛰어나고 유연한 형식이므로, 이 문서의 예제 대부분과 Bake를 사용하는 프로젝트에서 HCL을 볼 수 있습니다.

타깃에 설정할 수 있는 속성은 `docker build`의 CLI 플래그와 매우 비슷합니다. 예를 들어 다음 `docker build` 명령을 살펴보세요.

```console
$ docker build \
  -f Dockerfile \
  -t myapp:latest \
  --build-arg foo=bar \
  --no-cache \
  --platform linux/amd64,linux/arm64 \
  .
```

이에 해당하는 Bake 구성은 다음과 같습니다.

```hcl title="docker-bake.hcl"
target "myapp" {
  context = "."
  dockerfile = "Dockerfile"
  tags = ["myapp:latest"]
  args = {
    foo = "bar"
  }
  no-cache = true
  platforms = ["linux/amd64", "linux/arm64"]
}
```

!!! tip "Tip"

    VS Code에서 Bake 파일을 더 편하게 편집하고 싶은가요? 린팅, 코드 탐색, 취약점 스캔을 제공하는 [Docker DX](https://marketplace.visualstudio.com/items?itemName=docker.docker) 확장을 확인해 보세요.

## 다음 단계

Bake 사용에 대해 더 알아보려면 다음 주제를 참고하세요.

- Bake에서 [타깃](targets.md)을 정의하고 사용하는 방법을 알아봅니다.
- 타깃에 설정할 수 있는 모든 속성은 [Bake 파일 레퍼런스](reference.md)를 참고하세요.
