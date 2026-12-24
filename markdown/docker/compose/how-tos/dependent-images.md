<!-- 원문: https://docs.docker.com/compose/how-tos/dependent-images/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 의존하는 이미지 빌드하기

푸시/풀 시간과 이미지 크기를 줄이기 위해 Compose 애플리케이션에서는 서비스가 베이스 레이어를 최대한 공유하게 하는 것이 일반적입니다. 보통 모든 서비스에 같은 운영 체제 베이스 이미지를 선택합니다. 하지만 이미지가 같은 시스템 패키지를 공유할 때 이미지 레이어를 공유하면 한 걸음 더 나아갈 수 있습니다. 그러면 모든 서비스에서 똑같은 Dockerfile 지시어를 반복하지 않는 것이 해결해야 할 과제가 됩니다.

설명을 위해 이 페이지에서는 모든 서비스를 `alpine` 베이스 이미지로 빌드하고 시스템 패키지 `openssl`을 설치하려 한다고 가정합니다.

## 다단계 Dockerfile

권장되는 방법은 공유 선언을 하나의 Dockerfile에 모으고, 다단계 기능을 사용해 서비스 이미지를 이 공유 선언에서 빌드하는 것입니다.

Dockerfile은 다음과 같습니다.

```dockerfile
FROM alpine as base
RUN /bin/sh -c apk add --update --no-cache openssl

FROM base as service_a
# build service a
...

FROM base as service_b
# build service b
...
```

Compose 파일은 다음과 같습니다.

```yaml
services:
  a:
     build:
       target: service_a
  b:
     build:
       target: service_b
```

## 다른 서비스의 이미지를 베이스 이미지로 사용하기

널리 쓰이는 패턴은 서비스 이미지를 다른 서비스의 베이스 이미지로 재사용하는 것입니다. Compose는 Dockerfile을 파싱하지 않으므로 빌드 실행 순서를 올바르게 정하기 위해 서비스 간의 이런 의존성을 자동으로 감지할 수 없습니다.

a.Dockerfile은 다음과 같습니다.

```dockerfile
FROM alpine
RUN /bin/sh -c apk add --update --no-cache openssl
```

b.Dockerfile은 다음과 같습니다.

```dockerfile
FROM service_a
# build service b
```

Compose 파일은 다음과 같습니다.

```yaml
services:
  a:
     image: service_a 
     build:
       dockerfile: a.Dockerfile
  b:
     image: service_b
     build:
       dockerfile: b.Dockerfile
```

레거시 Docker Compose v1은 이미지를 순차적으로 빌드했기 때문에 이 패턴을 바로 사용할 수 있었습니다. Compose v2는 BuildKit을 사용해 빌드를 최적화하고 이미지를 병렬로 빌드하므로 명시적인 선언이 필요합니다.

권장되는 방법은 의존하는 베이스 이미지를 추가 빌드 컨텍스트로 선언하는 것입니다.

Compose 파일은 다음과 같습니다.

```yaml
services:
  a:
     image: service_a
     build: 
       dockerfile: a.Dockerfile
  b:
     image: service_b
     build:
       dockerfile: b.Dockerfile
       additional_contexts:
         # `FROM service_a` will be resolved as a dependency on service "a" which has to be built first
         service_a: "service:a"
```

`additional_contexts` 속성을 사용하면 이름을 명시적으로 지정하지 않고도 다른 서비스가 빌드한 이미지를 참조할 수 있습니다.

b.Dockerfile은 다음과 같습니다.

```dockerfile

FROM base_image  
# `base_image` doesn't resolve to an actual image. This is used to point to a named additional context

# build service b
```

Compose 파일은 다음과 같습니다.

```yaml
services:
  a:
     build: 
       dockerfile: a.Dockerfile
       # built image will be tagged <project_name>_a
  b:
     build:
       dockerfile: b.Dockerfile
       additional_contexts:
         # `FROM base_image` will be resolved as a dependency on service "a" which has to be built first
         base_image: "service:a"
```

## Bake로 빌드하기

[Bake](../../build/bake/index.md)를 사용하면 모든 서비스의 전체 빌드 정의를 전달하고 가장 효율적인 방식으로 빌드 실행을 오케스트레이션할 수 있습니다.

이 기능을 활성화하려면 환경에 `COMPOSE_BAKE=true` 변수를 설정하고 Compose를 실행합니다.

```console
$ COMPOSE_BAKE=true docker compose build
[+] Building 0.0s (0/1)                                                         
 => [internal] load local bake definitions                                 0.0s
...
[+] Building 2/2 manifest list sha256:4bd2e88a262a02ddef525c381a5bdb08c83  0.0s
 ✔ service_b  Built                                                        0.7s 
 ✔ service_a  Built    
```

`$HOME/.docker/config.json` 구성 파일을 편집해 Bake를 기본 빌더로 선택할 수도 있습니다.

```json
{
  ...
  "plugins": {
    "compose": {
      "build": "bake"
    }
  }
  ...
}
```

## 추가 자료

- [Docker Compose build 레퍼런스](https://docs.docker.com/reference/cli/docker/compose/build/)
- [다단계 Dockerfile 알아보기](../../build/building/multi-stage.md)
