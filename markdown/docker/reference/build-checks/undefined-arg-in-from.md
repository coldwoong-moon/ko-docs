<!-- 원문: https://docs.docker.com/reference/build-checks/undefined-arg-in-from/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# UndefinedArgInFrom

## 출력

```text
FROM argument 'VARIANT' is not declared
```

## 설명

이 규칙은 `FROM` 지시어에서 정의되지 않은 빌드 인수를 사용하는 경우 경고합니다.

`FROM` 지시어에 빌드 인수를 보간하는 것은 빌드에 유연성을 더하는 좋은 방법이며, 단계의 베이스 이미지를 재정의하는 인수를 전달할 수 있게 합니다. 예를 들어 빌드 인수를 사용해 이미지 태그를 지정할 수 있습니다.

```dockerfile
ARG ALPINE_VERSION=3.20

FROM alpine:${ALPINE_VERSION}
```

그러면 빌드 인수를 지정해 다른 `alpine` 버전으로 빌드를 실행할 수 있습니다.

```console
$ docker buildx build --build-arg ALPINE_VERSION=edge .
```

이 검사는 `FROM` 지시어가 `BUILDPLATFORM` 같은 내장 빌드 인수의 철자를 잘못 써서 참조하는 경우도 감지해 경고하려고 합니다.

## 예제

❌ 나쁨: `VARIANT` 빌드 인수가 정의되지 않았습니다.

```dockerfile
FROM node:22${VARIANT} AS jsbuilder
```

✅ 좋음: `VARIANT` 빌드 인수가 정의되어 있습니다.

```dockerfile
ARG VARIANT="-alpine3.20"
FROM node:22${VARIANT} AS jsbuilder
```
