<!-- 원문: https://docs.docker.com/reference/build-checks/undefined-var/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# UndefinedVar

## 출력

```text
Usage of undefined variable '$foo'
```

## 설명

이 검사는 환경 변수와 빌드 인수가 사용되기 전에 올바르게 선언되었는지 확인합니다. 선언되지 않은 변수가 즉시 빌드 실패를 일으키지 않을 수 있지만, 빌드 과정 후반에 예상치 못한 동작이나 오류로 이어질 수 있습니다.

이 검사는 [셸 형식](../dockerfile.md#shell-form)을 사용하는 `RUN`, `CMD`, `ENTRYPOINT` 지시어의 정의되지 않은 변수는 평가하지 않습니다. 셸 형식을 사용하면 명령 셸이 변수를 해석하기 때문입니다.

변수 이름의 오타 같은 흔한 실수도 감지합니다. 예를 들어 다음 Dockerfile을 살펴보세요.

```dockerfile
FROM alpine
ENV PATH=$PAHT:/app/bin
```

검사는 `$PAHT`가 정의되지 않았으며 `$PATH`의 오타일 가능성이 높다고 식별합니다.

```text
Usage of undefined variable '$PAHT' (did you mean $PATH?)
```

## 예제

❌ 나쁨: `$foo`는 정의되지 않은 빌드 인수입니다.

```dockerfile
FROM alpine AS base
COPY $foo .
```

✅ 좋음: 접근하기 전에 `foo`를 빌드 인수로 선언합니다.

```dockerfile
FROM alpine AS base
ARG foo
COPY $foo .
```

❌ 나쁨: `$foo`가 정의되지 않았습니다.

```dockerfile
FROM alpine AS base
ARG VERSION=$foo
```

✅ 좋음: 베이스 이미지가 `$PYTHON_VERSION`을 정의합니다.

```dockerfile
FROM python AS base
ARG VERSION=$PYTHON_VERSION
```
