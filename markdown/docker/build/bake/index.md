<!-- 원문: https://docs.docker.com/build/bake/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Bake

Bake는 복잡한 CLI 표현식을 지정하는 대신 선언적 파일로 빌드 구성을 정의할 수 있게 해 주는 Docker Buildx의 기능입니다. 한 번의 호출로 여러 빌드를 동시에 실행할 수도 있습니다.

Bake 파일은 HCL 형식이나 JSON 형식으로 작성할 수 있습니다. Bake는 [Docker Compose 파일](compose-file.md)로 직접 빌드할 수도 있습니다. 다음은 HCL 형식 Bake 파일의 예입니다.

```hcl title="docker-bake.hcl"
group "default" {
  targets = ["frontend", "backend"]
}

target "frontend" {
  context = "./frontend"
  dockerfile = "frontend.Dockerfile"
  args = {
    NODE_VERSION = "22"
  }
  tags = ["myapp/frontend:latest"]
}

target "backend" {
  context = "./backend"
  dockerfile = "backend.Dockerfile"
  args = {
    GO_VERSION = "1.26"
  }
  tags = ["myapp/backend:latest"]
}
```

`group` 블록은 동시에 빌드할 수 있는 타깃의 그룹을 정의합니다. 각 `target` 블록은 빌드 컨텍스트, Dockerfile, 태그 같은 자체 구성을 가진 빌드 타깃을 정의합니다.

위의 Bake 파일로 빌드를 호출하려면 다음을 실행합니다.

```console
$ docker buildx bake
```

그러면 `default` 그룹이 실행되어 `frontend`와 `backend` 타깃을 동시에 빌드합니다.

## 시작하기

Bake를 시작하는 방법을 알아보려면 [Bake 소개](introduction.md)로 이동하세요.

실용적인 워크플로는 [테스트와 린트 검사 실행하기](targets.md#run-tests-and-lint-checks), [빌드 아티팩트 내보내기](targets.md#export-build-artifacts), [HCL로 Compose 빌드 확장하기](compose-file.md#extend-compose-builds-with-hcl)를 참고하세요.
