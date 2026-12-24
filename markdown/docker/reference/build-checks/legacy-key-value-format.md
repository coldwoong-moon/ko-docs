<!-- 원문: https://docs.docker.com/reference/build-checks/legacy-key-value-format/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LegacyKeyValueFormat

## 출력

```text
"ENV key=value" should be used instead of legacy "ENV key value" format
```

## 설명

Dockerfile에서 환경 변수와 빌드 인수를 선언하는 올바른 형식은 `ENV key=value`와 `ARG key=value`이며, 변수 이름(`key`)과 값(`value`)은 등호(`=`)로 구분합니다. 과거에 Dockerfile은 키와 값 사이의 공백 구분자도 지원했습니다(예: `ARG key value`). 이 레거시 형식은 더 이상 사용되지 않으므로 등호를 사용하는 형식만 사용해야 합니다.

## 예제

❌ 나쁨: 변수 키와 값에 공백 구분자를 사용합니다.

```dockerfile
FROM alpine
ARG foo bar
```

✅ 좋음: 등호로 키와 값을 구분합니다.

```dockerfile
FROM alpine
ARG foo=bar
```

❌ 나쁨: 공백 구분자를 사용한 여러 줄 변수 선언입니다.

```dockerfile
ENV DEPS \
    curl \
    git \
    make
```

✅ 좋음: 등호를 사용하고 값을 따옴표로 감쌉니다.

```dockerfile
ENV DEPS="\
    curl \
    git \
    make"
```

!!! note "Note"

    여러 줄의 레거시 문법을 최신 `key=value` 형식으로 변환할 때는 앞쪽 공백에 주의하세요. 레거시 형식에서는 연속 줄의 앞쪽 공백이 값에 포함됩니다. 따옴표로 감싼 값을 사용하는 최신 형식에서도 따옴표 안의 앞쪽 공백이 유지됩니다. 값에 앞쪽 공백을 넣고 싶지 않다면 새 형식으로 다시 작성할 때 반드시 제거하세요.

    ```dockerfile
    ENV DEPS="\
    curl \
    git \
    make"
    ```
